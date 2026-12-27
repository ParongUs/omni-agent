#!/usr/bin/env node
/**
 * OmniAgent MCP Subagent Server (stdio JSON-RPC 2.0)
 *
 * Allows Google Antigravity (or any MCP-compatible coding agent) to delegate
 * subagent tasks to Gemini, ChatGPT, Claude, Grok, DeepSeek, OpenRouter,
 * Ollama, or official subscription CLIs (gemini / claude / codex) using
 * their own separate quotas.
 */
import * as readline from 'readline';
import { runCodingAgentLoop } from '../agent/agentLoop';
import { BASE_AGENT_TOOLS, READONLY_SUBAGENT_TOOLS } from '../agent/tools';
import { PROVIDER_CATALOG } from '../providers/catalog';
import { detectInstalledClis, runSubscriptionCli } from '../providers/cliRunner';
import { PermissionMode, ProviderId } from '../types';

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

const ENV_KEY_MAP: Record<ProviderId, string> = {
  gemini: 'GEMINI_API_KEY',
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  grok: 'XAI_API_KEY',
  deepseek: 'DEEPSEEK_API_KEY',
  openrouter: 'OPENROUTER_API_KEY',
  custom: 'OMNI_CUSTOM_API_KEY',
};

function writeResponse(id: string | number | null | undefined, result: unknown): void {
  if (id === undefined) {
    return;
  }
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
}

function writeError(
  id: string | number | null | undefined,
  code: number,
  message: string,
): void {
  if (id === undefined) {
    return;
  }
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
}

const MCP_TOOLS = [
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
          description: '"api" (API anahtarı ile coding agent) veya "cli" (gemini/claude/codex abonelik CLI).',
        },
        model: {
          type: 'string',
          description: 'Opsiyonel model adı (boşsa sağlayıcının varsayılanı).',
        },
        task: {
          type: 'string',
          description: 'Alt ajanın yapacağı net görev açıklaması.',
        },
        workspace: {
          type: 'string',
          description: 'Çalışma alanı klasör yolu (boşsa mevcut çalışma dizini).',
        },
        access: {
          type: 'string',
          enum: ['readonly', 'edit'],
          description: 'API modunda salt-okunur ("readonly") veya düzenleme ("edit") izni.',
        },
      },
      required: ['provider', 'task'],
    },
  },
  {
    name: 'list_subagent_providers',
    description:
      'OmniAgent MCP sunucusunda kullanılabilir chatbot sağlayıcılarını, ortam değişkeni anahtar durumlarını ve kurulu resmi CLI araçlarını listeler.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

async function handleToolCall(name: string, args: Record<string, unknown>): Promise<string> {
  if (name === 'list_subagent_providers') {
    const clis = await detectInstalledClis();
    const providers = (Object.keys(PROVIDER_CATALOG) as ProviderId[]).map((id) => {
      const preset = PROVIDER_CATALOG[id];
      const envVar = ENV_KEY_MAP[id];
      const cli = clis.find((c) => c.providerId === id);
      return {
        id,
        name: preset.name,
        defaultModel: preset.defaultModel,
        envVar,
        apiKeyConfigured: Boolean(process.env[envVar]),
        cliBinary: cli?.binary ?? null,
        cliInstalled: cli?.installed ?? false,
      };
    });
    return JSON.stringify({ providers }, null, 2);
  }

  if (name === 'run_chatbot_subagent') {
    const providerId = String(args.provider ?? 'gemini') as ProviderId;
    if (!PROVIDER_CATALOG[providerId]) {
      throw new Error(`Geçersiz sağlayıcı: ${providerId}`);
    }
    const mode = String(args.mode ?? 'api');
    const task = String(args.task ?? '').trim();
    const workspaceRoot = String(args.workspace ?? process.cwd());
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
      return chunks.join('') || res.stdout;
    }

    const apiKey = process.env[ENV_KEY_MAP[providerId]];
    const baseUrl =
      providerId === 'custom' ? process.env.OMNI_CUSTOM_BASE_URL || preset.defaultBaseUrl : undefined;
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
      subagentRole: `${preset.shortName} MCP Alt Ajanı`,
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
    return `${header}${outputs.join('\n\n') || '(Alt ajan tamamlandı.)'}`;
  }

  throw new Error(`Bilinmeyen MCP aracı: ${name}`);
}

async function handleRequest(req: JsonRpcRequest): Promise<void> {
  try {
    switch (req.method) {
      case 'initialize':
        writeResponse(req.id, {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'omni-agent-subagent', version: '1.1.0' },
        });
        break;
      case 'notifications/initialized':
        break;
      case 'tools/list':
        writeResponse(req.id, { tools: MCP_TOOLS });
        break;
      case 'tools/call': {
        const params = req.params ?? {};
        const name = String(params.name ?? '');
        const args =
          typeof params.arguments === 'object' && params.arguments !== null
            ? (params.arguments as Record<string, unknown>)
            : {};
        const text = await handleToolCall(name, args);
        writeResponse(req.id, {
          content: [{ type: 'text', text }],
        });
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

export function startMcpServer(): void {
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
  startMcpServer();
}
