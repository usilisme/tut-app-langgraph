# Module 00 — Setup & Provider Config 🎯 CORE

```mermaid
flowchart LR
    A[".env<br/>LLM_PROVIDER"] --> B{"get_chat_model()"}
    B -->|anthropic| C["ChatAnthropic"]
    B -->|openai| D["ChatOpenAI"]
    B -->|lmstudio| E["ChatOpenAI<br/>@ localhost"]
    B -->|ollama| F["ChatOllama"]
    C --> G["your graph"]
    D --> G
    E --> G
    F --> G
```

**Goal:** get a working environment and confirm an LLM responds.

Full instructions live in [`../SETUP.md`](../SETUP.md). The short version:

1. Pick a provider (Anthropic, OpenAI, LM Studio, or Ollama).
2. Copy `.env.example` → `.env` and set `LLM_PROVIDER` + that provider's keys/URLs.
3. Install dependencies.
4. Run the setup check.

```bash
# Python
cd python && python 00_setup_check.py

# TypeScript
cd typescript && npm run setup
```

## What the setup check teaches

It's the *smallest possible* LangChain program: build a chat model, send it a message, print
the reply. Crucially, it builds the model through our **`get_chat_model()` / `getChatModel()`**
helper — the same helper every later lesson uses. If this works, every lesson can talk to your
chosen brain.

```
get_chat_model()          → a chat model object
model.invoke("hello")     → a message back from the LLM
```

This is *not* LangGraph yet — it's the LLM layer LangGraph sits on top of. We confirm it works
in isolation so that when graphs misbehave later, you know it isn't the model connection.

> **Mental model:** LangGraph orchestrates *steps*. The LLM is just one tool a step can call.
> Get the tool working first.

## Try it yourself

- Change `LLM_PROVIDER` in `.env` to a second provider and run the check again. Same code,
  different brain — that's the payoff of the config layer.
- Lower/raise `temperature` in the call and watch the reply's creativity change.

➡️ Next: [Module 01 — Your First Graph](01-first-graph.md)
