import React from 'react';
import { ProvenanceTag, SeverityLevel } from '../types';

const PROVENANCE_STYLES: Record<ProvenanceTag, string> = {
  'Observed Fact': 'text-emerald-800 bg-emerald-50 border-emerald-200',
  'Derived Estimate': 'text-sky-800 bg-sky-50 border-sky-200',
  Inference: 'text-amber-800 bg-amber-50 border-amber-200',
  'User Input': 'text-slate-700 bg-slate-100 border-slate-300',
  'AI Assumption': 'text-amber-900 bg-amber-50/80 border-amber-300',
  Simulation: 'text-indigo-800 bg-indigo-50 border-indigo-200',
};

export const ProvenanceBadge: React.FC<{ tag: ProvenanceTag; className?: string }> = ({
  tag,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] font-medium px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${PROVENANCE_STYLES[tag]} ${className}`}
    >
      [{tag}]
    </span>
  );
};

const SEVERITY_STYLES: Record<SeverityLevel, string> = {
  HIGH: 'text-red-700 bg-red-50 border-red-200',
  MED: 'text-amber-700 bg-amber-50 border-amber-200',
  LOW: 'text-slate-700 bg-slate-100 border-slate-200',
};

export const SeverityPill: React.FC<{ level: SeverityLevel }> = ({ level }) => {
  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap shrink-0 tabular-nums ${SEVERITY_STYLES[level]}`}
    >
      Severity: {level}
    </span>
  );
};

export const EvidenceCoveragePill: React.FC<{ pct: number }> = ({ pct }) => {
  const tone =
    pct >= 88
      ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
      : pct >= 75
        ? 'text-amber-800 bg-amber-50 border-amber-200'
        : 'text-red-700 bg-red-50 border-red-200';
  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap shrink-0 tabular-nums ${tone}`}
    >
      Evidence Coverage: {pct}%
    </span>
  );
};
