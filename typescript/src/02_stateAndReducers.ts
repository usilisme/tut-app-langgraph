/**
 * Module 02 — State & Reducers  🎯 CORE
 *
 * Reducers let nodes ACCUMULATE into a key instead of overwriting it.
 * Here, two nodes each append to `logs`, while `counter` (no reducer) is overwritten.
 *
 * Run:  npm run ex 02_stateAndReducers
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

const State = Annotation.Root({
  // A reducer + default → this key ACCUMULATES (concatenates lists).
  logs: Annotation<string[]>({
    reducer: (current, update) => current.concat(update),
    default: () => [],
  }),
  // No reducer → last write wins (overwrite).
  counter: Annotation<number>,
});

const stepOne = (_state: typeof State.State) => ({
  // We return a list; the reducer appends it to whatever logs already exist.
  logs: ["stepOne ran"],
  counter: 1,
});

const stepTwo = (_state: typeof State.State) => ({
  logs: ["stepTwo ran"],
  counter: 2,
});

const graph = new StateGraph(State)
  .addNode("stepOne", stepOne)
  .addNode("stepTwo", stepTwo)
  .addEdge(START, "stepOne")
  .addEdge("stepOne", "stepTwo")
  .addEdge("stepTwo", END)
  .compile();

export async function main() {
  const result = await graph.invoke({ logs: [], counter: 0 });
  console.log("logs   :", result.logs);    // ['stepOne ran', 'stepTwo ran']  ← accumulated
  console.log("counter:", result.counter); // 2  ← overwritten (last write wins)
}
