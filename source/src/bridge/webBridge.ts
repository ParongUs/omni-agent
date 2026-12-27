import * as fs from 'fs/promises';
import * as path from 'path';
import { ChangedFileSnapshot, ParsedFileChange } from '../types';
import { applyCrlfSafeEdit, resolveSafeWorkspacePath } from '../agent/tools';

const TRUNCATION_PATTERNS = [
  /\/\/\s*\.\.\.\s*(existing|rest|unchanged|same|more|previous|other|mevcut|geri kalan|diğer)/i,
  /\/\*\s*\.\.\.\s*(existing|rest|unchanged|same|mevcut|geri kalan)/i,
  /#\s*\.\.\.\s*(existing|rest|unchanged|same|mevcut|geri kalan)/i,
  /<!--\s*\.\.\.\s*(existing|rest|unchanged|mevcut|geri kalan)/i,
];

export async function packWorkspaceContextPrompt(
  workspaceRoot: string,
  relativePaths: string[],
  userTask: string,
): Promise<string> {
  const fileSections: string[] = [];

  for (const relPath of relativePaths) {
    try {
      const absPath = resolveSafeWorkspacePath(workspaceRoot, relPath);
      const content = await fs.readFile(absPath, 'utf8');
      const normalized = path.relative(workspaceRoot, absPath).replace(/\\/g, '/');
      fileSections.push(`<<<FILE:${normalized}>>>\n${content}\n<<<END_FILE>>>`);
    } catch {
      // skip unreadable/missing files
    }
  }

  return [
    'Aşağıdaki proje dosyalarını inceleyip istenen görevi tamamla.',
    '',
    'ÖNEMLİ ÇIKTI FORMATI (IDE eklentisi bunları otomatik olarak PC dosyalarına uygulayacak):',
    '1) Mevcut bir dosyada küçük/orta değişiklik yapıyorsan ŞU YAMA FORMATINI kullan (dosyanın geri kalanını korur):',
    '<<<EDIT:goreceli/dosya/yolu.ext>>>',
    '<<<SEARCH>>>',
    '...dosyadaki birebir eski kod...',
    '<<<REPLACE>>>',
    '...yeni kod...',
    '<<<END_EDIT>>>',
    '',
    '2) Yeni dosya oluşturuyorsan veya tüm dosyayı yeniden yazıyorsan ŞU TAM DOSYA FORMATINI kullan (ASLA "// ... mevcut kod ..." diye kısaltma yapma!):',
    '<<<FILE:goreceli/dosya/yolu.ext>>>',
    '...dosyanın eksiksiz tam içeriği...',
    '<<<END_FILE>>>',
    '',
    '=== GÖREV ===',
    userTask.trim(),
    '',
    fileSections.length > 0 ? '=== BAĞLAM DOSYALARI ===\n' + fileSections.join('\n\n') : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function normalizeCandidatePath(raw: string): string {
  return raw
    .trim()
    .replace(/^['"`]+|['"`]+$/g, '')
    .replace(/^\.\//, '')
    .replace(/\\/g, '/');
}

async function readExistingFile(absPath: string): Promise<{ exists: boolean; content: string }> {
  try {
    const content = await fs.readFile(absPath, 'utf8');
    return { exists: true, content };
  } catch {
    return { exists: false, content: '' };
  }
}

export function detectTruncationWarnings(
  existingContent: string | undefined,
  newContent: string,
  mode: 'full' | 'patch',
): string[] {
  if (mode === 'patch') {
    return [];
  }
  const warnings: string[] = [];

  for (const pattern of TRUNCATION_PATTERNS) {
    if (pattern.test(newContent)) {
      warnings.push(
        'Kodda "... mevcut kod / rest of code ..." kısaltması tespit edildi! Uygularsanız dosyanın bir kısmı silinebilir — önce Diff kontrol edin.',
      );
      break;
    }
  }

  if (existingContent && existingContent.length >= 300) {
    const ratio = newContent.length / existingContent.length;
    if (ratio < 0.45) {
      warnings.push(
        `Yeni içerik mevcut dosyadan %${Math.round((1 - ratio) * 100)} daha kısa. Kısmi kod olabilir — uygulamadan önce Diff kontrol edin.`,
      );
    }
  }

  return warnings;
}

function extractFirstLineCommentPath(code: string): { path?: string; strippedCode: string } {
  const lines = code.split(/\r?\n/);
  const first = (lines[0] ?? '').trim();
  const patterns = [
    /^\/\/\s*(?:file|dosya)?\s*:?\s*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)\s*$/i,
    /^#\s*(?:file|dosya)?\s*:?\s*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)\s*$/i,
    /^\/\*\s*(?:file|dosya)?\s*:?\s*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)\s*\*\/$/i,
    /^<!--\s*(?:file|dosya)?\s*:?\s*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)\s*-->$/i,
  ];
  for (const rx of patterns) {
    const m = first.match(rx);
    if (m && m[1] && !m[1].startsWith('http')) {
      return {
        path: normalizeCandidatePath(m[1]),
        strippedCode: lines.slice(1).join('\n'),
      };
    }
  }
  return { strippedCode: code };
}

export async function parseWebChatResponse(
  workspaceRoot: string,
  rawResponse: string,
): Promise<ParsedFileChange[]> {
  const seen = new Map<string, ParsedFileChange>();
  let match: RegExpExecArray | null;

  // Format 0 (Safest): <<<EDIT:path>>> <<<SEARCH>>> ... <<<REPLACE>>> ... <<<END_EDIT>>>
  const editRegex =
    /<<<EDIT:([^\n>]+)>>>\r?\n<<<SEARCH>>>\r?\n([\s\S]*?)\r?\n<<<REPLACE>>>\r?\n([\s\S]*?)<<<END_EDIT>>>/g;
  while ((match = editRegex.exec(rawResponse)) !== null) {
    const candidate = normalizeCandidatePath(match[1]);
    if (!candidate) {
      continue;
    }
    try {
      const absPath = resolveSafeWorkspacePath(workspaceRoot, candidate);
      const relPath = path.relative(workspaceRoot, absPath).replace(/\\/g, '/');
      const existing = await readExistingFile(absPath);
      const baseContent = seen.get(relPath)?.content ?? existing.content;
      const searchBlock = match[2];
      const replaceBlock = match[3].replace(/\r?\n$/, '');

      if (!existing.exists && !seen.has(relPath)) {
        continue;
      }

      const applied = applyCrlfSafeEdit(baseContent, searchBlock, replaceBlock);
      if (applied.ok) {
        seen.set(relPath, {
          relativePath: relPath,
          content: applied.afterContent,
          action: 'update',
          mode: 'patch',
          warnings: [],
        });
      } else {
        seen.set(relPath, {
          relativePath: relPath,
          content: baseContent,
          action: 'update',
          mode: 'patch',
          warnings: [`SEARCH bloğu eşleşmedi: ${applied.error}`],
        });
      }
    } catch {
      // ignore unsafe paths outside workspace
    }
  }

  // Format 1: <<<FILE:path/to/file>>> ... <<<END_FILE>>>
  const markerRegex = /<<<FILE:([^\n>]+)>>>\r?\n([\s\S]*?)<<<END_FILE>>>/g;
  while ((match = markerRegex.exec(rawResponse)) !== null) {
    const candidate = normalizeCandidatePath(match[1]);
    if (!candidate) {
      continue;
    }
    try {
      const absPath = resolveSafeWorkspacePath(workspaceRoot, candidate);
      const relPath = path.relative(workspaceRoot, absPath).replace(/\\/g, '/');
      const existing = await readExistingFile(absPath);
      const content = match[2].replace(/\r?\n$/, '');
      seen.set(relPath, {
        relativePath: relPath,
        content,
        action: existing.exists ? 'update' : 'create',
        mode: 'full',
        warnings: detectTruncationWarnings(
          existing.exists ? existing.content : undefined,
          content,
          'full',
        ),
      });
    } catch {
      // ignore unsafe paths outside workspace
    }
  }

  // Format 2: ```lang:path/to/file or ```lang path="path/to/file"
  if (seen.size === 0) {
    const fencedPathRegex =
      /```([a-zA-Z0-9_+-]*)(?::([^\s`]+)|\s+(?:file|path)=["']?([^"'\s`]+)["']?)\r?\n([\s\S]*?)```/g;
    while ((match = fencedPathRegex.exec(rawResponse)) !== null) {
      const language = match[1] || undefined;
      const candidate = normalizeCandidatePath(match[2] || match[3] || '');
      if (!candidate || !candidate.includes('.')) {
        continue;
      }
      try {
        const absPath = resolveSafeWorkspacePath(workspaceRoot, candidate);
        const relPath = path.relative(workspaceRoot, absPath).replace(/\\/g, '/');
        const existing = await readExistingFile(absPath);
        const content = match[4].replace(/\r?\n$/, '');
        seen.set(relPath, {
          relativePath: relPath,
          content,
          action: existing.exists ? 'update' : 'create',
          mode: 'full',
          language,
          warnings: detectTruncationWarnings(
            existing.exists ? existing.content : undefined,
            content,
            'full',
          ),
        });
      } catch {
        // ignore unsafe paths
      }
    }
  }

  // Format 3: Heading / File label right before a fenced code block
  if (seen.size === 0) {
    const headingBlockRegex =
      /(?:^|\n)(?:#{1,4}\s+|(?:\*\*|`)?(?:File|Dosya)?\s*:?\s*)[`*]*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)[`*]*\s*\r?\n```([a-zA-Z0-9_+-]*)\r?\n([\s\S]*?)```/g;
    while ((match = headingBlockRegex.exec(rawResponse)) !== null) {
      const candidate = normalizeCandidatePath(match[1]);
      if (!candidate || candidate.startsWith('http')) {
        continue;
      }
      try {
        const absPath = resolveSafeWorkspacePath(workspaceRoot, candidate);
        const relPath = path.relative(workspaceRoot, absPath).replace(/\\/g, '/');
        const existing = await readExistingFile(absPath);
        const content = match[3].replace(/\r?\n$/, '');
        seen.set(relPath, {
          relativePath: relPath,
          content,
          action: existing.exists ? 'update' : 'create',
          mode: 'full',
          language: match[2] || undefined,
          warnings: detectTruncationWarnings(
            existing.exists ? existing.content : undefined,
            content,
            'full',
          ),
        });
      } catch {
        // ignore unsafe paths
      }
    }
  }

  // Format 4: Standard fenced code block whose first line is a file-path comment (e.g. // src/app.ts)
  if (seen.size === 0) {
    const genericBlockRegex = /```([a-zA-Z0-9_+-]*)\r?\n([\s\S]*?)```/g;
    while ((match = genericBlockRegex.exec(rawResponse)) !== null) {
      const language = match[1] || undefined;
      const body = match[2].replace(/\r?\n$/, '');
      const extracted = extractFirstLineCommentPath(body);
      if (!extracted.path) {
        continue;
      }
      try {
        const absPath = resolveSafeWorkspacePath(workspaceRoot, extracted.path);
        const relPath = path.relative(workspaceRoot, absPath).replace(/\\/g, '/');
        const existing = await readExistingFile(absPath);
        seen.set(relPath, {
          relativePath: relPath,
          content: extracted.strippedCode,
          action: existing.exists ? 'update' : 'create',
          mode: 'full',
          language,
          warnings: detectTruncationWarnings(
            existing.exists ? existing.content : undefined,
            extracted.strippedCode,
            'full',
          ),
        });
      } catch {
        // ignore unsafe paths
      }
    }
  }

  return Array.from(seen.values());
}

export async function applyWebBridgeChanges(
  workspaceRoot: string,
  changes: ParsedFileChange[],
): Promise<ChangedFileSnapshot[]> {
  const snapshots: ChangedFileSnapshot[] = [];
  for (const change of changes) {
    const absPath = resolveSafeWorkspacePath(workspaceRoot, change.relativePath);
    const existing = await readExistingFile(absPath);
    await fs.mkdir(path.dirname(absPath), { recursive: true });
    await fs.writeFile(absPath, change.content, 'utf8');
    snapshots.push({
      relativePath: change.relativePath,
      existedBefore: existing.exists,
      beforeContent: existing.content,
      afterContent: change.content,
    });
  }
  return snapshots;
}
