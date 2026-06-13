"""
Module 02 — State & Reducers  🎯 CORE

Reducers let nodes ACCUMULATE into a key instead of overwriting it.
Here, two nodes each append to `logs`, while `counter` (no reducer) is overwritten.

Run:  python 02_state_and_reducers.py
"""

import operator
from typing import TypedDict, Annotated
from langgraph.graph import StateGraph, START, END


class State(TypedDict):
    # `operator.add` on two lists means "concatenate" → this key ACCUMULATES.
    logs: Annotated[list[str], operator.add]
    # No reducer → last write wins (overwrite).
    counter: int


def step_one(state: State) -> dict:
    # We return a list; the reducer appends it to whatever logs already exist.
    return {"logs": ["step_one ran"], "counter": 1}


def step_two(state: State) -> dict:
    return {"logs": ["step_two ran"], "counter": 2}


graph = (
    StateGraph(State)
    .add_node("step_one", step_one)
    .add_node("step_two", step_two)
    .add_edge(START, "step_one")
    .add_edge("step_one", "step_two")
    .add_edge("step_two", END)
    .compile()
)


def main():
    result = graph.invoke({"logs": [], "counter": 0})
    print("logs   :", result["logs"])     # ['step_one ran', 'step_two ran']  ← accumulated
    print("counter:", result["counter"])  # 2  ← overwritten (last write wins)


if __name__ == "__main__":
    main()
