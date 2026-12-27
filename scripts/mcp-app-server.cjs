#!/usr/bin/env node
"use strict";var Ke=Object.create;var j=Object.defineProperty;var Oe=Object.getOwnPropertyDescriptor;var Fe=Object.getOwnPropertyNames;var je=Object.getPrototypeOf,Ue=Object.prototype.hasOwnProperty;var De=(e,t)=>{for(var n in t)j(e,n,{get:t[n],enumerable:!0})},pe=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Fe(t))!Ue.call(e,i)&&i!==n&&j(e,i,{get:()=>t[i],enumerable:!(r=Oe(t,i))||r.enumerable});return e};var P=(e,t,n)=>(n=e!=null?Ke(je(e)):{},pe(t||!e||!e.__esModule?j(n,"default",{value:e,enumerable:!0}):n,e)),Ne=e=>pe(j({},"__esModule",{value:!0}),e);var ft={};De(ft,{MCP_APP_MIME_TYPE:()=>le,MCP_APP_TOOLS:()=>Le,UI_RESOURCE_URI:()=>F,computeSimpleDiff:()=>X,startMcpAppServer:()=>ze});module.exports=Ne(ft);var S=P(require("fs/promises")),Ee=P(require("os")),T=P(require("path")),Be=P(require("readline"));var k={gemini:{id:"gemini",name:"Google Gemini",shortName:"Gemini",protocol:"gemini",defaultBaseUrl:"https://generativelanguage.googleapis.com/v1beta",defaultModel:"gemini-2.5-pro",suggestedModels:["gemini-2.5-pro","gemini-2.5-flash","gemini-3-flash-preview","gemini-2.0-flash"],webChatUrl:"https://gemini.google.com/app",apiKeyUrl:"https://aistudio.google.com/apikey",requiresApiKey:!0,cli:{binary:"gemini",displayName:"Gemini CLI",installHint:"npm install -g @google/gemini-cli",loginHint:'Terminalde "gemini" \xE7al\u0131\u015Ft\u0131r\u0131p Google hesab\u0131n\u0131zla giri\u015F yap\u0131n (Antigravity kotas\u0131ndan ayr\u0131 Gemini CLI kotas\u0131 kullan\u0131r).',subscriptionNote:"Google hesab\u0131n\u0131z\u0131n Gemini CLI kotas\u0131n\u0131 kullan\u0131r \u2014 Antigravity limitinden yemez."}},openai:{id:"openai",name:"ChatGPT / OpenAI",shortName:"ChatGPT",protocol:"openai-compatible",defaultBaseUrl:"https://api.openai.com/v1",defaultModel:"gpt-4.1",suggestedModels:["gpt-5","gpt-4.1","gpt-4.1-mini","o4-mini"],webChatUrl:"https://chatgpt.com/",apiKeyUrl:"https://platform.openai.com/api-keys",requiresApiKey:!0,cli:{binary:"codex",displayName:"OpenAI Codex CLI",installHint:"npm install -g @openai/codex",loginHint:'Terminalde "codex login" \xE7al\u0131\u015Ft\u0131r\u0131p ChatGPT Plus/Pro hesab\u0131n\u0131zla giri\u015F yap\u0131n.',subscriptionNote:"ChatGPT Plus/Pro aboneli\u011Finizin Codex limitini kullan\u0131r \u2014 Antigravity limitinden yemez."}},anthropic:{id:"anthropic",name:"Anthropic Claude",shortName:"Claude",protocol:"anthropic",defaultBaseUrl:"https://api.anthropic.com/v1",defaultModel:"claude-sonnet-4-5",suggestedModels:["claude-sonnet-4-5","claude-opus-4-5","claude-3-7-sonnet-latest","claude-3-5-haiku-latest"],webChatUrl:"https://claude.ai/",apiKeyUrl:"https://console.anthropic.com/settings/keys",requiresApiKey:!0,cli:{binary:"claude",displayName:"Claude Code CLI",installHint:"npm install -g @anthropic-ai/claude-code",loginHint:'Terminalde "claude" \xE7al\u0131\u015Ft\u0131r\u0131p Claude Pro/Max hesab\u0131n\u0131zla giri\u015F yap\u0131n.',subscriptionNote:"Claude Pro/Max aboneli\u011Finizin limitini kullan\u0131r \u2014 Antigravity limitinden yemez.",supportsContinue:!0}},grok:{id:"grok",name:"xAI Grok",shortName:"Grok",protocol:"openai-compatible",defaultBaseUrl:"https://api.x.ai/v1",defaultModel:"grok-code-fast-1",suggestedModels:["grok-code-fast-1","grok-4","grok-3","grok-3-mini"],webChatUrl:"https://grok.com/",apiKeyUrl:"https://console.x.ai/",requiresApiKey:!0},deepseek:{id:"deepseek",name:"DeepSeek",shortName:"DeepSeek",protocol:"openai-compatible",defaultBaseUrl:"https://api.deepseek.com/v1",defaultModel:"deepseek-chat",suggestedModels:["deepseek-chat","deepseek-reasoner"],webChatUrl:"https://chat.deepseek.com/",apiKeyUrl:"https://platform.deepseek.com/api_keys",requiresApiKey:!0},openrouter:{id:"openrouter",name:"OpenRouter (Hepsi Tek Anahtar)",shortName:"OpenRouter",protocol:"openai-compatible",defaultBaseUrl:"https://openrouter.ai/api/v1",defaultModel:"anthropic/claude-sonnet-4",suggestedModels:["anthropic/claude-sonnet-4","openai/gpt-4.1","google/gemini-2.5-pro","x-ai/grok-4","deepseek/deepseek-chat-v3-0324"],webChatUrl:"https://openrouter.ai/chat",apiKeyUrl:"https://openrouter.ai/keys",requiresApiKey:!0},custom:{id:"custom",name:"\xD6zel / Yerel (Ollama, LM Studio)",shortName:"\xD6zel",protocol:"openai-compatible",defaultBaseUrl:"http://localhost:11434/v1",defaultModel:"qwen2.5-coder:14b",suggestedModels:["qwen2.5-coder:14b","deepseek-r1:14b","gemma3:12b"],webChatUrl:"http://localhost:11434",apiKeyUrl:"",requiresApiKey:!1}},L=[k.gemini,k.openai,k.anthropic,k.grok,k.deepseek,k.openrouter,k.custom];var He=12e4;function qe(e){return e.replace(/\/+$/,"")}function We(e){try{let t=JSON.parse(e);return typeof t=="object"&&t!==null?t:{raw:e}}catch{return{raw:e}}}function Ge(e,t,n){let r=t.map(s=>{if(s.role==="assistant"&&s.toolCalls&&s.toolCalls.length>0){let o={role:"assistant",content:s.content||null,tool_calls:s.toolCalls.map(l=>({id:l.id,type:"function",function:{name:l.name,arguments:JSON.stringify(l.arguments)}}))};return s.reasoningContent&&(o.reasoning_content=s.reasoningContent),o}if(s.role==="tool")return{role:"tool",tool_call_id:s.toolCallId??"",content:s.content};let a={role:s.role,content:s.content};return s.role==="assistant"&&s.reasoningContent&&(a.reasoning_content=s.reasoningContent),a}),i={model:e,messages:r};return n.length>0&&(i.tools=n.map(s=>({type:"function",function:{name:s.name,description:s.description,parameters:s.parameters}})),i.tool_choice="auto"),i}function Ye(e){let n=(Array.isArray(e.choices)?e.choices:[])[0]??{},r=n.message??{},i="";typeof r.content=="string"?i=r.content:Array.isArray(r.content)&&(i=r.content.map(d=>typeof d=="object"&&d&&"text"in d?String(d.text):"").join(""));let s=typeof r.reasoning_content=="string"?r.reasoning_content:void 0,o=(Array.isArray(r.tool_calls)?r.tool_calls:[]).map((d,p)=>{let m=d,u=m.function??{},f=typeof u.arguments=="string"?u.arguments:JSON.stringify(u.arguments??{});return{id:typeof m.id=="string"?m.id:`call_${p}`,name:typeof u.name=="string"?u.name:"unknown",arguments:We(f)}}),l=e.usage,c=l?{inputTokens:Number(l.prompt_tokens??0),outputTokens:Number(l.completion_tokens??0)}:void 0;return{text:i,toolCalls:o,usage:c,reasoningContent:s,finishReason:typeof n.finish_reason=="string"?n.finish_reason:void 0}}function Je(e,t,n){let r=[],i=[];for(let a of t){if(a.role==="system"){r.push(a.content);continue}if(a.role==="assistant"){let o=[];if(a.content&&o.push({type:"text",text:a.content}),a.toolCalls)for(let l of a.toolCalls)o.push({type:"tool_use",id:l.id,name:l.name,input:l.arguments});i.push({role:"assistant",content:o.length>0?o:[{type:"text",text:""}]});continue}if(a.role==="tool"){let o={type:"tool_result",tool_use_id:a.toolCallId??"",content:a.content},l=i[i.length-1];l&&l.role==="user"&&Array.isArray(l.content)?l.content.push(o):i.push({role:"user",content:[o]});continue}i.push({role:"user",content:a.content})}let s={model:e,max_tokens:8192,messages:i};return r.length>0&&(s.system=r.join(`

`)),n.length>0&&(s.tools=n.map(a=>({name:a.name,description:a.description,input_schema:a.parameters}))),s}function Ve(e){let t=Array.isArray(e.content)?e.content:[],n=[],r=[];for(let a of t){let o=a;o.type==="text"&&typeof o.text=="string"?n.push(o.text):o.type==="tool_use"&&r.push({id:typeof o.id=="string"?o.id:`tool_${r.length}`,name:typeof o.name=="string"?o.name:"unknown",arguments:typeof o.input=="object"&&o.input!==null?o.input:{}})}let i=e.usage,s=i?{inputTokens:Number(i.input_tokens??0),outputTokens:Number(i.output_tokens??0)}:void 0;return{text:n.join(`
`),toolCalls:r,usage:s,finishReason:typeof e.stop_reason=="string"?e.stop_reason:void 0}}function Ze(e,t){let n=[],r=[];for(let s of e){if(s.role==="system"){n.push(s.content);continue}if(s.role==="assistant"){let a=[];if(s.content&&a.push({text:s.content}),s.toolCalls)for(let o of s.toolCalls){let l={functionCall:{name:o.name,args:o.arguments}};o.thoughtSignature&&(l.thoughtSignature=o.thoughtSignature),a.push(l)}a.length>0&&r.push({role:"model",parts:a});continue}if(s.role==="tool"){let a={functionResponse:{name:s.toolName??"tool",response:{result:s.content}}},o=r[r.length-1];o&&o.role==="user"&&o.parts.every(l=>"functionResponse"in l)?o.parts.push(a):r.push({role:"user",parts:[a]});continue}r.push({role:"user",parts:[{text:s.content}]})}let i={contents:r};return n.length>0&&(i.systemInstruction={parts:[{text:n.join(`

`)}]}),t.length>0&&(i.tools=[{functionDeclarations:t.map(s=>({name:s.name,description:s.description,parameters:s.parameters}))}]),i}function Xe(e){let n=(Array.isArray(e.candidates)?e.candidates:[])[0]??{},r=n.content??{},i=Array.isArray(r.parts)?r.parts:[],s=[],a=[];for(let c of i){let d=c;if(typeof d.text=="string"&&!d.thought&&s.push(d.text),typeof d.functionCall=="object"&&d.functionCall!==null){let p=d.functionCall,m=typeof d.thoughtSignature=="string"?d.thoughtSignature:typeof d.thought_signature=="string"?d.thought_signature:void 0;a.push({id:`gemini_call_${Date.now()}_${a.length}`,name:typeof p.name=="string"?p.name:"unknown",arguments:typeof p.args=="object"&&p.args!==null?p.args:{},thoughtSignature:m})}}let o=e.usageMetadata,l=o?{inputTokens:Number(o.promptTokenCount??0),outputTokens:Number(o.candidatesTokenCount??0)}:void 0;return{text:s.join(""),toolCalls:a,usage:l,finishReason:typeof n.finishReason=="string"?n.finishReason:void 0}}function Qe(e,t,n){return t===401||t===403?`${e} yetkilendirme hatas\u0131 (HTTP ${t}): API anahtar\u0131n\u0131z ge\xE7ersiz veya yetkisiz. Ayarlar (\u2699) men\xFCs\xFCnden kontrol edin.
Detay: ${n}`:t===429?`${e} kota / h\u0131z limiti a\u015F\u0131ld\u0131 (HTTP 429). Biraz bekleyip tekrar deneyin veya ba\u015Fka bir sa\u011Flay\u0131c\u0131/modele ge\xE7in.
Detay: ${n}`:`${e} API hatas\u0131 (HTTP ${t}): ${n}`}async function ue(e){let t=k[e.providerId],n=qe(e.baseUrl?.trim()||t.defaultBaseUrl),r=e.apiKey?.trim()||"",i=e.fetchImpl??fetch;if(t.requiresApiKey&&!r)throw new Error(`${t.name} i\xE7in API anahtar\u0131 kay\u0131tl\u0131 de\u011Fil. Sa\u011F \xFCstteki Ayarlar (\u2699) men\xFCs\xFCnden anahtar\u0131n\u0131z\u0131 ekleyin veya Abonelik CLI / Web K\xF6pr\xFCs\xFC moduna ge\xE7in.`);let s,a,o;t.protocol==="gemini"?(s=`${n}/models/${encodeURIComponent(e.model)}:generateContent`,a={"content-type":"application/json","x-goog-api-key":r},o=Ze(e.messages,e.tools)):t.protocol==="anthropic"?(s=`${n}/messages`,a={"content-type":"application/json","x-api-key":r,"anthropic-version":"2023-06-01"},o=Je(e.model,e.messages,e.tools)):(s=`${n}/chat/completions`,a={"content-type":"application/json"},r&&(a.authorization=`Bearer ${r}`),e.providerId==="openrouter"&&(a["HTTP-Referer"]="https://github.com/omni-agent-bridge",a["X-Title"]="OmniAgent IDE Extension"),o=Ge(e.model,e.messages,e.tools));let l=new AbortController,c=e.timeoutMs??He,d=setTimeout(()=>l.abort(),c),p=()=>l.abort();if(e.signal){if(e.signal.aborted)throw clearTimeout(d),new Error("\u0130\u015Flem kullan\u0131c\u0131 taraf\u0131ndan durduruldu.");e.signal.addEventListener("abort",p,{once:!0})}let m;try{m=await i(s,{method:"POST",headers:a,body:JSON.stringify(o),signal:l.signal})}catch(h){throw e.signal?.aborted?new Error("\u0130\u015Flem kullan\u0131c\u0131 taraf\u0131ndan durduruldu."):l.signal.aborted?new Error(`${t.shortName} API iste\u011Fi zaman a\u015F\u0131m\u0131na u\u011Frad\u0131 (${Math.round(c/1e3)} sn).`):h}finally{clearTimeout(d),e.signal?.removeEventListener("abort",p)}let u=await m.text();if(!m.ok){let h=u.slice(0,600);try{let g=JSON.parse(u),y=g?.error?.message||g?.message||g?.detail||u.slice(0,600);h=String(y)}catch{}throw new Error(Qe(t.shortName,m.status,h))}let f=JSON.parse(u);return t.protocol==="gemini"?Xe(f):t.protocol==="anthropic"?Ve(f):Ye(f)}var ge=require("child_process"),v=P(require("fs/promises")),C=P(require("path")),me=require("util"),et=(0,me.promisify)(ge.exec),fe=new Set([".git","node_modules","dist","out","out-test","build",".next",".nuxt","__pycache__",".venv","venv","target",".gradle"]),ne=18e3,E=[{name:"list_files",description:"\xC7al\u0131\u015Fma alan\u0131ndaki (workspace) dosya ve klas\xF6rleri listeler. Proje yap\u0131s\u0131n\u0131 ke\u015Ffetmek i\xE7in kullan\u0131n.",mutating:!1,parameters:{type:"object",properties:{directory:{type:"string",description:'Listelenecek g\xF6receli klas\xF6r yolu (k\xF6k i\xE7in "." veya bo\u015F b\u0131rak\u0131n).'},max_depth:{type:"number",description:"Maksimum derinlik (varsay\u0131lan: 3)."}},required:[]}},{name:"read_file",description:"\xC7al\u0131\u015Fma alan\u0131ndaki bir dosyan\u0131n i\xE7eri\u011Fini sat\u0131r numaralar\u0131yla okur.",mutating:!1,parameters:{type:"object",properties:{path:{type:"string",description:"Okunacak dosyan\u0131n workspace k\xF6k\xFCne g\xF6re g\xF6receli yolu."},start_line:{type:"number",description:"Ba\u015Flang\u0131\xE7 sat\u0131r\u0131 (1 tabanl\u0131, opsiyonel)."},end_line:{type:"number",description:"Biti\u015F sat\u0131r\u0131 (dahil, opsiyonel)."}},required:["path"]}},{name:"search_code",description:"\xC7al\u0131\u015Fma alan\u0131ndaki dosyalarda metin veya regex arar.",mutating:!1,parameters:{type:"object",properties:{query:{type:"string",description:"Aranacak metin veya d\xFCzenli ifade."},directory:{type:"string",description:'Arama yap\u0131lacak alt klas\xF6r (opsiyonel, varsay\u0131lan ".").'}},required:["query"]}},{name:"write_file",description:"Yeni bir dosya olu\u015Fturur veya mevcut bir dosyan\u0131n tamam\u0131n\u0131 yeni i\xE7erikle yazar.",mutating:!0,parameters:{type:"object",properties:{path:{type:"string",description:"Yaz\u0131lacak dosyan\u0131n workspace k\xF6k\xFCne g\xF6re g\xF6receli yolu."},content:{type:"string",description:"Dosyaya yaz\u0131lacak tam metin i\xE7eri\u011Fi."}},required:["path","content"]}},{name:"edit_file",description:"Mevcut bir dosyada belirli bir kod blo\u011Funu (old_text) yeni kod blo\u011Fuyla (new_text) de\u011Fi\u015Ftirir. CRLF/LF sat\u0131r sonu farklar\u0131n\u0131 otomatik tolere eder.",mutating:!0,parameters:{type:"object",properties:{path:{type:"string",description:"D\xFCzenlenecek dosyan\u0131n workspace k\xF6k\xFCne g\xF6re g\xF6receli yolu."},old_text:{type:"string",description:"Dosyada birebir e\u015Fle\u015Fmesi gereken eski metin blo\u011Fu."},new_text:{type:"string",description:"Yerine konacak yeni metin blo\u011Fu."}},required:["path","old_text","new_text"]}},{name:"run_command",description:"\xC7al\u0131\u015Fma alan\u0131 k\xF6k klas\xF6r\xFCnde bir terminal/shell komutu \xE7al\u0131\u015Ft\u0131r\u0131r (\xF6rn. test, build, git status).",mutating:!0,requiresTerminal:!0,parameters:{type:"object",properties:{command:{type:"string",description:"\xC7al\u0131\u015Ft\u0131r\u0131lacak shell komutu."}},required:["command"]}}],tt={name:"delegate_subagent",description:"Bir alt g\xF6revi ba\u015Fka bir chatbot sa\u011Flay\u0131c\u0131s\u0131na/modeline izole alt ajan (subagent) olarak devreder. Ara\u015Ft\u0131rma, kod inceleme, test yazma veya belirli bir mod\xFCl\xFC d\xFCzenleme i\xE7in kullan\u0131n.",mutating:!1,parameters:{type:"object",properties:{provider:{type:"string",description:"Alt ajan sa\u011Flay\u0131c\u0131s\u0131: gemini, openai, anthropic, grok, deepseek, openrouter veya custom. Bo\u015F b\u0131rak\u0131l\u0131rsa ana sa\u011Flay\u0131c\u0131 kullan\u0131l\u0131r."},model:{type:"string",description:"Opsiyonel model ad\u0131 (bo\u015F b\u0131rak\u0131l\u0131rsa sa\u011Flay\u0131c\u0131n\u0131n varsay\u0131lan modeli kullan\u0131l\u0131r)."},role:{type:"string",description:'Alt ajan\u0131n rol\xFC (\xF6rn. "Kod \u0130nceleyici", "Test Yazar\u0131", "Ara\u015Ft\u0131rmac\u0131").'},task:{type:"string",description:"Alt ajan\u0131n tamamlayaca\u011F\u0131 net, kendi i\xE7inde eksiksiz g\xF6rev a\xE7\u0131klamas\u0131."},access:{type:"string",description:'"readonly" (yaln\u0131zca dosya okuma/arama, varsay\u0131lan) veya "edit" (dosya d\xFCzenleme ve ara\xE7 kullan\u0131m\u0131).'}},required:["task"]}},he=[...E,tt],U=E.filter(e=>!e.mutating);function x(e,t){let n=C.resolve(e),r=C.resolve(n,t||"."),i=C.relative(n,r);if(i.startsWith("..")||C.isAbsolute(i))throw new Error(`G\xFCvenlik engeli: "${t}" \xE7al\u0131\u015Fma alan\u0131n\u0131n d\u0131\u015F\u0131na \xE7\u0131k\u0131yor.`);return r}function D(e,t,n){let r=e.includes(`\r
`),i=e.replace(/\r\n/g,`
`),s=t.replace(/\r\n/g,`
`),a=n.replace(/\r\n/g,`
`),o=i.indexOf(s);if(o===-1)return{ok:!1,error:"old_text dosyada bulunamad\u0131. \xD6nce read_file ile g\xFCncel i\xE7eri\u011Fi kontrol edin."};if(i.indexOf(s,o+s.length)!==-1)return{ok:!1,error:"old_text dosyada birden fazla yerde ge\xE7iyor. Daha \xF6zg\xFCn bir ba\u011Flam verin."};let c=i.slice(0,o)+a+i.slice(o+s.length);return{ok:!0,afterContent:r?c.replace(/\n/g,`\r
`):c}}function ae(e){return e.length<=ne?e:`${e.slice(0,ne)}

... [\xE7\u0131kt\u0131 ${e.length-ne} karakter k\u0131salt\u0131ld\u0131]`}async function ye(e,t,n,r,i,s){if(n>r||i.length>=s)return;let a=await v.readdir(t,{withFileTypes:!0});a.sort((o,l)=>o.name.localeCompare(l.name));for(let o of a){if(i.length>=s)break;if(fe.has(o.name))continue;let l=C.join(t,o.name),c=C.relative(e,l).replace(/\\/g,"/");o.isDirectory()?(i.push(`${c}/`),await ye(e,l,n+1,r,i,s)):i.push(c)}}async function be(e,t,n,r,i){if(r.length>=i)return;let s=await v.readdir(t,{withFileTypes:!0});for(let a of s){if(r.length>=i)break;if(fe.has(a.name))continue;let o=C.join(t,a.name);if(a.isDirectory())await be(e,o,n,r,i);else if(a.isFile())try{if((await v.stat(o)).size>512*1024)continue;let c=await v.readFile(o);if(c.includes(0))continue;let p=c.toString("utf8").split(/\r?\n/),m=C.relative(e,o).replace(/\\/g,"/");for(let u=0;u<p.length&&!(n.test(p[u])&&(r.push(`${m}:${u+1}: ${p[u].trim().slice(0,200)}`),r.length>=i));u++);}catch{}}}async function ke(e,t,n){if(t!=="write_file"&&t!=="edit_file")return;let r=String(n.path??"").trim();if(!r)return;let i=x(e,r),s=!0,a="";try{a=await v.readFile(i,"utf8")}catch{s=!1,a=""}let o=C.relative(e,i).replace(/\\/g,"/");if(t==="write_file")return{relativePath:o,existedBefore:s,beforeContent:a,afterContent:String(n.content??"")};let l=String(n.old_text??""),c=String(n.new_text??"");if(!l)return;let d=D(a,l,c);if(d.ok)return{relativePath:o,existedBefore:s,beforeContent:a,afterContent:d.afterContent}}async function ve(e,t){let n=new Map;for(let i of t)n.has(i.relativePath)||n.set(i.relativePath,i);let r=[];for(let[i,s]of n){let a=x(e,i);if(s.existedBefore)await v.mkdir(C.dirname(a),{recursive:!0}),await v.writeFile(a,s.beforeContent,"utf8"),r.push(`${i} (geri y\xFCklendi)`);else try{await v.unlink(a),r.push(`${i} (silindi)`)}catch{}}return r}async function N(e,t,n,r){try{switch(t){case"list_files":{let i=typeof n.directory=="string"?n.directory:".",s=typeof n.max_depth=="number"?Math.min(Math.max(n.max_depth,1),6):3,a=x(e,i),o=[];return await ye(e,a,0,s,o,300),{ok:!0,output:o.length>0?o.join(`
`):"(klas\xF6r bo\u015F)"}}case"read_file":{let i=String(n.path??"").trim();if(!i)return{ok:!1,output:'Hata: "path" parametresi gerekli.'};let s=x(e,i),o=(await v.readFile(s,"utf8")).split(/\r?\n/),l=typeof n.start_line=="number"?Math.max(1,Math.floor(n.start_line)):1,c=typeof n.end_line=="number"?Math.min(o.length,Math.floor(n.end_line)):Math.min(o.length,l+399),d=o.slice(l-1,c).map((m,u)=>`${l+u}: ${m}`).join(`
`),p=c<o.length?`
... (toplam ${o.length} sat\u0131r; devam\u0131 i\xE7in start_line=${c+1} kullan\u0131n)`:"";return{ok:!0,output:ae(`${d}${p}`)}}case"search_code":{let i=String(n.query??"").trim();if(!i)return{ok:!1,output:'Hata: "query" parametresi gerekli.'};let s=typeof n.directory=="string"?n.directory:".",a=x(e,s),o;try{o=new RegExp(i,"i")}catch{o=new RegExp(i.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i")}let l=[];return await be(e,a,o,l,80),{ok:!0,output:l.length>0?ae(l.join(`
`)):"E\u015Fle\u015Fme bulunamad\u0131."}}case"write_file":{let i=String(n.path??"").trim();if(!i)return{ok:!1,output:'Hata: "path" parametresi gerekli.'};let s=String(n.content??""),a=x(e,i),o=!0,l="";try{l=await v.readFile(a,"utf8")}catch{o=!1,l=""}await v.mkdir(C.dirname(a),{recursive:!0}),await v.writeFile(a,s,"utf8");let c=C.relative(e,a).replace(/\\/g,"/");return{ok:!0,output:`Dosya yaz\u0131ld\u0131: ${c} (${s.split(/\r?\n/).length} sat\u0131r)`,changedFile:{relativePath:c,existedBefore:o,beforeContent:l,afterContent:s}}}case"edit_file":{let i=String(n.path??"").trim(),s=String(n.old_text??""),a=String(n.new_text??"");if(!i||!s)return{ok:!1,output:'Hata: "path" ve "old_text" parametreleri gerekli.'};let o=x(e,i),l=await v.readFile(o,"utf8"),c=D(l,s,a);if(!c.ok)return{ok:!1,output:`Hata (${i}): ${c.error}`};await v.writeFile(o,c.afterContent,"utf8");let d=C.relative(e,o).replace(/\\/g,"/");return{ok:!0,output:`Dosya g\xFCncellendi: ${d}`,changedFile:{relativePath:d,existedBefore:!0,beforeContent:l,afterContent:c.afterContent}}}case"run_command":{let i=String(n.command??"").trim();if(!i)return{ok:!1,output:'Hata: "command" parametresi gerekli.'};let{stdout:s,stderr:a}=await et(i,{cwd:e,timeout:3e4,maxBuffer:2*1024*1024,env:{...process.env,CI:"true",NO_COLOR:"1"},signal:r}),o=[s?`STDOUT:
${s}`:"",a?`STDERR:
${a}`:""].filter(Boolean).join(`

`);return{ok:!0,output:ae(o||"(komut \xE7\u0131kt\u0131 \xFCretmeden ba\u015Far\u0131yla tamamland\u0131)")}}default:return{ok:!1,output:`Bilinmeyen ara\xE7: ${t}`}}}catch(i){let s=i instanceof Error?i.message:String(i);return{ok:!1,output:`Ara\xE7 hatas\u0131 (${t}): ${s}`}}}function nt(e,t){let n=[t?.subagentRole?`Sen OmniAgent i\xE7inde "${t.subagentRole}" rol\xFCyle \xE7al\u0131\u015Fan bir ALT AJANSIN (subagent).`:"Sen OmniAgent i\xE7inde \xE7al\u0131\u015Fan uzman bir yaz\u0131l\u0131m geli\u015Ftirme ajan\u0131s\u0131n (coding agent).",`Aktif \xE7al\u0131\u015Fma alan\u0131 (workspace): ${e}`,"","KES\u0130N KURALLAR:","1. De\u011Fi\u015Fiklik yapmadan \xF6nce list_files, search_code veya read_file ile ilgili dosyalar\u0131 mutlaka incele."];return t?.readOnly?n.push("2. Salt-okunur moddas\u0131n: dosyalar\u0131 incele, analiz et ve bulgular\u0131n\u0131 dosya adlar\u0131 + sat\u0131r numaralar\u0131yla k\u0131sa ve net raporla."):n.push("2. \xC7OK \xD6NEML\u0130: Kullan\u0131c\u0131 bir dosyada de\u011Fi\u015Fiklik, hata d\xFCzeltme veya yeni \xF6zellik istedi\u011Finde ASLA kodu yaln\u0131zca sohbet ekran\u0131na metin olarak yaz\u0131p b\u0131rakma! De\u011Fi\u015Fiklikleri MUTLAKA edit_file veya write_file ara\xE7lar\u0131n\u0131 \xE7a\u011F\u0131rarak do\u011Frudan diske uygula.",'3. Mevcut dosyalarda edit_file ile hedefli de\u011Fi\u015Fiklik yap; yeni dosya i\xE7in write_file kullan. Asla "// ... mevcut kod ..." gibi k\u0131saltmalarla dosya i\xE7eri\u011Fini silme.',"4. Gerekti\u011Finde test veya derleme do\u011Frulamas\u0131 i\xE7in run_command kullan."),t?.allowSubagents&&n.push("5. B\xFCy\xFCk veya \xE7ok par\xE7al\u0131 g\xF6revlerde ya da kullan\u0131c\u0131 ba\u015Fka bir modelden (\xF6r. DeepSeek, Grok, Claude, ChatGPT, Gemini) yard\u0131m istedi\u011Finde delegate_subagent arac\u0131n\u0131 \xE7a\u011F\u0131rarak izole bir alt ajan g\xF6revlendirebilirsin."),n.push("6. Kullan\u0131c\u0131 hangi dilde yaz\u0131yorsa o dilde (genellikle T\xFCrk\xE7e) k\u0131sa, net ve do\u011Frulanm\u0131\u015F yan\u0131t ver.","7. \xC7al\u0131\u015Fma alan\u0131 d\u0131\u015F\u0131ndaki dosyalara eri\u015Fmeye \xE7al\u0131\u015Fma."),n.join(`
`)}function at(e,t){return!e||!e.mutating||t==="turbo"?!1:t==="auto"?!!e.requiresTerminal:!0}function rt(e,t=8,n=1200){let r=Math.max(0,e.length-t);return e.map((i,s)=>{if(s<r&&i.role==="tool"&&i.content.length>n){let a=i.content.slice(0,n);return{...i,content:`${a}

... [eski ara\xE7 \xE7\u0131kt\u0131s\u0131 ba\u011Flam tasarrufu i\xE7in ${i.content.length-n} karakter k\u0131salt\u0131ld\u0131]`}}return i})}function it(e){return Object.prototype.hasOwnProperty.call(k,e)}async function st(e,t){let n=String(t.arguments.provider??"").trim().toLowerCase(),r=it(n)?n:e.providerId,i=k[r],s=String(t.arguments.model??"").trim()||(r===e.providerId?e.model:i.defaultModel),a=String(t.arguments.role??"Alt Ajan").trim()||"Alt Ajan",o=String(t.arguments.task??"").trim(),c=String(t.arguments.access??"readonly").trim().toLowerCase()!=="edit";if(!o)return{ok:!1,output:'Hata: delegate_subagent i\xE7in "task" parametresi gerekli.'};let d=r===e.providerId?e.apiKey:void 0,p=r===e.providerId?e.baseUrl:void 0;if(e.resolveProviderCredentials){let h=await e.resolveProviderCredentials(r);d=h.apiKey,p=h.baseUrl}let m=`sub_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;e.callbacks.onSubagentEvent?.({subagentId:m,role:a,providerId:r,model:s,status:"running",detail:o.slice(0,140)});let u=[],f=c?U:E;try{await H({providerId:r,model:s,apiKey:d,baseUrl:p,workspaceRoot:e.workspaceRoot,permissionMode:e.permissionMode,maxSteps:Math.min(e.maxSteps,8),history:[{role:"user",content:o}],signal:e.signal,depth:(e.depth??0)+1,allowedTools:f,subagentRole:a,callbacks:{onStatus:g=>e.callbacks.onStatus(`[Alt Ajan: ${a} / ${i.shortName}] ${g}`),onAssistantText:g=>{u.push(g)},onToolCallStart:g=>{e.callbacks.onToolCallStart({...g,name:`${a}:${g.name}`})},onToolCallResult:(g,y)=>{e.callbacks.onToolCallResult({...g,name:`${a}:${g.name}`},y)},onUsage:g=>e.callbacks.onUsage(g),requestApproval:g=>e.callbacks.requestApproval(g)}});let h=u.join(`

`).trim()||"(Alt ajan metin \xE7\u0131kt\u0131s\u0131 \xFCretmeden tamamland\u0131.)";return e.callbacks.onSubagentEvent?.({subagentId:m,role:a,providerId:r,model:s,status:"done",detail:h.slice(0,180)}),{ok:!0,output:`[Alt Ajan Raporu \u2014 ${a} (${i.shortName} / ${s})]:
${h}`}}catch(h){let g=h instanceof Error?h.message:String(h);return e.callbacks.onSubagentEvent?.({subagentId:m,role:a,providerId:r,model:s,status:"error",detail:g}),{ok:!1,output:`Alt ajan (${a} / ${i.shortName}) ba\u015Far\u0131s\u0131z oldu: ${g}`}}}async function H(e){let n=(e.depth??0)===0&&!e.allowedTools,r=e.allowedTools??(n?he:E),i=r.every(o=>!o.mutating),s=new Map(r.map(o=>[o.name,o])),a=[...e.history];(a.length===0||a[0].role!=="system")&&a.unshift({role:"system",content:nt(e.workspaceRoot,{allowSubagents:n,subagentRole:e.subagentRole,readOnly:i})});for(let o=1;o<=e.maxSteps;o++){if(e.signal.aborted)throw new Error("\u0130\u015Flem kullan\u0131c\u0131 taraf\u0131ndan durduruldu.");e.callbacks.onStatus(`D\xFC\u015F\xFCn\xFCyor... (Ad\u0131m ${o}/${e.maxSteps})`);let l=rt(a),c=await ue({providerId:e.providerId,model:e.model,apiKey:e.apiKey,baseUrl:e.baseUrl,messages:l,tools:r,signal:e.signal});if(c.usage&&e.callbacks.onUsage(c.usage),a.push({role:"assistant",content:c.text,toolCalls:c.toolCalls.length>0?c.toolCalls:void 0,reasoningContent:c.reasoningContent}),c.text.trim()&&e.callbacks.onAssistantText(c.text),c.toolCalls.length===0)return a;for(let d of c.toolCalls){if(e.signal.aborted)throw new Error("\u0130\u015Flem kullan\u0131c\u0131 taraf\u0131ndan durduruldu.");if(d.name==="delegate_subagent"){if(!n){let h={ok:!1,output:"Alt ajanlar i\xE7 i\xE7e yeni alt ajan ba\u015Flatamaz (maksimum derinlik 1)."};a.push({role:"tool",toolCallId:d.id,toolName:d.name,content:h.output});continue}e.callbacks.onToolCallStart(d);let f=await st(e,d);e.callbacks.onToolCallResult(d,f),a.push({role:"tool",toolCallId:d.id,toolName:d.name,content:f.output});continue}let p=s.get(d.name);e.callbacks.onToolCallStart(d);let m=!0;if(at(p,e.permissionMode)){e.callbacks.onStatus(`Onay bekleniyor: ${d.name}`);let f=await ke(e.workspaceRoot,d.name,d.arguments);m=await e.callbacks.requestApproval({toolCall:d,preview:f})}let u;m?p?(e.callbacks.onStatus(`\xC7al\u0131\u015Ft\u0131r\u0131l\u0131yor: ${d.name}`),u=await N(e.workspaceRoot,d.name,d.arguments,e.signal)):u={ok:!1,output:`Bu ajan modunda "${d.name}" arac\u0131na izin verilmiyor.`}:u={ok:!1,output:"Kullan\u0131c\u0131 bu ara\xE7 \xE7a\u011Fr\u0131s\u0131n\u0131 reddetti."},e.callbacks.onToolCallResult(d,u),a.push({role:"tool",toolCallId:d.id,toolName:d.name,content:u.output})}}return e.callbacks.onAssistantText(`Maksimum ajan ad\u0131m s\u0131n\u0131r\u0131na (${e.maxSteps}) ula\u015F\u0131ld\u0131. Devam etmemi isterseniz "devam et" yazabilirsiniz.`),a}var B=P(require("fs/promises")),_=P(require("path"));var ot=[/\/\/\s*\.\.\.\s*(existing|rest|unchanged|same|more|previous|other|mevcut|geri kalan|diğer)/i,/\/\*\s*\.\.\.\s*(existing|rest|unchanged|same|mevcut|geri kalan)/i,/#\s*\.\.\.\s*(existing|rest|unchanged|same|mevcut|geri kalan)/i,/<!--\s*\.\.\.\s*(existing|rest|unchanged|mevcut|geri kalan)/i];async function we(e,t,n){let r=[];for(let i of t)try{let s=x(e,i),a=await B.readFile(s,"utf8"),o=_.relative(e,s).replace(/\\/g,"/");r.push(`<<<FILE:${o}>>>
${a}
<<<END_FILE>>>`)}catch{}return["A\u015Fa\u011F\u0131daki proje dosyalar\u0131n\u0131 inceleyip istenen g\xF6revi tamamla.","","\xD6NEML\u0130 \xC7IKTI FORMATI (IDE eklentisi bunlar\u0131 otomatik olarak PC dosyalar\u0131na uygulayacak):","1) Mevcut bir dosyada k\xFC\xE7\xFCk/orta de\u011Fi\u015Fiklik yap\u0131yorsan \u015EU YAMA FORMATINI kullan (dosyan\u0131n geri kalan\u0131n\u0131 korur):","<<<EDIT:goreceli/dosya/yolu.ext>>>","<<<SEARCH>>>","...dosyadaki birebir eski kod...","<<<REPLACE>>>","...yeni kod...","<<<END_EDIT>>>","",'2) Yeni dosya olu\u015Fturuyorsan veya t\xFCm dosyay\u0131 yeniden yaz\u0131yorsan \u015EU TAM DOSYA FORMATINI kullan (ASLA "// ... mevcut kod ..." diye k\u0131saltma yapma!):',"<<<FILE:goreceli/dosya/yolu.ext>>>","...dosyan\u0131n eksiksiz tam i\xE7eri\u011Fi...","<<<END_FILE>>>","","=== G\xD6REV ===",n.trim(),"",r.length>0?`=== BA\u011ELAM DOSYALARI ===
`+r.join(`

`):""].filter(Boolean).join(`
`)}function K(e){return e.trim().replace(/^['"`]+|['"`]+$/g,"").replace(/^\.\//,"").replace(/\\/g,"/")}async function z(e){try{return{exists:!0,content:await B.readFile(e,"utf8")}}catch{return{exists:!1,content:""}}}function q(e,t,n){if(n==="patch")return[];let r=[];for(let i of ot)if(i.test(t)){r.push('Kodda "... mevcut kod / rest of code ..." k\u0131saltmas\u0131 tespit edildi! Uygularsan\u0131z dosyan\u0131n bir k\u0131sm\u0131 silinebilir \u2014 \xF6nce Diff kontrol edin.');break}if(e&&e.length>=300){let i=t.length/e.length;i<.45&&r.push(`Yeni i\xE7erik mevcut dosyadan %${Math.round((1-i)*100)} daha k\u0131sa. K\u0131smi kod olabilir \u2014 uygulamadan \xF6nce Diff kontrol edin.`)}return r}function lt(e){let t=e.split(/\r?\n/),n=(t[0]??"").trim(),r=[/^\/\/\s*(?:file|dosya)?\s*:?\s*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)\s*$/i,/^#\s*(?:file|dosya)?\s*:?\s*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)\s*$/i,/^\/\*\s*(?:file|dosya)?\s*:?\s*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)\s*\*\/$/i,/^<!--\s*(?:file|dosya)?\s*:?\s*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)\s*-->$/i];for(let i of r){let s=n.match(i);if(s&&s[1]&&!s[1].startsWith("http"))return{path:K(s[1]),strippedCode:t.slice(1).join(`
`)}}return{strippedCode:e}}async function xe(e,t){let n=new Map,r,i=/<<<EDIT:([^\n>]+)>>>\r?\n<<<SEARCH>>>\r?\n([\s\S]*?)\r?\n<<<REPLACE>>>\r?\n([\s\S]*?)<<<END_EDIT>>>/g;for(;(r=i.exec(t))!==null;){let a=K(r[1]);if(a)try{let o=x(e,a),l=_.relative(e,o).replace(/\\/g,"/"),c=await z(o),d=n.get(l)?.content??c.content,p=r[2],m=r[3].replace(/\r?\n$/,"");if(!c.exists&&!n.has(l))continue;let u=D(d,p,m);u.ok?n.set(l,{relativePath:l,content:u.afterContent,action:"update",mode:"patch",warnings:[]}):n.set(l,{relativePath:l,content:d,action:"update",mode:"patch",warnings:[`SEARCH blo\u011Fu e\u015Fle\u015Fmedi: ${u.error}`]})}catch{}}let s=/<<<FILE:([^\n>]+)>>>\r?\n([\s\S]*?)<<<END_FILE>>>/g;for(;(r=s.exec(t))!==null;){let a=K(r[1]);if(a)try{let o=x(e,a),l=_.relative(e,o).replace(/\\/g,"/"),c=await z(o),d=r[2].replace(/\r?\n$/,"");n.set(l,{relativePath:l,content:d,action:c.exists?"update":"create",mode:"full",warnings:q(c.exists?c.content:void 0,d,"full")})}catch{}}if(n.size===0){let a=/```([a-zA-Z0-9_+-]*)(?::([^\s`]+)|\s+(?:file|path)=["']?([^"'\s`]+)["']?)\r?\n([\s\S]*?)```/g;for(;(r=a.exec(t))!==null;){let o=r[1]||void 0,l=K(r[2]||r[3]||"");if(!(!l||!l.includes(".")))try{let c=x(e,l),d=_.relative(e,c).replace(/\\/g,"/"),p=await z(c),m=r[4].replace(/\r?\n$/,"");n.set(d,{relativePath:d,content:m,action:p.exists?"update":"create",mode:"full",language:o,warnings:q(p.exists?p.content:void 0,m,"full")})}catch{}}}if(n.size===0){let a=/(?:^|\n)(?:#{1,4}\s+|(?:\*\*|`)?(?:File|Dosya)?\s*:?\s*)[`*]*([a-zA-Z0-9_./-]+\.[a-zA-Z0-9_-]+)[`*]*\s*\r?\n```([a-zA-Z0-9_+-]*)\r?\n([\s\S]*?)```/g;for(;(r=a.exec(t))!==null;){let o=K(r[1]);if(!(!o||o.startsWith("http")))try{let l=x(e,o),c=_.relative(e,l).replace(/\\/g,"/"),d=await z(l),p=r[3].replace(/\r?\n$/,"");n.set(c,{relativePath:c,content:p,action:d.exists?"update":"create",mode:"full",language:r[2]||void 0,warnings:q(d.exists?d.content:void 0,p,"full")})}catch{}}}if(n.size===0){let a=/```([a-zA-Z0-9_+-]*)\r?\n([\s\S]*?)```/g;for(;(r=a.exec(t))!==null;){let o=r[1]||void 0,l=r[2].replace(/\r?\n$/,""),c=lt(l);if(c.path)try{let d=x(e,c.path),p=_.relative(e,d).replace(/\\/g,"/"),m=await z(d);n.set(p,{relativePath:p,content:c.strippedCode,action:m.exists?"update":"create",mode:"full",language:o,warnings:q(m.exists?m.content:void 0,c.strippedCode,"full")})}catch{}}}return Array.from(n.values())}async function Ce(e,t){let n=[];for(let r of t){let i=x(e,r.relativePath),s=await z(i);await B.mkdir(_.dirname(i),{recursive:!0}),await B.writeFile(i,r.content,"utf8"),n.push({relativePath:r.relativePath,existedBefore:s.exists,beforeContent:s.content,afterContent:r.content})}return n}var W=require("child_process"),Ae=require("util");var dt=(0,Ae.promisify)(W.execFile),ct=/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><~]/g;function Se(e){return e.replace(ct,"")}async function Ie(e){let t=process.platform==="win32"?"where":"which";try{let{stdout:n}=await dt(t,[e],{timeout:3e3});return n.split(/\r?\n/).map(i=>i.trim()).find(Boolean)||void 0}catch{return}}async function re(){let e=[];for(let t of L){if(!t.cli)continue;let n=await Ie(t.cli.binary);e.push({providerId:t.id,binary:t.cli.binary,displayName:t.cli.displayName,installed:!!n,path:n,installHint:t.cli.installHint,loginHint:t.cli.loginHint,subscriptionNote:t.cli.subscriptionNote})}return e}function pt(e,t,n,r,i=!1){let s=n?.trim();if(e==="gemini"){let a=[];return s&&a.push("-m",s),(r==="turbo"||r==="auto")&&a.push("--yolo"),a.push("-p",t),{command:"gemini",args:a}}if(e==="anthropic"){let a=[];return i&&a.push("--continue"),a.push("-p",t),s&&a.push("--model",s),r==="turbo"?a.push("--permission-mode","bypassPermissions"):r==="auto"&&a.push("--permission-mode","acceptEdits"),{command:"claude",args:a}}if(e==="openai"){let a=["exec"];return s&&a.push("-m",s),(r==="auto"||r==="turbo")&&a.push("--full-auto"),a.push(t),{command:"codex",args:a}}throw new Error(`Bu sa\u011Flay\u0131c\u0131 (${e}) i\xE7in resmi abonelik CLI adapt\xF6r\xFC bulunmuyor. API Ajan veya Web K\xF6pr\xFCs\xFC modunu kullanabilirsiniz.`)}async function ie(e){let{command:t,args:n}=pt(e.providerId,e.prompt,e.model,e.permissionMode,!!e.continueSession);if(!await Ie(t))throw new Error(`"${t}" komutu sistemde bulunamad\u0131. Ayarlar (\u2699) panelindeki kurulum komutuyla kurup kendi hesab\u0131n\u0131zla giri\u015F yapt\u0131ktan sonra tekrar deneyin.`);return new Promise((i,s)=>{let a=(0,W.spawn)(t,n,{cwd:e.cwd,env:{...process.env,NO_COLOR:"1",FORCE_COLOR:"0",CI:"true"},stdio:["ignore","pipe","pipe"],shell:process.platform==="win32"}),o="",l="",c=()=>{a.kill("SIGTERM")};e.signal&&(e.signal.aborted?a.kill("SIGTERM"):e.signal.addEventListener("abort",c,{once:!0})),a.stdout.on("data",d=>{let p=Se(d.toString("utf8"));o+=p,p&&e.onChunk(p,"stdout")}),a.stderr.on("data",d=>{let p=Se(d.toString("utf8"));l+=p,p&&e.onChunk(p,"stderr")}),a.on("error",d=>{e.signal?.removeEventListener("abort",c),s(new Error(`${t} ba\u015Flat\u0131lamad\u0131: ${d.message}`))}),a.on("close",d=>{e.signal?.removeEventListener("abort",c),i({exitCode:d??0,stdout:o,stderr:l})})})}function _e(){return`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>OmniAgent \u2014 Antigravity App</title>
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
        <span>\u2726 OmniAgent</span>
        <span class="badge">0 Antigravity Kotas\u0131</span>
      </div>
      <div class="workspace-bar">
        <input id="workspaceInput" type="text" placeholder="PC proje klas\xF6r\xFC yolu (\xF6rn. C:\\projeler\\app veya /home/...)" />
        <button class="btn btn-ghost btn-sm" id="saveWorkspaceBtn">Ayarla</button>
        <button class="btn btn-ghost btn-sm" id="toggleFilesBtn">\u{1F4C1} Dosyalar</button>
      </div>
      <div class="row">
        <button class="btn btn-ghost btn-sm" id="newChatBtn">\uFF0B Yeni</button>
        <button class="btn btn-ghost btn-sm" id="settingsBtn">\u2699 Ayarlar</button>
      </div>
    </div>

    <div class="controls">
      <div class="controls-grid">
        <div class="mode-tabs">
          <button class="mode-tab" data-mode="cli">Abonelik CLI</button>
          <button class="mode-tab" data-mode="api">API Ajan</button>
          <button class="mode-tab" data-mode="web-bridge">Web K\xF6pr\xFC</button>
        </div>
        <select id="providerSelect"></select>
        <div>
          <input id="modelInput" type="text" list="modelSuggestions" placeholder="Model..." />
          <datalist id="modelSuggestions"></datalist>
        </div>
        <select id="permissionSelect">
          <option value="ask">Onayl\u0131</option>
          <option value="auto">Otomatik</option>
          <option value="turbo">Turbo</option>
        </select>
      </div>

      <div class="banner" id="quotaBanner">
        <span id="quotaText">Ba\u011Flan\u0131yor...</span>
        <label class="row" id="cliContinueWrap" hidden style="cursor:pointer;">
          <input type="checkbox" id="cliContinueCheckbox" checked />
          <span>Claude oturumunu s\xFCrd\xFCr (<code>--continue</code>)</span>
        </label>
      </div>
    </div>

    <!-- Workspace file picker drawer -->
    <div class="drawer" id="filesDrawer" hidden>
      <div class="card">
        <div class="card-title">
          <span>\xC7al\u0131\u015Fma Alan\u0131 Dosyalar\u0131 (Ba\u011Flama Eklemek \u0130\xE7in T\u0131klay\u0131n)</span>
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
          <span id="apiKeyTitle">API Anahtar\u0131 (Yerel 0600 Kasa)</span>
          <span class="pill warn" id="apiKeyPill">Kay\u0131tl\u0131 de\u011Fil</span>
        </div>
        <div class="row">
          <input id="apiKeyInput" type="password" placeholder="API anahtar\u0131n\u0131 yap\u0131\u015Ft\u0131r\u0131n..." />
          <button class="btn btn-sm" id="saveKeyBtn">Kaydet</button>
          <button class="btn btn-ghost btn-sm" id="deleteKeyBtn">Sil</button>
          <button class="btn btn-ghost btn-sm" id="openKeyUrlBtn">Anahtar Al \u2197</button>
        </div>
        <div class="muted" id="dataDirNote">Anahtarlar yaln\u0131zca bu bilgisayardaki eklenti veri klas\xF6r\xFCnde saklan\u0131r.</div>
        <div id="customUrlWrap" hidden>
          <div class="muted" style="margin-bottom:4px;">\xD6zel OpenAI-uyumlu Base URL (Ollama / LM Studio / vLLM):</div>
          <div class="row">
            <input id="customBaseUrlInput" type="text" placeholder="http://localhost:11434/v1" />
            <button class="btn btn-ghost btn-sm" id="saveBaseUrlBtn">Kaydet</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Resmi Abonelik CLI Durumu (\xDCcretsiz Gemini CLI, Claude Pro, ChatGPT Plus)</span>
          <button class="btn btn-ghost btn-sm" id="refreshStateBtn">Yenile</button>
        </div>
        <div id="cliList" style="display:flex; flex-direction:column; gap:6px;"></div>
      </div>
    </div>

    <!-- Chat Area -->
    <div class="chat-area" id="chatArea">
      <div class="empty-state" id="emptyState">
        <h2>Antigravity \u0130\xE7inde Kendi Chatbot'unu Coding Agent Yap</h2>
        <div class="muted">
          Bu panel do\u011Frudan yerel MCP sunucusuna ba\u011Flan\u0131r \u2014 <strong>Antigravity kotas\u0131ndan 0 harcar</strong>.
          Gemini CLI, Claude Code, Codex CLI, API anahtarlar\u0131, yerel Ollama modelleri veya \xFCcretsiz Web K\xF6pr\xFCs\xFC ile PC dosyalar\u0131n\u0131 d\xFCzenle.
        </div>
        <div class="chips">
          <button class="chip" data-prompt="Bu projenin dosya yap\u0131s\u0131n\u0131 incele ve \xF6zetle.">Projeyi \xF6zetle</button>
          <button class="chip" data-prompt="Projedeki olas\u0131 hatalar\u0131 bul ve do\u011Frudan dosyalarda d\xFCzelt.">Hatalar\u0131 d\xFCzelt</button>
          <button class="chip" data-prompt="DeepSeek'i salt-okunur alt ajan olarak g\xF6revlendirip projedeki riskleri raporlat.">Alt ajanla incele</button>
        </div>
      </div>
    </div>

    <!-- Web Bridge Area -->
    <div class="bridge-area" id="bridgeArea" hidden>
      <div class="card">
        <div class="card-title">
          <span>1. Ba\u011Flam\u0131 Paketle & \xDCcretsiz Web Chatbot'a G\xF6nder</span>
          <button class="btn btn-ghost btn-sm" id="openWebChatBtn">Web Chatbot'u A\xE7 \u2197</button>
        </div>
        <div class="muted">
          \xDCcretsiz ChatGPT, Gemini, Grok, DeepSeek veya Claude web sohbetleri i\xE7in yukar\u0131dan "\u{1F4C1} Dosyalar" ile dosya se\xE7ip g\xF6revi yaz.
        </div>
        <div class="row wrap" id="bridgeAttachedWrap"></div>
        <textarea id="bridgeTaskInput" rows="3" placeholder="Chatbot'tan ne yapmas\u0131n\u0131 istiyorsun?"></textarea>
        <div class="row">
          <button class="btn" id="packBridgeBtn" style="flex:1;">Ba\u011Flam + Prompt Paketle & Kopyala</button>
        </div>
        <div id="packedBoxWrap" hidden>
          <div class="muted" style="margin-bottom:4px;">Paketlenen Prompt (panoya kopyaland\u0131; gerekirse buradan se\xE7ip kopyalayabilirsiniz):</div>
          <textarea id="packedOutput" rows="4" readonly></textarea>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>2. Web Chatbot Yan\u0131t\u0131n\u0131 PC Dosyalar\u0131na Uygula</span>
        </div>
        <textarea id="bridgeResponseInput" rows="5" placeholder="Web chatbot'tan ald\u0131\u011F\u0131n yan\u0131t\u0131 buraya yap\u0131\u015Ft\u0131r..."></textarea>
        <button class="btn" id="parseBridgeBtn">De\u011Fi\u015Fiklikleri Tara & Diff G\xF6ster</button>
        <div id="patchList" style="display:flex; flex-direction:column; gap:8px;"></div>
        <div class="row">
          <button class="btn" id="applyPatchesBtn" hidden style="flex:1;">Se\xE7ili De\u011Fi\u015Fiklikleri Uygula</button>
          <button class="btn btn-ghost" id="revertBridgeBtn" hidden>\u21A9 Geri Al</button>
        </div>
      </div>
    </div>

    <div class="status-bar">
      <span id="statusText">MCP ba\u011Flant\u0131s\u0131 kuruluyor...</span>
      <span id="usageText"></span>
    </div>

    <div class="composer" id="chatComposer">
      <div class="row wrap" id="chatAttachedWrap"></div>
      <div class="row" style="align-items:flex-end;">
        <textarea id="promptInput" placeholder="G\xF6revini yaz... (Enter: g\xF6nder, Shift+Enter: yeni sat\u0131r)"></textarea>
        <button class="btn" id="sendBtn">G\xF6nder</button>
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
        const text = (res.content && res.content[0] && res.content[0].text) || 'Ara\xE7 hatas\u0131';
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
        .split('
')
        .map((line) => {
          if (line.startsWith('+ ')) return '<span class="diff-line-add">' + line + '</span>';
          if (line.startsWith('- ')) return '<span class="diff-line-del">' + line + '</span>';
          return line;
        })
        .join('
');
    }

    function renderMarkdown(text, interactive) {
      const blocks = [];
      let safe = escapeHtml(text);

      safe = safe.replace(/\`\`\`([^
\`]*)
([sS]*?)\`\`\`/g, (_, info, escapedCode) => {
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

      safe = safe.replace(/\`([^\`
]+)\`/g, '<code>$1</code>');
      safe = safe.replace(/**([^*]+)**/g, '<strong>$1</strong>');
      safe = safe.replace(/
/g, '<br/>');

      blocks.forEach((b, i) => { safe = safe.replace('%%CB_' + i + '%%', b); });
      return safe;
    }

    function bindCodeBlockButtons(el) {
      el.querySelectorAll('[data-copy-cb]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const item = codeBlockStore.get(btn.dataset.copyCb);
          if (item) {
            await copyToClipboard(item.code);
            els.statusText.textContent = 'Kod panoya kopyaland\u0131.';
          }
        });
      });
      el.querySelectorAll('[data-apply-cb]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const item = codeBlockStore.get(btn.dataset.applyCb);
          if (!item) return;
          let guess = '';
          const colon = item.info.match(/:([^s]+)/);
          if (colon && colon[1]) guess = colon[1];
          const target = window.prompt('Bu kod hangi g\xF6receli dosya yoluna yaz\u0131ls\u0131n?', guess || 'src/index.ts');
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
            els.statusText.textContent = target.trim() + ' dosyas\u0131na yaz\u0131ld\u0131.';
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
      const pillClass = status === 'Tamamland\u0131' ? 'ok' : status.includes('Hata') ? 'err' : 'warn';
      const argsJson = JSON.stringify(toolCall.arguments || {}, null, 2);

      let actions = '';
      if (approvalId) {
        actions =
          '<div class="row">' +
          '<button class="btn btn-sm" data-appr-yes="' + escapeHtml(approvalId) + '">\u2713 Onayla</button>' +
          '<button class="btn btn-danger btn-sm" data-appr-no="' + escapeHtml(approvalId) + '">\u2715 Reddet</button>' +
          '</div>';
      } else if (changedPath) {
        actions =
          '<div class="row">' +
          '<button class="btn btn-ghost btn-sm" data-open-file="' + escapeHtml(changedPath) + '">Antigravity Yan Panelde A\xE7</button>' +
          '</div>';
      }

      card.innerHTML =
        '<div class="tool-head"><span class="tool-name">\u26A1 ' + escapeHtml(toolCall.name) + '</span>' +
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
      const lbl = ev.status === 'done' ? 'Tamamland\u0131' : ev.status === 'error' ? 'Hata' : '\xC7al\u0131\u015F\u0131yor...';
      card.innerHTML =
        '<div class="tool-head"><span class="tool-name">\u{1F916} Alt Ajan: ' + escapeHtml(ev.role) +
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
        '<div><strong>\u2713 ' + fileCount + ' dosya d\xFCzenlendi</strong>' +
        '<div class="muted">' + escapeHtml((files || []).join(', ')) + '</div></div>' +
        '<button class="btn btn-ghost btn-sm" data-rev="' + escapeHtml(checkpointId) + '">\u21A9 Geri Al</button>';
      const btn = card.querySelector('[data-rev]');
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        btn.textContent = 'Geri al\u0131n\u0131yor...';
        try {
          await callTool('omni_revert_checkpoint', {
            checkpointId,
            workspace: state.settings.workspace,
          });
          btn.textContent = 'Geri Al\u0131nd\u0131 \u2713';
          els.statusText.textContent = 'De\u011Fi\u015Fiklikler geri al\u0131nd\u0131.';
        } catch (err) {
          btn.disabled = false;
          btn.textContent = '\u21A9 Geri Al';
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
        els.apiKeyTitle.textContent = p.shortName + ' API Anahtar\u0131';
        if (!p.requiresApiKey) {
          els.apiKeyPill.textContent = 'Opsiyonel';
          els.apiKeyPill.className = 'pill ok';
        } else if (hasKey) {
          els.apiKeyPill.textContent = 'Kay\u0131tl\u0131 \u2713';
          els.apiKeyPill.className = 'pill ok';
        } else {
          els.apiKeyPill.textContent = 'Kay\u0131tl\u0131 de\u011Fil';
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
            els.quotaText.textContent = p.shortName + ' i\xE7in resmi abonelik CLI yok \u2014 API Ajan veya Web K\xF6pr\xFC kullan\u0131n.';
          } else if (cli && cli.installed) {
            els.quotaText.textContent = cli.displayName + ' haz\u0131r \u2713 \u2014 ' + cli.subscriptionNote;
          } else {
            els.quotaBanner.classList.add('warn');
            els.quotaText.textContent = p.cli.displayName + ' kurulu de\u011Fil. Ayarlar (\u2699) panelinden kurulum komutunu kopyalay\u0131n.';
          }
        } else if (s.mode === 'api') {
          if (p.requiresApiKey && !hasKey) {
            els.quotaBanner.classList.add('warn');
            els.quotaText.textContent = p.shortName + ' API anahtar\u0131 eksik \u2014 Ayarlar (\u2699) panelinden ekleyin.';
          } else {
            els.quotaText.textContent = p.shortName + ' kendi API kotas\u0131n\u0131 kullan\u0131r (Antigravity limitinden 0 harcar).';
          }
        } else {
          els.quotaText.textContent = p.shortName + ' Web K\xF6pr\xFCs\xFC \u2014 aboneliksiz/\xFCcretsiz web sohbetiyle PC dosyalar\u0131n\u0131 d\xFCzenle.';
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
          (cli.installed ? 'Kurulu \u2713' : 'Kurulu de\u011Fil') + '</span></div>' +
          '<div class="muted">' + escapeHtml(cli.subscriptionNote) + '</div>' +
          '<div class="row wrap">' +
          '<button class="btn btn-ghost btn-sm" data-copy-cmd="' + escapeHtml(cli.installHint) + '">Kurulum: ' + escapeHtml(cli.installHint) + '</button>' +
          '<span class="muted">' + escapeHtml(cli.loginHint) + '</span>' +
          '</div>';
        div.querySelector('[data-copy-cmd]').addEventListener('click', async (e) => {
          await copyToClipboard(e.target.dataset.copyCmd);
          els.statusText.textContent = 'Kurulum komutu panoya kopyaland\u0131.';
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
          pill.innerHTML = '<span>' + escapeHtml(f) + '</span><button title="Kald\u0131r">\xD7</button>';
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
        els.workspaceFilesList.innerHTML = '<span class="muted">Dosya bulunamad\u0131. Yukar\u0131dan proje klas\xF6r\xFC yolunu do\u011Frulay\u0131p Yenile butonuna bas\u0131n.</span>';
        return;
      }

      filtered.forEach((rel) => {
        const chip = document.createElement('button');
        chip.className = 'chip';
        chip.textContent = (state.attachedFiles.includes(rel) ? '\u2713 ' : '+ ') + rel;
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
          (hasWarn ? '<div style="color:var(--warn-fg); font-size:11.5px;">\u26A0 ' + escapeHtml(p.warnings.join(' ')) + '</div>' : '') +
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
        els.dataDirNote.textContent = 'Anahtarlar yerel kasada (0600) saklan\u0131r: ' + sc.dataDir;
      }
      els.statusText.textContent = 'Haz\u0131r (Antigravity kotas\u0131 kullan\u0131lmaz)';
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
              case 'toolStart': finalizeStream(); upsertToolCard(p.toolCall, '\xC7al\u0131\u015F\u0131yor...', '', null, '', ''); break;
              case 'toolApproval':
                upsertToolCard(p.toolCall, 'Onay Bekliyor', '', p.approvalId, p.diffPreview || '', '');
                break;
              case 'toolResult':
                upsertToolCard(
                  p.toolCall,
                  p.ok ? 'Tamamland\u0131' : 'Hata / Reddedildi',
                  p.output || '',
                  null,
                  p.diffPreview || '',
                  p.changedPath || '',
                );
                break;
              case 'subagent': finalizeStream(); upsertSubagentCard(p.event); break;
              case 'usage':
                els.usageText.textContent = 'Token: ' + p.inputTokens + ' giri\u015F / ' + p.outputTokens + ' \xE7\u0131k\u0131\u015F';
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
      els.statusText.textContent = '\xC7al\u0131\u015Fma alan\u0131 g\xFCncellendi.';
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
      els.statusText.textContent = 'Yeni sohbet haz\u0131r.';
      renderUi();
    });
    els.saveKeyBtn.addEventListener('click', async () => {
      const key = els.apiKeyInput.value.trim();
      if (!key) return;
      const res = await callTool('omni_save_key', { providerId: state.settings.providerId, apiKey: key });
      els.apiKeyInput.value = '';
      state.apiKeyStatus = (res.structuredContent && res.structuredContent.apiKeyStatus) || state.apiKeyStatus;
      els.statusText.textContent = 'API anahtar\u0131 yerel kasaya kaydedildi.';
      renderUi();
    });
    els.deleteKeyBtn.addEventListener('click', async () => {
      const res = await callTool('omni_delete_key', { providerId: state.settings.providerId });
      state.apiKeyStatus = (res.structuredContent && res.structuredContent.apiKeyStatus) || state.apiKeyStatus;
      els.statusText.textContent = 'API anahtar\u0131 silindi.';
      renderUi();
    });
    els.openKeyUrlBtn.addEventListener('click', () => {
      const p = getProvider(state.settings.providerId);
      if (p && p.apiKeyUrl) openExternalUrl(p.apiKeyUrl);
    });
    els.saveBaseUrlBtn.addEventListener('click', async () => {
      await saveCurrentSettings({ customBaseUrl: els.customBaseUrlInput.value.trim() });
      els.statusText.textContent = '\xD6zel Base URL kaydedildi.';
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
          ? 'Ba\u011Flam + prompt panoya kopyaland\u0131!'
          : 'Ba\u011Flam paketlendi \u2014 kutudan kopyalayabilirsiniz.';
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
        els.statusText.textContent = state.parsedPatches.length + ' dosya de\u011Fi\u015Fikli\u011Fi bulundu.';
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
      els.statusText.textContent = (sc.appliedCount || 0) + ' dosya PC klas\xF6r\xFCne uyguland\u0131.';
    });
    els.revertBridgeBtn.addEventListener('click', async () => {
      if (!state.lastBridgeCheckpointId) return;
      await callTool('omni_revert_checkpoint', {
        checkpointId: state.lastBridgeCheckpointId,
        workspace: state.settings.workspace,
      });
      state.lastBridgeCheckpointId = null;
      els.revertBridgeBtn.hidden = true;
      els.statusText.textContent = 'Web K\xF6pr\xFC de\u011Fi\u015Fiklikleri geri al\u0131nd\u0131.';
    });

    // ---- Incoming JSON-RPC messages from Antigravity Host ----
    window.addEventListener('message', (event) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') return;

      if (msg.id !== undefined && pendingRpc.has(msg.id)) {
        const { resolve, reject } = pendingRpc.get(msg.id);
        pendingRpc.delete(msg.id);
        if (msg.error) {
          reject(new Error(msg.error.message || 'MCP host hatas\u0131'));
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
        els.statusText.textContent = 'Ba\u015Flatma hatas\u0131: ' + (err.message || err);
      }
    })();
  </script>
</body>
</html>`}var F="ui://omni-agent/app.html",le="text/html;profile=mcp-app",ut={gemini:"GEMINI_API_KEY",openai:"OPENAI_API_KEY",anthropic:"ANTHROPIC_API_KEY",grok:"XAI_API_KEY",deepseek:"DEEPSEEK_API_KEY",openrouter:"OPENROUTER_API_KEY",custom:"OMNI_CUSTOM_API_KEY"},ee=process.env.OMNI_DATA_DIR||process.env.PLUGIN_DATA||T.join(Ee.homedir(),".omni-agent-data"),de=T.join(ee,"keys.json"),Me=T.join(ee,"state.json"),G=[],se=!1,Y=0,J=0,M=new Map,O=new Map,Pe=[];async function $e(){await S.mkdir(ee,{recursive:!0,mode:448})}async function ce(){try{let e=await S.readFile(de,"utf8"),t=JSON.parse(e);return typeof t=="object"&&t!==null?t:{}}catch{return{}}}async function Te(e){await $e(),await S.writeFile(de,JSON.stringify(e,null,2),{encoding:"utf8",mode:384});try{await S.chmod(de,384)}catch{}}async function V(e){let n=(await ce())[e]?.trim();return n||process.env[ut[e]]?.trim()||void 0}async function Z(){let e={};for(let t of L)e[t.id]=!!await V(t.id);return e}async function I(){let e={workspace:process.cwd(),providerId:"gemini",mode:"api",model:k.gemini.defaultModel,permissionMode:"ask",customBaseUrl:k.custom.defaultBaseUrl,cliContinue:!0};try{let t=await S.readFile(Me,"utf8"),n=JSON.parse(t);return{...e,...n}}catch{return e}}async function oe(e){let n={...await I(),...e};return await $e(),await S.writeFile(Me,JSON.stringify(n,null,2),"utf8"),n}function X(e,t,n=80){let r=e?e.replace(/\r\n/g,`
`).split(`
`):[],i=t?t.replace(/\r\n/g,`
`).split(`
`):[],s=[],a=0,o=0;for(;(a<r.length||o<i.length)&&s.length<n;){if(a<r.length&&o<i.length&&r[a]===i[o]){a++,o++;continue}a<r.length&&(o>=i.length||r[a+1]===i[o])?(s.push(`- ${r[a]}`),a++):o<i.length&&(a>=r.length||r[a]===i[o+1])?(s.push(`+ ${i[o]}`),o++):(a<r.length&&(s.push(`- ${r[a]}`),a++),o<i.length&&s.length<n&&(s.push(`+ ${i[o]}`),o++))}return s.length===0?"(i\xE7erik de\u011Fi\u015Fikli\u011Fi yok)":(s.length>=n&&s.push("... [diff k\u0131salt\u0131ld\u0131]"),s.join(`
`))}var Le=[{name:"open_omni_agent",description:"OmniAgent \xE7oklu-chatbot coding agent aray\xFCz\xFCn\xFC Antigravity App i\xE7inde (yan panel veya tam sayfa) a\xE7ar. Gemini, ChatGPT, Claude, Grok, DeepSeek, OpenRouter, Ollama ve resmi abonelik CLI ara\xE7lar\u0131n\u0131 kendi kotalar\u0131yla kullan\u0131r.",inputSchema:{type:"object",properties:{workspace:{type:"string",description:"Opsiyonel aktif \xE7al\u0131\u015Fma alan\u0131 (proje klas\xF6r\xFC) yolu."}}},_meta:{ui:{resourceUri:F,visibility:["model","app"]},"com.google.antigravity/ui":{entrypoints:[{type:"global",title:"OmniAgent"},{type:"aux_pane",title:"OmniAgent",tabKey:"resourceUri"}]}}},{name:"run_chatbot_subagent",description:"ChatGPT (openai), Gemini (gemini), Claude (anthropic), Grok (grok), DeepSeek (deepseek), OpenRouter veya yerel modeli (custom) \xE7al\u0131\u015Fma alan\u0131nda alt ajan olarak \xE7al\u0131\u015Ft\u0131r\u0131r. Se\xE7ilen sa\u011Flay\u0131c\u0131n\u0131n kendi API veya abonelik CLI kotas\u0131n\u0131 kullan\u0131r.",inputSchema:{type:"object",properties:{provider:{type:"string",enum:["gemini","openai","anthropic","grok","deepseek","openrouter","custom"],description:"Kullan\u0131lacak chatbot sa\u011Flay\u0131c\u0131s\u0131."},mode:{type:"string",enum:["api","cli"],description:'"api" veya "cli" (gemini/claude/codex abonelik CLI).'},model:{type:"string",description:"Opsiyonel model ad\u0131."},task:{type:"string",description:"Alt ajan\u0131n yapaca\u011F\u0131 net g\xF6rev a\xE7\u0131klamas\u0131."},workspace:{type:"string",description:"Proje klas\xF6r\xFC yolu (bo\u015F b\u0131rak\u0131l\u0131rsa kay\u0131tl\u0131 workspace)."},access:{type:"string",enum:["readonly","edit"],description:'Salt-okunur ("readonly") veya d\xFCzenleme ("edit") izni.'}},required:["provider","task"]}},{name:"list_subagent_providers",description:"OmniAgent i\xE7inde kay\u0131tl\u0131 API anahtarlar\u0131n\u0131, desteklenen chatbot sa\u011Flay\u0131c\u0131lar\u0131n\u0131 ve kurulu resmi abonelik CLI ara\xE7lar\u0131n\u0131 listeler.",inputSchema:{type:"object",properties:{}}},{name:"omni_get_state",description:"OmniAgent UI durumunu, sa\u011Flay\u0131c\u0131 listesini ve CLI durumunu getirir.",inputSchema:{type:"object",properties:{}},_meta:{ui:{visibility:["app"]}}},{name:"omni_save_settings",description:"OmniAgent \xE7al\u0131\u015Fma alan\u0131 ve model ayarlar\u0131n\u0131 kaydeder.",inputSchema:{type:"object",properties:{workspace:{type:"string"},providerId:{type:"string"},mode:{type:"string"},model:{type:"string"},permissionMode:{type:"string"},customBaseUrl:{type:"string"},cliContinue:{type:"boolean"}}},_meta:{ui:{visibility:["app"]}}},{name:"omni_save_key",description:"Sa\u011Flay\u0131c\u0131 API anahtar\u0131n\u0131 yerel 0600 kasas\u0131na kaydeder.",inputSchema:{type:"object",properties:{providerId:{type:"string"},apiKey:{type:"string"}},required:["providerId","apiKey"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_delete_key",description:"Kay\u0131tl\u0131 API anahtar\u0131n\u0131 siler.",inputSchema:{type:"object",properties:{providerId:{type:"string"}},required:["providerId"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_list_files",description:"Se\xE7ili \xE7al\u0131\u015Fma alan\u0131ndaki dosyalar\u0131 listeler.",inputSchema:{type:"object",properties:{workspace:{type:"string"}}},_meta:{ui:{visibility:["app"]}}},{name:"omni_start_run",description:"Se\xE7ili chatbot sa\u011Flay\u0131c\u0131s\u0131 ile arka planda coding agent veya CLI turu ba\u015Flat\u0131r.",inputSchema:{type:"object",properties:{prompt:{type:"string"},workspace:{type:"string"},providerId:{type:"string"},mode:{type:"string"},model:{type:"string"},permissionMode:{type:"string"},attachedFiles:{type:"array",items:{type:"string"}},cliContinue:{type:"boolean"}},required:["prompt"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_poll_run",description:"\xC7al\u0131\u015Fan OmniAgent turundan canl\u0131 olaylar\u0131 (metin, ara\xE7, onay, diff) al\u0131r.",inputSchema:{type:"object",properties:{runId:{type:"string"}},required:["runId"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_approve_tool",description:"Onay bekleyen dosya/terminal ara\xE7 \xE7a\u011Fr\u0131s\u0131n\u0131 onaylar veya reddeder.",inputSchema:{type:"object",properties:{runId:{type:"string"},approvalId:{type:"string"},approved:{type:"boolean"}},required:["runId","approvalId","approved"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_stop_run",description:"\xC7al\u0131\u015Fan OmniAgent turunu durdurur.",inputSchema:{type:"object",properties:{runId:{type:"string"}},required:["runId"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_new_chat",description:"OmniAgent sohbet ge\xE7mi\u015Fini temizler.",inputSchema:{type:"object",properties:{}},_meta:{ui:{visibility:["app"]}}},{name:"omni_revert_checkpoint",description:"Bir turda de\u011Fi\u015Ftirilen veya olu\u015Fturulan dosyalar\u0131 geri al\u0131r.",inputSchema:{type:"object",properties:{checkpointId:{type:"string"},workspace:{type:"string"}},required:["checkpointId"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_apply_code_block",description:"Sohbetteki bir kod blo\u011Funu belirtilen \xE7al\u0131\u015Fma alan\u0131 dosyas\u0131na uygular.",inputSchema:{type:"object",properties:{workspace:{type:"string"},relativePath:{type:"string"},code:{type:"string"}},required:["relativePath","code"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_web_bridge_pack",description:"Se\xE7ili dosyalar\u0131 Web Chatbot i\xE7in kopyalanabilir ba\u011Flam promptu olarak paketler.",inputSchema:{type:"object",properties:{workspace:{type:"string"},attachedFiles:{type:"array",items:{type:"string"}},task:{type:"string"}},required:["task"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_web_bridge_parse",description:"Web chatbot yan\u0131t\u0131n\u0131 ayr\u0131\u015Ft\u0131r\u0131r, uyar\u0131lar\u0131 ve diff \xF6nizlemelerini d\xF6nd\xFCr\xFCr.",inputSchema:{type:"object",properties:{workspace:{type:"string"},rawResponse:{type:"string"}},required:["rawResponse"]},_meta:{ui:{visibility:["app"]}}},{name:"omni_web_bridge_apply",description:"Ayr\u0131\u015Ft\u0131r\u0131lm\u0131\u015F Web K\xF6pr\xFCs\xFC de\u011Fi\u015Fikliklerini \xE7al\u0131\u015Fma alan\u0131na uygular.",inputSchema:{type:"object",properties:{workspace:{type:"string"},indices:{type:"array",items:{type:"number"}}},required:["indices"]},_meta:{ui:{visibility:["app"]}}}];function w(e,t){return{content:[{type:"text",text:e}],...t?{structuredContent:t}:{}}}async function Re(){let[e,t,n]=await Promise.all([I(),Z(),re()]);return{settings:e,providers:L,apiKeyStatus:t,cliStatuses:n,dataDir:ee,totalInputTokens:Y,totalOutputTokens:J}}async function gt(e,t){switch(e){case"open_omni_agent":{typeof t.workspace=="string"&&t.workspace.trim()&&await oe({workspace:t.workspace.trim()});let n=await Re();return w(`OmniAgent haz\u0131r (\xC7al\u0131\u015Fma alan\u0131: ${n.settings.workspace}, Sa\u011Flay\u0131c\u0131: ${n.settings.providerId}, Mod: ${n.settings.mode}).`,n)}case"list_subagent_providers":{let[n,r]=await Promise.all([Z(),re()]),i=L.map(s=>{let a=r.find(o=>o.providerId===s.id);return{id:s.id,name:s.name,defaultModel:s.defaultModel,apiKeyConfigured:!!n[s.id],cliBinary:a?.binary??null,cliInstalled:a?.installed??!1}});return w(JSON.stringify({providers:i},null,2),{providers:i})}case"run_chatbot_subagent":{let n=await I(),r=String(t.provider??"gemini");if(!k[r])throw new Error(`Ge\xE7ersiz sa\u011Flay\u0131c\u0131: ${r}`);let i=String(t.mode??"api"),s=String(t.task??"").trim(),a=String(t.workspace??n.workspace).trim()||process.cwd(),o=k[r],l=String(t.model??"").trim()||o.defaultModel,c=String(t.access??"readonly");if(!s)throw new Error('"task" parametresi zorunludur.');if(i==="cli"){let b=c==="edit"?"auto":"ask",A=[],R=await ie({providerId:r,prompt:s,model:l,cwd:a,permissionMode:b,onChunk:te=>A.push(te)});if(R.exitCode!==0&&!R.stdout.trim())throw new Error(`CLI \xE7\u0131k\u0131\u015F kodu ${R.exitCode}: ${R.stderr}`);return w(A.join("")||R.stdout)}let d=await V(r),p=r==="custom"?n.customBaseUrl:void 0,m=new AbortController,u=[],f=[],h=c==="edit"?E:U;await H({providerId:r,model:l,apiKey:d,baseUrl:p,workspaceRoot:a,permissionMode:c==="edit"?"turbo":"ask",maxSteps:12,history:[{role:"user",content:s}],signal:m.signal,depth:1,allowedTools:h,subagentRole:`${o.shortName} Alt Ajan\u0131`,callbacks:{onStatus:()=>{},onAssistantText:b=>u.push(b),onToolCallStart:()=>{},onToolCallResult:(b,A)=>{A.changedFile&&f.push(A.changedFile.relativePath)},onUsage:()=>{},requestApproval:async()=>c==="edit"}});let y=`${f.length>0?`D\xFCzenlenen dosyalar: ${Array.from(new Set(f)).join(", ")}

`:""}${u.join(`

`)||"(Alt ajan tamamland\u0131.)"}`;return w(y,{providerId:r,model:l,changedFiles:f})}case"omni_get_state":{let n=await Re();return w("OK",n)}case"omni_save_settings":{let n={};typeof t.workspace=="string"&&t.workspace.trim()&&(n.workspace=t.workspace.trim()),typeof t.providerId=="string"&&k[t.providerId]&&(n.providerId=t.providerId),typeof t.mode=="string"&&(n.mode=t.mode),typeof t.model=="string"&&t.model.trim()&&(n.model=t.model.trim()),typeof t.permissionMode=="string"&&(n.permissionMode=t.permissionMode),typeof t.customBaseUrl=="string"&&t.customBaseUrl.trim()&&(n.customBaseUrl=t.customBaseUrl.trim()),typeof t.cliContinue=="boolean"&&(n.cliContinue=t.cliContinue);let r=await oe(n);return w("Ayarlar kaydedildi.",{settings:r})}case"omni_save_key":{let n=String(t.providerId??""),r=String(t.apiKey??"").trim();if(!k[n]||!r)throw new Error("Ge\xE7erli sa\u011Flay\u0131c\u0131 ve API anahtar\u0131 gerekli.");let i=await ce();i[n]=r,await Te(i);let s=await Z();return w("API anahtar\u0131 yerel kasaya kaydedildi.",{apiKeyStatus:s})}case"omni_delete_key":{let n=String(t.providerId??""),r=await ce();delete r[n],await Te(r);let i=await Z();return w("API anahtar\u0131 silindi.",{apiKeyStatus:i})}case"omni_list_files":{let n=await I(),r=String(t.workspace??n.workspace).trim()||process.cwd(),i=await N(r,"list_files",{max_depth:3}),s=i.ok?i.output.split(`
`).map(a=>a.trim()).filter(a=>a&&!a.endsWith("/")&&a!=="(klas\xF6r bo\u015F)"):[];return w(i.output,{files:s,workspace:r})}case"omni_new_chat":{for(let[,n]of M)n.abort.abort();return M.clear(),G=[],se=!1,Y=0,J=0,w("Sohbet temizlendi.",{ok:!0})}case"omni_start_run":{let n=await I(),r=String(t.prompt??"").trim(),i=String(t.workspace??n.workspace).trim()||process.cwd(),s=t.providerId||n.providerId,a=t.mode||n.mode,o=String(t.model??n.model).trim()||k[s].defaultModel,l=t.permissionMode||n.permissionMode,c=Array.isArray(t.attachedFiles)?t.attachedFiles:[],d=typeof t.cliContinue=="boolean"?t.cliContinue:n.cliContinue;if(!r)throw new Error("Bo\u015F prompt g\xF6nderilemez.");await oe({workspace:i,providerId:s,mode:a,model:o,permissionMode:l,cliContinue:d});let p=r;if(c.length>0){let h=[];for(let g of c)try{let y=x(i,g),b=await S.readFile(y,"utf8");h.push(`--- Ekli Dosya: ${g} ---
${b.slice(0,12e3)}`)}catch{}h.length>0&&(p=`${r}

${h.join(`

`)}`)}let m=`run_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,u={id:m,abort:new AbortController,events:[],done:!1,pendingApprovals:new Map};M.set(m,u);let f=(h,g)=>{u.events.push({kind:h,payload:g})};return(async()=>{try{if(a==="cli"){f("status",{text:`${k[s].cli?.displayName??s} \xE7al\u0131\u015F\u0131yor...`});let g=await ie({providerId:s,prompt:p,model:o,cwd:i,permissionMode:l,continueSession:d&&se,signal:u.abort.signal,onChunk:y=>f("stream",{chunk:y})});se=!0,g.exitCode!==0&&!g.stdout.trim()&&f("error",{content:`CLI \xE7\u0131k\u0131\u015F kodu ${g.exitCode}:
${g.stderr||"(\xE7\u0131kt\u0131 yok)"}`}),f("status",{text:"Tamamland\u0131 (Abonelik CLI)"})}else{let h=await V(s),g=[];if(G.push({role:"user",content:p}),G=await H({providerId:s,model:o,apiKey:h,baseUrl:s==="custom"?n.customBaseUrl:void 0,workspaceRoot:i,permissionMode:l,maxSteps:20,history:G,signal:u.abort.signal,resolveProviderCredentials:async y=>({apiKey:await V(y),baseUrl:y==="custom"?n.customBaseUrl:void 0}),callbacks:{onStatus:y=>f("status",{text:y}),onAssistantText:y=>f("assistant",{content:y}),onToolCallStart:y=>f("toolStart",{toolCall:y}),onToolCallResult:(y,b)=>{let A="";b.changedFile&&(g.push(b.changedFile),A=X(b.changedFile.beforeContent,b.changedFile.afterContent)),f("toolResult",{toolCall:y,ok:b.ok,output:b.output,changedPath:b.changedFile?.relativePath,diffPreview:A})},onSubagentEvent:y=>f("subagent",{event:y}),onUsage:y=>{Y+=y.inputTokens,J+=y.outputTokens,f("usage",{inputTokens:Y,outputTokens:J})},requestApproval:async({toolCall:y,preview:b})=>{let A=`appr_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,R=b?X(b.beforeContent,b.afterContent):"";return f("toolApproval",{approvalId:A,toolCall:y,diffPreview:R,relativePath:b?.relativePath}),new Promise(te=>{u.pendingApprovals.set(A,te)})}}}),g.length>0){let y=`cp_${Date.now()}`,b=Array.from(new Set(g.map(A=>A.relativePath)));O.set(y,{id:y,label:`Tur (${b.length} dosya)`,files:g}),f("checkpoint",{checkpointId:y,fileCount:b.length,files:b})}f("status",{text:"Haz\u0131r"})}}catch(h){let g=h instanceof Error?h.message:String(h);f("error",{content:g}),f("status",{text:"Hata olu\u015Ftu"})}finally{u.done=!0,f("done",{})}})(),w(`Tur ba\u015Flat\u0131ld\u0131: ${m}`,{runId:m})}case"omni_poll_run":{let n=String(t.runId??""),r=M.get(n);if(!r)return w("Tur bulunamad\u0131.",{events:[],done:!0});let i=r.events.splice(0,r.events.length),s=r.done;return s&&M.delete(n),w("OK",{events:i,done:s})}case"omni_approve_tool":{let n=String(t.runId??""),r=String(t.approvalId??""),i=!!t.approved,s=M.get(n),a=s?.pendingApprovals.get(r);return a&&(s?.pendingApprovals.delete(r),a(i)),w(i?"Onayland\u0131":"Reddedildi",{ok:!0})}case"omni_stop_run":{let n=String(t.runId??""),r=M.get(n);if(r){r.abort.abort();for(let[,i]of r.pendingApprovals)i(!1);r.pendingApprovals.clear()}return w("Durduruldu",{ok:!0})}case"omni_revert_checkpoint":{let n=await I(),r=String(t.workspace??n.workspace).trim()||process.cwd(),i=String(t.checkpointId??""),s=O.get(i);if(!s)throw new Error("Geri alma kayd\u0131 bulunamad\u0131.");let a=await ve(r,s.files);return O.delete(i),w(`Geri al\u0131nd\u0131: ${a.join(", ")}`,{reverted:a})}case"omni_apply_code_block":{let n=await I(),r=String(t.workspace??n.workspace).trim()||process.cwd(),i=String(t.relativePath??"").trim(),s=String(t.code??"");if(!i)throw new Error("Hedef dosya yolu gerekli.");let a=x(r,i),o=T.relative(r,a).replace(/\\/g,"/"),l=!0,c="";try{c=await S.readFile(a,"utf8")}catch{l=!1}await S.mkdir(T.dirname(a),{recursive:!0}),await S.writeFile(a,s,"utf8");let d=`cp_code_${Date.now()}`;return O.set(d,{id:d,label:o,files:[{relativePath:o,existedBefore:l,beforeContent:c,afterContent:s}]}),w(`${o} dosyas\u0131na yaz\u0131ld\u0131.`,{checkpointId:d,relativePath:o,fileCount:1,files:[o]})}case"omni_web_bridge_pack":{let n=await I(),r=String(t.workspace??n.workspace).trim()||process.cwd(),i=Array.isArray(t.attachedFiles)?t.attachedFiles:[],s=String(t.task??"").trim(),a=await we(r,i,s||"Bu dosyalar\u0131 incele.");return w("Ba\u011Flam paketlendi.",{packedPrompt:a,fileCount:i.length})}case"omni_web_bridge_parse":{let n=await I(),r=String(t.workspace??n.workspace).trim()||process.cwd(),i=String(t.rawResponse??""),s=await xe(r,i),a=[];for(let o of s){let l=x(r,o.relativePath),c="";try{c=await S.readFile(l,"utf8")}catch{c=""}a.push({...o,diffPreview:X(c,o.content)})}return Pe=a,w(`${a.length} dosya de\u011Fi\u015Fikli\u011Fi bulundu.`,{patches:a.map(o=>({relativePath:o.relativePath,action:o.action,mode:o.mode,warnings:o.warnings,diffPreview:o.diffPreview}))})}case"omni_web_bridge_apply":{let n=await I(),r=String(t.workspace??n.workspace).trim()||process.cwd(),s=(Array.isArray(t.indices)?t.indices:[]).map(l=>Pe[l]).filter(l=>!!l),a=await Ce(r,s),o=null;return a.length>0&&(o=`cp_bridge_${Date.now()}`,O.set(o,{id:o,label:"Web K\xF6pr\xFC",files:a})),w(`${a.length} dosya uyguland\u0131.`,{appliedCount:a.length,checkpointId:o})}default:throw new Error(`Bilinmeyen ara\xE7: ${e}`)}}function $(e,t){e!==void 0&&process.stdout.write(JSON.stringify({jsonrpc:"2.0",id:e,result:t})+`
`)}function Q(e,t,n){e!==void 0&&process.stdout.write(JSON.stringify({jsonrpc:"2.0",id:e,error:{code:t,message:n}})+`
`)}async function mt(e){try{switch(e.method){case"initialize":$(e.id,{protocolVersion:"2024-11-05",capabilities:{tools:{},resources:{}},serverInfo:{name:"omni-agent-studio",version:"1.0.0"}});break;case"notifications/initialized":case"notifications/cancelled":break;case"ping":$(e.id,{});break;case"tools/list":$(e.id,{tools:Le});break;case"resources/list":$(e.id,{resources:[{uri:F,name:"OmniAgent Studio",description:"Multi-chatbot coding agent workspace inside Google Antigravity App.",mimeType:le,_meta:{ui:{csp:{}}}}]});break;case"resources/read":{let t=String(e.params?.uri??"");if(t!==F){Q(e.id,-32602,`Bilinmeyen UI kayna\u011F\u0131: ${t}`);return}$(e.id,{contents:[{uri:F,mimeType:le,text:_e(),_meta:{ui:{csp:{}}}}]});break}case"tools/call":{let t=e.params??{},n=String(t.name??""),r=typeof t.arguments=="object"&&t.arguments!==null?t.arguments:{},i=await gt(n,r);$(e.id,i);break}default:e.id!==void 0&&Q(e.id,-32601,`Desteklenmeyen metot: ${e.method}`)}}catch(t){let n=t instanceof Error?t.message:String(t);e.method==="tools/call"?$(e.id,{isError:!0,content:[{type:"text",text:n}]}):Q(e.id,-32e3,n)}}function ze(){Be.createInterface({input:process.stdin,crlfDelay:1/0}).on("line",t=>{let n=t.trim();if(n)try{let r=JSON.parse(n);mt(r)}catch{Q(null,-32700,"Ge\xE7ersiz JSON-RPC iste\u011Fi")}})}require.main===module&&ze();0&&(module.exports={MCP_APP_MIME_TYPE,MCP_APP_TOOLS,UI_RESOURCE_URI,computeSimpleDiff,startMcpAppServer});
