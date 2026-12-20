import type { AgentMode, NodeCategory, StickySubtype } from '../types/strategy';

export interface CategoryMeta {
  id: NodeCategory;
  label: string;
  shortLabel: string;
  description: string;
  // Tailwind classes for crisp light/dark node cards
  cardBg: string;
  cardBorder: string;
  cardSelectedBorder: string;
  headerBg: string;
  badgeBg: string;
  badgeText: string;
  dotColor: string;
  hex: string;
  defaultSubtype: StickySubtype;
}

export const CATEGORY_META: Record<NodeCategory, CategoryMeta> = {
  context: {
    id: 'context',
    label: 'Context / Data / Fact',
    shortLabel: 'Context',
    description: 'Observations, facts, research and baseline truths',
    cardBg: 'bg-blue-50/85 dark:bg-blue-950/35',
    cardBorder: 'border-blue-200/90 dark:border-blue-800/70',
    cardSelectedBorder: 'ring-2 ring-blue-500/60 border-blue-500 dark:border-blue-400',
    headerBg: 'bg-blue-100/70 dark:bg-blue-900/40',
    badgeBg: 'bg-blue-500/15 dark:bg-blue-400/20',
    badgeText: 'text-blue-700 dark:text-blue-300',
    dotColor: 'bg-blue-500',
    hex: '#3b82f6',
    defaultSubtype: 'Context',
  },
  tension: {
    id: 'tension',
    label: 'Tension / Challenge / Risk',
    shortLabel: 'Tension',
    description: 'Friction, unmet needs, blind spots and commercial risk',
    cardBg: 'bg-amber-50/85 dark:bg-amber-950/35',
    cardBorder: 'border-amber-200/90 dark:border-amber-800/70',
    cardSelectedBorder: 'ring-2 ring-amber-500/60 border-amber-500 dark:border-amber-400',
    headerBg: 'bg-amber-100/70 dark:bg-amber-900/40',
    badgeBg: 'bg-amber-500/15 dark:bg-amber-400/20',
    badgeText: 'text-amber-800 dark:text-amber-300',
    dotColor: 'bg-amber-500',
    hex: '#f59e0b',
    defaultSubtype: 'Tension',
  },
  insight: {
    id: 'insight',
    label: 'Insight / Hypothesis',
    shortLabel: 'Insight',
    description: 'Sharp human truths, reframes and testable hypotheses',
    cardBg: 'bg-purple-50/85 dark:bg-purple-950/35',
    cardBorder: 'border-purple-200/90 dark:border-purple-800/70',
    cardSelectedBorder: 'ring-2 ring-purple-500/60 border-purple-500 dark:border-purple-400',
    headerBg: 'bg-purple-100/70 dark:bg-purple-900/40',
    badgeBg: 'bg-purple-500/15 dark:bg-purple-400/20',
    badgeText: 'text-purple-700 dark:text-purple-300',
    dotColor: 'bg-purple-500',
    hex: '#8b5cf6',
    defaultSubtype: 'Insight',
  },
  move: {
    id: 'move',
    label: 'Strategic Move / Proof',
    shortLabel: 'Move',
    description: 'Opportunities, digital experiences and proof points',
    cardBg: 'bg-emerald-50/85 dark:bg-emerald-950/35',
    cardBorder: 'border-emerald-200/90 dark:border-emerald-800/70',
    cardSelectedBorder: 'ring-2 ring-emerald-500/60 border-emerald-500 dark:border-emerald-400',
    headerBg: 'bg-emerald-100/70 dark:bg-emerald-900/40',
    badgeBg: 'bg-emerald-500/15 dark:bg-emerald-400/20',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    dotColor: 'bg-emerald-500',
    hex: '#10b981',
    defaultSubtype: 'Strategic Move',
  },
  kpi: {
    id: 'kpi',
    label: 'KPI / Commercial Outcome',
    shortLabel: 'KPI',
    description: 'Measurable targets, pipeline impact and retention levers',
    cardBg: 'bg-slate-100/90 dark:bg-slate-800/65',
    cardBorder: 'border-slate-300/90 dark:border-slate-600/80',
    cardSelectedBorder: 'ring-2 ring-slate-500/60 border-slate-600 dark:border-slate-300',
    headerBg: 'bg-slate-200/75 dark:bg-slate-700/60',
    badgeBg: 'bg-slate-500/15 dark:bg-slate-400/20',
    badgeText: 'text-slate-700 dark:text-slate-200',
    dotColor: 'bg-slate-500',
    hex: '#64748b',
    defaultSubtype: 'KPI',
  },
};

