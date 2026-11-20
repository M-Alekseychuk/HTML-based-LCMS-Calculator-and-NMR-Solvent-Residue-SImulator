import React, { useMemo, useState } from 'react';
import {
  PG_CONDITIONS,
  PROTECTING_GROUPS,
  PgStabilityState,
  PgTargetGroup,
  ProtectingGroupEntry,
} from '../utils/protectingGroupsData';
import { Check, ChevronDown, ChevronUp, Copy, Minus, RotateCcw, Search, X } from 'lucide-react';

interface ProtectingGroupMatrixProps {
  onSendMassToLcms?: (massDelta: number, label: string) => void;
}

const TARGET_CLASSES: Array<'ALL' | PgTargetGroup> = [
  'ALL',
  'Amine',
  'Alcohol',
  'Acid',
  'Carbonyl',
];

function renderStabilityBadge(state: PgStabilityState, compact = true) {
  if (state === 'CLEAVED') {
    return (
      <span
        title="Cleaved under these conditions"
        className="inline-flex items-center justify-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-500/35 text-rose-800 dark:text-rose-200 text-[10px] font-mono font-semibold whitespace-nowrap"
      >
        <X className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Cleaved' : 'Cleaved'}</span>
      </span>
    );
  }
  if (state === 'LABILE') {
    return (
      <span
        title="Labile / substrate- or temperature-dependent"
        className="inline-flex items-center justify-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-500/35 text-amber-800 dark:text-amber-200 text-[10px] font-mono font-semibold whitespace-nowrap"
      >
        <Minus className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
        <span>Labile</span>
      </span>
    );
  }
  return (
    <span
      title="Stable / orthogonal under these conditions"
      className="inline-flex items-center justify-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-[10px] font-mono font-semibold whitespace-nowrap"
    >
      <Check className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
      <span>Stable</span>
    </span>
  );
}

