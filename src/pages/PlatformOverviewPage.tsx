import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileSearch,
  Layers,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { ProvenanceBadge } from '../components/EpistemicBadges';
import { useWorkspace } from '../context/WorkspaceContext';
import { ProvenanceTag } from '../types';

interface LayerSpec {
  id: number;
  name: string;
  role: string;
  controlType: 'Deterministic + AI Filter' | 'Strategic AI Synthesis' | 'Asset Generation AI' | 'Deterministic Policy Gate' | 'Telemetry & Attribution';
  emits: ProvenanceTag;
  summary: string;
  inputs: string[];
  outputs: string[];
  guardrail: string;
}

const OPERATING_LAYERS: LayerSpec[] = [
  {
    id: 1,
    name: '1. Scout',
    role: 'Signal Ingestion & Diff Filtering',
    controlType: 'Deterministic + AI Filter',
    emits: 'Observed Fact',
    summary:
      'Monitors approved pricing matrices, changelogs, and release feeds, stripping cosmetic CSS/copy noise to isolate material commercial deltas.',
    inputs: ['Before vs. After snapshot text', 'Approved source registry URLs', 'Timestamped crawl diffs'],
    outputs: ['Material pricing/packaging deltas', 'Noise-filtered count', 'Source URL & freshness anchor'],
    guardrail: 'Deterministic diffing ensures only verifiable text changes are promoted as [Observed Fact].',
  },
  {
    id: 2,
    name: '2. Strategist',
    role: 'Threat Scoring & Posture Analysis',
    controlType: 'Strategic AI Synthesis',
    emits: 'Inference',
    summary:
      'Evaluates observed competitor shifts against your Company Context to quantify Threat vs. Opportunity, impacted buyer personas, and counterarguments.',
    inputs: ['Layer 1 Observed Facts', 'Company Context (pricing, segments, moats)'],
    outputs: ['Separate Threat & Opportunity scores', 'Strategic vulnerability', 'Explicit [AI Assumption] & counterarguments'],
    guardrail: 'Mandatory devil’s-advocate counterarguments prevent single-narrative confirmation bias.',
  },
  {
    id: 3,
    name: '3. Executor',
    role: 'Campaign & Enablement Drafting',
    controlType: 'Asset Generation AI',
    emits: 'Inference',
    summary:
      'Drafts sales battlecards with trap-setting discovery questions, Google Search conquesting ads, and executive positioning briefs.',
    inputs: ['Layer 2 strategic posture', 'Brand voice & differentiator constraints'],
    outputs: ['Sales battlecard & objection handlers', '3 Google Search Ads (<=30/<=90 chars)', 'Executive LinkedIn narrative'],
    guardrail: 'Strict character caps and zero competitor trademark insertion inside ad copy.',
  },
  {
    id: 4,
    name: '4. Auditor',
    role: 'Epistemic & Compliance Gate',
    controlType: 'Deterministic Policy Gate',
    emits: 'Observed Fact',
    summary:
      'Audits every generated claim against Layer 1 raw facts and trademark policies before any asset is allowed into the Approval Queue.',
    inputs: ['Layer 3 draft assets', 'Layer 1 raw evidence baseline', 'Trademark exclusion list'],
    outputs: ['PASS / REVISE verdict', 'Evidence Coverage % score', 'Hallucination & trademark scan log'],
    guardrail: 'Blocks unsupported claims or trademark violations automatically prior to human review.',
  },
  {
    id: 5,
    name: '5. Performance Analyst',
    role: 'ROI Logging & Queue Routing',
    controlType: 'Telemetry & Attribution',
    emits: 'Derived Estimate',
    summary:
      'Records workflow latency, estimates net analyst hours saved, and routes audited packets to the Human-in-the-Loop Approval Queue.',
    inputs: ['Layer 4 audit verdict', 'Pipeline execution telemetry', 'Historical decision log'],
    outputs: ['Packet ID routed to Approval Queue', 'Workflow latency & hours saved', 'Pilot ROI attribution update'],
    guardrail: 'Zero autonomous external publishing; human sign-off is required for every outbound action.',
  },
];

