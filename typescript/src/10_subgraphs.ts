/**
 * Module 10 — Subgraphs  🚀 ADVANCED
 *
 * A compiled graph can be used as a NODE inside another graph. Shared state keys flow
 * in and out automatically.
 *
 * Run:  npm run ex 10_subgraphs
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

const State = Annotation.Root({
  text: Annotation<string>,
  result: Annotation<string>,
});

// ---- The SUBGRAPH: clean text, then label it. ----
const clean = (state: typeof State.State) => ({ text: state.text.trim().toLowerCase() });
const label = (state: typeof State.State) => ({ result: `cleaned → '${state.text}'` });

const subgraph = new StateGraph(State)
  .addNode("clean", clean)
  .addNode("label", label)
  .addEdge(START, "clean")
  .addEdge("clean", "label")
  .addEdge("label", END)
  .compile();

// ---- The PARENT graph uses the subgraph as a single node. ----
const receive = (state: typeof State.State) => {
  console.log("Parent received:", JSON.stringify(state.text));
  return {};
};

const parent = new StateGraph(State)
  .addNode("receive", receive)
  .addNode("preprocess", subgraph) // ← the compiled subgraph IS a node
  .addEdge(START, "receive")
  .addEdge("receive", "preprocess")
  .addEdge("preprocess", END)
  .compile();

export async function main() {
  const out = await parent.invoke({ text: "   Hello LangGraph   ", result: "" });
  console.log("Final result:", out.result);
}
