# Module 09 — Streaming 🚀 ADVANCED

```mermaid
flowchart TD
    G["graph.stream(stream_mode=...)"] --> U["'updates'<br/>change after each node"]
    G --> V["'values'<br/>full state each step"]
    G --> M["'messages'<br/>LLM text token-by-token"]
```

`invoke` waits for the *entire* run to finish before returning. For a good UX you usually want
to show progress **as it happens** — the "typing…" effect, or "🔍 searching… ✅ done." That's
streaming. Use `stream` instead of `invoke`.

## Three stream modes (the 80/20 of streaming)

`graph.stream(input, config, stream_mode=...)` — the mode decides *what* you get:

| Mode | You receive | Use it for |
|------|-------------|------------|
| `"updates"` | the state change after **each node** | progress logs ("ran tools", "called model") |
| `"values"` | the **full state** after each step | debugging / live state inspection |
| `"messages"` | LLM output **token by token** | the ChatGPT-style typing effect |

`"updates"` and `"messages"` are the two you'll reach for most.

## `updates` — see each step

```python
for chunk in agent.stream(input, stream_mode="updates"):
    print(chunk)   # e.g. {'agent': {...}} then {'tools': {...}}
```

Each chunk is `{node_name: its_output}`. Great for a status feed.

## `messages` — token by token

```python
for token, metadata in agent.stream(input, stream_mode="messages"):
    print(token.content, end="", flush=True)
```

You get small chunks of the LLM's text as they're generated — wire this to a UI for the live
typewriter effect.

> **Tip:** `stream` takes the same input and config as `invoke` (including `thread_id` for
> memory). It's a drop-in upgrade — nothing else about your graph changes.

## Run it

```bash
python python/09_streaming.py
npm --prefix typescript run ex 09_streaming
```

The demo streams a ReAct agent in `updates` mode (watch the steps) and `messages` mode (watch
the text appear).

## Try it yourself

- Switch the first loop to `stream_mode="values"` and observe the full state each step.
- Combine modes by passing a list: `stream_mode=["updates", "messages"]`.

➡️ Next: [Module 10 — Subgraphs](10-subgraphs.md)
