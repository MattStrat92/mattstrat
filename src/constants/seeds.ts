import type { BoardRecord } from '../types/strategy';
import { createFrameworkNodeData } from './frameworks';

const now = Date.now();

export function createSeedBoards(): BoardRecord[] {
  return [
    {
      id: 'board-cfa-prep',
      name: 'MSQ DX / CFA Institute Prep',
      description:
        'Strategic framing for elevating digital acquisition, member value and brand authority across global candidate markets.',
      createdAt: now - 1000 * 60 * 60 * 48,
      updatedAt: now - 1000 * 60 * 25,
      nodes: [
        {
          id: 'cfa-grp-1',
          type: 'group',
          position: { x: 40, y: 20 },
          style: { width: 1360, height: 430 },
          data: {
            kind: 'group',
            title: 'Core Narrative: From Credential Body to Career Compounder',
            accent: 'insight',
          },
        },
        {
          id: 'cfa-1',
          type: 'sticky',
          position: { x: 76, y: 86 },
          data: {
            kind: 'sticky',
            title: 'Candidate Growth Plateau',
            body: 'Traditional investment banking intakes are flat while fintech, private credit and ESG roles demand verifiable rigour.',
            category: 'context',
            subtype: 'Fact',
          },
        },
        {
          id: 'cfa-2',
          type: 'sticky',
          position: { x: 416, y: 86 },
          data: {
            kind: 'sticky',
            title: 'Prestige vs Effort Friction',
            body: 'Gen Z and career-switching candidates question whether 900+ study hours deliver faster ROI than specialist micro-credentials.',
            category: 'tension',
            subtype: 'Tension',
          },
        },
        {
          id: 'cfa-3',
          type: 'sticky',
          position: { x: 756, y: 86 },
          data: {
            kind: 'sticky',
            title: 'Confidence Insurance',
            body: 'Candidates do not buy a syllabus — they buy portable authority that travels across borders, employers and market cycles.',
            category: 'insight',
            subtype: 'Insight',
          },
        },
        {
          id: 'cfa-4',
          type: 'sticky',
          position: { x: 1096, y: 86 },
          data: {
            kind: 'sticky',
            title: 'Modular Digital Ecosystem',
            body: 'Re-architect the digital journey from exam-first checkout to personalised career diagnostic, peer proof and continuous skills.',
            category: 'move',
            subtype: 'Strategic Move',
          },
        },
        {
          id: 'cfa-5',
          type: 'sticky',
          position: { x: 416, y: 274 },
          data: {
            kind: 'sticky',
            title: 'Fragmented Web Architecture',
            body: 'Prospects drop between brand stories, society pages and registration portals with inconsistent proof points.',
            category: 'tension',
            subtype: 'Challenge',
          },
        },
        {
          id: 'cfa-6',
          type: 'sticky',
          position: { x: 756, y: 274 },
          data: {
            kind: 'sticky',
            title: 'Employer Demand Signal',
            body: 'Global asset managers still anchor senior hiring benchmarks on CFA charterholder ethics and analytical judgement.',
            category: 'move',
            subtype: 'Proof Point',
          },
        },
        {
          id: 'cfa-7',
          type: 'sticky',
          position: { x: 1096, y: 274 },
          data: {
            kind: 'sticky',
            title: 'Commercial Outcome Targets',
            body: 'Lift qualified registration conversion +14%, cut abandonment in discovery-to-enrol and grow post-charter renewal.',
            category: 'kpi',
            subtype: 'KPI',
          },
        },
        {
          id: 'cfa-fw-1',
          type: 'framework',
          position: { x: 40, y: 490 },
          data: createFrameworkNodeData('diagnosis_journey', {
            diagnosis:
              'Exam-centric digital experience obscures the lifetime career compounding value of the charter.',
            audience:
              'Early-career analysts, career pivoters (tech/data/ESG) and institutional L&D sponsors.',
            journey:
              'Role-led entry → interactive ROI diagnostic → social proof by market → frictionless enrolment → member hub.',
            measurement:
              'Qualified lead-to-registration %, diagnostic completion, CPA by region and charterholder LTV.',
          }),
        },
        {
          id: 'cfa-src-1',
          type: 'source',
          position: { x: 960, y: 490 },
          data: {
            kind: 'source',
            title: 'Pitch Talking Point',
            sourceType: 'note',
            content:
              'Anchor the room in one sharp trade-off: short-term exam volume discounts versus long-term brand pricing power and institutional credibility.',
            category: 'context',
          },
        },
      ],
      edges: [
        {
          id: 'cfa-e1',
          source: 'cfa-1',
          target: 'cfa-2',
          type: 'labeled',
          data: { label: 'exposes', styleMode: 'bezier' },
        },
        {
          id: 'cfa-e2',
          source: 'cfa-2',
          target: 'cfa-3',
          type: 'labeled',
          data: { label: 'reframes into', styleMode: 'bezier' },
        },
        {
          id: 'cfa-e3',
          source: 'cfa-3',
          target: 'cfa-4',
          type: 'labeled',
          data: { label: 'drives', styleMode: 'bezier' },
        },
        {
          id: 'cfa-e4',
          source: 'cfa-5',
          target: 'cfa-4',
          type: 'labeled',
          data: { label: 'blocks', styleMode: 'bezier' },
        },
        {
          id: 'cfa-e5',
          source: 'cfa-6',
          target: 'cfa-3',
          type: 'labeled',
          data: { label: 'validates', styleMode: 'bezier' },
        },
        {
          id: 'cfa-e6',
          source: 'cfa-4',
          target: 'cfa-7',
          type: 'labeled',
          data: { label: 'measures', styleMode: 'bezier' },
        },
      ],
      chat: [
        {
          id: 'cfa-msg-1',
          role: 'assistant',
          mode: 'stress_test',
          engine: 'local',
          scopeUsed: 'board',
          contextNodeCount: 8,
          timestamp: now - 1000 * 60 * 24,
          content:
            'Your core strategic shift — repositioning from exam syllabus to portable career authority — is sharp and commercially defensible. Before pitching it to the room, tighten the link between the modular digital journey and regional employer demand; right now the conversion target (+14%) floats without a baseline bottleneck analysis.',
          questions: [
            'Which single funnel drop-off between discovery and enrolment accounts for the largest lost revenue today?',
            'If institutional L&D budgets tighten next year, why should a CFO fund brand-led digital re-architecture over paid acquisition?',
            'What proof stops a mid-career data analyst concluding that an AI or Python credential beats 900 hours of study?',
          ],
        },
      ],
    },
    {
      id: 'board-portswigger',
      name: 'PortSwigger 30-90-180',
      description:
        'AppSec brand-led growth plan bridging organic practitioner love into enterprise CISO expansion.',
      createdAt: now - 1000 * 60 * 60 * 96,
      updatedAt: now - 1000 * 60 * 60 * 5,
      nodes: [
        {
          id: 'ps-1',
          type: 'sticky',
          position: { x: 60, y: 80 },
          data: {
            kind: 'sticky',
            title: 'Practitioner Gold Standard',
            body: 'Burp Suite and Web Security Academy already dominate individual AppSec trust with zero reliance on bloated outbound sales.',
            category: 'context',
            subtype: 'Context',
          },
        },
        {
          id: 'ps-2',
          type: 'sticky',
          position: { x: 410, y: 80 },
          data: {
            kind: 'sticky',
            title: 'Enterprise Translation Gap',
            body: 'CISOs and procurement committees struggle to turn practitioner love into board-level risk reduction narratives.',
            category: 'tension',
            subtype: 'Tension',
          },
        },
        {
          id: 'ps-3',
          type: 'sticky',
          position: { x: 760, y: 80 },
          data: {
            kind: 'sticky',
            title: 'Bottom-Up Proof Engine',
            body: 'Turn Academy adoption and Pro team usage into visible security maturity benchmarks that arm internal champions.',
            category: 'move',
            subtype: 'Opportunity',
          },
        },
        {
          id: 'ps-4',
          type: 'sticky',
          position: { x: 1110, y: 80 },
          data: {
            kind: 'sticky',
            title: 'Net Revenue Retention',
            body: 'Expand DAST Enterprise multi-year ACV, shorten security-to-sign cycle time and preserve zero-bloat brand credibility.',
            category: 'kpi',
            subtype: 'KPI',
          },
        },
        {
          id: 'ps-fw-1',
          type: 'framework',
          position: { x: 60, y: 290 },
          data: createFrameworkNodeData('plan_30_90_180', {
            d30: 'Audit practitioner-to-enterprise funnel, interview 10 CISOs and lost deals, baseline organic attribution.',
            d90: 'Align product marketing narrative, launch executive risk proof assets and build champion enablement kit.',
            d180: 'Scale integrated brand-and-demand loops, measure pipeline velocity and embed quarterly insight sprints.',
          }),
        },
      ],
      edges: [
        {
          id: 'ps-e1',
          source: 'ps-1',
          target: 'ps-2',
          type: 'labeled',
          data: { label: 'creates', styleMode: 'bezier' },
        },
        {
          id: 'ps-e2',
          source: 'ps-2',
          target: 'ps-3',
          type: 'labeled',
          data: { label: 'unlocks', styleMode: 'bezier' },
        },
        {
          id: 'ps-e3',
          source: 'ps-3',
          target: 'ps-4',
          type: 'labeled',
          data: { label: 'compounds', styleMode: 'bezier' },
        },
      ],
      chat: [],
    },
    {
      id: 'board-pitch-template',
      name: 'Client Pitch Template',
      description:
        'Clean blank strategic scaffold ready for rapid live workshops, pitch prep or interview framing.',
      createdAt: now - 1000 * 60 * 60 * 120,
      updatedAt: now - 1000 * 60 * 60 * 24,
      nodes: [
        {
          id: 'tpl-1',
          type: 'sticky',
          position: { x: 80, y: 120 },
          data: {
            kind: 'sticky',
            title: 'Commercial Problem',
            body: 'What growth constraint or margin threat makes this brief urgent right now?',
            category: 'context',
            subtype: 'Context',
          },
        },
        {
          id: 'tpl-2',
          type: 'sticky',
          position: { x: 430, y: 120 },
          data: {
            kind: 'sticky',
            title: 'Unresolved Tension',
            body: 'What conflicting buyer need or market habit is the category ignoring?',
            category: 'tension',
            subtype: 'Tension',
          },
        },
        {
          id: 'tpl-3',
          type: 'sticky',
          position: { x: 780, y: 120 },
          data: {
            kind: 'sticky',
            title: 'Strategic Leap',
            body: 'The sharp, opinionated choice that separates you from generic competitors.',
            category: 'insight',
            subtype: 'Hypothesis',
          },
        },
        {
          id: 'tpl-4',
          type: 'sticky',
          position: { x: 1130, y: 120 },
          data: {
            kind: 'sticky',
            title: 'Success Metric',
            body: 'How the CFO and CMO agree this worked in 6 to 12 months.',
            category: 'kpi',
            subtype: 'KPI',
          },
        },
      ],
      edges: [
        {
          id: 'tpl-e1',
          source: 'tpl-1',
          target: 'tpl-2',
          type: 'labeled',
          data: { label: 'surfaces', styleMode: 'bezier' },
        },
        {
          id: 'tpl-e2',
          source: 'tpl-2',
          target: 'tpl-3',
          type: 'labeled',
          data: { label: 'informs', styleMode: 'bezier' },
        },
        {
          id: 'tpl-e3',
          source: 'tpl-3',
          target: 'tpl-4',
          type: 'labeled',
          data: { label: 'measures', styleMode: 'bezier' },
        },
      ],
      chat: [],
    },
  ];
}
