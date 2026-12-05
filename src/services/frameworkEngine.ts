import { FRAMEWORK_BY_ID, MARKETING_FRAMEWORKS } from '../data/marketingFrameworks';
import {
  CampaignBlueprintResult,
  CompanyDossier,
  EvidenceTag,
  ExecutionMode,
  FrameworkAnalysisContext,
  FrameworkDefinition,
  FrameworkObjectiveId,
  FrameworkRecommendation,
  FrameworkVisualPoint,
  GroundedSource,
  IndustrySizingResult,
  MultiFrameworkSynthesis,
  SharePlcPricingResult,
  SingleFrameworkAnalysis,
} from '../types';
import {
  callGeminiGroundedJson,
  resolveActiveApiKey,
  serializeCompanyContext,
} from './groundedAi';

function buildWorkspaceContextBlock(params: {
  context: FrameworkAnalysisContext;
  companyDossier?: CompanyDossier | null;
  sizing?: IndustrySizingResult | null;
  pricing?: SharePlcPricingResult | null;
  campaign?: CampaignBlueprintResult | null;
}): string {
  const { context, companyDossier, sizing, pricing, campaign } = params;
  const parts: string[] = [
    `ANALYSIS BRIEF:`,
    `- Objective Type: ${context.objectiveLabel}`,
    `- Company / Brand / Product Subject: ${context.companyOrBrand || context.productOrService || 'Unspecified Brand/Idea'}`,
    `- Fictional / New Product Idea: ${context.isFictionalOrNewIdea ? 'YES (Early/Fictional Concept)' : 'NO (Real Market Subject)'}`,
    `- Industry: ${context.industry || companyDossier?.industry || 'General Commercial'}`,
    `- Product / Service: ${context.productOrService || 'Core Portfolio'}`,
    `- Geographic Market: ${context.geographicMarket || companyDossier?.overview.geographicPresence || 'Target Domestic / Global'}`,
    `- Business Objective: ${context.businessObjective}`,
    `- Target Customer: ${context.targetCustomer || companyDossier?.overview.targetAudience || 'Core Category Buyers'}`,
    `- Key Competitors: ${context.competitors || companyDossier?.competitorMatrix.map((c) => c.competitor).join(', ') || 'Category Leaders & Challengers'}`,
    `- Additional Available Info: ${context.availableInfo || 'None supplied beyond profile'}`,
  ];

  if (context.uploadedDatasetSummary.trim()) {
    parts.push(`- UPLOADED REPORT / DATASET EXCERPT:\n${context.uploadedDatasetSummary.slice(0, 2600)}`);
  }

  if (companyDossier) {
    parts.push(serializeCompanyContext(companyDossier));
  }

  if (sizing) {
    parts.push(
      `EXISTING MARKEGUARD MARKET SIZING: ${sizing.industryName} (${sizing.region}) | Total Market: $${sizing.totalMarketBillions}B | CAGR: ${sizing.cagrPct}% | Stage: ${sizing.maturityStage}`
    );
  }

  if (pricing) {
    parts.push(
      `EXISTING MARKEGUARD SHARE/PLC/PRICING: Subject=${pricing.subject} | PLC=${pricing.plc.currentStage} | Recommended Pricing Model=${pricing.pricing.recommendedModel} | HHI=${pricing.hhiScore}`
    );
  }

  if (campaign) {
    parts.push(
      `EXISTING MARKEGUARD CAMPAIGN BRIEF: Product=${campaign.productName} | Big Idea=${campaign.bigIdea} | Monthly Budget=${campaign.budgetAndOutcomes.recommendedMonthlyBudget}`
    );
  }

  return parts.join('\n');
}

