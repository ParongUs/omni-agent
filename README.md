# OmniAgent — Google Antigravity App Plugin (Multi-Chatbot Coding Agent & Subagent)

**OmniAgent**, doğrudan **Google Antigravity Desktop Uygulaması** içinde açılan yerli bir **Antigravity Plugin + MCP App**'tir.

Antigravity'nin sol menüsünden (**Plugins → OmniAgent**) tam sayfa olarak veya sohbetin yanındaki **Yan Panel (Side Panel)** sekmesinde açılır ve **Antigravity kotasından 0 harcayarak** şu chatbot'ları PC'ndeki dosyalar üzerinde coding agent ve alt ajan olarak çalıştırır:

- **Google Gemini** (Ücretsiz Gemini CLI kotası veya Google AI Studio API)
- **ChatGPT / OpenAI** (ChatGPT Plus/Pro `codex` CLI veya OpenAI API)
- **Anthropic Claude** (Claude Pro/Max `claude` CLI veya Anthropic API)
- **xAI Grok** (xAI API veya Web Köprü)
- **DeepSeek** (DeepSeek API veya Web Köprü)
- **OpenRouter** (Tek anahtarla tüm modeller)
- **Yerel Modeller** (Ollama, LM Studio, vLLM)
- **Web Köprü Modu** (Aboneliksiz / API anahtarsız ücretsiz web sohbetleriyle `SEARCH/REPLACE` + Diff + Tek Tıkla Geri Al)

---

## Normal Antigravity Uygulamasına Kurulum (10 Saniye)

### Yöntem 1 — Windows (PowerShell)
```powershell
git clone https://github.com/ParongUs/omni-agent.git "$env:USERPROFILE\.gemini\config\plugins\omni-agent"
```

### Yöntem 2 — macOS / Linux
```bash
git clone https://github.com/ParongUs/omni-agent.git ~/.gemini/config/plugins/omni-agent
```

### Yöntem 3 — Antigravity CLI (`agy`) ile
```bash
agy plugin install https://github.com/ParongUs/omni-agent
```

> Kurulumdan sonra **Google Antigravity App**'i yeniden başlatın (veya **Plugins → Installed** sekmesinden **OmniAgent**'ı etkinleştirin).

---

## Nasıl Kullanılır?
1. **0 Antigravity Kotasıyla Aç:** Sol menüdeki **Plugins → OmniAgent** seçeneğine tıklayın (tam sayfa açılır) veya yan paneldeki **`+` / Plugins** menüsünden **OmniAgent** sekmesini açın.
2. **Proje Klasörünü Seç:** Üstteki kutuya PC'nizdeki proje yolunu yazıp **Ayarla**'ya basın.
3. **Bağlantı Modunu Seç:**
   - **Abonelik CLI:** Kurulu `gemini`, `claude` veya `codex` CLI'larıyla ayrı hesap/abonelik limitlerinden kullan.
   - **API Ajan:** Sağ üst **⚙ Ayarlar**'dan API anahtarını ekle (yerel `0600` kasada saklanır) ve tam otonom coding agent + `delegate_subagent` kullan.
   - **Web Köprü:** Ücretsiz ChatGPT / Gemini / Grok / DeepSeek / Claude web sohbeti için dosyaları tek tıkla paketle, yanıtı yapıştır, Diff kontrol edip uygula.
4. **Antigravity Sohbetinden Alt Ajan Olarak Çağır:** Normal bir Antigravity sohbetinde `/omni-agent` yazarak veya *"DeepSeek'i alt ajan olarak çalıştırıp bu dosyayı incele"* diyerek görev devredebilirsin.

## Kaynak Kod & Geliştirme
Tüm TypeScript kaynak kodları ve birim testleri `source/` klasöründedir (`npm install && npm test && npm run build`).
