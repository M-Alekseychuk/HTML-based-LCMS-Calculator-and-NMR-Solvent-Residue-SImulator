import React, { useMemo, useState } from 'react';
import {
  CONTAMINANT_IONS,
  ContaminantRule,
  ModeFilter,
  ToleranceWindow,
  parseObservedPeaks,
  tokenizeChemicalText,
} from '../utils/lcmsEngine';
import { AlertTriangle, Search } from 'lucide-react';

interface ContaminantReferencePanelProps {
  observedMzStr: string;
  extraObservedPeaks?: string[];
  tolerance: ToleranceWindow;
}

const CATEGORIES: Array<ContaminantRule['category']> = [
  'Solvent Cluster',
  'Base / Reagent',
  'Byproduct',
  'Plasticizer / Bleed',
  'Buffer / Lipid',
];

const FormulaText: React.FC<{ text: string }> = ({ text }) => {
  const segs = tokenizeChemicalText(text, { allowChargeSup: true });
  return (
    <>
      {segs.map((seg, i) =>
        seg.kind === 'sub' ? (
          <sub key={i} className="text-[0.74em] leading-none">
            {seg.text}
          </sub>
        ) : seg.kind === 'sup' ? (
          <sup key={i} className="text-[0.74em] leading-none">
            {seg.text}
          </sup>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
};

export const ContaminantReferencePanel: React.FC<ContaminantReferencePanelProps> = ({
  observedMzStr,
  extraObservedPeaks = [],
  tolerance,
}) => {
  const [modeFilter, setModeFilter] = useState<ModeFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [search, setSearch] = useState<string>('');

  const observedPeaks = useMemo(
    () => parseObservedPeaks(observedMzStr, extraObservedPeaks),
    [observedMzStr, extraObservedPeaks]
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const mapped = CONTAMINANT_IONS.filter((rule) => {
      if (modeFilter !== 'All' && rule.mode !== modeFilter) return false;
      if (categoryFilter !== 'All' && rule.category !== categoryFilter) return false;
      if (q) {
        const hay = `${rule.name} ${rule.ionLabel} ${rule.formula ?? ''} ${rule.mz.toFixed(4)} ${rule.category} ${rule.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).map((rule) => {
      let bestPeakIdx: number | null = null;
      let bestDelta: number | null = null;
      let bestAbs: number | null = null;

      for (let idx = 0; idx < observedPeaks.length; idx++) {
        const d = observedPeaks[idx] - rule.mz;
        const abs = Math.abs(d);
        if (bestAbs === null || abs < bestAbs) {
          bestAbs = abs;
          bestDelta = d;
          bestPeakIdx = idx;
        }
      }

      const isMatch = bestAbs !== null && bestAbs <= tolerance + 1e-9;
      return {
        rule,
        isMatch,
        matchedPeakIdx: isMatch ? bestPeakIdx : null,
        deltaDa: bestDelta,
        absDelta: bestAbs,
      };
    });

    mapped.sort((a, b) => {
      if (a.isMatch !== b.isMatch) return a.isMatch ? -1 : 1;
      if (a.isMatch && b.isMatch && a.absDelta !== null && b.absDelta !== null) {
        return a.absDelta - b.absDelta;
      }
      return a.rule.mz - b.rule.mz;
    });

    return mapped;
  }, [modeFilter, categoryFilter, search, observedPeaks, tolerance]);

  const matchedCount = useMemo(() => rows.filter((r) => r.isMatch).length, [rows]);

  return (
    <div id="contaminant-panel" className="divide-y divide-slate-100 dark:divide-slate-800">
      {/* Filter Toolbar */}
      <div className="px-5 py-3 bg-slate-50/60 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Polarity segmented filter */}
          <div
            role="group"
            aria-label="Filter background ions by polarity"
            className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-lg"
          >
            {(['All', 'ESI+', 'ESI-'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                aria-pressed={modeFilter === m}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  modeFilter === m
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter background ions by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-8 px-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="All">All categories ({CONTAMINANT_IONS.length})</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="contaminant-search-input"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search m/z (e.g. 120), DMF, PDMS..."
              aria-label="Search background peaks and contaminants"
              className="h-8 pl-8 pr-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:ring-3 focus:ring-indigo-500/15 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all w-60"
            />
          </div>
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
          {observedPeaks.length > 0 ? (
            matchedCount > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-semibold border border-transparent dark:border-amber-500/30">
                <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                {matchedCount} match{matchedCount === 1 ? '' : 'es'} within ±{tolerance} Da
              </span>
            ) : (
              <span>No background matches within ±{tolerance} Da</span>
            )
          ) : (
            <span>Showing {rows.length} common LC-MS background &amp; reagent ions</span>
          )}
        </div>
      </div>

      {/* Contaminant Reference Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400 tracking-wide">
              <th className="py-2 px-4 text-right w-28">Calc m/z</th>
              <th className="py-2 px-2.5 w-16">Mode</th>
              <th className="py-2 px-3">Contaminant / Background Ion</th>
              <th className="py-2 px-2.5">Ion Formula</th>
              <th className="py-2 px-2.5">Category</th>
              {observedPeaks.length > 0 && (
                <th className="py-2 px-2.5 text-right">Δ (Obs − Calc)</th>
              )}
              <th className="py-2 px-4">Typical Source &amp; Diagnostic Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={observedPeaks.length > 0 ? 7 : 6}
                  className="py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400"
                >
                  No background ions match your filter.
                </td>
              </tr>
            ) : (
              rows.map(({ rule, isMatch, matchedPeakIdx, deltaDa }) => (
                <tr
                  key={rule.id}
                  data-contaminant-id={rule.id}
                  className={
                    isMatch
                      ? 'bg-amber-50/80 dark:bg-amber-950/35 hover:bg-amber-100/60 dark:hover:bg-amber-950/55 shadow-[inset_3px_0_0_0_#d97706]'
                      : 'hover:bg-slate-50/90 dark:hover:bg-slate-800/45'
                  }
                >
                  <td className="py-2 px-4 text-right font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                    {rule.mz.toFixed(4)}
                  </td>
                  <td className="py-2 px-2.5 whitespace-nowrap">
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded-md ${
                        rule.mode === 'ESI+'
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/35'
                          : 'bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border border-orange-200/80 dark:border-orange-500/35'
                      }`}
                    >
                      {rule.mode}
                    </span>
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{rule.name}</span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <FormulaText text={rule.ionLabel} />
                      </span>
                      {isMatch && (
                        <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-md bg-amber-600 text-white">
                          Matched{observedPeaks.length > 1 && matchedPeakIdx !== null ? ` · P${matchedPeakIdx + 1}` : ''}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-2.5 font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {rule.formula ? <FormulaText text={rule.formula} /> : '—'}
                  </td>
                  <td className="py-2 px-2.5 text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {rule.category}
                  </td>
                  {observedPeaks.length > 0 && (
                    <td className="py-2 px-2.5 text-right font-mono text-[11px] tabular-nums whitespace-nowrap">
                      {deltaDa !== null ? (
                        <span
                          className={
                            isMatch ? 'font-bold text-amber-800 dark:text-amber-300' : 'text-slate-500 dark:text-slate-400'
                          }
                        >
                          {deltaDa >= 0 ? '+' : ''}
                          {deltaDa.toFixed(4)}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  )}
                  <td className="py-2 px-4 text-slate-600 dark:text-slate-300 leading-snug">{rule.note}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