// =========================================================================
// 1. FRAMEWORK RECOMMENDATION ENGINE (MODE B)
// =========================================================================
export async function recommendFrameworksForProblem(params: {
  problemStatement: string;
  objectiveId: FrameworkObjectiveId;
  context: FrameworkAnalysisContext;
  companyDossier?: CompanyDossier | null;
}): Promise<{
  recommendations: FrameworkRecommendation[];
  advisoryNote: string;
  mode: ExecutionMode;
  sources: GroundedSource[];
}> {
  const { apiKey } = resolveActiveApiKey();

  const candidatePool = MARKETING_FRAMEWORKS.filter(
    (f) => f.objectives.includes(params.objectiveId) || params.objectiveId === 'custom'
  ).slice(0, 85);

  const catalogLines = candidatePool
    .map((f) => `${f.id} | ${f.name} [${f.categoryName}] — ${f.purpose}`)
    .join('\n');

  if (apiKey) {
    try {
      const prompt = `A marketing/business client wants help choosing analysis frameworks before running analysis.
OBJECTIVE TYPE: ${params.objectiveId}
CLIENT PROBLEM STATEMENT: "${params.problemStatement}"
SUBJECT CONTEXT: ${params.context.companyOrBrand || params.context.productOrService || 'Unspecified'} (${params.context.industry || params.companyDossier?.industry || 'General'})

CANDIDATE FRAMEWORKS FROM MARKEGUARD LIBRARY (pick ONLY from these exact IDs):
${catalogLines}

Return ONLY valid JSON:
{
  "advisoryNote": "2-sentence consulting note explaining why combining 2-4 complementary lenses avoids blind spots while letting the user confirm or override.",
  "recommendations": [
    {
      "frameworkId": "exact id from list above",
      "whyRelevant": "specific reason for this exact problem & industry",
      "whatItReveals": "concrete strategic insight it uncovers",
      "requiredInfo": "what data or assumptions are needed",
      "decisionsSupported": "which concrete commercial decision it enables"
    }
  ]
}
Select 4 to 5 complementary frameworks spanning diagnosis, customers/brand, and commercial execution.`;

      const { data, sources } = await callGeminiGroundedJson<{
        advisoryNote: string;
        recommendations: Array<{
          frameworkId: string;
          whyRelevant: string;
          whatItReveals: string;
          requiredInfo: string;
          decisionsSupported: string;
        }>;
      }>(apiKey, prompt);

      const valid = (data.recommendations || [])
        .map((r) => {
          const def = FRAMEWORK_BY_ID[r.frameworkId];
          if (!def) return null;
          return {
            frameworkId: def.id,
            frameworkName: def.name,
            categoryName: def.categoryName,
            whyRelevant: r.whyRelevant,
            whatItReveals: r.whatItReveals,
            requiredInfo: r.requiredInfo,
            decisionsSupported: r.decisionsSupported,
          } satisfies FrameworkRecommendation;
        })
        .filter((x): x is FrameworkRecommendation => x !== null);

      if (valid.length > 0) {
        return {
          recommendations: valid,
          advisoryNote:
            data.advisoryNote ||
            'These recommended frameworks address complementary angles of your challenge. Confirm, trim, or add any other framework before starting.',
          mode: 'live',
          sources,
        };
      }
    } catch {
      // Fallback cleanly to deterministic matching
    }
  }

  await new Promise((r) => setTimeout(r, 320));
  const q = `${params.problemStatement} ${params.objectiveId}`.toLowerCase();

  const scored = MARKETING_FRAMEWORKS.map((fw) => {
    let score = fw.objectives.includes(params.objectiveId) ? 5 : 0;
    if (fw.readiness === 'full') score += 2;
    const words = q.split(/\s+/).filter((w) => w.length > 3);
    for (const w of words) {
      if (fw.name.toLowerCase().includes(w)) score += 6;
      if (fw.purpose.toLowerCase().includes(w)) score += 3;
      if (fw.categoryName.toLowerCase().includes(w)) score += 2;
    }
    return { fw, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ fw }) => ({
      frameworkId: fw.id,
      frameworkName: fw.name,
      categoryName: fw.categoryName,
      whyRelevant: `Directly addresses "${params.problemStatement.slice(0, 75)}" through ${fw.components.slice(0, 3).join(', ')}.`,
      whatItReveals: fw.purpose,
      requiredInfo: fw.requiredInformation.join('; '),
      decisionsSupported: fw.usefulSituations.join(' & '),
    }));

  return {
    recommendations: scored,
    advisoryNote:
      'Demo Mode Recommendation: Select or adjust any combination below—AI suggestions never override your explicit choice.',
    mode: 'demo',
    sources: [],
  };
}

