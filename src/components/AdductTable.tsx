import React, { useState } from 'react';
import {
  AdductRule,
  CONTAMINANT_IONS,
  CalculatedAdductRow,
  ISOTOPE_ELEMENTS,
  IonMode,
  IsotopeCounts,
  ToleranceWindow,
  buildFullIonFormulaString,
  computeSatellitePeaks,
  parseIonVisual,
  tokenizeChemicalText,
} from '../utils/lcmsEngine';
import { IsotopePatternPanel } from './IsotopePatternPanel';
import { ContaminantReferencePanel } from './ContaminantReferencePanel';
import { BarChart2, Check, ChevronDown, ChevronRight, Search } from 'lucide-react';

interface AdductTableProps {
  rows: CalculatedAdductRow[];
  allRules: AdductRule[];
  expectedNeutralMass: number | null;
  targetMass: number | null;
  observedMzStr: string;
  extraObservedPeaks?: string[];
  tolerance: ToleranceWindow;
  activeTab: IonMode;
  viewMode: 'ESI+' | 'ESI-' | 'ISOTOPE' | 'CONTAMINANTS';
  esiPlusCount: number;
  esiMinusCount: number;
  esiPlusTargetMatches: number;
  esiPlusStdMatches: number;
  esiMinusTargetMatches: number;
  esiMinusStdMatches: number;
  contaminantAlertCount?: number;
  includeExtended: boolean;
  searchQuery: string;
  isotopeCounts: IsotopeCounts;
  multiPeakCount?: number;
  theme?: 'light' | 'dark';
  onViewModeChange: (mode: 'ESI+' | 'ESI-' | 'ISOTOPE' | 'CONTAMINANTS') => void;
  onToggleExtended: (next: boolean) => void;
  onSearchChange: (q: string) => void;
  onChangeIsotopeCounts: (next: IsotopeCounts) => void;
}

function getBaseLabel(mult: number): string {
  if (Math.abs(mult - 1 / 3) < 0.01) return 'M/3';
  if (Math.abs(mult - 0.5) < 0.01) return 'M/2';
  if (mult === 2) return '2M';
  if (mult === 3) return '3M';
  return 'M';
}

const ChemicalSegments: React.FC<{
  text: string;
  allowChargeSup?: boolean;
  allowIsotopeSup?: boolean;
}> = ({ text, allowChargeSup = false, allowIsotopeSup = false }) => {
  const segs = tokenizeChemicalText(text, { allowChargeSup, allowIsotopeSup });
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

const FormattedIonName: React.FC<{ name: string }> = ({ name }) => {
  const m = name.match(/^\[([^\]]+)\](.*)$/);
  if (!m) return <ChemicalSegments text={name} />;
  return (
    <>
      <span>[</span>
      <ChemicalSegments text={m[1]} />
      <span>]</span>
      {m[2] ? <sup className="text-[0.75em] leading-none ml-[0.5px]">{m[2]}</sup> : null}
    </>
  );
};

