# Module 07 — Memory & Checkpointing 🎯 CORE

```mermaid
sequenceDiagram
    participant U as You
    participant G as Graph
    participant C as Checkpointer
    U->>G: invoke(msg, thread_id=1)
    G->>C: load saved state for thread 1
    C-->>G: prior messages
    G->>G: run node(s)
    G->>C: save new state
    G-->>U: reply
```

Our chatbot in Module 04 forgot everything between calls. This module fixes that with **two
small additions** — and it's one of LangGraph's biggest superpowers.

## The problem

Each `invoke` starts from the state you pass in. Call the bot twice and the second call has no
idea what happened in the first. Real assistants need to *remember*.

## The solution: a checkpointer + a thread id

1. **Checkpointer** — a place to save state after every step. Add it at compile time:
   `compile(checkpointer=MemorySaver())`.
2. **Thread id** — which conversation this is. Pass it per call in `config`:
   `{"configurable": {"thread_id": "user-123"}}`.

With these, LangGraph automatically:

- **loads** the saved state for that thread before the run,
- **runs** your graph,
- **saves** the new state after.

So you only send the *new* message each turn; the history is restored for you.

```python
graph = builder.compile(checkpointer=MemorySaver())
config = {"configurable": {"thread_id": "1"}}

graph.invoke({"messages": [HumanMessage("Hi, I'm Sam.")]}, config)
graph.invoke({"messages": [HumanMessage("What's my name?")]}, config)  # → "Sam"
```

## Threads = separate conversations

The `thread_id` is the magic. Same id → same memory. Different id → a fresh, independent
conversation. This is exactly how a real app keeps each user's (or each chat tab's) history
separate — one `thread_id` per conversation.

## Checkpointers come in tiers

- **`MemorySaver`** — in-memory, perfect for learning and tests. Gone when the program exits.
- **`SqliteSaver` / `PostgresSaver`** — persist to a real database so memory survives restarts.
  Same interface; you just swap the saver. (You won't need these to learn — but know they exist
  for production.)

## Why checkpointing is core (it unlocks more than memory)

Saving state after each step also enables:

- **Human-in-the-loop** (Module 08) — pause, wait for a human, resume from the exact spot.
- **Time travel / debugging** — inspect or rewind to any past checkpoint.
- **Fault tolerance** — resume a long run after a crash.

A checkpointer is required for all of these. It's not just "chat history" — it's durable
execution.

## Run it

```bash
python python/07_memory.py
npm --prefix typescript run ex 07_memory
```

The demo shows thread "1" remembering a name, and thread "2" not knowing it.

## Try it yourself

- Add a third turn on thread "1" referencing something from turn one.
- Inspect saved state with `graph.get_state(config)` / `graph.getState(config)`.

➡️ Next: [Module 08 — Human-in-the-Loop](08-human-in-the-loop.md)
