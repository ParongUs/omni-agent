import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import {
  buildAnthropicPayload,
  buildGeminiPayload,
  buildOpenAIPayload,
  parseAnthropicResponse,
  parseGeminiResponse,
  parseOpenAIResponse,
} from '../src/providers/apiClient';
import { buildCliCommandArgs, stripAnsiCodes } from '../src/providers/cliRunner';
import { AGENT_TOOLS } from '../src/agent/tools';
import { pruneHistoryForContext } from '../src/agent/agentLoop';
import { ChatMessage } from '../src/types';

describe('Multi-provider API client, CLI runner, and context pruning', () => {
  it('builds and parses OpenAI-compatible tool calls and preserves DeepSeek reasoning_content', () => {
    const parsed = parseOpenAIResponse({
      choices: [
        {
          finish_reason: 'tool_calls',
          message: {
            content: 'Kontrol ediyorum.',
            reasoning_content: 'Önce dosyaları listeleyelim.',
            tool_calls: [
              {
                id: 'call_1',
                type: 'function',
                function: { name: 'list_files', arguments: '{"directory":"."}' },
              },
            ],
          },
        },
      ],
      usage: { prompt_tokens: 120, completion_tokens: 45 },
    });

    assert.equal(parsed.text, 'Kontrol ediyorum.');
    assert.equal(parsed.reasoningContent, 'Önce dosyaları listeleyelim.');
    assert.equal(parsed.toolCalls.length, 1);
    assert.equal(parsed.toolCalls[0].name, 'list_files');

    const payload = buildOpenAIPayload(
      'deepseek-reasoner',
      [
        { role: 'user', content: 'list files' },
        {
          role: 'assistant',
          content: parsed.text,
          reasoningContent: parsed.reasoningContent,
          toolCalls: parsed.toolCalls,
        },
      ],
      AGENT_TOOLS,
    );
    const msgs = payload.messages as Array<Record<string, unknown>>;
    assert.equal(msgs[1].reasoning_content, 'Önce dosyaları listeleyelim.');
  });

  it('builds and parses Anthropic Claude messages and tool_use blocks', () => {
    const payload = buildAnthropicPayload(
      'claude-sonnet-4-5',
      [
        { role: 'system', content: 'sys' },
        { role: 'user', content: 'read README' },
        {
          role: 'assistant',
          content: '',
          toolCalls: [{ id: 'tu_1', name: 'read_file', arguments: { path: 'README.md' } }],
        },
        { role: 'tool', toolCallId: 'tu_1', toolName: 'read_file', content: '# Demo' },
      ],
      AGENT_TOOLS,
    );
    assert.equal(payload.system, 'sys');
    assert.equal((payload.messages as unknown[]).length, 3);

    const parsed = parseAnthropicResponse({
      stop_reason: 'tool_use',
      content: [
        { type: 'text', text: 'Okuyorum' },
        { type: 'tool_use', id: 'tu_2', name: 'search_code', input: { query: 'TODO' } },
      ],
      usage: { input_tokens: 50, output_tokens: 20 },
    });

    assert.equal(parsed.text, 'Okuyorum');
    assert.equal(parsed.toolCalls[0].name, 'search_code');
    assert.deepEqual(parsed.toolCalls[0].arguments, { query: 'TODO' });
  });

  it('preserves Gemini thoughtSignature across multi-turn function calls', () => {
    const parsed = parseGeminiResponse({
      candidates: [
        {
          finishReason: 'STOP',
          content: {
            parts: [
              { text: 'internal thought', thought: true },
              { text: 'Bakıyorum.' },
              {
                functionCall: { name: 'read_file', args: { path: 'package.json' } },
                thoughtSignature: 'sig_abc_123',
              },
            ],
          },
        },
      ],
      usageMetadata: { promptTokenCount: 80, candidatesTokenCount: 30 },
    });

    assert.equal(parsed.text, 'Bakıyorum.');
    assert.equal(parsed.toolCalls[0].thoughtSignature, 'sig_abc_123');

    const nextPayload = buildGeminiPayload(
      [
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: parsed.text, toolCalls: parsed.toolCalls },
      ],
      AGENT_TOOLS,
    );
    const contents = nextPayload.contents as Array<{ parts: Array<Record<string, unknown>> }>;
    const fnPart = contents[1].parts.find((p) => 'functionCall' in p);
    assert.equal(fnPart?.thoughtSignature, 'sig_abc_123');
  });

  it('strips ANSI color codes and builds CLI arguments including claude --continue', () => {
    assert.equal(stripAnsiCodes('\u001b[32mOK\u001b[0m tamam'), 'OK tamam');

    const geminiCmd = buildCliCommandArgs('gemini', 'fix bug', 'gemini-2.5-pro', 'turbo');
    assert.equal(geminiCmd.command, 'gemini');
    assert.ok(geminiCmd.args.includes('--yolo'));

    const claudeCmd = buildCliCommandArgs('anthropic', 'devam', 'claude-sonnet-4-5', 'auto', true);
    assert.equal(claudeCmd.command, 'claude');
    assert.ok(claudeCmd.args.includes('--continue'));
    assert.ok(claudeCmd.args.includes('acceptEdits'));

    const codexCmd = buildCliCommandArgs('openai', 'fix bug', 'gpt-4.1', 'auto');
    assert.equal(codexCmd.command, 'codex');
    assert.ok(codexCmd.args.includes('--full-auto'));
  });

  it('prunes old oversized tool outputs while preserving recent tool messages', () => {
    const big = 'x'.repeat(3000);
    const history: ChatMessage[] = [
      { role: 'system', content: 'sys' },
      { role: 'tool', toolName: 'read_file', content: big },
      { role: 'user', content: 'msg1' },
      { role: 'assistant', content: 'ans1' },
      { role: 'tool', toolName: 'read_file', content: big },
    ];
    const pruned = pruneHistoryForContext(history, 2, 200);
    assert.ok(pruned[1].content.length < 400);
    assert.match(pruned[1].content, /bağlam tasarrufu/);
    assert.equal(pruned[4].content.length, 3000);
  });
});