// =========================================================================
// 2. SINGLE FRAMEWORK METHODOLOGY EXECUTION
// =========================================================================
function buildFrameworkMethodologyInstructions(fw: FrameworkDefinition): string {
  const base = `
FRAMEWORK METHODOLOGY TO EXECUTE: ${fw.name} (${fw.categoryName})
Origin: ${fw.origin}
Purpose: ${fw.purpose}
Exact Required Structural Components (YOU MUST ASSESS EACH ONE): ${fw.components.join(' | ')}
Analytical Readiness Classification: ${fw.readiness.toUpperCase()}
Known Analytical Limitations: ${fw.analyticalLimitations}
Visualization Format: ${fw.visualType}
`;

  if (fw.readiness === 'primary-research') {
    return `${base}
STRICT PRIMARY RESEARCH GUARDRAIL:
- This framework normally requires primary buyer surveys, behavioral logs, or experimental telemetry (${fw.requiredInformation.join('; ')}).
- Check if UPLOADED REPORT / DATASET EXCERPT contains raw empirical numbers.
- If NO raw survey/test numbers were uploaded: DO NOT INVENT OR FABRICATE survey percentages, p-values, NPS scores, or sample curves! Instead set dataConfidence="Preliminary Qualitative", set scorable numeric fields cautiously or omit arbitrary strategicScore, label evidence tags honestly as "Assumption" or "Data Gap", deliver a sharp qualitative strategic assessment per component, and include the exact primary research design / survey / experiment steps needed.`;
  }

  return `${base}
METHODOLOGICAL RIGOR RULES:
- Apply the authentic logic of ${fw.name} directly to the subject, industry, competitors, and geography provided—NEVER produce generic textbook summaries or empty filler.
- Evaluate EVERY component listed in (${fw.components.join(', ')}) inside "componentApplication".
- Separate Verified facts vs Estimates vs Assumptions vs Data Gaps on every claim.
${fw.scorable ? '- Compute a defensible 0–100 strategicScore ONLY from the reasoned component strengths/pressures above and explain the scoring logic in scoreRationale.' : '- Do NOT invent an arbitrary single numerical score because this framework is structural/diagnostic rather than a composite index (set strategicScore to null/undefined).'}`;
}

