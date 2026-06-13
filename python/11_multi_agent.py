"""
Module 11 — Multi-Agent Systems  🚀 ADVANCED

A supervisor routes each request to a specialist ReAct agent.
Composition of everything: react agents + a router node + conditional edges.

Run:  python 11_multi_agent.py
"""

from langgraph.graph import StateGraph, START, END, MessagesState
from langgraph.prebuilt import create_react_agent
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage, SystemMessage
from llm_config import get_chat_model

model = get_chat_model()


# ---- Tools for the specialists ----
@tool
def add(a: int, b: int) -> int:
    """Add two integers."""
    return a + b


@tool
def multiply(a: int, b: int) -> int:
    """Multiply two integers."""
    return a * b


@tool
def get_weather(city: str) -> str:
    """Get the current weather for a city."""
    return {"paris": "18°C cloudy", "tokyo": "26°C sunny"}.get(city.lower(), "20°C clear")


# ---- Two specialist ReAct agents (Module 06) ----
math_agent = create_react_agent(model, tools=[add, multiply], prompt="You are a math expert.")
weather_agent = create_react_agent(model, tools=[get_weather], prompt="You report weather.")


# State = messages + which specialist is "next".
class State(MessagesState):
    next: str


def supervisor(state: State) -> dict:
    """Ask the LLM which specialist should handle the latest user message."""
    user_text = state["messages"][-1].content
    decision = model.invoke(
        [
            SystemMessage(
                content="Route the user's request. Reply with EXACTLY one word: "
                "'math' or 'weather'."
            ),
            HumanMessage(content=user_text),
        ]
    )
    choice = "math" if "math" in decision.content.lower() else "weather"
    print(f"🧭 supervisor routes to: {choice}")
    return {"next": choice}


def call_math(state: State) -> dict:
    result = math_agent.invoke({"messages": state["messages"]})
    return {"messages": result["messages"][-1:]}  # append only the final answer


def call_weather(state: State) -> dict:
    result = weather_agent.invoke({"messages": state["messages"]})
    return {"messages": result["messages"][-1:]}


builder = StateGraph(State)
builder.add_node("supervisor", supervisor)
builder.add_node("math", call_math)
builder.add_node("weather", call_weather)

builder.add_edge(START, "supervisor")
builder.add_conditional_edges(
    "supervisor", lambda s: s["next"], {"math": "math", "weather": "weather"}
)
builder.add_edge("math", END)
builder.add_edge("weather", END)

graph = builder.compile()


def ask(question: str):
    out = graph.invoke({"messages": [HumanMessage(content=question)]})
    print("Q:", question)
    print("A:", out["messages"][-1].content, "\n")


def main():
    ask("What is 12 times 8?")
    ask("What's the weather in Paris?")


if __name__ == "__main__":
    main()
