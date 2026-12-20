import type {
  AIConfig,
  AgentMode,
  AgentScope,
  CanvasMutations,
  StrategyEdge,
  StrategyNode,
} from '../types/strategy';
import { DEFAULT_SYSTEM_RULES } from '../constants/strategy';
import { getScopedContext } from '../utils/canvasContext';

export interface StrategyAgentResponse {
  content: string;
  questions?: string[];
  bullets?: string[];
  mutations?: CanvasMutations;
  engine: 'gemini' | 'proxy' | 'local';
  scopeUsed: AgentScope;
  contextNodeCount: number;
}

const MODE_INSTRUCTIONS: Record<AgentMode, string> = {
  stress_test: `MODE: STRESS-TEST (Devil's Advocate)
- Challenge weak assumptions, circular logic, missing commercial ROI links and generic agency fluff.
- Return a concise, hard-hitting critique in "content".
- Return exactly 3 sharp C-suite / CMO-level pushback questions in "questions".
- Optionally return 1 to 3 "createNodes" (category: "tension" or "kpi") representing the sharpest blind spots or missing proof points to drop onto the canvas.`,

  insight_unpacker: `MODE: INSIGHT UNPACKER
- Convert the user's raw notes/research dump (and/or scoped canvas nodes) into a crisp 4-step chain:
  1) Observation (category: "context", subtype: "Observation", relativeColumn: 0)
  2) Tension (category: "tension", subtype: "Tension", relativeColumn: 1)
  3) Human Insight (category: "insight", subtype: "Insight", relativeColumn: 2)
  4) Strategic Opportunity (category: "move", subtype: "Opportunity", relativeColumn: 3)
- Link them sequentially in "createEdges" using sharp verbs ("surfaces", "reframes into", "unlocks").
- Explain the strategic leap concisely in "content".`,

  research: `MODE: RESEARCH & SYNTHESIS
- Summarise the scoped canvas context and/or user text into sharp executive bullets.
- Populate "bullets" with 3 to 6 concise, high-signal takeaways or proof points.
- Optionally propose 2 to 3 "createNodes" (Proof Points or Context facts) if useful to pin to the board.`,

  architect: `MODE: CANVAS ARCHITECT
- Translate the user's natural-language command into a structured set of connected nodes (4 to 6 nodes) and/or a framework node ("kind": "framework", "templateId": one of diagnosis_journey, three_cs, four_ps, brand_pyramid, jtbd, customer_journey, plan_30_90_180, risk_impact).
- Use left-to-right "relativeColumn" indices (0, 1, 2, 3...) and "relativeRow" (0, 1) so nodes lay out cleanly.
- Connect every step cleanly in "createEdges" with sharp verbs ("drives", "validates", "measures", "unlocks").`,
};

function buildPrompt(
  prompt: string,
  mode: AgentMode,
  serialisedContext: string,
  customRules: string
): string {
  return `${customRules || DEFAULT_SYSTEM_RULES}

${MODE_INSTRUCTIONS[mode]}

LIVE CANVAS STATE (JSON):
${serialisedContext}

USER REQUEST:
${prompt}

OUTPUT CONTRACT:
Respond ONLY with valid JSON matching this exact shape (no markdown fences, no commentary outside JSON):
{
  "content": "Concise senior strategist response in British English with zero Oxford commas.",
  "questions": ["Optional sharp CMO question 1", "Question 2", "Question 3"],
  "bullets": ["Optional crisp executive bullet 1"],
  "mutations": {
    "createNodes": [
      {
        "tempId": "m1",
        "kind": "sticky",
        "title": "Short crisp title (3-6 words)",
        "body": "Tight, commercially grounded point.",
        "category": "context | tension | insight | move | kpi",
        "subtype": "Observation | Tension | Insight | Opportunity | Proof Point | Risk | KPI | Strategic Move",
        "relativeColumn": 0,
        "relativeRow": 0
      }
    ],
    "createEdges": [
      { "sourceTempId": "m1", "targetTempId": "m2", "label": "drives" }
    ]
  }
}`;
}

function parseJsonResponse(raw: string): Partial<StrategyAgentResponse> {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  const parsed = JSON.parse(cleaned);
  return {
    content: typeof parsed.content === 'string' ? parsed.content : 'Strategy analysis ready.',
    questions: Array.isArray(parsed.questions) ? parsed.questions.slice(0, 5) : undefined,
    bullets: Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 8) : undefined,
    mutations:
      parsed.mutations &&
      Array.isArray(parsed.mutations.createNodes) &&
      parsed.mutations.createNodes.length > 0
        ? {
            createNodes: parsed.mutations.createNodes,
            createEdges: Array.isArray(parsed.mutations.createEdges)
              ? parsed.mutations.createEdges
              : [],
            applied: false,
          }
        : undefined,
  };
}

