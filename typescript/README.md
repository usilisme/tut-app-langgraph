# TypeScript Track 🟦

Runnable TypeScript deliverables for the LangGraph course. Read the matching lesson in
[`../lessons/`](../lessons/) first, then run the file here.

## Setup

```bash
cd typescript
npm install
cp .env.example .env          # then edit .env — see ../SETUP.md
npm run ex 00_setupCheck
```

We run files with [`tsx`](https://github.com/privatenumber/tsx) (no build step). Each lesson
file exports a `main()` function; the `npm run ex <name>` script imports and calls it.

## Files (in `src/`)

| File | Lesson | Tag |
|------|--------|-----|
| `llmConfig.ts` | The provider switch (imported everywhere) | 🎯 CORE |
| `00_setupCheck.ts` | Verify your provider works | 🎯 CORE |
| `01_firstGraph.ts` | Nodes, edges, START/END | 🎯 CORE |
| `02_stateAndReducers.ts` | State & reducers | 🎯 CORE |
| `03_conditionalEdges.ts` | Branching & loops | 🎯 CORE |
| `04_chatbot.ts` | Messages + LLM node | 🎯 CORE |
| `05_tools.ts` | Tools & ToolNode | 🎯 CORE |
| `06_reactAgent.ts` | `createReactAgent` | 🎯 CORE |
| `07_memory.ts` | Checkpointing & threads | 🎯 CORE |
| `08_humanInTheLoop.ts` | `interrupt` for approval | 🎯 CORE |
| `09_streaming.ts` | Stream modes | 🚀 ADVANCED |
| `10_subgraphs.ts` | Graphs within graphs | 🚀 ADVANCED |
| `11_multiAgent.ts` | Supervisor + workers | 🚀 ADVANCED |
| `12_capstone.ts` | Research assistant | 🏆 PROJECT |

## Run any file

```bash
npm run ex 01_firstGraph
```
