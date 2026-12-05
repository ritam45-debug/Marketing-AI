import React, { useState } from 'react';
import { Menu, MessageSquare, Settings, ShieldCheck, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { PageId } from '../types';

const NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'overview', label: 'Platform Overview' },
  { id: 'command', label: 'Command Center' },
  { id: 'engine', label: '5-Layer AI Engine' },
  { id: 'simulator', label: 'Response Simulator' },
  { id: 'research', label: 'Research & Launch' },
  { id: 'studio', label: 'Studio & Approvals' },
];

const WORKSPACES = ['Acme Cloud B2B', 'Acme Enterprise Security', 'Acme EMEA Growth'];

export const TopNav: React.FC = () => {
  const {
    state,
    activePage,
    setActivePage,
    executionMode,
    setIsSettingsOpen,
    setIsConsultantOpen,
    switchWorkspace,
  } = useWorkspace();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingCount = state.approvals.filter((a) => a.status === 'Pending Review').length;

  return (
    <header className="sticky top-0 z-40 h-16 bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Brand Logo + Runtime Mode Badge */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActivePage('overview')}
            className="flex items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-slate-900 text-white shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="font-display text-[17px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              MarkeGuard
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            title="Configure API & Runtime Tier"
            className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-mono font-medium whitespace-nowrap shrink-0 transition-colors ${
              executionMode === 'live'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
            }`}
          >
            {executionMode === 'live' ? 'Live AI' : 'Demo Mode'}
          </button>
        </div>

        {/* Center: Horizontal Web Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden xl:flex items-center gap-5 h-full"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className={`relative h-full inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  isActive
                    ? 'text-slate-900 border-slate-900 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'studio' && pendingCount > 0 && (
                  <span className="font-mono text-[11px] text-amber-700 tabular-nums">
                    ({pendingCount})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Workspace Selector + Consultant Drawer + API/Settings */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:block">
            <label htmlFor="workspace-select" className="sr-only">
              Active Workspace
            </label>
            <select
              id="workspace-select"
              value={state.activeWorkspaceName}
              onChange={(e) => switchWorkspace(e.target.value)}
              className="h-9 px-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              {WORKSPACES.map((ws) => (
                <option key={ws} value={ws}>
                  {ws}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setIsConsultantOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ask AI Consultant</span>
            <span className="sm:hidden">Consultant</span>
          </button>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">API / Settings</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Tablet / Mobile Navigation Bar */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 py-3 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActivePage(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {item.label}
                  {item.id === 'studio' && pendingCount > 0 ? ` (${pendingCount})` : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
