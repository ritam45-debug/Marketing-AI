import {
  CampaignBlueprintResult,
  CaseDeckCritiqueResult,
  CompanyDossier,
  ExecutionMode,
  GroundedSource,
  IndustrySizingResult,
  MarketingNewsItem,
  NewsCategory,
  PositioningBrand,
  SeoGrowthResult,
  SharePlcPricingResult,
  SocialTrendsResult,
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

async function callGeminiGroundedJson<T>(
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
              text: `${prompt}\n\nIMPORTANT: Return ONLY valid JSON (no commentary before or after). Use plain, crisp marketing language.`,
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

  let payload: Record<string, unknown>;
  try {
    payload = await runRequest(true);
  } catch {
    payload = await runRequest(false);
  }

  const candidates = (payload.candidates as Array<Record<string, unknown>>) || [];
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
      });
    }
  }

  return {
    data: extractJsonBlock<T>(rawText),
    sources: sources.slice(0, 5),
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
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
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

  let payload: Record<string, unknown>;
  try {
    payload = await runReq(true);
  } catch {
    payload = await runReq(false);
  }

  const first = ((payload.candidates as Array<Record<string, unknown>>) || [])[0] || {};
  const parts = ((first.content as Record<string, unknown>)?.parts as Array<{ text?: string }>) || [];
  const text = parts.map((p) => p.text || '').join('\n').trim();
  const chunks = ((first.groundingMetadata as Record<string, unknown>)?.groundingChunks as Array<{
    web?: { uri?: string; title?: string };
  }>) || [];
  const sources: GroundedSource[] = chunks
    .filter((c) => c.web?.uri)
    .slice(0, 4)
    .map((c) => ({ title: c.web?.title || 'Source', url: c.web!.uri! }));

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
Scores must be 10..95. Ensure scores spread naturally across quadrants.`;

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

  await new Promise((r) => setTimeout(r, 450));
  const q = cleanQuery.toLowerCase();

  let brands: PositioningBrand[];
  if (q.includes('sport') || q.includes('shoe') || q.includes('apparel') || q.includes('nike')) {
    brands = [
      { id: 'b1', name: 'Nike', segment: 'Global Performance', priceTier: 'Premium', estMarketSharePct: 28, priceScore: 80, innovationScore: 86, reachScore: 95, loyaltyScore: 90, highlightNote: 'Flagship athlete storytelling & SNKRS drops', isFocus: true },
      { id: 'b2', name: 'Adidas', segment: 'Sport & Streetwear', priceTier: 'Premium', estMarketSharePct: 18, priceScore: 76, innovationScore: 78, reachScore: 92, loyaltyScore: 82, highlightNote: 'Strong football & retro lifestyle heritage' },
      { id: 'b3', name: 'Lululemon', segment: 'Technical Athleisure', priceTier: 'Luxury', estMarketSharePct: 11, priceScore: 92, innovationScore: 82, reachScore: 72, loyaltyScore: 91, highlightNote: 'High-margin studio community ecosystem' },
      { id: 'b4', name: 'On Running', segment: 'Performance Footwear', priceTier: 'Premium', estMarketSharePct: 6, priceScore: 85, innovationScore: 91, reachScore: 60, loyaltyScore: 86, highlightNote: 'CloudTec comfort innovation gaining fast share' },
      { id: 'b5', name: 'Hoka', segment: 'Max-Cushion Running', priceTier: 'Premium', estMarketSharePct: 7, priceScore: 83, innovationScore: 88, reachScore: 64, loyaltyScore: 85, highlightNote: 'Explosive adoption among everyday runners' },
      { id: 'b6', name: 'New Balance', segment: 'Heritage & Running', priceTier: 'Mid-Premium', estMarketSharePct: 9, priceScore: 68, innovationScore: 74, reachScore: 80, loyaltyScore: 79, highlightNote: 'Dad-shoe cultural resurgence with Gen Z' },
      { id: 'b7', name: 'Puma', segment: 'Value Sport & Motorsport', priceTier: 'Mid-Market', estMarketSharePct: 8, priceScore: 54, innovationScore: 62, reachScore: 84, loyaltyScore: 65, highlightNote: 'Strong emerging market distribution' },
      { id: 'b8', name: 'Gymshark', segment: 'D2C Strength Community', priceTier: 'Mid-Market', estMarketSharePct: 4, priceScore: 52, innovationScore: 84, reachScore: 68, loyaltyScore: 88, highlightNote: 'Creator-led social drops' },
      { id: 'b9', name: 'Decathlon', segment: 'Everyday Mass Sport', priceTier: 'Budget', estMarketSharePct: 9, priceScore: 22, innovationScore: 48, reachScore: 90, loyaltyScore: 70, highlightNote: 'Unbeatable price-to-function accessibility' },
    ];
  } else if (q.includes('food') || q.includes('delivery') || q.includes('commerce') || q.includes('zomato')) {
    brands = [
      { id: 'b1', name: 'Zomato', segment: 'Food & Dining Discovery', priceTier: 'Mid-Market', estMarketSharePct: 31, priceScore: 58, innovationScore: 88, reachScore: 93, loyaltyScore: 84, highlightNote: 'Blinkit quick-commerce synergy & viral meme marketing', isFocus: true },
      { id: 'b2', name: 'Swiggy', segment: 'Food & Instamart', priceTier: 'Mid-Market', estMarketSharePct: 27, priceScore: 56, innovationScore: 85, reachScore: 91, loyaltyScore: 81, highlightNote: 'Swiggy One bundled loyalty moat' },
      { id: 'b3', name: 'Zepto', segment: '10-Min Quick Commerce', priceTier: 'Value-Mid', estMarketSharePct: 14, priceScore: 48, innovationScore: 92, reachScore: 74, loyaltyScore: 78, highlightNote: 'Hyper-fast dark-store urban execution' },
      { id: 'b4', name: 'DoorDash', segment: 'US On-Demand Delivery', priceTier: 'Premium', estMarketSharePct: 12, priceScore: 74, innovationScore: 76, reachScore: 86, loyaltyScore: 73, highlightNote: 'Suburban logistics leadership' },
      { id: 'b5', name: 'Uber Eats', segment: 'Global Mobility-Linked', priceTier: 'Premium', estMarketSharePct: 8, priceScore: 78, innovationScore: 72, reachScore: 89, loyaltyScore: 68, highlightNote: 'Cross-sell from Uber rideshare base' },
      { id: 'b6', name: 'BigBasket (BBNow)', segment: 'Scheduled & Express Grocery', priceTier: 'Value', estMarketSharePct: 4, priceScore: 40, innovationScore: 58, reachScore: 78, loyaltyScore: 74, highlightNote: 'Deep household basket depth' },
      { id: 'b7', name: 'EatSure', segment: 'Cloud Kitchen Portfolio', priceTier: 'Mid-Market', estMarketSharePct: 2, priceScore: 52, innovationScore: 69, reachScore: 48, loyaltyScore: 64, highlightNote: 'Multi-brand single-cart convenience' },
      { id: 'b8', name: 'ONDC Apps', segment: 'Open Network Commerce', priceTier: 'Budget', estMarketSharePct: 2, priceScore: 24, innovationScore: 80, reachScore: 52, loyaltyScore: 50, highlightNote: 'Zero-commission challenger ecosystem' },
    ];
  } else {
    brands = [
      { id: 'b1', name: 'Salesforce', segment: 'Enterprise Leader', priceTier: 'Luxury', estMarketSharePct: 24, priceScore: 92, innovationScore: 70, reachScore: 94, loyaltyScore: 79, highlightNote: 'Deep enterprise ecosystem & AppExchange lock-in', isFocus: true },
      { id: 'b2', name: 'HubSpot', segment: 'Mid-Market Growth', priceTier: 'Premium', estMarketSharePct: 18, priceScore: 76, innovationScore: 83, reachScore: 90, loyaltyScore: 86, highlightNote: 'Inbound content academy flywheel' },
      { id: 'b3', name: 'Notion', segment: 'Product-Led Workspace', priceTier: 'Value', estMarketSharePct: 11, priceScore: 42, innovationScore: 91, reachScore: 84, loyaltyScore: 92, highlightNote: 'Creator template community growth' },
      { id: 'b4', name: 'Canva', segment: 'Visual Design Platform', priceTier: 'Value', estMarketSharePct: 15, priceScore: 36, innovationScore: 94, reachScore: 96, loyaltyScore: 93, highlightNote: 'Magic AI suite driving massive freemium conversion' },
      { id: 'b5', name: 'Shopify', segment: 'Commerce Operating System', priceTier: 'Mid-Premium', estMarketSharePct: 13, priceScore: 68, innovationScore: 86, reachScore: 88, loyaltyScore: 87, highlightNote: 'Merchant-first brand identity' },
      { id: 'b6', name: 'Zoho', segment: 'Value All-in-One Suite', priceTier: 'Budget', estMarketSharePct: 7, priceScore: 26, innovationScore: 58, reachScore: 76, loyaltyScore: 75, highlightNote: 'Cost-efficient global SMB champion' },
      { id: 'b7', name: 'Figma', segment: 'Collaborative Design', priceTier: 'Mid-Market', estMarketSharePct: 6, priceScore: 62, innovationScore: 93, reachScore: 72, loyaltyScore: 90, highlightNote: 'Real-time multiplayer workflow standard' },
      { id: 'b8', name: 'Mailchimp', segment: 'SMB Email Automation', priceTier: 'Value', estMarketSharePct: 6, priceScore: 38, innovationScore: 50, reachScore: 85, loyaltyScore: 64, highlightNote: 'Accessible entry point for solo founders' },
    ];
  }

  return { industry: cleanQuery, brands, mode: 'demo', sources: [] };
}

// =========================================================================
// 2. COMPANY & COMPETITOR 360° DEEP-DIVE DOSSIER
// =========================================================================
export async function generateCompanyDossier(companyQuery: string): Promise<CompanyDossier> {
  const { apiKey } = resolveActiveApiKey();
  const company = companyQuery.trim();

  if (apiKey) {
    try {
      const prompt = `Generate a comprehensive 360-degree Marketing & Strategy Dossier for the real company: "${company}".
Return ONLY valid JSON:
{
  "companyName": string,
  "industry": string,
  "overview": {
    "businessModel": string,
    "revenueStreams": [string, string, string],
    "targetAudience": string,
    "coreValueProposition": string,
    "recentStrategicMoves": [string, string, string]
  },
  "swot": {
    "strengths": [string, string, string],
    "weaknesses": [string, string],
    "opportunities": [string, string, string],
    "threats": [string, string]
  },
  "pestle": {
    "political": string,
    "economic": string,
    "social": string,
    "technological": string,
    "legal": string,
    "environmental": string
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

      const { data, sources } = await callGeminiGroundedJson<Omit<CompanyDossier, 'mode' | 'sources'>>(
        apiKey,
        prompt
      );
      return { ...data, mode: 'live', sources };
    } catch {
      // Fallback below
    }
  }

  await new Promise((r) => setTimeout(r, 550));
  return {
    companyName: company,
    industry: `${company} Core Industry`,
    mode: 'demo',
    sources: [],
    overview: {
      businessModel: `${company} operates a hybrid customer-centric growth model combining direct flagship offerings with high-retention recurring or ecosystem touchpoints.`,
      revenueStreams: [
        'Primary flagship product/platform sales across core metro and digital channels',
        'High-margin value-add subscriptions, membership passes, or premium tiers',
        'Strategic brand partnerships, B2B distribution, or ecosystem cross-sells',
      ],
      targetAudience: `Modern digital-first consumers and growth-focused decision-makers actively comparing quality, convenience, and brand trust around ${company}.`,
      coreValueProposition: `${company} blends recognizable brand credibility with fast convenience and consistent customer experience.`,
      recentStrategicMoves: [
        `Expanded high-margin loyalty bundles to lift repeat purchase frequency for ${company}.`,
        'Shifted media mix toward short-form creator storytelling and localized regional campaigns.',
        'Invested in faster fulfillment and AI-assisted customer personalization.',
      ],
    },
    swot: {
      strengths: [
        `High brand recall and organic word-of-mouth equity in ${company}'s home markets.`,
        'Strong distribution footprint across digital and partner touchpoints.',
        'Proven unit economics on core flagship offerings.',
      ],
      weaknesses: [
        'Premium or mid-tier price sensitivity in Tier-2 and value-conscious segments.',
        'Rising marketing acquisition costs during peak seasonal campaigns.',
      ],
      opportunities: [
        'Launch lightweight entry bundles to convert first-time triers faster.',
        'Expand into adjacent high-growth categories via loyalty cross-sell.',
        'Leverage first-party customer data for hyper-personalized retention offers.',
      ],
      threats: [
        'Nimble D2C and AI-native challengers undercutting traditional price tiers.',
        'Platform fee inflation and shifting social media discovery algorithms.',
      ],
    },
    pestle: {
      political: 'Regional trade rules, consumer protection norms, and local market incentives shape expansion speed.',
      economic: 'Inflation-conscious buyers prioritize clear value-for-money and bundled savings.',
      social: 'Rising preference for authentic, socially responsible brands with strong community identity.',
      technological: 'AI-driven ad personalization, short-form video commerce, and instant payments accelerate conversion.',
      legal: 'Data privacy consent, comparative ad guidelines, and category labeling compliance.',
      environmental: 'Growing consumer demand for recyclable packaging and transparent carbon footprints.',
    },
    portersFiveForces: [
      { force: 'Competitive Rivalry', level: 'High', score: 82, explanation: `Multiple established and D2C players vie aggressively for ${company}'s core buyers.` },
      { force: 'Buyer Power', level: 'High', score: 74, explanation: 'Low switching friction lets shoppers compare offers and reviews instantly.' },
      { force: 'Threat of Substitution', level: 'Medium', score: 58, explanation: 'Alternative habits or budget substitutes exist for non-loyal segments.' },
      { force: 'Threat of New Entry', level: 'Medium', score: 61, explanation: 'Cloud storefronts lower launch costs, though scaling brand trust remains expensive.' },
      { force: 'Supplier Power', level: 'Low', score: 38, explanation: 'Diversified sourcing and partner networks keep supply costs balanced.' },
    ],
    stp: {
      segmentation: 'Segments market by purchase frequency, price elasticity, and urban vs. emerging-city convenience needs.',
      targeting: `Focuses on high-LTV repeat champions and aspirational urban cohorts most responsive to ${company}.`,
      positioning: `Positions ${company} as the reliable, modern category standard balancing craft quality with everyday accessibility.`,
    },
    sevenPs: {
      product: `Core flagship lineup backed by seasonal limited-edition drops and loyalty perks.`,
      price: `Tiered value architecture anchoring flagship margins while offering entry-trial packs.`,
      place: `Omnichannel presence combining direct web/app storefront, marketplaces, and key retail hubs.`,
      promotion: `Creator partnerships, search intent capture, referral rewards, and cultural moment campaigns.`,
      people: `Trained customer experience specialists and brand ambassadors driving high NPS.`,
      process: `Streamlined 3-click checkout, transparent tracking, and proactive retention follow-ups.`,
      physicalEvidence: `Distinctive visual identity, tactile packaging/UI polish, and verified customer reviews.`,
    },
    ansoffMatrix: {
      marketPenetration: `Drive higher order frequency among current ${company} customers via loyalty tiers and bundles.`,
      productDevelopment: `Introduce complementary add-ons or premium subscription upgrades for top 20% fans.`,
      marketDevelopment: `Roll out localized campaigns into Tier-2 cities and adjacent international hubs.`,
      diversification: `Explore co-branded lifestyle collaborations or B2B corporate gifting channels.`,
    },
  };
}

