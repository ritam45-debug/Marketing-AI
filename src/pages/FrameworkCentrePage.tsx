import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Download,
  FlaskConical,
  FolderOpen,
  GitCompare,
  Loader2,
  Megaphone,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { FrameworkVisualizer } from '../components/FrameworkVisualizer';
import { PageHeader } from '../components/PageHeader';
import { SourcesBar } from '../components/SourcesBar';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  FRAMEWORK_BY_ID,
  FRAMEWORK_CATEGORIES,
  FRAMEWORK_OBJECTIVES,
  MARKETING_FRAMEWORKS,
  searchFrameworks,
} from '../data/marketingFrameworks';
import {
  recommendFrameworksForProblem,
  runMultiFrameworkAnalysis,
} from '../services/frameworkEngine';
import {
  EvidenceTag,
  FrameworkAnalysisContext,
  FrameworkCategoryId,
  FrameworkDefinition,
  FrameworkObjectiveId,
  FrameworkReadiness,
  FrameworkRecommendation,
  SavedFrameworkSession,
} from '../types';

function readinessBadge(r: FrameworkReadiness): { label: string; cls: string } {
  if (r === 'full') {
    return {
      label: 'Full Analysis Ready',
      cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    };
  }
  if (r === 'partial') {
    return {
      label: 'Partial / Estimates Disclosed',
      cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    };
  }
  return {
    label: 'Primary Research Required',
    cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  };
}

function evidenceClass(tag: EvidenceTag): string {
  if (tag === 'Verified') return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
  if (tag === 'Estimated') return 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
  if (tag === 'Assumption') return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300';
  return 'bg-rose-500/15 text-rose-700 dark:text-rose-300';
}

