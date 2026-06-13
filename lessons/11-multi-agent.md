# Module 11 — Multi-Agent Systems 🚀 ADVANCED

```mermaid
flowchart TD
    U["user request"] --> S{"supervisor<br/>which specialist?"}
    S -->|math| M["math_agent<br/>(ReAct + math tools)"]
    S -->|weather| W["weather_agent<br/>(ReAct + weather tool)"]
    M --> E((END))
    W --> E
```

One agent with 20 tools gets confused. A better pattern: several **specialist agents**, each
focused, with a **supervisor** that routes each request to the right specialist. This is the
foundation of serious agent systems — and it's just the pieces you already know, composed.

## The supervisor pattern

```
                    ┌──▶ math_agent ──┐
user ─▶ supervisor ─┤                 ├─▶ answer
                    └──▶ weather_agent┘
```

- **Specialists** (`math_agent`, `weather_agent`) — each is a ReAct agent (Module 06) with only
  the tools it needs. Focused = reliable.
- **Supervisor** — looks at the request and decides *who* should handle it. It's a node that
  asks the LLM "which specialist?", then a **conditional edge** (Module 03) routes there.

That's the entire idea: **a router node + conditional edges + sub-agents.** Everything you
learned earlier, stacked.

## Why split agents at all?

- **Focus:** fewer tools per agent → fewer wrong tool choices.
- **Maintainability:** add a new specialist without touching the others.
- **Specialized prompts:** each agent gets a persona tuned to its job.

## How the routing decision is made

The supervisor asks the LLM to pick a label (here: `"math"` or `"weather"`). We keep the
decision in a state key (`next`) and route on it:

```python
builder.add_conditional_edges("supervisor", lambda s: s["next"],
                              {"math": "math", "weather": "weather"})
```

> **Going further:** real supervisor systems often loop — supervisor → worker → *back to
> supervisor* → another worker → … until the supervisor decides it's done. That's the same
> loop pattern from Module 03/05, just with agents as the nodes. LangGraph also ships a prebuilt
> `langgraph-supervisor` package that builds this for you once you understand the manual version.

## Run it

```bash
python python/11_multi_agent.py
npm --prefix typescript run ex 11_multiAgent
```

Ask a math question and a weather question; watch the supervisor route each correctly.

## Try it yourself

- Add a third specialist (e.g. a `joke_agent`) and a new route.
- Make the supervisor loop: after a worker answers, return to the supervisor to decide whether
  another specialist is needed before ending.

➡️ Next: [Module 12 — Capstone Project](12-capstone.md)
