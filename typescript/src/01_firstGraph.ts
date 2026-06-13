/**
 * Module 01 — Your First Graph  🎯 CORE
 *
 * A 2-step pipeline:  START → toUpper → countWords → END
 * Learn the universal rhythm: define State, write nodes, wire edges, compile, invoke.
 *
 * Run:  npm run ex 01_firstGraph
 */

import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

// 1) STATE — the data that flows through the graph.
//    `Annotation.Root` declares the keys. The bare `Annotation<T>` shorthand means
//    "last write wins" for that key (we'll customize this in Module 02).
const State = Annotation.Root({
  text: Annotation<string>,
  wordCount: Annotation<number>,
});

// 2) NODES — each is `state -> partial update`. Return ONLY the keys you changed.
const toUpper = (state: typeof State.State) => ({
  text: state.text.toUpperCase(),
});

const countWords = (state: typeof State.State) => ({
  wordCount: state.text.trim().split(/\s+/).length,
});

// 3-6) BUILD, register nodes, wire edges, COMPILE — all chained.
const graph = new StateGraph(State)
  .addNode("toUpper", toUpper)
  .addNode("countWords", countWords)
  .addEdge(START, "toUpper")
  .addEdge("toUpper", "countWords")
  .addEdge("countWords", END)
  .compile();

export async function main() {
  // 7) INVOKE with an initial state. We only provide `text`; the graph fills the rest.
  const result = await graph.invoke({ text: "learning langgraph is fun" });
  console.log("Final state:", result);
  // → { text: 'LEARNING LANGGRAPH IS FUN', wordCount: 4 }
}
