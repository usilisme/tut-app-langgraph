"""
Module 05 — Tools & ToolNode  🎯 CORE

Build the agent loop BY HAND so you understand it:
  call_model → (tool calls?) → tools → call_model → ... → END

Run:  python 05_tools.py
"""

from langgraph.graph import StateGraph, START, END, MessagesState
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage
from llm_config import get_chat_model


# A tool is a function + a docstring the LLM reads to decide when to use it.
@tool
def multiply(a: int, b: int) -> int:
    """Multiply two integers and return the product."""
    return a * b


@tool
def add(a: int, b: int) -> int:
    """Add two integers and return the sum."""
    return a + b


tools = [multiply, add]

# Bind the tools so the model KNOWS they exist and can request them.
model = get_chat_model().bind_tools(tools)


def call_model(state: MessagesState) -> dict:
    # The model may answer in text, OR reply with tool calls.
    return {"messages": [model.invoke(state["messages"])]}


builder = StateGraph(MessagesState)
builder.add_node("call_model", call_model)
builder.add_node("tools", ToolNode(tools))  # prebuilt: runs whatever tools were requested

builder.add_edge(START, "call_model")

# tools_condition is a prebuilt router: "tool calls present? → 'tools', else → END".
builder.add_conditional_edges("call_model", tools_condition)

# After running tools, loop back so the model can use the results.
builder.add_edge("tools", "call_model")

graph = builder.compile()


def main():
    result = graph.invoke(
        {"messages": [HumanMessage(content="What is 6 times 7, then add 10?")]}
    )
    # Print the whole flow: human → ai(tool_call) → tool → ai(tool_call) → tool → ai(answer)
    for m in result["messages"]:
        m.pretty_print()


if __name__ == "__main__":
    main()
