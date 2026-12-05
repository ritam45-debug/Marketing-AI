import React from 'react';
import { Briefcase, Building2, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export const ActiveCompanyBar: React.FC = () => {
  const { state, activePage, setActivePage, setCompanyDossier } = useWorkspace();
  const company = state.companyDossier;

  if (!company) return null;

  return (
    <div
      className="border-b text-xs"
      style={{
        backgroundColor: 'var(--mg-surface-alt)',
        borderColor: 'var(--mg-border)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Building2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--mg-primary)' }} />
          <span className="font-semibold" style={{ color: 'var(--mg-text)' }}>
            Active Company Context:
          </span>
          <span className="font-bold truncate" style={{ color: 'var(--mg-primary)' }}>
            {company.companyName}
          </span>
          <span aria-hidden="true" style={{ color: 'var(--mg-text-muted)' }}>
            ·
          </span>
          <span className="truncate" style={{ color: 'var(--mg-text-muted)' }}>
            {company.industry} ({company.mode === 'live' ? 'Live Web Profile' : 'Demo Profile'})
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {activePage !== 'company' && (
            <button
              type="button"
              onClick={() => setActivePage('company')}
              className="font-semibold hover:underline"
              style={{ color: 'var(--mg-primary)' }}
            >
              View 360° Dossier
            </button>
          )}
          {activePage !== 'consulting' && (
            <button
              type="button"
              onClick={() => setActivePage('consulting')}
              className="inline-flex items-center gap-1 font-semibold hover:underline"
              style={{ color: 'var(--mg-secondary)' }}
            >
              <Briefcase className="w-3 h-3" />
              <span>Consult on {company.companyName}</span>
            </button>
          )}
          {activePage !== 'frameworks' && (
            <button
              type="button"
              onClick={() => setActivePage('frameworks')}
              className="font-semibold hover:underline"
              style={{ color: 'var(--mg-primary)' }}
            >
              Apply Frameworks
            </button>
          )}
          <button
            type="button"
            onClick={() => setCompanyDossier(null)}
            title="Clear active company context"
            className="inline-flex items-center gap-1 opacity-75 hover:opacity-100"
            style={{ color: 'var(--mg-text-muted)' }}
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>
    </div>
  );
};
