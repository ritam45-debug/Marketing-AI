import { ConsultingPracticeId, EngagementModeId, IndustryProfile, IndustryProfileId } from '../types';

export const INDUSTRY_PROFILES: IndustryProfile[] = [
  {
    id: 'fmcg',
    name: 'FMCG',
    customerBehavior: 'Habitual, low-involvement repeat purchases strongly shaped by shelf visibility, trust, and price-pack architecture.',
    buyingProcess: 'Impulse or routine replenishment; high sensitivity to unit price points, promo offers, and availability.',
    distributionModel: 'General trade kirana/mom-and-pop networks, modern retail chains, and fast quick-commerce marketplaces.',
    competitiveLandscape: 'High-volume scale incumbents competing against agile regional and clean-label challengers.',
    coreChannels: ['Retail trade activation', 'Quick-commerce search ads', 'Mass video & regional TV', 'Sampling & visibility'],
    pricingMechanics: 'Low-unit price packs, gram-weight value tiers, and trade margin incentives.',
    industryKpis: ['Weighted distribution %', 'Repeat purchase frequency', 'Share of shelf', 'Gross margin per SKU'],
    growthLevers: ['Tier-2/3 distribution deepening', 'Premium SKU extensions', 'Quick-commerce impulse bundles'],
    regulatoryConstraints: 'Packaging labeling accuracy, FSSAI/FDA claims substantiation, and MRP compliance.',
  },
  {
    id: 'banking-bfsi',
    name: 'Banking & Financial Services',
    customerBehavior: 'High-trust, risk-averse decision making driven by perceived safety, hidden-fee transparency, and digital ease.',
    buyingProcess: 'Multi-step comparison involving peer trust, rate/fee scrutiny, and KYC onboarding friction.',
    distributionModel: 'Branch relationship managers, mobile banking apps, broker/agent networks, and embedded fintech.',
    competitiveLandscape: 'Legacy universal banks facing digital-first neobanks and super-app financial ecosystems.',
    coreChannels: ['High-intent search SEO', 'Trust-led educational content', 'Employer & partner B2B2C', 'Lifecycle CRM cross-sell'],
    pricingMechanics: 'Net interest spread, interchange, tiered wealth management fees, and zero-fee acquisition hooks.',
    industryKpis: ['Cost per funded account', 'Cross-sell products per customer', 'AUM/deposit retention', 'NPS'],
    growthLevers: ['Salary-account bundling', 'Frictionless mobile KYC', 'Wealth/credit cross-sell journeys'],
    regulatoryConstraints: 'Strict central bank/SEBI/SEC financial advertising rules, risk disclosures, and data privacy.',
  },
  {
    id: 'retail-ecommerce',
    name: 'Retail & E-commerce',
    customerBehavior: 'Comparison-driven shoppers balancing assortment breadth, delivery speed, reviews, and return convenience.',
    buyingProcess: 'Discovery via social/search → review verification → cart comparison → checkout convenience.',
    distributionModel: 'Omnichannel stores, direct web/app storefronts, and third-party horizontal marketplaces.',
    competitiveLandscape: 'Margin pressure from heavy discounting and customer acquisition bidding wars.',
    coreChannels: ['Shopping feeds & search', 'Marketplace retail media', 'Retargeting CRM', 'Loyalty memberships'],
    pricingMechanics: 'Dynamic markdowns, free-shipping cart thresholds, and subscription VIP passes.',
    industryKpis: ['Conversion rate', 'Average order value (AOV)', 'Repeat buyer rate', 'Contribution margin after returns'],
    growthLevers: ['Cart threshold bundling', 'First-party loyalty programs', 'Private-label high-margin lines'],
    regulatoryConstraints: 'Consumer protection, return/refund transparency, and dark-pattern prohibitions.',
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    customerBehavior: 'Urgent or anxiety-driven care decisions anchored on clinical credibility, doctor reputation, and wait times.',
    buyingProcess: 'Symptom search or physician referral → specialist credentials check → insurance/cost check → booking.',
    distributionModel: 'Hospitals, specialty clinics, diagnostic centers, and telehealth consultation platforms.',
    competitiveLandscape: 'Local hospital chains and specialized single-specialty clinics competing on outcomes and experience.',
    coreChannels: ['Local SEO & Maps reviews', 'Physician referral networks', 'Preventive health camps', 'Patient education video'],
    pricingMechanics: 'Transparent procedure packages, preventive screening bundles, and insurer cashless tie-ups.',
    industryKpis: ['Patient acquisition cost', 'Appointment show-up rate', 'Referral NPS', 'Follow-up adherence'],
    growthLevers: ['Specialty Centers of Excellence', 'Corporate wellness tie-ups', 'Post-visit digital follow-up'],
    regulatoryConstraints: 'Strict prohibition on misleading cure guarantees, HIPAA/patient data laws, and medical council ethics.',
  },
  {
    id: 'pharmaceuticals',
    name: 'Pharmaceuticals',
    customerBehavior: 'Prescriber-mediated demand (Rx) alongside pharmacist/consumer trust for OTC wellness therapies.',
    buyingProcess: 'Physician clinical evidence evaluation (Rx) or pharmacist recommendation + repeat chronic adherence.',
    distributionModel: 'Stockist/distributor chains, hospital formularies, retail pharmacies, and e-pharmacies.',
    competitiveLandscape: 'Patent-protected innovators and branded generic leaders competing on clinical trust and doctor coverage.',
    coreChannels: ['Medical detailing & CMEs', 'Peer-reviewed clinical evidence', 'Pharmacy trade advocacy', 'Patient adherence programs'],
    pricingMechanics: 'Reference pricing, institutional tender discounts, and chronic patient assistance programs.',
    industryKpis: ['Prescriber adoption & Rx share', 'Chronic refill adherence %', 'Pharmacy fill rate', 'Field force ROI'],
    growthLevers: ['Specialist doctor engagement', 'Chronic therapy adherence apps', 'Adjacent OTC wellness launches'],
    regulatoryConstraints: 'Strict Rx direct-to-consumer ad bans, pharmacovigilance, and price control caps.',
  },
  {
    id: 'automotive',
    name: 'Automotive',
    customerBehavior: 'High-involvement aspiration + practicality; heavy online research before showroom test drives.',
    buyingProcess: '6–12 week research cycle across reviews, total cost of ownership, financing EMI, and dealer test drive.',
    distributionModel: 'Franchised dealership networks, flagship brand studios, and online reservation + financing portals.',
    competitiveLandscape: 'ICE incumbents transitioning rapidly against EV and software-defined vehicle challengers.',
    coreChannels: ['Auto enthusiast video reviews', 'Search & configurator leads', 'Local dealer geo-campaigns', 'Test-drive events'],
    pricingMechanics: 'Trim-ladder upselling, subsidized EMI financing, exchange bonuses, and service packages.',
    industryKpis: ['Cost per qualified test drive', 'Booking-to-delivery conversion', 'After-sales service retention', 'Dealer CSI'],
    growthLevers: ['EV range/charging reassurance', 'Connected-car subscription perks', 'Certified pre-owned ecosystems'],
    regulatoryConstraints: 'Emissions/fuel economy labeling, safety rating compliance, and financing disclosure rules.',
  },
  {
    id: 'cement-building',
    name: 'Cement & Building Materials',
    customerBehavior: 'B2B2C ecosystem where contractors, masons, engineers, and homeowners jointly shape brand choice.',
    buyingProcess: 'Technical specification approval, availability within 24–48 hrs, dealer credit terms, and bulk consistency.',
    distributionModel: 'Regional stockists, dealer/sub-dealer retail counters, and direct institutional/infra tenders.',
    competitiveLandscape: 'Regional freight-radius oligopolies where logistics cost, dealer push, and mason loyalty dictate share.',
    coreChannels: ['Mason & contractor loyalty clubs', 'Dealer co-op signage & meets', 'B2B infra tender bidding', 'Rural/semi-urban activation'],
    pricingMechanics: 'Ex-factory vs. FOR delivered pricing, dealer volume slabs, and seasonal trade rebates.',
    industryKpis: ['Realization per bag/ton', 'Active dealer retention', 'Contractor share-of-spec', 'Freight radius efficiency'],
    growthLevers: ['Value-added waterproof/specialty grades', 'Mason certification apps', 'Homebuilder technical advisory vans'],
    regulatoryConstraints: 'BIS/ASTM strength standards, environmental quarry norms, and anti-cartel pricing scrutiny.',
  },
  {
    id: 'telecom',
    name: 'Telecommunications',
    customerBehavior: 'Utility-essential buyers intolerant of network drops, hidden bill shocks, or poor support.',
    buyingProcess: 'Coverage reliability check → data/family plan comparison → number portability ease.',
    distributionModel: 'Carrier retail stores, local SIM/recharge kiosks, digital app self-onboarding, and enterprise sales.',
    competitiveLandscape: 'Capital-intensive 2–4 player oligopolies fighting churn through speed, content bundles, and B2B fiber.',
    coreChannels: ['Mass brand reach', 'App-based upsell nudges', 'Retail trade commission', 'Enterprise IoT/cloud sales'],
    pricingMechanics: 'ARPU tiering, family/converged fiber+mobile bundles, and OTT entertainment lock-in.',
    industryKpis: ['ARPU', 'Monthly subscriber churn %', '5G/postpaid upgrade rate', 'Cost per gross add'],
    growthLevers: ['Prepaid-to-postpaid migration', 'Home broadband + mobile convergence', 'Enterprise private 5G'],
    regulatoryConstraints: 'Spectrum licensing, tariff transparency, TRAI/FCC net-neutrality and DND rules.',
  },
  {
    id: 'hospitality-tourism',
    name: 'Hospitality & Tourism',
    customerBehavior: 'Experience-led, review-sensitive travelers booking around trust, visual proof, and cancellation flexibility.',
    buyingProcess: 'Inspiration → OTA price & photo comparison → review verification → direct vs. aggregator booking.',
    distributionModel: 'Online Travel Agencies (OTAs), direct brand websites/apps, corporate travel desks, and loyalty alliances.',
    competitiveLandscape: 'Hotel chains and boutique stays balancing high OTA commissions against direct booking margins.',
    coreChannels: ['Direct metasearch & SEO', 'Creator destination reels', 'Loyalty member email offers', 'Corporate travel partnerships'],
    pricingMechanics: 'Dynamic revenue management by occupancy, seasonal packages, and member-only direct rates.',
    industryKpis: ['RevPAR', 'Direct vs. OTA booking share', 'Occupancy %', 'Repeat loyalty guest stays'],
    growthLevers: ['Member-only direct perks to cut OTA fees', 'Experiential weekend packages', 'B2B MICE events'],
    regulatoryConstraints: 'Local tourism taxes, safety/hygiene certification, and transparent resort-fee pricing.',
  },
  {
    id: 'education-edtech',
    name: 'Education & EdTech',
    customerBehavior: 'Outcome-anxious learners and parents prioritizing career ROI, placement credibility, and mentor quality.',
    buyingProcess: 'Skill/exam aspiration → free webinar/demo class → counselor consultation → installment decision.',
    distributionModel: 'Online cohorts, hybrid city learning centers, B2B university/enterprise partnerships, and app freemium.',
    competitiveLandscape: 'Trust shakeout rewarding verifiable student outcomes and disciplined acquisition payback.',
    coreChannels: ['YouTube educational content', 'SEO career/exam guides', 'Alumni outcome stories', 'Free diagnostic workshops'],
    pricingMechanics: 'Cohort tuition tiers, zero-cost EMI plans, freemium-to-pro upgrades, and B2B enterprise seats.',
    industryKpis: ['Webinar-to-enrollment %', 'CAC payback period', 'Course completion rate', 'Referral enrollments'],
    growthLevers: ['Hybrid local community hubs', 'B2B corporate upskilling', 'Verified alumni placement proof'],
    regulatoryConstraints: 'Strict truth-in-advertising on job guarantees, refund policies, and child data privacy.',
  },
  {
    id: 'fashion-lifestyle',
    name: 'Fashion & Lifestyle',
    customerBehavior: 'Identity-expressive purchases led by aesthetic trend alignment, fit confidence, and social validation.',
    buyingProcess: 'Visual discovery → styling inspiration → fit/fabric check → fast checkout with easy exchanges.',
    distributionModel: 'D2C storefronts, visual social commerce, flagship stores, and curated multi-brand boutiques.',
    competitiveLandscape: 'Fast-fashion velocity vs. high-craft sustainable lifestyle positioning.',
    coreChannels: ['Instagram/creator lookbooks', 'Visual search & Pinterest', 'Capsule drop waitlists', 'Pop-up brand activations'],
    pricingMechanics: 'Full-price capsule scarcity, seasonal clearance discipline, and outfit bundling.',
    industryKpis: ['Full-price sell-through %', 'Return/exchange rate', 'Repeat collection buyers', 'Creator ROAS'],
    growthLevers: ['Limited-edition creator capsules', 'Fit-confidence sizing guides to cut returns', 'Community styling'],
    regulatoryConstraints: 'Textile origin labeling, authentic sustainability claims, and design IP protection.',
  },
  {
    id: 'beauty-personal-care',
    name: 'Beauty & Personal Care',
    customerBehavior: 'Ingredient-savvy consumers seeking visible efficacy, skin-type fit, and authentic creator demos.',
    buyingProcess: 'Concern discovery → ingredient/dermatologist validation → before/after proof → routine trial.',
    distributionModel: 'Specialty beauty retailers, D2C routine quizzes, quick-commerce, and salon/dermatology channels.',
    competitiveLandscape: 'Legacy conglomerates acquiring agile ingredient-led and celebrity/creator-backed challengers.',
    coreChannels: ['Short-form tutorial & texture reels', 'Dermatologist/creator proof', 'Routine-builder quizzes', 'Sample sachets'],
    pricingMechanics: 'Hero affordable cleanser entry + high-margin serum/regimen refills.',
    industryKpis: ['60-day replenishment rate', 'Units per order (routine size)', 'Sample-to-full-size conversion', 'Blended CAC'],
    growthLevers: ['Personalized skin/hair quiz funnels', 'Refill subscriptions', 'Dermatologist co-endorsement'],
    regulatoryConstraints: 'Cosmetic vs. drug claim boundaries, allergen labeling, and cruelty-free certification rules.',
  },
  {
    id: 'food-beverage',
    name: 'Food & Beverage',
    customerBehavior: 'Taste-first repeat indulgence increasingly filtered through clean ingredients, protein/sugar, and convenience.',
    buyingProcess: 'Craving or health goal → visual packaging appeal → trial pack → subscription or café habit.',
    distributionModel: 'Grocery/modern trade, cafés/QSR outlets, quick-commerce 10-min delivery, and D2C multi-packs.',
    competitiveLandscape: 'Shelf-space battles and cold-chain logistics margins against incumbent conglomerates.',
    coreChannels: ['Tasting & sampling activations', 'Quick-commerce banners', 'Creator recipe hooks', 'Café/office partnerships'],
    pricingMechanics: 'Impulse single-serve trial pricing + margin-accretive multipack cartons.',
    industryKpis: ['Velocity per store per week', 'Repeat reorder rate', 'Gross margin after freight', 'Trial-to-multipack %'],
    growthLevers: ['Trial-sized discovery packs', 'Office/gym B2B pantry placement', 'Seasonal limited flavors'],
    regulatoryConstraints: 'Nutritional front-of-pack claims, shelf-life/cold-chain standards, and food safety audits.',
  },
  {
    id: 'real-estate',
    name: 'Real Estate',
    customerBehavior: 'High-stakes, trust-heavy capital decision driven by location growth, developer track record, and transparency.',
    buyingProcess: '3–9 month journey: micro-market research → digital walkthrough → site visit → legal & financing close.',
    distributionModel: 'Developer direct experience centers, channel broker networks, and property discovery portals.',
    competitiveLandscape: 'Reputation-sensitive local and national developers competing for scarce qualified site visits.',
    coreChannels: ['Geo-targeted search & portals', 'Channel partner broker meets', '3D walkthrough video tours', 'NRI/investor roadshows'],
    pricingMechanics: 'Floor-rise/view premiums, milestone payment plans, and early-bird launch allotments.',
    industryKpis: ['Cost per site visit', 'Site-visit-to-booking ratio', 'Broker channel contribution %', 'Referral bookings'],
    growthLevers: ['Transparent construction progress portals', 'Existing resident referral bonuses', 'Micro-market infrastructure stories'],
    regulatoryConstraints: 'RERA/escrow mandates, square-footage carpet-area disclosure rules, and approved plan citations.',
  },
  {
    id: 'consumer-electronics',
    name: 'Consumer Electronics',
    customerBehavior: 'Spec-comparing buyers relying heavily on tech YouTubers, durability ratings, and warranty service.',
    buyingProcess: 'Feature/price comparison → creator unboxing & stress tests → festive sale/exchange timing → purchase.',
    distributionModel: 'E-commerce mega-platforms, exclusive retail chains, brand experience stores, and D2C.',
    competitiveLandscape: 'Rapid product-cycle obsolescence and fierce spec-for-spec value competition.',
    coreChannels: ['Tech reviewer seeding & benchmarks', 'Marketplace launch flash events', 'Comparison landing pages', 'Retail demo zones'],
    pricingMechanics: 'Launch price skimming for early adopters, festival bundle deals, and trade-in credits.',
    industryKpis: ['Launch week sell-through', 'Amazon/retail rating score', 'Warranty return rate', 'Ecosystem accessory attach rate'],
    growthLevers: ['Hero flagship + high-margin accessory bundles', 'Trade-in upgrade loops', 'Extended care plans'],
    regulatoryConstraints: 'E-waste compliance, BIS/CE safety marks, battery transport rules, and repairability laws.',
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing & Industrial B2B',
    customerBehavior: 'Procurement and engineering teams prioritizing reliability, uptime SLAs, certifications, and total cost.',
    buyingProcess: 'RFP/spec vetting → plant audit & sample batch testing → commercial negotiation → multi-year supply.',
    distributionModel: 'Direct enterprise key-account teams, regional industrial distributors, and OEM partnerships.',
    competitiveLandscape: 'Margin defense via customization, lead-time speed, and technical application engineering.',
    coreChannels: ['Account-based LinkedIn & email', 'Industry trade expos', 'Technical whitepapers & spec calculators', 'OEM referrals'],
    pricingMechanics: 'Volume tier contracts, raw-material indexation clauses, and value-added assembly fees.',
    industryKpis: ['RFQ win rate', 'Pipeline velocity', 'Key account share-of-wallet', 'On-time in-full (OTIF) retention'],
    growthLevers: ['Co-engineered custom parts', 'Predictive maintenance/aftermarket contracts', 'Export certification expansion'],
    regulatoryConstraints: 'ISO quality audits, workplace/environmental compliance, and export tariff documentation.',
  },
  {
    id: 'saas-technology',
    name: 'SaaS & Technology',
    customerBehavior: 'ROI-focused buyers evaluating time-to-value, security compliance, integrations, and team adoption.',
    buyingProcess: 'Pain search → product-led free trial or demo → security/IT review → multi-stakeholder annual sign-off.',
    distributionModel: 'Self-serve Product-Led Growth (PLG), inside sales SDR/AE teams, and cloud/API partner ecosystems.',
    competitiveLandscape: 'AI-native disruptors compressing seat pricing while incumbents defend via workflow lock-in.',
    coreChannels: ['High-intent comparison SEO', 'LinkedIn thought leadership & ABM', 'Interactive product tours', 'Partner integrations'],
    pricingMechanics: 'Good-Better-Best seat tiers, usage/credit hybrids, and annual contract prepay discounts.',
    industryKpis: ['CAC payback months', 'Net Revenue Retention (NRR)', 'Trial-to-paid conversion %', 'LTV:CAC ratio'],
    growthLevers: ['In-product viral sharing/templates', 'Usage-based expansion tiers', 'Competitor switching playbooks'],
    regulatoryConstraints: 'SOC2/ISO27001, GDPR/DPDP data residency, and AI transparency/IP commitments.',
  },
  {
    id: 'media-entertainment',
    name: 'Media & Entertainment',
    customerBehavior: 'Attention-scarce audiences bouncing fast between hit franchises, short clips, and bundled subscriptions.',
    buyingProcess: 'Trailer/viral clip hook → FOMO social buzz → trial or ad-supported entry → habit retention.',
    distributionModel: 'Direct OTT/streaming apps, telecom/aggregator bundles, theatrical/live events, and social platforms.',
    competitiveLandscape: 'Sky-high content costs competing against free user-generated short-form attention.',
    coreChannels: ['Short-form trailer/meme seeding', 'Creator reaction partnerships', 'Telecom bundle distribution', 'Lifecycle push'],
    pricingMechanics: 'AVOD ad-supported free tier + ad-free SVOD tier + live sports/event pay-per-view.',
    industryKpis: ['Monthly subscriber churn %', 'Watch hours per active user', 'ARPU (Sub + Ad)', 'Content acquisition ROI'],
    growthLevers: ['Regional language tentpoles', 'Telecom/commerce membership bundles', 'Interactive fan communities'],
    regulatoryConstraints: 'Age-rating & content guidelines, music/sports licensing rights, and ad-load standards.',
  },
  {
    id: 'logistics-transport',
    name: 'Logistics & Transportation',
    customerBehavior: 'E-commerce and B2B shippers demanding predictable SLA speed, low damage rates, and live tracking.',
    buyingProcess: 'Rate-card & pin-code coverage audit → pilot lane test → API/ERP integration → volume scale.',
    distributionModel: 'Direct enterprise contracts, SME self-serve shipping portals, and e-commerce platform plugins.',
    competitiveLandscape: 'Thin per-shipment margins favoring dense hub-and-spoke networks and value-add fulfillment.',
    coreChannels: ['SME shipper search & Shopify/ERP apps', 'B2B supply-chain events', 'SLA benchmark case studies', 'Direct sales'],
    pricingMechanics: 'Weight-distance zone slabs, SLA express tiers, and bundled warehousing + fulfillment fees.',
    industryKpis: ['On-time delivery %', 'Cost per parcel/km', 'RTO (Return-to-Origin) reduction', 'Shipper retention'],
    growthLevers: ['Cross-border express lanes', 'Predictive RTO reduction tools for D2C clients', 'Dark-store micro-fulfillment'],
    regulatoryConstraints: 'Fleet emissions rules, hazmat transport safety, customs/e-way bill compliance.',
  },
  {
    id: 'd2c-startup',
    name: 'D2C & Startup Businesses',
    customerBehavior: 'Discovery-driven early adopters drawn to founder authenticity, sharper UX, and category-first solutions.',
    buyingProcess: 'Scroll-stopping hook → landing page trust check (reviews/UGC) → starter bundle → repeat subscription.',
    distributionModel: 'Owned web storefront, quick-commerce & marketplaces, and strategic experiential retail pop-ups.',
    competitiveLandscape: 'Rising Meta/Google ad costs forcing startups to win via organic storytelling and high repeat LTV.',
    coreChannels: ['Founder-led Reels & LinkedIn', 'Micro-creator seeding', 'High-converting quiz/bundle pages', 'WhatsApp/email retention'],
    pricingMechanics: 'Low-friction starter discovery kits + subscription refill savings.',
    industryKpis: ['MER (Marketing Efficiency Ratio)', 'First-to-second order repeat %', 'Contribution margin per order', 'Organic traffic %'],
    growthLevers: ['Post-purchase referral loops', 'Bundled AOV builders', 'Omnichannel quick-commerce expansion'],
    regulatoryConstraints: 'Truthful UGC/influencer ad disclosures, subscription auto-renewal consent, and consumer return rights.',
  },
];

