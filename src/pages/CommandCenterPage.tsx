import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  Search,
  SlidersHorizontal,
  UserCheck,
  X,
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
import {
  EvidenceCoveragePill,
  ProvenanceBadge,
  SeverityPill,
} from '../components/EpistemicBadges';
import { PageHeader } from '../components/PageHeader';
import { useWorkspace } from '../context/WorkspaceContext';
import { SeverityLevel, SignalItem } from '../types';

export const CommandCenterPage: React.FC = () => {
  const {
    state,
    setActivePage,
    selectedSignalId,
    setSelectedSignalId,
    assignSignalOwner,
    addCustomSignal,
    updateSimulatorInputs,
  } = useWorkspace();

  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | SeverityLevel>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newSignalForm, setNewSignalForm] = useState({
    competitorName: 'VeloceCloud',
    title: '',
    category: 'Pricing' as SignalItem['category'],
    severity: 'HIGH' as SeverityLevel,
    sourceUrl: 'https://competitor.example.com/pricing',
    beforeText: '',
    afterText: '',
  });

  const filteredSignals = useMemo(() => {
    return state.signals.filter((s) => {
      if (severityFilter !== 'ALL' && s.severity !== severityFilter) return false;
      if (categoryFilter !== 'ALL' && s.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.title.toLowerCase().includes(q) ||
          s.competitorName.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.signals, severityFilter, categoryFilter, searchQuery]);

  const activeSignal = useMemo(
    () => state.signals.find((s) => s.id === selectedSignalId) || null,
    [state.signals, selectedSignalId]
  );

  const scatterData = useMemo(
    () =>
      state.competitors.map((c) => ({
        name: c.name,
        priceTier: c.priceTierScore,
        featureDepth: c.featureDepthScore,
        entryPrice: c.entryPrice,
        isSelf: c.id === 'comp-acme',
        size: c.id === 'comp-acme' ? 240 : 160,
      })),
    [state.competitors]
  );

  const handleSimulateSignal = (sig: SignalItem) => {
    updateSimulatorInputs({
      ...state.simulatorInputs,
      competitorPriceChangePct: sig.category === 'Pricing' ? 22 : 12,
    });
    setSelectedSignalId(null);
    setActivePage('simulator');
  };

  const handleRunInEngine = (sig: SignalItem) => {
    try {
      sessionStorage.setItem(
        'markeguard_prefill_engine',
        JSON.stringify({
          competitorName: sig.competitorName,
          beforeText: sig.beforeText,
          afterText: sig.afterText,
        })
      );
    } catch {
      // Ignore
    }
    setSelectedSignalId(null);
    setActivePage('engine');
  };

  const handleCreateSignal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSignalForm.title.trim()) return;
    addCustomSignal({
      competitorId: 'comp-custom',
      competitorName: newSignalForm.competitorName,
      title: newSignalForm.title.trim(),
      category: newSignalForm.category,
      severity: newSignalForm.severity,
      evidenceCoverage: 88,
      sourceFreshness: 'Just now',
      sourceUrl: newSignalForm.sourceUrl,
      status: 'Pending Decision',
      assignee: 'Elena Vance (PMM Lead)',
      beforeText: newSignalForm.beforeText || 'Prior baseline pricing and terms.',
      afterText: newSignalForm.afterText || 'Updated pricing and packaging announcement.',
      summary: newSignalForm.title.trim(),
      rationale: 'User-logged market signal pending strategic review in 5-Layer Engine.',
      assumptions: ['Requires verification of regional contract applicability.'],
      counterarguments: ['Competitor may restrict change to new logos only.'],
      provenance: 'User Input',
    });
    setNewSignalForm({
      competitorName: 'VeloceCloud',
      title: '',
      category: 'Pricing',
      severity: 'HIGH',
      sourceUrl: 'https://competitor.example.com/pricing',
      beforeText: '',
      afterText: '',
    });
    setShowAddModal(false);
  };

  const breadcrumbs = activeSignal
    ? [{ label: 'Command Center', page: 'command' as const }, { label: activeSignal.code }]
    : [{ label: 'Command Center' }];

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={breadcrumbs}
        title="Command Center"
        subtitle="Deduplicated competitor changes, evidence diffs, perceptual positioning, and approved source health."
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Custom Signal</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('engine')}
              className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <span>Run 5-Layer Analyzer</span>
            </button>
          </>
        }
      />

      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              Active Competitors Monitored
            </span>
            <ProvenanceBadge tag="Observed Fact" />
          </div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {state.competitors.length - 1}
          </div>
          <div className="text-xs text-slate-500">
            VeloceCloud · StrataOps · KinetixIQ
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              Verified Material Shifts (30d)
            </span>
            <ProvenanceBadge tag="Observed Fact" />
          </div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {state.signals.length}
          </div>
          <div className="text-xs text-slate-500">
            {state.signals.filter((s) => s.severity === 'HIGH').length} High severity ·{' '}
            {state.signals.filter((s) => s.severity === 'MED').length} Med severity
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              Avg. Signal-to-Decision Time
            </span>
            <ProvenanceBadge tag="Derived Estimate" />
          </div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {state.pilotMetrics.avgDecisionLatencyHours} hrs
          </div>
          <div className="text-xs text-slate-500">Down from 4.5 days manual benchmark</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Net Analyst Hours Saved</span>
            <ProvenanceBadge tag="Derived Estimate" />
          </div>
          <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {state.pilotMetrics.netAnalystHoursSaved} hrs
          </div>
          <div className="text-xs text-slate-500">Across scout, battlecard &amp; ad workflows</div>
        </div>
      </div>

      {/* 2-Column Web Grid: Left 65% Inbox, Right 35% Positioning Map & Source Health */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column (65% -> 8/12) */}
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Critical Signals Inbox
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any signal row to inspect side-by-side Before vs. After text evidence.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter signals..."
                  className="h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-md"
              >
                <option value="ALL">All Categories</option>
                <option value="Pricing">Pricing</option>
                <option value="Packaging">Packaging</option>
                <option value="Product">Product</option>
                <option value="Compliance">Compliance</option>
                <option value="Channel">Channel</option>
              </select>

              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
                {(['ALL', 'HIGH', 'MED', 'LOW'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSeverityFilter(lvl)}
                    className={`px-2 py-1 text-[11px] font-mono font-medium rounded transition-colors ${
                      severityFilter === lvl
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Signals Table */}
          {filteredSignals.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">
                No signals match your active filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSeverityFilter('ALL');
                  setCategoryFilter('ALL');
                }}
                className="text-xs font-semibold text-slate-900 underline"
              >
                Reset Inbox Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredSignals.map((sig) => (
                <div
                  key={sig.id}
                  onClick={() => setSelectedSignalId(sig.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedSignalId(sig.id);
                    }
                  }}
                  className="p-4 sm:p-5 hover:bg-slate-50 transition-colors cursor-pointer space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900">{sig.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">{sig.competitorName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{sig.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{sig.sourceFreshness}</span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {sig.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <SeverityPill level={sig.severity} />
                      <EvidenceCoveragePill pct={sig.evidenceCoverage} />
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{sig.summary}</p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <ProvenanceBadge tag={sig.provenance} />
                      <span aria-hidden="true">·</span>
                      <span>Owner: {sig.assignee}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700">Status: {sig.status}</span>
                    </div>

                    <div
                      className="flex items-center gap-3 text-xs font-semibold"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedSignalId(sig.id)}
                        className="text-slate-900 hover:underline whitespace-nowrap"
                      >
                        Inspect Evidence
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSimulateSignal(sig)}
                        className="text-slate-700 hover:text-slate-900 hover:underline whitespace-nowrap"
                      >
                        Simulate Response
                      </button>
                      <button
                        type="button"
                        onClick={() => assignSignalOwner(sig.id, 'VP Product Marketing')}
                        className="text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap"
                      >
                        Assign
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column (35% -> 4/12) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Perceptual Positioning Map */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Perceptual Positioning Map
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Price Tier (X) vs. Feature Depth (Y)
                </p>
              </div>
              <ProvenanceBadge tag="Derived Estimate" />
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 14, right: 16, bottom: 16, left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    type="number"
                    dataKey="priceTier"
                    name="Price Tier"
                    domain={[20, 100]}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    label={{
                      value: 'Price Tier Index →',
                      position: 'insideBottom',
                      offset: -8,
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <YAxis
                    type="number"
                    dataKey="featureDepth"
                    name="Feature Depth"
                    domain={[30, 100]}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    label={{
                      value: 'Feature Depth ↑',
                      angle: -90,
                      position: 'insideLeft',
                      offset: 20,
                      fontSize: 11,
                      fill: '#475569',
                    }}
                  />
                  <ZAxis type="number" dataKey="size" range={[120, 260]} />
                  <ReferenceLine x={60} stroke="#CBD5E1" strokeDasharray="4 4" />
                  <ReferenceLine y={65} stroke="#CBD5E1" strokeDasharray="4 4" />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="bg-white border border-slate-200 rounded-md p-2.5 shadow-sm text-xs space-y-1">
                          <div className="font-bold text-slate-900">{d.name}</div>
                          <div className="font-mono text-slate-600 tabular-nums">
                            Price Index: {d.priceTier} · Depth: {d.featureDepth}
                          </div>
                          <div className="text-slate-500">{d.entryPrice}</div>
                        </div>
                      );
                    }}
                  />
                  <Scatter
                    name="Competitors"
                    data={scatterData.filter((d) => !d.isSelf)}
                    fill="#64748B"
                  />
                  <Scatter
                    name="Your Brand"
                    data={scatterData.filter((d) => d.isSelf)}
                    fill="#10B981"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs">
              {state.competitors.map((c) => (
                <div key={c.id} className="flex items-center justify-between">
                  <span
                    className={
                      c.id === 'comp-acme'
                        ? 'font-semibold text-emerald-800'
                        : 'text-slate-700'
                    }
                  >
                    {c.name}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {c.entryPrice}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Approved Source Registry Health Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Approved Source Registry
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Whitelisted endpoints &amp; crawl precision
                </p>
              </div>
              <ProvenanceBadge tag="Observed Fact" />
            </div>

            <div className="divide-y divide-slate-200">
              {state.sources.map((src) => (
                <div key={src.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {src.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {src.cadence} · Checked {src.lastVerified}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono text-[11px] font-semibold ${
                        src.status === 'Verified' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {src.status}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {src.precisionRate}% prec.
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Wide Evidence & Explainability Drawer */}
      {activeSignal && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/45"
          role="dialog"
          aria-modal="true"
          aria-labelledby="evidence-drawer-title"
        >
          <div className="w-full max-w-3xl bg-white h-full border-l border-slate-200 flex flex-col shadow-2xl overflow-hidden">
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-white">
              <div className="space-y-1">
                <div className="text-xs font-mono text-slate-500">
                  MarkeGuard / Command Center / {activeSignal.code}
                </div>
                <h2
                  id="evidence-drawer-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  {activeSignal.title}
                </h2>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <SeverityPill level={activeSignal.severity} />
                  <EvidenceCoveragePill pct={activeSignal.evidenceCoverage} />
                  <ProvenanceBadge tag={activeSignal.provenance} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSignalId(null)}
                aria-label="Close evidence drawer"
                className="p-2 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Source Metadata */}
              <div className="p-4 rounded-md bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="font-semibold text-slate-900">
                    Verified Source: {activeSignal.competitorName} ({activeSignal.category})
                  </div>
                  <div className="font-mono text-slate-500 flex items-center gap-1.5">
                    <span>{activeSignal.sourceUrl}</span>
                    <ExternalLink className="w-3 h-3" />
                  </div>
                </div>
                <div className="font-mono text-slate-600 tabular-nums">
                  Detected {activeSignal.detectedAt}
                </div>
              </div>

              {/* Side-by-Side Before vs. After Diff */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Side-by-Side Text Evidence Diff
                  </h3>
                  <ProvenanceBadge tag="Observed Fact" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-md overflow-hidden">
                    <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 text-xs font-mono font-semibold text-slate-700">
                      Before (Baseline Snapshot)
                    </div>
                    <div className="p-3 bg-white font-mono text-xs leading-relaxed space-y-1.5">
                      {activeSignal.beforeText.split('\n').map((line, i) => (
                        <div
                          key={i}
                          className="px-2 py-1 rounded bg-red-50/70 text-red-950 border border-red-100"
                        >
                          - {line}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-md overflow-hidden">
                    <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 text-xs font-mono font-semibold text-slate-700">
                      After (Captured Update)
                    </div>
                    <div className="p-3 bg-white font-mono text-xs leading-relaxed space-y-1.5">
                      {activeSignal.afterText.split('\n').map((line, i) => (
                        <div
                          key={i}
                          className="px-2 py-1 rounded bg-emerald-50/80 text-emerald-950 border border-emerald-100"
                        >
                          + {line}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Rationale, Assumptions, Counterarguments */}
              <div className="space-y-4">
                <div className="p-4 border border-slate-200 rounded-md space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      Strategic Rationale
                    </h4>
                    <ProvenanceBadge tag="Inference" />
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{activeSignal.rationale}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-slate-200 rounded-md space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-xs font-bold text-slate-900">
                        Key Assumptions
                      </h4>
                      <ProvenanceBadge tag="AI Assumption" />
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                      {activeSignal.assumptions.map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 border border-slate-200 rounded-md space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-xs font-bold text-slate-900">
                        Counterarguments &amp; Blind Spots
                      </h4>
                      <ProvenanceBadge tag="Inference" />
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                      {activeSignal.counterarguments.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => assignSignalOwner(activeSignal.id, 'Elena Vance (Confirmed)')}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Assign to PMM Lead</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSimulateSignal(activeSignal)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-100"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Simulate Margin Response</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRunInEngine(activeSignal)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Analyze in 5-Layer Engine</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Log Custom Signal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Log Observed Competitor Signal
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSignal} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Competitor</label>
                  <input
                    type="text"
                    required
                    value={newSignalForm.competitorName}
                    onChange={(e) =>
                      setNewSignalForm((f) => ({ ...f, competitorName: e.target.value }))
                    }
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Severity</label>
                  <select
                    value={newSignalForm.severity}
                    onChange={(e) =>
                      setNewSignalForm((f) => ({
                        ...f,
                        severity: e.target.value as SeverityLevel,
                      }))
                    }
                    className="w-full h-9 px-3 border border-slate-300 rounded-md bg-white"
                  >
                    <option value="HIGH">HIGH</option>
                    <option value="MED">MED</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Signal Headline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Launches $49/seat annual starter bundle"
                  value={newSignalForm.title}
                  onChange={(e) => setNewSignalForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Before Snapshot</label>
                  <textarea
                    rows={3}
                    value={newSignalForm.beforeText}
                    onChange={(e) =>
                      setNewSignalForm((f) => ({ ...f, beforeText: e.target.value }))
                    }
                    placeholder="Previous wording or pricing..."
                    className="w-full p-2.5 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">After Snapshot</label>
                  <textarea
                    rows={3}
                    value={newSignalForm.afterText}
                    onChange={(e) =>
                      setNewSignalForm((f) => ({ ...f, afterText: e.target.value }))
                    }
                    placeholder="New wording or pricing..."
                    className="w-full p-2.5 border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="h-9 px-4 border border-slate-300 rounded-md text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 bg-slate-900 text-white font-semibold rounded-md hover:bg-slate-800"
                >
                  Save Signal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
