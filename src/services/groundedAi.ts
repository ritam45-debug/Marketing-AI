import {
  CONSULTING_PRACTICES,
  ENGAGEMENT_MODES,
  INDUSTRY_PROFILES,
  matchIndustryProfile,
} from '../data/industryProfiles';
import {
  CampaignBlueprintResult,
  CaseDeckCritiqueResult,
  CompanyDossier,
  ConsultingPracticeId,
  EngagementModeId,
  ExecutionMode,
  GroundedSource,
  IndustryProfileId,
  IndustrySizingResult,
  MarketingNewsItem,
  NewsCategory,
  PositioningBrand,
  SavedFrameworkSession,
  SeoGrowthResult,
  SharePlcPricingResult,
  SocialTrendsResult,
  StrategicConsultingReport,
  ThreePillarForecastResult,
} from '../types';

const BYOK_STORAGE_KEY = 'markeguard_gemini_api_key';

export function getStoredByokKey(): string {
  try {
    return localStorage.getItem(BYOK_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredByokKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(BYOK_STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(BYOK_STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}

export function getEnvGeminiKey(): string {
  try {
    const viteKey = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_GEMINI_API_KEY;
    if (viteKey && viteKey.trim() && !viteKey.includes('MY_GEMINI_API_KEY')) {
      return viteKey.trim();
    }
  } catch {
    // Ignore
  }
  try {
    if (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) {
      const envKey = process.env.GEMINI_API_KEY.trim();
      if (envKey && !envKey.includes('MY_GEMINI_API_KEY')) {
        return envKey;
      }
    }
  } catch {
    // Ignore
  }
  return '';
}

export function resolveActiveApiKey(): {
  apiKey: string;
  tier: 'tier1_env' | 'tier2_byok' | 'tier3_demo';
} {
  const byok = getStoredByokKey();
  if (byok) return { apiKey: byok, tier: 'tier2_byok' };
  const envKey = getEnvGeminiKey();
  if (envKey) return { apiKey: envKey, tier: 'tier1_env' };
  return { apiKey: '', tier: 'tier3_demo' };
}

function extractJsonBlock<T>(rawText: string): T {
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const firstBracket = candidate.indexOf('[');
  let start = -1;
  if (firstBrace !== -1 && firstBracket !== -1) {
    start = Math.min(firstBrace, firstBracket);
  } else {
    start = Math.max(firstBrace, firstBracket);
  }
  const sliced = start >= 0 ? candidate.slice(start) : candidate;
  const lastBrace = Math.max(sliced.lastIndexOf('}'), sliced.lastIndexOf(']'));
  const finalStr = lastBrace >= 0 ? sliced.slice(0, lastBrace + 1) : sliced;
  return JSON.parse(finalStr) as T;
}

const CONSULTING_CONSTITUTION = `
You are a senior multidisciplinary team (CMO, CSO, McKinsey/BCG/Bain Strategy Consultants, Consumer Behaviour Researcher, Pricing Strategist, Brand Architect, and Financial Analyst).
STRICT RULES:
1. Be 100% specific to the company, industry, business model, pricing, and distribution context provided.
2. NEVER fabricate revenue, market share, financial results, or competitor figures. If exact public data is unavailable, label it explicitly as "Estimated" or "Data Gap" and disclose assumptions transparently.
3. NEVER give generic advice ("improve brand awareness", "increase engagement", "leverage digital marketing", "focus on innovation"). Always state the concrete action, audience, channel, rationale, owner, cost/resources, risk, and KPI.
4. Keep prose crisp, executive-ready, and completely free of software engineering jargon.`;

export function serializeCompanyContext(company?: CompanyDossier | null): string {
  if (!company) return 'No active company dossier loaded yet.';
  return `ACTIVE COMPANY DOSSIER:
- Company: ${company.companyName}
- Industry / Sub-Industry: ${company.industry} / ${company.subIndustry}
- Background: ${company.overview.backgroundAndHistory}
- Business Model: ${company.overview.businessModel}
- Portfolio: ${company.overview.productPortfolio.join('; ')}
- Revenue Streams: ${company.overview.revenueStreams.join('; ')}
- Target Customers & Segments: ${company.overview.targetAudience} | Segments: ${company.overview.customerSegments.join(', ')}
- Brand Positioning: ${company.overview.brandPositioning}
- Pricing Strategy: ${company.overview.pricingStrategy}
- Distribution Channels: ${company.overview.distributionChannels.join(', ')}
- Geographic Presence: ${company.overview.geographicPresence}
- Key Competitors: ${company.competitorMatrix.map((c) => `${c.competitor} (${c.pricingPosition})`).join(', ')}
- Market Challenges: ${company.overview.marketChallenges.join('; ')}`;
}

export async function callGeminiGroundedJson<T>(
  apiKey: string,
  prompt: string
): Promise<{ data: T; sources: GroundedSource[] }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const runRequest = async (useSearch: boolean) => {
    const body: Record<string, unknown> = {
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${CONSULTING_CONSTITUTION}\n\n${prompt}\n\nIMPORTANT: Return ONLY valid JSON (no markdown commentary outside JSON).`,
            },
          ],
        },
      ],
    };
    if (useSearch) {
      body.tools = [{ googleSearch: {} }];
    } else {
      body.generationConfig = { responseMimeType: 'application/json' };
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };

  let responseData: Record<string, unknown>;
  try {
    responseData = await runRequest(true);
  } catch {
    responseData = await runRequest(false);
  }

  const candidates = (responseData.candidates as Array<Record<string, unknown>>) || [];
  const first = candidates[0] || {};
  const content = (first.content as Record<string, unknown>) || {};
  const parts = (content.parts as Array<Record<string, unknown>>) || [];
  const rawText = parts.map((p) => (typeof p.text === 'string' ? p.text : '')).join('\n');

  if (!rawText.trim()) throw new Error('Empty Gemini response');

  const grounding = (first.groundingMetadata as Record<string, unknown>) || {};
  const chunks = (grounding.groundingChunks as Array<Record<string, unknown>>) || [];
  const sources: GroundedSource[] = [];
  const seenUrls = new Set<string>();
  for (const ch of chunks) {
    const web = ch.web as { uri?: string; title?: string } | undefined;
    if (web?.uri && !seenUrls.has(web.uri)) {
      seenUrls.add(web.uri);
      sources.push({
        title: web.title || 'Web Source',
        url: web.uri,
        publishedAt: new Date().toISOString().slice(0, 10),
      });
    }
  }

  return {
    data: extractJsonBlock<T>(rawText),
    sources: sources.slice(0, 6),
  };
}

async function callGeminiGroundedText(
  apiKey: string,
  prompt: string
): Promise<{ text: string; sources: GroundedSource[] }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const runReq = async (useSearch: boolean) => {
    const body: Record<string, unknown> = {
      contents: [{ role: 'user', parts: [{ text: `${CONSULTING_CONSTITUTION}\n\n${prompt}` }] }],
    };
    if (useSearch) body.tools = [{ googleSearch: {} }];
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };

  let responseData: Record<string, unknown>;
  try {
    responseData = await runReq(true);
  } catch {
    responseData = await runReq(false);
  }

  const first = ((responseData.candidates as Array<Record<string, unknown>>) || [])[0] || {};
  const parts = ((first.content as Record<string, unknown>)?.parts as Array<{ text?: string }>) || [];
  const text = parts.map((p) => p.text || '').join('\n').trim();
  const chunks = ((first.groundingMetadata as Record<string, unknown>)?.groundingChunks as Array<{
    web?: { uri?: string; title?: string };
  }>) || [];
  const sources: GroundedSource[] = chunks
    .filter((c) => c.web?.uri)
    .slice(0, 5)
    .map((c) => ({
      title: c.web?.title || 'Source',
      url: c.web!.uri!,
      publishedAt: new Date().toISOString().slice(0, 10),
    }));

  return { text, sources };
}

function clampAd(str: string, max: number): string {
  const s = str.replace(/\s+/g, ' ').trim();
  return s.length <= max ? s : s.slice(0, max - 1).trimEnd();
}

// =========================================================================
// 1. MULTI-COMPANY POSITIONING GRID (8-12 REAL BRANDS)
// =========================================================================
export async function generatePositioningGrid(
  industryQuery: string
): Promise<{ industry: string; brands: PositioningBrand[]; mode: ExecutionMode; sources: GroundedSource[] }> {
  const { apiKey } = resolveActiveApiKey();
  const cleanQuery = industryQuery.trim();

  if (apiKey) {
    try {
      const prompt = `Identify 8 to 10 REAL-LIFE competing brands in the industry: "${cleanQuery}".
Do NOT invent obscure fake brands. Use real market participants. If exact share isn't publicly disclosed, provide a reasoned market-position estimate.
Return JSON:
{
  "industry": string,
  "brands": [
    {
      "name": string,
      "segment": string,
      "priceTier": "Budget" | "Value" | "Mid-Market" | "Premium" | "Luxury",
      "estMarketSharePct": number,
      "priceScore": number,
      "innovationScore": number,
      "reachScore": number,
      "loyaltyScore": number,
      "highlightNote": string
    }
  ]
}
Scores must be 10..95 and reflect real-world positioning.`;

      const { data, sources } = await callGeminiGroundedJson<{
        industry?: string;
        brands: Array<Partial<PositioningBrand>>;
      }>(apiKey, prompt);

      const brands: PositioningBrand[] = (data.brands || []).slice(0, 12).map((b, i) => ({
        id: `pb-${i}`,
        name: b.name || `Brand ${i + 1}`,
        segment: b.segment || cleanQuery,
        priceTier: b.priceTier || 'Mid-Market',
        estMarketSharePct: Number(b.estMarketSharePct) || 8,
        priceScore: Math.min(96, Math.max(8, Number(b.priceScore) || 50)),
        innovationScore: Math.min(96, Math.max(8, Number(b.innovationScore) || 50)),
        reachScore: Math.min(96, Math.max(8, Number(b.reachScore) || 55)),
        loyaltyScore: Math.min(96, Math.max(8, Number(b.loyaltyScore) || 55)),
        highlightNote: b.highlightNote || 'Active market competitor',
        isFocus: i === 0,
      }));
      return { industry: data.industry || cleanQuery, brands, mode: 'live', sources };
    } catch {
      // Fallback below
    }
  }

  await new Promise((r) => setTimeout(r, 420));
  const q = cleanQuery.toLowerCase();

  let brands: PositioningBrand[];
  if (q.includes('sport') || q.includes('shoe') || q.includes('apparel') || q.includes('nike')) {
    brands = [
      { id: 'b1', name: 'Nike', segment: 'Global Performance', priceTier: 'Premium', estMarketSharePct: 28, priceScore: 80, innovationScore: 86, reachScore: 95, loyaltyScore: 90, highlightNote: 'Flagship athlete storytelling & SNKRS direct ecosystem (Simulated estimate)', isFocus: true },
      { id: 'b2', name: 'Adidas', segment: 'Sport & Streetwear', priceTier: 'Premium', estMarketSharePct: 18, priceScore: 76, innovationScore: 78, reachScore: 92, loyaltyScore: 82, highlightNote: 'Global football heritage & Terrace lifestyle resurgence' },
      { id: 'b3', name: 'Lululemon', segment: 'Technical Athleisure', priceTier: 'Luxury', estMarketSharePct: 11, priceScore: 92, innovationScore: 82, reachScore: 72, loyaltyScore: 91, highlightNote: 'High-margin studio community & proprietary fabric IP' },
      { id: 'b4', name: 'On Running', segment: 'Performance Footwear', priceTier: 'Premium', estMarketSharePct: 6, priceScore: 85, innovationScore: 91, reachScore: 60, loyaltyScore: 86, highlightNote: 'CloudTec comfort engineering capturing specialty running share' },
      { id: 'b5', name: 'Hoka', segment: 'Max-Cushion Running', priceTier: 'Premium', estMarketSharePct: 7, priceScore: 83, innovationScore: 88, reachScore: 64, loyaltyScore: 85, highlightNote: 'Fast-growing everyday & marathon runner adoption' },
      { id: 'b6', name: 'New Balance', segment: 'Heritage & Running', priceTier: 'Mid-Premium', estMarketSharePct: 9, priceScore: 68, innovationScore: 74, reachScore: 80, loyaltyScore: 79, highlightNote: 'Lifestyle retro credibility paired with technical running' },
      { id: 'b7', name: 'Puma', segment: 'Value Sport & Motorsport', priceTier: 'Mid-Market', estMarketSharePct: 8, priceScore: 54, innovationScore: 62, reachScore: 84, loyaltyScore: 65, highlightNote: 'Strong emerging-market retail & motorsport alliances' },
      { id: 'b8', name: 'Decathlon', segment: 'Everyday Mass Sport', priceTier: 'Budget', estMarketSharePct: 9, priceScore: 22, innovationScore: 48, reachScore: 90, loyaltyScore: 70, highlightNote: 'Vertical private-label price-to-function accessibility' },
    ];
  } else if (q.includes('food') || q.includes('delivery') || q.includes('commerce') || q.includes('zomato')) {
    brands = [
      { id: 'b1', name: 'Zomato', segment: 'Food & Dining Discovery', priceTier: 'Mid-Market', estMarketSharePct: 31, priceScore: 58, innovationScore: 88, reachScore: 93, loyaltyScore: 84, highlightNote: 'Blinkit quick-commerce synergy & Gold loyalty retention', isFocus: true },
      { id: 'b2', name: 'Swiggy', segment: 'Food & Instamart', priceTier: 'Mid-Market', estMarketSharePct: 27, priceScore: 56, innovationScore: 85, reachScore: 91, loyaltyScore: 81, highlightNote: 'Swiggy One unified food + grocery membership moat' },
      { id: 'b3', name: 'Zepto', segment: '10-Min Quick Commerce', priceTier: 'Value-Mid', estMarketSharePct: 14, priceScore: 48, innovationScore: 92, reachScore: 74, loyaltyScore: 78, highlightNote: 'Dense urban dark-store speed leadership' },
      { id: 'b4', name: 'DoorDash', segment: 'US On-Demand Delivery', priceTier: 'Premium', estMarketSharePct: 12, priceScore: 74, innovationScore: 76, reachScore: 86, loyaltyScore: 73, highlightNote: 'Suburban logistics & DashPass stickiness' },
      { id: 'b5', name: 'Uber Eats', segment: 'Global Mobility-Linked', priceTier: 'Premium', estMarketSharePct: 8, priceScore: 78, innovationScore: 72, reachScore: 89, loyaltyScore: 68, highlightNote: 'Cross-sell from Uber mobility user base' },
      { id: 'b6', name: 'BigBasket (BBNow)', segment: 'Scheduled & Express Grocery', priceTier: 'Value', estMarketSharePct: 4, priceScore: 40, innovationScore: 58, reachScore: 78, loyaltyScore: 74, highlightNote: 'Deep monthly household staples assortment' },
      { id: 'b7', name: 'EatSure', segment: 'Cloud Kitchen Portfolio', priceTier: 'Mid-Market', estMarketSharePct: 2, priceScore: 52, innovationScore: 69, reachScore: 48, loyaltyScore: 64, highlightNote: 'Multi-brand single-cart food court model' },
      { id: 'b8', name: 'ONDC Apps', segment: 'Open Network Commerce', priceTier: 'Budget', estMarketSharePct: 2, priceScore: 24, innovationScore: 80, reachScore: 52, loyaltyScore: 50, highlightNote: 'Low-commission open protocol challenger ecosystem' },
    ];
  } else {
    brands = [
      { id: 'b1', name: 'Salesforce', segment: 'Enterprise Leader', priceTier: 'Luxury', estMarketSharePct: 24, priceScore: 92, innovationScore: 70, reachScore: 94, loyaltyScore: 79, highlightNote: 'Enterprise CRM workflow & AppExchange ecosystem lock-in', isFocus: true },
      { id: 'b2', name: 'HubSpot', segment: 'Mid-Market Growth', priceTier: 'Premium', estMarketSharePct: 18, priceScore: 76, innovationScore: 83, reachScore: 90, loyaltyScore: 86, highlightNote: 'Inbound content academy & unified CRM usability' },
      { id: 'b3', name: 'Notion', segment: 'Product-Led Workspace', priceTier: 'Value', estMarketSharePct: 11, priceScore: 42, innovationScore: 91, reachScore: 84, loyaltyScore: 92, highlightNote: 'Template community & bottom-up team expansion' },
      { id: 'b4', name: 'Canva', segment: 'Visual Design Platform', priceTier: 'Value', estMarketSharePct: 15, priceScore: 36, innovationScore: 94, reachScore: 96, loyaltyScore: 93, highlightNote: 'Freemium-to-team adoption across non-designers' },
      { id: 'b5', name: 'Shopify', segment: 'Commerce Operating System', priceTier: 'Mid-Premium', estMarketSharePct: 13, priceScore: 68, innovationScore: 86, reachScore: 88, loyaltyScore: 87, highlightNote: 'Merchant-first D2C infrastructure standard' },
      { id: 'b6', name: 'Zoho', segment: 'Value All-in-One Suite', priceTier: 'Budget', estMarketSharePct: 7, priceScore: 26, innovationScore: 58, reachScore: 76, loyaltyScore: 75, highlightNote: 'Cost-efficient global SMB profitability leader' },
      { id: 'b7', name: 'Figma', segment: 'Collaborative Design', priceTier: 'Mid-Market', estMarketSharePct: 6, priceScore: 62, innovationScore: 93, reachScore: 72, loyaltyScore: 90, highlightNote: 'Browser-native multiplayer product workflow' },
      { id: 'b8', name: 'Mailchimp', segment: 'SMB Email Automation', priceTier: 'Value', estMarketSharePct: 6, priceScore: 38, innovationScore: 50, reachScore: 85, loyaltyScore: 64, highlightNote: 'Low-friction entry point for small businesses' },
    ];
  }

  return { industry: cleanQuery, brands, mode: 'demo', sources: [] };
}

// =========================================================================
// 2. COMPANY & COMPETITOR 360° DEEP-DIVE DOSSIER (PART 2 & PART 6.1)
// =========================================================================
export async function generateCompanyDossier(companyQuery: string): Promise<CompanyDossier> {
  const { apiKey } = resolveActiveApiKey();
  const company = companyQuery.trim();
  const industryIdsList = INDUSTRY_PROFILES.map((p) => p.id).join(' | ');

  if (apiKey) {
    try {
      const prompt = `Research the REAL company "${company}" using live search.
Verify real business facts (history, business model, industry, product portfolio, revenue streams, target customer segments, positioning, pricing, distribution channels, geographic footprint, direct real-world competitors, recent business developments, opportunities, challenges, and publicly known indicators).
STRICT HONESTY: Do NOT invent revenue, margins, or competitor metrics. If an indicator is private or unavailable, explicitly state "Not publicly disclosed" with status "Data Gap".

Return ONLY valid JSON:
{
  "companyName": string,
  "industry": string,
  "subIndustry": string,
  "matchedIndustryId": one of (${industryIdsList}),
  "dataGapsDisclosed": [string],
  "overview": {
    "backgroundAndHistory": string,
    "businessModel": string,
    "productPortfolio": [string, string, string],
    "revenueStreams": [string, string, string],
    "targetAudience": string,
    "customerSegments": [string, string, string],
    "coreValueProposition": string,
    "brandPositioning": string,
    "marketingStrategy": string,
    "pricingStrategy": string,
    "distributionChannels": [string, string, string],
    "geographicPresence": string,
    "recentStrategicMoves": [string, string, string],
    "growthOpportunities": [string, string, string],
    "marketChallenges": [string, string, string]
  },
  "indicators": [
    { "label": string, "value": string, "status": "Verified"|"Estimated"|"Data Gap", "note": string }
  ],
  "competitorMatrix": [
    {
      "competitor": string,
      "portfolio": string,
      "pricingPosition": string,
      "targetAudience": string,
      "distribution": string,
      "digitalPresence": string,
      "keyAdvantage": string,
      "strategicGap": string,
      "confidence": "Verified"|"Estimated"|"Data Gap"
    }
  ],
  "swot": {
    "strengths": [string, string, string],
    "weaknesses": [string, string],
    "opportunities": [string, string, string],
    "threats": [string, string]
  },
  "pestle": {
    "political": string, "economic": string, "social": string,
    "technological": string, "legal": string, "environmental": string
  },
  "portersFiveForces": [
    { "force": "Competitive Rivalry", "level": "Low"|"Medium"|"High", "score": number, "explanation": string },
    { "force": "Buyer Power", "level": "Low"|"Medium"|"High", "score": number, "explanation": string },
    { "force": "Threat of Substitution", "level": "Low"|"Medium"|"High", "score": number, "explanation": string },
    { "force": "Threat of New Entry", "level": "Low"|"Medium"|"High", "score": number, "explanation": string },
    { "force": "Supplier Power", "level": "Low"|"Medium"|"High", "score": number, "explanation": string }
  ],
  "stp": { "segmentation": string, "targeting": string, "positioning": string },
  "sevenPs": {
    "product": string, "price": string, "place": string, "promotion": string,
    "people": string, "process": string, "physicalEvidence": string
  },
  "ansoffMatrix": {
    "marketPenetration": string,
    "productDevelopment": string,
    "marketDevelopment": string,
    "diversification": string
  }
}`;

      const { data, sources } = await callGeminiGroundedJson<
        Omit<CompanyDossier, 'mode' | 'sources' | 'researchedAt'>
      >(apiKey, prompt);

      const matched = INDUSTRY_PROFILES.some((p) => p.id === data.matchedIndustryId)
        ? data.matchedIndustryId
        : matchIndustryProfile(`${data.industry} ${data.subIndustry}`).id;

      return {
        ...data,
        matchedIndustryId: matched,
        mode: 'live',
        researchedAt: new Date().toISOString().slice(0, 10),
        sources,
      };
    } catch {
      // Fallback below
    }
  }

  await new Promise((r) => setTimeout(r, 480));
  const matchedProfile = matchIndustryProfile(company);

  return {
    companyName: company,
    industry: matchedProfile.name,
    subIndustry: `${matchedProfile.name} — Core Brand & Commercial Operations`,
    matchedIndustryId: matchedProfile.id,
    mode: 'demo',
    researchedAt: new Date().toISOString().slice(0, 10),
    sources: [],
    dataGapsDisclosed: [
      'Running in Offline Consulting Demo Mode (no live Google Search API key active). Audited revenue, latest quarterly share, and live campaign spend require connecting a Gemini API key.',
      'Internal unit economics (exact CAC, gross margin by SKU, and cohort retention) are marked as Data Gap unless supplied by your team.',
    ],
    overview: {
      backgroundAndHistory: `${company} competes within the ${matchedProfile.name} sector. Connect a live Gemini API key in the top bar to retrieve verified founding milestones, public filings, and press citations.`,
      businessModel: `${company} generates value through core product/service delivery supported by ${matchedProfile.distributionModel.toLowerCase()}`,
      productPortfolio: [
        `Core flagship ${company} product/service line addressing mainstream buyer demand`,
        `Value-tier or entry offering engineered to lower first-time adoption friction`,
        `Premium/bundled or recurring tier targeting high-lifetime-value accounts`,
      ],
      revenueStreams: [
        'Primary product or platform transactions across direct and partner channels',
        'High-margin value-add upgrades, bundles, or recurring service plans',
        'Partner/channel expansion across adjacent buyer tiers',
      ],
      targetAudience: `Primary buyers in ${matchedProfile.name} balancing quality trust, total value, and convenience.`,
      customerSegments: [
        'Price-value mainstream buyers seeking dependable everyday utility',
        'Quality-led loyalists willing to pay a modest premium for reliability',
        'Growth-focused enterprise or high-frequency repeat buyers',
      ],
      coreValueProposition: `${company} pairs credible category positioning with ${matchedProfile.pricingMechanics.toLowerCase()}`,
      brandPositioning: `Positioned as a dependable, modern challenger/incumbent in ${matchedProfile.name} emphasizing trust and ease of purchase.`,
      marketingStrategy: `Focused around ${matchedProfile.coreChannels.slice(0, 3).join(', ')}.`,
      pricingStrategy: matchedProfile.pricingMechanics,
      distributionChannels: [matchedProfile.distributionModel, 'Direct digital storefront & lead capture', 'Strategic trade/partner ecosystem'],
      geographicPresence: 'Core home-market metros with selective regional/Tier-2 expansion opportunities (Verify exact footprint in Live AI mode).',
      recentStrategicMoves: [
        `Prioritizing retention and repeat frequency across ${matchedProfile.name} core segments.`,
        `Expanding channel reach via ${matchedProfile.coreChannels[0]} and partner co-marketing.`,
        `Optimizing unit realization amidst category price sensitivity.`,
      ],
      growthOpportunities: matchedProfile.growthLevers,
      marketChallenges: [
        matchedProfile.competitiveLandscape,
        `Regulatory & compliance adherence: ${matchedProfile.regulatoryConstraints}`,
        'Defending acquisition payback as paid media auction costs rise.',
      ],
    },
    indicators: [
      {
        label: 'Annual Revenue & YoY Growth',
        value: 'Not retrieved in offline mode',
        status: 'Data Gap',
        note: 'Connect Gemini API key to retrieve latest public filings or reported revenue estimates.',
      },
      {
        label: 'Primary Pricing Architecture',
        value: 'Tiered / Value-Pack',
        status: 'Estimated',
        note: `Modeled from standard ${matchedProfile.name} commercial benchmarks.`,
      },
      {
        label: 'Core Industry KPIs to Track',
        value: matchedProfile.industryKpis.slice(0, 2).join(' · '),
        status: 'Assumption',
        note: 'Recommended primary scorecard metrics for this sector.',
      },
    ],
    competitorMatrix: [
      {
        competitor: `${matchedProfile.name} Category Leader`,
        portfolio: 'Broad full-line assortment across budget to premium',
        pricingPosition: 'Price-setter with scale margin cushion',
        targetAudience: 'Mass mainstream & institutional buyers',
        distribution: matchedProfile.distributionModel,
        digitalPresence: 'High branded search volume & broad media reach',
        keyAdvantage: 'Distribution scale and entrenched brand recall',
        strategicGap: 'Slower personalization and rigid legacy tiers',
        confidence: 'Assumption',
      },
      {
        competitor: 'Digital-First Challenger',
        portfolio: 'Focused hero SKUs or narrow high-velocity line',
        pricingPosition: 'Accessible entry tier + bundled subscriptions',
        targetAudience: 'Urban digital-first & younger cohorts',
        distribution: 'D2C, marketplaces & creator commerce',
        digitalPresence: 'Strong short-form social proof & comparison SEO',
        keyAdvantage: 'Fast creative testing and modern UX',
        strategicGap: 'Higher paid acquisition reliance & thinner offline reach',
        confidence: 'Assumption',
      },
    ],
    swot: {
      strengths: [
        `Clear alignment with ${matchedProfile.name} buyer expectations around trust and utility.`,
        `Adaptable portfolio able to serve both entry and repeat-loyalty tiers.`,
        `Foundation to scale across ${matchedProfile.coreChannels[0]}.`,
      ],
      weaknesses: [
        'Verified public financial & share benchmarks unavailable without live web search connection.',
        'Margin vulnerability if acquisition relies heavily on broad promotional discounting.',
      ],
      opportunities: matchedProfile.growthLevers,
      threats: [
        matchedProfile.competitiveLandscape,
        matchedProfile.regulatoryConstraints,
      ],
    },
    pestle: {
      political: `Sector oversight and policy incentives impacting ${matchedProfile.name}.`,
      economic: 'Buyer sensitivity to discretionary budgets, financing rates, and input inflation.',
      social: matchedProfile.customerBehavior,
      technological: 'AI-assisted discovery, digital payment/onboarding automation, and first-party CRM tracking.',
      legal: matchedProfile.regulatoryConstraints,
      environmental: 'Rising stakeholder scrutiny on packaging waste, energy intensity, and ethical sourcing.',
    },
    portersFiveForces: [
      { force: 'Competitive Rivalry', level: 'High', score: 80, explanation: matchedProfile.competitiveLandscape },
      { force: 'Buyer Power', level: 'High', score: 72, explanation: matchedProfile.buyingProcess },
      { force: 'Threat of Substitution', level: 'Medium', score: 56, explanation: 'Alternative habits or budget substitutes exist for non-committed buyers.' },
      { force: 'Threat of New Entry', level: 'Medium', score: 58, explanation: 'Digital channels lower entry barriers while distribution & trust create scale moats.' },
      { force: 'Supplier Power', level: 'Low', score: 42, explanation: 'Moderate input leverage unless constrained by specialized supply.' },
    ],
    stp: {
      segmentation: `Segmented by purchase frequency, price sensitivity, and channel preference within ${matchedProfile.name}.`,
      targeting: `Focuses on high-LTV core adopters before expanding into adjacent secondary segments.`,
      positioning: `Positions ${company} as the high-trust, friction-free value choice in ${matchedProfile.name}.`,
    },
    sevenPs: {
      product: `Core flagship offer tuned to ${matchedProfile.customerBehavior}`,
      price: matchedProfile.pricingMechanics,
      place: matchedProfile.distributionModel,
      promotion: matchedProfile.coreChannels.join(', '),
      people: 'Trained frontline sales, channel partners, and responsive customer support teams.',
      process: `Streamlined discovery-to-checkout aligned to: ${matchedProfile.buyingProcess}`,
      physicalEvidence: 'Verified customer outcomes, recognizable packaging/UI polish, and SLA credibility.',
    },
    ansoffMatrix: {
      marketPenetration: `Lift repeat purchase rate among existing ${company} buyers via loyalty triggers and bundles.`,
      productDevelopment: `Add high-margin adjacent SKUs or service tiers requested by top 20% customers.`,
      marketDevelopment: `Expand distribution footprint into under-penetrated regional tiers and partner channels.`,
      diversification: `Explore strategic B2B/institutional partnerships or complementary ecosystem extensions.`,
    },
  };
}

// =========================================================================
// 3. STRATEGIC CONSULTING CENTRE (PARTS 1, 3, 4, 5, 7, 8, 9)
// =========================================================================
export async function generateStrategicConsultingReport(params: {
  companyName: string;
  industryId: IndustryProfileId;
  practiceId: ConsultingPracticeId;
  engagementMode: EngagementModeId;
  question: string;
  companyContext?: CompanyDossier | null;
  frameworkSession?: SavedFrameworkSession | null;
}): Promise<StrategicConsultingReport> {
  const { apiKey } = resolveActiveApiKey();
  const industryProfile =
    INDUSTRY_PROFILES.find((p) => p.id === params.industryId) || INDUSTRY_PROFILES[0];
  const practice =
    CONSULTING_PRACTICES.find((p) => p.id === params.practiceId) || CONSULTING_PRACTICES[0];
  const engagement =
    ENGAGEMENT_MODES.find((e) => e.id === params.engagementMode) || ENGAGEMENT_MODES[0];

  const targetCompany =
    params.companyName.trim() ||
    params.companyContext?.companyName ||
    `${industryProfile.name} Client`;

  const fwDigest = params.frameworkSession
    ? `COMPLETED FRAMEWORK INTELLIGENCE (${params.frameworkSession.frameworkNames.join(', ')}):
- Executive Synthesis: ${params.frameworkSession.synthesis?.consolidatedRecommendation || params.frameworkSession.analyses[0]?.executiveSummary || ''}
- Key Framework Findings: ${params.frameworkSession.analyses.flatMap((a) => a.findingsAndInterpretation.slice(0, 2)).join(' | ')}
- Framework Risks & Gaps: ${params.frameworkSession.analyses.flatMap((a) => a.gapsAndRisks.slice(0, 1)).join(' | ')}
- Framework Priority Actions: ${params.frameworkSession.analyses.flatMap((a) => a.actionableRecommendations.slice(0, 1).map((r) => `${r.action} (${r.horizon})`)).join(' | ')}`
    : '';

  if (apiKey) {
    try {
      const prompt = `Produce an authoritative Management & Marketing Consulting deliverable.
CLIENT / COMPANY: "${targetCompany}"
INDUSTRY PROFILE: ${industryProfile.name}
- Industry Customer Behaviour: ${industryProfile.customerBehavior}
- Buying Process: ${industryProfile.buyingProcess}
- Distribution Model: ${industryProfile.distributionModel}
- Pricing Mechanics: ${industryProfile.pricingMechanics}
- Core KPIs: ${industryProfile.industryKpis.join(', ')}
- Regulatory Constraints: ${industryProfile.regulatoryConstraints}

${serializeCompanyContext(params.companyContext)}
${fwDigest}

CHOSEN CONSULTING PRACTICE: ${practice.label} (${practice.shortDesc})
ENGAGEMENT FORMAT: ${engagement.label} (${engagement.desc})
CLIENT QUESTION / BRIEF: "${params.question}"

ADAPTATION RULE:
- If Engagement Format is "Quick Business Answer", keep lists tight (1–2 crisp points per block) so it reads fast while retaining logic and actionability.
- If Engagement Format is "Strategic Consulting Report" or deep modes, provide thorough McKinsey/BCG/CMO-grade depth tailored specifically to ${targetCompany} in ${industryProfile.name}.
- If COMPLETED FRAMEWORK INTELLIGENCE is supplied above, directly integrate its findings into Problem Identification, Strategic Analysis, and Roadmap sequencing.
- For EVERY roadmap action, specify: What to do, Why, How to execute, Owner, Resources required, What could go wrong, and Outcome KPI.
- Never fabricate facts. Clearly separate Verified Facts, Estimates/Assumptions, and Data Gaps.

Return ONLY valid JSON:
{
  "evidenceDisclosure": {
    "verifiedFacts": [string, string],
    "estimatesAndAssumptions": [string, string],
    "dataGaps": [string]
  },
  "executiveSummary": {
    "centralIssue": string,
    "opportunity": string,
    "coreDirective": string
  },
  "currentSituation": {
    "summary": string,
    "internalFactors": [string, string],
    "externalFactors": [string, string]
  },
  "problemIdentification": {
    "coreProblem": string,
    "rootCauses": [string, string],
    "symptoms": [string, string],
    "priorityOrder": [string, string]
  },
  "strategicAnalysis": {
    "frameworksApplied": [
      { "framework": string, "whyRelevant": string, "companyApplication": string },
      { "framework": string, "whyRelevant": string, "companyApplication": string }
    ],
    "practiceDeepDive": [
      { "dimension": string, "diagnosis": string, "intervention": string },
      { "dimension": string, "diagnosis": string, "intervention": string },
      { "dimension": string, "diagnosis": string, "intervention": string }
    ]
  },
  "alternatives": [
    {
      "title": string,
      "summary": string,
      "advantages": [string, string],
      "disadvantages": [string, string],
      "estimatedCostLevel": string,
      "riskLevel": "Low"|"Medium"|"High",
      "feasibility": "High"|"Medium"|"Low"
    },
    {
      "title": string,
      "summary": string,
      "advantages": [string, string],
      "disadvantages": [string, string],
      "estimatedCostLevel": string,
      "riskLevel": "Low"|"Medium"|"High",
      "feasibility": "High"|"Medium"|"Low"
    }
  ],
  "finalRecommendation": {
    "chosenStrategy": string,
    "whySuperior": string,
    "expectedBusinessImpact": string
  },
  "roadmap": [
    {
      "horizon": "Immediate (0–30 Days)",
      "whatToDo": string, "whyItMatters": string, "howToExecute": string,
      "owner": string, "resourcesRequired": string, "whatCouldGoWrong": string, "outcomeMetric": string
    },
    {
      "horizon": "Short-Term (31–90 Days)",
      "whatToDo": string, "whyItMatters": string, "howToExecute": string,
      "owner": string, "resourcesRequired": string, "whatCouldGoWrong": string, "outcomeMetric": string
    },
    {
      "horizon": "Medium-Term (3–6 Months)",
      "whatToDo": string, "whyItMatters": string, "howToExecute": string,
      "owner": string, "resourcesRequired": string, "whatCouldGoWrong": string, "outcomeMetric": string
    },
    {
      "horizon": "Long-Term (6–12 Months)",
      "whatToDo": string, "whyItMatters": string, "howToExecute": string,
      "owner": string, "resourcesRequired": string, "whatCouldGoWrong": string, "outcomeMetric": string
    }
  ],
  "performanceMeasurement": [
    { "kpi": string, "measurementMethod": string, "suggestedTarget": string, "assumption": string },
    { "kpi": string, "measurementMethod": string, "suggestedTarget": string, "assumption": string },
    { "kpi": string, "measurementMethod": string, "suggestedTarget": string, "assumption": string }
  ],
  "risksAndMitigation": [
    { "risk": string, "severity": "High"|"Medium"|"Low", "mitigation": string },
    { "risk": string, "severity": "High"|"Medium"|"Low", "mitigation": string }
  ],
  "finalTakeaway": string
}`;

      const { data, sources } = await callGeminiGroundedJson<
        Omit<
          StrategicConsultingReport,
          'id' | 'companyName' | 'industryName' | 'practiceId' | 'engagementMode' | 'question' | 'mode' | 'generatedAt' | 'sources' | 'followUps'
        >
      >(apiKey, prompt);

      return {
        ...data,
        id: `rep-${Date.now()}`,
        companyName: targetCompany,
        industryName: industryProfile.name,
        practiceId: params.practiceId,
        engagementMode: params.engagementMode,
        question: params.question,
        mode: 'live',
        generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources,
        followUps: [],
      };
    } catch {
      // Fallback below
    }
  }

  await new Promise((r) => setTimeout(r, 520));
  const ctxLoaded = Boolean(params.companyContext && params.companyContext.companyName.toLowerCase() === targetCompany.toLowerCase());

  return {
    id: `rep-${Date.now()}`,
    companyName: targetCompany,
    industryName: industryProfile.name,
    practiceId: params.practiceId,
    engagementMode: params.engagementMode,
    question: params.question,
    mode: 'demo',
    generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    sources: [],
    evidenceDisclosure: {
      verifiedFacts: ctxLoaded && params.companyContext?.sources.length
        ? [`Company dossier loaded for ${targetCompany} with ${params.companyContext.sources.length} cited web sources.`]
        : [`Industry mechanics anchored on verified structural rules for ${industryProfile.name} (${industryProfile.distributionModel}).`],
      estimatesAndAssumptions: [
        `Targets and budget bands below are directional consulting assumptions scaled for ${industryProfile.name}.`,
        'KPI target ranges assume baseline tracking hygiene across CRM, channel attribution, and unit contribution margin.',
      ],
      dataGaps: [
        'Offline Demo Mode active: connect a Google Gemini API key to retrieve live financial filings, recent campaign launches, and real-time competitor moves.',
        `Exact internal historical CAC, repeat cohort curves, and dealer/channel margins for ${targetCompany} are not yet supplied.`,
      ],
    },
    executiveSummary: {
      centralIssue: `In response to "${params.question}", ${targetCompany} must bridge commercial execution gaps in ${practice.label} tailored to ${industryProfile.name}'s buying reality (${industryProfile.buyingProcess}).`,
      opportunity: `Capturing unaddressed buyer demand through ${industryProfile.growthLevers[0]} and ${industryProfile.growthLevers[1] || 'disciplined channel focus'} can expand profitable market share without margin-destroying price wars.`,
      coreDirective: `Execute a disciplined 2-stage ${practice.label} pivot: lock down high-intent conversion and unit retention in Days 1–90 before scaling broader channel expansion across Months 3–12.`,
    },
    currentSituation: {
      summary: `${targetCompany} operates within ${industryProfile.name}, where ${industryProfile.customerBehavior}`,
      internalFactors: [
        ctxLoaded && params.companyContext
          ? `Active positioning: ${params.companyContext.overview.brandPositioning}`
          : `Core pricing & commercial mechanics rely on ${industryProfile.pricingMechanics}`,
        `Primary growth levers currently center on ${industryProfile.coreChannels.slice(0, 2).join(' and ')}.`,
      ],
      externalFactors: [
        `Competitive reality: ${industryProfile.competitiveLandscape}`,
        `Regulatory boundary: ${industryProfile.regulatoryConstraints}`,
      ],
    },
    problemIdentification: {
      coreProblem: `Misalignment between generic top-of-funnel spend and the specific decision friction buyers experience during ${industryProfile.buyingProcess}`,
      rootCauses: [
        `Insufficient differentiation along ${practice.focusAreas[0]} and ${practice.focusAreas[1]}, forcing reliance on discounts or broad reach.`,
        `Under-instrumented handoff across ${industryProfile.distributionModel}, leaking high-intent buyers mid-funnel.`,
      ],
      symptoms: [
        'Rising customer acquisition cost alongside flat repeat purchase or trial-to-paid conversion.',
        'Sales/channel partners reverting to price concessions rather than value defense.',
      ],
      priorityOrder: [
        `Priority 1: Fix high-intent conversion & ${practice.focusAreas[0]} (fastest payback).`,
        `Priority 2: Re-architect ${industryProfile.pricingMechanics} & retention loops before scaling media spend.`,
      ],
    },
    strategicAnalysis: {
      frameworksApplied: params.frameworkSession
        ? params.frameworkSession.analyses.slice(0, 3).map((fa) => ({
            framework: `${fa.frameworkName} (Connected Framework Analysis)`,
            whyRelevant: `Applied directly from your completed Framework Centre session (${fa.dataConfidence}).`,
            companyApplication: `${fa.executiveSummary} Key priority: ${fa.actionableRecommendations[0]?.action || fa.findingsAndInterpretation[0] || ''}`,
          }))
        : [
            {
              framework: `${practice.label} Diagnostic + Industry Value Chain`,
              whyRelevant: `Matches ${targetCompany}'s ${engagement.label} goal directly against ${industryProfile.name}'s channel and buyer economics.`,
              companyApplication: `Maps how ${targetCompany} moves buyers from initial trigger across ${industryProfile.distributionModel} while protecting ${industryProfile.industryKpis[0]}.`,
            },
            {
              framework: 'STP + Unit Economics Trade-Off Matrix',
              whyRelevant: 'Prevents spreading limited marketing budget thinly across low-margin segments.',
              companyApplication: `Concentrates ${targetCompany}'s resources on top-converting customer cohorts and high-margin offers first.`,
            },
          ],
      practiceDeepDive: practice.focusAreas.slice(0, 3).map((area, idx) => ({
        dimension: area,
        diagnosis: `Current execution in ${area} leaves value uncaptured when buyers compare ${targetCompany} against ${industryProfile.name} rivals.`,
        intervention: idx === 0
          ? `Reposition ${targetCompany}'s primary offer hook around verifiable proof on ${industryProfile.coreChannels[0]}.`
          : idx === 1
            ? `Introduce structured value-tier packaging aligned with ${industryProfile.pricingMechanics}.`
            : `Deploy 30/60/90-day post-purchase triggers tailored to ${industryProfile.industryKpis[1] || 'repeat retention'}.`,
      })),
    },
    alternatives: [
      {
        title: `Option A: High-Intent Value Differentiation & Retention First (Recommended)`,
        summary: `Focus ${targetCompany}'s ${practice.label} budget on high-intent conversion, sharper proof assets, and loyalty retention within core profitable segments.`,
        advantages: [
          'Fastest CAC payback (typically 60–90 days) with minimal margin dilution.',
          `Builds durable ${industryProfile.name} moat around ${industryProfile.growthLevers[0]}.`,
        ],
        disadvantages: [
          'Slower initial headline volume growth compared to mass discount blitzes.',
          'Requires tight coordination between marketing, sales/channel, and product teams.',
        ],
        estimatedCostLevel: 'Moderate (Reallocates ~25–35% of existing spend)',
        riskLevel: 'Low',
        feasibility: 'High',
      },
      {
        title: 'Option B: Aggressive Volume Expansion & Promotional Penetration',
        summary: `Deploy heavy top-of-funnel media plus introductory price incentives to win rapid trial across ${industryProfile.distributionModel}.`,
        advantages: [
          'Accelerates short-term unit volume and shelf/category visibility.',
          'Pressures slower incumbents in price-elastic segments.',
        ],
        disadvantages: [
          'Compresses gross margins and risks attracting deal-hunters with high churn.',
          'Vulnerable to swift competitor price-matching retaliation.',
        ],
        estimatedCostLevel: 'High (Requires +40–60% incremental promotional & media budget)',
        riskLevel: 'High',
        feasibility: 'Medium',
      },
      {
        title: 'Option C: Selective Niche Partner / B2B2C Co-Distribution',
        summary: `Partner with non-competing ecosystems or institutional channels inside ${industryProfile.name} to acquire customers via bundled trust.`,
        advantages: [
          'Low upfront paid media risk; rides existing partner credibility.',
          'Strong fit where regulatory or trust barriers slow direct cold acquisition.',
        ],
        disadvantages: [
          'Longer commercial negotiation and onboarding cycle (3–6 months).',
          'Shared margin split with distribution partners.',
        ],
        estimatedCostLevel: 'Low–Moderate (Co-marketing & revenue-share model)',
        riskLevel: 'Medium',
        feasibility: 'Medium',
      },
    ],
    finalRecommendation: {
      chosenStrategy: `Option A (High-Intent Value Differentiation & Retention First) sequenced with selective elements of Option C in Quarter 2.`,
      whySuperior: `For ${targetCompany} in ${industryProfile.name}, fixing buyer trust, channel conversion, and pricing architecture yields immediate unit-margin lift without burning capital in undifferentiated ad auctions.`,
      expectedBusinessImpact: `Assumed 15–25% improvement in acquisition efficiency and stronger repeat contribution within 2 quarters (Assumption — validate against internal baseline).`,
    },
    roadmap: [
      {
        horizon: 'Immediate (0–30 Days)',
        whatToDo: `Audit current ${practice.label} assets, competitor pricing gaps, and highest-leaking step in ${industryProfile.buyingProcess}.`,
        whyItMatters: 'Stops wasted spend on low-converting traffic before launching new initiatives.',
        howToExecute: `Run a 2-week diagnostic across top 3 landing/channel journeys, interview 10–15 recent lost buyers, and rewrite core value proof.`,
        owner: 'Marketing Lead + Sales / Channel Head',
        resourcesRequired: 'Internal analytics access, CRM export, 15 customer interviews',
        whatCouldGoWrong: 'Team relies on internal opinions instead of real customer/lost-deal evidence.',
        outcomeMetric: 'Baseline diagnostic scorecard & top 3 friction points signed off',
      },
      {
        horizon: 'Short-Term (31–90 Days)',
        whatToDo: `Launch targeted pilot across ${industryProfile.coreChannels[0]} and ${industryProfile.coreChannels[1] || 'high-intent search'} paired with revised value tiers.`,
        whyItMatters: 'Validates message-market fit and willingness to pay with measurable ROI before full budget commitment.',
        howToExecute: `A/B test 2 distinct positioning hooks against high-intent segments; equip channel partners with comparison battlecards.`,
        owner: 'Growth / Brand Manager & Performance Lead',
        resourcesRequired: 'Pilot campaign budget (20% of quarterly media), updated creative & comparison pages',
        whatCouldGoWrong: 'Competitor matches promo offer or landing page experience lags ad promise.',
        outcomeMetric: `${industryProfile.industryKpis[0]} & Pilot Conversion Rate lift vs. control`,
      },
      {
        horizon: 'Medium-Term (3–6 Months)',
        whatToDo: `Scale winning acquisition lever and deploy post-purchase retention / cross-sell sequence for ${targetCompany}.`,
        whyItMatters: 'Compounds Customer Lifetime Value so acquisition payback shortens sustainably.',
        howToExecute: `Roll out automated 30/60/90-day onboarding, referral incentives, and ${industryProfile.growthLevers[0]}.`,
        owner: 'CRM / Retention Lead & Product Marketing',
        resourcesRequired: 'Lifecycle automation workflows, loyalty/bundle SKU setup',
        whatCouldGoWrong: 'Over-messaging customers without genuine value triggers unsubscribe/churn.',
        outcomeMetric: `${industryProfile.industryKpis[1] || 'Repeat Rate'} & Net Revenue Retention`,
      },
      {
        horizon: 'Long-Term (6–12 Months)',
        whatToDo: `Expand into adjacent segments/channels via ${industryProfile.growthLevers[1] || 'market development'} and institutionalize quarterly brand tracking.`,
        whyItMatters: 'Builds a defensible long-term brand and distribution moat.',
        howToExecute: `Execute regional/segment rollout backed by Phase 2 unit economics and quarterly competitor price-value audits.`,
        owner: 'CMO / Head of Strategy',
        resourcesRequired: 'Dedicated expansion budget & quarterly brand research tracker',
        whatCouldGoWrong: 'Premature expansion dilutes core operational quality or channel conflict erupts.',
        outcomeMetric: 'Incremental market share & blended LTV:CAC ratio',
      },
    ],
    performanceMeasurement: [
      {
        kpi: industryProfile.industryKpis[0] || 'Acquisition Efficiency',
        measurementMethod: 'Weekly channel attribution paired with CRM closed-won / fulfilled orders',
        suggestedTarget: '+15% to +22% improvement over baseline',
        assumption: 'Assumes landing & channel friction fixes ship within 45 days',
      },
      {
        kpi: industryProfile.industryKpis[1] || 'Repeat / Retention Rate',
        measurementMethod: 'Cohort repeat tracking at 30, 60, and 90 days post-acquisition',
        suggestedTarget: '+10% relative lift in 90-day repeat cohort',
        assumption: 'Assumes product delivery SLA meets customer promise',
      },
      {
        kpi: industryProfile.industryKpis[3] || 'Contribution Margin',
        measurementMethod: 'Net revenue minus COGS, shipping/fulfillment, and blended marketing spend',
        suggestedTarget: 'Maintain or expand gross margin by +200 bps',
        assumption: 'Assumes disciplined promo cap and value-tier mix shift',
      },
    ],
    risksAndMitigation: [
      {
        risk: `Competitor price retaliation or aggressive channel rebates in ${industryProfile.name}`,
        severity: 'High',
        mitigation: 'Anchor defense on value-added bundles, reliability SLAs, and loyalty perks rather than permanent base-price cuts.',
      },
      {
        risk: `Compliance or claim scrutiny (${industryProfile.regulatoryConstraints})`,
        severity: 'Medium',
        mitigation: 'Require legal/brand claim sign-off on all comparative copy and substantiate metrics with dated sources.',
      },
    ],
    finalTakeaway: `${targetCompany} wins in ${industryProfile.name} by replacing generic promotion with disciplined ${practice.label}: fix conversion bottlenecks first, protect unit margin through value packaging, and scale only the channels backed by verified cohort payback.`,
    followUps: [],
  };
}

export async function askStrategicFollowUp(
  report: StrategicConsultingReport,
  followUpQuestion: string,
  companyContext?: CompanyDossier | null
): Promise<{ answer: string; mode: ExecutionMode }> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `You are continuing a live consulting session for "${report.companyName}" (${report.industryName}).
${serializeCompanyContext(companyContext)}
PREVIOUS RECOMMENDATION: ${report.finalRecommendation.chosenStrategy}
EXPECTED IMPACT: ${report.finalRecommendation.expectedBusinessImpact}
ORIGINAL QUESTION: ${report.question}

USER FOLLOW-UP QUESTION: "${followUpQuestion}"

Provide a sharp, executive-grade, company-specific answer (under 220 words). Use concrete numbers/assumptions clearly labeled as assumptions, consider financial/competitive trade-offs, and keep every bullet actionable.`;

      const { text } = await callGeminiGroundedText(apiKey, prompt);
      if (text) return { answer: text, mode: 'live' };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 340));
  const q = followUpQuestion.toLowerCase();

  if (q.includes('20%') || q.includes('budget')) {
    return {
      mode: 'demo',
      answer: `If ${report.companyName}'s marketing budget is cut by 20%:\n\n1. Pause broad top-of-funnel awareness flights immediately and protect high-intent search, comparison assets, and CRM retention flows (highest payback per dollar).\n2. Shift creative production to customer proof, founder/expert short-form clips, and partner co-marketing rather than expensive studio shoots.\n3. Reallocate saved trade/promo spend strictly toward proven 60-day repeat cohorts—preserving ~90% of projected revenue impact at 80% spend (Assumption).`,
    };
  }
  if (q.includes('competitor') || q.includes('react')) {
    return {
      mode: 'demo',
      answer: `Expected competitor reaction in ${report.industryName}:\n\n1. Incumbents typically respond within 4–6 weeks via temporary tactical discounts or heavier bidding on your brand keywords.\n2. Do NOT enter a symmetric discount race. Counter using bundled value-adds, longer warranty/SLA guarantees, and loyalty switching incentives.\n3. Track share-of-voice and competitor promo cadence bi-weekly in Company 360° & News Radar.`,
    };
  }
  if (q.includes('board') || q.includes('cmo') || q.includes('defend')) {
    return {
      mode: 'demo',
      answer: `How a CMO defends this plan to the Board:\n\n1. Anchor on capital efficiency first: explain that Days 1–90 fix funnel conversion and retention leaks BEFORE scaling incremental ad budget.\n2. Present Base vs. Downside sensitivity: show that even under conservative conversion assumptions, contribution margin improves by cutting low-ROI spend.\n3. Commit to explicit 90-day Stage-Gate KPIs (${report.performanceMeasurement.map((p) => p.kpi).join(', ')}) so the board retains full downside control.`,
    };
  }
  return {
    mode: 'demo',
    answer: `Regarding "${followUpQuestion}" for ${report.companyName} (${report.industryName}):\n\n• Strategic Rationale: ${report.finalRecommendation.whySuperior}\n• Key Supporting Assumptions: ${report.evidenceDisclosure.estimatesAndAssumptions[0]}\n• Financial Guardrail: Ring-fence Days 1–90 spend behind strict payback gates and re-evaluate Option C (partner co-distribution) if CAC rises above target.`,
  };
}

