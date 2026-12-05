import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Compass,
  Edit3,
  FlaskConical,
  Globe,
  LineChart,
  Loader2,
  Megaphone,
  Newspaper,
  PieChart,
  Search,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { SourcesBar } from '../components/SourcesBar';
import { useWorkspace } from '../context/WorkspaceContext';
import { MARKETING_FRAMEWORKS } from '../data/marketingFrameworks';
import { generatePositioningGrid } from '../services/groundedAi';
import { PageId, PositioningBrand } from '../types';

const QUICK_LAUNCH_TOOLS: Array<{
  id: PageId;
  title: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}> = [
  { id: 'consulting', title: 'Strategic Consulting Centre', desc: '10 consulting practices, 20 industries, 10-part roadmaps & board follow-ups', icon: Briefcase, accent: 'var(--mg-primary)' },
  { id: 'frameworks', title: 'Marketing Framework & Analysis Centre', desc: `${MARKETING_FRAMEWORKS.length} operationalized frameworks, AI recommendations, visuals & synthesis`, icon: FlaskConical, accent: 'var(--mg-secondary)' },
  { id: 'company', title: 'Company 360° Deep-Dive', desc: 'Portfolio, pricing, competitor matrix, SWOT, PESTLE, Porter’s & 7Ps', icon: Building2, accent: 'var(--mg-secondary)' },
  { id: 'sizing', title: 'Industry & Market Sizing', desc: 'CAGR trends, Top-Down/Bottom-Up SOM & sensitivity matrix', icon: BarChart3, accent: 'var(--mg-accent)' },
  { id: 'pricing-plc', title: 'Share, PLC & Pricing', desc: 'Market share chart, lifecycle curve & elasticity simulator', icon: PieChart, accent: 'var(--mg-warning)' },
  { id: 'campaigns', title: 'Campaign Consultation', desc: 'Audience triggers, budget/KPI plan, ad copy & case studies', icon: Megaphone, accent: 'var(--mg-primary)' },
  { id: 'seo', title: 'SEO & Content Growth', desc: 'Keyword clusters, audit checklist & content gaps', icon: Search, accent: 'var(--mg-secondary)' },
  { id: 'trends', title: 'Social Trend Catcher', desc: 'Viral hooks, Reels/Shorts formats & cultural shifts', icon: TrendingUp, accent: 'var(--mg-accent)' },
  { id: 'case-deck', title: 'Case Deck Analyzer', desc: '9-criteria judge scorecard, slide blueprint & Q&A defense', icon: Briefcase, accent: 'var(--mg-warning)' },
  { id: 'forecasting', title: '3-Pillar Forecasting', desc: '3-year financial scenarios, buyer shifts & PLC trajectory', icon: LineChart, accent: 'var(--mg-primary)' },
  { id: 'news', title: 'Live Marketing News Radar', desc: 'Verified news vs. demo alerts, business impact & actions', icon: Newspaper, accent: 'var(--mg-secondary)' },
];

