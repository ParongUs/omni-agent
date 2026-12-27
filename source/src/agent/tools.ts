import { exec } from 'child_process';
import * as fs from 'fs/promises';
import * as path from 'path';
import { promisify } from 'util';
import { ChangedFileSnapshot, ToolDefinition, ToolExecutionResult } from '../types';

const execAsync = promisify(exec);

const IGNORED_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  'out',
  'out-test',
  'build',
  '.next',
  '.nuxt',
  '__pycache__',
  '.venv',
  'venv',
  'target',
  '.gradle',
]);

const MAX_OUTPUT_CHARS = 18_000;

export const BASE_AGENT_TOOLS: ToolDefinition[] = [
  {
    name: 'list_files',
    description:
      'Çalışma alanındaki (workspace) dosya ve klasörleri listeler. Proje yapısını keşfetmek için kullanın.',
    mutating: false,
    parameters: {
      type: 'object',
      properties: {
        directory: {
          type: 'string',
          description: 'Listelenecek göreceli klasör yolu (kök için "." veya boş bırakın).',
        },
        max_depth: {
          type: 'number',
          description: 'Maksimum derinlik (varsayılan: 3).',
        },
      },
      required: [],
    },
  },
  {
    name: 'read_file',
    description: 'Çalışma alanındaki bir dosyanın içeriğini satır numaralarıyla okur.',
    mutating: false,
    parameters: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Okunacak dosyanın workspace köküne göre göreceli yolu.',
        },
        start_line: {
          type: 'number',
          description: 'Başlangıç satırı (1 tabanlı, opsiyonel).',
        },
        end_line: {
          type: 'number',
          description: 'Bitiş satırı (dahil, opsiyonel).',
        },
      },
      required: ['path'],
    },
  },
  {
    name: 'search_code',
    description: 'Çalışma alanındaki dosyalarda metin veya regex arar.',
    mutating: false,
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Aranacak metin veya düzenli ifade.',
        },
        directory: {
          type: 'string',
          description: 'Arama yapılacak alt klasör (opsiyonel, varsayılan ".").',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'write_file',
    description: 'Yeni bir dosya oluşturur veya mevcut bir dosyanın tamamını yeni içerikle yazar.',
    mutating: true,
    parameters: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Yazılacak dosyanın workspace köküne göre göreceli yolu.',
        },
        content: {
          type: 'string',
          description: 'Dosyaya yazılacak tam metin içeriği.',
        },
      },
      required: ['path', 'content'],
    },
  },
  {
    name: 'edit_file',
    description:
      'Mevcut bir dosyada belirli bir kod bloğunu (old_text) yeni kod bloğuyla (new_text) değiştirir. CRLF/LF satır sonu farklarını otomatik tolere eder.',
    mutating: true,
    parameters: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Düzenlenecek dosyanın workspace köküne göre göreceli yolu.',
        },
        old_text: {
          type: 'string',
          description: 'Dosyada birebir eşleşmesi gereken eski metin bloğu.',
        },
        new_text: {
          type: 'string',
          description: 'Yerine konacak yeni metin bloğu.',
        },
      },
      required: ['path', 'old_text', 'new_text'],
    },
  },
  {
    name: 'run_command',
    description:
      'Çalışma alanı kök klasöründe bir terminal/shell komutu çalıştırır (örn. test, build, git status).',
    mutating: true,
    requiresTerminal: true,
    parameters: {
      type: 'object',
      properties: {
        command: {
          type: 'string',
          description: 'Çalıştırılacak shell komutu.',
        },
      },
      required: ['command'],
    },
  },
];

export const DELEGATE_SUBAGENT_TOOL: ToolDefinition = {
  name: 'delegate_subagent',
  description:
    'Bir alt görevi başka bir chatbot sağlayıcısına/modeline izole alt ajan (subagent) olarak devreder. Araştırma, kod inceleme, test yazma veya belirli bir modülü düzenleme için kullanın.',
  mutating: false,
  parameters: {
    type: 'object',
    properties: {
      provider: {
        type: 'string',
        description:
          'Alt ajan sağlayıcısı: gemini, openai, anthropic, grok, deepseek, openrouter veya custom. Boş bırakılırsa ana sağlayıcı kullanılır.',
      },
      model: {
        type: 'string',
        description: 'Opsiyonel model adı (boş bırakılırsa sağlayıcının varsayılan modeli kullanılır).',
      },
      role: {
        type: 'string',
        description: 'Alt ajanın rolü (örn. "Kod İnceleyici", "Test Yazarı", "Araştırmacı").',
      },
      task: {
        type: 'string',
        description: 'Alt ajanın tamamlayacağı net, kendi içinde eksiksiz görev açıklaması.',
      },
      access: {
        type: 'string',
        description:
          '"readonly" (yalnızca dosya okuma/arama, varsayılan) veya "edit" (dosya düzenleme ve araç kullanımı).',
      },
    },
    required: ['task'],
  },
};