async function analyzeOneFramework(params: {
  fw: FrameworkDefinition;
  context: FrameworkAnalysisContext;
  contextBlock: string;
  apiKey: string;
}): Promise<{ analysis: SingleFrameworkAnalysis; sources: GroundedSource[] }> {
  const { fw, context, contextBlock, apiKey } = params;

  if (apiKey) {
    try {
      const prompt = `Execute a rigorous, bespoke consulting analysis using strictly the selected framework: "${fw.name}".

${buildFrameworkMethodologyInstructions(fw)}

${contextBlock}

Return ONLY valid JSON matching this exact schema:
{
  "strategicScore": ${fw.scorable && fw.readiness !== 'primary-research' ? 'number (0-100)' : 'null'},
  "scoreRationale": "explain scoring logic or why quantitative score is omitted",
  "dataConfidence": "${fw.readiness === 'primary-research' && !context.uploadedDatasetSummary.trim() ? 'Preliminary Qualitative' : 'High | Medium | Preliminary Qualitative'}",
  "executiveSummary": "crisp 2-3 sentence senior consulting verdict for this subject",
  "analysisObjective": "tailored statement of what this framework evaluates for this exact objective",
  "frameworkExplanation": "1-2 sentences explaining how ${fw.name} works in this specific context",
  "inputsAndInfoUsed": ["bullet listing concrete inputs/assumptions utilized"],
  "componentApplication": [
    {
      "component": "Exact component name from: ${fw.components.join(' | ')}",
      "assessment": "detailed, company-specific analytical evaluation (2-4 sentences)",
      "score": ${fw.scorable ? 'number (0-100)' : 'null'},
      "evidenceTag": "Verified | Estimated | Assumption | Data Gap",
      "keyInsight": "sharp 1-line decision takeaway"
    }
  ],
  "findingsAndInterpretation": ["3-5 concrete analytical findings derived from applying ${fw.name}"],
  "evidenceAndData": [
    { "claim": "specific claim/fact", "status": "Verified | Estimated | Assumption | Data Gap", "detail": "supporting evidence or gap disclosure" }
  ],
  "gapsAndRisks": ["2-4 missing info gaps or execution risks"],
  "strategicImplications": ["2-4 so-what commercial implications"],
  "actionableRecommendations": [
    { "action": "concrete action + channel/segment", "owner": "role e.g. CMO / Head of Pricing", "horizon": "0-30d | 31-90d | 3-6m", "expectedImpact": "expected directional business outcome" }
  ],
  "relevantKpis": ["3-5 framework-matched KPIs"],
  "limitationsAndAssumptions": ["explicit assumptions & methodological limitations"],
  "visualTitle": "descriptive chart title connected to this subject",
  "visualData": [
    {
      "label": "short component/segment/brand label",
      "value": 0,
      "secondaryValue": 0,
      "x": 50,
      "y": 50,
      "quadrantOrStage": "quadrant or stage name e.g. Top-Left / Stage 1",
      "evidenceTag": "Verified | Estimated | Assumption | Data Gap",
      "note": "1-line chart annotation"
    }
  ]
}

VISUALIZATION DATA RULES FOR visualType="${fw.visualType}":
- Generate ${Math.min(Math.max(fw.components.length, 4), 9)} clean visualData points derived directly from componentApplication (values 0–100 scale representing relative strength/attractiveness/stage index or TAM/SAM/SOM proportional values 100→38→12).
- For quadrant-2x2 / positioning-scatter / matrix-3x3: populate realistic x (0–100) and y (0–100) coordinates plus quadrantOrStage labels matching ${fw.name}.`;

      const { data, sources } = await callGeminiGroundedJson<Partial<SingleFrameworkAnalysis>>(
        apiKey,
        prompt
      );

      const components =
        data.componentApplication && data.componentApplication.length > 0
          ? data.componentApplication
          : fw.components.map((c) => ({
              component: c,
              assessment: `Assessed ${c} for ${context.companyOrBrand || context.productOrService}.`,
              evidenceTag: 'Assumption' as EvidenceTag,
              keyInsight: `Align ${c} directly to ${context.businessObjective || context.objectiveLabel}.`,
            }));

      const normalizedVisual: FrameworkVisualPoint[] =
        data.visualData && data.visualData.length > 0
          ? data.visualData.map((pt, idx) => ({
              label: pt.label || components[idx]?.component || `Dimension ${idx + 1}`,
              value: Number(pt.value ?? 55),
              secondaryValue: pt.secondaryValue !== undefined ? Number(pt.secondaryValue) : undefined,
              x: pt.x !== undefined ? Number(pt.x) : ((idx % 2) * 50 + 25),
              y: pt.y !== undefined ? Number(pt.y) : (idx < 2 ? 75 : 25),
              quadrantOrStage: pt.quadrantOrStage || components[idx]?.component,
              evidenceTag: pt.evidenceTag || 'Estimated',
              note: pt.note || components[idx]?.keyInsight || '',
            }))
          : buildDemoVisualData(fw, context);

      const hasUploaded = Boolean(context.uploadedDatasetSummary.trim());
      const effectiveConfidence =
        fw.readiness === 'primary-research' && !hasUploaded
          ? 'Preliminary Qualitative'
          : data.dataConfidence || (sources.length > 0 ? 'Medium' : 'Preliminary Qualitative');

      return {
        sources,
        analysis: {
          frameworkId: fw.id,
          frameworkName: fw.name,
          categoryName: fw.categoryName,
          origin: fw.origin,
          readiness: fw.readiness,
          scorable: fw.scorable && effectiveConfidence !== 'Preliminary Qualitative',
          strategicScore:
            fw.scorable &&
            effectiveConfidence !== 'Preliminary Qualitative' &&
            typeof data.strategicScore === 'number'
              ? Math.max(0, Math.min(100, Math.round(data.strategicScore)))
              : undefined,
          scoreRationale:
            data.scoreRationale ||
            (fw.scorable
              ? 'Derived from weighted assessment across framework dimensions.'
              : 'Structural qualitative framework; arbitrary composite scoring intentionally omitted.'),
          dataConfidence: effectiveConfidence,
          executiveSummary:
            data.executiveSummary ||
            `Applied ${fw.name} to ${context.companyOrBrand || context.productOrService} for ${context.objectiveLabel}.`,
          analysisObjective:
            data.analysisObjective ||
            `${context.objectiveLabel}: ${context.businessObjective || fw.purpose}`,
          frameworkExplanation: data.frameworkExplanation || fw.purpose,
          inputsAndInfoUsed:
            data.inputsAndInfoUsed && data.inputsAndInfoUsed.length > 0
              ? data.inputsAndInfoUsed
              : [
                  `Subject: ${context.companyOrBrand || context.productOrService}`,
                  `Industry: ${context.industry}`,
                  `Target Customer: ${context.targetCustomer || 'Category Core'}`,
                ],
          componentApplication: components,
          findingsAndInterpretation:
            data.findingsAndInterpretation && data.findingsAndInterpretation.length > 0
              ? data.findingsAndInterpretation
              : components.map((c) => `${c.component}: ${c.keyInsight}`),
          evidenceAndData:
            data.evidenceAndData && data.evidenceAndData.length > 0
              ? data.evidenceAndData
              : [
                  {
                    claim: `${fw.name} structural fit`,
                    status: sources.length > 0 ? 'Estimated' : 'Assumption',
                    detail: sources.length > 0 ? 'Grounded via live web search sources.' : 'Modeled from user context.',
                  },
                ],
          gapsAndRisks:
            data.gapsAndRisks && data.gapsAndRisks.length > 0
              ? data.gapsAndRisks
              : [fw.analyticalLimitations],
          strategicImplications:
            data.strategicImplications && data.strategicImplications.length > 0
              ? data.strategicImplications
              : [`Align ${fw.components[0]} and ${fw.components[fw.components.length - 1]} before scaling budget.`],
          actionableRecommendations:
            data.actionableRecommendations && data.actionableRecommendations.length > 0
              ? data.actionableRecommendations
              : [
                  {
                    action: `Operationalize ${fw.name} priority insights across ${context.geographicMarket || 'core market'}.`,
                    owner: 'CMO / Strategy Lead',
                    horizon: '31-90d',
                    expectedImpact: 'Sharper positioning & higher conversion efficiency',
                  },
                ],
          relevantKpis:
            data.relevantKpis && data.relevantKpis.length > 0
              ? data.relevantKpis
              : ['Conversion Rate Lift', 'CAC Payback Months', 'Qualified Pipeline / Revenue Share'],
          limitationsAndAssumptions:
            data.limitationsAndAssumptions && data.limitationsAndAssumptions.length > 0
              ? data.limitationsAndAssumptions
              : [fw.analyticalLimitations],
          visualType: fw.visualType,
          visualTitle: data.visualTitle || `${fw.name} — ${context.companyOrBrand || context.productOrService}`,
          visualData: normalizedVisual,
        },
      };
    } catch {
      // Fall back to bespoke offline simulation below
    }
  }

  return {
    sources: [],
    analysis: buildDemoFrameworkAnalysis(fw, context),
  };
}

