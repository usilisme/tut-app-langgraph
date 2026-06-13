"""
Module 07 — Memory & Checkpointing  🎯 CORE

Add a checkpointer + a thread_id and the graph remembers across calls.
Same thread_id → same memory. Different thread_id → fresh conversation.

Run:  python 07_memory.py
"""

from langgraph.graph import StateGraph, START, END, MessagesState
from langgraph.checkpoint.memory import MemorySaver
from langchain_core.messages import HumanMessage
from llm_config import get_chat_model

model = get_chat_model()


def chatbot(state: MessagesState) -> dict:
    return {"messages": [model.invoke(state["messages"])]}


builder = StateGraph(MessagesState)
builder.add_node("chatbot", chatbot)
builder.add_edge(START, "chatbot")
builder.add_edge("chatbot", END)

# The ONLY change vs Module 04: pass a checkpointer at compile time.
graph = builder.compile(checkpointer=MemorySaver())


def say(text: str, thread_id: str) -> str:
    config = {"configurable": {"thread_id": thread_id}}
    # We send ONLY the new message; prior history is restored from the checkpoint.
    result = graph.invoke({"messages": [HumanMessage(content=text)]}, config)
    return result["messages"][-1].content


def main():
    print("— Thread 1 —")
    print("AI:", say("Hi, my name is Sam.", thread_id="1"))
    print("AI:", say("What's my name?", thread_id="1"))  # remembers → "Sam"

    print("\n— Thread 2 (separate memory) —")
    print("AI:", say("What's my name?", thread_id="2"))  # has no idea


if __name__ == "__main__":
    main()