// =========================================================================
// 3. INDUSTRY ANALYSIS & DUAL MARKET SIZING
// =========================================================================
export async function generateIndustrySizing(
  industry: string,
  region: string
): Promise<IndustrySizingResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Provide an Industry Analysis & Market Sizing baseline for "${industry}" in "${region || 'Global'}".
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
  "topDown": { "totalBillions": number, "serviceablePct": number, "capturePct": number, "notes": [string, string] },
  "bottomUp": { "customerCount": number, "purchasesPerYear": number, "avgSellingPrice": number, "notes": [string, string] }
}`;
      const { data, sources } = await callGeminiGroundedJson<Omit<IndustrySizingResult, 'mode' | 'sources'>>(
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
    industryName: industry,
    region: region || 'Global',
    mode: 'demo',
    sources: [],
    cagrPct: 13.8,
    maturityStage: 'Growth',
    totalMarketBillions: 28.4,
    demandDrivers: [
      `Rising digital adoption and mobile-first purchasing in ${region || 'key metro regions'}.`,
      `Shift toward convenience-led subscriptions and higher quality standards in ${industry}.`,
      'Expansion of quick-commerce and creator-assisted product discovery.',
    ],
    consumerShifts: [
      'Buyers increasingly verify peer reviews and ingredient/feature transparency before purchase.',
      'Growing willingness to pay a 15–20% premium for trusted, eco-conscious brands.',
      'Preference for flexible bundles over rigid long-term lock-ins.',
    ],
    barriersToEntry: [
      'Earning initial consumer trust against well-funded category incumbents.',
      'Rising customer acquisition costs across paid search and social auctions.',
      'Supply chain consistency and last-mile fulfillment reliability.',
    ],
    topDown: {
      totalBillions: 28.4,
      serviceablePct: 16,
      capturePct: 2.2,
      notes: [
        `Starts with $28.4B global ${industry} spend.`,
        `Filters to 16% serviceable segment in ${region || 'target markets'}.`,
      ],
    },
    bottomUp: {
      customerCount: 42000,
      purchasesPerYear: 4,
      avgSellingPrice: 48,
      notes: [
        'Models 42,000 reachable active buyers via digital & retail channels.',
        'Assumes 4 repeat purchases/yr at $48 average order value.',
      ],
    },
  };
}

// =========================================================================
// 4. MARKET SHARE, PLC & PRICING STRATEGY CONSULTING
// =========================================================================
export async function generateSharePlcPricing(
  subject: string
): Promise<SharePlcPricingResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Act as a Senior Marketing Strategy Consultant analyzing: "${subject}".
Return Market Share estimates of top real-life brands, Product Life Cycle (PLC) diagnosis, and Pricing Strategy recommendations.
Return ONLY valid JSON:
{
  "subject": string,
  "marketShare": [{ "brand": string, "sharePct": number, "trend": "Rising"|"Steady"|"Declining", "note": string }],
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
      { "model": "Price Skimming", "fit": "Best Fit"|"Viable"|"Avoid", "summary": string }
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

  await new Promise((r) => setTimeout(r, 480));
  const marketShare = [
    { brand: 'Category Leader', sharePct: 32, trend: 'Steady' as const, note: 'Dominates mainstream shelf & search recall' },
    { brand: 'Fast Challenger', sharePct: 23, trend: 'Rising' as const, note: 'Winning Gen Z & digital-first buyers' },
    { brand: 'Legacy Incumbent', sharePct: 19, trend: 'Declining' as const, note: 'Losing share due to dated pricing tiers' },
    { brand: 'Value Specialist', sharePct: 14, trend: 'Rising' as const, note: 'Growing rapidly in Tier-2 markets' },
    { brand: 'Niche & Long-Tail', sharePct: 12, trend: 'Steady' as const, note: 'Fragmented specialty brands' },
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
      `Target the Legacy Incumbent’s dissatisfied mid-tier customers with a side-by-side value switch campaign.`,
      'Avoid head-on price wars with the Category Leader; win an underserved niche sub-segment first.',
      'Bundle complementary usage occasions to raise share-of-wallet among existing buyers.',
    ],
    plc: {
      currentStage: 'Growth',
      stageIndex: 1,
      diagnosis: `${subject} is currently in the late Growth stage: category awareness is high, new challengers are entering, and differentiation around experience & pricing determines long-term winners.`,
      marketingPlaybook: [
        'Shift messaging from basic category education to clear brand differentiation and social proof.',
        'Invest in high-intent comparison search terms and creator demonstration content.',
      ],
      distributionPlaybook: [
        'Expand beyond early-adopter D2C into quick-commerce, curated retail, or partner ecosystems.',
        'Prioritize fast onboarding and low-friction starter packs.',
      ],
      retentionPlaybook: [
        'Launch tiered loyalty rewards or annual membership perks before competitors copy features.',
        'Track 60-day repeat usage closely to catch early churn signals.',
      ],
    },
    pricing: {
      recommendedModel: 'Tiered Value-Based Pricing (Good / Better / Best)',
      rationale: `Anchors ${subject} on perceived customer value while giving budget-sensitive buyers an accessible entry tier and power users a high-margin flagship option.`,
      evaluatedModels: [
        { model: 'Tiered / Good-Better-Best', fit: 'Best Fit', summary: 'Maximizes revenue across entry, core, and premium buyer segments.' },
        { model: 'Value-Based Pricing', fit: 'Best Fit', summary: 'Captures higher margin by pricing around customer outcomes rather than cost-plus.' },
        { model: 'Penetration Pricing', fit: 'Viable', summary: 'Useful only for short 60-day launch sprints to build initial trial volume.' },
        { model: 'Price Skimming', fit: 'Avoid', summary: 'Invites fast low-cost substitutes unless backed by exclusive IP.' },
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
// 5. AD & PROMOTIONAL CAMPAIGN CONSULTATION
// =========================================================================
export async function generateCampaignBlueprint(brief: {
  product: string;
  goal: string;
  audience: string;
  budget: string;
  tone: string;
}): Promise<CampaignBlueprintResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Create a 360-degree Ad & Promotional Campaign Blueprint for:
Product: ${brief.product} | Goal: ${brief.goal} | Target Audience: ${brief.audience} | Budget Tier: ${brief.budget} | Tone: ${brief.tone}

Return ONLY valid JSON:
{
  "productName": string,
  "bigIdea": string,
  "hookLine": string,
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

  await new Promise((r) => setTimeout(r, 480));
  return {
    productName: brief.product,
    mode: 'demo',
    sources: [],
    bigIdea: `"Zero Compromise Everyday Upgrade" — spotlighting how ${brief.product} solves the everyday friction ${brief.audience || 'modern buyers'} silently tolerate.`,
    hookLine: `Stop settling for outdated alternatives. Meet ${brief.product}.`,
    channelMix: [
      { channel: 'Meta / Instagram', sharePct: 32, role: 'Thumb-stopping Reels & retargeting' },
      { channel: 'Google Search', sharePct: 28, role: 'Capturing high-intent buyers ready to switch' },
      { channel: 'Creators & Influencers', sharePct: 20, role: 'Authentic first-person product proof' },
      { channel: 'YouTube & Video', sharePct: 12, role: 'Mid-funnel explainer & comparison stories' },
      { channel: 'OOH / Experiential', sharePct: 8, role: 'High-impact metro pop-ups & QR trials' },
    ],
    adVariants: [
      {
        channel: 'Google Search',
        headline1: clampAd(`${brief.product} — Try Today`, 30),
        headline2: clampAd('Built For Modern Buyers', 30),
        description: clampAd(
          `Designed for ${brief.audience || 'your daily routine'}. Transparent value with zero friction.`,
          90
        ),
      },
      {
        channel: 'Meta / Instagram',
        headline1: clampAd(`Why Switch To ${brief.product}?`, 30),
        headline2: clampAd('Rated 4.9 By Early Users', 30),
        description: clampAd(
          `See how ${brief.product} delivers faster results in a ${brief.tone || 'bold'} package.`,
          90
        ),
      },
      {
        channel: 'LinkedIn / YouTube',
        headline1: clampAd(`Smarter ${brief.product} Choice`, 30),
        headline2: clampAd('Compare Features & Pricing', 30),
        description: clampAd(
          `Achieve ${brief.goal || 'better results'} without bloated legacy costs. Explore now.`,
          90
        ),
      },
    ],
    influencerConcepts: [
      {
        creatorTier: 'Micro-Creators (15k–80k followers)',
        concept: '"7-Day Honest Switch Challenge" comparing old habits vs. using your product daily.',
        deliverable: '3 vertical Reels/Shorts + pinned comment discount code',
      },
      {
        creatorTier: 'Category Experts / Analysts',
        concept: 'Side-by-side quality & value breakdown highlighting what buyers overlook on labels.',
        deliverable: '1 deep-dive YouTube integration + carousel recap',
      },
    ],
    caseStudies: [
      {
        brand: 'Liquid Death',
        campaign: 'Don’t Be Scared. It’s Just Water.',
        whatTheyDid: 'Turned everyday mountain water into a bold lifestyle badge through rebellious packaging and humor.',
        whyItWorked: 'Transformed a low-interest commodity into something consumers proudly carried on camera.',
        lesson: `Give ${brief.product} a bold visual/verbal signature that stands out in crowded feeds.`,
      },
      {
        brand: 'Duolingo',
        campaign: 'Unhinged Mascot TikTok & Reels Engine',
        whatTheyDid: 'Put its green owl mascot inside trending cultural memes instead of polished corporate ads.',
        whyItWorked: 'Earned millions of organic impressions at near-zero media cost while keeping brand recall sky-high.',
        lesson: 'Let your campaign speak in native internet humor and platform-first formats.',
      },
    ],
  };
}

// =========================================================================
// 6. SEO & CONTENT GROWTH CONSULTING
// =========================================================================
export async function generateSeoGrowthPlan(
  niche: string,
  market: string
): Promise<SeoGrowthResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Create an SEO & Content Growth Plan for niche "${niche}" targeting "${market || 'Global'}".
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
      return { ...data, mode: 'live', sources };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 420));
  return {
    niche,
    market: market || 'Global',
    mode: 'demo',
    sources: [],
    keywordClusters: [
      { keyword: `best ${niche} for beginners`, intent: 'Commercial', difficulty: 'Medium', monthlyEst: '14,800/mo', contentAngle: 'Interactive comparison guide with honest pros/cons' },
      { keyword: `${niche} pricing vs alternatives`, intent: 'Transactional', difficulty: 'Low', monthlyEst: '6,200/mo', contentAngle: 'Transparent cost calculator landing page' },
      { keyword: `how to choose ${niche}`, intent: 'Informational', difficulty: 'Low', monthlyEst: '22,400/mo', contentAngle: 'Step-by-step buyer checklist & video guide' },
      { keyword: `buy ${niche} online ${market || ''}`.trim(), intent: 'Transactional', difficulty: 'High', monthlyEst: '19,100/mo', contentAngle: 'Conversion-focused product hub with verified reviews' },
      { keyword: `${niche} mistakes to avoid`, intent: 'Informational', difficulty: 'Low', monthlyEst: '8,900/mo', contentAngle: 'Expert myth-busting blog + downloadable PDF' },
    ],
    auditChecklist: [
      { id: 'seo-1', category: 'On-Page SEO', task: 'Place primary commercial keyword naturally in H1, title tag (<60 chars), and first 100 words.', priority: 'High' },
      { id: 'seo-2', category: 'Page Speed', task: 'Compress hero images to WebP and eliminate render-blocking third-party scripts on mobile.', priority: 'High' },
      { id: 'seo-3', category: 'Trust & Proof', task: 'Add verified customer reviews, FAQs, and clear author bios on comparison pages.', priority: 'High' },
      { id: 'seo-4', category: 'Internal Links', task: 'Link top informational blog guides directly to high-converting product/pricing pages.', priority: 'Medium' },
      { id: 'seo-5', category: 'Local / Regional', task: `Optimize region-specific landing copy and currency cues for ${market || 'key markets'}.`, priority: 'Medium' },
    ],
    contentPillars: [
      { pillar: 'Honest Brand Comparisons', targetKeywords: '"vs", "alternatives", "best"', format: 'Interactive Comparison Pages' },
      { pillar: 'Buyer Education Hub', targetKeywords: '"how to", "checklist", "guide"', format: 'Long-Form Guides + Short Videos' },
      { pillar: 'Customer ROI & Proof Stories', targetKeywords: '"reviews", "results", "case study"', format: 'Metric-Backed Stories' },
    ],
    competitorContentGaps: [
      `Top competitors publish generic glossary posts but lack transparent ${niche} pricing breakdowns.`,
      'Few rivals provide localized examples tailored specifically to regional buyer needs.',
      'Opportunity to rank fast for long-tail "how to switch" and "buyer checklist" queries.',
    ],
  };
}

// =========================================================================
// 7. SOCIAL MEDIA TREND CATCHER & ANALYZER
// =========================================================================
export async function generateSocialTrends(
  category: string,
  platform: string
): Promise<SocialTrendsResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Identify 4 current social media marketing trends for industry "${category}" on "${platform}".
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
      return { ...data, mode: 'live', sources };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 420));
  return {
    category,
    platform,
    mode: 'demo',
    sources: [],
    trends: [
      {
        title: '"De-Influencing" & Brutally Honest Label Checks',
        platform: platform === 'All Platforms' ? 'Instagram Reels & YouTube Shorts' : platform,
        formatType: 'Handheld 30-second POV breakdown',
        viralHook: '"Stop buying overpriced [X] until you check these 3 things..."',
        hashtags: ['#HonestReview', '#SmartBuyer', `#${category.replace(/\s+/g, '')}`],
        culturalShift: 'Audiences distrust overly polished studio ads and reward candid ingredient/price transparency.',
        howToRide: `Film your founder or product lead holding your ${category} offer side-by-side against bloated legacy options with zero studio polish.`,
      },
      {
        title: 'Day-in-the-Life Micro-Vlogs (Zero Voiceover)',
        platform: platform === 'All Platforms' ? 'Instagram Reels' : platform,
        formatType: 'ASMR + crisp kinetic text captions (15–22s)',
        viralHook: '"3 small upgrades that quietly fixed my morning routine"',
        hashtags: ['#DailyRoutine', '#AestheticFinds', '#MinimalUpgrade'],
        culturalShift: 'Consumers crave calm, sensory product integration rather than loud hard-sell pitches.',
        howToRide: `Show ${category} fitting effortlessly into a real customer’s desk, gym bag, or kitchen routine.`,
      },
      {
        title: 'Founder-Led "Build With Us" Polls & Behind-the-Scenes',
        platform: platform === 'All Platforms' ? 'LinkedIn & X/Twitter' : platform,
        formatType: 'Carousel + interactive comment debate',
        viralHook: '"We almost scrapped this feature/flavor—help us pick A or B"',
        hashtags: ['#BuildInPublic', '#CustomerFirst', '#BrandStory'],
        culturalShift: 'Buyers support brands that invite them into product decisions before launch day.',
        howToRide: `Run a 48-hour vote on packaging, bundle pricing, or next release ideas for ${category}.`,
      },
      {
        title: '3-Second Myth-Busting Split Screen',
        platform: platform === 'All Platforms' ? 'YouTube Shorts & Reels' : platform,
        formatType: 'Green-screen reaction + data overlay',
        viralHook: '"Everyone thinks this saves money—here is the actual math"',
        hashtags: ['#MarketingTips', '#ValueCheck', '#MythBusted'],
        culturalShift: 'Fast-paced visual receipts outperform vague slogans in short-form feeds.',
        howToRide: `Bust one common myth in ${category} using a quick 15-second side-by-side calculation.`,
      },
    ],
  };
}