// =========================================================================
// 4. INDUSTRY ANALYSIS & DUAL MARKET SIZING (PART 6.2)
// =========================================================================
export async function generateIndustrySizing(
  industry: string,
  region: string,
  companyContext?: CompanyDossier | null
): Promise<IndustrySizingResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Provide an Industry Analysis & Dual Market Sizing baseline for "${industry}" in "${region || 'Global'}".
${serializeCompanyContext(companyContext)}
Clearly list key sizing assumptions and mark whether each baseline input is Verified, Estimated, or Assumption.
Return ONLY valid JSON:
{
  "industryName": string,
  "region": string,
  "cagrPct": number,
  "maturityStage": "Emerging"|"Growth"|"Mature"|"Consolidating",
  "totalMarketBillions": number,
  "demandDrivers": [string, string, string],
  "consumerShifts": [string, string, string],
  "barriersToEntry": [string, string, string],
  "assumptions": [
    { "parameter": string, "assumption": string, "status": "Verified"|"Estimated"|"Assumption" },
    { "parameter": string, "assumption": string, "status": "Verified"|"Estimated"|"Assumption" },
    { "parameter": string, "assumption": string, "status": "Verified"|"Estimated"|"Assumption" }
  ],
  "topDown": { "totalBillions": number, "serviceablePct": number, "capturePct": number, "notes": [string, string] },
  "bottomUp": { "customerCount": number, "purchasesPerYear": number, "avgSellingPrice": number, "notes": [string, string] }
}`;
      const { data, sources } = await callGeminiGroundedJson<Omit<IndustrySizingResult, 'mode' | 'sources'>>(
        apiKey,
        prompt
      );
      return {
        ...data,
        companyContext: companyContext?.companyName,
        mode: 'live',
        sources,
      };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 420));
  return {
    industryName: industry,
    region: region || 'Global',
    companyContext: companyContext?.companyName,
    mode: 'demo',
    sources: [],
    cagrPct: 13.8,
    maturityStage: 'Growth',
    totalMarketBillions: 28.4,
    demandDrivers: [
      `Rising digital discovery and omnichannel purchasing across ${region || 'core metro regions'}.`,
      `Shift toward convenience-led bundles and higher quality benchmarks in ${industry}.`,
      'Expansion of specialized partner channels and creator-assisted trust.',
    ],
    consumerShifts: [
      'Buyers increasingly verify peer proof and total-cost transparency before committing.',
      'Growing willingness to pay for dependable service SLAs over cheapest-only substitutes.',
      'Preference for flexible tiers over rigid long-term contracts.',
    ],
    barriersToEntry: [
      'Earning initial customer trust against established incumbents.',
      'Rising customer acquisition costs across competitive search and social auctions.',
      'Distribution coverage and consistent fulfillment quality.',
    ],
    assumptions: [
      { parameter: 'TAM Baseline ($28.4B)', assumption: `Simulated category benchmark for ${industry} (verify against syndicated report in Live AI mode).`, status: 'Estimated' },
      { parameter: 'Serviceable Share (16%)', assumption: `Filters global category to ${region || 'target'} reachable segment.`, status: 'Assumption' },
      { parameter: 'Bottom-Up Active Buyers', assumption: '42,000 reachable target accounts/households at 4 purchases/yr @ $48 AOV.', status: 'Assumption' },
    ],
    topDown: {
      totalBillions: 28.4,
      serviceablePct: 16,
      capturePct: 2.2,
      notes: [
        `Starts with $28.4B estimated ${industry} spend.`,
        `Filters to 16% serviceable segment in ${region || 'target markets'}.`,
      ],
    },
    bottomUp: {
      customerCount: 42000,
      purchasesPerYear: 4,
      avgSellingPrice: 48,
      notes: [
        'Models 42,000 reachable active buyers via direct & partner channels.',
        'Assumes 4 repeat purchases/yr at $48 average order value.',
      ],
    },
  };
}

// =========================================================================
// 5. MARKET SHARE, PLC & PRICING STRATEGY CONSULTING
// =========================================================================
export async function generateSharePlcPricing(
  subject: string,
  companyContext?: CompanyDossier | null
): Promise<SharePlcPricingResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Act as a Senior Marketing Strategy & Pricing Consultant analyzing: "${subject}".
${serializeCompanyContext(companyContext)}
Return Market Share estimates of real-life brands (clearly tag "Verified" vs "Estimated"), Product Life Cycle (PLC) diagnosis, and Pricing Strategy recommendations.
Return ONLY valid JSON:
{
  "subject": string,
  "marketShare": [{ "brand": string, "sharePct": number, "trend": "Rising"|"Steady"|"Declining", "status": "Verified"|"Estimated", "note": string }],
  "hhiScore": number,
  "concentrationLabel": "Fragmented"|"Moderately Concentrated"|"Leader-Dominated",
  "shareConsultingTips": [string, string, string],
  "plc": {
    "currentStage": "Introduction"|"Growth"|"Maturity"|"Decline",
    "stageIndex": number,
    "diagnosis": string,
    "marketingPlaybook": [string, string],
    "distributionPlaybook": [string, string],
    "retentionPlaybook": [string, string]
  },
  "pricing": {
    "recommendedModel": string,
    "rationale": string,
    "evaluatedModels": [
      { "model": "Value-Based Pricing", "fit": "Best Fit"|"Viable"|"Avoid", "summary": string },
      { "model": "Tiered / Good-Better-Best", "fit": "Best Fit"|"Viable"|"Avoid", "summary": string },
      { "model": "Penetration Pricing", "fit": "Best Fit"|"Viable"|"Avoid", "summary": string },
      { "model": "Psychological / Bundle Pricing", "fit": "Best Fit"|"Viable"|"Avoid", "summary": string }
    ],
    "simulatorDefaults": { "basePrice": number, "unitCost": number, "monthlyVolume": number, "elasticity": number }
  }
}`;
      const { data, sources } = await callGeminiGroundedJson<Omit<SharePlcPricingResult, 'mode' | 'sources'>>(
        apiKey,
        prompt
      );
      return { ...data, mode: 'live', sources };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 450));
  const marketShare = [
    { brand: 'Category Leader', sharePct: 32, trend: 'Steady' as const, status: 'Estimated' as const, note: 'Dominates mainstream shelf & search recall (Illustrative benchmark)' },
    { brand: 'Fast Challenger', sharePct: 23, trend: 'Rising' as const, status: 'Estimated' as const, note: 'Winning urban & digital-first buyers' },
    { brand: 'Legacy Incumbent', sharePct: 19, trend: 'Declining' as const, status: 'Estimated' as const, note: 'Losing share due to rigid legacy pricing tiers' },
    { brand: 'Value Specialist', sharePct: 14, trend: 'Rising' as const, status: 'Estimated' as const, note: 'Expanding rapidly in Tier-2 value segments' },
    { brand: 'Niche & Long-Tail', sharePct: 12, trend: 'Steady' as const, status: 'Estimated' as const, note: 'Fragmented specialty competitors' },
  ];
  const hhi = marketShare.reduce((acc, m) => acc + m.sharePct * m.sharePct, 0);

  return {
    subject,
    mode: 'demo',
    sources: [],
    marketShare,
    hhiScore: hhi,
    concentrationLabel: hhi > 2500 ? 'Leader-Dominated' : hhi > 1500 ? 'Moderately Concentrated' : 'Fragmented',
    shareConsultingTips: [
      `Target the Legacy Incumbent's dissatisfied mid-tier buyers with a concrete value-and-service switch campaign.`,
      'Avoid head-on price cuts against the Category Leader; win an underserved customer occasion first.',
      'Use tiered bundling to increase share-of-wallet among repeat buyers.',
    ],
    plc: {
      currentStage: 'Growth',
      stageIndex: 1,
      diagnosis: `${subject} reflects late Growth dynamics: buyer awareness is established, challengers are crowding in, and pricing + experience differentiation separate profitable leaders.`,
      marketingPlaybook: [
        'Shift creative from generic category education to side-by-side value proof and verified outcomes.',
        'Capture bottom-of-funnel comparison search queries and expert demonstration content.',
      ],
      distributionPlaybook: [
        'Expand selectively from core digital channels into high-velocity partner/omnichannel placements.',
        'Remove onboarding friction with risk-reversed starter kits or trial SLAs.',
      ],
      retentionPlaybook: [
        'Introduce annual or replenishment loyalty perks before rivals imitate your feature set.',
        'Track 60-day repeat usage and trigger proactive customer success outreach on drop-off.',
      ],
    },
    pricing: {
      recommendedModel: 'Tiered Value-Based Pricing (Good / Better / Best)',
      rationale: `Anchors ${subject} on quantifiable customer value while giving budget-conscious buyers a clear entry rung and power buyers a margin-rich flagship tier.`,
      evaluatedModels: [
        { model: 'Tiered / Good-Better-Best', fit: 'Best Fit', summary: 'Captures entry, core, and premium willingness-to-pay simultaneously.' },
        { model: 'Value-Based Pricing', fit: 'Best Fit', summary: 'Protects gross margin by pricing around buyer outcomes rather than cost-plus.' },
        { model: 'Penetration Pricing', fit: 'Viable', summary: 'Use strictly for time-boxed 60-day launch trials with an explicit upgrade path.' },
        { model: 'Psychological / Bundle Pricing', fit: 'Viable', summary: 'Lift average order value via accessory/service bundles instead of flat discounts.' },
      ],
      simulatorDefaults: {
        basePrice: 59,
        unitCost: 18,
        monthlyVolume: 1200,
        elasticity: 1.3,
      },
    },
  };
}

