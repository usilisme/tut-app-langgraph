# Module 04 — A Real Chatbot 🎯 CORE

```mermaid
flowchart LR
    S((START)) --> C["chatbot<br/>model.invoke(messages)"] --> E((END))
```

Time to put an LLM *inside* a graph. This module connects everything: state (Module 02), nodes
(Module 01), and the `add_messages` reducer. The result is a working chatbot in ~10 lines.

## Messages: the universal currency of chat

LLMs think in **messages**. A conversation is a list of them, each with a **role**:

- `human` — what the user said
- `ai` — what the model replied
- `system` — instructions that shape the model's behavior (a "persona")
- `tool` — output from a tool the model called (Module 05)

So our chatbot's state is just a growing **list of messages**.

## `MessagesState` / `MessagesAnnotation` — the shortcut you'll always use

You *could* declare `messages: Annotated[list, add_messages]` by hand. But it's so common that
LangGraph ships a prebuilt state for it:

- **Python:** `MessagesState` (a TypedDict with one key, `messages`, using `add_messages`).
- **TypeScript:** `MessagesAnnotation` (same idea).

`add_messages` is the reducer from Module 02, specialized for messages: it **appends** new
messages to the conversation (and is smart about updating ones with the same id).

## The whole chatbot

One node. It feeds the current message list to the LLM and returns the reply. The reducer
appends that reply to the conversation automatically.

```python
def chatbot(state):
    reply = model.invoke(state["messages"])   # the LLM reads the whole history
    return {"messages": [reply]}              # add_messages appends it
```

That's it. `START → chatbot → END`.

## "Where's the memory?"

Right now, each `invoke` is independent — the bot only knows the messages *you* pass in that
call. To make it remember across separate calls, you pass the *whole* history each time (we do
this in the demo), **or** you add a checkpointer so LangGraph remembers for you. That upgrade
is Module 07 — and it's tiny. For now, notice how `add_messages` keeps the transcript growing
*within* a run.

## Run it

```bash
python python/04_chatbot.py
npm --prefix typescript run ex 04_chatbot
```

## Try it yourself

- Add a `system` message at the start: `"You are a pirate. Answer in pirate slang."`
- Pass two human turns in one `messages` list and watch both get answered in context.

➡️ Next: [Module 05 — Tools & ToolNode](05-tools.md)
