import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  applyCrlfSafeEdit,
  executeAgentTool,
  previewToolFileChange,
  resolveSafeWorkspacePath,
  revertFileSnapshots,
} from '../src/agent/tools';

describe('Workspace coding agent tools', () => {
  it('blocks path traversal outside workspace root', () => {
    const root = '/tmp/fake-workspace';
    assert.throws(() => resolveSafeWorkspacePath(root, '../etc/passwd'), /Güvenlik engeli/);
    assert.throws(() => resolveSafeWorkspacePath(root, '/etc/passwd'), /Güvenlik engeli/);
    assert.equal(resolveSafeWorkspacePath(root, 'src/index.ts'), path.resolve(root, 'src/index.ts'));
  });

  it('edits Windows CRLF files cleanly using LF old_text and preserves CRLF line endings', () => {
    const crlfOriginal = 'const a = 1;\r\nconst b = 2;\r\nconsole.log(a + b);\r\n';
    const res = applyCrlfSafeEdit(crlfOriginal, 'const b = 2;\nconsole.log(a + b);', 'const b = 42;\nconsole.log(a * b);');
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.afterContent, 'const a = 1;\r\nconst b = 42;\r\nconsole.log(a * b);\r\n');
    }
  });

  it('supports write_file, read_file, edit_file, search_code, list_files, diff preview, and revert', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'omni-agent-test-'));
    try {
      const writeRes = await executeAgentTool(tmpDir, 'write_file', {
        path: 'src/hello.ts',
        content: 'export function greet(name: string) {\n  return `Merhaba ${name}`;\n}\n',
      });
      assert.equal(writeRes.ok, true);
      assert.equal(writeRes.changedFile?.relativePath, 'src/hello.ts');
      assert.equal(writeRes.changedFile?.existedBefore, false);

      const preview = await previewToolFileChange(tmpDir, 'edit_file', {
        path: 'src/hello.ts',
        old_text: 'Merhaba',
        new_text: 'Selam',
      });
      assert.ok(preview);
      assert.match(preview.afterContent, /Selam/);

      const editRes = await executeAgentTool(tmpDir, 'edit_file', {
        path: 'src/hello.ts',
        old_text: 'Merhaba',
        new_text: 'Selam',
      });
      assert.equal(editRes.ok, true);

      const readRes = await executeAgentTool(tmpDir, 'read_file', { path: 'src/hello.ts' });
      assert.equal(readRes.ok, true);
      assert.match(readRes.output, /Selam/);

      const searchRes = await executeAgentTool(tmpDir, 'search_code', { query: 'Selam' });
      assert.equal(searchRes.ok, true);
      assert.match(searchRes.output, /src\/hello\.ts:2:/);

      const listRes = await executeAgentTool(tmpDir, 'list_files', {});
      assert.equal(listRes.ok, true);
      assert.match(listRes.output, /src\/hello\.ts/);

      // Revert only edit -> restores "Merhaba"
      assert.ok(editRes.changedFile);
      await revertFileSnapshots(tmpDir, [editRes.changedFile]);
      const restored = await fs.readFile(path.join(tmpDir, 'src/hello.ts'), 'utf8');
      assert.match(restored, /Merhaba/);

      // Revert initial write -> removes newly created file
      assert.ok(writeRes.changedFile);
      await revertFileSnapshots(tmpDir, [writeRes.changedFile]);
      await assert.rejects(() => fs.access(path.join(tmpDir, 'src/hello.ts')));
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
