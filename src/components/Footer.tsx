import React from 'react';
import { useWorkspace } from '../context/WorkspaceContext';

export const Footer: React.FC = () => {
  const { exportWorkspaceJson, setIsSettingsOpen } = useWorkspace();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
        <p>
          MarkeGuard v2.0 — Competitive Intelligence &amp; Marketing Decision Platform |
          Platform-Agnostic Build | Human-in-the-Loop Governance Enabled.
        </p>
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={exportWorkspaceJson}
            className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
          >
            Export Workspace JSON
          </button>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
          >
            Runtime &amp; API Settings
          </button>
        </div>
      </div>
    </footer>
  );
};
