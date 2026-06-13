/**
 * Module 00 — Setup Check  🎯 CORE
 *
 * The smallest possible program: build a chat model via our provider switch, ask it something,
 * print the answer. If this works, every later lesson can reach your chosen LLM.
 *
 * Run:  npm run setup        (or)   npm run ex 00_setupCheck
 */

import { getChatModel, providerName } from "./llmConfig.js";

export async function main() {
  console.log(`✅ Active provider: ${providerName()}`);
  console.log("Contacting the model...\n");

  const model = getChatModel({ temperature: 0 });

  // .invoke() sends a prompt and waits for the full reply.
  // A plain string is shorthand for a single human message.
  const response = await model.invoke("Say hello in exactly 5 words.");

  // Chat models return a message object; .content holds the text.
  console.log("Model says:", response.content);
  console.log("\nIf you see a sensible reply above, your setup works. 🎉");
}
