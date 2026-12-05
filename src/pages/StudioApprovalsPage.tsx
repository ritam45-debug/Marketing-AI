import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  Edit3,
  FileCheck2,
  Settings2,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import {
  EvidenceCoveragePill,
  ProvenanceBadge,
  SeverityPill,
} from '../components/EpistemicBadges';
import { PageHeader } from '../components/PageHeader';
import { useWorkspace } from '../context/WorkspaceContext';
import { ApprovalAsset } from '../types';

type StudioTab = 'queue' | 'studio' | 'settings';

export const StudioApprovalsPage: React.FC = () => {
  const {
    state,
    activeSubTab,
    updateApprovalStatus,
    updateApprovalContent,
    updateCompanyContext,
  } = useWorkspace();

  const [tab, setTab] = useState<StudioTab>('queue');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(
    state.approvals[0]?.id || ''
  );
  const [rationaleNote, setRationaleNote] = useState('');
  const [copiedBanner, setCopiedBanner] = useState(false);

  // Studio Editor Draft State
  const selectedAsset =
    state.approvals.find((a) => a.id === selectedAssetId) || state.approvals[0];

  const [draftSummary, setDraftSummary] = useState('');
  const [draftPost, setDraftPost] = useState('');
  const [draftAds, setDraftAds] = useState<
    Array<{ headline1: string; headline2: string; description: string }>
  >([]);
  const [studioSaved, setStudioSaved] = useState(false);

  // Company Context Form
  const [contextForm, setContextForm] = useState(state.companyContext);
  const [contextSaved, setContextSaved] = useState(false);

  useEffect(() => {
    if (activeSubTab === 'queue' || activeSubTab === 'studio' || activeSubTab === 'settings') {
      setTab(activeSubTab);
    }
  }, [activeSubTab]);

  useEffect(() => {
    if (selectedAsset) {
      setDraftSummary(selectedAsset.content.summary || '');
      setDraftPost(selectedAsset.content.executivePost || '');
      setDraftAds(
        selectedAsset.content.searchAds || [
          {
            headline1: 'Predictable RevOps Pricing',
            headline2: 'SSO Included From Day One',
            description:
              'Transparent seat pricing with zero lock-in traps or surprise AI add-on fees.',
          },
        ]
      );
    }
  }, [selectedAsset]);

  useEffect(() => {
    setContextForm(state.companyContext);
  }, [state.companyContext]);

  const pendingCount = state.approvals.filter((a) => a.status === 'Pending Review').length;
  const approvedCount = state.approvals.filter((a) => a.status === 'Approved').length;
  const avgCoverage = state.approvals.length
    ? Math.round(
        state.approvals.reduce((acc, a) => acc + a.evidenceCoveragePct, 0) /
          state.approvals.length
      )
    : 90;

  const handleSaveStudio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;
    updateApprovalContent(selectedAsset.id, {
      content: {
        ...selectedAsset.content,
        summary: draftSummary,
        executivePost: draftPost,
        searchAds: draftAds,
      },
    });
    setStudioSaved(true);
    setTimeout(() => setStudioSaved(false), 2000);
  };

  const handleExportMarkdown = () => {
    if (!selectedAsset) return;
    const adsMd = draftAds
      .map(
        (ad, i) =>
          `### Search Ad ${i + 1}\n- Headline 1 (${ad.headline1.length}/30): ${ad.headline1}\n- Headline 2 (${ad.headline2.length}/30): ${ad.headline2}\n- Description (${ad.description.length}/90): ${ad.description}`
      )
      .join('\n\n');

    const md = `# ${selectedAsset.title}\nCompetitor: ${selectedAsset.competitorName} | Signal: ${selectedAsset.signalCode} | Status: ${selectedAsset.status}\n\n## Positioning Summary\n${draftSummary}\n\n${adsMd}\n\n## Executive Brief / LinkedIn Post\n${draftPost}`;
    navigator.clipboard?.writeText(md).catch(() => {});
    setCopiedBanner(true);
    setTimeout(() => setCopiedBanner(false), 2200);
  };

  const handleSaveContext = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyContext(contextForm);
    setContextSaved(true);
    setTimeout(() => setContextSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: 'Studio & Approvals' },
          {
            label:
              tab === 'queue'
                ? 'Approval Queue & Decision Log'
                : tab === 'studio'
                  ? 'Response Studio Editor'
                  : 'Context & Integrations',
          },
        ]}
        title="Response Studio, Approval Queue & Governance"
        subtitle="Human-in-the-loop sign-off, live character-counted ad editing, decision audit logs, and v1 integration safety policies."
      />

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('queue')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'queue'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          <span>Approval Queue &amp; Decision Log ({pendingCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('studio')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'studio'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Response Studio Editor</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            tab === 'settings'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>Company Context &amp; Integrations</span>
        </button>
      </div>

      {/* TAB 1: Approval Queue & Decision Log */}
      {tab === 'queue' && (
        <div className="space-y-6">
          {/* Pilot ROI Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-xs text-slate-500">Pending Human Sign-Off</div>
              <div className="font-mono text-2xl font-bold text-amber-700 tabular-nums">
                {pendingCount}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-xs text-slate-500">Approved &amp; Cleared</div>
              <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                {approvedCount}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-xs text-slate-500">Avg. Evidence Coverage</div>
              <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {avgCoverage}%
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-1">
              <div className="text-xs text-slate-500">Cumulative Pilot ROI</div>
              <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {state.pilotMetrics.netAnalystHoursSaved} hrs saved
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Queue List */}
            <div className="xl:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-200">
              <div className="p-4 bg-slate-50 flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Generated Assets Queue
                </h2>
                <ProvenanceBadge tag="Inference" />
              </div>

              {state.approvals.map((asset) => {
                const isSelected = selectedAsset?.id === asset.id;
                return (
                  <div
                    key={asset.id}
                    onClick={() => setSelectedAssetId(asset.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedAssetId(asset.id);
                      }
                    }}
                    className={`p-4 cursor-pointer transition-colors space-y-2 ${
                      isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="text-[11px] font-mono text-slate-500">
                          {asset.assetType} · {asset.signalCode}
                        </div>
                        <div className="text-sm font-bold text-slate-900">{asset.title}</div>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${
                          asset.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : asset.status === 'Rejected'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {asset.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>Owner: {asset.owner}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Coverage: {asset.evidenceCoveragePct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Asset Review & Governance Controls */}
            {selectedAsset && (
              <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-slate-500">
                      {selectedAsset.competitorName} · {selectedAsset.signalCode} · Owner:{' '}
                      {selectedAsset.owner}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {selectedAsset.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <SeverityPill level={selectedAsset.severity} />
                      <EvidenceCoveragePill pct={selectedAsset.evidenceCoveragePct} />
                      <ProvenanceBadge tag={selectedAsset.provenance} />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTab('studio')}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit in Studio</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-900">Strategic Rationale</div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedAsset.rationale}
                  </p>
                </div>

                <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-3 text-xs">
                  <div className="font-semibold text-slate-900">Asset Preview</div>
                  <p className="text-slate-700 leading-relaxed">{selectedAsset.content.summary}</p>
                  {selectedAsset.content.trapQuestions && (
                    <div className="space-y-1">
                      <div className="font-semibold text-slate-800">Trap Discovery Questions:</div>
                      <ol className="list-decimal pl-4 space-y-1 text-slate-600">
                        {selectedAsset.content.trapQuestions.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                  {selectedAsset.content.searchAds && (
                    <div className="space-y-1.5">
                      <div className="font-semibold text-slate-800">Search Ad Variants:</div>
                      {selectedAsset.content.searchAds.map((ad, idx) => (
                        <div key={idx} className="p-2.5 bg-white border border-slate-200 rounded">
                          <div className="font-semibold text-sky-800">
                            {ad.headline1} | {ad.headline2}
                          </div>
                          <div className="text-slate-600">{ad.description}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Human Sign-Off Form */}
                <div className="p-4 rounded-md border border-slate-200 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Assign Approver / Owner
                      </label>
                      <select
                        value={selectedAsset.owner}
                        onChange={(e) =>
                          updateApprovalContent(selectedAsset.id, { owner: e.target.value })
                        }
                        className="w-full h-9 px-3 border border-slate-300 rounded-md bg-white"
                      >
                        <option value="Elena Vance">Elena Vance (PMM Lead)</option>
                        <option value="Priya Nair">Priya Nair (Demand Gen)</option>
                        <option value="Marcus Chen">Marcus Chen (Growth Ops)</option>
                        <option value="VP Marketing">VP Marketing</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Decision Rationale Note
                      </label>
                      <input
                        type="text"
                        value={rationaleNote}
                        onChange={(e) => setRationaleNote(e.target.value)}
                        placeholder="Record reason for sign-off or revision..."
                        className="w-full h-9 px-3 border border-slate-300 rounded-md"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        updateApprovalStatus(
                          selectedAsset.id,
                          'Approved',
                          rationaleNote || 'Verified against Layer 1 observed evidence.'
                        );
                        setRationaleNote('');
                      }}
                      className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-emerald-700 rounded-md hover:bg-emerald-800"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve Asset</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        updateApprovalStatus(
                          selectedAsset.id,
                          'Changes Requested',
                          rationaleNote || 'Needs tighter TCO quantification.'
                        );
                        setRationaleNote('');
                      }}
                      className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-300 rounded-md hover:bg-amber-100"
                    >
                      <span>Request Changes</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        updateApprovalStatus(
                          selectedAsset.id,
                          'Rejected',
                          rationaleNote || 'Superseded by updated pricing intelligence.'
                        );
                        setRationaleNote('');
                      }}
                      className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>

                {/* Governance Audit Log */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-900">
                    Immutable Decision Audit Log
                  </div>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                    {selectedAsset.decisionHistory.map((entry, idx) => (
                      <div key={idx} className="p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-slate-900">{entry.actor}</span>
                          <span className="mx-1.5 text-slate-400">·</span>
                          <span className="font-mono font-medium text-slate-800">
                            {entry.action}
                          </span>
                          <div className="text-slate-600 mt-0.5">{entry.note}</div>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                          {entry.timestamp}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Response Studio Inline Editor */}
      {tab === 'studio' && selectedAsset && (
        <form
          onSubmit={handleSaveStudio}
          className="bg-white border border-slate-200 rounded-lg p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="space-y-1">
              <div className="text-xs text-slate-500">Editing Asset</div>
              <select
                value={selectedAsset.id}
                onChange={(e) => setSelectedAssetId(e.target.value)}
                className="h-9 px-3 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-md"
              >
                {state.approvals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} ({a.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
              >
                <ClipboardCopy className="w-3.5 h-3.5" />
                <span>{copiedBanner ? 'Copied Markdown!' : 'Copy Markdown Export'}</span>
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800"
              >
                {studioSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved to Queue</span>
                  </>
                ) : (
                  <span>Save Studio Edits</span>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-800 mb-1.5">
                  Battlecard Positioning Summary
                </label>
                <textarea
                  rows={4}
                  value={draftSummary}
                  onChange={(e) => setDraftSummary(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-md focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1.5">
                  Executive Brief / LinkedIn Post
                </label>
                <textarea
                  rows={6}
                  value={draftPost}
                  onChange={(e) => setDraftPost(e.target.value)}
                  placeholder="Write executive positioning brief..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-md focus:bg-white"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">
                  Google Search Ad Variants (Live Character Counters)
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  Limit: H &le; 30 · Desc &le; 90
                </span>
              </div>

              {draftAds.map((ad, idx) => {
                const h1Over = ad.headline1.length > 30;
                const h2Over = ad.headline2.length > 30;
                const descOver = ad.description.length > 90;
                const hasTrademark = `${ad.headline1} ${ad.headline2} ${ad.description}`
                  .toLowerCase()
                  .includes(selectedAsset.competitorName.toLowerCase());

                return (
                  <div
                    key={idx}
                    className="p-4 rounded-md border border-slate-200 bg-slate-50 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">Ad Variant #{idx + 1}</span>
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          hasTrademark ? 'text-red-700' : 'text-emerald-700'
                        }`}
                      >
                        {hasTrademark ? 'Trademark Warning' : 'Trademark Clean'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-slate-600">Headline 1</span>
                          <span
                            className={`font-mono tabular-nums ${
                              h1Over ? 'text-red-700 font-bold' : 'text-slate-500'
                            }`}
                          >
                            {ad.headline1.length}/30
                          </span>
                        </div>
                        <input
                          type="text"
                          value={ad.headline1}
                          onChange={(e) => {
                            const next = [...draftAds];
                            next[idx] = { ...next[idx], headline1: e.target.value };
                            setDraftAds(next);
                          }}
                          className={`w-full h-9 px-2.5 bg-white border rounded-md ${
                            h1Over ? 'border-red-500' : 'border-slate-300'
                          }`}
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-slate-600">Headline 2</span>
                          <span
                            className={`font-mono tabular-nums ${
                              h2Over ? 'text-red-700 font-bold' : 'text-slate-500'
                            }`}
                          >
                            {ad.headline2.length}/30
                          </span>
                        </div>
                        <input
                          type="text"
                          value={ad.headline2}
                          onChange={(e) => {
                            const next = [...draftAds];
                            next[idx] = { ...next[idx], headline2: e.target.value };
                            setDraftAds(next);
                          }}
                          className={`w-full h-9 px-2.5 bg-white border rounded-md ${
                            h2Over ? 'border-red-500' : 'border-slate-300'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-slate-600">Description</span>
                        <span
                          className={`font-mono tabular-nums ${
                            descOver ? 'text-red-700 font-bold' : 'text-slate-500'
                          }`}
                        >
                          {ad.description.length}/90
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={ad.description}
                        onChange={(e) => {
                          const next = [...draftAds];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setDraftAds(next);
                        }}
                        className={`w-full p-2.5 bg-white border rounded-md ${
                          descOver ? 'border-red-500' : 'border-slate-300'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </form>
      )}

      {/* TAB 3: Company Context & Integration Settings */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Editable Company Context */}
          <form
            onSubmit={handleSaveContext}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Company Context Profile
                </h2>
                <p className="text-slate-500 mt-0.5">
                  Shared across 5-Layer Engine &amp; AI Consultant
                </p>
              </div>
              <ProvenanceBadge tag="User Input" />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company / Workspace Name</label>
              <input
                type="text"
                value={contextForm.companyName}
                onChange={(e) =>
                  setContextForm((c) => ({ ...c, companyName: e.target.value }))
                }
                className="w-full h-9 px-3 border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Product Summary</label>
              <textarea
                rows={2}
                value={contextForm.productSummary}
                onChange={(e) =>
                  setContextForm((c) => ({ ...c, productSummary: e.target.value }))
                }
                className="w-full p-2.5 border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Pricing Model</label>
              <input
                type="text"
                value={contextForm.pricingModel}
                onChange={(e) =>
                  setContextForm((c) => ({ ...c, pricingModel: e.target.value }))
                }
                className="w-full h-9 px-3 border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Segments</label>
              <input
                type="text"
                value={contextForm.targetSegments}
                onChange={(e) =>
                  setContextForm((c) => ({ ...c, targetSegments: e.target.value }))
                }
                className="w-full h-9 px-3 border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Differentiators</label>
              <textarea
                rows={2}
                value={contextForm.differentiators}
                onChange={(e) =>
                  setContextForm((c) => ({ ...c, differentiators: e.target.value }))
                }
                className="w-full p-2.5 border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Brand Voice</label>
              <input
                type="text"
                value={contextForm.brandVoice}
                onChange={(e) =>
                  setContextForm((c) => ({ ...c, brandVoice: e.target.value }))
                }
                className="w-full h-9 px-3 border border-slate-300 rounded-md"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 h-9 px-4 font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800"
              >
                {contextSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Context Saved</span>
                  </>
                ) : (
                  <span>Save Company Context</span>
                )}
              </button>
            </div>
          </form>

          {/* Integrations & v1 Safety Policy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900 border-b border-slate-200 pb-3">
                Downstream Integration Connectors
              </h2>

              <div className="divide-y divide-slate-200">
                {state.integrations.map((intg) => (
                  <div key={intg.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{intg.name}</div>
                      <div className="text-[11px] text-slate-500">{intg.category}</div>
                      <p className="text-xs text-slate-600 mt-1">{intg.scopeNote}</p>
                    </div>
                    <span
                      className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${
                        intg.status === 'Connected (Read-Only)'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : intg.status === 'Policy Gated'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {intg.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-slate-900">
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                <h3 className="font-display text-sm font-bold">
                  v1 Automation Safety Policy Notice
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                By architectural mandate, MarkeGuard v2.0 enforces strict human-in-the-loop
                governance. No competitor alert, battlecard push, CRM record update, or paid search
                bid adjustment can execute autonomously. All generated assets require an explicit
                human sign-off event recorded in the Approval Queue audit log before export or
                deployment.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
