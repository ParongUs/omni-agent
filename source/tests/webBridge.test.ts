import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  applyWebBridgeChanges,
  detectTruncationWarnings,
  packWorkspaceContextPrompt,
  parseWebChatResponse,
} from '../src/bridge/webBridge';

describe('Web Bridge context packer & patch parser', () => {
  it('packs selected workspace files and parses <<<FILE:...>>> blocks safely', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'omni-bridge-test-'));
    try {
      await fs.mkdir(path.join(tmpDir, 'src'), { recursive: true });
      await fs.writeFile(path.join(tmpDir, 'src/app.ts'), 'console.log("old");\n', 'utf8');

      const prompt = await packWorkspaceContextPrompt(tmpDir, ['src/app.ts'], 'Mesajı güncelle');
      assert.match(prompt, /<<<FILE:src\/app\.ts>>>/);
      assert.match(prompt, /<<<EDIT:/);
      assert.match(prompt, /Mesajı güncelle/);

      const botReply = [
        'İşte güncellenmiş dosyalar:',
        '<<<FILE:src/app.ts>>>',
        'console.log("new");',
        '<<<END_FILE>>>',
        '<<<FILE:src/util.ts>>>',
        'export const PI = 3.14;',
        '<<<END_FILE>>>',
        '<<<FILE:../escape.txt>>>',
        'should be ignored',
        '<<<END_FILE>>>',
      ].join('\n');

      const parsed = await parseWebChatResponse(tmpDir, botReply);
      assert.equal(parsed.length, 2);
      assert.equal(parsed[0].relativePath, 'src/app.ts');
      assert.equal(parsed[0].action, 'update');
      assert.equal(parsed[1].relativePath, 'src/util.ts');
      assert.equal(parsed[1].action, 'create');

      const snaps = await applyWebBridgeChanges(tmpDir, parsed);
      assert.equal(snaps.length, 2);
      const updated = await fs.readFile(path.join(tmpDir, 'src/app.ts'), 'utf8');
      assert.equal(updated, 'console.log("new");');
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('supports surgical <<<EDIT:...>>> SEARCH/REPLACE patches without touching the rest of the file', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'omni-bridge-edit-'));
    try {
      await fs.mkdir(path.join(tmpDir, 'src'), { recursive: true });
      await fs.writeFile(
        path.join(tmpDir, 'src/calc.ts'),
        'export const a = 1;\nexport const b = 2;\nexport const c = 3;\n',
        'utf8',
      );

      const reply = [
        '<<<EDIT:src/calc.ts>>>',
        '<<<SEARCH>>>',
        'export const b = 2;',
        '<<<REPLACE>>>',
        'export const b = 200;',
        '<<<END_EDIT>>>',
      ].join('\n');

      const parsed = await parseWebChatResponse(tmpDir, reply);
      assert.equal(parsed.length, 1);
      assert.equal(parsed[0].mode, 'patch');
      assert.equal(parsed[0].warnings.length, 0);
      assert.equal(
        parsed[0].content,
        'export const a = 1;\nexport const b = 200;\nexport const c = 3;\n',
      );
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('extracts file paths from first-line comments inside normal fenced code blocks', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'omni-bridge-comment-'));
    try {
      const reply = '```ts\n// src/helper.ts\nexport const ok = true;\n```';
      const parsed = await parseWebChatResponse(tmpDir, reply);
      assert.equal(parsed.length, 1);
      assert.equal(parsed[0].relativePath, 'src/helper.ts');
      assert.equal(parsed[0].content, 'export const ok = true;');
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('flags placeholder comments and major file shrinkage as truncation warnings', () => {
    const original = 'a'.repeat(500);
    const warnings = detectTruncationWarnings(
      original,
      '// ... existing code ...\nconsole.log("only snippet");',
      'full',
    );
    assert.ok(warnings.length >= 2);
  });
});
