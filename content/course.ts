// The course outline. Adding a topic set = add a part (if needed) and lesson entries here,
// then drop one MDX file per lesson into content/lessons/. Nothing else changes.

export type Part = {
  id: string;
  number: number;
  title: string;
  blurb: string;
  color: string; // CSS colour used for accents in this part
};

export type LessonEntry = {
  number: number;
  slug: string;
  part: string;
  title: string;
  short: string;
  question: string;
};

export const parts: Part[] = [
  { id: "foundations", number: 1, title: "Foundations", blurb: "What an agent is, how it is built, and how it decides.", color: "#818cf8" },
  { id: "orchestration", number: 2, title: "Orchestration", blurb: "Coordinating many agents into one dependable process.", color: "#2dd4bf" },
  { id: "knowledge-tools", number: 3, title: "Knowledge and Tools", blurb: "Giving agents the right information and safe hands.", color: "#fbbf24" },
  { id: "se-agents", number: 4, title: "Software Engineering Agents", blurb: "Dividing the software lifecycle and proving quality.", color: "#c084fc" },
  { id: "governance-build", number: 5, title: "Governance and Build", blurb: "Safety, models, technology choices and the capstone.", color: "#fb7185" },
  { id: "hands-on", number: 6, title: "Hands-on: Agents and Skills", blurb: "Create real subagents and skills, and watch them work in a sample repository.", color: "#38bdf8" },
  { id: "operations", number: 7, title: "Running Agents in Production", blurb: "Keeping real agent systems affordable, observable and under control.", color: "#a3e635" },
];

export const lessons: LessonEntry[] = [
  { number: 1, slug: "understanding-the-ai-agent", part: "foundations", title: "Understanding the AI Agent", short: "AI agent", question: "If an LLM can already reason and write code, why do we need an agent at all?" },
  { number: 2, slug: "single-vs-multi-agent", part: "foundations", title: "Single-Agent vs Multi-Agent Architecture", short: "Multi-agent", question: "Should one agent do everything, or should specialists work together?" },
  { number: 3, slug: "anatomy-of-an-agent", part: "foundations", title: "Anatomy of an AI Agent", short: "Anatomy", question: "What actually makes an agent function?" },
  { number: 4, slug: "think-plan-decide", part: "foundations", title: "How Agents Think, Plan and Decide", short: "Planning", question: "How does an agent decide what to do next?" },
  { number: 5, slug: "orchestration", part: "orchestration", title: "Orchestration: The Control Plane", short: "Orchestration", question: "How does the system coordinate work?" },
  { number: 6, slug: "communication-and-handoffs", part: "orchestration", title: "Agent Communication, Contracts and Handoffs", short: "Handoffs", question: "How do agents exchange reliable work products?" },
  { number: 7, slug: "context-knowledge-memory", part: "knowledge-tools", title: "Context, Knowledge and Memory Architecture", short: "Knowledge", question: "How does every agent work from the right information?" },
  { number: 8, slug: "tools-and-environments", part: "knowledge-tools", title: "Tools, Integrations and Execution Environments", short: "Tools", question: "How do agents safely interact with real systems?" },
  { number: 9, slug: "agents-across-the-sdlc", part: "se-agents", title: "Applying Agents to the Software Lifecycle", short: "SDLC agents", question: "How should software work be divided among agents?" },
  { number: 10, slug: "quality-and-evaluation", part: "se-agents", title: "Quality Engineering and Agent Evaluation", short: "Evaluation", question: "How do we know the system is producing good work?" },
  { number: 11, slug: "security-and-governance", part: "governance-build", title: "Reliability, Security and Governance", short: "Governance", question: "How do we prevent unsafe or uncontrolled behaviour?" },
  { number: 12, slug: "models-and-routing", part: "governance-build", title: "Models, Routing and Cost Optimisation", short: "Model routing", question: "Which model should perform which task, and why?" },
  { number: 13, slug: "choosing-the-architecture", part: "governance-build", title: "Choosing the Architecture and Technology", short: "Tech choice", question: "How do we translate the concepts into a real system?" },
  { number: 14, slug: "build-lab-and-capstone", part: "governance-build", title: "Build Laboratory and Capstone", short: "Capstone", question: "How do we build, test and improve the complete system?" },
  { number: 15, slug: "creating-agents-and-skills", part: "hands-on", title: "Creating Agents and Skills", short: "Agents & skills", question: "How do you create an agent, how do you create a skill, and which one does a job need?" },
  { number: 16, slug: "sample-project-walkthrough", part: "hands-on", title: "Sample Project: Agents and Skills at Work", short: "Sample project", question: "What does a repository with agents and skills look like, and what happens when you use them?" },
  { number: 17, slug: "controlling-agent-costs", part: "operations", title: "Controlling Cost When Agents Loop", short: "Cost control", question: "How do you stop a looping agent from running up the bill?" },
];

export const partById = (id: string) => parts.find((p) => p.id === id)!;
export const pad = (n: number) => String(n).padStart(2, "0");
