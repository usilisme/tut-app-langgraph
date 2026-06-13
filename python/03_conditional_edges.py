"""
Module 03 — Conditional Edges & Routing  🎯 CORE

A router function decides where to go next. Here we build a LOOP:
increment a counter, then either loop back or exit once it reaches 3.

Run:  python 03_conditional_edges.py
"""

from typing import TypedDict
from langgraph.graph import StateGraph, START, END


class State(TypedDict):
    count: int


def increment(state: State) -> dict:
    new_count = state["count"] + 1
    print(f"  increment → count is now {new_count}")
    return {"count": new_count}


# A ROUTER returns a string telling the graph where to go next.
def route(state: State) -> str:
    if state["count"] < 3:
        return "loop"   # keep going
    return "exit"       # we're done


builder = StateGraph(State)
builder.add_node("increment", increment)
builder.add_edge(START, "increment")

# After "increment", call route() and follow the mapping.
# "loop" points BACK to "increment" — that's how loops are made.
builder.add_conditional_edges("increment", route, {"loop": "increment", "exit": END})

graph = builder.compile()


def main():
    result = graph.invoke({"count": 0})
    print("Final count:", result["count"])  # 3


if __name__ == "__main__":
    main()
