"""
Module 08 — Human-in-the-Loop  🎯 CORE

interrupt() pauses the graph and saves its state; Command(resume=...) continues it.
A checkpointer is REQUIRED (that's where the paused state lives).

Run:  python 08_human_in_the_loop.py
"""

from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver
from langgraph.types import interrupt, Command


class State(TypedDict):
    amount: int
    status: str


def request_approval(state: State) -> dict:
    # Execution PAUSES here on the first run. The dict is handed to your app.
    # On resume, interrupt(...) returns whatever you pass to Command(resume=...).
    decision = interrupt({"question": f"Approve payment of ${state['amount']}? (yes/no)"})
    return {"status": "approved" if decision == "yes" else "denied"}


builder = StateGraph(State)
builder.add_node("request_approval", request_approval)
builder.add_edge(START, "request_approval")
builder.add_edge("request_approval", END)

# A checkpointer is mandatory for interrupt/resume.
graph = builder.compile(checkpointer=MemorySaver())


def main():
    config = {"configurable": {"thread_id": "payment-1"}}

    # First run: hits the interrupt and comes back WITHOUT finishing.
    result = graph.invoke({"amount": 100, "status": "pending"}, config)
    interrupts = result.get("__interrupt__")
    print("⏸  Paused. The agent is asking:")
    print("   ", interrupts[0].value["question"])

    # --- A human would answer here. We simulate "yes". ---
    human_answer = "yes"
    print(f"👤 Human answers: {human_answer}")

    # Resume the SAME thread; "yes" becomes interrupt()'s return value.
    final = graph.invoke(Command(resume=human_answer), config)
    print("✅ Final status:", final["status"])


if __name__ == "__main__":
    main()