/**
 * Intelligent offline / zero-key strategist engine.
 * Reads the real canvas nodes & edges and produces structured British English
 * critiques, unpacked Insight chains, syntheses or architect node clusters so
 * every interaction and "Add to Canvas" action works cleanly offline or prior
 * to adding a Gemini API key.
 */
function runLocalStrategist(
  prompt: string,
  mode: AgentMode,
  scopedNodes: StrategyNode[],
  scopedEdges: StrategyEdge[],
  scopeUsed: AgentScope
): StrategyAgentResponse {
  const stickies = scopedNodes.filter((n) => n.data.kind === 'sticky');
  const countByCat = (cat: string) =>
    stickies.filter((n) => n.data.kind === 'sticky' && n.data.category === cat).length;

  const tensions = stickies.filter((n) => n.data.kind === 'sticky' && n.data.category === 'tension');
  const kpis = stickies.filter((n) => n.data.kind === 'sticky' && n.data.category === 'kpi');
  const insights = stickies.filter((n) => n.data.kind === 'sticky' && n.data.category === 'insight');
  const moves = stickies.filter((n) => n.data.kind === 'sticky' && n.data.category === 'move');

  const trimmedPrompt = prompt.trim();
  const focusPhrase =
    trimmedPrompt.length > 68 ? `${trimmedPrompt.slice(0, 68).trim()}…` : trimmedPrompt;

  const titleOf = (n?: StrategyNode) =>
    n && 'title' in n.data && n.data.title ? n.data.title : 'your core thesis';

  if (mode === 'stress_test') {
    const gaps: string[] = [];
    if (kpis.length === 0) gaps.push('zero commercial KPIs or ROI targets mapped');
    if (tensions.length === 0) gaps.push('no explicit buyer tension or risk friction');
    if (insights.length === 0) gaps.push('missing a sharp human insight connecting facts to action');
    if (scopedEdges.length < Math.max(1, scopedNodes.length - 2)) {
      gaps.push('weak causal linkage between cards');
    }

    const gapSummary =
      gaps.length > 0
        ? `Immediate structural gaps spotted: ${gaps.join(', ')}.`
        : `You have coverage across context (${countByCat('context')}), tension (${countByCat('tension')}), insight (${countByCat('insight')}), moves (${countByCat('move')}) and KPIs (${countByCat('kpi')}). The risk now is false precision — several links read as neat theory rather than tested commercial proof.`;

    return {
      engine: 'local',
      scopeUsed,
      contextNodeCount: scopedNodes.length,
      content: `${gapSummary} Focus on "${titleOf(moves[0] ?? insights[0] ?? stickies[0])}" and force every strategic move to defend its payback window.`,
      questions: [
        `If the CFO cut 30% of budget tomorrow, which single card on this board proves revenue impact fastest?`,
        `What evidence separates "${titleOf(insights[0] ?? stickies[0])}" from something any competitor could claim word-for-word?`,
        `Where does the buyer actually stall — awareness, internal justification or procurement — and does this plan fix that exact bottleneck?`,
      ],
      mutations: {
        createNodes: [
          {
            tempId: 'st-risk',
            kind: 'sticky',
            title: 'Commercial Payback Risk',
            body: 'Board-level sponsorship erodes if no leading revenue signal lands inside 90 days.',
            category: 'tension',
            subtype: 'Risk',
            relativeColumn: 0,
            relativeRow: 0,
          },
          {
            tempId: 'st-kpi',
            kind: 'sticky',
            title: 'Proof Gate KPI',
            body: 'Define baseline vs target conversion lift, cycle compression and margin impact.',
            category: 'kpi',
            subtype: 'KPI',
            relativeColumn: 1,
            relativeRow: 0,
          },
        ],
        createEdges: [
          { sourceTempId: 'st-risk', targetTempId: 'st-kpi', label: 'demands' },
        ],
      },
    };
  }

  if (mode === 'insight_unpacker') {
    const sourceExcerpt =
      trimmedPrompt.length > 24 && !trimmedPrompt.toLowerCase().startsWith('unpack')
        ? trimmedPrompt
        : `${titleOf(stickies[0])}: audiences nod at capability claims yet delay committing when risk feels personal.`;

    return {
      engine: 'local',
      scopeUsed,
      contextNodeCount: scopedNodes.length,
      content: `Unpacked "${focusPhrase}" into a 4-stage Observation → Tension → Human Insight → Strategic Opportunity chain. Drop it onto the canvas to test and tighten each link with hard proof.`,
      mutations: {
        createNodes: [
          {
            tempId: 'iu-1',
            kind: 'sticky',
            title: 'Observed Behaviour',
            body: sourceExcerpt.slice(0, 140),
            category: 'context',
            subtype: 'Observation',
            relativeColumn: 0,
            relativeRow: 0,
          },
          {
            tempId: 'iu-2',
            kind: 'sticky',
            title: 'Underlying Tension',
            body: 'Buyers want decisive progress without exposing their reputation or budget to unproven change.',
            category: 'tension',
            subtype: 'Tension',
            relativeColumn: 1,
            relativeRow: 0,
          },
          {
            tempId: 'iu-3',
            kind: 'sticky',
            title: 'Human Insight',
            body: 'Confidence beats feature volume — decision-makers switch when the safer choice also looks sharper internally.',
            category: 'insight',
            subtype: 'Insight',
            relativeColumn: 2,
            relativeRow: 0,
          },
          {
            tempId: 'iu-4',
            kind: 'sticky',
            title: 'Strategic Opportunity',
            body: 'Lead the digital journey with peer-validated proof, low-friction diagnostics and executive risk framing.',
            category: 'move',
            subtype: 'Opportunity',
            relativeColumn: 3,
            relativeRow: 0,
          },
        ],
        createEdges: [
          { sourceTempId: 'iu-1', targetTempId: 'iu-2', label: 'surfaces' },
          { sourceTempId: 'iu-2', targetTempId: 'iu-3', label: 'reframes into' },
          { sourceTempId: 'iu-3', targetTempId: 'iu-4', label: 'unlocks' },
        ],
      },
    };
  }

  if (mode === 'research') {
    const bullets: string[] = [];
    if (stickies.length > 0) {
      bullets.push(
        `Board shape: ${scopedNodes.length} active nodes and ${scopedEdges.length} mapped relationships (${countByCat('tension')} tensions, ${countByCat('move')} strategic moves, ${countByCat('kpi')} KPIs).`
      );
    }
    if (tensions[0]) {
      bullets.push(`Primary friction: ${titleOf(tensions[0])}.`);
    }
    if (insights[0]) {
      bullets.push(`Core thesis: ${titleOf(insights[0])}.`);
    }
    if (moves[0]) {
      bullets.push(`Priority bet: ${titleOf(moves[0])}.`);
    }
    bullets.push(
      kpis.length > 0
        ? `Commercial anchor: ${kpis.map((k) => titleOf(k)).join('; ')}.`
        : 'Evidence gap: add explicit baseline-to-target metrics before taking this narrative to stakeholders.'
    );

    return {
      engine: 'local',
      scopeUsed,
      contextNodeCount: scopedNodes.length,
      content: `Executive synthesis based on the ${scopeUsed} scope (${scopedNodes.length} nodes). Use these bullets to open the room with the commercial tension rather than background housekeeping.`,
      bullets,
      mutations: {
        createNodes: [
          {
            tempId: 'rs-proof',
            kind: 'sticky',
            title: 'Executive Proof Point',
            body: 'Anchor every claim with one customer outcome, one benchmark metric and one competitive contrast.',
            category: 'move',
            subtype: 'Proof Point',
            relativeColumn: 0,
            relativeRow: 0,
          },
        ],
        createEdges: [],
      },
    };
  }

  // Architect mode
  const lower = trimmedPrompt.toLowerCase();
  if (lower.includes('30') || lower.includes('90') || lower.includes('180')) {
    return {
      engine: 'local',
      scopeUsed,
      contextNodeCount: scopedNodes.length,
      content: `Architected a 30/90/180-Day Plan framework node ready to drop directly below your existing work. Fill in owners and hard exit gates for each horizon.`,
      mutations: {
        createNodes: [
          {
            tempId: 'arch-fw',
            kind: 'framework',
            title: '30 / 90 / 180-Day Plan',
            body: '',
            category: 'move',
            templateId: 'plan_30_90_180',
            relativeColumn: 0,
            relativeRow: 0,
          },
        ],
        createEdges: [],
      },
    };
  }

  return {
    engine: 'local',
    scopeUsed,
    contextNodeCount: scopedNodes.length,
    content: `Mapped a 4-stage brand-led growth architecture for "${focusPhrase}" bridging mental availability through digital conversion to commercial retention.`,
    mutations: {
      createNodes: [
        {
          tempId: 'ar-1',
          kind: 'sticky',
          title: 'Category Entry Salience',
          body: 'Win mental availability in high-intent moments with distinctive, point-of-view creative.',
          category: 'context',
          subtype: 'Context',
          relativeColumn: 0,
          relativeRow: 0,
        },
        {
          tempId: 'ar-2',
          kind: 'sticky',
          title: 'Evaluation Proof Spine',
          body: 'Replace generic claims with interactive product truth, benchmarks and buyer-specific ROI.',
          category: 'insight',
          subtype: 'Hypothesis',
          relativeColumn: 1,
          relativeRow: 0,
        },
        {
          tempId: 'ar-3',
          kind: 'sticky',
          title: 'Frictionless Conversion',
          body: 'Streamline digital paths from curiosity to qualified demo, trial or enrolment.',
          category: 'move',
          subtype: 'Strategic Move',
          relativeColumn: 2,
          relativeRow: 0,
        },
        {
          tempId: 'ar-4',
          kind: 'sticky',
          title: 'Retention & NRR Lift',
          body: 'Measure qualified pipeline velocity, CAC payback and multi-year expansion revenue.',
          category: 'kpi',
          subtype: 'KPI',
          relativeColumn: 3,
          relativeRow: 0,
        },
      ],
      createEdges: [
        { sourceTempId: 'ar-1', targetTempId: 'ar-2', label: 'drives' },
        { sourceTempId: 'ar-2', targetTempId: 'ar-3', label: 'validates' },
        { sourceTempId: 'ar-3', targetTempId: 'ar-4', label: 'compounds' },
      ],
    },
  };
}

