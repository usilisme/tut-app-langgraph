/**
 * llmConfig.ts — the provider-agnostic "magic switch".
 *
 * Every lesson imports `getChatModel()` from here. It reads LLM_PROVIDER from your .env and
 * returns a ready-to-use LangChain chat model. Switching providers = editing .env, not code.
 *
 * Supported: anthropic | openai | lmstudio | ollama   (see ../SETUP.md)
 *
 * Note: scripts are run with `tsx --env-file=.env`, so process.env is already populated.
 */

import { ChatAnthropic } from "@langchain/anthropic";
import { ChatOpenAI } from "@langchain/openai";
import { ChatOllama } from "@langchain/ollama";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

export interface ModelOptions {
  /** 0 = focused/deterministic, higher = more creative. */
  temperature?: number;
}

export function getChatModel(opts: ModelOptions = {}): BaseChatModel {
  const temperature = opts.temperature ?? 0;
  const provider = (process.env.LLM_PROVIDER ?? "anthropic").trim().toLowerCase();

  switch (provider) {
    case "anthropic":
      return new ChatAnthropic({
        model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6",
        temperature,
      });

    case "openai":
      return new ChatOpenAI({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature,
      });

    case "lmstudio":
      // LM Studio speaks the OpenAI API dialect, so we reuse the OpenAI client and point it
      // at localhost. No real API key is required.
      return new ChatOpenAI({
        model: process.env.LMSTUDIO_MODEL ?? "local-model",
        temperature,
        apiKey: "lm-studio", // any non-empty string works
        configuration: {
          baseURL: process.env.LMSTUDIO_BASE_URL ?? "http://localhost:1234/v1",
        },
      });

    case "ollama":
      return new ChatOllama({
        model: process.env.OLLAMA_MODEL ?? "qwen2.5",
        baseUrl: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
        temperature,
      });

    default:
      throw new Error(
        `Unknown LLM_PROVIDER="${provider}". ` +
          "Use one of: anthropic, openai, lmstudio, ollama (see ../SETUP.md).",
      );
  }
}

export function providerName(): string {
  return (process.env.LLM_PROVIDER ?? "anthropic").trim().toLowerCase();
}