export const CONSULTING_PRACTICES: Array<{
  id: ConsultingPracticeId;
  label: string;
  shortDesc: string;
  focusAreas: string[];
}> = [
  {
    id: 'brand-strategy',
    label: 'Brand Strategy & Positioning',
    shortDesc: 'Identity, equity, architecture, differentiation & repositioning roadmap',
    focusAreas: ['Brand Equity & Perception', 'Positioning Statement', 'Brand Architecture', 'Loyalty & Repositioning'],
  },
  {
    id: 'consumer-psychology',
    label: 'Consumer Behaviour & Psychology',
    shortDesc: 'Motivations, buying triggers, price sensitivity, switching & behavioural nudges',
    focusAreas: ['Emotional vs. Rational Drivers', 'Switching Friction', 'Price Perception', 'Habit Loops'],
  },
  {
    id: 'competitor-intel',
    label: 'Competitor Intelligence',
    shortDesc: 'Portfolio, pricing, positioning, digital presence & strategic gap comparison',
    focusAreas: ['Competitor Comparison Matrix', 'Channel & Ad Advantage', 'Defensible Moats', 'White-Space Gaps'],
  },
  {
    id: 'growth-marketing',
    label: 'Growth Marketing',
    shortDesc: 'Acquisition, retention, CLV, referrals, cross-sell/upsell & Ansoff levers',
    focusAreas: ['CLV & Retention Levers', 'Referral Flywheels', 'Cross-Sell / Upsell', 'Market Expansion'],
  },
  {
    id: 'go-to-market',
    label: 'Go-to-Market (GTM) Strategy',
    shortDesc: 'Segmentation, value prop, pricing, channels, launch plan & sales enablement',
    focusAreas: ['Target Beachhead Segment', 'Channel & Sales Enablement', 'Launch Sequence', 'GTM KPIs'],
  },
  {
    id: 'pricing-revenue',
    label: 'Pricing & Revenue Optimization',
    shortDesc: 'Willingness to pay, elasticity, value/tiered/psychological pricing scenarios',
    focusAreas: ['Willingness to Pay', 'Pricing Model Scenarios', 'Margin & Volume Trade-Off', 'Promo Guardrails'],
  },
  {
    id: 'digital-performance',
    label: 'Digital & Performance Marketing',
    shortDesc: 'SEO, content, social, creators, paid ads, email, CRO, CAC & ROAS allocation',
    focusAreas: ['Channel Mix Allocation', 'Funnel & CRO Fixes', 'CAC / ROAS Targets', 'Creative Testing'],
  },
  {
    id: 'cx-retention',
    label: 'Customer Experience & Retention',
    shortDesc: 'Journey touchpoints, pain points, NPS, churn reduction & loyalty engineering',
    focusAreas: ['Journey Friction Audit', 'Churn Root Causes', 'NPS & Service Recovery', 'Loyalty Triggers'],
  },
  {
    id: 'marketing-research',
    label: 'Marketing Research Plan',
    shortDesc: 'Objectives, primary/secondary design, sampling, survey & interview guides',
    focusAreas: ['Research Questions & Sampling', 'Survey & Interview Design', 'Segmentation Logic', 'Limitations'],
  },
  {
    id: 'product-innovation',
    label: 'Product & Innovation Strategy',
    shortDesc: 'Product-market fit, portfolio gaps, lifecycle stage & NPD launch strategy',
    focusAreas: ['PMF & Differentiation', 'Portfolio Extension', 'Lifecycle Renewal', 'Launch Readiness'],
  },
];

