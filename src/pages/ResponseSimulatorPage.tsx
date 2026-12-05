import React, { useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ProvenanceBadge } from '../components/EpistemicBadges';
import { PageHeader } from '../components/PageHeader';
import { useWorkspace } from '../context/WorkspaceContext';
import { INITIAL_WORKSPACE_STATE } from '../data/initialData';

interface StrategyOptionResult {
  id: string;
  name: string;
  shortName: string;
  baseContribution: number;
  upsideContribution: number;
  downsideContribution: number;
  effectiveMarginPct: number;
  sensitivityNote: string;
  primaryRisk: string;
}

export const ResponseSimulatorPage: React.FC = () => {
  const { state, updateSimulatorInputs } = useWorkspace();
  const inp = state.simulatorInputs;

  const scenarios: StrategyOptionResult[] = useMemo(() => {
    const accounts = inp.monthlyActiveAccounts;
    const avgSeatsPerAccount = 22;
    const baseRevPerAccount = inp.currentPrice * avgSeatsPerAccount;
    const compHikeFactor = Math.max(-0.3, inp.competitorPriceChangePct / 100);
    const liftFactor = inp.expectedLiftPct / 100;
    const discountFactor = inp.promoDiscountPct / 100;
    const margin = inp.grossMarginPct / 100;
    const churnDrag = inp.churnSensitivity * 0.03;

    // 1. Maintain Current Price
    const opt1Base = Math.round(
      accounts * baseRevPerAccount * (1 + Math.max(0, compHikeFactor * 0.45) - churnDrag * 0.5) * margin
    );
    const opt1Up = Math.round(opt1Base * 1.18);
    const opt1Down = Math.round(opt1Base * 0.86);

    // 2. Limited-Time Promotion
    const opt2Margin = Math.max(0.15, margin - discountFactor * 0.65);
    const opt2Base = Math.round(
      accounts *
        baseRevPerAccount *
        (1 - discountFactor) *
        (1 + liftFactor * 1.15) *
        opt2Margin
    );
    const opt2Up = Math.round(opt2Base * 1.24);
    const opt2Down = Math.round(opt2Base * 0.78);

    // 3. Lower-Priced Tier
    const opt3Base = Math.round(
      accounts *
        (baseRevPerAccount * 0.78) *
        (1 + liftFactor * 1.35 - churnDrag * 0.7) *
        Math.max(0.2, margin - 0.05)
    );
    const opt3Up = Math.round(opt3Base * 1.22);
    const opt3Down = Math.round(opt3Base * 0.74);

    // 4. Value-Add Bundle (SSO / Onboarding Credit at list price)
    const bundleCostRate = 0.04;
    const opt4Base = Math.round(
      accounts *
        baseRevPerAccount *
        (1 + liftFactor * 0.95 + Math.max(0, compHikeFactor * 0.35)) *
        Math.max(0.2, margin - bundleCostRate)
    );
    const opt4Up = Math.round(opt4Base * 1.21);
    const opt4Down = Math.round(opt4Base * 0.88);

    // 5. Refocus on Unexposed Segment
    const opt5Base = Math.round(
      accounts *
        (baseRevPerAccount * 1.08) *
        (1 + liftFactor * 0.6 - churnDrag * 0.3) *
        margin
    );
    const opt5Up = Math.round(opt5Base * 1.15);
    const opt5Down = Math.round(opt5Base * 0.91);

    return [
      {
        id: 'opt-1',
        name: '1. Maintain Current Price',
        shortName: '1. Hold Price',
        baseContribution: opt1Base,
        upsideContribution: opt1Up,
        downsideContribution: opt1Down,
        effectiveMarginPct: Number((margin * 100).toFixed(1)),
        sensitivityNote: 'Captures organic switching when competitor hikes >15% without margin dilution.',
        primaryRisk: 'May concede price-sensitive deals if competitor runs quiet retention rebates.',
      },
      {
        id: 'opt-2',
        name: '2. Limited-Time Promotion',
        shortName: '2. Promo Discount',
        baseContribution: opt2Base,
        upsideContribution: opt2Up,
        downsideContribution: opt2Down,
        effectiveMarginPct: Number((opt2Margin * 100).toFixed(1)),
        sensitivityNote: `Highly sensitive to conversion lift vs. ${inp.promoDiscountPct}% gross price cut.`,
        primaryRisk: 'Conditions renewal expectations downward and risks cannibalizing full-price pipeline.',
      },
      {
        id: 'opt-3',
        name: '3. Lower-Priced Tier',
        shortName: '3. Entry Tier',
        baseContribution: opt3Base,
        upsideContribution: opt3Up,
        downsideContribution: opt3Down,
        effectiveMarginPct: Number(((margin - 0.05) * 100).toFixed(1)),
        sensitivityNote: 'Expands top-of-funnel volume but lowers ACV per closed-won logo.',
        primaryRisk: 'Existing mid-market prospects may downgrade to entry tier.',
      },
      {
        id: 'opt-4',
        name: '4. Value-Add Bundle',
        shortName: '4. Value Bundle',
        baseContribution: opt4Base,
        upsideContribution: opt4Up,
        downsideContribution: opt4Down,
        effectiveMarginPct: Number(((margin - 0.04) * 100).toFixed(1)),
        sensitivityNote: 'Preserves headline $79/$129 list price while neutralizing migration friction.',
        primaryRisk: 'Requires dedicated onboarding capacity during Q1 migration spikes.',
      },
      {
        id: 'opt-5',
        name: '5. Refocus on Unexposed Segment',
        shortName: '5. Segment Pivot',
        baseContribution: opt5Base,
        upsideContribution: opt5Up,
        downsideContribution: opt5Down,
        effectiveMarginPct: Number((margin * 100).toFixed(1)),
        sensitivityNote: 'Lowest downside variance; isolates pipeline in higher-ACV regulated verticals.',
        primaryRisk: 'Slower immediate deal velocity while new segment messaging ramps.',
      },
    ];
  }, [inp]);

  const topOption = useMemo(
    () => [...scenarios].sort((a, b) => b.baseContribution - a.baseContribution)[0],
    [scenarios]
  );

  const fmtCurrency = (val: number) =>
    '$' + val.toLocaleString('en-US');

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Response Simulator' }]}
        title="Competitive Response Simulator"
        subtitle="MBA scenario and unit-economics workbench evaluating Base, Upside, and Downside monthly net contribution across 5 strategic response options."
        rightSlot={
          <>
            <ProvenanceBadge tag="Simulation" />
            <button
              type="button"
              onClick={() => updateSimulatorInputs(INITIAL_WORKSPACE_STATE.simulatorInputs)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Baseline</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Control Column */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Scenario Assumptions
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Adjust unit-economic levers</p>
            </div>
            <ProvenanceBadge tag="User Input" />
          </div>

          <div className="space-y-4 text-xs">
            {/* Current Price */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700">
                  Your Current Price ($/seat/mo)
                </label>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  ${inp.currentPrice}
                </span>
              </div>
              <input
                type="range"
                min={29}
                max={200}
                step={1}
                value={inp.currentPrice}
                onChange={(e) =>
                  updateSimulatorInputs({ ...inp, currentPrice: Number(e.target.value) })
                }
                className="w-full accent-slate-900"
              />
            </div>

            {/* Competitor Price Change % */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700">
                  Competitor Price Change (%)
                </label>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {inp.competitorPriceChangePct > 0 ? '+' : ''}
                  {inp.competitorPriceChangePct}%
                </span>
              </div>
              <input
                type="range"
                min={-25}
                max={40}
                step={1}
                value={inp.competitorPriceChangePct}
                onChange={(e) =>
                  updateSimulatorInputs({
                    ...inp,
                    competitorPriceChangePct: Number(e.target.value),
                  })
                }
                className="w-full accent-slate-900"
              />
            </div>

            {/* Promotional Discount % */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700">
                  Promotional Discount (%)
                </label>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {inp.promoDiscountPct}%
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={40}
                step={1}
                value={inp.promoDiscountPct}
                onChange={(e) =>
                  updateSimulatorInputs({ ...inp, promoDiscountPct: Number(e.target.value) })
                }
                className="w-full accent-slate-900"
              />
            </div>

            {/* Expected Conversion Lift % */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700">
                  Expected Conversion Lift (%)
                </label>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  +{inp.expectedLiftPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={1}
                value={inp.expectedLiftPct}
                onChange={(e) =>
                  updateSimulatorInputs({ ...inp, expectedLiftPct: Number(e.target.value) })
                }
                className="w-full accent-slate-900"
              />
            </div>

            {/* Gross Margin % */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700">Gross Margin (%)</label>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {inp.grossMarginPct}%
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={92}
                step={1}
                value={inp.grossMarginPct}
                onChange={(e) =>
                  updateSimulatorInputs({ ...inp, grossMarginPct: Number(e.target.value) })
                }
                className="w-full accent-slate-900"
              />
            </div>

            {/* Churn Sensitivity */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700">
                  Churn Sensitivity Elasticity
                </label>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {inp.churnSensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={inp.churnSensitivity}
                onChange={(e) =>
                  updateSimulatorInputs({ ...inp, churnSensitivity: Number(e.target.value) })
                }
                className="w-full accent-slate-900"
              />
            </div>

            {/* Active Pipeline Accounts */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <label className="font-semibold text-slate-700">Evaluated Pipeline Accounts</label>
              <input
                type="number"
                min={20}
                max={2000}
                value={inp.monthlyActiveAccounts}
                onChange={(e) =>
                  updateSimulatorInputs({
                    ...inp,
                    monthlyActiveAccounts: Math.max(10, Number(e.target.value) || 240),
                  })
                }
                className="w-24 h-8 px-2 text-right font-mono text-xs border border-slate-300 rounded-md tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Right Results Canvas */}
        <div className="xl:col-span-8 space-y-6">
          {/* Leading Option Callout */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Highest Base Net Contribution Option
                </span>
                <ProvenanceBadge tag="Simulation" />
              </div>
              <div className="font-display text-lg font-bold text-slate-900">
                {topOption.name}
              </div>
              <p className="text-xs text-slate-600">{topOption.sensitivityNote}</p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <div className="text-[11px] text-slate-500">Projected Monthly Contribution</div>
              <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                {fmtCurrency(topOption.baseContribution)}
              </div>
            </div>
          </div>

          {/* Multi-Series Recharts Chart */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Base, Upside &amp; Downside Net Contribution by Strategy
                </h2>
                <p className="text-xs text-slate-500">
                  Monthly net contribution ($) across 22 avg seats/account
                </p>
              </div>
              <ProvenanceBadge tag="Derived Estimate" />
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scenarios} margin={{ top: 10, right: 16, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="shortName" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569' }}
                    tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(value) => fmtCurrency(Number(value ?? 0))}
                    contentStyle={{
                      fontSize: '12px',
                      borderRadius: '6px',
                      borderColor: '#E2E8F0',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="downsideContribution"
                    name="Downside ($)"
                    fill="#94A3B8"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="baseContribution"
                    name="Base Case ($)"
                    fill="#0F172A"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="upsideContribution"
                    name="Upside ($)"
                    fill="#10B981"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side-by-Side Comparison Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                5-Option Strategic Evaluation Matrix
              </h2>
              <ProvenanceBadge tag="AI Assumption" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-3 px-4 font-semibold">Strategic Option</th>
                    <th className="py-3 px-4 font-semibold text-right">Downside</th>
                    <th className="py-3 px-4 font-semibold text-right">Base Case</th>
                    <th className="py-3 px-4 font-semibold text-right">Upside</th>
                    <th className="py-3 px-4 font-semibold text-right">Eff. Margin</th>
                    <th className="py-3 px-4 font-semibold">Sensitivity &amp; Key Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {scenarios.map((opt) => (
                    <tr
                      key={opt.id}
                      className={opt.id === topOption.id ? 'bg-emerald-50/40' : 'hover:bg-slate-50'}
                    >
                      <td className="py-3.5 px-4 font-semibold text-slate-900 align-top whitespace-nowrap">
                        {opt.name}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600 tabular-nums align-top whitespace-nowrap">
                        {fmtCurrency(opt.downsideContribution)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums align-top whitespace-nowrap">
                        {fmtCurrency(opt.baseContribution)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-emerald-700 tabular-nums align-top whitespace-nowrap">
                        {fmtCurrency(opt.upsideContribution)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-700 tabular-nums align-top whitespace-nowrap">
                        {opt.effectiveMarginPct}%
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 align-top space-y-1 min-w-[240px]">
                        <div>{opt.sensitivityNote}</div>
                        <div className="text-[11px] text-amber-800">Risk: {opt.primaryRisk}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
