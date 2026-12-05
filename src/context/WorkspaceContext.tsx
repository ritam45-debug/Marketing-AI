import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getStoredByokKey,
  resolveActiveApiKey,
  setStoredByokKey,
} from '../services/groundedAi';
import {
  AdvisorMessage,
  CampaignBlueprintResult,
  CaseDeckCritiqueResult,
  CompanyDossier,
  ConsultingPreset,
  ExecutionMode,
  FrameworkPreset,
  GroundedSource,
  IndustryProfileId,
  IndustrySizingResult,
  KpiScorecardItem,
  MarketingNewsItem,
  PageId,
  PositioningBrand,
  SavedFrameworkSession,
  SeoGrowthResult,
  SharePlcPricingResult,
  SocialTrendsResult,
  StrategicConsultingReport,
  ThemeId,
  ThreePillarForecastResult,
} from '../types';

const STORAGE_KEY = 'markeguard_consulting_v5';

const BLANK_KPIS: KpiScorecardItem[] = [
  { id: 'cac', label: 'Customer Acquisition Cost', shortCode: 'CAC', unit: '$', current: 0, target: 0, tip: 'Lower CAC by focusing spend on high-intent comparison pages and referrals.' },
  { id: 'roas', label: 'Return on Ad Spend', shortCode: 'ROAS', unit: 'x', current: 0, target: 0, tip: 'Test 3 clear benefit-first hooks per campaign and cut weak ad sets early.' },
  { id: 'clv', label: 'Customer Lifetime Value', shortCode: 'CLV', unit: '$', current: 0, target: 0, tip: 'Boost repeat purchases with onboarding follow-ups and multi-pack bundles.' },
  { id: 'cvr', label: 'Conversion Rate', shortCode: 'CVR', unit: '%', current: 0, target: 0, tip: 'Place customer reviews and clear pricing comparisons near the primary button.' },
  { id: 'share', label: 'Market Share', shortCode: 'Share', unit: '%', current: 0, target: 0, tip: 'Win one high-affinity customer group first before expanding broadly.' },
  { id: 'awareness', label: 'Brand Awareness Lift', shortCode: 'Awareness', unit: '%', current: 0, target: 0, tip: 'Combine creator demos with branded search capture.' },
];

interface StoredPortalState {
  theme: ThemeId;
  kpis: KpiScorecardItem[];
  selectedIndustryId: IndustryProfileId;
  positioningGrid: {
    industry: string;
    brands: PositioningBrand[];
    sources: GroundedSource[];
  } | null;
  companyDossier: CompanyDossier | null;
  consultingReport: StrategicConsultingReport | null;
  industrySizing: IndustrySizingResult | null;
  sharePlcPricing: SharePlcPricingResult | null;
  campaignBlueprint: CampaignBlueprintResult | null;
  seoGrowth: SeoGrowthResult | null;
  socialTrends: SocialTrendsResult | null;
  caseDeck: CaseDeckCritiqueResult | null;
  forecast: ThreePillarForecastResult | null;
  newsItems: MarketingNewsItem[];
  frameworkSessions: SavedFrameworkSession[];
  activeFrameworkSessionId: string | null;
  advisorHistory: AdvisorMessage[];
}

