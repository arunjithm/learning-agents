"use client";
// Maps diagram ids used in MDX (<Diagram id="..."/>) to their React components.
// A lesson can name a diagram before it exists: the MDX fallback content is shown until it is registered here.
import type { ComponentType } from "react";
import { LadderHero, Tokenisation, AssistantFlow, AgentLoop, AutonomyDial, AnatomyPreview } from "./lesson01";
import { SingleVsMulti, ExplodedAgent, DecompositionTree, TelephoneGame, VersionDrift, Sandbox, SdlcSwimlane, GatePipeline, InjectionDemo, ModelRouter, ArchitectureHero, CapstoneHero } from "./heroes";
import { MultiAgentArchitecture, ThreePatterns, ContextDrift, MemoryVsState, PermissionLadder, ExecutionLoop, ReactTerminal, EvalScorecard, DisagreementFlow, CommPatterns, ContextWindow, ArtefactLifecycle, ToolRoundtrip, MetricsDashboard, CostTradeoff, FallbackChain } from "./inline";
import { AgentsVsSkillsHero, SubagentDelegation, SkillLoading, SkillOrAgent, SampleRunHero, TranscriptStep1, TranscriptStep2, TranscriptStep3, TranscriptStep4, TranscriptStep5, TranscriptStep6, ContextLedger } from "./agents-skills";
import { CostGuardHero, LoopCostMeter, CostDefenceLayers, LoopSignals } from "./cost-control";
import { FdeLoopHero, FourD, FourDecisions, ApiAgentLoop, CcWorkflow, PermissionModes, HandsOffRun, McpArchitecture, McpPrimitives, ExtensionPicker, UseCaseScorer, PilotTimeline, AdoptionPhases } from "./fde";
import { OrchestraHero, PatternGallery, WorkflowGraph, StateMachine, FailureRouter } from "./lesson05";

export const diagrams: Record<string, ComponentType> = {
  "ladder-llm-to-agent": LadderHero,
  tokenisation: Tokenisation,
  "assistant-flow": AssistantFlow,
  "agent-loop": AgentLoop,
  "autonomy-dial": AutonomyDial,
  "anatomy-preview": AnatomyPreview,
  "workflow-token": OrchestraHero,
  "pattern-gallery": PatternGallery,
  "workflow-graph": WorkflowGraph,
  "state-machine": StateMachine,
  "failure-router": FailureRouter,
  "target-architecture": OrchestraHero,
  "multi-agent-architecture": MultiAgentArchitecture,
  "three-patterns": ThreePatterns,
  "context-drift": ContextDrift,
  "memory-vs-state": MemoryVsState,
  "permission-ladder": PermissionLadder,
  "execution-loop": ExecutionLoop,
  "react-terminal": ReactTerminal,
  "eval-scorecard": EvalScorecard,
  "disagreement-flow": DisagreementFlow,
  "comm-patterns": CommPatterns,
  "context-window": ContextWindow,
  "artefact-lifecycle": ArtefactLifecycle,
  "tool-roundtrip": ToolRoundtrip,
  "metrics-dashboard": MetricsDashboard,
  "cost-tradeoff": CostTradeoff,
  "fallback-chain": FallbackChain,
  "single-vs-multi": SingleVsMulti,
  "exploded-agent": ExplodedAgent,
  "decomposition-tree": DecompositionTree,
  "telephone-game": TelephoneGame,
  "version-drift": VersionDrift,
  "sandbox": Sandbox,
  "sdlc-swimlane": SdlcSwimlane,
  "gate-pipeline": GatePipeline,
  "injection-demo": InjectionDemo,
  "model-router": ModelRouter,
  "architecture-hero": ArchitectureHero,
  "capstone-hero": CapstoneHero,
  "agents-vs-skills": AgentsVsSkillsHero,
  "subagent-delegation": SubagentDelegation,
  "skill-loading": SkillLoading,
  "skill-or-agent": SkillOrAgent,
  "sample-run": SampleRunHero,
  "cost-guard": CostGuardHero,
  "loop-cost-meter": LoopCostMeter,
  "cost-defence-layers": CostDefenceLayers,
  "loop-signals": LoopSignals,
  "transcript-step1": TranscriptStep1,
  "transcript-step2": TranscriptStep2,
  "transcript-step3": TranscriptStep3,
  "transcript-step4": TranscriptStep4,
  "transcript-step5": TranscriptStep5,
  "transcript-step6": TranscriptStep6,
  "context-ledger": ContextLedger,
  "fde-loop": FdeLoopHero,
  "ai-fluency-4d": FourD,
  "four-decisions": FourDecisions,
  "api-agent-loop": ApiAgentLoop,
  "cc-workflow": CcWorkflow,
  "permission-modes": PermissionModes,
  "hands-off-run": HandsOffRun,
  "mcp-architecture": McpArchitecture,
  "mcp-primitives": McpPrimitives,
  "extension-picker": ExtensionPicker,
  "use-case-scorer": UseCaseScorer,
  "pilot-timeline": PilotTimeline,
  "adoption-phases": AdoptionPhases,
};


export function DiagramView({ id }: { id: string }) {
  const C = diagrams[id];
  return C ? <C /> : null;
}
