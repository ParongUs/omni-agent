import * as fs from 'fs/promises';
import * as path from 'path';
import * as vscode from 'vscode';
import { runCodingAgentLoop } from '../agent/agentLoop';
import { resolveSafeWorkspacePath, revertFileSnapshots } from '../agent/tools';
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
import { getWebviewHtml } from './webviewHtml';

export const DIFF_SCHEME = 'omni-agent-diff';

export class OmniDiffContentProvider implements vscode.TextDocumentContentProvider {
  private readonly store = new Map<string, string>();
  private readonly emitter = new vscode.EventEmitter<vscode.Uri>();
  readonly onDidChange = this.emitter.event;

  setContent(key: string, content: string): vscode.Uri {
    const uri = vscode.Uri.parse(`${DIFF_SCHEME}:/${encodeURIComponent(key)}`);
    this.store.set(uri.toString(), content);
    this.emitter.fire(uri);
    return uri;
  }

  provideTextDocumentContent(uri: vscode.Uri): string {
    return this.store.get(uri.toString()) ?? '';
  }
}

export class OmniAgentSidebarProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'omniAgent.chatView';

  private view?: vscode.WebviewView;
  private history: ChatMessage[] = [];
  private activeAbort?: AbortController;
  private pendingApprovals = new Map<string, (approved: boolean) => void>();
  private diffSnapshots = new Map<string, ChangedFileSnapshot>();
  private checkpoints = new Map<string, CheckpointEntry>();
  private lastBridgePatches: ParsedFileChange[] = [];

  private currentProviderId: ProviderId;
  private currentMode: ConnectionMode;
  private currentModel: string;
  private currentPermissionMode: PermissionMode;
  private hasRunCliTurn = false;
  private totalInputTokens = 0;
  private totalOutputTokens = 0;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly diffProvider: OmniDiffContentProvider,
  ) {
    const cfg = vscode.workspace.getConfiguration('omniAgent');
    this.currentProviderId = context.workspaceState.get<ProviderId>(
      'omniAgent.providerId',
      cfg.get<ProviderId>('defaultProvider', 'gemini'),
    );
    this.currentMode = context.workspaceState.get<ConnectionMode>(
      'omniAgent.mode',
      cfg.get<ConnectionMode>('defaultMode', 'api'),
    );
    this.currentPermissionMode = context.workspaceState.get<PermissionMode>(
      'omniAgent.permissionMode',
      cfg.get<PermissionMode>('permissionMode', 'ask'),
    );
    this.currentModel = context.workspaceState.get<string>(
      'omniAgent.model',
      PROVIDER_CATALOG[this.currentProviderId]?.defaultModel ?? PROVIDER_CATALOG.gemini.defaultModel,
    );
  }

  public resolveWebviewView(webviewView: vscode.WebviewView): void {
    this.view = webviewView;
    webviewView.webview.options = {
      enableScripts: true,
    };
    webviewView.webview.html = getWebviewHtml(webviewView.webview.cspSource);

    webviewView.webview.onDidReceiveMessage((msg) => {
      void this.handleMessage(msg);
    });
  }

  public newChat(): void {
    this.stopCurrentRun();
    this.history = [];
    this.hasRunCliTurn = false;
    this.totalInputTokens = 0;
    this.totalOutputTokens = 0;
    this.diffSnapshots.clear();
    this.post({ type: 'clearChat' });
  }

  public sendSelectionToChat(text: string): void {
    this.view?.show?.(true);
    this.post({ type: 'insertPrompt', text, target: 'chat' });
  }

  private post(message: Record<string, unknown>): void {
    void this.view?.webview.postMessage(message);
  }

  private getWorkspaceRoot(): string | undefined {
    return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  }

  private secretKeyName(providerId: ProviderId): string {
    return `omniAgent.apiKey.${providerId}`;
  }

  private async getApiKeyStatus(): Promise<Record<string, boolean>> {
    const status: Record<string, boolean> = {};
    for (const preset of PROVIDER_LIST) {
      const val = await this.context.secrets.get(this.secretKeyName(preset.id));
      status[preset.id] = Boolean(val && val.trim().length > 0);
    }
    return status;
  }

  private stopCurrentRun(): void {
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = undefined;
    }
    for (const [, resolve] of this.pendingApprovals) {
      resolve(false);
    }
    this.pendingApprovals.clear();
    this.post({ type: 'running', isRunning: false });
    this.post({ type: 'status', text: 'Durduruldu' });
  }

  private async openDiff(
    key: string,
    snapshot: { relativePath: string; beforeContent: string; afterContent: string },
  ): Promise<void> {
    const beforeUri = this.diffProvider.setContent(
      `${key}-before-${snapshot.relativePath}`,
      snapshot.beforeContent,
    );
    const afterUri = this.diffProvider.setContent(
      `${key}-after-${snapshot.relativePath}`,
      snapshot.afterContent,
    );
    await vscode.commands.executeCommand(
      'vscode.diff',
      beforeUri,
      afterUri,
      `OmniAgent Diff: ${snapshot.relativePath}`,
    );
  }

  private collectWorkspaceDiagnosticsText(root: string): { summary: string; files: string[] } {
    const all = vscode.languages.getDiagnostics();
    const lines: string[] = [];
    const affectedFiles = new Set<string>();

    for (const [uri, diagnostics] of all) {
      if (uri.scheme !== 'file') {
        continue;
      }
      const rel = path.relative(root, uri.fsPath).replace(/\\/g, '/');
      if (rel.startsWith('..')) {
        continue;
      }
      for (const d of diagnostics) {
        if (
          d.severity !== vscode.DiagnosticSeverity.Error &&
          d.severity !== vscode.DiagnosticSeverity.Warning
        ) {
          continue;
        }
        const sev = d.severity === vscode.DiagnosticSeverity.Error ? 'HATA' : 'UYARI';
        const lineNum = d.range.start.line + 1;
        lines.push(`${rel}:${lineNum} [${sev}] ${d.message}`);
        affectedFiles.add(rel);
        if (lines.length >= 40) {
          break;
        }
      }
      if (lines.length >= 40) {
        break;
      }
    }

    return {
      summary:
        lines.length > 0
          ? `Aşağıdaki IDE derleme/lint hatalarını incele ve doğrudan dosyalarda düzelt:\n\n${lines.join('\n')}`
          : '',
      files: Array.from(affectedFiles).slice(0, 6),
    };
  }

  private async handleApplyCodeBlock(info: string, code: string): Promise<void> {
    const root = this.getWorkspaceRoot();
    if (!root) {
      void vscode.window.showWarningMessage('Önce bir çalışma alanı (workspace) açın.');
      return;
    }

    // Try extracting a path from fence info (e.g. ts:src/app.ts) or first line comment
    let suggestedPath = '';
    const colonMatch = info.match(/:([^\s]+)/);
    if (colonMatch?.[1]) {
      suggestedPath = colonMatch[1].trim();
    } else {
      const firstLine = (code.split(/\r?\n/)[0] ?? '').trim();
      const commentPath = firstLine.match(
        /^(?:\/\/|#|\/\*|<!--)\s*(?:file|dosya)?\s*:?\s*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)/i,
      );
      if (commentPath?.[1]) {
        suggestedPath = commentPath[1].trim();
      } else {
        const activePath = vscode.window.activeTextEditor?.document.uri.fsPath;
        if (activePath) {
          const rel = path.relative(root, activePath).replace(/\\/g, '/');
          if (!rel.startsWith('..')) {
            suggestedPath = rel;
          }
        }
      }
    }

    const chosenPath = await vscode.window.showInputBox({
      title: 'OmniAgent: Kod Bloğunu Dosyaya Uygula',
      prompt: 'Kod bloğunun yazılacağı göreceli dosya yolunu onaylayın veya düzenleyin:',
      value: suggestedPath,
    });
    if (!chosenPath?.trim()) {
      return;
    }

    const absPath = resolveSafeWorkspacePath(root, chosenPath.trim());
    const relPath = path.relative(root, absPath).replace(/\\/g, '/');
    let existedBefore = true;
    let beforeContent = '';
    try {
      beforeContent = await fs.readFile(absPath, 'utf8');
    } catch {
      existedBefore = false;
      beforeContent = '';
    }

    await this.openDiff(`apply-block-${Date.now()}`, {
      relativePath: relPath,
      beforeContent,
      afterContent: code,
    });

    const confirm = await vscode.window.showInformationMessage(
      `${relPath} dosyasına bu kod bloğu yazılsın mı?`,
      { modal: false },
      'Evet, Uygula',
      'İptal',
    );
    if (confirm !== 'Evet, Uygula') {
      return;
    }

    await fs.mkdir(path.dirname(absPath), { recursive: true });
    await fs.writeFile(absPath, code, 'utf8');

    const checkpointId = `cp_${Date.now()}`;
    this.checkpoints.set(checkpointId, {
      id: checkpointId,
      label: `Kod bloğu: ${relPath}`,
      files: [{ relativePath: relPath, existedBefore, beforeContent, afterContent: code }],
    });
    this.post({
      type: 'checkpointCreated',
      checkpointId,
      fileCount: 1,
      files: [relPath],
    });
    this.post({ type: 'status', text: `${relPath} dosyasına uygulandı.` });
  }

  private async handleMessage(msg: Record<string, unknown>): Promise<void> {
    const type = String(msg.type ?? '');

    switch (type) {
      case 'ready': {
        const [apiKeyStatus, cliStatuses] = await Promise.all([
          this.getApiKeyStatus(),
          detectInstalledClis(),
        ]);
        const customBaseUrl = vscode.workspace
          .getConfiguration('omniAgent')
          .get<string>('customBaseUrl', PROVIDER_CATALOG.custom.defaultBaseUrl);

        this.post({
          type: 'init',
          payload: {
            providers: PROVIDER_LIST,
            cliStatuses,
            apiKeyStatus,
            providerId: this.currentProviderId,
            mode: this.currentMode,
            model: this.currentModel,
            permissionMode: this.currentPermissionMode,
            customBaseUrl,
          },
        });
        break;
      }

      case 'setMode': {
        this.currentMode = msg.mode as ConnectionMode;
        await this.context.workspaceState.update('omniAgent.mode', this.currentMode);
        break;
      }

      case 'setProvider': {
        this.currentProviderId = msg.providerId as ProviderId;
        this.currentModel =
          typeof msg.model === 'string' && msg.model.trim()
            ? msg.model.trim()
            : PROVIDER_CATALOG[this.currentProviderId].defaultModel;
        await this.context.workspaceState.update('omniAgent.providerId', this.currentProviderId);
        await this.context.workspaceState.update('omniAgent.model', this.currentModel);
        break;
      }

      case 'setModel': {
        if (typeof msg.model === 'string' && msg.model.trim()) {
          this.currentModel = msg.model.trim();
          await this.context.workspaceState.update('omniAgent.model', this.currentModel);
        }
        break;
      }

      case 'setPermissionMode': {
        this.currentPermissionMode = msg.permissionMode as PermissionMode;
        await this.context.workspaceState.update(
          'omniAgent.permissionMode',
          this.currentPermissionMode,
        );
        break;
      }

      case 'saveApiKey': {
        const providerId = msg.providerId as ProviderId;
        const apiKey = String(msg.apiKey ?? '').trim();
        if (apiKey) {
          await this.context.secrets.store(this.secretKeyName(providerId), apiKey);
          const apiKeyStatus = await this.getApiKeyStatus();
          this.post({ type: 'apiKeyStatus', apiKeyStatus });
          this.post({
            type: 'status',
            text: `${PROVIDER_CATALOG[providerId].shortName} API anahtarı kaydedildi.`,
          });
        }
        break;
      }

      case 'deleteApiKey': {
        const providerId = msg.providerId as ProviderId;
        await this.context.secrets.delete(this.secretKeyName(providerId));
        const apiKeyStatus = await this.getApiKeyStatus();
        this.post({ type: 'apiKeyStatus', apiKeyStatus });
        this.post({
          type: 'status',
          text: `${PROVIDER_CATALOG[providerId].shortName} API anahtarı silindi.`,
        });
        break;
      }

      case 'saveCustomBaseUrl': {
        const baseUrl = String(msg.baseUrl ?? '').trim();
        await vscode.workspace
          .getConfiguration('omniAgent')
          .update('customBaseUrl', baseUrl, vscode.ConfigurationTarget.Global);
        this.post({ type: 'status', text: 'Özel endpoint kaydedildi.' });
        break;
      }

      case 'refreshClis': {
        const cliStatuses = await detectInstalledClis();
        this.post({ type: 'cliStatuses', cliStatuses });
        this.post({ type: 'status', text: 'CLI durumu güncellendi.' });
        break;
      }

      case 'copyMcpConfig': {
        const mcpServerPath = path.join(this.context.extensionPath, 'dist', 'mcp-server.js');
        const snippet = JSON.stringify(
          {
            mcpServers: {
              'omni-agent-subagent': {
                command: 'node',
                args: [mcpServerPath],
                env: {
                  GEMINI_API_KEY: '',
                  OPENAI_API_KEY: '',
                  ANTHROPIC_API_KEY: '',
                  XAI_API_KEY: '',
                  DEEPSEEK_API_KEY: '',
                  OPENROUTER_API_KEY: '',
                },
              },
            },
          },
          null,
          2,
        );
        await vscode.env.clipboard.writeText(snippet);
        this.post({ type: 'status', text: 'MCP alt ajan JSON yapılandırması kopyalandı!' });
        void vscode.window.showInformationMessage(
          'Antigravity mcp_config.json bloğu panoya kopyalandı. Kullanacağınız sağlayıcının API anahtarını doldurup (veya CLI modunda boş bırakıp) ekleyebilirsiniz.',
        );
        break;
      }

      case 'copyText': {
        await vscode.env.clipboard.writeText(String(msg.text ?? ''));
        this.post({ type: 'status', text: 'Kod panoya kopyalandı.' });
        break;
      }

      case 'applyCodeBlock': {
        await this.handleApplyCodeBlock(String(msg.info ?? ''), String(msg.code ?? ''));
        break;
      }

      case 'openExternal': {
        const url = String(msg.url ?? '');
        if (url.startsWith('http://') || url.startsWith('https://')) {
          await vscode.env.openExternal(vscode.Uri.parse(url));
        }
        break;
      }

      case 'runInTerminal': {
        const command = String(msg.command ?? '').trim();
        if (command) {
          const term = vscode.window.createTerminal({ name: 'OmniAgent Setup' });
          term.show(true);
          term.sendText(command, false);
        }
        break;
      }

      case 'newChat': {
        this.newChat();
        break;
      }

      case 'stopRun': {
        this.stopCurrentRun();
        break;
      }

      case 'attachActiveFile': {
        const root = this.getWorkspaceRoot();
        const active = vscode.window.activeTextEditor?.document.uri.fsPath;
        if (!root || !active) {
          void vscode.window.showInformationMessage('Önce çalışma alanında bir dosya açın.');
          break;
        }
        const rel = path.relative(root, active).replace(/\\/g, '/');
        if (!rel.startsWith('..')) {
          this.post({ type: 'attachedFiles', files: [rel] });
        }
        break;
      }

      case 'pickWorkspaceFiles': {
        const root = this.getWorkspaceRoot();
        if (!root) {
          void vscode.window.showWarningMessage('Önce bir klasör/workspace açın.');
          break;
        }
        const uris = await vscode.window.showOpenDialog({
          canSelectMany: true,
          canSelectFiles: true,
          canSelectFolders: false,
          defaultUri: vscode.Uri.file(root),
          openLabel: 'Bağlama Ekle',
        });
        if (uris && uris.length > 0) {
          const rels = uris
            .map((u) => path.relative(root, u.fsPath).replace(/\\/g, '/'))
            .filter((r) => !r.startsWith('..'));
          this.post({ type: 'attachedFiles', files: rels });
        }
        break;
      }

      case 'attachDiagnostics': {
        const root = this.getWorkspaceRoot();
        if (!root) {
          void vscode.window.showWarningMessage('Önce bir çalışma alanı açın.');
          break;
        }
        const diag = this.collectWorkspaceDiagnosticsText(root);
        if (!diag.summary) {
          void vscode.window.showInformationMessage('Çalışma alanında aktif hata/uyarı bulunamadı.');
          break;
        }
        if (diag.files.length > 0) {
          this.post({ type: 'attachedFiles', files: diag.files });
        }
        this.post({
          type: 'insertPrompt',
          text: diag.summary,
          target: msg.target === 'bridge' ? 'bridge' : 'chat',
        });
        this.post({ type: 'status', text: 'IDE hataları prompta eklendi.' });
        break;
      }

      case 'approvalDecision': {
        const approvalId = String(msg.approvalId ?? '');
        const approved = Boolean(msg.approved);
        const resolver = this.pendingApprovals.get(approvalId);
        if (resolver) {
          this.pendingApprovals.delete(approvalId);
          resolver(approved);
        }
        break;
      }

      case 'openDiffPreview': {
        const key = String(msg.key ?? '');
        const snapshot = this.diffSnapshots.get(key);
        if (snapshot) {
          await this.openDiff(key, snapshot);
        }
        break;
      }

      case 'revertCheckpoint': {
        const root = this.getWorkspaceRoot();
        const checkpointId = String(msg.checkpointId ?? '');
        const cp = this.checkpoints.get(checkpointId);
        if (!root || !cp) {
          break;
        }
        const reverted = await revertFileSnapshots(root, cp.files);
        this.checkpoints.delete(checkpointId);
        this.post({ type: 'status', text: `Geri alındı: ${reverted.length} dosya.` });
        void vscode.window.showInformationMessage(
          `OmniAgent Geri Alındı: ${reverted.join(', ')}`,
        );
        break;
      }

      case 'sendPrompt': {
        await this.handleSendPrompt(msg);
        break;
      }

      case 'packWebBridge': {
        const root = this.getWorkspaceRoot();
        if (!root) {
          void vscode.window.showWarningMessage(
            'Bağlam paketlemek için önce bir çalışma alanı açın.',
          );
          break;
        }
        const task = String(msg.task ?? '').trim();
        const attached = Array.isArray(msg.attachedFiles) ? (msg.attachedFiles as string[]) : [];
        const providerId = (msg.providerId as ProviderId) ?? this.currentProviderId;
        const prompt = await packWorkspaceContextPrompt(
          root,
          attached,
          task || 'Bu dosyaları incele.',
        );
        await vscode.env.clipboard.writeText(prompt);
        this.post({ type: 'status', text: 'Bağlam + prompt panoya kopyalandı!' });
        void vscode.window.showInformationMessage(
          `Bağlam (${attached.length} dosya) panoya kopyalandı. Web sohbetine yapıştırabilirsiniz.`,
        );
        if (msg.openBrowser) {
          const url = PROVIDER_CATALOG[providerId]?.webChatUrl;
          if (url) {
            await vscode.env.openExternal(vscode.Uri.parse(url));
          }
        }
        break;
      }

      case 'parseBridgeResponse': {
        const root = this.getWorkspaceRoot();
        if (!root) {
          void vscode.window.showWarningMessage('Önce bir çalışma alanı açın.');
          break;
        }
        const raw = String(msg.rawResponse ?? '');
        const patches = await parseWebChatResponse(root, raw);
        this.lastBridgePatches = patches;
        this.post({
          type: 'parsedPatches',
          patches: patches.map((p) => ({
            relativePath: p.relativePath,
            action: p.action,
            mode: p.mode,
            warnings: p.warnings,
          })),
        });
        this.post({
          type: 'status',
          text:
            patches.length > 0
              ? `${patches.length} dosya değişikliği bulundu.`
              : 'Dosya bloğu bulunamadı (<<<EDIT:yol>>>, <<<FILE:yol>>>, ```dil:yol veya // dosya.ts formatı beklenir).',
        });
        break;
      }

      case 'previewBridgePatch': {
        const root = this.getWorkspaceRoot();
        const index = Number(msg.index);
        const patch = this.lastBridgePatches[index];
        if (!root || !patch) {
          break;
        }
        const absPath = resolveSafeWorkspacePath(root, patch.relativePath);
        let beforeContent = '';
        try {
          beforeContent = await fs.readFile(absPath, 'utf8');
        } catch {
          beforeContent = '';
        }
        await this.openDiff(`bridge-${index}`, {
          relativePath: patch.relativePath,
          beforeContent,
          afterContent: patch.content,
        });
        break;
      }

      case 'applyBridgePatches': {
        const root = this.getWorkspaceRoot();
        if (!root) {
          break;
        }
        const indices = Array.isArray(msg.indices) ? (msg.indices as number[]) : [];
        const selected = indices
          .map((i) => this.lastBridgePatches[i])
          .filter((item): item is ParsedFileChange => Boolean(item));
        const snapshots = await applyWebBridgeChanges(root, selected);
        if (snapshots.length > 0) {
          const checkpointId = `cp_bridge_${Date.now()}`;
          this.checkpoints.set(checkpointId, {
            id: checkpointId,
            label: 'Web Köprü Yamaları',
            files: snapshots,
          });
          this.post({ type: 'bridgeCheckpointCreated', checkpointId });
        }
        this.post({ type: 'status', text: `${snapshots.length} dosya başarıyla uygulandı.` });
        void vscode.window.showInformationMessage(
          `OmniAgent Web Köprü: ${snapshots.length} dosya çalışma alanına yazıldı.`,
        );
        break;
      }
    }
  }

  private async handleSendPrompt(msg: Record<string, unknown>): Promise<void> {
    const workspaceRoot = this.getWorkspaceRoot();
    if (!workspaceRoot) {
      this.post({
        type: 'errorMessage',
        content: 'Önce VS Code / Antigravity IDE içinde bir proje klasörü (workspace) açmalısınız.',
      });
      return;
    }

    const userPrompt = String(msg.prompt ?? '').trim();
    const providerId = (msg.providerId as ProviderId) || this.currentProviderId;
    const mode = (msg.mode as ConnectionMode) || this.currentMode;
    const model =
      String(msg.model ?? this.currentModel).trim() || PROVIDER_CATALOG[providerId].defaultModel;
    const permissionMode = (msg.permissionMode as PermissionMode) || this.currentPermissionMode;
    const attachedFiles = Array.isArray(msg.attachedFiles) ? (msg.attachedFiles as string[]) : [];
    const cliContinue = Boolean(msg.cliContinue);

    if (!userPrompt) {
      return;
    }

    let enrichedPrompt = userPrompt;
    if (attachedFiles.length > 0) {
      const excerpts: string[] = [];
      for (const rel of attachedFiles) {
        try {
          const abs = resolveSafeWorkspacePath(workspaceRoot, rel);
          const content = await fs.readFile(abs, 'utf8');
          excerpts.push(`--- Ekli Dosya: ${rel} ---\n${content.slice(0, 12_000)}`);
        } catch {
          // ignore unreadable attachment
        }
      }
      if (excerpts.length > 0) {
        enrichedPrompt = `${userPrompt}\n\n${excerpts.join('\n\n')}`;
      }
    }

    this.post({ type: 'userMessage', content: userPrompt });
    this.post({ type: 'running', isRunning: true });

    const abortController = new AbortController();
    this.activeAbort = abortController;

    try {
      if (mode === 'cli') {
        this.post({
          type: 'status',
          text: `${PROVIDER_CATALOG[providerId].cli?.displayName ?? providerId} çalışıyor...`,
        });
        const shouldContinue = cliContinue && this.hasRunCliTurn;
        const cliResult = await runSubscriptionCli({
          providerId,
          prompt: enrichedPrompt,
          model,
          cwd: workspaceRoot,
          permissionMode,
          continueSession: shouldContinue,
          signal: abortController.signal,
          onChunk: (chunk) => {
            this.post({ type: 'streamChunk', chunk });
          },
        });
        this.hasRunCliTurn = true;
        if (cliResult.exitCode !== 0 && !cliResult.stdout.trim()) {
          this.post({
            type: 'errorMessage',
            content: `CLI çıkış kodu ${cliResult.exitCode}:\n${cliResult.stderr || '(çıktı yok)'}`,
          });
        }
        this.post({ type: 'status', text: 'Tamamlandı (Abonelik CLI)' });
      } else {
        const apiKey = await this.context.secrets.get(this.secretKeyName(providerId));
        const cfg = vscode.workspace.getConfiguration('omniAgent');
        const customBaseUrl = cfg.get<string>('customBaseUrl', PROVIDER_CATALOG.custom.defaultBaseUrl);
        const maxSteps = cfg.get<number>('maxAgentSteps', 20);
        const turnChanges: ChangedFileSnapshot[] = [];

        this.history.push({ role: 'user', content: enrichedPrompt });

        this.history = await runCodingAgentLoop({
          providerId,
          model,
          apiKey,
          baseUrl: providerId === 'custom' ? customBaseUrl : undefined,
          workspaceRoot,
          permissionMode,
          maxSteps,
          history: this.history,
          signal: abortController.signal,
          resolveProviderCredentials: async (targetProviderId) => {
            const key = await this.context.secrets.get(this.secretKeyName(targetProviderId));
            return {
              apiKey: key,
              baseUrl: targetProviderId === 'custom' ? customBaseUrl : undefined,
            };
          },
          callbacks: {
            onStatus: (text) => this.post({ type: 'status', text }),
            onAssistantText: (text) => this.post({ type: 'assistantMessage', content: text }),
            onToolCallStart: (toolCall) => this.post({ type: 'toolStart', toolCall }),
            onToolCallResult: (toolCall, result) => {
              if (result.changedFile) {
                this.diffSnapshots.set(toolCall.id, result.changedFile);
                turnChanges.push(result.changedFile);
              }
              this.post({
                type: 'toolResult',
                toolCall,
                ok: result.ok,
                output: result.output,
                hasDiff: Boolean(result.changedFile),
              });
            },
            onSubagentEvent: (event) => {
              this.post({ type: 'subagentEvent', event });
            },
            onUsage: (usage) => {
              this.totalInputTokens += usage.inputTokens;
              this.totalOutputTokens += usage.outputTokens;
              this.post({
                type: 'usage',
                inputTokens: this.totalInputTokens,
                outputTokens: this.totalOutputTokens,
              });
            },
            requestApproval: async ({ toolCall, preview }) => {
              const approvalId = `appr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
              if (preview) {
                this.diffSnapshots.set(approvalId, preview);
              }
              this.post({
                type: 'toolApproval',
                toolCall,
                approvalId,
                hasDiff: Boolean(preview),
              });
              return new Promise<boolean>((resolve) => {
                this.pendingApprovals.set(approvalId, resolve);
              });
            },
          },
        });

        if (turnChanges.length > 0) {
          const checkpointId = `cp_${Date.now()}`;
          const uniqueFiles = Array.from(new Set(turnChanges.map((c) => c.relativePath)));
          this.checkpoints.set(checkpointId, {
            id: checkpointId,
            label: `Tur (${uniqueFiles.length} dosya)`,
            files: turnChanges,
          });
          this.post({
            type: 'checkpointCreated',
            checkpointId,
            fileCount: uniqueFiles.length,
            files: uniqueFiles,
          });
        }
        this.post({ type: 'status', text: 'Hazır' });
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      this.post({ type: 'errorMessage', content: errMsg });
      this.post({ type: 'status', text: 'Hata oluştu' });
    } finally {
      this.activeAbort = undefined;
      this.post({ type: 'running', isRunning: false });
    }
  }
}
