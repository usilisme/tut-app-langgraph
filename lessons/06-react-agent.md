# Module 06 — The Prebuilt ReAct Agent 🎯 CORE

```mermaid
flowchart LR
    S((START)) --> A["create_react_agent<br/>model + ToolNode + router + loop"] --> E((END))
```

In Module 05 you built the agent loop by hand. Now meet the function that does all of it for
you in **one line**. This is the single most-used entry point in LangGraph.

## `create_react_agent` — the whole of Module 05, prebuilt

```python
from langgraph.prebuilt import create_react_agent
agent = create_react_agent(model, tools=[...])
```

That one call builds the *exact* graph you wired by hand: a model node, a `ToolNode`, the
`tools_condition` router, and the loop back. It returns a compiled graph you `invoke` like any
other.

"ReAct" = **Rea**son + **Act**: the model reasons about what to do, acts by calling a tool,
observes the result, and repeats until it can answer. It's the default agent pattern in the
industry.

## When to use it (almost always)

Reach for `create_react_agent` whenever you want "an LLM that can use tools." That covers the
vast majority of agent use cases. Build a graph by hand (Module 05's style) only when you need
custom control flow the prebuilt doesn't offer.

> **80/20 in one sentence:** Modules 01–05 teach you *how it works*; `create_react_agent` is
> what you'll actually type 80% of the time. Knowing both means you can use the shortcut *and*
> debug it when it misbehaves.

## Useful options

- **`prompt`** — a system message / persona applied to every turn.
- **`checkpointer`** — add memory (Module 07) so the agent remembers across calls.
- It returns a normal compiled graph, so `stream`, `invoke`, and config all work the same.

```python
agent = create_react_agent(
    model,
    tools=[get_weather],
    prompt="You are a concise weather assistant.",
)
```

## The shape of the result

`agent.invoke({"messages": [...]})` returns `{"messages": [...]}` containing the full
transcript — human turn, the AI's tool calls, the tool outputs, and the final answer. The last
message is the answer.

## Run it

```bash
python python/06_react_agent.py
npm --prefix typescript run ex 06_reactAgent
```

## Try it yourself

- Add a second tool (e.g. a fake `get_time(city)`), then ask a question needing both.
- Compare this file's length to `05_tools` — same behavior, far less code.

➡️ Next: [Module 07 — Memory & Checkpointing](07-memory.md)
