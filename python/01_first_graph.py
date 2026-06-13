"""
Module 01 — Your First Graph  🎯 CORE

A 2-step pipeline:  START → to_upper → count_words → END
Learn the universal rhythm: define State, write nodes, wire edges, compile, invoke.

Run:  python 01_first_graph.py
"""

from typing import TypedDict
from langgraph.graph import StateGraph, START, END


# 1) STATE — the data that flows through the graph.
#    A TypedDict just documents which keys exist and their types.
class State(TypedDict):
    text: str
    word_count: int


# 2) NODES — each is `state -> partial update`. Return ONLY the keys you changed.
def to_upper(state: State) -> dict:
    return {"text": state["text"].upper()}


def count_words(state: State) -> dict:
    return {"word_count": len(state["text"].split())}


# 3) BUILD the graph blueprint.
builder = StateGraph(State)

# 4) Register nodes (name, function).
builder.add_node("to_upper", to_upper)
builder.add_node("count_words", count_words)

# 5) Wire edges, including the special START and END markers.
builder.add_edge(START, "to_upper")
builder.add_edge("to_upper", "count_words")
builder.add_edge("count_words", END)

# 6) COMPILE into a runnable graph.
graph = builder.compile()


def main():
    # 7) INVOKE with an initial state. We only provide `text`; the graph fills the rest.
    result = graph.invoke({"text": "learning langgraph is fun"})
    print("Final state:", result)
    # → {'text': 'LEARNING LANGGRAPH IS FUN', 'word_count': 4}


if __name__ == "__main__":
    main()