const DEFAULT_PORTAL_STATE: StoredPortalState = {
  theme: 'royal',
  kpis: BLANK_KPIS,
  selectedIndustryId: 'd2c-startup',
  positioningGrid: null,
  companyDossier: null,
  consultingReport: null,
  industrySizing: null,
  sharePlcPricing: null,
  campaignBlueprint: null,
  seoGrowth: null,
  socialTrends: null,
  caseDeck: null,
  forecast: null,
  newsItems: [],
  frameworkSessions: [],
  activeFrameworkSessionId: null,
  advisorHistory: [
    {
      id: 'adv-init',
      role: 'assistant',
      text: 'Welcome to MarkeGuard. Load any company in Company 360° or open the Strategic Consulting Centre or Marketing Framework & Analysis Centre for tailored consulting.',
      mode: 'demo',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ],
};

interface WorkspaceContextValue {
  state: StoredPortalState;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  executionMode: ExecutionMode;
  apiTier: 'tier1_env' | 'tier2_byok' | 'tier3_demo';
  byokKey: string;
  updateByokKey: (key: string) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  isAdvisorOpen: boolean;
  setIsAdvisorOpen: (open: boolean) => void;
  updateKpi: (id: string, patch: Partial<KpiScorecardItem>) => void;
  setSelectedIndustryId: (id: IndustryProfileId) => void;
  setPositioningGrid: (grid: StoredPortalState['positioningGrid']) => void;
  setCompanyDossier: (d: CompanyDossier | null) => void;
  setConsultingReport: (r: StrategicConsultingReport | null) => void;
  setIndustrySizing: (s: IndustrySizingResult | null) => void;
  setSharePlcPricing: (p: SharePlcPricingResult | null) => void;
  setCampaignBlueprint: (c: CampaignBlueprintResult | null) => void;
  setSeoGrowth: (s: SeoGrowthResult | null) => void;
  setSocialTrends: (t: SocialTrendsResult | null) => void;
  setCaseDeck: (c: CaseDeckCritiqueResult | null) => void;
  setForecast: (f: ThreePillarForecastResult | null) => void;
  setNewsItems: (items: MarketingNewsItem[]) => void;
  saveFrameworkSession: (session: SavedFrameworkSession) => void;
  setActiveFrameworkSessionId: (id: string | null) => void;
  deleteFrameworkSession: (id: string) => void;
  frameworkPreset: FrameworkPreset | null;
  setFrameworkPreset: (preset: FrameworkPreset | null) => void;
  launchFrameworksWithPreset: (preset: FrameworkPreset) => void;
  consultingPreset: ConsultingPreset | null;
  setConsultingPreset: (preset: ConsultingPreset | null) => void;
  launchConsultingFromFramework: (session: SavedFrameworkSession) => void;
  addAdvisorMessage: (msg: AdvisorMessage) => void;
  exportWorkspace: () => void;
  resetWorkspace: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function loadState(): StoredPortalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_PORTAL_STATE, ...parsed };
    }
  } catch {
    // Ignore
  }
  return DEFAULT_PORTAL_STATE;
}