export const AGENT_TOOLS: ToolDefinition[] = [...BASE_AGENT_TOOLS, DELEGATE_SUBAGENT_TOOL];

export const READONLY_SUBAGENT_TOOLS: ToolDefinition[] = BASE_AGENT_TOOLS.filter(
  (t) => !t.mutating,
);

export function resolveSafeWorkspacePath(workspaceRoot: string, targetPath: string): string {
  const rootResolved = path.resolve(workspaceRoot);
  const candidate = path.resolve(rootResolved, targetPath || '.');
  const relative = path.relative(rootResolved, candidate);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`Güvenlik engeli: "${targetPath}" çalışma alanının dışına çıkıyor.`);
  }

  return candidate;
}

/**
 * Performs CRLF-tolerant exact search-and-replace while preserving the file's
 * original line-ending style (CRLF vs LF).
 */
export function applyCrlfSafeEdit(
  beforeContent: string,
  oldText: string,
  newText: string,
): { ok: true; afterContent: string } | { ok: false; error: string } {
  const usesCrlf = beforeContent.includes('\r\n');
  const normalizedFile = beforeContent.replace(/\r\n/g, '\n');
  const normalizedOld = oldText.replace(/\r\n/g, '\n');
  const normalizedNew = newText.replace(/\r\n/g, '\n');

  const firstIdx = normalizedFile.indexOf(normalizedOld);
  if (firstIdx === -1) {
    return {
      ok: false,
      error: 'old_text dosyada bulunamadı. Önce read_file ile güncel içeriği kontrol edin.',
    };
  }
  const secondIdx = normalizedFile.indexOf(normalizedOld, firstIdx + normalizedOld.length);
  if (secondIdx !== -1) {
    return {
      ok: false,
      error: 'old_text dosyada birden fazla yerde geçiyor. Daha özgün bir bağlam verin.',
    };
  }

  const replacedNormalized =
    normalizedFile.slice(0, firstIdx) +
    normalizedNew +
    normalizedFile.slice(firstIdx + normalizedOld.length);

  const afterContent = usesCrlf ? replacedNormalized.replace(/\n/g, '\r\n') : replacedNormalized;
  return { ok: true, afterContent };
}

function truncateOutput(text: string): string {
  if (text.length <= MAX_OUTPUT_CHARS) {
    return text;
  }
  return `${text.slice(0, MAX_OUTPUT_CHARS)}\n\n... [çıktı ${text.length - MAX_OUTPUT_CHARS} karakter kısaltıldı]`;
}

async function listFilesRecursive(
  rootDir: string,
  currentDir: string,
  depth: number,
  maxDepth: number,
  results: string[],
  maxEntries: number,
): Promise<void> {
  if (depth > maxDepth || results.length >= maxEntries) {
    return;
  }

  const entries = await fs.readdir(currentDir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    if (results.length >= maxEntries) {
      break;
    }
    if (IGNORED_DIRS.has(entry.name)) {
      continue;
    }

    const fullPath = path.join(currentDir, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      results.push(`${relPath}/`);
      await listFilesRecursive(rootDir, fullPath, depth + 1, maxDepth, results, maxEntries);
    } else {
      results.push(relPath);
    }
  }
}

