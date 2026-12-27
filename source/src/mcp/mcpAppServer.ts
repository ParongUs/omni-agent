#!/usr/bin/env node
/**
 * OmniAgent Studio — Antigravity App MCP Apps Server (SEP-1865 + com.google.antigravity/ui)
 *
 * Exposes:
 * 1. Interactive full-page (`global`) & side-panel (`aux_pane`) UI inside Google Antigravity App
 *    that talks directly to local MCP app-only tools (0 Antigravity quota consumed).
 * 2. Model-callable subagent tools (`open_omni_agent`, `run_chatbot_subagent`, `list_subagent_providers`)
 *    so Antigravity chats can delegate subtasks to external chatbots on their own quotas.
 */
import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import * as readline from 'readline';
import { runCodingAgentLoop } from '../agent/agentLoop';
import {
  BASE_AGENT_TOOLS,
  READONLY_SUBAGENT_TOOLS,
  executeAgentTool,
  resolveSafeWorkspacePath,
  revertFileSnapshots,
} from '../agent/tools';
import {
  applyWebBridgeChanges,
  packWorkspaceContextPrompt,
  parseWebChatResponse,
} from '../bridge/webBridge';
import { PROVIDER_CATALOG, PROVIDER_LIST } from '../providers/catalog';
import { detectInstalledClis, runSubscriptionCli } from '../providers/cliRunner';
import {
  ChangedFileSnapshot,
  ChatMessage,
  CheckpointEntry,
  ConnectionMode,
  ParsedFileChange,
  PermissionMode,
  ProviderId,
} from '../types';
import { getMcpAppHtml } from './mcpAppHtml';

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

interface PersistedSettings {
  workspace: string;
  providerId: ProviderId;
  mode: ConnectionMode;
  model: string;
  permissionMode: PermissionMode;
  customBaseUrl: string;
  cliContinue: boolean;
}

interface RunEvent {
  kind:
    | 'status'
    | 'assistant'
    | 'stream'
    | 'toolStart'
    | 'toolApproval'
    | 'toolResult'
    | 'subagent'
    | 'usage'
    | 'checkpoint'
    | 'error'
    | 'done';
  payload: Record<string, unknown>;
}

interface ActiveRun {
  id: string;
  abort: AbortController;
  events: RunEvent[];
  done: boolean;
  pendingApprovals: Map<string, (approved: boolean) => void>;
}

export const UI_RESOURCE_URI = 'ui://omni-agent/app.html';
export const MCP_APP_MIME_TYPE = 'text/html;profile=mcp-app';

const ENV_KEY_MAP: Record<ProviderId, string> = {
  gemini: 'GEMINI_API_KEY',
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  grok: 'XAI_API_KEY',
  deepseek: 'DEEPSEEK_API_KEY',
  openrouter: 'OPENROUTER_API_KEY',
  custom: 'OMNI_CUSTOM_API_KEY',
};

const DATA_DIR =
  process.env.OMNI_DATA_DIR ||
  process.env.PLUGIN_DATA ||
  path.join(os.homedir(), '.omni-agent-data');
const KEYS_FILE = path.join(DATA_DIR, 'keys.json');
const STATE_FILE = path.join(DATA_DIR, 'state.json');

let chatHistory: ChatMessage[] = [];
let hasRunCliTurn = false;
let totalInputTokens = 0;
let totalOutputTokens = 0;
const activeRuns = new Map<string, ActiveRun>();
const checkpoints = new Map<string, CheckpointEntry>();
let lastBridgePatches: Array<ParsedFileChange & { diffPreview: string }> = [];

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
}

