# Module 01 — Your First Graph 🎯 CORE

**This is the single most important module.** Everything else is a variation on what you learn
here. Read it slowly.

```mermaid
flowchart LR
    S((START)) --> U["to_upper"] --> C["count_words"] --> E((END))
```

## The big idea

LangGraph models your program as a **graph**: a set of **nodes** (steps that do work)
connected by **edges** (arrows that say "go here next"). A shared **state** object travels
through the graph; each node reads it and returns updates.

```
START ──▶ to_upper ──▶ count_words ──▶ END
```

Think of it like an assembly line. The product (state) moves down the line. Each station
(node) modifies it. `START` and `END` are special built-in markers for where the line begins
and ends.

## The five things you must know

1. **State** — a typed dictionary describing the data that flows through the graph.
2. **Node** — a function `state -> partial update`. It returns *only the keys it changed*.
3. **Edge** — a connection. `add_edge(A, B)` means "after A, run B."
4. **`START` / `END`** — entry and exit points.
5. **Compile** — `builder.compile()` turns your blueprint into a runnable `graph`. Then
   `graph.invoke(initial_state)` runs it.

## The pattern (memorize this rhythm)

```
1. define State            (what data flows)
2. write node functions    (state -> {changed keys})
3. builder = StateGraph(State)
4. add_node(name, fn)      (register each step)
5. add_edge(...)           (wire them up, including START and END)
6. graph = builder.compile()
7. graph.invoke({...})     (run it)
```

You will repeat this rhythm in *every* graph you ever build. The later modules just add more
interesting nodes and edges.

## Why a graph instead of plain functions?

You could call `count_words(to_upper(text))` directly. But graphs give you superpowers we'll
unlock later: **branching** (Module 03), **loops**, **memory** (Module 07), **pausing for a
human** (Module 08), and **streaming** (Module 09). The graph structure is what makes all of
that possible without rewriting your logic.

## Key detail: nodes return *partial* updates

A node returns a dict with only the keys it wants to change. LangGraph merges that into the
state for you. `to_upper` returns `{"text": ...}` and leaves `word_count` untouched.

## Run it

```bash
python python/01_first_graph.py
npm --prefix typescript run ex 01_firstGraph
```

## Try it yourself

- Add a third node `reverse_text` between `to_upper` and `count_words`.
- Add a key `char_count` to the state and a node that fills it.

➡️ Next: [Module 02 — State & Reducers](02-state-and-reducers.md)
