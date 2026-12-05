import React, { useState } from 'react';
import { Activity, Building2, DollarSign, Loader2, Search, ShieldAlert, TrendingUp, Users } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '../components/PageHeader';
import { SourcesBar } from '../components/SourcesBar';
import { useWorkspace } from '../context/WorkspaceContext';
import { generateThreePillarForecast } from '../services/groundedAi';

export const ForecastingPage: React.FC = () => {
  const { state, setForecast } = useWorkspace();

  const [subject, setSubject] = useState('');
  const [baseRevInput, setBaseRevInput] = useState('');
  const [loading, setLoading] = useState(false);

  const forecast = state.forecast;
  const activeCompany = state.companyDossier;

  const runForecast = async (target: string) => {
    if (!target.trim() || loading) return;
    setLoading(true);
    const parsedRev = parseFloat(baseRevInput) || 12;
    const res = await generateThreePillarForecast(target.trim(), parsedRev, activeCompany);
    setForecast(res);
    setLoading(false);
  };

  const handleForecast = async (e: React.FormEvent) => {
    e.preventDefault();
    runForecast(subject);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Case & Forecasting' }, { label: '3-Pillar Forecasting' }]}
        title="3-Pillar Marketing Forecasting Engine"
        subtitle="Project 3-year growth across Conservative, Base, and Aggressive financial scenarios alongside shifting consumer preferences and upcoming Product Life Cycle inflection points."
        rightSlot={
          activeCompany && (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setSubject(activeCompany.companyName);
                runForecast(activeCompany.companyName);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
            >
              <Building2 className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
              <span>Forecast {activeCompany.companyName}</span>
            </button>
          )
        }
      />

      {/* Blank Input Form */}
      <form
        onSubmit={handleForecast}
        className="mg-card rounded-xl p-5 border-t-4 grid grid-cols-1 md:grid-cols-12 gap-3"
        style={{ borderTopColor: 'var(--mg-primary)' }}
      >
        <div className="md:col-span-6 relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--mg-text-muted)' }}
          />
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Company, product line, or category, e.g., Oat Milk Beverage, B2B HR SaaS..."
            className="w-full h-11 pl-10 pr-4 text-sm mg-input rounded-lg focus:outline-none"
          />
        </div>
        <div className="md:col-span-3 relative">
          <DollarSign
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--mg-text-muted)' }}
          />
          <input
            type="number"
            min={0.1}
            step={0.1}
            value={baseRevInput}
            onChange={(e) => setBaseRevInput(e.target.value)}
            placeholder="Base annual rev ($M), e.g., 15"
            className="w-full h-11 pl-9 pr-3 text-sm mg-input rounded-lg font-mono focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!subject.trim() || loading}
          style={{ backgroundColor: 'var(--mg-primary)' }}
          className="md:col-span-3 h-11 px-5 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50 inline-flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Modeling 3 Pillars...</span>
            </>
          ) : (
            <>
              <TrendingUp className="w-4 h-4" />
              <span>Run 3-Pillar Forecast</span>
            </>
          )}
        </button>
      </form>

      {!forecast && !loading && (
        <div
          className="mg-card rounded-xl p-12 text-center space-y-3 border-dashed"
          style={{ borderColor: 'var(--mg-border)' }}
        >
          <TrendingUp className="w-10 h-10 mx-auto" style={{ color: 'var(--mg-primary)' }} />
          <h2 className="font-display text-lg font-bold">Enter Your Brand or Category Above</h2>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--mg-text-muted)' }}>
            Model Pillar 1 (3-Year Financial Revenue &amp; CAC Scenarios), Pillar 2 (Consumer
            Preference Shifts), and Pillar 3 (Product Life Cycle Trajectory &amp; Proactive Pivots).
          </p>
        </div>
      )}

      {forecast && !loading && (
        <div className="space-y-8">
          <SourcesBar mode={forecast.mode} sources={forecast.sources} />

          {forecast.assumptionsNote && (
            <div className="mg-surface-alt rounded-lg p-3.5 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span style={{ color: 'var(--mg-text-muted)' }}>
                <strong style={{ color: 'var(--mg-text)' }}>Modeling Assumptions: </strong>
                {forecast.assumptionsNote}
              </span>
            </div>
          )}

          {/* Pillar 1: Financial Forecast */}
          <section className="mg-card rounded-xl p-6 border-t-4 space-y-5" style={{ borderTopColor: 'var(--mg-primary)' }}>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--mg-primary)' }}>
                Pillar 1 — Financial Scenario Forecast
              </span>
              <h2 className="font-display text-lg font-bold mt-0.5">
                {forecast.subject} — 3-Year Revenue, Spend &amp; CAC Outlook
              </h2>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecast.financialYears} margin={{ top: 10, right: 24, left: 4, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                  <XAxis dataKey="year" tick={{ fontSize: 12, fill: 'var(--mg-text)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} unit="M" />
                  <Tooltip formatter={(value) => `$${Number(value ?? 0).toFixed(1)}M`} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="conservativeRevM"
                    name="Conservative ($M)"
                    stroke="#F59E0B"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="baseRevM"
                    name="Base Case ($M)"
                    stroke="var(--mg-primary)"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="aggressiveRevM"
                    name="Aggressive ($M)"
                    stroke="var(--mg-secondary)"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--mg-border)', color: 'var(--mg-text-muted)' }}>
                    <th className="py-2.5 pr-4 font-semibold">Horizon</th>
                    <th className="py-2.5 px-3 font-semibold">Conservative</th>
                    <th className="py-2.5 px-3 font-semibold">Base Case</th>
                    <th className="py-2.5 px-3 font-semibold">Aggressive</th>
                    <th className="py-2.5 px-3 font-semibold">Marketing Spend</th>
                    <th className="py-2.5 px-3 font-semibold">Projected CAC</th>
                    <th className="py-2.5 pl-3 font-semibold">Net Contribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono tabular-nums" style={{ borderColor: 'var(--mg-border)' }}>
                  {forecast.financialYears.map((yr) => (
                    <tr key={yr.year}>
                      <td className="py-3 pr-4 font-sans font-bold">{yr.year}</td>
                      <td className="py-3 px-3">${yr.conservativeRevM}M</td>
                      <td className="py-3 px-3 font-bold" style={{ color: 'var(--mg-primary)' }}>
                        ${yr.baseRevM}M
                      </td>
                      <td className="py-3 px-3 font-bold" style={{ color: 'var(--mg-secondary)' }}>
                        ${yr.aggressiveRevM}M
                      </td>
                      <td className="py-3 px-3">${yr.marketingSpendM}M</td>
                      <td className="py-3 px-3">${yr.projectedCac}</td>
                      <td className="py-3 pl-3 font-bold">${yr.netContributionM}M</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Pillar 2 & Pillar 3 */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-secondary)' }}>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--mg-secondary)' }}>
                  Pillar 2 — Consumer Preference Shifts
                </span>
                <h2 className="font-display text-lg font-bold mt-0.5 flex items-center gap-2">
                  <Users className="w-5 h-5" style={{ color: 'var(--mg-secondary)' }} />
                  <span>Emerging Buyer Behavior Signals</span>
                </h2>
              </div>
              <div className="space-y-3 text-xs">
                {forecast.consumerShifts.map((cs, i) => (
                  <div key={i} className="mg-surface-alt rounded-lg p-4 space-y-1.5">
                    <div className="font-bold text-sm">{cs.shift}</div>
                    <p style={{ color: 'var(--mg-text-muted)' }}>
                      <strong style={{ color: 'var(--mg-text)' }}>Signal: </strong>
                      {cs.indicator}
                    </p>
                    <p style={{ color: 'var(--mg-secondary)' }}>
                      <strong>Brand Implication: </strong>
                      {cs.brandImplication}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 mg-card rounded-xl p-6 border-t-4 space-y-4" style={{ borderTopColor: 'var(--mg-accent)' }}>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--mg-accent)' }}>
                  Pillar 3 — PLC Trajectory Forecast
                </span>
                <h2 className="font-display text-lg font-bold mt-0.5 flex items-center gap-2">
                  <Activity className="w-5 h-5" style={{ color: 'var(--mg-accent)' }} />
                  <span>Life Cycle Inflection Outlook</span>
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="mg-surface-alt rounded-lg p-3.5">
                  <div style={{ color: 'var(--mg-text-muted)' }}>Current Phase</div>
                  <div className="font-display font-bold text-sm mt-0.5">
                    {forecast.plcTrajectory.currentStage}
                  </div>
                </div>
                <div className="mg-surface-alt rounded-lg p-3.5">
                  <div style={{ color: 'var(--mg-text-muted)' }}>Next Inflection</div>
                  <div className="font-display font-bold text-sm mt-0.5" style={{ color: 'var(--mg-accent)' }}>
                    ~{forecast.plcTrajectory.monthsToNextInflection} months → {forecast.plcTrajectory.nextStage}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="font-bold">Proactive Strategic Pivots Before Inflection</div>
                {forecast.plcTrajectory.proactivePivots.map((pivot, i) => (
                  <div key={i} className="mg-surface-alt rounded-lg p-3 leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {pivot}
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
