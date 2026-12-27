---
name: omni-agent
description: >-
  Open the OmniAgent multi-chatbot coding agent workspace or delegate coding,
  review, and research tasks to external chatbots (Gemini, ChatGPT, Claude,
  Grok, DeepSeek, OpenRouter, Ollama, or official subscription CLIs) using
  their own separate quotas.
---

# OmniAgent Workflow

When the user invokes `/omni-agent` or asks to use an external chatbot (Gemini, ChatGPT, Claude, Grok, DeepSeek, OpenRouter, Ollama, or official CLIs like `gemini`, `claude`, `codex`):

1. **Opening the Interactive App (0 Antigravity quota for subsequent turns):**
   - Call `open_omni_agent` from the `omni-agent_studio` MCP server so the interactive OmniAgent workspace opens in the Antigravity App side panel.
   - Remind the user they can also open OmniAgent full-width anytime from **Plugins → OmniAgent** in the left sidebar (which talks directly to the local MCP server without consuming Antigravity quota).

2. **Delegating a Subagent Task Directly:**
   - First check available configured providers and installed CLIs with `list_subagent_providers` if unsure what is configured.
   - Call `run_chatbot_subagent` with:
     - `provider`: `gemini`, `openai`, `anthropic`, `grok`, `deepseek`, `openrouter`, or `custom`
     - `mode`: `"cli"` (for official subscription CLIs: `gemini`, `claude`, `codex`) or `"api"` (for API keys / Ollama)
     - `access`: `"readonly"` for code review/research or `"edit"` when the user explicitly asks the external agent to modify files
     - `workspace`: the active workspace path
     - `task`: clear, self-contained instructions
   - Summarize the subagent's report and any modified files cleanly for the user.