async function readKeys(): Promise<Partial<Record<ProviderId, string>>> {
  try {
    const raw = await fs.readFile(KEYS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

async function writeKeys(keys: Partial<Record<ProviderId, string>>): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(KEYS_FILE, JSON.stringify(keys, null, 2), { encoding: 'utf8', mode: 0o600 });
  try {
    await fs.chmod(KEYS_FILE, 0o600);
  } catch {
    // ignore on platforms without POSIX chmod
  }
}

async function resolveApiKey(providerId: ProviderId): Promise<string | undefined> {
  const keys = await readKeys();
  const stored = keys[providerId]?.trim();
  if (stored) {
    return stored;
  }
  const envVal = process.env[ENV_KEY_MAP[providerId]]?.trim();
  return envVal || undefined;
}

async function getApiKeyStatusMap(): Promise<Record<string, boolean>> {
  const result: Record<string, boolean> = {};
  for (const p of PROVIDER_LIST) {
    result[p.id] = Boolean(await resolveApiKey(p.id));
  }
  return result;
}

async function readSettings(): Promise<PersistedSettings> {
  const defaults: PersistedSettings = {
    workspace: process.cwd(),
    providerId: 'gemini',
    mode: 'api',
    model: PROVIDER_CATALOG.gemini.defaultModel,
    permissionMode: 'ask',
    customBaseUrl: PROVIDER_CATALOG.custom.defaultBaseUrl,
    cliContinue: true,
  };
  try {
    const raw = await fs.readFile(STATE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedSettings>;
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

async function writeSettings(partial: Partial<PersistedSettings>): Promise<PersistedSettings> {
  const current = await readSettings();
  const next: PersistedSettings = { ...current, ...partial };
  await ensureDataDir();
  await fs.writeFile(STATE_FILE, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

export function computeSimpleDiff(before: string, after: string, maxLines = 80): string {
  const oldLines = before ? before.replace(/\r\n/g, '\n').split('\n') : [];
  const newLines = after ? after.replace(/\r\n/g, '\n').split('\n') : [];
  const out: string[] = [];

  let i = 0;
  let j = 0;
  while ((i < oldLines.length || j < newLines.length) && out.length < maxLines) {
    if (i < oldLines.length && j < newLines.length && oldLines[i] === newLines[j]) {
      i++;
      j++;
      continue;
    }
    if (i < oldLines.length && (j >= newLines.length || oldLines[i + 1] === newLines[j])) {
      out.push(`- ${oldLines[i]}`);
      i++;
    } else if (j < newLines.length && (i >= oldLines.length || oldLines[i] === newLines[j + 1])) {
      out.push(`+ ${newLines[j]}`);
      j++;
    } else {
      if (i < oldLines.length) {
        out.push(`- ${oldLines[i]}`);
        i++;
      }
      if (j < newLines.length && out.length < maxLines) {
        out.push(`+ ${newLines[j]}`);
        j++;
      }
    }
  }

  if (out.length === 0) {
    return '(içerik değişikliği yok)';
  }
  if (out.length >= maxLines) {
    out.push('... [diff kısaltıldı]');
  }
  return out.join('\n');
}

export const MCP_APP_TOOLS = [
  // --- Model-visible tools (also open the interactive Antigravity App UI) ---
  {
    name: 'open_omni_agent',
    description:
      'OmniAgent çoklu-chatbot coding agent arayüzünü Antigravity App içinde (yan panel veya tam sayfa) açar. Gemini, ChatGPT, Claude, Grok, DeepSeek, OpenRouter, Ollama ve resmi abonelik CLI araçlarını kendi kotalarıyla kullanır.',
    inputSchema: {
      type: 'object',
      properties: {
        workspace: {
          type: 'string',
          description: 'Opsiyonel aktif çalışma alanı (proje klasörü) yolu.',
        },
      },
    },
    _meta: {
      ui: {
        resourceUri: UI_RESOURCE_URI,
        visibility: ['model', 'app'],
      },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'global', title: 'OmniAgent' },
          { type: 'aux_pane', title: 'OmniAgent', tabKey: 'resourceUri' },
        ],
      },
    },
  },
  {
    name: 'run_chatbot_subagent',
    description:
      'ChatGPT (openai), Gemini (gemini), Claude (anthropic), Grok (grok), DeepSeek (deepseek), OpenRouter veya yerel modeli (custom) çalışma alanında alt ajan olarak çalıştırır. Seçilen sağlayıcının kendi API veya abonelik CLI kotasını kullanır.',
    inputSchema: {
      type: 'object',
      properties: {
        provider: {
          type: 'string',
          enum: ['gemini', 'openai', 'anthropic', 'grok', 'deepseek', 'openrouter', 'custom'],
          description: 'Kullanılacak chatbot sağlayıcısı.',
        },
        mode: {
          type: 'string',
          enum: ['api', 'cli'],
          description: '"api" veya "cli" (gemini/claude/codex abonelik CLI).',
        },
        model: {
          type: 'string',
          description: 'Opsiyonel model adı.',
        },
        task: {
          type: 'string',
          description: 'Alt ajanın yapacağı net görev açıklaması.',
        },
        workspace: {
          type: 'string',
          description: 'Proje klasörü yolu (boş bırakılırsa kayıtlı workspace).',
        },
        access: {
          type: 'string',
          enum: ['readonly', 'edit'],
          description: 'Salt-okunur ("readonly") veya düzenleme ("edit") izni.',
        },
      },
      required: ['provider', 'task'],
    },
  },
  {
    name: 'list_subagent_providers',
    description:
      'OmniAgent içinde kayıtlı API anahtarlarını, desteklenen chatbot sağlayıcılarını ve kurulu resmi abonelik CLI araçlarını listeler.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },

  // --- App-only tools (called directly by Antigravity App iframe; 0 Antigravity LLM quota) ---
  {
    name: 'omni_get_state',
    description: 'OmniAgent UI durumunu, sağlayıcı listesini ve CLI durumunu getirir.',
    inputSchema: { type: 'object', properties: {} },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_save_settings',
    description: 'OmniAgent çalışma alanı ve model ayarlarını kaydeder.',
    inputSchema: {
      type: 'object',
      properties: {
        workspace: { type: 'string' },
        providerId: { type: 'string' },
        mode: { type: 'string' },
        model: { type: 'string' },
        permissionMode: { type: 'string' },
        customBaseUrl: { type: 'string' },
        cliContinue: { type: 'boolean' },
      },
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_save_key',
    description: 'Sağlayıcı API anahtarını yerel 0600 kasasına kaydeder.',
    inputSchema: {
      type: 'object',
      properties: {
        providerId: { type: 'string' },
        apiKey: { type: 'string' },
      },
      required: ['providerId', 'apiKey'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_delete_key',
    description: 'Kayıtlı API anahtarını siler.',
    inputSchema: {
      type: 'object',
      properties: { providerId: { type: 'string' } },
      required: ['providerId'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_list_files',
    description: 'Seçili çalışma alanındaki dosyaları listeler.',
    inputSchema: {
      type: 'object',
      properties: { workspace: { type: 'string' } },
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_start_run',
    description: 'Seçili chatbot sağlayıcısı ile arka planda coding agent veya CLI turu başlatır.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string' },
        workspace: { type: 'string' },
        providerId: { type: 'string' },
        mode: { type: 'string' },
        model: { type: 'string' },
        permissionMode: { type: 'string' },
        attachedFiles: { type: 'array', items: { type: 'string' } },
        cliContinue: { type: 'boolean' },
      },
      required: ['prompt'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_poll_run',
    description: 'Çalışan OmniAgent turundan canlı olayları (metin, araç, onay, diff) alır.',
    inputSchema: {
      type: 'object',
      properties: { runId: { type: 'string' } },
      required: ['runId'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_approve_tool',
    description: 'Onay bekleyen dosya/terminal araç çağrısını onaylar veya reddeder.',
    inputSchema: {
      type: 'object',
      properties: {
        runId: { type: 'string' },
        approvalId: { type: 'string' },
        approved: { type: 'boolean' },
      },
      required: ['runId', 'approvalId', 'approved'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_stop_run',
    description: 'Çalışan OmniAgent turunu durdurur.',
    inputSchema: {
      type: 'object',
      properties: { runId: { type: 'string' } },
      required: ['runId'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_new_chat',
    description: 'OmniAgent sohbet geçmişini temizler.',
    inputSchema: { type: 'object', properties: {} },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_revert_checkpoint',
    description: 'Bir turda değiştirilen veya oluşturulan dosyaları geri alır.',
    inputSchema: {
      type: 'object',
      properties: {
        checkpointId: { type: 'string' },
        workspace: { type: 'string' },
      },
      required: ['checkpointId'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_apply_code_block',
    description: 'Sohbetteki bir kod bloğunu belirtilen çalışma alanı dosyasına uygular.',
    inputSchema: {
      type: 'object',
      properties: {
        workspace: { type: 'string' },
        relativePath: { type: 'string' },
        code: { type: 'string' },
      },
      required: ['relativePath', 'code'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_web_bridge_pack',
    description: 'Seçili dosyaları Web Chatbot için kopyalanabilir bağlam promptu olarak paketler.',
    inputSchema: {
      type: 'object',
      properties: {
        workspace: { type: 'string' },
        attachedFiles: { type: 'array', items: { type: 'string' } },
        task: { type: 'string' },
      },
      required: ['task'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_web_bridge_parse',
    description: 'Web chatbot yanıtını ayrıştırır, uyarıları ve diff önizlemelerini döndürür.',
    inputSchema: {
      type: 'object',
      properties: {
        workspace: { type: 'string' },
        rawResponse: { type: 'string' },
      },
      required: ['rawResponse'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'omni_web_bridge_apply',
    description: 'Ayrıştırılmış Web Köprüsü değişikliklerini çalışma alanına uygular.',
    inputSchema: {
      type: 'object',
      properties: {
        workspace: { type: 'string' },
        indices: { type: 'array', items: { type: 'number' } },
      },
      required: ['indices'],
    },
    _meta: { ui: { visibility: ['app'] } },
  },
];

function toolResponse(text: string, structuredContent?: Record<string, unknown>) {
  return {
    content: [{ type: 'text' as const, text }],
    ...(structuredContent ? { structuredContent } : {}),
  };
}

async function getFullStatePayload() {
  const [settings, apiKeyStatus, cliStatuses] = await Promise.all([
    readSettings(),
    getApiKeyStatusMap(),
    detectInstalledClis(),
  ]);
  return {
    settings,
    providers: PROVIDER_LIST,
    apiKeyStatus,
    cliStatuses,
    dataDir: DATA_DIR,
    totalInputTokens,
    totalOutputTokens,
  };
}

async function handleToolCall(
  name: string,
  args: Record<string, unknown>,
): Promise<{ content: Array<{ type: 'text'; text: string }>; structuredContent?: Record<string, unknown> }> {
  switch (name) {
    case 'open_omni_agent': {
      if (typeof args.workspace === 'string' && args.workspace.trim()) {
        await writeSettings({ workspace: args.workspace.trim() });
      }
      const state = await getFullStatePayload();
      return toolResponse(
        `OmniAgent hazır (Çalışma alanı: ${state.settings.workspace}, Sağlayıcı: ${state.settings.providerId}, Mod: ${state.settings.mode}).`,
        state,
      );
    }

    case 'list_subagent_providers': {
      const [apiKeyStatus, clis] = await Promise.all([
        getApiKeyStatusMap(),
        detectInstalledClis(),
      ]);
      const providers = PROVIDER_LIST.map((preset) => {
        const cli = clis.find((c) => c.providerId === preset.id);
        return {
          id: preset.id,
          name: preset.name,
          defaultModel: preset.defaultModel,
          apiKeyConfigured: Boolean(apiKeyStatus[preset.id]),
          cliBinary: cli?.binary ?? null,
          cliInstalled: cli?.installed ?? false,
        };
      });
      return toolResponse(JSON.stringify({ providers }, null, 2), { providers });
    }

    case 'run_chatbot_subagent': {
      const settings = await readSettings();
      const providerId = String(args.provider ?? 'gemini') as ProviderId;
      if (!PROVIDER_CATALOG[providerId]) {
        throw new Error(`Geçersiz sağlayıcı: ${providerId}`);
      }
      const mode = String(args.mode ?? 'api');
      const task = String(args.task ?? '').trim();
      const workspaceRoot = String(args.workspace ?? settings.workspace).trim() || process.cwd();
      const preset = PROVIDER_CATALOG[providerId];
      const model = String(args.model ?? '').trim() || preset.defaultModel;
      const access = String(args.access ?? 'readonly');

      if (!task) {
        throw new Error('"task" parametresi zorunludur.');
      }

      if (mode === 'cli') {
        const perm: PermissionMode = access === 'edit' ? 'auto' : 'ask';
        const chunks: string[] = [];
        const res = await runSubscriptionCli({
          providerId,
          prompt: task,
          model,
          cwd: workspaceRoot,
          permissionMode: perm,
          onChunk: (chunk) => chunks.push(chunk),
        });
        if (res.exitCode !== 0 && !res.stdout.trim()) {
          throw new Error(`CLI çıkış kodu ${res.exitCode}: ${res.stderr}`);
        }
        return toolResponse(chunks.join('') || res.stdout);
      }

      const apiKey = await resolveApiKey(providerId);
      const baseUrl = providerId === 'custom' ? settings.customBaseUrl : undefined;
      const abort = new AbortController();
      const outputs: string[] = [];
      const changedFiles: string[] = [];
      const allowedTools = access === 'edit' ? BASE_AGENT_TOOLS : READONLY_SUBAGENT_TOOLS;

      await runCodingAgentLoop({
        providerId,
        model,
        apiKey,
        baseUrl,
        workspaceRoot,
        permissionMode: access === 'edit' ? 'turbo' : 'ask',
        maxSteps: 12,
        history: [{ role: 'user', content: task }],
        signal: abort.signal,
        depth: 1,
        allowedTools,
        subagentRole: `${preset.shortName} Alt Ajanı`,
        callbacks: {
          onStatus: () => undefined,
          onAssistantText: (t) => outputs.push(t),
          onToolCallStart: () => undefined,
          onToolCallResult: (_tc, res) => {
            if (res.changedFile) {
              changedFiles.push(res.changedFile.relativePath);
            }
          },
          onUsage: () => undefined,
          requestApproval: async () => access === 'edit',
        },
      });

      const header =
        changedFiles.length > 0
          ? `Düzenlenen dosyalar: ${Array.from(new Set(changedFiles)).join(', ')}\n\n`
          : '';
      const text = `${header}${outputs.join('\n\n') || '(Alt ajan tamamlandı.)'}`;
      return toolResponse(text, { providerId, model, changedFiles });
    }

    case 'omni_get_state': {
      const state = await getFullStatePayload();
      return toolResponse('OK', state);
    }

    case 'omni_save_settings': {
      const patch: Partial<PersistedSettings> = {};
      if (typeof args.workspace === 'string' && args.workspace.trim()) {
        patch.workspace = args.workspace.trim();
      }
      if (typeof args.providerId === 'string' && PROVIDER_CATALOG[args.providerId as ProviderId]) {
        patch.providerId = args.providerId as ProviderId;
      }
      if (typeof args.mode === 'string') {
        patch.mode = args.mode as ConnectionMode;
      }
      if (typeof args.model === 'string' && args.model.trim()) {
        patch.model = args.model.trim();
      }
      if (typeof args.permissionMode === 'string') {
        patch.permissionMode = args.permissionMode as PermissionMode;
      }
      if (typeof args.customBaseUrl === 'string' && args.customBaseUrl.trim()) {
        patch.customBaseUrl = args.customBaseUrl.trim();
      }
      if (typeof args.cliContinue === 'boolean') {
        patch.cliContinue = args.cliContinue;
      }
      const settings = await writeSettings(patch);
      return toolResponse('Ayarlar kaydedildi.', { settings });
    }

    case 'omni_save_key': {
      const providerId = String(args.providerId ?? '') as ProviderId;
      const apiKey = String(args.apiKey ?? '').trim();
      if (!PROVIDER_CATALOG[providerId] || !apiKey) {
        throw new Error('Geçerli sağlayıcı ve API anahtarı gerekli.');
      }
      const keys = await readKeys();
      keys[providerId] = apiKey;
      await writeKeys(keys);
      const apiKeyStatus = await getApiKeyStatusMap();
      return toolResponse('API anahtarı yerel kasaya kaydedildi.', { apiKeyStatus });
    }

    case 'omni_delete_key': {
      const providerId = String(args.providerId ?? '') as ProviderId;
      const keys = await readKeys();
      delete keys[providerId];
      await writeKeys(keys);
      const apiKeyStatus = await getApiKeyStatusMap();
      return toolResponse('API anahtarı silindi.', { apiKeyStatus });
    }

    case 'omni_list_files': {
      const settings = await readSettings();
      const workspace = String(args.workspace ?? settings.workspace).trim() || process.cwd();
      const res = await executeAgentTool(workspace, 'list_files', { max_depth: 3 });
      const files = res.ok
        ? res.output
            .split('\n')
            .map((l) => l.trim())
            .filter((l) => l && !l.endsWith('/') && l !== '(klasör boş)')
        : [];
      return toolResponse(res.output, { files, workspace });
    }

    case 'omni_new_chat': {
      for (const [, run] of activeRuns) {
        run.abort.abort();
      }
      activeRuns.clear();
      chatHistory = [];
      hasRunCliTurn = false;
      totalInputTokens = 0;
      totalOutputTokens = 0;
      return toolResponse('Sohbet temizlendi.', { ok: true });
    }

    case 'omni_start_run': {
      const settings = await readSettings();
      const prompt = String(args.prompt ?? '').trim();
      const workspace = String(args.workspace ?? settings.workspace).trim() || process.cwd();
      const providerId = ((args.providerId as ProviderId) || settings.providerId) as ProviderId;
      const mode = ((args.mode as ConnectionMode) || settings.mode) as ConnectionMode;
      const model =
        String(args.model ?? settings.model).trim() || PROVIDER_CATALOG[providerId].defaultModel;
      const permissionMode =
        ((args.permissionMode as PermissionMode) || settings.permissionMode) as PermissionMode;
      const attachedFiles = Array.isArray(args.attachedFiles)
        ? (args.attachedFiles as string[])
        : [];
      const cliContinue =
        typeof args.cliContinue === 'boolean' ? args.cliContinue : settings.cliContinue;

      if (!prompt) {
        throw new Error('Boş prompt gönderilemez.');
      }

      // Persist latest selections eagerly
      await writeSettings({ workspace, providerId, mode, model, permissionMode, cliContinue });

      let enrichedPrompt = prompt;
      if (attachedFiles.length > 0) {
        const excerpts: string[] = [];
        for (const rel of attachedFiles) {
          try {
            const abs = resolveSafeWorkspacePath(workspace, rel);
            const content = await fs.readFile(abs, 'utf8');
            excerpts.push(`--- Ekli Dosya: ${rel} ---\n${content.slice(0, 12_000)}`);
          } catch {
            // ignore missing attachment
          }
        }
        if (excerpts.length > 0) {
          enrichedPrompt = `${prompt}\n\n${excerpts.join('\n\n')}`;
        }
      }

      const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const run: ActiveRun = {
        id: runId,
        abort: new AbortController(),
        events: [],
        done: false,
        pendingApprovals: new Map(),
      };
      activeRuns.set(runId, run);

      const push = (kind: RunEvent['kind'], payload: Record<string, unknown>) => {
        run.events.push({ kind, payload });
      };

      void (async () => {
        try {
          if (mode === 'cli') {
            push('status', {
              text: `${PROVIDER_CATALOG[providerId].cli?.displayName ?? providerId} çalışıyor...`,
            });
            const shouldContinue = cliContinue && hasRunCliTurn;
            const cliResult = await runSubscriptionCli({
              providerId,
              prompt: enrichedPrompt,
              model,
              cwd: workspace,
              permissionMode,
              continueSession: shouldContinue,
              signal: run.abort.signal,
              onChunk: (chunk) => push('stream', { chunk }),
            });
            hasRunCliTurn = true;
            if (cliResult.exitCode !== 0 && !cliResult.stdout.trim()) {
              push('error', {
                content: `CLI çıkış kodu ${cliResult.exitCode}:\n${cliResult.stderr || '(çıktı yok)'}`,
              });
            }
            push('status', { text: 'Tamamlandı (Abonelik CLI)' });
          } else {
            const apiKey = await resolveApiKey(providerId);
            const turnChanges: ChangedFileSnapshot[] = [];
            chatHistory.push({ role: 'user', content: enrichedPrompt });

            chatHistory = await runCodingAgentLoop({
              providerId,
              model,
              apiKey,
              baseUrl: providerId === 'custom' ? settings.customBaseUrl : undefined,
              workspaceRoot: workspace,
              permissionMode,
              maxSteps: 20,
              history: chatHistory,
              signal: run.abort.signal,
              resolveProviderCredentials: async (subProviderId) => ({
                apiKey: await resolveApiKey(subProviderId),
                baseUrl: subProviderId === 'custom' ? settings.customBaseUrl : undefined,
              }),
              callbacks: {
                onStatus: (text) => push('status', { text }),
                onAssistantText: (content) => push('assistant', { content }),
                onToolCallStart: (toolCall) => push('toolStart', { toolCall }),
                onToolCallResult: (toolCall, result) => {
                  let diffPreview = '';
                  if (result.changedFile) {
                    turnChanges.push(result.changedFile);
                    diffPreview = computeSimpleDiff(
                      result.changedFile.beforeContent,
                      result.changedFile.afterContent,
                    );
                  }
                  push('toolResult', {
                    toolCall,
                    ok: result.ok,
                    output: result.output,
                    changedPath: result.changedFile?.relativePath,
                    diffPreview,
                  });
                },
                onSubagentEvent: (event) => push('subagent', { event }),
                onUsage: (usage) => {
                  totalInputTokens += usage.inputTokens;
                  totalOutputTokens += usage.outputTokens;
                  push('usage', {
                    inputTokens: totalInputTokens,
                    outputTokens: totalOutputTokens,
                  });
                },
                requestApproval: async ({ toolCall, preview }) => {
                  const approvalId = `appr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
                  const diffPreview = preview
                    ? computeSimpleDiff(preview.beforeContent, preview.afterContent)
                    : '';
                  push('toolApproval', {
                    approvalId,
                    toolCall,
                    diffPreview,
                    relativePath: preview?.relativePath,
                  });
                  return new Promise<boolean>((resolve) => {
                    run.pendingApprovals.set(approvalId, resolve);
                  });
                },
              },
            });

            if (turnChanges.length > 0) {
              const checkpointId = `cp_${Date.now()}`;
              const uniqueFiles = Array.from(new Set(turnChanges.map((c) => c.relativePath)));
              checkpoints.set(checkpointId, {
                id: checkpointId,
                label: `Tur (${uniqueFiles.length} dosya)`,
                files: turnChanges,
              });
              push('checkpoint', {
                checkpointId,
                fileCount: uniqueFiles.length,
                files: uniqueFiles,
              });
            }
            push('status', { text: 'Hazır' });
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          push('error', { content: message });
          push('status', { text: 'Hata oluştu' });
        } finally {
          run.done = true;
          push('done', {});
        }
      })();

      return toolResponse(`Tur başlatıldı: ${runId}`, { runId });
    }

    case 'omni_poll_run': {
      const runId = String(args.runId ?? '');
      const run = activeRuns.get(runId);
      if (!run) {
        return toolResponse('Tur bulunamadı.', { events: [], done: true });
      }
      const events = run.events.splice(0, run.events.length);
      const done = run.done;
      if (done) {
        activeRuns.delete(runId);
      }
      return toolResponse('OK', { events, done });
    }

    case 'omni_approve_tool': {
      const runId = String(args.runId ?? '');
      const approvalId = String(args.approvalId ?? '');
      const approved = Boolean(args.approved);
      const run = activeRuns.get(runId);
      const resolver = run?.pendingApprovals.get(approvalId);
      if (resolver) {
        run?.pendingApprovals.delete(approvalId);
        resolver(approved);
      }
      return toolResponse(approved ? 'Onaylandı' : 'Reddedildi', { ok: true });
    }

    case 'omni_stop_run': {
      const runId = String(args.runId ?? '');
      const run = activeRuns.get(runId);
      if (run) {
        run.abort.abort();
        for (const [, resolve] of run.pendingApprovals) {
          resolve(false);
        }
        run.pendingApprovals.clear();
      }
      return toolResponse('Durduruldu', { ok: true });
    }

    case 'omni_revert_checkpoint': {
      const settings = await readSettings();
      const workspace = String(args.workspace ?? settings.workspace).trim() || process.cwd();
      const checkpointId = String(args.checkpointId ?? '');
      const cp = checkpoints.get(checkpointId);
      if (!cp) {
        throw new Error('Geri alma kaydı bulunamadı.');
      }
      const reverted = await revertFileSnapshots(workspace, cp.files);
      checkpoints.delete(checkpointId);
      return toolResponse(`Geri alındı: ${reverted.join(', ')}`, { reverted });
    }

    case 'omni_apply_code_block': {
      const settings = await readSettings();
      const workspace = String(args.workspace ?? settings.workspace).trim() || process.cwd();
      const relativePath = String(args.relativePath ?? '').trim();
      const code = String(args.code ?? '');
      if (!relativePath) {
        throw new Error('Hedef dosya yolu gerekli.');
      }
      const absPath = resolveSafeWorkspacePath(workspace, relativePath);
      const normalizedRel = path.relative(workspace, absPath).replace(/\\/g, '/');
      let existedBefore = true;
      let beforeContent = '';
      try {
        beforeContent = await fs.readFile(absPath, 'utf8');
      } catch {
        existedBefore = false;
      }
      await fs.mkdir(path.dirname(absPath), { recursive: true });
      await fs.writeFile(absPath, code, 'utf8');
      const checkpointId = `cp_code_${Date.now()}`;
      checkpoints.set(checkpointId, {
        id: checkpointId,
        label: normalizedRel,
        files: [
          {
            relativePath: normalizedRel,
            existedBefore,
            beforeContent,
            afterContent: code,
          },
        ],
      });
      return toolResponse(`${normalizedRel} dosyasına yazıldı.`, {
        checkpointId,
        relativePath: normalizedRel,
        fileCount: 1,
        files: [normalizedRel],
      });
    }

    case 'omni_web_bridge_pack': {
      const settings = await readSettings();
      const workspace = String(args.workspace ?? settings.workspace).trim() || process.cwd();
      const attachedFiles = Array.isArray(args.attachedFiles)
        ? (args.attachedFiles as string[])
        : [];
      const task = String(args.task ?? '').trim();
      const packedPrompt = await packWorkspaceContextPrompt(
        workspace,
        attachedFiles,
        task || 'Bu dosyaları incele.',
      );
      return toolResponse('Bağlam paketlendi.', { packedPrompt, fileCount: attachedFiles.length });
    }

    case 'omni_web_bridge_parse': {
      const settings = await readSettings();
      const workspace = String(args.workspace ?? settings.workspace).trim() || process.cwd();
      const rawResponse = String(args.rawResponse ?? '');
      const parsed = await parseWebChatResponse(workspace, rawResponse);

      const enriched: Array<ParsedFileChange & { diffPreview: string }> = [];
      for (const item of parsed) {
        const abs = resolveSafeWorkspacePath(workspace, item.relativePath);
        let before = '';
        try {
          before = await fs.readFile(abs, 'utf8');
        } catch {
          before = '';
        }
        enriched.push({
          ...item,
          diffPreview: computeSimpleDiff(before, item.content),
        });
      }
      lastBridgePatches = enriched;

      return toolResponse(`${enriched.length} dosya değişikliği bulundu.`, {
        patches: enriched.map((p) => ({
          relativePath: p.relativePath,
          action: p.action,
          mode: p.mode,
          warnings: p.warnings,
          diffPreview: p.diffPreview,
        })),
      });
    }

    case 'omni_web_bridge_apply': {
      const settings = await readSettings();
      const workspace = String(args.workspace ?? settings.workspace).trim() || process.cwd();
      const indices = Array.isArray(args.indices) ? (args.indices as number[]) : [];
      const selected = indices
        .map((i) => lastBridgePatches[i])
        .filter((p): p is ParsedFileChange & { diffPreview: string } => Boolean(p));
      const snapshots = await applyWebBridgeChanges(workspace, selected);
      let checkpointId: string | null = null;
      if (snapshots.length > 0) {
        checkpointId = `cp_bridge_${Date.now()}`;
        checkpoints.set(checkpointId, {
          id: checkpointId,
          label: 'Web Köprü',
          files: snapshots,
        });
      }
      return toolResponse(`${snapshots.length} dosya uygulandı.`, {
        appliedCount: snapshots.length,
        checkpointId,
      });
    }

    default:
      throw new Error(`Bilinmeyen araç: ${name}`);
  }
}

function writeResponse(id: string | number | null | undefined, result: unknown): void {
  if (id === undefined) {
    return;
  }
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
}

function writeError(id: string | number | null | undefined, code: number, message: string): void {
  if (id === undefined) {
    return;
  }
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
}

async function handleRequest(req: JsonRpcRequest): Promise<void> {
  try {
    switch (req.method) {
      case 'initialize':
        writeResponse(req.id, {
          protocolVersion: '2024-11-05',
          capabilities: {
            tools: {},
            resources: {},
          },
          serverInfo: {
            name: 'omni-agent-studio',
            version: '1.0.0',
          },
        });
        break;

      case 'notifications/initialized':
      case 'notifications/cancelled':
        break;

      case 'ping':
        writeResponse(req.id, {});
        break;

      case 'tools/list':
        writeResponse(req.id, { tools: MCP_APP_TOOLS });
        break;

      case 'resources/list':
        writeResponse(req.id, {
          resources: [
            {
              uri: UI_RESOURCE_URI,
              name: 'OmniAgent Studio',
              description: 'Multi-chatbot coding agent workspace inside Google Antigravity App.',
              mimeType: MCP_APP_MIME_TYPE,
              _meta: {
                ui: {
                  csp: {},
                },
              },
            },
          ],
        });
        break;

      case 'resources/read': {
        const uri = String(req.params?.uri ?? '');
        if (uri !== UI_RESOURCE_URI) {
          writeError(req.id, -32602, `Bilinmeyen UI kaynağı: ${uri}`);
          return;
        }
        writeResponse(req.id, {
          contents: [
            {
              uri: UI_RESOURCE_URI,
              mimeType: MCP_APP_MIME_TYPE,
              text: getMcpAppHtml(),
              _meta: {
                ui: {
                  csp: {},
                },
              },
            },
          ],
        });
        break;
      }

      case 'tools/call': {
        const params = req.params ?? {};
        const name = String(params.name ?? '');
        const args =
          typeof params.arguments === 'object' && params.arguments !== null
            ? (params.arguments as Record<string, unknown>)
            : {};
        const res = await handleToolCall(name, args);
        writeResponse(req.id, res);
        break;
      }

      default:
        if (req.id !== undefined) {
          writeError(req.id, -32601, `Desteklenmeyen metot: ${req.method}`);
        }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (req.method === 'tools/call') {
      writeResponse(req.id, {
        isError: true,
        content: [{ type: 'text', text: msg }],
      });
    } else {
      writeError(req.id, -32000, msg);
    }
  }
}

export function startMcpAppServer(): void {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return;
    }
    try {
      const req = JSON.parse(trimmed) as JsonRpcRequest;
      void handleRequest(req);
    } catch {
      writeError(null, -32700, 'Geçersiz JSON-RPC isteği');
    }
  });
}

if (require.main === module) {
  startMcpAppServer();
}
