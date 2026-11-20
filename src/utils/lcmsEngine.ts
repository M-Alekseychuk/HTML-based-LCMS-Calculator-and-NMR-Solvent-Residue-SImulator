export type IonMode = 'ESI+' | 'ESI-';
export type ModeFilter = 'All' | IonMode;
export type ToleranceWindow = 0.3 | 0.05;
export type AdductCategory =
  | 'Molecular Ion'
  | 'Solvent Adduct'
  | 'Counterion / Salt'
  | 'Multimer / Cluster'
  | 'Fragment / Loss'
  | 'Custom Import';

export interface AdductRule {
  id: string;
  name: string;
  formulaExpr: string;
  mode: IonMode;
  charge: number;
  chargeLabel: string;
  mult: number;
  offset: number;
  atomicFormulaAdded: string;
  category: AdductCategory;
  source: 'excel' | 'extended' | 'custom';
  diagnosticHint: string;
  satellites: string[];
}

export interface CalculatedAdductRow {
  rule: AdductRule;
  calculatedMz: number | null;
  deltaDa: number | null;
  absDelta: number | null;
  ppmError: number | null;
  isStdMatch: boolean;
  matchedStdPeakIndex: number | null;
  matchedStdPeakValue: number | null;
  targetCalculatedMz: number | null;
  targetDeltaDa: number | null;
  targetAbsDelta: number | null;
  targetPpmError: number | null;
  isTargetMatch: boolean;
  matchedTargetPeakIndex: number | null;
  matchedTargetPeakValue: number | null;
  isMatch: boolean;
  isReference: boolean;
  reverseNeutralM: number | null;
}

export interface ReverseDeltaCandidate {
  id: string;
  label: string;
  deltaDa: number;
  reference: 'Neutral M' | 'Protonated [M+H]+' | 'Deprotonated [M-H]-';
  errorDa: number;
  absErrorDa: number;
  formulaChange: string;
  explanation: string;
}

export interface CalculatorInputs {
  startingMass: string;
  targetMass: string;
  manualOffset: string;
  observedMz: string;
  extraObservedPeaks: string[];
  tolerance: ToleranceWindow;
  modeFilter: ModeFilter;
  activeTab: IonMode;
  includeExtended: boolean;
  searchQuery: string;
}

export const DEFAULT_INPUTS: CalculatorInputs = {
  startingMass: '442.9925',
  targetMass: '',
  manualOffset: '0',
  observedMz: '',
  extraObservedPeaks: [],
  tolerance: 0.3,
  modeFilter: 'All',
  activeTab: 'ESI+',
  includeExtended: true,
  searchQuery: '',
};

export interface SavedReactionSlot {
  id: string;
  name: string;
  inputs: CalculatorInputs;
  isotopeCounts: IsotopeCounts;
  savedAt: string;
}

export const EXCEL_ADDUCT_RULES: AdductRule[] = [
  // 1. Positive ion mode (31 entries directly from Table 1 Excel sheet)
  {
    id: 'pos_m_3h',
    name: '[M+3H]3+',
    formulaExpr: 'M/3 + 1.007276',
    mode: 'ESI+',
    charge: 3,
    chargeLabel: '3+',
    mult: 1 / 3,
    offset: 1.007276,
    atomicFormulaAdded: '+3 H+ (z=3)',
    category: 'Molecular Ion',
    source: 'excel',
    diagnosticHint: 'Triply protonated species common for peptides, polyamines, and macrocycles. Verify 0.33 Da isotope spacing.',
    satellites: ['[M+2H]2+', '[M+H]+', '[M+2H+Na]3+'],
  },
  {
    id: 'pos_m_2h_na',
    name: '[M+2H+Na]3+',
    formulaExpr: 'M/3 + 8.334590',
    mode: 'ESI+',
    charge: 3,
    chargeLabel: '3+',
    mult: 1 / 3,
    offset: 8.334590,
    atomicFormulaAdded: '+2 H+ + Na+ (z=3)',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Mixed proton/sodium triply charged adduct. Check for 0.33 Da isotope spacing.',
    satellites: ['[M+3H]3+', '[M+H+Na]2+', '[M+Na]+'],
  },
  {
    id: 'pos_m_h_2na',
    name: '[M+H+2Na]3+',
    formulaExpr: 'M/3 + 15.662453',
    mode: 'ESI+',
    charge: 3,
    chargeLabel: '3+',
    mult: 1 / 3,
    offset: 15.662453,
    atomicFormulaAdded: '+H+ + 2 Na+ (z=3)',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Disodium + proton triply charged ion observed in high-salt samples.',
    satellites: ['[M+2H+Na]3+', '[M+3Na]3+', '[M+2Na]2+'],
  },
  {
    id: 'pos_m_3na',
    name: '[M+3Na]3+',
    formulaExpr: 'M/3 + 22.989218',
    mode: 'ESI+',
    charge: 3,
    chargeLabel: '3+',
    mult: 1 / 3,
    offset: 22.989218,
    atomicFormulaAdded: '+3 Na+ (z=3)',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Trisodium triply charged ion seen with polyethers, crown-like scaffolds, or sodium salts.',
    satellites: ['[M+2Na]2+', '[M+Na]+', '[M+H+2Na]3+'],
  },
  {
    id: 'pos_m_2h',
    name: '[M+2H]2+',
    formulaExpr: 'M/2 + 1.007276',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 1.007276,
    atomicFormulaAdded: '+2 H+ (z=2)',
    category: 'Molecular Ion',
    source: 'excel',
    diagnosticHint: 'Doubly protonated ion for molecules with two basic sites. Look for 0.50 Da M+1 isotope peaks.',
    satellites: ['[M+H]+', '[M+H+Na]2+', '[M+MeCN+2H]2+'],
  },
  {
    id: 'pos_m_h_nh4',
    name: '[M+H+NH4]2+',
    formulaExpr: 'M/2 + 9.520550',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 9.520550,
    atomicFormulaAdded: '+H+ + NH4+ (z=2)',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Common in ammonium formate/acetate buffered mobile phases.',
    satellites: ['[M+2H]2+', '[M+NH4]+', '[M+H]+'],
  },
  {
    id: 'pos_m_h_na',
    name: '[M+H+Na]2+',
    formulaExpr: 'M/2 + 11.998247',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 11.998247,
    atomicFormulaAdded: '+H+ + Na+ (z=2)',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Mixed proton/sodium doubly charged adduct (+10.99 m/z above [M+2H]2+).',
    satellites: ['[M+2H]2+', '[M+2Na]2+', '[M+Na]+'],
  },
  {
    id: 'pos_m_h_k',
    name: '[M+H+K]2+',
    formulaExpr: 'M/2 + 19.985217',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 19.985217,
    atomicFormulaAdded: '+H+ + K+ (z=2)',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Mixed proton/potassium doubly charged adduct.',
    satellites: ['[M+2H]2+', '[M+H+Na]2+', '[M+K]+'],
  },
  {
    id: 'pos_m_acn_2h',
    name: '[M+MeCN+2H]2+',
    formulaExpr: 'M/2 + 21.520550',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 21.520550,
    atomicFormulaAdded: '+C2H3N + 2 H+ (z=2)',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Acetonitrile solvate of the doubly protonated ion (+20.51 m/z above [M+2H]2+).',
    satellites: ['[M+2H]2+', '[M+MeCN+H]+', '[M+2MeCN+2H]2+'],
  },
  {
    id: 'pos_m_2na',
    name: '[M+2Na]2+',
    formulaExpr: 'M/2 + 22.989218',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 22.989218,
    atomicFormulaAdded: '+2 Na+ (z=2)',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Disodium doubly charged adduct; check for [M+Na]+ at 2x m/z minus 22.99.',
    satellites: ['[M+Na]+', '[M+H+Na]2+', '[M+2H]2+'],
  },
  {
    id: 'pos_m_2acn_2h',
    name: '[M+2MeCN+2H]2+',
    formulaExpr: 'M/2 + 42.033823',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 42.033823,
    atomicFormulaAdded: '+2 C2H3N + 2 H+ (z=2)',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Bis-acetonitrile cluster on doubly charged ion.',
    satellites: ['[M+MeCN+2H]2+', '[M+2H]2+', '[M+3MeCN+2H]2+'],
  },
  {
    id: 'pos_m_3acn_2h',
    name: '[M+3MeCN+2H]2+',
    formulaExpr: 'M/2 + 62.547097',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 62.547097,
    atomicFormulaAdded: '+3 C2H3N + 2 H+ (z=2)',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Tris-acetonitrile cluster on doubly charged ion.',
    satellites: ['[M+2MeCN+2H]2+', '[M+MeCN+2H]2+', '[M+2H]2+'],
  },
  {
    id: 'pos_m_h',
    name: '[M+H]+',
    formulaExpr: 'M + 1.007276',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 1.007276,
    atomicFormulaAdded: '+H+',
    category: 'Molecular Ion',
    source: 'excel',
    diagnosticHint: 'Primary protonated molecular ion in ESI+. Confirm with +21.98 Da [M+Na]+ and +37.96 Da [M+K]+ satellites.',
    satellites: ['[M+Na]+', '[M+K]+', '[M+NH4]+', '[M+MeCN+H]+'],
  },
  {
    id: 'pos_m_nh4',
    name: '[M+NH4]+',
    formulaExpr: 'M + 18.033823',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 18.033823,
    atomicFormulaAdded: '+NH4+',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Ammonium adduct (+17.03 Da above [M+H]+). Very common for neutral esters, lactones, sugars, and ammonium buffers.',
    satellites: ['[M+H]+', '[M+Na]+', '[M+K]+'],
  },
  {
    id: 'pos_m_na',
    name: '[M+Na]+',
    formulaExpr: 'M + 22.989218',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 22.989218,
    atomicFormulaAdded: '+Na+',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Sodiated adduct (+21.98 Da above [M+H]+). Often base peak for weakly basic oxygen-rich molecules.',
    satellites: ['[M+H]+', '[M+K]+', '[M+MeCN+Na]+', '[2M+Na]+'],
  },
  {
    id: 'pos_m_meoh_h',
    name: '[M+MeOH+H]+',
    formulaExpr: 'M + 33.033489',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 33.033489,
    atomicFormulaAdded: '+CH4O + H+',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Methanol solvent adduct (+32.03 Da above [M+H]+). Observed in MeOH/H2O eluents or MeOH sample prep.',
    satellites: ['[M+H]+', '[M+Na]+', '[M+MeOH+Na]+'],
  },
  {
    id: 'pos_m_k',
    name: '[M+K]+',
    formulaExpr: 'M + 38.963158',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 38.963158,
    atomicFormulaAdded: '+K+',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Potassiated adduct (+37.96 Da above [M+H]+; +15.97 Da above [M+Na]+). Watch for 41K (+2 Da, ~7%) isotope.',
    satellites: ['[M+Na]+', '[M+H]+', '[M+2K-H]+'],
  },
  {
    id: 'pos_m_acn_h',
    name: '[M+MeCN+H]+',
    formulaExpr: 'M + 42.033823',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 42.033823,
    atomicFormulaAdded: '+C2H3N + H+',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Acetonitrile adduct (+41.03 Da above [M+H]+). Frequently appears in MeCN gradient runs alongside [M+H]+.',
    satellites: ['[M+H]+', '[M+MeCN+Na]+', '[M+2MeCN+H]+'],
  },
  {
    id: 'pos_m_2na_h',
    name: '[M+2Na-H]+',
    formulaExpr: 'M + 44.971160',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 44.971160,
    atomicFormulaAdded: '+2 Na+ - H+',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Disodium salt ion (+21.98 Da above [M+Na]+). Typical for carboxylic acids, phosphates, or NaOH-quenched reactions.',
    satellites: ['[M+Na]+', '[M+H]+', '[M+Na-2H]-'],
  },
  {
    id: 'pos_m_isoprop_h',
    name: '[M+iPrOH+H]+',
    formulaExpr: 'M + 61.06534',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 61.06534,
    atomicFormulaAdded: '+C3H8O + H+',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Isopropanol solvent adduct (+60.06 Da above [M+H]+). Common with iPrOH wash or chiral/NP-LC-MS eluents.',
    satellites: ['[M+H]+', '[M+iPrOH+Na+H]+', '[M+Na]+'],
  },
  {
    id: 'pos_m_acn_na',
    name: '[M+MeCN+Na]+',
    formulaExpr: 'M + 64.015765',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 64.015765,
    atomicFormulaAdded: '+C2H3N + Na+',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Acetonitrile + sodium cluster (+41.03 Da above [M+Na]+). Very common when [M+Na]+ is dominant.',
    satellites: ['[M+Na]+', '[M+MeCN+H]+', '[M+H]+'],
  },
  {
    id: 'pos_m_2k_h',
    name: '[M+2K-H]+',
    formulaExpr: 'M + 76.919040',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 76.919040,
    atomicFormulaAdded: '+2 K+ - H+',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Dipotassium salt ion (+37.96 Da above [M+K]+). Observed in K2CO3/KOH workups.',
    satellites: ['[M+K]+', '[M+Na]+', '[M+K-2H]-'],
  },
  {
    id: 'pos_m_dmso_h',
    name: '[M+DMSO+H]+',
    formulaExpr: 'M + 79.02122',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 79.02122,
    atomicFormulaAdded: '+C2H6OS + H+',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'DMSO solvate (+78.01 Da above [M+H]+). Common when samples are dissolved in DMSO.',
    satellites: ['[M+H]+', '[M+DMSO+Na]+', '[M+Na]+'],
  },
  {
    id: 'pos_m_2acn_h',
    name: '[M+2MeCN+H]+',
    formulaExpr: 'M + 83.060370',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 83.060370,
    atomicFormulaAdded: '+2 C2H3N + H+',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Bis-acetonitrile solvate (+41.03 Da above [M+MeCN+H]+).',
    satellites: ['[M+MeCN+H]+', '[M+H]+', '[M+MeCN+Na]+'],
  },
  {
    id: 'pos_m_isoprop_na_h',
    name: '[M+iPrOH+Na+H]+',
    formulaExpr: 'M + 84.05511',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 84.05511,
    atomicFormulaAdded: '+C3H8O + Na+ + H+ (monocation)',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Isopropanol + sodium cluster from Excel Table 1.',
    satellites: ['[M+iPrOH+H]+', '[M+Na]+', '[M+H]+'],
  },
  {
    id: 'pos_2m_h',
    name: '[2M+H]+',
    formulaExpr: '2M + 1.007276',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 2,
    offset: 1.007276,
    atomicFormulaAdded: 'Dimer + H+',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Proton-bound homodimer. Common at high sample concentration (>1 mg/mL).',
    satellites: ['[M+H]+', '[2M+Na]+', '[2M+NH4]+'],
  },
  {
    id: 'pos_2m_nh4',
    name: '[2M+NH4]+',
    formulaExpr: '2M + 18.033823',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 2,
    offset: 18.033823,
    atomicFormulaAdded: 'Dimer + NH4+',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Ammonium-bridged homodimer.',
    satellites: ['[M+NH4]+', '[2M+H]+', '[2M+Na]+'],
  },
  {
    id: 'pos_2m_na',
    name: '[2M+Na]+',
    formulaExpr: '2M + 22.989218',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 2,
    offset: 22.989218,
    atomicFormulaAdded: 'Dimer + Na+',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Sodium-bridged homodimer — frequently stronger than [2M+H]+ for alcohols/esters/peptides.',
    satellites: ['[M+Na]+', '[2M+H]+', '[2M+K]+'],
  },
  {
    id: 'pos_2m_k',
    name: '[2M+K]+',
    formulaExpr: '2M + 38.963158',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 2,
    offset: 38.963158,
    atomicFormulaAdded: 'Dimer + K+',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Potassium-bridged homodimer.',
    satellites: ['[M+K]+', '[2M+Na]+', '[2M+H]+'],
  },
  {
    id: 'pos_2m_acn_h',
    name: '[2M+MeCN+H]+',
    formulaExpr: '2M + 42.033823',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 2,
    offset: 42.033823,
    atomicFormulaAdded: 'Dimer + C2H3N + H+',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Acetonitrile-solvated proton-bound dimer.',
    satellites: ['[2M+H]+', '[M+MeCN+H]+', '[2M+MeCN+Na]+'],
  },
  {
    id: 'pos_2m_acn_na',
    name: '[2M+MeCN+Na]+',
    formulaExpr: '2M + 64.015765',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 2,
    offset: 64.015765,
    atomicFormulaAdded: 'Dimer + C2H3N + Na+',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Acetonitrile-solvated sodiated dimer.',
    satellites: ['[2M+Na]+', '[M+MeCN+Na]+', '[2M+MeCN+H]+'],
  },

  // 2. Negative ion mode (15 entries directly from Table 1 Excel sheet)
  {
    id: 'neg_m_3h',
    name: '[M-3H]3-',
    formulaExpr: 'M/3 - 1.007276',
    mode: 'ESI-',
    charge: 3,
    chargeLabel: '3-',
    mult: 1 / 3,
    offset: -1.007276,
    atomicFormulaAdded: '-3 H+ (z=3)',
    category: 'Molecular Ion',
    source: 'excel',
    diagnosticHint: 'Triply deprotonated ion (polyacids, sulfates, oligonucleotides). Verify 0.33 Da isotope spacing.',
    satellites: ['[M-2H]2-', '[M-H]-'],
  },
  {
    id: 'neg_m_2h',
    name: '[M-2H]2-',
    formulaExpr: 'M/2 - 1.007276',
    mode: 'ESI-',
    charge: 2,
    chargeLabel: '2-',
    mult: 0.5,
    offset: -1.007276,
    atomicFormulaAdded: '-2 H+ (z=2)',
    category: 'Molecular Ion',
    source: 'excel',
    diagnosticHint: 'Doubly deprotonated ion for diacids/bis-sulfonamides. Verify 0.50 Da isotope spacing.',
    satellites: ['[M-H]-', '[M+Na-2H]-', '[M-3H]3-'],
  },
  {
    id: 'neg_m_h2o_h',
    name: '[M-H2O-H]-',
    formulaExpr: 'M - 19.018390',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -19.018390,
    atomicFormulaAdded: '-H2O - H+',
    category: 'Fragment / Loss',
    source: 'excel',
    diagnosticHint: 'Dehydrated deprotonated ion (-18.01 Da below [M-H]-). Common for alcohols, beta-hydroxy acids, and boronic acids.',
    satellites: ['[M-H]-', '[M+FA-H]-'],
  },
  {
    id: 'neg_m_h',
    name: '[M-H]-',
    formulaExpr: 'M - 1.007276',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -1.007276,
    atomicFormulaAdded: '-H+',
    category: 'Molecular Ion',
    source: 'excel',
    diagnosticHint: 'Primary deprotonated molecular ion in ESI-. Check for [M+FA-H]- (+46.01 Da above [M-H]-) or [M+Cl]- (+35.98 Da).',
    satellites: ['[M+FA-H]-', '[M+Cl]-', '[M+AcOH-H]-', '[2M-H]-'],
  },
  {
    id: 'neg_m_na_2h',
    name: '[M+Na-2H]-',
    formulaExpr: 'M + 20.974666',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 20.974666,
    atomicFormulaAdded: '+Na+ - 2 H+',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Monosodium salt anion (+21.98 Da above [M-H]-). Seen with diacids or phenolic/sulfonic salts.',
    satellites: ['[M-H]-', '[M-2H]2-', '[M+K-2H]-'],
  },
  {
    id: 'neg_m_cl',
    name: '[M+Cl]-',
    formulaExpr: 'M + 34.969402',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 34.969402,
    atomicFormulaAdded: '+Cl-',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Chloride adduct (+35.98 Da above [M-H]-). Look for unmistakable 3:1 M / M+2 isotope pattern (35Cl/37Cl)!',
    satellites: ['[M-H]-', '[M+FA-H]-', '[M+Br]-'],
  },
  {
    id: 'neg_m_k_2h',
    name: '[M+K-2H]-',
    formulaExpr: 'M + 36.948606',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 36.948606,
    atomicFormulaAdded: '+K+ - 2 H+',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Monopotassium salt anion (+37.96 Da above [M-H]-).',
    satellites: ['[M-H]-', '[M+Na-2H]-'],
  },
  {
    id: 'neg_m_fa_h',
    name: '[M+FA-H]-',
    formulaExpr: 'M + 44.998201',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 44.998201,
    atomicFormulaAdded: '+HCOO- (CH2O2 - H+)',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Formate adduct (+46.01 Da above [M-H]-). Standard adduct in 0.1% formic acid LC-MS methods for neutral/weakly acidic compounds.',
    satellites: ['[M-H]-', '[2M+FA-H]-', '[M+Cl]-'],
  },
  {
    id: 'neg_m_hac_h',
    name: '[M+AcOH-H]-',
    formulaExpr: 'M + 59.013851',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 59.013851,
    atomicFormulaAdded: '+CH3COO- (C2H4O2 - H+)',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Acetate adduct (+60.02 Da above [M-H]-). Standard adduct in ammonium acetate / AcOH buffered methods.',
    satellites: ['[M-H]-', '[2M+AcOH-H]-', '[M+FA-H]-'],
  },
  {
    id: 'neg_m_br',
    name: '[M+Br]-',
    formulaExpr: 'M + 78.918885',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 78.918885,
    atomicFormulaAdded: '+Br-',
    category: 'Counterion / Salt',
    source: 'excel',
    diagnosticHint: 'Bromide adduct. Look for unmistakable 1:1 M / M+2 isotope doublet (79Br/81Br)!',
    satellites: ['[M-H]-', '[M+Cl]-'],
  },
  {
    id: 'neg_m_tfa_h',
    name: '[M+TFA-H]-',
    formulaExpr: 'M + 112.985586',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 112.985586,
    atomicFormulaAdded: '+CF3COO- (C2HF3O2 - H+)',
    category: 'Solvent Adduct',
    source: 'excel',
    diagnosticHint: 'Trifluoroacetate adduct (+113.99 Da above [M-H]-). Very common in 0.1% TFA HPLC/LC-MS runs.',
    satellites: ['[M-H]-', '[M+2TFA-H]-'],
  },
  {
    id: 'neg_2m_h',
    name: '[2M-H]-',
    formulaExpr: '2M - 1.007276',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 2,
    offset: -1.007276,
    atomicFormulaAdded: 'Dimer - H+',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Deprotonated homodimer. Very typical for carboxylic acids (strong H-bonded dimer).',
    satellites: ['[M-H]-', '[2M+FA-H]-', '[3M-H]-'],
  },
  {
    id: 'neg_2m_fa_h',
    name: '[2M+FA-H]-',
    formulaExpr: '2M + 44.998201',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 2,
    offset: 44.998201,
    atomicFormulaAdded: 'Dimer + HCOO-',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Formate-bridged homodimer.',
    satellites: ['[M+FA-H]-', '[2M-H]-', '[M-H]-'],
  },
  {
    id: 'neg_2m_hac_h',
    name: '[2M+AcOH-H]-',
    formulaExpr: '2M + 59.013851',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 2,
    offset: 59.013851,
    atomicFormulaAdded: 'Dimer + CH3COO-',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Acetate-bridged homodimer.',
    satellites: ['[M+AcOH-H]-', '[2M-H]-', '[M-H]-'],
  },
  {
    id: 'neg_3m_h',
    name: '[3M-H]-',
    formulaExpr: '3M - 1.007276',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 3,
    offset: -1.007276,
    atomicFormulaAdded: 'Trimer - H+',
    category: 'Multimer / Cluster',
    source: 'excel',
    diagnosticHint: 'Deprotonated homotrimer seen in concentrated acid/phenolic samples.',
    satellites: ['[2M-H]-', '[M-H]-'],
  },
];

