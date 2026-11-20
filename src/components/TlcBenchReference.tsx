import React, { useMemo, useState } from 'react';
import { TLC_STAINS } from '../utils/benchReferenceData';
import { RotateCcw, Search, X } from 'lucide-react';

const STAIN_GROUP_FILTERS = [
  'All',
  'General / Universal',
  'Amines / Boc-Amines',
  'Alcohols / Phenols',
  'Alkenes / Alkynes',
  'Aldehydes / Ketones',
  'Carboxylic Acids',
  'Aromatic / Conjugated',
];

export const TlcBenchReference: React.FC = () => {
  // Interactive TLC Rf -> Flash Gradient Planner state
  const [targetRf, setTargetRf] = useState<string>('0.25');
  const [impurityRf, setImpurityRf] = useState<string>('0.42');
  const [currentPctB, setCurrentPctB] = useState<string>('30');

  // TLC Stains filter
  const [stainGroup, setStainGroup] = useState<string>('All');
  const [stainSearch, setStainSearch] = useState<string>('');

  const flashPlan = useMemo(() => {
    const rfProd = Math.min(0.95, Math.max(0.02, parseFloat(targetRf) || 0.25));
    const parsedImp = parseFloat(impurityRf);
    const rfImp =
      !Number.isNaN(parsedImp) && parsedImp > 0.01 && parsedImp < 0.99 ? parsedImp : null;
    const pctB = Math.min(100, Math.max(0, parseFloat(currentPctB) || 0));

    const prodCv = 1 / rfProd;
    const impCv = rfImp !== null ? 1 / rfImp : null;
    const deltaCv = impCv !== null ? Math.abs(prodCv - impCv) : null;

    // Empirical flash gradient recommendation targeting Rf ~ 0.25-0.30 mid-gradient
    let startPct = Math.max(0, Math.round((pctB * 0.35) / 5) * 5);
    let endPct = Math.min(100, Math.round((pctB * 1.45) / 5) * 5);

    if (rfProd < 0.15) {
      // Polar spot: need stronger eluent
      startPct = Math.max(5, Math.round((pctB * 0.6) / 5) * 5);
      endPct = Math.min(100, Math.max(startPct + 25, Math.round((pctB * 1.9) / 5) * 5));
    } else if (rfProd > 0.45) {
      // Fast running spot: start softer so product doesn't crash off at front
      startPct = 0;
      endPct = Math.max(10, Math.round((pctB * 0.85) / 5) * 5);
    }

    if (endPct <= startPct) {
      endPct = Math.min(100, startPct + 20);
    }

    let separationAssessment = 'Single-spot target (standard gradient)';
    let gradientCv = 10;
    if (deltaCv !== null) {
      if (deltaCv >= 2.0) {
        separationAssessment = `Easy separation (ΔCV = ${deltaCv.toFixed(1)} CV)`;
        gradientCv = 8;
      } else if (deltaCv >= 0.9) {
        separationAssessment = `Moderate separation (ΔCV = ${deltaCv.toFixed(1)} CV — use shallow ramp)`;
        gradientCv = 12;
      } else {
        separationAssessment = `Tight separation (ΔCV = ${deltaCv.toFixed(1)} CV — consider isocratic hold at ${Math.max(5, Math.round(pctB * 0.75))}% or finer silica)`;
        gradientCv = 16;
      }
    }

    return {
      rfProd,
      prodCv,
      impCv,
      deltaCv,
      startPct,
      endPct,
      gradientCv,
      separationAssessment,
    };
  }, [targetRf, impurityRf, currentPctB]);

  const filteredStains = useMemo(() => {
    const q = stainSearch.trim().toLowerCase();
    return TLC_STAINS.filter((st) => {
      if (stainGroup !== 'All' && !st.groups.includes(stainGroup)) return false;
      if (!q) return true;
      return (
        st.name.toLowerCase().includes(q) ||
        st.selectivity.toLowerCase().includes(q) ||
        st.spotAppearance.toLowerCase().includes(q) ||
        st.notes.toLowerCase().includes(q)
      );
    });
  }, [stainGroup, stainSearch]);

  return (
    <div className="space-y-4">
      {/* 1. Interactive TLC Rf -> Flash Column Gradient Planner */}
      <section
        aria-label="TLC to Flash Column Gradient Planner"
        className="surface-card rounded-2xl p-4 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              TLC R<sub>f</sub> → Flash Silica Gradient Planner
            </h2>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Estimate column volumes (CV ≈ 1 / R<sub>f</sub>) &amp; automated Biotage / CombiFlash slope
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setTargetRf('0.25');
              setImpurityRf('0.42');
              setCurrentPctB('30');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Inputs (5 cols) */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="tlc-rf-prod"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Product R<sub>f</sub>
              </label>
              <input
                id="tlc-rf-prod"
                type="number"
                step="0.01"
                min="0.02"
                max="0.95"
                value={targetRf}
                onChange={(e) => setTargetRf(e.target.value)}
                className="w-full h-9 px-3 font-mono text-sm font-semibold bg-indigo-50/40 dark:bg-indigo-950/35 border border-indigo-200/90 dark:border-indigo-500/35 rounded-lg text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="tlc-rf-imp"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Closest Impurity R<sub>f</sub>
              </label>
              <input
                id="tlc-rf-imp"
                type="number"
                step="0.01"
                min="0.02"
                max="0.95"
                value={impurityRf}
                onChange={(e) => setImpurityRf(e.target.value)}
                placeholder="Optional"
                className="w-full h-9 px-3 font-mono text-sm font-semibold bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="tlc-pct-b"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Current TLC % Solvent B
              </label>
              <input
                id="tlc-pct-b"
                type="number"
                step="5"
                min="0"
                max="100"
                value={currentPctB}
                onChange={(e) => setCurrentPctB(e.target.value)}
                className="w-full h-9 px-3 font-mono text-sm font-semibold bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:border-indigo-500"
              />
            </div>

          </div>

          {/* Calculated Flash Column Output (7 cols) */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Product Elution
                </div>
                <div className="text-lg font-mono font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                  {flashPlan.prodCv.toFixed(1)} <span className="text-xs font-normal">CV</span>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Impurity Elution
                </div>
                <div className="text-lg font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                  {flashPlan.impCv !== null ? (
                    <>
                      {flashPlan.impCv.toFixed(1)} <span className="text-xs font-normal">CV</span>
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Resolution (ΔCV)
                </div>
                <div
                  className={`text-lg font-mono font-bold tabular-nums ${
                    flashPlan.deltaCv === null
                      ? 'text-slate-400'
                      : flashPlan.deltaCv >= 1.5
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : flashPlan.deltaCv >= 0.8
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {flashPlan.deltaCv !== null ? (
                    <>
                      {flashPlan.deltaCv.toFixed(1)} <span className="text-xs font-normal">CV</span>
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Recommended Ramp
                </div>
                <div className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {flashPlan.startPct}→{flashPlan.endPct}%
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1 text-xs">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Suggested Program: Equilibrate 3 CV ({flashPlan.startPct}% B) · Ramp{' '}
                {flashPlan.startPct}% → {flashPlan.endPct}% B over {flashPlan.gradientCv} CV · Hold{' '}
                {flashPlan.endPct}% B for 3 CV
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                {flashPlan.separationAssessment}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TLC Stains & Functional Group Finder */}
      <section
        aria-label="TLC Stain Finder"
        className="surface-card rounded-2xl p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              TLC Stains &amp; Dip Recipes
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter by functional group to pick the fastest stain for non-UV or closely running spots
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={stainSearch}
              onChange={(e) => setStainSearch(e.target.value)}
              placeholder="Search stain or functional group..."
              className="w-full h-8 pl-8 pr-7 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
            {stainSearch && (
              <button
                type="button"
                onClick={() => setStainSearch('')}
                aria-label="Clear stain search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {STAIN_GROUP_FILTERS.map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setStainGroup(grp)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                stainGroup === grp
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              {grp}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {filteredStains.map((st) => (
            <div
              key={st.id}
              className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 space-y-1.5 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-slate-100">{st.name}</span>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  Heat: {st.heating}
                </span>
              </div>
              <div className="text-slate-700 dark:text-slate-200">
                <strong className="font-semibold">Visualizes:</strong> {st.selectivity}
              </div>
              <div className="text-indigo-700 dark:text-indigo-300">
                <strong className="font-semibold">Spot color:</strong> {st.spotAppearance}
              </div>
              <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 rounded border border-slate-200/60 dark:border-slate-700/60">
                {st.recipe}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{st.notes}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
