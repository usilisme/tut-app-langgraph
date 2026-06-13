# Setup & Provider Configuration 🎯 CORE

This course is **provider-agnostic**. Every code example calls a single helper —
`get_chat_model()` (Python) / `getChatModel()` (TypeScript) — that returns a chat model from
whichever provider you configured. Switch providers by changing **one environment variable**,
not your code.

Supported providers:

| Provider | Cost | Internet needed | Best for |
|----------|------|-----------------|----------|
| **Anthropic** (Claude) | Paid API | Yes | Best quality, recommended |
| **OpenAI** (GPT) | Paid API | Yes | Most common in tutorials |
| **LM Studio** | Free | No (local) | Running models on your own machine via a GUI |
| **Ollama** | Free | No (local) | Running models locally via CLI |

You only need **one** provider to do the whole course. Pick whichever fits your budget/hardware.

---

## 1. Choose & Prepare a Provider

### Option A — Anthropic (Claude) ⭐ recommended

1. Create a key at <https://console.anthropic.com/>.
2. You'll use a current model id like `claude-sonnet-4-6` (great default) or
   `claude-opus-4-8` (most capable). Claude Haiku (`claude-haiku-4-5`) is the cheap/fast tier.

### Option B — OpenAI

1. Create a key at <https://platform.openai.com/>.
2. Use a model id like `gpt-4o` or `gpt-4o-mini`.

### Option C — LM Studio (free, local, GUI)

1. Download <https://lmstudio.ai/> and install it.
2. In the app, search for and download a tool-capable model (e.g. a recent
   `Qwen2.5-7B-Instruct` or `Llama-3.1-8B-Instruct`).
3. Go to the **Local Server** tab (the `</>` icon) and click **Start Server**.
4. It exposes an **OpenAI-compatible** API at `http://localhost:1234/v1`. No key needed.

> ⚠️ For modules 05+ (tools/agents) you need a model that supports **function/tool calling**.
> Pick a model whose card mentions "tools" or "function calling".

### Option D — Ollama (free, local, CLI)

1. Install from <https://ollama.com/>.
2. Pull a tool-capable model:
   ```bash
   ollama pull qwen2.5        # solid all-rounder with tool support
   # or: ollama pull llama3.1
   ```
3. Ollama runs a server at `http://localhost:11434` automatically.

---

## 2. Configure Environment Variables

Both `python/` and `typescript/` ship a `.env.example`. Copy it to `.env` and fill in the
section for your chosen provider.

```bash
# in python/  (and again in typescript/)
cp .env.example .env
```

`.env` is the **one place** you choose a provider. The key variable is `LLM_PROVIDER`:

```ini
# Pick ONE: anthropic | openai | lmstudio | ollama
LLM_PROVIDER=anthropic

# --- Anthropic ---
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-4-6

# --- OpenAI ---
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini

# --- LM Studio (local, OpenAI-compatible) ---
LMSTUDIO_BASE_URL=http://localhost:1234/v1
LMSTUDIO_MODEL=local-model           # any string LM Studio shows for the loaded model

# --- Ollama (local) ---
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5
```

To switch providers later, change `LLM_PROVIDER=` and (if local) make sure the server is running.

---

## 3. Install Dependencies

### Python (3.10+)

```bash
cd python
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### TypeScript (Node 18+)

```bash
cd typescript
npm install
```

---

## 4. Verify Everything Works

```bash
# Python
cd python && python 00_setup_check.py

# TypeScript
cd typescript && npm run ex 00_setupCheck
```

You should see the model reply to "Say hello in 5 words." If you get an auth error, re-check
your key. If you get a connection error with a local provider, make sure its server is running.

---

## How the "magic switch" works

Both languages implement the same tiny factory. Pseudocode:

```
read LLM_PROVIDER from environment
match it:
  anthropic → ChatAnthropic(model = ANTHROPIC_MODEL)
  openai    → ChatOpenAI(model = OPENAI_MODEL)
  lmstudio  → ChatOpenAI(model = LMSTUDIO_MODEL, base_url = LMSTUDIO_BASE_URL, api_key = "not-needed")
  ollama    → ChatOllama(model = OLLAMA_MODEL, base_url = OLLAMA_BASE_URL)
```

LM Studio reuses the OpenAI client because it speaks the OpenAI API dialect — we just point it
at `localhost`. This is a common, powerful trick: many local servers are "OpenAI-compatible."

You never call these constructors directly in the lessons — you always call the factory. That's
the whole point: **your agent code doesn't care which brain it's using.**
