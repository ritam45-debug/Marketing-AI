import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Compass,
  HelpCircle,
  Loader2,
  Presentation,
  Sparkles,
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
import { useWorkspace } from '../context/WorkspaceContext';
import { analyzeCaseDeck } from '../services/groundedAi';

export const CaseDeckPage: React.FC = () => {
  const { state, setCaseDeck, launchFrameworksWithPreset } = useWorkspace();

  const [casePrompt, setCasePrompt] = useState('');
  const [draftOutline, setDraftOutline] = useState('');
  const [loading, setLoading] = useState(false);

  const critique = state.caseDeck;

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!casePrompt.trim() || loading) return;
    setLoading(true);
    const res = await analyzeCaseDeck(casePrompt.trim(), draftOutline.trim());
    setCaseDeck(res);
    setLoading(false);
  };

  const handleLaunchFrameworksFromCase = () => {
    launchFrameworksWithPreset({
      objectiveId: 'company',
      businessObjective: casePrompt.trim() || critique?.executiveDiagnosis || '',
      availableInfo: draftOutline.trim(),
      suggestedFrameworkIds: critique?.frameworkEvaluation?.map((f) => f.frameworkId),
      sourceModuleLabel: 'Case Competition Deck Analyzer',
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Case & Forecasting' }, { label: 'Case Competition Deck Coach' }]}
        title="Case Competition Deck Analyzer & Winning Tips"
        subtitle="Evaluate case decks across 9 judge criteria—Problem Identification, Strategic Logic, Market Research, Financial Feasibility, Consumer Insights, Innovation, Implementation, Risk Analysis, and Presentation Clarity."
        rightSlot={
          <button
            type="button"
            onClick={handleLaunchFrameworksFromCase}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
          >
            <Compass className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
            <span>Apply Frameworks to Case</span>
          </button>
        }
      />

      {/* Strictly Blank Case Input Form */}
      <form
        onSubmit={handleEvaluate}
        className="mg-card rounded-xl p-6 border-t-4 space-y-4"
        style={{ borderTopColor: 'var(--mg-primary)' }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="font-bold block">Case Competition Prompt / Problem Statement *</span>
            <textarea
              rows={5}
              value={casePrompt}
              onChange={(e) => setCasePrompt(e.target.value)}
              placeholder="Paste the case challenge here, e.g., How should an electric two-wheeler brand capture 15% market share in Tier-2 cities within 18 months on a $4M marketing budget?"
              className="w-full p-3.5 mg-input rounded-lg leading-relaxed focus:outline-none"
            />
          </label>
          <label className="space-y-1.5">
            <span className="font-bold block">Your Draft Slide Outline or Ideas (Optional)</span>
            <textarea
              rows={5}
              value={draftOutline}
              onChange={(e) => setDraftOutline(e.target.value)}
              placeholder="Paste your rough slide flow, target segments, pricing idea, or leave blank to generate a winning 6-slide blueprint and judge Q&A defense..."
              className="w-full p-3.5 mg-input rounded-lg leading-relaxed focus:outline-none"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
            Evaluates all 9 management-consulting judge criteria with slide-by-slide blueprints &amp; Q&amp;A prep.
          </span>
          <button
            type="submit"
            disabled={!casePrompt.trim() || loading}
            style={{ backgroundColor: 'var(--mg-primary)' }}
            className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Judging Case Deck...</span>
              </>
            ) : (
              <>
                <Award className="w-4 h-4" />
                <span>Score &amp; Build Winning Blueprint</span>
              </>
            )}
          </button>
        </div>
      </form>

      {!critique && !loading && (
        <div
          className="mg-card rounded-xl p-12 text-center space-y-3 border-dashed"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <Presentation className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-primary)' }} />
          <h2 className="font-display text-lg font-bold">Paste Your Case Prompt Above</h2>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
            Receive an executive judge diagnosis, a 9-criterion scorecard chart, slide-by-slide
            blueprint, likely judge interrogation questions, and Pyramid Principle tips.
          </p>
        </div>
      )}

      {critique && !loading && (
        <div className="space-y-8">
          {/* Executive Judge Verdict Banner */}
          <section
            className="rounded-2xl p-6 text-white space-y-2"
            style={{
              background: 'linear-gradient(135deg, var(--mg-hero-from) 0%, var(--mg-hero-to) 100%)',
            }}
          >
            <div className="text-xs font-semibold text-white/80 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Judge’s Executive Diagnosis ({critique.mode === 'live' ? 'Live AI Review' : 'Consulting Simulation'})</span>
            </div>
            <p className="text-sm sm:text-base font-medium leading-relaxed">
              {critique.executiveDiagnosis}
            </p>
          </section>

          {/* 9-Criterion Scorecard BarChart + Feedback */}
          <section className="mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-secondary)' }}>
            <h2 className="font-display text-lg font-bold">Judge’s 9-Criterion Evaluation Scorecard</h2>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={critique.scorecard}
                    layout="vertical"
                    margin={{ top: 8, right: 20, left: 20, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} />
                    <YAxis type="category" dataKey="criterion" width={145} tick={{ fontSize: 11, fill: 'var(--mg-text)' }} />
                    <Tooltip formatter={(value) => `${Number(value ?? 0)}/100`} />
                    <Bar dataKey="score" radius={[0, 5, 5, 0]}>
                      {critique.scorecard.map((item, idx) => (
                        <Cell
                          key={idx}
                          fill={item.score >= 80 ? '#10B981' : item.score >= 70 ? '#F59E0B' : '#F43F5E'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="lg:col-span-7 divide-y text-xs" style={{ borderColor: 'var(--mg-border)' }}>
                {critique.scorecard.map((row) => (
                  <div key={row.criterion} className="py-2.5 flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="font-bold">{row.criterion}</div>
                      <p style={{ color: 'var(--mg-text-muted)' }}>{row.feedback}</p>
                    </div>
                    <span className="font-mono font-bold px-2.5 py-1 rounded mg-surface-alt shrink-0 tabular-nums">
                      {row.score}/100
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Slide-by-Slide Blueprint */}
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold">Winning Slide-by-Slide Blueprint</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {critique.slideBlueprint.map((slide) => (
                <div
                  key={slide.slideNo}
                  className="mg-card rounded-xl p-5 border-t-4 space-y-2.5"
                  style={{ borderTopColor: 'var(--mg-primary)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono font-bold px-2 py-0.5 rounded text-white text-[11px]"
                      style={{ backgroundColor: 'var(--mg-primary)' }}
                    >
                      Slide {slide.slideNo}
                    </span>
                    <span className="font-semibold text-[11px]" style={{ color: 'var(--mg-secondary)' }}>
                      {slide.recommendedVisual}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold leading-snug">{slide.title}</h3>
                  <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {slide.keyTakeaway}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Framework Identification & Application Audit */}
          {critique.frameworkEvaluation && critique.frameworkEvaluation.length > 0 && (
            <section
              className="mg-card rounded-xl p-6 border-t-4 space-y-4"
              style={{ borderTopColor: 'var(--mg-primary)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Relevant Frameworks &amp; Case Application Audit
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--mg-text-muted)' }}>
                    Identifies which marketing and strategy frameworks fit this case and evaluates whether your draft applies them rigorously
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLaunchFrameworksFromCase}
                  style={{ backgroundColor: 'var(--mg-primary)' }}
                  className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white rounded-lg hover:opacity-95 whitespace-nowrap"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Open in Framework Centre</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {critique.frameworkEvaluation.map((fe) => (
                  <div key={fe.frameworkName} className="mg-surface-alt rounded-xl p-4 space-y-2 border" style={{ borderColor: 'var(--mg-border)' }}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold">{fe.frameworkName}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          fe.applicationStatus === 'Applied Well'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : fe.applicationStatus === 'Partially Applied'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {fe.applicationStatus}
                      </span>
                    </div>
                    <p style={{ color: 'var(--mg-text-muted)' }}>
                      <strong style={{ color: 'var(--mg-text)' }}>Why Relevant:</strong> {fe.whyRelevant}
                    </p>
                    <p style={{ color: 'var(--mg-text-muted)' }}>
                      <strong style={{ color: 'var(--mg-text)' }}>Judge Critique:</strong> {fe.critique}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Judge Q&A Interrogation Prep */}
          {critique.judgeQaPrep && critique.judgeQaPrep.length > 0 && (
            <section className="mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-accent)' }}>
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <HelpCircle className="w-5 h-5" style={{ color: 'var(--mg-accent)' }} />
                <span>Likely Judge Interrogation Questions &amp; Model Defense</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {critique.judgeQaPrep.map((qa, i) => (
                  <div key={i} className="mg-surface-alt rounded-lg p-4 space-y-2">
                    <div className="font-bold" style={{ color: 'var(--mg-primary)' }}>
                      Judge Q{i + 1}: “{qa.likelyQuestion}”
                    </div>
                    <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                      <strong style={{ color: 'var(--mg-text)' }}>Winning Defense: </strong>
                      {qa.winningDefense}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Blind Spots & Insider Tips */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 mg-card rounded-xl p-6 border-t-4 border-t-rose-500 space-y-3">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
                <span>Common Blind Spots to Fix Now</span>
              </h2>
              <ul className="space-y-2.5 text-xs">
                {critique.blindSpots.map((spot, i) => (
                  <li key={i} className="mg-surface-alt rounded-lg p-3.5 leading-relaxed">
                    {spot}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-warning)' }}>
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Compass className="w-5 h-5" style={{ color: 'var(--mg-warning)' }} />
                <span>Insider Case Competition Tricks &amp; Tips</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="mg-surface-alt rounded-lg p-4 space-y-2">
                  <div className="font-bold" style={{ color: 'var(--mg-primary)' }}>
                    MECE &amp; Pyramid Principle
                  </div>
                  <ul className="space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                    {critique.insiderTips.meceAndPyramid.map((tip, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-500" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mg-surface-alt rounded-lg p-4 space-y-2">
                  <div className="font-bold" style={{ color: 'var(--mg-secondary)' }}>
                    High-Impact 2×2 Matrices
                  </div>
                  <ul className="space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                    {critique.insiderTips.twoByTwoIdeas.map((tip, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-500" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mg-surface-alt rounded-lg p-4 space-y-2">
                  <div className="font-bold" style={{ color: 'var(--mg-accent)' }}>
                    Q&amp;A Defense Tactics
                  </div>
                  <ul className="space-y-1.5" style={{ color: 'var(--mg-text-muted)' }}>
                    {critique.insiderTips.qaDefenseTactics.map((tip, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-500" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
