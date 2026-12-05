import {
  FrameworkCategoryId,
  FrameworkDefinition,
  FrameworkObjectiveId,
  FrameworkReadiness,
  FrameworkVisualType,
} from '../types';

export const FRAMEWORK_OBJECTIVES: Array<{
  id: FrameworkObjectiveId;
  label: string;
  desc: string;
}> = [
  { id: 'company', label: 'Company or business', desc: 'Overall corporate health, moat, business model, and growth levers' },
  { id: 'brand', label: 'Brand', desc: 'Brand equity, positioning, salience, identity prism, and touchpoints' },
  { id: 'industry', label: 'Industry or market', desc: 'Macro forces, attractiveness, structure, and demand trends' },
  { id: 'product', label: 'Product or service', desc: 'Product-market fit, lifecycle, feature value, and service design' },
  { id: 'campaign', label: 'Marketing campaign', desc: 'IMC architecture, messaging, media mix, and ad response' },
  { id: 'consumer', label: 'Consumer behaviour', desc: 'Decision triggers, psychological biases, needs, and adoption friction' },
  { id: 'competitor', label: 'Competitor', desc: 'Rival benchmarking, perceptual positioning, and strategic group gaps' },
  { id: 'pricing', label: 'Pricing strategy', desc: 'Willingness to pay, tier packaging, margin leakage, and monetization' },
  { id: 'cx', label: 'Customer experience', desc: 'Journey friction, loyalty loop, service quality gaps, and churn recovery' },
  { id: 'growth', label: 'Business growth', desc: 'Acquisition loops, viral/referral engines, retention, and expansion' },
  { id: 'new-product', label: 'New product idea', desc: 'Validate a fictional or early-stage product concept before launch' },
  { id: 'market-entry', label: 'Market entry strategy', desc: 'Cross-border expansion, CAGE distance, route-to-market, and country fit' },
  { id: 'performance', label: 'Marketing performance', desc: 'ROMI, LTV:CAC efficiency, attribution, and KPI trees' },
  { id: 'custom', label: 'Custom business problem', desc: 'Bespoke strategic or commercial challenge across mixed disciplines' },
];

export const FRAMEWORK_CATEGORIES: Array<{
  id: FrameworkCategoryId;
  name: string;
  shortName: string;
}> = [
  { id: 'A', name: 'Strategic Marketing and Business Analysis', shortName: 'Strategy & Business' },
  { id: 'B', name: 'Segmentation, Targeting and Positioning', shortName: 'STP & Positioning' },
  { id: 'C', name: 'Branding and Brand Management', shortName: 'Brand Management' },
  { id: 'D', name: 'Consumer Behaviour and Psychology', shortName: 'Consumer Psychology' },
  { id: 'E', name: 'Customer Experience and Relationship Marketing', shortName: 'CX & Loyalty' },
  { id: 'F', name: 'Product Innovation and Product Marketing', shortName: 'Product & Innovation' },
  { id: 'G', name: 'Pricing and Revenue Analysis', shortName: 'Pricing & Revenue' },
  { id: 'H', name: 'Advertising, Communications and Campaign Analysis', shortName: 'Campaigns & Comms' },
  { id: 'I', name: 'Digital Marketing and Channel Analysis', shortName: 'Digital & Channels' },
  { id: 'J', name: 'Growth Marketing and Startup Analysis', shortName: 'Growth & Startups' },
  { id: 'K', name: 'Market Research and Competitive Intelligence', shortName: 'Market Research' },
  { id: 'L', name: 'B2B Marketing and Sales', shortName: 'B2B & Sales' },
  { id: 'M', name: 'Marketing Analytics and Performance', shortName: 'Analytics & ROI' },
  { id: 'N', name: 'Retail, FMCG and Distribution', shortName: 'Retail & FMCG' },
  { id: 'O', name: 'International and Global Marketing', shortName: 'Global Marketing' },
  { id: 'P', name: 'Services and Experience Marketing', shortName: 'Services Marketing' },
  { id: 'Q', name: 'Neuromarketing and Behavioural Analysis', shortName: 'Neuromarketing' },
  { id: 'R', name: 'Public Relations and Reputation', shortName: 'PR & Reputation' },
  { id: 'S', name: 'Sustainability and Social Marketing', shortName: 'ESG & Social' },
  { id: 'T', name: 'Emerging AI and Modern Marketing', shortName: 'Emerging AI' },
];

export interface FrameworkTupleConfig {
  id: string;
  name: string;
  cat: FrameworkCategoryId;
  origin: string;
  purpose: string;
  components: string[];
  situations: string[];
  required: string[];
  limitations: string;
  example: string;
  readiness: FrameworkReadiness;
  scorable: boolean;
  visualType: FrameworkVisualType;
  objectives: FrameworkObjectiveId[];
}

const CAT_MAP = Object.fromEntries(FRAMEWORK_CATEGORIES.map((c) => [c.id, c.name])) as Record<
  FrameworkCategoryId,
  string
>;

export function buildFw(cfg: FrameworkTupleConfig): FrameworkDefinition {
  return {
    id: cfg.id,
    name: cfg.name,
    categoryId: cfg.cat,
    categoryName: CAT_MAP[cfg.cat],
    origin: cfg.origin,
    purpose: cfg.purpose,
    components: cfg.components,
    usefulSituations: cfg.situations,
    requiredInformation: cfg.required,
    analyticalLimitations: cfg.limitations,
    exampleApplication: cfg.example,
    readiness: cfg.readiness,
    scorable: cfg.scorable,
    visualType: cfg.visualType,
    objectives: cfg.objectives,
  };
}
