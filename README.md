# LangGraph: From Beginner to Mastery 🧠

A hands-on course that teaches you to build **stateful, multi-step AI agents** with
[LangGraph](https://langchain-ai.github.io/langgraph/) — in **both Python and TypeScript**.

> **Who is this for?** Anyone 16+ who can read a little code and wants to build real AI
> agents. No machine-learning math required. If you've written a `for` loop, you're ready.

---

## 🎯 The 80/20 Philosophy

LangGraph has a *lot* of surface area. But in practice, **~20% of its components show up in
~80% of real projects.** This course is built around that core. Every module is tagged:

| Tag | Meaning |
|-----|---------|
| 🎯 **CORE** | The essential 20%. Master these and you can build most real agents. |
| 🚀 **ADVANCED** | The other 80% of features — powerful, used less often. Learn after the core. |

If you only have a weekend, do the 🎯 CORE modules (01–08). That's the Pareto payload.

---

## 🗺️ Course Map

| # | Module | Tag | What you'll build |
|---|--------|-----|-------------------|
| 00 | [Setup & Provider Config](lessons/00-setup.md) | 🎯 CORE | Wire up Anthropic / OpenAI / LM Studio / Ollama |
| 01 | [Your First Graph](lessons/01-first-graph.md) | 🎯 CORE | Nodes, edges, START/END, compile & run |
| 02 | [State & Reducers](lessons/02-state-and-reducers.md) | 🎯 CORE | How data flows through a graph |
| 03 | [Conditional Edges & Routing](lessons/03-conditional-edges.md) | 🎯 CORE | Branching logic & loops |
| 04 | [A Real Chatbot](lessons/04-chatbot.md) | 🎯 CORE | Messages + an LLM node |
| 05 | [Tools & ToolNode](lessons/05-tools.md) | 🎯 CORE | Give your agent abilities |
| 06 | [The Prebuilt ReAct Agent](lessons/06-react-agent.md) | 🎯 CORE | `create_react_agent` — the 1-liner agent |
| 07 | [Memory & Checkpointing](lessons/07-memory.md) | 🎯 CORE | Persistent, multi-turn conversations |
| 08 | [Human-in-the-Loop](lessons/08-human-in-the-loop.md) | 🎯 CORE | Pause for approval with `interrupt` |
| 09 | [Streaming](lessons/09-streaming.md) | 🚀 ADVANCED | Token & step streaming for UX |
| 10 | [Subgraphs](lessons/10-subgraphs.md) | 🚀 ADVANCED | Compose graphs inside graphs |
| 11 | [Multi-Agent Systems](lessons/11-multi-agent.md) | 🚀 ADVANCED | Supervisor orchestrating workers |
| 12 | [Capstone: Research Assistant](lessons/12-capstone.md) | 🏆 PROJECT | Tie it all together |

---

## 📂 Repository Layout

```
tut-langgraphs/
├── README.md            ← you are here
├── SETUP.md             ← detailed environment setup (all 4 providers)
├── lessons/             ← language-agnostic explanations (read these first)
│   ├── 00-setup.md … 12-capstone.md
├── site/                ← interactive HTML companion (diagrams + code + quizzes)
│   └── index.html       ← double-click to open
├── python/              ← runnable Python deliverables
│   ├── llm_config.py    ← the provider-agnostic switch
│   ├── 00_setup_check.py … 12_capstone.py
│   └── requirements.txt
└── typescript/          ← runnable TypeScript deliverables (mirrors Python)
    ├── src/llmConfig.ts ← the provider-agnostic switch
    ├── src/00_setupCheck.ts … 12_capstone.ts
    └── package.json
```

Each lesson in `lessons/` explains the concept once, then points you to the matching file in
**both** `python/` and `typescript/`. The two implementations are intentionally line-for-line
similar so you can learn the *idea* in one language and recognize it in the other.

---

## 💻 Interactive Companion Site

Prefer learning in the browser? Open **[`site/index.html`](site/index.html)** — just
double-click it. It's a self-contained app (no server, no build) with, for every module:

- the **Mermaid diagram**,
- the **key ideas**,
- **tabbed Python / TypeScript** code with syntax highlighting,
- a short **quiz** that tracks your progress (saved in your browser).

> Diagrams and highlighting load from a CDN, so the site looks best with an internet
> connection; the content still works offline (diagrams fall back to text).

```bash
# macOS
open site/index.html
# Linux
xdg-open site/index.html
# Windows
start site/index.html
```

## 🚀 Quick Start

1. **Read [`SETUP.md`](SETUP.md)** and configure at least one LLM provider.
2. Pick your language:
   - **Python** → see [`python/README.md`](python/README.md)
   - **TypeScript** → see [`typescript/README.md`](typescript/README.md)
3. Run the setup check, then work through modules `00 → 12` in order.

```bash
# Python
cd python && python 00_setup_check.py

# TypeScript
cd typescript && npm run ex 00_setupCheck
```

---

## 🧩 How to Study

- **Read the lesson** (`lessons/NN-*.md`) for the mental model.
- **Run the code** and read the comments — they're written to be read top-to-bottom.
- **Do the "Try it yourself" challenge** at the end of each lesson.
- Don't rush. Each 🎯 CORE concept compounds into the next.

Happy building. By module 12 you'll have built an agent that plans, uses tools, remembers,
and asks for your approval — the same architecture behind production AI assistants.
