/**
 * Module 05 — Tools & ToolNode  🎯 CORE
 *
 * Build the agent loop BY HAND so you understand it:
 *   callModel → (tool calls?) → tools → callModel → ... → END
 *
 * Run:  npm run ex 05_tools
 */

import { StateGraph, START, END, MessagesAnnotation } from "@langchain/langgraph";
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { HumanMessage } from "@langchain/core/messages";
import { z } from "zod";
import { getChatModel } from "./llmConfig.js";

// A tool = a function + a name/description/schema the LLM reads to decide when to use it.
const multiply = tool(async ({ a, b }) => `${a * b}`, {
  name: "multiply",
  description: "Multiply two integers and return the product.",
  schema: z.object({ a: z.number(), b: z.number() }),
});

const add = tool(async ({ a, b }) => `${a + b}`, {
  name: "add",
  description: "Add two integers and return the sum.",
  schema: z.object({ a: z.number(), b: z.number() }),
});

const tools = [multiply, add];

// Bind the tools so the model KNOWS they exist and can request them.
const model = getChatModel().bindTools(tools);

const callModel = async (state: typeof MessagesAnnotation.State) => {
  // The model may answer in text, OR reply with tool calls.
  return { messages: [await model.invoke(state.messages)] };
};

const graph = new StateGraph(MessagesAnnotation)
  .addNode("callModel", callModel)
  .addNode("tools", new ToolNode(tools)) // prebuilt: runs whatever tools were requested
  .addEdge(START, "callModel")
  // toolsCondition: "tool calls present? → 'tools', else → END".
  // We pass a mapping so it routes to OUR node name "callModel"/"tools".
  .addConditionalEdges("callModel", toolsCondition, {
    tools: "tools",
    __end__: END,
  })
  // After running tools, loop back so the model can use the results.
  .addEdge("tools", "callModel")
  .compile();

export async function main() {
  const result = await graph.invoke({
    messages: [new HumanMessage("What is 6 times 7, then add 10?")],
  });
  // Print the whole flow: human → ai(tool_call) → tool → ai(tool_call) → tool → ai(answer)
  for (const m of result.messages) {
    console.log(`[${m.getType()}]`, m.content || JSON.stringify((m as any).tool_calls));
  }
}
