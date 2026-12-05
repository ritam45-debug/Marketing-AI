import React, { useEffect, useState } from 'react';
import { Loader2, MessageSquareQuote, Rocket, TableProperties } from 'lucide-react';
import { ProvenanceBadge, SeverityPill } from '../components/EpistemicBadges';
import { PageHeader } from '../components/PageHeader';
import { useWorkspace } from '../context/WorkspaceContext';
import { SAMPLE_VOC_REVIEWS } from '../data/initialData';
import { analyzeVocReviews, generateLaunchBlueprint } from '../services/aiEngine';
import { ProductLaunchBlueprint, VocAnalysisResult } from '../types';

type ResearchTab = 'hub' | 'voc' | 'launch';

const BENCHMARK_ROWS = [
  {
    dimension: 'Entry Paid Seat Price',
    acme: '$79/seat/mo (Monthly or Annual)',
    veloce: '$79/seat/mo (10-seat min, Annual only)',
    strata: '$75/seat/mo (+$25 AI Add-on)',
    kinetix: '$39/seat/mo (3 workspaces max)',
  },
  {
    dimension: 'SSO & SOC 2 Compliance',
    acme: 'Included in Enterprise ($129)',
    veloce: 'Gated in Ent. Plus ($165)',
    strata: 'Included in Pro+',
    kinetix: 'Business Tier ($72)',
  },
  {
    dimension: 'Included API Events',
    acme: '250k events/mo pooled',
    veloce: 'Reduced to 50k events/mo',
    strata: '100k events/mo',
    kinetix: '25k events/mo',
  },
  {
    dimension: 'Support SLA',
    acme: '4-hr SLA on all paid plans',
    veloce: '24-hr SLA (4-hr Ent. Plus only)',
    strata: '12-hr business hours',
    kinetix: 'Community & 48-hr email',
  },
  {
    dimension: 'Contract Lock-In Policy',
    acme: 'No auto-renewal penalty',
    veloce: '12-mo upfront + 60-day notice',
    strata: 'Annual standard',
    kinetix: 'Monthly self-serve',
  },
];

const INITIAL_BLUEPRINT: ProductLaunchBlueprint = {
  mode: 'demo',
  advisorMode: 'advisor',
  productConcept: 'MarkeGuard Mid-Market Revenue Telemetry & Compliance Pack',
  targetBuyer: 'VP RevOps & CFOs at 150–1,000 employee B2B SaaS companies',
  mvpScope: [
    {
      capability: 'Zero-Downtime Parallel Warehouse Sync',
      priority: 'Must-Have',
      rationale: 'Eliminates migration risk for accounts leaving VeloceCloud before Q1 renewals.',
    },
    {
      capability: 'Included SSO + Immutable Audit Logs',
      priority: 'Differentiator',
      rationale: 'Directly counters competitor enterprise security paywalls.',
    },
    {
      capability: 'Predictive TCO & Quota Simulator',
      priority: 'Must-Have',
      rationale: 'Gives CFO buyers deterministic 24-month cost visibility before procurement.',
    },
    {
      capability: 'FedRAMP High Custom Cloud Hosting',
      priority: 'Defer to v2',
      rationale: 'Avoids heavy public-sector engineering drag during mid-market capture window.',
    },
  ],
  marketSizing: {
    tam: '$6.4B Global Revenue Operations & Intelligence Software',
    sam: '$1.8B Mid-Market B2B SaaS RevOps Teams (North America & EMEA)',
    som: '$42M 24-Month Serviceable Target (~1,200 mid-market logos @ $35k ACV)',
    assumptions: [
      'Grounded on ~52,000 VC/PE-backed B2B SaaS firms in target headcount band.',
      'Assumes 2.3% penetration among teams renewing legacy telemetry suites in next 8 quarters.',
      'ACV modeled at 30 average seats per account on $115 blended tier rate.',
    ],
  },
  gtmPlan: {
    product: 'Turnkey RevOps telemetry suite with 14-day parallel migration guarantee.',
    price: '$79/seat Pro · $129/seat Enterprise with SSO, SOC 2, and 4-hr SLA included.',
    place: 'Direct inside sales + RevOps consultancy co-sell partners + self-serve ROI diagnostic.',
    promotion: 'Non-branded comparison search capture, Q1 Pricing Transparency Benchmark, AE conquest battlecards.',
    peopleProcessEvidence:
      '24-hour migration engineers (People), Human-in-the-Loop GTM Approval Gate (Process), verified G2 TCO case studies (Evidence).',
  },
  riskRegister: [
    {
      risk: 'Incumbent issues aggressive 25% retention discounts to block switches',
      likelihood: 'HIGH',
      mitigation: 'Counter with 60-day migration credit and written multi-year API quota lock.',
    },
    {
      risk: 'Warehouse schema mismatches delay 24-hour onboarding promise',
      likelihood: 'MED',
      mitigation: 'Provide pre-flight Snowflake/BigQuery validator prior to contract signature.',
    },
    {
      risk: 'Prospects underestimate hidden cost of competitor AI add-ons',
      likelihood: 'LOW',
      mitigation: 'Embed interactive 24-month TCO calculator directly inside AE discovery decks.',
    },
  ],
};