async function searchCodeRecursive(
  rootDir: string,
  currentDir: string,
  regex: RegExp,
  matches: string[],
  maxMatches: number,
): Promise<void> {
  if (matches.length >= maxMatches) {
    return;
  }

  const entries = await fs.readdir(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    if (matches.length >= maxMatches) {
      break;
    }
    if (IGNORED_DIRS.has(entry.name)) {
      continue;
    }

    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      await searchCodeRecursive(rootDir, fullPath, regex, matches, maxMatches);
    } else if (entry.isFile()) {
      try {
        const stat = await fs.stat(fullPath);
        if (stat.size > 512 * 1024) {
          continue;
        }
        const buf = await fs.readFile(fullPath);
        if (buf.includes(0)) {
          continue;
        }
        const text = buf.toString('utf8');
        const lines = text.split(/\r?\n/);
        const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
        for (let i = 0; i < lines.length; i++) {
          if (regex.test(lines[i])) {
            matches.push(`${relPath}:${i + 1}: ${lines[i].trim().slice(0, 200)}`);
            if (matches.length >= maxMatches) {
              break;
            }
          }
        }
      } catch {
        // ignore unreadable files
      }
    }
  }
}

export async function previewToolFileChange(
  workspaceRoot: string,
  toolName: string,
  args: Record<string, unknown>,
): Promise<ChangedFileSnapshot | undefined> {
  if (toolName !== 'write_file' && toolName !== 'edit_file') {
    return undefined;
  }

  const relPath = String(args.path ?? '').trim();
  if (!relPath) {
    return undefined;
  }

  const absPath = resolveSafeWorkspacePath(workspaceRoot, relPath);
  let existedBefore = true;
  let beforeContent = '';
  try {
    beforeContent = await fs.readFile(absPath, 'utf8');
  } catch {
    existedBefore = false;
    beforeContent = '';
  }

  const normalizedRel = path.relative(workspaceRoot, absPath).replace(/\\/g, '/');

  if (toolName === 'write_file') {
    return {
      relativePath: normalizedRel,
      existedBefore,
      beforeContent,
      afterContent: String(args.content ?? ''),
    };
  }

  const oldText = String(args.old_text ?? '');
  const newText = String(args.new_text ?? '');
  if (!oldText) {
    return undefined;
  }

  const editRes = applyCrlfSafeEdit(beforeContent, oldText, newText);
  if (!editRes.ok) {
    return undefined;
  }

  return {
    relativePath: normalizedRel,
    existedBefore,
    beforeContent,
    afterContent: editRes.afterContent,
  };
}

export async function revertFileSnapshots(
  workspaceRoot: string,
  snapshots: ChangedFileSnapshot[],
): Promise<string[]> {
  // Collapse multiple edits to the same file down to its earliest state before the turn
  const earliestByPath = new Map<string, ChangedFileSnapshot>();
  for (const snap of snapshots) {
    if (!earliestByPath.has(snap.relativePath)) {
      earliestByPath.set(snap.relativePath, snap);
    }
  }

  const reverted: string[] = [];
  for (const [relPath, snap] of earliestByPath) {
    const absPath = resolveSafeWorkspacePath(workspaceRoot, relPath);
    if (snap.existedBefore) {
      await fs.mkdir(path.dirname(absPath), { recursive: true });
      await fs.writeFile(absPath, snap.beforeContent, 'utf8');
      reverted.push(`${relPath} (geri yüklendi)`);
    } else {
      try {
        await fs.unlink(absPath);
        reverted.push(`${relPath} (silindi)`);
      } catch {
        // already removed
      }
    }
  }
  return reverted;
}