export const CommandCenterPage: React.FC = () => {
  const {
    state,
    setActivePage,
    updateKpi,
    setPositioningGrid,
    setActiveFrameworkSessionId,
    launchConsultingFromFramework,
    launchFrameworksWithPreset,
    executionMode,
  } = useWorkspace();

  const [industryQuery, setIndustryQuery] = useState('');
  const [gridLoading, setGridLoading] = useState(false);
  const [yMetric, setYMetric] = useState<'innovationScore' | 'reachScore' | 'loyaltyScore'>('innovationScore');
  const [selectedBrand, setSelectedBrand] = useState<PositioningBrand | null>(null);
  const [editingKpis, setEditingKpis] = useState(false);

  const activeCompany = state.companyDossier;

  const handleMapIndustry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!industryQuery.trim() || gridLoading) return;
    setGridLoading(true);
    const res = await generatePositioningGrid(industryQuery);
    setPositioningGrid({
      industry: res.industry,
      brands: res.brands,
      sources: res.sources,
    });
    setSelectedBrand(res.brands[0] || null);
    setGridLoading(false);
  };

  const formatKpiVal = (val: number, unit: '$' | 'x' | '%') => {
    if (!val) return '—';
    if (unit === '$') return `$${val.toLocaleString('en-US')}`;
    if (unit === 'x') return `${val.toFixed(1)}x`;
    return `${val.toFixed(1)}%`;
  };

  const gridBrands = state.positioningGrid?.brands || [];
  const plotPoints = gridBrands.map((b) => ({
    ...b,
    yVal: b[yMetric],
    bubbleSize: Math.max(140, b.estMarketSharePct * 14),
  }));

  const yLabel =
    yMetric === 'innovationScore'
      ? 'Traditional → Disruptive'
      : yMetric === 'reachScore'
        ? 'Niche → Mass Reach'
        : 'Transactional → Cult Loyalty';

  return (
    <div className="space-y-8">
      {/* Dashing Gradient Hero Banner */}
      <section
        style={{
          background: 'linear-gradient(135deg, var(--mg-hero-from), var(--mg-hero-via), var(--mg-hero-to))',
        }}
        className="rounded-2xl text-white p-7 sm:p-10 shadow-md"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-white/85">
              <span>Where Marketing Intelligence Meets Executive Decisions</span>
              <span aria-hidden="true">·</span>
              <span>{executionMode === 'live' ? 'Live Google Search Grounding Active' : 'Offline Consulting Demo Mode'}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.14] text-balance">
              Company-Specific Marketing Intelligence &amp; Strategic Consulting
            </h1>

            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
              Research any real company once and carry its verified business model, pricing, and
              industry dynamics across 10 specialized consulting practices, market sizing, pricing
              simulations, campaign planning, and case decks.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActivePage('consulting')}
                className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold bg-white text-slate-900 rounded-lg hover:bg-white/90 transition-colors whitespace-nowrap"
              >
                <Briefcase className="w-4 h-4" />
                <span>
                  {activeCompany
                    ? `Consult on ${activeCompany.companyName}`
                    : 'Open Consulting Centre'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActivePage('company')}
                className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold text-white bg-white/15 border border-white/25 rounded-lg hover:bg-white/25 transition-colors whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                <span>Research Company 360°</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-black/20 border border-white/20 rounded-xl p-5 space-y-3">
            <div className="text-xs font-semibold text-white/90">Decision Support Coverage</div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-white/10">
                <div className="font-mono text-xl font-bold tabular-nums">10</div>
                <div className="text-white/80 text-[11px]">Consulting Practices</div>
              </div>
              <div className="p-3 rounded-lg bg-white/10">
                <div className="font-mono text-xl font-bold tabular-nums">20</div>
                <div className="text-white/80 text-[11px]">Industry Models</div>
              </div>
              <div className="p-3 rounded-lg bg-white/10">
                <div className="font-mono text-xl font-bold tabular-nums">10</div>
                <div className="text-white/80 text-[11px]">Step Decision Spec</div>
              </div>
              <div className="p-3 rounded-lg bg-white/10">
                <div className="font-mono text-xl font-bold tabular-nums">100%</div>
                <div className="text-white/80 text-[11px]">Company-Aware</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live KPI Summary Scorecards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">Marketing KPI Scorecards</h2>
            <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
              Enter your current numbers and target benchmarks to track marketing efficiency
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingKpis((v) => !v)}
            className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold mg-card rounded-md hover:opacity-85"
          >
            <Edit3 className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
            <span>{editingKpis ? 'Done Editing' : 'Set / Edit KPIs'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {state.kpis.map((kpi, idx) => {
            const accents = [
              'var(--mg-primary)',
              'var(--mg-secondary)',
              'var(--mg-accent)',
              'var(--mg-warning)',
              'var(--mg-primary)',
              'var(--mg-secondary)',
            ];
            return (
              <div
                key={kpi.id}
                className="mg-card rounded-xl p-4 border-t-4 space-y-2"
                style={{ borderTopColor: accents[idx % accents.length] }}
              >
                <div className="text-[11px] font-semibold" style={{ color: 'var(--mg-text-muted)' }}>
                  {kpi.label}
                </div>
                {!editingKpis ? (
                  <>
                    <div className="font-mono text-2xl font-bold tabular-nums">
                      {formatKpiVal(kpi.current, kpi.unit)}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                      Target: {formatKpiVal(kpi.target, kpi.unit)}
                    </div>
                  </>
                ) : (
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between gap-1">
                      <span>Now:</span>
                      <input
                        type="number"
                        step="0.1"
                        value={kpi.current || ''}
                        placeholder="0"
                        onChange={(e) =>
                          updateKpi(kpi.id, { current: Number(e.target.value) || 0 })
                        }
                        className="w-20 h-7 px-2 text-right font-mono mg-input rounded"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span>Goal:</span>
                      <input
                        type="number"
                        step="0.1"
                        value={kpi.target || ''}
                        placeholder="0"
                        onChange={(e) =>
                          updateKpi(kpi.id, { target: Number(e.target.value) || 0 })
                        }
                        className="w-20 h-7 px-2 text-right font-mono mg-input rounded"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Large Interactive Multi-Company Brand Positioning Grid */}
      <section
        className="mg-card rounded-2xl p-6 border-t-4 space-y-5"
        style={{ borderTopColor: 'var(--mg-primary)' }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--mg-border)' }}>
          <div>
            <h2 className="font-display text-lg font-bold">
              Multi-Company Brand Positioning Grid (8–12 Real Brands)
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--mg-text-muted)' }}>
              Enter any industry below to map competing brands and click any brand for strategic takeaways
            </p>
          </div>

          <form onSubmit={handleMapIndustry} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={industryQuery}
              onChange={(e) => setIndustryQuery(e.target.value)}
              placeholder="e.g., Global Sportswear, Indian Food Delivery, B2B SaaS..."
              className="w-72 sm:w-80 h-10 px-3 text-xs mg-input rounded-lg focus:outline-none"
            />
            <button
              type="submit"
              disabled={!industryQuery.trim() || gridLoading}
              style={{ backgroundColor: 'var(--mg-primary)' }}
              className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50"
            >
              {gridLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Mapping...</span>
                </>
              ) : (
                <>
                  <Globe className="w-3.5 h-3.5" />
                  <span>Map Real Brands</span>
                </>
              )}
            </button>
          </form>
        </div>

        {!state.positioningGrid ? (
          <div
            className="h-72 rounded-xl border border-dashed flex flex-col items-center justify-center p-6 text-center space-y-3"
            style={{ borderColor: 'var(--mg-border)' }}
          >
            <Compass className="w-9 h-9" style={{ color: 'var(--mg-primary)' }} />
            <div className="font-display text-base font-bold">
              Search an Industry to Plot 8–12 Real-Life Competitors
            </div>
            <p className="text-xs max-w-md" style={{ color: 'var(--mg-text-muted)' }}>
              Type any market above—such as Sportswear, Electric Vehicles, Indian Quick Commerce, or
              Cloud Productivity—and click <strong>Map Real Brands</strong>.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <SourcesBar
              mode={executionMode}
              sources={state.positioningGrid.sources}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-semibold">
                Mapped Industry:{' '}
                <span style={{ color: 'var(--mg-primary)' }}>{state.positioningGrid.industry}</span>
              </div>

              <div className="flex items-center gap-1 p-1 mg-surface-alt rounded-lg">
                {(
                  [
                    { id: 'innovationScore', label: 'Innovation' },
                    { id: 'reachScore', label: 'Market Reach' },
                    { id: 'loyaltyScore', label: 'Brand Loyalty' },
                  ] as const
                ).map((ax) => (
                  <button
                    key={ax.id}
                    type="button"
                    onClick={() => setYMetric(ax.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      yMetric === ax.id ? 'mg-card shadow-xs font-semibold' : ''
                    }`}
                  >
                    Price vs. {ax.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 18, right: 24, bottom: 24, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                    <XAxis
                      type="number"
                      dataKey="priceScore"
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }}
                      label={{
                        value: 'Budget (0) ← Price Tier → Premium (100)',
                        position: 'insideBottom',
                        offset: -12,
                        fontSize: 11,
                        fill: 'var(--mg-text-muted)',
                      }}
                    />
                    <YAxis
                      type="number"
                      dataKey="yVal"
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }}
                      label={{
                        value: yLabel,
                        angle: -90,
                        position: 'insideLeft',
                        offset: 12,
                        fontSize: 11,
                        fill: 'var(--mg-text-muted)',
                      }}
                    />
                    <ZAxis type="number" dataKey="bubbleSize" range={[150, 420]} />
                    <ReferenceLine x={50} stroke="var(--mg-border)" strokeDasharray="4 4" />
                    <ReferenceLine y={50} stroke="var(--mg-border)" strokeDasharray="4 4" />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const b = payload[0].payload as PositioningBrand & { yVal: number };
                        return (
                          <div className="mg-card rounded-lg p-3 shadow-lg text-xs space-y-1 max-w-xs">
                            <div className="font-bold">{b.name}</div>
                            <div style={{ color: 'var(--mg-text-muted)' }}>
                              {b.segment} · {b.priceTier}
                            </div>
                            <div className="font-mono text-[11px]">
                              Est. Share: {b.estMarketSharePct}% · Price: {b.priceScore}
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Scatter
                      name="Brands"
                      data={plotPoints}
                      fill="var(--mg-primary)"
                      onClick={(node) => {
                        if (node && (node as unknown as PositioningBrand).name) {
                          setSelectedBrand(node as unknown as PositioningBrand);
                        }
                      }}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-4 space-y-3">
                <div className="text-xs font-semibold" style={{ color: 'var(--mg-text-muted)' }}>
                  Click a brand to inspect stats:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {gridBrands.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBrand(b)}
                      className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${
                        selectedBrand?.id === b.id
                          ? 'text-white border-transparent font-semibold'
                          : 'mg-card hover:opacity-85'
                      }`}
                      style={
                        selectedBrand?.id === b.id
                          ? { backgroundColor: 'var(--mg-primary)' }
                          : undefined
                      }
                    >
                      {b.name}
                    </button>
                  ))}
                </div>

                {selectedBrand && (
                  <div className="mg-surface-alt rounded-xl p-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-bold">{selectedBrand.name}</span>
                      <span
                        className="font-mono font-bold px-2 py-0.5 rounded text-white"
                        style={{ backgroundColor: 'var(--mg-secondary)' }}
                      >
                        Est. {selectedBrand.estMarketSharePct}% Share
                      </span>
                    </div>
                    <div style={{ color: 'var(--mg-text-muted)' }}>
                      {selectedBrand.segment} · {selectedBrand.priceTier}
                    </div>
                    <p className="leading-relaxed">{selectedBrand.highlightNote}</p>
                    <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px] tabular-nums">
                      <div>Price: {selectedBrand.priceScore}/100</div>
                      <div>Innovation: {selectedBrand.innovationScore}/100</div>
                      <div>Reach: {selectedBrand.reachScore}/100</div>
                      <div>Loyalty: {selectedBrand.loyaltyScore}/100</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Framework Insights Dashboard Section */}
      <section
        className="mg-card rounded-2xl p-6 border-t-4 space-y-5"
        style={{ borderTopColor: 'var(--mg-secondary)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--mg-border)' }}>
          <div>
            <h2 className="font-display text-lg font-bold">Framework Insights</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--mg-text-muted)' }}>
              Completed framework intelligence, defensible scores, risks, KPIs, and strategic actions saved in your workspace
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                launchFrameworksWithPreset({
                  objectiveId: 'new-product',
                  isFictionalOrNewIdea: true,
                  suggestedFrameworkIds: [
                    'product-market-fit',
                    'value-proposition-canvas',
                    'tam-sam-som',
                    'stp-framework',
                    'van-westendorp',
                  ],
                  sourceModuleLabel: 'New / Fictional Product Idea',
                })
              }
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-surface-alt rounded-lg hover:opacity-85 whitespace-nowrap"
            >
              <span>Test New / Fictional Product Idea</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('frameworks')}
              style={{ backgroundColor: 'var(--mg-primary)' }}
              className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white rounded-lg hover:opacity-95 whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>
                {(state.frameworkSessions || []).length > 0
                  ? 'Run or Compare Frameworks'
                  : 'Select & Run First Framework'}
              </span>
            </button>
          </div>
        </div>

        {(state.frameworkSessions || []).length === 0 ? (
          <div className="mg-surface-alt rounded-xl p-8 text-center space-y-2.5 text-xs">
            <div className="font-display text-base font-bold">
              No Framework Analyses Recorded Yet
            </div>
            <p className="max-w-lg mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
              Open the <strong>Marketing Framework &amp; Analysis Centre</strong> to select any
              marketing, branding, pricing, consumer, or growth framework—your findings,
              opportunities, risks, KPIs, and recommendations will populate here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {(state.frameworkSessions || []).slice(0, 4).map((sess) => {
              const primaryAnalysis = sess.analyses[0];
              const scorableMatches = sess.analyses.filter(
                (a) => a.scorable && typeof a.strategicScore === 'number'
              );
              const avgScore =
                scorableMatches.length > 0
                  ? Math.round(
                      scorableMatches.reduce((acc, a) => acc + (a.strategicScore ?? 0), 0) /
                        scorableMatches.length
                    )
                  : null;
              const opp =
                primaryAnalysis?.strategicImplications[0] ||
                primaryAnalysis?.findingsAndInterpretation[0];
              const risk = primaryAnalysis?.gapsAndRisks[0];
              const rec =
                sess.synthesis?.unifiedPriorityPlan[0]?.priorityAction ||
                primaryAnalysis?.actionableRecommendations[0]?.action;
              const kpis = primaryAnalysis?.relevantKpis.slice(0, 3) || [];

              return (
                <div key={sess.id} className="mg-surface-alt rounded-xl p-5 space-y-3 text-xs border" style={{ borderColor: 'var(--mg-border)' }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                        {sess.createdAt} · {primaryAnalysis?.dataConfidence || 'Preliminary Qualitative'}
                      </div>
                      <h3 className="font-display text-sm font-bold leading-snug">
                        {sess.title}
                      </h3>
                      <div className="text-[11px] font-medium" style={{ color: 'var(--mg-primary)' }}>
                        Frameworks: {sess.frameworkNames.join(', ')}
                      </div>
                    </div>
                    {avgScore !== null && (
                      <div
                        className="px-2.5 py-1.5 rounded-lg text-white text-center shrink-0"
                        style={{ backgroundColor: 'var(--mg-secondary)' }}
                      >
                        <div className="text-[9px] uppercase">Index</div>
                        <div className="font-mono text-sm font-bold tabular-nums">{avgScore}/100</div>
                      </div>
                    )}
                  </div>

                  <p className="leading-relaxed">
                    {sess.synthesis?.consolidatedRecommendation ||
                      primaryAnalysis?.executiveSummary}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {opp && (
                      <div className="mg-card rounded-lg p-2.5">
                        <div className="font-bold">Main Finding / Opportunity</div>
                        <p className="mt-0.5" style={{ color: 'var(--mg-text-muted)' }}>{opp}</p>
                      </div>
                    )}
                    {risk && (
                      <div className="mg-card rounded-lg p-2.5">
                        <div className="font-bold">Threat / Risk &amp; Limitation</div>
                        <p className="mt-0.5" style={{ color: 'var(--mg-text-muted)' }}>{risk}</p>
                      </div>
                    )}
                  </div>

                  {rec && (
                    <div className="text-[11px]">
                      <strong>Top Recommendation:</strong> {rec}
                    </div>
                  )}

                  {kpis.length > 0 && (
                    <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                      <strong>KPIs:</strong> {kpis.join(' · ')}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFrameworkSessionId(sess.id);
                        setActivePage('frameworks');
                      }}
                      className="font-semibold hover:underline"
                      style={{ color: 'var(--mg-primary)' }}
                    >
                      Inspect Full Analysis &amp; Visuals →
                    </button>
                    <button
                      type="button"
                      onClick={() => launchConsultingFromFramework(sess)}
                      className="font-semibold hover:underline"
                      style={{ color: 'var(--mg-secondary)' }}
                    >
                      Convert to Action Plan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick-Launch Cards to All Consulting Suites */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold">Quick-Launch Consulting Suites</h2>
          <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
            Jump directly into any specialized consulting, intelligence, growth, or forecasting workspace
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_LAUNCH_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActivePage(tool.id)}
                className="text-left mg-card rounded-xl p-5 border-t-4 hover:shadow-md transition-shadow flex items-start justify-between gap-3"
                style={{ borderTopColor: tool.accent }}
              >
                <div className="space-y-1">
                  <div className="font-display text-sm font-bold">{tool.title}</div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {tool.desc}
                  </p>
                </div>
                <span className="shrink-0 mt-0.5" style={{ color: tool.accent }}>
                  <Icon className="w-5 h-5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
