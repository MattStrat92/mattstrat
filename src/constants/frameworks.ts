import type { FrameworkNodeData, FrameworkTemplateId } from '../types/strategy';

export interface FrameworkTemplateDef {
  id: FrameworkTemplateId;
  name: string;
  shortDesc: string;
  subtitle: string;
  layout: 'columns' | 'stack' | 'matrix';
  sections: Omit<FrameworkNodeData['sections'][number], 'content'>[];
}

export const FRAMEWORK_TEMPLATES: FrameworkTemplateDef[] = [
  {
    id: 'diagnosis_journey',
    name: 'Diagnosis → Journey → KPI',
    shortDesc: 'End-to-end digital & brand strategy spine',
    subtitle: 'Diagnosis → Audience → Digital Journey → Measurement',
    layout: 'columns',
    sections: [
      {
        id: 'diagnosis',
        label: 'Diagnosis',
        placeholder: 'Core market truth, commercial problem and what must change…',
        accent: 'tension',
      },
      {
        id: 'audience',
        label: 'Audience',
        placeholder: 'Priority buyer cohorts, jobs-to-be-done and decision barriers…',
        accent: 'context',
      },
      {
        id: 'journey',
        label: 'Digital Journey',
        placeholder: 'Key touchpoints from discovery through evaluation to retention…',
        accent: 'move',
      },
      {
        id: 'measurement',
        label: 'Measurement',
        placeholder: 'Leading indicators, conversion metrics and commercial ROI…',
        accent: 'kpi',
      },
    ],
  },
  {
    id: 'three_cs',
    name: '3Cs Framework',
    shortDesc: 'Company, Customer and Competitor reality check',
    subtitle: 'Strategic Triangulation',
    layout: 'columns',
    sections: [
      {
        id: 'company',
        label: 'Company',
        placeholder: 'Distinctive strengths, unfair advantages and capability gaps…',
        accent: 'move',
      },
      {
        id: 'customer',
        label: 'Customer',
        placeholder: 'Unmet needs, friction points and shifting buying behaviours…',
        accent: 'context',
      },
      {
        id: 'competitor',
        label: 'Competitor',
        placeholder: 'Category conventions, vulnerabilities and whitespace…',
        accent: 'tension',
      },
    ],
  },
  {
    id: 'four_ps',
    name: '4Ps Marketing Mix',
    shortDesc: 'Product, Price, Place and Promotion levers',
    subtitle: 'Commercial Mix',
    layout: 'matrix',
    sections: [
      {
        id: 'product',
        label: 'Product',
        placeholder: 'Core proposition, packaging and differentiated value…',
        accent: 'insight',
      },
      {
        id: 'price',
        label: 'Price',
        placeholder: 'Monetisation model, value anchor and discounting risks…',
        accent: 'kpi',
      },
      {
        id: 'place',
        label: 'Place',
        placeholder: 'Direct digital channels, partners and buying friction…',
        accent: 'context',
      },
      {
        id: 'promotion',
        label: 'Promotion',
        placeholder: 'Brand salience, demand capture and proof-led creative…',
        accent: 'move',
      },
    ],
  },
  {
    id: 'brand_pyramid',
    name: 'Brand Pyramid',
    shortDesc: 'Purpose through positioning, values and proof',
    subtitle: 'Brand Architecture Spine',
    layout: 'stack',
    sections: [
      {
        id: 'purpose',
        label: 'Purpose / Ambition',
        placeholder: 'Why the brand exists beyond revenue…',
        accent: 'insight',
      },
      {
        id: 'positioning',
        label: 'Positioning',
        placeholder: 'Single-minded competitive stance in the category…',
        accent: 'move',
      },
      {
        id: 'values',
        label: 'Values & Personality',
        placeholder: 'Behavioural principles and voice markers…',
        accent: 'context',
      },
      {
        id: 'proof',
        label: 'Proof Points',
        placeholder: 'Hard evidence, product truths and customer outcomes…',
        accent: 'kpi',
      },
      {
        id: 'tone',
        label: 'Executional Tone',
        placeholder: 'How it looks, sounds and behaves across channels…',
        accent: 'tension',
      },
    ],
  },
  {
    id: 'jtbd',
    name: 'Jobs-to-be-Done',
    shortDesc: 'Functional, emotional and social buyer jobs',
    subtitle: 'Buyer Motivation Map',
    layout: 'matrix',
    sections: [
      {
        id: 'functional',
        label: 'Functional Job',
        placeholder: 'The practical task the buyer needs completed faster or safer…',
        accent: 'context',
      },
      {
        id: 'emotional',
        label: 'Emotional Job',
        placeholder: 'How they want to feel (confident, credible, unblocked)…',
        accent: 'insight',
      },
      {
        id: 'social',
        label: 'Social Job',
        placeholder: 'How this choice positions them with peers or the board…',
        accent: 'move',
      },
      {
        id: 'obstacles',
        label: 'Triggers & Obstacles',
        placeholder: 'What forces action and what stalls switching…',
        accent: 'tension',
      },
    ],
  },
  {
    id: 'customer_journey',
    name: 'Customer Journey Map',
    shortDesc: 'Awareness through consideration, decision and retention',
    subtitle: 'End-to-End Experience Stages',
    layout: 'columns',
    sections: [
      {
        id: 'awareness',
        label: 'Awareness',
        placeholder: 'Mental availability triggers and category entry points…',
        accent: 'context',
      },
      {
        id: 'consideration',
        label: 'Consideration',
        placeholder: 'Evaluation proof, peer validation and content depth…',
        accent: 'insight',
      },
      {
        id: 'decision',
        label: 'Decision',
        placeholder: 'Friction removal, pricing clarity and buying confidence…',
        accent: 'tension',
      },
      {
        id: 'retention',
        label: 'Retention',
        placeholder: 'Time-to-value, expansion moments and renewal proof…',
        accent: 'move',
      },
      {
        id: 'advocacy',
        label: 'Advocacy',
        placeholder: 'Community loops, referrals and shareable proof…',
        accent: 'kpi',
      },
    ],
  },
  {
    id: 'plan_30_90_180',
    name: '30 / 90 / 180-Day Plan',
    shortDesc: 'Phased execution roadmap with clear milestones',
    subtitle: 'Execution Horizon',
    layout: 'columns',
    sections: [
      {
        id: 'd30',
        label: 'First 30 Days',
        placeholder: 'Listen, audit data, interview stakeholders and spot quick wins…',
        accent: 'context',
      },
      {
        id: 'd90',
        label: '90 Days',
        placeholder: 'Ship strategic spine, align teams and launch priority pilots…',
        accent: 'insight',
      },
      {
        id: 'd180',
        label: '180 Days',
        placeholder: 'Scale proven levers, embed measurement and lock in ROI…',
        accent: 'move',
      },
    ],
  },
  {
    id: 'risk_impact',
    name: 'Risk vs Impact Matrix',
    shortDesc: '2×2 prioritisation grid for strategic bets',
    subtitle: 'Prioritisation Matrix',
    layout: 'matrix',
    sections: [
      {
        id: 'high_impact_low_risk',
        label: 'High Impact · Low Risk',
        placeholder: 'Immediate priorities and high-confidence wins…',
        accent: 'move',
      },
      {
        id: 'high_impact_high_risk',
        label: 'High Impact · High Risk',
        placeholder: 'Big bets requiring tight validation gates…',
        accent: 'insight',
      },
      {
        id: 'low_impact_low_risk',
        label: 'Low Impact · Low Risk',
        placeholder: 'Hygiene tasks to automate or defer…',
        accent: 'kpi',
      },
      {
        id: 'low_impact_high_risk',
        label: 'Low Impact · High Risk',
        placeholder: 'Deprioritise or kill immediately…',
        accent: 'tension',
      },
    ],
  },
];

export function getFrameworkTemplate(id: FrameworkTemplateId): FrameworkTemplateDef {
  return FRAMEWORK_TEMPLATES.find((t) => t.id === id) ?? FRAMEWORK_TEMPLATES[0];
}

export function createFrameworkNodeData(
  templateId: FrameworkTemplateId,
  prefill?: Record<string, string>
): FrameworkNodeData {
  const tpl = getFrameworkTemplate(templateId);
  return {
    kind: 'framework',
    templateId: tpl.id,
    title: tpl.name,
    subtitle: tpl.subtitle,
    layout: tpl.layout,
    sections: tpl.sections.map((s) => ({
      ...s,
      content: prefill?.[s.id] ?? '',
    })),
  };
}
