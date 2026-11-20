import React, { useMemo, useState } from 'react';
import {
  DEUTERATED_SOLVENTS,
  DeuteratedSolventMeta,
  NMR_IMPURITY_DATABASE,
  NmrCompoundMatchResult,
  NmrImpurityCompound,
  NmrNucleus,
  NmrSignalEntry,
  NmrSolventId,
  parseNmrPeakQueries,
  searchNmrImpurities,
} from '../utils/nmrEngine';
import { normalizeDecimalString } from '../utils/lcmsEngine';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Plus,
  RotateCcw,
  Search,
  X,
  ZoomIn,
} from 'lucide-react';

export interface NmrWorkbenchState {
  nucleus: NmrNucleus;
  solvent: NmrSolventId;
  primaryShift: string;
  extraShifts: string[];
  tolerance: number;
  multFilter: string;
  includeLabChemicals?: boolean;
  selectedCompoundId: string | null;
  showSolventOverlay: boolean;
  zoomMode: 'full' | 'compound' | 'multiplet';
  tableSearch: string;
  categoryFilter: string;
}

export const DEFAULT_NMR_STATE: NmrWorkbenchState = {
  nucleus: '1H',
  solvent: 'CDCl3',
  primaryShift: '1.26',
  extraShifts: [],
  tolerance: 0.05,
  multFilter: 'ALL',
  includeLabChemicals: true,
  selectedCompoundId: 'ethyl_acetate',
  showSolventOverlay: true,
  zoomMode: 'full',
  tableSearch: '',
  categoryFilter: 'ALL',
};

interface NmrAnalyzerProps {
  state: NmrWorkbenchState;
  theme: 'light' | 'dark';
  onChange: (patch: Partial<NmrWorkbenchState>) => void;
  onReset: () => void;
}

function formatShift(sig: NmrSignalEntry): string {
  if (sig.note) return sig.note.replace(' ppm', '');
  return sig.shift.toFixed(2);
}

function formatMultAndJ(sig: NmrSignalEntry): string {
  const jPart =
    sig.jHz && sig.jHz.length > 0
      ? `, J = ${sig.jHz.map((j) => j.toFixed(1).replace(/\.0$/, '')).join(', ')} Hz`
      : '';
  return `${sig.mult}${jPart}`;
}

/**
 * Generates sharp multiplet sticks with adaptive visual splitting so multiplets (d, t, q, sept, m)
 * remain clearly resolved in Full Scale, Auto-Fit, and Multiplet zoom views.
 */
function buildAdaptiveMultipletSticks(
  sig: NmrSignalEntry,
  nucleus: NmrNucleus,
  ppmSpan: number
): Array<{ ppm: number; intensity: number }> {
  const center = sig.shift;
  if (nucleus === '13C') {
    return [{ ppm: center, intensity: 1.0 }];
  }

  const protons = Math.max(0.6, sig.protons ?? 1);
  const jHz = sig.jHz && sig.jHz.length > 0 ? sig.jHz[0] : 7.0;
  // Physical splitting at 400 MHz is jHz / 400 (~0.018 ppm).
  // In wide windows (e.g. Full Scale ~11 ppm), enforce a minimum visual line spacing (~0.0062 * ppmSpan)
  // so doublets, triplets, and quartets are visually distinct on the full-width spectrum.
  const dPpm = Math.max(jHz / 400, ppmSpan * 0.0062);
  const m = sig.mult.trim().toLowerCase();

  let ratios: number[] = [1];
  if (m === 's' || m === 'br s') {
    ratios = [1];
  } else if (m === 'd') {
    ratios = [1, 1];
  } else if (m === 't' || m === 'vt') {
    ratios = [1, 2, 1];
  } else if (m === 'q') {
    ratios = [1, 3, 3, 1];
  } else if (m === 'p' || m === 'quint' || m === 'quin') {
    ratios = [1, 4, 6, 4, 1];
  } else if (m === 'sext') {
    ratios = [1, 5, 10, 10, 5, 1];
  } else if (m === 'sept') {
    ratios = [1, 6, 15, 20, 15, 6, 1];
  } else if (m === 'nonet') {
    ratios = [1, 8, 28, 56, 70, 56, 28, 8, 1];
  } else if (m === 'dd' || m === 'td' || m === 'dt') {
    ratios = [1, 1.2, 1.2, 1];
  } else {
    ratios = [0.35, 0.78, 1.0, 0.78, 0.35];
  }

  const maxRatio = Math.max(...ratios);
  const n = ratios.length;
  // Scale overall multiplet height gently by proton count so 3H is taller than 2H/1H without dwarfing quartets
  const peakScale = 0.55 + Math.pow(protons, 0.65) * 0.38;
  const sticks: Array<{ ppm: number; intensity: number }> = [];

  for (let i = 0; i < n; i++) {
    const offsetSteps = i - (n - 1) / 2;
    const ppm = center + offsetSteps * dPpm;
    const intensity = peakScale * (ratios[i] / maxRatio);
    sticks.push({ ppm, intensity });
  }

  return sticks;
}

