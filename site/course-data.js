/* Course content for the HTML companion. Loaded as a plain <script> so it works on file://. */
window.COURSE = [
  {
    num: "00",
    title: "Setup & Provider Config",
    tag: "CORE",
    blurb: "Get a working environment and confirm an LLM responds — through one provider switch.",
    mermaid: `flowchart LR
  A[".env<br/>LLM_PROVIDER"] --> B{"get_chat_model()"}
  B -->|anthropic| C["ChatAnthropic"]
  B -->|openai| D["ChatOpenAI"]
  B -->|lmstudio| E["ChatOpenAI @ localhost"]
  B -->|ollama| F["ChatOllama"]
  C --> G["your graph"]
  D --> G
  E --> G
  F --> G`,
    ideas: [
      "Every example builds its model through one helper — <code>get_chat_model()</code> / <code>getChatModel()</code>.",
      "You switch providers by editing <code>LLM_PROVIDER</code> in <code>.env</code>, never your code.",
      "LM Studio reuses the OpenAI client because it speaks the OpenAI API dialect at localhost.",
      "The setup check is the smallest possible program: build model → send a prompt → print reply.",
    ],
    python: `from llm_config import get_chat_model

model = get_chat_model(temperature=0.0)
response = model.invoke("Say hello in exactly 5 words.")
print(response.content)`,
    ts: `import { getChatModel } from "./llmConfig.js";

const model = getChatModel({ temperature: 0 });
const response = await model.invoke("Say hello in exactly 5 words.");
console.log(response.content);`,
    quiz: [
      { q: "What single thing do you change to switch LLM providers?", options: ["The LLM_PROVIDER value in .env", "Every lesson's imports", "The model class in each file", "Nothing — it auto-detects"], answer: 0, explain: "The factory reads LLM_PROVIDER and builds the right model. Your agent code never changes." },
      { q: "Why can LM Studio reuse the OpenAI client?", options: ["It exposes an OpenAI-compatible API", "It is built by OpenAI", "It converts code to Python", "It needs a real OpenAI key"], answer: 0, explain: "Many local servers are 'OpenAI-compatible' — you just point the OpenAI client at localhost." },
      { q: "The setup check confirms…", options: ["Your chosen LLM responds", "That graphs compile", "That your GPU works", "That the internet is down"], answer: 0, explain: "It isolates the LLM connection so later graph bugs aren't confused with model-connection bugs." },
    ],
  },

  {
    num: "01",
    title: "Your First Graph",
    tag: "CORE",
    blurb: "Nodes, edges, START/END, compile and invoke — the rhythm you repeat in every graph.",
    mermaid: `flowchart LR
  S((START)) --> U["to_upper"] --> C["count_words"] --> E((END))`,
    ideas: [
      "A graph = <b>nodes</b> (steps) connected by <b>edges</b> (arrows), with shared <b>state</b> flowing through.",
      "A node is a function <code>state → partial update</code> — it returns only the keys it changed.",
      "<code>add_edge(A, B)</code> means 'after A, run B'. <code>START</code> and <code>END</code> are built-in markers.",
      "The rhythm: define State → write nodes → add_node → add_edge → compile → invoke.",
    ],
    python: `from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    text: str
    word_count: int

def to_upper(state): return {"text": state["text"].upper()}
def count_words(state): return {"word_count": len(state["text"].split())}

graph = (StateGraph(State)
    .add_node("to_upper", to_upper)
    .add_node("count_words", count_words)
    .add_edge(START, "to_upper")
    .add_edge("to_upper", "count_words")
    .add_edge("count_words", END)
    .compile())

print(graph.invoke({"text": "learning langgraph is fun"}))`,
    ts: `import { StateGraph, START, END, Annotation } from "@langchain/langgraph";

const State = Annotation.Root({
  text: Annotation<string>,
  wordCount: Annotation<number>,
});

const graph = new StateGraph(State)
  .addNode("toUpper", (s) => ({ text: s.text.toUpperCase() }))
  .addNode("countWords", (s) => ({ wordCount: s.text.trim().split(/\\s+/).length }))
  .addEdge(START, "toUpper")
  .addEdge("toUpper", "countWords")
  .addEdge("countWords", END)
  .compile();

console.log(await graph.invoke({ text: "learning langgraph is fun" }));`,
    quiz: [
      { q: "A node function returns…", options: ["Only the state keys it changed", "The entire new state always", "A boolean", "The next node's name"], answer: 0, explain: "LangGraph merges your partial update into the state for you." },
      { q: "What does compile() produce?", options: ["A runnable graph", "A JSON file", "A node", "An LLM"], answer: 0, explain: "compile() turns the blueprint into a graph you can invoke/stream." },
      { q: "START and END are…", options: ["Built-in entry/exit markers", "Optional labels", "LLM models", "Reducers"], answer: 0, explain: "They mark where execution begins and ends." },
    ],
  },

  {
    num: "02",
    title: "State & Reducers",
    tag: "CORE",
    blurb: "How to accumulate into a key instead of overwriting it — the idea behind add_messages.",
    mermaid: `flowchart TD
  A["step_one → logs:['a']"] --> R{{"reducer: old + new"}}
  B["step_two → logs:['b']"] --> R
  R --> S["logs = ['a','b']"]`,
    ideas: [
      "By default, writing a key <b>overwrites</b> it (last write wins).",
      "A <b>reducer</b> is a function <code>(old, new) → merged</code> attached to a state key.",
      "The most common reducer appends to a list — and <code>add_messages</code> is the specialized version for chat.",
      "Reducers also make safe parallel writes possible.",
    ],
    python: `import operator
from typing import TypedDict, Annotated

class State(TypedDict):
    logs: Annotated[list[str], operator.add]  # accumulates
    counter: int                              # last write wins

def step_one(state): return {"logs": ["a"], "counter": 1}
def step_two(state): return {"logs": ["b"], "counter": 2}
# → logs = ["a", "b"], counter = 2`,
    ts: `import { Annotation } from "@langchain/langgraph";

const State = Annotation.Root({
  logs: Annotation<string[]>({
    reducer: (current, update) => current.concat(update),
    default: () => [],
  }),
  counter: Annotation<number>, // last write wins
});`,
    quiz: [
      { q: "Default behaviour when two nodes write the same key (no reducer)?", options: ["Last write wins (overwrite)", "They are summed", "It errors", "Both are kept"], answer: 0, explain: "Without a reducer, the later write replaces the earlier one." },
      { q: "A reducer is a function that…", options: ["Merges old + new values", "Picks a model", "Routes edges", "Saves to disk"], answer: 0, explain: "It decides how an update combines with the existing value." },
      { q: "The most-used reducer in LangGraph is…", options: ["add_messages", "operator.mul", "END", "compile"], answer: 0, explain: "It appends chat messages — every chatbot and agent relies on it." },
    ],
  },

  {
    num: "03",
    title: "Conditional Edges & Routing",
    tag: "CORE",
    blurb: "Branching and loops — the secret behind how agents 'think in a loop'.",
    mermaid: `flowchart LR
  S((START)) --> I["increment"]
  I --> Q{"route: count < 3?"}
  Q -->|loop| I
  Q -->|exit| E((END))`,
    ideas: [
      "<code>add_edge</code> always goes A→B; <code>add_conditional_edges</code> calls a router to decide.",
      "A <b>router function</b> takes state and returns a string naming the next node (or END).",
      "Point a branch back to an earlier node and you have a <b>loop</b>.",
      "Always have an exit branch; <code>recursion_limit</code> (default 25) is a safety net, not a plan.",
    ],
    python: `def route(state):
    return "loop" if state["count"] < 3 else "exit"

builder.add_conditional_edges(
    "increment", route,
    {"loop": "increment", "exit": END},  # "loop" points BACK = a loop
)`,
    ts: `const route = (s) => (s.count < 3 ? "loop" : "exit");

builder.addConditionalEdges("increment", route, {
  loop: "increment", // points BACK = a loop
  exit: END,
});`,
    quiz: [
      { q: "A router function returns…", options: ["A string naming the next node", "A new state", "A model", "Nothing"], answer: 0, explain: "The string is matched against the mapping to pick the destination." },
      { q: "How do you make a loop?", options: ["Point a conditional branch back to an earlier node", "Call invoke twice", "Use END twice", "You can't"], answer: 0, explain: "Edges may point backward — that's the agent loop." },
      { q: "What stops a runaway loop?", options: ["The recursion_limit", "The reducer", "The checkpointer", "START"], answer: 0, explain: "It errors after a step limit (default 25) — a safety net." },
    ],
  },

  {
    num: "04",
    title: "A Real Chatbot",
    tag: "CORE",
    blurb: "Put an LLM inside a graph using messages and the add_messages reducer.",
    mermaid: `flowchart LR
  S((START)) --> C["chatbot<br/>model.invoke(messages)"] --> E((END))`,
    ideas: [
      "A conversation is a <b>list of messages</b> with roles: human, ai, system, tool.",
      "<code>MessagesState</code> / <code>MessagesAnnotation</code> give you a messages key using <code>add_messages</code>.",
      "One node feeds the history to the LLM and returns the reply; the reducer appends it.",
      "A system message sets the assistant's persona.",
    ],
    python: `from langgraph.graph import StateGraph, START, END, MessagesState
from llm_config import get_chat_model

model = get_chat_model()

def chatbot(state: MessagesState):
    return {"messages": [model.invoke(state["messages"])]}

graph = (StateGraph(MessagesState)
    .add_node("chatbot", chatbot)
    .add_edge(START, "chatbot")
    .add_edge("chatbot", END)
    .compile())`,
    ts: `import { StateGraph, START, END, MessagesAnnotation } from "@langchain/langgraph";
import { getChatModel } from "./llmConfig.js";

const model = getChatModel();
const chatbot = async (s) => ({ messages: [await model.invoke(s.messages)] });

const graph = new StateGraph(MessagesAnnotation)
  .addNode("chatbot", chatbot)
  .addEdge(START, "chatbot")
  .addEdge("chatbot", END)
  .compile();`,
    quiz: [
      { q: "Conversations are represented as…", options: ["A list of messages", "A single string", "A graph", "A tool"], answer: 0, explain: "Each message has a role: human, ai, system, or tool." },
      { q: "MessagesState / MessagesAnnotation give you…", options: ["A messages key with the add_messages reducer", "A free LLM", "Memory across calls", "Streaming"], answer: 0, explain: "It's the prebuilt state for chat — appends messages automatically." },
      { q: "A system message is used to…", options: ["Set the assistant's behaviour/persona", "Store tool output", "End the graph", "Count tokens"], answer: 0, explain: "System messages shape how the model behaves." },
    ],
  },

  {
    num: "05",
    title: "Tools & ToolNode",
    tag: "CORE",
    blurb: "Build the agent loop by hand so you understand exactly what an agent is.",
    mermaid: `flowchart LR
  S((START)) --> M["call_model"]
  M --> Q{"tool calls?"}
  Q -->|yes| T["ToolNode"]
  T --> M
  Q -->|no| E((END))`,
    ideas: [
      "A tool is a function + a description the LLM reads to decide when to call it.",
      "The LLM never runs code — it <i>asks</i> (a tool call); your graph executes and reports back.",
      "<code>ToolNode</code> runs whatever tools were requested; <code>tools_condition</code> routes 'tools or END'.",
      "The loop <i>think → act → observe → repeat</i> IS what people mean by 'an agent'.",
    ],
    python: `from langgraph.prebuilt import ToolNode, tools_condition

model = get_chat_model().bind_tools([multiply, add])

builder.add_node("call_model", lambda s: {"messages": [model.invoke(s["messages"])]})
builder.add_node("tools", ToolNode([multiply, add]))
builder.add_edge(START, "call_model")
builder.add_conditional_edges("call_model", tools_condition)
builder.add_edge("tools", "call_model")  # loop back`,
    ts: `import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";

const model = getChatModel().bindTools([multiply, add]);

builder
  .addNode("callModel", async (s) => ({ messages: [await model.invoke(s.messages)] }))
  .addNode("tools", new ToolNode([multiply, add]))
  .addEdge(START, "callModel")
  .addConditionalEdges("callModel", toolsCondition, { tools: "tools", __end__: END })
  .addEdge("tools", "callModel"); // loop back`,
    quiz: [
      { q: "When the LLM 'uses' a tool it actually…", options: ["Asks (returns a tool call); your code runs it", "Executes the function itself", "Writes to disk", "Ends the graph"], answer: 0, explain: "The model only requests; the graph executes and feeds results back." },
      { q: "tools_condition does what?", options: ["Routes to 'tools' if there are tool calls, else END", "Runs the tools", "Builds the model", "Saves state"], answer: 0, explain: "It's a ready-made router checking the last message for tool calls." },
      { q: "ToolNode is responsible for…", options: ["Executing the requested tools", "Choosing a model", "Streaming", "Memory"], answer: 0, explain: "It dispatches each tool call to the matching function." },
    ],
  },

  {
    num: "06",
    title: "The Prebuilt ReAct Agent",
    tag: "CORE",
    blurb: "create_react_agent builds the whole of Module 05 in one line — what you'll type 80% of the time.",
    mermaid: `flowchart LR
  S((START)) --> A["create_react_agent<br/>model + ToolNode + router + loop"] --> E((END))`,
    ideas: [
      "<code>create_react_agent(model, tools=[...])</code> builds the exact loop you wired by hand.",
      "ReAct = Reason + Act: reason, call a tool, observe, repeat until it can answer.",
      "Options: <code>prompt</code> (persona) and <code>checkpointer</code> (memory).",
      "Build a graph by hand only when you need custom control flow.",
    ],
    python: `from langgraph.prebuilt import create_react_agent

agent = create_react_agent(
    get_chat_model(),
    tools=[get_weather],
    prompt="You are a concise weather assistant.",
)
result = agent.invoke({"messages": [("user", "Weather in Tokyo?")]})`,
    ts: `import { createReactAgent } from "@langchain/langgraph/prebuilt";

const agent = createReactAgent({
  llm: getChatModel(),
  tools: [getWeather],
  prompt: "You are a concise weather assistant.",
});
const result = await agent.invoke({ messages: [["user", "Weather in Tokyo?"]] });`,
    quiz: [
      { q: "create_react_agent builds…", options: ["The model + ToolNode + router + loop for you", "A database", "A UI", "A checkpointer only"], answer: 0, explain: "It's the entire Module 05 graph in one call." },
      { q: "'ReAct' stands for…", options: ["Reason + Act", "React.js", "Reactive Agent", "Read + Act"], answer: 0, explain: "The model reasons, then acts via tools, in a loop." },
      { q: "When should you build a graph by hand instead?", options: ["When you need custom control flow", "Always", "Never", "Only for math"], answer: 0, explain: "The prebuilt covers most cases; hand-build for special flows." },
    ],
  },

  {
    num: "07",
    title: "Memory & Checkpointing",
    tag: "CORE",
    blurb: "Two tiny additions make a graph remember across calls — and unlock much more.",
    mermaid: `sequenceDiagram
  participant U as You
  participant G as Graph
  participant C as Checkpointer
  U->>G: invoke(msg, thread_id=1)
  G->>C: load saved state
  C-->>G: prior messages
  G->>G: run node(s)
  G->>C: save new state
  G-->>U: reply`,
    ideas: [
      "Add a <b>checkpointer</b> at compile time and pass a <b>thread_id</b> per call.",
      "Same thread_id → same memory. Different thread_id → a fresh conversation.",
      "<code>MemorySaver</code> for learning; <code>SqliteSaver</code>/<code>PostgresSaver</code> for production.",
      "Checkpointing also enables human-in-the-loop, time travel, and crash recovery.",
    ],
    python: `from langgraph.checkpoint.memory import MemorySaver

graph = builder.compile(checkpointer=MemorySaver())
config = {"configurable": {"thread_id": "1"}}

graph.invoke({"messages": [("user", "Hi, I'm Sam.")]}, config)
graph.invoke({"messages": [("user", "What's my name?")]}, config)  # → "Sam"`,
    ts: `import { MemorySaver } from "@langchain/langgraph";

const graph = builder.compile({ checkpointer: new MemorySaver() });
const config = { configurable: { thread_id: "1" } };

await graph.invoke({ messages: [["user", "Hi, I'm Sam."]] }, config);
await graph.invoke({ messages: [["user", "What's my name?"]] }, config); // → "Sam"`,
    quiz: [
      { q: "Two things needed for memory?", options: ["A checkpointer + a thread_id", "A GPU + internet", "Two models", "START + END"], answer: 0, explain: "The checkpointer saves state; the thread_id says which conversation." },
      { q: "Different thread_id means…", options: ["A separate, independent conversation", "An error", "Faster responses", "No memory at all"], answer: 0, explain: "Each thread_id has its own saved history." },
      { q: "Besides chat history, checkpointing enables…", options: ["Human-in-the-loop & crash recovery", "Faster GPUs", "Cheaper tokens", "Syntax highlighting"], answer: 0, explain: "Durable state is what makes pausing/resuming possible." },
    ],
  },

  {
    num: "08",
    title: "Human-in-the-Loop",
    tag: "CORE",
    blurb: "Pause for human approval with interrupt — what makes agents safe to deploy.",
    mermaid: `flowchart LR
  A["run graph"] --> B["interrupt(...)"]
  B -.->|paused, state saved| H["human answers"]
  H -->|Command(resume=answer)| C["node continues"] --> E((END))`,
    ideas: [
      "Inside a node, <code>interrupt(payload)</code> freezes the graph and saves its state.",
      "The invoke result contains <code>__interrupt__</code> — your signal a human is needed.",
      "Resume on the same thread with <code>Command(resume=answer)</code>; the node continues mid-function.",
      "A checkpointer is required — the pause might last seconds or days.",
    ],
    python: `from langgraph.types import interrupt, Command

def request_approval(state):
    decision = interrupt({"question": f"Approve \${state['amount']}?"})
    return {"status": "approved" if decision == "yes" else "denied"}

result = graph.invoke({"amount": 100}, config)   # → contains __interrupt__
final = graph.invoke(Command(resume="yes"), config)`,
    ts: `import { interrupt, Command } from "@langchain/langgraph";

const requestApproval = (s) => {
  const decision = interrupt({ question: \`Approve \${s.amount}?\` });
  return { status: decision === "yes" ? "approved" : "denied" };
};

const result = await graph.invoke({ amount: 100 }, config); // has __interrupt__
const final = await graph.invoke(new Command({ resume: "yes" }), config);`,
    quiz: [
      { q: "interrupt() does what?", options: ["Pauses the graph and saves state", "Deletes state", "Ends the program", "Calls a tool"], answer: 0, explain: "It hands control back to your app with a payload." },
      { q: "To resume you pass…", options: ["Command(resume=answer) on the same thread", "A new graph", "START", "Nothing"], answer: 0, explain: "The answer becomes interrupt()'s return value." },
      { q: "Why is a checkpointer required?", options: ["The paused state must be saved somewhere", "To call the LLM", "To highlight code", "To stream"], answer: 0, explain: "The pause may be long, so state is persisted and restored on resume." },
    ],
  },

  {
    num: "09",
    title: "Streaming",
    tag: "ADVANCED",
    blurb: "Show progress as it happens with stream() — the typing effect and step logs.",
    mermaid: `flowchart TD
  G["graph.stream(mode=...)"] --> U["'updates': per node"]
  G --> V["'values': full state"]
  G --> M["'messages': per token"]`,
    ideas: [
      "<code>stream()</code> is a drop-in replacement for <code>invoke()</code> with the same input/config.",
      "<code>'updates'</code> → the change after each node (great for status logs).",
      "<code>'values'</code> → the full state after each step (debugging).",
      "<code>'messages'</code> → LLM text token by token (the ChatGPT typing effect).",
    ],
    python: `for token, meta in agent.stream(question, stream_mode="messages"):
    if token.content:
        print(token.content, end="", flush=True)`,
    ts: `const stream = await agent.stream(question, { streamMode: "messages" });
for await (const [token] of stream) {
  if (token.content) process.stdout.write(String(token.content));
}`,
    quiz: [
      { q: "stream_mode='messages' gives…", options: ["LLM output token by token", "The full state", "Per-node updates", "Nothing"], answer: 0, explain: "Use it for the live typewriter effect." },
      { q: "stream_mode='updates' gives…", options: ["The change after each node", "Tokens", "A database", "The model"], answer: 0, explain: "Each chunk is { node_name: its_output }." },
      { q: "stream() vs invoke()?", options: ["stream shows progress as it happens", "stream is always slower", "They're unrelated", "stream needs no input"], answer: 0, explain: "Same inputs; stream yields intermediate results." },
    ],
  },

  {
    num: "10",
    title: "Subgraphs",
    tag: "ADVANCED",
    blurb: "Compose graphs inside graphs to reuse and organize complex flows.",
    mermaid: `flowchart LR
  S((START)) --> R["receive"]
  subgraph SG["preprocess (subgraph)"]
    C["clean"] --> L["label"]
  end
  R --> SG --> E((END))`,
    ideas: [
      "A subgraph is a <b>compiled graph used as a node</b> inside a bigger graph.",
      "When parent and subgraph share state keys, those keys flow in and out automatically.",
      "If schemas differ, wrap the subgraph in a function node that transforms the state.",
      "Benefits: reuse, encapsulation, team ownership, and multi-agent building blocks.",
    ],
    python: `subgraph = sub_builder.compile()         # a normal compiled graph

parent = (StateGraph(State)
    .add_node("receive", receive)
    .add_node("preprocess", subgraph)    # the subgraph IS a node
    .add_edge(START, "receive")
    .add_edge("receive", "preprocess")
    .add_edge("preprocess", END)
    .compile())`,
    ts: `const subgraph = subBuilder.compile();

const parent = new StateGraph(State)
  .addNode("receive", receive)
  .addNode("preprocess", subgraph) // the subgraph IS a node
  .addEdge(START, "receive")
  .addEdge("receive", "preprocess")
  .addEdge("preprocess", END)
  .compile();`,
    quiz: [
      { q: "A subgraph is…", options: ["A compiled graph used as a node", "A reducer", "A tool", "An LLM"], answer: 0, explain: "Compiled graphs are runnables, and nodes are runnables." },
      { q: "When parent & subgraph share state keys…", options: ["They flow in and out automatically", "You must copy them manually", "It errors", "Memory is lost"], answer: 0, explain: "Shared keys merge just like any other node's output." },
      { q: "Main benefit of subgraphs?", options: ["Reuse & encapsulation", "Faster tokens", "Cheaper API", "No code"], answer: 0, explain: "Build once, drop into many parents; hide complexity." },
    ],
  },

  {
    num: "11",
    title: "Multi-Agent Systems",
    tag: "ADVANCED",
    blurb: "A supervisor routes each request to the right specialist agent.",
    mermaid: `flowchart TD
  U["user"] --> S{"supervisor: which specialist?"}
  S -->|math| M["math_agent"]
  S -->|weather| W["weather_agent"]
  M --> E((END))
  W --> E`,
    ideas: [
      "Split one over-loaded agent into focused <b>specialists</b> (each a ReAct agent).",
      "A <b>supervisor</b> node decides who handles the request; a conditional edge routes there.",
      "Focused agents (fewer tools) make fewer wrong tool choices.",
      "Real systems often loop supervisor → worker → supervisor until done.",
    ],
    python: `def supervisor(state):
    choice = decide(state["messages"][-1].content)  # "math" or "weather"
    return {"next": choice}

builder.add_conditional_edges(
    "supervisor", lambda s: s["next"],
    {"math": "math", "weather": "weather"},
)`,
    ts: `const supervisor = async (s) => {
  const choice = await decide(s.messages.at(-1).content); // "math" | "weather"
  return { next: choice };
};

builder.addConditionalEdges("supervisor", (s) => s.next, {
  math: "math", weather: "weather",
});`,
    quiz: [
      { q: "A supervisor's job is to…", options: ["Route each request to the right specialist", "Run all tools", "Store memory", "Stream tokens"], answer: 0, explain: "It triages, then a conditional edge sends work to a specialist." },
      { q: "Each specialist is typically…", options: ["A focused ReAct agent", "A reducer", "A checkpointer", "A system message"], answer: 0, explain: "Specialists are agents with only the tools they need." },
      { q: "Routing is implemented with…", options: ["A router node + conditional edges", "A new library", "A database", "START only"], answer: 0, explain: "It's the same conditional-edge pattern from Module 03." },
    ],
  },

  {
    num: "12",
    title: "Capstone: Research Assistant",
    tag: "PROJECT",
    blurb: "Assemble tools + ReAct + memory + streaming into one real application.",
    mermaid: `flowchart LR
  U["you"] --> A["ReAct agent"]
  A --> Q{"need info?"}
  Q -->|yes| T["web_search / calculator"]
  T --> A
  Q -->|no| R["streamed answer"]
  A <-->|remembers| CP[("checkpointer")]`,
    ideas: [
      "No new LangGraph concept — pure <b>assembly</b> of Modules 05, 06, 07, 09.",
      "Tools: a keyless web search (stdlib / built-in fetch) + an eval-free calculator.",
      "Memory (checkpointer + thread_id) lets follow-ups like 'summarize that' work.",
      "Streaming shows the agent thinking in real time.",
    ],
    python: `agent = create_react_agent(
    get_chat_model(),
    tools=[web_search, calculator],
    prompt="You are a helpful research assistant.",
    checkpointer=MemorySaver(),
)
# Turn 2 ('summarize that') works because of memory on the same thread_id.`,
    ts: `const agent = createReactAgent({
  llm: getChatModel(),
  tools: [webSearch, calculator],
  prompt: "You are a helpful research assistant.",
  checkpointer: new MemorySaver(),
});
// Turn 2 ('summarize that') works because of memory on the same thread_id.`,
    quiz: [
      { q: "The capstone introduces which NEW LangGraph concept?", options: ["None — it's assembly of earlier ones", "Quantum graphs", "A new reducer", "Blockchain"], answer: 0, explain: "Mastery is composing the pieces you already learned." },
      { q: "Why does web_search degrade gracefully?", options: ["So offline/local users still get an answer", "To save money", "To stream faster", "To avoid memory"], answer: 0, explain: "On a network error it tells the agent to answer from general knowledge." },
      { q: "Turn 2 ('summarize that') works because of…", options: ["Memory (checkpointer + thread_id)", "Luck", "A new tool", "Streaming"], answer: 0, explain: "The same thread_id restores the prior context." },
    ],
  },
];
