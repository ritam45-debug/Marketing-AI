import React, { useState } from 'react';
import { Building2, CheckSquare, FileText, Globe, Loader2, Search, Sparkles, Square } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SourcesBar } from '../components/SourcesBar';
import { useWorkspace } from '../context/WorkspaceContext';
import { generateSeoGrowthPlan } from '../services/groundedAi';

export const SeoGrowthPage: React.FC = () => {
  const { state, setSeoGrowth } = useWorkspace();
  const [niche, setNiche] = useState('');
  const [market, setMarket] = useState('');
  const [loading, setLoading] = useState(false);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  const plan = state.seoGrowth;
  const activeCompany = state.companyDossier;

  const runSeoPlan = async (targetNiche: string, targetMarket: string) => {
    if (!targetNiche.trim() || loading) return;
    setLoading(true);
    const res = await generateSeoGrowthPlan(targetNiche.trim(), targetMarket.trim(), activeCompany);
    setSeoGrowth(res);
    setCompletedTasks({});
    setLoading(false);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    runSeoPlan(niche, market);
  };

  const toggleTask = (id: string) => {
    setCompletedTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = plan
    ? plan.auditChecklist.filter((t) => completedTasks[t.id]).length
    : 0;

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Campaigns & Growth' }, { label: 'SEO & Content Growth' }]}
        title="SEO & Content Growth Consulting"
        subtitle="Discover high-intent keyword clusters, check off actionable on-page and technical SEO tasks, and map content pillars that win organic traffic from competitors."
        rightSlot={
          activeCompany && (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setNiche(activeCompany.industry);
                runSeoPlan(activeCompany.industry, market);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
            >
              <Building2 className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
              <span>SEO Plan for {activeCompany.companyName}</span>
            </button>
          )
        }
      />

      {/* Blank Input Canvas */}
      <form
        onSubmit={handleGenerate}
        className="mg-card rounded-xl p-5 border-t-4 grid grid-cols-1 md:grid-cols-12 gap-3"
        style={{ borderTopColor: 'var(--mg-secondary)' }}
      >
        <div className="md:col-span-6 relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--mg-text-muted)' }}
          />
          <input
            type="text"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="Website or product niche, e.g., Vegan protein powder, HR software..."
            className="w-full h-11 pl-10 pr-4 text-sm mg-input rounded-lg focus:outline-none"
          />
        </div>
        <div className="md:col-span-3 relative">
          <Globe
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--mg-text-muted)' }}
          />
          <input
            type="text"
            value={market}
            onChange={(e) => setMarket(e.target.value)}
            placeholder="Target country/region (optional)"
            className="w-full h-11 pl-10 pr-4 text-sm mg-input rounded-lg focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!niche.trim() || loading}
          style={{ backgroundColor: 'var(--mg-secondary)' }}
          className="md:col-span-3 h-11 px-5 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50 inline-flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Building SEO Plan...</span>
            </>
          ) : (
            <span>Generate SEO Roadmap</span>
          )}
        </button>
      </form>

      {!plan && !loading && (
        <div
          className="mg-card rounded-xl p-12 text-center space-y-3 border-dashed"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <FileText className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-secondary)' }} />
          <h2 className="font-display text-lg font-bold">Enter Your Product Niche Above</h2>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
            Get commercial and informational keyword clusters, an interactive SEO audit checklist,
            content pillar roadmaps, and competitor content gaps.
          </p>
        </div>
      )}

      {plan && !loading && (
        <div className="space-y-8">
          <SourcesBar mode={plan.mode} sources={plan.sources} />

          {/* Keyword Clusters Table */}
          <section className="mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-primary)' }}>
            <div>
              <h2 className="font-display text-lg font-bold">
                High-Intent Keyword Clusters — {plan.niche} ({plan.market})
              </h2>
              <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                Prioritized search opportunities organized by buyer intent and competition difficulty
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--mg-border)', color: 'var(--mg-text-muted)' }}>
                    <th className="py-2.5 pr-4 font-semibold">Keyword</th>
                    <th className="py-2.5 px-3 font-semibold">Buyer Intent</th>
                    <th className="py-2.5 px-3 font-semibold">Difficulty</th>
                    <th className="py-2.5 px-3 font-semibold">Est. Volume</th>
                    <th className="py-2.5 pl-3 font-semibold">Recommended Content Angle</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--mg-border)' }}>
                  {plan.keywordClusters.map((kw, i) => (
                    <tr key={i}>
                      <td className="py-3 pr-4 font-bold">{kw.keyword}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            kw.intent === 'Transactional'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : kw.intent === 'Commercial'
                                ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                                : 'mg-surface-alt'
                          }`}
                        >
                          {kw.intent}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            kw.difficulty === 'Low'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : kw.difficulty === 'High'
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {kw.difficulty}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums">{kw.monthlyEst}</td>
                      <td className="py-3 pl-3" style={{ color: 'var(--mg-text-muted)' }}>
                        {kw.contentAngle}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Interactive Audit Checklist + Content Pillars */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-secondary)' }}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">On-Page &amp; Site Health Checklist</h2>
                <span className="font-mono text-xs font-bold mg-surface-alt px-2.5 py-1 rounded">
                  {completedCount}/{plan.auditChecklist.length} Done
                </span>
              </div>
              <div className="space-y-2.5 text-xs">
                {plan.auditChecklist.map((item) => {
                  const checked = !!completedTasks[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleTask(item.id)}
                      className="w-full text-left mg-surface-alt rounded-lg p-3.5 flex items-start gap-3 hover:opacity-90 transition-opacity"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                      ) : (
                        <Square className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--mg-text-muted)' }} />
                      )}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">{item.category}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              item.priority === 'High'
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {item.priority} Priority
                          </span>
                        </div>
                        <p
                          className={checked ? 'line-through opacity-60' : ''}
                          style={{ color: 'var(--mg-text-muted)' }}
                        >
                          {item.task}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-accent)' }}>
                <h2 className="font-display text-lg font-bold">Content Pillar Roadmap</h2>
                <div className="space-y-3 text-xs">
                  {plan.contentPillars.map((cp, i) => (
                    <div key={i} className="mg-surface-alt rounded-lg p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm">{cp.pillar}</span>
                        <span className="font-semibold" style={{ color: 'var(--mg-primary)' }}>
                          {cp.format}
                        </span>
                      </div>
                      <div style={{ color: 'var(--mg-text-muted)' }}>
                        Target modifiers: <span className="font-mono">{cp.targetKeywords}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mg-card rounded-xl p-6 space-y-3">
                <h3 className="font-display text-base font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--mg-warning)' }} />
                  <span>Competitor Content Gaps to Exploit</span>
                </h3>
                <ul className="space-y-2 text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                  {plan.competitorContentGaps.map((gap, i) => (
                    <li key={i} className="mg-surface-alt rounded-lg p-3 leading-relaxed">
                      {gap}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
