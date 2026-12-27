import {
  ChangedFileSnapshot,
  ChatMessage,
  PermissionMode,
  ProviderId,
  TokenUsage,
  ToolCall,
  ToolDefinition,
  ToolExecutionResult,
} from '../types';
import { callProviderApi } from '../providers/apiClient';
import { PROVIDER_CATALOG } from '../providers/catalog';
import {
  AGENT_TOOLS,
  BASE_AGENT_TOOLS,
  READONLY_SUBAGENT_TOOLS,
  executeAgentTool,
  previewToolFileChange,
} from './tools';

export interface ApprovalRequest {
  toolCall: ToolCall;
  preview?: ChangedFileSnapshot;
}

export interface SubagentCredentialsResolver {
  (providerId: ProviderId): Promise<{ apiKey?: string; baseUrl?: string }>;
}

export interface AgentLoopCallbacks {
  onStatus: (text: string) => void;
  onAssistantText: (text: string) => void;
  onToolCallStart: (toolCall: ToolCall) => void;
  onToolCallResult: (toolCall: ToolCall, result: ToolExecutionResult) => void;
  onUsage: (usage: TokenUsage) => void;
  requestApproval: (req: ApprovalRequest) => Promise<boolean>;
  onSubagentEvent?: (event: {
    subagentId: string;
    role: string;
    providerId: ProviderId;
    model: string;
    status: 'running' | 'done' | 'error';
    detail: string;
  }) => void;
}

export interface AgentRunParams {
  providerId: ProviderId;
  model: string;
  apiKey?: string;
  baseUrl?: string;
  workspaceRoot: string;
  permissionMode: PermissionMode;
  maxSteps: number;
  history: ChatMessage[];
  signal: AbortSignal;
  callbacks: AgentLoopCallbacks;
  /** Optional credential lookup so main agent can delegate subagents to other providers. */
  resolveProviderCredentials?: SubagentCredentialsResolver;
  /** Internal recursion guard: 0 = main agent, 1 = subagent (cannot spawn further subagents). */
  depth?: number;
  /** When set, restricts available tools (e.g. readonly subagents). */
  allowedTools?: ToolDefinition[];
  /** Optional custom role prefix for subagents. */
  subagentRole?: string;
}

export function buildSystemPrompt(
  workspaceRoot: string,
  options?: { allowSubagents?: boolean; subagentRole?: string; readOnly?: boolean },
): string {
  const lines = [
    options?.subagentRole
      ? `Sen OmniAgent içinde "${options.subagentRole}" rolüyle çalışan bir ALT AJANSIN (subagent).`
      : 'Sen OmniAgent içinde çalışan uzman bir yazılım geliştirme ajanısın (coding agent).',
    `Aktif çalışma alanı (workspace): ${workspaceRoot}`,
    '',
    'KESİN KURALLAR:',
    '1. Değişiklik yapmadan önce list_files, search_code veya read_file ile ilgili dosyaları mutlaka incele.',
  ];

  if (options?.readOnly) {
    lines.push(
      '2. Salt-okunur moddasın: dosyaları incele, analiz et ve bulgularını dosya adları + satır numaralarıyla kısa ve net raporla.',
    );
  } else {
    lines.push(
      '2. ÇOK ÖNEMLİ: Kullanıcı bir dosyada değişiklik, hata düzeltme veya yeni özellik istediğinde ASLA kodu yalnızca sohbet ekranına metin olarak yazıp bırakma! Değişiklikleri MUTLAKA edit_file veya write_file araçlarını çağırarak doğrudan diske uygula.',
      '3. Mevcut dosyalarda edit_file ile hedefli değişiklik yap; yeni dosya için write_file kullan. Asla "// ... mevcut kod ..." gibi kısaltmalarla dosya içeriğini silme.',
      '4. Gerektiğinde test veya derleme doğrulaması için run_command kullan.',
    );
  }

  if (options?.allowSubagents) {
    lines.push(
      '5. Büyük veya çok parçalı görevlerde ya da kullanıcı başka bir modelden (ör. DeepSeek, Grok, Claude, ChatGPT, Gemini) yardım istediğinde delegate_subagent aracını çağırarak izole bir alt ajan görevlendirebilirsin.',
    );
  }

  lines.push(
    '6. Kullanıcı hangi dilde yazıyorsa o dilde (genellikle Türkçe) kısa, net ve doğrulanmış yanıt ver.',
    '7. Çalışma alanı dışındaki dosyalara erişmeye çalışma.',
  );

  return lines.join('\n');
}

