import React, { useState } from 'react';
import {
  CalculatedAdductRow,
  IonMode,
  ToleranceWindow,
  parseObservedPeaks,
  solveReverseDelta,
} from '../utils/lcmsEngine';

interface ReverseDeltaCardProps {
  expectedNeutralMass: number | null;
  targetMass: number | null;
  observedMzStr: string;
  extraObservedPeaks?: string[];
  tolerance: ToleranceWindow;
  activeTab: IonMode;
  rows: CalculatedAdductRow[];
}

export const ReverseDeltaCard: React.FC<ReverseDeltaCardProps> = ({
  expectedNeutralMass,
  targetMass,
  observedMzStr,
  extraObservedPeaks = [],
  tolerance,
  activeTab,
  rows,
}) => {
  const [selectedUnmatchedIdx, setSelectedUnmatchedIdx] = useState<number>(0);

  const referenceMass = targetMass ?? expectedNeutralMass;
  const referenceLabel = targetMass !== null ? 'Target Mass' : 'Starting Material Mass';
  const observedPeaks = parseObservedPeaks(observedMzStr, extraObservedPeaks);

  if (referenceMass === null || observedPeaks.length === 0) {
    return null;
  }

  // Find peaks that do NOT match any SM or Target adduct within tolerance
  const unmatchedPeaks = observedPeaks
    .map((pk, idx) => {
      const matched = rows.some(
        (r) =>
          (r.targetCalculatedMz !== null &&
            Math.abs(pk - r.targetCalculatedMz) <= tolerance + 1e-9) ||
          (r.calculatedMz !== null && Math.abs(pk - r.calculatedMz) <= tolerance + 1e-9)
      );
      return matched ? null : { idx, pk };
    })
    .filter((item): item is { idx: number; pk: number } => item !== null);

  if (unmatchedPeaks.length === 0) {
    return null;
  }

  const activeUnmatched =
    unmatchedPeaks[Math.min(selectedUnmatchedIdx, unmatchedPeaks.length - 1)];
  const reverseSolution = solveReverseDelta(
    referenceMass,
    String(activeUnmatched.pk),
    activeTab
  );

  if (!reverseSolution) {
    return null;
  }

  return (
    <section
      id="reverse-solver"
      aria-label="Reverse delta solver"
      className="surface-card rounded-2xl p-5 bg-gradient-to-b from-orange-50/55 to-white dark:from-orange-950/30 dark:to-slate-900 border-orange-200/90 dark:border-orange-500/35"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 mb-3.5 border-b border-orange-200/60 dark:border-orange-500/25">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Reverse Delta Solver — Unmatched {observedPeaks.length > 1 ? `Peak P${activeUnmatched.idx + 1}` : `${activeTab} Adduct`}
            </h2>
            {unmatchedPeaks.length > 1 && (
              <div className="inline-flex p-0.5 bg-orange-100/70 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-500/35 rounded-lg">
                {unmatchedPeaks.map((item, i) => (
                  <button
                    key={item.idx}
                    type="button"
                    onClick={() => setSelectedUnmatchedIdx(i)}
                    className={`px-2 py-0.5 text-[11px] font-mono rounded-md cursor-pointer transition-colors ${
                      i === Math.min(selectedUnmatchedIdx, unmatchedPeaks.length - 1)
                        ? 'bg-white dark:bg-slate-900 text-orange-950 dark:text-orange-200 font-semibold shadow-xs'
                        : 'text-orange-800 dark:text-orange-300 hover:text-orange-950 dark:hover:text-orange-100'
                    }`}
                  >
                    P{item.idx + 1}: {item.pk.toFixed(2)}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Comparing Observed {reverseSolution.observedMz.toFixed(4)} m/z against {referenceLabel}{' '}
            {referenceMass.toFixed(4)} Da
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
          <div className="bg-white dark:bg-slate-950/70 border border-orange-200/90 dark:border-orange-500/35 rounded-lg px-2.5 py-1">
            <span className="text-slate-500 dark:text-slate-400">Obs − M: </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {reverseSolution.deltaVsNeutral >= 0 ? '+' : ''}
              {reverseSolution.deltaVsNeutral.toFixed(4)} Da
            </span>
          </div>
          {activeTab === 'ESI+' ? (
            <div className="bg-white dark:bg-slate-950/70 border border-orange-200/90 dark:border-orange-500/35 rounded-lg px-2.5 py-1">
              <span className="text-slate-500 dark:text-slate-400">Obs − [M+H]⁺: </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {reverseSolution.deltaVsProtonated >= 0 ? '+' : ''}
                {reverseSolution.deltaVsProtonated.toFixed(4)} Da
              </span>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-950/70 border border-orange-200/90 dark:border-orange-500/35 rounded-lg px-2.5 py-1">
              <span className="text-slate-500 dark:text-slate-400">Obs − [M-H]⁻: </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {reverseSolution.deltaVsDeprotonated >= 0 ? '+' : ''}
                {reverseSolution.deltaVsDeprotonated.toFixed(4)} Da
              </span>
            </div>
          )}
        </div>
      </div>

      {reverseSolution.candidates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {reverseSolution.candidates.map((cand) => (
            <div
              key={cand.id}
              className="bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {cand.label}
                  </span>
                  <span className="font-mono text-xs font-semibold text-orange-700 dark:text-orange-300 whitespace-nowrap">
                    {cand.deltaDa >= 0 ? '+' : ''}
                    {cand.deltaDa.toFixed(2)} Da
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {cand.formulaChange} · vs {cand.reference} (err {cand.errorDa >= 0 ? '+' : ''}
                  {cand.errorDa.toFixed(3)} Da)
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cand.explanation}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-700 dark:text-slate-300">
          Delta ({reverseSolution.deltaVsNeutral >= 0 ? '+' : ''}
          {reverseSolution.deltaVsNeutral.toFixed(2)} Da vs {referenceLabel}) does not match a single common solvent reaction or small fragment loss within ±1.5 Da.
        </p>
      )}
    </section>
  );
};
