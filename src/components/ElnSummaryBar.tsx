import React, { useState } from 'react';
import {
  CalculatedAdductRow,
  ToleranceWindow,
  formatElnSummary,
} from '../utils/lcmsEngine';
import { Check, Copy } from 'lucide-react';

interface ElnSummaryBarProps {
  expectedNeutralMass: number | null;
  targetMass: number | null;
  observedMzStr: string;
  extraObservedPeaks?: string[];
  tolerance: ToleranceWindow;
  rows: CalculatedAdductRow[];
}

export const ElnSummaryBar: React.FC<ElnSummaryBarProps> = ({
  expectedNeutralMass,
  targetMass,
  observedMzStr,
  extraObservedPeaks = [],
  tolerance,
  rows,
}) => {
  const [copied, setCopied] = useState(false);

  const elnText = formatElnSummary(
    expectedNeutralMass,
    observedMzStr,
    rows,
    tolerance,
    targetMass,
    extraObservedPeaks
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(elnText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = elnText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      id="eln-summary"
      aria-label="Electronic Lab Notebook summary"
      className="surface-card rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
          ELN One-Line Summary
        </div>
        <div className="font-mono text-xs sm:text-[13px] text-slate-900 dark:text-slate-100 break-words">
          {elnText}
        </div>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
          copied
            ? 'bg-emerald-600 text-white shadow-xs'
            : 'bg-slate-900 dark:bg-indigo-600 text-white hover:bg-slate-800 dark:hover:bg-indigo-500 shadow-xs'
        }`}
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            Copied to Clipboard
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            Copy for ELN
          </>
        )}
      </button>
    </section>
  );
};
