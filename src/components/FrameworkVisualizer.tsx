import React, { useRef } from 'react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { EvidenceTag, SingleFrameworkAnalysis } from '../types';

function tagStyle(tag: EvidenceTag): string {
  if (tag === 'Verified') return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
  if (tag === 'Estimated') return 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
  if (tag === 'Assumption') return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300';
  return 'bg-rose-500/15 text-rose-700 dark:text-rose-300';
}

const ACCENTS = [
  'var(--mg-primary)',
  'var(--mg-secondary)',
  'var(--mg-accent)',
  'var(--mg-warning)',
];

function downloadSvgFromContainer(
  container: HTMLDivElement | null,
  analysis: SingleFrameworkAnalysis
) {
  const filename = `${analysis.frameworkId}-visualization.svg`;
  if (container) {
    const svgEl = container.querySelector('svg');
    if (svgEl) {
      const cloned = svgEl.cloneNode(true) as SVGSVGElement;
      if (!cloned.getAttribute('xmlns')) {
        cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      }
      const rect = svgEl.getBoundingClientRect();
      if (!cloned.getAttribute('width')) cloned.setAttribute('width', String(Math.round(rect.width || 720)));
      if (!cloned.getAttribute('height')) cloned.setAttribute('height', String(Math.round(rect.height || 360)));
      const serializer = new XMLSerializer();
      const source = serializer.serializeToString(cloned);
      const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }
  }

  // Fallback clean structured SVG card export for HTML-grid visualizations (e.g., Canvas / 2x2 / 3x3)
  const items = analysis.componentApplication.slice(0, 9);
  const height = 110 + items.length * 48;
  const rowsSvg = items
    .map((item, idx) => {
      const y = 96 + idx * 46;
      const safeTitle = item.component.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const safeInsight = item.keyInsight.slice(0, 88).replace(/&/g, '&amp;').replace(/</g, '&lt;');
      return `<g>
        <rect x="24" y="${y}" width="752" height="38" rx="6" fill="#F8FAFC" stroke="#CBD5E1"/>
        <text x="36" y="${y + 16}" font-family="sans-serif" font-size="12" font-weight="bold" fill="#0F172A">${safeTitle} (${item.evidenceTag})</text>
        <text x="36" y="${y + 31}" font-family="sans-serif" font-size="11" fill="#475569">${safeInsight}</text>
      </g>`;
    })
    .join('\n');

  const safeHeader = analysis.visualTitle.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svgDoc = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${height}" viewBox="0 0 800 ${height}">
    <rect width="800" height="${height}" fill="#FFFFFF"/>
    <rect x="0" y="0" width="800" height="68" fill="#1E1B4B"/>
    <text x="24" y="32" font-family="sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF">${safeHeader}</text>
    <text x="24" y="52" font-family="sans-serif" font-size="11" fill="#CBD5E1">MarkeGuard Framework Engine · Confidence: ${analysis.dataConfidence}</text>
    ${rowsSvg}
  </svg>`;

  const blob = new Blob([svgDoc], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const FrameworkVisualizer: React.FC<{
  analysis: SingleFrameworkAnalysis;
}> = ({ analysis }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const vType = analysis.visualType;
  const pts = analysis.visualData;
  const comps = analysis.componentApplication;

  return (
    <div className="mg-card rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--mg-border)' }}>
        <div>
          <div className="text-[11px] font-semibold" style={{ color: 'var(--mg-text-muted)' }}>
            Connected Framework Visualization · {analysis.dataConfidence}
          </div>
          <h4 className="font-display text-base font-bold">{analysis.visualTitle}</h4>
        </div>
        <button
          type="button"
          onClick={() => downloadSvgFromContainer(containerRef.current, analysis)}
          className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold mg-surface-alt rounded-md hover:opacity-85 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" style={{ color: 'var(--mg-primary)' }} />
          <span>Download SVG</span>
        </button>
      </div>

      <div ref={containerRef} className="w-full">
        {vType === 'radar-forces' && (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={pts} outerRadius="72%">
                <PolarGrid stroke="var(--mg-border)" />
                <PolarAngleAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: 'var(--mg-text)' }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--mg-text-muted)' }} />
                <Tooltip formatter={(value) => [`${Number(value ?? 0)} / 100`, 'Assessment']} />
                <Radar
                  name={analysis.frameworkName}
                  dataKey="value"
                  stroke="var(--mg-primary)"
                  fill="var(--mg-primary)"
                  fillOpacity={0.28}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {vType === 'funnel-pipeline' && (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pts}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 20, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} />
                <YAxis type="category" dataKey="label" width={150} tick={{ fontSize: 11, fill: 'var(--mg-text)' }} />
                <Tooltip formatter={(val) => [`${Number(val ?? 0)} index`, 'Stage Health']} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {pts.map((_, idx) => (
                    <Cell key={idx} fill={ACCENTS[idx % ACCENTS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {vType === 'positioning-scatter' && (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 18, right: 24, bottom: 26, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                <XAxis
                  type="number"
                  dataKey="x"
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }}
                  label={{
                    value: 'Dimension X (0 → 100)',
                    position: 'insideBottom',
                    offset: -14,
                    fontSize: 11,
                    fill: 'var(--mg-text-muted)',
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }}
                  label={{
                    value: 'Dimension Y (0 → 100)',
                    angle: -90,
                    position: 'insideLeft',
                    offset: 12,
                    fontSize: 11,
                    fill: 'var(--mg-text-muted)',
                  }}
                />
                <ZAxis type="number" dataKey="value" range={[180, 420]} />
                <ReferenceLine x={50} stroke="var(--mg-border)" strokeDasharray="4 4" />
                <ReferenceLine y={50} stroke="var(--mg-border)" strokeDasharray="4 4" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const p = payload[0].payload as (typeof pts)[number];
                    return (
                      <div className="mg-card rounded-lg p-3 shadow-lg text-xs space-y-1 max-w-xs">
                        <div className="font-bold">{p.label}</div>
                        <div className="text-[11px]" style={{ color: 'var(--mg-text-muted)' }}>
                          {p.quadrantOrStage} · {p.evidenceTag}
                        </div>
                        <p className="text-[11px]">{p.note}</p>
                      </div>
                    );
                  }}
                />
                <Scatter name="Positions" data={pts} fill="var(--mg-primary)" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        )}

        {vType === 'nested-sizing' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 flex items-center justify-center">
              <svg viewBox="0 0 280 280" className="w-64 h-64">
                <circle cx="140" cy="140" r="126" fill="var(--mg-primary)" fillOpacity="0.14" stroke="var(--mg-primary)" strokeWidth="2" />
                <circle cx="140" cy="166" r="84" fill="var(--mg-secondary)" fillOpacity="0.22" stroke="var(--mg-secondary)" strokeWidth="2" />
                <circle cx="140" cy="196" r="44" fill="var(--mg-accent)" fillOpacity="0.34" stroke="var(--mg-accent)" strokeWidth="2" />
                <text x="140" y="52" textAnchor="middle" fontSize="12" fontWeight="bold" fill="var(--mg-text)">
                  TAM (Total Universe)
                </text>
                <text x="140" y="122" textAnchor="middle" fontSize="12" fontWeight="bold" fill="var(--mg-text)">
                  SAM (Serviceable)
                </text>
                <text x="140" y="200" textAnchor="middle" fontSize="12" fontWeight="bold" fill="var(--mg-text)">
                  SOM
                </text>
              </svg>
            </div>
            <div className="lg:col-span-7 space-y-2.5 text-xs">
              {pts.map((p, idx) => (
                <div key={p.label} className="mg-surface-alt rounded-lg p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{p.label}</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${tagStyle(p.evidenceTag)}`}>
                      {p.evidenceTag}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden bg-black/10 dark:bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(8, Math.min(100, p.value))}%`,
                        backgroundColor: ACCENTS[idx % ACCENTS.length],
                      }}
                    />
                  </div>
                  <p style={{ color: 'var(--mg-text-muted)' }}>{p.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {vType === 'pyramid-hierarchy' && (
          <div className="space-y-2 max-w-3xl mx-auto py-2">
            {[...comps].reverse().map((comp, idx) => {
              const total = comps.length || 1;
              const widthPct = Math.max(46, Math.round(46 + ((idx + 1) / total) * 54));
              return (
                <div
                  key={comp.component}
                  className="mx-auto rounded-lg p-3.5 border text-xs transition-transform"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: 'var(--mg-surface-alt)',
                    borderColor: ACCENTS[idx % ACCENTS.length],
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">{comp.component}</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${tagStyle(comp.evidenceTag)}`}>
                      {comp.evidenceTag}
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                    {comp.keyInsight}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {vType === 'quadrant-2x2' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {comps.slice(0, 4).map((comp, idx) => (
              <div
                key={comp.component}
                className="mg-surface-alt rounded-xl p-4 border-t-4 space-y-2 text-xs"
                style={{ borderTopColor: ACCENTS[idx % ACCENTS.length] }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold">{comp.component}</span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${tagStyle(comp.evidenceTag)}`}>
                    {comp.evidenceTag}
                  </span>
                </div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {comp.assessment}
                </p>
                <div className="font-semibold pt-1" style={{ color: ACCENTS[idx % ACCENTS.length] }}>
                  Key Takeaway: {comp.keyInsight}
                </div>
              </div>
            ))}
          </div>
        )}

        {(vType === 'matrix-3x3' || vType === 'canvas-blocks') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {comps.map((comp, idx) => (
              <div
                key={comp.component}
                className="mg-surface-alt rounded-xl p-4 space-y-1.5 text-xs border"
                style={{ borderColor: 'var(--mg-border)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{comp.component}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium shrink-0 ${tagStyle(comp.evidenceTag)}`}>
                    {comp.evidenceTag}
                  </span>
                </div>
                <p className="leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {comp.keyInsight}
                </p>
                {typeof comp.score === 'number' && (
                  <div className="font-mono text-[11px] font-bold pt-1 tabular-nums" style={{ color: ACCENTS[idx % ACCENTS.length] }}>
                    Index: {comp.score}/100
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {vType === 'journey-timeline' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
            {comps.map((comp, idx) => (
              <div
                key={comp.component}
                className="mg-surface-alt rounded-xl p-3.5 space-y-2 text-xs border"
                style={{ borderColor: 'var(--mg-border)' }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[11px] font-bold" style={{ color: ACCENTS[idx % ACCENTS.length] }}>
                    Step 0{idx + 1}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${tagStyle(comp.evidenceTag)}`}>
                    {comp.evidenceTag}
                  </span>
                </div>
                <div className="font-bold leading-snug">{comp.component}</div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--mg-text-muted)' }}>
                  {comp.keyInsight}
                </p>
              </div>
            ))}
          </div>
        )}

        {vType === 'structured-scorecard' && (
          <div className="space-y-4">
            {analysis.readiness === 'primary-research' && analysis.dataConfidence === 'Preliminary Qualitative' && (
              <div className="p-3 rounded-lg text-xs bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200">
                <strong>Primary Research Disclosure:</strong> This visualization displays qualitative priority structure only—no empirical survey or experiment percentages were fabricated.
              </div>
            )}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pts} margin={{ top: 10, right: 20, left: 0, bottom: 18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--mg-border)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--mg-text-muted)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--mg-text-muted)' }} />
                  <Tooltip formatter={(v) => [`${Number(v ?? 0)}`, 'Relative Priority / Index']} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {pts.map((_, idx) => (
                      <Cell key={idx} fill={ACCENTS[idx % ACCENTS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
