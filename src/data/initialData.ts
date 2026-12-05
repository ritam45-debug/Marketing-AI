import { WorkspaceState } from '../types';

export const SAMPLE_BEFORE_TEXT = `VeloceCloud Pricing — Q3 2026
Team Plan: $65 / user / month (billed monthly or annually, no minimum seat requirement).
Enterprise Plan: $115 / user / month — includes SSO, SOC 2 Type II report, and unlimited workflow automations.
API Overages: First 100k events/mo included; $10 per additional 50k events.
Support: 24/5 live chat and email SLA (4-hour response).
Contract Terms: Month-to-month flexibility available on all plans under 50 seats.`;

export const SAMPLE_AFTER_TEXT = `VeloceCloud Pricing — Updated Effective Jan 1, 2027
Team Plan: $79 / user / month (annual commitment required; 10-seat minimum). Monthly billing discontinued for Team.
Enterprise Plan: $140 / user / month (+21.7% increase) — SSO and Advanced Audit Logs moved exclusively to Enterprise Plus ($165/seat).
API Overages: Included quota reduced to 50k events/mo; $18 per additional 50k events.
Support: 4-hour SLA now restricted to Enterprise Plus; Team & Standard Enterprise moved to 24-hour ticket SLA.
Contract Terms: Mandatory 12-month upfront annual lock-in with 60-day auto-renewal notice window.`;

export const SAMPLE_VOC_REVIEWS = `"We loved VeloceCloud at $65/seat, but forcing a 10-seat minimum and locking SSO behind $165/seat Enterprise Plus doubled our renewal quote overnight." — VP RevOps, 140-person FinTech (G2 Verified Review)
"Their telemetry connector broke twice after our Snowflake migration and support took 28 hours to respond because we aren't on Enterprise Plus." — Head of Data Ops, Series B SaaS
"KinetixIQ is fast to trial, yet once we hit 4 workspaces their audit log paywall made compliance sign-off impossible." — Security & IT Lead, HealthTech
"StrataOps dashboards look sharp in demos, though their new $25/seat AI forecast add-on requires clean Salesforce hygiene we don't have." — Director of Sales Strategy`;

