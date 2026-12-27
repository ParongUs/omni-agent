import { execFile, spawn } from 'child_process';
import { promisify } from 'util';
import { CliStatus, PermissionMode, ProviderId } from '../types';
import { PROVIDER_LIST } from './catalog';

const execFileAsync = promisify(execFile);

// Strips ANSI SGR/CSI/OSC escape sequences so terminal color codes don't garble chat output
// eslint-disable-next-line no-control-regex
const ANSI_REGEX = /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><~]/g;

export function stripAnsiCodes(input: string): string {
  return input.replace(ANSI_REGEX, '');
}

export async function findBinaryOnPath(binary: string): Promise<string | undefined> {
  const cmd = process.platform === 'win32' ? 'where' : 'which';
  try {
    const { stdout } = await execFileAsync(cmd, [binary], { timeout: 3000 });
    const firstLine = stdout
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean);
    return firstLine || undefined;
  } catch {
    return undefined;
  }
}

export async function detectInstalledClis(): Promise<CliStatus[]> {
  const results: CliStatus[] = [];

  for (const preset of PROVIDER_LIST) {
    if (!preset.cli) {
      continue;
    }
    const foundPath = await findBinaryOnPath(preset.cli.binary);
    results.push({
      providerId: preset.id,
      binary: preset.cli.binary,
      displayName: preset.cli.displayName,
      installed: Boolean(foundPath),
      path: foundPath,
      installHint: preset.cli.installHint,
      loginHint: preset.cli.loginHint,
      subscriptionNote: preset.cli.subscriptionNote,
    });
  }

  return results;
}

export interface CliRunOptions {
  providerId: ProviderId;
  prompt: string;
  model?: string;
  cwd: string;
  permissionMode: PermissionMode;
  continueSession?: boolean;
  signal?: AbortSignal;
  onChunk: (chunk: string, stream: 'stdout' | 'stderr') => void;
}

export function buildCliCommandArgs(
  providerId: ProviderId,
  prompt: string,
  model: string | undefined,
  permissionMode: PermissionMode,
  continueSession = false,
): { command: string; args: string[] } {
  const cleanModel = model?.trim();

  if (providerId === 'gemini') {
    const args: string[] = [];
    if (cleanModel) {
      args.push('-m', cleanModel);
    }
    if (permissionMode === 'turbo' || permissionMode === 'auto') {
      args.push('--yolo');
    }
    args.push('-p', prompt);
    return { command: 'gemini', args };
  }

  if (providerId === 'anthropic') {
    const args: string[] = [];
    if (continueSession) {
      args.push('--continue');
    }
    args.push('-p', prompt);
    if (cleanModel) {
      args.push('--model', cleanModel);
    }
    if (permissionMode === 'turbo') {
      args.push('--permission-mode', 'bypassPermissions');
    } else if (permissionMode === 'auto') {
      args.push('--permission-mode', 'acceptEdits');
    }
    return { command: 'claude', args };
  }

  if (providerId === 'openai') {
    const args: string[] = ['exec'];
    if (cleanModel) {
      args.push('-m', cleanModel);
    }
    if (permissionMode === 'auto' || permissionMode === 'turbo') {
      args.push('--full-auto');
    }
    args.push(prompt);
    return { command: 'codex', args };
  }

  throw new Error(
    `Bu sağlayıcı (${providerId}) için resmi abonelik CLI adaptörü bulunmuyor. API Ajan veya Web Köprüsü modunu kullanabilirsiniz.`,
  );
}

export async function runSubscriptionCli(options: CliRunOptions): Promise<{
  exitCode: number;
  stdout: string;
  stderr: string;
}> {
  const { command, args } = buildCliCommandArgs(
    options.providerId,
    options.prompt,
    options.model,
    options.permissionMode,
    Boolean(options.continueSession),
  );

  const installedPath = await findBinaryOnPath(command);
  if (!installedPath) {
    throw new Error(
      `"${command}" komutu sistemde bulunamadı. Ayarlar (⚙) panelindeki kurulum komutuyla kurup kendi hesabınızla giriş yaptıktan sonra tekrar deneyin.`,
    );
  }

  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: {
        ...process.env,
        NO_COLOR: '1',
        FORCE_COLOR: '0',
        CI: 'true',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: process.platform === 'win32',
    });

    let stdout = '';
    let stderr = '';

    const onAbort = () => {
      child.kill('SIGTERM');
    };

    if (options.signal) {
      if (options.signal.aborted) {
        child.kill('SIGTERM');
      } else {
        options.signal.addEventListener('abort', onAbort, { once: true });
      }
    }

    child.stdout.on('data', (buf: Buffer) => {
      const cleaned = stripAnsiCodes(buf.toString('utf8'));
      stdout += cleaned;
      if (cleaned) {
        options.onChunk(cleaned, 'stdout');
      }
    });

    child.stderr.on('data', (buf: Buffer) => {
      const cleaned = stripAnsiCodes(buf.toString('utf8'));
      stderr += cleaned;
      if (cleaned) {
        options.onChunk(cleaned, 'stderr');
      }
    });

    child.on('error', (err) => {
      options.signal?.removeEventListener('abort', onAbort);
      reject(new Error(`${command} başlatılamadı: ${err.message}`));
    });

    child.on('close', (code) => {
      options.signal?.removeEventListener('abort', onAbort);
      resolve({
        exitCode: code ?? 0,
        stdout,
        stderr,
      });
    });
  });
}
