/**
 * Module 09 — Streaming  🚀 ADVANCED
 *
 * Use graph.stream() instead of invoke() to see progress as it happens.
 * Demonstrates two key modes: "updates" (per-node) and "messages" (per-token).
 *
 * Run:  npm run ex 09_streaming
 */

import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";
import { getChatModel } from "./llmConfig.js";

const getWeather = tool(
  async ({ city }) =>
    (({ paris: "18°C cloudy", tokyo: "26°C sunny" }) as Record<string, string>)[
      city.toLowerCase()
    ] ?? "20°C clear",
  {
    name: "get_weather",
    description: "Get the current weather for a given city.",
    schema: z.object({ city: z.string() }),
  },
);

const agent = createReactAgent({ llm: getChatModel(), tools: [getWeather] });
const question = { messages: [new HumanMessage("What's the weather in Tokyo?")] };

export async function main() {
  console.log("=== streamMode 'updates' (one chunk per node) ===");
  const updates = await agent.stream(question, { streamMode: "updates" });
  for await (const chunk of updates) {
    for (const [node, output] of Object.entries(chunk as Record<string, any>)) {
      console.log(`  [${node}] produced ${output.messages?.length ?? 0} message(s)`);
    }
  }

  console.log("\n=== streamMode 'messages' (token by token) ===");
  const tokens = await agent.stream(question, { streamMode: "messages" });
  for await (const [token] of tokens as AsyncIterable<[any, any]>) {
    if (token.content) process.stdout.write(String(token.content));
  }
  console.log();
}
