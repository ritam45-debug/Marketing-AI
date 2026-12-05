import React, { useState } from 'react';
import { Building2, Flame, Hash, Loader2, Search, Sparkles, Video } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SourcesBar } from '../components/SourcesBar';
import { useWorkspace } from '../context/WorkspaceContext';
import { generateSocialTrends } from '../services/groundedAi';

const PLATFORMS = [
  'All Platforms',
  'Instagram Reels',
  'YouTube Shorts',
  'LinkedIn',
  'X / Twitter',
];

export const SocialTrendsPage: React.FC = () => {
  const { state, setSocialTrends } = useWorkspace();
  const [category, setCategory] = useState('');
  const [platform, setPlatform] = useState('All Platforms');
  const [loading, setLoading] = useState(false);

  const result = state.socialTrends;
  const activeCompany = state.companyDossier;

  const runTrends = async (targetCat: string) => {
    if (!targetCat.trim() || loading) return;
    setLoading(true);
    const res = await generateSocialTrends(targetCat.trim(), platform, activeCompany);
    setSocialTrends(res);
    setLoading(false);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    runTrends(category);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Campaigns & Growth' }, { label: 'Social Trend Catcher' }]}
        title="Social Media Trend Catcher & Analyzer"
        subtitle="Spot emerging short-form content formats, viral hooks, hashtag clusters, and cultural shifts—plus exact instructions on how your brand can ride each wave."
        rightSlot={
          activeCompany && (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setCategory(activeCompany.industry);
                runTrends(activeCompany.industry);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
            >
              <Building2 className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
              <span>Trends for {activeCompany.companyName}</span>
            </button>
          )
        }
      />

      {/* Strictly Blank Input Bar */}
      <form
        onSubmit={handleAnalyze}
        className="mg-card rounded-xl p-5 border-t-4 grid grid-cols-1 md:grid-cols-12 gap-3"
        style={{ borderTopColor: 'var(--mg-accent)' }}
      >
        <div className="md:col-span-6 relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--mg-text-muted)' }}
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Industry or category, e.g., Specialty Coffee, SaaS, Skincare, Fitness..."
            className="w-full h-11 pl-10 pr-4 text-sm mg-input rounded-lg focus:outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="w-full h-11 px-3.5 text-sm mg-input rounded-lg focus:outline-none"
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={!category.trim() || loading}
          style={{ backgroundColor: 'var(--mg-accent)' }}
          className="md:col-span-3 h-11 px-5 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50 inline-flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Scanning Trends...</span>
            </>
          ) : (
            <>
              <Flame className="w-4 h-4" />
              <span>Catch Live Trends</span>
            </>
          )}
        </button>
      </form>

      {!result && !loading && (
        <div
          className="mg-card rounded-xl p-12 text-center space-y-3 border-dashed"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <Flame className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-accent)' }} />
          <h2 className="font-display text-lg font-bold">Enter Any Industry &amp; Pick a Platform</h2>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
            Discover winning social formats, thumb-stopping viral hooks, hashtag groups, and
            brand-safe playbooks ready for your content calendar.
          </p>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-6">
          <SourcesBar mode={result.mode} sources={result.sources} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {result.trends.map((trend, idx) => (
              <article
                key={trend.title + idx}
                className="mg-card rounded-xl p-6 border-t-4 flex flex-col justify-between gap-4"
                style={{
                  borderTopColor: [
                    'var(--mg-accent)',
                    'var(--mg-primary)',
                    'var(--mg-secondary)',
                    'var(--mg-warning)',
                  ][idx % 4],
                }}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="mg-surface-alt px-2.5 py-1 rounded text-[11px] font-bold inline-flex items-center gap-1">
                      <Video className="w-3 h-3" style={{ color: 'var(--mg-primary)' }} />
                      <span>{trend.platform}</span>
                    </span>
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--mg-text-muted)' }}>
                      {trend.formatType}
                    </span>
                  </div>

                  <h3 className="font-display text-base font-bold leading-snug">{trend.title}</h3>

                  <div className="mg-surface-alt rounded-lg p-3 text-xs space-y-1">
                    <div className="font-bold text-[11px] uppercase tracking-wider" style={{ color: 'var(--mg-primary)' }}>
                      Viral Opening Hook
                    </div>
                    <p className="font-medium italic">{trend.viralHook}</p>
                  </div>

                  <p className="text-xs leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    <strong style={{ color: 'var(--mg-text)' }}>Why it resonates: </strong>
                    {trend.culturalShift}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {trend.hashtags.map((tag, ti) => (
                      <span
                        key={ti}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono mg-surface-alt"
                        style={{ color: 'var(--mg-primary)' }}
                      >
                        <Hash className="w-3 h-3" />
                        <span>{tag.replace(/^#/, '')}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="rounded-lg p-3.5 text-xs space-y-1 border-l-4"
                  style={{
                    backgroundColor: 'var(--mg-surface-alt)',
                    borderLeftColor: 'var(--mg-secondary)',
                  }}
                >
                  <div className="font-bold flex items-center gap-1.5" style={{ color: 'var(--mg-secondary)' }}>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>How Your Brand Can Ride This Trend</span>
                  </div>
                  <p className="leading-relaxed">{trend.howToRide}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