function downloadMarkdownReport(session: SavedFrameworkSession) {
  const lines: string[] = [
    `# MarkeGuard Framework Analysis Report: ${session.title}`,
    `Generated: ${session.createdAt} | Mode: ${session.mode === 'live' ? 'Live Web-Grounded AI' : 'Simulation Demo Mode'}`,
    `Objective: ${session.context.objectiveLabel}`,
    `Subject: ${session.context.companyOrBrand || session.context.productOrService} (${session.context.industry})`,
    `Frameworks Applied: ${session.frameworkNames.join(', ')}`,
    '',
  ];

  if (session.synthesis) {
    lines.push('## Consolidated Multi-Framework Synthesis');
    lines.push(session.synthesis.consolidatedRecommendation);
    lines.push('', '### Cross-Framework Connections');
    session.synthesis.crossFrameworkConnections.forEach((c) => lines.push(`- ${c}`));
    lines.push('', '### Conflicting Conclusions & Trade-Offs');
    session.synthesis.conflictingConclusions.forEach((t) =>
      lines.push(`- **${t.frameworksInvolved}**: ${t.tension} → *Resolution:* ${t.resolution}`)
    );
    lines.push('', '### Unified Action Plan');
    session.synthesis.unifiedPriorityPlan.forEach((p) =>
      lines.push(`- **${p.phase}**: ${p.priorityAction} (KPI: ${p.kpi})`)
    );
    lines.push('');
  }

  for (const a of session.analyses) {
    lines.push(`---`, `## ${a.frameworkName} (${a.categoryName})`);
    lines.push(`Origin: ${a.origin} | Confidence: ${a.dataConfidence}`);
    if (a.scorable && typeof a.strategicScore === 'number') {
      lines.push(`Strategic Score: ${a.strategicScore}/100 (${a.scoreRationale || ''})`);
    }
    lines.push('', `### Executive Summary`, a.executiveSummary);
    lines.push('', `### Framework Application`);
    a.componentApplication.forEach((c) =>
      lines.push(`- **${c.component}** [${c.evidenceTag}]: ${c.assessment} *(Insight: ${c.keyInsight})*`)
    );
    lines.push('', `### Findings & Interpretation`);
    a.findingsAndInterpretation.forEach((f) => lines.push(`- ${f}`));
    lines.push('', `### Gaps & Risks`);
    a.gapsAndRisks.forEach((g) => lines.push(`- ${g}`));
    lines.push('', `### Actionable Recommendations`);
    a.actionableRecommendations.forEach((r) =>
      lines.push(`- [${r.horizon}] **${r.action}** (Owner: ${r.owner} · Impact: ${r.expectedImpact})`)
    );
    lines.push('', `### Relevant KPIs`);
    a.relevantKpis.forEach((k) => lines.push(`- ${k}`));
    lines.push('', `### Limitations & Assumptions`);
    a.limitationsAndAssumptions.forEach((l) => lines.push(`- ${l}`));
    lines.push('');
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `markeguard-framework-report-${session.id}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const FrameworkCentrePage: React.FC = () => {
  const {
    state,
    setActivePage,
    saveFrameworkSession,
    setActiveFrameworkSessionId,
    deleteFrameworkSession,
    frameworkPreset,
    setFrameworkPreset,
    launchConsultingFromFramework,
  } = useWorkspace();

  const activeCompany = state.companyDossier;
  const savedSessions = state.frameworkSessions || [];
  const activeSession =
    savedSessions.find((s) => s.id === state.activeFrameworkSessionId) || null;

  // Workspace view mode
  const [workspaceTab, setWorkspaceTab] = useState<'studio' | 'saved'>('studio');
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Objective
  const [objectiveId, setObjectiveId] = useState<FrameworkObjectiveId>('company');

  // Step 2: Framework selection & Mode A vs Mode B
  const [selectionMode, setSelectionMode] = useState<'user-selected' | 'ai-recommended'>(
    'user-selected'
  );
  const [selectedFrameworkIds, setSelectedFrameworkIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<FrameworkCategoryId | 'ALL'>('ALL');
  const [matchObjectiveOnly, setMatchObjectiveOnly] = useState(false);
  const [inspectedFramework, setInspectedFramework] = useState<FrameworkDefinition | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareDrawer, setShowCompareDrawer] = useState(false);

  // Mode B AI recommendation state
  const [problemInput, setProblemInput] = useState('');
  const [recLoading, setRecLoading] = useState(false);
  const [recResults, setRecResults] = useState<{
    recommendations: FrameworkRecommendation[];
    advisoryNote: string;
    mode: string;
  } | null>(null);

  // Step 3: Context inputs (strictly blank defaults; optional reuse toggle)
  const [reuseActiveDossier, setReuseActiveDossier] = useState(true);
  const [companyOrBrand, setCompanyOrBrand] = useState('');
  const [industry, setIndustry] = useState('');
  const [productOrService, setProductOrService] = useState('');
  const [geographicMarket, setGeographicMarket] = useState('');
  const [businessObjective, setBusinessObjective] = useState('');
  const [targetCustomer, setTargetCustomer] = useState('');
  const [competitors, setCompetitors] = useState('');
  const [availableInfo, setAvailableInfo] = useState('');
  const [uploadedDatasetSummary, setUploadedDatasetSummary] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isFictionalOrNewIdea, setIsFictionalOrNewIdea] = useState(false);

  // Execution state
  const [running, setRunning] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [activeResultTab, setActiveResultTab] = useState<string>('synthesis');

  // Saved comparison state
  const [compareSessionA, setCompareSessionA] = useState<string>('');
  const [compareSessionB, setCompareSessionB] = useState<string>('');
  const [presetSuggestions, setPresetSuggestions] = useState<{
    sourceModuleLabel: string;
    suggestedIds: string[];
  } | null>(null);

  useEffect(() => {
    if (frameworkPreset) {
      setWorkspaceTab('studio');
      if (frameworkPreset.objectiveId) setObjectiveId(frameworkPreset.objectiveId);
      if (frameworkPreset.companyOrBrand) setCompanyOrBrand(frameworkPreset.companyOrBrand);
      if (frameworkPreset.industry) setIndustry(frameworkPreset.industry);
      if (frameworkPreset.productOrService) setProductOrService(frameworkPreset.productOrService);
      if (frameworkPreset.geographicMarket) setGeographicMarket(frameworkPreset.geographicMarket);
      if (frameworkPreset.businessObjective) setBusinessObjective(frameworkPreset.businessObjective);
      if (frameworkPreset.targetCustomer) setTargetCustomer(frameworkPreset.targetCustomer);
      if (frameworkPreset.availableInfo) setAvailableInfo(frameworkPreset.availableInfo);
      if (typeof frameworkPreset.isFictionalOrNewIdea === 'boolean') {
        setIsFictionalOrNewIdea(frameworkPreset.isFictionalOrNewIdea);
      }
      if (frameworkPreset.suggestedFrameworkIds?.length) {
        setPresetSuggestions({
          sourceModuleLabel: frameworkPreset.sourceModuleLabel || 'Connected MarkeGuard Module',
          suggestedIds: frameworkPreset.suggestedFrameworkIds,
        });
        setWizardStep(2);
      } else {
        setWizardStep(1);
      }
      setFrameworkPreset(null);
    }
  }, [frameworkPreset, setFrameworkPreset]);

  const filteredFrameworks = useMemo(() => {
    return searchFrameworks({
      query: searchQuery,
      categoryId: categoryFilter,
      objectiveId: matchObjectiveOnly ? objectiveId : 'ALL',
    });
  }, [searchQuery, categoryFilter, matchObjectiveOnly, objectiveId]);

  const selectedFrameworks = useMemo(
    () =>
      selectedFrameworkIds
        .map((id) => FRAMEWORK_BY_ID[id])
        .filter((f): f is FrameworkDefinition => Boolean(f)),
    [selectedFrameworkIds]
  );

  const comparedFrameworks = useMemo(
    () =>
      compareIds
        .map((id) => FRAMEWORK_BY_ID[id])
        .filter((f): f is FrameworkDefinition => Boolean(f)),
    [compareIds]
  );

  const selectedObjectiveObj =
    FRAMEWORK_OBJECTIVES.find((o) => o.id === objectiveId) || FRAMEWORK_OBJECTIVES[0];

  const toggleFrameworkSelection = (id: string) => {
    setSelectedFrameworkIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleCompareSelection = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const buildAnalysisContext = (): FrameworkAnalysisContext => {
    const useDossier = reuseActiveDossier && activeCompany && !isFictionalOrNewIdea;
    return {
      objectiveId,
      objectiveLabel: selectedObjectiveObj.label,
      companyOrBrand:
        companyOrBrand.trim() ||
        (useDossier ? activeCompany.companyName : '') ||
        productOrService.trim(),
      industry:
        industry.trim() ||
        (useDossier ? activeCompany.industry : '') ||
        state.industrySizing?.industryName ||
        '',
      productOrService:
        productOrService.trim() ||
        (useDossier ? activeCompany.overview.productPortfolio.slice(0, 3).join(', ') : ''),
      geographicMarket:
        geographicMarket.trim() ||
        (useDossier ? activeCompany.overview.geographicPresence : '') ||
        state.industrySizing?.region ||
        '',
      businessObjective: businessObjective.trim() || problemInput.trim(),
      targetCustomer:
        targetCustomer.trim() || (useDossier ? activeCompany.overview.targetAudience : ''),
      competitors:
        competitors.trim() ||
        (useDossier
          ? activeCompany.competitorMatrix.map((c) => c.competitor).join(', ')
          : ''),
      availableInfo: availableInfo.trim(),
      uploadedDatasetSummary: uploadedDatasetSummary.trim(),
      isFictionalOrNewIdea,
      selectionMode,
    };
  };

  const handleRecommendFrameworks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemInput.trim() || recLoading) return;
    setRecLoading(true);
    const ctx = buildAnalysisContext();
    const res = await recommendFrameworksForProblem({
      problemStatement: problemInput.trim(),
      objectiveId,
      context: ctx,
      companyDossier: reuseActiveDossier ? activeCompany : null,
    });
    setRecResults(res);
    setRecLoading(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setUploadedDatasetSummary(text.slice(0, 4000));
    };
    reader.readAsText(file);
  };

  const handleStartAnalysis = async () => {
    if (selectedFrameworks.length === 0 || running) return;
    setRunning(true);
    const ctx = buildAnalysisContext();
    const res = await runMultiFrameworkAnalysis({
      frameworks: selectedFrameworks,
      context: ctx,
      companyDossier: reuseActiveDossier && !isFictionalOrNewIdea ? activeCompany : null,
      sizing: state.industrySizing,
      pricing: state.sharePlcPricing,
      campaign: state.campaignBlueprint,
      onProgress: (done, total, name) => {
        setProgressText(`Analyzing (${Math.min(done + 1, total)}/${total}): ${name}`);
      },
    });

    const newSession: SavedFrameworkSession = {
      id: `fw-${Date.now()}`,
      title: `${ctx.companyOrBrand || ctx.productOrService || 'Custom Subject'} — ${selectedFrameworks
        .map((f) => f.name)
        .slice(0, 2)
        .join(' + ')}${selectedFrameworks.length > 2 ? ` (+${selectedFrameworks.length - 2})` : ''}`,
      createdAt: new Date().toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      mode: res.mode,
      sources: res.sources,
      context: ctx,
      frameworkIds: selectedFrameworks.map((f) => f.id),
      frameworkNames: selectedFrameworks.map((f) => f.name),
      analyses: res.analyses,
      synthesis: res.synthesis,
    };

    saveFrameworkSession(newSession);
    setActiveResultTab(res.synthesis ? 'synthesis' : res.analyses[0]?.frameworkId || '');
    setRunning(false);
    setProgressText('');
  };

  const effectiveCtx = buildAnalysisContext();
  const missingInfoList: string[] = [];
  if (!effectiveCtx.companyOrBrand && !effectiveCtx.productOrService) {
    missingInfoList.push('Company, brand, or product idea name');
  }
  if (!effectiveCtx.industry) missingInfoList.push('Industry or market category');
  if (!effectiveCtx.businessObjective) missingInfoList.push('Specific business objective or decision question');
  const primaryResearchCount = selectedFrameworks.filter(
    (f) => f.readiness === 'primary-research'
  ).length;
  if (primaryResearchCount > 0 && !uploadedDatasetSummary.trim()) {
    missingInfoList.push(
      `Primary survey/test dataset for ${primaryResearchCount} selected framework(s) — will run Preliminary Qualitative Framing + Research Protocol instead of inventing numbers`
    );
  }

  const sessionA = savedSessions.find((s) => s.id === compareSessionA);
  const sessionB = savedSessions.find((s) => s.id === compareSessionB);

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Marketing Framework & Analysis Centre' }]}
        title="Marketing Framework & Analysis Centre"
        subtitle={`Select from ${MARKETING_FRAMEWORKS.length} operationalized frameworks across 20 disciplines—or ask AI to recommend and confirm a combination—to generate evidence-backed consulting, visual diagrams, and multi-framework synthesis.`}
        rightSlot={
          <div className="flex items-center gap-1 p-1 mg-card rounded-lg">
            <button
              type="button"
              onClick={() => setWorkspaceTab('studio')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                workspaceTab === 'studio' ? 'text-white' : ''
              }`}
              style={
                workspaceTab === 'studio' ? { backgroundColor: 'var(--mg-primary)' } : undefined
              }
            >
              Framework Studio
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceTab('saved')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                workspaceTab === 'saved' ? 'text-white' : ''
              }`}
              style={
                workspaceTab === 'saved' ? { backgroundColor: 'var(--mg-primary)' } : undefined
              }
            >
              Saved Library ({savedSessions.length})
            </button>
          </div>
        }
      />

      {workspaceTab === 'studio' && (
        <div className="space-y-6">
          {/* 4-Step Progress Navigation */}
          <nav
            aria-label="Analysis setup steps"
            className="mg-card rounded-xl p-3 grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs"
          >
            {(
              [
                { step: 1, label: '1. Analysis Objective' },
                { step: 2, label: `2. Select Framework(s) (${selectedFrameworkIds.length})` },
                { step: 3, label: '3. Context & Inputs' },
                { step: 4, label: '4. Confirm & Run' },
              ] as const
            ).map((st) => {
              const isCurrent = wizardStep === st.step;
              const canJump =
                st.step === 1 ||
                st.step === 2 ||
                (st.step >= 3 && selectedFrameworkIds.length > 0);
              return (
                <button
                  key={st.step}
                  type="button"
                  disabled={!canJump}
                  onClick={() => setWizardStep(st.step)}
                  className={`h-10 px-3 rounded-lg font-semibold text-left flex items-center justify-between transition-colors disabled:opacity-45 ${
                    isCurrent ? 'text-white' : 'mg-surface-alt hover:opacity-85'
                  }`}
                  style={isCurrent ? { backgroundColor: 'var(--mg-primary)' } : undefined}
                >
                  <span className="truncate">{st.label}</span>
                  {st.step < wizardStep && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </nav>

          {/* ============================================================== */}
          {/* STEP 1: WHAT WOULD YOU LIKE TO ANALYSE?                         */}
          {/* ============================================================== */}
          {wizardStep === 1 && (
            <section className="mg-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold">
                    What would you like to analyse?
                  </h2>
                  <p className="text-xs mt-1" style={{ color: 'var(--mg-text-muted)' }}>
                    Choose your business objective first. On the next step, you will select or confirm
                    the exact analytical framework(s) to apply.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  style={{ backgroundColor: 'var(--mg-primary)' }}
                  className="inline-flex items-center gap-2 h-10 px-5 text-xs font-semibold text-white rounded-lg hover:opacity-95 whitespace-nowrap"
                >
                  <span>Next: Choose Framework(s)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {FRAMEWORK_OBJECTIVES.map((obj) => {
                  const active = objectiveId === obj.id;
                  return (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => {
                        setObjectiveId(obj.id);
                        if (obj.id === 'new-product') setIsFictionalOrNewIdea(true);
                      }}
                      className={`text-left rounded-xl p-4 border transition-all space-y-1.5 ${
                        active ? 'ring-2' : 'mg-surface-alt hover:opacity-90'
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--mg-surface-alt)',
                              borderColor: 'var(--mg-primary)',
                            }
                          : { borderColor: 'var(--mg-border)' }
                      }
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold">{obj.label}</span>
                        {active && (
                          <CheckCircle2
                            className="w-4 h-4 shrink-0"
                            style={{ color: 'var(--mg-primary)' }}
                          />
                        )}
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                        {obj.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  style={{ backgroundColor: 'var(--mg-primary)' }}
                  className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold text-white rounded-lg hover:opacity-95"
                >
                  <span>Continue to Framework Library</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* STEP 2: FRAMEWORK SELECTION (USER-SELECTED OR AI-RECOMMENDED)   */}
          {/* ============================================================== */}
          {wizardStep === 2 && (
            <section className="space-y-5">
              <div className="mg-card rounded-2xl p-6 space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--mg-border)' }}>
                  <div>
                    <h2 className="font-display text-xl font-bold">
                      Which framework would you like to use for this analysis?
                    </h2>
                    <p className="text-xs mt-1" style={{ color: 'var(--mg-text-muted)' }}>
                      Objective: <strong>{selectedObjectiveObj.label}</strong> · Select one or multiple
                      frameworks directly, or ask AI for tailored recommendations to confirm.
                    </p>
                  </div>

                  {/* Mode A vs Mode B Segmented Toggle */}
                  <div className="flex items-center gap-1 p-1 mg-surface-alt rounded-lg shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectionMode('user-selected')}
                      className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        selectionMode === 'user-selected' ? 'mg-card shadow-xs' : ''
                      }`}
                    >
                      Mode A: Browse &amp; Select
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectionMode('ai-recommended')}
                      className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        selectionMode === 'ai-recommended' ? 'mg-card shadow-xs' : ''
                      }`}
                    >
                      Mode B: AI Recommendation
                    </button>
                  </div>
                </div>

                {/* Optional Cross-Module Suggested Frameworks (User Confirms Explicit Choice) */}
                {presetSuggestions && presetSuggestions.suggestedIds.length > 0 && (
                  <div className="mg-card rounded-xl p-4 border space-y-2.5 text-xs" style={{ borderColor: 'var(--mg-secondary)' }}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">
                        Suggested from {presetSuggestions.sourceModuleLabel} (Click to Add or Ignore)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedFrameworkIds((prev) =>
                              Array.from(new Set([...prev, ...presetSuggestions.suggestedIds.filter((id) => Boolean(FRAMEWORK_BY_ID[id]))]))
                            )
                          }
                          className="px-2.5 py-1 rounded text-[11px] font-semibold text-white"
                          style={{ backgroundColor: 'var(--mg-secondary)' }}
                        >
                          Confirm Suggested Set
                        </button>
                        <button
                          type="button"
                          onClick={() => setPresetSuggestions(null)}
                          className="text-[11px] hover:underline"
                          style={{ color: 'var(--mg-text-muted)' }}
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {presetSuggestions.suggestedIds
                        .map((id) => FRAMEWORK_BY_ID[id])
                        .filter((f): f is FrameworkDefinition => Boolean(f))
                        .map((fw) => {
                          const picked = selectedFrameworkIds.includes(fw.id);
                          return (
                            <button
                              key={fw.id}
                              type="button"
                              onClick={() => toggleFrameworkSelection(fw.id)}
                              className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold ${
                                picked ? 'text-white border-transparent' : 'mg-surface-alt'
                              }`}
                              style={picked ? { backgroundColor: 'var(--mg-primary)' } : { borderColor: 'var(--mg-border)' }}
                            >
                              {picked ? '✓ ' : '+ '}
                              {fw.name}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Selected Frameworks Queue Tray */}
                <div className="mg-surface-alt rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs font-bold">
                      Selected Frameworks ({selectedFrameworks.length}) — MarkeGuard strictly applies your chosen selection
                    </div>
                    {selectedFrameworks.length === 0 ? (
                      <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                        Pick at least one framework below before proceeding to Context &amp; Analysis.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedFrameworks.map((fw) => (
                          <button
                            key={fw.id}
                            type="button"
                            onClick={() => toggleFrameworkSelection(fw.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-white"
                            style={{ backgroundColor: 'var(--mg-primary)' }}
                          >
                            <span>{fw.name}</span>
                            <X className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {compareIds.length >= 2 && (
                      <button
                        type="button"
                        onClick={() => setShowCompareDrawer((v) => !v)}
                        className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold mg-card rounded-lg"
                      >
                        <GitCompare className="w-3.5 h-3.5" style={{ color: 'var(--mg-secondary)' }} />
                        <span>Compare ({compareIds.length})</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={selectedFrameworks.length === 0}
                      onClick={() => setWizardStep(3)}
                      style={{ backgroundColor: 'var(--mg-primary)' }}
                      className="inline-flex items-center gap-1.5 h-10 px-5 text-xs font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-45 whitespace-nowrap"
                    >
                      <span>Next: Context &amp; Inputs</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Compare Drawer when 2-3 frameworks selected for comparison */}
                {showCompareDrawer && comparedFrameworks.length >= 2 && (
                  <div className="mg-card rounded-xl p-5 space-y-3 border" style={{ borderColor: 'var(--mg-secondary)' }}>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold flex items-center gap-2">
                        <GitCompare className="w-4 h-4" style={{ color: 'var(--mg-secondary)' }} />
                        <span>Side-by-Side Framework Comparison</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowCompareDrawer(false)}
                        className="text-xs font-semibold hover:underline"
                      >
                        Close Comparison
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border-collapse">
                        <thead>
                          <tr className="border-b" style={{ borderColor: 'var(--mg-border)' }}>
                            <th className="text-left py-2 pr-3 font-bold">Attribute</th>
                            {comparedFrameworks.map((f) => (
                              <th key={f.id} className="text-left py-2 px-3 font-bold">
                                {f.name}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y" style={{ borderColor: 'var(--mg-border)' }}>
                          <tr>
                            <td className="py-2 pr-3 font-semibold">Category &amp; Origin</td>
                            {comparedFrameworks.map((f) => (
                              <td key={f.id} className="py-2 px-3" style={{ color: 'var(--mg-text-muted)' }}>
                                {f.categoryName} · {f.origin}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2 pr-3 font-semibold">Purpose</td>
                            {comparedFrameworks.map((f) => (
                              <td key={f.id} className="py-2 px-3">{f.purpose}</td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2 pr-3 font-semibold">Key Components</td>
                            {comparedFrameworks.map((f) => (
                              <td key={f.id} className="py-2 px-3">{f.components.join(', ')}</td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2 pr-3 font-semibold">Required Information</td>
                            {comparedFrameworks.map((f) => (
                              <td key={f.id} className="py-2 px-3">{f.requiredInformation.join('; ')}</td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2 pr-3 font-semibold">Limitations</td>
                            {comparedFrameworks.map((f) => (
                              <td key={f.id} className="py-2 px-3" style={{ color: 'var(--mg-text-muted)' }}>
                                {f.analyticalLimitations}
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* MODE A: SEARCHABLE CATEGORIZED LIBRARY */}
                {selectionMode === 'user-selected' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                      <div className="md:col-span-5 relative">
                        <Search
                          className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                          style={{ color: 'var(--mg-text-muted)' }}
                        />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={`Search all ${MARKETING_FRAMEWORKS.length} frameworks (e.g. SWOT, CBBE, Van Westendorp, MEDDIC)...`}
                          className="w-full h-10 pl-9 pr-3 mg-input rounded-lg focus:outline-none"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <select
                          value={categoryFilter}
                          onChange={(e) =>
                            setCategoryFilter(e.target.value as FrameworkCategoryId | 'ALL')
                          }
                          className="w-full h-10 px-3 mg-input rounded-lg focus:outline-none"
                        >
                          <option value="ALL">
                            All 20 Categories ({MARKETING_FRAMEWORKS.length} Frameworks)
                          </option>
                          {FRAMEWORK_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.id}. {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <label className="md:col-span-3 flex items-center gap-2 px-3 h-10 mg-surface-alt rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matchObjectiveOnly}
                          onChange={(e) => setMatchObjectiveOnly(e.target.checked)}
                        />
                        <span className="truncate font-medium">
                          Match "{selectedObjectiveObj.label}"
                        </span>
                      </label>
                    </div>

                    {/* Quick Category Pill-Free Filter Tabs */}
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setCategoryFilter('ALL')}
                        className={`px-2.5 py-1 rounded-md border transition-colors ${
                          categoryFilter === 'ALL' ? 'text-white font-semibold border-transparent' : 'mg-surface-alt'
                        }`}
                        style={
                          categoryFilter === 'ALL'
                            ? { backgroundColor: 'var(--mg-primary)' }
                            : undefined
                        }
                      >
                        All ({MARKETING_FRAMEWORKS.length})
                      </button>
                      {FRAMEWORK_CATEGORIES.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCategoryFilter(c.id)}
                          className={`px-2.5 py-1 rounded-md border transition-colors ${
                            categoryFilter === c.id ? 'text-white font-semibold border-transparent' : 'mg-surface-alt'
                          }`}
                          style={
                            categoryFilter === c.id
                              ? { backgroundColor: 'var(--mg-primary)' }
                              : undefined
                          }
                        >
                          {c.id}. {c.shortName}
                        </button>
                      ))}
                    </div>

                    {/* Grid + Optional Inspection Panel */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      <div
                        className={`${
                          inspectedFramework ? 'lg:col-span-7' : 'lg:col-span-12'
                        } grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-1`}
                      >
                        {filteredFrameworks.map((fw) => {
                          const isSelected = selectedFrameworkIds.includes(fw.id);
                          const isComparing = compareIds.includes(fw.id);
                          const badge = readinessBadge(fw.readiness);
                          return (
                            <div
                              key={fw.id}
                              className={`rounded-xl p-4 border space-y-2.5 text-xs transition-colors ${
                                isSelected ? 'mg-surface-alt ring-2' : 'mg-card'
                              }`}
                              style={
                                isSelected
                                  ? { borderColor: 'var(--mg-primary)' }
                                  : { borderColor: 'var(--mg-border)' }
                              }
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-0.5 min-w-0">
                                  <div className="text-[11px] truncate" style={{ color: 'var(--mg-text-muted)' }}>
                                    {fw.categoryId}. {fw.categoryName}
                                  </div>
                                  <h3 className="font-display text-sm font-bold leading-snug">
                                    {fw.name}
                                  </h3>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-medium shrink-0 ${badge.cls}`}>
                                  {badge.label}
                                </span>
                              </div>

                              <p className="leading-relaxed line-clamp-2" style={{ color: 'var(--mg-text-muted)' }}>
                                {fw.purpose}
                              </p>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => toggleFrameworkSelection(fw.id)}
                                    className={`inline-flex items-center gap-1 h-8 px-3 rounded-md font-semibold transition-colors ${
                                      isSelected ? 'text-white' : 'mg-surface-alt hover:opacity-85'
                                    }`}
                                    style={
                                      isSelected
                                        ? { backgroundColor: 'var(--mg-primary)' }
                                        : undefined
                                    }
                                  >
                                    {isSelected ? (
                                      <>
                                        <Check className="w-3.5 h-3.5" />
                                        <span>Selected</span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Select</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => toggleCompareSelection(fw.id)}
                                    className={`h-8 px-2.5 rounded-md border text-[11px] font-medium ${
                                      isComparing ? 'font-bold' : ''
                                    }`}
                                    style={
                                      isComparing
                                        ? { borderColor: 'var(--mg-secondary)', color: 'var(--mg-secondary)' }
                                        : { borderColor: 'var(--mg-border)' }
                                    }
                                  >
                                    {isComparing ? 'Comparing' : 'Compare'}
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => setInspectedFramework(fw)}
                                  className="text-[11px] font-semibold hover:underline"
                                  style={{ color: 'var(--mg-primary)' }}
                                >
                                  Inspect Guide
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {filteredFrameworks.length === 0 && (
                          <div className="md:col-span-2 p-8 text-center mg-surface-alt rounded-xl text-xs space-y-2">
                            <p className="font-semibold">No frameworks matched your filter.</p>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery('');
                                setCategoryFilter('ALL');
                                setMatchObjectiveOnly(false);
                              }}
                              className="font-semibold hover:underline"
                              style={{ color: 'var(--mg-primary)' }}
                            >
                              Reset Filters
                            </button>
                          </div>
                        )}
                      </div>

                      {inspectedFramework && (
                        <aside className="lg:col-span-5 mg-surface-alt rounded-xl p-5 space-y-3.5 text-xs sticky top-20">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                                {inspectedFramework.categoryName}
                              </div>
                              <h3 className="font-display text-lg font-bold">
                                {inspectedFramework.name}
                              </h3>
                              <div className="text-[11px] mt-0.5" style={{ color: 'var(--mg-text-muted)' }}>
                                Origin: {inspectedFramework.origin}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setInspectedFramework(null)}
                              className="p-1 rounded hover:bg-black/10"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <p className="leading-relaxed">{inspectedFramework.purpose}</p>

                          <div>
                            <div className="font-bold mb-1">Key Analytical Components</div>
                            <ul className="list-disc pl-4 space-y-0.5" style={{ color: 'var(--mg-text-muted)' }}>
                              {inspectedFramework.components.map((c) => (
                                <li key={c}>{c}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <div className="font-bold mb-1">Useful Business Situations</div>
                            <p style={{ color: 'var(--mg-text-muted)' }}>
                              {inspectedFramework.usefulSituations.join(' · ')}
                            </p>
                          </div>

                          <div>
                            <div className="font-bold mb-1">Required Information</div>
                            <p style={{ color: 'var(--mg-text-muted)' }}>
                              {inspectedFramework.requiredInformation.join('; ')}
                            </p>
                          </div>

                          <div>
                            <div className="font-bold mb-1">Analytical Limitations</div>
                            <p style={{ color: 'var(--mg-text-muted)' }}>
                              {inspectedFramework.analyticalLimitations}
                            </p>
                          </div>

                          <div className="mg-card rounded-lg p-3">
                            <div className="font-bold mb-0.5">Example Application</div>
                            <p style={{ color: 'var(--mg-text-muted)' }}>
                              {inspectedFramework.exampleApplication}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleFrameworkSelection(inspectedFramework.id)}
                            style={{ backgroundColor: 'var(--mg-primary)' }}
                            className="w-full h-10 text-xs font-semibold text-white rounded-lg hover:opacity-95"
                          >
                            {selectedFrameworkIds.includes(inspectedFramework.id)
                              ? 'Remove from Analysis Selection'
                              : `Add "${inspectedFramework.name}" to Selection`}
                          </button>
                        </aside>
                      )}
                    </div>
                  </div>
                )}

                {/* MODE B: AI FRAMEWORK RECOMMENDATION MODE */}
                {selectionMode === 'ai-recommended' && (
                  <div className="space-y-5">
                    <form onSubmit={handleRecommendFrameworks} className="space-y-3 text-xs">
                      <label className="block space-y-1.5">
                        <span className="font-bold">
                          Describe your business problem, brand challenge, or decision question
                        </span>
                        <textarea
                          rows={3}
                          value={problemInput}
                          onChange={(e) => setProblemInput(e.target.value)}
                          placeholder='e.g., "I want to understand why my premium skincare brand is losing repeat customers after Month 2, and evaluate whether our $48 pricing is blocking growth."'
                          className="w-full p-3.5 mg-input rounded-lg leading-relaxed focus:outline-none"
                        />
                      </label>
                      <div className="flex items-center justify-between gap-3">
                        <span style={{ color: 'var(--mg-text-muted)' }}>
                          MarkeGuard recommends candidate frameworks with rationale and asks for your
                          explicit confirmation before any analysis starts.
                        </span>
                        <button
                          type="submit"
                          disabled={!problemInput.trim() || recLoading}
                          style={{ backgroundColor: 'var(--mg-secondary)' }}
                          className="inline-flex items-center gap-2 h-10 px-5 text-xs font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
                        >
                          {recLoading ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Evaluating Frameworks...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Recommend Suitable Frameworks</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>

                    {recResults && (
                      <div className="space-y-4">
                        <div className="mg-surface-alt rounded-xl p-4 text-xs space-y-1">
                          <div className="font-bold">
                            Consultant Recommendation Note (Optional — You Control Final Selection)
                          </div>
                          <p style={{ color: 'var(--mg-text-muted)' }}>{recResults.advisoryNote}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          {recResults.recommendations.map((rec) => {
                            const isChecked = selectedFrameworkIds.includes(rec.frameworkId);
                            return (
                              <div
                                key={rec.frameworkId}
                                className={`rounded-xl p-4 border space-y-2 text-xs ${
                                  isChecked ? 'mg-surface-alt ring-2' : 'mg-card'
                                }`}
                                style={
                                  isChecked
                                    ? { borderColor: 'var(--mg-primary)' }
                                    : { borderColor: 'var(--mg-border)' }
                                }
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                                      {rec.categoryName}
                                    </div>
                                    <h4 className="font-display text-sm font-bold">
                                      {rec.frameworkName}
                                    </h4>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => toggleFrameworkSelection(rec.frameworkId)}
                                    className={`px-3 py-1 rounded-md text-xs font-semibold ${
                                      isChecked ? 'text-white' : 'mg-surface-alt'
                                    }`}
                                    style={
                                      isChecked
                                        ? { backgroundColor: 'var(--mg-primary)' }
                                        : undefined
                                    }
                                  >
                                    {isChecked ? 'Confirmed' : 'Select'}
                                  </button>
                                </div>
                                <div className="space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                                  <p><strong style={{ color: 'var(--mg-text)' }}>Why Relevant:</strong> {rec.whyRelevant}</p>
                                  <p><strong style={{ color: 'var(--mg-text)' }}>What It Reveals:</strong> {rec.whatItReveals}</p>
                                  <p><strong style={{ color: 'var(--mg-text)' }}>Required Info:</strong> {rec.requiredInfo}</p>
                                  <p><strong style={{ color: 'var(--mg-text)' }}>Decisions Supported:</strong> {rec.decisionsSupported}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              const ids = recResults.recommendations.map((r) => r.frameworkId);
                              setSelectedFrameworkIds((prev) =>
                                Array.from(new Set([...prev, ...ids]))
                              );
                            }}
                            className="h-9 px-4 text-xs font-semibold mg-surface-alt rounded-lg hover:opacity-85"
                          >
                            Confirm All {recResults.recommendations.length} Recommended Frameworks
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectionMode('user-selected')}
                            className="text-xs font-semibold hover:underline"
                            style={{ color: 'var(--mg-primary)' }}
                          >
                            Switch to Full Library to Add/Swap Any Other Framework →
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold mg-card rounded-lg"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Objective</span>
                </button>
                <button
                  type="button"
                  disabled={selectedFrameworks.length === 0}
                  onClick={() => setWizardStep(3)}
                  style={{ backgroundColor: 'var(--mg-primary)' }}
                  className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-45"
                >
                  <span>Next: Company &amp; Analysis Context</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* STEP 3: COMPANY & ANALYSIS CONTEXT                             */}
          {/* ============================================================== */}
          {wizardStep === 3 && (
            <section className="mg-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--mg-border)' }}>
                <div>
                  <h2 className="font-display text-xl font-bold">
                    Company, Product &amp; Research Context
                  </h2>
                  <p className="text-xs mt-1" style={{ color: 'var(--mg-text-muted)' }}>
                    Provide context or let MarkeGuard automatically reuse your loaded Company 360°,
                    Market Sizing, Pricing, and Campaign profiles.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 px-3 py-2 mg-surface-alt rounded-lg text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFictionalOrNewIdea}
                    onChange={(e) => setIsFictionalOrNewIdea(e.target.checked)}
                  />
                  <span className="font-semibold">Fictional / New Product Idea</span>
                </label>
              </div>

              {/* Active MarkeGuard Profile Reuse Banner */}
              {activeCompany && !isFictionalOrNewIdea && (
                <div className="mg-surface-alt rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold flex items-center gap-2">
                      <Building2 className="w-4 h-4" style={{ color: 'var(--mg-primary)' }} />
                      <span>
                        Reusing Active MarkeGuard Profile: {activeCompany.companyName} ({activeCompany.industry})
                      </span>
                    </div>
                    <p style={{ color: 'var(--mg-text-muted)' }}>
                      Portfolio, target segments, pricing, competitors, and any existing Market
                      Sizing / Campaign blueprints are automatically supplied—leave matching boxes
                      blank unless overriding.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 font-semibold shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reuseActiveDossier}
                      onChange={(e) => setReuseActiveDossier(e.target.checked)}
                    />
                    <span>Include Automatically</span>
                  </label>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <label className="space-y-1.5">
                  <span className="font-bold block">Company / Brand Name</span>
                  <input
                    type="text"
                    value={companyOrBrand}
                    onChange={(e) => setCompanyOrBrand(e.target.value)}
                    placeholder={
                      activeCompany && reuseActiveDossier && !isFictionalOrNewIdea
                        ? `Using: ${activeCompany.companyName} (or override)`
                        : 'e.g., Zomato, Boat, or your fictional startup brand...'
                    }
                    className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-bold block">Industry or Category</span>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder={
                      activeCompany && reuseActiveDossier && !isFictionalOrNewIdea
                        ? `Using: ${activeCompany.industry}`
                        : 'e.g., Clean Beauty D2C, B2B FinTech SaaS, Quick Commerce...'
                    }
                    className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-bold block">Product / Service Focus</span>
                  <input
                    type="text"
                    value={productOrService}
                    onChange={(e) => setProductOrService(e.target.value)}
                    placeholder="e.g., Ceramic refillable electrolyte pods, AI treasury suite..."
                    className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-bold block">Geographic Market</span>
                  <input
                    type="text"
                    value={geographicMarket}
                    onChange={(e) => setGeographicMarket(e.target.value)}
                    placeholder="e.g., India Tier-1 & Tier-2, North America, Southeast Asia..."
                    className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-bold block">Target Customer Segment</span>
                  <input
                    type="text"
                    value={targetCustomer}
                    onChange={(e) => setTargetCustomer(e.target.value)}
                    placeholder="e.g., Urban Gen-Z skincare buyers, Mid-market SaaS CFOs..."
                    className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-bold block">Competitors (if applicable)</span>
                  <input
                    type="text"
                    value={competitors}
                    onChange={(e) => setCompetitors(e.target.value)}
                    placeholder="e.g., Minimalist, The Ordinary, Dot & Key..."
                    className="w-full h-10 px-3.5 mg-input rounded-lg focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1.5">
                  <span className="font-bold block">Specific Business Objective / Decision Question</span>
                  <textarea
                    rows={3}
                    value={businessObjective}
                    onChange={(e) => setBusinessObjective(e.target.value)}
                    placeholder="What specific decision should these frameworks unlock? e.g., Whether to raise price by 15% or launch a starter pack before retail expansion..."
                    className="w-full p-3 mg-input rounded-lg leading-relaxed focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-bold block">Available Company Context / Facts (Optional)</span>
                  <textarea
                    rows={3}
                    value={availableInfo}
                    onChange={(e) => setAvailableInfo(e.target.value)}
                    placeholder="Paste known price points, conversion rates, channel split, margins, or customer feedback..."
                    className="w-full p-3 mg-input rounded-lg leading-relaxed focus:outline-none"
                  />
                </label>
              </div>

              {/* Dataset / Report Upload */}
              <div className="mg-surface-alt rounded-xl p-4 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold">Upload Report, Survey Data, or CSV Excerpt (Optional)</div>
                    <p style={{ color: 'var(--mg-text-muted)' }}>
                      Supports .csv, .txt, .json, or .md files—processed strictly in-browser.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 h-9 px-3.5 mg-card rounded-lg font-semibold cursor-pointer hover:opacity-85">
                    <Upload className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
                    <span>{uploadedFileName || 'Choose File'}</span>
                    <input
                      type="file"
                      accept=".csv,.txt,.json,.md"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {uploadedDatasetSummary && (
                  <textarea
                    rows={2}
                    value={uploadedDatasetSummary}
                    onChange={(e) => setUploadedDatasetSummary(e.target.value)}
                    className="w-full p-2.5 mg-input rounded-lg font-mono text-[11px]"
                  />
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold mg-card rounded-lg"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Frameworks</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWizardStep(4)}
                  style={{ backgroundColor: 'var(--mg-primary)' }}
                  className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold text-white rounded-lg hover:opacity-95"
                >
                  <span>Review Confirmation &amp; Start</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* STEP 4: PRE-ANALYSIS CONFIRMATION GATE                         */}
          {/* ============================================================== */}
          {wizardStep === 4 && (
            <section className="mg-card rounded-2xl p-6 space-y-5">
              <div className="border-b pb-4" style={{ borderColor: 'var(--mg-border)' }}>
                <h2 className="font-display text-xl font-bold">
                  Confirm Analysis Scope Before Execution
                </h2>
                <p className="text-xs mt-1" style={{ color: 'var(--mg-text-muted)' }}>
                  Verify your selected framework(s), context inputs, missing information, and
                  required assumptions before MarkeGuard runs the analysis.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="mg-surface-alt rounded-xl p-4 space-y-2">
                  <div className="font-bold">Selected Framework(s) ({selectedFrameworks.length})</div>
                  <div className="space-y-1.5">
                    {selectedFrameworks.map((f) => {
                      const b = readinessBadge(f.readiness);
                      return (
                        <div key={f.id} className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{f.name}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${b.cls}`}>
                            {b.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="pt-1 text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                    Selection Mode:{' '}
                    <strong>
                      {selectionMode === 'user-selected'
                        ? 'Mode A (User-Selected)'
                        : 'Mode B (AI-Recommended & Confirmed)'}
                    </strong>
                  </div>
                </div>

                <div className="mg-surface-alt rounded-xl p-4 space-y-1.5">
                  <div className="font-bold">Subject &amp; Available Information</div>
                  <p>
                    <strong>Subject:</strong>{' '}
                    {effectiveCtx.companyOrBrand || effectiveCtx.productOrService || 'Not yet entered'}
                    {isFictionalOrNewIdea ? ' (Fictional / New Idea)' : ''}
                  </p>
                  <p>
                    <strong>Analysis Objective:</strong> {effectiveCtx.objectiveLabel}
                    {effectiveCtx.businessObjective ? ` — ${effectiveCtx.businessObjective}` : ''}
                  </p>
                  <p>
                    <strong>Industry &amp; Region:</strong>{' '}
                    {effectiveCtx.industry || 'Not specified'} ·{' '}
                    {effectiveCtx.geographicMarket || 'General Market'}
                  </p>
                  <p>
                    <strong>Connected Modules:</strong>{' '}
                    {[
                      reuseActiveDossier && activeCompany && !isFictionalOrNewIdea
                        ? `Company 360° (${activeCompany.companyName})`
                        : null,
                      state.industrySizing ? 'Industry Sizing' : null,
                      state.sharePlcPricing ? 'Share/PLC/Pricing' : null,
                      state.campaignBlueprint ? 'Campaign Studio' : null,
                      uploadedDatasetSummary ? `Uploaded Dataset (${uploadedFileName || 'text'})` : null,
                    ]
                      .filter(Boolean)
                      .join(', ') || 'Direct brief inputs only'}
                  </p>
                </div>

                <div className="mg-surface-alt rounded-xl p-4 space-y-1.5 md:col-span-2">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" style={{ color: 'var(--mg-warning)' }} />
                    <span>Missing Information &amp; Assumptions Required</span>
                  </div>
                  {missingInfoList.length === 0 ? (
                    <p style={{ color: 'var(--mg-text-muted)' }}>
                      Core business context is ready. Any non-public financial or competitor metrics
                      will be explicitly labeled as Estimated or Assumption rather than fabricated.
                    </p>
                  ) : (
                    <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                      {missingInfoList.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setWizardStep(3)}
                  className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold mg-card rounded-lg"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Adjust Context</span>
                </button>

                <button
                  type="button"
                  disabled={running || selectedFrameworks.length === 0}
                  onClick={handleStartAnalysis}
                  style={{ backgroundColor: 'var(--mg-primary)' }}
                  className="inline-flex items-center gap-2 h-11 px-7 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50"
                >
                  {running ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{progressText || 'Running Framework Analysis...'}</span>
                    </>
                  ) : (
                    <>
                      <FlaskConical className="w-4 h-4" />
                      <span>
                        Start Analysis ({selectedFrameworks.length}{' '}
                        {selectedFrameworks.length === 1 ? 'Framework' : 'Frameworks'})
                      </span>
                    </>
                  )}
                </button>
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* COMPLETED ANALYSIS RESULTS VIEWPORT                            */}
          {/* ============================================================== */}
          {activeSession && !running && (
            <section className="space-y-6 pt-4 border-t" style={{ borderColor: 'var(--mg-border)' }}>
              <div className="mg-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold" style={{ color: 'var(--mg-primary)' }}>
                      Completed Analysis · {activeSession.createdAt}
                    </div>
                    <h2 className="font-display text-2xl font-bold">{activeSession.title}</h2>
                    <div className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                      Objective: {activeSession.context.objectiveLabel} · Frameworks:{' '}
                      {activeSession.frameworkNames.join(', ')}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => downloadMarkdownReport(activeSession)}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-surface-alt rounded-lg hover:opacity-85"
                    >
                      <Download className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
                      <span>Export Report (.md)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => launchConsultingFromFramework(activeSession)}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-white rounded-lg hover:opacity-95"
                      style={{ backgroundColor: 'var(--mg-secondary)' }}
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Convert to Action Plan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePage('campaigns')}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-85"
                    >
                      <Megaphone className="w-3.5 h-3.5" style={{ color: 'var(--mg-accent)' }} />
                      <span>Campaign Studio</span>
                    </button>
                  </div>
                </div>

                <SourcesBar mode={activeSession.mode} sources={activeSession.sources} />

                {/* Multi-Framework vs Single Framework Navigation Tabs */}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {activeSession.synthesis && (
                    <button
                      type="button"
                      onClick={() => setActiveResultTab('synthesis')}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        activeResultTab === 'synthesis' ? 'text-white' : 'mg-surface-alt'
                      }`}
                      style={
                        activeResultTab === 'synthesis'
                          ? { backgroundColor: 'var(--mg-primary)' }
                          : undefined
                      }
                    >
                      Consolidated Multi-Framework Synthesis
                    </button>
                  )}
                  {activeSession.analyses.map((a) => (
                    <button
                      key={a.frameworkId}
                      type="button"
                      onClick={() => setActiveResultTab(a.frameworkId)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        activeResultTab === a.frameworkId ? 'text-white' : 'mg-surface-alt'
                      }`}
                      style={
                        activeResultTab === a.frameworkId
                          ? { backgroundColor: 'var(--mg-primary)' }
                          : undefined
                      }
                    >
                      {a.frameworkName}
                    </button>
                  ))}
                </div>
              </div>

              {/* SYNTHESIS VIEW */}
              {activeResultTab === 'synthesis' && activeSession.synthesis && (
                <div className="space-y-5">
                  <div
                    className="rounded-2xl p-6 text-white space-y-2"
                    style={{
                      background:
                        'linear-gradient(135deg, var(--mg-hero-from) 0%, var(--mg-hero-to) 100%)',
                    }}
                  >
                    <div className="text-xs font-semibold text-white/80">
                      Consolidated Multi-Framework Executive Recommendation
                    </div>
                    <p className="text-sm sm:text-base font-medium leading-relaxed">
                      {activeSession.synthesis.consolidatedRecommendation}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="mg-card rounded-xl p-5 space-y-3 text-xs">
                      <h3 className="font-display text-base font-bold">
                        Cross-Framework Connections
                      </h3>
                      <ul className="list-disc pl-4 space-y-2 leading-relaxed">
                        {activeSession.synthesis.crossFrameworkConnections.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="mg-card rounded-xl p-5 space-y-3 text-xs">
                      <h3 className="font-display text-base font-bold">
                        Conflicting Conclusions &amp; Resolution
                      </h3>
                      <div className="space-y-3">
                        {activeSession.synthesis.conflictingConclusions.map((c, idx) => (
                          <div key={idx} className="mg-surface-alt rounded-lg p-3 space-y-1">
                            <div className="font-bold">{c.frameworksInvolved}</div>
                            <p style={{ color: 'var(--mg-text-muted)' }}>
                              <strong>Tension:</strong> {c.tension}
                            </p>
                            <p>
                              <strong>Resolution:</strong> {c.resolution}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mg-card rounded-xl p-5 space-y-3 text-xs">
                    <h3 className="font-display text-base font-bold">Unified Phased Priority Plan</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      {activeSession.synthesis.unifiedPriorityPlan.map((step, idx) => (
                        <div key={idx} className="mg-surface-alt rounded-xl p-4 space-y-1.5">
                          <div className="font-bold" style={{ color: 'var(--mg-primary)' }}>
                            {step.phase}
                          </div>
                          <p className="font-medium leading-relaxed">{step.priorityAction}</p>
                          <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                            Frameworks: {step.supportingFrameworks.join(', ')}
                          </div>
                          <div className="font-mono text-[11px] font-semibold">KPI: {step.kpi}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* INDIVIDUAL FRAMEWORK DETAILED REPORT VIEW */}
              {activeSession.analyses
                .filter((a) => a.frameworkId === activeResultTab)
                .map((a) => (
                  <div key={a.frameworkId} className="space-y-6">
                    {/* A. Framework Identification & Executive Summary */}
                    <div className="mg-card rounded-2xl p-6 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--mg-border)' }}>
                        <div className="space-y-1">
                          <div className="text-xs font-semibold" style={{ color: 'var(--mg-text-muted)' }}>
                            {a.categoryName} · Origin: {a.origin}
                          </div>
                          <h3 className="font-display text-xl font-bold">{a.frameworkName}</h3>
                          <p className="text-xs leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                            {a.frameworkExplanation}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <div className="mg-surface-alt rounded-lg px-3 py-2 text-xs">
                            <div className="text-[10px]" style={{ color: 'var(--mg-text-muted)' }}>
                              Data Confidence
                            </div>
                            <div className="font-bold">{a.dataConfidence}</div>
                          </div>
                          {a.scorable && typeof a.strategicScore === 'number' && (
                            <div
                              className="rounded-lg px-3.5 py-2 text-xs text-white"
                              style={{ backgroundColor: 'var(--mg-primary)' }}
                            >
                              <div className="text-[10px] text-white/80">Framework Index</div>
                              <div className="font-mono text-lg font-bold tabular-nums">
                                {a.strategicScore}/100
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold" style={{ color: 'var(--mg-primary)' }}>
                          Executive Summary
                        </div>
                        <p className="text-sm font-medium leading-relaxed">{a.executiveSummary}</p>
                        <div className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                          <strong>Objective:</strong> {a.analysisObjective}
                        </div>
                      </div>

                      {/* Section 4A & 4C Metadata: Identification, Useful Situations, Required Info & Inputs Used */}
                      {(() => {
                        const def = FRAMEWORK_BY_ID[a.frameworkId];
                        return (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t text-xs" style={{ borderColor: 'var(--mg-border)' }}>
                            <div className="mg-surface-alt rounded-lg p-3 space-y-1">
                              <div className="font-bold">Purpose &amp; Useful Situations</div>
                              <p style={{ color: 'var(--mg-text-muted)' }}>
                                {def ? `${def.purpose} Best for: ${def.usefulSituations.join(', ')}.` : a.frameworkExplanation}
                              </p>
                            </div>
                            <div className="mg-surface-alt rounded-lg p-3 space-y-1">
                              <div className="font-bold">Required Information</div>
                              <p style={{ color: 'var(--mg-text-muted)' }}>
                                {def ? def.requiredInformation.join('; ') : 'Company & market context'}
                              </p>
                            </div>
                            <div className="mg-surface-alt rounded-lg p-3 space-y-1">
                              <div className="font-bold">Inputs &amp; Information Used</div>
                              <ul className="list-disc pl-4 space-y-0.5" style={{ color: 'var(--mg-text-muted)' }}>
                                {a.inputsAndInfoUsed.map((inp, idx) => (
                                  <li key={idx}>{inp}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* B. Connected Framework Visualization */}
                    <FrameworkVisualizer analysis={a} />

                    {/* C. Detailed Framework Component Application */}
                    <div className="mg-card rounded-2xl p-6 space-y-4">
                      <h4 className="font-display text-lg font-bold">
                        Detailed Component Application
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        {a.componentApplication.map((comp) => (
                          <div
                            key={comp.component}
                            className="mg-surface-alt rounded-xl p-4 space-y-2 border"
                            style={{ borderColor: 'var(--mg-border)' }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-sm font-bold">
                                {comp.component}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                {typeof comp.score === 'number' && (
                                  <span className="font-mono text-[11px] font-bold tabular-nums">
                                    {comp.score}/100
                                  </span>
                                )}
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-medium ${evidenceClass(
                                    comp.evidenceTag
                                  )}`}
                                >
                                  {comp.evidenceTag}
                                </span>
                              </div>
                            </div>
                            <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                              {comp.assessment}
                            </p>
                            <div className="font-semibold pt-1">
                              Insight: {comp.keyInsight}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* D. Findings, Evidence, Gaps & Recommendations */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
                      <div className="mg-card rounded-xl p-5 space-y-3">
                        <h4 className="font-display text-base font-bold">
                          Findings &amp; Strategic Implications
                        </h4>
                        <ul className="list-disc pl-4 space-y-1.5 leading-relaxed">
                          {a.findingsAndInterpretation.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                        <div className="pt-2 border-t space-y-1.5" style={{ borderColor: 'var(--mg-border)' }}>
                          <div className="font-bold">Strategic Implications</div>
                          {a.strategicImplications.map((s, i) => (
                            <p key={i} style={{ color: 'var(--mg-text-muted)' }}>
                              • {s}
                            </p>
                          ))}
                        </div>
                      </div>

                      <div className="mg-card rounded-xl p-5 space-y-3">
                        <h4 className="font-display text-base font-bold">
                          Inputs, Evidence &amp; Gaps
                        </h4>
                        <div className="space-y-2">
                          {a.evidenceAndData.map((ev, i) => (
                            <div key={i} className="mg-surface-alt rounded-lg p-2.5 flex items-start justify-between gap-2">
                              <div>
                                <div className="font-semibold">{ev.claim}</div>
                                <div style={{ color: 'var(--mg-text-muted)' }}>{ev.detail}</div>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-medium shrink-0 ${evidenceClass(ev.status)}`}>
                                {ev.status}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t space-y-1" style={{ borderColor: 'var(--mg-border)' }}>
                          <div className="font-bold">Risks &amp; Analytical Limitations</div>
                          {[...a.gapsAndRisks, ...a.limitationsAndAssumptions].map((g, i) => (
                            <p key={i} style={{ color: 'var(--mg-text-muted)' }}>
                              • {g}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* E. Actionable Recommendations & KPIs */}
                    <div className="mg-card rounded-xl p-6 space-y-4 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-display text-base font-bold">
                          Actionable Recommendations &amp; KPIs
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {a.relevantKpis.map((k) => (
                            <span key={k} className="mg-surface-alt px-2.5 py-1 rounded font-semibold">
                              KPI: {k}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {a.actionableRecommendations.map((rec, i) => (
                          <div key={i} className="mg-surface-alt rounded-xl p-4 space-y-1.5">
                            <div className="font-mono text-[11px] font-bold" style={{ color: 'var(--mg-primary)' }}>
                              {rec.horizon} · {rec.owner}
                            </div>
                            <p className="font-semibold leading-relaxed">{rec.action}</p>
                            <p style={{ color: 'var(--mg-text-muted)' }}>
                              Expected Impact: {rec.expectedImpact}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
            </section>
          )}
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: SAVED ANALYSES LIBRARY & SIDE-BY-SIDE COMPARISON            */}
      {/* ================================================================== */}
      {workspaceTab === 'saved' && (
        <div className="space-y-6">
          {savedSessions.length === 0 ? (
            <div className="mg-card rounded-2xl p-12 text-center space-y-3 border-dashed" style={{ borderColor: 'var(--mg-border)' }}>
              <FolderOpen className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-primary)' }} />
              <h2 className="font-display text-lg font-bold">No Saved Framework Analyses Yet</h2>
              <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
                Run your first single or multi-framework analysis in the Framework Studio to save,
                reopen, compare across companies, and export reports.
              </p>
              <button
                type="button"
                onClick={() => setWorkspaceTab('studio')}
                style={{ backgroundColor: 'var(--mg-primary)' }}
                className="h-9 px-4 text-xs font-semibold text-white rounded-lg"
              >
                Open Framework Studio
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedSessions.map((sess) => (
                  <div key={sess.id} className="mg-card rounded-xl p-5 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                          {sess.createdAt} · {sess.context.objectiveLabel}
                        </div>
                        <h3 className="font-display text-sm font-bold leading-snug">
                          {sess.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteFrameworkSession(sess.id)}
                        title="Delete saved session"
                        className="p-1 opacity-70 hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="leading-relaxed line-clamp-2" style={{ color: 'var(--mg-text-muted)' }}>
                      {sess.synthesis?.consolidatedRecommendation ||
                        sess.analyses[0]?.executiveSummary}
                    </p>

                    <div className="text-[11px] font-medium">
                      Frameworks: {sess.frameworkNames.join(', ')}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveFrameworkSessionId(sess.id);
                          setActiveResultTab(
                            sess.synthesis ? 'synthesis' : sess.analyses[0]?.frameworkId || ''
                          );
                          setWorkspaceTab('studio');
                        }}
                        style={{ backgroundColor: 'var(--mg-primary)' }}
                        className="h-8 px-3 text-xs font-semibold text-white rounded-md"
                      >
                        Reopen Analysis
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadMarkdownReport(sess)}
                        className="h-8 px-3 text-xs font-semibold mg-surface-alt rounded-md"
                      >
                        Export .md
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Compare Two Saved Analyses */}
              {savedSessions.length >= 2 && (
                <section className="mg-card rounded-2xl p-6 space-y-4 text-xs">
                  <div className="flex items-center gap-2">
                    <GitCompare className="w-4 h-4" style={{ color: 'var(--mg-secondary)' }} />
                    <h3 className="font-display text-base font-bold">
                      Compare Two Saved Framework Analyses
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <select
                      value={compareSessionA}
                      onChange={(e) => setCompareSessionA(e.target.value)}
                      className="h-10 px-3 mg-input rounded-lg"
                    >
                      <option value="">Select Analysis A...</option>
                      {savedSessions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title} ({s.createdAt})
                        </option>
                      ))}
                    </select>
                    <select
                      value={compareSessionB}
                      onChange={(e) => setCompareSessionB(e.target.value)}
                      className="h-10 px-3 mg-input rounded-lg"
                    >
                      <option value="">Select Analysis B...</option>
                      {savedSessions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title} ({s.createdAt})
                        </option>
                      ))}
                    </select>
                  </div>

                  {sessionA && sessionB && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      {[sessionA, sessionB].map((s) => {
                        const scorable = s.analyses.filter(
                          (x) => x.scorable && typeof x.strategicScore === 'number'
                        );
                        const avgScore =
                          scorable.length > 0
                            ? Math.round(
                                scorable.reduce((acc, x) => acc + (x.strategicScore ?? 0), 0) /
                                  scorable.length
                              )
                            : null;
                        const kpis = s.analyses.flatMap((x) => x.relevantKpis).slice(0, 3);
                        return (
                          <div key={s.id} className="mg-surface-alt rounded-xl p-4 space-y-2.5 border" style={{ borderColor: 'var(--mg-border)' }}>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-display text-sm font-bold">{s.title}</div>
                                <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                                  {s.context.companyOrBrand || s.context.productOrService} · {s.context.industry} · {s.createdAt}
                                </div>
                              </div>
                              {avgScore !== null && (
                                <span
                                  className="px-2 py-0.5 rounded font-mono text-[11px] font-bold text-white shrink-0"
                                  style={{ backgroundColor: 'var(--mg-primary)' }}
                                >
                                  {avgScore}/100
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-semibold" style={{ color: 'var(--mg-secondary)' }}>
                              Frameworks: {s.frameworkNames.join(', ')}
                            </div>
                            <p className="leading-relaxed">
                              {s.synthesis?.consolidatedRecommendation ||
                                s.analyses[0]?.executiveSummary}
                            </p>
                            <div className="mg-card rounded-lg p-2.5 space-y-1 text-[11px]">
                              <div>
                                <strong>Key Finding:</strong>{' '}
                                {s.analyses[0]?.findingsAndInterpretation[0]}
                              </div>
                              <div style={{ color: 'var(--mg-text-muted)' }}>
                                <strong>Primary Risk / Gap:</strong>{' '}
                                {s.analyses[0]?.gapsAndRisks[0]}
                              </div>
                              <div>
                                <strong>Priority Action:</strong>{' '}
                                {s.synthesis?.unifiedPriorityPlan[0]?.priorityAction ||
                                  s.analyses[0]?.actionableRecommendations[0]?.action}
                              </div>
                              {kpis.length > 0 && (
                                <div style={{ color: 'var(--mg-text-muted)' }}>
                                  <strong>KPIs:</strong> {kpis.join(' · ')}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
