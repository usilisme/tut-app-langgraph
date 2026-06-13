"""
Module 12 — Capstone: Research Assistant  🏆 PROJECT

Combines tools (05/06) + ReAct agent (06) + memory (07) + streaming (09) into one app.
No extra packages: web search uses the standard library; the calculator is eval-free.

Run:  python 12_capstone.py
"""

import ast
import json
import operator
import urllib.parse
import urllib.request

from langgraph.prebuilt import create_react_agent
from langgraph.checkpoint.memory import MemorySaver
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage
from llm_config import get_chat_model


# ---------- Tool 1: web search (keyless DuckDuckGo Instant Answer API) ----------
@tool
def web_search(query: str) -> str:
    """Search the web for current information about a topic and return a short summary."""
    try:
        url = "https://api.duckduckgo.com/?" + urllib.parse.urlencode(
            {"q": query, "format": "json", "no_html": 1}
        )
        with urllib.request.urlopen(url, timeout=10) as resp:
            data = json.load(resp)
        text = data.get("AbstractText") or data.get("Answer") or ""
        if not text and data.get("RelatedTopics"):
            text = "; ".join(
                t.get("Text", "")
                for t in data["RelatedTopics"][:3]
                if isinstance(t, dict) and t.get("Text")
            )
        return text or "No direct result found; answer from general knowledge."
    except Exception as e:  # offline or network error → degrade gracefully
        return f"Search unavailable ({e}); answer from general knowledge."


# ---------- Tool 2: a safe calculator (no eval) ----------
_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Pow: operator.pow,
    ast.USub: operator.neg,
}


def _safe_eval(node):
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value
    if isinstance(node, ast.BinOp) and type(node.op) in _OPS:
        return _OPS[type(node.op)](_safe_eval(node.left), _safe_eval(node.right))
    if isinstance(node, ast.UnaryOp) and type(node.op) in _OPS:
        return _OPS[type(node.op)](_safe_eval(node.operand))
    raise ValueError("Unsupported expression")


@tool
def calculator(expression: str) -> str:
    """Evaluate a basic arithmetic expression, e.g. '12 * (3 + 4)'."""
    try:
        return str(_safe_eval(ast.parse(expression, mode="eval").body))
    except Exception as e:
        return f"Could not evaluate: {e}"


# ---------- The agent: ReAct + memory ----------
agent = create_react_agent(
    get_chat_model(),
    tools=[web_search, calculator],
    prompt=(
        "You are a helpful research assistant. Use web_search for facts you don't know and "
        "calculator for exact math. Cite what you found and keep answers tight."
    ),
    checkpointer=MemorySaver(),  # ← memory across turns
)


def ask_streaming(question: str, thread_id: str):
    """Ask a question and stream the answer token by token (Module 09)."""
    config = {"configurable": {"thread_id": thread_id}}
    print(f"\n👤 You: {question}\n🤖 Assistant: ", end="", flush=True)
    for token, _meta in agent.stream(
        {"messages": [HumanMessage(content=question)]}, config, stream_mode="messages"
    ):
        if token.content:
            print(token.content, end="", flush=True)
    print()


def main():
    thread = "research-session-1"
    # Turn 1: research something.
    ask_streaming("What is LangGraph and who makes it?", thread)
    # Turn 2: relies on MEMORY to know what "that" refers to.
    ask_streaming("Summarize that in exactly 3 short bullet points.", thread)
    # Turn 3: uses the calculator tool.
    ask_streaming("Also, what is 1234 * 9?", thread)


if __name__ == "__main__":
    main()
