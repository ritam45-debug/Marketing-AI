import React, { useState } from 'react';
import { Building2, Loader2, Search } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '../components/PageHeader';
import { SourcesBar } from '../components/SourcesBar';
import { useWorkspace } from '../context/WorkspaceContext';
import { generateCompanyDossier } from '../services/groundedAi';

export const CompanyDeepDivePage: React.FC = () => {
  const { state, setCompanyDossier } = useWorkspace();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;
    setLoading(true);
    const res = await generateCompanyDossier(query);
    setCompanyDossier(res);
    setLoading(false);
  };

  const dossier = state.companyDossier;

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Market Intelligence' }, { label: 'Company & Competitor 360°' }]}
        title="Company & Competitor 360° Deep-Dive"
        subtitle="Search any real company to uncover its business model, revenue streams, recent moves, SWOT, PESTLE, Porter’s Five Forces, STP, 7Ps, and Ansoff Growth Matrix."
      />

      {/* Strictly Blank Search Bar */}
      <form
        onSubmit={handleSearch}
        className="mg-card rounded-xl p-5 border-t-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        style={{ borderTopColor: 'var(--mg-primary)' }}
      >
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--mg-text-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any real company, e.g., Zomato, Nike, HubSpot, Boat..."
            className="w-full h-11 pl-10 pr-4 text-sm mg-input rounded-lg focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!query.trim() || loading}
          style={{ backgroundColor: 'var(--mg-primary)' }}
          className="inline-flex items-center justify-center gap-2 h-11 px-6 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Researching Company...</span>
            </>
          ) : (
            <span>Generate 360° Dossier</span>
          )}
        </button>
      </form>

      {!dossier && !loading && (
        <div
          className="mg-card rounded-xl p-12 text-center space-y-3 border-dashed"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <Building2 className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-primary)' }} />
          <h2 className="font-display text-lg font-bold">Enter Any Real Company Above</h2>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
            Get an executive consulting dossier covering Business Model, Revenue Streams, SWOT,
            PESTLE, Porter’s 5 Forces, STP, 7Ps Marketing Mix, and Ansoff Growth Matrix.
          </p>
        </div>
      )}

      {dossier && !loading && (
        <div className="space-y-8">
          <SourcesBar mode={dossier.mode} sources={dossier.sources} />

          {/* Overview Dossier */}
          <section
            className="mg-card rounded-xl p-6 border-t-4 space-y-5"
            style={{ borderTopColor: 'var(--mg-primary)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--mg-border)' }}>
              <div>
                <h2 className="font-display text-xl font-bold">{dossier.companyName} — 360° Profile</h2>
                <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                  Industry: {dossier.industry}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Business Model</div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.businessModel}
                </p>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Core Value Proposition</div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.coreValueProposition}
                </p>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Target Audience</div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.targetAudience}
                </p>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Primary Revenue Streams</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.revenueStreams.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-bold">Recent Strategic Moves</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {dossier.overview.recentStrategicMoves.map((m, i) => (
                  <div key={i} className="mg-card rounded-lg p-3.5 leading-relaxed">
                    {m}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SWOT Analysis */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold">SWOT Analysis</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="mg-card rounded-xl p-5 border-t-4 border-t-emerald-500 space-y-2">
                <div className="font-bold text-emerald-600 dark:text-emerald-400">Strengths</div>
                <ul className="list-disc pl-4 space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.swot.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="mg-card rounded-xl p-5 border-t-4 border-t-amber-500 space-y-2">
                <div className="font-bold text-amber-600 dark:text-amber-400">Weaknesses</div>
                <ul className="list-disc pl-4 space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.swot.weaknesses.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
              <div className="mg-card rounded-xl p-5 border-t-4 space-y-2" style={{ borderTopColor: 'var(--mg-primary)' }}>
                <div className="font-bold" style={{ color: 'var(--mg-primary)' }}>Opportunities</div>
                <ul className="list-disc pl-4 space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.swot.opportunities.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </div>
              <div className="mg-card rounded-xl p-5 border-t-4 border-t-rose-500 space-y-2">
                <div className="font-bold text-rose-600 dark:text-rose-400">Threats</div>
                <ul className="list-disc pl-4 space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.swot.threats.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* PESTLE Analysis */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold">PESTLE Macro Analysis</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {(
                [
                  ['Political', dossier.pestle.political],
                  ['Economic', dossier.pestle.economic],
                  ['Social', dossier.pestle.social],
                  ['Technological', dossier.pestle.technological],
                  ['Legal', dossier.pestle.legal],
                  ['Environmental', dossier.pestle.environmental],
                ] as const
              ).map(([title, body], idx) => (
                <div
                  key={title}
                  className="mg-card rounded-xl p-5 border-t-4 space-y-1.5"
                  style={{
                    borderTopColor: ['var(--mg-primary)', 'var(--mg-secondary)', 'var(--mg-accent)'][
                      idx % 3
                    ],
                  }}
                >
                  <div className="font-display text-sm font-bold">{title}</div>
                  <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Porter's Five Forces */}
          <section className="mg-card rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Porter’s Five Forces</h2>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dossier.portersFiveForces}
                    layout="vertical"
                    margin={{ top: 6, right: 20, left: 20, bottom: 6 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} />
                    <YAxis type="category" dataKey="force" width={135} tick={{ fontSize: 11, fill: 'var(--mg-text)' }} />
                    <Tooltip formatter={(v) => `${v}/100`} />
                    <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                      {dossier.portersFiveForces.map((f, i) => (
                        <Cell
                          key={i}
                          fill={
                            f.level === 'High' ? '#F43F5E' : f.level === 'Medium' ? '#F59E0B' : '#10B981'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="lg:col-span-7 divide-y text-xs" style={{ borderColor: 'var(--mg-border)' }}>
                {dossier.portersFiveForces.map((f) => (
                  <div key={f.force} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-bold">{f.force}</div>
                      <p style={{ color: 'var(--mg-text-muted)' }}>{f.explanation}</p>
                    </div>
                    <span className="font-mono font-bold px-2.5 py-0.5 rounded mg-surface-alt shrink-0">
                      {f.level} ({f.score})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* STP & 7Ps Marketing Mix */}
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold">STP &amp; 7Ps Marketing Mix</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {[
                ['Segmentation', dossier.stp.segmentation],
                ['Targeting', dossier.stp.targeting],
                ['Positioning', dossier.stp.positioning],
              ].map(([k, v]) => (
                <div key={k} className="mg-card rounded-xl p-5 border-t-4 space-y-1.5" style={{ borderTopColor: 'var(--mg-secondary)' }}>
                  <div className="font-bold">{k}</div>
                  <p style={{ color: 'var(--mg-text-muted)' }}>{v}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              {[
                ['Product', dossier.sevenPs.product],
                ['Price', dossier.sevenPs.price],
                ['Place', dossier.sevenPs.place],
                ['Promotion', dossier.sevenPs.promotion],
                ['People', dossier.sevenPs.people],
                ['Process', dossier.sevenPs.process],
                ['Physical Evidence', dossier.sevenPs.physicalEvidence],
              ].map(([k, v]) => (
                <div key={k} className="mg-card rounded-xl p-4 space-y-1">
                  <div className="font-bold" style={{ color: 'var(--mg-primary)' }}>
                    {k}
                  </div>
                  <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {v}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Ansoff Growth Matrix */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold">Ansoff Growth Matrix</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[
                ['Market Penetration', dossier.ansoffMatrix.marketPenetration, 'var(--mg-secondary)'],
                ['Product Development', dossier.ansoffMatrix.productDevelopment, 'var(--mg-primary)'],
                ['Market Development', dossier.ansoffMatrix.marketDevelopment, 'var(--mg-warning)'],
                ['Diversification', dossier.ansoffMatrix.diversification, 'var(--mg-accent)'],
              ].map(([k, v, color]) => (
                <div key={k} className="mg-card rounded-xl p-5 border-t-4 space-y-1.5" style={{ borderTopColor: color }}>
                  <div className="font-bold">{k}</div>
                  <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {v}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
