import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Compass,
  KeyRound,
  Menu,
  MessageSquare,
  Palette,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { PageId, ThemeId } from '../types';

const THEME_OPTIONS: Array<{ id: ThemeId; label: string; dot: string }> = [
  { id: 'royal', label: 'Royal Studio', dot: '#6366F1' },
  { id: 'sunset', label: 'Sunset Agency', dot: '#F97316' },
  { id: 'emerald', label: 'Emerald Growth', dot: '#10B981' },
  { id: 'midnight', label: 'Midnight Executive', dot: '#06B6D4' },
];

const NAV_GROUPS: Array<{
  id: string;
  label: string;
  directPage?: PageId;
  items?: Array<{ id: PageId; label: string; desc: string }>;
}> = [
  { id: 'grp-command', label: 'Command Center', directPage: 'command' },
  {
    id: 'grp-intel',
    label: 'Market Intelligence',
    items: [
      { id: 'company', label: 'Company & Competitor 360°', desc: 'Business model, SWOT, PESTLE, Porter’s & 7Ps' },
      { id: 'sizing', label: 'Industry & Dual Market Sizing', desc: 'CAGR trends, Top-Down & Bottom-Up calculator' },
      { id: 'pricing-plc', label: 'Share, PLC & Pricing Consulting', desc: 'Market share, lifecycle stage & price elasticity' },
    ],
  },
  {
    id: 'grp-growth',
    label: 'Campaigns & Growth',
    items: [
      { id: 'campaigns', label: 'Ad & Campaign Consultation', desc: 'Channel mix, ad copy & real brand case studies' },
      { id: 'seo', label: 'SEO & Content Growth', desc: 'Keyword clusters, audit checklist & content gaps' },
      { id: 'trends', label: 'Social Trend Catcher', desc: 'Viral hooks, Reels/Shorts formats & cultural shifts' },
    ],
  },
  {
    id: 'grp-strategy',
    label: 'Case & Forecasting',
    items: [
      { id: 'case-deck', label: 'Case Competition Deck Analyzer', desc: 'Slide blueprint, judge scorecard & MECE tips' },
      { id: 'forecasting', label: '3-Pillar Forecasting Engine', desc: 'Financial scenarios, buyer shifts & PLC horizon' },
    ],
  },
  { id: 'grp-news', label: 'News Radar', directPage: 'news' },
];

