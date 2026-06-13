"""
Module 10 — Subgraphs  🚀 ADVANCED

A compiled graph can be used as a NODE inside another graph. Shared state keys flow
in and out automatically.

Run:  python 10_subgraphs.py
"""

from typing import TypedDict
from langgraph.graph import StateGraph, START, END


class State(TypedDict):
    text: str
    result: str


# ---- The SUBGRAPH: clean text, then label it. ----
def clean(state: State) -> dict:
    return {"text": state["text"].strip().lower()}


def label(state: State) -> dict:
    return {"result": f"cleaned → '{state['text']}'"}


subgraph = (
    StateGraph(State)
    .add_node("clean", clean)
    .add_node("label", label)
    .add_edge(START, "clean")
    .add_edge("clean", "label")
    .add_edge("label", END)
    .compile()
)


# ---- The PARENT graph uses the subgraph as a single node. ----
def receive(state: State) -> dict:
    print("Parent received:", repr(state["text"]))
    return {}


parent = (
    StateGraph(State)
    .add_node("receive", receive)
    .add_node("preprocess", subgraph)  # ← the compiled subgraph IS a node
    .add_edge(START, "receive")
    .add_edge("receive", "preprocess")
    .add_edge("preprocess", END)
    .compile()
)


def main():
    out = parent.invoke({"text": "   Hello LangGraph   ", "result": ""})
    print("Final result:", out["result"])


if __name__ == "__main__":
    main()