// =========================================================================
// 6. AD & PROMOTIONAL CAMPAIGN CONSULTATION (PART 6.3)
// =========================================================================
export async function generateCampaignBlueprint(
  brief: {
    product: string;
    goal: string;
    audience: string;
    budget: string;
    tone: string;
  },
  companyContext?: CompanyDossier | null
): Promise<CampaignBlueprintResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Create a full 360-degree Ad & Promotional Campaign Blueprint.
${serializeCompanyContext(companyContext)}
BRIEF: Product: ${brief.product} | Goal: ${brief.goal} | Target Audience: ${brief.audience} | Budget: ${brief.budget} | Tone: ${brief.tone}

Return ONLY valid JSON:
{
  "productName": string,
  "bigIdea": string,
  "hookLine": string,
  "audiencePsychographics": {
    "buyerProfile": string,
    "keyPainPoints": [string, string, string],
    "emotionalTriggers": [string, string]
  },
  "budgetAndOutcomes": {
    "recommendedMonthlyBudget": string,
    "expectedOutcomes": [string, string],
    "measurementKpis": [string, string, string]
  },
  "channelMix": [
    { "channel": "Meta / Instagram", "sharePct": number, "role": string },
    { "channel": "Google Search", "sharePct": number, "role": string },
    { "channel": "YouTube & Video", "sharePct": number, "role": string },
    { "channel": "Creators & Influencers", "sharePct": number, "role": string },
    { "channel": "OOH / Experiential", "sharePct": number, "role": string }
  ],
  "adVariants": [
    { "channel": "Google Search", "headline1": string (<=30 chars), "headline2": string (<=30 chars), "description": string (<=90 chars) },
    { "channel": "Meta / Instagram", "headline1": string (<=30 chars), "headline2": string (<=30 chars), "description": string (<=90 chars) },
    { "channel": "LinkedIn / YouTube", "headline1": string (<=30 chars), "headline2": string (<=30 chars), "description": string (<=90 chars) }
  ],
  "influencerConcepts": [
    { "creatorTier": string, "concept": string, "deliverable": string },
    { "creatorTier": string, "concept": string, "deliverable": string }
  ],
  "caseStudies": [
    { "brand": string, "campaign": string, "whatTheyDid": string, "whyItWorked": string, "lesson": string },
    { "brand": string, "campaign": string, "whatTheyDid": string, "whyItWorked": string, "lesson": string }
  ]
}`;
      const { data, sources } = await callGeminiGroundedJson<Omit<CampaignBlueprintResult, 'mode' | 'sources'>>(
        apiKey,
        prompt
      );
      return {
        ...data,
        companyContext: companyContext?.companyName,
        adVariants: (data.adVariants || []).map((a) => ({
          ...a,
          headline1: clampAd(a.headline1, 30),
          headline2: clampAd(a.headline2, 30),
          description: clampAd(a.description, 90),
        })),
        mode: 'live',
        sources,
      };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 460));
  return {
    productName: brief.product,
    companyContext: companyContext?.companyName,
    mode: 'demo',
    sources: [],
    bigIdea: `"Zero-Friction Everyday Upgrade" — proving directly how ${brief.product} removes the hidden cost/time waste ${brief.audience || 'modern buyers'} endure with legacy options.`,
    hookLine: `Stop overpaying for outdated alternatives. Switch to ${brief.product}.`,
    audiencePsychographics: {
      buyerProfile: brief.audience || (companyContext?.overview.targetAudience || 'Value-conscious, digitally savvy comparison buyers'),
      keyPainPoints: [
        'Skepticism toward exaggerated ad promises without third-party proof.',
        'Hidden fees, inconsistent quality, or slow onboarding with legacy providers.',
        'Difficulty comparing real value vs. sticker price quickly.',
      ],
      emotionalTriggers: [
        'Confidence of making a smarter, peer-validated switch.',
        'Immediate relief from everyday friction or wasted spend.',
      ],
    },
    budgetAndOutcomes: {
      recommendedMonthlyBudget: brief.budget || '$10,000–$25,000/month phased pilot (70% proven high-intent / 30% creative testing)',
      expectedOutcomes: [
        `Validated top 2 creative hooks driving lower cost-per-trial within 30 days (Assumption).`,
        `Lift in branded search volume and comparison-page conversion rate across ${brief.goal || 'core funnel'}.`,
      ],
      measurementKpis: [
        'Blended Customer Acquisition Cost (CAC) vs. 90-day Contribution Margin',
        'High-Intent Landing Page Conversion Rate (%)',
        'Return on Ad Spend (ROAS) & 30-day Repeat/Activation Rate',
      ],
    },
    channelMix: [
      { channel: 'Meta / Instagram', sharePct: 32, role: 'Proof-led short-form video & dynamic retargeting' },
      { channel: 'Google Search', sharePct: 28, role: 'Capturing high-intent switch & comparison searches' },
      { channel: 'Creators & Influencers', sharePct: 20, role: 'Authentic side-by-side product demonstrations' },
      { channel: 'YouTube & Video', sharePct: 12, role: 'Mid-funnel explainer & customer outcome stories' },
      { channel: 'OOH / Experiential', sharePct: 8, role: 'Focused metro/event sampling with trackable QR offers' },
    ],
    adVariants: [
      {
        channel: 'Google Search',
        headline1: clampAd(`${brief.product} — Compare`, 30),
        headline2: clampAd('Smarter Value & Proof', 30),
        description: clampAd(`Built for ${brief.audience || 'modern buyers'}. Transparent pricing and verified customer outcomes.`, 90),
      },
      {
        channel: 'Meta / Instagram',
        headline1: clampAd(`Why Switch To ${brief.product}?`, 30),
        headline2: clampAd('Rated High By Real Users', 30),
        description: clampAd(`See how ${brief.product} delivers better daily results with a ${brief.tone || 'clear, honest'} approach.`, 90),
      },
      {
        channel: 'LinkedIn / YouTube',
        headline1: clampAd(`Upgrade With ${brief.product}`, 30),
        headline2: clampAd('See Real Benchmarks', 30),
        description: clampAd(`Hit ${brief.goal || 'stronger ROI'} without bloated legacy retainers. Explore proof now.`, 90),
      },
    ],
    influencerConcepts: [
      {
        creatorTier: 'Micro-Creators (15k–80k followers)',
        concept: '"7-Day Honest Switch Challenge" showing side-by-side performance vs. buyer’s previous brand.',
        deliverable: '3 vertical Reels/Shorts + pinned trackable starter-kit link',
      },
      {
        creatorTier: 'Category Analysts / Practitioners',
        concept: 'Transparent cost-per-use and specification teardown answering buyer objections.',
        deliverable: '1 deep-dive YouTube breakdown + LinkedIn summary carousel',
      },
    ],
    caseStudies: [
      {
        brand: 'Liquid Death',
        campaign: 'Don’t Be Scared. It’s Just Water.',
        whatTheyDid: 'Turned commodity mountain water into a bold cultural badge through rebellious packaging and humor.',
        whyItWorked: 'Separated itself visually and emotionally from sterile health-water clichés.',
        lesson: `Give ${brief.product} an unmistakable point of view rather than blending into category templates.`,
      },
      {
        brand: 'Duolingo',
        campaign: 'Creator-Native Mascot Storytelling',
        whatTheyDid: 'Put its owl mascot into topical internet formats instead of formal brand ads.',
        whyItWorked: 'Drove massive earned organic recall and word-of-mouth at low media cost.',
        lesson: 'Design creative natively for how audiences actually scroll each platform.',
      },
    ],
  };
}

// =========================================================================
// 7. SEO & CONTENT GROWTH CONSULTING
// =========================================================================
export async function generateSeoGrowthPlan(
  niche: string,
  market: string,
  companyContext?: CompanyDossier | null
): Promise<SeoGrowthResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Create an SEO & Content Growth Plan for "${niche}" targeting "${market || 'Global'}".
${serializeCompanyContext(companyContext)}
Return ONLY valid JSON:
{
  "niche": string,
  "market": string,
  "keywordClusters": [
    { "keyword": string, "intent": "Informational"|"Commercial"|"Transactional", "difficulty": "Low"|"Medium"|"High", "monthlyEst": string, "contentAngle": string }
  ],
  "auditChecklist": [
    { "id": string, "category": string, "task": string, "priority": "High"|"Medium" }
  ],
  "contentPillars": [
    { "pillar": string, "targetKeywords": string, "format": string }
  ],
  "competitorContentGaps": [string, string, string]
}`;
      const { data, sources } = await callGeminiGroundedJson<Omit<SeoGrowthResult, 'mode' | 'sources'>>(
        apiKey,
        prompt
      );
      return { ...data, companyContext: companyContext?.companyName, mode: 'live', sources };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 420));
  return {
    niche,
    market: market || 'Global',
    companyContext: companyContext?.companyName,
    mode: 'demo',
    sources: [],
    keywordClusters: [
      { keyword: `best ${niche} alternatives`, intent: 'Commercial', difficulty: 'Medium', monthlyEst: 'Est. Mid', contentAngle: 'Side-by-side comparison matrix with transparent pricing pros/cons' },
      { keyword: `${niche} pricing calculator`, intent: 'Transactional', difficulty: 'Low', monthlyEst: 'Est. High Intent', contentAngle: 'Interactive ROI/cost breakdown landing page' },
      { keyword: `how to evaluate ${niche}`, intent: 'Informational', difficulty: 'Low', monthlyEst: 'Est. Broad', contentAngle: 'Buyer evaluation checklist & downloadable guide' },
      { keyword: `buy ${niche} ${market || ''}`.trim(), intent: 'Transactional', difficulty: 'High', monthlyEst: 'Est. High', contentAngle: 'Conversion-ready product page with verified customer proof' },
      { keyword: `${niche} common mistakes`, intent: 'Informational', difficulty: 'Low', monthlyEst: 'Est. Steady', contentAngle: 'Myth-busting guide linking straight to comparison hub' },
    ],
    auditChecklist: [
      { id: 'seo-1', category: 'Commercial Intent', task: 'Ensure comparison ("vs" / "alternatives") pages feature clear summary tables and proof above the fold.', priority: 'High' },
      { id: 'seo-2', category: 'Mobile Speed', task: 'Compress hero visuals to WebP and eliminate blocking scripts slowing mobile load times.', priority: 'High' },
      { id: 'seo-3', category: 'Buyer Trust', task: 'Add verified customer reviews, clear pricing ranges, and expert author bios on landing pages.', priority: 'High' },
      { id: 'seo-4', category: 'Internal Links', task: 'Connect high-traffic informational guides directly to product and demo/checkout pages.', priority: 'Medium' },
      { id: 'seo-5', category: 'Regional Localization', task: `Reflect local currency, terminology, and compliance details for ${market || 'target regions'}.`, priority: 'Medium' },
    ],
    contentPillars: [
      { pillar: 'Transparent Brand Comparisons', targetKeywords: '"vs", "alternatives", "best"', format: 'Interactive Comparison Pages' },
      { pillar: 'Buyer Decision Guides', targetKeywords: '"how to choose", "checklist"', format: 'Long-Form Guides + Short Video' },
      { pillar: 'Quantified Customer Proof', targetKeywords: '"reviews", "case study", "ROI"', format: 'Outcome-Backed Case Stories' },
    ],
    competitorContentGaps: [
      `Competitors publish generic top-level articles but omit honest ${niche} cost/pricing comparisons.`,
      'Weak regional proof tailored to specific buyer constraints in local markets.',
      'Missing interactive buyer checklists or calculators that convert bottom-of-funnel visitors.',
    ],
  };
}