// =========================================================================
// 8. CASE COMPETITION DECK ANALYZER & WINNING TIPS
// =========================================================================
export async function analyzeCaseDeck(
  casePrompt: string,
  draftOutline: string
): Promise<CaseDeckCritiqueResult> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `Act as a Senior McKinsey/BCG Case Competition Judge reviewing a student/MBA team's deck.
CASE PROMPT: ${casePrompt}
TEAM DRAFT OUTLINE: ${draftOutline || 'No draft provided yet — design a winning deck from scratch.'}

Return ONLY valid JSON:
{
  "executiveDiagnosis": string,
  "scorecard": [
    { "criterion": "Problem Framing & MECE", "score": number, "feedback": string },
    { "criterion": "Market & Financial Rigor", "score": number, "feedback": string },
    { "criterion": "Strategic Creativity", "score": number, "feedback": string },
    { "criterion": "Implementation Feasibility", "score": number, "feedback": string },
    { "criterion": "Executive Slide Flow", "score": number, "feedback": string }
  ],
  "slideBlueprint": [
    { "slideNo": 1, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 2, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 3, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 4, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 5, "title": string, "keyTakeaway": string, "recommendedVisual": string },
    { "slideNo": 6, "title": string, "keyTakeaway": string, "recommendedVisual": string }
  ],
  "blindSpots": [string, string, string],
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
      ? 'Your draft covers solid strategic ideas, yet judges will press harder on quantified unit economics, clear trade-offs (why NOT Option B), and a phased 90-day / 12-month execution budget.'
      : 'To win first place on this case prompt, anchor Slide 1 with an unmistakable Pyramid Principle answer first, prove the root cause with a clean MECE issue tree, and quantify ROI on every recommendation.',
    scorecard: [
      { criterion: 'Problem Framing & MECE', score: hasDraft ? 82 : 76, feedback: 'Split growth levers into mutually exclusive buckets (Acquisition vs. Retention vs. Pricing).' },
      { criterion: 'Market & Financial Rigor', score: hasDraft ? 70 : 74, feedback: 'Tie every initiative directly to incremental margin, payback months, and CAC impact.' },
      { criterion: 'Strategic Creativity', score: 84, feedback: 'Pair one bold hero partnership with low-risk digital wins.' },
      { criterion: 'Implementation Feasibility', score: hasDraft ? 75 : 78, feedback: 'Specify exact owners, milestones, and gating KPIs across 3 time horizons.' },
      { criterion: 'Executive Slide Flow', score: 80, feedback: 'Make every slide title an active insight ("Action Title"), never a passive label like "Market Overview".' },
    ],
    slideBlueprint: [
      { slideNo: 1, title: 'Executive Summary: Answer-First Recommendation', keyTakeaway: 'State your 3-part solution and quantified 18-month revenue/margin upside upfront.', recommendedVisual: '3-KPI Hero Banner + 3-Pillar Roadmap Strip' },
      { slideNo: 2, title: 'Root Cause Diagnosis (MECE Issue Tree)', keyTakeaway: 'Pinpoint the exact leak in customer acquisition, pricing power, or retention.', recommendedVisual: 'Waterfall Chart + MECE Logic Tree' },
      { slideNo: 3, title: 'Market Opportunity & Competitive White-Space', keyTakeaway: 'Prove where rivals are overpricing or underserved using real market benchmarks.', recommendedVisual: '2×2 Brand Positioning Matrix' },
      { slideNo: 4, title: 'Strategic Options Evaluated (Why Our Pick Wins)', keyTakeaway: 'Score 3 options objectively on Impact vs. Feasibility to silence "why not X?" questions.', recommendedVisual: '2×2 Prioritization Matrix + Scoring Table' },
      { slideNo: 5, title: '3-Horizon Implementation & Marketing Funnel Plan', keyTakeaway: 'Detail Horizon 1 (Quick Wins 0–90d), Horizon 2 (Scale 3–12m), Horizon 3 (Moat 12–24m).', recommendedVisual: 'Gantt Timeline + Channel Budget Bar' },
      { slideNo: 6, title: 'Financial Impact, Sensitivity & Risk Mitigation', keyTakeaway: 'Show Base/Upside/Downside ROI alongside top 3 execution risks and fallbacks.', recommendedVisual: 'Scenario Line Chart + Risk Matrix' },
    ],
    blindSpots: [
      'Avoid vague buzzwords like "leverage AI" or "run social ads"—specify the exact channel, CAC assumption, and expected conversion lift.',
      'Include a clear "What We Chose NOT To Do" box so judges see disciplined executive prioritization.',
      'Build 3–4 hidden appendix slides (Unit Economics Sensitivity, Customer Survey Math, Competitor Pricing Table) specifically for Q&A.',
    ],
    insiderTips: {
      meceAndPyramid: [
        'Lead every slide with a full-sentence Action Title ("Shifting 20% spend to referrals cuts CAC by 18%"), not a topic noun.',
        'Keep bullet groups strictly MECE (no overlapping buckets) and cap each slide at max 3 takeaways.',
      ],
      twoByTwoIdeas: [
        'Impact vs. Ease of Implementation matrix to rank 6–8 tactical ideas visually.',
        'Price Tier vs. Customer Loyalty matrix to prove your competitive white-space.',
      ],
      qaDefenseTactics: [
        'When challenged on an assumption, acknowledge the range ("Even if conversion is 30% lower than Base, payback stays under 8 months") and jump to your Appendix slide.',
        'Assign Q&A domains in advance (Finance lead handles unit math; Strategy lead handles market risks) so answers take <35 seconds.',
      ],
    },
  };
}

// =========================================================================
// 9. 3-PILLAR FORECASTING ENGINE
// =========================================================================
export async function generateThreePillarForecast(
  subject: string,
  baseRevMillions: number
): Promise<ThreePillarForecastResult> {
  const { apiKey } = resolveActiveApiKey();
  const baseRev = baseRevMillions > 0 ? baseRevMillions : 12;

  if (apiKey) {
    try {
      const prompt = `Build a 3-Pillar Marketing Forecast (Financial, Consumer Preference Shifts, PLC Trajectory) for "${subject}" starting from $${baseRev}M annual revenue.
