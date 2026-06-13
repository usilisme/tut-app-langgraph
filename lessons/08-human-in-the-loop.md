# Module 08 — Human-in-the-Loop 🎯 CORE

```mermaid
flowchart LR
    A["run graph"] --> B["node calls<br/>interrupt(...)"]
    B -.->|paused,<br/>state saved| H["human reviews<br/>& answers"]
    H -->|Command(resume=answer)| C["node continues"]
    C --> E((END))
```

Sometimes an agent shouldn't act alone — it should **pause and ask a human** before doing
something important (spending money, sending an email, deleting data). LangGraph makes this a
first-class feature with `interrupt`. This is the last 🎯 CORE concept, and it's what makes
agents *safe* to deploy.

## The idea

Inside a node, call `interrupt(payload)`. The graph **freezes** right there, saves its state
(this is why you need a checkpointer — Module 07), and hands control back to your program with
the payload. Your app shows the human the question, gets an answer, then **resumes** the graph —
which picks up *exactly* where it stopped, with the human's answer as `interrupt`'s return value.

```
run graph ─▶ ... ─▶ node calls interrupt({...})  ⏸  PAUSED (state saved)
                                                    │
                          your app asks a human ◀───┘
                                                    │
resume with Command(resume=answer) ─▶ node continues, interrupt() returns `answer`
```

## The two halves

**1. Pause** — inside a node:

```python
decision = interrupt({"question": f"Approve payment of ${amount}?"})
# execution stops here on the first run; `decision` is filled in on resume
```

When you `invoke`, the result contains a special `__interrupt__` field instead of a final
answer — that's your signal that a human is needed.

**2. Resume** — call the graph again on the **same thread**, passing a `Command`:

```python
graph.invoke(Command(resume="yes"), config)   # "yes" becomes interrupt()'s return value
```

Because the checkpointer saved everything, the node resumes mid-function — no re-running from
the top.

## Why a checkpointer is required

The pause might last seconds or days (waiting on a human). LangGraph can't hold the program in
memory that whole time, so it **persists** the paused state to the checkpointer and restores it
on resume. No checkpointer → nowhere to save → `interrupt` can't work.

## Where you'll use this

- **Approval gates:** confirm before a payment, deployment, or destructive action.
- **Editing:** let a human correct the agent's draft before it's sent.
- **Disambiguation:** the agent asks a clarifying question and waits.

This pattern is the difference between a fun demo and an agent you'd trust with real actions.

## Run it

```bash
python python/08_human_in_the_loop.py
npm --prefix typescript run ex 08_humanInTheLoop
```

The demo runs the graph, hits the interrupt, prints the question, then resumes with a simulated
"yes".

## Try it yourself

- Resume with `"no"` and confirm the status becomes `denied`.
- Read the real human's answer from the keyboard (`input()` / `readline`) instead of hardcoding.

➡️ Next: [Module 09 — Streaming](09-streaming.md) (first 🚀 ADVANCED module)
