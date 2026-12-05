import React, { useEffect, useState } from 'react';
import { Award, Building2, Check, Copy, FlaskConical, Loader2, Megaphone, Sparkles, Target, Users } from 'lucide-react';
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
import { generateCampaignBlueprint } from '../services/groundedAi';
import { CampaignBlueprintResult } from '../types';

const CHANNEL_COLORS = [
  'var(--mg-primary)',
  'var(--mg-secondary)',
  'var(--mg-accent)',
  'var(--mg-warning)',
  '#8B5CF6',
];

export const CampaignConsultPage: React.FC = () => {
  const { state, setCampaignBlueprint, launchFrameworksWithPreset } = useWorkspace();

  const [product, setProduct] = useState('');
  const [goal, setGoal] = useState('');
  const [audience, setAudience] = useState('');
  const [budget, setBudget] = useState('');
  const [tone, setTone] = useState('');

  const [loading, setLoading] = useState(false);
  const [editableAds, setEditableAds] = useState<CampaignBlueprintResult['adVariants']>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const blueprint = state.campaignBlueprint;
  const activeCompany = state.companyDossier;

  useEffect(() => {
    if (blueprint?.adVariants) {
      setEditableAds(blueprint.adVariants);
    }
  }, [blueprint]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product.trim() || loading) return;
    setLoading(true);
    const res = await generateCampaignBlueprint(
      {
        product: product.trim(),
        goal: goal.trim(),
        audience: audience.trim(),
        budget: budget.trim(),
        tone: tone.trim(),
      },
      activeCompany
    );
    setCampaignBlueprint(res);
    setLoading(false);
  };

  const handleAdEdit = (
    idx: number,
    field: 'headline1' | 'headline2' | 'description',
    val: string
  ) => {
    setEditableAds((prev) => prev.map((a, i) => (i === idx ? { ...a, [field]: val } : a)));
  };

  const handleCopyAd = (idx: number) => {
    const ad = editableAds[idx];
    if (!ad) return;
    const text = `[${ad.channel}]\n${ad.headline1} | ${ad.headline2}\n${ad.description}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1600);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Campaigns & Growth' }, { label: 'Ad & Campaign Studio' }]}
        title="Ad & Promotional Campaign Consultation"
        subtitle="Turn a campaign brief into audience psychographics, creative direction, budget & outcome KPIs, channel mix, editable ad copy, and real-world case benchmarks."
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            {activeCompany && (
              <button
                type="button"
                onClick={() => {
                  setProduct(activeCompany.companyName);
                  if (!audience) setAudience(activeCompany.overview.targetAudience);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
              >
                <Building2 className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
                <span>Pre-fill from {activeCompany.companyName}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                launchFrameworksWithPreset({
                  objectiveId: 'campaign',
                  productOrService: blueprint?.productName || product || activeCompany?.companyName,
                  targetCustomer: audience || blueprint?.audiencePsychographics?.buyerProfile,
                  businessObjective: goal || blueprint?.bigIdea,
                  suggestedFrameworkIds: [
                    'sostac-framework',
                    'race-framework-comms',
                    'aida-campaign',
                    'see-think-do-care',
                    'aarrr-pirate-metrics',
                  ],
                  sourceModuleLabel: 'Campaign & Growth Studio',
                })
              }
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
            >
              <FlaskConical className="w-3.5 h-3.5" style={{ color: 'var(--mg-secondary)' }} />
              <span>Apply Growth &amp; Campaign Frameworks</span>
            </button>
          </div>
        }
      />

      {/* Strictly Blank Campaign Brief Form */}
      <form
        onSubmit={handleGenerate}
        className="mg-card rounded-xl p-6 border-t-4 space-y-4"
        style={{ borderTopColor: 'var(--mg-accent)' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="font-bold block">Product or Brand Name *</span>
            <input
              type="text"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="e.g., Cold-pressed matcha latte can..."
              className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="font-bold block">Primary Campaign Goal</span>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Drive first-time D2C trial orders..."
              className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="font-bold block">Target Audience</span>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g., Gen Z remote professionals aged 22–32..."
              className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="font-bold block">Monthly Media Budget Tier</span>
            <input
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g., $15,000/month growth sprint..."
              className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="font-bold block">Brand Voice &amp; Tone</span>
            <input
              type="text"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              placeholder="e.g., Witty, transparent, bold..."
              className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={!product.trim() || loading}
              style={{ backgroundColor: 'var(--mg-accent)' }}
              className="w-full h-10 px-5 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Building Blueprint...</span>
                </>
              ) : (
                <>
                  <Megaphone className="w-4 h-4" />
                  <span>Build Campaign Blueprint</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {!blueprint && !loading && (
        <div
          className="mg-card rounded-xl p-12 text-center space-y-3 border-dashed"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <Megaphone className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-accent)' }} />
          <h2 className="font-display text-lg font-bold">Describe Your Campaign Brief Above</h2>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
            Generate audience triggers, budget allocation &amp; expected outcomes, channel mix,
            editable ad copy with character counters, influencer briefs, and iconic case studies.
          </p>
        </div>
      )}

      {blueprint && !loading && (
        <div className="space-y-8">
          <SourcesBar mode={blueprint.mode} sources={blueprint.sources} />

          {/* Big Idea & Hook Banner */}
          <section
            className="rounded-2xl p-6 sm:p-7 text-white space-y-3"
            style={{
              background: 'linear-gradient(135deg, var(--mg-hero-from) 0%, var(--mg-hero-to) 100%)',
            }}
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Big Creative Concept — {blueprint.productName}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold leading-snug">
              {blueprint.hookLine}
            </h2>
            <p className="text-sm text-white/85 max-w-3xl leading-relaxed">{blueprint.bigIdea}</p>
          </section>

          {/* Audience Psychographics & Budget / Expected Outcomes */}
          {(blueprint.audiencePsychographics || blueprint.budgetAndOutcomes) && (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              {blueprint.audiencePsychographics && (
                <div className="mg-card rounded-xl p-6 border-t-4 space-y-3" style={{ borderTopColor: 'var(--mg-secondary)' }}>
                  <h2 className="font-display text-base font-bold flex items-center gap-2">
                    <Users className="w-4 h-4" style={{ color: 'var(--mg-secondary)' }} />
                    <span>Audience Profile &amp; Buying Triggers</span>
                  </h2>
                  <p style={{ color: 'var(--mg-text-muted)' }}>
                    {blueprint.audiencePsychographics.buyerProfile}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="mg-surface-alt rounded-lg p-3.5 space-y-1">
                      <div className="font-bold">Core Pain Points</div>
                      <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                        {blueprint.audiencePsychographics.keyPainPoints.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="mg-surface-alt rounded-lg p-3.5 space-y-1">
                      <div className="font-bold" style={{ color: 'var(--mg-primary)' }}>Emotional Triggers</div>
                      <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                        {blueprint.audiencePsychographics.emotionalTriggers.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {blueprint.budgetAndOutcomes && (
                <div className="mg-card rounded-xl p-6 border-t-4 space-y-3" style={{ borderTopColor: 'var(--mg-primary)' }}>
                  <h2 className="font-display text-base font-bold flex items-center gap-2">
                    <Target className="w-4 h-4" style={{ color: 'var(--mg-primary)' }} />
                    <span>Budget &amp; Measurement Framework</span>
                  </h2>
                  <div className="mg-surface-alt rounded-lg p-3.5">
                    <span className="font-bold">Recommended Budget Allocation: </span>
                    <span style={{ color: 'var(--mg-text-muted)' }}>
                      {blueprint.budgetAndOutcomes.recommendedMonthlyBudget}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="mg-surface-alt rounded-lg p-3.5 space-y-1">
                      <div className="font-bold" style={{ color: 'var(--mg-secondary)' }}>Expected Outcomes</div>
                      <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                        {blueprint.budgetAndOutcomes.expectedOutcomes.map((o, i) => (
                          <li key={i}>{o}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="mg-surface-alt rounded-lg p-3.5 space-y-1">
                      <div className="font-bold">Measurement KPIs</div>
                      <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                        {blueprint.budgetAndOutcomes.measurementKpis.map((k, i) => (
                          <li key={i}>{k}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Media Channel Mix */}
          <section className="mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-primary)' }}>
            <h2 className="font-display text-lg font-bold">Recommended Channel &amp; Budget Split</h2>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={blueprint.channelMix}
                    layout="vertical"
                    margin={{ top: 8, right: 20, left: 20, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                    <XAxis type="number" domain={[0, 50]} tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} />
                    <YAxis type="category" dataKey="channel" width={145} tick={{ fontSize: 11, fill: 'var(--mg-text)' }} />
                    <Tooltip formatter={(value) => `${Number(value ?? 0)}% budget`} />
                    <Bar dataKey="sharePct" radius={[0, 5, 5, 0]}>
                      {blueprint.channelMix.map((_, idx) => (
                        <Cell key={idx} fill={CHANNEL_COLORS[idx % CHANNEL_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="lg:col-span-6 space-y-2.5 text-xs">
                {blueprint.channelMix.map((c, idx) => (
                  <div key={c.channel} className="mg-surface-alt rounded-lg p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: CHANNEL_COLORS[idx % CHANNEL_COLORS.length] }}
                      />
                      <div>
                        <div className="font-bold">{c.channel}</div>
                        <div style={{ color: 'var(--mg-text-muted)' }}>{c.role}</div>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-sm tabular-nums">{c.sharePct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Editable Ad Copy Variants */}
          <section className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold">Editable Ad Copy Variants</h2>
              <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                Tweak headlines and descriptions directly — live character counters verify platform limits (≤30 headline, ≤90 body).
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {editableAds.map((ad, idx) => {
                const h1Over = ad.headline1.length > 30;
                const h2Over = ad.headline2.length > 30;
                const dOver = ad.description.length > 90;
                return (
                  <div
                    key={ad.channel + idx}
                    className="mg-card rounded-xl p-5 border-t-4 space-y-3 text-xs"
                    style={{ borderTopColor: CHANNEL_COLORS[idx % CHANNEL_COLORS.length] }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-sm">{ad.channel}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyAd(idx)}
                        className="mg-surface-alt px-2.5 py-1 rounded-md inline-flex items-center gap-1 hover:opacity-80"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--mg-text-muted)' }}>Headline 1</span>
                        <span className={`font-mono ${h1Over ? 'text-rose-500 font-bold' : ''}`}>
                          {ad.headline1.length}/30
                        </span>
                      </div>
                      <input
                        type="text"
                        value={ad.headline1}
                        onChange={(e) => handleAdEdit(idx, 'headline1', e.target.value)}
                        className="w-full h-9 px-3 mg-input rounded-lg font-semibold"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--mg-text-muted)' }}>Headline 2</span>
                        <span className={`font-mono ${h2Over ? 'text-rose-500 font-bold' : ''}`}>
                          {ad.headline2.length}/30
                        </span>
                      </div>
                      <input
                        type="text"
                        value={ad.headline2}
                        onChange={(e) => handleAdEdit(idx, 'headline2', e.target.value)}
                        className="w-full h-9 px-3 mg-input rounded-lg font-semibold"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--mg-text-muted)' }}>Description</span>
                        <span className={`font-mono ${dOver ? 'text-rose-500 font-bold' : ''}`}>
                          {ad.description.length}/90
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={ad.description}
                        onChange={(e) => handleAdEdit(idx, 'description', e.target.value)}
                        className="w-full p-2.5 mg-input rounded-lg leading-relaxed resize-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Influencer Concepts & Case Studies */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 mg-card rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Users className="w-5 h-5" style={{ color: 'var(--mg-secondary)' }} />
                <span>Creator &amp; Influencer Concepts</span>
              </h2>
              <div className="space-y-3 text-xs">
                {blueprint.influencerConcepts.map((inf, i) => (
                  <div key={i} className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                    <div className="font-bold" style={{ color: 'var(--mg-primary)' }}>
                      {inf.creatorTier}
                    </div>
                    <p className="leading-relaxed">{inf.concept}</p>
                    <div className="pt-1 font-semibold" style={{ color: 'var(--mg-text-muted)' }}>
                      Deliverable: {inf.deliverable}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 mg-card rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Award className="w-5 h-5" style={{ color: 'var(--mg-warning)' }} />
                <span>Real-Life Brand Campaign Benchmarks</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {blueprint.caseStudies.map((cs, i) => (
                  <div key={i} className="mg-surface-alt rounded-lg p-4 space-y-2 border-t-4" style={{ borderTopColor: 'var(--mg-warning)' }}>
                    <div>
                      <div className="font-display font-bold text-sm">{cs.brand}</div>
                      <div className="font-semibold" style={{ color: 'var(--mg-primary)' }}>
                        “{cs.campaign}”
                      </div>
                    </div>
                    <p style={{ color: 'var(--mg-text-muted)' }}>
                      <strong style={{ color: 'var(--mg-text)' }}>What they did:</strong> {cs.whatTheyDid}
                    </p>
                    <p style={{ color: 'var(--mg-text-muted)' }}>
                      <strong style={{ color: 'var(--mg-text)' }}>Why it worked:</strong> {cs.whyItWorked}
                    </p>
                    <p className="pt-1 font-medium" style={{ color: 'var(--mg-secondary)' }}>
                      Takeaway: {cs.lesson}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
