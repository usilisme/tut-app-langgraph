/**
 * Module 06 — The Prebuilt ReAct Agent  🎯 CORE
 *
 * `createReactAgent` builds the entire Module 05 graph for you in one call.
 *
 * Run:  npm run ex 06_reactAgent
 */

import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";
import { getChatModel } from "./llmConfig.js";

const getWeather = tool(
  async ({ city }) => {
    // A real tool would call a weather API. We fake it for the lesson.
    const fake: Record<string, string> = {
      paris: "18°C and cloudy",
      tokyo: "26°C and sunny",
    };
    return fake[city.toLowerCase()] ?? "20°C and clear";
  },
  {
    name: "get_weather",
    description: "Get the current weather for a given city.",
    schema: z.object({ city: z.string() }),
  },
);

// One call builds: model node + ToolNode + toolsCondition router + the loop.
const agent = createReactAgent({
  llm: getChatModel(),
  tools: [getWeather],
  prompt: "You are a concise weather assistant.",
});

export async function main() {
  const result = await agent.invoke({
    messages: [new HumanMessage("What's the weather in Tokyo and in Paris?")],
  });
  const last = result.messages[result.messages.length - 1];
  console.log("Answer:", last.content);
}
