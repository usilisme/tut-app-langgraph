"""
llm_config.py — the provider-agnostic "magic switch".

Every lesson imports `get_chat_model()` from here. It reads LLM_PROVIDER from your .env and
returns a ready-to-use LangChain chat model. Switching providers = editing .env, not your code.

Supported: anthropic | openai | lmstudio | ollama
See SETUP.md for how to configure each one.
"""

import os
from dotenv import load_dotenv

# Load variables from a .env file in this folder (if present) into the environment.
load_dotenv()


def get_chat_model(temperature: float = 0.0, **kwargs):
    """Return a chat model for whichever provider LLM_PROVIDER points to.

    Args:
        temperature: 0.0 = focused/deterministic, higher = more creative.
        **kwargs: extra args forwarded to the underlying model constructor.
    """
    provider = os.getenv("LLM_PROVIDER", "anthropic").strip().lower()

    if provider == "anthropic":
        from langchain_anthropic import ChatAnthropic

        return ChatAnthropic(
            model=os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-6"),
            temperature=temperature,
            **kwargs,
        )

    if provider == "openai":
        from langchain_openai import ChatOpenAI

        return ChatOpenAI(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            temperature=temperature,
            **kwargs,
        )

    if provider == "lmstudio":
        # LM Studio speaks the OpenAI API dialect, so we reuse the OpenAI client and just
        # point it at localhost. No real API key is required.
        from langchain_openai import ChatOpenAI

        return ChatOpenAI(
            model=os.getenv("LMSTUDIO_MODEL", "local-model"),
            base_url=os.getenv("LMSTUDIO_BASE_URL", "http://localhost:1234/v1"),
            api_key="lm-studio",  # any non-empty string works
            temperature=temperature,
            **kwargs,
        )

    if provider == "ollama":
        from langchain_ollama import ChatOllama

        return ChatOllama(
            model=os.getenv("OLLAMA_MODEL", "qwen2.5"),
            base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"),
            temperature=temperature,
            **kwargs,
        )

    raise ValueError(
        f"Unknown LLM_PROVIDER={provider!r}. "
        "Use one of: anthropic, openai, lmstudio, ollama (see SETUP.md)."
    )


def provider_name() -> str:
    """Small helper so lessons can print which provider is active."""
    return os.getenv("LLM_PROVIDER", "anthropic").strip().lower()