export const ProtectingGroupMatrix: React.FC<ProtectingGroupMatrixProps> = () => {
  const [targetFilter, setTargetFilter] = useState<'ALL' | PgTargetGroup>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedConditionId, setSelectedConditionId] = useState<string>('ALL');
  const [compareIds, setCompareIds] = useState<string[]>(['nh_boc', 'oh_tbs', 'cooh_me']);
  const [expandedRowId, setExpandedRowId] = useState<string | null>('nh_boc');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROTECTING_GROUPS.filter((pg) => {
      if (targetFilter !== 'ALL' && pg.target !== targetFilter) return false;
      if (selectedConditionId !== 'ALL') {
        if (pg.stability[selectedConditionId] !== 'CLEAVED') return false;
      }
      if (!q) return true;
      return (
        pg.abbr.toLowerCase().includes(q) ||
        pg.name.toLowerCase().includes(q) ||
        pg.formulaAdded.toLowerCase().includes(q) ||
        pg.install.toLowerCase().includes(q) ||
        pg.cleave.toLowerCase().includes(q) ||
        pg.nmr1H.toLowerCase().includes(q) ||
        pg.massDelta.toFixed(4).includes(q)
      );
    });
  }, [targetFilter, searchQuery, selectedConditionId]);

  const comparedEntries = useMemo(
    () =>
      compareIds
        .map((id) => PROTECTING_GROUPS.find((p) => p.id === id))
        .filter((p): p is ProtectingGroupEntry => Boolean(p)),
    [compareIds]
  );

  // Evaluate every condition across the user's selected substrate protecting groups
  const conditionEvaluations = useMemo(() => {
    return PG_CONDITIONS.map((cond) => {
      const cleaved = comparedEntries.filter((pg) => pg.stability[cond.id] === 'CLEAVED');
      const labile = comparedEntries.filter((pg) => pg.stability[cond.id] === 'LABILE');
      const stable = comparedEntries.filter((pg) => pg.stability[cond.id] === 'STABLE');
      const isSelective =
        comparedEntries.length >= 2 && cleaved.length === 1 && labile.length === 0;
      return {
        cond,
        cleaved,
        labile,
        stable,
        isSelective,
      };
    });
  }, [comparedEntries]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleCopyMass = (pg: ProtectingGroupEntry) => {
    const txt = `${pg.abbr}: +${pg.massDelta.toFixed(4)} Da (+${pg.formulaAdded})`;
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopiedId(pg.id);
    setTimeout(() => setCopiedId((cur) => (cur === pg.id ? null : cur)), 1500);
  };

  return (
    <div className="space-y-4">
      {/* 1. Control & Interactive Substrate Orthogonality Checker */}
      <section
        aria-label="Protecting group orthogonality controls"
        className="surface-card rounded-2xl p-4 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Protecting Group &amp; Orthogonality Matrix
            </h2>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Cleavage conditions, cross-stability, exact mass Δ &amp; diagnostic ¹H/¹³C shifts
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setTargetFilter('ALL');
              setSearchQuery('');
              setSelectedConditionId('ALL');
              setCompareIds(['nh_boc', 'oh_tbs', 'cooh_me']);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4 space-y-1">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Functional Group Class
            </span>
            <div className="inline-flex flex-wrap items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
              {TARGET_CLASSES.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setTargetFilter(cls)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    targetFilter === cls
                      ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-2xs font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cls === 'ALL' ? `All (${PROTECTING_GROUPS.length})` : cls}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-1">
            <label
              htmlFor="pg-condition-select"
              className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Show Groups Cleaved By
            </label>
            <select
              id="pg-condition-select"
              value={selectedConditionId}
              onChange={(e) => setSelectedConditionId(e.target.value)}
              className="w-full h-9 px-2.5 text-xs font-medium bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">All reaction conditions</option>
              {PG_CONDITIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} ({c.shortLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4 space-y-1">
            <label
              htmlFor="pg-search-input"
              className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              Search PG, Reagent, NMR Shift, or Mass Δ
            </label>
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="pg-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Boc, TBAF, 100.05, 1.44..."
                className="w-full h-9 pl-8 pr-7 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Multi-PG Orthogonality Simulator */}
        <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Substrate Orthogonality Checker
              </span>
              <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                Select up to 5 protecting groups on your molecule to test selective deprotection
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {['nh_boc', 'nh_fmoc', 'nh_cbz', 'oh_tbs', 'oh_bn', 'oh_pmb', 'cooh_me', 'cooh_tbu'].map(
                (presetId) => {
                  const pg = PROTECTING_GROUPS.find((p) => p.id === presetId);
                  if (!pg) return null;
                  const active = compareIds.includes(pg.id);
                  return (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => toggleCompare(pg.id)}
                      className={`px-2 py-0.5 text-[11px] font-mono font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {pg.abbr}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {comparedEntries.length === 0 ? (
            <div className="text-xs text-slate-500 dark:text-slate-400 py-2">
              Click any protecting group above or use the “Compare” checkbox in the matrix below to check orthogonality.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
              {conditionEvaluations.map(({ cond, cleaved, labile, isSelective }) => (
                <div
                  key={cond.id}
                  className={`rounded-xl border p-2.5 text-xs space-y-1.5 ${
                    isSelective
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-300/80 dark:border-emerald-700/60'
                      : cleaved.length > 0
                      ? 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800'
                      : 'bg-white dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                        {cond.label}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {cond.shortLabel}
                      </div>
                    </div>
                    {isSelective && (
                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                        Selective
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 pt-0.5">
                    {comparedEntries.map((pg) => (
                      <div key={pg.id} className="flex items-center justify-between gap-1 text-[11px]">
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 truncate">
                          {pg.abbr}
                        </span>
                        {renderStabilityBadge(pg.stability[cond.id])}
                      </div>
                    ))}
                  </div>

                  {labile.length > 0 && cleaved.length > 0 && (
                    <div className="text-[10px] text-amber-700 dark:text-amber-300 leading-tight">
                      Watch: {labile.map((l) => l.abbr).join(', ')} may partially cleave
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. Full Fluid Orthogonality Matrix (Adjusts to monitor width without horizontal scrolling) */}
      <section
        aria-label="Protecting group full matrix"
        className="surface-card rounded-2xl overflow-hidden"
      >
        <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-slate-100">
              Showing {filteredGroups.length} protecting group{filteredGroups.length === 1 ? '' : 's'}
            </strong>
            <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>Click any row for installation, cleavage &amp; notes · Check box to compare</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-bold">
                ✓
              </span>
              <span>Orthogonal (Stable)</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-500/35 text-amber-700 dark:text-amber-300 font-mono text-[11px] font-bold">
                ~
              </span>
              <span>Labile / Substrate-dependent</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-500/35 text-rose-700 dark:text-rose-300 font-mono text-[11px] font-bold">
                ×
              </span>
              <span>Cleaved</span>
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full table-auto text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-[11px] text-slate-600 dark:text-slate-300">
                <th className="py-2 px-2.5 font-semibold">PG / Target</th>
                <th className="py-2 px-2 font-semibold whitespace-nowrap">Exact Δ Mass</th>
                <th className="py-2 px-2 font-semibold">Diagnostic NMR (δ ppm)</th>
                {PG_CONDITIONS.map((c) => (
                  <th
                    key={c.id}
                    title={`${c.label}: ${c.examples}`}
                    className="py-2 px-1 font-semibold text-center leading-tight align-bottom"
                  >
                    <div className="text-[10px] text-slate-700 dark:text-slate-200">{c.label}</div>
                    <div className="text-[9.5px] font-mono font-normal text-slate-400 dark:text-slate-500">
                      {c.shortLabel}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredGroups.map((pg) => {
                const isExpanded = expandedRowId === pg.id;
                const isCompared = compareIds.includes(pg.id);
                return (
                  <React.Fragment key={pg.id}>
                    <tr
                      onClick={() => setExpandedRowId((cur) => (cur === pg.id ? null : pg.id))}
                      className={`cursor-pointer transition-colors ${
                        isExpanded
                          ? 'bg-indigo-50/45 dark:bg-indigo-950/35'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-1.5 px-2.5 align-middle">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={isCompared}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleCompare(pg.id)}
                            aria-label={`Include ${pg.abbr} in orthogonality checker`}
                            title="Compare in Orthogonality Checker"
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
                          />
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-slate-100 leading-tight">
                              {pg.abbr}{' '}
                              <span className="font-normal text-[11px] text-slate-500 dark:text-slate-400">
                                · {pg.target}
                              </span>
                            </div>
                            <div className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-tight">
                              {pg.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td
                        className="py-1.5 px-2 font-mono tabular-nums whitespace-nowrap align-middle"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyMass(pg);
                        }}
                        title="Click to copy exact mass change"
                      >
                        <div className="inline-flex items-center gap-1 text-[11px] text-slate-900 dark:text-slate-100 font-semibold hover:text-indigo-600 dark:hover:text-indigo-400">
                          <span>+{pg.massDelta.toFixed(4)}</span>
                          <Copy className="w-2.5 h-2.5 text-slate-400 shrink-0" aria-hidden="true" />
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                          {copiedId === pg.id ? 'Copied!' : `+${pg.formulaAdded}`}
                        </div>
                      </td>
                      <td className="py-1.5 px-2 font-mono text-[10.5px] text-slate-700 dark:text-slate-300 leading-snug align-middle">
                        <div>¹H: {pg.nmr1H}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          ¹³C: {pg.nmr13C}
                        </div>
                      </td>
                      {PG_CONDITIONS.map((c) => {
                        const st = pg.stability[c.id];
                        return (
                          <td key={c.id} className="py-1.5 px-0.5 text-center align-middle">
                            {st === 'CLEAVED' ? (
                              <span
                                title={`${pg.abbr} under ${c.label}: Cleaved`}
                                aria-label="Cleaved"
                                className="inline-flex items-center justify-center gap-0.5 min-w-[26px] 2xl:px-1.5 h-6 rounded bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-500/35 text-rose-700 dark:text-rose-200 font-mono text-[11px] font-bold"
                              >
                                <X className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span className="hidden 2xl:inline text-[10px] font-semibold">Clv</span>
                              </span>
                            ) : st === 'LABILE' ? (
                              <span
                                title={`${pg.abbr} under ${c.label}: Labile / Substrate-dependent`}
                                aria-label="Labile"
                                className="inline-flex items-center justify-center gap-0.5 min-w-[26px] 2xl:px-1.5 h-6 rounded bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-500/35 text-amber-700 dark:text-amber-200 font-mono text-[11px] font-bold"
                              >
                                <Minus className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span className="hidden 2xl:inline text-[10px] font-semibold">Lab</span>
                              </span>
                            ) : (
                              <span
                                title={`${pg.abbr} under ${c.label}: Stable / Orthogonal`}
                                aria-label="Stable"
                                className="inline-flex items-center justify-center gap-0.5 min-w-[26px] 2xl:px-1.5 h-6 rounded bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-200 font-mono text-[11px] font-bold"
                              >
                                <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span className="hidden 2xl:inline text-[10px] font-semibold">OK</span>
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {isExpanded && (
                      <tr className="bg-slate-50/70 dark:bg-slate-900/70">
                        <td colSpan={3 + PG_CONDITIONS.length} className="px-4 py-2.5">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                            <div>
                              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                                Installation
                              </div>
                              <div className="text-slate-800 dark:text-slate-200">{pg.install}</div>
                            </div>
                            <div>
                              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                                Standard Cleavage
                              </div>
                              <div className="text-slate-800 dark:text-slate-200">{pg.cleave}</div>
                            </div>
                            <div>
                              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                                Analytical &amp; Orthogonality Notes
                              </div>
                              <div className="text-slate-700 dark:text-slate-300">{pg.notes}</div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
