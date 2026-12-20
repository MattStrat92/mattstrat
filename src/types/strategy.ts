import type { Node, Edge } from '@xyflow/react';

/**
 * Node colour families matching the MattStrat visual language:
 * - context (Blue): Context / Data / Fact / Observation
 * - tension (Amber): Tension / Challenge / Risk
 * - insight (Purple): Insight / Hypothesis
 * - move (Emerald): Strategic Move / Opportunity / Digital Experience / Proof Point
 * - kpi (Slate): KPI / Commercial Outcome
 */
export type NodeCategory = 'context' | 'tension' | 'insight' | 'move' | 'kpi';

export type StickySubtype =
  | 'Context'
  | 'Fact'
  | 'Observation'
  | 'Tension'
  | 'Challenge'
  | 'Risk'
  | 'Insight'
  | 'Hypothesis'
  | 'Strategic Move'
  | 'Opportunity'
  | 'Proof Point'
  | 'KPI';

export interface StickyNodeData {
  kind: 'sticky';
  title: string;
  body: string;
  category: NodeCategory;
  subtype: StickySubtype;
  createdBy?: 'user' | 'agent';
  [key: string]: unknown;
}

export type FrameworkTemplateId =
  | 'diagnosis_journey'
  | 'three_cs'
  | 'four_ps'
  | 'brand_pyramid'
  | 'jtbd'
  | 'customer_journey'
  | 'plan_30_90_180'
  | 'risk_impact';

export interface FrameworkSection {
  id: string;
  label: string;
  placeholder: string;
  content: string;
  accent?: NodeCategory;
}

export interface FrameworkNodeData {
  kind: 'framework';
  templateId: FrameworkTemplateId;
  title: string;
  subtitle: string;
  layout: 'columns' | 'stack' | 'matrix';
  sections: FrameworkSection[];
  [key: string]: unknown;
}

export interface SourceNodeData {
  kind: 'source';
  title: string;
  sourceType: 'url' | 'note' | 'image' | 'file';
  url?: string;
  fileName?: string;
  mediaDataUrl?: string;
  content: string;
  category: NodeCategory;
  [key: string]: unknown;
}

export interface GroupNodeData {
  kind: 'group';
  title: string;
  accent: NodeCategory;
  [key: string]: unknown;
}

export type StrategyNodeData =
  | StickyNodeData
  | FrameworkNodeData
  | SourceNodeData
  | GroupNodeData;

export type StrategyNode = Node<StrategyNodeData>;

export type EdgeStyleMode = 'bezier' | 'smoothstep' | 'straight';

export interface StrategyEdgeData {
  label?: string;
  styleMode?: EdgeStyleMode;
  animated?: boolean;
  [key: string]: unknown;
}

export type StrategyEdge = Edge<StrategyEdgeData>;

export type AgentMode = 'stress_test' | 'insight_unpacker' | 'research' | 'architect';

export type AgentScope = 'board' | 'selected' | 'cluster';

export interface CanvasMutationNode {
  tempId: string;
  kind?: 'sticky' | 'framework' | 'source';
  title: string;
  body: string;
  category: NodeCategory;
  subtype?: StickySubtype;
  templateId?: FrameworkTemplateId;
  url?: string;
  relativeColumn?: number;
  relativeRow?: number;
}

export interface CanvasMutationEdge {
  sourceTempId: string;
  targetTempId: string;
  label?: string;
}

export interface CanvasMutationUpdate {
  nodeId: string;
  title?: string;
  body?: string;
  category?: NodeCategory;
}

export interface CanvasMutations {
  createNodes: CanvasMutationNode[];
  createEdges: CanvasMutationEdge[];
  updateNodes?: CanvasMutationUpdate[];
  applied?: boolean;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  mode: AgentMode;
  content: string;
  questions?: string[];
  bullets?: string[];
  mutations?: CanvasMutations;
  timestamp: number;
  engine?: 'gemini' | 'proxy' | 'local';
  scopeUsed?: AgentScope;
  contextNodeCount?: number;
}

export interface BoardRecord {
  id: string;
  name: string;
  description: string;
  nodes: StrategyNode[];
  edges: StrategyEdge[];
  chat: AgentMessage[];
  updatedAt: number;
  createdAt: number;
}

export interface AIConfig {
  apiKey: string;
  model: string;
  proxyUrl: string;
  customRules: string;
}

export interface HistorySnapshot {
  nodes: StrategyNode[];
  edges: StrategyEdge[];
}