function buildDemoVisualData(
  fw: FrameworkDefinition,
  context: FrameworkAnalysisContext
): FrameworkVisualPoint[] {
  const subject = context.companyOrBrand || context.productOrService || 'Focus Brand';
  const tag: EvidenceTag =
    fw.readiness === 'primary-research' && !context.uploadedDatasetSummary.trim()
      ? 'Data Gap'
      : 'Assumption';

  if (fw.visualType === 'nested-sizing') {
    return [
      { label: 'TAM (Total Market)', value: 100, secondaryValue: 100, quadrantOrStage: 'TAM', evidenceTag: 'Estimated', note: `Total ${context.industry || 'category'} universe` },
      { label: 'SAM (Serviceable)', value: 42, secondaryValue: 42, quadrantOrStage: 'SAM', evidenceTag: 'Estimated', note: `${context.geographicMarket || 'Target region'} + segment filter` },
      { label: 'SOM (3-Year Obtainable)', value: 9, secondaryValue: 9, quadrantOrStage: 'SOM', evidenceTag: 'Assumption', note: `Realistic capture wedge for ${subject}` },
    ];
  }

  if (fw.visualType === 'positioning-scatter') {
    return [
      { label: subject, value: 78, x: 72, y: 78, quadrantOrStage: 'Target Differentiator Zone', evidenceTag: 'Assumption', note: `Proposed high-value wedge for ${subject}` },
      { label: 'Incumbent Leader', value: 65, x: 64, y: 54, quadrantOrStage: 'Mainstream Established', evidenceTag: 'Estimated', note: 'Strong distribution, slower agility' },
      { label: 'Low-Cost Challenger', value: 48, x: 28, y: 46, quadrantOrStage: 'Value / Discount', evidenceTag: 'Estimated', note: 'Aggressive entry pricing, thinner margin' },
      { label: 'Legacy Traditionalist', value: 42, x: 48, y: 32, quadrantOrStage: 'Legacy Parity', evidenceTag: 'Estimated', note: 'Older UX / slower brand warmth' },
    ];
  }

  return fw.components.slice(0, 9).map((comp, i) => {
    const baseVal =
      fw.visualType === 'funnel-pipeline'
        ? Math.max(18, 100 - i * 18)
        : fw.visualType === 'pyramid-hierarchy'
          ? Math.max(30, 88 - i * 12)
          : 55 + ((i * 11) % 32);

    const quadCoords = [
      { x: 25, y: 78 },
      { x: 75, y: 78 },
      { x: 25, y: 24 },
      { x: 75, y: 24 },
      { x: 50, y: 50 },
      { x: 82, y: 50 },
      { x: 18, y: 50 },
      { x: 50, y: 82 },
      { x: 50, y: 18 },
    ][i % 9];

    return {
      label: comp,
      value: baseVal,
      secondaryValue: Math.max(35, baseVal - 14),
      x: quadCoords.x,
      y: quadCoords.y,
      quadrantOrStage: comp,
      evidenceTag: tag,
      note: `Illustrative ${fw.name} simulation for ${comp}`,
    };
  });
}

