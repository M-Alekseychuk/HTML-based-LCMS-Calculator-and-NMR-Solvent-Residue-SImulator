import React, { useMemo, useState } from 'react';
import {
  ISOTOPE_ELEMENTS,
  ISOTOPE_ION_OPTIONS,
  IsotopeCounts,
  IsotopeElementKey,
  IsotopeIonOptionId,
  computeIsotopePattern,
  parsePositiveMass,
} from '../utils/lcmsEngine';
import { RotateCcw } from 'lucide-react';

interface IsotopePatternPanelProps {
  startingNeutralMass: number | null;
  targetMass: number | null;
  observedMzStr: string;
  activeIonMode: 'ESI+' | 'ESI-';
  counts: IsotopeCounts;
  theme?: 'light' | 'dark';
  onChangeCounts: (next: IsotopeCounts) => void;
}

const PRESETS: Array<{ label: string; patch: Partial<IsotopeCounts> }> = [
  { label: '1× Cl', patch: { Cl: 1, Br: 0, S: 0, B: 0, Si: 0 } },
  { label: '2× Cl', patch: { Cl: 2, Br: 0, S: 0, B: 0, Si: 0 } },
  { label: '1× Br', patch: { Cl: 0, Br: 1, S: 0, B: 0, Si: 0 } },
  { label: '2× Br', patch: { Cl: 0, Br: 2, S: 0, B: 0, Si: 0 } },
  { label: '1× Cl + 1× Br', patch: { Cl: 1, Br: 1, S: 0, B: 0, Si: 0 } },
  { label: '1× B', patch: { Cl: 0, Br: 0, S: 0, B: 1, Si: 0 } },
];

