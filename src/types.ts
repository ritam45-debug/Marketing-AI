export type PageId =
  | 'command'
  | 'consulting'
  | 'frameworks'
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

export type EvidenceTag = 'Verified' | 'Estimated' | 'Assumption' | 'Data Gap';

export type ConsultingPracticeId =
  | 'brand-strategy'
  | 'consumer-psychology'
  | 'competitor-intel'
  | 'growth-marketing'
  | 'go-to-market'
  | 'pricing-revenue'
  | 'digital-performance'
  | 'cx-retention'
  | 'marketing-research'
  | 'product-innovation';

export type EngagementModeId =
  | 'quick-answer'
  | 'detailed-analysis'
  | 'consulting-report'
  | 'industry-research'
  | 'competitor-benchmark'
  | 'management-deck'
  | 'implementation-roadmap'
  | 'case-prep';

export type IndustryProfileId =
  | 'fmcg'
  | 'banking-bfsi'
  | 'retail-ecommerce'
  | 'healthcare'
  | 'pharmaceuticals'
  | 'automotive'
  | 'cement-building'
  | 'telecom'
  | 'hospitality-tourism'
  | 'education-edtech'
  | 'fashion-lifestyle'
  | 'beauty-personal-care'
  | 'food-beverage'
  | 'real-estate'
  | 'consumer-electronics'
  | 'manufacturing'
  | 'saas-technology'
  | 'media-entertainment'
  | 'logistics-transport'
  | 'd2c-startup';

export interface IndustryProfile {
  id: IndustryProfileId;
  name: string;
  customerBehavior: string;
  buyingProcess: string;
  distributionModel: string;
  competitiveLandscape: string;
  coreChannels: string[];
  pricingMechanics: string;
  industryKpis: string[];
  growthLevers: string[];
  regulatoryConstraints: string;
}

export interface GroundedSource {
  title: string;
  url: string;
  publishedAt?: string;
}

