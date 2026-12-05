import React, { useState } from 'react';
import { ExternalLink, Loader2, Newspaper, RefreshCw, Search, Sparkles } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useWorkspace } from '../context/WorkspaceContext';
import { fetchMarketingNews } from '../services/groundedAi';
import { NewsCategory } from '../types';

const CATEGORIES: NewsCategory[] = [
  'All',
  'Campaign Launches',
  'M&A',
  'CMO Moves',
  'AI in Marketing',
  'Consumer Trends',
];

export const MarketingNewsPage: React.FC = () => {
  const { state, setNewsItems } = useWorkspace();
  const [topicQuery, setTopicQuery] = useState('');
  const [category, setCategory] = useState<NewsCategory>('All');
  const [loading, setLoading] = useState(false);
  const [lastMode, setLastMode] = useState<'live' | 'demo' | null>(null);

  const loadNews = async (selectedCat: NewsCategory = category, q: string = topicQuery) => {
    setLoading(true);
    const res = await fetchMarketingNews(q, selectedCat);
    setNewsItems(res.items);
    setLastMode(res.mode);
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadNews(category, topicQuery);
  };

  const handleCategoryClick = (cat: NewsCategory) => {
    setCategory(cat);
    loadNews(cat, topicQuery);
  };

  const items = state.newsItems;

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Live Marketing News & Brand Radar' }]}
        title="Live Marketing News & Brand Radar"
        subtitle="Track real-world campaign launches, brand acquisitions, CMO leadership shifts, AI marketing innovations, and consumer behavior stories—with a strategic takeaway on every headline."
        rightSlot={
          <button
            type="button"
            onClick={() => loadNews(category, topicQuery)}
            disabled={loading}
            style={{ backgroundColor: 'var(--mg-primary)' }}
            className="inline-flex items-center gap-2 h-10 px-4 text-xs font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{items.length ? 'Refresh Radar' : 'Load Latest Stories'}</span>
          </button>
        }
      />

      {/* Blank Search Bar + Category Filter Buttons */}
      <div className="mg-card rounded-xl p-5 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-primary)' }}>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--mg-text-muted)' }}
            />
            <input
              type="text"
              value={topicQuery}
              onChange={(e) => setTopicQuery(e.target.value)}
              placeholder="Filter by brand, industry, or marketing topic (or leave blank for top stories)..."
              className="w-full h-11 pl-10 pr-4 text-sm mg-input rounded-lg focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{ backgroundColor: 'var(--mg-primary)' }}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Scanning Radar...</span>
              </>
            ) : (
              <span>Search Marketing News</span>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors border"
                style={{
                  backgroundColor: active ? 'var(--mg-primary)' : 'var(--mg-surface-alt)',
                  color: active ? '#ffffff' : 'var(--mg-text)',
                  borderColor: active ? 'var(--mg-primary)' : 'var(--mg-border)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {items.length === 0 && !loading && (
        <div
          className="mg-card rounded-xl p-12 text-center space-y-4 border-dashed"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <Newspaper className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-primary)' }} />
          <h2 className="font-display text-lg font-bold">Ready to Scan Marketing Headlines</h2>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
            Search a brand or category above, select any news filter tab, or click Load Latest
            Stories to surface curated marketing moves and strategic takeaways.
          </p>
          <button
            type="button"
            onClick={() => loadNews('All', '')}
            style={{ backgroundColor: 'var(--mg-secondary)' }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white rounded-lg hover:opacity-95"
          >
            <Newspaper className="w-4 h-4" />
            <span>Load Today’s Marketing Briefings</span>
          </button>
        </div>
      )}

      {items.length > 0 && !loading && (
        <div className="space-y-4">
          {lastMode && (
            <div className="text-xs font-medium" style={{ color: 'var(--mg-text-muted)' }}>
              Showing {items.length} stories ({lastMode === 'live' ? 'Live Google Search News' : 'Simulated Radar Briefing — Add API Key for live headlines'})
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {items.map((item, idx) => (
              <article
                key={item.id}
                className="mg-card rounded-xl p-6 border-t-4 flex flex-col justify-between gap-4"
                style={{
                  borderTopColor: [
                    'var(--mg-primary)',
                    'var(--mg-secondary)',
                    'var(--mg-accent)',
                    'var(--mg-warning)',
                  ][idx % 4],
                }}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span
                      className="px-2.5 py-0.5 rounded font-bold text-white"
                      style={{ backgroundColor: 'var(--mg-primary)' }}
                    >
                      {item.category}
                    </span>
                    <span style={{ color: 'var(--mg-text-muted)' }}>
                      {item.sourceName} · {item.publishedAt}
                    </span>
                  </div>

                  <h3 className="font-display text-base font-bold leading-snug">{item.headline}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {item.summary}
                  </p>
                </div>

                <div className="space-y-3">
                  <div
                    className="rounded-lg p-3.5 text-xs space-y-1 border-l-4"
                    style={{
                      backgroundColor: 'var(--mg-surface-alt)',
                      borderLeftColor: 'var(--mg-secondary)',
                    }}
                  >
                    <div className="font-bold flex items-center gap-1.5" style={{ color: 'var(--mg-secondary)' }}>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Strategic Takeaway for Marketers</span>
                    </div>
                    <p className="leading-relaxed">{item.strategicTakeaway}</p>
                  </div>

                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                      style={{ color: 'var(--mg-primary)' }}
                    >
                      <span>Read Full Source</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
