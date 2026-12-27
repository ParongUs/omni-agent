import * as crypto from 'crypto';

export function getWebviewHtml(cspSource: string): string {
  const nonce = crypto.randomBytes(16).toString('hex');

  return /* html */ `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';" />
  <title>OmniAgent</title>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      height: 100%;
      width: 100%;
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
      color: var(--vscode-foreground);
      background: var(--vscode-sideBar-background);
      overflow: hidden;
    }

    .app {
      display: flex;
      flex-direction: column;
      height: 100vh;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 10px;
      border-bottom: 1px solid var(--vscode-panel-border);
      gap: 6px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
      font-size: 13px;
    }

    .brand-badge {
      font-size: 10px;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--vscode-badge-background);
      color: var(--vscode-badge-foreground);
      font-weight: 500;
    }

    .header-actions {
      display: flex;
      gap: 4px;
    }

    .icon-btn {
      background: transparent;
      color: var(--vscode-foreground);
      border: 1px solid transparent;
      border-radius: 4px;
      padding: 4px 7px;
      cursor: pointer;
      font-size: 12px;
    }

    .icon-btn:hover {
      background: var(--vscode-toolbar-hoverBackground);
    }

    .icon-btn.active {
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
    }

    .controls {
      padding: 8px 10px;
      border-bottom: 1px solid var(--vscode-panel-border);
      display: flex;
      flex-direction: column;
      gap: 6px;
      background: var(--vscode-editorWidget-background);
    }

    .mode-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
      background: var(--vscode-input-background);
      padding: 2px;
      border-radius: 6px;
      border: 1px solid var(--vscode-input-border, transparent);
    }

    .mode-tab {
      border: none;
      background: transparent;
      color: var(--vscode-descriptionForeground);
      padding: 5px 4px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .mode-tab.active {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
    }

    .control-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }

    .control-row.three {
      grid-template-columns: 1.1fr 1.3fr 0.9fr;
    }

    select, input[type="text"], input[type="password"], textarea {
      width: 100%;
      background: var(--vscode-input-background);
      color: var(--vscode-input-foreground);
      border: 1px solid var(--vscode-input-border, rgba(128,128,128,0.3));
      border-radius: 4px;
      padding: 4px 7px;
      font-family: inherit;
      font-size: 12px;
      outline: none;
    }

    select:focus, input:focus, textarea:focus {
      border-color: var(--vscode-focusBorder);
    }

    .quota-banner {
      font-size: 11px;
      color: var(--vscode-descriptionForeground);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 4px 7px;
      border-radius: 4px;
      background: var(--vscode-textBlockQuote-background);
      border-left: 3px solid var(--vscode-textLink-foreground);
    }

    .quota-banner.warn {
      border-left-color: var(--vscode-editorWarning-foreground);
    }

    .cli-continue-row {
      display: none;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: var(--vscode-descriptionForeground);
    }

    .settings-drawer {
      display: none;
      padding: 10px;
      border-bottom: 1px solid var(--vscode-panel-border);
      background: var(--vscode-sideBarSectionHeader-background);
      max-height: 55vh;
      overflow-y: auto;
      gap: 10px;
      flex-direction: column;
    }

    .settings-drawer.open {
      display: flex;
    }

    .settings-card {
      background: var(--vscode-editor-background);
      border: 1px solid var(--vscode-panel-border);
      border-radius: 6px;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .settings-title {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: var(--vscode-descriptionForeground);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
    }

    .inline-row {
      display: flex;
      gap: 5px;
      align-items: center;
    }

    .btn {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border: none;
      border-radius: 4px;
      padding: 5px 9px;
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
    }

    .btn:hover {
      background: var(--vscode-button-hoverBackground);
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
    }

    .btn-secondary:hover {
      background: var(--vscode-button-secondaryHoverBackground);
    }

    .btn-danger {
      background: var(--vscode-inputValidation-errorBackground);
      color: var(--vscode-errorForeground);
      border: 1px solid var(--vscode-inputValidation-errorBorder);
    }

    .btn-sm {
      padding: 3px 7px;
      font-size: 11px;
    }

    .pill {
      display: inline-flex;
      align-items: center;
      font-size: 10px;
      padding: 1px 6px;
      border-radius: 999px;
      font-weight: 500;
      white-space: nowrap;
    }

    .pill.ok {
      background: rgba(46, 160, 67, 0.22);
      color: #4ec970;
    }

    .pill.missing {
      background: rgba(210, 153, 34, 0.22);
      color: #e3b341;
    }

    .pill.err {
      background: rgba(248, 81, 73, 0.22);
      color: #f85149;
    }

    .cli-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 6px;
      border-radius: 4px;
      background: var(--vscode-sideBar-background);
      border: 1px solid var(--vscode-panel-border);
      font-size: 11px;
    }

    .cli-item-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
    }

    .muted {
      color: var(--vscode-descriptionForeground);
      font-size: 11px;
      line-height: 1.4;
    }

    .main-area {
      flex: 1;
      overflow-y: auto;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .empty-state {
      margin: auto 0;
      text-align: center;
      padding: 18px 10px;
      color: var(--vscode-descriptionForeground);
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: center;
    }

    .empty-state h3 {
      margin: 0;
      font-size: 14px;
      color: var(--vscode-foreground);
    }

    .quick-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      justify-content: center;
      margin-top: 6px;
    }

    .chip {
      font-size: 11px;
      padding: 4px 8px;
      border-radius: 999px;
      background: var(--vscode-editorWidget-background);
      border: 1px solid var(--vscode-panel-border);
      color: var(--vscode-foreground);
      cursor: pointer;
    }

    .chip:hover {
      border-color: var(--vscode-focusBorder);
    }

    .msg {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 8px 10px;
      border-radius: 6px;
      line-height: 1.45;
      word-break: break-word;
    }

    .msg.user {
      background: var(--vscode-input-background);
      border: 1px solid var(--vscode-panel-border);
      align-self: flex-end;
      max-width: 94%;
    }

    .msg.assistant {
      background: var(--vscode-editor-background);
      border: 1px solid var(--vscode-panel-border);
      max-width: 100%;
    }

    .msg.error {
      background: var(--vscode-inputValidation-errorBackground);
      border: 1px solid var(--vscode-inputValidation-errorBorder);
      color: var(--vscode-errorForeground);
    }

    .msg-role {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--vscode-descriptionForeground);
    }

    .code-wrap {
      margin: 6px 0;
      border: 1px solid var(--vscode-panel-border);
      border-radius: 5px;
      overflow: hidden;
      background: var(--vscode-textCodeBlock-background);
    }

    .code-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 3px 7px;
      background: var(--vscode-sideBarSectionHeader-background);
      border-bottom: 1px solid var(--vscode-panel-border);
      font-size: 10.5px;
      color: var(--vscode-descriptionForeground);
      gap: 6px;
    }

    .code-bar-actions {
      display: flex;
      gap: 4px;
    }

    .code-wrap pre {
      margin: 0;
      padding: 8px;
      overflow-x: auto;
      font-family: var(--vscode-editor-font-family);
      font-size: 11.5px;
      background: transparent;
      border: none;
    }

    .msg-body code {
      font-family: var(--vscode-editor-font-family);
      font-size: 11.5px;
      background: var(--vscode-textCodeBlock-background);
      padding: 1px 4px;
      border-radius: 3px;
    }

    .code-wrap pre code {
      background: transparent;
      padding: 0;
    }

    .tool-card, .subagent-card, .checkpoint-card {
      border: 1px solid var(--vscode-panel-border);
      border-radius: 6px;
      background: var(--vscode-editorWidget-background);
      overflow: hidden;
      font-size: 11.5px;
    }

    .subagent-card {
      border-left: 3px solid var(--vscode-textLink-foreground);
    }

    .checkpoint-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 8px;
      background: var(--vscode-textBlockQuote-background);
    }

    .tool-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 8px;
      gap: 6px;
      background: var(--vscode-sideBarSectionHeader-background);
    }

    .tool-name {
      font-weight: 600;
      font-family: var(--vscode-editor-font-family);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .tool-body {
      padding: 7px 8px;
      border-top: 1px solid var(--vscode-panel-border);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .tool-pre {
      margin: 0;
      padding: 6px;
      background: var(--vscode-textCodeBlock-background);
      border-radius: 4px;
      font-family: var(--vscode-editor-font-family);
      font-size: 11px;
      max-height: 150px;
      overflow: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .approval-bar {
      display: flex;
      gap: 5px;
      flex-wrap: wrap;
    }

    .status-line {
      font-size: 11px;
      color: var(--vscode-descriptionForeground);
      padding: 4px 10px;
      border-top: 1px solid var(--vscode-panel-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      min-height: 24px;
      gap: 8px;
    }

    .composer {
      padding: 8px 10px 10px;
      border-top: 1px solid var(--vscode-panel-border);
      display: flex;
      flex-direction: column;
      gap: 6px;
      background: var(--vscode-sideBar-background);
    }

    .attached-files {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      align-items: center;
    }

    .file-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 4px;
      background: var(--vscode-badge-background);
      color: var(--vscode-badge-foreground);
    }

    .file-pill button {
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      padding: 0;
      font-size: 12px;
      line-height: 1;
    }

    .composer-row {
      display: flex;
      gap: 6px;
      align-items: flex-end;
    }

    .composer textarea {
      resize: none;
      min-height: 54px;
      max-height: 160px;
      line-height: 1.4;
    }

    .web-bridge-panel {
      display: none;
      flex: 1;
      overflow-y: auto;
      padding: 10px;
      flex-direction: column;
      gap: 10px;
    }

    .web-bridge-panel.active {
      display: flex;
    }

    .patch-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .patch-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 6px 8px;
      border-radius: 5px;
      border: 1px solid var(--vscode-panel-border);
      background: var(--vscode-editor-background);
      font-size: 11.5px;
    }

    .patch-item.has-warn {
      border-color: var(--vscode-editorWarning-foreground);
    }

    .patch-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .warn-text {
      font-size: 11px;
      color: var(--vscode-editorWarning-foreground);
      line-height: 1.35;
    }

    .link-btn {
      background: none;
      border: none;
      color: var(--vscode-textLink-foreground);
      cursor: pointer;
      font-size: 11px;
      padding: 0;
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="app">
    <div class="header">
      <div class="brand">
        <span>✦ OmniAgent</span>
        <span class="brand-badge">0 AGY Kota</span>
      </div>
      <div class="header-actions">
        <button class="icon-btn" id="newChatBtn" title="Yeni Sohbet">＋ Yeni</button>
        <button class="icon-btn" id="settingsBtn" title="API Anahtarları, CLI ve MCP Ayarları">⚙ Ayarlar</button>
      </div>
    </div>

    <div class="controls">
      <div class="mode-tabs" role="tablist">
        <button class="mode-tab" data-mode="cli" title="Gemini CLI, Claude Code veya Codex CLI ile doğrudan ayrı hesap/abonelik kotasını kullanır">Abonelik CLI</button>
        <button class="mode-tab" data-mode="api" title="API anahtarı veya yerel modelle tam otonom coding agent + alt ajan delegasyonu">API Ajan</button>
        <button class="mode-tab" data-mode="web-bridge" title="Ücretsiz web sohbet siteleri için tek tık bağlam paketle & diff uygula">Web Köprü</button>
      </div>

      <div class="control-row three">
        <select id="providerSelect" title="Sağlayıcı"></select>
        <input id="modelInput" type="text" list="modelSuggestions" placeholder="Model adı..." title="Model" />
        <datalist id="modelSuggestions"></datalist>
        <select id="permissionSelect" title="İzin Politikası">
          <option value="ask">Onaylı</option>
          <option value="auto">Otomatik</option>
          <option value="turbo">Turbo</option>
        </select>
      </div>

      <div class="quota-banner" id="quotaBanner">
        <span id="quotaText">Seçili sağlayıcının kendi kotası kullanılır.</span>
      </div>

      <label class="cli-continue-row" id="cliContinueRow">
        <input type="checkbox" id="cliContinueCheckbox" checked />
        <span>Önceki Claude CLI oturumunu sürdür (<code>--continue</code>)</span>
      </label>
    </div>

    <div class="settings-drawer" id="settingsDrawer">
      <div class="settings-card">
        <div class="settings-title">
          <span id="apiKeySectionTitle">API Anahtarı (Güvenli SecretStorage)</span>
          <span class="pill missing" id="apiKeyStatusPill">Kayıtlı değil</span>
        </div>
        <div class="inline-row">
          <input id="apiKeyInput" type="password" placeholder="API anahtarınızı yapıştırın..." />
          <button class="btn btn-sm" id="saveKeyBtn">Kaydet</button>
          <button class="btn btn-secondary btn-sm" id="deleteKeyBtn">Sil</button>
        </div>
        <div class="inline-row" style="justify-content: space-between;">
          <span class="muted">Anahtar VS Code kasasında şifreli saklanır. Alt ajan delegasyonu da bu anahtarları kullanır.</span>
          <button class="link-btn" id="openApiKeyUrlBtn">Anahtar al ↗</button>
        </div>
        <div id="customBaseUrlRow" style="display:none; margin-top:4px;">
          <div class="muted" style="margin-bottom:3px;">Özel OpenAI-uyumlu Base URL:</div>
          <div class="inline-row">
            <input id="customBaseUrlInput" type="text" placeholder="http://localhost:11434/v1" />
            <button class="btn btn-secondary btn-sm" id="saveBaseUrlBtn">Uygula</button>
          </div>
        </div>
      </div>

      <div class="settings-card">
        <div class="settings-title">
          <span>Resmi Abonelik CLI Durumu</span>
          <button class="link-btn" id="refreshCliBtn">Yenile</button>
        </div>
        <div class="muted">
          Gemini (ücretsiz Google hesabı), ChatGPT Plus/Pro ve Claude Pro/Max ayrı limitlerini kullanmak için resmi CLI'lar:
        </div>
        <div id="cliStatusList" style="display:flex; flex-direction:column; gap:6px;"></div>
      </div>

      <div class="settings-card">
        <div class="settings-title">
          <span>Antigravity Alt Ajan Bağlantısı (MCP)</span>
          <button class="btn btn-secondary btn-sm" id="copyMcpConfigBtn">JSON Kopyala</button>
        </div>
        <div class="muted">
          Bu eklentinin MCP sunucusunu Antigravity'nin <code>mcp_config.json</code> dosyasına ekleyerek Antigravity içinden ChatGPT/Gemini/Claude/Grok/DeepSeek'i alt ajan olarak çağırabilirsiniz.
        </div>
      </div>
    </div>

    <!-- Chat Area for API & CLI modes -->
    <div class="main-area" id="chatArea">
      <div class="empty-state" id="emptyState">
        <h3>Kendi Chatbot'unu Coding Agent & Alt Ajan Yap</h3>
        <div class="muted">
          Antigravity limitini harcamadan Gemini, ChatGPT, Claude, Grok veya DeepSeek'i çalışma alanına bağla; istersen başka modelleri alt ajan olarak görevlendir.
        </div>
        <div class="quick-chips">
          <button class="chip" data-prompt="Bu projenin yapısını incele ve özetle.">Projeyi özetle</button>
          <button class="chip" data-prompt="Aktif dosyadaki hataları bul ve doğrudan düzelt.">Hataları düzelt</button>
          <button class="chip" data-prompt="DeepSeek'i salt-okunur alt ajan olarak görevlendirip projedeki olası bugları raporlat.">Alt ajanla incele</button>
        </div>
      </div>
    </div>

    <!-- Web Bridge Area -->
    <div class="web-bridge-panel" id="webBridgePanel">
      <div class="settings-card">
        <div class="settings-title">
          <span>1. Bağlamı Paketle & Chatbot'a Gönder</span>
          <button class="link-btn" id="openWebChatBtn">Web Chatbot'u Aç ↗</button>
        </div>
        <div class="muted">
          Ücretsiz web sohbetlerini (Gemini Web, ChatGPT, Claude, Grok, DeepSeek) kullanmak için dosyaları ekle, kopyala ve yapıştır. SEARCH/REPLACE yamaları desteklenir.
        </div>
        <div class="attached-files" id="bridgeAttachedFiles"></div>
        <div class="inline-row" style="flex-wrap: wrap;">
          <button class="btn btn-secondary btn-sm" id="bridgeAddActiveBtn">+ Aktif Dosya</button>
          <button class="btn btn-secondary btn-sm" id="bridgePickFilesBtn">+ Dosya Seç</button>
          <button class="btn btn-secondary btn-sm" id="bridgeAddDiagBtn">+ Hataları Ekle</button>
        </div>
        <textarea id="bridgeTaskInput" rows="3" placeholder="Chatbot'tan ne yapmasını istiyorsun?"></textarea>
        <div class="inline-row">
          <button class="btn" id="packCopyBtn" style="flex:1;">Bağlam + Prompt Kopyala</button>
          <button class="btn btn-secondary" id="packCopyOpenBtn">Kopyala & Aç ↗</button>
        </div>
      </div>

      <div class="settings-card">
        <div class="settings-title">
          <span>2. Chatbot Yanıtını Workspace'e Uygula</span>
        </div>
        <textarea id="bridgeResponseInput" rows="5" placeholder="Web chatbot'tan aldığın yanıtı buraya yapıştır..."></textarea>
        <button class="btn" id="parseBridgeBtn">Değişiklikleri Tara & Önizle</button>
        <div class="patch-list" id="patchList"></div>
        <div class="inline-row">
          <button class="btn" id="applyPatchesBtn" style="display:none; flex:1;">Seçili Değişiklikleri Uygula</button>
          <button class="btn btn-secondary" id="revertBridgeBtn" style="display:none;">↩ Geri Al</button>
        </div>
      </div>
    </div>

    <div class="status-line">
      <span id="statusText" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">Hazır</span>
      <span id="usageText" style="white-space:nowrap;"></span>
    </div>

    <div class="composer" id="chatComposer">
      <div class="attached-files" id="chatAttachedFiles">
        <button class="btn btn-secondary btn-sm" id="addActiveFileBtn">+ Aktif Dosya</button>
        <button class="btn btn-secondary btn-sm" id="pickFilesBtn">+ Dosya Seç</button>
        <button class="btn btn-secondary btn-sm" id="addDiagnosticsBtn">+ Hataları Ekle</button>
      </div>
      <div class="composer-row">
        <textarea id="promptInput" placeholder="Görevini yaz... (Enter: gönder, Shift+Enter: yeni satır)"></textarea>
        <button class="btn" id="sendBtn">Gönder</button>
        <button class="btn btn-danger" id="stopBtn" style="display:none;">Durdur</button>
      </div>
    </div>
  </div>

  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();

    let state = {
      providers: [],
      cliStatuses: [],
      apiKeyStatus: {},
      providerId: 'gemini',
      mode: 'api',
      model: 'gemini-2.5-pro',
      permissionMode: 'ask',
      customBaseUrl: 'http://localhost:11434/v1',
      attachedFiles: [],
      isRunning: false,
      parsedPatches: [],
      lastBridgeCheckpointId: null,
      cliContinue: true,
    };

    const els = {
      modeTabs: document.querySelectorAll('.mode-tab'),
      providerSelect: document.getElementById('providerSelect'),
      modelInput: document.getElementById('modelInput'),
      modelSuggestions: document.getElementById('modelSuggestions'),
      permissionSelect: document.getElementById('permissionSelect'),
      quotaBanner: document.getElementById('quotaBanner'),
      quotaText: document.getElementById('quotaText'),
      cliContinueRow: document.getElementById('cliContinueRow'),
      cliContinueCheckbox: document.getElementById('cliContinueCheckbox'),
      settingsBtn: document.getElementById('settingsBtn'),
      settingsDrawer: document.getElementById('settingsDrawer'),
      newChatBtn: document.getElementById('newChatBtn'),
      apiKeySectionTitle: document.getElementById('apiKeySectionTitle'),
      apiKeyStatusPill: document.getElementById('apiKeyStatusPill'),
      apiKeyInput: document.getElementById('apiKeyInput'),
      saveKeyBtn: document.getElementById('saveKeyBtn'),
      deleteKeyBtn: document.getElementById('deleteKeyBtn'),
      openApiKeyUrlBtn: document.getElementById('openApiKeyUrlBtn'),
      customBaseUrlRow: document.getElementById('customBaseUrlRow'),
      customBaseUrlInput: document.getElementById('customBaseUrlInput'),
      saveBaseUrlBtn: document.getElementById('saveBaseUrlBtn'),
      refreshCliBtn: document.getElementById('refreshCliBtn'),
      cliStatusList: document.getElementById('cliStatusList'),
      copyMcpConfigBtn: document.getElementById('copyMcpConfigBtn'),
      chatArea: document.getElementById('chatArea'),
      emptyState: document.getElementById('emptyState'),
      chatComposer: document.getElementById('chatComposer'),
      chatAttachedFiles: document.getElementById('chatAttachedFiles'),
      addActiveFileBtn: document.getElementById('addActiveFileBtn'),
      pickFilesBtn: document.getElementById('pickFilesBtn'),
      addDiagnosticsBtn: document.getElementById('addDiagnosticsBtn'),
      promptInput: document.getElementById('promptInput'),
      sendBtn: document.getElementById('sendBtn'),
      stopBtn: document.getElementById('stopBtn'),
      statusText: document.getElementById('statusText'),
      usageText: document.getElementById('usageText'),
      webBridgePanel: document.getElementById('webBridgePanel'),
      bridgeAttachedFiles: document.getElementById('bridgeAttachedFiles'),
      bridgeAddActiveBtn: document.getElementById('bridgeAddActiveBtn'),
      bridgePickFilesBtn: document.getElementById('bridgePickFilesBtn'),
      bridgeAddDiagBtn: document.getElementById('bridgeAddDiagBtn'),
      bridgeTaskInput: document.getElementById('bridgeTaskInput'),
      openWebChatBtn: document.getElementById('openWebChatBtn'),
      packCopyBtn: document.getElementById('packCopyBtn'),
      packCopyOpenBtn: document.getElementById('packCopyOpenBtn'),
      bridgeResponseInput: document.getElementById('bridgeResponseInput'),
      parseBridgeBtn: document.getElementById('parseBridgeBtn'),
      patchList: document.getElementById('patchList'),
      applyPatchesBtn: document.getElementById('applyPatchesBtn'),
      revertBridgeBtn: document.getElementById('revertBridgeBtn'),
    };

    const toolCardEls = new Map();
    const subagentCardEls = new Map();
    const codeBlockStore = new Map();
    let codeBlockSeq = 0;
    let streamingAssistantEl = null;
    let streamingRawText = '';

    function getProvider(id) {
      return state.providers.find((p) => p.id === id) || state.providers[0];
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderMarkdown(text, interactiveCodeBlocks) {
      const codeBlocks = [];
      let safe = escapeHtml(text);

      safe = safe.replace(/\`\`\`([^\n\`]*)\n([\s\S]*?)\`\`\`/g, (_, info, escapedCode) => {
        const idx = codeBlocks.length;
        const rawCode = escapedCode
          .replace(/&quot;/g, '"')
          .replace(/&gt;/g, '>')
          .replace(/&lt;/g, '<')
          .replace(/&amp;/g, '&');
        const label = (info || 'kod').trim();

        if (interactiveCodeBlocks) {
          const blockId = 'cb_' + ++codeBlockSeq;
          codeBlockStore.set(blockId, { info: label, code: rawCode });
          codeBlocks.push(
            '<div class="code-wrap">' +
            '<div class="code-bar">' +
            '<span>' + escapeHtml(label) + '</span>' +
            '<div class="code-bar-actions">' +
            '<button class="btn btn-secondary btn-sm" data-copy-code="' + blockId + '">Kopyala</button>' +
            '<button class="btn btn-sm" data-apply-code="' + blockId + '">Dosyaya Uygula</button>' +
            '</div>' +
            '</div>' +
            '<pre><code>' + escapedCode + '</code></pre>' +
            '</div>',
          );
        } else {
          codeBlocks.push('<div class="code-wrap"><pre><code>' + escapedCode + '</code></pre></div>');
        }
        return '%%CODEBLOCK_' + idx + '%%';
      });

      safe = safe.replace(/\`([^\`\n]+)\`/g, '<code>$1</code>');
      safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      safe = safe.replace(/\n/g, '<br/>');

      codeBlocks.forEach((block, idx) => {
        safe = safe.replace('%%CODEBLOCK_' + idx + '%%', block);
      });

      return safe;
    }

    function bindCodeBlockActions(container) {
      container.querySelectorAll('[data-copy-code]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = codeBlockStore.get(btn.dataset.copyCode);
          if (item) {
            vscode.postMessage({ type: 'copyText', text: item.code });
          }
        });
      });
      container.querySelectorAll('[data-apply-code]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = codeBlockStore.get(btn.dataset.applyCode);
          if (item) {
            vscode.postMessage({ type: 'applyCodeBlock', info: item.info, code: item.code });
          }
        });
      });
    }

    function scrollToBottom() {
      els.chatArea.scrollTop = els.chatArea.scrollHeight;
    }

    function hideEmptyState() {
      if (els.emptyState) {
        els.emptyState.style.display = 'none';
      }
    }

    function appendMessage(role, content, isError) {
      hideEmptyState();
      const div = document.createElement('div');
      div.className = 'msg ' + (isError ? 'error' : role);
      const roleLabel =
        role === 'user' ? 'Sen' : isError ? 'Hata' : (getProvider(state.providerId)?.shortName || 'Ajan');
      const interactive = role === 'assistant' && !isError;
      div.innerHTML =
        '<div class="msg-role">' +
        escapeHtml(roleLabel) +
        '</div><div class="msg-body">' +
        renderMarkdown(content, interactive) +
        '</div>';
      if (interactive) {
        bindCodeBlockActions(div);
      }
      els.chatArea.appendChild(div);
      scrollToBottom();
      return div;
    }

    function appendStreamChunk(chunk) {
      hideEmptyState();
      if (!streamingAssistantEl) {
        streamingRawText = '';
        streamingAssistantEl = appendMessage('assistant', '', false);
      }
      streamingRawText += chunk;
      const body = streamingAssistantEl.querySelector('.msg-body');
      if (body) {
        body.innerHTML = renderMarkdown(streamingRawText, false);
      }
      scrollToBottom();
    }

    function finalizeStreamTarget() {
      if (streamingAssistantEl && streamingRawText) {
        const body = streamingAssistantEl.querySelector('.msg-body');
        if (body) {
          body.innerHTML = renderMarkdown(streamingRawText, true);
          bindCodeBlockActions(streamingAssistantEl);
        }
      }
      streamingAssistantEl = null;
      streamingRawText = '';
    }

    function createOrUpdateSubagentCard(ev) {
      hideEmptyState();
      let card = subagentCardEls.get(ev.subagentId);
      if (!card) {
        card = document.createElement('div');
        card.className = 'subagent-card';
        els.chatArea.appendChild(card);
        subagentCardEls.set(ev.subagentId, card);
      }
      const pillClass = ev.status === 'done' ? 'ok' : ev.status === 'error' ? 'err' : 'missing';
      const label = ev.status === 'done' ? 'Tamamlandı' : ev.status === 'error' ? 'Hata' : 'Çalışıyor...';
      card.innerHTML =
        '<div class="tool-head">' +
        '<span class="tool-name">🤖 Alt Ajan: ' + escapeHtml(ev.role) + ' (' + escapeHtml(ev.providerId) + ' / ' + escapeHtml(ev.model) + ')</span>' +
        '<span class="pill ' + pillClass + '">' + label + '</span>' +
        '</div>' +
        '<div class="tool-body"><div class="muted">' + escapeHtml(ev.detail) + '</div></div>';
      scrollToBottom();
    }

    function appendCheckpointCard(checkpointId, fileCount, fileList) {
      hideEmptyState();
      const card = document.createElement('div');
      card.className = 'checkpoint-card';
      card.innerHTML =
        '<div style="overflow:hidden;">' +
        '<div style="font-weight:600; font-size:11.5px;">✓ ' + fileCount + ' dosya düzenlendi</div>' +
        '<div class="muted" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' +
        escapeHtml(fileList.join(', ')) +
        '</div>' +
        '</div>' +
        '<button class="btn btn-secondary btn-sm" data-revert="' + escapeHtml(checkpointId) + '">↩ Geri Al</button>';
      const btn = card.querySelector('[data-revert]');
      btn.addEventListener('click', () => {
        btn.disabled = true;
        btn.textContent = 'Geri alınıyor...';
        vscode.postMessage({ type: 'revertCheckpoint', checkpointId });
      });
      els.chatArea.appendChild(card);
      scrollToBottom();
    }

    function createOrUpdateToolCard(toolCall, status, output, approvalId, hasDiff) {
      hideEmptyState();
      let card = toolCardEls.get(toolCall.id);
      if (!card) {
        card = document.createElement('div');
        card.className = 'tool-card';
        els.chatArea.appendChild(card);
        toolCardEls.set(toolCall.id, card);
      }

      const statusClass = status === 'Tamamlandı' ? 'ok' : status.includes('Hata') ? 'err' : 'missing';
      const argsPretty = JSON.stringify(toolCall.arguments || {}, null, 2);

      let approvalHtml = '';
      if (approvalId) {
        approvalHtml =
          '<div class="approval-bar">' +
          '<button class="btn btn-sm" data-approve="' + escapeHtml(approvalId) + '">✓ Onayla</button>' +
          '<button class="btn btn-danger btn-sm" data-reject="' + escapeHtml(approvalId) + '">✕ Reddet</button>' +
          (hasDiff
            ? '<button class="btn btn-secondary btn-sm" data-diff="' + escapeHtml(approvalId) + '">Diff Gör</button>'
            : '') +
          '</div>';
      } else if (hasDiff) {
        approvalHtml =
          '<div class="approval-bar">' +
          '<button class="btn btn-secondary btn-sm" data-diff-done="' + escapeHtml(toolCall.id) + '">Diff Gör</button>' +
          '</div>';
      }

      card.innerHTML =
        '<div class="tool-head">' +
        '<span class="tool-name">⚡ ' + escapeHtml(toolCall.name) + '</span>' +
        '<span class="pill ' + statusClass + '">' + escapeHtml(status) + '</span>' +
        '</div>' +
        '<div class="tool-body">' +
        '<pre class="tool-pre">' + escapeHtml(argsPretty) + '</pre>' +
        approvalHtml +
        (output ? '<pre class="tool-pre">' + escapeHtml(output) + '</pre>' : '') +
        '</div>';

      card.querySelectorAll('[data-approve]').forEach((btn) => {
        btn.addEventListener('click', () => {
          vscode.postMessage({ type: 'approvalDecision', approvalId: btn.dataset.approve, approved: true });
        });
      });
      card.querySelectorAll('[data-reject]').forEach((btn) => {
        btn.addEventListener('click', () => {
          vscode.postMessage({ type: 'approvalDecision', approvalId: btn.dataset.reject, approved: false });
        });
      });
      card.querySelectorAll('[data-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          vscode.postMessage({ type: 'openDiffPreview', key: btn.dataset.diff });
        });
      });
      card.querySelectorAll('[data-diff-done]').forEach((btn) => {
        btn.addEventListener('click', () => {
          vscode.postMessage({ type: 'openDiffPreview', key: btn.dataset.diffDone });
        });
      });

      scrollToBottom();
    }

    function renderControls() {
      els.modeTabs.forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.mode === state.mode);
      });

      const isBridge = state.mode === 'web-bridge';
      els.chatArea.style.display = isBridge ? 'none' : 'flex';
      els.chatComposer.style.display = isBridge ? 'none' : 'flex';
      els.webBridgePanel.classList.toggle('active', isBridge);

      if (els.providerSelect.options.length === 0 && state.providers.length > 0) {
        state.providers.forEach((p) => {
          const opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = p.shortName;
          els.providerSelect.appendChild(opt);
        });
      }
      els.providerSelect.value = state.providerId;
      els.permissionSelect.value = state.permissionMode;

      const provider = getProvider(state.providerId);
      if (provider) {
        els.modelSuggestions.innerHTML = '';
        provider.suggestedModels.forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m;
          els.modelSuggestions.appendChild(opt);
        });
        els.modelInput.value = state.model;

        els.cliContinueRow.style.display =
          state.mode === 'cli' && provider.cli && provider.cli.supportsContinue ? 'flex' : 'none';
        els.cliContinueCheckbox.checked = Boolean(state.cliContinue);

        els.apiKeySectionTitle.textContent = provider.shortName + ' API Anahtarı';
        const hasKey = Boolean(state.apiKeyStatus[provider.id]);
        if (!provider.requiresApiKey) {
          els.apiKeyStatusPill.textContent = 'Opsiyonel';
          els.apiKeyStatusPill.className = 'pill ok';
        } else if (hasKey) {
          els.apiKeyStatusPill.textContent = 'Kayıtlı ✓';
          els.apiKeyStatusPill.className = 'pill ok';
        } else {
          els.apiKeyStatusPill.textContent = 'Kayıtlı değil';
          els.apiKeyStatusPill.className = 'pill missing';
        }
        els.openApiKeyUrlBtn.style.display = provider.apiKeyUrl ? 'inline' : 'none';
        els.customBaseUrlRow.style.display = provider.id === 'custom' ? 'block' : 'none';
        els.customBaseUrlInput.value = state.customBaseUrl || provider.defaultBaseUrl;

        els.quotaBanner.classList.remove('warn');
        if (state.mode === 'cli') {
          const cli = state.cliStatuses.find((c) => c.providerId === provider.id);
          if (!provider.cli) {
            els.quotaBanner.classList.add('warn');
            els.quotaText.textContent =
              provider.shortName + ' için resmi abonelik CLI yok — API Ajan veya Web Köprü kullanın.';
          } else if (cli && cli.installed) {
            els.quotaText.textContent = cli.displayName + ' bağlı ✓ — ' + cli.subscriptionNote;
          } else {
            els.quotaBanner.classList.add('warn');
            els.quotaText.textContent =
              provider.cli.displayName + ' kurulu değil. Ayarlar (⚙) içinden kurun.';
          }
        } else if (state.mode === 'api') {
          if (provider.requiresApiKey && !hasKey) {
            els.quotaBanner.classList.add('warn');
            els.quotaText.textContent =
              provider.shortName + ' API anahtarı eksik — Ayarlar (⚙) menüsünden ekleyin.';
          } else {
            els.quotaText.textContent =
              provider.shortName + ' API kotası kullanılır (Antigravity limitinden 0 harcar).';
          }
        } else {
          els.quotaText.textContent =
            provider.shortName + ' Web sohbeti — bağlamı kopyala, yanıtı tek tıkla uygula.';
        }
      }

      els.cliStatusList.innerHTML = '';
      state.cliStatuses.forEach((cli) => {
        const div = document.createElement('div');
        div.className = 'cli-item';
        div.innerHTML =
          '<div class="cli-item-head">' +
          '<span>' + escapeHtml(cli.displayName) + ' (' + escapeHtml(cli.binary) + ')</span>' +
          '<span class="pill ' + (cli.installed ? 'ok' : 'missing') + '">' +
          (cli.installed ? 'Kurulu ✓' : 'Kurulu değil') +
          '</span>' +
          '</div>' +
          '<div class="muted">' + escapeHtml(cli.subscriptionNote) + '</div>' +
          '<div class="inline-row">' +
          '<button class="btn btn-secondary btn-sm" data-install="' + escapeHtml(cli.installHint) + '">Kurulum Komutu</button>' +
          '<button class="btn btn-secondary btn-sm" data-login="' + escapeHtml(cli.binary) + '">Terminalde Giriş Yap</button>' +
          '</div>';
        div.querySelector('[data-install]').addEventListener('click', (e) => {
          vscode.postMessage({ type: 'runInTerminal', command: e.target.dataset.install });
        });
        div.querySelector('[data-login]').addEventListener('click', (e) => {
          vscode.postMessage({ type: 'runInTerminal', command: e.target.dataset.login });
        });
        els.cliStatusList.appendChild(div);
      });

      renderAttachedFiles();
      updateRunningUi();
    }

    function renderAttachedFiles() {
      const renderInto = (container, keepFirstButtons) => {
        if (keepFirstButtons) {
          container.querySelectorAll('.file-pill').forEach((n) => n.remove());
        } else {
          container.innerHTML = '';
        }
        state.attachedFiles.forEach((relPath) => {
          const pill = document.createElement('span');
          pill.className = 'file-pill';
          pill.innerHTML =
            '<span>' + escapeHtml(relPath) + '</span>' +
            '<button title="Kaldır">×</button>';
          pill.querySelector('button').addEventListener('click', () => {
            state.attachedFiles = state.attachedFiles.filter((f) => f !== relPath);
            renderAttachedFiles();
          });
          container.appendChild(pill);
        });
      };

      renderInto(els.chatAttachedFiles, true);
      renderInto(els.bridgeAttachedFiles, false);
    }

    function updateRunningUi() {
      els.sendBtn.style.display = state.isRunning ? 'none' : 'inline-block';
      els.stopBtn.style.display = state.isRunning ? 'inline-block' : 'none';
      els.promptInput.disabled = state.isRunning;
    }

    function renderParsedPatches() {
      els.patchList.innerHTML = '';
      if (!state.parsedPatches || state.parsedPatches.length === 0) {
        els.applyPatchesBtn.style.display = 'none';
        return;
      }
      els.applyPatchesBtn.style.display = 'block';
      state.parsedPatches.forEach((patch, idx) => {
        const hasWarn = Array.isArray(patch.warnings) && patch.warnings.length > 0;
        const row = document.createElement('div');
        row.className = 'patch-item' + (hasWarn ? ' has-warn' : '');
        const badgeText =
          patch.mode === 'patch' ? 'Yama' : patch.action === 'create' ? 'Yeni' : 'Tam Dosya';
        const badgeClass = hasWarn ? 'err' : patch.action === 'create' || patch.mode === 'patch' ? 'ok' : 'missing';

        row.innerHTML =
          '<div class="patch-row">' +
          '<label class="inline-row" style="cursor:pointer; flex:1; overflow:hidden;">' +
          '<input type="checkbox" ' + (hasWarn ? '' : 'checked') + ' data-patch-idx="' + idx + '" />' +
          '<span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' +
          escapeHtml(patch.relativePath) +
          '</span>' +
          '<span class="pill ' + badgeClass + '">' + badgeText + '</span>' +
          '</label>' +
          '<button class="btn btn-secondary btn-sm" data-patch-diff="' + idx + '">Diff</button>' +
          '</div>' +
          (hasWarn
            ? '<div class="warn-text">⚠ ' + escapeHtml(patch.warnings.join(' ')) + '</div>'
            : '');

        row.querySelector('[data-patch-diff]').addEventListener('click', () => {
          vscode.postMessage({ type: 'previewBridgePatch', index: idx });
        });
        els.patchList.appendChild(row);
      });
    }

    // Event bindings
    els.modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.mode = tab.dataset.mode;
        vscode.postMessage({ type: 'setMode', mode: state.mode });
        renderControls();
      });
    });

    els.providerSelect.addEventListener('change', () => {
      state.providerId = els.providerSelect.value;
      const p = getProvider(state.providerId);
      if (p) {
        state.model = p.defaultModel;
      }
      vscode.postMessage({ type: 'setProvider', providerId: state.providerId, model: state.model });
      renderControls();
    });

    els.modelInput.addEventListener('change', () => {
      state.model = els.modelInput.value.trim();
      vscode.postMessage({ type: 'setModel', model: state.model });
    });

    els.permissionSelect.addEventListener('change', () => {
      state.permissionMode = els.permissionSelect.value;
      vscode.postMessage({ type: 'setPermissionMode', permissionMode: state.permissionMode });
    });

    els.cliContinueCheckbox.addEventListener('change', () => {
      state.cliContinue = els.cliContinueCheckbox.checked;
    });

    els.settingsBtn.addEventListener('click', () => {
      const isOpen = els.settingsDrawer.classList.toggle('open');
      els.settingsBtn.classList.toggle('active', isOpen);
    });

    els.newChatBtn.addEventListener('click', () => {
      vscode.postMessage({ type: 'newChat' });
    });

    els.saveKeyBtn.addEventListener('click', () => {
      const apiKey = els.apiKeyInput.value.trim();
      if (!apiKey) return;
      vscode.postMessage({ type: 'saveApiKey', providerId: state.providerId, apiKey });
      els.apiKeyInput.value = '';
    });

    els.deleteKeyBtn.addEventListener('click', () => {
      vscode.postMessage({ type: 'deleteApiKey', providerId: state.providerId });
    });

    els.openApiKeyUrlBtn.addEventListener('click', () => {
      const p = getProvider(state.providerId);
      if (p && p.apiKeyUrl) {
        vscode.postMessage({ type: 'openExternal', url: p.apiKeyUrl });
      }
    });

    els.saveBaseUrlBtn.addEventListener('click', () => {
      state.customBaseUrl = els.customBaseUrlInput.value.trim();
      vscode.postMessage({ type: 'saveCustomBaseUrl', baseUrl: state.customBaseUrl });
    });

    els.refreshCliBtn.addEventListener('click', () => {
      vscode.postMessage({ type: 'refreshClis' });
    });

    els.copyMcpConfigBtn.addEventListener('click', () => {
      vscode.postMessage({ type: 'copyMcpConfig' });
    });

    const sendChat = () => {
      const text = els.promptInput.value.trim();
      if (!text || state.isRunning) return;
      els.promptInput.value = '';
      vscode.postMessage({
        type: 'sendPrompt',
        prompt: text,
        providerId: state.providerId,
        mode: state.mode,
        model: els.modelInput.value.trim() || state.model,
        permissionMode: state.permissionMode,
        attachedFiles: state.attachedFiles,
        cliContinue: state.cliContinue,
      });
    };

    els.sendBtn.addEventListener('click', sendChat);
    els.stopBtn.addEventListener('click', () => {
      vscode.postMessage({ type: 'stopRun' });
    });

    els.promptInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChat();
      }
    });

    document.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        els.promptInput.value = chip.dataset.prompt || '';
        sendChat();
      });
    });

    els.addActiveFileBtn.addEventListener('click', () => vscode.postMessage({ type: 'attachActiveFile' }));
    els.pickFilesBtn.addEventListener('click', () => vscode.postMessage({ type: 'pickWorkspaceFiles' }));
    els.addDiagnosticsBtn.addEventListener('click', () => vscode.postMessage({ type: 'attachDiagnostics', target: 'chat' }));
    els.bridgeAddActiveBtn.addEventListener('click', () => vscode.postMessage({ type: 'attachActiveFile' }));
    els.bridgePickFilesBtn.addEventListener('click', () => vscode.postMessage({ type: 'pickWorkspaceFiles' }));
    els.bridgeAddDiagBtn.addEventListener('click', () => vscode.postMessage({ type: 'attachDiagnostics', target: 'bridge' }));

    els.openWebChatBtn.addEventListener('click', () => {
      const p = getProvider(state.providerId);
      if (p && p.webChatUrl) {
        vscode.postMessage({ type: 'openExternal', url: p.webChatUrl });
      }
    });

    els.packCopyBtn.addEventListener('click', () => {
      vscode.postMessage({
        type: 'packWebBridge',
        task: els.bridgeTaskInput.value,
        attachedFiles: state.attachedFiles,
        openBrowser: false,
        providerId: state.providerId,
      });
    });

    els.packCopyOpenBtn.addEventListener('click', () => {
      vscode.postMessage({
        type: 'packWebBridge',
        task: els.bridgeTaskInput.value,
        attachedFiles: state.attachedFiles,
        openBrowser: true,
        providerId: state.providerId,
      });
    });

    els.parseBridgeBtn.addEventListener('click', () => {
      vscode.postMessage({
        type: 'parseBridgeResponse',
        rawResponse: els.bridgeResponseInput.value,
      });
    });

    els.applyPatchesBtn.addEventListener('click', () => {
      const indices = [];
      els.patchList.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        if (cb.checked) {
          indices.push(Number(cb.dataset.patchIdx));
        }
      });
      vscode.postMessage({ type: 'applyBridgePatches', indices });
    });

    els.revertBridgeBtn.addEventListener('click', () => {
      if (state.lastBridgeCheckpointId) {
        vscode.postMessage({ type: 'revertCheckpoint', checkpointId: state.lastBridgeCheckpointId });
        state.lastBridgeCheckpointId = null;
        els.revertBridgeBtn.style.display = 'none';
      }
    });

    window.addEventListener('message', (event) => {
      const msg = event.data;
      switch (msg.type) {
        case 'init':
          state = { ...state, ...msg.payload };
          renderControls();
          break;
        case 'apiKeyStatus':
          state.apiKeyStatus = msg.apiKeyStatus;
          renderControls();
          break;
        case 'cliStatuses':
          state.cliStatuses = msg.cliStatuses;
          renderControls();
          break;
        case 'attachedFiles':
          state.attachedFiles = Array.from(new Set([...state.attachedFiles, ...msg.files]));
          renderAttachedFiles();
          break;
        case 'insertPrompt':
          if (msg.target === 'bridge') {
            els.bridgeTaskInput.value = (els.bridgeTaskInput.value ? els.bridgeTaskInput.value + '\n\n' : '') + msg.text;
            els.bridgeTaskInput.focus();
          } else {
            els.promptInput.value = (els.promptInput.value ? els.promptInput.value + '\n\n' : '') + msg.text;
            els.promptInput.focus();
          }
          break;
        case 'userMessage':
          finalizeStreamTarget();
          appendMessage('user', msg.content, false);
          break;
        case 'assistantMessage':
          finalizeStreamTarget();
          appendMessage('assistant', msg.content, false);
          break;
        case 'streamChunk':
          appendStreamChunk(msg.chunk);
          break;
        case 'errorMessage':
          finalizeStreamTarget();
          appendMessage('error', msg.content, true);
          break;
        case 'toolStart':
          finalizeStreamTarget();
          createOrUpdateToolCard(msg.toolCall, 'Çalışıyor...', '', null, false);
          break;
        case 'toolApproval':
          createOrUpdateToolCard(msg.toolCall, 'Onay Bekliyor', '', msg.approvalId, msg.hasDiff);
          break;
        case 'toolResult':
          createOrUpdateToolCard(
            msg.toolCall,
            msg.ok ? 'Tamamlandı' : 'Hata / Reddedildi',
            msg.output,
            null,
            msg.hasDiff,
          );
          break;
        case 'subagentEvent':
          finalizeStreamTarget();
          createOrUpdateSubagentCard(msg.event);
          break;
        case 'checkpointCreated':
          appendCheckpointCard(msg.checkpointId, msg.fileCount, msg.files);
          break;
        case 'bridgeCheckpointCreated':
          state.lastBridgeCheckpointId = msg.checkpointId;
          els.revertBridgeBtn.style.display = 'inline-block';
          break;
        case 'status':
          els.statusText.textContent = msg.text;
          break;
        case 'usage':
          els.usageText.textContent =
            'Token: ' + msg.inputTokens + ' giriş / ' + msg.outputTokens + ' çıkış';
          break;
        case 'running':
          state.isRunning = msg.isRunning;
          if (!msg.isRunning) {
            finalizeStreamTarget();
          }
          updateRunningUi();
          break;
        case 'clearChat':
          finalizeStreamTarget();
          toolCardEls.clear();
          subagentCardEls.clear();
          codeBlockStore.clear();
          els.chatArea.innerHTML = '';
          els.chatArea.appendChild(els.emptyState);
          els.emptyState.style.display = 'flex';
          els.usageText.textContent = '';
          els.statusText.textContent = 'Yeni sohbet hazır';
          break;
        case 'parsedPatches':
          state.parsedPatches = msg.patches || [];
          renderParsedPatches();
          break;
      }
    });

    vscode.postMessage({ type: 'ready' });
  </script>
</body>
</html>`;
}
