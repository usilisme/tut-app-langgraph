# Module 05 — Tools & ToolNode 🎯 CORE

```mermaid
flowchart LR
    S((START)) --> M["call_model"]
    M --> Q{"tool calls?"}
    Q -->|yes| T["ToolNode<br/>runs the tools"]
    T --> M
    Q -->|no| E((END))
```

An LLM alone can only produce text. **Tools** give it *abilities* — do math, search the web,
query a database, call an API. This module builds the **agent loop by hand** so you understand
exactly what `create_react_agent` (Module 06) does for you. This is the most important module
for understanding agents.

## What is a tool?

A tool is just a normal function plus a **description** the LLM can read. You write the
function; the LLM decides *when* to call it and *with what arguments*.

```python
@tool
def multiply(a: int, b: int) -> int:
    """Multiply two numbers."""   # ← the LLM reads THIS to know what the tool does
    return a * b
```

The docstring and type hints aren't decoration — they're the tool's "API docs" for the model.
Write them clearly. (In TypeScript you provide a `zod` schema + description instead.)

## Tool calling: how the LLM "uses" a tool

1. You **bind** tools to the model: `model.bind_tools([multiply, add])`.
2. When you invoke it, the model may reply not with text but with a **tool call** — a
   structured request like `multiply(a=6, b=7)`.
3. *Your code* runs the actual function and feeds the result back as a `tool` message.
4. The model sees the result and continues (maybe answering, maybe calling another tool).

The LLM never runs code itself. It only *asks*. You (the graph) execute and report back.

## The agent loop = a conditional edge

Here's the whole architecture, and it's just Module 03's conditional edge:

```
START ──▶ call_model ──▶ (did it ask for a tool?)
              ▲                 │ yes              │ no
              │                 ▼                  ▼
              └────────────── tools              END
```

- **`call_model`** node: invokes the tool-bound LLM.
- **`tools_condition`**: a prebuilt router — "if the last message has tool calls → go to
  `tools`, else → END." (This is just a ready-made version of your Module 03 router.)
- **`ToolNode`**: a prebuilt node that reads the tool calls, runs the matching functions, and
  returns their results as `tool` messages.
- The edge `tools → call_model` loops back so the model can use the results.

That loop — *think, act, observe, repeat* — **is** what people mean by "an agent."

## Two prebuilts that save you work

- **`ToolNode(tools)`** — executes whatever tools the LLM asked for. You don't write the
  dispatch logic.
- **`tools_condition`** — the router that checks "are there tool calls?" You don't write it.

## Run it

```bash
python python/05_tools.py
npm --prefix typescript run ex 05_tools
```

Ask `"What is 6 times 7, then add 10?"` and watch it call `multiply`, then `add`, then answer.

> ⚠️ **Local models:** tool calling requires a tool-capable model. With Ollama/LM Studio,
> use a model whose card mentions tool/function calling (e.g. `qwen2.5`).

## Try it yourself

- Add a `subtract` tool and ask a question that needs it.
- Print each message in the final state to see the human → ai(tool_call) → tool → ai flow.

➡️ Next: [Module 06 — The Prebuilt ReAct Agent](06-react-agent.md)
