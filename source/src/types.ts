export type ProviderId =
  | 'gemini'
  | 'openai'
  | 'anthropic'
  | 'grok'
  | 'deepseek'
  | 'openrouter'
  | 'custom';

export type ConnectionMode = 'cli' | 'api' | 'web-bridge';

export type PermissionMode = 'ask' | 'auto' | 'turbo';

export type ApiProtocol = 'openai-compatible' | 'anthropic' | 'gemini';

export interface CliAdapterInfo {
  binary: string;
  displayName: string;
  installHint: string;
  loginHint: string;
  subscriptionNote: string;
  supportsContinue?: boolean;
}

export interface ProviderPreset {
  id: ProviderId;
  name: string;
  shortName: string;
  protocol: ApiProtocol;
  defaultBaseUrl: string;
  defaultModel: string;
  suggestedModels: string[];
  webChatUrl: string;
  apiKeyUrl: string;
  requiresApiKey: boolean;
  cli?: CliAdapterInfo;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  /** Preserved for Gemini 2.5 / 3.x thinking models across multi-turn function calls. */
  thoughtSignature?: string;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  toolCalls?: ToolCall[];
  toolCallId?: string;
  toolName?: string;
  /** Preserved for reasoning models (e.g. DeepSeek Reasoner) on multi-turn tool calls. */
  reasoningContent?: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  mutating: boolean;
  requiresTerminal?: boolean;
  parameters: {
    type: 'object';
    properties: Record<
      string,
      {
        type: string;
        description: string;
      }
    >;
    required: string[];
  };
}

export interface ChangedFileSnapshot {
  relativePath: string;
  existedBefore: boolean;
  beforeContent: string;
  afterContent: string;
}

export interface ToolExecutionResult {
  ok: boolean;
  output: string;
  changedFile?: ChangedFileSnapshot;
}

export interface ApiCompletionResponse {
  text: string;
  toolCalls: ToolCall[];
  usage?: TokenUsage;
  finishReason?: string;
  reasoningContent?: string;
}

export interface CliStatus {
  providerId: ProviderId;
  binary: string;
  displayName: string;
  installed: boolean;
  path?: string;
  installHint: string;
  loginHint: string;
  subscriptionNote: string;
}

export interface ParsedFileChange {
  relativePath: string;
  content: string;
  action: 'create' | 'update';
  mode: 'full' | 'patch';
  language?: string;
  warnings: string[];
}

export interface CheckpointEntry {
  id: string;
  label: string;
  files: ChangedFileSnapshot[];
}
