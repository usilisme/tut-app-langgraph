/**
 * Module 08 — Human-in-the-Loop  🎯 CORE
 *
 * interrupt() pauses the graph and saves its state; new Command({ resume }) continues it.
 * A checkpointer is REQUIRED (that's where the paused state lives).
 *
 * Run:  npm run ex 08_humanInTheLoop
 */

import {
  StateGraph,
  START,
  END,
  Annotation,
  MemorySaver,
  interrupt,
  Command,
} from "@langchain/langgraph";

const State = Annotation.Root({
  amount: Annotation<number>,
  status: Annotation<string>,
});

const requestApproval = (state: typeof State.State) => {
  // Execution PAUSES here on the first run. The object is handed to your app.
  // On resume, interrupt(...) returns whatever you pass to new Command({ resume }).
  const decision = interrupt({
    question: `Approve payment of $${state.amount}? (yes/no)`,
  });
  return { status: decision === "yes" ? "approved" : "denied" };
};

const builder = new StateGraph(State)
  .addNode("requestApproval", requestApproval)
  .addEdge(START, "requestApproval")
  .addEdge("requestApproval", END);

// A checkpointer is mandatory for interrupt/resume.
const graph = builder.compile({ checkpointer: new MemorySaver() });

export async function main() {
  const config = { configurable: { thread_id: "payment-1" } };

  // First run: hits the interrupt and comes back WITHOUT finishing.
  const result = await graph.invoke({ amount: 100, status: "pending" }, config);
  const pending = (result as any).__interrupt__;
  console.log("⏸  Paused. The agent is asking:");
  console.log("   ", pending[0].value.question);

  // --- A human would answer here. We simulate "yes". ---
  const humanAnswer = "yes";
  console.log(`👤 Human answers: ${humanAnswer}`);

  // Resume the SAME thread; "yes" becomes interrupt()'s return value.
  const final = await graph.invoke(new Command({ resume: humanAnswer }), config);
  console.log("✅ Final status:", final.status);
}