export const CATEGORY_ORDER: NodeCategory[] = ['context', 'tension', 'insight', 'move', 'kpi'];

export const SUBTYPE_TO_CATEGORY: Record<StickySubtype, NodeCategory> = {
  Context: 'context',
  Fact: 'context',
  Observation: 'context',
  Tension: 'tension',
  Challenge: 'tension',
  Risk: 'tension',
  Insight: 'insight',
  Hypothesis: 'insight',
  'Strategic Move': 'move',
  Opportunity: 'move',
  'Proof Point': 'move',
  KPI: 'kpi',
};

export const SUBTYPES_BY_CATEGORY: Record<NodeCategory, StickySubtype[]> = {
  context: ['Context', 'Fact', 'Observation'],
  tension: ['Tension', 'Challenge', 'Risk'],
  insight: ['Insight', 'Hypothesis'],
  move: ['Strategic Move', 'Opportunity', 'Proof Point'],
  kpi: ['KPI'],
};

export const EDGE_LABEL_PRESETS = [
  'drives',
  'blocks',
  'validates',
  'informs',
  'unlocks',
  'challenges',
  'measures',
  'compounds',
];

export interface AgentModeMeta {
  id: AgentMode;
  label: string;
  shortLabel: string;
  description: string;
  placeholder: string;
  quickPrompts: string[];
  accentClass: string;
}

export const AGENT_MODES: Record<AgentMode, AgentModeMeta> = {
  stress_test: {
    id: 'stress_test',
    label: 'Stress-Test',
    shortLabel: 'Stress-Test',
    description: 'Devil’s advocate critique, ROI gaps and 3 sharp CMO pushback questions.',
    placeholder: 'Ask MattStrat to pressure-test this board or a specific hypothesis…',
    quickPrompts: [
      'Pressure-test this board for weak assumptions and missing ROI links',
      'What would a sceptical CFO cut first from this plan?',
      'Spot any generic agency fluff and sharpen the positioning',
    ],
    accentClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700',
  },
  insight_unpacker: {
    id: 'insight_unpacker',
    label: 'Insight Unpacker',
    shortLabel: 'Unpack',
    description: 'Turn raw notes into Observation → Tension → Insight → Opportunity nodes.',
    placeholder: 'Paste raw notes, interview snippets or research dumps to unpack…',
    quickPrompts: [
      'Unpack the selected notes into Observation → Tension → Insight → Opportunity',
      'Buyers say our product feels enterprise-grade but demos stall after security review.',
      'Turn this board’s tensions into sharper human insights and testable moves',
    ],
    accentClass: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700',
  },
  research: {
    id: 'research',
    label: 'Research & Synthesis',
    shortLabel: 'Synthesise',
    description: 'Condense briefs, contexts or boards into executive bullets and proof points.',
    placeholder: 'Paste a brief, article excerpt or ask for an executive synthesis…',
    quickPrompts: [
      'Synthesise the current board into a sharp C-suite executive brief',
      'Extract key proof points and evidence gaps from these nodes',
      'Create a concise narrative spine from diagnosis to KPIs',
    ],
    accentClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
  },
  architect: {
    id: 'architect',
    label: 'Canvas Architect',
    shortLabel: 'Architect',
    description: 'Spawn linked nodes, strategic sequences or frameworks directly onto the canvas.',
    placeholder: 'Describe a framework or strategic flow to build onto the board…',
    quickPrompts: [
      'Map a multi-year brand-led growth framework from awareness to retention',
      'Build a B2B enterprise demand-to-pipeline flow with commercial KPIs',
      'Add a 30/90/180-day execution track linked to this strategy',
    ],
    accentClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
  },
};

export const AGENT_MODE_ORDER: AgentMode[] = [
  'stress_test',
  'insight_unpacker',
  'research',
  'architect',
];

export const DEFAULT_SYSTEM_RULES = `You are MattStrat, a senior-level brand, digital and commercial strategy copilot.

Non-negotiable voice and editorial rules:
- Write strictly in British English (analyse, organisation, prioritisation, colour, optimise, programme, licence).
- Use zero Oxford commas (write "brand, digital and commercial" rather than "brand, digital, and commercial").
- Zero buzzword filler, zero sycophancy and zero generic agency fluff. Be candid, incisive and commercially grounded.
- Every strategic recommendation must tie back to buyer behaviour, competitive differentiation or measurable commercial ROI.
- Keep responses tight, structured and scannable for a senior strategist or CMO.`;
