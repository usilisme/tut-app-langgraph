# Module 12 — Capstone: Research Assistant 🏆 PROJECT

```mermaid
flowchart LR
    U["you"] --> A["ReAct agent"]
    A --> Q{"need info?"}
    Q -->|yes| T["web_search<br/>/ calculator"]
    T --> A
    Q -->|no| R["streamed answer"]
    A <-->|remembers| CP[("checkpointer")]
```

You now know the whole 🎯 CORE toolkit plus the key 🚀 ADVANCED patterns. This capstone ties
them into one program — the kind of thing you'd actually ship.

## What we build

A **personal research assistant** that:

- **uses tools** (Module 05/06) — a web search + a safe calculator,
- **runs as a ReAct agent** (Module 06) — `create_react_agent`,
- **remembers the conversation** (Module 07) — a checkpointer + a `thread_id`,
- **streams its progress** (Module 09) — so you watch it think.

That's four modules composed into one ~60-line agent. This is the payoff of the 80/20 path:
the *same handful of pieces* assemble into real applications.

## Architecture

```
You ─▶ ReAct agent ──(needs info?)──▶ web_search / calculator ──┐
        ▲   │                                                    │
        │   └──────────── remembers via checkpointer ◀──────────┘
        └─ streams tokens & steps back to you
```

There's no new LangGraph concept here — just assembly. If you can read this file end to end and
understand *why* each piece is there, you've reached the "mastery" bar this course set out for.

## The tools

- **`web_search`** — queries DuckDuckGo's keyless Instant Answer API using only the standard
  library (Python `urllib`) / built-in `fetch` (Node). No API key, no extra packages. If you're
  offline (e.g. local Ollama with no internet), it degrades gracefully and the agent answers
  from its own knowledge.
- **`calculator`** — evaluates arithmetic safely (no `eval`), so the agent does exact math.

## Memory + streaming together

We pick a `thread_id`, then stream each turn. The first turn researches a topic; the second
turn ("summarize that in 3 bullets") relies on memory to know what "that" means. Watch the
agent reuse context without you repeating it.

## Run it

```bash
python python/12_capstone.py
npm --prefix typescript run ex 12_capstone
```

## Make it your own (graduation challenges)

1. **Add a tool:** e.g. `get_current_time`, or a `save_to_file` note-taker.
2. **Add human-in-the-loop** (Module 08): require approval before the agent runs `web_search`.
3. **Go multi-agent** (Module 11): a `researcher` agent that gathers facts and a `writer` agent
   that drafts the summary, coordinated by a supervisor.
4. **Make it interactive:** replace the scripted questions with a `while` loop reading from the
   keyboard, keeping the same `thread_id` for a real chat session.

## Where to go next

- The official docs: <https://langchain-ai.github.io/langgraph/>
- Prebuilt `langgraph-supervisor` and `langgraph-swarm` for multi-agent.
- Swap `MemorySaver` for `SqliteSaver`/`PostgresSaver` to persist memory in production.
- **LangGraph Platform** for deploying graphs as APIs.

🎓 **You did it.** You can now build stateful, tool-using, memory-equipped, human-supervised AI
agents in both Python and TypeScript. That's the 20% that powers 80% of real LangGraph work.
