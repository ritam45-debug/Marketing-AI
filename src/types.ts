export type PageId =
  | 'command'
  | 'company'
  | 'sizing'
  | 'pricing-plc'
  | 'campaigns'
  | 'seo'
  | 'trends'
  | 'case-deck'
  | 'forecasting'
  | 'news';

export type ThemeId = 'royal' | 'sunset' | 'emerald' | 'midnight';

export type ExecutionMode = 'live' | 'demo';

export interface GroundedSource {
  title: string;
  url: string;
}

export interface PositioningBrand {
  id: string;
  name: string;
  segment: string;
  priceTier: string;
  estMarketSharePct: number;
  priceScore: number; // 0 Budget -> 100 Premium
  innovationScore: number; // 0 Traditional -> 100 Disruptive
  reachScore: number; // 0 Niche -> 100 Mass
  loyaltyScore: number; // 0 Transactional -> 100 Cult Following
  highlightNote: string;
  isFocus?: boolean;
}

export interface KpiScorecardItem {
  id: string;
  label: string;
  shortCode: string;
  unit: '$' | 'x' | '%';
  current: number;
  target: number;
  tip: string;
}

export interface CompanyDossier {
  companyName: string;
  industry: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  overview: {
    businessModel: string;
    revenueStreams: string[];
    targetAudience: string;
    coreValueProposition: string;
    recentStrategicMoves: string[];
  };
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  pestle: {
    political: string;
    economic: string;
    social: string;
    technological: string;
    legal: string;
    environmental: string;
  };
  portersFiveForces: Array<{
    force: string;
    level: 'Low' | 'Medium' | 'High';
    score: number;
    explanation: string;
  }>;
  stp: {
    segmentation: string;
    targeting: string;
    positioning: string;
  };
  sevenPs: {
    product: string;
    price: string;
    place: string;
    promotion: string;
    people: string;
    process: string;
    physicalEvidence: string;
  };
  ansoffMatrix: {
    marketPenetration: string;
    productDevelopment: string;
    marketDevelopment: string;
    diversification: string;
  };
}

export interface IndustrySizingResult {
  industryName: string;
  region: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  cagrPct: number;
  maturityStage: 'Emerging' | 'Growth' | 'Mature' | 'Consolidating';
  totalMarketBillions: number;
  demandDrivers: string[];
  consumerShifts: string[];
  barriersToEntry: string[];
  topDown: {
    totalBillions: number;
    serviceablePct: number;
    capturePct: number;
    notes: string[];
  };
  bottomUp: {
    customerCount: number;
    purchasesPerYear: number;
    avgSellingPrice: number;
    notes: string[];
  };
}

export interface SharePlcPricingResult {
  subject: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  marketShare: Array<{
    brand: string;
    sharePct: number;
    trend: 'Rising' | 'Steady' | 'Declining';
    note: string;
  }>;
  hhiScore: number;
  concentrationLabel: 'Fragmented' | 'Moderately Concentrated' | 'Leader-Dominated';
  shareConsultingTips: string[];
  plc: {
    currentStage: 'Introduction' | 'Growth' | 'Maturity' | 'Decline';
    stageIndex: number; // 0..3
    diagnosis: string;
    marketingPlaybook: string[];
    distributionPlaybook: string[];
    retentionPlaybook: string[];
  };
  pricing: {
    recommendedModel: string;
    rationale: string;
    evaluatedModels: Array<{
      model: string;
      fit: 'Best Fit' | 'Viable' | 'Avoid';
      summary: string;
    }>;
    simulatorDefaults: {
      basePrice: number;
      unitCost: number;
      monthlyVolume: number;
      elasticity: number;
    };
  };
}

export interface CampaignBlueprintResult {
  productName: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  bigIdea: string;
  hookLine: string;
  channelMix: Array<{ channel: string; sharePct: number; role: string }>;
  adVariants: Array<{
    channel: 'Google Search' | 'Meta / Instagram' | 'LinkedIn / YouTube';
    headline1: string;
    headline2: string;
    description: string;
  }>;
  influencerConcepts: Array<{ creatorTier: string; concept: string; deliverable: string }>;
  caseStudies: Array<{
    brand: string;
    campaign: string;
    whatTheyDid: string;
    whyItWorked: string;
    lesson: string;
  }>;
}

export interface SeoGrowthResult {
  niche: string;
  market: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  keywordClusters: Array<{
    keyword: string;
    intent: 'Informational' | 'Commercial' | 'Transactional';
    difficulty: 'Low' | 'Medium' | 'High';
    monthlyEst: string;
    contentAngle: string;
  }>;
  auditChecklist: Array<{ id: string; category: string; task: string; priority: 'High' | 'Medium' }>;
  contentPillars: Array<{ pillar: string; targetKeywords: string; format: string }>;
  competitorContentGaps: string[];
}

export interface SocialTrendsResult {
  category: string;
  platform: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  trends: Array<{
    title: string;
    platform: string;
    formatType: string;
    viralHook: string;
    hashtags: string[];
    culturalShift: string;
    howToRide: string;
  }>;
}

export interface CaseDeckCritiqueResult {
  mode: ExecutionMode;
  executiveDiagnosis: string;
  scorecard: Array<{ criterion: string; score: number; feedback: string }>;
  slideBlueprint: Array<{
    slideNo: number;
    title: string;
    keyTakeaway: string;
    recommendedVisual: string;
  }>;
  blindSpots: string[];
  insiderTips: {
    meceAndPyramid: string[];
    twoByTwoIdeas: string[];
    qaDefenseTactics: string[];
  };
}

export interface ThreePillarForecastResult {
  subject: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  financialYears: Array<{
    year: string;
    conservativeRevM: number;
    baseRevM: number;
    aggressiveRevM: number;
    marketingSpendM: number;
    projectedCac: number;
    netContributionM: number;
  }>;
  consumerShifts: Array<{
    shift: string;
    indicator: string;
    brandImplication: string;
  }>;
  plcTrajectory: {
    currentStage: string;
    monthsToNextInflection: number;
    nextStage: string;
    proactivePivots: string[];
  };
}

export type NewsCategory =
  | 'All'
  | 'Campaign Launches'
  | 'M&A'
  | 'CMO Moves'
  | 'AI in Marketing'
  | 'Consumer Trends';

export interface MarketingNewsItem {
  id: string;
  headline: string;
  category: Exclude<NewsCategory, 'All'>;
  sourceName: string;
  publishedAt: string;
  url: string;
  summary: string;
  strategicTakeaway: string;
}

export interface AdvisorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: ExecutionMode;
  sources?: GroundedSource[];
  timestamp: string;
}