export const NmrAnalyzer: React.FC<NmrAnalyzerProps> = ({
  state,
  theme,
  onChange,
  onReset,
}) => {
  const [activePeakIdx, setActivePeakIdx] = useState<number>(0);
  const [expandedCandidateIds, setExpandedCandidateIds] = useState<string[]>([]);
  const [expandAllCandidates, setExpandAllCandidates] = useState<boolean>(false);

  const extraShifts = state.extraShifts ?? [];
  const totalSlots = 1 + extraShifts.length;
  const safeIdx = Math.min(activePeakIdx, totalSlots - 1);

  const activeShiftStr =
    safeIdx === 0 ? state.primaryShift : extraShifts[safeIdx - 1] ?? '';

  const currentSolventMeta: DeuteratedSolventMeta = useMemo(
    () => DEUTERATED_SOLVENTS.find((s) => s.id === state.solvent) ?? DEUTERATED_SOLVENTS[0],
    [state.solvent]
  );

  const queriedPeaks = useMemo(
    () => parseNmrPeakQueries(state.primaryShift, extraShifts),
    [state.primaryShift, extraShifts]
  );

  const includeLabChemicals = state.includeLabChemicals ?? true;

  const matchResults = useMemo(
    () =>
      searchNmrImpurities(
        state.solvent,
        state.nucleus,
        queriedPeaks,
        state.tolerance,
        state.multFilter,
        includeLabChemicals
      ),
    [
      state.solvent,
      state.nucleus,
      queriedPeaks,
      state.tolerance,
      state.multFilter,
      includeLabChemicals,
    ]
  );

  // Determine which compound is currently displayed in the Simulated Spectrum
  const activeSimulatedCompound: {
    compound: NmrImpurityCompound;
    signals: NmrSignalEntry[];
    matchResult: NmrCompoundMatchResult | null;
  } | null = useMemo(() => {
    if (state.selectedCompoundId) {
      const matched = matchResults.find((r) => r.compound.id === state.selectedCompoundId);
      if (matched) {
        return {
          compound: matched.compound,
          signals: matched.allSignals,
          matchResult: matched,
        };
      }
      const fromDb = NMR_IMPURITY_DATABASE.find((c) => c.id === state.selectedCompoundId);
      if (fromDb) {
        const sigs =
          state.nucleus === '1H'
            ? fromDb.shifts1H[state.solvent]
            : fromDb.shifts13C[state.solvent];
        if (sigs && sigs.length > 0) {
          return {
            compound: fromDb,
            signals: sigs,
            matchResult: null,
          };
        }
      }
    }
    if (matchResults.length > 0) {
      return {
        compound: matchResults[0].compound,
        signals: matchResults[0].allSignals,
        matchResult: matchResults[0],
      };
    }
    const fallback = NMR_IMPURITY_DATABASE.find((c) => c.id === 'ethyl_acetate');
    if (fallback) {
      const sigs =
        state.nucleus === '1H'
          ? fallback.shifts1H[state.solvent]
          : fallback.shifts13C[state.solvent];
      if (sigs && sigs.length > 0) {
        return { compound: fallback, signals: sigs, matchResult: null };
      }
    }
    return null;
  }, [state.selectedCompoundId, matchResults, state.nucleus, state.solvent]);

  const handleNucleusSwitch = (nextNucleus: NmrNucleus) => {
    if (nextNucleus === state.nucleus) return;
    const defaultTol = nextNucleus === '1H' ? 0.05 : 0.5;
    const defaultShift =
      nextNucleus === '1H'
        ? state.primaryShift && Number(state.primaryShift) <= 15
          ? state.primaryShift
          : '1.26'
        : state.primaryShift && Number(state.primaryShift) > 15
        ? state.primaryShift
        : '60.49';
    onChange({
      nucleus: nextNucleus,
      tolerance: defaultTol,
      primaryShift: defaultShift,
      extraShifts: [],
      multFilter: 'ALL',
      zoomMode: 'full',
    });
    setActivePeakIdx(0);
  };

  const updateActiveShiftValue = (rawVal: string) => {
    if (safeIdx === 0 && /[;\s/]/.test(rawVal.trim())) {
      const tokens = rawVal
        .split(/[;\s/]+/)
        .map((t) => normalizeDecimalString(t, true))
        .filter(Boolean);
      if (tokens.length > 1) {
        onChange({
          primaryShift: tokens[0],
          extraShifts: tokens.slice(1, 4),
          selectedCompoundId: null,
        });
        return;
      }
    }
    const clean = normalizeDecimalString(rawVal, true);
    if (safeIdx === 0) {
      onChange({ primaryShift: clean, selectedCompoundId: null });
    } else {
      const next = [...extraShifts];
      next[safeIdx - 1] = clean;
      onChange({ extraShifts: next, selectedCompoundId: null });
    }
  };

  const handleAddShiftSlot = () => {
    if (totalSlots >= 4) return;
    const next = [...extraShifts, ''];
    onChange({ extraShifts: next });
    setActivePeakIdx(next.length);
    setTimeout(() => {
      document.getElementById('nmr-shift-input')?.focus();
    }, 0);
  };

  const handleRemoveShiftSlot = (slotIdx: number) => {
    if (slotIdx === 0) {
      if (extraShifts.length === 0) {
        onChange({ primaryShift: '', selectedCompoundId: null });
      } else {
        onChange({
          primaryShift: extraShifts[0],
          extraShifts: extraShifts.slice(1),
          selectedCompoundId: null,
        });
      }
      setActivePeakIdx(0);
      return;
    }
    const next = extraShifts.filter((_, i) => i !== slotIdx - 1);
    onChange({ extraShifts: next, selectedCompoundId: null });
    setActivePeakIdx(Math.min(safeIdx, next.length));
  };

  // Master reference table filtered list for current solvent
  const referenceCompounds = useMemo(() => {
    const q = state.tableSearch.trim().toLowerCase();
    return NMR_IMPURITY_DATABASE.map((comp) => {
      const signals =
        state.nucleus === '1H'
          ? comp.shifts1H[state.solvent]
          : comp.shifts13C[state.solvent];
      return { comp, signals: signals ?? [] };
    }).filter(({ comp, signals }) => {
      if (signals.length === 0) return false;
      if (state.categoryFilter !== 'ALL' && comp.category !== state.categoryFilter) {
        return false;
      }
      if (!q) return true;
      const inName =
        comp.name.toLowerCase().includes(q) ||
        comp.formula.toLowerCase().includes(q) ||
        comp.category.toLowerCase().includes(q);
      const inShifts = signals.some(
        (s) =>
          s.shift.toFixed(2).includes(q) ||
          s.assignment.toLowerCase().includes(q)
      );
      return inName || inShifts;
    });
  }, [state.nucleus, state.solvent, state.tableSearch, state.categoryFilter]);

  // SVG Spectrum Simulation math (Full-Width, Sharp Multiplet Resolution)
  const spectrumPlot = useMemo(() => {
    if (!activeSimulatedCompound) return null;
    const { compound, signals, matchResult } = activeSimulatedCompound;
    const is1H = state.nucleus === '1H';

    // Determine ppm domain [ppmMax (left) -> ppmMin (right)]
    let ppmMin = is1H ? -0.4 : -8;
    let ppmMax = is1H ? 10.5 : 220;

    const allCompoundShifts = signals.map((s) => s.shift);
    const matchedSignalShifts =
      matchResult && matchResult.matchedSignals.length > 0
        ? matchResult.matchedSignals.map((m) => m.signal.shift)
        : [];

    if (state.zoomMode === 'multiplet' && matchedSignalShifts.length > 0) {
      const center = matchedSignalShifts[0];
      const halfWin = is1H ? 0.22 : 4.0;
      ppmMin = center - halfWin;
      ppmMax = center + halfWin;
    } else if (state.zoomMode === 'compound' && allCompoundShifts.length > 0) {
      const minS = Math.min(...allCompoundShifts);
      const maxS = Math.max(...allCompoundShifts);
      const span = Math.max(is1H ? 1.2 : 15, maxS - minS);
      const pad = span * 0.2;
      ppmMin = Math.max(is1H ? -1.0 : -15, minS - pad);
      ppmMax = Math.min(is1H ? 13.0 : 230, maxS + pad);
    } else {
      if (allCompoundShifts.length > 0) {
        const minS = Math.min(...allCompoundShifts);
        const maxS = Math.max(...allCompoundShifts);
        if (minS < ppmMin + 0.2) ppmMin = Math.floor(minS - 0.5);
        if (maxS > ppmMax - 0.3) ppmMax = Math.ceil(maxS + 0.6);
      }
    }

    const ppmSpan = Math.max(0.1, ppmMax - ppmMin);
    const width = 1200;
    const height = 260;
    const padLeft = 38;
    const padRight = 38;
    const baselineY = 206;
    const maxPeakHeight = 148;
    const plotWidth = width - padLeft - padRight;

    const ppmToX = (ppm: number) =>
      padLeft + ((ppmMax - ppm) / ppmSpan) * plotWidth;

    const matchedSignalSet = new Set(
      (matchResult?.matchedSignals ?? []).map((m) => m.signal)
    );

    const signalGroups = signals.map((sig) => {
      const isMatched =
        matchedSignalSet.has(sig) ||
        queriedPeaks.some((q) => Math.abs(q - sig.shift) <= state.tolerance);
      const sticks = buildAdaptiveMultipletSticks(sig, state.nucleus, ppmSpan);
      return {
        sig,
        isMatched,
        sticks,
      };
    });

    const refGroups: Array<{
      label: string;
      shift: number;
      kind: 'residual' | 'water';
      sticks: Array<{ ppm: number; intensity: number }>;
    }> = [];

    if (state.showSolventOverlay && !matchResult?.isResidualSolventPeak) {
      if (is1H) {
        for (const r of currentSolventMeta.residual1H) {
          refGroups.push({
            label: `${currentSolventMeta.label} (${r.shift.toFixed(2)})`,
            shift: r.shift,
            kind: 'residual',
            sticks: buildAdaptiveMultipletSticks(
              {
                assignment: r.label,
                mult: r.mult,
                jHz: r.jHz ? [r.jHz] : undefined,
                protons: 0.65,
                shift: r.shift,
              },
              '1H',
              ppmSpan
            ).map((s) => ({ ...s, intensity: s.intensity * 0.52 })),
          });
        }
        if (currentSolventMeta.water1H !== null && compound.id !== 'water') {
          refGroups.push({
            label: `H₂O (${currentSolventMeta.water1H.toFixed(2)})`,
            shift: currentSolventMeta.water1H,
            kind: 'water',
            sticks: [
              {
                ppm: currentSolventMeta.water1H,
                intensity: 0.42,
              },
            ],
          });
        }
      } else {
        for (const r of currentSolventMeta.residual13C) {
          refGroups.push({
            label: `${currentSolventMeta.label} (${r.shift.toFixed(1)})`,
            shift: r.shift,
            kind: 'residual',
            sticks: [{ ppm: r.shift, intensity: 0.55 }],
          });
        }
      }
    }

    let maxIntensity = 0.85;
    for (const g of signalGroups) {
      for (const st of g.sticks) {
        if (st.intensity > maxIntensity) maxIntensity = st.intensity;
      }
    }
    for (const rg of refGroups) {
      for (const st of rg.sticks) {
        if (st.intensity > maxIntensity) maxIntensity = st.intensity;
      }
    }

    // Razor-sharp Lorentzian HWHM: crisp resolved 1H multiplets and needle-thin 13C{1H} lines
    const gammaPpm = is1H
      ? state.zoomMode === 'multiplet'
        ? ppmSpan / 1800
        : ppmSpan / 2400
      : state.zoomMode === 'multiplet'
      ? ppmSpan / 3200
      : ppmSpan / 5000;

    // Stick-anchored sampling ensures every multiplet line hits its exact apex and sharp trough
    const sampleOffsets = [
      -9, -5.5, -3.2, -1.8, -1.0, -0.5, -0.2, 0, 0.2, 0.5, 1.0, 1.8, 3.2, 5.5, 9,
    ];

    const buildSharpLorentzianPath = (
      sticks: Array<{ ppm: number; intensity: number }>
    ): { pathD: string; areaD: string; peakTopY: number; centerX: number } => {
      const centerPpm =
        sticks.reduce((acc, s) => acc + s.ppm, 0) / Math.max(1, sticks.length);

      const sampleSet: number[] = [];
      for (const st of sticks) {
        for (const mult of sampleOffsets) {
          const p = st.ppm + mult * gammaPpm;
          if (p >= ppmMin && p <= ppmMax) {
            sampleSet.push(p);
          }
        }
      }
      // Sort descending (left to right in NMR)
      sampleSet.sort((a, b) => b - a);

      // Deduplicate very close sample points
      const uniquePpms: number[] = [];
      for (const p of sampleSet) {
        if (
          uniquePpms.length === 0 ||
          Math.abs(uniquePpms[uniquePpms.length - 1] - p) > gammaPpm * 0.06
        ) {
          uniquePpms.push(p);
        }
      }

      if (uniquePpms.length === 0) {
        const cx = ppmToX(centerPpm);
        return {
          pathD: `M ${cx} ${baselineY} L ${cx} ${baselineY}`,
          areaD: `M ${cx} ${baselineY} Z`,
          peakTopY: baselineY,
          centerX: cx,
        };
      }

      const pts: Array<{ x: number; y: number }> = [];
      let peakTopY = baselineY;

      // Anchor start at baseline
      pts.push({ x: ppmToX(uniquePpms[0]), y: baselineY });

      for (const p of uniquePpms) {
        let val = 0;
        for (const st of sticks) {
          const d = p - st.ppm;
          val += st.intensity * ((gammaPpm * gammaPpm) / (d * d + gammaPpm * gammaPpm));
        }
        const normH = Math.min(1.04, val / maxIntensity) * maxPeakHeight;
        const x = ppmToX(p);
        const y = baselineY - normH;
        if (y < peakTopY) peakTopY = y;
        pts.push({ x, y });
      }

      // Anchor end at baseline
      pts.push({ x: ppmToX(uniquePpms[uniquePpms.length - 1]), y: baselineY });

      const lineParts = pts.map(
        (pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(2)} ${pt.y.toFixed(1)}`
      );
      const pathD = lineParts.join(' ');
      const areaD = `${pathD} Z`;

      return {
        pathD,
        areaD,
        peakTopY,
        centerX: ppmToX(centerPpm),
      };
    };

    const renderedSignals = signalGroups
      .filter(
        (g) => g.sig.shift >= ppmMin - ppmSpan * 0.05 && g.sig.shift <= ppmMax + ppmSpan * 0.05
      )
      .map((g) => ({
        ...g,
        curve: buildSharpLorentzianPath(g.sticks),
      }));

    const renderedRefs = refGroups
      .filter((r) => r.shift >= ppmMin && r.shift <= ppmMax)
      .map((r) => ({
        ...r,
        curve: buildSharpLorentzianPath(r.sticks),
      }));

    const rawStep =
      ppmSpan <= 0.8
        ? 0.05
        : ppmSpan <= 2.5
        ? 0.2
        : ppmSpan <= 6
        ? 0.5
        : ppmSpan <= 16
        ? 1
        : ppmSpan <= 60
        ? 5
        : 20;
    const ticks: number[] = [];
    const firstTick = Math.ceil(ppmMin / rawStep) * rawStep;
    for (let t = firstTick; t <= ppmMax + 1e-6; t += rawStep) {
      ticks.push(Number(t.toFixed(2)));
    }

    return {
      compound,
      signals,
      matchResult,
      width,
      height,
      padLeft,
      padRight,
      baselineY,
      ppmMin,
      ppmMax,
      ppmToX,
      renderedSignals,
      renderedRefs,
      ticks,
      rawStep,
    };
  }, [
    activeSimulatedCompound,
    state.nucleus,
    state.zoomMode,
    state.showSolventOverlay,
    state.tolerance,
    currentSolventMeta,
    queriedPeaks,
  ]);

  const tolerancePresets =
    state.nucleus === '1H'
      ? [
          { val: 0.03, label: '±0.03' },
          { val: 0.05, label: '±0.05 ppm' },
          { val: 0.1, label: '±0.10' },
        ]
      : [
          { val: 0.3, label: '±0.3' },
          { val: 0.5, label: '±0.5 ppm' },
          { val: 1.0, label: '±1.0' },
        ];

  return (
    <div className="space-y-3.5">
      {/* 1. Compact NMR Residual Solvent & Impurity Finder Control Card */}
      <section
        aria-label="NMR solvent and peak search controls"
        className="surface-card rounded-2xl p-4"
      >
        {/* Compact Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              NMR Residual Solvent &amp; Impurity Finder
            </h2>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Gottlieb &amp; Fulmer (2010) · Babij CHEM21 (2016)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="NMR Nucleus selection"
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700"
            >
              <button
                type="button"
                onClick={() => handleNucleusSwitch('1H')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                  state.nucleus === '1H'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                ¹H NMR
              </button>
              <button
                type="button"
                onClick={() => handleNucleusSwitch('13C')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                  state.nucleus === '13C'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                ¹³C NMR
              </button>
            </div>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Main Compact Controls Row: Left = Solvents, Right = Peak Input */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left 7 cols: Deuterated Solvent Selector */}
          <div className="lg:col-span-7 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                  1. Deuterated Solvent
                </span>
                <span className="text-[11px] font-mono text-teal-800 dark:text-teal-300 bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200/70 dark:border-teal-800/60 px-2 py-0.5 rounded-md">
                  {currentSolventMeta.label}:{' '}
                  {state.nucleus === '1H' ? (
                    <>
                      Res {currentSolventMeta.residual1H.map((r) => r.shift.toFixed(2)).join(', ')}{' '}
                      ppm
                      {currentSolventMeta.water1H !== null
                        ? ` · H₂O ${currentSolventMeta.water1H.toFixed(2)}`
                        : ''}
                    </>
                  ) : currentSolventMeta.residual13C.length > 0 ? (
                    `Res ${currentSolventMeta.residual13C.map((r) => r.shift.toFixed(1)).join(', ')} ppm`
                  ) : (
                    'No ¹³C signal'
                  )}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {DEUTERATED_SOLVENTS.map((solv) => {
                const active = state.solvent === solv.id;
                return (
                  <button
                    key={solv.id}
                    type="button"
                    onClick={() => onChange({ solvent: solv.id })}
                    className={`flex flex-col items-start px-2.5 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                        : 'bg-slate-50/70 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 border-slate-200/90 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-xs font-bold tracking-tight whitespace-nowrap">
                      {solv.label}
                    </span>
                    <span
                      className={`text-[10px] font-mono tabular-nums truncate w-full ${
                        active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {state.nucleus === '1H'
                        ? `δ ${solv.residual1H.map((r) => r.shift.toFixed(2)).join(', ')}`
                        : solv.residual13C.length > 0
                        ? `δ ${solv.residual13C.map((r) => r.shift.toFixed(1)).join(', ')}`
                        : '—'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 cols: Observed Shift (ppm) Input (No Slider) */}
          <div className="lg:col-span-5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="nmr-shift-input"
                className="text-xs font-semibold text-orange-800 dark:text-orange-300 whitespace-nowrap"
              >
                2. Observed {state.nucleus} Peak Shift (δ, ppm)
                {totalSlots > 1 ? ` · Peak ${safeIdx + 1}/${totalSlots}` : ''}
              </label>

              {totalSlots < 4 && (
                <button
                  type="button"
                  onClick={handleAddShiftSlot}
                  title="Add another observed NMR chemical shift (up to 4)"
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-orange-600 text-white hover:bg-orange-700 shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                  <span>Add peak</span>
                </button>
              )}
            </div>

            <div className="relative">
              <input
                id="nmr-shift-input"
                type="text"
                inputMode="decimal"
                value={activeShiftStr}
                onChange={(e) => updateActiveShiftValue(e.target.value)}
                placeholder={
                  state.nucleus === '1H'
                    ? 'e.g. 1.26 (or paste 4.12 2.05 1.26)...'
                    : 'e.g. 60.49 (or paste 171.36 60.49 21.04)...'
                }
                className="w-full h-9 pl-3 pr-8 font-mono text-sm font-semibold text-orange-950 dark:text-orange-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-orange-50/35 dark:bg-orange-950/35 border border-orange-200/90 dark:border-orange-500/35 rounded-lg focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-3 focus:ring-orange-500/15 focus:border-orange-500 dark:focus:border-orange-400 transition-all tabular-nums"
              />
              {activeShiftStr && (
                <button
                  type="button"
                  onClick={() => updateActiveShiftValue('')}
                  aria-label="Clear peak shift"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Multi-peak slot chips */}
            {totalSlots > 1 && (
              <div className="flex flex-wrap items-center gap-1">
                {Array.from({ length: totalSlots }).map((_, idx) => {
                  const val = idx === 0 ? state.primaryShift : extraShifts[idx - 1] ?? '';
                  const isCurrent = idx === safeIdx;
                  return (
                    <div
                      key={idx}
                      className={`inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md text-[11px] font-mono border transition-colors ${
                        isCurrent
                          ? 'bg-orange-100/90 dark:bg-orange-950/80 border-orange-400 dark:border-orange-500 text-orange-950 dark:text-orange-200 font-semibold'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActivePeakIdx(idx)}
                        className="cursor-pointer"
                      >
                        P{idx + 1}: {val ? `${val}` : '…'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveShiftSlot(idx)}
                        aria-label={`Remove peak ${idx + 1}`}
                        className="p-0.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Compact Quick Example Presets */}
            <div className="flex flex-wrap items-center gap-1 pt-0.5">
              <span className="text-[10px] text-slate-400 dark:text-slate-500">Examples:</span>
              {state.nucleus === '1H' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({
                        solvent: 'CDCl3',
                        primaryShift: '1.26',
                        extraShifts: [],
                        selectedCompoundId: 'ethyl_acetate',
                      });
                      setActivePeakIdx(0);
                    }}
                    className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-700 transition-colors cursor-pointer"
                  >
                    EtOAc (1.26)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({
                        solvent: 'CDCl3',
                        primaryShift: '3.76',
                        extraShifts: ['1.85'],
                        selectedCompoundId: 'thf',
                      });
                      setActivePeakIdx(0);
                    }}
                    className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-700 transition-colors cursor-pointer"
                  >
                    THF (3.76+1.85)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({
                        solvent: 'DMSO-d6',
                        primaryShift: '7.95',
                        extraShifts: ['2.89', '2.73'],
                        selectedCompoundId: 'dmf',
                      });
                      setActivePeakIdx(0);
                    }}
                    className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-700 transition-colors cursor-pointer"
                  >
                    DMF (DMSO)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({
                        solvent: 'DMSO-d6',
                        primaryShift: '2.75',
                        extraShifts: ['2.65'],
                        includeLabChemicals: true,
                        selectedCompoundId: 'citric_acid',
                      });
                      setActivePeakIdx(0);
                    }}
                    className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-700 transition-colors cursor-pointer"
                  >
                    Citric acid (DMSO)
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({
                        solvent: 'CDCl3',
                        primaryShift: '60.49',
                        extraShifts: ['171.36'],
                        selectedCompoundId: 'ethyl_acetate',
                      });
                      setActivePeakIdx(0);
                    }}
                    className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-700 transition-colors cursor-pointer"
                  >
                    EtOAc (60.5, 171.4)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({
                        solvent: 'DMSO-d6',
                        primaryShift: '43.0',
                        extraShifts: ['72.3'],
                        includeLabChemicals: true,
                        selectedCompoundId: 'citric_acid',
                      });
                      setActivePeakIdx(0);
                    }}
                    className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-700 transition-colors cursor-pointer"
                  >
                    Citric acid (43.0, 72.3)
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Compact Bottom Filter Bar: Tolerance, Multiplicity & Legend */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-slate-500 dark:text-slate-400">Tolerance:</span>
              <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                {tolerancePresets.map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => onChange({ tolerance: preset.val })}
                    className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-all cursor-pointer whitespace-nowrap ${
                      Math.abs(state.tolerance - preset.val) < 1e-4
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {state.nucleus === '1H' && (
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-slate-500 dark:text-slate-400">Multiplicity:</span>
                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                  {[
                    { id: 'ALL', label: 'Any' },
                    { id: 's', label: 's' },
                    { id: 'd', label: 'd' },
                    { id: 't', label: 't' },
                    { id: 'q', label: 'q' },
                    { id: 'm', label: 'sept/m' },
                  ].map((mOpt) => (
                    <button
                      key={mOpt.id}
                      type="button"
                      onClick={() => onChange({ multFilter: mOpt.id })}
                      className={`px-2 py-0.5 text-[11px] font-mono font-medium rounded-md transition-all cursor-pointer ${
                        state.multFilter === mOpt.id
                          ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-2xs font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {mOpt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-orange-700 dark:text-orange-400">
              Orange = Queried Peak
            </span>
            <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
            <span className="font-semibold text-indigo-700 dark:text-indigo-400">
              Indigo = Companion Peaks
            </span>
            <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
            <span className="font-semibold text-teal-700 dark:text-teal-400">
              Teal = {currentSolventMeta.label} / H₂O
            </span>
          </div>
        </div>
      </section>

      {/* 2. All-at-a-Glance Wrapping Candidate Solvents & Impurities (Expandable on Click, Zero Scrolling) */}
      <section
        aria-label="Matched NMR solvent and impurity candidates"
        className="surface-card rounded-2xl p-3.5 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Candidate Solvents &amp; Impurities in {currentSolventMeta.label}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {queriedPeaks.length === 0
                ? '— Enter a chemical shift above to match peaks'
                : `— ${matchResults.length} match${matchResults.length === 1 ? '' : 'es'} within ±${state.tolerance} ppm for δ ${queriedPeaks.map((p) => p.toFixed(2)).join(', ')} (click a name to simulate · click arrow to expand details)`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              title="Toggle whether common lab chemicals, workup acids/amines (citric acid, dimethylamine, ammonia, malonates, DIPEA, coupling byproducts) are included in the candidate matches"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer select-none hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors"
            >
              <input
                type="checkbox"
                checked={includeLabChemicals}
                onChange={(e) => onChange({ includeLabChemicals: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Include Common Lab Chemicals &amp; Workup</span>
            </label>

            {matchResults.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (expandAllCandidates) {
                    setExpandAllCandidates(false);
                    setExpandedCandidateIds([]);
                  } else {
                    setExpandAllCandidates(true);
                  }
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors cursor-pointer"
              >
                {expandAllCandidates ? (
                  <>
                    <ChevronUp className="w-3 h-3" />
                    <span>Collapse all</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3" />
                    <span>Expand all</span>
                  </>
                )}
              </button>
            )}

            {matchResults.length > 0 && (
              <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60">
                {matchResults.length} found
              </span>
            )}
          </div>
        </div>

        {queriedPeaks.length === 0 ? (
          <div className="py-4 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
            Enter an unexpected peak shift above (e.g. <code className="font-mono">1.26</code> or{' '}
            <code className="font-mono">4.12</code>) or click any compound in the table below.
          </div>
        ) : matchResults.length === 0 ? (
          <div className="py-4 px-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            No known solvent or trace impurity within ±{state.tolerance} ppm for{' '}
            <span className="font-mono font-semibold text-orange-700 dark:text-orange-300">
              {queriedPeaks.map((p) => `${p.toFixed(2)} ppm`).join(', ')}
            </span>{' '}
            in {currentSolventMeta.label}. Try widening tolerance or setting Multiplicity to Any.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 items-start">
            {matchResults.map((res) => {
              const compId = res.compound.id;
              const isSelected =
                activeSimulatedCompound?.compound.id === compId;
              const isExpanded =
                expandAllCandidates || expandedCandidateIds.includes(compId);
              const multiQueryHit =
                queriedPeaks.length > 1 && res.matchedQueryIndices.length > 1;
              const primaryMatch = res.matchedSignals[0];

              const handleToggleExpand = (e: React.MouseEvent) => {
                e.stopPropagation();
                if (expandAllCandidates) {
                  setExpandAllCandidates(false);
                  setExpandedCandidateIds(
                    matchResults.map((r) => r.compound.id).filter((id) => id !== compId)
                  );
                  return;
                }
                setExpandedCandidateIds((prev) =>
                  prev.includes(compId)
                    ? prev.filter((id) => id !== compId)
                    : [...prev, compId]
                );
              };

              return (
                <div
                  key={compId}
                  className={`rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-indigo-50/60 dark:bg-indigo-950/45 border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/15'
                      : 'bg-white dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-600'
                  }`}
                >
                  {/* Header Row: dedicated arrow button to expand/minimize, name/badge button to simulate */}
                  <div className="w-full px-2.5 py-2 flex items-start gap-1">
                    <button
                      type="button"
                      onClick={handleToggleExpand}
                      aria-expanded={isExpanded}
                      aria-label={
                        isExpanded
                          ? `Collapse details for ${res.compound.name}`
                          : `Expand details for ${res.compound.name}`
                      }
                      title={isExpanded ? 'Collapse details' : 'Expand details'}
                      className="p-1 rounded-md text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors cursor-pointer shrink-0"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onChange({ selectedCompoundId: compId })}
                      className="flex-1 flex items-start justify-between gap-2 text-left cursor-pointer min-w-0 py-0.5 pr-0.5"
                    >
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug break-words min-w-0">
                        {res.compound.name}
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-1.5 py-0.5 rounded bg-orange-50/90 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-500/30 font-mono text-[10px] font-semibold text-orange-900 dark:text-orange-200 tabular-nums whitespace-nowrap">
                          δ {formatShift(primaryMatch.signal)} ({primaryMatch.signal.mult})
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold tabular-nums whitespace-nowrap ${
                            multiQueryHit
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-orange-700 dark:text-orange-300'
                          }`}
                        >
                          {queriedPeaks.length > 1
                            ? `${res.matchedQueryIndices.length}/${queriedPeaks.length}`
                            : `${primaryMatch.deltaPpm >= 0 ? '+' : ''}${primaryMatch.deltaPpm.toFixed(2)}`}
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Expandable Detail Drawer */}
                  {isExpanded && (
                    <div className="px-3 pb-2.5 pt-1.5 border-t border-slate-200/70 dark:border-slate-800/80 space-y-2 text-[11px]">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                        <span>{res.compound.category}</span>
                        <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
                          {res.compound.formula}
                        </span>
                      </div>

                      {/* Matched Signal(s) with full assignment, J, and integration (No truncation) */}
                      <div className="space-y-1">
                        {res.matchedSignals.map((m, mIdx) => (
                          <div
                            key={mIdx}
                            className="flex items-start justify-between gap-2 px-2 py-1.5 rounded-md bg-orange-50/85 dark:bg-orange-950/45 border border-orange-200/80 dark:border-orange-500/30 text-[11px]"
                          >
                            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
                              <span className="font-mono font-bold text-orange-900 dark:text-orange-200 tabular-nums whitespace-nowrap">
                                δ {formatShift(m.signal)}
                              </span>
                              <span className="font-semibold text-orange-950 dark:text-orange-100 break-words">
                                {m.signal.assignment}
                              </span>
                              <span className="font-mono text-[10px] text-orange-800 dark:text-orange-300">
                                ({formatMultAndJ(m.signal)}
                                {state.nucleus === '1H' && m.signal.protons
                                  ? `, ${m.signal.protons}H`
                                  : ''}
                                )
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-orange-700 dark:text-orange-300 shrink-0 tabular-nums whitespace-nowrap">
                              Δ{m.deltaPpm >= 0 ? '+' : ''}
                              {m.deltaPpm.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Companion Peaks Checklist */}
                      {res.unmatchedSignals.length > 0 ? (
                        <div>
                          <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                            Expected companion peak{res.unmatchedSignals.length === 1 ? '' : 's'} to confirm:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {res.unmatchedSignals.map((u, uIdx) => (
                              <span
                                key={uIdx}
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/70 text-[10px] font-mono text-indigo-900 dark:text-indigo-200 tabular-nums"
                              >
                                <strong>δ {formatShift(u)}</strong>
                                <span className="text-indigo-600 dark:text-indigo-300">
                                  ({u.assignment}, {u.mult}
                                  {state.nucleus === '1H' && u.protons ? `, ${u.protons}H` : ''})
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>
                            All {res.allSignals.length} peak{res.allSignals.length === 1 ? '' : 's'}{' '}
                            matched
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Full-Page-Width Interactive Simulated NMR Spectrum */}
      <section
        aria-label="Simulated NMR spectrum"
        className="surface-card rounded-2xl p-4 space-y-3"
      >
        {spectrumPlot && activeSimulatedCompound ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Simulated {state.nucleus} NMR Spectrum:{' '}
                    <span className="text-indigo-600 dark:text-indigo-400">
                      {activeSimulatedCompound.compound.name}
                    </span>
                  </h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    ({activeSimulatedCompound.compound.formula}) in {currentSolventMeta.label} (
                    {state.nucleus === '1H' ? '400 MHz' : '100 MHz'})
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Showing all {activeSimulatedCompound.signals.length} expected resonance
                  {activeSimulatedCompound.signals.length === 1 ? '' : 's'} with sharp multiplet
                  splitting (queried match in Orange, companion peaks in Indigo).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={state.showSolventOverlay}
                    onChange={(e) => onChange({ showSolventOverlay: e.target.checked })}
                    className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span>Show {currentSolventMeta.label} &amp; H₂O</span>
                </label>

                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => onChange({ zoomMode: 'full' })}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                      state.zoomMode === 'full'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Full Scale
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ zoomMode: 'compound' })}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                      state.zoomMode === 'compound'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Auto-Fit Peaks
                  </button>
                  {activeSimulatedCompound.matchResult && (
                    <button
                      type="button"
                      onClick={() => onChange({ zoomMode: 'multiplet' })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                        state.zoomMode === 'multiplet'
                          ? 'bg-white dark:bg-slate-900 text-orange-700 dark:text-orange-300 shadow-2xs font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <ZoomIn className="w-3 h-3" />
                      <span>Multiplet</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Full-Width SVG Canvas */}
            <div className="rounded-xl bg-slate-50/90 dark:bg-slate-950/90 border border-slate-200/90 dark:border-slate-800 p-2 overflow-hidden">
              <svg
                viewBox={`0 0 ${spectrumPlot.width} ${spectrumPlot.height}`}
                className="w-full h-64 sm:h-72 select-none"
                role="img"
                aria-label={`Simulated ${state.nucleus} NMR spectrum of ${activeSimulatedCompound.compound.name}`}
              >
                {/* Subtle vertical grid lines at ticks */}
                {spectrumPlot.ticks.map((t) => {
                  const x = spectrumPlot.ppmToX(t);
                  return (
                    <line
                      key={`grid_${t}`}
                      x1={x}
                      y1={18}
                      x2={x}
                      y2={spectrumPlot.baselineY}
                      stroke={theme === 'dark' ? '#1e293b' : '#e2e8f0'}
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  );
                })}

                {/* User Queried Peak Cursor Line(s) */}
                {queriedPeaks
                  .filter((q) => q >= spectrumPlot.ppmMin && q <= spectrumPlot.ppmMax)
                  .map((q, qIdx) => {
                    const x = spectrumPlot.ppmToX(q);
                    return (
                      <g key={`query_line_${qIdx}`}>
                        <line
                          x1={x}
                          y1={16}
                          x2={x}
                          y2={spectrumPlot.baselineY}
                          stroke={theme === 'dark' ? '#fb923c' : '#ea580c'}
                          strokeWidth="1.2"
                          strokeDasharray="4 3"
                          opacity="0.7"
                        />
                        <text
                          x={x}
                          y={13}
                          textAnchor="middle"
                          fill={theme === 'dark' ? '#fdba74' : '#c2410c'}
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="600"
                        >
                          Obs {q.toFixed(2)} ppm
                        </text>
                      </g>
                    );
                  })}

                {/* Reference Solvent & H2O Overlay Peaks */}
                {spectrumPlot.renderedRefs.map((ref, rIdx) => (
                  <g key={`ref_${rIdx}`} opacity="0.78">
                    <path
                      d={ref.curve.areaD}
                      fill={
                        ref.kind === 'water'
                          ? theme === 'dark'
                            ? 'rgba(20, 184, 166, 0.14)'
                            : 'rgba(13, 148, 136, 0.12)'
                          : theme === 'dark'
                          ? 'rgba(148, 163, 184, 0.12)'
                          : 'rgba(100, 116, 139, 0.10)'
                      }
                    />
                    <path
                      d={ref.curve.pathD}
                      fill="none"
                      stroke={
                        ref.kind === 'water'
                          ? theme === 'dark'
                            ? '#2dd4bf'
                            : '#0d9488'
                          : theme === 'dark'
                          ? '#94a3b8'
                          : '#64748b'
                      }
                      strokeWidth={state.nucleus === '1H' ? '1.05' : '0.9'}
                      strokeDasharray="3 2"
                    />
                    <text
                      x={ref.curve.centerX}
                      y={Math.max(26, ref.curve.peakTopY - 8)}
                      textAnchor="middle"
                      fill={
                        ref.kind === 'water'
                          ? theme === 'dark'
                            ? '#5eead4'
                            : '#0f766e'
                          : theme === 'dark'
                          ? '#94a3b8'
                          : '#475569'
                      }
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {ref.label}
                    </text>
                  </g>
                ))}

                {/* Compound Signal Multiplets (Companion = Indigo, Matched = Orange) */}
                {spectrumPlot.renderedSignals.map((item, sIdx) => {
                  const strokeColor = item.isMatched
                    ? theme === 'dark'
                      ? '#fb923c'
                      : '#ea580c'
                    : theme === 'dark'
                    ? '#818cf8'
                    : '#4f46e5';
                  const fillColor = item.isMatched
                    ? theme === 'dark'
                      ? 'rgba(251, 146, 60, 0.22)'
                      : 'rgba(234, 88, 12, 0.15)'
                    : theme === 'dark'
                    ? 'rgba(129, 140, 248, 0.18)'
                    : 'rgba(79, 70, 229, 0.12)';
                  const labelY = Math.max(26, item.curve.peakTopY - (sIdx % 2 === 0 ? 18 : 30));

                  return (
                    <g key={`sig_${sIdx}`}>
                      <path d={item.curve.areaD} fill={fillColor} />
                      <path
                        d={item.curve.pathD}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={
                          state.nucleus === '1H'
                            ? item.isMatched
                              ? '1.45'
                              : '1.25'
                            : item.isMatched
                            ? '1.2'
                            : '1.0'
                        }
                        strokeLinejoin="round"
                      />
                      <text
                        x={item.curve.centerX}
                        y={labelY}
                        textAnchor="middle"
                        fill={strokeColor}
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="700"
                      >
                        {formatShift(item.sig)} ({item.sig.mult}
                        {state.nucleus === '1H' && item.sig.protons
                          ? `, ${item.sig.protons}H`
                          : ''}
                        )
                      </text>
                      <text
                        x={item.curve.centerX}
                        y={labelY + 11}
                        textAnchor="middle"
                        fill={
                          item.isMatched
                            ? theme === 'dark'
                              ? '#fdba74'
                              : '#9a3412'
                            : theme === 'dark'
                            ? '#c7d2fe'
                            : '#3730a3'
                        }
                        fontSize="10"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        fontWeight="600"
                      >
                        {item.sig.assignment}
                        {item.isMatched ? ' ★' : ''}
                      </text>
                    </g>
                  );
                })}

                {/* Baseline & Chemical Shift Axis (Right-to-Left δ ppm) */}
                <line
                  x1={spectrumPlot.padLeft}
                  y1={spectrumPlot.baselineY}
                  x2={spectrumPlot.width - spectrumPlot.padRight}
                  y2={spectrumPlot.baselineY}
                  stroke={theme === 'dark' ? '#475569' : '#94a3b8'}
                  strokeWidth="1.4"
                />

                {spectrumPlot.ticks.map((t) => {
                  const x = spectrumPlot.ppmToX(t);
                  return (
                    <g key={`tick_${t}`}>
                      <line
                        x1={x}
                        y1={spectrumPlot.baselineY}
                        x2={x}
                        y2={spectrumPlot.baselineY + 6}
                        stroke="#64748b"
                        strokeWidth="1.2"
                      />
                      <text
                        x={x}
                        y={spectrumPlot.baselineY + 18}
                        textAnchor="middle"
                        fill={theme === 'dark' ? '#94a3b8' : '#475569'}
                        fontSize="10.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {spectrumPlot.rawStep < 0.1
                          ? t.toFixed(2)
                          : spectrumPlot.rawStep < 1
                          ? t.toFixed(1)
                          : t.toFixed(0)}
                      </text>
                    </g>
                  );
                })}

                <text
                  x={spectrumPlot.width / 2}
                  y={spectrumPlot.height - 8}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="11"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="600"
                >
                  Chemical Shift δ (ppm) in {currentSolventMeta.label} — Downfield (left) to Upfield
                  (right)
                </text>
              </svg>
            </div>

            {/* Complete Peak Breakdown Row for Selected Compound */}
            <div className="pt-1">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                All {activeSimulatedCompound.compound.name} Resonances in {currentSolventMeta.label}{' '}
                ({state.nucleus} NMR):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {activeSimulatedCompound.signals.map((sig, idx) => {
                  const isHit = queriedPeaks.some(
                    (q) => Math.abs(q - sig.shift) <= state.tolerance
                  );
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        onChange({
                          primaryShift: sig.shift.toFixed(2),
                          selectedCompoundId: activeSimulatedCompound.compound.id,
                        });
                        setActivePeakIdx(0);
                      }}
                      title="Click to set this peak as the queried shift"
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isHit
                          ? 'bg-orange-50/85 dark:bg-orange-950/50 border-orange-400 dark:border-orange-500'
                          : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-600'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-mono font-bold tabular-nums ${
                              isHit
                                ? 'text-orange-900 dark:text-orange-200'
                                : 'text-indigo-900 dark:text-indigo-200'
                            }`}
                          >
                            δ {formatShift(sig)} ppm
                          </span>
                          {isHit && (
                            <span className="text-[10px] font-semibold text-orange-700 dark:text-orange-300">
                              · Queried
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                          {sig.assignment}
                        </div>
                      </div>
                      <div className="text-right font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <div>{formatMultAndJ(sig)}</div>
                        {state.nucleus === '1H' && sig.protons && <div>{sig.protons}H</div>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="py-12 text-center text-xs text-slate-500">
            Select any compound to preview its simulated {state.nucleus} NMR spectrum.
          </div>
        )}
      </section>

      {/* 4. Master Reference Table of All Solvents & Impurities in Selected Deuterated Solvent */}
      <section
        aria-label="Master NMR chemical shift reference table"
        className="surface-card rounded-2xl p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Complete {state.nucleus} NMR Shift Reference Table in {currentSolventMeta.label} (
              {referenceCompounds.length} compounds)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any compound row to load its full peak fingerprint into the Simulated NMR
              Spectrum above.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter NMR reference table by category"
              value={state.categoryFilter}
              onChange={(e) => onChange({ categoryFilter: e.target.value })}
              className="h-8 px-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Categories</option>
              <option value="Common Lab Solvent">Common Lab Solvents</option>
              <option value="Process / Green Solvent">CHEM21 Process / Green Solvents</option>
              <option value="Common Lab Chemical / Workup">
                Common Lab Chemicals &amp; Workup (Citric acid, Amines, Malonates...)
              </option>
              <option value="Reagent / Stabilizer / Grease">Stabilizers, Salts &amp; Grease</option>
              <option value="Gas / Organometallic">Gases &amp; Organometallic</option>
            </select>

            <div className="relative w-56 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={state.tableSearch}
                onChange={(e) => onChange({ tableSearch: e.target.value })}
                placeholder="Filter by solvent, shift, group..."
                className="w-full h-8 pl-8 pr-7 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500"
              />
              {state.tableSearch && (
                <button
                  type="button"
                  onClick={() => onChange({ tableSearch: '' })}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-xs z-10 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3">Impurity / Solvent</th>
                <th className="py-2.5 px-3">Formula</th>
                <th className="py-2.5 px-3">Category &amp; Source</th>
                <th className="py-2.5 px-3">
                  {state.nucleus} Resonances in {currentSolventMeta.label} (δ ppm, assignment, mult)
                </th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
              {referenceCompounds.map(({ comp, signals }) => {
                const isSelected = activeSimulatedCompound?.compound.id === comp.id;
                return (
                  <tr
                    key={comp.id}
                    onClick={() => onChange({ selectedCompoundId: comp.id })}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/40'
                        : 'hover:bg-slate-50/90 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {comp.name}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {comp.formula}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      <span>{comp.category}</span>
                      {comp.chem21Rating && (
                        <span className="ml-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                          · {comp.chem21Rating}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex flex-wrap gap-1.5">
                        {signals.map((s, sIdx) => {
                          const isQueriedHit = queriedPeaks.some(
                            (q) => Math.abs(q - s.shift) <= state.tolerance
                          );
                          return (
                            <span
                              key={sIdx}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] tabular-nums border ${
                                isQueriedHit
                                  ? 'bg-orange-100/90 dark:bg-orange-950/70 border-orange-400 dark:border-orange-500 text-orange-950 dark:text-orange-200 font-bold'
                                  : 'bg-slate-100/80 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <strong>{formatShift(s)}</strong>
                              <span className="text-slate-500 dark:text-slate-400">
                                ({s.assignment}, {s.mult}
                                {state.nucleus === '1H' && s.protons ? `, ${s.protons}H` : ''})
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onChange({
                            selectedCompoundId: comp.id,
                            primaryShift: signals[0].shift.toFixed(2),
                            extraShifts: [],
                          });
                          setActivePeakIdx(0);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Simulate</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
