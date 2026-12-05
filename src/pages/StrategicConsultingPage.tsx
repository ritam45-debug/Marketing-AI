import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  FlaskConical,
  Loader2,
  MessageSquarePlus,
  Send,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SourcesBar } from '../components/SourcesBar';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  CONSULTING_PRACTICES,
  ENGAGEMENT_MODES,
  FOLLOW_UP_PROMPTS,
  INDUSTRY_PROFILES,
} from '../data/industryProfiles';
import {
  askStrategicFollowUp,
  generateStrategicConsultingReport,
} from '../services/groundedAi';
import { ConsultingPracticeId, EngagementModeId, IndustryProfileId } from '../types';

export const StrategicConsultingPage: React.FC = () => {
  const {
    state,
    setActivePage,
    setSelectedIndustryId,
    setConsultingReport,
    consultingPreset,
    setConsultingPreset,
  } = useWorkspace();

  const activeCompany = state.companyDossier;
  const savedSessions = state.frameworkSessions || [];
  const [companyInput, setCompanyInput] = useState('');
  const [practiceId, setPracticeId] = useState<ConsultingPracticeId>('brand-strategy');
  const [engagementMode, setEngagementMode] = useState<EngagementModeId>('consulting-report');
  const [question, setQuestion] = useState('');
  const [linkedSessionId, setLinkedSessionId] = useState<string>(
    () => savedSessions[0]?.id || ''
  );
  const [loading, setLoading] = useState(false);

  const [followUpInput, setFollowUpInput] = useState('');
  const [followUpLoading, setFollowUpLoading] = useState(false);

  useEffect(() => {
    if (consultingPreset) {
      if (consultingPreset.companyName) setCompanyInput(consultingPreset.companyName);
      if (consultingPreset.question) setQuestion(consultingPreset.question);
      if (consultingPreset.linkedFrameworkSessionId) {
        setLinkedSessionId(consultingPreset.linkedFrameworkSessionId);
      }
      setConsultingPreset(null);
    }
  }, [consultingPreset, setConsultingPreset]);

  const linkedFrameworkSession =
    savedSessions.find((s) => s.id === linkedSessionId) || null;

  const selectedIndustry =
    INDUSTRY_PROFILES.find((i) => i.id === state.selectedIndustryId) || INDUSTRY_PROFILES[0];
  const report = state.consultingReport;

  const handleRunConsulting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    const res = await generateStrategicConsultingReport({
      companyName: companyInput.trim(),
      industryId: state.selectedIndustryId,
      practiceId,
      engagementMode,
      question: question.trim(),
      companyContext: activeCompany,
      frameworkSession: linkedFrameworkSession,
    });
    setConsultingReport(res);
    setLoading(false);
  };

  const handleFollowUp = async (promptText: string) => {
    const clean = promptText.trim();
    if (!report || !clean || followUpLoading) return;
    setFollowUpLoading(true);
    const reply = await askStrategicFollowUp(report, clean, activeCompany);
    setConsultingReport({
      ...report,
      followUps: [
        ...report.followUps,
        {
          question: clean,
          answer: reply.answer,
          mode: reply.mode,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    });
    setFollowUpInput('');
    setFollowUpLoading(false);
  };

  const isQuickMode = report?.engagementMode === 'quick-answer';

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Strategic Consulting Centre' }]}
        title="Strategic Consulting Centre"
        subtitle="Receive company-specific, industry-calibrated marketing and strategy consulting across 10 specialized practices and 20 industry models—from quick board directives to full 10-part executive roadmaps."
      />

      {/* Context Integration Banner */}
      <section className="mg-card rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold flex items-center gap-2">
            <Building2 className="w-4 h-4" style={{ color: 'var(--mg-primary)' }} />
            <span>
              {activeCompany
                ? `Connected to ${activeCompany.companyName} (${activeCompany.industry})`
                : 'No Active Company Dossier Loaded Yet'}
            </span>
          </div>
          <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
            {activeCompany
              ? `Using ${activeCompany.companyName}'s business model, pricing, distribution, and audience profile automatically across all recommendations.`
              : 'Load any real company in Company 360° once to ground every consulting module automatically, or enter any target brand below.'}
          </p>
        </div>
        {!activeCompany && (
          <button
            type="button"
            onClick={() => setActivePage('company')}
            style={{ backgroundColor: 'var(--mg-primary)' }}
            className="h-9 px-4 text-xs font-semibold text-white rounded-lg hover:opacity-95 shrink-0"
          >
            Research a Company in 360°
          </button>
        )}
      </section>

      {/* Connected Framework Findings Selector */}
      {savedSessions.length > 0 && (
        <section className="mg-card rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-bold flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" style={{ color: 'var(--mg-secondary)' }} />
              <span>Connect Framework Analysis Findings to Recommendations</span>
            </div>
            <p style={{ color: 'var(--mg-text-muted)' }}>
              Optionally attach a saved Framework Centre session so its diagnosis, risks, and synthesis shape this consulting roadmap.
            </p>
          </div>
          <select
            value={linkedSessionId}
            onChange={(e) => setLinkedSessionId(e.target.value)}
            className="h-9 px-3 mg-input rounded-lg max-w-sm"
          >
            <option value="">Do not attach framework findings</option>
            {savedSessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.createdAt})
              </option>
            ))}
          </select>
        </section>
      )}

      {/* Consulting Assignment Builder */}
      <form
        onSubmit={handleRunConsulting}
        className="mg-card rounded-xl p-6 border-t-4 space-y-6"
        style={{ borderTopColor: 'var(--mg-primary)' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="font-bold block">
              Target Company {activeCompany ? '(Leave blank to use active dossier)' : '(Optional)'}
            </span>
            <input
              type="text"
              value={companyInput}
              onChange={(e) => setCompanyInput(e.target.value)}
              placeholder={
                activeCompany
                  ? `Active: ${activeCompany.companyName} (or type another brand)`
                  : 'e.g., UltraTech Cement, Nykaa, HubSpot, Boat...'
              }
              className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
            />
          </label>

          <label className="space-y-1.5">
            <span className="font-bold block">Industry Profile (20 Sectors)</span>
            <select
              value={state.selectedIndustryId}
              onChange={(e) => setSelectedIndustryId(e.target.value as IndustryProfileId)}
              className="w-full h-10 px-3 mg-input rounded-lg focus:outline-none"
            >
              {INDUSTRY_PROFILES.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  {ind.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="font-bold block">Engagement Deliverable Format</span>
            <select
              value={engagementMode}
              onChange={(e) => setEngagementMode(e.target.value as EngagementModeId)}
              className="w-full h-10 px-3 mg-input rounded-lg focus:outline-none"
            >
              {ENGAGEMENT_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Industry Reality Strip */}
        <div className="mg-surface-alt rounded-lg p-4 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div>
            <div className="font-bold" style={{ color: 'var(--mg-primary)' }}>
              {selectedIndustry.name} Buying Reality
            </div>
            <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
              {selectedIndustry.buyingProcess}
            </p>
          </div>
          <div>
            <div className="font-bold">Distribution Model</div>
            <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
              {selectedIndustry.distributionModel}
            </p>
          </div>
          <div>
            <div className="font-bold">Pricing Mechanics</div>
            <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
              {selectedIndustry.pricingMechanics}
            </p>
          </div>
          <div>
            <div className="font-bold">Primary Industry KPIs</div>
            <p className="mt-0.5 leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
              {selectedIndustry.industryKpis.join(' · ')}
            </p>
          </div>
        </div>

        {/* 10 Specialized Consulting Practices */}
        <div className="space-y-2">
          <div className="text-xs font-bold">Select Consulting Practice Area (10 Practices)</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {CONSULTING_PRACTICES.map((p) => {
              const active = practiceId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPracticeId(p.id)}
                  className="text-left p-3 rounded-lg border transition-colors text-xs space-y-0.5"
                  style={{
                    backgroundColor: active ? 'var(--mg-primary)' : 'var(--mg-surface-alt)',
                    color: active ? '#ffffff' : 'var(--mg-text)',
                    borderColor: active ? 'var(--mg-primary)' : 'var(--mg-border)',
                  }}
                >
                  <div className="font-bold leading-snug">{p.label}</div>
                  <div className={`text-[11px] leading-snug ${active ? 'text-white/80' : ''}`} style={!active ? { color: 'var(--mg-text-muted)' } : undefined}>
                    {p.shortDesc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Strictly Blank Strategic Brief / Question */}
        <div className="space-y-2 text-xs">
          <label htmlFor="consulting-question" className="font-bold block">
            Your Business Challenge or Strategic Question *
          </label>
          <textarea
            id="consulting-question"
            rows={4}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Describe your marketing, brand positioning, pricing, customer retention, market-entry, or research problem here..."
            className="w-full p-3.5 mg-input rounded-lg text-sm leading-relaxed focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
            All recommendations disclose verified facts vs. estimates and specify owners, costs, risks, and KPIs.
          </span>
          <button
            type="submit"
            disabled={!question.trim() || loading}
            style={{ backgroundColor: 'var(--mg-primary)' }}
            className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing Consulting Brief...</span>
              </>
            ) : (
              <>
                <Briefcase className="w-4 h-4" />
                <span>Generate Consulting Recommendation</span>
              </>
            )}
          </button>
        </div>
      </form>

      {!report && !loading && (
        <div
          className="mg-card rounded-xl p-12 text-center space-y-3 border-dashed"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <Compass className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-primary)' }} />
          <h2 className="font-display text-lg font-bold">Ready for Your Strategic Consulting Brief</h2>
          <p className="text-xs max-w-lg mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
            Pick an industry profile and consulting discipline above, state your business problem,
            and get structured, board-defensible recommendations tailored to your company.
          </p>
        </div>
      )}

      {report && !loading && (
        <div className="space-y-8">
          <SourcesBar mode={report.mode} sources={report.sources} />

          {/* Evidence & Verification Guardrail Box */}
          <section className="mg-card rounded-xl p-5 border space-y-3 text-xs" style={{ borderColor: 'var(--mg-border)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-display text-sm font-bold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" style={{ color: 'var(--mg-warning)' }} />
                <span>Evidence Verification &amp; Assumptions Disclosure</span>
              </div>
              <span style={{ color: 'var(--mg-text-muted)' }}>
                {report.companyName} · {report.industryName} · Generated {report.generatedAt}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="mg-surface-alt rounded-lg p-3.5 space-y-1.5">
                <div className="font-bold text-emerald-600 dark:text-emerald-400">Verified Basis</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {report.evidenceDisclosure.verifiedFacts.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="mg-surface-alt rounded-lg p-3.5 space-y-1.5">
                <div className="font-bold text-amber-600 dark:text-amber-400">Estimates &amp; Assumptions</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {report.evidenceDisclosure.estimatesAndAssumptions.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="mg-surface-alt rounded-lg p-3.5 space-y-1.5">
                <div className="font-bold text-rose-600 dark:text-rose-400">Disclosed Data Gaps</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {report.evidenceDisclosure.dataGaps.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 1. Executive Summary */}
          <section
            className="rounded-2xl p-6 sm:p-7 text-white space-y-4"
            style={{
              background: 'linear-gradient(135deg, var(--mg-hero-from) 0%, var(--mg-hero-to) 100%)',
            }}
          >
            <div className="text-xs font-semibold text-white/80 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>1. Executive Summary — {report.companyName}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
              <div className="bg-white/10 rounded-xl p-4 space-y-1">
                <div className="font-bold text-white/90 text-xs">Central Business Issue</div>
                <p className="text-white/90 leading-relaxed">{report.executiveSummary.centralIssue}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4 space-y-1">
                <div className="font-bold text-white/90 text-xs">Core Opportunity</div>
                <p className="text-white/90 leading-relaxed">{report.executiveSummary.opportunity}</p>
              </div>
              <div className="bg-white/15 rounded-xl p-4 space-y-1 border border-white/25">
                <div className="font-bold text-white text-xs">Recommended Action</div>
                <p className="text-white font-medium leading-relaxed">{report.executiveSummary.coreDirective}</p>
              </div>
            </div>
          </section>

          {!isQuickMode && (
            <>
              {/* 2. Current Situation & 3. Problem Identification */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="mg-card rounded-xl p-6 border-t-4 space-y-4 text-xs" style={{ borderTopColor: 'var(--mg-primary)' }}>
                  <h2 className="font-display text-base font-bold">2. Current Situation</h2>
                  <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {report.currentSituation.summary}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="mg-surface-alt rounded-lg p-3.5 space-y-1.5">
                      <div className="font-bold">Internal Factors</div>
                      <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                        {report.currentSituation.internalFactors.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="mg-surface-alt rounded-lg p-3.5 space-y-1.5">
                      <div className="font-bold">External Market Factors</div>
                      <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                        {report.currentSituation.externalFactors.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mg-card rounded-xl p-6 border-t-4 space-y-4 text-xs" style={{ borderTopColor: 'var(--mg-accent)' }}>
                  <h2 className="font-display text-base font-bold">3. Problem Identification (Root Causes vs. Symptoms)</h2>
                  <div className="mg-surface-alt rounded-lg p-3.5 font-semibold">
                    {report.problemIdentification.coreProblem}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="mg-surface-alt rounded-lg p-3.5 space-y-1.5">
                      <div className="font-bold" style={{ color: 'var(--mg-accent)' }}>Root Causes</div>
                      <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                        {report.problemIdentification.rootCauses.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="mg-surface-alt rounded-lg p-3.5 space-y-1.5">
                      <div className="font-bold">Visible Symptoms</div>
                      <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                        {report.problemIdentification.symptoms.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="font-bold">Priority Sequencing</div>
                    <ol className="list-decimal pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                      {report.problemIdentification.priorityOrder.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              </section>

              {/* 4. Strategic Analysis */}
              <section className="mg-card rounded-xl p-6 border-t-4 space-y-5 text-xs" style={{ borderTopColor: 'var(--mg-secondary)' }}>
                <h2 className="font-display text-base font-bold">4. Strategic Analysis &amp; Practice Deep-Dive</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.strategicAnalysis.frameworksApplied.map((fw, i) => (
                    <div key={i} className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                      <div className="font-bold text-sm" style={{ color: 'var(--mg-primary)' }}>
                        {fw.framework}
                      </div>
                      <p style={{ color: 'var(--mg-text-muted)' }}>
                        <strong style={{ color: 'var(--mg-text)' }}>Why Relevant: </strong>
                        {fw.whyRelevant}
                      </p>
                      <p style={{ color: 'var(--mg-text-muted)' }}>
                        <strong style={{ color: 'var(--mg-text)' }}>Company Application: </strong>
                        {fw.companyApplication}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {report.strategicAnalysis.practiceDeepDive.map((item, i) => (
                    <div key={i} className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                      <div className="font-bold" style={{ color: 'var(--mg-secondary)' }}>
                        {item.dimension}
                      </div>
                      <p style={{ color: 'var(--mg-text-muted)' }}>{item.diagnosis}</p>
                      <p className="pt-1 font-medium">
                        Action: {item.intervention}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 5. Strategic Alternatives */}
              <section className="space-y-4">
                <h2 className="font-display text-base font-bold">5. Strategic Alternatives Evaluated</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                  {report.alternatives.map((alt, i) => (
                    <div
                      key={i}
                      className="mg-card rounded-xl p-5 border-t-4 flex flex-col justify-between gap-3"
                      style={{ borderTopColor: i === 0 ? 'var(--mg-secondary)' : 'var(--mg-border)' }}
                    >
                      <div className="space-y-2.5">
                        <div className="font-display text-sm font-bold">{alt.title}</div>
                        <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                          {alt.summary}
                        </p>
                        <div className="space-y-1">
                          <div className="font-bold text-emerald-600 dark:text-emerald-400">Advantages</div>
                          <ul className="list-disc pl-4 space-y-0.5" style={{ color: 'var(--mg-text-muted)' }}>
                            {alt.advantages.map((a, idx) => (
                              <li key={idx}>{a}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-1">
                          <div className="font-bold text-rose-600 dark:text-rose-400">Trade-Offs / Disadvantages</div>
                          <ul className="list-disc pl-4 space-y-0.5" style={{ color: 'var(--mg-text-muted)' }}>
                            {alt.disadvantages.map((d, idx) => (
                              <li key={idx}>{d}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="pt-3 border-t flex flex-wrap gap-3 text-[11px] font-mono" style={{ borderColor: 'var(--mg-border)' }}>
                        <span>Cost: {alt.estimatedCostLevel}</span>
                        <span>Risk: {alt.riskLevel}</span>
                        <span>Feasibility: {alt.feasibility}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* 6. Final Recommendation */}
          <section className="mg-card rounded-xl p-6 border-t-4 space-y-3 text-xs" style={{ borderTopColor: 'var(--mg-secondary)' }}>
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <Target className="w-4 h-4" style={{ color: 'var(--mg-secondary)' }} />
              <span>{isQuickMode ? 'Recommended Decision & Business Impact' : '6. Final Recommendation'}</span>
            </h2>
            <div className="font-bold text-sm">{report.finalRecommendation.chosenStrategy}</div>
            <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
              <strong style={{ color: 'var(--mg-text)' }}>Why Superior: </strong>
              {report.finalRecommendation.whySuperior}
            </p>
            <p className="leading-relaxed" style={{ color: 'var(--mg-secondary)' }}>
              <strong>Expected Business Impact: </strong>
              {report.finalRecommendation.expectedBusinessImpact}
            </p>
          </section>

          {/* 7. Actionable Implementation Roadmap */}
          <section className="mg-card rounded-xl p-6 border-t-4 space-y-4 text-xs" style={{ borderTopColor: 'var(--mg-primary)' }}>
            <div>
              <h2 className="font-display text-base font-bold">
                {isQuickMode ? 'Immediate Action Plan' : '7. Implementation Roadmap (Owner, Execution, Cost, Risk & KPI)'}
              </h2>
              <p style={{ color: 'var(--mg-text-muted)' }}>
                Every initiative specifies who owns it, how it runs, required resources, failure points, and success metrics.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--mg-border)', color: 'var(--mg-text-muted)' }}>
                    <th className="py-2.5 pr-3 font-semibold">Phase</th>
                    <th className="py-2.5 px-3 font-semibold">What &amp; Why</th>
                    <th className="py-2.5 px-3 font-semibold">How to Execute</th>
                    <th className="py-2.5 px-3 font-semibold">Owner &amp; Resources</th>
                    <th className="py-2.5 px-3 font-semibold">Risk Watchout</th>
                    <th className="py-2.5 pl-3 font-semibold">Outcome KPI</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--mg-border)' }}>
                  {(isQuickMode ? report.roadmap.slice(0, 2) : report.roadmap).map((row, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="py-3.5 pr-3 font-bold whitespace-nowrap" style={{ color: 'var(--mg-primary)' }}>
                        {row.horizon}
                      </td>
                      <td className="py-3.5 px-3 space-y-1">
                        <div className="font-bold">{row.whatToDo}</div>
                        <div style={{ color: 'var(--mg-text-muted)' }}>{row.whyItMatters}</div>
                      </td>
                      <td className="py-3.5 px-3" style={{ color: 'var(--mg-text-muted)' }}>
                        {row.howToExecute}
                      </td>
                      <td className="py-3.5 px-3 space-y-1">
                        <div className="font-semibold">{row.owner}</div>
                        <div style={{ color: 'var(--mg-text-muted)' }}>{row.resourcesRequired}</div>
                      </td>
                      <td className="py-3.5 px-3" style={{ color: 'var(--mg-text-muted)' }}>
                        {row.whatCouldGoWrong}
                      </td>
                      <td className="py-3.5 pl-3 font-semibold" style={{ color: 'var(--mg-secondary)' }}>
                        {row.outcomeMetric}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 8. Performance Measurement & 9. Risks */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
            <div className="lg:col-span-7 mg-card rounded-xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold">8. Performance Measurement &amp; Defensible KPIs</h2>
              <div className="space-y-3">
                {report.performanceMeasurement.map((m, i) => (
                  <div key={i} className="mg-surface-alt rounded-lg p-3.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">{m.kpi}</span>
                      <span className="font-mono font-bold" style={{ color: 'var(--mg-secondary)' }}>
                        {m.suggestedTarget}
                      </span>
                    </div>
                    <p style={{ color: 'var(--mg-text-muted)' }}>How measured: {m.measurementMethod}</p>
                    <p className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                      Assumption: {m.assumption}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 mg-card rounded-xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>9. Risks &amp; Mitigation</span>
              </h2>
              <div className="space-y-3">
                {report.risksAndMitigation.map((r, i) => (
                  <div key={i} className="mg-surface-alt rounded-lg p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{r.risk}</span>
                      <span className="font-mono text-[11px] font-bold">{r.severity}</span>
                    </div>
                    <p style={{ color: 'var(--mg-text-muted)' }}>Mitigation: {r.mitigation}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 10. Final Strategic Takeaway */}
          <section className="mg-surface-alt rounded-xl p-5 flex items-start gap-3 text-xs sm:text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-500" />
            <div className="space-y-1">
              <div className="font-display font-bold">10. Final Strategic Takeaway</div>
              <p className="leading-relaxed">{report.finalTakeaway}</p>
            </div>
          </section>

          {/* Executive Follow-Up & Board Defense Chaining */}
          <section className="mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-accent)' }}>
            <div>
              <h2 className="font-display text-base font-bold flex items-center gap-2">
                <MessageSquarePlus className="w-4 h-4" style={{ color: 'var(--mg-accent)' }} />
                <span>Challenge This Recommendation (Interactive Follow-Ups)</span>
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--mg-text-muted)' }}>
                Test budget cuts, competitor retaliation, underlying assumptions, or boardroom defense directly on this plan.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {FOLLOW_UP_PROMPTS.map((fp) => (
                <button
                  key={fp}
                  type="button"
                  disabled={followUpLoading}
                  onClick={() => handleFollowUp(fp)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium mg-surface-alt border hover:opacity-85 disabled:opacity-50"
                  style={{ borderColor: 'var(--mg-border)' }}
                >
                  {fp}
                </button>
              ))}
            </div>

            {report.followUps.length > 0 && (
              <div className="space-y-3 pt-2">
                {report.followUps.map((fu, idx) => (
                  <div key={idx} className="mg-surface-alt rounded-lg p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold" style={{ color: 'var(--mg-primary)' }}>
                        Q: {fu.question}
                      </span>
                      <span className="font-mono text-[10px]" style={{ color: 'var(--mg-text-muted)' }}>
                        {fu.timestamp} · {fu.mode === 'live' ? 'Live AI' : 'Demo'}
                      </span>
                    </div>
                    <div className="whitespace-pre-line leading-relaxed">{fu.answer}</div>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleFollowUp(followUpInput);
              }}
              className="flex items-center gap-2 pt-1"
            >
              <input
                type="text"
                value={followUpInput}
                onChange={(e) => setFollowUpInput(e.target.value)}
                placeholder="Ask a custom follow-up question about this strategy..."
                className="flex-1 h-10 px-3.5 text-xs mg-input rounded-lg focus:outline-none"
              />
              <button
                type="submit"
                disabled={!followUpInput.trim() || followUpLoading}
                style={{ backgroundColor: 'var(--mg-accent)' }}
                className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50"
              >
                {followUpLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Ask Follow-Up</span>
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};
