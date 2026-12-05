import React, { useState } from 'react';
import { Check, Download, KeyRound, RotateCcw, ShieldAlert, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export const ApiSettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    byokKey,
    updateByokKey,
    apiTier,
    executionMode,
    exportWorkspaceJson,
    resetDemoData,
  } = useWorkspace();

  const [draftKey, setDraftKey] = useState(byokKey);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isSettingsOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateByokKey(draftKey);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleClearKey = () => {
    setDraftKey('');
    updateByokKey('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-settings-title"
    >
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-4 h-4 text-slate-700" />
            <h2 id="api-settings-title" className="font-display text-base font-bold text-slate-900">
              API & Runtime Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Active Tier Summary */}
          <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">Current Execution Tier</span>
              <span
                className={`font-mono text-xs font-semibold px-2 py-0.5 rounded border ${
                  executionMode === 'live'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {apiTier === 'tier1_env'
                  ? 'Tier 1: Host Environment Key (Live AI)'
                  : apiTier === 'tier2_byok'
                    ? 'Tier 2: Browser BYOK Key (Live AI)'
                    : 'Tier 3: Deterministic Simulation (Demo Mode)'}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              MarkeGuard uses a 3-tier fail-safe engine so static deployments (GitHub Pages, Netlify,
              Vercel, AI Studio, or localhost) never crash. If no live Gemini key is supplied or
              quotas trigger, analysis seamlessly routes to the local simulation engine.
            </p>
          </div>

          {/* Tier 2 Browser BYOK Form */}
          <form onSubmit={handleSave} className="space-y-3">
            <label
              htmlFor="byok-input"
              className="block text-xs font-semibold text-slate-800"
            >
              Google Gemini API Key (Browser BYOK — Stored in localStorage)
            </label>
            <input
              id="byok-input"
              type="password"
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="Paste AIza... key for live Gemini 2.5 Flash analysis"
              className="w-full h-10 px-3 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500">
                Stored locally in your browser only. Never committed or transmitted to third-party
                servers.
              </p>
              <div className="flex items-center gap-2">
                {byokKey && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
                  >
                    Clear Key
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800"
                >
                  {savedNotice ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <span>Save Runtime Key</span>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Portability & Data Management */}
          <div className="pt-5 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold text-slate-900">
                  Workspace Portability & Persistence
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  All competitors, signals, approval decisions, and ROI logs persist in localStorage.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={exportWorkspaceJson}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span>Export Workspace JSON</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setSavedNotice(true);
                  setTimeout(() => setSavedNotice(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-md bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
            <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <span>
              Human-in-the-Loop Governance Active: External publishing, ad spend changes, and CRM
              pushes remain disabled until manually approved in Studio & Approvals.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
