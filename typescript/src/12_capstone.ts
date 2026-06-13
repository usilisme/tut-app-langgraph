/**
 * Module 12 — Capstone: Research Assistant  🏆 PROJECT
 *
 * Combines tools (05/06) + ReAct agent (06) + memory (07) + streaming (09) into one app.
 * No extra packages: web search uses built-in fetch; the calculator is eval-free.
 *
 * Run:  npm run ex 12_capstone
 */

import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { MemorySaver } from "@langchain/langgraph";
import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";
import { getChatModel } from "./llmConfig.js";

// ---------- Tool 1: web search (keyless DuckDuckGo Instant Answer API) ----------
const webSearch = tool(
  async ({ query }) => {
    try {
      const url =
        "https://api.duckduckgo.com/?" +
        new URLSearchParams({ q: query, format: "json", no_html: "1" }).toString();
      const res = await fetch(url);
      const data: any = await res.json();
      let text: string = data.AbstractText || data.Answer || "";
      if (!text && Array.isArray(data.RelatedTopics)) {
        text = data.RelatedTopics.slice(0, 3)
          .map((t: any) => t?.Text)
          .filter(Boolean)
          .join("; ");
      }
      return text || "No direct result found; answer from general knowledge.";
    } catch (e) {
      return `Search unavailable (${e}); answer from general knowledge.`;
    }
  },
  {
    name: "web_search",
    description: "Search the web for current information about a topic and return a summary.",
    schema: z.object({ query: z.string() }),
  },
);

// ---------- Tool 2: a safe calculator (no eval) ----------
function safeCalc(expr: string): number {
  // Allow only digits, operators, parentheses, dot, and spaces.
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) throw new Error("invalid characters");
  // Function constructor over a sanitized string — no access to scope/identifiers.
  // eslint-disable-next-line no-new-func
  const fn = new Function(`"use strict"; return (${expr});`);
  const result = fn();
  if (typeof result !== "number" || !isFinite(result)) throw new Error("not a number");
  return result;
}

const calculator = tool(
  async ({ expression }) => {
    try {
      return String(safeCalc(expression));
    } catch (e) {
      return `Could not evaluate: ${e}`;
    }
  },
  {
    name: "calculator",
    description: "Evaluate a basic arithmetic expression, e.g. '12 * (3 + 4)'.",
    schema: z.object({ expression: z.string() }),
  },
);

// ---------- The agent: ReAct + memory ----------
const agent = createReactAgent({
  llm: getChatModel(),
  tools: [webSearch, calculator],
  prompt:
    "You are a helpful research assistant. Use web_search for facts you don't know and " +
    "calculator for exact math. Cite what you found and keep answers tight.",
  checkpointer: new MemorySaver(), // ← memory across turns
});

async function askStreaming(question: string, threadId: string) {
  const config = { configurable: { thread_id: threadId } };
  process.stdout.write(`\n👤 You: ${question}\n🤖 Assistant: `);
  const stream = await agent.stream(
    { messages: [new HumanMessage(question)] },
    { ...config, streamMode: "messages" },
  );
  for await (const [token] of stream as AsyncIterable<[any, any]>) {
    if (token.content) process.stdout.write(String(token.content));
  }
  console.log();
}

export async function main() {
  const thread = "research-session-1";
  await askStreaming("What is LangGraph and who makes it?", thread);
  await askStreaming("Summarize that in exactly 3 short bullet points.", thread);
  await askStreaming("Also, what is 1234 * 9?", thread);
}