function buildDemoFrameworkAnalysis(
  fw: FrameworkDefinition,
  context: FrameworkAnalysisContext
): SingleFrameworkAnalysis {
  const subject = context.companyOrBrand || context.productOrService || 'Target Business';
  const industry = context.industry || 'Commercial Sector';
  const geo = context.geographicMarket || 'Primary Target Market';
  const buyer = context.targetCustomer || 'Core Decision Makers';
  const hasDataset = Boolean(context.uploadedDatasetSummary.trim());
  const isPrimaryGap = fw.readiness === 'primary-research' && !hasDataset;

  const componentApplication = fw.components.map((comp, idx) => {
    const compScore =
      fw.scorable && !isPrimaryGap ? 56 + ((idx * 9 + subject.length * 3) % 34) : undefined;
    return {
      component: comp,
      assessment: isPrimaryGap
        ? `[Simulation — Primary Research Required] Qualitative hypothesis for ${comp} applied to ${subject} (${industry}): align ${buyer} expectations in ${geo} before validating with real customer sample/experiment data.`
        : `[Simulation — Demo Mode] Applying ${comp} to ${subject} in ${industry}: focus commercial execution on ${buyer} across ${geo}, addressing rival pressure from ${context.competitors || 'category incumbents'} around "${context.businessObjective || context.objectiveLabel}".`,
      score: compScore,
      evidenceTag: (isPrimaryGap ? 'Data Gap' : 'Assumption') as EvidenceTag,
      keyInsight: isPrimaryGap
        ? `Collect empirical buyer data to verify ${comp} before committing full budget.`
        : `Prioritize ${comp} intervention linked to ${context.businessObjective || context.objectiveLabel}.`,
    };
  });

  const avgScore =
    fw.scorable && !isPrimaryGap
      ? Math.round(
          componentApplication.reduce((acc, c) => acc + (c.score ?? 65), 0) /
            Math.max(1, componentApplication.length)
        )
      : undefined;

  return {
    frameworkId: fw.id,
    frameworkName: fw.name,
    categoryName: fw.categoryName,
    origin: fw.origin,
    readiness: fw.readiness,
    scorable: fw.scorable && !isPrimaryGap,
    strategicScore: avgScore,
    scoreRationale: avgScore
      ? 'Simulation mode composite across framework dimensions (connect Gemini API key for live web-grounded scoring).'
      : isPrimaryGap
        ? 'Primary customer survey, experiment, or telemetry dataset required before assigning quantitative scores.'
        : 'Structural consulting framework designed for qualitative strategic alignment rather than arbitrary point totals.',
    dataConfidence: isPrimaryGap ? 'Preliminary Qualitative' : 'Preliminary Qualitative',
    executiveSummary: isPrimaryGap
      ? `[Simulation — Demo Mode] ${fw.name} for ${subject} highlights critical qualitative focus areas and identifies the exact primary research protocol required—no survey or test numbers were invented.`
      : `[Simulation — Demo Mode] Applying ${fw.name} to ${subject} (${industry}) clarifies how to win ${buyer} in ${geo} while mitigating competitive retaliation from ${context.competitors || 'incumbents'}.`,
    analysisObjective: `${context.objectiveLabel}: ${context.businessObjective || fw.purpose}`,
    frameworkExplanation: `${fw.purpose} Origin: ${fw.origin}.`,
    inputsAndInfoUsed: [
      `Subject: ${subject} (${context.isFictionalOrNewIdea ? 'New/Fictional Concept' : 'Active Brand/Company'})`,
      `Industry & Region: ${industry} · ${geo}`,
      `Target Customer: ${buyer}`,
      hasDataset
        ? 'Included user-uploaded dataset/report excerpt'
        : 'No external survey/analytics CSV uploaded (modeled qualitatively)',
    ],
    componentApplication,
    findingsAndInterpretation: [
      `${fw.components[0]} acts as the immediate leverage wedge for ${subject} in ${geo}.`,
      `Execution discipline across ${fw.components.slice(-1)[0]} protects margins against ${context.competitors || 'direct competitors'}.`,
      isPrimaryGap
        ? `Data Integrity Disclosure: Quantitative metrics for ${fw.name} cannot be confirmed without live research instruments.`
        : `Cross-functional alignment around ${buyer} pain points cuts wasted marketing spend.`,
    ],
    evidenceAndData: [
      {
        claim: `${subject} commercial baseline (${industry})`,
        status: 'Assumption',
        detail: 'Running in Offline Simulation Mode; connect a Gemini API key in top bar for live cited web research.',
      },
      {
        claim: isPrimaryGap ? 'Primary respondent/experiment dataset' : 'Competitor dynamics',
        status: isPrimaryGap ? 'Data Gap' : 'Estimated',
        detail: isPrimaryGap
          ? `Requires: ${fw.requiredInformation.join('; ')}`
          : `Benchmark direction against ${context.competitors || 'category norms'}.`,
      },
    ],
    gapsAndRisks: [
      fw.analyticalLimitations,
      `Missing live web citations in offline mode; verify local ${geo} pricing and regulatory shifts before final sign-off.`,
    ],
    strategicImplications: [
      `Do not scale broad acquisition spend before resolving the top ${fw.components[0]} bottleneck.`,
      `Translate ${fw.name} insights directly into measurable 30–90 day pilot experiments.`,
    ],
    actionableRecommendations: [
      {
        action: isPrimaryGap
          ? `Field focused validation study (${fw.requiredInformation[0]}) across 150–300 ${buyer} respondents before launch lock-in.`
          : `Execute a 30-day pilot tightening ${fw.components[0]} messaging and offer structure for ${buyer} in ${geo}.`,
        owner: 'Marketing Strategy Lead',
        horizon: '0-30d',
        expectedImpact: isPrimaryGap ? 'Eliminates blind-launch pricing/UX risk' : 'Higher conversion & clearer differentiation',
      },
      {
        action: `Operationalize ${fw.components[Math.min(1, fw.components.length - 1)]} review cadence alongside competitor counter-move monitoring.`,
        owner: 'CMO / Commercial Owner',
        horizon: '31-90d',
        expectedImpact: 'Sustained share capture without margin dilution',
      },
    ],
    relevantKpis: [
      `${fw.name} Primary Outcome Conversion %`,
      'CAC Payback Period (Months)',
      'Net Margin Contribution / Share Trend',
    ],
    limitationsAndAssumptions: [
      fw.analyticalLimitations,
      'Offline Demo Simulation: structured using framework methodology + user brief without fabricating external statistics.',
    ],
    visualType: fw.visualType,
    visualTitle: `${fw.name} Matrix — ${subject}`,
    visualData: buildDemoVisualData(fw, context),
  };
}