function getHashPage(): PageId {
  try {
    const hash = window.location.hash.replace('#/', '').replace('#', '').split('?')[0];
    const valid: PageId[] = [
      'command',
      'consulting',
      'frameworks',
      'company',
      'sizing',
      'pricing-plc',
      'campaigns',
      'seo',
      'trends',
      'case-deck',
      'forecasting',
      'news',
    ];
    if (valid.includes(hash as PageId)) return hash as PageId;
  } catch {
    // Ignore
  }
  return 'command';
}

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoredPortalState>(loadState);
  const [activePage, setActivePageState] = useState<PageId>(getHashPage);
  const [byokKey, setByokKey] = useState<string>(getStoredByokKey);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);
  const [frameworkPreset, setFrameworkPreset] = useState<FrameworkPreset | null>(null);
  const [consultingPreset, setConsultingPreset] = useState<ConsultingPreset | null>(null);

  const { tier } = resolveActiveApiKey();
  const executionMode: ExecutionMode = tier === 'tier3_demo' ? 'demo' : 'live';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    if (state.theme === 'midnight') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore
    }
  }, [state]);

  useEffect(() => {
    const onHash = () => setActivePageState(getHashPage());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const setActivePage = (page: PageId) => {
    setActivePageState(page);
    try {
      window.location.hash = `#/${page}`;
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setTheme = (theme: ThemeId) => setState((p) => ({ ...p, theme }));
  const updateByokKey = (key: string) => {
    setStoredByokKey(key);
    setByokKey(key.trim());
  };

  const updateKpi = (id: string, patch: Partial<KpiScorecardItem>) =>
    setState((p) => ({
      ...p,
      kpis: p.kpis.map((k) => (k.id === id ? { ...k, ...patch } : k)),
    }));

  const setSelectedIndustryId = (selectedIndustryId: IndustryProfileId) =>
    setState((p) => ({ ...p, selectedIndustryId }));
  const setPositioningGrid = (positioningGrid: StoredPortalState['positioningGrid']) =>
    setState((p) => ({ ...p, positioningGrid }));
  const setCompanyDossier = (companyDossier: CompanyDossier | null) =>
    setState((p) => ({
      ...p,
      companyDossier,
      selectedIndustryId: companyDossier?.matchedIndustryId || p.selectedIndustryId,
    }));
  const setConsultingReport = (consultingReport: StrategicConsultingReport | null) =>
    setState((p) => ({ ...p, consultingReport }));
  const setIndustrySizing = (industrySizing: IndustrySizingResult | null) =>
    setState((p) => ({ ...p, industrySizing }));
  const setSharePlcPricing = (sharePlcPricing: SharePlcPricingResult | null) =>
    setState((p) => ({ ...p, sharePlcPricing }));
  const setCampaignBlueprint = (campaignBlueprint: CampaignBlueprintResult | null) =>
    setState((p) => ({ ...p, campaignBlueprint }));
  const setSeoGrowth = (seoGrowth: SeoGrowthResult | null) =>
    setState((p) => ({ ...p, seoGrowth }));
  const setSocialTrends = (socialTrends: SocialTrendsResult | null) =>
    setState((p) => ({ ...p, socialTrends }));
  const setCaseDeck = (caseDeck: CaseDeckCritiqueResult | null) =>
    setState((p) => ({ ...p, caseDeck }));
  const setForecast = (forecast: ThreePillarForecastResult | null) =>
    setState((p) => ({ ...p, forecast }));
  const setNewsItems = (newsItems: MarketingNewsItem[]) =>
    setState((p) => ({ ...p, newsItems }));
  const saveFrameworkSession = (session: SavedFrameworkSession) =>
    setState((p) => ({
      ...p,
      frameworkSessions: [
        session,
        ...p.frameworkSessions.filter((s) => s.id !== session.id),
      ].slice(0, 25),
      activeFrameworkSessionId: session.id,
    }));
  const setActiveFrameworkSessionId = (activeFrameworkSessionId: string | null) =>
    setState((p) => ({ ...p, activeFrameworkSessionId }));
  const deleteFrameworkSession = (id: string) =>
    setState((p) => ({
      ...p,
      frameworkSessions: p.frameworkSessions.filter((s) => s.id !== id),
      activeFrameworkSessionId:
        p.activeFrameworkSessionId === id ? null : p.activeFrameworkSessionId,
    }));
  const launchFrameworksWithPreset = (preset: FrameworkPreset) => {
    setFrameworkPreset(preset);
    setActivePage('frameworks');
  };
  const launchConsultingFromFramework = (session: SavedFrameworkSession) => {
    const subject =
      session.context.companyOrBrand ||
      session.context.productOrService ||
      state.companyDossier?.companyName ||
      '';
    const topRec =
      session.synthesis?.unifiedPriorityPlan[0]?.priorityAction ||
      session.analyses[0]?.actionableRecommendations[0]?.action ||
      '';
    setConsultingPreset({
      companyName: subject,
      question: `Convert our completed ${session.frameworkNames.join(
        ' + '
      )} framework findings for ${subject || 'this business'} into a prioritized strategic action plan and 12-month implementation roadmap. Key starting priority: ${topRec}`,
      linkedFrameworkSessionId: session.id,
    });
    setActivePage('consulting');
  };
  const addAdvisorMessage = (msg: AdvisorMessage) =>
    setState((p) => ({ ...p, advisorHistory: [...p.advisorHistory, msg] }));

  const exportWorkspace = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `markeguard-consulting-plan.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const resetWorkspace = () => {
    setState((prev) => ({ ...DEFAULT_PORTAL_STATE, theme: prev.theme }));
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        activePage,
        setActivePage,
        theme: state.theme,
        setTheme,
        executionMode,
        apiTier: tier,
        byokKey,
        updateByokKey,
        isSettingsOpen,
        setIsSettingsOpen,
        isAdvisorOpen,
        setIsAdvisorOpen,
        updateKpi,
        setSelectedIndustryId,
        setPositioningGrid,
        setCompanyDossier,
        setConsultingReport,
        setIndustrySizing,
        setSharePlcPricing,
        setCampaignBlueprint,
        setSeoGrowth,
        setSocialTrends,
        setCaseDeck,
        setForecast,
        setNewsItems,
        saveFrameworkSession,
        setActiveFrameworkSessionId,
        deleteFrameworkSession,
        frameworkPreset,
        setFrameworkPreset,
        launchFrameworksWithPreset,
        consultingPreset,
        setConsultingPreset,
        launchConsultingFromFramework,
        addAdvisorMessage,
        exportWorkspace,
        resetWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
