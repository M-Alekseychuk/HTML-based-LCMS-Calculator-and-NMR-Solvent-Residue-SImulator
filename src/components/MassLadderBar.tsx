import React from 'react';
import {
  CalculatedAdductRow,
  ContaminantAlert,
  ToleranceWindow,
  parseObservedPeaks,
} from '../utils/lcmsEngine';
import { AlertTriangle, ArrowRight, Check } from 'lucide-react';

interface MassLadderBarProps {
  startingMass: number | null;
  startingFormula?: string;
  manualOffset: number;
  expectedNeutralMass: number | null;
  targetMass: number | null;
  targetFormula?: string;
  observedMzStr: string;
  extraObservedPeaks?: string[];
  tolerance: ToleranceWindow;
  matchedRows: CalculatedAdductRow[];
  contaminantAlerts?: ContaminantAlert[];
  onOpenContaminantsTab?: () => void;
}

export const MassLadderBar: React.FC<MassLadderBarProps> = ({
  startingMass,
  startingFormula,
  manualOffset,
  expectedNeutralMass,
  targetMass,
  targetFormula,
  observedMzStr,
  extraObservedPeaks = [],
  tolerance,
  matchedRows,
  contaminantAlerts = [],
  onOpenContaminantsTab,
}) => {
  const observedPeaks = parseObservedPeaks(observedMzStr, extraObservedPeaks);
  const observedMz = observedPeaks.length > 0 ? observedPeaks[0] : null;
  const totalModShift = manualOffset;

  const deltaVsSm =
    expectedNeutralMass !== null && observedMz !== null
      ? observedMz - expectedNeutralMass
      : null;
  const deltaVsTarget =
    targetMass !== null && observedMz !== null
      ? observedMz - targetMass
      : null;
  const targetVsSmShift =
    targetMass !== null && expectedNeutralMass !== null
      ? targetMass - expectedNeutralMass
      : null;

  const targetMatch = matchedRows.find((r) => r.isTargetMatch) ?? null;
  const stdMatch = matchedRows.find((r) => r.isStdMatch) ?? null;

  const obsCardClass = targetMatch
    ? 'bg-emerald-50/75 dark:bg-emerald-950/35 border border-emerald-300/90 dark:border-emerald-500/45'
    : stdMatch
    ? 'bg-indigo-50/75 dark:bg-indigo-950/40 border border-indigo-300/90 dark:border-indigo-500/45'
    : observedMz !== null
    ? 'bg-orange-50/70 dark:bg-orange-950/35 border border-orange-300/90 dark:border-orange-500/45'
    : 'bg-orange-50/25 dark:bg-orange-950/15 border border-orange-200/70 dark:border-orange-500/25';

  const multiPeakStatus =
    observedPeaks.length > 1
      ? observedPeaks.map((pk, idx) => {
          const tHit = matchedRows.find(
            (r) =>
              r.isTargetMatch &&
              r.targetCalculatedMz !== null &&
              Math.abs(pk - r.targetCalculatedMz) <= tolerance + 1e-9
          );
          if (tHit) {
            return { idx, pk, kind: 'target' as const, label: `Target ${tHit.rule.name}` };
          }
          const sHit = matchedRows.find(
            (r) =>
              r.isStdMatch &&
              r.calculatedMz !== null &&
              Math.abs(pk - r.calculatedMz) <= tolerance + 1e-9
          );
          if (sHit) {
            return { idx, pk, kind: 'sm' as const, label: `SM ${sHit.rule.name}` };
          }
          return { idx, pk, kind: 'none' as const, label: 'Unmatched' };
        })
      : [];

  return (
    <div className="space-y-3">
      <section
        aria-label="Visual mass-ladder progression"
        className="surface-card rounded-2xl p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold tracking-tight text-slate-800 dark:text-slate-100">
            Mass Comparison &amp; Progression
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {observedPeaks.length > 1
              ? `${observedPeaks.length} peaks monitored: ${multiPeakStatus
                  .map((p) => `P${p.idx + 1} (${p.label})`)
                  .join(' · ')}`
              : targetMatch
              ? `Target matched ${targetMatch.rule.name} (${targetMatch.rule.mode}, Δ ${(targetMatch.targetDeltaDa ?? 0) >= 0 ? '+' : ''}${(targetMatch.targetDeltaDa ?? 0).toFixed(4)} Da)`
              : stdMatch
              ? `Starting Material matched ${stdMatch.rule.name} (${stdMatch.rule.mode}, Δ ${(stdMatch.deltaDa ?? 0) >= 0 ? '+' : ''}${(stdMatch.deltaDa ?? 0).toFixed(4)} Da)`
              : observedMz !== null && (expectedNeutralMass !== null || targetMass !== null)
              ? 'No Starting Material or Target adduct within current tolerance'
              : 'Enter Starting Material / Target mass and Observed m/z to compare'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-11 gap-2.5 items-stretch">
          {/* Card 1: Starting Material Mass (Indigo) */}
          <div className="md:col-span-3 bg-indigo-50/55 dark:bg-indigo-950/35 border border-indigo-200/90 dark:border-indigo-500/40 rounded-xl px-4 py-3 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                Starting Material Mass (M)
              </span>
              {totalModShift !== 0 ? (
                <span className="text-[11px] font-mono text-indigo-700 dark:text-indigo-300">
                  SM {startingMass?.toFixed(2)} {totalModShift >= 0 ? '+' : ''}
                  {totalModShift.toFixed(2)}
                </span>
              ) : startingFormula ? (
                <span className="text-[11px] font-mono text-indigo-700 dark:text-indigo-300 font-medium">
                  {startingFormula}
                </span>
              ) : null}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-xl font-mono font-semibold tracking-tight text-indigo-950 dark:text-indigo-100 tabular-nums">
                {expectedNeutralMass !== null ? expectedNeutralMass.toFixed(4) : '—'}
              </span>
              <span className="text-xs font-mono text-indigo-700/80 dark:text-indigo-300/80">Da</span>
            </div>
            <div className="mt-1 text-[11px] font-mono text-indigo-800/80 dark:text-indigo-300/85">
              {expectedNeutralMass !== null ? (
                <>
                  [M+H]<sup className="text-[0.75em] leading-none">+</sup>{' '}
                  {(expectedNeutralMass + 1.007276).toFixed(3)} · [M-H]
                  <sup className="text-[0.75em] leading-none">-</sup>{' '}
                  {(expectedNeutralMass - 1.007276).toFixed(3)}
                </>
              ) : (
                'Enter Starting Material Mass'
              )}
            </div>
          </div>

          {/* Arrow 1 */}
          <div className="hidden md:flex md:col-span-1 items-center justify-center text-slate-300 dark:text-slate-600">
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </div>

          {/* Card 2: Target / Desired Mass (Emerald) */}
          <div
            className={`md:col-span-3 rounded-xl px-4 py-3 flex flex-col justify-between border ${
              targetMass !== null
                ? 'bg-emerald-50/45 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-500/40'
                : 'bg-slate-50/80 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-semibold ${
                  targetMass !== null ? 'text-emerald-900 dark:text-emerald-200' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Target / Desired Mass
              </span>
              {targetVsSmShift !== null ? (
                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
                  ΔM {targetVsSmShift >= 0 ? '+' : ''}
                  {targetVsSmShift.toFixed(2)} Da
                </span>
              ) : targetFormula ? (
                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 font-medium">
                  {targetFormula}
                </span>
              ) : null}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span
                className={`text-xl font-mono font-semibold tracking-tight tabular-nums ${
                  targetMass !== null ? 'text-emerald-950 dark:text-emerald-100' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {targetMass !== null ? targetMass.toFixed(4) : '—'}
              </span>
              <span
                className={`text-xs font-mono ${
                  targetMass !== null ? 'text-emerald-700/80 dark:text-emerald-300/80' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                Da
              </span>
            </div>
            <div
              className={`mt-1 text-[11px] font-mono ${
                targetMass !== null ? 'text-emerald-800/85 dark:text-emerald-300/85' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {targetMass !== null ? (
                <>
                  {targetFormula ? `${targetFormula} · ` : ''}
                  [M+H]<sup className="text-[0.75em] leading-none">+</sup>{' '}
                  {(targetMass + 1.007276).toFixed(3)} · [M-H]
                  <sup className="text-[0.75em] leading-none">-</sup>{' '}
                  {(targetMass - 1.007276).toFixed(3)}
                </>
              ) : (
                'Optional — enter desired product mass'
              )}
            </div>
          </div>

          {/* Arrow 2 */}
          <div className="hidden md:flex md:col-span-1 items-center justify-center text-slate-300 dark:text-slate-600">
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </div>

          {/* Card 3: Observed Peak(s) & Differences (Orange) */}
          <div
            className={`md:col-span-3 rounded-xl px-4 py-3 flex flex-col justify-between ${obsCardClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-orange-900 dark:text-orange-200">
                {observedPeaks.length > 1
                  ? `Observed Peaks (${observedPeaks.length})`
                  : 'Observed Peak'}
              </span>
              {targetMatch ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-md bg-emerald-600 text-white">
                  <Check className="w-2.5 h-2.5" aria-hidden="true" />
                  Target Match
                </span>
              ) : stdMatch ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-md bg-indigo-600 text-white">
                  <Check className="w-2.5 h-2.5" aria-hidden="true" />
                  SM Match
                </span>
              ) : observedMz !== null && (expectedNeutralMass !== null || targetMass !== null) ? (
                <span className="text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-md bg-orange-100 dark:bg-orange-900/50 text-orange-800 dark:text-orange-200 border border-orange-200 dark:border-orange-500/40">
                  Unmatched
                </span>
              ) : null}
            </div>

            {observedPeaks.length > 1 ? (
              <div className="mt-1.5 space-y-1">
                {multiPeakStatus.map((p) => (
                  <div
                    key={p.idx}
                    className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums"
                  >
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      P{p.idx + 1}: {p.pk.toFixed(2)}
                    </span>
                    <span
                      className={
                        p.kind === 'target'
                          ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                          : p.kind === 'sm'
                          ? 'text-indigo-700 dark:text-indigo-300 font-semibold'
                          : 'text-orange-700 dark:text-orange-300'
                      }
                    >
                      {p.label}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-xl font-mono font-semibold tracking-tight text-orange-950 dark:text-orange-100 tabular-nums">
                    {observedMz !== null ? observedMz.toFixed(4) : '—'}
                  </span>
                  <span className="text-xs font-mono text-orange-700/80 dark:text-orange-300/80">m/z</span>
                </div>

                <div className="mt-1 text-[11px] font-mono tabular-nums text-slate-700 dark:text-slate-300 flex flex-wrap items-center gap-x-2.5">
                  {deltaVsTarget !== null ? (
                    <span className="text-emerald-900 dark:text-emerald-300 font-semibold">
                      Obs−Target: {deltaVsTarget >= 0 ? '+' : ''}
                      {deltaVsTarget.toFixed(4)}
                    </span>
                  ) : null}
                  {deltaVsSm !== null ? (
                    <span className="text-indigo-900 dark:text-indigo-300">
                      Obs−SM: {deltaVsSm >= 0 ? '+' : ''}
                      {deltaVsSm.toFixed(4)}
                    </span>
                  ) : deltaVsTarget === null ? (
                    <span className="text-orange-800/70 dark:text-orange-300/75">Enter observed m/z</span>
                  ) : null}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {contaminantAlerts.length > 0 && (
        <section
          id="contaminant-alert-bar"
          aria-label="Common LC-MS background and reagent alerts"
          className="rounded-2xl border border-amber-200/90 dark:border-amber-500/35 bg-amber-50/75 dark:bg-amber-950/35 px-5 py-3 flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-3"
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 pt-0.5 shrink-0">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>Reagent / Background Alert</span>
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            {contaminantAlerts.slice(0, 3).map((alert) => (
              <div
                key={`${alert.rule.id}_${alert.peakIndex}`}
                className="text-xs text-amber-950 dark:text-amber-100 flex flex-wrap items-baseline gap-x-2"
              >
                <span className="font-mono font-semibold tabular-nums">
                  {observedPeaks.length > 1 ? `P${alert.peakIndex + 1} ` : ''}
                  {alert.observedPeak.toFixed(2)} m/z
                </span>
                <span className="font-semibold">
                  → {alert.rule.name} {alert.rule.ionLabel}
                </span>
                <span className="font-mono text-[11px] text-amber-800 dark:text-amber-300 tabular-nums">
                  (calc {alert.rule.mz.toFixed(4)}, Δ {alert.deltaDa >= 0 ? '+' : ''}
                  {alert.deltaDa.toFixed(4)} Da · {alert.rule.mode})
                </span>
                <span className="text-amber-800/90 dark:text-amber-200/80">{alert.rule.note}</span>
              </div>
            ))}
          </div>
          {onOpenContaminantsTab && (
            <button
              type="button"
              id="open-contaminants-btn"
              onClick={onOpenContaminantsTab}
              className="self-start text-[11px] font-semibold text-amber-900 dark:text-amber-100 hover:text-amber-950 dark:hover:text-white bg-amber-100/90 dark:bg-amber-900/50 hover:bg-amber-200/80 dark:hover:bg-amber-900/80 border border-amber-300/80 dark:border-amber-500/40 px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer shrink-0"
            >
              View Background List ({contaminantAlerts.length}) →
            </button>
          )}
        </section>
      )}
    </div>
  );
};
