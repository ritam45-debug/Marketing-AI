import React, { useEffect, useState } from 'react';
import { BarChart3, Building2, FlaskConical, Loader2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '../components/PageHeader';
import { SourcesBar } from '../components/SourcesBar';
import { useWorkspace } from '../context/WorkspaceContext';
import { generateIndustrySizing } from '../services/groundedAi';

export const MarketSizingPage: React.FC = () => {
  const { state, setIndustrySizing, launchFrameworksWithPreset } = useWorkspace();

  // Strictly blank inputs
  const [industry, setIndustry] = useState('');
  const [region, setRegion] = useState('');
  const [loading, setLoading] = useState(false);

  // Calculator fields (blank by default until user enters or analyzes an industry)
  const [totalBillions, setTotalBillions] = useState('');
  const [serviceablePct, setServiceablePct] = useState('');
  const [capturePct, setCapturePct] = useState('');

  const [customerCount, setCustomerCount] = useState('');
  const [freqPerYear, setFreqPerYear] = useState('');
  const [avgPrice, setAvgPrice] = useState('');

  const data = state.industrySizing;
  const activeCompany = state.companyDossier;

  useEffect(() => {
    if (data) {
      setTotalBillions(String(data.topDown.totalBillions));
      setServiceablePct(String(data.topDown.serviceablePct));
      setCapturePct(String(data.topDown.capturePct));
      setCustomerCount(String(data.bottomUp.customerCount));
      setFreqPerYear(String(data.bottomUp.purchasesPerYear));
      setAvgPrice(String(data.bottomUp.avgSellingPrice));
    }
  }, [data]);

  const runAnalysis = async (indName: string, regName: string) => {
    if (!indName.trim() || loading) return;
    setLoading(true);
    const res = await generateIndustrySizing(indName, regName, activeCompany);
    setIndustrySizing(res);
    setLoading(false);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(industry, region);
  };

  const nB = Math.max(0, parseFloat(totalBillions) || 0);
  const nSrv = Math.max(0, Math.min(100, parseFloat(serviceablePct) || 0));
  const nCap = Math.max(0, Math.min(100, parseFloat(capturePct) || 0));

  const tam = nB * 1_000_000_000;
  const sam = tam * (nSrv / 100);
  const topDownSom = sam * (nCap / 100);

  const nCust = Math.max(0, parseFloat(customerCount) || 0);
  const nFreq = Math.max(0, parseFloat(freqPerYear) || 0);
  const nPrice = Math.max(0, parseFloat(avgPrice) || 0);
  const bottomUpSom = nCust * nFreq * nPrice;

  const fmt = (v: number) => {
    if (v >= 1_000_000_000) return `$${(v / 1_000_000_000).toFixed(2)}B`;
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
    return `$${Math.round(v).toLocaleString('en-US')}`;
  };

  const sensitivityRows = [
    {
      scenario: 'Conservative (-30% Capture / Volume)',
      topDownM: Number(((topDownSom * 0.7) / 1_000_000).toFixed(2)),
      bottomUpM: Number(((bottomUpSom * 0.7) / 1_000_000).toFixed(2)),
      note: 'Assumes slower channel ramp and higher competitive defense.',
    },
    {
      scenario: 'Base Case (1.0x Current Inputs)',
      topDownM: Number((topDownSom / 1_000_000).toFixed(2)),
      bottomUpM: Number((bottomUpSom / 1_000_000).toFixed(2)),
      note: 'Reflects your current TAM/SAM/SOM and unit inputs.',
    },
    {
      scenario: 'Optimistic (+40% Capture / Frequency)',
      topDownM: Number(((topDownSom * 1.4) / 1_000_000).toFixed(2)),
      bottomUpM: Number(((bottomUpSom * 1.4) / 1_000_000).toFixed(2)),
      note: 'Assumes faster repeat adoption and regional expansion.',
    },
  ];

  const chartData = [
    { name: 'Top-Down SOM', millions: Number((topDownSom / 1_000_000).toFixed(2)) },
    { name: 'Bottom-Up SOM', millions: Number((bottomUpSom / 1_000_000).toFixed(2)) },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Market Intelligence' }, { label: 'Industry & Dual Market Sizing' }]}
        title="Industry Analysis & Dual Market Sizing"
        subtitle="Quantify TAM, SAM, and SOM with transparent Top-Down vs. Bottom-Up assumptions, verified-vs-estimated disclosures, and sensitivity scenarios."
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            {activeCompany && (
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setIndustry(activeCompany.industry);
                  runAnalysis(activeCompany.industry, region);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
              >
                <Building2 className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
                <span>Size {activeCompany.companyName}’s Industry</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                launchFrameworksWithPreset({
                  objectiveId: 'industry',
                  industry: data?.industryName || industry || activeCompany?.industry,
                  geographicMarket: data?.region || region,
                  suggestedFrameworkIds: [
                    'tam-sam-som',
                    'top-down-sizing',
                    'bottom-up-sizing',
                    'market-attractiveness-research',
                    'pestle-analysis',
                  ],
                  sourceModuleLabel: 'Industry & Market Sizing',
                })
              }
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold mg-card rounded-lg hover:opacity-90"
            >
              <FlaskConical className="w-3.5 h-3.5" style={{ color: 'var(--mg-secondary)' }} />
              <span>Apply Market Frameworks</span>
            </button>
          </div>
        }
      />

      {/* Blank Industry Search Form */}
      <form
        onSubmit={handleAnalyze}
        className="mg-card rounded-xl p-5 border-t-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs"
        style={{ borderTopColor: 'var(--mg-secondary)' }}
      >
        <div className="md:col-span-5">
          <label className="block font-semibold mb-1.5">Industry or Category *</label>
          <input
            type="text"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="e.g., Specialty Cold Brew Coffee, Cloud HR Software, Cement India..."
            className="w-full h-10 px-3 mg-input rounded-lg focus:outline-none"
          />
        </div>
        <div className="md:col-span-4">
          <label className="block font-semibold mb-1.5">Target Region (Optional)</label>
          <input
            type="text"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="e.g., India, North America, Europe..."
            className="w-full h-10 px-3 mg-input rounded-lg focus:outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={!industry.trim() || loading}
            style={{ backgroundColor: 'var(--mg-secondary)' }}
            className="w-full h-10 px-4 text-xs font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Analyze Industry</span>
              </>
            )}
          </button>
        </div>
      </form>

      {data && (
        <div className="space-y-6">
          <SourcesBar mode={data.mode} sources={data.sources} />

          <section className="mg-card rounded-xl p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="mg-surface-alt rounded-lg p-4">
                <div className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                  Industry Growth (CAGR)
                </div>
                <div className="font-mono text-2xl font-bold mt-1" style={{ color: 'var(--mg-secondary)' }}>
                  {data.cagrPct}% / yr
                </div>
              </div>
              <div className="mg-surface-alt rounded-lg p-4">
                <div className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                  Market Maturity Stage
                </div>
                <div className="font-display text-2xl font-bold mt-1">{data.maturityStage}</div>
              </div>
              <div className="mg-surface-alt rounded-lg p-4">
                <div className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                  Global Market Baseline
                </div>
                <div className="font-mono text-2xl font-bold mt-1" style={{ color: 'var(--mg-primary)' }}>
                  ${data.totalMarketBillions}B
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              <div className="space-y-1.5">
                <div className="font-bold">Key Demand Drivers</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {data.demandDrivers.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1.5">
                <div className="font-bold">Consumer Shifts</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {data.consumerShifts.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1.5">
                <div className="font-bold">Barriers to Entry</div>
                <ul className="list-disc pl-4 space-y-1" style={{ color: 'var(--mg-text-muted)' }}>
                  {data.barriersToEntry.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>

            {data.assumptions?.length > 0 && (
              <div className="space-y-2 pt-2 border-t text-xs" style={{ borderColor: 'var(--mg-border)' }}>
                <div className="font-bold">Transparent Sizing Assumptions &amp; Evidence Status</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {data.assumptions.map((a, idx) => (
                    <div key={idx} className="mg-surface-alt rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">{a.parameter}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            a.status === 'Verified'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {a.status}
                        </span>
                      </div>
                      <p style={{ color: 'var(--mg-text-muted)' }}>{a.assumption}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Side-by-Side Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          className="mg-card rounded-xl p-6 border-t-4 space-y-4"
          style={{ borderTopColor: 'var(--mg-primary)' }}
        >
          <div>
            <h2 className="font-display text-lg font-bold">Top-Down Approach (TAM → SAM → SOM)</h2>
            <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
              Filter total industry size down to your serviceable capture
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Total Industry Market ($ Billions)</label>
              <input
                type="number"
                step="0.5"
                value={totalBillions}
                onChange={(e) => setTotalBillions(e.target.value)}
                placeholder="e.g., 28.4"
                className="w-full h-10 px-3 font-mono mg-input rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Serviceable Share (%)</label>
                <input
                  type="number"
                  step="1"
                  value={serviceablePct}
                  onChange={(e) => setServiceablePct(e.target.value)}
                  placeholder="e.g., 16"
                  className="w-full h-10 px-3 font-mono mg-input rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Target Capture (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={capturePct}
                  onChange={(e) => setCapturePct(e.target.value)}
                  placeholder="e.g., 2.2"
                  className="w-full h-10 px-3 font-mono mg-input rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="mg-surface-alt rounded-lg divide-y px-4 text-xs" style={{ borderColor: 'var(--mg-border)' }}>
            <div className="py-3 flex justify-between">
              <span>TAM (Total Market)</span>
              <span className="font-mono font-bold">{fmt(tam)}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span>SAM (Serviceable Market)</span>
              <span className="font-mono font-bold">{fmt(sam)}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-bold">Top-Down SOM</span>
              <span className="font-mono text-base font-bold" style={{ color: 'var(--mg-primary)' }}>
                {fmt(topDownSom)}
              </span>
            </div>
          </div>
        </section>

        <section
          className="mg-card rounded-xl p-6 border-t-4 space-y-4"
          style={{ borderTopColor: 'var(--mg-accent)' }}
        >
          <div>
            <h2 className="font-display text-lg font-bold">Bottom-Up Unit Calculator</h2>
            <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
              Target Customers × Annual Purchase Frequency × Average Selling Price
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Target Customer Count</label>
              <input
                type="number"
                step="500"
                value={customerCount}
                onChange={(e) => setCustomerCount(e.target.value)}
                placeholder="e.g., 42000"
                className="w-full h-10 px-3 font-mono mg-input rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Purchases / Year</label>
                <input
                  type="number"
                  step="1"
                  value={freqPerYear}
                  onChange={(e) => setFreqPerYear(e.target.value)}
                  placeholder="e.g., 4"
                  className="w-full h-10 px-3 font-mono mg-input rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Avg Selling Price ($)</label>
                <input
                  type="number"
                  step="1"
                  value={avgPrice}
                  onChange={(e) => setAvgPrice(e.target.value)}
                  placeholder="e.g., 48"
                  className="w-full h-10 px-3 font-mono mg-input rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="mg-surface-alt rounded-lg p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold">Bottom-Up SOM</div>
              <div className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--mg-text-muted)' }}>
                {nCust.toLocaleString()} × {nFreq} × ${nPrice}
              </div>
            </div>
            <div className="font-mono text-2xl font-bold" style={{ color: 'var(--mg-accent)' }}>
              {fmt(bottomUpSom)}
            </div>
          </div>
        </section>
      </div>

      {/* Comparison Chart + 3-Scenario Sensitivity Analysis */}
      {(topDownSom > 0 || bottomUpSom > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 mg-card rounded-xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold">
              Top-Down vs. Bottom-Up SOM ($M)
            </h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 24, left: 20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                  <XAxis type="number" tickFormatter={(v) => `$${v}M`} tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} />
                  <YAxis type="category" dataKey="name" width={115} tick={{ fontSize: 11, fill: 'var(--mg-text)' }} />
                  <Tooltip formatter={(v) => `$${v}M`} />
                  <Bar dataKey="millions" radius={[0, 6, 6, 0]}>
                    <Cell fill="var(--mg-primary)" />
                    <Cell fill="var(--mg-accent)" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-7 mg-card rounded-xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold">SOM Sensitivity Scenarios ($ Millions)</h2>
              <p className="text-xs" style={{ color: 'var(--mg-text-muted)' }}>
                Stress-tests your Top-Down and Bottom-Up estimates across conservative, base, and optimistic capture rates.
              </p>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sensitivityRows} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                  <XAxis dataKey="scenario" tick={{ fontSize: 10, fill: 'var(--mg-text)' }} />
                  <YAxis tickFormatter={(v) => `$${v}M`} tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} />
                  <Tooltip formatter={(value) => `$${Number(value ?? 0)}M`} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="topDownM" name="Top-Down ($M)" fill="var(--mg-primary)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="bottomUpM" name="Bottom-Up ($M)" fill="var(--mg-accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {sensitivityRows.map((row) => (
                <div key={row.scenario} className="mg-surface-alt rounded-lg p-3 space-y-1">
                  <div className="font-bold">{row.scenario.split(' (')[0]}</div>
                  <div className="font-mono text-[11px]">
                    TD: ${row.topDownM}M · BU: ${row.bottomUpM}M
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                    {row.note}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
