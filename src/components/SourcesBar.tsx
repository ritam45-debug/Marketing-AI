import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import { ExecutionMode, GroundedSource } from '../types';

export const SourcesBar: React.FC<{
  mode: ExecutionMode;
  sources: GroundedSource[];
}> = ({ mode, sources }) => {
  return (
    <div className="mg-surface-alt rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2">
        <Globe className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
        <span className="font-semibold">
          {mode === 'live'
            ? 'Live Google Search Grounded Insights'
            : 'Simulated Consulting Mode (Add API Key for Live Web Grounding)'}
        </span>
      </div>

      {sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
            Cited Sources:
          </span>
          {sources.map((src, idx) => (
            <a
              key={idx}
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium underline hover:opacity-80"
              style={{ color: 'var(--mg-primary)' }}
            >
              <span className="max-w-[180px] truncate">{src.title}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