export const IsotopePatternPanel: React.FC<IsotopePatternPanelProps> = ({
  startingNeutralMass,
  targetMass,
  observedMzStr,
  activeIonMode,
  counts,
  theme = 'light',
  onChangeCounts,
}) => {
  const isDark = theme === 'dark';
  const [massSource, setMassSource] = useState<'target' | 'sm'>('target');
  const [ionOption, setIonOption] = useState<IsotopeIonOptionId>(
    activeIonMode === 'ESI-' ? '[M-H]-' : '[M+H]+'
  );
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const effectiveSource =
    massSource === 'target' && targetMass !== null
      ? 'target'
      : startingNeutralMass !== null
      ? 'sm'
      : targetMass !== null
      ? 'target'
      : 'fallback';

  const baseNeutralMass =
    effectiveSource === 'target'
      ? targetMass ?? 400
      : effectiveSource === 'sm'
      ? startingNeutralMass ?? 400
      : 400;

  const pattern = useMemo(
    () => computeIsotopePattern(counts, baseNeutralMass, ionOption, 'unit'),
    [counts, baseNeutralMass, ionOption]
  );

  const observedMz = parsePositiveMass(observedMzStr);

  const updateCount = (key: IsotopeElementKey, delta: number, maxCount: number) => {
    const nextVal = Math.max(0, Math.min(maxCount, (counts[key] ?? 0) + delta));
    onChangeCounts({ ...counts, [key]: nextVal });
  };

  const setCountExact = (key: IsotopeElementKey, raw: string, maxCount: number) => {
    const digits = raw.replace(/[^0-9]/g, '');
    const parsed = digits === '' ? 0 : Number.parseInt(digits, 10);
    const clamped = Number.isFinite(parsed) ? Math.max(0, Math.min(maxCount, parsed)) : 0;
    onChangeCounts({ ...counts, [key]: clamped });
  };

  const applyPreset = (patch: Partial<IsotopeCounts>) => {
    onChangeCounts({
      ...counts,
      ...patch,
    });
  };

  const clearAll = () => {
    onChangeCounts({ Cl: 0, Br: 0, S: 0, B: 0, Si: 0, C: 0 });
  };

  // SVG chart bounds
  const svgWidth = 640;
  const svgHeight = 244;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 36;
  const padBottom = 36;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const minPeakMz = pattern.peaks.length > 0 ? pattern.peaks[0].mz : pattern.baseIonMz;
  const maxPeakMz =
    pattern.peaks.length > 0 ? pattern.peaks[pattern.peaks.length - 1].mz : pattern.baseIonMz;
  const rawSpan = Math.max(2.4 / pattern.charge, maxPeakMz - minPeakMz);
  const xMin = minPeakMz - Math.max(1.2 / pattern.charge, rawSpan * 0.16);
  const xMax = maxPeakMz + Math.max(1.2 / pattern.charge, rawSpan * 0.16);

  const xScale = (mz: number) =>
    padLeft + ((mz - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;
  const yScale = (rel: number) => padTop + plotH - (Math.min(100, Math.max(0, rel)) / 100) * plotH;

  const showObservedMarker =
    observedMz !== null && observedMz >= xMin - 0.5 && observedMz <= xMax + 0.5;

  const activePeak =
    hoveredIdx !== null && pattern.peaks[hoveredIdx]
      ? pattern.peaks[hoveredIdx]
      : pattern.peaks.find((p) => p.isBasePeak) ?? pattern.peaks[0];

  const halogens = ISOTOPE_ELEMENTS.filter((e) => e.group === 'halogen');
  const others = ISOTOPE_ELEMENTS.filter((e) => e.group !== 'halogen');

  return (
    <div id="isotope-panel" className="p-5 space-y-4">
      {/* Top configuration strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-medium">Reference Mass:</span>
            <div className="inline-flex p-0.5 bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-lg">
              <button
                type="button"
                disabled={targetMass === null}
                onClick={() => setMassSource('target')}
                className={`px-2.5 py-1 text-[11px] font-mono rounded-md transition-all ${
                  effectiveSource === 'target'
                    ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                    : targetMass === null
                    ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer'
                }`}
              >
                Target {targetMass !== null ? targetMass.toFixed(2) : '—'}
              </button>
              <button
                type="button"
                disabled={startingNeutralMass === null}
                onClick={() => setMassSource('sm')}
                className={`px-2.5 py-1 text-[11px] font-mono rounded-md transition-all ${
                  effectiveSource === 'sm'
                    ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                    : startingNeutralMass === null
                    ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer'
                }`}
              >
                SM {startingNeutralMass !== null ? startingNeutralMass.toFixed(2) : '—'}
              </button>
            </div>
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-medium">Ion:</span>
            <select
              aria-label="Isotope ion species"
              value={ionOption}
              onChange={(e) => setIonOption(e.target.value as IsotopeIonOptionId)}
              className="h-8 px-2.5 font-mono text-xs bg-slate-50/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-3 focus:ring-indigo-500/15 focus:border-indigo-600 dark:focus:border-indigo-400 transition-all"
            >
              {ISOTOPE_ION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300 hover:border-rose-200 dark:hover:border-rose-500/40 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          Clear Atoms
        </button>
      </div>

      {/* Main 2-column grid: Element selectors left, Spectrum + peak table right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Atom Selectors & Presets */}
        <div className="lg:col-span-5 space-y-3.5">
          {/* Quick Presets */}
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Quick Presets
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.patch)}
                  className="px-2.5 py-1 text-[11px] font-mono font-medium text-slate-700 dark:text-slate-200 bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-800 dark:hover:text-indigo-200 hover:border-indigo-200 dark:hover:border-indigo-500/40 transition-colors cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Halogens */}
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Halogens in Molecule
            </div>
            <div className="grid grid-cols-2 gap-2">
              {halogens.map((el) => {
                const count = counts[el.key] ?? 0;
                const active = count > 0;
                return (
                  <div
                    key={el.key}
                    className={`rounded-xl border px-3 py-2 transition-colors ${
                      active
                        ? 'bg-indigo-50/55 dark:bg-indigo-950/35 border-indigo-300/90 dark:border-indigo-500/45'
                        : 'bg-white dark:bg-slate-900/70 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                          {el.symbol}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1">
                          {el.name}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Decrease ${el.name} count`}
                          disabled={count <= 0}
                          onClick={() => updateCount(el.key, -1, el.maxCount)}
                          className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                        >
                          −
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          data-iso-count={el.key}
                          aria-label={`${el.name} atom count`}
                          value={String(count)}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setCountExact(el.key, e.target.value, el.maxCount)}
                          className={`w-9 h-6 px-1 text-center font-mono text-xs font-semibold tabular-nums rounded-md border bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400 ${
                            active
                              ? 'border-indigo-300 dark:border-indigo-500/50 text-indigo-800 dark:text-indigo-200'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        />
                        <button
                          type="button"
                          aria-label={`Increase ${el.name} count`}
                          disabled={count >= el.maxCount}
                          onClick={() => updateCount(el.key, 1, el.maxCount)}
                          className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {el.monoisotopicNote}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Other Heteroatoms + Carbon Backbone */}
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Heteroatoms &amp; Natural ¹³C Backbone
            </div>
            <div className="grid grid-cols-2 gap-2">
              {others.map((el) => {
                const count = counts[el.key] ?? 0;
                const active = count > 0;
                return (
                  <div
                    key={el.key}
                    className={`rounded-xl border px-3 py-2 transition-colors ${
                      active
                        ? 'bg-slate-50/90 dark:bg-slate-800/75 border-slate-300 dark:border-slate-600'
                        : 'bg-white dark:bg-slate-900/70 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                          {el.symbol}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1 truncate">
                          {el.key === 'C' ? 'Carbons' : el.name}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Decrease ${el.name} count`}
                          disabled={count <= 0}
                          onClick={() => updateCount(el.key, -1, el.maxCount)}
                          className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                        >
                          −
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          data-iso-count={el.key}
                          aria-label={`${el.name} atom count`}
                          value={String(count)}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setCountExact(el.key, e.target.value, el.maxCount)}
                          className={`w-9 h-6 px-1 text-center font-mono text-xs font-semibold tabular-nums rounded-md border bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400 ${
                            active
                              ? 'border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        />
                        <button
                          type="button"
                          aria-label={`Increase ${el.name} count`}
                          disabled={count >= el.maxCount}
                          onClick={() => updateCount(el.key, 1, el.maxCount)}
                          className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {el.monoisotopicNote}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: SVG Spectrum + Peak Table */}
        <div className="lg:col-span-7 space-y-3.5">
          {/* Spectrum Card */}
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Simulated {pattern.ionLabel} Envelope
                </span>
                <span className="font-mono text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                  {pattern.formulaTag}
                </span>
              </div>
              {activePeak && (
                <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{activePeak.label}</span>
                  {' · '}
                  <span>{activePeak.mz.toFixed(4)} m/z</span>
                  {' · '}
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                    {activePeak.relativeIntensity.toFixed(1)}%
                  </span>
                </div>
              )}
            </div>

            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              role="img"
              aria-label={`Simulated LC-MS isotope pattern for ${pattern.formulaTag}`}
              className="w-full h-auto bg-white dark:bg-slate-950/80 rounded-lg border border-slate-200/80 dark:border-slate-800 select-none"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {/* Horizontal intensity grid lines */}
              {[0, 25, 50, 75, 100].map((pct) => {
                const y = yScale(pct);
                return (
                  <g key={pct}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke={
                        pct === 0
                          ? isDark
                            ? '#475569'
                            : '#94a3b8'
                          : isDark
                          ? '#1e293b'
                          : '#e2e8f0'
                      }
                      strokeWidth={pct === 0 ? 1.2 : 0.8}
                      strokeDasharray={pct === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={padLeft - 6}
                      y={y + 3}
                      textAnchor="end"
                      fill={isDark ? '#94a3b8' : '#64748b'}
                      fontSize="9.5"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {pct}%
                    </text>
                  </g>
                );
              })}

              {/* Observed Peak vertical dashed marker if within range */}
              {showObservedMarker && observedMz !== null && (
                <g>
                  <line
                    x1={xScale(observedMz)}
                    y1={padTop}
                    x2={xScale(observedMz)}
                    y2={padTop + plotH}
                    stroke="#f97316"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                  <text
                    x={xScale(observedMz)}
                    y={11}
                    textAnchor="middle"
                    fill={isDark ? '#fb923c' : '#c2410c'}
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    Obs {observedMz.toFixed(2)}
                  </text>
                </g>
              )}

              {/* Isotope Sticks */}
              {pattern.peaks.map((peak, idx) => {
                const x = xScale(peak.mz);
                const yTop = yScale(peak.relativeIntensity);
                const yBase = yScale(0);
                const isHovered = hoveredIdx === idx;
                const strokeColor = isHovered
                  ? isDark
                    ? '#f8fafc'
                    : '#0f172a'
                  : peak.isBasePeak
                  ? isDark
                    ? '#34d399'
                    : '#059669'
                  : isDark
                  ? '#818cf8'
                  : '#4f46e5';
                const showLabel =
                  isHovered || peak.isBasePeak || peak.relativeIntensity >= 8;
                const labelBaseY = Math.max(22, yTop - 7);

                return (
                  <g
                    key={`${peak.mz.toFixed(4)}_${idx}`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                  >
                    {/* Wide invisible hit target */}
                    <rect
                      x={x - 9}
                      y={padTop}
                      width={18}
                      height={plotH + 16}
                      fill="transparent"
                    />
                    <line
                      x1={x}
                      y1={yBase}
                      x2={x}
                      y2={yTop}
                      stroke={strokeColor}
                      strokeWidth={isHovered || peak.isBasePeak ? 3 : 2.2}
                      strokeLinecap="round"
                    />
                    <circle
                      cx={x}
                      cy={yTop}
                      r={isHovered ? 4 : 2.8}
                      fill={strokeColor}
                    />
                    {showLabel && (
                      <text
                        x={x}
                        y={labelBaseY - 11}
                        textAnchor="middle"
                        fill={
                          isHovered
                            ? isDark
                              ? '#f8fafc'
                              : '#0f172a'
                            : peak.isBasePeak
                            ? isDark
                              ? '#6ee7b7'
                              : '#047857'
                            : isDark
                            ? '#cbd5e1'
                            : '#334155'
                        }
                        fontSize="9.5"
                        fontWeight={peak.isBasePeak || isHovered ? '700' : '500'}
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        <tspan x={x}>{peak.label} ({peak.relativeIntensity.toFixed(0)}%)</tspan>
                        <tspan
                          x={x}
                          dy="11"
                          fontSize="8.5"
                          fontWeight={peak.isBasePeak || isHovered ? '600' : '500'}
                          fill={
                            isHovered
                              ? isDark
                                ? '#f8fafc'
                                : '#0f172a'
                              : peak.isBasePeak
                              ? isDark
                                ? '#34d399'
                                : '#059669'
                              : isDark
                              ? '#94a3b8'
                              : '#64748b'
                          }
                        >
                          {peak.mz.toFixed(2)}
                        </tspan>
                      </text>
                    )}
                    {/* X-axis tick for prominent peaks */}
                    {(peak.isBasePeak ||
                      peak.isMonoisotopic ||
                      peak.relativeIntensity >= 12) && (
                      <text
                        x={x}
                        y={yBase + 14}
                        textAnchor="middle"
                        fill={isDark ? '#94a3b8' : '#475569'}
                        fontSize="9"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {peak.mz.toFixed(2)}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* X-axis caption */}
              <text
                x={padLeft + plotW / 2}
                y={svgHeight - 5}
                textAnchor="middle"
                fill={isDark ? '#94a3b8' : '#64748b'}
                fontSize="9.5"
                fontFamily="sans-serif"
              >
                m/z ({pattern.ionLabel}, base M₀ = {pattern.baseIonMz.toFixed(4)})
              </text>
            </svg>
          </div>

          {/* Exact Peak Intensity Breakdown Table */}
          <div className="border border-slate-200/90 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-3">Peak</th>
                  <th className="py-2 px-3 text-right">Calc m/z</th>
                  <th className="py-2 px-3 text-right">Δ m/z vs M₀</th>
                  <th className="py-2 px-3 text-right">Rel. Intensity</th>
                  <th className="py-2 px-3 w-32">Envelope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {pattern.peaks.slice(0, 12).map((peak, idx) => (
                  <tr
                    key={`row_${peak.mz.toFixed(4)}_${idx}`}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className={`transition-colors ${
                      hoveredIdx === idx
                        ? 'bg-slate-100/80 dark:bg-slate-800/70'
                        : peak.isBasePeak
                        ? 'bg-emerald-50/55 dark:bg-emerald-950/35'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/45'
                    }`}
                  >
                    <td className="py-1.5 px-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                      <span>{peak.label}</span>
                      {peak.isBasePeak && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[9px] uppercase">
                          Base
                        </span>
                      )}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                      {peak.mz.toFixed(4)}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                      {peak.deltaMz >= 0 ? '+' : ''}
                      {peak.deltaMz.toFixed(4)}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {peak.relativeIntensity.toFixed(1)}%
                    </td>
                    <td className="py-1.5 px-3">
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            peak.isBasePeak ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-indigo-600 dark:bg-indigo-500'
                          }`}
                          style={{ width: `${Math.max(2, peak.relativeIntensity)}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
