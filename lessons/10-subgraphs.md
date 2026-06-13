# Module 10 — Subgraphs 🚀 ADVANCED

```mermaid
flowchart LR
    S((START)) --> R["receive"]
    subgraph SG["preprocess (a compiled subgraph)"]
        direction LR
        C["clean"] --> L["label"]
    end
    R --> SG --> E((END))
```

As graphs grow, you'll want to **reuse** and **organize** them. A **subgraph** is a compiled
graph used as a single **node** inside a bigger graph. Same idea as calling a function from
another function.

## Why subgraphs

- **Reuse:** build a "summarize document" graph once, drop it into many parents.
- **Encapsulation:** hide a complex multi-step process behind one node.
- **Teams:** different people own different subgraphs.
- **Multi-agent:** each agent is often its own subgraph (Module 11 builds on this).

## How it works

A compiled graph *is* a runnable, and nodes are just runnables — so a compiled graph can be a
node:

```python
sub = sub_builder.compile()          # a normal compiled graph
parent_builder.add_node("step", sub) # use it as one node in the parent
```

## State sharing: the one rule to remember

When parent and subgraph **share state keys**, those keys flow in and out automatically. The
subgraph reads the shared keys on entry and its updates merge back into the parent on exit — as
if it were any other node.

If their schemas *don't* share keys, you wrap the subgraph in a small function node that
**transforms** the parent state into the subgraph's input and back. Shared-keys is the common,
simplest case and the one we demo.

```
Parent:  START ─▶ receive ─▶ [ subgraph: clean ─▶ label ] ─▶ END
                              (shares the `text` key)
```

## Run it

```bash
python python/10_subgraphs.py
npm --prefix typescript run ex 10_subgraphs
```

The subgraph cleans text (trim + lowercase) and labels it; the parent calls it as one step.

## Try it yourself

- Add a second use of the same subgraph later in the parent — instant reuse.
- Stream the parent with `subgraphs=True` (Python) to see inside the subgraph's steps.

➡️ Next: [Module 11 — Multi-Agent Systems](11-multi-agent.md)