// =========================================================================
// 8. SOCIAL MEDIA TREND CATCHER & ANALYZER
// =========================================================================
export async function generateSocialTrends(
  category: string,
  platform: string,
  companyContext?: CompanyDossier | null
): Promise<SocialTrendsResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Identify 4 current social media marketing trends for "${category}" on "${platform}".
${serializeCompanyContext(companyContext)}
Return ONLY valid JSON:
{
  "category": string,
  "platform": string,
  "trends": [
    {
      "title": string,
      "platform": string,
      "formatType": string,
      "viralHook": string,
      "hashtags": [string, string, string],
      "culturalShift": string,
      "howToRide": string
    }
  ]
}`;
      const { data, sources } = await callGeminiGroundedJson<Omit<SocialTrendsResult, 'mode' | 'sources'>>(
        apiKey,
        prompt
      );
      return { ...data, companyContext: companyContext?.companyName, mode: 'live', sources };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 400));
  return {
    category,
    platform,
    companyContext: companyContext?.companyName,
    mode: 'demo',
    sources: [],
    trends: [
      {
        title: '"De-Influencing" & Candid Proof Breakdowns',
        platform: platform === 'All Platforms' ? 'Instagram Reels & YouTube Shorts' : platform,
        formatType: 'Handheld 30-second POV teardown',
        viralHook: '"Stop overpaying for [X] until you check these 3 things..."',
        hashtags: ['#HonestReview', '#SmartBuyer', `#${category.replace(/\s+/g, '')}`],
        culturalShift: 'Audiences distrust over-produced commercials and reward unscripted transparency.',
        howToRide: `Film your product/team demonstrating real value differences in ${category} side-by-side without studio gloss.`,
      },
      {
        title: 'Day-in-the-Life Silent Micro-Stories',
        platform: platform === 'All Platforms' ? 'Instagram Reels' : platform,
        formatType: 'Sensory ASMR + crisp text overlays (15–20s)',
        viralHook: '"3 quiet upgrades that saved me 4 hours this week"',
        hashtags: ['#DailyWorkflow', '#RealResults', '#MinimalUpgrade'],
        culturalShift: 'Buyers prefer seeing products fit naturally into real routines rather than hard sales pitches.',
        howToRide: `Show ${companyContext?.companyName || category} solving a specific daily annoyance in under 20 seconds.`,
      },
      {
        title: 'Founder & Customer "Build With Us" Polls',
        platform: platform === 'All Platforms' ? 'LinkedIn & X / Twitter' : platform,
        formatType: 'Carousel + interactive comment debate',
        viralHook: '"We are debating two new pricing/feature options—which solves your problem better?"',
        hashtags: ['#BuildInPublic', '#CustomerFirst', '#BrandStrategy'],
        culturalShift: 'Communities champion brands that invite buyers into real product decisions.',
        howToRide: `Run a 48-hour customer poll on your next bundle, packaging, or onboarding tweak in ${category}.`,
      },
      {
        title: '3-Second Myth-Busting Split Screen',
        platform: platform === 'All Platforms' ? 'YouTube Shorts & Reels' : platform,
        formatType: 'Green-screen reaction + comparison math',
        viralHook: '"Most buyers think Option A is cheaper—here is the real 12-month cost"',
        hashtags: ['#BuyerMath', '#MythBusted', '#ValueCheck'],
        culturalShift: 'Visual side-by-side receipts convert skeptical scrollers faster than slogans.',
        howToRide: `Expose one common misconception in ${category} with a clean 15-second total-cost comparison.`,
      },
    ],
  };
}

