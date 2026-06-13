# Module 02 — State & Reducers 🎯 CORE

```mermaid
flowchart TD
    A["step_one returns<br/>logs: ['a']"] --> R{{"reducer<br/>old + new"}}
    B["step_two returns<br/>logs: ['b']"] --> R
    R --> S["logs = ['a', 'b']<br/>(both kept!)"]
```

In Module 01, each node *overwrote* state keys. But what if two nodes both want to *add* to a
list — like appending log lines or chat messages? That's what **reducers** are for. This is the
concept that makes LangGraph's state model click.

## The default: last write wins

By default, when a node returns `{"counter": 5}`, it **replaces** whatever `counter` was. If
two nodes write the same key, the later one wins. Simple, but lossy.

## A reducer: combine instead of replace

A **reducer** is a function `(old_value, new_value) -> merged_value` attached to a state key.
Instead of overwriting, LangGraph runs your reducer to *merge* the update in.

The most common reducer is "append to a list":

```
reducer(old_list, new_items) = old_list + new_items
```

Now if node A returns `{"logs": ["a"]}` and node B returns `{"logs": ["b"]}`, the final
`logs` is `["a", "b"]` — both kept, in order.

## How you declare it

- **Python:** `Annotated[list, reducer_fn]`. For appending lists, `operator.add` works.
- **TypeScript:** pass `{ reducer, default }` to `Annotation<T>(...)`.

```python
from typing import Annotated
import operator
logs: Annotated[list[str], operator.add]   # accumulates
counter: int                               # last write wins
```

```ts
logs: Annotation<string[]>({ reducer: (a, b) => a.concat(b), default: () => [] }),
counter: Annotation<number>,   // last write wins
```

## Why this is THE core concept

The single most-used reducer in all of LangGraph is **`add_messages`** — it appends chat
messages to a conversation. Every chatbot and agent you build (Modules 04–12) relies on it.
`add_messages` is just a smarter list-append reducer that also handles message IDs and updates.
Once you understand "a reducer merges updates," `add_messages` is obvious.

## Bonus: parallel nodes need reducers

If two nodes run *at the same time* (a fan-out), they may both write the same key in one step.
Without a reducer, that's a conflict. With a reducer, LangGraph merges both writes cleanly.
Reducers are what make safe parallelism possible.

## Run it

```bash
python python/02_state_and_reducers.py
npm --prefix typescript run ex 02_stateAndReducers
```

## Try it yourself

- Remove the reducer from `logs` and re-run. Watch the list stop accumulating.
- Add a `Annotated[int, operator.add]` key that sums numbers across nodes.

➡️ Next: [Module 03 — Conditional Edges & Routing](03-conditional-edges.md)