export async function executeAgentTool(
  workspaceRoot: string,
  toolName: string,
  args: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<ToolExecutionResult> {
  try {
    switch (toolName) {
      case 'list_files': {
        const dirArg = typeof args.directory === 'string' ? args.directory : '.';
        const maxDepth =
          typeof args.max_depth === 'number' ? Math.min(Math.max(args.max_depth, 1), 6) : 3;
        const absDir = resolveSafeWorkspacePath(workspaceRoot, dirArg);
        const results: string[] = [];
        await listFilesRecursive(workspaceRoot, absDir, 0, maxDepth, results, 300);
        return {
          ok: true,
          output: results.length > 0 ? results.join('\n') : '(klasör boş)',
        };
      }

      case 'read_file': {
        const relPath = String(args.path ?? '').trim();
        if (!relPath) {
          return { ok: false, output: 'Hata: "path" parametresi gerekli.' };
        }
        const absPath = resolveSafeWorkspacePath(workspaceRoot, relPath);
        const content = await fs.readFile(absPath, 'utf8');
        const lines = content.split(/\r?\n/);
        const start =
          typeof args.start_line === 'number' ? Math.max(1, Math.floor(args.start_line)) : 1;
        const end =
          typeof args.end_line === 'number'
            ? Math.min(lines.length, Math.floor(args.end_line))
            : Math.min(lines.length, start + 399);

        const slice = lines
          .slice(start - 1, end)
          .map((line, idx) => `${start + idx}: ${line}`)
          .join('\n');

        const footer =
          end < lines.length
            ? `\n... (toplam ${lines.length} satır; devamı için start_line=${end + 1} kullanın)`
            : '';

        return {
          ok: true,
          output: truncateOutput(`${slice}${footer}`),
        };
      }

      case 'search_code': {
        const query = String(args.query ?? '').trim();
        if (!query) {
          return { ok: false, output: 'Hata: "query" parametresi gerekli.' };
        }
        const dirArg = typeof args.directory === 'string' ? args.directory : '.';
        const absDir = resolveSafeWorkspacePath(workspaceRoot, dirArg);
        let regex: RegExp;
        try {
          regex = new RegExp(query, 'i');
        } catch {
          regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        }
        const matches: string[] = [];
        await searchCodeRecursive(workspaceRoot, absDir, regex, matches, 80);
        return {
          ok: true,
          output: matches.length > 0 ? truncateOutput(matches.join('\n')) : 'Eşleşme bulunamadı.',
        };
      }

      case 'write_file': {
        const relPath = String(args.path ?? '').trim();
        if (!relPath) {
          return { ok: false, output: 'Hata: "path" parametresi gerekli.' };
        }
        const content = String(args.content ?? '');
        const absPath = resolveSafeWorkspacePath(workspaceRoot, relPath);
        let existedBefore = true;
        let beforeContent = '';
        try {
          beforeContent = await fs.readFile(absPath, 'utf8');
        } catch {
          existedBefore = false;
          beforeContent = '';
        }
        await fs.mkdir(path.dirname(absPath), { recursive: true });
        await fs.writeFile(absPath, content, 'utf8');
        const normalizedRel = path.relative(workspaceRoot, absPath).replace(/\\/g, '/');
        return {
          ok: true,
          output: `Dosya yazıldı: ${normalizedRel} (${content.split(/\r?\n/).length} satır)`,
          changedFile: {
            relativePath: normalizedRel,
            existedBefore,
            beforeContent,
            afterContent: content,
          },
        };
      }

      case 'edit_file': {
        const relPath = String(args.path ?? '').trim();
        const oldText = String(args.old_text ?? '');
        const newText = String(args.new_text ?? '');
        if (!relPath || !oldText) {
          return { ok: false, output: 'Hata: "path" ve "old_text" parametreleri gerekli.' };
        }
        const absPath = resolveSafeWorkspacePath(workspaceRoot, relPath);
        const beforeContent = await fs.readFile(absPath, 'utf8');
        const editRes = applyCrlfSafeEdit(beforeContent, oldText, newText);
        if (!editRes.ok) {
          return {
            ok: false,
            output: `Hata (${relPath}): ${editRes.error}`,
          };
        }
        await fs.writeFile(absPath, editRes.afterContent, 'utf8');
        const normalizedRel = path.relative(workspaceRoot, absPath).replace(/\\/g, '/');
        return {
          ok: true,
          output: `Dosya güncellendi: ${normalizedRel}`,
          changedFile: {
            relativePath: normalizedRel,
            existedBefore: true,
            beforeContent,
            afterContent: editRes.afterContent,
          },
        };
      }

      case 'run_command': {
        const command = String(args.command ?? '').trim();
        if (!command) {
          return { ok: false, output: 'Hata: "command" parametresi gerekli.' };
        }
        const { stdout, stderr } = await execAsync(command, {
          cwd: workspaceRoot,
          timeout: 30_000,
          maxBuffer: 2 * 1024 * 1024,
          env: {
            ...process.env,
            CI: 'true',
            NO_COLOR: '1',
          },
          signal,
        });
        const combined = [
          stdout ? `STDOUT:\n${stdout}` : '',
          stderr ? `STDERR:\n${stderr}` : '',
        ]
          .filter(Boolean)
          .join('\n\n');
        return {
          ok: true,
          output: truncateOutput(combined || '(komut çıktı üretmeden başarıyla tamamlandı)'),
        };
      }

      default:
        return { ok: false, output: `Bilinmeyen araç: ${toolName}` };
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, output: `Araç hatası (${toolName}): ${message}` };
  }
}