// =========================================================================
// 9. CASE COMPETITION DECK ANALYZER & WINNING TIPS (PART 6.4 — 9 CRITERIA)
// =========================================================================
export async function analyzeCaseDeck(
  casePrompt: string,
  draftOutline: string
): Promise<CaseDeckCritiqueResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Act as a Senior McKinsey/BCG Case Competition Judge evaluating a student/MBA team's deck.
CASE PROMPT: ${casePrompt}
TEAM DRAFT OUTLINE: ${draftOutline || 'No draft provided yet — design a winning deck blueprint and likely judge interrogation.'}

Score all 9 mandatory criteria (0-100) and generate slide-level feedback + judge Q&A questions.
Return ONLY valid JSON:
{
  "executiveDiagnosis": string,
  "scorecard": [
    { "criterion": "Problem Identification", "score": number, "feedback": string },
    { "criterion": "Strategic Logic", "score": number, "feedback": string },
    { "criterion": "Market Research", "score": number, "feedback": string },
    { "criterion": "Financial Feasibility", "score": number, "feedback": string },
    { "criterion": "Consumer Insights", "score": number, "feedback": string },
    { "criterion": "Innovation", "score": number, "feedback": string },
    { "criterion": "Implementation", "score": number, "feedback": string },
    { "criterion": "Risk Analysis", "score": number, "feedback": string },
    { "criterion": "Presentation Clarity", "score": number, "feedback": string }
  ],
  "slideBlueprint": [
    { "slideNo": 1, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 2, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 3, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 4, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 5, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 6, "title": string, "keyTakeaway": string, "recommendedVisual": string }
  ],
  "frameworkEvaluation": [
    {
      "frameworkId": "e.g. stp-framework | porters-five-forces | tam-sam-som | aarrr-pirate-metrics | keller-cbbe-pyramid",
      "frameworkName": string,
      "whyRelevant": string,
      "applicationStatus": "Applied Well" | "Partially Applied" | "Missing / Misapplied",
      "critique": string
    }
  ],
  "blindSpots": [string, string, string],
  "judgeQaPrep": [
    { "likelyQuestion": string, "winningDefense": string },
    { "likelyQuestion": string, "winningDefense": string },
    { "likelyQuestion": string, "winningDefense": string }
  ],
  "insiderTips": {
    "meceAndPyramid": [string, string],
    "twoByTwoIdeas": [string, string],
    "qaDefenseTactics": [string, string]
  }
}`;
      const { data } = await callGeminiGroundedJson<Omit<CaseDeckCritiqueResult, 'mode'>>(
        apiKey,
        prompt
      );
      return { ...data, mode: 'live' };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 480));
  const hasDraft = draftOutline.trim().length > 20;
  return {
    mode: 'demo',
    executiveDiagnosis: hasDraft
      ? 'Your draft outlines promising strategic ideas, yet judges will challenge unquantified unit economics, missing trade-offs (why NOT rejected options), and owner/cost clarity in execution.'
      : 'To win first place on this case prompt, open Slide 1 with a Pyramid Principle answer-first directive, isolate the root cause via a clean MECE issue tree, and tie every initiative to unit ROI.',
    scorecard: [
      { criterion: 'Problem Identification', score: hasDraft ? 80 : 76, feedback: 'Separate root structural causes from surface symptoms on Slide 2.' },
      { criterion: 'Strategic Logic', score: hasDraft ? 78 : 75, feedback: 'Make buckets mutually exclusive (Acquisition vs. Pricing vs. Retention).' },
      { criterion: 'Market Research', score: 74, feedback: 'Ground TAM/SAM/SOM and buyer benchmarks with cited or triangulated assumptions.' },
      { criterion: 'Financial Feasibility', score: hasDraft ? 68 : 72, feedback: 'Include explicit budget allocation, CAC payback months, and sensitivity downside.' },
      { criterion: 'Consumer Insights', score: 79, feedback: 'Anchor targeting on actual buyer triggers and switching friction rather than broad demographics.' },
      { criterion: 'Innovation', score: 82, feedback: 'Combine one bold channel/partner differentiator with practical quick wins.' },
      { criterion: 'Implementation', score: hasDraft ? 73 : 76, feedback: 'Define 0–30d, 31–90d, 3–6m, and 6–12m owners and stage-gates.' },
      { criterion: 'Risk Analysis', score: 71, feedback: 'Address competitor retaliation and execution bottlenecks proactively.' },
      { criterion: 'Presentation Clarity', score: 81, feedback: 'Use full-sentence Action Titles on every slide summarizing the "so what".' },
    ],
    slideBlueprint: [
      { slideNo: 1, title: 'Executive Summary: Answer-First Recommendation', keyTakeaway: 'State the 3-pillar recommendation, required investment, and quantified 12–18 month impact upfront.', recommendedVisual: '3-KPI Hero Banner + Option Summary' },
      { slideNo: 2, title: 'Root Cause Diagnosis (MECE Issue Tree)', keyTakeaway: 'Isolate where revenue or margin leaks across acquisition, conversion, or retention.', recommendedVisual: 'Waterfall Bridge + MECE Tree' },
      { slideNo: 3, title: 'Consumer Insights & Competitive White-Space', keyTakeaway: 'Prove why target buyers switch using segment pain points vs. competitor gaps.', recommendedVisual: '2×2 Brand Positioning Matrix' },
      { slideNo: 4, title: 'Strategic Options Evaluated (Why Our Pick Wins)', keyTakeaway: 'Score 3 alternatives transparently on Impact, Cost, Risk, and Speed.', recommendedVisual: 'Weighted Decision Matrix' },
      { slideNo: 5, title: 'Phased Go-to-Market & Execution Roadmap', keyTakeaway: 'Specify owners, channels, and budget across 0–30d, 31–90d, 3–6m, and 6–12m.', recommendedVisual: 'Gantt Roadmap + Channel Split' },
      { slideNo: 6, title: 'Financial ROI, Sensitivity & Risk Mitigation', keyTakeaway: 'Present Base/Conservative/Upside payback plus top 3 execution mitigations.', recommendedVisual: 'Sensitivity Chart + Risk Table' },
    ],
    frameworkEvaluation: [
      {
        frameworkId: 'tam-sam-som',
        frameworkName: 'TAM-SAM-SOM',
        whyRelevant: 'Establishes credible commercial headroom and justifies Year-1 capture targets to case judges.',
        applicationStatus: hasDraft ? 'Partially Applied' : 'Missing / Misapplied',
        critique: hasDraft
          ? 'Market sizing needs clearer Bottom-Up customer unit math alongside Top-Down category percentages.'
          : 'No explicit TAM-SAM-SOM bridge is present yet; build both Top-Down and Bottom-Up estimates on Slide 2.',
      },
      {
        frameworkId: 'stp-framework',
        frameworkName: 'STP Framework',
        whyRelevant: 'Prevents diluting limited case competition budgets across broad, undifferentiated demographics.',
        applicationStatus: hasDraft ? 'Partially Applied' : 'Missing / Misapplied',
        critique: hasDraft
          ? 'Target segment selection should link explicitly to unit margin and fastest payback wedge.'
          : 'Define 3 candidate buyer segments, justify 1 priority beachhead, and draft a crisp positioning statement.',
      },
      {
        frameworkId: 'porters-five-forces',
        frameworkName: "Porter's Five Forces",
        whyRelevant: 'Evaluates competitor retaliation risk, supplier leverage, and switching barriers before committing GTM spend.',
        applicationStatus: 'Missing / Misapplied',
        critique: 'Include explicit assessment of incumbent retaliation speed and customer switching costs to strengthen Risk Analysis.',
      },
      {
        frameworkId: 'aarrr-pirate-metrics',
        frameworkName: 'AARRR / Pirate Metrics',
        whyRelevant: 'Connects acquisition channels directly to activation, retention cohorts, and revenue payback.',
        applicationStatus: hasDraft ? 'Partially Applied' : 'Missing / Misapplied',
        critique: 'Judges reward cases that prove post-acquisition retention economics instead of awareness spend alone.',
      },
    ],
    blindSpots: [
      'Avoid vague recommendations like "run social ads"—specify exact target cohort, channel split, CAC assumption, and payback window.',
      'Include a "Strategic Trade-Offs: What We Rejected & Why" box so judges see rigorous prioritization.',
      'Prepare 3 backup appendix slides (Unit Economics Math, Survey Design, Competitor Pricing) strictly for Q&A defense.',
    ],
    judgeQaPrep: [
      {
        likelyQuestion: 'How do you defend your conversion and CAC assumptions if competitors match your move within 60 days?',
        winningDefense: 'Show your Conservative downside scenario: explain that even at 25% lower conversion, retention/bundle economics keep payback within target limits, and defend switching moats via loyalty/service.',
      },
      {
        likelyQuestion: 'Why did you reject an aggressive price-cut strategy to grab share faster?',
        winningDefense: 'Explain that price cuts trigger immediate margin-destroying retaliation and attract low-LTV deal hunters, whereas value-tier bundling protects contribution margin.',
      },
      {
        likelyQuestion: 'If the CMO cuts your Year-1 marketing budget by 30%, what survives?',
        winningDefense: 'Cut broad awareness first and ring-fence high-intent conversion and customer retention loops that deliver the fastest cash payback.',
      },
    ],
    insiderTips: {
      meceAndPyramid: [
        'Write every slide title as an insight sentence ("Targeting mid-tier switchers cuts CAC 22%"), never a generic noun.',
        'Limit each slide to max 3 structured takeaways backed by one dominant chart or matrix.',
      ],
      twoByTwoIdeas: [
        'Strategic Impact vs. Implementation Speed matrix to justify 90-day sequencing.',
        'Buyer Value Perception vs. Competitor Price Tier matrix to visualize white-space.',
      ],
      qaDefenseTactics: [
        'Answer in 30 seconds: Direct conclusion → Supporting number/assumption → Appendix reference.',
        'Assign clear speaker lanes (Strategy, Consumer/GTM, Finance/Risks) before stepping onto the stage.',
      ],
    },
  };
}

// =========================================================================
// 10. 3-PILLAR FORECASTING ENGINE
// =========================================================================
export async function generateThreePillarForecast(
  subject: string,
  baseRevMillions: number,
  companyContext?: CompanyDossier | null
): Promise<ThreePillarForecastResult> {
  const { apiKey } = resolveActiveApiKey();
  const baseRev = baseRevMillions > 0 ? baseRevMillions : 12;

  if (apiKey) {
    try {
      const prompt = `Build a 3-Pillar Marketing Forecast (Financial Scenarios, Consumer Preference Shifts, PLC Trajectory) for "${subject}" starting from $${baseRev}M annual revenue.