// =========================================================================
// 3. MULTI-FRAMEWORK ORCHESTRATION & SYNTHESIS
// =========================================================================
export async function runMultiFrameworkAnalysis(params: {
  frameworks: FrameworkDefinition[];
  context: FrameworkAnalysisContext;
  companyDossier?: CompanyDossier | null;
  sizing?: IndustrySizingResult | null;
  pricing?: SharePlcPricingResult | null;
  campaign?: CampaignBlueprintResult | null;
  onProgress?: (completed: number, total: number, currentName: string) => void;
}): Promise<{
  analyses: SingleFrameworkAnalysis[];
  synthesis: MultiFrameworkSynthesis | null;
  mode: ExecutionMode;
  sources: GroundedSource[];
}> {
  const { apiKey } = resolveActiveApiKey();
  const mode: ExecutionMode = apiKey ? 'live' : 'demo';

  const contextBlock = buildWorkspaceContextBlock({
    context: params.context,
    companyDossier: params.companyDossier,
    sizing: params.sizing,
    pricing: params.pricing,
    campaign: params.campaign,
  });

  const analyses: SingleFrameworkAnalysis[] = [];
  const allSources: GroundedSource[] = [];
  const seenUrls = new Set<string>();

  const total = params.frameworks.length;
  // Run in small parallel batches of 2 to keep API rate limits happy & UI responsive
  for (let i = 0; i < total; i += 2) {
    const slice = params.frameworks.slice(i, i + 2);
    params.onProgress?.(i, total, slice.map((s) => s.name).join(' + '));
    const results = await Promise.all(
      slice.map((fw) =>
        analyzeOneFramework({
          fw,
          context: params.context,
          contextBlock,
          apiKey,
        })
      )
    );
    for (const r of results) {
      analyses.push(r.analysis);
      for (const s of r.sources) {
        if (!seenUrls.has(s.url)) {
          seenUrls.add(s.url);
          allSources.push(s);
        }
      }
    }
    if (!apiKey) {
      await new Promise((r) => setTimeout(r, 140));
    }
  }
  params.onProgress?.(total, total, 'Synthesizing recommendations');

  let synthesis: MultiFrameworkSynthesis | null = null;
  if (analyses.length > 1) {
    synthesis = await synthesizeMultiFrameworkInsights({
      analyses,
      context: params.context,
      apiKey,
    });
  }

  return {
    analyses,
    synthesis,
    mode,
    sources: allSources.slice(0, 10),
  };
}