Return ONLY valid JSON:
{
  "subject": string,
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

  await new Promise((r) => setTimeout(r, 450));
  return {
    subject,
    mode: 'demo',
    sources: [],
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
        shift: 'AI-Assisted Brand Discovery & Zero-Click Comparisons',
        indicator: 'Rising buyer reliance on AI summaries and creator side-by-side tests before visiting brand sites.',
        brandImplication: `Structure ${subject}'s comparison pages with crisp factual proof and third-party review quotes.`,
      },
      {
        shift: 'Value-Seeking Loyalty Over Impulse Discounts',
        indicator: 'Repeat buyers reward transparent memberships and predictable pricing over flash-sale gimmicks.',
        brandImplication: 'Replace constant 20% promo codes with value-add bundles and milestone rewards.',
      },
      {
        shift: 'Verified Sustainability & Ethical Sourcing Scrutiny',
        indicator: 'Younger cohorts actively verify clean labels and packaging claims.',
        brandImplication: 'Publish concrete supply and packaging metrics directly on product pages.',
      },
    ],
    plcTrajectory: {
      currentStage: 'Late Growth',
      monthsToNextInflection: 16,
      nextStage: 'Early Maturity',
      proactivePivots: [
        'Lock in repeat customer cohorts with annual passes or replenishment subscriptions before acquisition costs peak.',
        'Launch adjacent product extensions to expand average order value as core category growth normalizes.',
        'Differentiate on community belonging and customer service speed so rivals cannot copy your moat overnight.',
      ],
    },
  };
}