${serializeCompanyContext(companyContext)}
Clearly disclose modeling assumptions.
Return ONLY valid JSON:
{
  "subject": string,
  "assumptionsNote": string,
  "financialYears": [
    { "year": "Year 1", "conservativeRevM": number, "baseRevM": number, "aggressiveRevM": number, "marketingSpendM": number, "projectedCac": number, "netContributionM": number },
    { "year": "Year 2", "conservativeRevM": number, "baseRevM": number, "aggressiveRevM": number, "marketingSpendM": number, "projectedCac": number, "netContributionM": number },
    { "year": "Year 3", "conservativeRevM": number, "baseRevM": number, "aggressiveRevM": number, "marketingSpendM": number, "projectedCac": number, "netContributionM": number }
  ],
  "consumerShifts": [
    { "shift": string, "indicator": string, "brandImplication": string },
    { "shift": string, "indicator": string, "brandImplication": string },
    { "shift": string, "indicator": string, "brandImplication": string }
  ],
  "plcTrajectory": {
    "currentStage": string,
    "monthsToNextInflection": number,
    "nextStage": string,
    "proactivePivots": [string, string, string]
  }
}`;
      const { data, sources } = await callGeminiGroundedJson<Omit<ThreePillarForecastResult, 'mode' | 'sources'>>(
        apiKey,
        prompt
      );
      return { ...data, mode: 'live', sources };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 420));
  return {
    subject,
    mode: 'demo',
    sources: [],
    assumptionsNote: `Directional 3-year scenario model built on $${baseRev}M starting revenue (Assumptions: 16–21% marketing reinvestment ratio and improving retention reducing blended CAC over Years 2–3).`,
    financialYears: [
      {
        year: 'Year 1',
        conservativeRevM: Number((baseRev * 1.08).toFixed(1)),
        baseRevM: Number((baseRev * 1.18).toFixed(1)),
        aggressiveRevM: Number((baseRev * 1.32).toFixed(1)),
        marketingSpendM: Number((baseRev * 0.16).toFixed(1)),
        projectedCac: 48,
        netContributionM: Number((baseRev * 0.24).toFixed(1)),
      },
      {
        year: 'Year 2',
        conservativeRevM: Number((baseRev * 1.19).toFixed(1)),
        baseRevM: Number((baseRev * 1.44).toFixed(1)),
        aggressiveRevM: Number((baseRev * 1.78).toFixed(1)),
        marketingSpendM: Number((baseRev * 0.19).toFixed(1)),
        projectedCac: 43,
        netContributionM: Number((baseRev * 0.34).toFixed(1)),
      },
      {
        year: 'Year 3',
        conservativeRevM: Number((baseRev * 1.31).toFixed(1)),
        baseRevM: Number((baseRev * 1.76).toFixed(1)),
        aggressiveRevM: Number((baseRev * 2.38).toFixed(1)),
        marketingSpendM: Number((baseRev * 0.21).toFixed(1)),
        projectedCac: 39,
        netContributionM: Number((baseRev * 0.46).toFixed(1)),
      },
    ],
    consumerShifts: [
      {
        shift: 'AI-Assisted Comparison & Zero-Click Verification',
        indicator: 'Buyers increasingly rely on side-by-side reviews and AI summaries before clicking brand ads.',
        brandImplication: `Structure ${subject}'s product & comparison pages with verifiable proof and transparent pricing.`,
      },
      {
        shift: 'Value-Anchored Retention Over Promo Chasing',
        indicator: 'Repeat buyers favor predictable bundles and service perks over constant couponing.',
        brandImplication: 'Replace blanket flash discounts with milestone loyalty benefits and replenishment packs.',
      },
      {
        shift: 'Higher Scrutiny on Ingredient, SLA & Sustainability Proof',
        indicator: 'Younger and institutional buyers audit claims before multi-year commitment.',
        brandImplication: 'Publish concrete performance/sustainability metrics on customer touchpoints.',
      },
    ],
    plcTrajectory: {
      currentStage: 'Late Growth',
      monthsToNextInflection: 16,
      nextStage: 'Early Maturity',
      proactivePivots: [
        'Lock in repeat buyer cohorts with annual plans or multi-product bundles before acquisition auctions peak.',
        'Introduce margin-accretive line extensions as base category velocity matures.',
        'Differentiate on customer experience speed and community trust so rivals cannot match overnight.',
      ],
    },
  };
}

