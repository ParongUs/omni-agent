export function getMcpAppHtml(): string {
  return /* html */ `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>OmniAgent — Antigravity App</title>
  <style>
    :root {
      --bg: #0f1117;
      --bg-elev: #161922;
      --bg-card: #1c202c;
      --bg-input: #11141c;
      --border: rgba(255, 255, 255, 0.1);
      --fg: #e6ebf5;
      --muted: #9aa4b8;
      --accent: #4f8cff;
      --accent-hover: #3b7bff;
      --ok-bg: rgba(46, 160, 67, 0.18);
      --ok-fg: #4ec970;
      --warn-bg: rgba(210, 153, 34, 0.18);
      --warn-fg: #e3b341;
      --err-bg: rgba(248, 81, 73, 0.16);
      --err-fg: #ff7b72;
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
    }

    body.light {
      --bg: #f6f8fb;
      --bg-elev: #ffffff;
      --bg-card: #f0f3f9;
      --bg-input: #ffffff;
      --border: rgba(15, 23, 42, 0.12);
      --fg: #0f172a;
      --muted: #526076;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
      --ok-bg: rgba(22, 163, 74, 0.12);
      --ok-fg: #15803d;
      --warn-bg: rgba(202, 138, 4, 0.14);
      --warn-fg: #a16207;
      --err-bg: rgba(220, 38, 38, 0.12);
      --err-fg: #b91c1c;
    }

    [hidden] { display: none !important; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      height: 100%;
      width: 100%;
      background: var(--bg);
      color: var(--fg);
      font-family: var(--sans);
      font-size: 13px;
      overflow: hidden;
    }

    .app {
      display: flex;
      flex-direction: column;
      height: 100vh;
      max-width: 1120px;
      margin: 0 auto;
      border-left: 1px solid var(--border);
      border-right: 1px solid var(--border);
      background: var(--bg);
    }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      background: var(--bg-elev);
      border-bottom: 1px solid var(--border);
      gap: 10px;
      flex-wrap: wrap;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      font-size: 14px;
    }

    .badge {
      font-size: 10.5px;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--ok-bg);
      color: var(--ok-fg);
      font-weight: 600;
    }

    .workspace-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      flex: 1;
      min-width: 200px;
      max-width: 520px;
    }

    .controls {
      padding: 10px 14px;
      background: var(--bg-elev);
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .controls-grid {
      display: grid;
      grid-template-columns: 240px 1fr 1.2fr 120px;
      gap: 8px;
      align-items: center;
    }

    @media (max-width: 720px) {
      .controls-grid {
        grid-template-columns: 1fr 1fr;
      }
    }

    .mode-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 3px;
      padding: 3px;
      border-radius: 7px;
      background: var(--bg-input);
      border: 1px solid var(--border);
    }

    .mode-tab {
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 5px 6px;
      border-radius: 5px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
    }

    .mode-tab.active {
      background: var(--accent);
      color: #fff;
    }

    select, input[type="text"], input[type="password"], textarea {
      width: 100%;
      background: var(--bg-input);
      color: var(--fg);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 6px 9px;
      font-family: inherit;
      font-size: 12.5px;
      outline: none;
    }

    select:focus, input:focus, textarea:focus {
      border-color: var(--accent);
    }

    .btn {
      background: var(--accent);
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 6px 11px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }

    .btn:hover { background: var(--accent-hover); }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-ghost {
      background: var(--bg-card);
      color: var(--fg);
      border: 1px solid var(--border);
    }
    .btn-ghost:hover { border-color: var(--accent); }
    .btn-danger {
      background: var(--err-bg);
      color: var(--err-fg);
      border: 1px solid rgba(248, 81, 73, 0.35);
    }
    .btn-sm { padding: 4px 8px; font-size: 11px; }

    .banner {
      font-size: 11.5px;
      color: var(--muted);
      padding: 6px 10px;
      border-radius: 6px;
      background: var(--bg-card);
      border-left: 3px solid var(--accent);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .banner.warn { border-left-color: var(--warn-fg); color: var(--warn-fg); }

    .drawer {
      padding: 12px 14px;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border);
      max-height: 46vh;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .card {
      background: var(--bg-elev);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .card-title {
      font-size: 11.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: var(--muted);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .row { display: flex; gap: 6px; align-items: center; }
    .row.wrap { flex-wrap: wrap; }
    .muted { color: var(--muted); font-size: 11.5px; line-height: 1.4; }

    .pill {
      display: inline-flex;
      align-items: center;
      font-size: 10.5px;
      padding: 2px 7px;
      border-radius: 999px;
      font-weight: 600;
      white-space: nowrap;
    }
    .pill.ok { background: var(--ok-bg); color: var(--ok-fg); }
    .pill.warn { background: var(--warn-bg); color: var(--warn-fg); }
    .pill.err { background: var(--err-bg); color: var(--err-fg); }

    .chat-area {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .empty-state {
      margin: auto;
      max-width: 540px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 10px;
      align-items: center;
      padding: 20px;
    }

    .empty-state h2 { margin: 0; font-size: 17px; }

    .chips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
    .chip {
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--bg-elev);
      border: 1px solid var(--border);
      color: var(--fg);
      font-size: 12px;
      cursor: pointer;
    }
    .chip:hover { border-color: var(--accent); }

    .msg {
      padding: 10px 12px;
      border-radius: 8px;
      line-height: 1.5;
      display: flex;
      flex-direction: column;
      gap: 5px;
      word-break: break-word;
    }
    .msg.user {
      background: rgba(79, 140, 255, 0.14);
      border: 1px solid rgba(79, 140, 255, 0.3);
      align-self: flex-end;
      max-width: 85%;
    }
    .msg.assistant {
      background: var(--bg-elev);
      border: 1px solid var(--border);
      max-width: 100%;
    }
    .msg.error {
      background: var(--err-bg);
      border: 1px solid rgba(248, 81, 73, 0.35);
      color: var(--err-fg);
    }
    .msg-role {
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--muted);
    }

    .code-wrap {
      margin: 8px 0;
      border: 1px solid var(--border);
      border-radius: 7px;
      overflow: hidden;
      background: var(--bg-input);
    }
    .code-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 8px;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border);
      font-size: 11px;
      color: var(--muted);
    }
    .code-wrap pre {
      margin: 0;
      padding: 9px 10px;
      overflow-x: auto;
      font-family: var(--mono);
      font-size: 12px;
    }
    .msg-body code {
      font-family: var(--mono);
      font-size: 12px;
      background: var(--bg-card);
      padding: 1px 5px;
      border-radius: 4px;
    }
    .code-wrap pre code { background: transparent; padding: 0; }

    .tool-card, .subagent-card, .checkpoint-card {
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--bg-elev);
      overflow: hidden;
      font-size: 12px;
    }
    .subagent-card { border-left: 3px solid var(--accent); }
    .checkpoint-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: var(--ok-bg);
      border-color: rgba(78, 201, 112, 0.35);
    }
    .tool-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 7px 10px;
      background: var(--bg-card);
      gap: 8px;
    }
    .tool-name { font-weight: 600; font-family: var(--mono); }
    .tool-body {
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .pre-box {
      margin: 0;
      padding: 7px 9px;
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: 6px;
      font-family: var(--mono);
      font-size: 11.5px;
      max-height: 180px;
      overflow: auto;
      white-space: pre-wrap;
    }
    .diff-line-add { color: var(--ok-fg); }
    .diff-line-del { color: var(--err-fg); }

    .bridge-area {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .file-list {
      max-height: 160px;
      overflow-y: auto;
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }

    .file-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(79, 140, 255, 0.2);
      color: var(--fg);
      font-size: 11px;
    }
    .file-pill button {
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      padding: 0;
      font-size: 13px;
    }

    .status-bar {
      padding: 5px 14px;
      background: var(--bg-elev);
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      color: var(--muted);
    }

    .composer {
      padding: 10px 14px 12px;
      background: var(--bg-elev);
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .composer textarea {
      resize: none;
      min-height: 54px;
      max-height: 150px;
    }

    .patch-item {
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 8px 10px;
      background: var(--bg-input);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .patch-item.warn { border-color: var(--warn-fg); }
  </style>
</head>
<body>
  <div class="app">
    <div class="topbar">
      <div class="brand">
        <span>✦ OmniAgent</span>
        <span class="badge">0 Antigravity Kotası</span>
      </div>
      <div class="workspace-bar">
        <input id="workspaceInput" type="text" placeholder="PC proje klasörü yolu (örn. C:\\projeler\\app veya /home/...)" />
        <button class="btn btn-ghost btn-sm" id="saveWorkspaceBtn">Ayarla</button>
        <button class="btn btn-ghost btn-sm" id="toggleFilesBtn">📁 Dosyalar</button>
      </div>
      <div class="row">
        <button class="btn btn-ghost btn-sm" id="newChatBtn">＋ Yeni</button>
        <button class="btn btn-ghost btn-sm" id="settingsBtn">⚙ Ayarlar</button>
      </div>
    </div>

    <div class="controls">
      <div class="controls-grid">
        <div class="mode-tabs">
          <button class="mode-tab" data-mode="cli">Abonelik CLI</button>
          <button class="mode-tab" data-mode="api">API Ajan</button>
          <button class="mode-tab" data-mode="web-bridge">Web Köprü</button>
        </div>
        <select id="providerSelect"></select>
        <div>
          <input id="modelInput" type="text" list="modelSuggestions" placeholder="Model..." />
          <datalist id="modelSuggestions"></datalist>
        </div>
        <select id="permissionSelect">
          <option value="ask">Onaylı</option>
          <option value="auto">Otomatik</option>
          <option value="turbo">Turbo</option>
        </select>
      </div>

      <div class="banner" id="quotaBanner">
        <span id="quotaText">Bağlanıyor...</span>
        <label class="row" id="cliContinueWrap" hidden style="cursor:pointer;">
          <input type="checkbox" id="cliContinueCheckbox" checked />
          <span>Claude oturumunu sürdür (<code>--continue</code>)</span>
        </label>
      </div>
    </div>

    <!-- Workspace file picker drawer -->
    <div class="drawer" id="filesDrawer" hidden>
      <div class="card">
        <div class="card-title">
          <span>Çalışma Alanı Dosyaları (Bağlama Eklemek İçin Tıklayın)</span>
          <button class="btn btn-ghost btn-sm" id="reloadFilesBtn">Yenile</button>
        </div>
        <input id="fileFilterInput" type="text" placeholder="Dosya ara..." />
        <div class="file-list" id="workspaceFilesList"></div>
      </div>
    </div>

    <!-- Settings drawer -->
    <div class="drawer" id="settingsDrawer" hidden>
      <div class="card">
        <div class="card-title">
          <span id="apiKeyTitle">API Anahtarı (Yerel 0600 Kasa)</span>
          <span class="pill warn" id="apiKeyPill">Kayıtlı değil</span>
        </div>
        <div class="row">
          <input id="apiKeyInput" type="password" placeholder="API anahtarını yapıştırın..." />
          <button class="btn btn-sm" id="saveKeyBtn">Kaydet</button>
          <button class="btn btn-ghost btn-sm" id="deleteKeyBtn">Sil</button>
          <button class="btn btn-ghost btn-sm" id="openKeyUrlBtn">Anahtar Al ↗</button>
        </div>
        <div class="muted" id="dataDirNote">Anahtarlar yalnızca bu bilgisayardaki eklenti veri klasöründe saklanır.</div>
        <div id="customUrlWrap" hidden>
          <div class="muted" style="margin-bottom:4px;">Özel OpenAI-uyumlu Base URL (Ollama / LM Studio / vLLM):</div>
          <div class="row">
            <input id="customBaseUrlInput" type="text" placeholder="http://localhost:11434/v1" />
            <button class="btn btn-ghost btn-sm" id="saveBaseUrlBtn">Kaydet</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Resmi Abonelik CLI Durumu (Ücretsiz Gemini CLI, Claude Pro, ChatGPT Plus)</span>
          <button class="btn btn-ghost btn-sm" id="refreshStateBtn">Yenile</button>
        </div>
        <div id="cliList" style="display:flex; flex-direction:column; gap:6px;"></div>
      </div>
    </div>

    <!-- Chat Area -->
    <div class="chat-area" id="chatArea">
      <div class="empty-state" id="emptyState">
        <h2>Antigravity İçinde Kendi Chatbot'unu Coding Agent Yap</h2>
        <div class="muted">
          Bu panel doğrudan yerel MCP sunucusuna bağlanır — <strong>Antigravity kotasından 0 harcar</strong>.
          Gemini CLI, Claude Code, Codex CLI, API anahtarları, yerel Ollama modelleri veya ücretsiz Web Köprüsü ile PC dosyalarını düzenle.
        </div>
        <div class="chips">
          <button class="chip" data-prompt="Bu projenin dosya yapısını incele ve özetle.">Projeyi özetle</button>
          <button class="chip" data-prompt="Projedeki olası hataları bul ve doğrudan dosyalarda düzelt.">Hataları düzelt</button>
          <button class="chip" data-prompt="DeepSeek'i salt-okunur alt ajan olarak görevlendirip projedeki riskleri raporlat.">Alt ajanla incele</button>
        </div>
      </div>
    </div>

    <!-- Web Bridge Area -->
    <div class="bridge-area" id="bridgeArea" hidden>
      <div class="card">
        <div class="card-title">
          <span>1. Bağlamı Paketle & Ücretsiz Web Chatbot'a Gönder</span>
          <button class="btn btn-ghost btn-sm" id="openWebChatBtn">Web Chatbot'u Aç ↗</button>
        </div>
        <div class="muted">
          Ücretsiz ChatGPT, Gemini, Grok, DeepSeek veya Claude web sohbetleri için yukarıdan "📁 Dosyalar" ile dosya seçip görevi yaz.
        </div>
        <div class="row wrap" id="bridgeAttachedWrap"></div>
        <textarea id="bridgeTaskInput" rows="3" placeholder="Chatbot'tan ne yapmasını istiyorsun?"></textarea>
        <div class="row">
          <button class="btn" id="packBridgeBtn" style="flex:1;">Bağlam + Prompt Paketle & Kopyala</button>
        </div>
        <div id="packedBoxWrap" hidden>
          <div class="muted" style="margin-bottom:4px;">Paketlenen Prompt (panoya kopyalandı; gerekirse buradan seçip kopyalayabilirsiniz):</div>
          <textarea id="packedOutput" rows="4" readonly></textarea>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>2. Web Chatbot Yanıtını PC Dosyalarına Uygula</span>
        </div>
        <textarea id="bridgeResponseInput" rows="5" placeholder="Web chatbot'tan aldığın yanıtı buraya yapıştır..."></textarea>
        <button class="btn" id="parseBridgeBtn">Değişiklikleri Tara & Diff Göster</button>
        <div id="patchList" style="display:flex; flex-direction:column; gap:8px;"></div>
        <div class="row">
          <button class="btn" id="applyPatchesBtn" hidden style="flex:1;">Seçili Değişiklikleri Uygula</button>
          <button class="btn btn-ghost" id="revertBridgeBtn" hidden>↩ Geri Al</button>
        </div>
      </div>
    </div>

    <div class="status-bar">
      <span id="statusText">MCP bağlantısı kuruluyor...</span>
      <span id="usageText"></span>
    </div>

    <div class="composer" id="chatComposer">
      <div class="row wrap" id="chatAttachedWrap"></div>
      <div class="row" style="align-items:flex-end;">
        <textarea id="promptInput" placeholder="Görevini yaz... (Enter: gönder, Shift+Enter: yeni satır)"></textarea>
        <button class="btn" id="sendBtn">Gönder</button>
        <button class="btn btn-danger" id="stopBtn" hidden>Durdur</button>
      </div>
    </div>
  </div>

  <script>
    // ---- SEP-1865 (io.modelcontextprotocol/ui) JSON-RPC 2.0 postMessage Bridge ----
    let rpcId = 0;
    const pendingRpc = new Map();

    function sendRpcRequest(method, params) {
      const id = ++rpcId;
      return new Promise((resolve, reject) => {
        pendingRpc.set(id, { resolve, reject });
        window.parent.postMessage({ jsonrpc: '2.0', id, method, params: params || {} }, '*');
      });
    }

    function sendRpcNotification(method, params) {
      window.parent.postMessage({ jsonrpc: '2.0', method, params: params || {} }, '*');
    }

    async function callTool(name, args) {
      const res = await sendRpcRequest('tools/call', { name, arguments: args || {} });
      if (res && res.isError) {
        const text = (res.content && res.content[0] && res.content[0].text) || 'Araç hatası';
        throw new Error(text);
      }
      return res;
    }

    function openExternalUrl(url) {
      sendRpcRequest('ui/open-link', { url }).catch(() => {
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    function openFileInAntigravity(absPath) {
      const normalized = absPath.replace(/\\\\/g, '/');
      const uri = normalized.startsWith('/') ? 'file://' + normalized : 'file:///' + normalized;
      sendRpcRequest('com.google.antigravity/toggle-aux-pane', {
        tabType: 'fileView',
        uri,
      }).catch(() => {});
    }

    async function copyToClipboard(text) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    }

    // ---- Application State ----
    let state = {
      providers: [],
      cliStatuses: [],
      apiKeyStatus: {},
      settings: {
        workspace: '',
        providerId: 'gemini',
        mode: 'api',
        model: 'gemini-2.5-pro',
        permissionMode: 'ask',
        customBaseUrl: 'http://localhost:11434/v1',
        cliContinue: true,
      },
      allWorkspaceFiles: [],
      attachedFiles: [],
      isRunning: false,
      activeRunId: null,
      parsedPatches: [],
      lastBridgeCheckpointId: null,
    };

    const toolCardEls = new Map();
    const subagentCardEls = new Map();
    const codeBlockStore = new Map();
    let codeBlockSeq = 0;
    let streamingEl = null;
    let streamingText = '';

    const $ = (id) => document.getElementById(id);
    const els = {
      workspaceInput: $('workspaceInput'),
      saveWorkspaceBtn: $('saveWorkspaceBtn'),
      toggleFilesBtn: $('toggleFilesBtn'),
      newChatBtn: $('newChatBtn'),
      settingsBtn: $('settingsBtn'),
      modeTabs: document.querySelectorAll('.mode-tab'),
      providerSelect: $('providerSelect'),
      modelInput: $('modelInput'),
      modelSuggestions: $('modelSuggestions'),
      permissionSelect: $('permissionSelect'),
      quotaBanner: $('quotaBanner'),
      quotaText: $('quotaText'),
      cliContinueWrap: $('cliContinueWrap'),
      cliContinueCheckbox: $('cliContinueCheckbox'),
      filesDrawer: $('filesDrawer'),
      reloadFilesBtn: $('reloadFilesBtn'),
      fileFilterInput: $('fileFilterInput'),
      workspaceFilesList: $('workspaceFilesList'),
      settingsDrawer: $('settingsDrawer'),
      apiKeyTitle: $('apiKeyTitle'),
      apiKeyPill: $('apiKeyPill'),
      apiKeyInput: $('apiKeyInput'),
      saveKeyBtn: $('saveKeyBtn'),
      deleteKeyBtn: $('deleteKeyBtn'),
      openKeyUrlBtn: $('openKeyUrlBtn'),
      dataDirNote: $('dataDirNote'),
      customUrlWrap: $('customUrlWrap'),
      customBaseUrlInput: $('customBaseUrlInput'),
      saveBaseUrlBtn: $('saveBaseUrlBtn'),
      refreshStateBtn: $('refreshStateBtn'),
      cliList: $('cliList'),
      chatArea: $('chatArea'),
      emptyState: $('emptyState'),
      bridgeArea: $('bridgeArea'),
      openWebChatBtn: $('openWebChatBtn'),
      bridgeAttachedWrap: $('bridgeAttachedWrap'),
      bridgeTaskInput: $('bridgeTaskInput'),
      packBridgeBtn: $('packBridgeBtn'),
      packedBoxWrap: $('packedBoxWrap'),
      packedOutput: $('packedOutput'),
      bridgeResponseInput: $('bridgeResponseInput'),
      parseBridgeBtn: $('parseBridgeBtn'),
      patchList: $('patchList'),
      applyPatchesBtn: $('applyPatchesBtn'),
      revertBridgeBtn: $('revertBridgeBtn'),
      statusText: $('statusText'),
      usageText: $('usageText'),
      chatComposer: $('chatComposer'),
      chatAttachedWrap: $('chatAttachedWrap'),
      promptInput: $('promptInput'),
      sendBtn: $('sendBtn'),
      stopBtn: $('stopBtn'),
    };

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderDiffHtml(diffText) {
      return escapeHtml(diffText)
        .split('\n')
        .map((line) => {
          if (line.startsWith('+ ')) return '<span class="diff-line-add">' + line + '</span>';
          if (line.startsWith('- ')) return '<span class="diff-line-del">' + line + '</span>';
          return line;
        })
        .join('\n');
    }

    function renderMarkdown(text, interactive) {
      const blocks = [];
      let safe = escapeHtml(text);

      safe = safe.replace(/\`\`\`([^\n\`]*)\n([\s\S]*?)\`\`\`/g, (_, info, escapedCode) => {
        const idx = blocks.length;
        const rawCode = escapedCode
          .replace(/&quot;/g, '"')
          .replace(/&gt;/g, '>')
          .replace(/&lt;/g, '<')
          .replace(/&amp;/g, '&');
        const label = (info || 'kod').trim();
        if (interactive) {
          const bid = 'cb_' + ++codeBlockSeq;
          codeBlockStore.set(bid, { info: label, code: rawCode });
          blocks.push(
            '<div class="code-wrap">' +
            '<div class="code-bar"><span>' + escapeHtml(label) + '</span>' +
            '<div class="row">' +
            '<button class="btn btn-ghost btn-sm" data-copy-cb="' + bid + '">Kopyala</button>' +
            '<button class="btn btn-sm" data-apply-cb="' + bid + '">Dosyaya Uygula</button>' +
            '</div></div>' +
            '<pre><code>' + escapedCode + '</code></pre></div>',
          );
        } else {
          blocks.push('<div class="code-wrap"><pre><code>' + escapedCode + '</code></pre></div>');
        }
        return '%%CB_' + idx + '%%';
      });

      safe = safe.replace(/\`([^\`\n]+)\`/g, '<code>$1</code>');
      safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      safe = safe.replace(/\n/g, '<br/>');

      blocks.forEach((b, i) => { safe = safe.replace('%%CB_' + i + '%%', b); });
      return safe;
    }

    function bindCodeBlockButtons(el) {
      el.querySelectorAll('[data-copy-cb]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const item = codeBlockStore.get(btn.dataset.copyCb);
          if (item) {
            await copyToClipboard(item.code);
            els.statusText.textContent = 'Kod panoya kopyalandı.';
          }
        });
      });
      el.querySelectorAll('[data-apply-cb]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const item = codeBlockStore.get(btn.dataset.applyCb);
          if (!item) return;
          let guess = '';
          const colon = item.info.match(/:([^\s]+)/);
          if (colon && colon[1]) guess = colon[1];
          const target = window.prompt('Bu kod hangi göreceli dosya yoluna yazılsın?', guess || 'src/index.ts');
          if (!target || !target.trim()) return;
          try {
            const res = await callTool('omni_apply_code_block', {
              workspace: state.settings.workspace,
              relativePath: target.trim(),
              code: item.code,
            });
            const sc = res.structuredContent || {};
            if (sc.checkpointId) {
              appendCheckpointCard(sc.checkpointId, sc.fileCount || 1, sc.files || [target.trim()]);
            }
            els.statusText.textContent = target.trim() + ' dosyasına yazıldı.';
          } catch (err) {
            appendMessage('error', err.message, true);
          }
        });
      });
    }

    function getProvider(id) {
      return state.providers.find((p) => p.id === id) || state.providers[0];
    }

    function scrollBottom() {
      els.chatArea.scrollTop = els.chatArea.scrollHeight;
    }

    function appendMessage(role, content, isError) {
      els.emptyState.hidden = true;
      const div = document.createElement('div');
      div.className = 'msg ' + (isError ? 'error' : role);
      const label = role === 'user' ? 'Sen' : isError ? 'Hata' : (getProvider(state.settings.providerId)?.shortName || 'Ajan');
      const interactive = role === 'assistant' && !isError;
      div.innerHTML =
        '<div class="msg-role">' + escapeHtml(label) + '</div>' +
        '<div class="msg-body">' + renderMarkdown(content, interactive) + '</div>';
      if (interactive) bindCodeBlockButtons(div);
      els.chatArea.appendChild(div);
      scrollBottom();
      return div;
    }

    function appendStream(chunk) {
      els.emptyState.hidden = true;
      if (!streamingEl) {
        streamingText = '';
        streamingEl = appendMessage('assistant', '', false);
      }
      streamingText += chunk;
      const body = streamingEl.querySelector('.msg-body');
      if (body) body.innerHTML = renderMarkdown(streamingText, false);
      scrollBottom();
    }

    function finalizeStream() {
      if (streamingEl && streamingText) {
        const body = streamingEl.querySelector('.msg-body');
        if (body) {
          body.innerHTML = renderMarkdown(streamingText, true);
          bindCodeBlockButtons(streamingEl);
        }
      }
      streamingEl = null;
      streamingText = '';
    }

    function upsertToolCard(toolCall, status, output, approvalId, diffPreview, changedPath) {
      els.emptyState.hidden = true;
      let card = toolCardEls.get(toolCall.id);
      if (!card) {
        card = document.createElement('div');
        card.className = 'tool-card';
        els.chatArea.appendChild(card);
        toolCardEls.set(toolCall.id, card);
      }
      const pillClass = status === 'Tamamlandı' ? 'ok' : status.includes('Hata') ? 'err' : 'warn';
      const argsJson = JSON.stringify(toolCall.arguments || {}, null, 2);

      let actions = '';
      if (approvalId) {
        actions =
          '<div class="row">' +
          '<button class="btn btn-sm" data-appr-yes="' + escapeHtml(approvalId) + '">✓ Onayla</button>' +
          '<button class="btn btn-danger btn-sm" data-appr-no="' + escapeHtml(approvalId) + '">✕ Reddet</button>' +
          '</div>';
      } else if (changedPath) {
        actions =
          '<div class="row">' +
          '<button class="btn btn-ghost btn-sm" data-open-file="' + escapeHtml(changedPath) + '">Antigravity Yan Panelde Aç</button>' +
          '</div>';
      }

      card.innerHTML =
        '<div class="tool-head"><span class="tool-name">⚡ ' + escapeHtml(toolCall.name) + '</span>' +
        '<span class="pill ' + pillClass + '">' + escapeHtml(status) + '</span></div>' +
        '<div class="tool-body">' +
        '<pre class="pre-box">' + escapeHtml(argsJson) + '</pre>' +
        (diffPreview ? '<pre class="pre-box">' + renderDiffHtml(diffPreview) + '</pre>' : '') +
        actions +
        (output ? '<pre class="pre-box">' + escapeHtml(output) + '</pre>' : '') +
        '</div>';

      card.querySelectorAll('[data-appr-yes]').forEach((b) => {
        b.addEventListener('click', () => {
          b.disabled = true;
          callTool('omni_approve_tool', { runId: state.activeRunId, approvalId: b.dataset.apprYes, approved: true });
        });
      });
      card.querySelectorAll('[data-appr-no]').forEach((b) => {
        b.addEventListener('click', () => {
          b.disabled = true;
          callTool('omni_approve_tool', { runId: state.activeRunId, approvalId: b.dataset.apprNo, approved: false });
        });
      });
      card.querySelectorAll('[data-open-file]').forEach((b) => {
        b.addEventListener('click', () => {
          const full = state.settings.workspace.replace(/[\\/]+$/, '') + '/' + b.dataset.openFile;
          openFileInAntigravity(full);
        });
      });
      scrollBottom();
    }

    function upsertSubagentCard(ev) {
      els.emptyState.hidden = true;
      let card = subagentCardEls.get(ev.subagentId);
      if (!card) {
        card = document.createElement('div');
        card.className = 'subagent-card';
        els.chatArea.appendChild(card);
        subagentCardEls.set(ev.subagentId, card);
      }
      const cls = ev.status === 'done' ? 'ok' : ev.status === 'error' ? 'err' : 'warn';
      const lbl = ev.status === 'done' ? 'Tamamlandı' : ev.status === 'error' ? 'Hata' : 'Çalışıyor...';
      card.innerHTML =
        '<div class="tool-head"><span class="tool-name">🤖 Alt Ajan: ' + escapeHtml(ev.role) +
        ' (' + escapeHtml(ev.providerId) + ' / ' + escapeHtml(ev.model) + ')</span>' +
        '<span class="pill ' + cls + '">' + lbl + '</span></div>' +
        '<div class="tool-body"><div class="muted">' + escapeHtml(ev.detail) + '</div></div>';
      scrollBottom();
    }

    function appendCheckpointCard(checkpointId, fileCount, files) {
      els.emptyState.hidden = true;
      const card = document.createElement('div');
      card.className = 'checkpoint-card';
      card.innerHTML =
        '<div><strong>✓ ' + fileCount + ' dosya düzenlendi</strong>' +
        '<div class="muted">' + escapeHtml((files || []).join(', ')) + '</div></div>' +
        '<button class="btn btn-ghost btn-sm" data-rev="' + escapeHtml(checkpointId) + '">↩ Geri Al</button>';
      const btn = card.querySelector('[data-rev]');
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        btn.textContent = 'Geri alınıyor...';
        try {
          await callTool('omni_revert_checkpoint', {
            checkpointId,
            workspace: state.settings.workspace,
          });
          btn.textContent = 'Geri Alındı ✓';
          els.statusText.textContent = 'Değişiklikler geri alındı.';
        } catch (err) {
          btn.disabled = false;
          btn.textContent = '↩ Geri Al';
          appendMessage('error', err.message, true);
        }
      });
      els.chatArea.appendChild(card);
      scrollBottom();
    }

    function renderUi() {
      const s = state.settings;
      els.workspaceInput.value = s.workspace || '';
      els.modeTabs.forEach((t) => t.classList.toggle('active', t.dataset.mode === s.mode));

      const isBridge = s.mode === 'web-bridge';
      els.chatArea.hidden = isBridge;
      els.chatComposer.hidden = isBridge;
      els.bridgeArea.hidden = !isBridge;

      if (els.providerSelect.options.length === 0 && state.providers.length > 0) {
        state.providers.forEach((p) => {
          const opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = p.name;
          els.providerSelect.appendChild(opt);
        });
      }
      els.providerSelect.value = s.providerId;
      els.permissionSelect.value = s.permissionMode;

      const p = getProvider(s.providerId);
      if (p) {
        els.modelSuggestions.innerHTML = '';
        p.suggestedModels.forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m;
          els.modelSuggestions.appendChild(opt);
        });
        els.modelInput.value = s.model || p.defaultModel;

        els.cliContinueWrap.hidden = !(s.mode === 'cli' && p.cli && p.cli.supportsContinue);
        els.cliContinueCheckbox.checked = Boolean(s.cliContinue);

        const hasKey = Boolean(state.apiKeyStatus[p.id]);
        els.apiKeyTitle.textContent = p.shortName + ' API Anahtarı';
        if (!p.requiresApiKey) {
          els.apiKeyPill.textContent = 'Opsiyonel';
          els.apiKeyPill.className = 'pill ok';
        } else if (hasKey) {
          els.apiKeyPill.textContent = 'Kayıtlı ✓';
          els.apiKeyPill.className = 'pill ok';
        } else {
          els.apiKeyPill.textContent = 'Kayıtlı değil';
          els.apiKeyPill.className = 'pill warn';
        }
        els.openKeyUrlBtn.hidden = !p.apiKeyUrl;
        els.customUrlWrap.hidden = p.id !== 'custom';
        els.customBaseUrlInput.value = s.customBaseUrl || p.defaultBaseUrl;

        els.quotaBanner.classList.remove('warn');
        if (s.mode === 'cli') {
          const cli = state.cliStatuses.find((c) => c.providerId === p.id);
          if (!p.cli) {
            els.quotaBanner.classList.add('warn');
            els.quotaText.textContent = p.shortName + ' için resmi abonelik CLI yok — API Ajan veya Web Köprü kullanın.';
          } else if (cli && cli.installed) {
            els.quotaText.textContent = cli.displayName + ' hazır ✓ — ' + cli.subscriptionNote;
          } else {
            els.quotaBanner.classList.add('warn');
            els.quotaText.textContent = p.cli.displayName + ' kurulu değil. Ayarlar (⚙) panelinden kurulum komutunu kopyalayın.';
          }
        } else if (s.mode === 'api') {
          if (p.requiresApiKey && !hasKey) {
            els.quotaBanner.classList.add('warn');
            els.quotaText.textContent = p.shortName + ' API anahtarı eksik — Ayarlar (⚙) panelinden ekleyin.';
          } else {
            els.quotaText.textContent = p.shortName + ' kendi API kotasını kullanır (Antigravity limitinden 0 harcar).';
          }
        } else {
          els.quotaText.textContent = p.shortName + ' Web Köprüsü — aboneliksiz/ücretsiz web sohbetiyle PC dosyalarını düzenle.';
        }
      }

      els.cliList.innerHTML = '';
      state.cliStatuses.forEach((cli) => {
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML =
          '<div class="row" style="justify-content:space-between;"><strong>' +
          escapeHtml(cli.displayName) + ' (<code>' + escapeHtml(cli.binary) + '</code>)</strong>' +
          '<span class="pill ' + (cli.installed ? 'ok' : 'warn') + '">' +
          (cli.installed ? 'Kurulu ✓' : 'Kurulu değil') + '</span></div>' +
          '<div class="muted">' + escapeHtml(cli.subscriptionNote) + '</div>' +
          '<div class="row wrap">' +
          '<button class="btn btn-ghost btn-sm" data-copy-cmd="' + escapeHtml(cli.installHint) + '">Kurulum: ' + escapeHtml(cli.installHint) + '</button>' +
          '<span class="muted">' + escapeHtml(cli.loginHint) + '</span>' +
          '</div>';
        div.querySelector('[data-copy-cmd]').addEventListener('click', async (e) => {
          await copyToClipboard(e.target.dataset.copyCmd);
          els.statusText.textContent = 'Kurulum komutu panoya kopyalandı.';
        });
        els.cliList.appendChild(div);
      });

      renderAttached();
      renderWorkspaceFilesList();
      els.sendBtn.hidden = state.isRunning;
      els.stopBtn.hidden = !state.isRunning;
      els.promptInput.disabled = state.isRunning;
    }

    function renderAttached() {
      const renderInto = (wrap) => {
        wrap.innerHTML = '';
        state.attachedFiles.forEach((f) => {
          const pill = document.createElement('span');
          pill.className = 'file-pill';
          pill.innerHTML = '<span>' + escapeHtml(f) + '</span><button title="Kaldır">×</button>';
          pill.querySelector('button').addEventListener('click', () => {
            state.attachedFiles = state.attachedFiles.filter((x) => x !== f);
            renderAttached();
          });
          wrap.appendChild(pill);
        });
      };
      renderInto(els.chatAttachedWrap);
      renderInto(els.bridgeAttachedWrap);
    }

    function renderWorkspaceFilesList() {
      const q = (els.fileFilterInput.value || '').toLowerCase();
      els.workspaceFilesList.innerHTML = '';
      const filtered = state.allWorkspaceFiles
        .filter((f) => !q || f.toLowerCase().includes(q))
        .slice(0, 80);

      if (filtered.length === 0) {
        els.workspaceFilesList.innerHTML = '<span class="muted">Dosya bulunamadı. Yukarıdan proje klasörü yolunu doğrulayıp Yenile butonuna basın.</span>';
        return;
      }

      filtered.forEach((rel) => {
        const chip = document.createElement('button');
        chip.className = 'chip';
        chip.textContent = (state.attachedFiles.includes(rel) ? '✓ ' : '+ ') + rel;
        chip.addEventListener('click', () => {
          if (!state.attachedFiles.includes(rel)) {
            state.attachedFiles.push(rel);
          } else {
            state.attachedFiles = state.attachedFiles.filter((x) => x !== rel);
          }
          renderAttached();
          renderWorkspaceFilesList();
        });
        els.workspaceFilesList.appendChild(chip);
      });
    }

    function renderPatches() {
      els.patchList.innerHTML = '';
      els.applyPatchesBtn.hidden = state.parsedPatches.length === 0;
      state.parsedPatches.forEach((p, idx) => {
        const hasWarn = Array.isArray(p.warnings) && p.warnings.length > 0;
        const item = document.createElement('div');
        item.className = 'patch-item' + (hasWarn ? ' warn' : '');
        const badge = p.mode === 'patch' ? 'Yama' : p.action === 'create' ? 'Yeni' : 'Tam Dosya';
        item.innerHTML =
          '<div class="row" style="justify-content:space-between;">' +
          '<label class="row" style="cursor:pointer;">' +
          '<input type="checkbox" ' + (hasWarn ? '' : 'checked') + ' data-pidx="' + idx + '" />' +
          '<strong>' + escapeHtml(p.relativePath) + '</strong>' +
          '<span class="pill ' + (hasWarn ? 'err' : 'ok') + '">' + badge + '</span>' +
          '</label>' +
          '</div>' +
          (hasWarn ? '<div style="color:var(--warn-fg); font-size:11.5px;">⚠ ' + escapeHtml(p.warnings.join(' ')) + '</div>' : '') +
          '<pre class="pre-box">' + renderDiffHtml(p.diffPreview || '') + '</pre>';
        els.patchList.appendChild(item);
      });
    }

    async function loadState() {
      const res = await callTool('omni_get_state', {});
      const sc = res.structuredContent || {};
      if (sc.providers) state.providers = sc.providers;
      if (sc.cliStatuses) state.cliStatuses = sc.cliStatuses;
      if (sc.apiKeyStatus) state.apiKeyStatus = sc.apiKeyStatus;
      if (sc.settings) state.settings = { ...state.settings, ...sc.settings };
      if (sc.dataDir) {
        els.dataDirNote.textContent = 'Anahtarlar yerel kasada (0600) saklanır: ' + sc.dataDir;
      }
      els.statusText.textContent = 'Hazır (Antigravity kotası kullanılmaz)';
      renderUi();
    }

    async function loadWorkspaceFiles() {
      const res = await callTool('omni_list_files', { workspace: state.settings.workspace });
      state.allWorkspaceFiles = (res.structuredContent && res.structuredContent.files) || [];
      renderWorkspaceFilesList();
    }

    async function saveCurrentSettings(patch) {
      state.settings = { ...state.settings, ...patch };
      renderUi();
      await callTool('omni_save_settings', patch);
    }

    async function pollRunLoop(runId) {
      while (state.activeRunId === runId) {
        try {
          const res = await callTool('omni_poll_run', { runId });
          const sc = res.structuredContent || { events: [], done: true };
          const events = sc.events || [];
          for (const ev of events) {
            const p = ev.payload || {};
            switch (ev.kind) {
              case 'status': els.statusText.textContent = p.text || ''; break;
              case 'assistant': finalizeStream(); appendMessage('assistant', p.content || '', false); break;
              case 'stream': appendStream(p.chunk || ''); break;
              case 'error': finalizeStream(); appendMessage('error', p.content || '', true); break;
              case 'toolStart': finalizeStream(); upsertToolCard(p.toolCall, 'Çalışıyor...', '', null, '', ''); break;
              case 'toolApproval':
                upsertToolCard(p.toolCall, 'Onay Bekliyor', '', p.approvalId, p.diffPreview || '', '');
                break;
              case 'toolResult':
                upsertToolCard(
                  p.toolCall,
                  p.ok ? 'Tamamlandı' : 'Hata / Reddedildi',
                  p.output || '',
                  null,
                  p.diffPreview || '',
                  p.changedPath || '',
                );
                break;
              case 'subagent': finalizeStream(); upsertSubagentCard(p.event); break;
              case 'usage':
                els.usageText.textContent = 'Token: ' + p.inputTokens + ' giriş / ' + p.outputTokens + ' çıkış';
                break;
              case 'checkpoint':
                appendCheckpointCard(p.checkpointId, p.fileCount, p.files);
                break;
              case 'done':
                finalizeStream();
                break;
            }
          }
          if (sc.done) {
            state.isRunning = false;
            state.activeRunId = null;
            finalizeStream();
            renderUi();
            return;
          }
        } catch (err) {
          state.isRunning = false;
          state.activeRunId = null;
          appendMessage('error', err.message, true);
          renderUi();
          return;
        }
        await new Promise((r) => setTimeout(r, 350));
      }
    }

    async function sendPrompt() {
      const prompt = els.promptInput.value.trim();
      if (!prompt || state.isRunning) return;
      els.promptInput.value = '';
      appendMessage('user', prompt, false);
      state.isRunning = true;
      renderUi();
      try {
        const res = await callTool('omni_start_run', {
          prompt,
          workspace: els.workspaceInput.value.trim() || state.settings.workspace,
          providerId: state.settings.providerId,
          mode: state.settings.mode,
          model: els.modelInput.value.trim() || state.settings.model,
          permissionMode: state.settings.permissionMode,
          attachedFiles: state.attachedFiles,
          cliContinue: state.settings.cliContinue,
        });
        const runId = res.structuredContent && res.structuredContent.runId;
        state.activeRunId = runId;
        await pollRunLoop(runId);
      } catch (err) {
        state.isRunning = false;
        appendMessage('error', err.message, true);
        renderUi();
      }
    }

    // ---- UI Event Listeners ----
    els.modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => saveCurrentSettings({ mode: tab.dataset.mode }));
    });
    els.providerSelect.addEventListener('change', () => {
      const pid = els.providerSelect.value;
      const p = getProvider(pid);
      saveCurrentSettings({ providerId: pid, model: p ? p.defaultModel : state.settings.model });
    });
    els.modelInput.addEventListener('change', () => {
      if (els.modelInput.value.trim()) saveCurrentSettings({ model: els.modelInput.value.trim() });
    });
    els.permissionSelect.addEventListener('change', () => {
      saveCurrentSettings({ permissionMode: els.permissionSelect.value });
    });
    els.cliContinueCheckbox.addEventListener('change', () => {
      saveCurrentSettings({ cliContinue: els.cliContinueCheckbox.checked });
    });
    els.saveWorkspaceBtn.addEventListener('click', async () => {
      await saveCurrentSettings({ workspace: els.workspaceInput.value.trim() });
      els.statusText.textContent = 'Çalışma alanı güncellendi.';
      if (!els.filesDrawer.hidden) await loadWorkspaceFiles();
    });
    els.toggleFilesBtn.addEventListener('click', async () => {
      els.filesDrawer.hidden = !els.filesDrawer.hidden;
      if (!els.filesDrawer.hidden) await loadWorkspaceFiles();
    });
    els.reloadFilesBtn.addEventListener('click', loadWorkspaceFiles);
    els.fileFilterInput.addEventListener('input', renderWorkspaceFilesList);
    els.settingsBtn.addEventListener('click', () => {
      els.settingsDrawer.hidden = !els.settingsDrawer.hidden;
    });
    els.refreshStateBtn.addEventListener('click', loadState);
    els.newChatBtn.addEventListener('click', async () => {
      await callTool('omni_new_chat', {});
      state.isRunning = false;
      state.activeRunId = null;
      toolCardEls.clear();
      subagentCardEls.clear();
      codeBlockStore.clear();
      els.chatArea.innerHTML = '';
      els.chatArea.appendChild(els.emptyState);
      els.emptyState.hidden = false;
      els.usageText.textContent = '';
      els.statusText.textContent = 'Yeni sohbet hazır.';
      renderUi();
    });
    els.saveKeyBtn.addEventListener('click', async () => {
      const key = els.apiKeyInput.value.trim();
      if (!key) return;
      const res = await callTool('omni_save_key', { providerId: state.settings.providerId, apiKey: key });
      els.apiKeyInput.value = '';
      state.apiKeyStatus = (res.structuredContent && res.structuredContent.apiKeyStatus) || state.apiKeyStatus;
      els.statusText.textContent = 'API anahtarı yerel kasaya kaydedildi.';
      renderUi();
    });
    els.deleteKeyBtn.addEventListener('click', async () => {
      const res = await callTool('omni_delete_key', { providerId: state.settings.providerId });
      state.apiKeyStatus = (res.structuredContent && res.structuredContent.apiKeyStatus) || state.apiKeyStatus;
      els.statusText.textContent = 'API anahtarı silindi.';
      renderUi();
    });
    els.openKeyUrlBtn.addEventListener('click', () => {
      const p = getProvider(state.settings.providerId);
      if (p && p.apiKeyUrl) openExternalUrl(p.apiKeyUrl);
    });
    els.saveBaseUrlBtn.addEventListener('click', async () => {
      await saveCurrentSettings({ customBaseUrl: els.customBaseUrlInput.value.trim() });
      els.statusText.textContent = 'Özel Base URL kaydedildi.';
    });
    els.sendBtn.addEventListener('click', sendPrompt);
    els.stopBtn.addEventListener('click', async () => {
      if (state.activeRunId) {
        await callTool('omni_stop_run', { runId: state.activeRunId });
      }
    });
    els.promptInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendPrompt();
      }
    });
    document.querySelectorAll('.chip[data-prompt]').forEach((c) => {
      c.addEventListener('click', () => {
        els.promptInput.value = c.dataset.prompt;
        sendPrompt();
      });
    });

    // Web Bridge actions
    els.openWebChatBtn.addEventListener('click', () => {
      const p = getProvider(state.settings.providerId);
      if (p && p.webChatUrl) openExternalUrl(p.webChatUrl);
    });
    els.packBridgeBtn.addEventListener('click', async () => {
      try {
        const res = await callTool('omni_web_bridge_pack', {
          workspace: els.workspaceInput.value.trim() || state.settings.workspace,
          attachedFiles: state.attachedFiles,
          task: els.bridgeTaskInput.value,
        });
        const packed = (res.structuredContent && res.structuredContent.packedPrompt) || '';
        els.packedOutput.value = packed;
        els.packedBoxWrap.hidden = false;
        const copied = await copyToClipboard(packed);
        els.statusText.textContent = copied
          ? 'Bağlam + prompt panoya kopyalandı!'
          : 'Bağlam paketlendi — kutudan kopyalayabilirsiniz.';
      } catch (err) {
        els.statusText.textContent = err.message;
      }
    });
    els.parseBridgeBtn.addEventListener('click', async () => {
      try {
        const res = await callTool('omni_web_bridge_parse', {
          workspace: els.workspaceInput.value.trim() || state.settings.workspace,
          rawResponse: els.bridgeResponseInput.value,
        });
        state.parsedPatches = (res.structuredContent && res.structuredContent.patches) || [];
        renderPatches();
        els.statusText.textContent = state.parsedPatches.length + ' dosya değişikliği bulundu.';
      } catch (err) {
        els.statusText.textContent = err.message;
      }
    });
    els.applyPatchesBtn.addEventListener('click', async () => {
      const indices = [];
      els.patchList.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        if (cb.checked) indices.push(Number(cb.dataset.pidx));
      });
      const res = await callTool('omni_web_bridge_apply', {
        workspace: els.workspaceInput.value.trim() || state.settings.workspace,
        indices,
      });
      const sc = res.structuredContent || {};
      if (sc.checkpointId) {
        state.lastBridgeCheckpointId = sc.checkpointId;
        els.revertBridgeBtn.hidden = false;
      }
      els.statusText.textContent = (sc.appliedCount || 0) + ' dosya PC klasörüne uygulandı.';
    });
    els.revertBridgeBtn.addEventListener('click', async () => {
      if (!state.lastBridgeCheckpointId) return;
      await callTool('omni_revert_checkpoint', {
        checkpointId: state.lastBridgeCheckpointId,
        workspace: state.settings.workspace,
      });
      state.lastBridgeCheckpointId = null;
      els.revertBridgeBtn.hidden = true;
      els.statusText.textContent = 'Web Köprü değişiklikleri geri alındı.';
    });

    // ---- Incoming JSON-RPC messages from Antigravity Host ----
    window.addEventListener('message', (event) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') return;

      if (msg.id !== undefined && pendingRpc.has(msg.id)) {
        const { resolve, reject } = pendingRpc.get(msg.id);
        pendingRpc.delete(msg.id);
        if (msg.error) {
          reject(new Error(msg.error.message || 'MCP host hatası'));
        } else {
          resolve(msg.result);
        }
        return;
      }

      if (msg.method === 'ui/notifications/host-context-changed' && msg.params) {
        if (msg.params.theme === 'light') {
          document.body.classList.add('light');
        } else if (msg.params.theme === 'dark') {
          document.body.classList.remove('light');
        }
      }

      if (msg.method === 'ui/notifications/tool-result' && msg.params && msg.params.structuredContent) {
        const sc = msg.params.structuredContent;
        if (sc.providers) state.providers = sc.providers;
        if (sc.cliStatuses) state.cliStatuses = sc.cliStatuses;
        if (sc.apiKeyStatus) state.apiKeyStatus = sc.apiKeyStatus;
        if (sc.settings) state.settings = { ...state.settings, ...sc.settings };
        renderUi();
      }
    });

    // ---- Boot Handshake ----
    (async function boot() {
      try {
        const initRes = await sendRpcRequest('ui/initialize', {
          protocolVersion: '2026-01-26',
          appInfo: { name: 'omni-agent', version: '1.0.0' },
          appCapabilities: {},
        });
        if (initRes && initRes.hostContext && initRes.hostContext.theme === 'light') {
          document.body.classList.add('light');
        }
        sendRpcNotification('ui/notifications/initialized', {});
        await loadState();
      } catch (err) {
        els.statusText.textContent = 'Başlatma hatası: ' + (err.message || err);
      }
    })();
  </script>
</body>
</html>`;
}