export async function runStrategyAgent(params: {
  prompt: string;
  mode: AgentMode;
  scope: AgentScope;
  nodes: StrategyNode[];
  edges: StrategyEdge[];
  config: AIConfig;
}): Promise<StrategyAgentResponse> {
  const { prompt, mode, scope, nodes, edges, config } = params;
  const scoped = getScopedContext(nodes, edges, scope);
  const envApiKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) ?? '';
  const effectiveKey = config.apiKey.trim() || envApiKey.trim();
  const fullPrompt = buildPrompt(prompt, mode, scoped.serialised, config.customRules);

  // 1. Optional custom proxy URL
  if (config.proxyUrl.trim()) {
    const res = await fetch(config.proxyUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: fullPrompt,
        mode,
        scope: scoped.scopeUsed,
        model: config.model || 'gemini-2.0-flash',
      }),
    });
    if (!res.ok) {
      throw new Error(`Proxy returned HTTP ${res.status}.`);
    }
    const json = await res.json();
    const rawText =
      typeof json === 'string'
        ? json
        : json.text ?? json.content ?? json.candidates?.[0]?.content?.parts?.[0]?.text ?? JSON.stringify(json);
    const parsed = parseJsonResponse(rawText);
    return {
      content: parsed.content ?? 'Strategy analysis ready.',
      questions: parsed.questions,
      bullets: parsed.bullets,
      mutations: parsed.mutations,
      engine: 'proxy',
      scopeUsed: scoped.scopeUsed,
      contextNodeCount: scoped.nodes.length,
    };
  }

  // 2. Direct Gemini API call when key is present
  if (effectiveKey) {
    const model = config.model.trim() || 'gemini-2.0-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(effectiveKey)}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
        generationConfig: {
          temperature: mode === 'stress_test' ? 0.6 : 0.45,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Gemini API error (${res.status}): ${errBody.slice(0, 180)}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    if (!text) {
      throw new Error('Gemini returned an empty response.');
    }

    const parsed = parseJsonResponse(text);
    return {
      content: parsed.content ?? 'Strategy analysis ready.',
      questions: parsed.questions,
      bullets: parsed.bullets,
      mutations: parsed.mutations,
      engine: 'gemini',
      scopeUsed: scoped.scopeUsed,
      contextNodeCount: scoped.nodes.length,
    };
  }

  // 3. Offline / no-key local strategist fallback
  await new Promise((r) => setTimeout(r, 380));
  return runLocalStrategist(prompt, mode, scoped.nodes, scoped.edges, scoped.scopeUsed);
}
