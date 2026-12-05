import React, { useState } from 'react';
import { Check, Download, KeyRound, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export const ApiSettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    byokKey,
    updateByokKey,
    apiTier,
    executionMode,
    exportWorkspace,
    resetWorkspace,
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl mg-card rounded-xl shadow-2xl overflow-hidden border-t-4"
        style={{ borderTopColor: 'var(--mg-primary)' }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--mg-border)' }}>
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-4 h-4" style={{ color: 'var(--mg-primary)' }} />
            <h2 className="font-display text-base font-bold">
              Live Web Research &amp; API Key Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            aria-label="Close modal"
            className="p-1.5 rounded-md opacity-70 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="p-4 rounded-lg mg-surface-alt space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold">Current Connection Mode</span>
              <span
                className={`font-mono text-xs font-semibold px-2.5 py-0.5 rounded border ${
                  executionMode === 'live'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'
                }`}
              >
                {apiTier === 'tier1_env'
                  ? 'Live Google Search Grounding (Host Key)'
                  : apiTier === 'tier2_byok'
                    ? 'Live Google Search Grounding (Your Key)'
                    : 'Offline Demo Mode'}
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
              When a Google Gemini API key is configured, MarkeGuard connects to Gemini 2.5 Flash
              with Google Search Grounding enabled to pull live, cited company dossiers, market
              share data, and marketing news. Without a key, all 10 modules run cleanly in Offline
              Demo Mode.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-3">
            <label htmlFor="byok-input" className="block text-xs font-semibold">
              Google Gemini API Key (Stored locally in your browser)
            </label>
            <input
              id="byok-input"
              type="password"
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder="Paste your Gemini API key (AIza...)"
              className="w-full h-10 px-3 text-xs font-mono mg-input rounded-md focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                Saved on your device only. Remove or update anytime.
              </p>
              <div className="flex items-center gap-2">
                {byokKey && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftKey('');
                      updateByokKey('');
                      setSavedNotice(true);
                      setTimeout(() => setSavedNotice(false), 2000);
                    }}
                    className="h-9 px-3 text-xs font-medium mg-card rounded-md"
                  >
                    Clear Key
                  </button>
                )}
                <button
                  type="submit"
                  style={{ backgroundColor: 'var(--mg-primary)' }}
                  className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white rounded-md hover:opacity-95"
                >
                  {savedNotice ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <span>Save API Key</span>
                  )}
                </button>
              </div>
            </div>
          </form>

          <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--mg-border)' }}>
            <div className="text-xs font-semibold">Backup or Clear Consulting Workspace</div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={exportWorkspace}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium mg-card rounded-md"
              >
                <Download className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
                <span>Download Plan Backup</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  resetWorkspace();
                  setSavedNotice(true);
                  setTimeout(() => setSavedNotice(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-rose-600 bg-rose-500/10 border border-rose-500/25 rounded-md"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear All Results</span>
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-md mg-surface-alt text-[11px]">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--mg-secondary)' }} />
            <span style={{ color: 'var(--mg-text-muted)' }}>
              100% Client-Side Portability: Runs directly in your browser with zero external servers
              required.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
