import {
  ApiCompletionResponse,
  ChatMessage,
  ProviderId,
  ToolCall,
  ToolDefinition,
} from '../types';
import { PROVIDER_CATALOG } from './catalog';

export interface ApiRequestOptions {
  providerId: ProviderId;
  model: string;
  apiKey?: string;
  baseUrl?: string;
  messages: ChatMessage[];
  tools: ToolDefinition[];
  signal?: AbortSignal;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

const DEFAULT_API_TIMEOUT_MS = 120_000;

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

function safeJsonParse(raw: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : { raw };
  } catch {
    return { raw };
  }
}

export function buildOpenAIPayload(
  model: string,
  messages: ChatMessage[],
  tools: ToolDefinition[],
): Record<string, unknown> {
  const mappedMessages = messages.map((msg) => {
    if (msg.role === 'assistant' && msg.toolCalls && msg.toolCalls.length > 0) {
      const assistantMsg: Record<string, unknown> = {
        role: 'assistant',
        content: msg.content || null,
        tool_calls: msg.toolCalls.map((tc) => ({
          id: tc.id,
          type: 'function',
          function: {
            name: tc.name,
            arguments: JSON.stringify(tc.arguments),
          },
        })),
      };
      if (msg.reasoningContent) {
        assistantMsg.reasoning_content = msg.reasoningContent;
      }
      return assistantMsg;
    }
    if (msg.role === 'tool') {
      return {
        role: 'tool',
        tool_call_id: msg.toolCallId ?? '',
        content: msg.content,
      };
    }
    const baseMsg: Record<string, unknown> = {
      role: msg.role,
      content: msg.content,
    };
    if (msg.role === 'assistant' && msg.reasoningContent) {
      baseMsg.reasoning_content = msg.reasoningContent;
    }
    return baseMsg;
  });

  const payload: Record<string, unknown> = {
    model,
    messages: mappedMessages,
  };

  if (tools.length > 0) {
    payload.tools = tools.map((tool) => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      },
    }));
    payload.tool_choice = 'auto';
  }

  return payload;
}

export function parseOpenAIResponse(data: Record<string, unknown>): ApiCompletionResponse {
  const choices = Array.isArray(data.choices) ? data.choices : [];
  const first = (choices[0] as Record<string, unknown> | undefined) ?? {};
  const message = (first.message as Record<string, unknown> | undefined) ?? {};

  let text = '';
  if (typeof message.content === 'string') {
    text = message.content;
  } else if (Array.isArray(message.content)) {
    text = message.content
      .map((part) =>
        typeof part === 'object' && part && 'text' in part
          ? String((part as { text: unknown }).text)
          : '',
      )
      .join('');
  }

  const reasoningContent =
    typeof message.reasoning_content === 'string' ? message.reasoning_content : undefined;

  const rawToolCalls = Array.isArray(message.tool_calls) ? message.tool_calls : [];
  const toolCalls: ToolCall[] = rawToolCalls.map((item, idx) => {
    const tc = item as Record<string, unknown>;
    const fn = (tc.function as Record<string, unknown> | undefined) ?? {};
    const argStr =
      typeof fn.arguments === 'string' ? fn.arguments : JSON.stringify(fn.arguments ?? {});
    return {
      id: typeof tc.id === 'string' ? tc.id : `call_${idx}`,
      name: typeof fn.name === 'string' ? fn.name : 'unknown',
      arguments: safeJsonParse(argStr),
    };
  });

  const usageObj = data.usage as Record<string, unknown> | undefined;
  const usage = usageObj
    ? {
        inputTokens: Number(usageObj.prompt_tokens ?? 0),
        outputTokens: Number(usageObj.completion_tokens ?? 0),
      }
    : undefined;

  return {
    text,
    toolCalls,
    usage,
    reasoningContent,
    finishReason: typeof first.finish_reason === 'string' ? first.finish_reason : undefined,
  };
}

export function buildAnthropicPayload(
  model: string,
  messages: ChatMessage[],
  tools: ToolDefinition[],
): Record<string, unknown> {
  const systemParts: string[] = [];
  const mappedMessages: Array<{ role: 'user' | 'assistant'; content: unknown }> = [];

  for (const msg of messages) {
    if (msg.role === 'system') {
      systemParts.push(msg.content);
      continue;
    }

    if (msg.role === 'assistant') {
      const blocks: Array<Record<string, unknown>> = [];
      if (msg.content) {
        blocks.push({ type: 'text', text: msg.content });
      }
      if (msg.toolCalls) {
        for (const tc of msg.toolCalls) {
          blocks.push({
            type: 'tool_use',
            id: tc.id,
            name: tc.name,
            input: tc.arguments,
          });
        }
      }
      mappedMessages.push({
        role: 'assistant',
        content: blocks.length > 0 ? blocks : [{ type: 'text', text: '' }],
      });
      continue;
    }

    if (msg.role === 'tool') {
      const block = {
        type: 'tool_result',
        tool_use_id: msg.toolCallId ?? '',
        content: msg.content,
      };
      const prev = mappedMessages[mappedMessages.length - 1];
      if (prev && prev.role === 'user' && Array.isArray(prev.content)) {
        (prev.content as Array<unknown>).push(block);
      } else {
        mappedMessages.push({
          role: 'user',
          content: [block],
        });
      }
      continue;
    }

    mappedMessages.push({
      role: 'user',
      content: msg.content,
    });
  }

  const payload: Record<string, unknown> = {
    model,
    max_tokens: 8192,
    messages: mappedMessages,
  };

  if (systemParts.length > 0) {
    payload.system = systemParts.join('\n\n');
  }

  if (tools.length > 0) {
    payload.tools = tools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      input_schema: tool.parameters,
    }));
  }

  return payload;
}

