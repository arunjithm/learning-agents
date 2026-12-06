"use client";
// Maps diagram ids used in MDX (<Diagram id="..."/>) to their React components.
// A lesson can name a diagram before it exists: the MDX fallback content is shown until it is registered here.
import type { ComponentType } from "react";
import { LadderHero, Tokenisation, AssistantFlow, AgentLoop, AutonomyDial, AnatomyPreview } from "./lesson01";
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
};


export function DiagramView({ id }: { id: string }) {
  const C = diagrams[id];
  return C ? <C /> : null;
}