export function needsApproval(toolDef: ToolDefinition | undefined, mode: PermissionMode): boolean {
  if (!toolDef || !toolDef.mutating) {
    return false;
  }
  if (mode === 'turbo') {
    return false;
  }
  if (mode === 'auto') {
    return Boolean(toolDef.requiresTerminal);
  }
  return true;
}

/**
 * Compacts older oversized tool outputs in the conversation history so long
 * multi-step sessions do not exceed model context windows or waste tokens.
 */
export function pruneHistoryForContext(
  messages: ChatMessage[],
  keepRecentCount = 8,
  maxOldToolChars = 1_200,
): ChatMessage[] {
  const cutoff = Math.max(0, messages.length - keepRecentCount);
  return messages.map((msg, idx) => {
    if (idx < cutoff && msg.role === 'tool' && msg.content.length > maxOldToolChars) {
      const head = msg.content.slice(0, maxOldToolChars);
      return {
        ...msg,
        content: `${head}\n\n... [eski araç çıktısı bağlam tasarrufu için ${msg.content.length - maxOldToolChars} karakter kısaltıldı]`,
      };
    }
    return msg;
  });
}

function isProviderId(value: string): value is ProviderId {
  return Object.prototype.hasOwnProperty.call(PROVIDER_CATALOG, value);
}

