import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileText,
  Loader2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  EvidenceCoveragePill,
  ProvenanceBadge,
  SeverityPill,
} from '../components/EpistemicBadges';
import { PageHeader } from '../components/PageHeader';
import { useWorkspace } from '../context/WorkspaceContext';
import { SAMPLE_AFTER_TEXT, SAMPLE_BEFORE_TEXT } from '../data/initialData';
import { runFiveLayerPipeline } from '../services/aiEngine';
import { FiveLayerResult } from '../types';

const STAGE_LABELS = [
  '1. Scout — Filtering cosmetic noise & extracting observed deltas',
  '2. Strategist — Scoring threat/opportunity & devil’s-advocate checks',
  '3. Executor — Drafting battlecard, <=30-char search ads & LinkedIn brief',
  '4. Auditor — Verifying claim traceability & trademark compliance',
  '5. Performance Analyst — Logging ROI & routing packet to Approval Queue',
];

export const FiveLayerEnginePage: React.FC = () => {
  const {
    state,
    updateCompanyContext,
    recordPipelineRun,
    setActivePage,
    executionMode,
  } = useWorkspace();

  const [competitorName, setCompetitorName] = useState('VeloceCloud');
  const [beforeText, setBeforeText] = useState(SAMPLE_BEFORE_TEXT);
  const [afterText, setAfterText] = useState(SAMPLE_AFTER_TEXT);
  const [companyForm, setCompanyForm] = useState(state.companyContext);

  const [isRunning, setIsRunning] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(-1);
  const [result, setResult] = useState<FiveLayerResult | null>(state.lastPipelineRun);

  useEffect(() => {
    setCompanyForm(state.companyContext);
  }, [state.companyContext]);

  useEffect(() => {
    try {
      const prefill = sessionStorage.getItem('markeguard_prefill_engine');
      if (prefill) {
        const parsed = JSON.parse(prefill);
        if (parsed.competitorName) setCompetitorName(parsed.competitorName);
        if (parsed.beforeText) setBeforeText(parsed.beforeText);
        if (parsed.afterText) setAfterText(parsed.afterText);
        sessionStorage.removeItem('markeguard_prefill_engine');
      }
    } catch {
      // Ignore
    }
  }, []);

  const loadSampleScenario = () => {
    setCompetitorName('VeloceCloud');
    setBeforeText(SAMPLE_BEFORE_TEXT);
    setAfterText(SAMPLE_AFTER_TEXT);
  };

  const handleRunPipeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!competitorName.trim() || !beforeText.trim() || !afterText.trim() || isRunning) return;

    updateCompanyContext(companyForm);
    setIsRunning(true);
    setActiveStageIdx(0);

    const timer = setInterval(() => {
      setActiveStageIdx((prev) => (prev < 4 ? prev + 1 : prev));
    }, 340);

    try {
      const output = await runFiveLayerPipeline(
        competitorName.trim(),
        beforeText,
        afterText,
        companyForm
      );
      clearInterval(timer);
      setActiveStageIdx(4);
      setResult(output);
      recordPipelineRun(output);
    } finally {
      clearInterval(timer);
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: '5-Layer AI Engine' }]}
        title="5-Layer Intelligence Engine"
        subtitle="Paste competitor pricing or webpage changes to execute sequential extraction, strategic scoring, asset drafting, compliance auditing, and Approval Queue routing."
        rightSlot={
          <button
            type="button"
            onClick={loadSampleScenario}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5 text-slate-600" />
            <span>Load Sample B2B SaaS Price-Hike Scenario</span>
          </button>
        }
      />

      {/* 2-Panel Input Form */}
      <form onSubmit={handleRunPipeline} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel: Company Context */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Your Company Context
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Anchors positioning pivots and ad copy guardrails
              </p>
            </div>
            <ProvenanceBadge tag="User Input" />
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Product &amp; Category</label>
              <textarea
                rows={2}
                value={companyForm.productSummary}
                onChange={(e) =>
                  setCompanyForm((c) => ({ ...c, productSummary: e.target.value }))
                }
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Pricing Model</label>
              <input
                type="text"
                value={companyForm.pricingModel}
                onChange={(e) =>
                  setCompanyForm((c) => ({ ...c, pricingModel: e.target.value }))
                }
                className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Segments</label>
              <input
                type="text"
                value={companyForm.targetSegments}
                onChange={(e) =>
                  setCompanyForm((c) => ({ ...c, targetSegments: e.target.value }))
                }
                className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Key Differentiators</label>
              <textarea
                rows={2}
                value={companyForm.differentiators}
                onChange={(e) =>
                  setCompanyForm((c) => ({ ...c, differentiators: e.target.value }))
                }
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Brand Voice</label>
              <input
                type="text"
                value={companyForm.brandVoice}
                onChange={(e) =>
                  setCompanyForm((c) => ({ ...c, brandVoice: e.target.value }))
                }
                className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Right Panel: Competitor Before vs. After Snapshot */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Competitor Snapshot Input
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paste webpage, pricing table, or changelog text before and after the change
                </p>
              </div>
              <span
                className={`font-mono text-[11px] font-medium px-2 py-0.5 rounded border ${
                  executionMode === 'live'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {executionMode === 'live' ? 'Live Gemini 2.5 Flash' : 'Simulation — Demo Mode'}
              </span>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-700 mb-1">Competitor Name</label>
              <input
                type="text"
                required
                value={competitorName}
                onChange={(e) => setCompetitorName(e.target.value)}
                className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Before Text (Baseline)
                </label>
                <textarea
                  rows={8}
                  required
                  value={beforeText}
                  onChange={(e) => setBeforeText(e.target.value)}
                  className="w-full p-3 font-mono text-[11px] leading-relaxed bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  After Text (Observed Change)
                </label>
                <textarea
                  rows={8}
                  required
                  value={afterText}
                  onChange={(e) => setAfterText(e.target.value)}
                  className="w-full p-3 font-mono text-[11px] leading-relaxed bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200">
            <span className="text-xs text-slate-500">
              All generated assets route to the Approval Queue prior to publishing.
            </span>
            <button
              type="submit"
              disabled={isRunning}
              className="inline-flex items-center gap-2 h-10 px-5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-60 transition-colors"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Executing 5-Layer Pipeline...</span>
                </>
              ) : (
                <>
                  <Cpu className="w-4 h-4" />
                  <span>Run 5-Layer Analysis</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Pipeline Progress Strip during Execution */}
      {isRunning && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <div className="text-xs font-semibold text-slate-900">
            Sequential Pipeline Execution
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            {STAGE_LABELS.map((label, idx) => {
              const done = idx < activeStageIdx;
              const current = idx === activeStageIdx;
              return (
                <div
                  key={label}
                  className={`p-3 rounded-md border text-[11px] leading-snug ${
                    current
                      ? 'bg-slate-900 text-white border-slate-900'
                      : done
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  {label}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sequential 5-Layer Results */}
      {result && !isRunning && (
        <div className="space-y-6">
          {/* Execution Summary Header */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Pipeline Output: {result.competitorName}
                </h2>
                <span
                  className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border ${
                    result.executionMode === 'live'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {result.executionMode === 'live'
                    ? 'Live Gemini 2.5 Flash'
                    : '[Simulation — Demo Mode]'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Packet {result.layer5Analyst.packetId} routed to Human-in-the-Loop Approval Queue
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActivePage('studio', 'queue')}
              className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-emerald-700 rounded-md hover:bg-emerald-800"
            >
              <span>Review Packet in Approval Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Layer 1: Scout */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Layer 1 · Scout (Material Delta Extraction)
                </h3>
                <p className="text-xs text-slate-500">
                  Filtered {result.layer1Scout.noiseFilteredCount} cosmetic formatting changes
                </p>
              </div>
              <ProvenanceBadge tag="Observed Fact" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4 font-semibold">Commercial Term</th>
                    <th className="py-2 pr-4 font-semibold">Before</th>
                    <th className="py-2 pr-4 font-semibold">After</th>
                    <th className="py-2 font-semibold">Impact Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {result.layer1Scout.materialDeltas.map((d, idx) => (
                    <tr key={idx}>
                      <td className="py-3 pr-4 font-semibold text-slate-900 align-top whitespace-nowrap">
                        {d.field}
                      </td>
                      <td className="py-3 pr-4 font-mono text-[11px] text-red-900 bg-red-50/40 align-top">
                        {d.before}
                      </td>
                      <td className="py-3 pr-4 font-mono text-[11px] text-emerald-900 bg-emerald-50/40 align-top">
                        {d.after}
                      </td>
                      <td className="py-3 text-slate-600 align-top">{d.impactNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Layer 2: Strategist */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Layer 2 · Strategist (Vulnerability &amp; Counterargument Analysis)
                </h3>
                <p className="text-xs text-slate-500">
                  Impacted Persona: {result.layer2Strategist.impactedPersona}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SeverityPill
                  level={
                    result.layer2Strategist.threatScore >= 65
                      ? 'HIGH'
                      : result.layer2Strategist.threatScore >= 40
                        ? 'MED'
                        : 'LOW'
                  }
                />
                <EvidenceCoveragePill pct={result.layer4Auditor.evidenceCoveragePct} />
                <ProvenanceBadge tag={result.layer2Strategist.provenance} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="text-xs font-semibold text-slate-900">
                  Threat vs. Opportunity Breakdown
                </div>
                <div className="flex items-center gap-6 font-mono text-sm tabular-nums pt-1">
                  <div>
                    <span className="text-slate-500">Threat Index: </span>
                    <span className="font-bold text-red-700">
                      {result.layer2Strategist.threatScore}/100
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Conquest Opportunity: </span>
                    <span className="font-bold text-emerald-700">
                      {result.layer2Strategist.opportunityScore}/100
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 pt-1">
                  {result.layer2Strategist.strategicVulnerability}
                </p>
              </div>

              <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="text-xs font-semibold text-slate-900">Recommended Posture</div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {result.layer2Strategist.recommendedPosture}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-md border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Key Assumptions</span>
                  <ProvenanceBadge tag="AI Assumption" />
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                  {result.layer2Strategist.assumptions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-md border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Counterarguments</span>
                  <ProvenanceBadge tag="Inference" />
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                  {result.layer2Strategist.counterarguments.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Layer 3: Executor */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Layer 3 · Executor (Battlecard, Search Ads &amp; Executive Brief)
                </h3>
                <p className="text-xs text-slate-500">
                  Draft assets subject to Layer 4 compliance verification
                </p>
              </div>
              <ProvenanceBadge tag={result.layer3Executor.provenance} />
            </div>

            {/* Battlecard */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 p-4 rounded-md border border-slate-200 space-y-3">
                <div className="font-display text-sm font-bold text-slate-900">
                  {result.layer3Executor.battlecard.headline}
                </div>
                <p className="text-xs text-slate-600">
                  {result.layer3Executor.battlecard.positioningPivot}
                </p>

                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-semibold text-slate-900">
                    3 Trap-Setting Discovery Questions
                  </div>
                  <ol className="list-decimal pl-4 space-y-1.5 text-xs text-slate-700">
                    {result.layer3Executor.battlecard.trapQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ol>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <div className="text-xs font-semibold text-slate-900">Objection Handlers</div>
                  {result.layer3Executor.battlecard.objectionHandlers.map((oh, i) => (
                    <div key={i} className="text-xs space-y-0.5">
                      <div className="font-semibold text-slate-800">{oh.objection}</div>
                      <div className="text-slate-600">{oh.response}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Search Ads + LinkedIn Post */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-4 rounded-md border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">
                      3 Google Search Conquesting Ads (Trademark-Clean)
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      H &le; 30 · Desc &le; 90
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {result.layer3Executor.searchAds.map((ad, idx) => (
                      <div
                        key={ad.id}
                        className="p-3 rounded bg-slate-50 border border-slate-200 space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sky-800">
                            Ad #{idx + 1}: {ad.headline1} | {ad.headline2}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {ad.headline1.length}/30 · {ad.headline2.length}/30
                          </span>
                        </div>
                        <div className="text-slate-600">{ad.description}</div>
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                          <span>
                            Trademark check: {ad.trademarkClean ? 'CLEAN' : 'FLAGGED'}
                          </span>
                          <span className="tabular-nums">{ad.description.length}/90 chars</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-md border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-900">Executive LinkedIn Post</div>
                  <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                    {result.layer3Executor.linkedinPost}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Layer 4 & Layer 5 Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Layer 4 · Auditor Verdict
                </h3>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-xs font-bold px-2.5 py-0.5 rounded border ${
                    result.layer4Auditor.verdict === 'PASS'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {result.layer4Auditor.verdict === 'PASS' ? (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  )}
                  <span>{result.layer4Auditor.verdict}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <EvidenceCoveragePill pct={result.layer4Auditor.evidenceCoveragePct} />
                <span className="font-mono text-[11px] px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-700">
                  Trademark Check: {result.layer4Auditor.trademarkCheck}
                </span>
              </div>

              <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
                {result.layer4Auditor.complianceNotes.map((note, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Layer 5 · Performance Analyst Telemetry
                </h3>
                <ProvenanceBadge tag="Derived Estimate" />
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Pipeline Latency</div>
                  <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {result.layer5Analyst.workflowLatencySec}s
                  </div>
                </div>
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Hours Saved</div>
                  <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                    +{result.layer5Analyst.analystHoursSaved}h
                  </div>
                </div>
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Queue Packet</div>
                  <div className="font-mono text-sm font-bold text-slate-900 pt-1">
                    {result.layer5Analyst.packetId}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600">
                Packet automatically appended to Studio &amp; Approvals for human review. No
                external campaign changes were executed.
              </p>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
