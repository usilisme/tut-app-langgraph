"""
Module 06 — The Prebuilt ReAct Agent  🎯 CORE

`create_react_agent` builds the entire Module 05 graph for you in one call.

Run:  python 06_react_agent.py
"""

from langgraph.prebuilt import create_react_agent
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage
from llm_config import get_chat_model


@tool
def get_weather(city: str) -> str:
    """Get the current weather for a given city."""
    # A real tool would call a weather API. We fake it for the lesson.
    fake = {"paris": "18°C and cloudy", "tokyo": "26°C and sunny"}
    return fake.get(city.lower(), "20°C and clear")


# One line builds: model node + ToolNode + tools_condition router + the loop.
agent = create_react_agent(
    get_chat_model(),
    tools=[get_weather],
    prompt="You are a concise weather assistant.",
)


def main():
    result = agent.invoke(
        {"messages": [HumanMessage(content="What's the weather in Tokyo and in Paris?")]}
    )
    print("Answer:", result["messages"][-1].content)


if __name__ == "__main__":
    main()
