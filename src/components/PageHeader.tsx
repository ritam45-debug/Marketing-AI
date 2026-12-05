import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { PageId } from '../types';

interface PageHeaderProps {
  breadcrumbs: Array<{ label: string; page?: PageId }>;
  title: string;
  subtitle: string;
  rightSlot?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  breadcrumbs,
  title,
  subtitle,
  rightSlot,
}) => {
  const { setActivePage } = useWorkspace();

  return (
    <div
      className="pb-5 mb-6 border-b flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4"
      style={{ borderColor: 'var(--mg-border)' }}
    >
      <div className="space-y-1.5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--mg-text-muted)' }}>
          <button
            type="button"
            onClick={() => setActivePage('command')}
            className="hover:underline font-medium"
          >
            MarkeGuard
          </button>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.label + idx}>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              {crumb.page ? (
                <button
                  type="button"
                  onClick={() => setActivePage(crumb.page!)}
                  className="hover:underline"
                >
                  {crumb.label}
                </button>
              ) : (
                <span className="font-semibold" style={{ color: 'var(--mg-text)' }}>
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight" style={{ color: 'var(--mg-text)' }}>
          {title}
        </h1>
        <p className="text-sm max-w-3xl" style={{ color: 'var(--mg-text-muted)' }}>
          {subtitle}
        </p>
      </div>
      {rightSlot && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{rightSlot}</div>}
    </div>
  );
};
