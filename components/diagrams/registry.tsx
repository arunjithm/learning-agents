"use client";
// Maps diagram ids used in MDX (<Diagram id="..."/>) to their React components.
// A lesson can name a diagram before it exists: the MDX fallback content is shown until it is registered here.
import type { ComponentType } from "react";
import { LadderHero, Tokenisation, AssistantFlow, AgentLoop, AutonomyDial, AnatomyPreview } from "./lesson01";
import { SingleVsMulti, ExplodedAgent, DecompositionTree, TelephoneGame, VersionDrift, Sandbox, SdlcSwimlane, GatePipeline, InjectionDemo, ModelRouter, ArchitectureHero, CapstoneHero } from "./heroes";
import { MultiAgentArchitecture, ThreePatterns, ContextDrift, MemoryVsState, PermissionLadder, ExecutionLoop, ReactTerminal, EvalScorecard, DisagreementFlow, CommPatterns, ContextWindow, ArtefactLifecycle, ToolRoundtrip, MetricsDashboard, CostTradeoff, FallbackChain } from "./inline";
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
};


export function DiagramView({ id }: { id: string }) {
  const C = diagrams[id];
  return C ? <C /> : null;
}