export function parseAnthropicResponse(data: Record<string, unknown>): ApiCompletionResponse {
  const contentBlocks = Array.isArray(data.content) ? data.content : [];
  const textParts: string[] = [];
  const toolCalls: ToolCall[] = [];

  for (const rawBlock of contentBlocks) {
    const block = rawBlock as Record<string, unknown>;
    if (block.type === 'text' && typeof block.text === 'string') {
      textParts.push(block.text);
    } else if (block.type === 'tool_use') {
      toolCalls.push({
        id: typeof block.id === 'string' ? block.id : `tool_${toolCalls.length}`,
        name: typeof block.name === 'string' ? block.name : 'unknown',
        arguments:
          typeof block.input === 'object' && block.input !== null
            ? (block.input as Record<string, unknown>)
            : {},
      });
    }
  }

  const usageObj = data.usage as Record<string, unknown> | undefined;
  const usage = usageObj
    ? {
        inputTokens: Number(usageObj.input_tokens ?? 0),
        outputTokens: Number(usageObj.output_tokens ?? 0),
      }
    : undefined;

  return {
    text: textParts.join('\n'),
    toolCalls,
    usage,
    finishReason: typeof data.stop_reason === 'string' ? data.stop_reason : undefined,
  };
}

export function buildGeminiPayload(
  messages: ChatMessage[],
  tools: ToolDefinition[],
): Record<string, unknown> {
  const systemParts: string[] = [];
  const contents: Array<{ role: 'user' | 'model'; parts: Array<Record<string, unknown>> }> = [];

  for (const msg of messages) {
    if (msg.role === 'system') {
      systemParts.push(msg.content);
      continue;
    }

    if (msg.role === 'assistant') {
      const parts: Array<Record<string, unknown>> = [];
      if (msg.content) {
        parts.push({ text: msg.content });
      }
      if (msg.toolCalls) {
        for (const tc of msg.toolCalls) {
          const fnPart: Record<string, unknown> = {
            functionCall: {
              name: tc.name,
              args: tc.arguments,
            },
          };
          // Preserve thoughtSignature required by Gemini 2.5 / 3.x thinking models
          if (tc.thoughtSignature) {
            fnPart.thoughtSignature = tc.thoughtSignature;
          }
          parts.push(fnPart);
        }
      }
      if (parts.length > 0) {
        contents.push({ role: 'model', parts });
      }
      continue;
    }

    if (msg.role === 'tool') {
      const fnPart = {
        functionResponse: {
          name: msg.toolName ?? 'tool',
          response: {
            result: msg.content,
          },
        },
      };
      const prev = contents[contents.length - 1];
      if (prev && prev.role === 'user' && prev.parts.every((p) => 'functionResponse' in p)) {
        prev.parts.push(fnPart);
      } else {
        contents.push({ role: 'user', parts: [fnPart] });
      }
      continue;
    }

    contents.push({
      role: 'user',
      parts: [{ text: msg.content }],
    });
  }

  const payload: Record<string, unknown> = { contents };

  if (systemParts.length > 0) {
    payload.systemInstruction = {
      parts: [{ text: systemParts.join('\n\n') }],
    };
  }

  if (tools.length > 0) {
    payload.tools = [
      {
        functionDeclarations: tools.map((tool) => ({
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters,
        })),
      },
    ];
  }

  return payload;
}

export function parseGeminiResponse(data: Record<string, unknown>): ApiCompletionResponse {
  const candidates = Array.isArray(data.candidates) ? data.candidates : [];
  const first = (candidates[0] as Record<string, unknown> | undefined) ?? {};
  const content = (first.content as Record<string, unknown> | undefined) ?? {};
  const parts = Array.isArray(content.parts) ? content.parts : [];

  const textParts: string[] = [];
  const toolCalls: ToolCall[] = [];

  for (const rawPart of parts) {
    const part = rawPart as Record<string, unknown>;
    if (typeof part.text === 'string' && !part.thought) {
      textParts.push(part.text);
    }
    if (typeof part.functionCall === 'object' && part.functionCall !== null) {
      const fc = part.functionCall as Record<string, unknown>;
      const thoughtSig =
        typeof part.thoughtSignature === 'string'
          ? part.thoughtSignature
          : typeof part.thought_signature === 'string'
            ? part.thought_signature
            : undefined;

      toolCalls.push({
        id: `gemini_call_${Date.now()}_${toolCalls.length}`,
        name: typeof fc.name === 'string' ? fc.name : 'unknown',
        arguments:
          typeof fc.args === 'object' && fc.args !== null
            ? (fc.args as Record<string, unknown>)
            : {},
        thoughtSignature: thoughtSig,
      });
    }
  }

  const usageObj = data.usageMetadata as Record<string, unknown> | undefined;
  const usage = usageObj
    ? {
        inputTokens: Number(usageObj.promptTokenCount ?? 0),
        outputTokens: Number(usageObj.candidatesTokenCount ?? 0),
      }
    : undefined;

  return {
    text: textParts.join(''),
    toolCalls,
    usage,
    finishReason: typeof first.finishReason === 'string' ? first.finishReason : undefined,
  };
}