async function synthesizeMultiFrameworkInsights(params: {
  analyses: SingleFrameworkAnalysis[];
  context: FrameworkAnalysisContext;
  apiKey: string;
}): Promise<MultiFrameworkSynthesis> {
  const { analyses, context, apiKey } = params;
  const digests = analyses
    .map(
      (a) =>
        `FRAMEWORK: ${a.frameworkName}
Summary: ${a.executiveSummary}
Top Findings: ${a.findingsAndInterpretation.slice(0, 2).join('; ')}
Top Recommendation: ${a.actionableRecommendations[0]?.action || 'N/A'}
Risks/Gaps: ${a.gapsAndRisks[0] || 'N/A'}`
    )
    .join('\n---\n');

  if (apiKey) {
    try {
      const prompt = `Synthesize ${analyses.length} distinct marketing/business framework analyses into ONE coherent board-level consulting recommendation without erasing framework differences.

SUBJECT: ${context.companyOrBrand || context.productOrService} (${context.industry})
OBJECTIVE: ${context.objectiveLabel} — ${context.businessObjective}

INDIVIDUAL FRAMEWORK OUTPUTS:
${digests}

Return ONLY valid JSON:
{
  "consolidatedRecommendation": "3-4 sentence executive directive integrating insights across all selected frameworks",
  "crossFrameworkConnections": ["3-4 specific insights showing how one framework explains or amplifies another"],
  "conflictingConclusions": [
    {
      "tension": "specific trade-off or contradiction between frameworks (e.g. growth vs margin or brand prestige vs penetration)",
      "frameworksInvolved": "Framework A vs Framework B",
      "resolution": "how management should sequence or resolve this trade-off cleanly"
    }
  ],
  "unifiedPriorityPlan": [
    {
      "phase": "Phase 1 (Days 1–30) | Phase 2 (Days 31–90) | Phase 3 (Months 3–6)",
      "priorityAction": "concrete integrated action",
      "supportingFrameworks": ["Framework names"],
      "kpi": "exact success metric"
    }
  ]
}`;
      const { data } = await callGeminiGroundedJson<MultiFrameworkSynthesis>(apiKey, prompt);
      if (data.consolidatedRecommendation) {
        return data;
      }
    } catch {
      // Fallback cleanly
    }
  }

  const names = analyses.map((a) => a.frameworkName);
  return {
    consolidatedRecommendation: `Integrating ${names.join(', ')} for ${
      context.companyOrBrand || context.productOrService
    } reveals a clear sequence: resolve primary market/research validation gaps first, lock down differentiated positioning for ${
      context.targetCustomer || 'target buyers'
    }, and scale only the channels/pricing tiers showing durable gross-margin payback.`,
    crossFrameworkConnections: [
      `${names[0]} identifies the structural landscape/drivers that directly constrain execution in ${names[1]}.`,
      `Findings across ${names.join(' & ')} reinforce prioritizing high-intent customer segments before broad awareness spend.`,
    ],
    conflictingConclusions: [
      {
        tension: 'Rapid share expansion vs margin & brand positioning discipline',
        frameworksInvolved: `${names[0]} vs ${names[names.length - 1]}`,
        resolution: 'Launch fenced entry/pilot tiers for high-fit beachhead cohorts rather than across-the-board discounting.',
      },
    ],
    unifiedPriorityPlan: [
      {
        phase: 'Phase 1 (Days 1–30)',
        priorityAction:
          analyses[0]?.actionableRecommendations[0]?.action ||
          'Close urgent positioning and primary data gaps',
        supportingFrameworks: names.slice(0, 2),
        kpi: analyses[0]?.relevantKpis[0] || 'Conversion / Validation Milestone',
      },
      {
        phase: 'Phase 2 (Days 31–90)',
        priorityAction:
          analyses[1]?.actionableRecommendations[0]?.action ||
          'Roll out validated channel & pricing tests',
        supportingFrameworks: names.slice(Math.max(0, names.length - 2)),
        kpi: 'CAC Payback & Margin Contribution',
      },
      {
        phase: 'Phase 3 (Months 3–6)',
        priorityAction: 'Scale proven growth levers while monitoring competitor retaliation & retention cohorts',
        supportingFrameworks: names,
        kpi: 'Net Revenue Retention & Market Share Lift',
      },
    ],
  };
}