async function runDelegatedSubagent(
  parentParams: AgentRunParams,
  toolCall: ToolCall,
): Promise<ToolExecutionResult> {
  const rawProvider = String(toolCall.arguments.provider ?? '').trim().toLowerCase();
  const subProviderId: ProviderId = isProviderId(rawProvider)
    ? rawProvider
    : parentParams.providerId;
  const preset = PROVIDER_CATALOG[subProviderId];
  const subModel =
    String(toolCall.arguments.model ?? '').trim() ||
    (subProviderId === parentParams.providerId ? parentParams.model : preset.defaultModel);
  const role = String(toolCall.arguments.role ?? 'Alt Ajan').trim() || 'Alt Ajan';
  const task = String(toolCall.arguments.task ?? '').trim();
  const access = String(toolCall.arguments.access ?? 'readonly').trim().toLowerCase();
  const isReadOnly = access !== 'edit';

  if (!task) {
    return { ok: false, output: 'Hata: delegate_subagent için "task" parametresi gerekli.' };
  }

  let apiKey = subProviderId === parentParams.providerId ? parentParams.apiKey : undefined;
  let baseUrl = subProviderId === parentParams.providerId ? parentParams.baseUrl : undefined;

  if (parentParams.resolveProviderCredentials) {
    const creds = await parentParams.resolveProviderCredentials(subProviderId);
    apiKey = creds.apiKey;
    baseUrl = creds.baseUrl;
  }

  const subagentId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  parentParams.callbacks.onSubagentEvent?.({
    subagentId,
    role,
    providerId: subProviderId,
    model: subModel,
    status: 'running',
    detail: task.slice(0, 140),
  });

  const collectedTexts: string[] = [];
  const subTools = isReadOnly ? READONLY_SUBAGENT_TOOLS : BASE_AGENT_TOOLS;

  try {
    await runCodingAgentLoop({
      providerId: subProviderId,
      model: subModel,
      apiKey,
      baseUrl,
      workspaceRoot: parentParams.workspaceRoot,
      permissionMode: parentParams.permissionMode,
      maxSteps: Math.min(parentParams.maxSteps, 8),
      history: [{ role: 'user', content: task }],
      signal: parentParams.signal,
      depth: (parentParams.depth ?? 0) + 1,
      allowedTools: subTools,
      subagentRole: role,
      callbacks: {
        onStatus: (statusText) =>
          parentParams.callbacks.onStatus(`[Alt Ajan: ${role} / ${preset.shortName}] ${statusText}`),
        onAssistantText: (text) => {
          collectedTexts.push(text);
        },
        onToolCallStart: (subTc) => {
          parentParams.callbacks.onToolCallStart({
            ...subTc,
            name: `${role}:${subTc.name}`,
          });
        },
        onToolCallResult: (subTc, res) => {
          parentParams.callbacks.onToolCallResult(
            { ...subTc, name: `${role}:${subTc.name}` },
            res,
          );
        },
        onUsage: (usage) => parentParams.callbacks.onUsage(usage),
        requestApproval: (req) => parentParams.callbacks.requestApproval(req),
      },
    });

    const summary =
      collectedTexts.join('\n\n').trim() || '(Alt ajan metin çıktısı üretmeden tamamlandı.)';
    parentParams.callbacks.onSubagentEvent?.({
      subagentId,
      role,
      providerId: subProviderId,
      model: subModel,
      status: 'done',
      detail: summary.slice(0, 180),
    });

    return {
      ok: true,
      output: `[Alt Ajan Raporu — ${role} (${preset.shortName} / ${subModel})]:\n${summary}`,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    parentParams.callbacks.onSubagentEvent?.({
      subagentId,
      role,
      providerId: subProviderId,
      model: subModel,
      status: 'error',
      detail: errMsg,
    });
    return {
      ok: false,
      output: `Alt ajan (${role} / ${preset.shortName}) başarısız oldu: ${errMsg}`,
    };
  }
}

export async function runCodingAgentLoop(params: AgentRunParams): Promise<ChatMessage[]> {
  const depth = params.depth ?? 0;
  const allowSubagents = depth === 0 && !params.allowedTools;
  const tools = params.allowedTools ?? (allowSubagents ? AGENT_TOOLS : BASE_AGENT_TOOLS);
  const readOnly = tools.every((t) => !t.mutating);
  const toolMap = new Map(tools.map((t) => [t.name, t]));
  const messages: ChatMessage[] = [...params.history];

  if (messages.length === 0 || messages[0].role !== 'system') {
    messages.unshift({
      role: 'system',
      content: buildSystemPrompt(params.workspaceRoot, {
        allowSubagents,
        subagentRole: params.subagentRole,
        readOnly,
      }),
    });
  }

  for (let step = 1; step <= params.maxSteps; step++) {
    if (params.signal.aborted) {
      throw new Error('İşlem kullanıcı tarafından durduruldu.');
    }

    params.callbacks.onStatus(`Düşünüyor... (Adım ${step}/${params.maxSteps})`);

    const prunedMessages = pruneHistoryForContext(messages);

    const completion = await callProviderApi({
      providerId: params.providerId,
      model: params.model,
      apiKey: params.apiKey,
      baseUrl: params.baseUrl,
      messages: prunedMessages,
      tools,
      signal: params.signal,
    });

    if (completion.usage) {
      params.callbacks.onUsage(completion.usage);
    }

    messages.push({
      role: 'assistant',
      content: completion.text,
      toolCalls: completion.toolCalls.length > 0 ? completion.toolCalls : undefined,
      reasoningContent: completion.reasoningContent,
    });

    if (completion.text.trim()) {
      params.callbacks.onAssistantText(completion.text);
    }

    if (completion.toolCalls.length === 0) {
      return messages;
    }

    for (const tc of completion.toolCalls) {
      if (params.signal.aborted) {
        throw new Error('İşlem kullanıcı tarafından durduruldu.');
      }

      if (tc.name === 'delegate_subagent') {
        if (!allowSubagents) {
          const denied: ToolExecutionResult = {
            ok: false,
            output: 'Alt ajanlar iç içe yeni alt ajan başlatamaz (maksimum derinlik 1).',
          };
          messages.push({
            role: 'tool',
            toolCallId: tc.id,
            toolName: tc.name,
            content: denied.output,
          });
          continue;
        }
        params.callbacks.onToolCallStart(tc);
        const subRes = await runDelegatedSubagent(params, tc);
        params.callbacks.onToolCallResult(tc, subRes);
        messages.push({
          role: 'tool',
          toolCallId: tc.id,
          toolName: tc.name,
          content: subRes.output,
        });
        continue;
      }

      const toolDef = toolMap.get(tc.name);
      params.callbacks.onToolCallStart(tc);

      let approved = true;
      if (needsApproval(toolDef, params.permissionMode)) {
        params.callbacks.onStatus(`Onay bekleniyor: ${tc.name}`);
        const preview = await previewToolFileChange(params.workspaceRoot, tc.name, tc.arguments);
        approved = await params.callbacks.requestApproval({ toolCall: tc, preview });
      }

      let result: ToolExecutionResult;
      if (!approved) {
        result = {
          ok: false,
          output: 'Kullanıcı bu araç çağrısını reddetti.',
        };
      } else if (!toolDef) {
        result = {
          ok: false,
          output: `Bu ajan modunda "${tc.name}" aracına izin verilmiyor.`,
        };
      } else {
        params.callbacks.onStatus(`Çalıştırılıyor: ${tc.name}`);
        result = await executeAgentTool(params.workspaceRoot, tc.name, tc.arguments, params.signal);
      }

      params.callbacks.onToolCallResult(tc, result);

      messages.push({
        role: 'tool',
        toolCallId: tc.id,
        toolName: tc.name,
        content: result.output,
      });
    }
  }

  params.callbacks.onAssistantText(
    `Maksimum ajan adım sınırına (${params.maxSteps}) ulaşıldı. Devam etmemi isterseniz "devam et" yazabilirsiniz.`,
  );
  return messages;
}
