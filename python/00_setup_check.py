"""
Module 00 — Setup Check  🎯 CORE

The smallest possible program: build a chat model via our provider switch, ask it something,
print the answer. If this works, every later lesson can reach your chosen LLM.

Run:  python 00_setup_check.py
"""

from llm_config import get_chat_model, provider_name


def main():
    print(f"✅ Active provider: {provider_name()}")
    print("Contacting the model...\n")

    model = get_chat_model(temperature=0.0)

    # .invoke() sends a prompt and waits for the full reply.
    # A plain string is shorthand for a single human message.
    response = model.invoke("Say hello in exactly 5 words.")

    # Chat models return a message object; .content holds the text.
    print("Model says:", response.content)
    print("\nIf you see a sensible reply above, your setup works. 🎉")


if __name__ == "__main__":
    main()