export const ENGAGEMENT_MODES: Array<{
  id: EngagementModeId;
  label: string;
  desc: string;
}> = [
  { id: 'consulting-report', label: 'Strategic Consulting Report', desc: 'Full 10-part executive consulting dossier' },
  { id: 'quick-answer', label: 'Quick Business Answer', desc: 'Crisp, fast executive directive' },
  { id: 'detailed-analysis', label: 'Detailed Marketing Analysis', desc: 'Deep diagnostic with trade-offs & metrics' },
  { id: 'industry-research', label: 'Industry Research', desc: 'Macro drivers, buyer dynamics & constraints' },
  { id: 'competitor-benchmark', label: 'Competitor Benchmarking', desc: 'Rival-by-rival comparison & white-space' },
  { id: 'management-deck', label: 'Management Presentation', desc: 'Slide-ready Pyramid Principle story' },
  { id: 'implementation-roadmap', label: 'Implementation Roadmap', desc: '0–30d, 31–90d, 3–6m, 6–12m execution plan' },
  { id: 'case-prep', label: 'Case Competition Prep', desc: 'MECE structure, math & judge defense' },
];

export const FOLLOW_UP_PROMPTS = [
  'Why do you recommend this strategy?',
  'What assumptions support this recommendation?',
  'What if the marketing budget is reduced by 20%?',
  'How would competitors react?',
  'What are the financial implications?',
  'Can you provide an alternative strategy?',
  'How would a CMO defend this recommendation to the board?',
];

