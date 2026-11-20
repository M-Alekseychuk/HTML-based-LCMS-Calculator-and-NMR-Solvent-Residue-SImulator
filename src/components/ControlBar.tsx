import React, { useEffect, useRef, useState } from 'react';
import {
  CalculatorInputs,
  SavedReactionSlot,
  ToleranceWindow,
  normalizeDecimalString,
  normalizeMassOrFormulaInput,
  parseMassOrFormula,
  parseObservedPeaks,
} from '../utils/lcmsEngine';
import {
  Bookmark,
  Download,
  Moon,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Trash2,
  X,
} from 'lucide-react';

interface ControlBarProps {
  inputs: CalculatorInputs;
  savedReactions: SavedReactionSlot[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onChange: (patch: Partial<CalculatorInputs>) => void;
  onReset: () => void;
  onDownloadStandalone: () => void;
  onSaveReaction: (name: string) => void;
  onLoadReaction: (slot: SavedReactionSlot) => void;
  onDeleteReaction: (id: string) => void;
}

function getSliderValue(valNum: number | null, fallback = 443): number {
  return valNum !== null && valNum >= 50 ? valNum : fallback;
}

function getSliderMax(valNum: number | null, defaultCap: number): number {
  return valNum !== null && valNum > defaultCap ? Math.ceil(valNum / 100) * 100 : defaultCap;
}

function nudgeMassValue(
  currentNum: number | null,
  fallback: number,
  delta: number,
  minVal = 50
): string {
  const base = currentNum !== null && currentNum > 0 ? currentNum : fallback;
  const next = Math.max(minVal, Math.round((base + delta) * 10000) / 10000);
  return Number.isInteger(next) ? next.toFixed(1) : String(next);
}

export const ControlBar: React.FC<ControlBarProps> = ({
  inputs,
  savedReactions,
  theme,
  onToggleTheme,
  onChange,
  onReset,
  onDownloadStandalone,
  onSaveReaction,
  onLoadReaction,
  onDeleteReaction,
}) => {
  const hasNonZeroOffset =
    inputs.manualOffset !== '' &&
    inputs.manualOffset !== '0' &&
    Number.parseFloat(inputs.manualOffset.replace(/,/g, '.')) !== 0;
  const [showManualOffset, setShowManualOffset] = useState<boolean>(hasNonZeroOffset);
  const [activePeakIdx, setActivePeakIdx] = useState<number>(0);
  const [showSavedMenu, setShowSavedMenu] = useState<boolean>(false);
  const [saveName, setSaveName] = useState<string>('');
  const savedMenuRef = useRef<HTMLDivElement>(null);

  const extraPeaks = inputs.extraObservedPeaks ?? [];
  const totalPeakSlots = 1 + extraPeaks.length;
  const safeActiveIdx = Math.min(activePeakIdx, totalPeakSlots - 1);

  useEffect(() => {
    if (!showSavedMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (savedMenuRef.current && !savedMenuRef.current.contains(e.target as Node)) {
        setShowSavedMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSavedMenu(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [showSavedMenu]);

  const parsedSm = parseMassOrFormula(inputs.startingMass);
  const parsedTarget = parseMassOrFormula(inputs.targetMass);

  const activeObsStr =
    safeActiveIdx === 0 ? inputs.observedMz : extraPeaks[safeActiveIdx - 1] ?? '';
  const activeObsParsed = Number.parseFloat(activeObsStr.replace(/,/g, '.'));
  const activeObsNum =
    Number.isFinite(activeObsParsed) && activeObsParsed > 0 ? activeObsParsed : null;

  const smSliderMax = getSliderMax(parsedSm.mass, 800);
  const targetSliderMax = getSliderMax(parsedTarget.mass, 1000);
  const obsSliderMax = getSliderMax(activeObsNum, 1000);

  const updateActivePeakValue = (rawVal: string) => {
    // Allow pasting multiple peaks separated by whitespace or ';' into Peak 1
    if (safeActiveIdx === 0 && /[;\s/]/.test(rawVal.trim())) {
      const tokens = rawVal
        .split(/[;\s/]+/)
        .map((t) => normalizeDecimalString(t))
        .filter(Boolean);
      if (tokens.length > 1) {
        onChange({
          observedMz: tokens[0],
          extraObservedPeaks: tokens.slice(1, 4),
        });
        return;
      }
    }
    const clean = normalizeDecimalString(rawVal);
    if (safeActiveIdx === 0) {
      onChange({ observedMz: clean });
    } else {
      const nextExtra = [...extraPeaks];
      nextExtra[safeActiveIdx - 1] = clean;
      onChange({ extraObservedPeaks: nextExtra });
    }
  };

  const handleAddPeakSlot = () => {
    if (totalPeakSlots >= 4) return;
    const nextExtra = [...extraPeaks, ''];
    onChange({ extraObservedPeaks: nextExtra });
    setActivePeakIdx(nextExtra.length);
    setTimeout(() => {
      document.getElementById('observed-mz-input')?.focus();
    }, 0);
  };

  const handleRemovePeakSlot = (slotIdx: number) => {
    if (slotIdx === 0) {
      if (extraPeaks.length === 0) {
        onChange({ observedMz: '' });
      } else {
        onChange({
          observedMz: extraPeaks[0],
          extraObservedPeaks: extraPeaks.slice(1),
        });
      }
      setActivePeakIdx(0);
      return;
    }
    const nextExtra = extraPeaks.filter((_, i) => i !== slotIdx - 1);
    onChange({ extraObservedPeaks: nextExtra });
    setActivePeakIdx(Math.min(safeActiveIdx, nextExtra.length));
  };

  const allParsedPeaks = parseObservedPeaks(inputs.observedMz, extraPeaks);

  return (
    <section
      id="calculator-controls"
      aria-label="Mass calculation controls"
      className="surface-card rounded-2xl p-5"
    >
      {/* Workspace Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Reaction &amp; Peak Parameters
          </h1>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">/</span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Monoisotopic exact masses or formulas (ESI+ / ESI-)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Saved Reactions Popover */}
          <div className="relative" ref={savedMenuRef}>
            <button
              type="button"
              id="saved-reactions-btn"
              onClick={() => setShowSavedMenu((v) => !v)}
              aria-expanded={showSavedMenu}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span>
                Saved{savedReactions.length > 0 ? ` (${savedReactions.length})` : ''}
              </span>
            </button>

            {showSavedMenu && (
              <div
                role="dialog"
                aria-label="Saved reaction slots"
                className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-3.5 z-30"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Saved Reactions (Local)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSavedMenu(false)}
                    aria-label="Close saved reactions"
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSaveReaction(saveName);
                    setSaveName('');
                  }}
                  className="flex items-center gap-1.5 mb-3"
                >
                  <input
                    id="save-reaction-name-input"
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="Label (e.g. Step 4 Suzuki)..."
                    className="flex-1 h-8 px-2.5 text-xs text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-600 dark:focus:border-indigo-400"
                  />
                  <button
                    type="submit"
                    id="save-reaction-confirm-btn"
                    className="h-8 px-3 text-xs font-semibold text-white bg-slate-900 dark:bg-indigo-600 rounded-lg hover:bg-slate-800 dark:hover:bg-indigo-500 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Save
                  </button>
                </form>

                {savedReactions.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                    No saved reactions yet. Save current inputs to switch quickly between runs.
                  </p>
                ) : (
                  <ul className="space-y-1.5 max-h-60 overflow-y-auto">
                    {savedReactions.map((slot) => (
                      <li
                        key={slot.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50/70 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onLoadReaction(slot);
                            setActivePeakIdx(0);
                            setShowSavedMenu(false);
                          }}
                          className="flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {slot.name}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                            SM {slot.inputs.startingMass || '—'}
                            {slot.inputs.targetMass ? ` · Tgt ${slot.inputs.targetMass}` : ''}
                            {slot.inputs.observedMz ? ` · Obs ${slot.inputs.observedMz}` : ''}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteReaction(slot.id)}
                          aria-label={`Delete ${slot.name}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            id="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDownloadStandalone}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            Download .html
          </button>

          <button
            type="button"
            onClick={() => {
              setShowManualOffset(false);
              setActivePeakIdx(0);
              onReset();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300 hover:border-rose-200 dark:hover:border-rose-500/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset / Clear
          </button>
        </div>
      </div>

      {/* Primary Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        {/* Starting Material Mass / Formula + Slider (Indigo, cap 800) */}
        <div>
          <div className="flex items-center justify-between gap-2 min-h-[24px] mb-1.5">
            <label
              htmlFor="starting-mass-input"
              className="text-xs font-semibold text-indigo-800 dark:text-indigo-300 whitespace-nowrap"
            >
              Starting Material (Da / Formula)
            </label>
            {parsedSm.isFormula && parsedSm.mass !== null ? (
              <span className="font-mono text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums truncate">
                = {parsedSm.mass.toFixed(4)} Da
              </span>
            ) : parsedSm.error ? (
              <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400 truncate">
                {parsedSm.error}
              </span>
            ) : null}
          </div>
          <input
            id="starting-mass-input"
            type="text"
            placeholder="e.g. 442.9925 or C18H21NO3"
            value={inputs.startingMass}
            onChange={(e) => onChange({ startingMass: normalizeMassOrFormulaInput(e.target.value) })}
            className="w-full h-10 px-3 font-mono text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-indigo-50/45 dark:bg-indigo-950/35 border border-indigo-200/90 dark:border-indigo-500/40 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/15 dark:focus:ring-indigo-400/20 focus:border-indigo-600 dark:focus:border-indigo-400 transition-all tabular-nums"
          />
          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Decrease Starting Material Mass by 0.1 Da"
              title="−0.1 Da"
              onClick={() =>
                onChange({ startingMass: nudgeMassValue(parsedSm.mass, 443, -0.1) })
              }
              className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-indigo-200/80 dark:border-indigo-500/35 bg-indigo-50/60 dark:bg-indigo-950/50 text-xs font-mono text-indigo-800 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer shrink-0"
            >
              −
            </button>
            <input
              type="range"
              aria-label="Starting Material Mass slider"
              min={50}
              max={smSliderMax}
              step={0.1}
              value={Math.min(smSliderMax, getSliderValue(parsedSm.mass, 443))}
              onChange={(e) =>
                onChange({ startingMass: Number.parseFloat(e.target.value).toFixed(1) })
              }
              className="w-full lab-slider lab-slider-indigo cursor-pointer"
            />
            <button
              type="button"
              aria-label="Increase Starting Material Mass by 0.1 Da"
              title="+0.1 Da"
              onClick={() =>
                onChange({ startingMass: nudgeMassValue(parsedSm.mass, 443, 0.1) })
              }
              className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-indigo-200/80 dark:border-indigo-500/35 bg-indigo-50/60 dark:bg-indigo-950/50 text-xs font-mono text-indigo-800 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer shrink-0"
            >
              +
            </button>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 tabular-nums shrink-0 w-7 text-right">
              {smSliderMax}
            </span>
          </div>
        </div>

        {/* Target / Desired Mass / Formula + Slider (Emerald, cap 1000) */}
        <div>
          <div className="flex items-center justify-between gap-2 min-h-[24px] mb-1.5">
            <label
              htmlFor="target-mass-input"
              className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 whitespace-nowrap"
            >
              Target Mass (Da / Formula)
            </label>
            {parsedTarget.isFormula && parsedTarget.mass !== null ? (
              <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums truncate">
                = {parsedTarget.mass.toFixed(4)} Da
              </span>
            ) : parsedTarget.error ? (
              <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400 truncate">
                {parsedTarget.error}
              </span>
            ) : null}
          </div>
          <input
            id="target-mass-input"
            type="text"
            placeholder="Desired M or C21H23ClN2O3..."
            value={inputs.targetMass}
            onChange={(e) => onChange({ targetMass: normalizeMassOrFormulaInput(e.target.value) })}
            className="w-full h-10 px-3 font-mono text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-emerald-50/35 dark:bg-emerald-950/30 border border-emerald-200/90 dark:border-emerald-500/40 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-emerald-500/15 dark:focus:ring-emerald-400/20 focus:border-emerald-600 dark:focus:border-emerald-400 transition-all tabular-nums"
          />
          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Decrease Target Mass by 0.1 Da"
              title="−0.1 Da"
              onClick={() =>
                onChange({
                  targetMass: nudgeMassValue(
                    parsedTarget.mass,
                    getSliderValue(parsedSm.mass, 450),
                    -0.1
                  ),
                })
              }
              className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-emerald-200/80 dark:border-emerald-500/35 bg-emerald-50/50 dark:bg-emerald-950/50 text-xs font-mono text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer shrink-0"
            >
              −
            </button>
            <input
              type="range"
              aria-label="Target Mass slider"
              min={50}
              max={targetSliderMax}
              step={0.1}
              value={Math.min(
                targetSliderMax,
                getSliderValue(parsedTarget.mass, getSliderValue(parsedSm.mass, 450))
              )}
              onChange={(e) =>
                onChange({ targetMass: Number.parseFloat(e.target.value).toFixed(1) })
              }
              className="w-full lab-slider lab-slider-emerald cursor-pointer"
            />
            <button
              type="button"
              aria-label="Increase Target Mass by 0.1 Da"
              title="+0.1 Da"
              onClick={() =>
                onChange({
                  targetMass: nudgeMassValue(
                    parsedTarget.mass,
                    getSliderValue(parsedSm.mass, 450),
                    0.1
                  ),
                })
              }
              className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-emerald-200/80 dark:border-emerald-500/35 bg-emerald-50/50 dark:bg-emerald-950/50 text-xs font-mono text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer shrink-0"
            >
              +
            </button>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 tabular-nums shrink-0 w-7 text-right">
              {targetSliderMax}
            </span>
          </div>
        </div>

        {/* Observed LC-MS Peak(s) + Slider (Orange, cap 1000) */}
        <div>
          <div className="flex items-center justify-between gap-2 min-h-[24px] mb-1.5">
            <label
              htmlFor="observed-mz-input"
              className="text-xs font-semibold text-orange-800 dark:text-orange-300 whitespace-nowrap"
            >
              {totalPeakSlots > 1
                ? `Observed Peak P${safeActiveIdx + 1} (m/z)`
                : 'Observed LC-MS Peak (m/z)'}
            </label>
            {totalPeakSlots < 4 && (
              <button
                type="button"
                id="add-peak-btn"
                onClick={handleAddPeakSlot}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold text-white bg-orange-600 hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-500 border border-orange-600 dark:border-orange-500 rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
                <span>{totalPeakSlots > 1 ? `Add peak (${totalPeakSlots}/4)` : 'Add peak'}</span>
              </button>
            )}
          </div>
          <input
            id="observed-mz-input"
            type="text"
            inputMode="decimal"
            placeholder={
              safeActiveIdx === 0
                ? 'Peak m/z (or space-separated)...'
                : `Enter Peak ${safeActiveIdx + 1} m/z...`
            }
            value={activeObsStr}
            onChange={(e) => updateActivePeakValue(e.target.value)}
            className="w-full h-10 px-3 font-mono text-sm font-semibold text-orange-950 dark:text-orange-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-orange-50/35 dark:bg-orange-950/30 border border-orange-200/90 dark:border-orange-500/40 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-orange-500/15 dark:focus:ring-orange-400/20 focus:border-orange-500 dark:focus:border-orange-400 transition-all tabular-nums"
          />
          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Decrease Observed Peak by 0.1 m/z"
              title="−0.1 m/z"
              onClick={() =>
                updateActivePeakValue(
                  nudgeMassValue(activeObsNum, getSliderValue(parsedSm.mass, 450), -0.1)
                )
              }
              className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-orange-200/80 dark:border-orange-500/35 bg-orange-50/50 dark:bg-orange-950/50 text-xs font-mono text-orange-800 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/60 transition-colors cursor-pointer shrink-0"
            >
              −
            </button>
            <input
              type="range"
              aria-label="Observed Peak slider"
              min={50}
              max={obsSliderMax}
              step={0.1}
              value={Math.min(
                obsSliderMax,
                getSliderValue(activeObsNum, getSliderValue(parsedSm.mass, 450))
              )}
              onChange={(e) =>
                updateActivePeakValue(Number.parseFloat(e.target.value).toFixed(1))
              }
              className="w-full lab-slider lab-slider-orange cursor-pointer"
            />
            <button
              type="button"
              aria-label="Increase Observed Peak by 0.1 m/z"
              title="+0.1 m/z"
              onClick={() =>
                updateActivePeakValue(
                  nudgeMassValue(activeObsNum, getSliderValue(parsedSm.mass, 450), 0.1)
                )
              }
              className="w-6 h-6 inline-flex items-center justify-center rounded-md border border-orange-200/80 dark:border-orange-500/35 bg-orange-50/50 dark:bg-orange-950/50 text-xs font-mono text-orange-800 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/60 transition-colors cursor-pointer shrink-0"
            >
              +
            </button>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 tabular-nums shrink-0 w-7 text-right">
              {obsSliderMax}
            </span>
          </div>

          {totalPeakSlots > 1 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {Array.from({ length: totalPeakSlots }).map((_, idx) => {
                const rawVal = idx === 0 ? inputs.observedMz : extraPeaks[idx - 1];
                const isSelected = safeActiveIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`inline-flex items-center rounded-lg border text-[11px] font-mono transition-colors ${
                      isSelected
                        ? 'bg-orange-100/90 dark:bg-orange-950/70 border-orange-300 dark:border-orange-500/50 text-orange-950 dark:text-orange-200 font-semibold'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActivePeakIdx(idx)}
                      className="px-2 py-0.5 cursor-pointer tabular-nums"
                    >
                      P{idx + 1}: {rawVal || '—'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemovePeakSlot(idx)}
                      aria-label={`Remove Peak ${idx + 1}`}
                      className="pr-1.5 pl-0.5 py-0.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
              {allParsedPeaks.length > 1 && (
                <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-0.5">
                  {allParsedPeaks.length} active
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Secondary Calibration & Optional Controls Row */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Tolerance Window */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Tolerance:
            </span>
            <div
              role="group"
              aria-label="Mass tolerance window"
              className="inline-flex p-0.5 bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-xl"
            >
              {(
                [
                  { value: 0.3 as ToleranceWindow, label: '± 0.3 Da (Unit-res)' },
                  { value: 0.05 as ToleranceWindow, label: '± 0.05 Da (HRMS)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ tolerance: opt.value })}
                  aria-pressed={inputs.tolerance === opt.value}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    inputs.tolerance === opt.value
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Manual Offset Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowManualOffset((v) => !v)}
              aria-expanded={showManualOffset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
              {showManualOffset ? 'Hide Manual Offset' : 'Optional Manual Offset'}
            </button>

            {showManualOffset && (
              <div className="flex items-center gap-1.5">
                <label htmlFor="manual-offset-input" className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  +/- Da:
                </label>
                <input
                  id="manual-offset-input"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={inputs.manualOffset}
                  onChange={(e) =>
                    onChange({ manualOffset: normalizeDecimalString(e.target.value, true) })
                  }
                  className="w-24 h-7 px-2 font-mono text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:focus:ring-indigo-400/25 focus:border-indigo-600 dark:focus:border-indigo-400 tabular-nums"
                />
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex flex-wrap items-center gap-x-2">
            <span className="text-indigo-700 dark:text-indigo-300 font-medium">Indigo = Starting Material</span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-emerald-300 font-medium">Emerald = Target</span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span className="text-orange-700 dark:text-orange-300 font-medium">Orange = Observed</span>
          </span>
        </p>
      </div>
    </section>
  );
};
