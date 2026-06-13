/**
 * Module 11 — Multi-Agent Systems  🚀 ADVANCED
 *
 * A supervisor routes each request to a specialist ReAct agent.
 * Composition of everything: react agents + a router node + conditional edges.
 *
 * Run:  npm run ex 11_multiAgent
 */

import { StateGraph, START, END, MessagesAnnotation, Annotation } from "@langchain/langgraph";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { z } from "zod";
import { getChatModel } from "./llmConfig.js";

const model = getChatModel();

// ---- Tools for the specialists ----
const add = tool(async ({ a, b }) => `${a + b}`, {
  name: "add",
  description: "Add two integers.",
  schema: z.object({ a: z.number(), b: z.number() }),
});
const multiply = tool(async ({ a, b }) => `${a * b}`, {
  name: "multiply",
  description: "Multiply two integers.",
  schema: z.object({ a: z.number(), b: z.number() }),
});
const getWeather = tool(
  async ({ city }) =>
    (({ paris: "18°C cloudy", tokyo: "26°C sunny" }) as Record<string, string>)[
      city.toLowerCase()
    ] ?? "20°C clear",
  {
    name: "get_weather",
    description: "Get the current weather for a city.",
    schema: z.object({ city: z.string() }),
  },
);

// ---- Two specialist ReAct agents (Module 06) ----
const mathAgent = createReactAgent({ llm: model, tools: [add, multiply], prompt: "You are a math expert." });
const weatherAgent = createReactAgent({ llm: model, tools: [getWeather], prompt: "You report weather." });

// State = messages + which specialist is "next".
const State = Annotation.Root({
  ...MessagesAnnotation.spec,
  next: Annotation<string>,
});

const supervisor = async (state: typeof State.State) => {
  const userText = String(state.messages[state.messages.length - 1].content);
  const decision = await model.invoke([
    new SystemMessage("Route the user's request. Reply with EXACTLY one word: 'math' or 'weather'."),
    new HumanMessage(userText),
  ]);
  const choice = String(decision.content).toLowerCase().includes("math") ? "math" : "weather";
  console.log(`🧭 supervisor routes to: ${choice}`);
  return { next: choice };
};

const callMath = async (state: typeof State.State) => {
  const result = await mathAgent.invoke({ messages: state.messages });
  return { messages: result.messages.slice(-1) };
};
const callWeather = async (state: typeof State.State) => {
  const result = await weatherAgent.invoke({ messages: state.messages });
  return { messages: result.messages.slice(-1) };
};

const graph = new StateGraph(State)
  .addNode("supervisor", supervisor)
  .addNode("math", callMath)
  .addNode("weather", callWeather)
  .addEdge(START, "supervisor")
  .addConditionalEdges("supervisor", (s) => s.next, { math: "math", weather: "weather" })
  .addEdge("math", END)
  .addEdge("weather", END)
  .compile();

async function ask(question: string) {
  const out = await graph.invoke({ messages: [new HumanMessage(question)] });
  console.log("Q:", question);
  console.log("A:", out.messages[out.messages.length - 1].content, "\n");
}

export async function main() {
  await ask("What is 12 times 8?");
  await ask("What's the weather in Paris?");
}