export const INITIAL_WORKSPACE_STATE: WorkspaceState = {
  activeWorkspaceName: 'Acme Cloud B2B',
  companyContext: {
    companyName: 'Acme Cloud B2B',
    productSummary:
      'Unified RevOps & Revenue Telemetry Platform with zero-lock-in transparent pricing and sub-24h warehouse sync.',
    pricingModel:
      '$79/seat/mo (Pro, monthly or annual) · $129/seat/mo (Enterprise with SSO & SOC 2 included)',
    targetSegments:
      'VP RevOps, Head of Growth, and Finance Leaders at 100–1,500 employee B2B SaaS firms',
    differentiators:
      'SSO & SOC 2 included in standard Enterprise, predictable event quotas, 4-hour SLA across all paid tiers, no forced 60-day lock-in traps',
    brandVoice:
      'Executive, analytical, transparent, evidence-backed, protective of buyer trust',
  },
  competitors: [
    {
      id: 'comp-acme',
      name: 'Acme Cloud B2B (You)',
      category: 'Unified RevOps Telemetry',
      priceTierScore: 60,
      featureDepthScore: 81,
      positioning: 'High-Value Mid-Market & Enterprise Challenger',
      entryPrice: '$79/seat/mo',
      primaryUrl: 'https://acmecloud.example.com/pricing',
      lastChecked: 'Live baseline',
    },
    {
      id: 'comp-veloce',
      name: 'VeloceCloud',
      category: 'Enterprise Workflow & RevOps',
      priceTierScore: 88,
      featureDepthScore: 86,
      positioning: 'High-Price Legacy Incumbent',
      entryPrice: '$79/seat/mo (Annual Lock-in)',
      primaryUrl: 'https://velocecloud.example.com/pricing',
      lastChecked: '2h ago',
    },
    {
      id: 'comp-strata',
      name: 'StrataOps',
      category: 'GTM Analytics Suite',
      priceTierScore: 68,
      featureDepthScore: 67,
      positioning: 'AI Add-On Mid-Market Suite',
      entryPrice: '$75/seat/mo + $25 AI add-on',
      primaryUrl: 'https://strataops.example.com/plans',
      lastChecked: '6h ago',
    },
    {
      id: 'comp-kinetix',
      name: 'KinetixIQ',
      category: 'PLG Team Automation',
      priceTierScore: 36,
      featureDepthScore: 49,
      positioning: 'Entry PLG Self-Serve',
      entryPrice: '$39/seat/mo (3 workspaces max)',
      primaryUrl: 'https://kinetixiq.example.com/pricing',
      lastChecked: '1d ago',
    },
  ],
  signals: [
    {
      id: 'sig-104',
      code: 'Signal #104',
      competitorId: 'comp-veloce',
      competitorName: 'VeloceCloud',
      title: 'Enterprise Price Hike (+21.7%) & SSO Paywall Migration',
      category: 'Pricing',
      severity: 'HIGH',
      evidenceCoverage: 94,
      sourceFreshness: '2h ago',
      detectedAt: '2026-12-05 06:15 UTC',
      sourceUrl: 'https://velocecloud.example.com/pricing',
      status: 'Pending Decision',
      assignee: 'Elena Vance (PMM Lead)',
      beforeText: SAMPLE_BEFORE_TEXT,
      afterText: SAMPLE_AFTER_TEXT,
      summary:
        'VeloceCloud raised Enterprise pricing from $115 to $140/seat (+21.7%), moved SSO & Audit Logs to a $165/seat Enterprise Plus tier, halved included API events, and mandated 12-month lock-in.',
      rationale:
        'Creates an immediate price-to-value dislocation for 100–500 seat mid-market renewals facing Q1 budget scrutiny. Acme Cloud delivers SSO and SOC 2 at $129/seat with zero lock-in penalty.',
      assumptions: [
        'Mid-market VeloceCloud renewals with 50–300 seats will experience 30–45% effective TCO inflation due to the SSO tier split.',
        'At least 18% of active pipeline deals comparing Acme vs. VeloceCloud prioritize SSO compliance before Q1 close.',
      ],
      counterarguments: [
        'VeloceCloud may offer quiet 20% retention rebates to existing accounts to neutralize switching before renewal dates.',
        'Enterprise procurement teams already standardized on VeloceCloud workflows may absorb the hike due to migration friction.',
      ],
      provenance: 'Observed Fact',
    },
    {
      id: 'sig-103',
      code: 'Signal #103',
      competitorId: 'comp-strata',
      competitorName: 'StrataOps',
      title: 'Unbundles AI Revenue Forecasting as $25/seat Paid Add-On',
      category: 'Packaging',
      severity: 'HIGH',
      evidenceCoverage: 89,
      sourceFreshness: '6h ago',
      detectedAt: '2026-12-05 02:10 UTC',
      sourceUrl: 'https://strataops.example.com/release-notes',
      status: 'Simulated',
      assignee: 'Marcus Chen (Growth Ops)',
      beforeText:
        'StrataOps Pro ($75/seat/mo): Includes pipeline health scoring, deal stage velocity, and standard revenue projections.',
      afterText:
        'StrataOps Pro ($75/seat/mo): Standard reporting only. Predictive AI Revenue Forecasting now packaged as a separate $25/seat/mo add-on requiring Enterprise CRM sync.',
      summary:
        'StrataOps removed predictive forecasting from base Pro plans and gated it behind a $25/seat surcharge (+33% effective seat cost).',
      rationale:
        'Positions Acme Cloud favorably as an all-inclusive pricing alternative without surprise AI seat taxes.',
      assumptions: [
        'Buyers comparing total 50-seat TCO will resist paying $100/seat/mo for StrataOps once the AI add-on is factored in.',
      ],
      counterarguments: [
        'CFO buyers may appreciate modular opt-out if they do not require predictive forecasting in year one.',
      ],
      provenance: 'Observed Fact',
    },
    {
      id: 'sig-102',
      code: 'Signal #102',
      competitorId: 'comp-kinetix',
      competitorName: 'KinetixIQ',
      title: 'Caps Free & Starter Tier to 3 Workspaces and Removes Audit Logs',
      category: 'Packaging',
      severity: 'MED',
      evidenceCoverage: 91,
      sourceFreshness: '1d ago',
      detectedAt: '2026-12-04 09:40 UTC',
      sourceUrl: 'https://kinetixiq.example.com/changelog',
      status: 'Approved',
      assignee: 'Priya Nair (Demand Gen)',
      beforeText:
        'Starter ($39/seat): Unlimited team workspaces, 90-day exportable activity logs.',
      afterText:
        'Starter ($39/seat): Maximum 3 workspaces; activity & security audit logs require Business Tier ($72/seat).',
      summary:
        'KinetixIQ tightened PLG limits to force upgrades for multi-department deployments and compliance-conscious teams.',
      rationale:
        'Narrowed price gap between KinetixIQ Business ($72) and Acme Cloud Pro ($79) weakens KinetixIQ’s low-cost narrative.',
      assumptions: [
        'Growing startups hitting the 3-workspace ceiling will re-evaluate vendors rather than upgrading blindly.',
      ],
      counterarguments: [
        'Single-team PLG adopters under 15 users remain unaffected by the 3-workspace cap.',
      ],
      provenance: 'Observed Fact',
    },
    {
      id: 'sig-101',
      code: 'Signal #101',
      competitorId: 'comp-veloce',
      competitorName: 'VeloceCloud',
      title: 'Publishes FedRAMP Moderate Readiness & Government Cloud Page',
      category: 'Compliance',
      severity: 'MED',
      evidenceCoverage: 86,
      sourceFreshness: '3d ago',
      detectedAt: '2026-12-02 14:22 UTC',
      sourceUrl: 'https://velocecloud.example.com/security',
      status: 'Assigned',
      assignee: 'Elena Vance (PMM Lead)',
      beforeText:
        'Security Certifications: SOC 2 Type II, ISO 27001, GDPR DPA.',
      afterText:
        'Security Certifications: SOC 2 Type II, ISO 27001, GDPR DPA, FedRAMP Moderate In-Process (Sponsor: Federal Agency Partner).',
      summary:
        'VeloceCloud is signaling up-market shift toward public-sector and regulated enterprise contracts.',
      rationale:
        'Confirms VeloceCloud is trading mid-market agility for heavy enterprise/gov compliance cycles, leaving mid-market SaaS underserved.',
      assumptions: [
        'Public-sector focus will absorb VeloceCloud engineering bandwidth over the next 2 quarters.',
      ],
      counterarguments: [
        'Regulated fintech and healthcare buyers may view FedRAMP readiness as a positive halo signal.',
      ],
      provenance: 'Observed Fact',
    },
    {
      id: 'sig-100',
      code: 'Signal #100',
      competitorId: 'comp-strata',
      competitorName: 'StrataOps',
      title: 'Increases Channel Partner Co-Sell Rebate from 15% to 20%',
      category: 'Channel',
      severity: 'LOW',
      evidenceCoverage: 78,
      sourceFreshness: '5d ago',
      detectedAt: '2026-11-30 11:05 UTC',
      sourceUrl: 'https://strataops.example.com/partners',
      status: 'Reviewed',
      assignee: 'Marcus Chen (Growth Ops)',
      beforeText:
        'Partner Tier Standard: 15% first-year ACV referral & co-sell margin.',
      afterText:
        'Partner Tier Standard: 20% first-year ACV co-sell rebate for certified RevOps consultancies.',
      summary:
        'StrataOps is incentivizing RevOps agencies to steer mid-market implementations toward their platform.',
      rationale:
        'Minor near-term threat in agency-led RFPs; monitor co-sell win rates in Q1.',
      assumptions: [
        'Independent RevOps consultants weigh implementation simplicity alongside margin.',
      ],
      counterarguments: [
        'Margin changes rarely sway direct inbound buyer evaluations.',
      ],
      provenance: 'Observed Fact',
    },
  ],
  sources: [
    {
      id: 'src-1',
      name: 'Competitor Pricing Matrices',
      competitor: 'All Monitored (3)',
      type: 'Pricing Page',
      cadence: 'Every 4 hours',
      lastVerified: '2h ago',
      precisionRate: 96,
      status: 'Verified',
    },
    {
      id: 'src-2',
      name: 'Product Changelogs & Release Feeds',
      competitor: 'VeloceCloud · StrataOps · KinetixIQ',
      type: 'Changelog',
      cadence: 'Daily 02:00 UTC',
      lastVerified: '6h ago',
      precisionRate: 92,
      status: 'Verified',
    },
    {
      id: 'src-3',
      name: 'G2 & TrustRadius Verified Reviews',
      competitor: 'All Monitored (3)',
      type: 'Review Stream',
      cadence: 'Weekly',
      lastVerified: '1d ago',
      precisionRate: 88,
      status: 'Verified',
    },
    {
      id: 'src-4',
      name: 'Security & Trust Centers',
      competitor: 'VeloceCloud · StrataOps',
      type: 'Compliance Registry',
      cadence: 'Weekly',
      lastVerified: '3d ago',
      precisionRate: 95,
      status: 'Verified',
    },
    {
      id: 'src-5',
      name: 'Search Ad Copy & SERP Auctions',
      competitor: 'Brand + Category Keywords',
      type: 'SERP Monitor',
      cadence: 'Daily',
      lastVerified: '4d ago',
      precisionRate: 84,
      status: 'Stale Warning',
    },
  ],
  approvals: [
    {
      id: 'apr-201',
      title: 'VeloceCloud Q1 Price-Hike Conquest Battlecard',
      assetType: 'Battlecard',
      competitorName: 'VeloceCloud',
      signalCode: 'Signal #104',
      status: 'Pending Review',
      owner: 'Elena Vance',
      createdAt: '2026-12-05 07:10 UTC',
      evidenceCoveragePct: 94,
      severity: 'HIGH',
      provenance: 'Inference',
      rationale:
        'Equips AEs with verified TCO delta ($165/seat vs. $129/seat for SSO) and non-disparaging discovery questions.',
      content: {
        summary:
          'When VeloceCloud prospects face the Jan 2027 21.7% Enterprise hike and SSO tier split, anchor on predictable TCO, included SOC 2/SSO, and zero forced annual lock-in.',
        trapQuestions: [
          'How does your security team budget for SSO and audit logging when those features sit on an upgraded enterprise tier?',
          'What happens to your unit economics if your API event volume spikes past 50,000 events/month?',
          'How important is flexible contract adjustment versus a 60-day auto-renewal lock-in window?',
        ],
        objectionHandlers: [
          {
            objection: '"We already have three workflows running on VeloceCloud."',
            response:
              'Keep existing historical reports untouched during our 14-day parallel sync; teams typically cut over core RevOps pipelines in under 24 hours without downtime.',
          },
          {
            objection: '"VeloceCloud offered us a one-time 15% discount to renew early."',
            response:
              'A one-year discount still locks you into the reduced 50k API event cap and 24-hour ticket SLA unless you pay for Enterprise Plus in year two.',
          },
        ],
      },
      decisionHistory: [
        {
          timestamp: '2026-12-05 07:10 UTC',
          actor: 'Auditor Layer',
          action: 'PASS (94% Evidence Coverage)',
          note: 'All pricing claims matched directly to Signal #104 observed diff.',
        },
      ],
    },
    {
      id: 'apr-202',
      title: 'Predictable RevOps Pricing — Search Conquest Ad Group',
      assetType: 'Search Ad Set',
      competitorName: 'VeloceCloud',
      signalCode: 'Signal #104',
      status: 'Pending Review',
      owner: 'Priya Nair',
      createdAt: '2026-12-05 07:15 UTC',
      evidenceCoveragePct: 92,
      severity: 'HIGH',
      provenance: 'Inference',
      rationale:
        'Captures high-intent evaluation traffic searching for transparent RevOps alternatives without using competitor trademarks in ad copy.',
      content: {
        summary:
          'Three trademark-compliant Google Search responsive ad variations highlighting included SSO, predictable quotas, and flexible contracts.',
        searchAds: [
          {
            headline1: 'Predictable RevOps Pricing',
            headline2: 'SSO Included From Day One',
            description:
              'Transparent seat pricing with zero lock-in traps or surprise AI add-on fees. Start free.',
          },
          {
            headline1: 'RevOps Without Seat Surprises',
            headline2: 'Sub-24h Warehouse Sync',
            description:
              'Full audit logs, SOC 2 Type II, and 4-hour support SLA included in standard plans.',
          },
          {
            headline1: 'Switch RevOps Platforms Fast',
            headline2: 'No Mandatory Annual Lock-In',
            description:
              'Generous event quotas and native CRM connectors built for scaling B2B revenue teams.',
          },
        ],
        executivePost:
          'Enterprise software renewals shouldn’t come with surprise feature splits. When SSO and audit logs get moved behind premium tiers, mid-market teams pay the price. At Acme Cloud, security and predictable quotas stay built into our core platform—because trust shouldn’t be an upsell.',
      },
      decisionHistory: [
        {
          timestamp: '2026-12-05 07:15 UTC',
          actor: 'Auditor Layer',
          action: 'PASS (Trademark Clean)',
          note: 'Verified zero competitor brand tokens across all 3 ads.',
        },
      ],
    },
    {
      id: 'apr-198',
      title: 'KinetixIQ Audit-Log Paywall Response Brief',
      assetType: 'Executive Brief',
      competitorName: 'KinetixIQ',
      signalCode: 'Signal #102',
      status: 'Approved',
      owner: 'Elena Vance',
      createdAt: '2026-12-04 11:20 UTC',
      evidenceCoveragePct: 91,
      severity: 'MED',
      provenance: 'Observed Fact',
      rationale:
        'Approved for outbound SDR follow-up targeting Series A/B companies graduating from PLG workspace limits.',
      content: {
        summary:
          'Highlight unlimited workspaces and native audit logs at $79/seat vs. KinetixIQ’s $72/seat forced upgrade.',
      },
      decisionHistory: [
        {
          timestamp: '2026-12-04 14:05 UTC',
          actor: 'VP Marketing',
          action: 'Approved',
          note: 'Cleared for Q1 outbound sequence.',
        },
      ],
    },
  ],
  simulatorInputs: {
    currentPrice: 79,
    competitorPriceChangePct: 22,
    promoDiscountPct: 15,
    expectedLiftPct: 18,
    grossMarginPct: 78,
    churnSensitivity: 1.4,
    monthlyActiveAccounts: 240,
  },
  integrations: [
    {
      id: 'int-slack',
      name: 'Slack (#competitive-intel)',
      category: 'Alert Delivery',
      status: 'Policy Gated',
      scopeNote: 'Requires human approval in Queue before channel dispatch.',
    },
    {
      id: 'int-hubspot',
      name: 'HubSpot CRM Battlecards',
      category: 'Sales Enablement',
      status: 'Connected (Read-Only)',
      scopeNote: 'Pulls win/loss deal tags; manual publish only in v1.',
    },
    {
      id: 'int-ga4',
      name: 'Google Analytics 4',
      category: 'Attribution & Conversion',
      status: 'Ready to Pair',
      scopeNote: 'Tracks landing page lift from approved comparison briefs.',
    },
    {
      id: 'int-gsc',
      name: 'Google Search Console',
      category: 'SERP & Keyword Signals',
      status: 'Connected (Read-Only)',
      scopeNote: 'Monitors non-branded category impression shifts.',
    },
  ],
  lastPipelineRun: null,
  consultantHistory: [
    {
      id: 'msg-welcome',
      role: 'assistant',
      text: 'I am ready to review your monitored signals, pricing tradeoffs, or pending approval assets. All responses separate observed signal facts from strategic assumptions.',
      mode: 'demo',
      provenance: 'Inference',
      timestamp: '08:00 UTC',
    },
  ],
  pilotMetrics: {
    signalPrecisionPct: 92.4,
    avgEvidenceCoveragePct: 90.2,
    avgDecisionLatencyHours: 4.2,
    netAnalystHoursSaved: 38.5,
  },
};
