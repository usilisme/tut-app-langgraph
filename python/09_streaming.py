"""
Module 09 — Streaming  🚀 ADVANCED

Use graph.stream() instead of invoke() to see progress as it happens.
Demonstrates two key modes: "updates" (per-node) and "messages" (per-token).

Run:  python 09_streaming.py
"""

from langgraph.prebuilt import create_react_agent
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage
from llm_config import get_chat_model


@tool
def get_weather(city: str) -> str:
    """Get the current weather for a given city."""
    return {"paris": "18°C cloudy", "tokyo": "26°C sunny"}.get(city.lower(), "20°C clear")


agent = create_react_agent(get_chat_model(), tools=[get_weather])
question = {"messages": [HumanMessage(content="What's the weather in Tokyo?")]}


def main():
    print("=== stream_mode='updates' (one chunk per node) ===")
    for chunk in agent.stream(question, stream_mode="updates"):
        # chunk looks like {node_name: {...output...}}
        for node, output in chunk.items():
            print(f"  [{node}] produced {len(output.get('messages', []))} message(s)")

    print("\n=== stream_mode='messages' (token by token) ===")
    for token, _metadata in agent.stream(question, stream_mode="messages"):
        # token is an incremental message chunk; print its text as it arrives.
        if token.content:
            print(token.content, end="", flush=True)
    print()


if __name__ == "__main__":
    main()