export const PlatformOverviewPage: React.FC = () => {
  const { state, setActivePage, executionMode } = useWorkspace();
  const [selectedLayer, setSelectedLayer] = useState<number>(1);

  const activeLayer = OPERATING_LAYERS.find((l) => l.id === selectedLayer) || OPERATING_LAYERS[0];
  const verifiedSources = state.sources.filter((s) => s.status === 'Verified').length;
  const pendingApprovals = state.approvals.filter((a) => a.status === 'Pending Review').length;

  return (
    <div className="space-y-10">
      {/* Executive Hero Section */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-mono font-medium text-slate-800">
                  From Marketing Data to Marketing Decisions
                </span>
                <span aria-hidden="true">·</span>
                <ProvenanceBadge tag="Observed Fact" />
                <span aria-hidden="true">·</span>
                <span>
                  {executionMode === 'live' ? 'Live Gemini 2.5 Flash Active' : 'Offline-Safe Demo Mode'}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.15] text-balance">
                Turn Competitor Signals into Defensible GTM Decisions
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                MarkeGuard captures verified pricing, packaging, and product moves across your
                competitive landscape—then runs every signal through a 5-layer epistemic pipeline,
                scenario margin modeling, and human-in-the-loop governance before anything reaches
                market.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActivePage('engine')}
                className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Cpu className="w-4 h-4" />
                <span>Launch 5-Layer Analyzer</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setActivePage('command')}
                className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <FileSearch className="w-4 h-4 text-slate-600" />
                <span>Explore Command Center</span>
              </button>
            </div>
          </div>

          {/* Right: Live Source Health & Governance Snapshot */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-lg p-6 flex flex-col justify-between space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Live Source &amp; Governance Summary
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Workspace: {state.activeWorkspaceName}
                </p>
              </div>
              <ProvenanceBadge tag="Observed Fact" />
            </div>

            <div className="divide-y divide-slate-200 text-sm">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-600">Approved Sources Verified</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {verifiedSources} / {state.sources.length} active
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-600">High-Severity Signals Open</span>
                <span className="font-mono font-semibold text-red-700 tabular-nums">
                  {state.signals.filter((s) => s.severity === 'HIGH').length} signals
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-600">Assets Awaiting Human Sign-Off</span>
                <span className="font-mono font-semibold text-amber-700 tabular-nums">
                  {pendingApprovals} in queue
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-600">Autonomous Publishing Policy</span>
                <span className="font-mono text-xs font-semibold text-emerald-800">
                  Human-Gated (v1 Safe)
                </span>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-xs text-slate-500">
              <span>Latest signal: {state.signals[0]?.code} ({state.signals[0]?.sourceFreshness})</span>
              <button
                type="button"
                onClick={() => setActivePage('studio')}
                className="font-semibold text-slate-900 hover:underline"
              >
                Open Queue →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Live Pilot ROI & Validation Metrics Bar */}
      <section aria-label="Pilot ROI and Validation Metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Signal Precision</span>
              <ProvenanceBadge tag="Derived Estimate" />
            </div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {state.pilotMetrics.signalPrecisionPct}%
            </div>
            <p className="text-xs text-slate-500">
              Material commercial shifts vs. cosmetic diff noise (30d)
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Evidence Coverage Rate</span>
              <ProvenanceBadge tag="Observed Fact" />
            </div>
            <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {state.pilotMetrics.avgEvidenceCoveragePct}%
            </div>
            <p className="text-xs text-slate-500">
              Layer 4 verified claim traceability across battlecards &amp; ads
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Avg. Decision Latency</span>
              <ProvenanceBadge tag="Observed Fact" />
            </div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {state.pilotMetrics.avgDecisionLatencyHours} hrs
            </div>
            <p className="text-xs text-slate-500">
              From competitor change detection to executive sign-off
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Net Analyst Hours Saved</span>
              <ProvenanceBadge tag="Derived Estimate" />
            </div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {state.pilotMetrics.netAnalystHoursSaved} hrs
            </div>
            <p className="text-xs text-slate-500">
              Cumulative time reclaimed across PMM &amp; RevOps workflows
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 5-Layer Operating Model Strip */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <Layers className="w-3.5 h-3.5" />
              <span>Interactive Architecture Tour</span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              The 5-Layer Epistemic Operating Model
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select any stage below to inspect its inputs, outputs, and deterministic vs. AI
              governance controls.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('engine')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Test Live Pipeline</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Clickable Horizontal Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {OPERATING_LAYERS.map((layer) => {
            const active = layer.id === selectedLayer;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setSelectedLayer(layer.id)}
                className={`text-left p-4 rounded-md border transition-colors flex flex-col justify-between gap-3 ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-900 border-slate-200 hover:border-slate-400'
                }`}
              >
                <div className="space-y-1">
                  <div className="font-display text-sm font-bold">{layer.name}</div>
                  <div className={`text-xs ${active ? 'text-slate-300' : 'text-slate-600'}`}>
                    {layer.role}
                  </div>
                </div>
                <div
                  className={`font-mono text-[11px] ${
                    active ? 'text-emerald-300' : 'text-slate-500'
                  }`}
                >
                  {layer.controlType}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Layer Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {activeLayer.name} — {activeLayer.role}
              </h3>
              <ProvenanceBadge tag={activeLayer.emits} />
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{activeLayer.summary}</p>
            <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-slate-900">Control Gate: </strong>
                {activeLayer.guardrail}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-md border border-slate-200 bg-white space-y-2.5">
              <div className="text-xs font-semibold text-slate-900">Layer Inputs</div>
              <ul className="space-y-2 text-xs text-slate-600">
                {activeLayer.inputs.map((inp) => (
                  <li key={inp} className="flex items-start gap-2">
                    <span className="text-slate-400 font-mono">→</span>
                    <span>{inp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-md border border-slate-200 bg-white space-y-2.5">
              <div className="text-xs font-semibold text-slate-900">Verified Outputs</div>
              <ul className="space-y-2 text-xs text-slate-600">
                {activeLayer.outputs.map((out) => (
                  <li key={out} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Module Directory */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActivePage('simulator')}
          className="text-left bg-white border border-slate-200 rounded-lg p-6 hover:border-slate-400 transition-colors space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-bold text-slate-900">
              Competitive Response Simulator
            </span>
            <TrendingUp className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Model Base, Upside, and Downside net contribution across 5 MBA strategic pricing
            options before committing margin.
          </p>
          <div className="pt-1 text-xs font-semibold text-slate-900">Open Simulator →</div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('research')}
          className="text-left bg-white border border-slate-200 rounded-lg p-6 hover:border-slate-400 transition-colors space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-bold text-slate-900">
              Market Research &amp; ProductLaunch AI
            </span>
            <Layers className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Benchmark competitor matrices, separate VoC quotes from inferences, and draft TAM/SAM/SOM
            and 7Ps launch blueprints.
          </p>
          <div className="pt-1 text-xs font-semibold text-slate-900">Explore Research →</div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('studio')}
          className="text-left bg-white border border-slate-200 rounded-lg p-6 hover:border-slate-400 transition-colors space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-bold text-slate-900">
              Response Studio &amp; Approval Queue
            </span>
            <ShieldCheck className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Edit battlecards and live-counted Search Ads, sign off pending assets, and audit
            human-in-the-loop decision logs.
          </p>
          <div className="pt-1 text-xs font-semibold text-slate-900">
            Review {pendingApprovals} Pending Assets →
          </div>
        </button>
      </section>
    </div>
  );
};
