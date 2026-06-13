/**
 * Module 03 — Conditional Edges & Routing  🎯 CORE
 *
 * A router function decides where to go next. Here we build a LOOP:
 * increment a counter, then either loop back or exit once it reaches 3.
 *
 * Run:  npm run ex 03_conditionalEdges
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

const State = Annotation.Root({
  count: Annotation<number>,
});

const increment = (state: typeof State.State) => {
  const newCount = state.count + 1;
  console.log(`  increment → count is now ${newCount}`);
  return { count: newCount };
};

// A ROUTER returns a string telling the graph where to go next.
const route = (state: typeof State.State): "loop" | "exit" =>
  state.count < 3 ? "loop" : "exit";

const graph = new StateGraph(State)
  .addNode("increment", increment)
  .addEdge(START, "increment")
  // After "increment", call route() and follow the mapping.
  // "loop" points BACK to "increment" — that's how loops are made.
  .addConditionalEdges("increment", route, { loop: "increment", exit: END })
  .compile();

export async function main() {
  const result = await graph.invoke({ count: 0 });
  console.log("Final count:", result.count); // 3
}