export const AdductTable: React.FC<AdductTableProps> = ({
  rows,
  allRules,
  expectedNeutralMass,
  targetMass,
  observedMzStr,
  extraObservedPeaks = [],
  tolerance,
  activeTab,
  viewMode,
  esiPlusCount,
  esiMinusCount,
  esiPlusTargetMatches,
  esiPlusStdMatches,
  esiMinusTargetMatches,
  esiMinusStdMatches,
  contaminantAlertCount = 0,
  includeExtended,
  searchQuery,
  isotopeCounts,
  multiPeakCount = 1,
  theme = 'light',
  onViewModeChange,
  onToggleExtended,
  onSearchChange,
  onChangeIsotopeCounts,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const parsedObs = Number.parseFloat(observedMzStr.replace(/,/g, '.'));
  const hasObserved = Number.isFinite(parsedObs) && parsedObs > 0;
  const activeIsotopeTagCount = ISOTOPE_ELEMENTS.filter((el) => (isotopeCounts[el.key] ?? 0) > 0).length;

  return (
    <section
      id="adduct-table"
      aria-label="Adduct matrix and isotope pattern workbench"
      className="surface-card rounded-2xl overflow-hidden"
    >
      {/* Header with Positive / Negative / Isotope Pattern Tabs */}
      <div className="px-5 py-3 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {viewMode === 'ISOTOPE'
              ? 'Isotope Pattern Simulator'
              : viewMode === 'CONTAMINANTS'
              ? 'Common LC-MS Background & Contaminant Peaks'
              : 'Adduct & Solvent Cluster Matrix'}
          </h2>

          {/* Positive / Negative / Isotope / Background Tabs */}
          <div
            role="tablist"
            aria-label="Ion mode, isotope, and background reference tabs"
            className="inline-flex flex-wrap p-0.5 bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'ESI+'}
              onClick={() => {
                setExpandedId(null);
                onViewModeChange('ESI+');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'ESI+'
                  ? 'bg-white dark:bg-slate-900 text-indigo-800 dark:text-indigo-300 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span>Positive (ESI+)</span>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">{esiPlusCount}</span>
              {hasObserved && esiPlusTargetMatches > 0 && (
                <span className="px-1.5 py-0 text-[10px] font-semibold rounded-md bg-emerald-600 text-white">
                  {esiPlusTargetMatches} target
                </span>
              )}
              {hasObserved && esiPlusStdMatches > 0 && (
                <span className="px-1.5 py-0 text-[10px] font-semibold rounded-md bg-indigo-600 text-white">
                  {esiPlusStdMatches} SM
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'ESI-'}
              onClick={() => {
                setExpandedId(null);
                onViewModeChange('ESI-');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'ESI-'
                  ? 'bg-white dark:bg-slate-900 text-orange-800 dark:text-orange-300 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span>Negative (ESI-)</span>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">{esiMinusCount}</span>
              {hasObserved && esiMinusTargetMatches > 0 && (
                <span className="px-1.5 py-0 text-[10px] font-semibold rounded-md bg-emerald-600 text-white">
                  {esiMinusTargetMatches} target
                </span>
              )}
              {hasObserved && esiMinusStdMatches > 0 && (
                <span className="px-1.5 py-0 text-[10px] font-semibold rounded-md bg-indigo-600 text-white">
                  {esiMinusStdMatches} SM
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'ISOTOPE'}
              onClick={() => {
                setExpandedId(null);
                onViewModeChange('ISOTOPE');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'ISOTOPE'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>Isotope Pattern</span>
              {activeIsotopeTagCount > 0 && (
                <span className="font-mono text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                  {activeIsotopeTagCount}
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'CONTAMINANTS'}
              onClick={() => {
                setExpandedId(null);
                onViewModeChange('CONTAMINANTS');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'CONTAMINANTS'
                  ? 'bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-300 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span>Background &amp; Noise</span>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                {CONTAMINANT_IONS.length}
              </span>
              {hasObserved && contaminantAlertCount > 0 && (
                <span className="px-1.5 py-0 text-[10px] font-semibold rounded-md bg-amber-600 text-white">
                  {contaminantAlertCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {viewMode === 'ISOTOPE' ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select halogens (Cl, Br) or heteroatoms (S, B, Si, ¹³C) to preview expected LC-MS peaks
          </span>
        ) : viewMode === 'CONTAMINANTS' ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Common solvent clusters (e.g. m/z 120), reagents, plasticizers &amp; column bleed
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden sm:flex items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400 pr-3 border-r border-slate-200/80 dark:border-slate-800">
              <span className="inline-flex items-center gap-1">
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">+X</span>
                <span>Added</span>
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">−X</span>
                <span>Subtracted</span>
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">[M]•±</span>
                <span>Ref</span>
              </span>
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeExtended}
                onChange={(e) => onToggleExtended(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-indigo-600 focus:ring-indigo-600 accent-indigo-600"
              />
              <span>Extended solvents &amp; fragments</span>
            </label>

            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter adduct, solvent..."
                aria-label="Filter adducts"
                className="h-8 pl-8 pr-2.5 text-xs bg-slate-50/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-3 focus:ring-indigo-500/15 focus:border-indigo-600 dark:focus:border-indigo-400 transition-all w-48"
              />
            </div>
          </div>
        )}
      </div>

      {viewMode === 'ISOTOPE' ? (
        <IsotopePatternPanel
          startingNeutralMass={expectedNeutralMass}
          targetMass={targetMass}
          observedMzStr={observedMzStr}
          activeIonMode={activeTab}
          counts={isotopeCounts}
          theme={theme}
          onChangeCounts={onChangeIsotopeCounts}
        />
      ) : viewMode === 'CONTAMINANTS' ? (
        <ContaminantReferencePanel
          observedMzStr={observedMzStr}
          extraObservedPeaks={extraObservedPeaks}
          tolerance={tolerance}
        />
      ) : (
        /* Compact Table */
        <div className="overflow-x-auto" role="tabpanel" aria-label={`${activeTab} ion adducts`}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400 tracking-wide">
              <th className="py-2 pl-3 pr-1 w-6">
                <span className="sr-only">Expand</span>
              </th>
              <th className="py-2 px-2.5">Ion Name</th>
              <th className="py-2 px-2.5">Composition &amp; Equation</th>
              <th className="py-2 px-2.5 text-right bg-indigo-50/60 dark:bg-indigo-950/45 text-indigo-900 dark:text-indigo-200 border-l border-indigo-100/80 dark:border-indigo-500/25">
                SM m/z
              </th>
              <th className="py-2 px-2.5 text-right bg-indigo-50/60 dark:bg-indigo-950/45 text-indigo-900 dark:text-indigo-200">
                Δ (Obs − SM)
              </th>
              <th className="py-2 px-2.5 text-right bg-emerald-50/60 dark:bg-emerald-950/45 text-emerald-900 dark:text-emerald-200 border-l border-emerald-100/80 dark:border-emerald-500/25">
                Target m/z
              </th>
              <th className="py-2 px-2.5 text-right bg-emerald-50/60 dark:bg-emerald-950/45 text-emerald-900 dark:text-emerald-200">
                Δ (Obs − Target)
              </th>
              <th className="py-2 px-3 text-right border-l border-slate-200/70 dark:border-slate-800">Reverse M</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  No {activeTab} adduct rules match your search query.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const {
                  rule,
                  calculatedMz,
                  deltaDa,
                  isStdMatch,
                  targetCalculatedMz,
                  targetDeltaDa,
                  isTargetMatch,
                  isReference,
                  reverseNeutralM,
                } = row;
                const isExpanded = expandedId === rule.id;
                const visual = parseIonVisual(rule);
                const baseExpr = getBaseLabel(rule.mult);
                const eqNeg = rule.offset < 0;
                const satellites = isExpanded
                  ? computeSatellitePeaks(
                      targetMass ?? expectedNeutralMass,
                      rule.satellites,
                      allRules
                    )
                  : [];

                // Subtle modern tonal highlight without heavy left borders
                const rowHighlightClass = isTargetMatch
                  ? 'bg-emerald-50/75 dark:bg-emerald-950/35 hover:bg-emerald-100/60 dark:hover:bg-emerald-950/55 shadow-[inset_3px_0_0_0_#059669]'
                  : isStdMatch
                  ? 'bg-indigo-50/75 dark:bg-indigo-950/40 hover:bg-indigo-100/55 dark:hover:bg-indigo-950/60 shadow-[inset_3px_0_0_0_#4f46e5]'
                  : isReference
                  ? 'bg-slate-100/85 dark:bg-slate-800/70 hover:bg-slate-200/60 dark:hover:bg-slate-800 border-y border-slate-200 dark:border-slate-700 shadow-[inset_3px_0_0_0_#334155] dark:shadow-[inset_3px_0_0_0_#64748b]'
                  : 'hover:bg-slate-50/90 dark:hover:bg-slate-800/45';

                return (
                  <React.Fragment key={rule.id}>
                    <tr
                      data-row-id={rule.id}
                      onClick={() => setExpandedId(isExpanded ? null : rule.id)}
                      className={`cursor-pointer transition-colors ${rowHighlightClass}`}
                    >
                      <td className="py-1.5 pl-2.5 pr-1 text-slate-400 dark:text-slate-500">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-label={`Inspect ${rule.name} details`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedId(isExpanded ? null : rule.id);
                          }}
                          className="p-0.5 rounded hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer flex items-center"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>

                      {/* Bracketed Ion Name with red '-' inside brackets, subscripts, and superscript charge */}
                      <td className="py-1.5 px-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-mono font-semibold text-xs ${
                              isReference ? 'text-slate-950 dark:text-white' : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            <span>[</span>
                            {visual.bracketParts.map((part, idx) =>
                              part.isOperator && part.isSubtracted ? (
                                <span key={idx} className="text-rose-600 dark:text-rose-400 font-bold">
                                  {part.text}
                                </span>
                              ) : !part.isOperator && part.isSubtracted ? (
                                <span key={idx} className="text-rose-700 dark:text-rose-300">
                                  <ChemicalSegments text={part.text} />
                                </span>
                              ) : (
                                <span key={idx}>
                                  <ChemicalSegments text={part.text} />
                                </span>
                              )
                            )}
                            <span>]</span>
                            {visual.chargeSuffix ? (
                              <sup className="text-[0.75em] font-semibold leading-none ml-[0.5px]">
                                {visual.chargeSuffix}
                              </sup>
                            ) : null}
                          </span>
                          {isReference && (
                            <span className="px-1.5 py-0.5 text-[10px] font-semibold tracking-wide rounded-md bg-slate-800 dark:bg-slate-700 text-white">
                              REF M
                            </span>
                          )}
                          {rule.charge > 1 && (
                            <span
                              title={`Multiply charged z=${rule.chargeLabel}: total ion mass divided by ${rule.charge}`}
                              className="text-[10px] font-mono text-slate-500 dark:text-slate-400"
                            >
                              ÷{rule.charge}
                            </span>
                          )}
                          {isTargetMatch && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide rounded-md bg-emerald-600 text-white">
                              <Check className="w-2.5 h-2.5" aria-hidden="true" />
                              Target Match
                              {multiPeakCount > 1 && row.matchedTargetPeakIndex !== null
                                ? ` · P${row.matchedTargetPeakIndex + 1}`
                                : ''}
                            </span>
                          )}
                          {isStdMatch && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide rounded-md bg-indigo-600 text-white">
                              <Check className="w-2.5 h-2.5" aria-hidden="true" />
                              SM Match
                              {multiPeakCount > 1 && row.matchedStdPeakIndex !== null
                                ? ` · P${row.matchedStdPeakIndex + 1}`
                                : ''}
                            </span>
                          )}
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden xl:inline">
                            · {rule.category}
                          </span>
                        </div>
                      </td>

                      {/* Rounded Circle/Pill Composition (with 2 x species & subscripts) followed by Bracketed Equation */}
                      <td className="py-1.5 px-2.5 font-mono text-[11px] whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {visual.tokens.map((tok, idx) => (
                            <React.Fragment key={`${tok.op}_${tok.text}_${idx}`}>
                              {tok.op === '+' && (
                                <span className="text-slate-400 dark:text-slate-500 font-bold text-[10px] px-0.5">
                                  +
                                </span>
                              )}
                              {tok.op === '-' && (
                                <span className="text-rose-600 dark:text-rose-400 font-bold text-[11px] px-0.5">
                                  −
                                </span>
                              )}
                              <span
                                className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] leading-none ring-1 ring-inset ${
                                  tok.op === 'base'
                                    ? isReference
                                      ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 ring-slate-800 dark:ring-slate-200 font-semibold'
                                      : 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-900 dark:text-indigo-200 ring-indigo-200/90 dark:ring-indigo-500/40 font-semibold'
                                    : tok.op === '-'
                                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 ring-rose-200 dark:ring-rose-500/35 font-semibold'
                                    : 'bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 ring-slate-200/80 dark:ring-slate-700 font-medium'
                                }`}
                              >
                                {tok.multiplier ? (
                                  <>
                                    <span className="opacity-75 whitespace-pre">{tok.multiplier} x </span>
                                    <span>
                                      <ChemicalSegments text={tok.body} />
                                    </span>
                                  </>
                                ) : (
                                  <ChemicalSegments text={tok.body} />
                                )}
                              </span>
                            </React.Fragment>
                          ))}

                          <span className="ml-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
                            ({baseExpr}{' '}
                            <span className={eqNeg ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-400 dark:text-slate-500'}>
                              {eqNeg ? '−' : '+'}
                            </span>{' '}
                            <span className={eqNeg ? 'text-rose-700 dark:text-rose-300' : 'text-slate-600 dark:text-slate-300'}>
                              {Math.abs(rule.offset).toFixed(4)}
                            </span>
                            )
                          </span>
                        </div>
                      </td>

                      {/* Starting Material Calc m/z (Indigo-tinted) */}
                      <td
                        className={`py-1.5 px-2.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap border-l border-indigo-100/70 dark:border-indigo-500/20 ${
                          isStdMatch
                            ? 'bg-indigo-100/55 dark:bg-indigo-950/45 text-indigo-950 dark:text-indigo-100'
                            : 'bg-indigo-50/20 dark:bg-indigo-950/20 text-indigo-950 dark:text-indigo-100'
                        }`}
                      >
                        {calculatedMz !== null ? calculatedMz.toFixed(4) : '—'}
                      </td>

                      {/* Starting Material Delta (Obs - SM) */}
                      <td
                        className={`py-1.5 px-2.5 text-right font-mono text-[11px] tabular-nums whitespace-nowrap ${
                          isStdMatch ? 'bg-indigo-100/55 dark:bg-indigo-950/45' : 'bg-indigo-50/20 dark:bg-indigo-950/20'
                        }`}
                      >
                        {deltaDa !== null ? (
                          <span
                            className={
                              isStdMatch ? 'font-bold text-indigo-800 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-400'
                            }
                          >
                            {deltaDa >= 0 ? '+' : ''}
                            {deltaDa.toFixed(4)}
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </td>

                      {/* Target / Desired Calc m/z (Emerald-tinted) */}
                      <td
                        className={`py-1.5 px-2.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap border-l border-emerald-100/70 dark:border-emerald-500/20 ${
                          isTargetMatch
                            ? 'bg-emerald-100/60 dark:bg-emerald-950/45 text-emerald-950 dark:text-emerald-100'
                            : 'bg-emerald-50/25 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-100'
                        }`}
                      >
                        {targetCalculatedMz !== null ? targetCalculatedMz.toFixed(4) : '—'}
                      </td>

                      {/* Target Delta (Obs - Target) */}
                      <td
                        className={`py-1.5 px-2.5 text-right font-mono text-[11px] tabular-nums whitespace-nowrap ${
                          isTargetMatch ? 'bg-emerald-100/60 dark:bg-emerald-950/45' : 'bg-emerald-50/25 dark:bg-emerald-950/20'
                        }`}
                      >
                        {targetDeltaDa !== null ? (
                          <span
                            className={
                              isTargetMatch
                                ? 'font-bold text-emerald-800 dark:text-emerald-300'
                                : 'text-emerald-900/75 dark:text-emerald-300/75'
                            }
                          >
                            {targetDeltaDa >= 0 ? '+' : ''}
                            {targetDeltaDa.toFixed(4)}
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </td>

                      {/* Reverse M */}
                      <td className="py-1.5 px-3 text-right font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap border-l border-slate-100 dark:border-slate-800">
                        {reverseNeutralM !== null ? reverseNeutralM.toFixed(4) : '—'}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr
                        className={
                          isTargetMatch
                            ? 'bg-emerald-50/35 dark:bg-emerald-950/25'
                            : isStdMatch
                            ? 'bg-indigo-50/35 dark:bg-indigo-950/25'
                            : 'bg-slate-50/70 dark:bg-slate-900/60'
                        }
                      >
                        <td colSpan={8} className="px-5 py-3.5 border-t border-slate-200/70 dark:border-slate-800">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                            <div>
                              <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                Ion Chemical Formula (with M)
                              </div>
                              <div className="font-mono text-slate-900 dark:text-slate-100">
                                <ChemicalSegments
                                  text={buildFullIonFormulaString(rule)}
                                  allowChargeSup
                                  allowIsotopeSup
                                />{' '}
                                <span className="text-slate-600 dark:text-slate-400">
                                  ({rule.mode}{' '}
                                  <sup className="text-[0.75em] leading-none">
                                    {rule.chargeLabel}
                                  </sup>
                                  )
                                </span>
                              </div>
                              <div className="mt-1.5 text-slate-600 dark:text-slate-400 leading-relaxed">
                                {rule.diagnosticHint}
                              </div>
                            </div>

                            <div>
                              <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                Exact Ion Equation
                              </div>
                              <div className="font-mono text-slate-800 dark:text-slate-200">
                                m/z = M × ({rule.mult === 1 / 3 ? '1/3' : rule.mult}){' '}
                                {rule.offset >= 0 ? '+' : '−'}{' '}
                                {Math.abs(rule.offset).toFixed(6)}
                              </div>
                              {rule.charge > 1 && calculatedMz !== null && (
                                <div className="mt-1 text-slate-600 dark:text-slate-400 font-mono">
                                  Total ion mass: {(calculatedMz * rule.charge).toFixed(4)} Da ÷{' '}
                                  {rule.charge} = {calculatedMz.toFixed(4)} m/z
                                </div>
                              )}
                              {reverseNeutralM !== null && (
                                <div className="mt-1 text-slate-600 dark:text-slate-400">
                                  If observed {parsedObs.toFixed(4)} is{' '}
                                  <span className="font-mono text-slate-800 dark:text-slate-200">
                                    <FormattedIonName name={rule.name} />
                                  </span>
                                  , neutral{' '}
                                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                                    M = {reverseNeutralM.toFixed(4)} Da
                                  </span>
                                </div>
                              )}
                            </div>

                            <div>
                              <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                Companion Satellite Peaks ({targetMass ? 'Target' : 'Starting Material'})
                              </div>
                              {satellites.length > 0 ? (
                                <ul className="space-y-0.5 font-mono text-slate-800 dark:text-slate-200">
                                  {satellites.map((sat) => (
                                    <li
                                      key={sat.name}
                                      className="flex items-center justify-between gap-2 max-w-xs"
                                    >
                                      <span>
                                        <FormattedIonName name={sat.name} />
                                      </span>
                                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        {sat.mz.toFixed(4)} m/z
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <div className="text-slate-500 dark:text-slate-400">
                                  Enter a mass to compute satellite peaks ({rule.satellites.join(', ')}).
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      )}
    </section>
  );
};