// =========================================================================
// 11. LIVE MARKETING NEWS & BRAND RADAR (PART 6.5 — STRICT HONESTY)
// =========================================================================
export async function fetchMarketingNews(
  topicQuery: string,
  category: NewsCategory
): Promise<{ items: MarketingNewsItem[]; mode: ExecutionMode }> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const filterText =
        category === 'All'
          ? 'marketing campaigns, brand M&A, CMO moves, AI in marketing, and consumer trends'
          : category;
      const queryPart = topicQuery.trim()
        ? `specifically related to "${topicQuery.trim()}"`
        : 'across major global and regional consumer/B2B brands';
      const prompt = `Find 6 recent, REAL-WORLD marketing news stories about ${filterText} ${queryPart}.
Provide verified real headlines, publication names, dates, URLs, business implications, and a concrete recommended marketer response.
Return ONLY valid JSON:
{
  "items": [
    {
      "headline": string,
      "category": "Campaign Launches" | "M&A" | "CMO Moves" | "AI in Marketing" | "Consumer Trends",
      "sourceName": string,
      "publishedAt": string,
      "url": string,
      "summary": string,
      "strategicTakeaway": string,
      "recommendedResponse": string
    }
  ]
}`;
      const { data } = await callGeminiGroundedJson<{
        items: Array<Omit<MarketingNewsItem, 'id' | 'isLiveVerified'>>;
      }>(apiKey, prompt);
      const items: MarketingNewsItem[] = (data.items || []).map((item, i) => ({
        ...item,
        id: `news-${Date.now()}-${i}`,
        isLiveVerified: true,
      }));
      if (items.length > 0) return { items, mode: 'live' };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 360));
  const fallbackItems: MarketingNewsItem[] = [
    {
      id: 'n-1',
      headline: 'Simulated Briefing: Creator Co-Created Product Drops Outperform Studio Ads on Acquisition Efficiency',
      category: 'Campaign Launches',
      sourceName: 'MarkeGuard Demo Digest (Simulated)',
      publishedAt: 'Offline Simulation',
      url: '',
      summary: 'Illustrative marketing pattern: mid-market consumer brands co-creating limited product drops with niche creators build stronger branded search lift than isolated studio ads.',
      strategicTakeaway: 'Pair creator storytelling with dedicated comparison landing pages to capture surging search intent.',
      recommendedResponse: 'Pilot 2 micro-creator co-created launches next quarter with unique comparison landing links.',
      isLiveVerified: false,
    },
    {
      id: 'n-2',
      headline: 'Simulated Briefing: Quick-Commerce Platforms Expand Sponsored Retail Media Beyond Grocery',
      category: 'Consumer Trends',
      sourceName: 'MarkeGuard Demo Digest (Simulated)',
      publishedAt: 'Offline Simulation',
      url: '',
      urlNote: undefined,
      summary: 'Illustrative channel trend: rapid-delivery apps increasingly serve as high-intent product discovery hubs for beauty, gifting, and convenience electronics.',
      strategicTakeaway: 'Treat quick-commerce category search placement and hero packaging clarity as top-of-funnel media.',
      recommendedResponse: 'Audit top 5 SKUs for thumbnail legibility and pack-size fit on instant-delivery storefronts.',
      isLiveVerified: false,
    } as MarketingNewsItem,
    {
      id: 'n-3',
      headline: 'Simulated Briefing: CMOs Shift Paid Budgets Toward First-Party Retention & Referral Loops',
      category: 'CMO Moves',
      sourceName: 'MarkeGuard Demo Digest (Simulated)',
      publishedAt: 'Offline Simulation',
      url: '',
      summary: 'Illustrative leadership shift: marketing chiefs prioritize LTV:CAC payback discipline by re-investing in email/WhatsApp lifecycle retention and referral triggers.',
      strategicTakeaway: 'Retention economics protect growth margins whenever paid social CPMs spike.',
      recommendedResponse: 'Implement an automated Day-14 post-delivery referral prompt for highest-NPS customer cohorts.',
      isLiveVerified: false,
    },
    {
      id: 'n-4',
      headline: 'Simulated Briefing: Performance Teams Pair AI Creative Variations With Human Brand Governance',
      category: 'AI in Marketing',
      sourceName: 'MarkeGuard Demo Digest (Simulated)',
      publishedAt: 'Offline Simulation',
      url: '',
      summary: 'Illustrative workflow trend: high-velocity performance teams test distinct functional vs. emotional hooks rapidly while enforcing human compliance checks.',
      strategicTakeaway: 'Creative hook diversity drives larger ROAS gains than micro-adjusting audience bid caps.',
      recommendedResponse: 'Test 3 differentiated value angles per sprint while keeping strict brand/legal claim sign-off.',
      isLiveVerified: false,
    },
    {
      id: 'n-5',
      headline: 'Simulated Briefing: Incumbent Conglomerates Target High-Repeat Specialty Brands for Strategic M&A',
      category: 'M&A',
      sourceName: 'MarkeGuard Demo Digest (Simulated)',
      publishedAt: 'Offline Simulation',
      url: '',
      summary: 'Illustrative market pattern: category leaders favor acquiring emerging brands with organic brand search and high 90-day repeat rates.',
      strategicTakeaway: 'Organic branded search share and repeat retention compound both growth and strategic valuation.',
      recommendedResponse: 'Track branded vs. non-branded search ratio monthly alongside 90-day cohort retention.',
      isLiveVerified: false,
    },
  ];

  const q = topicQuery.trim().toLowerCase();
  const filtered = fallbackItems.filter((item) => {
    const catMatch = category === 'All' || item.category === category;
    const textMatch =
      !q ||
      item.headline.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return catMatch && textMatch;
  });

  return { items: filtered.length ? filtered : fallbackItems, mode: 'demo' };
}