// =========================================================================
// 10. LIVE MARKETING NEWS & BRAND RADAR
// =========================================================================
export async function fetchMarketingNews(
  topicQuery: string,
  category: NewsCategory
): Promise<{ items: MarketingNewsItem[]; mode: ExecutionMode }> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const filterText = category === 'All' ? 'marketing campaigns, brand M&A, CMO moves, AI in marketing, and consumer trends' : category;
      const queryPart = topicQuery.trim() ? `specifically related to "${topicQuery.trim()}"` : 'across major global and regional consumer/B2B brands';
      const prompt = `Find 6 recent, real-world marketing news stories about ${filterText} ${queryPart}.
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
      "strategicTakeaway": string
    }
  ]
}`;
      const { data } = await callGeminiGroundedJson<{ items: Array<Omit<MarketingNewsItem, 'id'>> }>(
        apiKey,
        prompt
      );
      const items = (data.items || []).map((item, i) => ({
        ...item,
        id: `news-${Date.now()}-${i}`,
      }));
      if (items.length > 0) return { items, mode: 'live' };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 380));
  const fallbackItems: MarketingNewsItem[] = [
    {
      id: 'n-1',
      headline: 'Creator-Led Product Drops Outperform Traditional Paid Social by 2.4x in Q4',
      category: 'Campaign Launches',
      sourceName: 'Marketing Week Digest',
      publishedAt: 'Recent',
      url: 'https://www.marketingweek.com',
      summary: 'Mid-market consumer brands shifting launch budgets from glossy studio ads to creator co-created limited drops saw sharper organic search lift.',
      strategicTakeaway: 'Pair micro-creator storytelling with dedicated comparison landing pages instead of isolated awareness ads.',
    },
    {
      id: 'n-2',
      headline: 'Quick-Commerce Platforms Expand Brand Ad Networks Beyond Grocery Staples',
      category: 'Consumer Trends',
      sourceName: 'Retail & Brand Monitor',
      publishedAt: 'Recent',
      url: 'https://www.retaildive.com',
      summary: '10-to-20 minute delivery apps are becoming top-of-funnel discovery channels for beauty, electronics accessories, and gifting.',
      strategicTakeaway: 'Treat quick-commerce search placement and hero pack visuals as high-intent media real estate.',
    },
    {
      id: 'n-3',
      headline: 'CMOs Prioritize First-Party Loyalty Data as Cookie Deprecation & Ad CPMs Tighten',
      category: 'CMO Moves',
      sourceName: 'CMO Strategy Brief',
      publishedAt: 'Recent',
      url: 'https://www.adweek.com',
      summary: 'Marketing chiefs report allocating 30% more budget toward email/SMS retention and referral programs to protect blended CAC.',
      strategicTakeaway: 'Audit your CLV:CAC ratio monthly and build referral triggers right after first product delight.',
    },
    {
      id: 'n-4',
      headline: 'Generative AI Creative Testing Cuts Ad Iteration Cycles from Weeks to Hours',
      category: 'AI in Marketing',
      sourceName: 'MarTech Pulse',
      publishedAt: 'Recent',
      url: 'https://martech.org',
      summary: 'Performance teams using AI-assisted hook variations report faster identification of winning value propositions while keeping human brand editors in charge.',
      strategicTakeaway: 'Test 3 distinct emotional vs. functional angles per campaign while enforcing strict human brand review.',
    },
    {
      id: 'n-5',
      headline: 'Strategic Roll-Ups Accelerate Across Specialty D2C Wellness & Beverage Brands',
      category: 'M&A',
      sourceName: 'Brand Growth Observer',
      publishedAt: 'Recent',
      url: 'https://www.modernretail.co',
      summary: 'Legacy FMCG conglomerates continue acquiring fast-growing clean-label brands with strong repeat loyalty rather than building from scratch.',
      strategicTakeaway: 'Protect repeat retention and organic brand search—those two metrics drive both growth and strategic valuation.',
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
// ADVISOR DRAWER CHAT
// =========================================================================
export async function askConsultingAdvisor(
  question: string,
  contextSummary: string
): Promise<{ text: string; mode: ExecutionMode; sources: GroundedSource[] }> {
  const { apiKey } = resolveActiveApiKey();

  if (apiKey) {
    try {
      const prompt = `You are MarkeGuard's senior Brand & Marketing Consultant. Speak in crisp, practical, jargon-free business language.
Active Workspace Context: ${contextSummary}
Question: ${question}
Provide a structured, actionable response (under 140 words) with clear next steps.`;
      const { text, sources } = await callGeminiGroundedText(apiKey, prompt);
      if (text) return { text, mode: 'live', sources };
    } catch {
      // Fallback
    }
  }

  await new Promise((r) => setTimeout(r, 320));
  return {
    mode: 'demo',
    sources: [],
    text: `Here is a practical consulting recommendation:\n\n1. Anchor your differentiation on one clear white-space gap in the Brand Positioning Grid rather than competing solely on discounts.\n2. Pair your 3-Horizon roadmap with explicit CAC and CLV targets inside the Command Center & Forecasting modules.\n\n(Add a Gemini API key in the top header to enable live Google Search-grounded answers across any real company.)`,
  };
}