export function matchIndustryProfile(industryText: string): IndustryProfile {
  const q = industryText.toLowerCase();
  if (q.includes('cement') || q.includes('building') || q.includes('paint') || q.includes('steel') || q.includes('construct')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'cement-building')!;
  }
  if (q.includes('bank') || q.includes('fintech') || q.includes('insur') || q.includes('finance') || q.includes('credit')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'banking-bfsi')!;
  }
  if (q.includes('pharma') || q.includes('drug') || q.includes('biotech') || q.includes('medicine')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'pharmaceuticals')!;
  }
  if (q.includes('health') || q.includes('hospital') || q.includes('clinic') || q.includes('diagnostic')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'healthcare')!;
  }
  if (q.includes('auto') || q.includes('car') || q.includes('ev') || q.includes('vehicle') || q.includes('bike') || q.includes('motor')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'automotive')!;
  }
  if (q.includes('telecom') || q.includes('5g') || q.includes('carrier') || q.includes('mobile network')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'telecom')!;
  }
  if (q.includes('hotel') || q.includes('travel') || q.includes('tourism') || q.includes('airline') || q.includes('hospitality')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'hospitality-tourism')!;
  }
  if (q.includes('edtech') || q.includes('educat') || q.includes('university') || q.includes('learning') || q.includes('course')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'education-edtech')!;
  }
  if (q.includes('fashion') || q.includes('apparel') || q.includes('cloth') || q.includes('sportswear') || q.includes('footwear')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'fashion-lifestyle')!;
  }
  if (q.includes('beauty') || q.includes('cosmetic') || q.includes('skincare') || q.includes('personal care')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'beauty-personal-care')!;
  }
  if (q.includes('food') || q.includes('beverage') || q.includes('coffee') || q.includes('drink') || q.includes('restaurant') || q.includes('delivery')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'food-beverage')!;
  }
  if (q.includes('real estate') || q.includes('property') || q.includes('housing')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'real-estate')!;
  }
  if (q.includes('electronic') || q.includes('phone') || q.includes('audio') || q.includes('laptop') || q.includes('gadget')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'consumer-electronics')!;
  }
  if (q.includes('manufactur') || q.includes('industrial') || q.includes('machinery')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'manufacturing')!;
  }
  if (q.includes('saas') || q.includes('software') || q.includes('cloud') || q.includes('tech') || q.includes('ai')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'saas-technology')!;
  }
  if (q.includes('media') || q.includes('stream') || q.includes('ott') || q.includes('gaming') || q.includes('music')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'media-entertainment')!;
  }
  if (q.includes('logistic') || q.includes('freight') || q.includes('shipping') || q.includes('courier') || q.includes('supply chain')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'logistics-transport')!;
  }
  if (q.includes('fmcg') || q.includes('cpg') || q.includes('consumer goods') || q.includes('household')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'fmcg')!;
  }
  if (q.includes('d2c') || q.includes('startup')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'd2c-startup')!;
  }
  if (q.includes('retail') || q.includes('e-commerce') || q.includes('ecommerce') || q.includes('marketplace')) {
    return INDUSTRY_PROFILES.find((p) => p.id === 'retail-ecommerce')!;
  }
  return INDUSTRY_PROFILES.find((p) => p.id === 'd2c-startup')!;
}