export const ResearchLaunchPage: React.FC = () => {
  const { state, activeSubTab, setActivePage, setSelectedSignalId } = useWorkspace();
  const [tab, setTab] = useState<ResearchTab>('hub');

  // VoC State
  const [vocInput, setVocInput] = useState(SAMPLE_VOC_REVIEWS);
  const [vocLoading, setVocLoading] = useState(false);
  const [vocResult, setVocResult] = useState<VocAnalysisResult | null>(null);

  // ProductLaunch AI State
  const [advisorMode, setAdvisorMode] = useState<'advisor' | 'generator'>('advisor');
  const [launchConcept, setLaunchConcept] = useState(INITIAL_BLUEPRINT.productConcept);
  const [launchBuyer, setLaunchBuyer] = useState(INITIAL_BLUEPRINT.targetBuyer);
  const [launchLoading, setLaunchLoading] = useState(false);
  const [blueprint, setBlueprint] = useState<ProductLaunchBlueprint>(INITIAL_BLUEPRINT);

  useEffect(() => {
    if (activeSubTab === 'voc' || activeSubTab === 'launch' || activeSubTab === 'hub') {
      setTab(activeSubTab);
    }
  }, [activeSubTab]);

  useEffect(() => {
    // Pre-populate VoC analysis on initial load for zero empty friction
    analyzeVocReviews(SAMPLE_VOC_REVIEWS).then(setVocResult);
  }, []);

  const handleAnalyzeVoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vocInput.trim() || vocLoading) return;
    setVocLoading(true);
    const res = await analyzeVocReviews(vocInput);
    setVocResult(res);
    setVocLoading(false);
  };

  const handleGenerateBlueprint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!launchConcept.trim() || launchLoading) return;
    setLaunchLoading(true);
    const res = await generateLaunchBlueprint(advisorMode, launchConcept, launchBuyer);
    setBlueprint(res);
    setLaunchLoading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: 'Research & Launch' },
          {
            label:
              tab === 'hub'
                ? 'Competitor Hub & Matrix'
                : tab === 'voc'
                  ? 'VoC Analyzer'
                  : 'ProductLaunch AI',
          },
        ]}
        title="Market & Consumer Research"
        subtitle="Benchmark competitor capabilities, separate verbatim customer voice from strategic inferences, and structure TAM/SAM/SOM launch blueprints."
      />

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('hub')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'hub'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <TableProperties className="w-3.5 h-3.5" />
          <span>Competitor Hub &amp; Matrix</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('voc')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'voc'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MessageSquareQuote className="w-3.5 h-3.5" />
          <span>Voice-of-Customer (VoC) Analyzer</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('launch')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'launch'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Rocket className="w-3.5 h-3.5" />
          <span>ProductLaunch AI Blueprint</span>
        </button>
      </div>

      {/* TAB 1: Competitor Hub & Benchmarking Matrix */}
      {tab === 'hub' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Capability &amp; Commercial Benchmarking Matrix
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified structural comparison across monitored competitors
                </p>
              </div>
              <ProvenanceBadge tag="Observed Fact" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <th className="py-3 px-4 font-semibold">Dimension</th>
                    <th className="py-3 px-4 font-bold text-emerald-800 bg-emerald-50/50">
                      Acme Cloud B2B (You)
                    </th>
                    <th className="py-3 px-4 font-semibold">VeloceCloud</th>
                    <th className="py-3 px-4 font-semibold">StrataOps</th>
                    <th className="py-3 px-4 font-semibold">KinetixIQ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {BENCHMARK_ROWS.map((r) => (
                    <tr key={r.dimension} className="hover:bg-slate-50">
                      <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {r.dimension}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-emerald-950 bg-emerald-50/30">
                        {r.acme}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">{r.veloce}</td>
                      <td className="py-3.5 px-4 text-slate-700">{r.strata}</td>
                      <td className="py-3.5 px-4 text-slate-700">{r.kinetix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chronological Timeline */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Chronological Market Move Timeline
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sequenced audit trail of verified competitor shifts
                </p>
              </div>
              <ProvenanceBadge tag="Observed Fact" />
            </div>

            <div className="divide-y divide-slate-200">
              {state.signals.map((sig) => (
                <div
                  key={sig.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {sig.detectedAt}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700">{sig.competitorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sig.category}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{sig.title}</div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <SeverityPill level={sig.severity} />
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSignalId(sig.id);
                        setActivePage('command');
                      }}
                      className="text-xs font-semibold text-slate-900 hover:underline whitespace-nowrap"
                    >
                      Inspect Diff →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Voice-of-Customer (VoC) Analyzer */}
      {tab === 'voc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAnalyzeVoc}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Raw Customer Reviews Input
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paste G2, TrustRadius, or win/loss call transcripts
                </p>
              </div>
              <ProvenanceBadge tag="User Input" />
            </div>

            <textarea
              rows={10}
              value={vocInput}
              onChange={(e) => setVocInput(e.target.value)}
              className="w-full p-3 font-mono text-[11px] leading-relaxed bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            />

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setVocInput(SAMPLE_VOC_REVIEWS)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 underline"
              >
                Load Sample Reviews
              </button>
              <button
                type="submit"
                disabled={vocLoading || !vocInput.trim()}
                className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-50"
              >
                {vocLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <span>Extract Quotes &amp; Themes</span>
                )}
              </button>
            </div>
          </form>

          {/* VoC Output: Strict separation of Observed Fact quotes vs Inference themes */}
          <div className="lg:col-span-7 space-y-6">
            {vocResult && (
              <>
                <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Direct Verbatim Quotes (Zero Paraphrasing)
                    </h3>
                    <ProvenanceBadge tag="Observed Fact" />
                  </div>
                  <div className="space-y-3">
                    {vocResult.observedQuotes.map((q, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono text-slate-500">{q.sourceTag}</span>
                          <span
                            className={`font-mono font-semibold ${
                              q.sentiment === 'Switching Trigger'
                                ? 'text-red-700'
                                : q.sentiment === 'Friction'
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                            }`}
                          >
                            {q.sentiment}
                          </span>
                        </div>
                        <p className="text-xs text-slate-800 leading-relaxed">{q.quote}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Synthesized Strategic Themes
                    </h3>
                    <ProvenanceBadge tag="Inference" />
                  </div>
                  <div className="divide-y divide-slate-200">
                    {vocResult.inferredThemes.map((t, idx) => (
                      <div key={idx} className="py-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-900">{t.theme}</span>
                          <span className="font-mono text-[11px] text-slate-500">
                            {t.frequencyLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{t.strategicImplication}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ProductLaunch AI Blueprint */}
      {tab === 'launch' && (
        <div className="space-y-6">
          {/* Configurator Bar */}
          <form
            onSubmit={handleGenerateBlueprint}
            className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  ProductLaunch AI Configurator
                </h2>
                <p className="text-xs text-slate-500">
                  Switch between Startup Product Advisor and Idea-to-Product Generator
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
                <button
                  type="button"
                  onClick={() => setAdvisorMode('advisor')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors ${
                    advisorMode === 'advisor'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Startup Product Advisor
                </button>
                <button
                  type="button"
                  onClick={() => setAdvisorMode('generator')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors ${
                    advisorMode === 'generator'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Idea-to-Product Generator
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end text-xs">
              <div className="md:col-span-5">
                <label className="block font-semibold text-slate-700 mb-1">
                  Product Concept / Offer
                </label>
                <input
                  type="text"
                  required
                  value={launchConcept}
                  onChange={(e) => setLaunchConcept(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-md focus:bg-white"
                />
              </div>
              <div className="md:col-span-5">
                <label className="block font-semibold text-slate-700 mb-1">Target Buyer ICP</label>
                <input
                  type="text"
                  required
                  value={launchBuyer}
                  onChange={(e) => setLaunchBuyer(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-md focus:bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={launchLoading}
                  className="w-full h-10 px-4 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-50"
                >
                  {launchLoading ? 'Generating...' : 'Build Blueprint'}
                </button>
              </div>
            </div>
          </form>

          {/* Blueprint Output Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* MVP Scope */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  MVP Scope Prioritization
                </h3>
                <ProvenanceBadge tag="Inference" />
              </div>
              <div className="divide-y divide-slate-200">
                {blueprint.mvpScope.map((item, idx) => (
                  <div key={idx} className="py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{item.capability}</span>
                      <span
                        className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border ${
                          item.priority === 'Must-Have'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : item.priority === 'Differentiator'
                              ? 'bg-sky-50 text-sky-800 border-sky-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {item.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{item.rationale}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* TAM / SAM / SOM */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  TAM / SAM / SOM Market Sizing
                </h3>
                <ProvenanceBadge tag="Derived Estimate" />
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                <div className="py-2.5 flex items-start justify-between gap-4">
                  <span className="font-mono font-bold text-slate-700">TAM</span>
                  <span className="text-right font-semibold text-slate-900">
                    {blueprint.marketSizing.tam}
                  </span>
                </div>
                <div className="py-2.5 flex items-start justify-between gap-4">
                  <span className="font-mono font-bold text-slate-700">SAM</span>
                  <span className="text-right font-semibold text-slate-900">
                    {blueprint.marketSizing.sam}
                  </span>
                </div>
                <div className="py-2.5 flex items-start justify-between gap-4">
                  <span className="font-mono font-bold text-slate-700">SOM</span>
                  <span className="text-right font-semibold text-emerald-800">
                    {blueprint.marketSizing.som}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">Sizing Assumptions</span>
                  <ProvenanceBadge tag="AI Assumption" />
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                  {blueprint.marketSizing.assumptions.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 7Ps GTM Plan */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  4Ps / 7Ps Go-To-Market Plan
                </h3>
                <ProvenanceBadge tag="Inference" />
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-900">Product: </span>
                  <span className="text-slate-600">{blueprint.gtmPlan.product}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Price: </span>
                  <span className="text-slate-600">{blueprint.gtmPlan.price}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Place (Channels): </span>
                  <span className="text-slate-600">{blueprint.gtmPlan.place}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Promotion: </span>
                  <span className="text-slate-600">{blueprint.gtmPlan.promotion}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">
                    People, Process &amp; Physical Evidence:{' '}
                  </span>
                  <span className="text-slate-600">{blueprint.gtmPlan.peopleProcessEvidence}</span>
                </div>
              </div>
            </div>

            {/* Risk Register */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Launch Risk Register
                </h3>
                <ProvenanceBadge tag="AI Assumption" />
              </div>
              <div className="divide-y divide-slate-200">
                {blueprint.riskRegister.map((r, idx) => (
                  <div key={idx} className="py-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{r.risk}</span>
                      <SeverityPill level={r.likelihood} />
                    </div>
                    <p className="text-xs text-slate-600">Mitigation: {r.mitigation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
