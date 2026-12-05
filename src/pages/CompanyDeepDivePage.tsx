import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Loader2,
  Search,
  ShieldAlert,
} from 'lucide-react';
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
import { EvidenceTag } from '../types';

function tagClass(status: EvidenceTag): string {
  if (status === 'Verified') return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';
  if (status === 'Estimated') return 'bg-amber-500/15 text-amber-600 dark:text-amber-400';
  if (status === 'Assumption') return 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300';
  return 'bg-rose-500/15 text-rose-600 dark:text-rose-400';
}

export const CompanyDeepDivePage: React.FC = () => {
  const { state, setCompanyDossier, setActivePage } = useWorkspace();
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
        subtitle="Research any real company once to populate MarkeGuard’s cross-module intelligence—covering background, business model, portfolio, pricing, distribution, competitor matrix, SWOT, PESTLE, Porter’s, STP, 7Ps, and Ansoff."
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
            placeholder="Search any real company, e.g., Zomato, Nike, UltraTech Cement, HubSpot, Boat..."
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
            Once researched, this company profile automatically informs the Strategic Consulting
            Centre, Market Sizing, Share/PLC/Pricing, Campaign Studio, Forecasting, and Advisor.
          </p>
        </div>
      )}

      {dossier && !loading && (
        <div className="space-y-8">
          <SourcesBar mode={dossier.mode} sources={dossier.sources} />

          {/* Cross-Module Quick Launch Strip */}
          <div className="mg-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold">
              Use <strong style={{ color: 'var(--mg-primary)' }}>{dossier.companyName}</strong> directly in:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActivePage('consulting')}
                style={{ backgroundColor: 'var(--mg-primary)' }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white font-semibold hover:opacity-95"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Strategic Consulting Hub</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('sizing')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg mg-surface-alt font-semibold hover:opacity-85"
              >
                <span>Market Sizing</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setActivePage('pricing-plc')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg mg-surface-alt font-semibold hover:opacity-85"
              >
                <span>Share, PLC &amp; Pricing</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setActivePage('frameworks')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg mg-surface-alt font-semibold hover:opacity-85"
              >
                <span>Framework Centre</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setActivePage('campaigns')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg mg-surface-alt font-semibold hover:opacity-85"
              >
                <span>Campaign Studio</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Data Gaps & Indicators */}
          {(dossier.dataGapsDisclosed?.length > 0 || dossier.indicators?.length > 0) && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
              <div className="lg:col-span-7 mg-card rounded-xl p-5 space-y-3">
                <div className="font-display text-sm font-bold">
                  Key Indicators (Verified vs. Estimated vs. Unavailable)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(dossier.indicators || []).map((ind, idx) => (
                    <div key={idx} className="mg-surface-alt rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold">{ind.label}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${tagClass(ind.status)}`}>
                          {ind.status}
                        </span>
                      </div>
                      <div className="font-mono font-bold text-sm">{ind.value}</div>
                      <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                        {ind.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 mg-card rounded-xl p-5 space-y-2 border-t-4 border-t-amber-500">
                <div className="font-display text-sm font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-500" />
                  <span>Disclosed Information Gaps</span>
                </div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {(dossier.dataGapsDisclosed || []).map((gap, idx) => (
                    <li key={idx}>{gap}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Overview Dossier */}
          <section
            className="mg-card rounded-xl p-6 border-t-4 space-y-5"
            style={{ borderTopColor: 'var(--mg-primary)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--mg-border)' }}>
              <div>
                <h2 className="font-display text-xl font-bold">{dossier.companyName} — 360° Profile</h2>
                <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                  Industry: {dossier.industry} · Sub-Industry: {dossier.subIndustry || dossier.industry} · Updated {dossier.researchedAt}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Company Background &amp; History</div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.backgroundAndHistory}
                </p>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Business Model</div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.businessModel}
                </p>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Brand Positioning &amp; Value Prop</div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.brandPositioning || dossier.overview.coreValueProposition}
                </p>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Product &amp; Service Portfolio</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {(dossier.overview.productPortfolio || []).map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Revenue Streams</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.revenueStreams.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Customer Segments &amp; Target Audience</div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.targetAudience}
                </p>
                <ul className="list-disc pl-4 space-y-0.5 pt-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {(dossier.overview.customerSegments || []).map((seg, i) => (
                    <li key={i}>{seg}</li>
                  ))}
                </ul>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Marketing &amp; Pricing Strategy</div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  <strong style={{ color: 'var(--mg-text)' }}>Marketing:</strong> {dossier.overview.marketingStrategy}
                </p>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  <strong style={{ color: 'var(--mg-text)' }}>Pricing:</strong> {dossier.overview.pricingStrategy}
                </p>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Distribution &amp; Geographic Footprint</div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {dossier.overview.geographicPresence}
                </p>
                <ul className="list-disc pl-4 space-y-0.5 pt-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {(dossier.overview.distributionChannels || []).map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
              <div className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                <div className="font-bold">Growth Opportunities &amp; Challenges</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {(dossier.overview.growthOpportunities || []).slice(0, 2).map((g, i) => (
                    <li key={i}>Opportunity: {g}</li>
                  ))}
                  {(dossier.overview.marketChallenges || []).slice(0, 2).map((c, i) => (
                    <li key={i}>Challenge: {c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-bold">Recent Business Developments</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {dossier.overview.recentStrategicMoves.map((m, i) => (
                  <div key={i} className="mg-surface-alt rounded-lg p-3.5 leading-relaxed">
                    {m}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Competitor Comparison Matrix (Part 4C) */}
          {dossier.competitorMatrix?.length > 0 && (
            <section className="mg-card rounded-xl p-6 border-t-4 space-y-4 text-xs" style={{ borderTopColor: 'var(--mg-accent)' }}>
              <div>
                <h2 className="font-display text-lg font-bold">Competitor Intelligence Comparison Matrix</h2>
                <p style={{ color: 'var(--mg-text-muted)' }}>
                  Side-by-side comparison of portfolio, pricing, audience, distribution, digital presence, advantage, and strategic white-space gaps.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[900px]">
                  <thead>
                    <tr className="border-b" style={{ borderColor: 'var(--mg-border)', color: 'var(--mg-text-muted)' }}>
                      <th className="py-2.5 pr-3 font-semibold">Competitor</th>
                      <th className="py-2.5 px-3 font-semibold">Portfolio &amp; Pricing</th>
                      <th className="py-2.5 px-3 font-semibold">Target Audience &amp; Channels</th>
                      <th className="py-2.5 px-3 font-semibold">Digital Presence</th>
                      <th className="py-2.5 px-3 font-semibold">Competitive Advantage</th>
                      <th className="py-2.5 pl-3 font-semibold">Strategic Gap to Exploit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--mg-border)' }}>
                    {dossier.competitorMatrix.map((row, idx) => (
                      <tr key={idx} className="align-top">
                        <td className="py-3 pr-3 space-y-1">
                          <div className="font-bold text-sm">{row.competitor}</div>
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${tagClass(row.confidence)}`}>
                            {row.confidence}
                          </span>
                        </td>
                        <td className="py-3 px-3 space-y-1">
                          <div>{row.portfolio}</div>
                          <div className="font-semibold" style={{ color: 'var(--mg-primary)' }}>{row.pricingPosition}</div>
                        </td>
                        <td className="py-3 px-3 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                          <div>{row.targetAudience}</div>
                          <div>Channels: {row.distribution}</div>
                        </td>
                        <td className="py-3 px-3" style={{ color: 'var(--mg-text-muted)' }}>
                          {row.digitalPresence}
                        </td>
                        <td className="py-3 px-3">{row.keyAdvantage}</td>
                        <td className="py-3 pl-3 font-medium" style={{ color: 'var(--mg-secondary)' }}>
                          {row.strategicGap}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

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
