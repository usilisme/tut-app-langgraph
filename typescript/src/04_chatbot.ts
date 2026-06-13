/**
 * Module 04 — A Real Chatbot  🎯 CORE
 *
 * An LLM inside a graph. State is a list of messages; `MessagesAnnotation` handles appending
 * for us. One node calls the model.
 *
 * Run:  npm run ex 04_chatbot
 */

import { StateGraph, START, END, MessagesAnnotation } from "@langchain/langgraph";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { getChatModel } from "./llmConfig.js";

// Build the model once (via our provider switch) and reuse it.
const model = getChatModel({ temperature: 0.7 });

// MessagesAnnotation is a prebuilt state with one key, `messages`, that appends new messages.
const chatbot = async (state: typeof MessagesAnnotation.State) => {
  // The model reads the ENTIRE conversation so far and returns the next reply.
  const reply = await model.invoke(state.messages);
  // Returning it under `messages` appends it.
  return { messages: [reply] };
};

const graph = new StateGraph(MessagesAnnotation)
  .addNode("chatbot", chatbot)
  .addEdge(START, "chatbot")
  .addEdge("chatbot", END)
  .compile();

export async function main() {
  const result = await graph.invoke({
    messages: [
      new SystemMessage("You are a friendly assistant. Keep answers short."),
      new HumanMessage("What is LangGraph in one sentence?"),
    ],
  });

  // The state now holds the full transcript. The last message is the AI's reply.
  const last = result.messages[result.messages.length - 1];
  console.log("AI:", last.content);
}