export const TopNav: React.FC = () => {
  const {
    activePage,
    setActivePage,
    theme,
    setTheme,
    executionMode,
    setIsSettingsOpen,
    setIsAdvisorOpen,
  } = useWorkspace();

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [themeOpen, setThemeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setThemeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentTheme = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];

  const isGroupActive = (grp: (typeof NAV_GROUPS)[number]) => {
    if (grp.directPage) return activePage === grp.directPage;
    return grp.items?.some((it) => it.id === activePage) || false;
  };

  return (
    <header
      ref={navRef}
      style={{
        backgroundColor: 'var(--mg-header-bg)',
        borderBottomColor: 'var(--mg-header-border)',
      }}
      className="sticky top-0 z-40 h-16 backdrop-blur-md border-b text-white shadow-sm"
    >
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Brand Wordmark + Runtime Badge */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActivePage('command')}
            className="flex items-center gap-2.5 text-left rounded focus-visible:outline-2 focus-visible:outline-white"
          >
            <span
              style={{
                background: 'linear-gradient(135deg, var(--mg-primary), var(--mg-accent))',
              }}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white shrink-0 shadow-xs"
            >
              <Compass className="w-4 h-4" />
            </span>
            <span className="font-display text-[17px] font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              MarkeGuard
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium whitespace-nowrap shrink-0 border transition-colors ${
              executionMode === 'live'
                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40 hover:bg-emerald-500/30'
                : 'bg-amber-500/20 text-amber-200 border-amber-400/40 hover:bg-amber-500/30'
            }`}
          >
            {executionMode === 'live' ? 'Live AI' : 'Demo Mode'}
          </button>
        </div>

        {/* Center: Clean Grouped Navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-4 h-full">
          {NAV_GROUPS.map((grp) => {
            const active = isGroupActive(grp);
            if (grp.directPage) {
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => {
                    setActivePage(grp.directPage!);
                    setOpenDropdown(null);
                  }}
                  className={`h-full inline-flex items-center text-[13px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'text-white border-white font-semibold'
                      : 'text-white/80 border-transparent hover:text-white'
                  }`}
                >
                  {grp.label}
                </button>
              );
            }

            const isOpen = openDropdown === grp.id;
            return (
              <div key={grp.id} className="relative h-full flex items-center">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(isOpen ? null : grp.id)}
                  className={`h-full inline-flex items-center gap-1 text-[13px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'text-white border-white font-semibold'
                      : 'text-white/80 border-transparent hover:text-white'
                  }`}
                >
                  <span>{grp.label}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && grp.items && (
                  <div className="absolute top-[60px] left-0 w-72 mg-card rounded-xl shadow-xl p-2 space-y-1 z-50">
                    {grp.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActivePage(item.id);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left p-2.5 rounded-lg transition-colors ${
                          activePage === item.id
                            ? 'mg-surface-alt font-semibold'
                            : 'hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        <div className="text-xs font-semibold" style={{ color: 'var(--mg-text)' }}>
                          {item.label}
                        </div>
                        <div className="text-[11px] mt-0.5" style={{ color: 'var(--mg-text-muted)' }}>
                          {item.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right: Theme Switcher Pill + API Key + Ask Advisor */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Live Color Theme Switcher Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setThemeOpen((v) => !v);
                setOpenDropdown(null);
              }}
              aria-label="Switch color theme"
              className="inline-flex items-center gap-1.5 h-9 px-2.5 text-xs font-medium rounded-full bg-white/15 border border-white/25 text-white hover:bg-white/25 transition-colors whitespace-nowrap shrink-0"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: currentTheme.dot }}
              />
              <Palette className="w-3.5 h-3.5 sm:hidden" />
              <span className="hidden xl:inline">{currentTheme.label}</span>
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>

            {themeOpen && (
              <div className="absolute right-0 top-11 w-52 mg-card rounded-xl shadow-xl p-1.5 space-y-1 z-50">
                <div
                  className="px-2.5 py-1 text-[11px] font-semibold"
                  style={{ color: 'var(--mg-text-muted)' }}
                >
                  Select Portal Theme
                </div>
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTheme(opt.id);
                      setThemeOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      theme === opt.id
                        ? 'mg-surface-alt font-semibold'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                    style={{ color: 'var(--mg-text)' }}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: opt.dot }}
                      />
                      <span>{opt.label}</span>
                    </span>
                    {theme === opt.id && (
                      <span className="text-[10px] font-mono" style={{ color: 'var(--mg-primary)' }}>
                        Active
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-white bg-white/12 border border-white/25 rounded-md hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">API Key</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAdvisorOpen(true)}
            style={{
              background: 'linear-gradient(135deg, var(--mg-primary), var(--mg-accent))',
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-white rounded-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Ask Advisor</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md bg-white/10 border border-white/25 text-white"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Menu for Tablets/Mobiles */}
      {mobileMenuOpen && (
        <div className="lg:hidden mg-card border-b p-4 shadow-xl max-h-[80vh] overflow-y-auto space-y-3">
          {NAV_GROUPS.map((grp) => (
            <div key={grp.id} className="space-y-1.5">
              {grp.directPage ? (
                <button
                  type="button"
                  onClick={() => {
                    setActivePage(grp.directPage!);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-md text-xs font-semibold mg-surface-alt"
                  style={{ color: 'var(--mg-text)' }}
                >
                  {grp.label}
                </button>
              ) : (
                <>
                  <div className="text-[11px] font-bold px-1" style={{ color: 'var(--mg-text-muted)' }}>
                    {grp.label}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {grp.items?.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActivePage(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`text-left px-3 py-2 rounded-md text-xs border ${
                          activePage === item.id ? 'mg-surface-alt font-semibold' : 'border-transparent'
                        }`}
                        style={{ color: 'var(--mg-text)' }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </header>
  );
};
