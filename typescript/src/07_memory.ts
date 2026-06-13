/**
 * Module 07 — Memory & Checkpointing  🎯 CORE
 *
 * Add a checkpointer + a thread_id and the graph remembers across calls.
 * Same thread_id → same memory. Different thread_id → fresh conversation.
 *
 * Run:  npm run ex 07_memory
 */

import { StateGraph, START, END, MessagesAnnotation, MemorySaver } from "@langchain/langgraph";
import { HumanMessage } from "@langchain/core/messages";
import { getChatModel } from "./llmConfig.js";

const model = getChatModel();

const chatbot = async (state: typeof MessagesAnnotation.State) => ({
  messages: [await model.invoke(state.messages)],
});

const builder = new StateGraph(MessagesAnnotation)
  .addNode("chatbot", chatbot)
  .addEdge(START, "chatbot")
  .addEdge("chatbot", END);

// The ONLY change vs Module 04: pass a checkpointer at compile time.
const graph = builder.compile({ checkpointer: new MemorySaver() });

async function say(text: string, threadId: string): Promise<string> {
  const config = { configurable: { thread_id: threadId } };
  // We send ONLY the new message; prior history is restored from the checkpoint.
  const result = await graph.invoke({ messages: [new HumanMessage(text)] }, config);
  return String(result.messages[result.messages.length - 1].content);
}

export async function main() {
  console.log("— Thread 1 —");
  console.log("AI:", await say("Hi, my name is Sam.", "1"));
  console.log("AI:", await say("What's my name?", "1")); // remembers → "Sam"

  console.log("\n— Thread 2 (separate memory) —");
  console.log("AI:", await say("What's my name?", "2")); // has no idea
}
