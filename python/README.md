# Python Track 🐍

Runnable Python deliverables for the LangGraph course. Read the matching lesson in
[`../lessons/`](../lessons/) first, then run the file here.

## Setup

```bash
cd python
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then edit .env — see ../SETUP.md
python 00_setup_check.py
```

## Files

| File | Lesson | Tag |
|------|--------|-----|
| `llm_config.py` | The provider switch (imported everywhere) | 🎯 CORE |
| `00_setup_check.py` | Verify your provider works | 🎯 CORE |
| `01_first_graph.py` | Nodes, edges, START/END | 🎯 CORE |
| `02_state_and_reducers.py` | State & reducers | 🎯 CORE |
| `03_conditional_edges.py` | Branching & loops | 🎯 CORE |
| `04_chatbot.py` | Messages + LLM node | 🎯 CORE |
| `05_tools.py` | Tools & ToolNode | 🎯 CORE |
| `06_react_agent.py` | `create_react_agent` | 🎯 CORE |
| `07_memory.py` | Checkpointing & threads | 🎯 CORE |
| `08_human_in_the_loop.py` | `interrupt` for approval | 🎯 CORE |
| `09_streaming.py` | Stream modes | 🚀 ADVANCED |
| `10_subgraphs.py` | Graphs within graphs | 🚀 ADVANCED |
| `11_multi_agent.py` | Supervisor + workers | 🚀 ADVANCED |
| `12_capstone.py` | Research assistant | 🏆 PROJECT |

## Run any file

```bash
python 01_first_graph.py
```
