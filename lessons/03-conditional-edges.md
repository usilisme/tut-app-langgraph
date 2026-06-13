# Module 03 — Conditional Edges & Routing 🎯 CORE

```mermaid
flowchart LR
    S((START)) --> I["increment"]
    I --> Q{"route<br/>count < 3?"}
    Q -->|loop| I
    Q -->|exit| E((END))
```

So far our graphs ran in a straight line. Real programs need **decisions** ("if the answer is
good, finish; otherwise try again") and **loops**. That's what **conditional edges** give you —
and they're the secret behind how agents "think in a loop" (Module 06).

## Normal edge vs conditional edge

- **Normal edge:** `add_edge("A", "B")` — *always* go A → B.
- **Conditional edge:** `add_conditional_edges("A", router_fn)` — after A, call `router_fn(state)`
  and go wherever it says.

A **router function** takes the state and returns a **string** naming the next node (or `END`).

```
                ┌─ "loop" ──▶ increment  (back up!)
increment ──▶ route
                └─ "exit" ──▶ END
```

## The router function

```python
def route(state) -> str:
    if state["count"] < 3:
        return "loop"   # one of the keys in the mapping below
    return "exit"
```

You wire it with a **mapping** from the router's return values to node names:

```python
builder.add_conditional_edges("increment", route, {"loop": "increment", "exit": END})
```

The mapping is optional (you can return node names directly), but naming the *intents*
("loop", "exit") and mapping them to destinations keeps graphs readable.

## Loops come for free

Notice `"loop": "increment"` points **back** to a node we already visited. That's a loop!
LangGraph happily lets edges point backward. This is exactly how an agent repeats
"think → act → observe" until it's done.

> ⚠️ **Always have an exit.** A router that never returns the exit branch loops forever.
> LangGraph has a `recursion_limit` (default 25 steps) that stops runaway loops with an error —
> a safety net, not a substitute for correct exit logic.

## Why this is core

Three of the most important patterns in LangGraph are *just* conditional edges:

1. **Agent loop:** "did the LLM ask to use a tool? → run tools, else → finish." (Module 06)
2. **Validation/retry:** "is the output valid? → finish, else → regenerate."
3. **Routing/triage:** "is this a billing question? → billing node, else → support node."

Master conditional edges and you've unlocked agent behavior.

## Run it

```bash
python python/03_conditional_edges.py
npm --prefix typescript run ex 03_conditionalEdges
```

## Try it yourself

- Change the threshold from 3 to 5.
- Add a second condition: if `count` is even, route to a `log_even` node before looping.

➡️ Next: [Module 04 — A Real Chatbot](04-chatbot.md)