export interface PositioningBrand {
  id: string;
  name: string;
  segment: string;
  priceTier: string;
  estMarketSharePct: number;
  priceScore: number;
  innovationScore: number;
  reachScore: number;
  loyaltyScore: number;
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

export interface TaggedIndicator {
  label: string;
  value: string;
  status: EvidenceTag;
  note: string;
}

export interface CompetitorComparisonRow {
  competitor: string;
  portfolio: string;
  pricingPosition: string;
  targetAudience: string;
  distribution: string;
  digitalPresence: string;
  keyAdvantage: string;
  strategicGap: string;
  confidence: EvidenceTag;
}

export interface CompanyDossier {
  companyName: string;
  industry: string;
  subIndustry: string;
  matchedIndustryId: IndustryProfileId;
  mode: ExecutionMode;
  researchedAt: string;
  sources: GroundedSource[];
  dataGapsDisclosed: string[];
  overview: {
    backgroundAndHistory: string;
    businessModel: string;
    productPortfolio: string[];
    revenueStreams: string[];
    targetAudience: string;
    customerSegments: string[];
    coreValueProposition: string;
    brandPositioning: string;
    marketingStrategy: string;
    pricingStrategy: string;
    distributionChannels: string[];
    geographicPresence: string;
    recentStrategicMoves: string[];
    growthOpportunities: string[];
    marketChallenges: string[];
  };
  indicators: TaggedIndicator[];
  competitorMatrix: CompetitorComparisonRow[];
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

export interface ConsultingAlternative {
  title: string;
  summary: string;
  advantages: string[];
  disadvantages: string[];
  estimatedCostLevel: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  feasibility: 'High' | 'Medium' | 'Low';
}

export interface ActionableRoadmapItem {
  horizon: 'Immediate (0–30 Days)' | 'Short-Term (31–90 Days)' | 'Medium-Term (3–6 Months)' | 'Long-Term (6–12 Months)';
  whatToDo: string;
  whyItMatters: string;
  howToExecute: string;
  owner: string;
  resourcesRequired: string;
  whatCouldGoWrong: string;
  outcomeMetric: string;
}

export interface StrategicConsultingReport {
  id: string;
  companyName: string;
  industryName: string;
  practiceId: ConsultingPracticeId;
  engagementMode: EngagementModeId;
  question: string;
  mode: ExecutionMode;
  generatedAt: string;
  sources: GroundedSource[];
  evidenceDisclosure: {
    verifiedFacts: string[];
    estimatesAndAssumptions: string[];
    dataGaps: string[];
  };
  executiveSummary: {
    centralIssue: string;
    opportunity: string;
    coreDirective: string;
  };
  currentSituation: {
    summary: string;
    internalFactors: string[];
    externalFactors: string[];
  };
  problemIdentification: {
    coreProblem: string;
    rootCauses: string[];
    symptoms: string[];
    priorityOrder: string[];
  };
  strategicAnalysis: {
    frameworksApplied: Array<{
      framework: string;
      whyRelevant: string;
      companyApplication: string;
    }>;
    practiceDeepDive: Array<{
      dimension: string;
      diagnosis: string;
      intervention: string;
    }>;
  };
  alternatives: ConsultingAlternative[];
  finalRecommendation: {
    chosenStrategy: string;
    whySuperior: string;
    expectedBusinessImpact: string;
  };
  roadmap: ActionableRoadmapItem[];
  performanceMeasurement: Array<{
    kpi: string;
    measurementMethod: string;
    suggestedTarget: string;
    assumption: string;
  }>;
  risksAndMitigation: Array<{
    risk: string;
    severity: 'High' | 'Medium' | 'Low';
    mitigation: string;
  }>;
  finalTakeaway: string;
  followUps: Array<{
    question: string;
    answer: string;
    mode: ExecutionMode;
    timestamp: string;
  }>;
}

export interface IndustrySizingResult {
  industryName: string;
  region: string;
  companyContext?: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  cagrPct: number;
  maturityStage: 'Emerging' | 'Growth' | 'Mature' | 'Consolidating';
  totalMarketBillions: number;
  demandDrivers: string[];
  consumerShifts: string[];
  barriersToEntry: string[];
  assumptions: Array<{ parameter: string; assumption: string; status: EvidenceTag }>;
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
    status: EvidenceTag;
    note: string;
  }>;
  hhiScore: number;
  concentrationLabel: 'Fragmented' | 'Moderately Concentrated' | 'Leader-Dominated';
  shareConsultingTips: string[];
  plc: {
    currentStage: 'Introduction' | 'Growth' | 'Maturity' | 'Decline';
    stageIndex: number;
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
  companyContext?: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  bigIdea: string;
  hookLine: string;
  audiencePsychographics: {
    buyerProfile: string;
    keyPainPoints: string[];
    emotionalTriggers: string[];
  };
  budgetAndOutcomes: {
    recommendedMonthlyBudget: string;
    expectedOutcomes: string[];
    measurementKpis: string[];
  };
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
  companyContext?: string;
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
  companyContext?: string;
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
  frameworkEvaluation?: Array<{
    frameworkId: string;
    frameworkName: string;
    whyRelevant: string;
    applicationStatus: 'Applied Well' | 'Partially Applied' | 'Missing / Misapplied';
    critique: string;
  }>;
  blindSpots: string[];
  judgeQaPrep: Array<{
    likelyQuestion: string;
    winningDefense: string;
  }>;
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
  assumptionsNote: string;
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
  recommendedResponse: string;
  isLiveVerified: boolean;
}

export interface AdvisorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: ExecutionMode;
  sources?: GroundedSource[];
  timestamp: string;
}

export type FrameworkCategoryId =
  | 'A' | 'B' | 'C' | 'D' | 'E'
  | 'F' | 'G' | 'H' | 'I' | 'J'
  | 'K' | 'L' | 'M' | 'N' | 'O'
  | 'P' | 'Q' | 'R' | 'S' | 'T';

export type FrameworkObjectiveId =
  | 'company'
  | 'brand'
  | 'industry'
  | 'product'
  | 'campaign'
  | 'consumer'
  | 'competitor'
  | 'pricing'
  | 'cx'
  | 'growth'
  | 'new-product'
  | 'market-entry'
  | 'performance'
  | 'custom';

export type FrameworkReadiness = 'full' | 'partial' | 'primary-research';

export type FrameworkVisualType =
  | 'quadrant-2x2'
  | 'matrix-3x3'
  | 'radar-forces'
  | 'funnel-pipeline'
  | 'pyramid-hierarchy'
  | 'canvas-blocks'
  | 'nested-sizing'
  | 'positioning-scatter'
  | 'journey-timeline'
  | 'structured-scorecard';

export interface FrameworkDefinition {
  id: string;
  name: string;
  categoryId: FrameworkCategoryId;
  categoryName: string;
  origin: string;
  purpose: string;
  components: string[];
  usefulSituations: string[];
  requiredInformation: string[];
  analyticalLimitations: string;
  exampleApplication: string;
  readiness: FrameworkReadiness;
  scorable: boolean;
  visualType: FrameworkVisualType;
  objectives: FrameworkObjectiveId[];
}

export interface FrameworkAnalysisContext {
  objectiveId: FrameworkObjectiveId;
  objectiveLabel: string;
  companyOrBrand: string;
  industry: string;
  productOrService: string;
  geographicMarket: string;
  businessObjective: string;
  targetCustomer: string;
  competitors: string;
  availableInfo: string;
  uploadedDatasetSummary: string;
  isFictionalOrNewIdea: boolean;
  selectionMode: 'user-selected' | 'ai-recommended';
}

export interface FrameworkRecommendation {
  frameworkId: string;
  frameworkName: string;
  categoryName: string;
  whyRelevant: string;
  whatItReveals: string;
  requiredInfo: string;
  decisionsSupported: string;
}

export interface FrameworkVisualPoint {
  label: string;
  value: number;
  secondaryValue?: number;
  x?: number;
  y?: number;
  quadrantOrStage?: string;
  evidenceTag: EvidenceTag;
  note: string;
}

export interface FrameworkComponentResult {
  component: string;
  assessment: string;
  score?: number;
  evidenceTag: EvidenceTag;
  keyInsight: string;
}

export interface SingleFrameworkAnalysis {
  frameworkId: string;
  frameworkName: string;
  categoryName: string;
  origin: string;
  readiness: FrameworkReadiness;
  scorable: boolean;
  strategicScore?: number;
  scoreRationale?: string;
  dataConfidence: 'High' | 'Medium' | 'Preliminary Qualitative';
  executiveSummary: string;
  analysisObjective: string;
  frameworkExplanation: string;
  inputsAndInfoUsed: string[];
  componentApplication: FrameworkComponentResult[];
  findingsAndInterpretation: string[];
  evidenceAndData: Array<{ claim: string; status: EvidenceTag; detail: string }>;
  gapsAndRisks: string[];
  strategicImplications: string[];
  actionableRecommendations: Array<{
    action: string;
    owner: string;
    horizon: string;
    expectedImpact: string;
  }>;
  relevantKpis: string[];
  limitationsAndAssumptions: string[];
  visualType: FrameworkVisualType;
  visualTitle: string;
  visualData: FrameworkVisualPoint[];
}

export interface MultiFrameworkSynthesis {
  consolidatedRecommendation: string;
  crossFrameworkConnections: string[];
  conflictingConclusions: Array<{
    tension: string;
    frameworksInvolved: string;
    resolution: string;
  }>;
  unifiedPriorityPlan: Array<{
    phase: string;
    priorityAction: string;
    supportingFrameworks: string[];
    kpi: string;
  }>;
}

export interface SavedFrameworkSession {
  id: string;
  title: string;
  createdAt: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
  context: FrameworkAnalysisContext;
  frameworkIds: string[];
  frameworkNames: string[];
  analyses: SingleFrameworkAnalysis[];
  synthesis: MultiFrameworkSynthesis | null;
}

export interface FrameworkPreset {
  objectiveId?: FrameworkObjectiveId;
  companyOrBrand?: string;
  industry?: string;
  productOrService?: string;
  geographicMarket?: string;
  businessObjective?: string;
  targetCustomer?: string;
  availableInfo?: string;
  isFictionalOrNewIdea?: boolean;
  suggestedFrameworkIds?: string[];
  sourceModuleLabel?: string;
}

export interface ConsultingPreset {
  companyName?: string;
  question?: string;
  linkedFrameworkSessionId?: string;
}

