import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Building2,
  Calculator,
  CheckCircle2,
  FlaskConical,
  Loader2,
  PieChart as PieIcon,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '../components/PageHeader';
import { SourcesBar } from '../components/SourcesBar';
import { useWorkspace } from '../context/WorkspaceContext';
import { generateSharePlcPricing } from '../services/groundedAi';

const SHARE_COLORS = [
  'var(--mg-primary)',
  'var(--mg-secondary)',
  'var(--mg-accent)',
  'var(--mg-warning)',
  '#8B5CF6',
  '#14B8A6',
];

const PLC_CURVE_POINTS = [
  { stage: 'Introduction', stageIndex: 0, industrySales: 18, marginIndex: 12 },
  { stage: 'Early Growth', stageIndex: 1, industrySales: 48, marginIndex: 42 },
  { stage: 'Late Growth', stageIndex: 1, industrySales: 76, marginIndex: 68 },
  { stage: 'Maturity', stageIndex: 2, industrySales: 94, marginIndex: 58 },
  { stage: 'Decline', stageIndex: 3, industrySales: 56, marginIndex: 26 },
];

export const MarketSharePlcPricingPage: React.FC = () => {
  const { state, setSharePlcPricing, launchFrameworksWithPreset } = useWorkspace();
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(false);

  const [priceChangePct, setPriceChangePct] = useState(0);
  const [elasticity, setElasticity] = useState(1.3);
  const [basePrice, setBasePrice] = useState(59);
  const [unitCost, setUnitCost] = useState(18);
  const [monthlyVolume, setMonthlyVolume] = useState(1200);

  const data = state.sharePlcPricing;
  const activeCompany = state.companyDossier;

  useEffect(() => {
    if (data?.pricing?.simulatorDefaults) {
      setBasePrice(data.pricing.simulatorDefaults.basePrice || 59);
      setUnitCost(data.pricing.simulatorDefaults.unitCost || 18);
      setMonthlyVolume(data.pricing.simulatorDefaults.monthlyVolume || 1200);
      setElasticity(data.pricing.simulatorDefaults.elasticity || 1.3);
      setPriceChangePct(0);
    }
  }, [data]);

  const runDiagnosis = async (target: string) => {
    if (!target.trim() || loading) return;
    setLoading(true);
    const res = await generateSharePlcPricing(target, activeCompany);
    setSharePlcPricing(res);
    setLoading(false);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    runDiagnosis(subject);
  };

  const simMetrics = useMemo(() => {
    const newPrice = Math.max(1, basePrice * (1 + priceChangePct / 100));
    const volumeChangePct = -elasticity * priceChangePct;
    const newVolume = Math.max(0, Math.round(monthlyVolume * (1 + volumeChangePct / 100)));

    const currentRevenue = basePrice * monthlyVolume;
    const projectedRevenue = newPrice * newVolume;

    const currentProfit = (basePrice - unitCost) * monthlyVolume;
    const projectedProfit = (newPrice - unitCost) * newVolume;

    const chartData = [
      {
        metric: 'Monthly Revenue',
        Current: Math.round(currentRevenue),
        Projected: Math.round(projectedRevenue),
      },
      {
        metric: 'Gross Profit',
        Current: Math.round(currentProfit),
        Projected: Math.round(projectedProfit),
      },
    ];

    return {
      newPrice,
      newVolume,
      currentRevenue,
      projectedRevenue,
      currentProfit,
      projectedProfit,
      profitDeltaPct: currentProfit > 0 ? ((projectedProfit - currentProfit) / currentProfit) * 100 : 0,
      chartData,
    };
  }, [basePrice, unitCost, monthlyVolume, priceChangePct, elasticity]);

  const activePlcPoint =
    PLC_CURVE_POINTS.find((p) => p.stageIndex === (data?.plc.stageIndex ?? 1)) || PLC_CURVE_POINTS[1];

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Market Intelligence' }, { label: 'Share, PLC & Pricing' }]}
        title="Market Share, PLC & Pricing Strategy Consulting"
        subtitle="Uncover category market share concentration, diagnose Product Life Cycle position, and model pricing elasticity before changing price."
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            {activeCompany && (
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setSubject(activeCompany.companyName);
                  runDiagnosis(activeCompany.companyName);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
              >
                <Building2 className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
                <span>Diagnose {activeCompany.companyName}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                launchFrameworksWithPreset({
                  objectiveId: 'pricing',
                  companyOrBrand: data?.subject || subject || activeCompany?.companyName,
                  suggestedFrameworkIds: [
                    'value-based-pricing',
                    'good-better-best',
                    'van-westendorp',
                    'price-elasticity-demand',
                    'product-life-cycle',
                  ],
                  sourceModuleLabel: 'Share, PLC & Pricing',
                })
              }
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
            >
              <FlaskConical className="w-3.5 h-3.5" style={{ color: 'var(--mg-secondary)' }} />
              <span>Apply Pricing &amp; PLC Frameworks</span>
            </button>
          </div>
        }
      />

      {/* Blank Search Bar */}
      <form
        onSubmit={handleAnalyze}
        className="mg-card rounded-xl p-5 border-t-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        style={{ borderTopColor: 'var(--mg-primary)' }}
      >
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--mg-text-muted)' }}
          />
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Enter a brand or category, e.g., Sparkling Water, Quick Commerce India, Spotify..."
            className="w-full h-11 pl-10 pr-4 text-sm mg-input rounded-lg focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!subject.trim() || loading}
          style={{ backgroundColor: 'var(--mg-primary)' }}
          className="inline-flex items-center justify-center gap-2 h-11 px-6 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Consulting Market...</span>
            </>
          ) : (
            <span>Diagnose Share, PLC &amp; Pricing</span>
          )}
        </button>
      </form>

      {!data && !loading && (
        <div
          className="mg-card rounded-xl p-12 text-center space-y-3 border-dashed"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <PieIcon className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-primary)' }} />
          <h2 className="font-display text-lg font-bold">Enter a Brand or Category Above</h2>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
            Receive competitor market share estimates, an interactive 4-stage Product Life Cycle curve
            with playbooks, and a live Price Elasticity Margin Simulator.
          </p>
        </div>
      )}

      {data && !loading && (
        <div className="space-y-8">
          <SourcesBar mode={data.mode} sources={data.sources} />

          {/* Section 1: Market Share & Concentration */}
          <section className="mg-card rounded-xl p-6 border-t-4 space-y-5" style={{ borderTopColor: 'var(--mg-primary)' }}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--mg-border)' }}>
              <div>
                <h2 className="font-display text-lg font-bold">
                  {data.subject} — Market Share &amp; Concentration
                </h2>
                <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                  Category share breakdown and concentration index (HHI) with Verified vs. Estimated tagging
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="mg-surface-alt px-3 py-1.5 rounded-lg text-xs font-mono font-bold">
                  HHI: {data.hhiScore}
                </span>
                <span
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--mg-secondary)' }}
                >
                  {data.concentrationLabel}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.marketShare}
                      dataKey="sharePct"
                      nameKey="brand"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {data.marketShare.map((_, idx) => (
                        <Cell key={idx} fill={SHARE_COLORS[idx % SHARE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${Number(value ?? 0)}% share`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="divide-y text-xs" style={{ borderColor: 'var(--mg-border)' }}>
                  {data.marketShare.map((row, idx) => (
                    <div key={row.brand} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0"
                          style={{ backgroundColor: SHARE_COLORS[idx % SHARE_COLORS.length] }}
                        />
                        <div>
                          <div className="font-bold flex items-center gap-2">
                            <span>{row.brand}</span>
                            {row.status && (
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                                  row.status === 'Verified'
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                }`}
                              >
                                {row.status}
                              </span>
                            )}
                          </div>
                          <div style={{ color: 'var(--mg-text-muted)' }}>{row.note}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                            row.trend === 'Rising'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : row.trend === 'Declining'
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                : 'mg-surface-alt'
                          }`}
                        >
                          {row.trend}
                        </span>
                        <span className="font-mono font-bold text-sm w-12 text-right tabular-nums">
                          {row.sharePct}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mg-surface-alt rounded-lg p-4 space-y-2">
              <div className="text-xs font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
                <span>Consulting Playbooks to Win Market Share</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {data.shareConsultingTips.map((tip, i) => (
                  <div key={i} className="mg-card rounded-lg p-3 leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {tip}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 2: Product Life Cycle Curve & Playbooks */}
          <section className="mg-card rounded-xl p-6 border-t-4 space-y-5" style={{ borderTopColor: 'var(--mg-secondary)' }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <Activity className="w-5 h-5" style={{ color: 'var(--mg-secondary)' }} />
                  <span>Product Life Cycle (PLC) Stage Diagnosis</span>
                </h2>
                <p className="text-xs mt-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {data.plc.diagnosis}
                </p>
              </div>
              <span
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white shrink-0"
                style={{ backgroundColor: 'var(--mg-secondary)' }}
              >
                Current Stage: {data.plc.currentStage}
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={PLC_CURVE_POINTS} margin={{ top: 16, right: 24, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                  <XAxis dataKey="stage" tick={{ fontSize: 11, fill: 'var(--mg-text)' }} />
                  <YAxis domain={[0, 105]} tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} />
                  <Tooltip formatter={(value) => `${Number(value ?? 0)} index`} />
                  <Area
                    type="monotone"
                    dataKey="industrySales"
                    name="Category Demand"
                    stroke="var(--mg-primary)"
                    fill="var(--mg-primary)"
                    fillOpacity={0.16}
                    strokeWidth={3}
                  />
                  <Area
                    type="monotone"
                    dataKey="marginIndex"
                    name="Profit Margin Curve"
                    stroke="var(--mg-secondary)"
                    fill="var(--mg-secondary)"
                    fillOpacity={0.12}
                    strokeWidth={2.5}
                  />
                  <ReferenceDot
                    x={activePlcPoint.stage}
                    y={activePlcPoint.industrySales}
                    r={8}
                    fill="var(--mg-accent)"
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="mg-surface-alt rounded-lg p-4 space-y-2">
                <div className="font-bold" style={{ color: 'var(--mg-primary)' }}>
                  Marketing &amp; Messaging Playbook
                </div>
                <ul className="space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                  {data.plc.marketingPlaybook.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mg-surface-alt rounded-lg p-4 space-y-2">
                <div className="font-bold" style={{ color: 'var(--mg-secondary)' }}>
                  Distribution &amp; Channel Playbook
                </div>
                <ul className="space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                  {data.plc.distributionPlaybook.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mg-surface-alt rounded-lg p-4 space-y-2">
                <div className="font-bold" style={{ color: 'var(--mg-accent)' }}>
                  Retention &amp; Loyalty Playbook
                </div>
                <ul className="space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                  {data.plc.retentionPlaybook.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Section 3: Pricing Strategy Models & Interactive Elasticity Simulator */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-accent)' }}>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--mg-accent)' }}>
                  Recommended Pricing Strategy
                </span>
                <h2 className="font-display text-lg font-bold mt-1">{data.pricing.recommendedModel}</h2>
                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {data.pricing.rationale}
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                {data.pricing.evaluatedModels.map((m) => (
                  <div key={m.model} className="mg-surface-alt rounded-lg p-3.5 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{m.model}</span>
                      <span
                        className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                          m.fit === 'Best Fit'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : m.fit === 'Viable'
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {m.fit}
                      </span>
                    </div>
                    <p style={{ color: 'var(--mg-text-muted)' }}>{m.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 mg-card rounded-xl p-6 border-t-4 space-y-5" style={{ borderTopColor: 'var(--mg-warning)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold flex items-center gap-2">
                    <Calculator className="w-5 h-5" style={{ color: 'var(--mg-warning)' }} />
                    <span>Interactive Price Elasticity Margin Simulator</span>
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                    Test how a price increase or discount impacts unit volume, revenue, and gross profit.
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-lg font-mono text-xs font-bold ${
                    simMetrics.profitDeltaPct >= 0
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  Profit Impact: {simMetrics.profitDeltaPct >= 0 ? '+' : ''}
                  {simMetrics.profitDeltaPct.toFixed(1)}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="mg-surface-alt rounded-lg p-3.5 space-y-2">
                  <div className="flex justify-between font-semibold">
                    <span>Price Change (%)</span>
                    <span className="font-mono" style={{ color: 'var(--mg-primary)' }}>
                      {priceChangePct > 0 ? `+${priceChangePct}%` : `${priceChangePct}%`} ($
                      {simMetrics.newPrice.toFixed(2)})
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-30}
                    max={40}
                    step={1}
                    value={priceChangePct}
                    onChange={(e) => setPriceChangePct(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div className="mg-surface-alt rounded-lg p-3.5 space-y-2">
                  <div className="flex justify-between font-semibold">
                    <span>Buyer Price Sensitivity (Elasticity)</span>
                    <span className="font-mono">{elasticity.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={3.0}
                    step={0.1}
                    value={elasticity}
                    onChange={(e) => setElasticity(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <label className="space-y-1">
                  <span className="font-semibold block" style={{ color: 'var(--mg-text-muted)' }}>
                    Current Price ($)
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={basePrice}
                    onChange={(e) => setBasePrice(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full h-9 px-3 mg-input rounded-lg font-mono"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="font-semibold block" style={{ color: 'var(--mg-text-muted)' }}>
                      Unit Cost ($)
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={unitCost}
                      onChange={(e) => setUnitCost(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full h-9 px-3 mg-input rounded-lg font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold block" style={{ color: 'var(--mg-text-muted)' }}>
                      Monthly Units
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={monthlyVolume}
                      onChange={(e) => setMonthlyVolume(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full h-9 px-3 mg-input rounded-lg font-mono"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="mg-surface-alt rounded-lg p-3">
                  <div style={{ color: 'var(--mg-text-muted)' }}>Projected Volume</div>
                  <div className="font-mono font-bold text-base mt-0.5 tabular-nums">
                    {simMetrics.newVolume.toLocaleString()} units
                  </div>
                </div>
                <div className="mg-surface-alt rounded-lg p-3">
                  <div style={{ color: 'var(--mg-text-muted)' }}>Projected Revenue</div>
                  <div className="font-mono font-bold text-base mt-0.5 tabular-nums">
                    ${Math.round(simMetrics.projectedRevenue).toLocaleString()}
                  </div>
                </div>
                <div className="mg-surface-alt rounded-lg p-3">
                  <div style={{ color: 'var(--mg-text-muted)' }}>Projected Gross Profit</div>
                  <div
                    className="font-mono font-bold text-base mt-0.5 tabular-nums flex items-center gap-1"
                    style={{ color: 'var(--mg-secondary)' }}
                  >
                    <span>${Math.round(simMetrics.projectedProfit).toLocaleString()}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>

              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={simMetrics.chartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                    <XAxis dataKey="metric" tick={{ fontSize: 11, fill: 'var(--mg-text)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} />
                    <Tooltip formatter={(value) => `$${Number(value ?? 0).toLocaleString()}`} />
                    <Bar dataKey="Current" fill="var(--mg-text-muted)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Projected" fill="var(--mg-primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
