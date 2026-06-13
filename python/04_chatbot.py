"""
Module 04 — A Real Chatbot  🎯 CORE

An LLM inside a graph. State is a list of messages; `MessagesState` + `add_messages` handle
appending for us. One node calls the model.

Run:  python 04_chatbot.py
"""

from langgraph.graph import StateGraph, START, END, MessagesState
from langchain_core.messages import SystemMessage, HumanMessage
from llm_config import get_chat_model

# Build the model once (via our provider switch) and reuse it.
model = get_chat_model(temperature=0.7)


# MessagesState is a prebuilt TypedDict: { "messages": Annotated[list, add_messages] }.
def chatbot(state: MessagesState) -> dict:
    # The model reads the ENTIRE conversation so far and returns the next reply.
    reply = model.invoke(state["messages"])
    # Returning it under "messages" appends it (thanks to add_messages).
    return {"messages": [reply]}


graph = (
    StateGraph(MessagesState)
    .add_node("chatbot", chatbot)
    .add_edge(START, "chatbot")
    .add_edge("chatbot", END)
    .compile()
)


def main():
    # A system message sets the persona; a human message asks something.
    initial = {
        "messages": [
            SystemMessage(content="You are a friendly assistant. Keep answers short."),
            HumanMessage(content="What is LangGraph in one sentence?"),
        ]
    }
    result = graph.invoke(initial)

    # The state now holds the full transcript. The last message is the AI's reply.
    print("AI:", result["messages"][-1].content)


if __name__ == "__main__":
    main()
