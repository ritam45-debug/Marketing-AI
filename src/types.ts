export type PageId =
  | 'overview'
  | 'command'
  | 'engine'
  | 'simulator'
  | 'research'
  | 'studio';

export type ProvenanceTag =
  | 'Observed Fact'
  | 'Derived Estimate'
  | 'Inference'
  | 'User Input'
  | 'AI Assumption'
  | 'Simulation';

export type SeverityLevel = 'HIGH' | 'MED' | 'LOW';

export type ExecutionMode = 'live' | 'demo';

export interface CompanyContextProfile {
  companyName: string;
  productSummary: string;
  pricingModel: string;
  targetSegments: string;
  differentiators: string;
  brandVoice: string;
}

export interface CompetitorProfile {
  id: string;
  name: string;
  category: string;
  priceTierScore: number; // 0-100
  featureDepthScore: number; // 0-100
  positioning: string;
  entryPrice: string;
  primaryUrl: string;
  lastChecked: string;
}

export interface SignalItem {
  id: string;
  code: string;
  competitorId: string;
  competitorName: string;
  title: string;
  category: 'Pricing' | 'Packaging' | 'Product' | 'Compliance' | 'Channel';
  severity: SeverityLevel;
  evidenceCoverage: number; // 0-100
  sourceFreshness: string;
  detectedAt: string;
  sourceUrl: string;
  status: 'Pending Decision' | 'Simulated' | 'Assigned' | 'Approved' | 'Reviewed';
  assignee: string;
  beforeText: string;
  afterText: string;
  summary: string;
  rationale: string;
  assumptions: string[];
  counterarguments: string[];
  provenance: ProvenanceTag;
}

export interface ApprovedSource {
  id: string;
  name: string;
  competitor: string;
  type: 'Pricing Page' | 'Changelog' | 'Review Stream' | 'Compliance Registry' | 'SERP Monitor';
  cadence: string;
  lastVerified: string;
  precisionRate: number;
  status: 'Verified' | 'Stale Warning';
}

export interface FiveLayerResult {
  id: string;
  createdAt: string;
  executionMode: ExecutionMode;
  competitorName: string;
  latencyMs: number;
  estimatedHoursSaved: number;
  layer1Scout: {
    noiseFilteredCount: number;
    materialDeltas: Array<{
      field: string;
      before: string;
      after: string;
      impactNote: string;
      provenance: ProvenanceTag;
    }>;
  };
  layer2Strategist: {
    threatScore: number;
    opportunityScore: number;
    impactedPersona: string;
    strategicVulnerability: string;
    recommendedPosture: string;
    assumptions: string[];
    counterarguments: string[];
    provenance: ProvenanceTag;
  };
  layer3Executor: {
    battlecard: {
      headline: string;
      positioningPivot: string;
      trapQuestions: string[];
      objectionHandlers: Array<{
        objection: string;
        response: string;
      }>;
    };
    searchAds: Array<{
      id: string;
      headline1: string;
      headline2: string;
      description: string;
      trademarkClean: boolean;
    }>;
    linkedinPost: string;
    provenance: ProvenanceTag;
  };
  layer4Auditor: {
    verdict: 'PASS' | 'REVISE';
    evidenceCoveragePct: number;
    trademarkCheck: 'PASS' | 'FAIL';
    hallucinationFlags: string[];
    complianceNotes: string[];
  };
  layer5Analyst: {
    workflowLatencySec: number;
    analystHoursSaved: number;
    routedToQueue: boolean;
    packetId: string;
  };
}

export interface ApprovalAsset {
  id: string;
  title: string;
  assetType: 'Battlecard' | 'Search Ad Set' | 'Executive Brief' | 'Pricing Response';
  competitorName: string;
  signalCode: string;
  status: 'Pending Review' | 'Approved' | 'Changes Requested' | 'Rejected';
  owner: string;
  createdAt: string;
  evidenceCoveragePct: number;
  severity: SeverityLevel;
  provenance: ProvenanceTag;
  rationale: string;
  content: {
    summary: string;
    trapQuestions?: string[];
    objectionHandlers?: Array<{ objection: string; response: string }>;
    searchAds?: Array<{ headline1: string; headline2: string; description: string }>;
    executivePost?: string;
  };
  decisionHistory: Array<{
    timestamp: string;
    actor: string;
    action: string;
    note: string;
  }>;
}

export interface SimulatorInputs {
  currentPrice: number;
  competitorPriceChangePct: number;
  promoDiscountPct: number;
  expectedLiftPct: number;
  grossMarginPct: number;
  churnSensitivity: number;
  monthlyActiveAccounts: number;
}

export interface VocAnalysisResult {
  mode: ExecutionMode;
  observedQuotes: Array<{
    quote: string;
    sentiment: 'Positive' | 'Friction' | 'Switching Trigger';
    sourceTag: string;
  }>;
  inferredThemes: Array<{
    theme: string;
    frequencyLabel: string;
    strategicImplication: string;
  }>;
}

export interface ProductLaunchBlueprint {
  mode: ExecutionMode;
  advisorMode: 'advisor' | 'generator';
  productConcept: string;
  targetBuyer: string;
  mvpScope: Array<{
    capability: string;
    priority: 'Must-Have' | 'Differentiator' | 'Defer to v2';
    rationale: string;
  }>;
  marketSizing: {
    tam: string;
    sam: string;
    som: string;
    assumptions: string[];
  };
  gtmPlan: {
    product: string;
    price: string;
    place: string;
    promotion: string;
    peopleProcessEvidence: string;
  };
  riskRegister: Array<{
    risk: string;
    likelihood: SeverityLevel;
    mitigation: string;
  }>;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: string;
  status: 'Connected (Read-Only)' | 'Ready to Pair' | 'Policy Gated';
  scopeNote: string;
}

export interface WorkspaceState {
  activeWorkspaceName: string;
  companyContext: CompanyContextProfile;
  competitors: CompetitorProfile[];
  signals: SignalItem[];
  sources: ApprovedSource[];
  approvals: ApprovalAsset[];
  simulatorInputs: SimulatorInputs;
  integrations: IntegrationItem[];
  lastPipelineRun: FiveLayerResult | null;
  consultantHistory: Array<{
    id: string;
    role: 'user' | 'assistant';
    text: string;
    mode?: ExecutionMode;
    provenance?: ProvenanceTag;
    timestamp: string;
  }>;
  pilotMetrics: {
    signalPrecisionPct: number;
    avgEvidenceCoveragePct: number;
    avgDecisionLatencyHours: number;
    netAnalystHoursSaved: number;
  };
}
