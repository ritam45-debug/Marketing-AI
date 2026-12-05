import React from 'react';
import { useWorkspace } from '../context/WorkspaceContext';

export const Footer: React.FC = () => {
  const { exportWorkspace, setIsSettingsOpen } = useWorkspace();

  return (
    <footer className="mt-16 border-t mg-card" style={{ borderColor: 'var(--mg-border)' }}>
      <div
        className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
        style={{ color: 'var(--mg-text-muted)' }}
      >
        <p>
          MarkeGuard — Marketing Strategy, Brand Intelligence &amp; Consulting Portal | Where
          Marketing Data Meets Winning Decisions.
        </p>
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={exportWorkspace}
            className="font-medium hover:underline"
            style={{ color: 'var(--mg-text)' }}
          >
            Download Consulting Plan
          </button>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="font-medium hover:underline"
            style={{ color: 'var(--mg-text)' }}
          >
            API Key &amp; Settings
          </button>
        </div>
      </div>
    </footer>
  );
};