// =========================================================================
// 12. COMPANY-AWARE ADVISOR DRAWER CHAT
// =========================================================================
export async function askConsultingAdvisor(
  question: string,
  companyContext?: CompanyDossier | null,
  fallbackContextSummary?: string
): Promise<{ text: string; mode: ExecutionMode; sources: GroundedSource[] }> {
  const { apiKey } = resolveActiveApiKey();
  const companyBlock = companyContext
    ? serializeCompanyContext(companyContext)
    : `Active Focus: ${fallbackContextSummary || 'General Marketing Strategy'}`;

  if (apiKey) {
    try {
      const prompt = `Answer this executive marketing/strategy question with full awareness of the active company context:
${companyBlock}
USER QUESTION: "${question}"

Rules: Give a crisp, structured consulting answer (130–200 words). Specify exact action, channel/audience, financial/risk trade-off, and KPI. Separate facts from assumptions cleanly.`;
      const { text, sources } = await callGeminiGroundedText(apiKey, prompt);
      if (text) return { text, mode: 'live', sources };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 320));
  const focusName = companyContext?.companyName || fallbackContextSummary || 'your brand';
  const focusInd = companyContext?.industry || 'your sector';

  return {
    mode: 'demo',
    sources: [],
    text: `Consulting Takeaway for ${focusName} (${focusInd}):\n\n1. Action & Channel: Focus Days 1–60 on converting high-intent comparison buyers via proof-led pages and partner/channel enablement rather than broad awareness.\n2. Pricing & Margin: Protect gross margin using Good-Better-Best value bundling instead of flat price cuts.\n3. Measurement & Risk: Gate Phase 2 budget behind 60-day CAC payback and repeat retention targets. (Add a Gemini API key in the top bar for live web-grounded consulting.)`,
  };
}