function formatFriendlyHttpError(providerShortName: string, status: number, detail: string): string {
  if (status === 401 || status === 403) {
    return `${providerShortName} yetkilendirme hatası (HTTP ${status}): API anahtarınız geçersiz veya yetkisiz. Ayarlar (⚙) menüsünden kontrol edin.\nDetay: ${detail}`;
  }
  if (status === 429) {
    return `${providerShortName} kota / hız limiti aşıldı (HTTP 429). Biraz bekleyip tekrar deneyin veya başka bir sağlayıcı/modele geçin.\nDetay: ${detail}`;
  }
  return `${providerShortName} API hatası (HTTP ${status}): ${detail}`;
}

export async function callProviderApi(options: ApiRequestOptions): Promise<ApiCompletionResponse> {
  const preset = PROVIDER_CATALOG[options.providerId];
  const baseUrl = stripTrailingSlash(options.baseUrl?.trim() || preset.defaultBaseUrl);
  const apiKey = options.apiKey?.trim() || '';
  const fetchFn = options.fetchImpl ?? fetch;

  if (preset.requiresApiKey && !apiKey) {
    throw new Error(
      `${preset.name} için API anahtarı kayıtlı değil. Sağ üstteki Ayarlar (⚙) menüsünden anahtarınızı ekleyin veya Abonelik CLI / Web Köprüsü moduna geçin.`,
    );
  }

  let url: string;
  let headers: Record<string, string>;
  let body: Record<string, unknown>;

  if (preset.protocol === 'gemini') {
    url = `${baseUrl}/models/${encodeURIComponent(options.model)}:generateContent`;
    headers = {
      'content-type': 'application/json',
      'x-goog-api-key': apiKey,
    };
    body = buildGeminiPayload(options.messages, options.tools);
  } else if (preset.protocol === 'anthropic') {
    url = `${baseUrl}/messages`;
    headers = {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    };
    body = buildAnthropicPayload(options.model, options.messages, options.tools);
  } else {
    url = `${baseUrl}/chat/completions`;
    headers = {
      'content-type': 'application/json',
    };
    if (apiKey) {
      headers.authorization = `Bearer ${apiKey}`;
    }
    if (options.providerId === 'openrouter') {
      headers['HTTP-Referer'] = 'https://github.com/omni-agent-bridge';
      headers['X-Title'] = 'OmniAgent IDE Extension';
    }
    body = buildOpenAIPayload(options.model, options.messages, options.tools);
  }

  const timeoutController = new AbortController();
  const timeoutMs = options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS;
  const timer = setTimeout(() => timeoutController.abort(), timeoutMs);

  const onUserAbort = () => timeoutController.abort();
  if (options.signal) {
    if (options.signal.aborted) {
      clearTimeout(timer);
      throw new Error('İşlem kullanıcı tarafından durduruldu.');
    }
    options.signal.addEventListener('abort', onUserAbort, { once: true });
  }

  let response: Response;
  try {
    response = await fetchFn(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: timeoutController.signal,
    });
  } catch (err) {
    if (options.signal?.aborted) {
      throw new Error('İşlem kullanıcı tarafından durduruldu.');
    }
    if (timeoutController.signal.aborted) {
      throw new Error(`${preset.shortName} API isteği zaman aşımına uğradı (${Math.round(timeoutMs / 1000)} sn).`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', onUserAbort);
  }

  const rawText = await response.text();
  if (!response.ok) {
    let errDetail = rawText.slice(0, 600);
    try {
      const parsed = JSON.parse(rawText);
      const nestedMsg =
        parsed?.error?.message || parsed?.message || parsed?.detail || rawText.slice(0, 600);
      errDetail = String(nestedMsg);
    } catch {
      // keep rawText slice
    }
    throw new Error(formatFriendlyHttpError(preset.shortName, response.status, errDetail));
  }

  const json = JSON.parse(rawText) as Record<string, unknown>;

  if (preset.protocol === 'gemini') {
    return parseGeminiResponse(json);
  }
  if (preset.protocol === 'anthropic') {
    return parseAnthropicResponse(json);
  }
  return parseOpenAIResponse(json);
}
