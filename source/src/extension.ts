import * as path from 'path';
import * as vscode from 'vscode';
import {
  DIFF_SCHEME,
  OmniAgentSidebarProvider,
  OmniDiffContentProvider,
} from './webview/SidebarProvider';

export function activate(context: vscode.ExtensionContext): void {
  const diffProvider = new OmniDiffContentProvider();
  const sidebarProvider = new OmniAgentSidebarProvider(context, diffProvider);

  context.subscriptions.push(
    vscode.workspace.registerTextDocumentContentProvider(DIFF_SCHEME, diffProvider),
    vscode.window.registerWebviewViewProvider(OmniAgentSidebarProvider.viewType, sidebarProvider, {
      webviewOptions: { retainContextWhenHidden: true },
    }),
    vscode.commands.registerCommand('omniAgent.openPanel', async () => {
      await vscode.commands.executeCommand('omniAgent.chatView.focus');
    }),
    vscode.commands.registerCommand('omniAgent.newChat', () => {
      sidebarProvider.newChat();
    }),
    vscode.commands.registerCommand('omniAgent.sendSelection', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        return;
      }
      const selection = editor.document.getText(editor.selection);
      if (!selection.trim()) {
        return;
      }
      const root = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
      const relPath = root
        ? path.relative(root, editor.document.uri.fsPath).replace(/\\/g, '/')
        : path.basename(editor.document.uri.fsPath);
      const startLine = editor.selection.start.line + 1;
      const endLine = editor.selection.end.line + 1;
      const snippet = `Dosya: ${relPath} (satır ${startLine}-${endLine})\n\`\`\`\n${selection}\n\`\`\`\n\nBu kod üzerinde ne yapalım? `;
      await vscode.commands.executeCommand('omniAgent.chatView.focus');
      sidebarProvider.sendSelectionToChat(snippet);
    }),
  );
}

export function deactivate(): void {
  // cleanup handled via context.subscriptions
}
