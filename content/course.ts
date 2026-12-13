// The course outline. Adding a topic set = add a part (if needed) and lesson entries here,
// then drop one MDX file per lesson into content/lessons/. Nothing else changes.

export type Part = {
  id: string;
  number: number;
  title: string;
  blurb: string;
  color: string; // CSS colour used for accents in this part
  track?: { href: string; label: string }; // a self-contained learning path with its own hub page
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
  { id: "fde", number: 8, title: "Claude FDE Path", blurb: "The Forward Deployed Engineer path: build with Claude inside a customer's business, then prove it and scale it. Every lesson has beginner, intermediate and expert levels.", color: "#f97316", track: { href: "/fde", label: "FDE path" } },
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
  { number: 18, slug: "fde-role-and-ai-fluency", part: "fde", title: "The FDE Role and AI Fluency", short: "FDE & fluency", question: "What does a Forward Deployed Engineer actually do, and how do you work well with AI while doing it?" },
  { number: 19, slug: "claude-platform-foundations", part: "fde", title: "Claude Platform and Model Foundations", short: "Platform", question: "Which entry point, features, model and context should a Claude solution start with?" },
  { number: 20, slug: "claude-code-for-fdes", part: "fde", title: "Claude Code: From First Prompt to Hands-off Runs", short: "Claude Code", question: "How do you use Claude Code inside a customer's codebase, and trust it to run on its own?" },
  { number: 21, slug: "mcp-connecting-systems", part: "fde", title: "Connecting Customer Systems with MCP", short: "MCP", question: "How do you connect Claude to a customer's tools and data in a reusable, safe way?" },
  { number: 22, slug: "agent-skills-and-plugins", part: "fde", title: "Packaging Know-how with Skills and Plugins", short: "Skills & plugins", question: "How do you turn what works into something a customer's whole team can reuse?" },
  { number: 23, slug: "delivery-methodology", part: "fde", title: "Delivery: Qualify, Pilot, Measure", short: "Delivery", question: "How do you pick the right use case, run a pilot and prove it worked?" },
  { number: 24, slug: "driving-enterprise-adoption", part: "fde", title: "Driving Enterprise Adoption", short: "Adoption", question: "How do you move a customer from a successful pilot to everyday use across the company?" },
];

export const partById = (id: string) => parts.find((p) => p.id === id)!;
export const pad = (n: number) => String(n).padStart(2, "0");