// Fix chargeLabel typo on neg_m_hac_h above during creation -> wait let's check line 433: it had '1+' instead of '1-'. Let's fix it right away before saving! No, wait, we are writing the file right now, let's make sure chargeLabel is '1-'.
export const EXTENDED_ADDUCT_RULES: AdductRule[] = [
  // Common ESI+ Solvent Adducts, Counterions & In-Source Fragmentations
  {
    id: 'ext_pos_m_h_h2o',
    name: '[M+H-H2O]+',
    formulaExpr: 'M - 17.003289',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -17.003289,
    atomicFormulaAdded: '+H+ - H2O',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source dehydration (-18.01 Da from [M+H]+). Classic for tertiary/benzylic alcohols, aldols, and diols.',
    satellites: ['[M+H]+', '[M+Na]+', '[M+H-2H2O]+'],
  },
  {
    id: 'ext_pos_m_h_2h2o',
    name: '[M+H-2H2O]+',
    formulaExpr: 'M - 35.013853',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -35.013853,
    atomicFormulaAdded: '+H+ - 2 H2O',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'Double in-source dehydration (-36.02 Da from [M+H]+).',
    satellites: ['[M+H-H2O]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_h_nh3',
    name: '[M+H-NH3]+',
    formulaExpr: 'M - 16.019273',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -16.019273,
    atomicFormulaAdded: '+H+ - NH3',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source deamination (-17.03 Da from [M+H]+). Common for primary benzylamines, ureas, and primary amides.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_h_tbu',
    name: '[M+H-tBu]+',
    formulaExpr: 'M - 55.055324',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -55.055324,
    atomicFormulaAdded: '+H+ - C4H8',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'Loss of isobutylene (-56.06 Da from [M+H]+). Signature diagnostic peak for Boc groups and tert-butyl esters!',
    satellites: ['[M+H]+', '[M+Na]+', '[M+H-Boc]+'],
  },
  {
    id: 'ext_pos_m_h_boc',
    name: '[M+H-Boc]+',
    formulaExpr: 'M - 99.045153',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -99.045153,
    atomicFormulaAdded: '+H+ - C5H8O2',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'Full in-source Boc cleavage (-100.05 Da from [M+H]+). Often co-occurs with [M+H-tBu]+ and [M+Na]+.',
    satellites: ['[M+H]+', '[M+H-tBu]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_h_co',
    name: '[M+H-CO]+',
    formulaExpr: 'M - 26.987639',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -26.987639,
    atomicFormulaAdded: '+H+ - CO',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'Carbon monoxide loss (-27.99 Da from [M+H]+). Seen in aldehydes, formates, and acylium ions.',
    satellites: ['[M+H]+'],
  },
  {
    id: 'ext_pos_m_h_co2',
    name: '[M+H-CO2]+',
    formulaExpr: 'M - 42.982553',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -42.982553,
    atomicFormulaAdded: '+H+ - CO2',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source decarboxylation (-43.99 Da from [M+H]+).',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_acn_nh4',
    name: '[M+MeCN+NH4]+',
    formulaExpr: 'M + 59.060372',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 59.060372,
    atomicFormulaAdded: '+C2H3N + NH4+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetonitrile + ammonium cluster (+59.06 Da above M). Common in NH4OAc/MeCN gradients.',
    satellites: ['[M+NH4]+', '[M+MeCN+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_meoh_na',
    name: '[M+MeOH+Na]+',
    formulaExpr: 'M + 55.015433',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 55.015433,
    atomicFormulaAdded: '+CH4O + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Methanol + sodium cluster (+32.03 Da above [M+Na]+).',
    satellites: ['[M+Na]+', '[M+MeOH+H]+'],
  },
  {
    id: 'ext_pos_m_dmso_na',
    name: '[M+DMSO+Na]+',
    formulaExpr: 'M + 101.003154',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 101.003154,
    atomicFormulaAdded: '+C2H6OS + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'DMSO + sodium cluster (+78.01 Da above [M+Na]+).',
    satellites: ['[M+Na]+', '[M+DMSO+H]+'],
  },
  {
    id: 'ext_pos_m_etoh_h',
    name: '[M+EtOH+H]+',
    formulaExpr: 'M + 47.049141',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 47.049141,
    atomicFormulaAdded: '+C2H6O + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Ethanol adduct (+46.04 Da above [M+H]+).',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_acetone_h',
    name: '[M+Acetone+H]+',
    formulaExpr: 'M + 59.049141',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 59.049141,
    atomicFormulaAdded: '+C3H6O + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetone adduct (+58.04 Da above [M+H]+).',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_dmf_h',
    name: '[M+DMF+H]+',
    formulaExpr: 'M + 74.060040',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 74.060040,
    atomicFormulaAdded: '+C3H7NO + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'DMF adduct (+73.05 Da above [M+H]+). Common in crude reaction aliquots from DMF.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_fa_h',
    name: '[M+FA+H]+',
    formulaExpr: 'M + 47.012755',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 47.012755,
    atomicFormulaAdded: '+CH2O2 + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Formic acid adduct (+46.01 Da above [M+H]+).',
    satellites: ['[M+H]+', '[M+FA-H]-'],
  },
  {
    id: 'ext_pos_m_tea_h',
    name: '[M+TEA+H]+',
    formulaExpr: 'M + 102.127725',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 102.127725,
    atomicFormulaAdded: '+C6H15N + H+',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Triethylamine cluster (+101.12 Da above [M+H]+). Very common from Et3N columns or reactions; look for m/z 102.13 free TEA.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_dipea_h',
    name: '[M+DIPEA+H]+',
    formulaExpr: 'M + 130.159026',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 130.159026,
    atomicFormulaAdded: '+C8H19N + H+',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Hunig\'s base (DIPEA) cluster (+129.15 Da above [M+H]+). Watch for m/z 130.16 background peak.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_li',
    name: '[M+Li]+',
    formulaExpr: 'M + 7.015454',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 7.015454,
    atomicFormulaAdded: '+Li+',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Lithium adduct (+6.01 Da above [M+H]+). Observed after LiOH/LiAlH4/n-BuLi workups.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_ag',
    name: '[M+Ag]+',
    formulaExpr: 'M + 106.904543',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 106.904543,
    atomicFormulaAdded: '+107Ag+',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Silver adduct for olefins/alkynes. Look for unmistakable ~1:1 doublet at M+107 / M+109 (107Ag/109Ag)!',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_rad',
    name: '[M]•+',
    formulaExpr: 'M - 0.000549',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -0.000549,
    atomicFormulaAdded: '-e-',
    category: 'Molecular Ion',
    source: 'extended',
    diagnosticHint: 'Radical cation formed by one-electron oxidation (ferrocenes, triarylamines, porphyrins, polyaromatics).',
    satellites: ['[M+H]+'],
  },
  {
    id: 'ext_pos_m_2h_h2o',
    name: '[M+2H-H2O]2+',
    formulaExpr: 'M/2 - 7.998007',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: -7.998007,
    atomicFormulaAdded: '+2 H+ - H2O (z=2)',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'Doubly charged dehydration (-9.01 m/z below [M+2H]2+).',
    satellites: ['[M+2H]2+', '[M+H-H2O]+'],
  },
  {
    id: 'ext_pos_m_h2o_h',
    name: '[M+H2O+H]+',
    formulaExpr: 'M + 19.017841',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 19.017841,
    atomicFormulaAdded: '+H2O + H+ (H3O+)',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Hydrated protonated adduct (+18.01 Da above [M+H]+). Common for aldehydes, ketones (hydrate), boronic acids, and polar H-bond acceptors.',
    satellites: ['[M+H]+', '[M+NH4]+', '[M+H2O+Na]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_h2o_nh4',
    name: '[M+H2O+NH4]+',
    formulaExpr: 'M + 36.044388',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 36.044388,
    atomicFormulaAdded: '+H2O + NH4+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Water + ammonium cluster (+18.01 Da above [M+NH4]+).',
    satellites: ['[M+NH4]+', '[M+H2O+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_2h2o_h',
    name: '[M+2H2O+H]+',
    formulaExpr: 'M + 37.028406',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 37.028406,
    atomicFormulaAdded: '+2 H2O + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Dihydrate protonated cluster (+36.02 Da above [M+H]+).',
    satellites: ['[M+H2O+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_h2o_na',
    name: '[M+H2O+Na]+',
    formulaExpr: 'M + 40.999783',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 40.999783,
    atomicFormulaAdded: '+H2O + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Water + sodium adduct (+18.01 Da above [M+Na]+).',
    satellites: ['[M+Na]+', '[M+H2O+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_hac_h',
    name: '[M+AcOH+H]+',
    formulaExpr: 'M + 61.028405',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 61.028405,
    atomicFormulaAdded: '+C2H4O2 + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetic acid solvent adduct (+60.02 Da above [M+H]+). Common in AcOH/NH4OAc methods.',
    satellites: ['[M+H]+', '[M+AcOH+Na]+', '[M+AcOH-H]-'],
  },
  {
    id: 'ext_pos_m_2meoh_h',
    name: '[M+2MeOH+H]+',
    formulaExpr: 'M + 65.059706',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 65.059706,
    atomicFormulaAdded: '+2 CH4O + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Bis-methanol cluster (+32.03 Da above [M+MeOH+H]+).',
    satellites: ['[M+MeOH+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_fa_na',
    name: '[M+FA+Na]+',
    formulaExpr: 'M + 68.994697',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 68.994697,
    atomicFormulaAdded: '+CH2O2 + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Formic acid + sodium cluster (+46.01 Da above [M+Na]+).',
    satellites: ['[M+Na]+', '[M+FA+H]+'],
  },
  {
    id: 'ext_pos_m_thf_h',
    name: '[M+THF+H]+',
    formulaExpr: 'M + 73.064791',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 73.064791,
    atomicFormulaAdded: '+C4H8O + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'THF solvent adduct (+72.06 Da above [M+H]+). Seen in direct THF reaction aliquots.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_hac_na',
    name: '[M+AcOH+Na]+',
    formulaExpr: 'M + 83.010347',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 83.010347,
    atomicFormulaAdded: '+C2H4O2 + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetic acid + sodium cluster (+60.02 Da above [M+Na]+).',
    satellites: ['[M+Na]+', '[M+AcOH+H]+'],
  },
  {
    id: 'ext_pos_m_etoac_h',
    name: '[M+EtOAc+H]+',
    formulaExpr: 'M + 89.059705',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 89.059705,
    atomicFormulaAdded: '+C4H8O2 + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Ethyl acetate adduct (+88.05 Da above [M+H]+). Seen in crude EtOAc workup samples.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_tfa_h',
    name: '[M+TFA+H]+',
    formulaExpr: 'M + 115.000140',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 115.000140,
    atomicFormulaAdded: '+C2HF3O2 + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Trifluoroacetic acid adduct (+113.99 Da above [M+H]+). Observed in 0.1% TFA HPLC runs.',
    satellites: ['[M+H]+', '[M+TFA-H]-'],
  },
  {
    id: 'ext_pos_m_h_hf',
    name: '[M+H-HF]+',
    formulaExpr: 'M - 18.998952',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -18.998952,
    atomicFormulaAdded: '+H+ - HF',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source HF loss (-20.01 Da below [M+H]+). Common for benzylic/aliphatic fluorides.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_h_meoh',
    name: '[M+H-MeOH]+',
    formulaExpr: 'M - 31.018939',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -31.018939,
    atomicFormulaAdded: '+H+ - CH4O',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source methanol loss (-32.03 Da below [M+H]+). Common for methyl esters, acetals, and OMe glycosides.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_h_hcl',
    name: '[M+H-HCl]+',
    formulaExpr: 'M - 34.969402',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -34.969402,
    atomicFormulaAdded: '+H+ - HCl',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source HCl elimination (-35.98 Da below [M+H]+). Common for labile chlorides.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_h_acoh',
    name: '[M+H-AcOH]+',
    formulaExpr: 'M - 59.013853',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -59.013853,
    atomicFormulaAdded: '+H+ - C2H4O2',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source acetic acid loss (-60.02 Da below [M+H]+). Signature peak for O-acetates.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },

  // Common ESI- Solvent Adducts, Counterions & In-Source Fragmentations
  {
    id: 'ext_neg_m_h_co2',
    name: '[M-H-CO2]-',
    formulaExpr: 'M - 44.997105',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -44.997105,
    atomicFormulaAdded: '-H+ - CO2',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source decarboxylation (-43.99 Da below [M-H]-). Very common for beta-keto acids, malonic acids, and aryl carboxylates.',
    satellites: ['[M-H]-', '[M+FA-H]-'],
  },
  {
    id: 'ext_neg_m_h_hf',
    name: '[M-H-HF]-',
    formulaExpr: 'M - 21.013504',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -21.013504,
    atomicFormulaAdded: '-H+ - HF',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'HF elimination (-20.01 Da below [M-H]-) in fluorinated compounds.',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_h_hcl',
    name: '[M-H-HCl]-',
    formulaExpr: 'M - 36.983954',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -36.983954,
    atomicFormulaAdded: '-H+ - HCl',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'HCl loss (-35.98 Da below [M-H]-).',
    satellites: ['[M-H]-', '[M+Cl]-'],
  },
  {
    id: 'ext_neg_m_no3',
    name: '[M+NO3]-',
    formulaExpr: 'M + 61.988367',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 61.988367,
    atomicFormulaAdded: '+NO3-',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Nitrate adduct (+63.00 Da above [M-H]-).',
    satellites: ['[M-H]-', '[M+Cl]-'],
  },
  {
    id: 'ext_neg_m_hso4',
    name: '[M+HSO4]-',
    formulaExpr: 'M + 96.960104',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 96.960104,
    atomicFormulaAdded: '+HSO4-',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Bisulfate adduct (+97.97 Da above [M-H]-).',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_h2po4',
    name: '[M+H2PO4]-',
    formulaExpr: 'M + 96.969620',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 96.969620,
    atomicFormulaAdded: '+H2PO4-',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Dihydrogen phosphate adduct from PBS/phosphate buffers.',
    satellites: ['[M-H]-', '[M+Na-2H]-'],
  },
  {
    id: 'ext_neg_m_i',
    name: '[M+I]-',
    formulaExpr: 'M + 126.905021',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 126.905021,
    atomicFormulaAdded: '+I-',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Iodide adduct (+127.91 Da above [M-H]-). Common after Finkelstein/iodination reactions; look for m/z 126.90 I- peak.',
    satellites: ['[M-H]-', '[M+Cl]-'],
  },
  {
    id: 'ext_neg_m_acn_h',
    name: '[M+MeCN-H]-',
    formulaExpr: 'M + 40.019273',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 40.019273,
    atomicFormulaAdded: '+C2H3N - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetonitrile adduct in negative mode (+41.03 Da above [M-H]-).',
    satellites: ['[M-H]-', '[M+FA-H]-'],
  },
  {
    id: 'ext_neg_m_meoh_h',
    name: '[M+MeOH-H]-',
    formulaExpr: 'M + 31.018939',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 31.018939,
    atomicFormulaAdded: '+CH4O - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Methanol solvate in ESI- (+32.03 Da above [M-H]-).',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_dmso_h',
    name: '[M+DMSO-H]-',
    formulaExpr: 'M + 77.006660',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 77.006660,
    atomicFormulaAdded: '+C2H6OS - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'DMSO solvate in ESI- (+78.01 Da above [M-H]-).',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_2tfa_h',
    name: '[M+2TFA-H]-',
    formulaExpr: 'M + 226.978448',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 226.978448,
    atomicFormulaAdded: '+2 CF3COOH - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Bis-TFA adduct cluster in 0.1% TFA methods.',
    satellites: ['[M+TFA-H]-', '[M-H]-'],
  },
  {
    id: 'ext_neg_m_rad',
    name: '[M]•-',
    formulaExpr: 'M + 0.000549',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 0.000549,
    atomicFormulaAdded: '+e-',
    category: 'Molecular Ion',
    source: 'extended',
    diagnosticHint: 'Radical anion reference observed for electron-deficient nitroaromatics, quinones, and tetracyano compounds.',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_h2o_h',
    name: '[M+H2O-H]-',
    formulaExpr: 'M + 17.003289',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 17.003289,
    atomicFormulaAdded: '+H2O - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Hydrated deprotonated adduct (+18.01 Da above [M-H]-). Common for boronic acids, aldehydes, and carboxylic acids.',
    satellites: ['[M-H]-', '[M-H2O-H]-', '[M+FA-H]-'],
  },
  {
    id: 'ext_neg_m_f',
    name: '[M+F]-',
    formulaExpr: 'M + 18.998952',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 18.998952,
    atomicFormulaAdded: '+F-',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Fluoride adduct (+20.01 Da above [M-H]-). Common after TBAF deprotections.',
    satellites: ['[M-H]-', '[M+Cl]-'],
  },
  {
    id: 'ext_neg_m_etoh_h',
    name: '[M+EtOH-H]-',
    formulaExpr: 'M + 45.034589',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 45.034589,
    atomicFormulaAdded: '+C2H6O - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Ethanol solvate in ESI- (+46.04 Da above [M-H]-).',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_hco3',
    name: '[M+HCO3]-',
    formulaExpr: 'M + 60.993119',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 60.993119,
    atomicFormulaAdded: '+HCO3-',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Bicarbonate adduct from NaHCO3 washes.',
    satellites: ['[M-H]-', '[M+FA-H]-'],
  },
  {
    id: 'ext_neg_m_mso',
    name: '[M+MsO]-',
    formulaExpr: 'M + 94.980839',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 94.980839,
    atomicFormulaAdded: '+CH3SO3-',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Mesylate anion adduct (+95.99 Da above [M-H]-).',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_otf',
    name: '[M+OTf]-',
    formulaExpr: 'M + 148.952573',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 148.952573,
    atomicFormulaAdded: '+CF3SO3-',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Triflate anion adduct (+149.96 Da above [M-H]-). Look for strong m/z 148.95 OTf- peak.',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_ots',
    name: '[M+OTs]-',
    formulaExpr: 'M + 171.012139',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 171.012139,
    atomicFormulaAdded: '+C7H7SO3-',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Tosylate anion adduct (+172.02 Da above [M-H]-). Look for m/z 171.01 OTs- peak.',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_h_nh3',
    name: '[M-H-NH3]-',
    formulaExpr: 'M - 18.033825',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -18.033825,
    atomicFormulaAdded: '-H+ - NH3',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source loss of ammonia in negative mode (-17.03 Da below [M-H]-).',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_h_meoh',
    name: '[M-H-MeOH]-',
    formulaExpr: 'M - 33.033491',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -33.033491,
    atomicFormulaAdded: '-H+ - CH4O',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source methanol loss in negative mode (-32.03 Da below [M-H]-).',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_h_acoh',
    name: '[M-H-AcOH]-',
    formulaExpr: 'M - 61.028405',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -61.028405,
    atomicFormulaAdded: '-H+ - C2H4O2',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source acetic acid loss in negative mode (-60.02 Da below [M-H]-).',
    satellites: ['[M-H]-'],
  },
  // Additional typical ESI+ mixed solvent, cluster, multiply-charged, and fragment combinations
  {
    id: 'ext_pos_m_acn_h2o_h',
    name: '[M+MeCN+H2O+H]+',
    formulaExpr: 'M + 60.044390',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 60.044390,
    atomicFormulaAdded: '+C2H3N + H2O + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Mixed acetonitrile + water solvate (+59.04 Da above [M+H]+). Common in wet MeCN/H2O gradients for polar heterocycles and amides.',
    satellites: ['[M+H]+', '[M+MeCN+H]+', '[M+H2O+H]+', '[M+MeCN+H2O+Na]+'],
  },
  {
    id: 'ext_pos_m_acn_h2o_na',
    name: '[M+MeCN+H2O+Na]+',
    formulaExpr: 'M + 82.026334',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 82.026334,
    atomicFormulaAdded: '+C2H3N + H2O + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetonitrile + water + sodium cluster (+59.04 Da above [M+Na]+).',
    satellites: ['[M+Na]+', '[M+MeCN+Na]+', '[M+MeCN+H2O+H]+'],
  },
  {
    id: 'ext_pos_m_acn_k',
    name: '[M+MeCN+K]+',
    formulaExpr: 'M + 79.989707',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 79.989707,
    atomicFormulaAdded: '+C2H3N + K+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetonitrile + potassium cluster (+41.03 Da above [M+K]+).',
    satellites: ['[M+K]+', '[M+MeCN+Na]+', '[M+MeCN+H]+'],
  },
  {
    id: 'ext_pos_m_acn_meoh_h',
    name: '[M+MeCN+MeOH+H]+',
    formulaExpr: 'M + 74.060040',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 74.060040,
    atomicFormulaAdded: '+C2H3N + CH4O + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Mixed MeCN + MeOH solvate (+73.05 Da above [M+H]+). Observed when samples in MeOH are run with MeCN eluent.',
    satellites: ['[M+MeCN+H]+', '[M+MeOH+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_meoh_h2o_h',
    name: '[M+MeOH+H2O+H]+',
    formulaExpr: 'M + 51.044056',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 51.044056,
    atomicFormulaAdded: '+CH4O + H2O + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Methanol + water solvate (+50.04 Da above [M+H]+).',
    satellites: ['[M+MeOH+H]+', '[M+H2O+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_meoh_nh4',
    name: '[M+MeOH+NH4]+',
    formulaExpr: 'M + 50.060040',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 50.060040,
    atomicFormulaAdded: '+CH4O + NH4+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Methanol + ammonium adduct (+32.03 Da above [M+NH4]+).',
    satellites: ['[M+NH4]+', '[M+MeOH+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_meoh_k',
    name: '[M+MeOH+K]+',
    formulaExpr: 'M + 70.989373',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 70.989373,
    atomicFormulaAdded: '+CH4O + K+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Methanol + potassium adduct (+32.03 Da above [M+K]+).',
    satellites: ['[M+K]+', '[M+MeOH+Na]+'],
  },
  {
    id: 'ext_pos_m_acn_fa_h',
    name: '[M+MeCN+FA+H]+',
    formulaExpr: 'M + 88.039305',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 88.039305,
    atomicFormulaAdded: '+C2H3N + CH2O2 + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetonitrile + formic acid cluster (+87.03 Da above [M+H]+). Common in 0.1% FA / MeCN runs.',
    satellites: ['[M+MeCN+H]+', '[M+FA+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_acn_hac_h',
    name: '[M+MeCN+AcOH+H]+',
    formulaExpr: 'M + 102.054955',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 102.054955,
    atomicFormulaAdded: '+C2H3N + C2H4O2 + H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetonitrile + acetic acid cluster (+101.05 Da above [M+H]+).',
    satellites: ['[M+MeCN+H]+', '[M+AcOH+H]+', '[M+H]+'],
  },
  {
    id: 'ext_pos_m_etoh_na',
    name: '[M+EtOH+Na]+',
    formulaExpr: 'M + 69.031086',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 69.031086,
    atomicFormulaAdded: '+C2H6O + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Ethanol + sodium cluster (+46.04 Da above [M+Na]+).',
    satellites: ['[M+Na]+', '[M+EtOH+H]+'],
  },
  {
    id: 'ext_pos_m_acetone_na',
    name: '[M+Acetone+Na]+',
    formulaExpr: 'M + 81.031086',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 81.031086,
    atomicFormulaAdded: '+C3H6O + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetone + sodium cluster (+58.04 Da above [M+Na]+).',
    satellites: ['[M+Na]+', '[M+Acetone+H]+'],
  },
  {
    id: 'ext_pos_m_dmf_na',
    name: '[M+DMF+Na]+',
    formulaExpr: 'M + 96.041985',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 96.041985,
    atomicFormulaAdded: '+C3H7NO + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'DMF + sodium cluster (+73.05 Da above [M+Na]+). Very common from DMF reaction mixtures.',
    satellites: ['[M+Na]+', '[M+DMF+H]+'],
  },
  {
    id: 'ext_pos_m_etoac_na',
    name: '[M+EtOAc+Na]+',
    formulaExpr: 'M + 111.041650',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: 111.041650,
    atomicFormulaAdded: '+C4H8O2 + Na+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Ethyl acetate + sodium cluster (+88.05 Da above [M+Na]+).',
    satellites: ['[M+Na]+', '[M+EtOAc+H]+'],
  },
  {
    id: 'ext_pos_m_h2o_2h',
    name: '[M+H2O+2H]2+',
    formulaExpr: 'M/2 + 10.012559',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 10.012559,
    atomicFormulaAdded: '+H2O + 2 H+ (z=2)',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Hydrated doubly protonated ion (+9.01 m/z above [M+2H]2+).',
    satellites: ['[M+2H]2+', '[M+H2O+H]+'],
  },
  {
    id: 'ext_pos_m_2nh4',
    name: '[M+2NH4]2+',
    formulaExpr: 'M/2 + 18.033826',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 18.033826,
    atomicFormulaAdded: '+2 NH4+ (z=2)',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Diammonium doubly charged adduct in ammonium buffers.',
    satellites: ['[M+NH4]+', '[M+H+NH4]2+'],
  },
  {
    id: 'ext_pos_m_na_k',
    name: '[M+Na+K]2+',
    formulaExpr: 'M/2 + 30.976189',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 30.976189,
    atomicFormulaAdded: '+Na+ + K+ (z=2)',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Mixed sodium/potassium doubly charged adduct.',
    satellites: ['[M+2Na]2+', '[M+2K]2+'],
  },
  {
    id: 'ext_pos_m_acn_h_na',
    name: '[M+MeCN+H+Na]2+',
    formulaExpr: 'M/2 + 32.511523',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 32.511523,
    atomicFormulaAdded: '+C2H3N + H+ + Na+ (z=2)',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetonitrile solvate of mixed H+/Na+ doubly charged ion.',
    satellites: ['[M+H+Na]2+', '[M+MeCN+2H]2+'],
  },
  {
    id: 'ext_pos_m_2k',
    name: '[M+2K]2+',
    formulaExpr: 'M/2 + 38.963158',
    mode: 'ESI+',
    charge: 2,
    chargeLabel: '2+',
    mult: 0.5,
    offset: 38.963158,
    atomicFormulaAdded: '+2 K+ (z=2)',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Dipotassium doubly charged adduct.',
    satellites: ['[M+K]+', '[M+H+K]2+'],
  },
  {
    id: 'ext_pos_2m_h_h2o',
    name: '[2M+H-H2O]+',
    formulaExpr: '2M - 17.003288',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 2,
    offset: -17.003288,
    atomicFormulaAdded: 'Dimer + H+ - H2O',
    category: 'Multimer / Cluster',
    source: 'extended',
    diagnosticHint: 'Dehydrated homodimer (-18.01 Da below [2M+H]+).',
    satellites: ['[2M+H]+', '[M+H-H2O]+'],
  },
  {
    id: 'ext_pos_2m_meoh_h',
    name: '[2M+MeOH+H]+',
    formulaExpr: '2M + 33.033491',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 2,
    offset: 33.033491,
    atomicFormulaAdded: 'Dimer + CH4O + H+',
    category: 'Multimer / Cluster',
    source: 'extended',
    diagnosticHint: 'Methanol-solvated proton-bound dimer.',
    satellites: ['[2M+H]+', '[M+MeOH+H]+'],
  },
  {
    id: 'ext_pos_2m_meoh_na',
    name: '[2M+MeOH+Na]+',
    formulaExpr: '2M + 55.015435',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 2,
    offset: 55.015435,
    atomicFormulaAdded: 'Dimer + CH4O + Na+',
    category: 'Multimer / Cluster',
    source: 'extended',
    diagnosticHint: 'Methanol-solvated sodiated dimer.',
    satellites: ['[2M+Na]+', '[M+MeOH+Na]+'],
  },
  {
    id: 'ext_pos_3m_h',
    name: '[3M+H]+',
    formulaExpr: '3M + 1.007276',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 3,
    offset: 1.007276,
    atomicFormulaAdded: 'Trimer + H+',
    category: 'Multimer / Cluster',
    source: 'extended',
    diagnosticHint: 'Proton-bound homotrimer seen at high sample concentration.',
    satellites: ['[2M+H]+', '[3M+Na]+'],
  },
  {
    id: 'ext_pos_3m_na',
    name: '[3M+Na]+',
    formulaExpr: '3M + 22.989221',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 3,
    offset: 22.989221,
    atomicFormulaAdded: 'Trimer + Na+',
    category: 'Multimer / Cluster',
    source: 'extended',
    diagnosticHint: 'Sodiated homotrimer seen at high sample concentration.',
    satellites: ['[2M+Na]+', '[3M+H]+'],
  },
  {
    id: 'ext_pos_m_h_etoh',
    name: '[M+H-EtOH]+',
    formulaExpr: 'M - 45.034588',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -45.034588,
    atomicFormulaAdded: '+H+ - C2H6O',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source ethanol loss (-46.04 Da below [M+H]+). Common for ethyl esters and ethoxy acetals.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_h_tbuoh',
    name: '[M+H-tBuOH]+',
    formulaExpr: 'M - 73.065888',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -73.065888,
    atomicFormulaAdded: '+H+ - C4H10O',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source tert-butanol loss (-74.07 Da below [M+H]+). Diagnostic acylium ion from tert-butyl esters.',
    satellites: ['[M+H]+', '[M+H-tBu]+'],
  },
  {
    id: 'ext_pos_m_h_hbr',
    name: '[M+H-HBr]+',
    formulaExpr: 'M - 78.918886',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -78.918886,
    atomicFormulaAdded: '+H+ - HBr',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source HBr elimination (-79.93 Da below [M+H]+). Common for labile alkyl/benzylic bromides.',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  {
    id: 'ext_pos_m_h_cbz',
    name: '[M+H-Cbz]+',
    formulaExpr: 'M - 135.045153',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -135.045153,
    atomicFormulaAdded: '+H+ - C8H8O2',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source Cbz cleavage (-136.05 Da neutral loss from [M+H]+, analogous to Boc cleavage).',
    satellites: ['[M+H]+', '[M+Na]+'],
  },
  // Basic ESI+ dehalogenation ions (in-source loss of X / HX & protodehalogenation)
  {
    id: 'ext_pos_m_h_f',
    name: '[M+H-F]+',
    formulaExpr: 'M - 17.991127',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -17.991127,
    atomicFormulaAdded: '+H+ - F',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source fluorine loss (-19.00 Da below [M+H]+).',
    satellites: ['[M+H]+', '[M+H-HF]+'],
  },
  {
    id: 'ext_pos_m_h_cl',
    name: '[M+H-Cl]+',
    formulaExpr: 'M - 33.961577',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -33.961577,
    atomicFormulaAdded: '+H+ - Cl',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source chlorine loss (-34.97 Da below [M+H]+; loses 37Cl M+2 pattern if mono-Cl).',
    satellites: ['[M+H]+', '[M+H-HCl]+'],
  },
  {
    id: 'ext_pos_m_h_br',
    name: '[M+H-Br]+',
    formulaExpr: 'M - 77.911062',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -77.911062,
    atomicFormulaAdded: '+H+ - Br',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source bromine loss (-78.92 Da below [M+H]+; loses 81Br M+2 pattern if mono-Br).',
    satellites: ['[M+H]+', '[M+H-HBr]+'],
  },
  {
    id: 'ext_pos_m_h_i',
    name: '[M+H-I]+',
    formulaExpr: 'M - 125.897196',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -125.897196,
    atomicFormulaAdded: '+H+ - I',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source iodine loss (-126.90 Da below [M+H]+; very common for aryl/alkyl iodides).',
    satellites: ['[M+H]+', '[M+H-HI]+'],
  },
  {
    id: 'ext_pos_m_h_hi',
    name: '[M+H-HI]+',
    formulaExpr: 'M - 126.905021',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -126.905021,
    atomicFormulaAdded: '+H+ - HI',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source HI elimination (-127.91 Da below [M+H]+; equivalent in mass to [M-I]+).',
    satellites: ['[M+H]+', '[M+H-I]+'],
  },
  {
    id: 'ext_pos_m_f_2h',
    name: '[M-F+2H]+',
    formulaExpr: 'M - 16.983302',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -16.983302,
    atomicFormulaAdded: '-F + 2 H+',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'Protodefluorination ([M-F+H] detected as [M_dehal+H]+; -17.99 Da below [M+H]+).',
    satellites: ['[M+H]+', '[M+H-F]+'],
  },
  {
    id: 'ext_pos_m_cl_2h',
    name: '[M-Cl+2H]+',
    formulaExpr: 'M - 32.953752',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -32.953752,
    atomicFormulaAdded: '-Cl + 2 H+',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'Hydrodechlorination ([M-Cl+H] detected as [M_dehal+H]+; -33.96 Da below [M+H]+).',
    satellites: ['[M+H]+', '[M+H-Cl]+'],
  },
  {
    id: 'ext_pos_m_br_2h',
    name: '[M-Br+2H]+',
    formulaExpr: 'M - 76.903237',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -76.903237,
    atomicFormulaAdded: '-Br + 2 H+',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'Hydrodebromination ([M-Br+H] detected as [M_dehal+H]+; -77.91 Da below [M+H]+).',
    satellites: ['[M+H]+', '[M+H-Br]+'],
  },
  {
    id: 'ext_pos_m_i_2h',
    name: '[M-I+2H]+',
    formulaExpr: 'M - 124.889371',
    mode: 'ESI+',
    charge: 1,
    chargeLabel: '1+',
    mult: 1,
    offset: -124.889371,
    atomicFormulaAdded: '-I + 2 H+',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'Hydrodeiodination ([M-I+H] detected as [M_dehal+H]+; -125.90 Da below [M+H]+).',
    satellites: ['[M+H]+', '[M+H-I]+'],
  },

  // Additional typical ESI- mixed solvent, salt, dimer, and fragment combinations
  {
    id: 'ext_neg_m_2h2o_h',
    name: '[M+2H2O-H]-',
    formulaExpr: 'M + 35.013853',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 35.013853,
    atomicFormulaAdded: '+2 H2O - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Dihydrate deprotonated cluster (+36.02 Da above [M-H]-).',
    satellites: ['[M+H2O-H]-', '[M-H]-'],
  },
  {
    id: 'ext_neg_m_acn_h2o_h',
    name: '[M+MeCN+H2O-H]-',
    formulaExpr: 'M + 58.029837',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 58.029837,
    atomicFormulaAdded: '+C2H3N + H2O - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetonitrile + water cluster in negative mode (+59.04 Da above [M-H]-).',
    satellites: ['[M-H]-', '[M+MeCN-H]-', '[M+H2O-H]-'],
  },
  {
    id: 'ext_neg_m_nacl_h',
    name: '[M+NaCl-H]-',
    formulaExpr: 'M + 56.951346',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 56.951346,
    atomicFormulaAdded: '+NaCl - H+',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Sodium chloride salt adduct (+57.96 Da above [M-H]-; check 3:1 Cl M+2 isotope).',
    satellites: ['[M+Cl]-', '[M+Na-2H]-', '[M-H]-'],
  },
  {
    id: 'ext_neg_m_hcoona_h',
    name: '[M+HCOONa-H]-',
    formulaExpr: 'M + 66.980148',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 66.980148,
    atomicFormulaAdded: '+HCOONa - H+',
    category: 'Counterion / Salt',
    source: 'extended',
    diagnosticHint: 'Sodium formate cluster (+67.99 Da above [M-H]-). Common when Na+ and formic acid coexist.',
    satellites: ['[M+FA-H]-', '[M+Na-2H]-', '[M-H]-'],
  },
  {
    id: 'ext_neg_m_meoh_fa_h',
    name: '[M+MeOH+FA-H]-',
    formulaExpr: 'M + 77.024418',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 77.024418,
    atomicFormulaAdded: '+CH4O + CH2O2 - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Methanol + formate solvate (+32.03 Da above [M+FA-H]-).',
    satellites: ['[M+FA-H]-', '[M-H]-'],
  },
  {
    id: 'ext_neg_m_acn_fa_h',
    name: '[M+MeCN+FA-H]-',
    formulaExpr: 'M + 86.024752',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 86.024752,
    atomicFormulaAdded: '+C2H3N + CH2O2 - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Acetonitrile + formate cluster (+41.03 Da above [M+FA-H]-).',
    satellites: ['[M+FA-H]-', '[M+MeCN-H]-', '[M-H]-'],
  },
  {
    id: 'ext_neg_m_2fa_h',
    name: '[M+2FA-H]-',
    formulaExpr: 'M + 91.003682',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 91.003682,
    atomicFormulaAdded: '+2 CH2O2 - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Bis-formate cluster (+46.01 Da above [M+FA-H]-).',
    satellites: ['[M+FA-H]-', '[M-H]-'],
  },
  {
    id: 'ext_neg_m_2hac_h',
    name: '[M+2AcOH-H]-',
    formulaExpr: 'M + 119.034982',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: 119.034982,
    atomicFormulaAdded: '+2 C2H4O2 - H+',
    category: 'Solvent Adduct',
    source: 'extended',
    diagnosticHint: 'Bis-acetate cluster (+60.02 Da above [M+AcOH-H]-).',
    satellites: ['[M+AcOH-H]-', '[M-H]-'],
  },
  {
    id: 'ext_neg_2m_na_2h',
    name: '[2M+Na-2H]-',
    formulaExpr: '2M + 20.974668',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 2,
    offset: 20.974668,
    atomicFormulaAdded: 'Dimer + Na+ - 2 H+',
    category: 'Multimer / Cluster',
    source: 'extended',
    diagnosticHint: 'Sodium-bridged deprotonated dimer (+21.98 Da above [2M-H]-).',
    satellites: ['[2M-H]-', '[M+Na-2H]-'],
  },
  {
    id: 'ext_neg_2m_cl',
    name: '[2M+Cl]-',
    formulaExpr: '2M + 34.969401',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 2,
    offset: 34.969401,
    atomicFormulaAdded: 'Dimer + Cl-',
    category: 'Multimer / Cluster',
    source: 'extended',
    diagnosticHint: 'Chloride-bridged homodimer.',
    satellites: ['[M+Cl]-', '[2M-H]-'],
  },
  {
    id: 'ext_neg_2m_tfa_h',
    name: '[2M+TFA-H]-',
    formulaExpr: '2M + 112.985587',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 2,
    offset: 112.985587,
    atomicFormulaAdded: 'Dimer + C2HF3O2 - H+',
    category: 'Multimer / Cluster',
    source: 'extended',
    diagnosticHint: 'TFA-bridged homodimer.',
    satellites: ['[M+TFA-H]-', '[2M-H]-'],
  },
  {
    id: 'ext_neg_m_h_co',
    name: '[M-H-CO]-',
    formulaExpr: 'M - 29.002191',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -29.002191,
    atomicFormulaAdded: '-H+ - CO',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source carbon monoxide loss in negative mode (-27.99 Da below [M-H]-).',
    satellites: ['[M-H]-'],
  },
  {
    id: 'ext_neg_m_h_etoh',
    name: '[M-H-EtOH]-',
    formulaExpr: 'M - 47.049141',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -47.049141,
    atomicFormulaAdded: '-H+ - C2H6O',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source ethanol loss in negative mode (-46.04 Da below [M-H]-).',
    satellites: ['[M-H]-'],
  },
  // Basic ESI- dehalogenation ions
  {
    id: 'ext_neg_m_h_f',
    name: '[M-H-F]-',
    formulaExpr: 'M - 20.005679',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -20.005679,
    atomicFormulaAdded: '-H+ - F',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source fluorine loss in negative mode (-19.00 Da below [M-H]-).',
    satellites: ['[M-H]-', '[M-H-HF]-'],
  },
  {
    id: 'ext_neg_m_h_cl',
    name: '[M-H-Cl]-',
    formulaExpr: 'M - 35.976129',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -35.976129,
    atomicFormulaAdded: '-H+ - Cl',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source chlorine loss in negative mode (-34.97 Da below [M-H]-).',
    satellites: ['[M-H]-', '[M-H-HCl]-'],
  },
  {
    id: 'ext_neg_m_h_br',
    name: '[M-H-Br]-',
    formulaExpr: 'M - 79.925614',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -79.925614,
    atomicFormulaAdded: '-H+ - Br',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source bromine loss in negative mode (-78.92 Da below [M-H]-).',
    satellites: ['[M-H]-', '[M-H-HBr]-'],
  },
  {
    id: 'ext_neg_m_h_i',
    name: '[M-H-I]-',
    formulaExpr: 'M - 127.911748',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -127.911748,
    atomicFormulaAdded: '-H+ - I',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source iodine loss in negative mode (-126.90 Da below [M-H]-).',
    satellites: ['[M-H]-', '[M-H-HI]-'],
  },
  {
    id: 'ext_neg_m_h_hbr',
    name: '[M-H-HBr]-',
    formulaExpr: 'M - 80.933439',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -80.933439,
    atomicFormulaAdded: '-H+ - HBr',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source HBr elimination in negative mode (-79.93 Da below [M-H]-).',
    satellites: ['[M-H]-', '[M-H-Br]-'],
  },
  {
    id: 'ext_neg_m_h_hi',
    name: '[M-H-HI]-',
    formulaExpr: 'M - 128.919573',
    mode: 'ESI-',
    charge: 1,
    chargeLabel: '1-',
    mult: 1,
    offset: -128.919573,
    atomicFormulaAdded: '-H+ - HI',
    category: 'Fragment / Loss',
    source: 'extended',
    diagnosticHint: 'In-source HI elimination in negative mode (-127.91 Da below [M-H]-).',
    satellites: ['[M-H]-', '[M-H-I]-'],
  },
];

// Fix neg_m_hac_h chargeLabel cleanly
const fixedExcelRules = EXCEL_ADDUCT_RULES.map((r) =>
  r.id === 'neg_m_hac_h' ? { ...r, chargeLabel: '1-' } : r
);
EXCEL_ADDUCT_RULES.splice(0, EXCEL_ADDUCT_RULES.length, ...fixedExcelRules);

export interface ReverseTransformationRule {
  id: string;
  label: string;
  delta: number;
  formulaChange: string;
  explanation: string;
}

export const REVERSE_TRANSFORMATIONS: ReverseTransformationRule[] = [
  { id: 'rev_h2o_loss', label: 'Dehydration / Condensation (-H2O)', delta: -18.010565, formulaChange: '-H2O', explanation: 'Alcohol dehydration, imine/hydrazone/amide condensation, or cyclic hemiacetal loss.' },
  { id: 'rev_h2o_gain', label: 'Hydration / Hydrolysis (+H2O)', delta: 18.010565, formulaChange: '+H2O', explanation: 'Epoxide opening, nitrile-to-amide hydration, ester/amide hydrolysis, or boronic ester hydration.' },
  { id: 'rev_ox_16', label: 'Mono-oxygenation (+O)', delta: 15.994915, formulaChange: '+O', explanation: 'Sulfoxide formation, N-oxide, epoxidation, or hydroxylation.' },
  { id: 'rev_ox_32', label: 'Dioxidation (+2 O)', delta: 31.989829, formulaChange: '+O2', explanation: 'Sulfone formation (thioether -> SO2) or dihydroxylation / peroxide adduct.' },
  { id: 'rev_me_gain', label: 'Methylation (+CH2)', delta: 14.015650, formulaChange: '+CH2', explanation: 'Extra methylation or MeOH esterification (-H2O + MeOH = +14.02 Da).' },
  { id: 'rev_me_loss', label: 'Demethylation (-CH2)', delta: -14.015650, formulaChange: '-CH2', explanation: 'O- or N-demethylation, or methyl ester hydrolysis.' },
  { id: 'rev_h2_gain', label: 'Reduction / Hydrogenation (+H2)', delta: 2.015650, formulaChange: '+H2', explanation: 'Alkene/imine/ketone reduction (+2 Da).' },
  { id: 'rev_h2_loss', label: 'Oxidation / Dehydrogenation (-H2)', delta: -2.015650, formulaChange: '-H2', explanation: 'Alcohol to aldehyde/ketone, dihydroheterocycle aromatization, or disulfide bond formation (-2 Da).' },
  { id: 'rev_mecn_h2o', label: 'MeCN + H2O Cluster / Ritter Hydration', delta: 59.037114, formulaChange: '+C2H5NO', explanation: 'Acetonitrile + water cluster (+59.04 Da) or Ritter acetamide addition.' },
  { id: 'rev_mecn_nh4', label: 'MeCN + NH4+ Adduct Shift', delta: 59.060372, formulaChange: '+C2H7N2+', explanation: 'Acetonitrile + ammonium cluster vs neutral M (+59.06 Da).' },
  { id: 'rev_ac_gain', label: 'Acetylation (+Ac)', delta: 42.010565, formulaChange: '+C2H2O', explanation: 'Acylation of free NH/OH from Ac2O/AcOH or ketene.' },
  { id: 'rev_formyl', label: 'Formylation / CO Insertion (+CO)', delta: 27.994915, formulaChange: '+CO', explanation: 'N/O-formylation in formic acid/DMF or ethylation (+28.03 Da).' },
  { id: 'rev_et_gain', label: 'Ethylation (+C2H4)', delta: 28.031300, formulaChange: '+C2H4', explanation: 'Ethyl ester formation in EtOH or extra ethyl group.' },
  { id: 'rev_co2_loss', label: 'Decarboxylation (-CO2)', delta: -43.989829, formulaChange: '-CO2', explanation: 'Thermal/acidic or in-source loss of CO2 from carboxylic acid or carbamate.' },
  { id: 'rev_tbu_loss', label: 'Loss of tert-Butyl (-C4H8)', delta: -56.062600, formulaChange: '-C4H8', explanation: 'Partial Boc or t-Bu ester cleavage (-56.06 Da).' },
  { id: 'rev_boc_gain', label: 'Unreacted / Extra Boc (+C5H8O2)', delta: 100.052429, formulaChange: '+C5H8O2', explanation: 'Over-Bocylation (+100.05 Da) or incomplete Boc deprotection.' },
  { id: 'rev_boc_loss', label: 'Complete Boc Cleavage (-C5H8O2)', delta: -100.052429, formulaChange: '-C5H8O2', explanation: 'Loss of Boc protecting group (-100.05 Da).' },
  { id: 'rev_cl_exchange', label: 'Chlorination (+Cl - H)', delta: 33.961028, formulaChange: '+Cl - H', explanation: 'Electrophilic chlorination or H->Cl substitution (+33.96 Da; check 3:1 M+2).' },
  { id: 'rev_br_exchange', label: 'Bromination (+Br - H)', delta: 77.910513, formulaChange: '+Br - H', explanation: 'Bromination (+77.91 / +79.91 Da; check 1:1 M+2).' },
  { id: 'rev_f_to_oh', label: 'SNAr Hydrolysis (F -> OH)', delta: -2.003488, formulaChange: '-F + OH', explanation: 'Nucleophilic substitution of aryl fluoride by hydroxide (-2.00 Da).' },
  { id: 'rev_cl_to_oh', label: 'Hydrolysis (Cl -> OH)', delta: -18.973938, formulaChange: '-Cl + OH', explanation: 'Substitution of chloride by hydroxide (-18.97 Da).' },
  { id: 'rev_nh3_loss', label: 'Deamination (-NH3)', delta: -17.026549, formulaChange: '-NH3', explanation: 'Loss of ammonia (-17.03 Da).' },
  { id: 'rev_meoh_gain', label: 'Methanol Addition / Methanolysis (+MeOH)', delta: 32.026215, formulaChange: '+CH4O', explanation: 'Solvolysis of lactone/anhydride/epoxide by MeOH (+32.03 Da).' },
  { id: 'rev_tfa_ester', label: 'TFA Esterification / Trifluoroacetylation', delta: 95.982300, formulaChange: '+C2F3O - H', explanation: 'Trifluoroacetylation of amine/alcohol in neat TFA (+95.98 Da).' },
  { id: 'rev_defluorination', label: 'Defluorination (-F + H)', delta: -17.990578, formulaChange: '-F + H', explanation: 'Hydrodefluorination / C-F reduction to C-H (-17.99 Da).' },
  { id: 'rev_dechlorination', label: 'Dechlorination (-Cl + H)', delta: -33.961028, formulaChange: '-Cl + H', explanation: 'Hydrodechlorination / C-Cl reduction to C-H (-33.96 Da).' },
  { id: 'rev_debromination', label: 'Debromination (-Br + H)', delta: -77.910513, formulaChange: '-Br + H', explanation: 'Hydrodebromination / C-Br reduction to C-H (-77.91 Da).' },
  { id: 'rev_deiodination', label: 'Deiodination (-I + H)', delta: -125.896647, formulaChange: '-I + H', explanation: 'Hydrodeiodination / C-I reduction to C-H (-125.90 Da).' },
];

export function normalizeDecimalString(raw: string, allowNegative = false): string {
  const replaced = raw.replace(/,/g, '.');
  let out = '';
  let hasDot = false;
  for (let i = 0; i < replaced.length; i++) {
    const ch = replaced[i];
    if (ch >= '0' && ch <= '9') {
      out += ch;
    } else if (ch === '.' && !hasDot) {
      hasDot = true;
      out += '.';
    } else if (allowNegative && ch === '-' && out.length === 0) {
      out += '-';
    }
  }
  return out;
}

export function normalizeMassOrFormulaInput(raw: string): string {
  if (/[A-Za-z(·]/.test(raw)) {
    return raw.replace(/,/g, '.').replace(/\s+/g, '');
  }
  return normalizeDecimalString(raw, false);
}

const ATOMIC_EXACT_MASSES: Record<string, number> = {
  H: 1.007825032,
  D: 2.014101778,
  He: 4.002603254,
  Li: 7.016003437,
  Be: 9.01218307,
  B: 11.00930536,
  C: 12.0,
  N: 14.003074004,
  O: 15.994914619,
  F: 18.998403163,
  Ne: 19.992440176,
  Na: 22.989769282,
  Mg: 23.985041697,
  Al: 26.98153853,
  Si: 27.976926535,
  P: 30.973761998,
  S: 31.972071174,
  Cl: 34.968852682,
  K: 38.963706486,
  Ca: 39.962590863,
  Sc: 44.95590828,
  Ti: 47.94794198,
  V: 50.94395704,
  Cr: 51.94050623,
  Mn: 54.93804391,
  Fe: 55.93493633,
  Co: 58.93319429,
  Ni: 57.93534241,
  Cu: 62.92959772,
  Zn: 63.92914201,
  Ga: 68.9255735,
  Ge: 73.92117776,
  As: 74.92159457,
  Se: 79.9165218,
  Br: 78.9183376,
  Rb: 84.911789738,
  Sr: 87.9056125,
  Y: 88.9058403,
  Zr: 89.9046977,
  Ru: 101.9043441,
  Rh: 102.905498,
  Pd: 105.9034804,
  Ag: 106.9050916,
  Cd: 113.903365,
  In: 114.903878776,
  Sn: 119.9022016,
  Sb: 120.903812,
  Te: 129.906222748,
  I: 126.9044719,
  Cs: 132.90545196,
  Ba: 137.9052472,
  W: 183.950931,
  Re: 186.955753,
  Os: 191.9614807,
  Ir: 192.9629264,
  Pt: 194.9647911,
  Au: 196.9665687,
  Hg: 201.970643,
  Tl: 204.9744275,
  Pb: 207.9766521,
  Bi: 208.9803987,
};

const FORMULA_GROUP_ABBREVS: Record<string, Record<string, number>> = {
  TBDMS: { C: 6, H: 15, Si: 1 },
  Fmoc: { C: 15, H: 11, O: 2 },
  Bpin: { C: 6, H: 12, B: 1, O: 2 },
  Boc: { C: 5, H: 9, O: 2 },
  Cbz: { C: 8, H: 7, O: 2 },
  OTf: { C: 1, F: 3, O: 3, S: 1 },
  TMS: { C: 3, H: 9, Si: 1 },
  TBS: { C: 6, H: 15, Si: 1 },
  OMe: { C: 1, H: 3, O: 1 },
  OEt: { C: 2, H: 5, O: 1 },
  tBu: { C: 4, H: 9 },
  iPr: { C: 3, H: 7 },
  Ts: { C: 7, H: 7, O: 2, S: 1 },
  Ms: { C: 1, H: 3, O: 2, S: 1 },
  Ac: { C: 2, H: 3, O: 1 },
  Bn: { C: 7, H: 7 },
  Ph: { C: 6, H: 5 },
  Et: { C: 2, H: 5 },
  Me: { C: 1, H: 3 },
};

const FORMULA_ABBREV_KEYS = Object.keys(FORMULA_GROUP_ABBREVS).sort(
  (a, b) => b.length - a.length
);

export interface ParsedFormulaResult {
  exactMass: number;
  canonicalFormula: string;
  elementCounts: Record<string, number>;
  isotopeCounts: IsotopeCounts;
}

function addCounts(
  target: Record<string, number>,
  source: Record<string, number>,
  mult: number
): void {
  for (const [el, count] of Object.entries(source)) {
    target[el] = (target[el] ?? 0) + count * mult;
  }
}

function parseFormulaSegment(expr: string): {
  counts: Record<string, number>;
  error?: string;
} {
  const stack: Array<Record<string, number>> = [{}];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (ch === '(' || ch === '[') {
      stack.push({});
      i++;
      continue;
    }
    if (ch === ')' || ch === ']') {
      if (stack.length === 1) {
        return { counts: {}, error: 'Unmatched closing parenthesis' };
      }
      const group = stack.pop()!;
      i++;
      let numStr = '';
      while (i < expr.length && expr[i] >= '0' && expr[i] <= '9') {
        numStr += expr[i];
        i++;
      }
      const mult = numStr ? Number.parseInt(numStr, 10) : 1;
      addCounts(stack[stack.length - 1], group, mult);
      continue;
    }

    // Check organic substituent abbreviations first (e.g. Boc, Bpin, Me, Ph, tBu, iPr)
    let matchedAbbrev: string | null = null;
    for (const abbr of FORMULA_ABBREV_KEYS) {
      if (expr.startsWith(abbr, i)) {
        const nextChar = expr[i + abbr.length] ?? '';
        // Ensure boundary unless followed by digit, uppercase, parenthesis, or end
        if (!nextChar || !/[a-z]/.test(nextChar)) {
          matchedAbbrev = abbr;
          break;
        }
      }
    }
    if (matchedAbbrev) {
      i += matchedAbbrev.length;
      let numStr = '';
      while (i < expr.length && expr[i] >= '0' && expr[i] <= '9') {
        numStr += expr[i];
        i++;
      }
      const mult = numStr ? Number.parseInt(numStr, 10) : 1;
      addCounts(stack[stack.length - 1], FORMULA_GROUP_ABBREVS[matchedAbbrev], mult);
      continue;
    }

    // Standard element symbol: Uppercase + optional lowercase
    if (ch >= 'A' && ch <= 'Z') {
      let symbol = ch;
      if (i + 1 < expr.length && expr[i + 1] >= 'a' && expr[i + 1] <= 'z') {
        const two = ch + expr[i + 1];
        if (ATOMIC_EXACT_MASSES[two] !== undefined) {
          symbol = two;
          i += 2;
        } else if (ATOMIC_EXACT_MASSES[ch] === undefined) {
          return { counts: {}, error: `Unknown element: ${two}` };
        } else {
          i += 1;
        }
      } else {
        i += 1;
      }

      if (ATOMIC_EXACT_MASSES[symbol] === undefined) {
        return { counts: {}, error: `Unknown element: ${symbol}` };
      }

      let numStr = '';
      while (i < expr.length && expr[i] >= '0' && expr[i] <= '9') {
        numStr += expr[i];
        i++;
      }
      const mult = numStr ? Number.parseInt(numStr, 10) : 1;
      stack[stack.length - 1][symbol] = (stack[stack.length - 1][symbol] ?? 0) + mult;
      continue;
    }

    return { counts: {}, error: `Unexpected token '${ch}'` };
  }

  if (stack.length !== 1) {
    return { counts: {}, error: 'Unclosed parenthesis' };
  }
  return { counts: stack[0] };
}

function formatHillFormula(counts: Record<string, number>): string {
  const entries = Object.entries(counts).filter(([, v]) => v > 0);
  entries.sort(([a], [b]) => {
    if (a === 'C') return -1;
    if (b === 'C') return 1;
    if (a === 'H' && counts['C']) return -1;
    if (b === 'H' && counts['C']) return 1;
    return a.localeCompare(b);
  });
  return entries.map(([el, n]) => (n === 1 ? el : `${el}${n}`)).join('');
}

export function parseChemicalFormula(
  raw: string
): { result: ParsedFormulaResult | null; error?: string } {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned || !/[A-Za-z]/.test(cleaned)) {
    return { result: null };
  }
  // Support hydrate/salt dot separator e.g. C18H21NO3.HCl or C18H21NO3·2H2O
  const parts = cleaned.split(/[·.]/);
  const totalCounts: Record<string, number> = {};

  for (const rawPart of parts) {
    if (!rawPart) {
      return { result: null, error: 'Empty component in formula' };
    }
    const coefMatch = rawPart.match(/^(\d+)(.*)$/);
    const coef = coefMatch ? Number.parseInt(coefMatch[1], 10) : 1;
    const body = coefMatch ? coefMatch[2] : rawPart;
    if (!body) {
      return { result: null, error: 'Invalid leading number' };
    }
    const seg = parseFormulaSegment(body);
    if (seg.error) {
      return { result: null, error: seg.error };
    }
    addCounts(totalCounts, seg.counts, coef);
  }

  let exactMass = 0;
  for (const [el, n] of Object.entries(totalCounts)) {
    exactMass += (ATOMIC_EXACT_MASSES[el] ?? 0) * n;
  }

  if (exactMass <= 0) {
    return { result: null, error: 'Invalid formula' };
  }

  const isotopeCounts: IsotopeCounts = {
    Cl: Math.min(12, totalCounts['Cl'] ?? 0),
    Br: Math.min(12, totalCounts['Br'] ?? 0),
    S: Math.min(10, totalCounts['S'] ?? 0),
    B: Math.min(10, totalCounts['B'] ?? 0),
    Si: Math.min(10, totalCounts['Si'] ?? 0),
    C: Math.min(120, totalCounts['C'] ?? 0),
  };

  return {
    result: {
      exactMass,
      canonicalFormula: formatHillFormula(totalCounts),
      elementCounts: totalCounts,
      isotopeCounts,
    },
  };
}

export interface ParsedMassOrFormula {
  mass: number | null;
  isFormula: boolean;
  canonicalFormula?: string;
  isotopeCounts?: IsotopeCounts;
  error?: string;
}

export function parseMassOrFormula(raw: string): ParsedMassOrFormula {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { mass: null, isFormula: false };
  }
  if (/[A-Za-z]/.test(trimmed)) {
    const parsed = parseChemicalFormula(trimmed);
    if (parsed.result) {
      return {
        mass: parsed.result.exactMass,
        isFormula: true,
        canonicalFormula: parsed.result.canonicalFormula,
        isotopeCounts: parsed.result.isotopeCounts,
      };
    }
    return {
      mass: null,
      isFormula: true,
      error: parsed.error ?? 'Invalid formula',
    };
  }
  const num = Number.parseFloat(trimmed.replace(/,/g, '.'));
  return {
    mass: Number.isFinite(num) && num > 0 ? num : null,
    isFormula: false,
  };
}

export interface ContaminantRule {
  id: string;
  name: string;
  ionLabel: string;
  formula?: string;
  mz: number;
  mode: IonMode;
  category: 'Base / Reagent' | 'Solvent Cluster' | 'Byproduct' | 'Plasticizer / Bleed' | 'Buffer / Lipid';
  note: string;
}

export const CONTAMINANT_IONS: ContaminantRule[] = [
  // Solvent & Mobile-Phase Clusters (ESI+)
  { id: 'bg_imidazole', name: 'Imidazole', ionLabel: '[M+H]+', formula: 'C3H5N2+', mz: 69.0447, mode: 'ESI+', category: 'Base / Reagent', note: 'Trace imidazole / buffer catalyst peak.' },
  { id: 'bg_dmf_h', name: 'DMF', ionLabel: '[M+H]+', formula: 'C3H8NO+', mz: 74.0600, mode: 'ESI+', category: 'Solvent Cluster', note: 'Residual DMF sample solvent.' },
  { id: 'bg_dmso_h', name: 'DMSO', ionLabel: '[M+H]+', formula: 'C2H7OS+', mz: 79.0212, mode: 'ESI+', category: 'Solvent Cluster', note: 'Residual DMSO sample solvent.' },
  { id: 'bg_pyridine', name: 'Pyridine', ionLabel: '[M+H]+', formula: 'C5H6N+', mz: 80.0495, mode: 'ESI+', category: 'Base / Reagent', note: 'Residual pyridine base or co-solvent.' },
  { id: 'bg_2mecn_h', name: 'MeCN dimer', ionLabel: '[2MeCN+H]+', formula: 'C4H7N2+', mz: 83.0604, mode: 'ESI+', category: 'Solvent Cluster', note: 'Protonated acetonitrile solvent dimer.' },
  { id: 'bg_pip', name: 'Piperidine', ionLabel: '[M+H]+', formula: 'C5H12N+', mz: 86.0964, mode: 'ESI+', category: 'Base / Reagent', note: 'Fmoc deprotection reagent / base.' },
  { id: 'bg_morph', name: 'Morpholine', ionLabel: '[M+H]+', formula: 'C4H10NO+', mz: 88.0757, mode: 'ESI+', category: 'Base / Reagent', note: 'Residual morpholine or DMAc ([M+H]+ 88.0757).' },
  { id: 'bg_nmp', name: 'NMP (N-Methyl-2-pyrrolidone)', ionLabel: '[M+H]+', formula: 'C5H10NO+', mz: 100.0757, mode: 'ESI+', category: 'Solvent Cluster', note: 'Residual NMP high-boiling solvent.' },
  { id: 'bg_dmso_na', name: 'DMSO + Na+', ionLabel: '[M+Na]+', formula: 'C2H6OSNa+', mz: 101.0032, mode: 'ESI+', category: 'Solvent Cluster', note: 'Sodiated DMSO solvent cluster.' },
  { id: 'bg_et3n', name: 'Triethylamine (Et3N)', ionLabel: '[M+H]+', formula: 'C6H16N+', mz: 102.1277, mode: 'ESI+', category: 'Base / Reagent', note: 'Residual Et3N base from reaction workup or HPLC mobile phase.' },
  { id: 'bg_2mecn_na', name: 'MeCN dimer + Na+', ionLabel: '[2MeCN+Na]+', formula: 'C4H6N2Na+', mz: 105.0423, mode: 'ESI+', category: 'Solvent Cluster', note: 'Ubiquitous acetonitrile + sodium background cluster.' },
  { id: 'bg_dabco', name: 'DABCO', ionLabel: '[M+H]+', formula: 'C6H13N2+', mz: 113.1073, mode: 'ESI+', category: 'Base / Reagent', note: 'Amine catalyst / base residue.' },
  { id: 'bg_caprolactam', name: 'Caprolactam (Nylon leachable)', ionLabel: '[M+H]+', formula: 'C6H12NO+', mz: 114.0913, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Classic nylon syringe filter / tubing leachable (dimer at 227.18).' },
  { id: 'bg_tmu', name: 'Tetramethylurea (TMU)', ionLabel: '[M+H]+', formula: 'C5H13N2O+', mz: 117.1022, mode: 'ESI+', category: 'Byproduct', note: 'HATU / HBTU / TBTU peptide coupling urea byproduct.' },
  { id: 'bg_tmeda', name: 'TMEDA', ionLabel: '[M+H]+', formula: 'C6H17N2+', mz: 117.1386, mode: 'ESI+', category: 'Base / Reagent', note: 'Diamine ligand / base carryover.' },
  { id: 'bg_mecn_dmso_h', name: 'MeCN + DMSO solvent cluster', ionLabel: '[MeCN+DMSO+H]+', formula: 'C4H10NOS+', mz: 120.0478, mode: 'ESI+', category: 'Solvent Cluster', note: 'Common ~120 noise peak when DMSO samples run in MeCN eluent.' },
  { id: 'bg_benzotriazole', name: '1H-Benzotriazole (BTA)', ionLabel: '[M+H]+', formula: 'C6H6N3+', mz: 120.0556, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Common ~120 LC-MS background ion from water system / stainless steel corrosion inhibitor.' },
  { id: 'bg_phenethyl_iminium', name: 'Phenethylamine / Phe iminium', ionLabel: '[C8H10N]+', formula: 'C8H10N+', mz: 120.0808, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Trace ~120.08 background noise ion (skin/handling or amine fragment).' },
  { id: 'bg_2mecn_k', name: 'MeCN dimer + K+', ionLabel: '[2MeCN+K]+', formula: 'C4H6N2K+', mz: 121.0163, mode: 'ESI+', category: 'Solvent Cluster', note: 'Acetonitrile dimer + potassium background peak.' },
  { id: 'bg_purine', name: 'Purine (MS reference)', ionLabel: '[M+H]+', formula: 'C5H5N4+', mz: 121.0509, mode: 'ESI+', category: 'Buffer / Lipid', note: 'Calibrant / lockmass reference ion often visible in low-intensity scans.' },
  { id: 'bg_tris', name: 'TRIS buffer', ionLabel: '[M+H]+', formula: 'C4H12NO3+', mz: 122.0812, mode: 'ESI+', category: 'Buffer / Lipid', note: 'Tris(hydroxymethyl)aminomethane buffer ion.' },
  { id: 'bg_dmap', name: 'DMAP', ionLabel: '[M+H]+', formula: 'C7H11N2+', mz: 123.0917, mode: 'ESI+', category: 'Base / Reagent', note: 'Acylation catalyst (strong UV + ESI+ response).' },
  { id: 'bg_dipea', name: 'DIPEA (Hunig\'s base)', ionLabel: '[M+H]+', formula: 'C8H20N+', mz: 130.1590, mode: 'ESI+', category: 'Base / Reagent', note: 'Trace DIPEA ionizes strongly in ESI+ even after aqueous wash.' },
  { id: 'bg_hobt', name: 'HOBt', ionLabel: '[M+H]+', formula: 'C6H6N3O+', mz: 136.0505, mode: 'ESI+', category: 'Byproduct', note: 'Amide coupling additive residue.' },
  { id: 'bg_2dmf_h', name: 'DMF dimer', ionLabel: '[2M+H]+', formula: 'C6H15N2O2+', mz: 147.1128, mode: 'ESI+', category: 'Solvent Cluster', note: 'Proton-bound DMF dimer cluster.' },
  { id: 'bg_phth_frag', name: 'Phthalate fragment', ionLabel: '[C8H5O3]+', formula: 'C8H5O3+', mz: 149.0233, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Diagnostic fragment from plasticizer / syringe filter leachables.' },
  { id: 'bg_dbu', name: 'DBU', ionLabel: '[M+H]+', formula: 'C9H17N2+', mz: 153.1386, mode: 'ESI+', category: 'Base / Reagent', note: 'Amidine base; tends to tail on reversed-phase C18 columns.' },
  { id: 'bg_2dmso_h', name: 'DMSO dimer', ionLabel: '[2M+H]+', formula: 'C4H13O2S2+', mz: 157.0351, mode: 'ESI+', category: 'Solvent Cluster', note: 'Proton-bound DMSO dimer cluster.' },
  { id: 'bg_peg4', name: 'PEG-4 (Tetraethylene glycol)', ionLabel: '[M+H]+', formula: 'C8H19O5+', mz: 195.1227, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Polyethylene glycol background (+44.03 Da ladder; +Na+ at 217.10).' },
  { id: 'bg_bht', name: 'BHT stabilizer', ionLabel: '[M+H]+', formula: 'C15H25O+', mz: 221.1900, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Antioxidant stabilizer leached from THF / plastics.' },
  { id: 'bg_dep_h', name: 'Diethyl phthalate (DEP)', ionLabel: '[M+H]+', formula: 'C12H15O4+', mz: 223.0965, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Common phthalate ester background.' },
  { id: 'bg_dcu', name: 'Dicyclohexylurea (DCU)', ionLabel: '[M+H]+', formula: 'C13H25N2O+', mz: 225.1961, mode: 'ESI+', category: 'Byproduct', note: 'DCC / DIC peptide coupling urea byproduct.' },
  { id: 'bg_2caprolactam', name: 'Caprolactam dimer', ionLabel: '[2M+H]+', formula: 'C12H23N2O2+', mz: 227.1754, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Nylon tubing / filter leachable dimer.' },
  { id: 'bg_peg5', name: 'PEG-5 (Pentaethylene glycol)', ionLabel: '[M+H]+', formula: 'C10H23O6+', mz: 239.1489, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Polyethylene glycol background (+44.03 Da ladder; +Na+ at 261.13).' },
  { id: 'bg_tba', name: 'Tetrabutylammonium (TBA+)', ionLabel: '[M]+', formula: 'C16H36N+', mz: 242.2842, mode: 'ESI+', category: 'Base / Reagent', note: 'Extremely intense quaternary ammonium ion from TBAF / TBAB.' },
  { id: 'bg_ph3po_h', name: 'Triphenylphosphine oxide (Ph3PO)', ionLabel: '[M+H]+', formula: 'C18H16OP+', mz: 279.0933, mode: 'ESI+', category: 'Byproduct', note: 'Classic Mitsunobu, Wittig, or Pd(PPh3)4 oxidation byproduct.' },
  { id: 'bg_dbp_h', name: 'Dibutyl phthalate (DBP)', ionLabel: '[M+H]+', formula: 'C16H23O4+', mz: 279.1591, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Common plasticizer from tubing or plastic caps.' },
  { id: 'bg_oleamide', name: 'Oleamide', ionLabel: '[M+H]+', formula: 'C18H36NO+', mz: 282.2791, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Polymer slip agent leached from polypropylene tubes.' },
  { id: 'bg_peg6', name: 'PEG-6 (Hexaethylene glycol)', ionLabel: '[M+H]+', formula: 'C12H27O7+', mz: 283.1751, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Polyethylene glycol background (+44.03 Da ladder; +Na+ at 305.16).' },
  { id: 'bg_pdms_d4', name: 'PDMS Siloxane D4', ionLabel: '[M+H]+', formula: 'C8H25O4Si4+', mz: 297.0824, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Septum / column bleed (+74.02 Da ladder: 297, 371, 445, 519).' },
  { id: 'bg_ph3po_na', name: 'Ph3PO + Na+', ionLabel: '[M+Na]+', formula: 'C18H15OPNa+', mz: 301.0753, mode: 'ESI+', category: 'Byproduct', note: 'Sodiated triphenylphosphine oxide byproduct.' },
  { id: 'bg_dbp_na', name: 'Dibutyl phthalate + Na+', ionLabel: '[M+Na]+', formula: 'C16H22O4Na+', mz: 301.1410, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Sodiated dibutyl phthalate plasticizer.' },
  { id: 'bg_erucamide', name: 'Erucamide', ionLabel: '[M+H]+', formula: 'C22H44NO+', mz: 338.3417, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Slip agent from plastic vials/Eppendorf caps (dimer at 675.68).' },
  { id: 'bg_pdms_d5', name: 'PDMS Siloxane D5', ionLabel: '[M+H]+', formula: 'C10H31O5Si5+', mz: 371.1012, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Vial septum / column bleed (+74.02 Da ladder: 371, 445, 519).' },
  { id: 'bg_dehp_h', name: 'DEHP plasticizer', ionLabel: '[M+H]+', formula: 'C24H39O4+', mz: 391.2843, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Bis(2-ethylhexyl) phthalate plasticizer.' },
  { id: 'bg_dehp_na', name: 'DEHP + Na+', ionLabel: '[M+Na]+', formula: 'C24H38O4Na+', mz: 413.2662, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Sodiated DEHP plasticizer.' },
  { id: 'bg_pdms_d6', name: 'PDMS Siloxane D6', ionLabel: '[M+H]+', formula: 'C12H37O6Si6+', mz: 445.1200, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Vial septum / column bleed (+74.02 Da above 371.10).' },
  { id: 'bg_pdms_d7', name: 'PDMS Siloxane D7', ionLabel: '[M+H]+', formula: 'C14H43O7Si7+', mz: 519.1388, mode: 'ESI+', category: 'Plasticizer / Bleed', note: 'Vial septum / column bleed (+74.02 Da above 445.12).' },
  { id: 'bg_2ph3po_h', name: 'Ph3PO dimer', ionLabel: '[2M+H]+', formula: 'C36H31O2P2+', mz: 557.1794, mode: 'ESI+', category: 'Byproduct', note: 'Proton-bound dimer of Ph3PO.' },
  // Negative Mode Contaminants & Buffers (ESI-)
  { id: 'bg_neg_2fa', name: 'Formic acid dimer', ionLabel: '[2FA-H]-', formula: 'C2H3O4-', mz: 91.0037, mode: 'ESI-', category: 'Solvent Cluster', note: 'Formate hydrogen-bonded dimer in 0.1% FA methods.' },
  { id: 'bg_neg_hso4', name: 'Bisulfate', ionLabel: '[HSO4]-', formula: 'HO4S-', mz: 96.9601, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Inorganic sulfate / sulfuric acid background ion.' },
  { id: 'bg_neg_h2po4', name: 'Dihydrogen phosphate', ionLabel: '[H2PO4]-', formula: 'H2O4P-', mz: 96.9696, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Phosphate buffer carryover.' },
  { id: 'bg_neg_tfa', name: 'TFA anion', ionLabel: '[CF3COO]-', formula: 'C2F3O2-', mz: 112.9856, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Trifluoroacetic acid eluent/salt anion.' },
  { id: 'bg_neg_otf', name: 'Triflate anion', ionLabel: '[CF3SO3]-', formula: 'CF3O3S-', mz: 148.9526, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Triflate counterion from OTf salts or TMSOTf.' },
  { id: 'bg_neg_ots', name: 'Tosylate anion', ionLabel: '[TsO]-', formula: 'C7H7O3S-', mz: 171.0121, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Tosylate / p-TsOH counterion.' },
  { id: 'bg_neg_2tfa', name: 'TFA dimer', ionLabel: '[2TFA-H]-', formula: 'C4HF6O4-', mz: 226.9784, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Trifluoroacetic acid hydrogen-bonded dimer.' },
  { id: 'bg_neg_palmitate', name: 'Palmitic acid (C16:0)', ionLabel: '[M-H]-', formula: 'C16H31O2-', mz: 255.2330, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Ubiquitous background fatty acid.' },
  { id: 'bg_neg_sds', name: 'Dodecyl sulfate (SDS)', ionLabel: '[C12H25SO4]-', formula: 'C12H25O4S-', mz: 265.1479, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Trace surfactant / detergent contamination.' },
  { id: 'bg_neg_oleate', name: 'Oleic acid (C18:1)', ionLabel: '[M-H]-', formula: 'C18H33O2-', mz: 281.2486, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Ubiquitous background fatty acid.' },
  { id: 'bg_neg_stearate', name: 'Stearic acid (C18:0)', ionLabel: '[M-H]-', formula: 'C18H35O2-', mz: 283.2643, mode: 'ESI-', category: 'Buffer / Lipid', note: 'Ubiquitous background fatty acid.' },
];

export interface ContaminantAlert {
  rule: ContaminantRule;
  observedPeak: number;
  peakIndex: number;
  deltaDa: number;
  absDelta: number;
}

export function detectContaminantAlerts(
  observedPeaks: number[],
  tolerance: ToleranceWindow,
  modeFilter: ModeFilter = 'All'
): ContaminantAlert[] {
  const alerts: ContaminantAlert[] = [];
  observedPeaks.forEach((peak, idx) => {
    for (const rule of CONTAMINANT_IONS) {
      if (modeFilter !== 'All' && rule.mode !== modeFilter) continue;
      const deltaDa = peak - rule.mz;
      const absDelta = Math.abs(deltaDa);
      if (absDelta <= tolerance + 1e-9) {
        alerts.push({
          rule,
          observedPeak: peak,
          peakIndex: idx,
          deltaDa,
          absDelta,
        });
      }
    }
  });
  alerts.sort((a, b) => a.absDelta - b.absDelta);
  return alerts;
}

export interface IonToken {
  op: 'base' | '+' | '-';
  text: string;
  multiplier: string | null;
  body: string;
}

export interface ChemicalSegment {
  text: string;
  kind: 'text' | 'sub' | 'sup';
}

export interface ParsedIonVisual {
  tokens: IonToken[];
  chargeSuffix: string;
  bracketParts: Array<{ text: string; isSubtracted: boolean; isOperator?: boolean }>;
}

export function splitLeadingMultiplier(token: string): { multiplier: string | null; body: string } {
  const m = token.trim().match(/^([2-9])\s*([A-Za-z].*)$/);
  if (m) {
    return { multiplier: m[1], body: m[2] };
  }
  return { multiplier: null, body: token.trim() };
}

export function tokenizeChemicalText(
  text: string,
  options: { allowChargeSup?: boolean; allowIsotopeSup?: boolean } = {}
): ChemicalSegment[] {
  const { allowChargeSup = false, allowIsotopeSup = false } = options;
  const segments: ChemicalSegment[] = [];
  const push = (segText: string, kind: ChemicalSegment['kind']) => {
    if (!segText) return;
    const prev = segments[segments.length - 1];
    if (prev && prev.kind === kind) {
      prev.text += segText;
    } else {
      segments.push({ text: segText, kind });
    }
  };

  let i = 0;
  while (i < text.length) {
    // Handle isotope prefix 107Ag
    if (
      allowIsotopeSup &&
      text.slice(i, i + 5) === '107Ag' &&
      (i === 0 || !/[A-Za-z0-9]/.test(text[i - 1]))
    ) {
      push('107', 'sup');
      push('Ag', 'text');
      i += 5;
      continue;
    }

    const ch = text[i];
    // Chemical formula digits following a letter or ')' -> subscript
    if (ch >= '0' && ch <= '9' && i > 0 && /[A-Za-z)]/.test(text[i - 1])) {
      let j = i;
      while (j < text.length && text[j] >= '0' && text[j] <= '9') j++;
      push(text.slice(i, j), 'sub');
      i = j;
      continue;
    }

    // Trailing ion charge '+' or '-' attached to an atom/species (not spaced math operator)
    if (
      allowChargeSup &&
      (ch === '+' || ch === '-') &&
      i > 0 &&
      /[A-Za-z0-9)]/.test(text[i - 1]) &&
      (i + 1 === text.length || /[\s)]/.test(text[i + 1]))
    ) {
      push(ch, 'sup');
      i++;
      continue;
    }

    push(ch, 'text');
    i++;
  }

  return segments;
}

export function buildFullIonFormulaString(rule: AdductRule): string {
  const raw = rule.atomicFormulaAdded.trim();
  if (rule.source === 'custom' || raw.toLowerCase() === 'imported custom rule') {
    const base =
      rule.mult === 2
        ? '2 x M'
        : rule.mult === 3
        ? '3 x M'
        : Math.abs(rule.mult - 0.5) < 0.01
        ? 'M/2'
        : Math.abs(rule.mult - 1 / 3) < 0.01
        ? 'M/3'
        : 'M';
    const sign = rule.offset >= 0 ? '+' : '−';
    return `${base} ${sign} ${Math.abs(rule.offset).toFixed(4)} Da`;
  }

  let baseLabel = 'M';
  let rest = raw;
  if (/^Dimer\b/i.test(rest)) {
    baseLabel = '2 x M';
    rest = rest.replace(/^Dimer\b\s*/i, '');
  } else if (/^Trimer\b/i.test(rest)) {
    baseLabel = '3 x M';
    rest = rest.replace(/^Trimer\b\s*/i, '');
  }

  let formattedRest = rest;
  if (formattedRest.startsWith('+')) {
    formattedRest = ' + ' + formattedRest.slice(1).trimStart();
  } else if (formattedRest.startsWith('-')) {
    formattedRest = ' − ' + formattedRest.slice(1).trimStart();
  } else if (formattedRest.length > 0) {
    formattedRest = ' + ' + formattedRest;
  }

  // Format spaced minus signs and leading stoichiometric counts like "+ 3 H+" -> "+ 3 x H+" or "- 2 H2O" -> "− 2 x H2O"
  formattedRest = formattedRest
    .replace(/\s+-\s+/g, ' − ')
    .replace(/([+−]\s*|\(\s*)([2-9])\s+(?=[A-Za-z])/g, '$1$2 x ');

  return `${baseLabel}${formattedRest}`;
}

export function parseIonVisual(rule: AdductRule): ParsedIonVisual {
  const match = rule.name.match(/^\[([^\]]+)\](.*)$/);
  const body = match ? match[1] : rule.name;
  const chargeSuffix = match ? match[2] : '';

  const baseLabel =
    Math.abs(rule.mult - 1 / 3) < 0.01
      ? 'M/3'
      : Math.abs(rule.mult - 0.5) < 0.01
      ? 'M/2'
      : rule.mult === 2
      ? '2M'
      : rule.mult === 3
      ? '3M'
      : 'M';

  // Split body around + and - operators
  const rawTokens = body.split(/([+-])/);
  const tokens: IonToken[] = [];
  const bracketParts: Array<{ text: string; isSubtracted: boolean; isOperator?: boolean }> = [];

  let currentOp: 'base' | '+' | '-' = 'base';
  for (let i = 0; i < rawTokens.length; i++) {
    const part = rawTokens[i];
    if (!part) continue;
    if (part === '+' || part === '-') {
      currentOp = part;
      bracketParts.push({ text: part, isSubtracted: part === '-', isOperator: true });
      continue;
    }
    const isFirstBase = tokens.length === 0 && currentOp === 'base';
    const rawDisplay = isFirstBase ? baseLabel : part;
    const split = splitLeadingMultiplier(rawDisplay);
    tokens.push({
      op: currentOp,
      text: split.multiplier ? `${split.multiplier} x ${split.body}` : split.body,
      multiplier: split.multiplier,
      body: split.body,
    });
    bracketParts.push({
      text: part,
      isSubtracted: currentOp === '-',
    });
  }

  return { tokens, chargeSuffix, bracketParts };
}

export function parseObservedPeaks(
  observedMzStr: string,
  extraObservedPeaks: string[] = []
): number[] {
  const peaks: number[] = [];
  const pushFromStr = (str: string) => {
    const parts = str
      .split(/[;\s/]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const part of parts) {
      const n = Number.parseFloat(part.replace(/,/g, '.'));
      if (Number.isFinite(n) && n > 0) {
        peaks.push(n);
      }
    }
  };
  pushFromStr(observedMzStr);
  for (const extra of extraObservedPeaks) {
    pushFromStr(extra);
  }
  return peaks;
}

export function computeExpectedNeutralMass(
  startingMassStr: string,
  manualOffsetStr = '0'
): {
  startingMass: number | null;
  manualOffset: number;
  expectedNeutralMass: number | null;
} {
  const parsed = parseMassOrFormula(startingMassStr);
  const startingMass = parsed.mass;

  const parsedManual = Number.parseFloat(manualOffsetStr.replace(/,/g, '.'));
  const manualOffset = Number.isFinite(parsedManual) ? parsedManual : 0;

  const expectedNeutralMass =
    startingMass !== null ? startingMass + manualOffset : null;

  return {
    startingMass,
    manualOffset,
    expectedNeutralMass,
  };
}

export function parsePositiveMass(massStr: string): number | null {
  return parseMassOrFormula(massStr).mass;
}

function getSortWeight(row: CalculatedAdductRow): number {
  if (row.calculatedMz !== null) return row.calculatedMz;
  if (row.targetCalculatedMz !== null) return row.targetCalculatedMz;
  return 400 * row.rule.mult + row.rule.offset;
}

export function evaluateAdductRows(
  expectedNeutralMass: number | null,
  observedMzStr: string,
  tolerance: ToleranceWindow,
  modeFilter: ModeFilter,
  rules: AdductRule[],
  searchQuery = '',
  targetNeutralMass: number | null = null,
  extraObservedPeaks: string[] = []
): CalculatedAdductRow[] {
  const observedPeaks = parseObservedPeaks(observedMzStr, extraObservedPeaks);
  const primaryObservedMz = observedPeaks.length > 0 ? observedPeaks[0] : null;
  const query = searchQuery.trim().toLowerCase();

  const filtered = rules.filter((r) => {
    if (modeFilter !== 'All' && r.mode !== modeFilter) return false;
    if (query) {
      const hay = `${r.name} ${r.formulaExpr} ${r.category} ${r.atomicFormulaAdded} ${r.diagnosticHint}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const rows: CalculatedAdductRow[] = filtered.map((rule, idx) => {
    const calculatedMz =
      expectedNeutralMass !== null ? expectedNeutralMass * rule.mult + rule.offset : null;

    let bestStdPeakIdx: number | null = null;
    let bestStdPeakVal: number | null = null;
    let bestStdDelta: number | null = null;
    let bestStdAbs: number | null = null;

    if (calculatedMz !== null && observedPeaks.length > 0) {
      observedPeaks.forEach((pk, pIdx) => {
        const d = pk - calculatedMz;
        const abs = Math.abs(d);
        if (bestStdAbs === null || abs < bestStdAbs) {
          bestStdAbs = abs;
          bestStdDelta = d;
          bestStdPeakIdx = pIdx;
          bestStdPeakVal = pk;
        }
      });
    }

    const isStdMatch = bestStdAbs !== null ? bestStdAbs <= tolerance + 1e-9 : false;
    const deltaDa =
      isStdMatch || observedPeaks.length <= 1
        ? bestStdDelta
        : calculatedMz !== null && primaryObservedMz !== null
        ? primaryObservedMz - calculatedMz
        : null;
    const absDelta = deltaDa !== null ? Math.abs(deltaDa) : null;
    const ppmError =
      deltaDa !== null && calculatedMz !== null && calculatedMz !== 0
        ? (deltaDa / calculatedMz) * 1e6
        : null;

    const targetCalculatedMz =
      targetNeutralMass !== null ? targetNeutralMass * rule.mult + rule.offset : null;

    let bestTgtPeakIdx: number | null = null;
    let bestTgtPeakVal: number | null = null;
    let bestTgtDelta: number | null = null;
    let bestTgtAbs: number | null = null;

    if (targetCalculatedMz !== null && observedPeaks.length > 0) {
      observedPeaks.forEach((pk, pIdx) => {
        const d = pk - targetCalculatedMz;
        const abs = Math.abs(d);
        if (bestTgtAbs === null || abs < bestTgtAbs) {
          bestTgtAbs = abs;
          bestTgtDelta = d;
          bestTgtPeakIdx = pIdx;
          bestTgtPeakVal = pk;
        }
      });
    }

    const isTargetMatch = bestTgtAbs !== null ? bestTgtAbs <= tolerance + 1e-9 : false;
    const targetDeltaDa =
      isTargetMatch || observedPeaks.length <= 1
        ? bestTgtDelta
        : targetCalculatedMz !== null && primaryObservedMz !== null
        ? primaryObservedMz - targetCalculatedMz
        : null;
    const targetAbsDelta = targetDeltaDa !== null ? Math.abs(targetDeltaDa) : null;
    const targetPpmError =
      targetDeltaDa !== null && targetCalculatedMz !== null && targetCalculatedMz !== 0
        ? (targetDeltaDa / targetCalculatedMz) * 1e6
        : null;

    const isMatch = isTargetMatch || isStdMatch;
    const isReference = rule.id === 'ext_pos_m_rad' || rule.id === 'ext_neg_m_rad';
    const reverseNeutralM =
      primaryObservedMz !== null ? (primaryObservedMz - rule.offset) / rule.mult : null;

    return {
      rule,
      calculatedMz,
      deltaDa,
      absDelta,
      ppmError,
      isStdMatch,
      matchedStdPeakIndex: isStdMatch ? bestStdPeakIdx : null,
      matchedStdPeakValue: isStdMatch ? bestStdPeakVal : null,
      targetCalculatedMz,
      targetDeltaDa,
      targetAbsDelta,
      targetPpmError,
      isTargetMatch,
      matchedTargetPeakIndex: isTargetMatch ? bestTgtPeakIdx : null,
      matchedTargetPeakValue: isTargetMatch ? bestTgtPeakVal : null,
      isMatch,
      isReference,
      reverseNeutralM,
      _idx: idx,
    } as CalculatedAdductRow & { _idx: number };
  });

  rows.sort((a, b) => {
    // 1. Target matches first
    if (a.isTargetMatch !== b.isTargetMatch) return a.isTargetMatch ? -1 : 1;
    if (a.isTargetMatch && b.isTargetMatch && a.targetAbsDelta !== null && b.targetAbsDelta !== null) {
      return a.targetAbsDelta - b.targetAbsDelta;
    }
    // 2. Standard matches next
    if (a.isStdMatch !== b.isStdMatch) return a.isStdMatch ? -1 : 1;
    if (a.isStdMatch && b.isStdMatch && a.absDelta !== null && b.absDelta !== null) {
      return a.absDelta - b.absDelta;
    }
    // 3. Sort all other rows strictly ascending by weight (m/z)
    const weightDiff = getSortWeight(a) - getSortWeight(b);
    if (Math.abs(weightDiff) > 1e-9) return weightDiff;
    return ((a as CalculatedAdductRow & { _idx?: number })._idx ?? 0) -
      ((b as CalculatedAdductRow & { _idx?: number })._idx ?? 0);
  });

  return rows.map((row) => {
    const clean = { ...row };
    delete (clean as { _idx?: number })._idx;
    return clean;
  });
}

export function solveReverseDelta(
  expectedNeutralMass: number | null,
  observedMzStr: string,
  modeFilter: ModeFilter
): {
  observedMz: number;
  deltaVsNeutral: number;
  deltaVsProtonated: number;
  deltaVsDeprotonated: number;
  candidates: ReverseDeltaCandidate[];
} | null {
  if (expectedNeutralMass === null) return null;
  const parsedObs = Number.parseFloat(observedMzStr.replace(/,/g, '.'));
  if (!Number.isFinite(parsedObs) || parsedObs <= 0) return null;

  const deltaVsNeutral = parsedObs - expectedNeutralMass;
  const deltaVsProtonated = parsedObs - (expectedNeutralMass + 1.007276);
  const deltaVsDeprotonated = parsedObs - (expectedNeutralMass - 1.007276);

  const candidates: ReverseDeltaCandidate[] = [];

  for (const t of REVERSE_TRANSFORMATIONS) {
    const refs: Array<{
      ref: ReverseDeltaCandidate['reference'];
      obsDelta: number;
      allowed: boolean;
    }> = [
      { ref: 'Neutral M', obsDelta: deltaVsNeutral, allowed: true },
      { ref: 'Protonated [M+H]+', obsDelta: deltaVsProtonated, allowed: modeFilter !== 'ESI-' },
      { ref: 'Deprotonated [M-H]-', obsDelta: deltaVsDeprotonated, allowed: modeFilter !== 'ESI+' },
    ];

    for (const r of refs) {
      if (!r.allowed) continue;
      const err = r.obsDelta - t.delta;
      if (Math.abs(err) <= 1.5) {
        candidates.push({
          id: `${t.id}_${r.ref}`,
          label: t.label,
          deltaDa: t.delta,
          reference: r.ref,
          errorDa: err,
          absErrorDa: Math.abs(err),
          formulaChange: t.formulaChange,
          explanation: t.explanation,
        });
      }
    }
  }

  candidates.sort((a, b) => a.absErrorDa - b.absErrorDa);

  return {
    observedMz: parsedObs,
    deltaVsNeutral,
    deltaVsProtonated,
    deltaVsDeprotonated,
    candidates: candidates.slice(0, 6),
  };
}

export function computeSatellitePeaks(
  expectedNeutralMass: number | null,
  satelliteNames: string[],
  allRules: AdductRule[]
): Array<{ name: string; mz: number }> {
  if (expectedNeutralMass === null) return [];
  const results: Array<{ name: string; mz: number }> = [];
  for (const name of satelliteNames) {
    const found = allRules.find((r) => r.name === name);
    if (found) {
      results.push({
        name: found.name,
        mz: expectedNeutralMass * found.mult + found.offset,
      });
    }
  }
  return results;
}

export function formatElnSummary(
  expectedNeutralMass: number | null,
  observedMzStr: string,
  rows: CalculatedAdductRow[],
  tolerance: ToleranceWindow,
  targetNeutralMass: number | null = null,
  extraObservedPeaks: string[] = []
): string {
  const expText = expectedNeutralMass !== null ? `${expectedNeutralMass.toFixed(2)} Da` : 'N/A';
  const targetText = targetNeutralMass !== null ? `${targetNeutralMass.toFixed(2)} Da` : null;
  const observedPeaks = parseObservedPeaks(observedMzStr, extraObservedPeaks);

  // Multi-peak summary when 2+ peaks are entered
  if (observedPeaks.length > 1) {
    const prefix = targetText ? `SM: ${expText} | Target: ${targetText}` : `SM: ${expText}`;
    const peakSummaries = observedPeaks.map((pk, idx) => {
      const tgtMatch = rows.find(
        (r) =>
          r.isTargetMatch &&
          r.targetCalculatedMz !== null &&
          Math.abs(pk - r.targetCalculatedMz) <= tolerance + 1e-9
      );
      if (tgtMatch && tgtMatch.targetCalculatedMz !== null) {
        const d = pk - tgtMatch.targetCalculatedMz;
        return `P${idx + 1} ${pk.toFixed(2)} → Target ${tgtMatch.rule.name} (Δ ${d >= 0 ? '+' : ''}${d.toFixed(3)} Da)`;
      }
      const smMatch = rows.find(
        (r) =>
          r.isStdMatch &&
          r.calculatedMz !== null &&
          Math.abs(pk - r.calculatedMz) <= tolerance + 1e-9
      );
      if (smMatch && smMatch.calculatedMz !== null) {
        const d = pk - smMatch.calculatedMz;
        return `P${idx + 1} ${pk.toFixed(2)} → SM ${smMatch.rule.name} (Δ ${d >= 0 ? '+' : ''}${d.toFixed(3)} Da)`;
      }
      return `P${idx + 1} ${pk.toFixed(2)} → Unmatched`;
    });
    return `${prefix} | Peaks: ${peakSummaries.join('; ')}`;
  }

  const obsNum = observedPeaks.length === 1 ? observedPeaks[0] : Number.NaN;
  const obsText = Number.isFinite(obsNum) && obsNum > 0 ? `${obsNum.toFixed(2)} m/z` : 'N/A';

  const targetMatches = rows.filter((r) => r.isTargetMatch);
  const stdMatches = rows.filter((r) => r.isStdMatch);

  if (targetMatches.length > 0) {
    const top = targetMatches[0];
    const deltaSign = (top.targetDeltaDa ?? 0) >= 0 ? '+' : '';
    const extra =
      targetMatches.length > 1
        ? ` (+${targetMatches.length - 1} other within ±${tolerance} Da)`
        : '';
    return `Target: ${targetText} | Observed: ${obsText} | Match: ${top.rule.name} (calc ${top.targetCalculatedMz?.toFixed(3)}, Δ ${deltaSign}${(top.targetDeltaDa ?? 0).toFixed(3)} Da)${extra}`;
  }

  if (stdMatches.length > 0) {
    const top = stdMatches[0];
    const deltaSign = (top.deltaDa ?? 0) >= 0 ? '+' : '';
    const extra =
      stdMatches.length > 1
        ? ` (+${stdMatches.length - 1} other within ±${tolerance} Da)`
        : '';
    const prefix = targetText ? `Target: ${targetText} | SM: ${expText}` : `Starting Material: ${expText}`;
    return `${prefix} | Observed: ${obsText} | SM Match: ${top.rule.name} (calc ${top.calculatedMz?.toFixed(3)}, Δ ${deltaSign}${(top.deltaDa ?? 0).toFixed(3)} Da)${extra}`;
  }

  if (targetNeutralMass !== null && Number.isFinite(obsNum) && obsNum > 0) {
    const deltaTarget = obsNum - targetNeutralMass;
    const sign = deltaTarget >= 0 ? '+' : '';
    return `Target: ${targetText} | Observed: ${obsText} | No adduct match within ±${tolerance} Da (Δ ${sign}${deltaTarget.toFixed(2)} Da vs Target)`;
  }

  if (expectedNeutralMass !== null && Number.isFinite(obsNum) && obsNum > 0) {
    const deltaM = obsNum - expectedNeutralMass;
    const sign = deltaM >= 0 ? '+' : '';
    return `SM: ${expText} | Observed: ${obsText} | No adduct match within ±${tolerance} Da (Δ ${sign}${deltaM.toFixed(2)} Da vs M)`;
  }

  return targetText
    ? `SM: ${expText} | Target: ${targetText} | Observed: ${obsText}`
    : `SM: ${expText} | Observed: ${obsText}`;
}

export function parseCustomAdductRecords(rawRows: Array<Record<string, unknown>>): AdductRule[] {
  const parsed: AdductRule[] = [];
  rawRows.forEach((row, index) => {
    const entries = Object.entries(row);
    const getVal = (keys: string[]) => {
      for (const k of keys) {
        const exact = entries.find(([col]) => col.trim().toLowerCase() === k);
        if (exact && exact[1] !== undefined && exact[1] !== null && String(exact[1]).trim() !== '') {
          return String(exact[1]).trim();
        }
      }
      for (const k of keys) {
        const hit = entries.find(([col]) => col.trim().toLowerCase().includes(k));
        if (hit && hit[1] !== undefined && hit[1] !== null && String(hit[1]).trim() !== '') {
          return String(hit[1]).trim();
        }
      }
      return '';
    };

    const name = getVal(['ion name', 'ion', 'adduct', 'name']);
    if (!name || name.toLowerCase().includes('ion mode')) return;

    const massStr = getVal(['mass', 'offset', 'delta']);
    const multStr = getVal(['mult', 'multiplier']);
    const chargeStr = getVal(['charge', 'z']);
    const exprStr = getVal(['ion mass', 'formula', 'expr']);
    const modeStr = getVal(['mode', 'polarity']);

    const offset = Number.parseFloat(massStr.replace(/,/g, '.'));
    if (!Number.isFinite(offset)) return;

    let mult = Number.parseFloat(multStr.replace(/,/g, '.'));
    if (!Number.isFinite(mult) || mult <= 0) {
      if (exprStr.includes('M/3')) mult = 1 / 3;
      else if (exprStr.includes('M/2')) mult = 0.5;
      else if (exprStr.includes('2M')) mult = 2;
      else if (exprStr.includes('3M')) mult = 3;
      else mult = 1;
    } else if (Math.abs(mult - 0.33) < 0.01) {
      mult = 1 / 3;
    }

    const isNeg =
      modeStr.toLowerCase().includes('neg') ||
      modeStr.includes('-') ||
      chargeStr.includes('-') ||
      name.endsWith('-');

    const chargeNum = Number.parseInt(chargeStr.replace(/[^0-9]/g, ''), 10);
    const charge = Number.isFinite(chargeNum) && chargeNum > 0 ? chargeNum : 1;

    parsed.push({
      id: `custom_${index}_${name.replace(/[^a-zA-Z0-9]/g, '')}`,
      name,
      formulaExpr: exprStr || `${mult === 1 ? 'M' : mult < 1 ? `M/${Math.round(1 / mult)}` : `${mult}M`} ${offset >= 0 ? '+' : '-'} ${Math.abs(offset).toFixed(6)}`,
      mode: isNeg ? 'ESI-' : 'ESI+',
      charge,
      chargeLabel: `${charge}${isNeg ? '-' : '+'}`,
      mult,
      offset,
      atomicFormulaAdded: 'Imported custom rule',
      category: 'Custom Import',
      source: 'custom',
      diagnosticHint: 'Loaded from user-imported CSV/XLSX table.',
      satellites: isNeg ? ['[M-H]-', '[M+FA-H]-'] : ['[M+H]+', '[M+Na]+'],
    });
  });

  return parsed;
}

export type IsotopeElementKey = 'Cl' | 'Br' | 'S' | 'B' | 'Si' | 'C';

export type IsotopeIonOptionId =
  | '[M+H]+'
  | '[M+Na]+'
  | '[M-H]-'
  | '[M+2H]2+'
  | '[M+3H]3+'
  | 'neutral';

export type IsotopeCounts = Record<IsotopeElementKey, number>;

export const DEFAULT_ISOTOPE_COUNTS: IsotopeCounts = {
  Cl: 1,
  Br: 0,
  S: 0,
  B: 0,
  Si: 0,
  C: 0,
};

export interface IsotopeElementMeta {
  key: IsotopeElementKey;
  symbol: string;
  name: string;
  group: 'halogen' | 'heteroatom' | 'backbone';
  maxCount: number;
  monoisotopicNote: string;
  isMonoisotopic: boolean;
  /** Mass shifts (Da) relative to most-abundant monoisotopic isotope, plus natural abundance */
  isotopes: Array<{ label: string; deltaDa: number; abundance: number }>;
}

export const ISOTOPE_ELEMENTS: IsotopeElementMeta[] = [
  {
    key: 'Cl',
    symbol: 'Cl',
    name: 'Chlorine',
    group: 'halogen',
    maxCount: 12,
    monoisotopicNote: '³⁵Cl 75.8% · ³⁷Cl 24.2% (+2 Da)',
    isMonoisotopic: false,
    isotopes: [
      { label: '35Cl', deltaDa: 0, abundance: 0.7576 },
      { label: '37Cl', deltaDa: 1.997050, abundance: 0.2424 },
    ],
  },
  {
    key: 'Br',
    symbol: 'Br',
    name: 'Bromine',
    group: 'halogen',
    maxCount: 12,
    monoisotopicNote: '⁷⁹Br 50.7% · ⁸¹Br 49.3% (+2 Da)',
    isMonoisotopic: false,
    isotopes: [
      { label: '79Br', deltaDa: 0, abundance: 0.5069 },
      { label: '81Br', deltaDa: 1.997952, abundance: 0.4931 },
    ],
  },
  {
    key: 'S',
    symbol: 'S',
    name: 'Sulfur',
    group: 'heteroatom',
    maxCount: 10,
    monoisotopicNote: '³²S 95.0% · ³⁴S 4.25% (+2 Da)',
    isMonoisotopic: false,
    isotopes: [
      { label: '32S', deltaDa: 0, abundance: 0.9499 },
      { label: '33S', deltaDa: 0.999388, abundance: 0.0075 },
      { label: '34S', deltaDa: 1.995796, abundance: 0.0425 },
      { label: '36S', deltaDa: 3.995010, abundance: 0.0001 },
    ],
  },
  {
    key: 'B',
    symbol: 'B',
    name: 'Boron',
    group: 'heteroatom',
    maxCount: 10,
    monoisotopicNote: '¹⁰B 19.9% (−1 Da) · ¹¹B 80.1%',
    isMonoisotopic: false,
    isotopes: [
      { label: '10B', deltaDa: -0.996369, abundance: 0.199 },
      { label: '11B', deltaDa: 0, abundance: 0.801 },
    ],
  },
  {
    key: 'Si',
    symbol: 'Si',
    name: 'Silicon',
    group: 'heteroatom',
    maxCount: 10,
    monoisotopicNote: '²⁸Si 92.2% · ²⁹Si 4.7% · ³⁰Si 3.1%',
    isMonoisotopic: false,
    isotopes: [
      { label: '28Si', deltaDa: 0, abundance: 0.92223 },
      { label: '29Si', deltaDa: 0.999568, abundance: 0.04685 },
      { label: '30Si', deltaDa: 1.996844, abundance: 0.03092 },
    ],
  },
  {
    key: 'C',
    symbol: 'C',
    name: 'Carbon (¹³C)',
    group: 'backbone',
    maxCount: 120,
    monoisotopicNote: '¹²C 98.9% · ¹³C 1.07% (+1 Da M+1)',
    isMonoisotopic: false,
    isotopes: [
      { label: '12C', deltaDa: 0, abundance: 0.9893 },
      { label: '13C', deltaDa: 1.003355, abundance: 0.0107 },
    ],
  },
];

export const ISOTOPE_ION_OPTIONS: Array<{
  id: IsotopeIonOptionId;
  label: string;
  mult: number;
  offset: number;
  charge: number;
}> = [
  { id: '[M+H]+', label: '[M+H]+ (z=1)', mult: 1, offset: 1.007276, charge: 1 },
  { id: '[M+Na]+', label: '[M+Na]+ (z=1)', mult: 1, offset: 22.989218, charge: 1 },
  { id: '[M-H]-', label: '[M-H]- (z=1)', mult: 1, offset: -1.007276, charge: 1 },
  { id: '[M+2H]2+', label: '[M+2H]2+ (z=2)', mult: 0.5, offset: 1.007276, charge: 2 },
  { id: '[M+3H]3+', label: '[M+3H]3+ (z=3)', mult: 1 / 3, offset: 1.007276, charge: 3 },
  { id: 'neutral', label: 'Neutral M', mult: 1, offset: 0, charge: 1 },
];

export interface IsotopePeak {
  mz: number;
  deltaDa: number;
  deltaMz: number;
  relativeIntensity: number; // 0..100
  probability: number; // 0..1
  label: string;
  isBasePeak: boolean;
  isMonoisotopic: boolean;
}

export interface IsotopePatternResult {
  baseNeutralMass: number;
  baseIonMz: number;
  charge: number;
  ionLabel: string;
  resolution: 'unit' | 'hrms';
  peaks: IsotopePeak[];
  basePeakMz: number;
  hasMonoisotopicOnly: boolean;
  formulaTag: string;
}

interface RawIsoPeak {
  deltaDa: number;
  prob: number;
}

function mergeRawPeaks(peaks: RawIsoPeak[], toleranceDa: number): RawIsoPeak[] {
  if (peaks.length <= 1) return peaks;
  const sorted = [...peaks].sort((a, b) => a.deltaDa - b.deltaDa);
  const merged: RawIsoPeak[] = [];
  for (const p of sorted) {
    if (p.prob < 1e-7) continue;
    const last = merged[merged.length - 1];
    if (last && Math.abs(p.deltaDa - last.deltaDa) <= toleranceDa) {
      const totalProb = last.prob + p.prob;
      last.deltaDa = (last.deltaDa * last.prob + p.deltaDa * p.prob) / totalProb;
      last.prob = totalProb;
    } else {
      merged.push({ deltaDa: p.deltaDa, prob: p.prob });
    }
  }
  return merged;
}

function convolveRawPeaks(a: RawIsoPeak[], b: RawIsoPeak[], toleranceDa: number): RawIsoPeak[] {
  const raw: RawIsoPeak[] = [];
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      const prob = a[i].prob * b[j].prob;
      if (prob >= 1e-7) {
        raw.push({ deltaDa: a[i].deltaDa + b[j].deltaDa, prob });
      }
    }
  }
  return mergeRawPeaks(raw, toleranceDa);
}

function powerConvolveElement(
  isotopes: Array<{ deltaDa: number; abundance: number }>,
  count: number,
  toleranceDa: number
): RawIsoPeak[] {
  let result: RawIsoPeak[] = [{ deltaDa: 0, prob: 1 }];
  let base: RawIsoPeak[] = isotopes.map((iso) => ({ deltaDa: iso.deltaDa, prob: iso.abundance }));
  let exp = Math.max(0, Math.floor(count));
  while (exp > 0) {
    if (exp % 2 === 1) {
      result = convolveRawPeaks(result, base, toleranceDa);
    }
    exp = Math.floor(exp / 2);
    if (exp > 0) {
      base = convolveRawPeaks(base, base, toleranceDa);
    }
  }
  return result;
}

export function computeIsotopePattern(
  counts: Partial<IsotopeCounts>,
  baseNeutralMass: number,
  ionOptionId: IsotopeIonOptionId = '[M+H]+',
  resolution: 'unit' | 'hrms' = 'unit'
): IsotopePatternResult {
  const ionOpt =
    ISOTOPE_ION_OPTIONS.find((opt) => opt.id === ionOptionId) ?? ISOTOPE_ION_OPTIONS[0];
  const validNeutralMass =
    Number.isFinite(baseNeutralMass) && baseNeutralMass > 0 ? baseNeutralMass : 400.0;
  const baseIonMz = validNeutralMass * ionOpt.mult + ionOpt.offset;

  let dist: RawIsoPeak[] = [{ deltaDa: 0, prob: 1 }];
  const tagParts: string[] = [];

  for (const el of ISOTOPE_ELEMENTS) {
    const rawCount = counts[el.key] ?? 0;
    const n = Math.max(0, Math.min(el.maxCount, Math.floor(rawCount)));
    if (n <= 0) continue;
    tagParts.push(n === 1 ? el.symbol : `${el.symbol}${n}`);
    if (el.isMonoisotopic) continue;
    const elemDist = powerConvolveElement(el.isotopes, n, 0.002);
    dist = convolveRawPeaks(dist, elemDist, 0.002);
  }

  // Apply display resolution clustering (unit-res quadrupole merges within ~0.35 Da; HRMS keeps fine 0.002 Da peaks)
  const displayDist =
    resolution === 'unit' ? mergeRawPeaks(dist, 0.35) : mergeRawPeaks(dist, 0.002);

  let maxProb = 0;
  for (const p of displayDist) {
    if (p.prob > maxProb) maxProb = p.prob;
  }
  if (maxProb <= 0) maxProb = 1;

  const peaks: IsotopePeak[] = displayDist
    .map((p) => {
      const rel = (p.prob / maxProb) * 100;
      const deltaMz = p.deltaDa / ionOpt.charge;
      const mz = baseIonMz + deltaMz;
      const nominalK = Math.round(p.deltaDa);
      const label =
        nominalK === 0 ? 'M' : nominalK > 0 ? `M+${nominalK}` : `M${nominalK}`;
      return {
        mz,
        deltaDa: p.deltaDa,
        deltaMz,
        relativeIntensity: rel,
        probability: p.prob,
        label,
        isBasePeak: Math.abs(p.prob - maxProb) < 1e-12,
        isMonoisotopic: Math.abs(p.deltaDa) < 0.15,
      };
    })
    .filter((p) => p.relativeIntensity >= 0.1)
    .sort((a, b) => a.mz - b.mz);

  const basePeak = peaks.find((p) => p.isBasePeak) ?? peaks[0];
  const hasSplittingElement = ISOTOPE_ELEMENTS.some(
    (el) => !el.isMonoisotopic && (counts[el.key] ?? 0) > 0
  );
  const hasMonoisotopicOnly = !hasSplittingElement && tagParts.length > 0;

  return {
    baseNeutralMass: validNeutralMass,
    baseIonMz,
    charge: ionOpt.charge,
    ionLabel: ionOpt.id === 'neutral' ? 'M' : ionOpt.id,
    resolution,
    peaks,
    basePeakMz: basePeak ? basePeak.mz : baseIonMz,
    hasMonoisotopicOnly,
    formulaTag: tagParts.length > 0 ? tagParts.join(' · ') : 'Monoisotopic M₀',
  };
}

