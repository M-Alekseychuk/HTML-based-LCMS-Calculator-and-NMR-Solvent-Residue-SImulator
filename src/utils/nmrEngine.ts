export type NmrSolventId =
  | 'CDCl3'
  | 'DMSO-d6'
  | 'Acetone-d6'
  | 'CD3CN'
  | 'CD3OD'
  | 'D2O'
  | 'C6D6'
  | 'CD2Cl2'
  | 'THF-d8'
  | 'Toluene-d8'
  | 'C6D5Cl'
  | 'TFE-d3';

export type NmrNucleus = '1H' | '13C';

export interface DeuteratedSolventMeta {
  id: NmrSolventId;
  label: string;
  formulaLabel: string;
  fullName: string;
  group: 'common' | 'organometallic';
  residual1H: Array<{ shift: number; mult: string; jHz?: number; label: string; protons?: number }>;
  water1H: number | null;
  waterNote?: string;
  residual13C: Array<{ shift: number; mult: string; jHz?: number; label: string }>;
}

export interface NmrSignalEntry {
  assignment: string;
  mult: string; // e.g. 's', 'd', 't', 'q', 'sept', 'm', 'br s', 'dd', 'dt', 'qd', 'nonet'
  jHz?: number[];
  protons?: number; // For 1H relative integration height
  shift: number;
  shiftMax?: number; // For multiplet ranges like 1.64-1.57
  note?: string;
}

export interface NmrImpurityCompound {
  id: string;
  name: string;
  formula: string;
  category:
    | 'Common Lab Solvent'
    | 'Process / Green Solvent'
    | 'Reagent / Stabilizer / Grease'
    | 'Common Lab Chemical / Workup'
    | 'Gas / Organometallic'
    | 'Residual Solvent / Water';
  chem21Rating?: 'Recommended' | 'Problematic';
  source:
    | 'Gottlieb/Fulmer (2010)'
    | 'Babij/CHEM21 (2016)'
    | 'Both'
    | 'Standard Lab Reference';
  shifts1H: Partial<Record<NmrSolventId, NmrSignalEntry[]>>;
  shifts13C: Partial<Record<NmrSolventId, NmrSignalEntry[]>>;
}

export const DEUTERATED_SOLVENTS: DeuteratedSolventMeta[] = [
  {
    id: 'CDCl3',
    label: 'CDCl₃',
    formulaLabel: 'CDCl3',
    fullName: 'Chloroform-d',
    group: 'common',
    residual1H: [{ shift: 7.26, mult: 's', label: 'CHCl₃ residual', protons: 1 }],
    water1H: 1.56,
    residual13C: [{ shift: 77.16, mult: 't', jHz: 32, label: 'CDCl₃ (1:1:1 t)' }],
  },
  {
    id: 'DMSO-d6',
    label: 'DMSO-d₆',
    formulaLabel: '(CD3)2SO',
    fullName: 'Dimethyl sulfoxide-d₆',
    group: 'common',
    residual1H: [{ shift: 2.50, mult: 'p', jHz: 1.9, label: 'CHD₂SOCD₃ (1:2:3:2:1 p)', protons: 1 }],
    water1H: 3.33,
    waterNote: 'H₂O at 3.33 ppm (HDO often at 3.30 ppm)',
    residual13C: [{ shift: 39.52, mult: 'sept', jHz: 21, label: '(CD₃)₂SO (septet)' }],
  },
  {
    id: 'Acetone-d6',
    label: 'Acetone-d₆',
    formulaLabel: '(CD3)2CO',
    fullName: 'Acetone-d₆',
    group: 'common',
    residual1H: [{ shift: 2.05, mult: 'p', jHz: 2.2, label: 'CHD₂COCD₃ (1:2:3:2:1 p)', protons: 1 }],
    water1H: 2.84,
    waterNote: 'H₂O at 2.84 ppm (HDO 1:1:1 t at 2.81 ppm, J = 1 Hz)',
    residual13C: [
      { shift: 29.84, mult: 'sept', jHz: 20, label: '(CD₃)₂CO methyl' },
      { shift: 206.26, mult: 'm', label: '(CD₃)₂CO carbonyl' },
    ],
  },
  {
    id: 'CD3CN',
    label: 'CD₃CN',
    formulaLabel: 'CD3CN',
    fullName: 'Acetonitrile-d₃',
    group: 'common',
    residual1H: [{ shift: 1.94, mult: 'p', jHz: 2.5, label: 'CHD₂CN (1:2:3:2:1 p)', protons: 1 }],
    water1H: 2.13,
    residual13C: [
      { shift: 1.32, mult: 'sept', jHz: 21, label: 'CD₃CN methyl' },
      { shift: 118.26, mult: 's', label: 'CD₃CN nitrile' },
    ],
  },
  {
    id: 'CD3OD',
    label: 'CD₃OD',
    formulaLabel: 'CD3OD',
    fullName: 'Methanol-d₄',
    group: 'common',
    residual1H: [{ shift: 3.31, mult: 'p', jHz: 1.7, label: 'CHD₂OD (1:2:3:2:1 p)', protons: 1 }],
    water1H: 4.87,
    waterNote: 'H₂O / HDO exchangeable peak at 4.87 ppm',
    residual13C: [{ shift: 49.00, mult: 'sept', jHz: 21.4, label: 'CD₃OD (septet)' }],
  },
  {
    id: 'D2O',
    label: 'D₂O',
    formulaLabel: 'D2O',
    fullName: 'Deuterium oxide',
    group: 'common',
    residual1H: [{ shift: 4.79, mult: 's', label: 'HDO residual (24 °C)', protons: 1 }],
    water1H: 4.79,
    waterNote: 'Temperature dependent: δ = 5.051 − 0.0111·T(°C)',
    residual13C: [],
  },
  {
    id: 'C6D6',
    label: 'C₆D₆',
    formulaLabel: 'C6D6',
    fullName: 'Benzene-d₆',
    group: 'organometallic',
    residual1H: [{ shift: 7.16, mult: 's', label: 'C₆D₅H residual', protons: 1 }],
    water1H: 0.40,
    residual13C: [{ shift: 128.06, mult: 't', jHz: 24, label: 'C₆D₆ (1:1:1 t)' }],
  },
  {
    id: 'CD2Cl2',
    label: 'CD₂Cl₂',
    formulaLabel: 'CD2Cl2',
    fullName: 'Dichloromethane-d₂',
    group: 'organometallic',
    residual1H: [{ shift: 5.32, mult: 't', jHz: 1.1, label: 'CHDCl₂ (1:1:1 t)', protons: 1 }],
    water1H: 1.52,
    residual13C: [{ shift: 53.84, mult: 'p', jHz: 27, label: 'CD₂Cl₂ (quintet)' }],
  },
  {
    id: 'THF-d8',
    label: 'THF-d₈',
    formulaLabel: 'C4D8O',
    fullName: 'Tetrahydrofuran-d₈',
    group: 'organometallic',
    residual1H: [
      { shift: 1.72, mult: 'm', label: 'THF-d₇ CH(3,4)', protons: 1 },
      { shift: 3.58, mult: 'm', label: 'THF-d₇ CH(2,5)O', protons: 1 },
    ],
    water1H: 2.46,
    residual13C: [
      { shift: 25.31, mult: 'p', jHz: 20, label: 'THF-d₈ C(3,4)' },
      { shift: 67.21, mult: 'p', jHz: 22, label: 'THF-d₈ C(2,5)O' },
    ],
  },
  {
    id: 'Toluene-d8',
    label: 'Toluene-d₈',
    formulaLabel: 'C7D8',
    fullName: 'Toluene-d₈',
    group: 'organometallic',
    residual1H: [
      { shift: 2.08, mult: 'p', jHz: 2.3, label: 'C₆D₅CD₂H methyl', protons: 1 },
      { shift: 6.97, mult: 'm', label: 'Toluene-d₇ ArH (p)', protons: 1 },
      { shift: 7.01, mult: 'm', label: 'Toluene-d₇ ArH (o)', protons: 1 },
      { shift: 7.09, mult: 'm', label: 'Toluene-d₇ ArH (m)', protons: 1 },
    ],
    water1H: 0.43,
    residual13C: [
      { shift: 20.43, mult: 'sept', jHz: 19, label: 'Toluene-d₈ CD₃' },
      { shift: 125.13, mult: 't', jHz: 24, label: 'Toluene-d₈ C(4)' },
      { shift: 127.96, mult: 't', jHz: 24, label: 'Toluene-d₈ C(2,6)' },
      { shift: 128.87, mult: 't', jHz: 24, label: 'Toluene-d₈ C(3,5)' },
      { shift: 137.48, mult: 's', label: 'Toluene-d₈ C(1)' },
    ],
  },
  {
    id: 'C6D5Cl',
    label: 'C₆D₅Cl',
    formulaLabel: 'C6D5Cl',
    fullName: 'Chlorobenzene-d₅',
    group: 'organometallic',
    residual1H: [
      { shift: 6.96, mult: 'm', label: 'C₆D₄HCl ArH', protons: 1 },
      { shift: 6.99, mult: 'm', label: 'C₆D₄HCl ArH', protons: 1 },
      { shift: 7.14, mult: 'm', label: 'C₆D₄HCl ArH', protons: 1 },
    ],
    water1H: 1.03,
    residual13C: [
      { shift: 125.96, mult: 't', jHz: 24, label: 'C₆D₅Cl C(4)' },
      { shift: 128.25, mult: 't', jHz: 24, label: 'C₆D₅Cl C(2,6)' },
      { shift: 129.26, mult: 't', jHz: 24, label: 'C₆D₅Cl C(3,5)' },
      { shift: 134.19, mult: 's', label: 'C₆D₅Cl C(1)' },
    ],
  },
  {
    id: 'TFE-d3',
    label: 'TFE-d₃',
    formulaLabel: 'CF3CD2OD',
    fullName: '2,2,2-Trifluoroethanol-d₃',
    group: 'organometallic',
    residual1H: [
      { shift: 3.88, mult: 'q', jHz: 9, label: 'CF₃CHDOD', protons: 1 },
      { shift: 5.02, mult: 's', label: 'CF₃CD₂OH', protons: 1 },
    ],
    water1H: 3.66,
    residual13C: [
      { shift: 61.50, mult: 'q', jHz: 36, label: 'TFE-d₃ CD₂' },
      { shift: 126.28, mult: 'q', jHz: 278, label: 'TFE-d₃ CF₃' },
    ],
  },
];

// Helper to build solvent maps concisely across the 12 solvents
const S12: NmrSolventId[] = [
  'THF-d8',
  'CD2Cl2',
  'CDCl3',
  'Toluene-d8',
  'C6D6',
  'C6D5Cl',
  'Acetone-d6',
  'DMSO-d6',
  'CD3CN',
  'TFE-d3',
  'CD3OD',
  'D2O',
];

const S6: NmrSolventId[] = ['CDCl3', 'Acetone-d6', 'DMSO-d6', 'CD3CN', 'CD3OD', 'D2O'];

type RawRowSpec = {
  assignment: string;
  mult: string;
  jHz?: number[];
  protons?: number;
  values: Partial<Record<NmrSolventId, number | [number, number] | null>>;
};

function buildSolventSignals(rows: RawRowSpec[]): Partial<Record<NmrSolventId, NmrSignalEntry[]>> {
  const out: Partial<Record<NmrSolventId, NmrSignalEntry[]>> = {};
  for (const row of rows) {
    for (const [solvKey, val] of Object.entries(row.values) as Array<
      [NmrSolventId, number | [number, number] | null | undefined]
    >) {
      if (val === null || val === undefined) continue;
      if (!out[solvKey]) out[solvKey] = [];
      if (Array.isArray(val)) {
        const low = Math.min(val[0], val[1]);
        const high = Math.max(val[0], val[1]);
        out[solvKey]!.push({
          assignment: row.assignment,
          mult: row.mult,
          jHz: row.jHz,
          protons: row.protons,
          shift: Number(((low + high) / 2).toFixed(3)),
          shiftMax: high,
          note: `${low.toFixed(2)}–${high.toFixed(2)} ppm`,
        });
      } else {
        out[solvKey]!.push({
          assignment: row.assignment,
          mult: row.mult,
          jHz: row.jHz,
          protons: row.protons,
          shift: val,
        });
      }
    }
  }
  return out;
}

function mapVals(
  solvents: NmrSolventId[],
  vals: Array<number | [number, number] | null>
): Partial<Record<NmrSolventId, number | [number, number] | null>> {
  const rec: Partial<Record<NmrSolventId, number | [number, number] | null>> = {};
  solvents.forEach((s, i) => {
    if (i < vals.length && vals[i] !== null) {
      rec[s] = vals[i];
    }
  });
  return rec;
}

export const NMR_IMPURITY_DATABASE: NmrImpurityCompound[] = [
  // 0. Water / HDO
  {
    id: 'water',
    name: 'Water (H₂O / HDO)',
    formula: 'H2O',
    category: 'Residual Solvent / Water',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OH / HDO',
        mult: 's',
        protons: 2,
        values: mapVals(S12, [2.46, 1.52, 1.56, 0.43, 0.40, 1.03, 2.84, 3.33, 2.13, 3.66, 4.87, 4.79]),
      },
      {
        assignment: 'HDO isotopomer',
        mult: 't',
        jHz: [1.0],
        protons: 1,
        values: { 'Acetone-d6': 2.81, 'DMSO-d6': 3.30 },
      },
    ]),
    shifts13C: {},
  },

  // 1. Acetic acid
  {
    id: 'acetic_acid',
    name: 'Acetic acid (AcOH)',
    formula: 'C2H4O2',
    category: 'Common Lab Solvent',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S12, [1.89, 2.06, 2.10, 1.57, 1.52, 1.76, 1.96, 1.91, 1.96, 2.06, 1.99, 2.08]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CO',
        mult: 's',
        values: mapVals(S12, [171.69, 175.85, 175.99, 175.30, 175.82, 175.67, 172.31, 171.93, 173.21, 177.96, 175.11, 177.21]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [20.13, 20.91, 20.81, 20.27, 20.37, 20.40, 20.51, 20.95, 20.73, 20.91, 20.56, 21.03]),
      },
    ]),
  },

  // 2. Acetic anhydride (Babij 2016)
  {
    id: 'acetic_anhydride',
    name: 'Acetic anhydride (Ac₂O)',
    formula: 'C4H6O3',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S6, [2.23, 2.21, 2.22, 2.18, null, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CO',
        mult: 's',
        values: mapVals(S6, [166.38, 167.44, 166.89, 168.02, null, null]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S6, [22.15, 22.05, 21.90, 22.45, null, null]),
      },
    ]),
  },

  // 3. Acetone
  {
    id: 'acetone',
    name: 'Acetone',
    formula: 'C3H6O',
    category: 'Common Lab Solvent',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S12, [2.05, 2.12, 2.17, 1.57, 1.55, 1.77, 2.09, 2.09, 2.08, 2.19, 2.15, 2.22]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CO',
        mult: 's',
        values: mapVals(S12, [204.19, 206.78, 207.07, 204.00, 204.43, 204.83, 205.87, 206.31, 207.43, 214.98, 209.67, 215.94]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [30.17, 31.00, 30.92, 30.03, 30.14, 30.12, 30.60, 30.56, 30.91, 32.35, 30.67, 30.89]),
      },
    ]),
  },

  // 4. Acetonitrile
  {
    id: 'acetonitrile',
    name: 'Acetonitrile (MeCN)',
    formula: 'C2H3N',
    category: 'Common Lab Solvent',
    chem21Rating: 'Problematic',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S12, [1.95, 1.97, 2.10, 0.69, 0.58, 1.21, 2.05, 2.07, 1.96, 1.95, 2.03, 2.06]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CN',
        mult: 's',
        values: mapVals(S12, [116.79, 116.92, 116.43, 115.76, 116.02, 115.93, 117.60, 117.91, 118.26, 118.95, 118.06, 119.68]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [0.45, 2.03, 1.89, 0.03, 0.20, 0.63, 1.12, 1.03, 1.79, 1.00, 0.85, 1.47]),
      },
    ]),
  },

  // 5. iso-Amyl acetate (Babij 2016)
  {
    id: 'iso_amyl_acetate',
    name: 'iso-Amyl acetate',
    formula: 'C7H14O2',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₂',
        mult: 't',
        jHz: [6.8],
        protons: 2,
        values: mapVals(S6, [4.10, 4.05, 4.03, 4.05, 4.09, 4.14]),
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [2.05, 1.97, 1.99, 1.97, 2.01, 2.07]),
      },
      {
        assignment: 'CH',
        mult: 'nonet',
        jHz: [6.7],
        protons: 1,
        values: mapVals(S6, [1.68, 1.69, 1.64, 1.67, 1.69, 1.67]),
      },
      {
        assignment: 'CH₂CH',
        mult: 'q',
        jHz: [6.9],
        protons: 2,
        values: mapVals(S6, [1.52, 1.50, 1.45, 1.49, 1.51, 1.53]),
      },
      {
        assignment: '(CH₃)₂',
        mult: 'd',
        jHz: [6.6],
        protons: 6,
        values: mapVals(S6, [0.92, 0.91, 0.88, 0.91, 0.93, 0.89]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [172.15, 171.02, 170.28, 171.91, 173.08, null]) },
      { assignment: 'OCH₂', mult: 's', values: mapVals(S6, [63.56, 63.23, 62.18, 63.71, 64.22, null]) },
      { assignment: 'CH₂CH', mult: 's', values: mapVals(S6, [37.29, 38.18, 36.83, 38.16, 38.53, null]) },
      { assignment: 'CH', mult: 's', values: mapVals(S6, [25.09, 25.77, 24.47, 25.90, 26.27, null]) },
      { assignment: '(CH₃)₂', mult: 's', values: mapVals(S6, [22.45, 22.71, 22.20, 22.74, 22.82, null]) },
      { assignment: 'CH₃CO', mult: 's', values: mapVals(S6, [21.05, 20.80, 20.64, 21.17, 20.87, null]) },
    ]),
  },

  // 6. iso-Amyl alcohol (Babij 2016)
  {
    id: 'iso_amyl_alcohol',
    name: 'iso-Amyl alcohol',
    formula: 'C5H12O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂OH',
        mult: 't',
        jHz: [6.8],
        protons: 2,
        values: mapVals(S6, [3.68, 3.56, 3.41, 3.51, 3.57, 3.64]),
      },
      {
        assignment: 'OH',
        mult: 't',
        jHz: [5.2],
        protons: 1,
        values: mapVals(S6, [null, 3.34, 4.29, 2.40, null, null]),
      },
      {
        assignment: 'CH',
        mult: 'nonet',
        jHz: [6.7],
        protons: 1,
        values: mapVals(S6, [1.72, 1.73, 1.65, 1.67, 1.71, 1.67]),
      },
      {
        assignment: 'CH₂CH',
        mult: 'q',
        jHz: [6.8],
        protons: 2,
        values: mapVals(S6, [1.47, 1.39, 1.31, 1.37, 1.42, 1.44]),
      },
      {
        assignment: '(CH₃)₂',
        mult: 'd',
        jHz: [6.7],
        protons: 6,
        values: mapVals(S6, [0.92, 0.89, 0.85, 0.89, 0.91, 0.90]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CH₂OH', mult: 's', values: mapVals(S6, [61.36, 60.72, 58.91, 60.94, 61.28, 60.82]) },
      { assignment: 'CH₂CH', mult: 's', values: mapVals(S6, [41.79, 42.80, 41.54, 42.66, 42.70, 40.96]) },
      { assignment: 'CH', mult: 's', values: mapVals(S6, [24.74, 25.43, 24.18, 25.56, 25.86, 24.65]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [22.62, 22.98, 22.52, 22.96, 23.02, 22.39]) },
    ]),
  },

  // 7. Anisole (Babij 2016)
  {
    id: 'anisole',
    name: 'Anisole (Methoxybenzene)',
    formula: 'C7H8O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH(3,5)',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[7.27, 7.32], [7.25, 7.31], [7.26, 7.31], [7.27, 7.32], [7.22, 7.28], 7.40]),
      },
      {
        assignment: 'CH(2,4,6)',
        mult: 'm',
        protons: 3,
        values: mapVals(S6, [[6.89, 6.97], [6.89, 6.96], [6.90, 6.94], [6.90, 6.96], [6.87, 6.92], [7.03, 7.09]]),
      },
      {
        assignment: 'OCH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [3.81, 3.78, 3.75, 3.77, 3.77, 3.85]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C(1)', mult: 's', values: mapVals(S6, [159.59, 160.71, 159.30, 160.74, 161.15, null]) },
      { assignment: 'CH(3,5)', mult: 's', values: mapVals(S6, [129.44, 130.21, 129.40, 130.48, 130.41, null]) },
      { assignment: 'CH(4)', mult: 's', values: mapVals(S6, [120.67, 121.25, 120.41, 121.52, 121.59, null]) },
      { assignment: 'CH(2,6)', mult: 's', values: mapVals(S6, [113.93, 114.68, 113.87, 114.85, 114.91, null]) },
      { assignment: 'OCH₃', mult: 's', values: mapVals(S6, [55.14, 55.34, 54.87, 55.76, 55.56, null]) },
    ]),
  },

  // 8. Benzene
  {
    id: 'benzene',
    name: 'Benzene',
    formula: 'C6H6',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 's',
        protons: 6,
        values: mapVals(S12, [7.31, 7.35, 7.36, 7.12, 7.15, 7.20, 7.36, 7.37, 7.37, 7.36, 7.33, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 's',
        values: mapVals(S12, [128.84, 128.68, 128.37, 128.57, 128.62, 128.38, 129.15, 128.30, 129.32, 129.84, 129.34, null]),
      },
    ]),
  },

  // 9. Benzyl alcohol (Babij 2016)
  {
    id: 'benzyl_alcohol',
    name: 'Benzyl alcohol (BnOH)',
    formula: 'C7H8O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'ArH',
        mult: 'm',
        protons: 5,
        values: mapVals(S6, [[7.28, 7.38], [7.25, 7.37], [7.20, 7.36], [7.23, 7.37], [7.22, 7.36], [7.37, 7.47]]),
      },
      {
        assignment: 'CH₂',
        mult: 'd',
        jHz: [5.9],
        protons: 2,
        values: mapVals(S6, [4.71, 4.63, 4.49, 4.57, 4.59, 4.65]),
      },
      {
        assignment: 'OH',
        mult: 't',
        jHz: [5.9],
        protons: 1,
        values: mapVals(S6, [1.64, 4.16, 5.16, 3.14, null, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C(1)', mult: 's', values: mapVals(S6, [140.98, 143.42, 142.44, 143.17, 142.74, 140.84]) },
      { assignment: 'CH(3,5)', mult: 's', values: mapVals(S6, [128.54, 128.92, 127.92, 129.26, 129.37, 129.34]) },
      { assignment: 'CH(4)', mult: 's', values: mapVals(S6, [127.61, 127.55, 126.50, 127.97, 128.28, 128.43]) },
      { assignment: 'CH(2,6)', mult: 's', values: mapVals(S6, [126.98, 127.35, 126.31, 127.69, 128.01, 128.06]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [65.31, 64.68, 62.82, 64.79, 65.28, 64.51]) },
    ]),
  },

  // 10. BHT (2,6-Di-tert-butyl-4-methylphenol)
  {
    id: 'bht',
    name: 'BHT (2,6-Di-tert-butyl-4-methylphenol)',
    formula: 'C15H24O',
    category: 'Reagent / Stabilizer / Grease',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'ArH',
        mult: 's',
        protons: 2,
        values: { CDCl3: 6.98, 'Acetone-d6': 6.96, 'DMSO-d6': 6.87, C6D6: 7.05, CD3CN: 6.97, CD3OD: 6.92 },
      },
      {
        assignment: 'OH',
        mult: 's',
        protons: 1,
        values: { CDCl3: 5.01, 'DMSO-d6': 6.65, C6D6: 4.79, CD3CN: 5.20 },
      },
      {
        assignment: 'ArCH₃',
        mult: 's',
        protons: 3,
        values: { CDCl3: 2.27, 'Acetone-d6': 2.22, 'DMSO-d6': 2.18, C6D6: 2.24, CD3CN: 2.22, CD3OD: 2.21 },
      },
      {
        assignment: 'ArC(CH₃)₃',
        mult: 's',
        protons: 18,
        values: { CDCl3: 1.43, 'Acetone-d6': 1.41, 'DMSO-d6': 1.36, C6D6: 1.38, CD3CN: 1.39, CD3OD: 1.40 },
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C(1)', mult: 's', values: { CDCl3: 151.55, 'Acetone-d6': 152.51, 'DMSO-d6': 151.47, C6D6: 152.05, CD3CN: 152.42, CD3OD: 152.85 } },
      { assignment: 'C(2)', mult: 's', values: { CDCl3: 135.87, 'Acetone-d6': 138.19, 'DMSO-d6': 139.12, C6D6: 136.08, CD3CN: 138.13, CD3OD: 139.09 } },
      { assignment: 'CH(3)', mult: 's', values: { CDCl3: 125.55, 'Acetone-d6': 129.05, 'DMSO-d6': 127.97, C6D6: 128.52, CD3CN: 129.61, CD3OD: 129.49 } },
      { assignment: 'C(4)', mult: 's', values: { CDCl3: 128.27, 'Acetone-d6': 126.03, 'DMSO-d6': 124.85, C6D6: 125.83, CD3CN: 126.38, CD3OD: 126.11 } },
      { assignment: 'C(tBu)', mult: 's', values: { CDCl3: 34.25, 'Acetone-d6': 35.00, 'DMSO-d6': 34.33, C6D6: 34.35, CD3CN: 35.05, CD3OD: 35.36 } },
      { assignment: 'CH₃C', mult: 's', values: { CDCl3: 30.33, 'Acetone-d6': 31.61, 'DMSO-d6': 31.25, C6D6: 31.34, CD3CN: 31.50, CD3OD: 31.15 } },
      { assignment: 'CH₃Ar', mult: 's', values: { CDCl3: 21.20, 'Acetone-d6': 21.31, 'DMSO-d6': 20.97, C6D6: 21.40, CD3CN: 21.23, CD3OD: 21.38 } },
    ]),
  },

  // 11. n-Butanol (Babij 2016)
  {
    id: 'n_butanol',
    name: 'n-Butanol (1-Butanol)',
    formula: 'C4H10O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂OH',
        mult: 't',
        jHz: [6.5],
        protons: 2,
        values: mapVals(S6, [3.65, 3.53, 3.38, 3.48, 3.54, 3.61]),
      },
      {
        assignment: 'CH₂CH₂OH',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[1.52, 1.60], [1.44, 1.51], [1.25, 1.43], [1.42, 1.49], [1.47, 1.55], [1.50, 1.57]]),
      },
      {
        assignment: 'CH₂CH₃',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[1.35, 1.44], [1.32, 1.41], [1.25, 1.43], [1.29, 1.39], [1.33, 1.43], [1.30, 1.40]]),
      },
      {
        assignment: 'OH',
        mult: 't',
        jHz: [5.3],
        protons: 1,
        values: mapVals(S6, [1.20, 3.35, 4.31, 2.43, null, null]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.3],
        protons: 3,
        values: mapVals(S6, [0.94, 0.90, 0.86, 0.91, 0.93, 0.91]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CH₂OH', mult: 's', values: mapVals(S6, [62.76, 62.15, 60.31, 62.35, 62.71, 62.17]) },
      { assignment: 'CH₂CH₂OH', mult: 's', values: mapVals(S6, [34.91, 35.93, 34.63, 35.80, 35.84, 34.06]) },
      { assignment: 'CH₂CH₃', mult: 's', values: mapVals(S6, [18.92, 19.72, 18.56, 19.80, 20.04, 18.97]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [13.86, 14.20, 13.75, 14.24, 14.24, 13.66]) },
    ]),
  },

  // 12. iso-Butanol (Babij 2016)
  {
    id: 'iso_butanol',
    name: 'iso-Butanol (2-Methyl-1-propanol)',
    formula: 'C4H10O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂OH',
        mult: 'd',
        jHz: [6.5],
        protons: 2,
        values: mapVals(S6, [3.41, 3.29, 3.15, 3.25, 3.30, 3.38]),
      },
      {
        assignment: 'CH',
        mult: 'nonet',
        jHz: [6.6],
        protons: 1,
        values: mapVals(S6, [1.77, 1.68, 1.60, 1.66, 1.70, 1.75]),
      },
      {
        assignment: 'OH',
        mult: 't',
        jHz: [5.5],
        protons: 1,
        values: mapVals(S6, [1.30, 3.45, 4.40, 2.50, null, null]),
      },
      {
        assignment: '(CH₃)₂',
        mult: 'd',
        jHz: [6.7],
        protons: 6,
        values: mapVals(S6, [0.92, 0.87, 0.82, 0.86, 0.90, 0.89]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CH₂OH', mult: 's', values: mapVals(S6, [69.49, 69.46, 67.85, 69.51, 69.98, 69.27]) },
      { assignment: 'CH', mult: 's', values: mapVals(S6, [30.87, 31.74, 30.53, 31.73, 31.93, 30.37]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [18.86, 19.36, 19.09, 19.32, 19.38, 18.83]) },
    ]),
  },

  // 13. tert-Butyl alcohol (tBuOH)
  {
    id: 'tert_butanol',
    name: 'tert-Butyl alcohol (t-BuOH)',
    formula: 'C4H10O',
    category: 'Common Lab Solvent',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: '(CH₃)₃C',
        mult: 's',
        protons: 9,
        values: mapVals(S12, [1.15, 1.24, 1.28, 1.03, 1.05, 1.12, 1.18, 1.11, 1.16, 1.28, 1.40, 1.24]),
      },
      {
        assignment: 'OH',
        mult: 's',
        protons: 1,
        values: mapVals(S12, [3.16, null, 1.35, 0.58, 0.63, 1.30, 3.22, 4.19, 2.18, 2.20, null, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: '(CH₃)₃C',
        mult: 's',
        values: mapVals(S12, [67.50, 69.11, 69.15, 68.12, 68.19, 68.19, 68.13, 66.88, 68.74, 72.35, 69.40, 70.36]),
      },
      {
        assignment: '(CH₃)₃C',
        mult: 's',
        values: mapVals(S12, [30.57, 31.46, 31.25, 30.49, 30.47, 31.13, 30.72, 30.38, 30.68, 31.07, 30.91, 30.29]),
      },
    ]),
  },

  // 14. n-Butyl acetate (Babij 2016)
  {
    id: 'n_butyl_acetate',
    name: 'n-Butyl acetate (n-BuOAc)',
    formula: 'C6H12O2',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₂',
        mult: 't',
        jHz: [6.7],
        protons: 2,
        values: mapVals(S6, [4.07, 4.02, 3.99, 4.02, 4.05, 4.12]),
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [2.05, 1.97, 1.99, 1.97, 2.01, 2.09]),
      },
      {
        assignment: 'OCH₂CH₂',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[1.57, 1.64], [1.55, 1.62], [1.50, 1.57], [1.54, 1.61], [1.57, 1.64], [1.60, 1.67]]),
      },
      {
        assignment: 'CH₂CH₃',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[1.34, 1.43], [1.33, 1.42], [1.27, 1.37], [1.32, 1.41], [1.34, 1.44], [1.33, 1.42]]),
      },
      {
        assignment: 'CH₂CH₃',
        mult: 't',
        jHz: [7.4],
        protons: 3,
        values: mapVals(S6, [0.94, 0.92, 0.89, 0.92, 0.94, 0.91]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [171.20, 170.94, 170.27, 171.73, 173.04, 175.46]) },
      { assignment: 'OCH₂', mult: 's', values: mapVals(S6, [64.36, 64.44, 63.40, 64.84, 65.44, 66.12]) },
      { assignment: 'OCH₂CH₂', mult: 's', values: mapVals(S6, [30.70, 31.50, 30.12, 31.52, 31.84, 30.46]) },
      { assignment: 'CH₃CO', mult: 's', values: mapVals(S6, [20.99, 20.76, 20.60, 21.12, 20.83, 21.06]) },
      { assignment: 'CH₂CH₃', mult: 's', values: mapVals(S6, [19.16, 19.77, 18.54, 19.87, 20.18, 19.07]) },
      { assignment: 'CH₂CH₃', mult: 's', values: mapVals(S6, [13.71, 13.94, 13.44, 14.02, 14.03, 13.51]) },
    ]),
  },

  // 15. iso-Butyl acetate (Babij 2016)
  {
    id: 'iso_butyl_acetate',
    name: 'iso-Butyl acetate (i-BuOAc)',
    formula: 'C6H12O2',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₂',
        mult: 'd',
        jHz: [6.7],
        protons: 2,
        values: mapVals(S6, [3.85, 3.81, 3.79, 3.81, 3.84, 3.91]),
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [2.06, 1.99, 2.01, 1.99, 2.03, 2.11]),
      },
      {
        assignment: 'CH',
        mult: 'nonet',
        jHz: [6.7],
        protons: 1,
        values: mapVals(S6, [1.92, 1.89, 1.87, 1.90, 1.92, 1.94]),
      },
      {
        assignment: '(CH₃)₂',
        mult: 'd',
        jHz: [6.7],
        protons: 6,
        values: mapVals(S6, [0.93, 0.91, 0.88, 0.91, 0.93, 0.93]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [171.25, 171.00, 170.33, 171.71, 173.09, 175.52]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [70.63, 70.71, 69.61, 71.02, 71.73, 72.22]) },
      { assignment: 'CH', mult: 's', values: mapVals(S6, [27.71, 28.49, 27.16, 28.61, 28.95, 27.70]) },
      { assignment: 'CH₃CO', mult: 's', values: mapVals(S6, [20.93, 20.69, 20.57, 21.05, 20.76, 20.99]) },
      { assignment: '(CH₃)₂', mult: 's', values: mapVals(S6, [19.08, 19.26, 18.79, 19.29, 19.36, 18.77]) },
    ]),
  },

  // 16. Carbon dioxide, Carbon disulfide, Carbon tetrachloride (Fulmer 2010 13C)
  {
    id: 'carbon_dioxide',
    name: 'Carbon dioxide (CO₂)',
    formula: 'CO2',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: {},
    shifts13C: buildSolventSignals([
      {
        assignment: 'CO₂',
        mult: 's',
        values: mapVals(S12, [125.69, 125.26, 124.99, 124.86, 124.76, 126.08, 125.81, 124.21, 125.89, 126.92, 126.31, null]),
      },
    ]),
  },
  {
    id: 'carbon_disulfide',
    name: 'Carbon disulfide (CS₂)',
    formula: 'CS2',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: {},
    shifts13C: buildSolventSignals([
      {
        assignment: 'CS₂',
        mult: 's',
        values: mapVals(S12, [193.37, 192.95, 192.83, 192.71, 192.69, 192.49, 193.58, 192.63, 193.60, 196.26, 193.82, 197.25]),
      },
    ]),
  },
  {
    id: 'carbon_tetrachloride',
    name: 'Carbon tetrachloride (CCl₄)',
    formula: 'CCl4',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: {},
    shifts13C: buildSolventSignals([
      {
        assignment: 'CCl₄',
        mult: 's',
        values: mapVals(S12, [96.89, 96.52, 96.34, 96.57, 96.44, 96.38, 96.65, 95.44, 96.68, 97.74, 97.21, 96.73]),
      },
    ]),
  },

  // 17. Chlorobenzene (Babij 2016)
  {
    id: 'chlorobenzene',
    name: 'Chlorobenzene (PhCl)',
    formula: 'C6H5Cl',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'ArH',
        mult: 'm',
        protons: 5,
        values: mapVals(S6, [[7.22, 7.36], [7.31, 7.42], [7.32, 7.45], [7.29, 7.41], [7.25, 7.37], [7.33, 7.46]]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C(1)', mult: 's', values: mapVals(S6, [134.29, 134.63, 133.00, 134.74, 135.31, null]) },
      { assignment: 'CH(3,5)', mult: 's', values: mapVals(S6, [129.71, 130.94, 130.20, 131.10, 131.00, null]) },
      { assignment: 'CH(2,6)', mult: 's', values: mapVals(S6, [128.62, 129.30, 128.30, 129.45, 129.56, null]) },
      { assignment: 'CH(4)', mult: 's', values: mapVals(S6, [126.43, 127.65, 126.92, 127.83, 127.73, null]) },
    ]),
  },

  // 18. Chloroform
  {
    id: 'chloroform',
    name: 'Chloroform (CHCl₃)',
    formula: 'CHCl3',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 's',
        protons: 1,
        values: mapVals(S12, [7.89, 7.32, 7.26, 6.10, 6.15, 6.74, 8.02, 8.32, 7.58, 7.33, 7.90, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 's',
        values: mapVals(S12, [79.24, 77.99, 77.36, 77.89, 77.79, 77.67, 79.19, 79.16, 79.17, 78.83, 79.44, null]),
      },
    ]),
  },

  // 19. 18-Crown-6
  {
    id: 'crown_18_6',
    name: '18-Crown-6',
    formula: 'C12H24O6',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂O',
        mult: 's',
        protons: 24,
        values: mapVals(S12, [3.57, 3.59, 3.67, 3.36, 3.39, 3.41, 3.59, 3.51, 3.51, 3.64, 3.64, 3.80]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂O',
        mult: 's',
        values: mapVals(S12, [71.34, 70.47, 70.55, 70.86, 70.59, 70.55, 71.25, 69.85, 71.22, 70.80, 71.47, 70.14]),
      },
    ]),
  },

  // 20. Cyclohexane
  {
    id: 'cyclohexane',
    name: 'Cyclohexane',
    formula: 'C6H12',
    category: 'Common Lab Solvent',
    chem21Rating: 'Problematic',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 12,
        values: mapVals(S12, [1.44, 1.44, 1.43, 1.40, 1.40, 1.37, 1.43, 1.40, 1.44, 1.47, 1.45, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [27.58, 27.38, 26.94, 27.31, 27.23, 26.99, 27.51, 26.33, 27.63, 28.34, 27.96, null]),
      },
    ]),
  },

  // 21. Cyclohexanone (Babij 2016)
  {
    id: 'cyclohexanone',
    name: 'Cyclohexanone',
    formula: 'C6H10O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂(2,6)',
        mult: 't',
        jHz: [6.7],
        protons: 4,
        values: mapVals(S6, [2.33, 2.27, 2.25, 2.27, 2.34, 2.40]),
      },
      {
        assignment: 'CH₂(3,5)',
        mult: 'm',
        protons: 4,
        values: mapVals(S6, [[1.84, 1.86], [1.79, 1.83], [1.74, 1.78], [1.79, 1.84], [1.85, 1.87], [1.85, 1.90]]),
      },
      {
        assignment: 'CH₂(4)',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[1.71, 1.73], [1.66, 1.74], [1.61, 1.69], [1.65, 1.72], [1.74, 1.76], [1.70, 1.75]]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [212.57, 210.36, 210.63, 211.99, 214.69, 221.22]) },
      { assignment: 'CH₂(2,6)', mult: 's', values: mapVals(S6, [41.97, 42.24, 41.32, 42.44, 42.61, 42.02]) },
      { assignment: 'CH₂(3,5)', mult: 's', values: mapVals(S6, [27.00, 27.68, 26.46, 27.80, 28.16, 27.50]) },
      { assignment: 'CH₂(4)', mult: 's', values: mapVals(S6, [24.97, 25.59, 24.32, 25.62, 25.86, 24.77]) },
    ]),
  },

  // 22. Cyclopentyl methyl ether (CPME) (Babij 2016)
  {
    id: 'cpme',
    name: 'Cyclopentyl methyl ether (CPME)',
    formula: 'C6H12O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 'm',
        protons: 1,
        values: mapVals(S6, [[3.78, 3.82], [3.73, 3.77], [3.71, 3.76], [3.74, 3.78], [3.80, 3.85], [3.94, 3.99]]),
      },
      {
        assignment: 'OCH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [3.28, 3.19, 3.15, 3.19, 3.26, 3.30]),
      },
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 8,
        values: mapVals(S6, [[1.50, 1.74], [1.44, 1.72], [1.42, 1.67], [1.48, 1.70], [1.50, 1.77], [1.51, 1.86]]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CH', mult: 's', values: mapVals(S6, [83.03, 83.35, 81.92, 83.62, 84.47, 84.40]) },
      { assignment: 'OCH₃', mult: 's', values: mapVals(S6, [56.30, 56.18, 55.47, 56.38, 56.55, 56.04]) },
      { assignment: 'CH₂(2,5)', mult: 's', values: mapVals(S6, [31.97, 32.51, 31.35, 32.63, 32.85, 31.87]) },
      { assignment: 'CH₂(3,4)', mult: 's', values: mapVals(S6, [23.55, 24.14, 23.05, 24.28, 24.45, 23.61]) },
    ]),
  },

  // 23. p-Cymene (Babij 2016)
  {
    id: 'p_cymene',
    name: 'p-Cymene (4-Isopropyltoluene)',
    formula: 'C10H14',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'ArH',
        mult: 'm',
        protons: 4,
        values: mapVals(S6, [[7.09, 7.14], [7.07, 7.13], [7.07, 7.12], [7.09, 7.14], [7.04, 7.09], null]),
      },
      {
        assignment: 'CH(CH₃)₂',
        mult: 'sept',
        jHz: [6.9],
        protons: 1,
        values: mapVals(S6, [2.87, 2.85, 2.83, 2.86, 2.83, null]),
      },
      {
        assignment: 'ArCH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [2.32, 2.27, 2.25, 2.28, 2.27, null]),
      },
      {
        assignment: '(CH₃)₂',
        mult: 'd',
        jHz: [6.9],
        protons: 6,
        values: mapVals(S6, [1.24, 1.20, 1.17, 1.20, 1.21, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C(4)', mult: 's', values: mapVals(S6, [145.89, 146.54, 145.22, 146.91, 146.99, null]) },
      { assignment: 'C(1)', mult: 's', values: mapVals(S6, [135.14, 135.70, 134.46, 136.16, 136.15, null]) },
      { assignment: 'CH(2,6)', mult: 's', values: mapVals(S6, [128.98, 129.71, 128.72, 129.91, 129.90, null]) },
      { assignment: 'CH(3,5)', mult: 's', values: mapVals(S6, [126.28, 126.99, 125.98, 127.23, 127.19, null]) },
      { assignment: 'CH(CH₃)₂', mult: 's', values: mapVals(S6, [33.70, 34.40, 32.92, 34.48, 34.98, null]) },
      { assignment: '(CH₃)₂', mult: 's', values: mapVals(S6, [24.10, 24.40, 23.89, 24.41, 24.55, null]) },
      { assignment: 'ArCH₃', mult: 's', values: mapVals(S6, [20.95, 20.94, 20.48, 21.00, 21.03, null]) },
    ]),
  },

  // 24. 1,2-Dichloroethane
  {
    id: 'dichloroethane_1_2',
    name: '1,2-Dichloroethane (DCE)',
    formula: 'C2H4Cl2',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 4,
        values: mapVals(S12, [3.77, 3.76, 3.73, 2.91, 2.90, 3.26, 3.87, 3.90, 3.81, 3.71, 3.78, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [44.64, 44.35, 43.50, 43.40, 43.59, 43.60, 45.25, 45.02, 45.54, 45.28, 45.11, null]),
      },
    ]),
  },

  // 25. Dichloromethane
  {
    id: 'dichloromethane',
    name: 'Dichloromethane (DCM / CH₂Cl₂)',
    formula: 'CH2Cl2',
    category: 'Common Lab Solvent',
    chem21Rating: 'Problematic',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 2,
        values: mapVals(S12, [5.51, 5.33, 5.30, 4.32, 4.27, 4.77, 5.63, 5.76, 5.44, 5.24, 5.49, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [54.67, 54.24, 53.52, 53.47, 53.46, 53.54, 54.95, 54.84, 55.32, 54.46, 54.78, null]),
      },
    ]),
  },

  // 26. Diethyl ether
  {
    id: 'diethyl_ether',
    name: 'Diethyl ether (Et₂O)',
    formula: 'C4H10O',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 'q',
        jHz: [7.0],
        protons: 4,
        values: mapVals(S12, [3.38, 3.43, 3.48, 3.25, 3.26, 3.31, 3.41, 3.38, 3.42, 3.58, 3.49, 3.56]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.0],
        protons: 6,
        values: mapVals(S12, [1.12, 1.15, 1.21, 1.10, 1.11, 1.10, 1.11, 1.09, 1.12, 1.20, 1.18, 1.17]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [66.14, 66.11, 65.91, 65.94, 65.94, 65.79, 66.12, 62.05, 66.32, 67.55, 66.88, 66.42]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [15.49, 15.44, 15.20, 15.47, 15.46, 15.35, 15.78, 15.12, 15.63, 15.33, 15.46, 14.77]),
      },
    ]),
  },

  // 27. Diglyme
  {
    id: 'diglyme',
    name: 'Diglyme',
    formula: 'C6H14O3',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 4,
        values: mapVals(S12, [3.43, 3.57, 3.65, 3.43, 3.46, 3.49, 3.56, 3.51, 3.53, 3.67, 3.61, 3.67]),
      },
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 4,
        values: mapVals(S12, [3.53, 3.50, 3.57, 3.31, 3.34, 3.37, 3.47, 3.38, 3.45, 3.62, 3.58, 3.61]),
      },
      {
        assignment: 'OCH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S12, [3.28, 3.33, 3.39, 3.12, 3.11, 3.16, 3.28, 3.24, 3.29, 3.41, 3.35, 3.37]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [72.72, 72.25, 71.90, 72.39, 72.35, 72.07, 72.63, 71.25, 72.63, 71.33, 72.92, 71.63]),
      },
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [71.17, 70.70, 70.51, 70.92, 70.87, 70.56, 71.03, 69.54, 70.99, 73.05, 71.33, 70.05]),
      },
      {
        assignment: 'OCH₃',
        mult: 's',
        values: mapVals(S12, [58.72, 58.95, 59.01, 58.62, 58.66, 58.42, 58.77, 57.98, 58.90, 59.40, 59.06, 58.67]),
      },
    ]),
  },

  // 28. 1,2-Dimethoxyethane (DME)
  {
    id: 'dme',
    name: '1,2-Dimethoxyethane (DME)',
    formula: 'C4H10O2',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 4,
        values: mapVals(S12, [3.43, 3.49, 3.55, 3.31, 3.33, 3.37, 3.46, 3.43, 3.45, 3.61, 3.52, 3.60]),
      },
      {
        assignment: 'OCH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S12, [3.28, 3.34, 3.40, 3.12, 3.12, 3.17, 3.28, 3.24, 3.28, 3.40, 3.35, 3.37]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [72.58, 72.24, 71.84, 72.25, 72.21, 71.81, 72.47, 71.17, 72.47, 72.87, 72.72, 71.49]),
      },
      {
        assignment: 'OCH₃',
        mult: 's',
        values: mapVals(S12, [58.72, 59.02, 59.08, 58.63, 58.68, 58.31, 58.45, 58.03, 58.89, 59.52, 59.06, 58.67]),
      },
    ]),
  },

  // 29. Dimethylacetamide (DMAc)
  {
    id: 'dimethylacetamide',
    name: 'N,N-Dimethylacetamide (DMAc)',
    formula: 'C4H9NO',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH₃',
        mult: 's',
        protons: 3,
        values: { CDCl3: 3.02, 'Acetone-d6': 3.00, 'DMSO-d6': 2.94, C6D6: 2.57, CD3CN: 2.96, CD3OD: 3.31, D2O: 3.06 },
      },
      {
        assignment: 'NCH₃',
        mult: 's',
        protons: 3,
        values: { CDCl3: 2.94, 'Acetone-d6': 2.83, 'DMSO-d6': 2.78, C6D6: 2.05, CD3CN: 2.83, CD3OD: 2.92, D2O: 2.90 },
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 3,
        values: { CDCl3: 2.09, 'Acetone-d6': 1.97, 'DMSO-d6': 1.96, C6D6: 1.60, CD3CN: 1.97, CD3OD: 2.07, D2O: 2.08 },
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: { CDCl3: 171.07, 'Acetone-d6': 170.61, 'DMSO-d6': 169.54, C6D6: 169.95, CD3CN: 171.31, CD3OD: 173.32, D2O: 174.57 } },
      { assignment: 'NCH₃', mult: 's', values: { CDCl3: 38.13, 'Acetone-d6': 37.92, 'DMSO-d6': 37.38, C6D6: 37.03, CD3CN: 38.26, CD3OD: 38.43, D2O: 38.76 } },
      { assignment: 'NCH₃', mult: 's', values: { CDCl3: 35.28, 'Acetone-d6': 34.89, 'DMSO-d6': 34.42, C6D6: 34.67, CD3CN: 35.17, CD3OD: 35.50, D2O: 35.03 } },
      { assignment: 'CH₃CO', mult: 's', values: { CDCl3: 21.53, 'Acetone-d6': 21.51, 'DMSO-d6': 21.29, C6D6: 21.16, CD3CN: 21.76, CD3OD: 21.32, D2O: 21.09 } },
    ]),
  },

  // 30. Dimethyl carbonate (Babij 2016)
  {
    id: 'dimethyl_carbonate',
    name: 'Dimethyl carbonate (DMC)',
    formula: 'C3H6O3',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S6, [3.79, 3.72, 3.69, 3.72, 3.74, 3.69]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [156.45, 157.04, 155.76, 157.26, 157.91, 163.96]) },
      { assignment: 'OCH₃', mult: 's', values: mapVals(S6, [54.89, 54.95, 54.63, 55.39, 55.25, 55.81]) },
    ]),
  },

  // 31. Dimethylformamide (DMF)
  {
    id: 'dmf',
    name: 'N,N-Dimethylformamide (DMF)',
    formula: 'C3H7NO',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CHO',
        mult: 's',
        protons: 1,
        values: mapVals(S12, [7.91, 7.96, 8.02, 7.57, 7.63, 7.73, 7.96, 7.95, 7.92, 7.86, 7.97, 7.92]),
      },
      {
        assignment: 'NCH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S12, [2.88, 2.91, 2.96, 2.37, 2.36, 2.51, 2.94, 2.89, 2.89, 2.98, 2.99, 3.01]),
      },
      {
        assignment: 'NCH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S12, [2.76, 2.82, 2.88, 1.96, 1.86, 2.30, 2.78, 2.73, 2.77, 2.88, 2.86, 2.85]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CHO',
        mult: 's',
        values: mapVals(S12, [161.96, 162.57, 162.62, 161.93, 162.13, 162.01, 162.79, 162.29, 163.31, 166.01, 164.73, 165.53]),
      },
      {
        assignment: 'NCH₃',
        mult: 's',
        values: mapVals(S12, [35.65, 36.56, 36.50, 35.22, 35.25, 35.45, 36.15, 35.73, 36.57, 37.76, 36.89, 37.54]),
      },
      {
        assignment: 'NCH₃',
        mult: 's',
        values: mapVals(S12, [30.70, 31.39, 31.45, 30.64, 30.72, 30.71, 31.03, 30.73, 31.32, 30.96, 31.61, 32.03]),
      },
    ]),
  },

  // 32. Dimethyl sulfoxide (DMSO)
  {
    id: 'dmso',
    name: 'Dimethyl sulfoxide (DMSO)',
    formula: 'C2H6OS',
    category: 'Common Lab Solvent',
    chem21Rating: 'Problematic',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 6,
        values: {
          CDCl3: 2.62,
          'Acetone-d6': 2.52,
          'DMSO-d6': 2.54,
          C6D6: 1.68,
          CD3CN: 2.50,
          CD3OD: 2.65,
          D2O: 2.71,
        },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        values: {
          CDCl3: 40.76,
          'Acetone-d6': 41.23,
          'DMSO-d6': 40.45,
          C6D6: 40.03,
          CD3CN: 41.31,
          CD3OD: 40.45,
          D2O: 39.39,
        },
      },
    ]),
  },

  // 33. 1,4-Dioxane
  {
    id: 'dioxane',
    name: '1,4-Dioxane',
    formula: 'C4H8O2',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 8,
        values: mapVals(S12, [3.56, 3.65, 3.71, 3.33, 3.35, 3.45, 3.59, 3.57, 3.60, 3.76, 3.66, 3.75]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [67.65, 67.47, 67.14, 67.17, 67.16, 66.95, 67.60, 66.36, 67.72, 68.52, 68.11, 67.19]),
      },
    ]),
  },

  // 34. DMPU (Babij 2016)
  {
    id: 'dmpu',
    name: 'DMPU (1,3-Dimethyl-3,4,5,6-tetrahydro-2(1H)-pyrimidinone)',
    formula: 'C6H12N2O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH₂',
        mult: 'm',
        protons: 4,
        values: mapVals(S6, [[3.22, 3.25], [3.22, 3.25], [3.17, 3.20], [3.19, 3.22], [3.27, 3.30], [3.27, 3.30]]),
      },
      {
        assignment: 'NCH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S6, [2.92, 2.81, 2.75, 2.81, 2.88, 2.86]),
      },
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[1.94, 2.00], [1.92, 1.97], [1.84, 1.90], [1.88, 1.94], [1.94, 2.00], [1.92, 1.98]]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [156.85, 156.97, 155.89, 157.54, 158.90, 158.99]) },
      { assignment: 'NCH₂', mult: 's', values: mapVals(S6, [47.93, 48.57, 47.31, 48.69, 48.92, 48.24]) },
      { assignment: 'NCH₃', mult: 's', values: mapVals(S6, [35.67, 35.60, 35.11, 35.81, 35.96, 35.91]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [22.24, 23.13, 21.76, 23.10, 23.04, 21.80]) },
    ]),
  },

  // 35. Ethane
  {
    id: 'ethane',
    name: 'Ethane',
    formula: 'C2H6',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S12, [0.85, 0.85, 0.87, 0.81, 0.80, 0.79, 0.83, 0.82, 0.85, 0.85, 0.85, 0.82]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [6.79, 6.91, 6.89, 6.94, 6.96, 6.91, 6.88, 6.61, 6.99, 7.01, 6.98, null]),
      },
    ]),
  },

  // 36. Ethanol
  {
    id: 'ethanol',
    name: 'Ethanol (EtOH)',
    formula: 'C2H6O',
    category: 'Common Lab Solvent',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 'q',
        jHz: [7.0],
        protons: 2,
        values: mapVals(S12, [3.51, 3.66, 3.72, 3.36, 3.34, 3.51, 3.57, 3.44, 3.54, 3.71, 3.60, 3.65]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.0],
        protons: 3,
        values: mapVals(S12, [1.10, 1.19, 1.25, 0.97, 0.96, 1.06, 1.12, 1.06, 1.12, 1.22, 1.19, 1.17]),
      },
      {
        assignment: 'OH',
        mult: 's',
        protons: 1,
        values: mapVals(S12, [3.30, 1.33, 1.32, 0.83, 0.50, 1.39, 3.39, 4.63, 2.47, null, null, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [57.60, 58.57, 58.28, 57.81, 57.86, 57.63, 57.72, 56.07, 57.96, 59.68, 58.26, 58.05]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [18.90, 18.69, 18.41, 18.78, 18.72, 18.55, 18.89, 18.51, 18.80, 18.11, 18.40, 17.47]),
      },
    ]),
  },

  // 37. Ethyl acetate
  {
    id: 'ethyl_acetate',
    name: 'Ethyl acetate (EtOAc)',
    formula: 'C4H8O2',
    category: 'Common Lab Solvent',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂CH₃',
        mult: 'q',
        jHz: [7.1],
        protons: 2,
        values: mapVals(S12, [4.04, 4.08, 4.12, 3.87, 3.89, 3.96, 4.05, 4.03, 4.06, 4.14, 4.09, 4.14]),
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 3,
        values: mapVals(S12, [1.94, 2.00, 2.05, 1.69, 1.65, 1.78, 1.97, 1.99, 1.97, 2.03, 2.01, 2.07]),
      },
      {
        assignment: 'CH₂CH₃',
        mult: 't',
        jHz: [7.1],
        protons: 3,
        values: mapVals(S12, [1.19, 1.23, 1.26, 0.94, 0.92, 1.04, 1.20, 1.17, 1.20, 1.26, 1.24, 1.24]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CO',
        mult: 's',
        values: mapVals(S12, [170.32, 171.24, 171.36, 170.02, 170.44, 170.20, 170.96, 170.31, 171.68, 175.55, 172.89, 175.26]),
      },
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [60.30, 60.63, 60.49, 60.08, 60.21, 60.06, 60.56, 59.74, 60.98, 62.70, 61.50, 62.32]),
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        values: mapVals(S12, [20.45, 21.15, 21.04, 20.46, 20.56, 20.50, 20.83, 20.68, 21.16, 21.18, 20.88, 21.15]),
      },
      {
        assignment: 'CH₂CH₃',
        mult: 's',
        values: mapVals(S12, [14.37, 14.37, 14.19, 14.23, 14.19, 14.07, 14.50, 14.40, 14.54, 14.36, 14.49, 13.92]),
      },
    ]),
  },

  // 38. L-Ethyl lactate (Babij 2016)
  {
    id: 'ethyl_lactate',
    name: 'L-Ethyl lactate',
    formula: 'C5H10O3',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 'q',
        jHz: [6.9],
        protons: 1,
        values: mapVals(S6, [4.26, 4.17, 4.11, 4.16, 4.22, 4.40]),
      },
      {
        assignment: 'OCH₂',
        mult: 'q',
        jHz: [7.1],
        protons: 2,
        values: mapVals(S6, [4.25, 4.17, 4.08, 4.16, 4.18, 4.23]),
      },
      {
        assignment: 'OH',
        mult: 'd',
        jHz: [5.5],
        protons: 1,
        values: mapVals(S6, [2.79, 4.18, 5.35, 3.33, null, null]),
      },
      {
        assignment: 'CH₃CH',
        mult: 'd',
        jHz: [6.9],
        protons: 3,
        values: mapVals(S6, [1.42, 1.32, 1.24, 1.31, 1.36, 1.41]),
      },
      {
        assignment: 'CH₃CH₂',
        mult: 't',
        jHz: [7.1],
        protons: 3,
        values: mapVals(S6, [1.31, 1.23, 1.19, 1.23, 1.27, 1.28]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [175.70, 175.57, 174.49, 175.96, 176.41, 177.14]) },
      { assignment: 'CH', mult: 's', values: mapVals(S6, [66.78, 67.43, 65.91, 67.57, 67.90, 67.37]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [61.63, 61.17, 59.90, 61.74, 61.98, 62.84]) },
      { assignment: 'CH₃CH', mult: 's', values: mapVals(S6, [20.41, 20.78, 20.30, 20.77, 20.59, 19.80]) },
      { assignment: 'CH₃CH₂', mult: 's', values: mapVals(S6, [14.18, 14.48, 14.04, 14.52, 14.52, 13.91]) },
    ]),
  },

  // 39. Ethyl methyl ketone (MEK)
  {
    id: 'mek',
    name: 'Ethyl methyl ketone (MEK / 2-Butanone)',
    formula: 'C4H8O',
    category: 'Common Lab Solvent',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂CH₃',
        mult: 'q',
        jHz: [7.0],
        protons: 2,
        values: { CDCl3: 2.46, 'Acetone-d6': 2.45, 'DMSO-d6': 2.43, C6D6: 1.81, CD3CN: 2.43, CD3OD: 2.50, D2O: 3.18 },
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 3,
        values: { CDCl3: 2.14, 'Acetone-d6': 2.07, 'DMSO-d6': 2.07, C6D6: 1.58, CD3CN: 2.06, CD3OD: 2.12, D2O: 2.19 },
      },
      {
        assignment: 'CH₂CH₃',
        mult: 't',
        jHz: [7.0],
        protons: 3,
        values: { CDCl3: 1.06, 'Acetone-d6': 0.96, 'DMSO-d6': 0.91, C6D6: 0.85, CD3CN: 0.96, CD3OD: 1.01, D2O: 1.26 },
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: { CDCl3: 209.56, 'Acetone-d6': 208.30, 'DMSO-d6': 208.72, C6D6: 206.55, CD3CN: 209.88, CD3OD: 212.16, D2O: 218.43 } },
      { assignment: 'CH₂CH₃', mult: 's', values: { CDCl3: 36.89, 'Acetone-d6': 36.75, 'DMSO-d6': 35.83, C6D6: 36.36, CD3CN: 37.09, CD3OD: 37.34, D2O: 37.27 } },
      { assignment: 'CH₃CO', mult: 's', values: { CDCl3: 29.49, 'Acetone-d6': 29.30, 'DMSO-d6': 29.26, C6D6: 28.56, CD3CN: 29.60, CD3OD: 29.39, D2O: 29.49 } },
      { assignment: 'CH₂CH₃', mult: 's', values: { CDCl3: 7.86, 'Acetone-d6': 8.03, 'DMSO-d6': 7.61, C6D6: 7.91, CD3CN: 8.14, CD3OD: 8.09, D2O: 7.87 } },
    ]),
  },

  // 40. Ethyl tert-butyl ether (ETBE) (Babij 2016)
  {
    id: 'etbe',
    name: 'Ethyl tert-butyl ether (ETBE)',
    formula: 'C6H14O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₂',
        mult: 'q',
        jHz: [7.0],
        protons: 2,
        values: mapVals(S6, [3.41, 3.37, 3.33, 3.38, 3.45, 3.54]),
      },
      {
        assignment: '(CH₃)₃C',
        mult: 's',
        protons: 9,
        values: mapVals(S6, [1.20, 1.14, 1.12, 1.14, 1.19, 1.23]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.0],
        protons: 3,
        values: mapVals(S6, [1.17, 1.06, 1.04, 1.07, 1.13, 1.15]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C', mult: 's', values: mapVals(S6, [72.51, 72.34, 71.63, 72.70, 73.80, 75.28]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [56.79, 57.06, 56.03, 57.32, 57.95, 57.88]) },
      { assignment: '(CH₃)₃', mult: 's', values: mapVals(S6, [27.64, 27.86, 27.39, 27.89, 27.86, 27.16]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [16.35, 16.66, 16.17, 16.72, 16.47, 15.66]) },
    ]),
  },

  // 41. Ethylene
  {
    id: 'ethylene',
    name: 'Ethylene',
    formula: 'C2H4',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 4,
        values: mapVals(S12, [5.36, 5.40, 5.40, 5.25, 5.25, 5.29, 5.38, 5.41, 5.41, 5.40, 5.39, 5.44]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [123.09, 123.20, 123.13, 122.92, 122.96, 122.95, 123.47, 123.52, 123.69, 124.08, 123.46, null]),
      },
    ]),
  },

  // 42. Ethylene glycol
  {
    id: 'ethylene_glycol',
    name: 'Ethylene glycol',
    formula: 'C2H6O2',
    category: 'Common Lab Solvent',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 4,
        values: mapVals(S12, [3.48, 3.66, 3.76, 3.36, 3.41, 3.58, 3.28, 3.34, 3.51, 3.72, 3.59, 3.65]),
      },
      {
        assignment: 'OH',
        mult: 'br s',
        protons: 2,
        values: { CDCl3: 2.28, 'DMSO-d6': 4.45, CD3CN: 2.70 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [64.35, 64.08, 63.79, 64.29, 64.34, 64.03, 64.26, 62.76, 64.22, 64.87, 64.30, 63.17]),
      },
    ]),
  },

  // 43. Formic acid (Babij 2016)
  {
    id: 'formic_acid',
    name: 'Formic acid (FA / HCOOH)',
    formula: 'CH2O2',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'HCO',
        mult: 's',
        protons: 1,
        values: mapVals(S6, [8.03, 8.11, 8.14, 8.03, 8.07, 8.26]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CO',
        mult: 's',
        values: mapVals(S6, [165.40, 162.29, 162.86, 162.57, 164.41, 166.31]),
      },
    ]),
  },

  // 44. Glycol diacetate (Babij 2016)
  {
    id: 'glycol_diacetate',
    name: 'Glycol diacetate (Ethylene glycol diacetate)',
    formula: 'C6H10O4',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₂',
        mult: 's',
        protons: 4,
        values: mapVals(S6, [4.27, 4.24, 4.19, 4.21, 4.25, 4.34]),
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 6,
        values: mapVals(S6, [2.09, 2.01, 2.02, 2.01, 2.04, 2.12]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [170.76, 170.84, 170.15, 171.52, 172.55, 174.71]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [62.21, 62.81, 61.85, 63.04, 63.48, 63.42]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [20.80, 20.63, 20.51, 20.98, 20.65, 20.84]) },
    ]),
  },

  // 45. Hydrocarbon Grease / Apiezon H Grease
  {
    id: 'grease',
    name: 'Grease (Aliphatic Hydrocarbon / Apiezon H)',
    formula: '(CH2)n',
    category: 'Reagent / Stabilizer / Grease',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂ chain',
        mult: 'br s',
        protons: 16,
        values: mapVals(S12, [1.29, 1.27, 1.26, 1.33, 1.32, 1.30, 1.29, 1.24, 1.27, 1.33, 1.29, null]),
      },
      {
        assignment: 'CH₃ terminal',
        mult: 'm',
        protons: 6,
        values: mapVals(S12, [0.88, 0.87, 0.86, 0.92, 0.92, 0.89, 0.87, 0.85, 0.86, 0.91, 0.88, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [30.45, 30.14, 29.76, 30.31, 30.22, 30.11, 30.73, 29.20, 30.86, null, 31.29, null]),
      },
    ]),
  },

  // 46. Hexamethylbenzene
  {
    id: 'hexamethylbenzene',
    name: 'Hexamethylbenzene',
    formula: 'C12H18',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 18,
        values: mapVals(S12, [2.18, 2.20, 2.24, 2.10, 2.13, 2.10, 2.17, 2.14, 2.19, 2.24, 2.19, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C(Ar)',
        mult: 's',
        values: mapVals(S12, [131.88, 132.09, 132.21, 131.72, 131.79, 131.54, 132.22, 131.10, 132.61, 134.04, 132.53, null]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [16.71, 16.93, 16.98, 16.84, 16.95, 16.68, 16.86, 16.60, 16.94, 17.04, 16.90, null]),
      },
    ]),
  },

  // 47. n-Heptane (Babij 2016)
  {
    id: 'n_heptane',
    name: 'n-Heptane',
    formula: 'C7H16',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 10,
        values: mapVals(S6, [[1.24, 1.32], [1.25, 1.33], [1.22, 1.30], [1.25, 1.33], [1.24, 1.34], [1.23, 1.33]]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [6.8],
        protons: 6,
        values: mapVals(S6, [0.88, 0.88, 0.86, 0.89, 0.90, 0.87]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CH₂(3,5)', mult: 's', values: mapVals(S6, [31.91, 32.61, 31.17, 32.67, 33.06, null]) },
      { assignment: 'CH₂(4)', mult: 's', values: mapVals(S6, [29.04, 29.74, 28.27, 29.80, 30.17, null]) },
      { assignment: 'CH₂(2,6)', mult: 's', values: mapVals(S6, [22.71, 23.33, 22.00, 23.45, 23.75, null]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [14.11, 14.33, 13.84, 14.41, 14.44, null]) },
    ]),
  },

  // 48. n-Hexane
  {
    id: 'n_hexane',
    name: 'n-Hexane',
    formula: 'C6H14',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 8,
        values: mapVals(S12, [1.29, 1.27, 1.26, 1.22, 1.24, 1.19, 1.28, 1.25, 1.28, 1.31, 1.29, null]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.0],
        protons: 6,
        values: mapVals(S12, [0.89, 0.89, 0.88, 0.88, 0.89, 0.85, 0.88, 0.86, 0.89, 0.91, 0.90, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂(3,4)',
        mult: 's',
        values: mapVals(S12, [32.34, 32.01, 31.64, 32.06, 31.96, 31.77, 32.30, 30.95, 32.36, 33.17, 32.73, null]),
      },
      {
        assignment: 'CH₂(2,5)',
        mult: 's',
        values: mapVals(S12, [23.33, 23.07, 22.70, 23.12, 23.04, 22.86, 23.28, 22.05, 23.40, 24.06, 23.68, null]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [14.22, 14.28, 14.14, 14.34, 14.32, 14.18, 14.34, 13.88, 14.43, 14.63, 14.45, null]),
      },
    ]),
  },

  // 49. HMDSO (Hexamethyldisiloxane)
  {
    id: 'hmdso',
    name: 'HMDSO (Hexamethyldisiloxane)',
    formula: 'C6H18OSi2',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'Si(CH₃)₃',
        mult: 's',
        protons: 18,
        values: mapVals(S12, [0.07, 0.07, 0.07, 0.10, 0.12, 0.10, 0.07, 0.06, 0.07, 0.08, 0.07, 0.28]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'Si(CH₃)₃',
        mult: 's',
        values: mapVals(S12, [1.83, 1.96, 1.97, 1.99, 2.05, 1.92, 2.01, 1.96, 2.07, 2.09, 1.99, 2.31]),
      },
    ]),
  },

  // 50. HMPA
  {
    id: 'hmpa',
    name: 'HMPA (Hexamethylphosphoramide)',
    formula: 'C6H18N3OP',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH₃',
        mult: 'd',
        jHz: [9.5],
        protons: 18,
        values: mapVals(S12, [2.58, 2.60, 2.65, 2.42, 2.40, 2.47, 2.59, 2.53, 2.57, 2.63, 2.64, 2.61]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'NCH₃',
        mult: 'd',
        jHz: [3.0],
        values: mapVals(S12, [36.89, 36.99, 36.87, 36.80, 36.88, 36.64, 37.04, 36.42, 37.10, 37.21, 37.00, 36.46]),
      },
    ]),
  },

  // 51. Hydrogen (H2)
  {
    id: 'hydrogen',
    name: 'Hydrogen gas (H₂)',
    formula: 'H2',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'H₂',
        mult: 's',
        protons: 2,
        values: mapVals(S12, [4.55, 4.59, 4.62, 4.50, 4.47, 4.49, 4.54, 4.61, 4.57, 4.53, 4.56, null]),
      },
    ]),
    shifts13C: {},
  },

  // 52. Imidazole
  {
    id: 'imidazole',
    name: 'Imidazole',
    formula: 'C3H4N2',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH(2)',
        mult: 's',
        protons: 1,
        values: mapVals(S12, [7.48, 7.63, 7.67, 7.30, 7.33, 7.53, 7.62, 7.63, 7.57, 7.61, 7.67, 7.78]),
      },
      {
        assignment: 'CH(4,5)',
        mult: 's',
        protons: 2,
        values: mapVals(S12, [6.94, 7.07, 7.10, 6.86, 6.90, 7.01, 7.04, 7.01, 7.01, 7.03, 7.05, 7.14]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH(2)',
        mult: 's',
        values: mapVals(S12, [135.72, 135.76, 135.38, 135.57, 135.76, 135.50, 135.89, 135.15, 136.33, 136.58, 136.31, 136.65]),
      },
      {
        assignment: 'CH(4,5)',
        mult: 's',
        values: mapVals(S12, [122.20, 122.16, 122.00, 122.13, 122.16, 121.96, 122.31, 121.55, 122.78, 122.93, 122.60, 122.43]),
      },
    ]),
  },

  // 53. Methane
  {
    id: 'methane',
    name: 'Methane gas (CH₄)',
    formula: 'CH4',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₄',
        mult: 's',
        protons: 4,
        values: mapVals(S12, [0.19, 0.21, 0.22, 0.17, 0.16, 0.15, 0.17, 0.20, 0.20, 0.18, 0.20, 0.18]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₄',
        mult: 's',
        values: mapVals(S12, [-4.90, -4.33, -4.63, -4.34, -4.29, -4.33, -5.33, -4.01, -4.61, -5.88, -4.90, null]),
      },
    ]),
  },

  // 54. Methanol
  {
    id: 'methanol',
    name: 'Methanol (MeOH)',
    formula: 'CH4O',
    category: 'Common Lab Solvent',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S12, [3.27, 3.42, 3.49, 3.03, 3.07, 3.25, 3.31, 3.16, 3.28, 3.44, 3.34, 3.34]),
      },
      {
        assignment: 'OH',
        mult: 's',
        protons: 1,
        values: mapVals(S12, [3.02, 1.09, 1.09, null, null, 1.30, 3.12, 4.01, 2.16, null, null, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [49.64, 50.45, 50.41, 49.90, 49.97, 49.66, 49.77, 48.59, 49.90, 50.67, 49.86, 49.50]),
      },
    ]),
  },

  // 55. Methyl acetate (Babij 2016)
  {
    id: 'methyl_acetate',
    name: 'Methyl acetate (MeOAc)',
    formula: 'C3H6O2',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [3.67, 3.59, 3.57, 3.60, 3.64, 3.69]),
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [2.06, 1.98, 2.00, 1.99, 2.02, 2.09]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [171.48, 171.29, 170.73, 172.08, 173.21, 175.64]) },
      { assignment: 'OCH₃', mult: 's', values: mapVals(S6, [51.58, 51.51, 51.17, 51.97, 52.04, 52.77]) },
      { assignment: 'CH₃CO', mult: 's', values: mapVals(S6, [20.67, 20.45, 20.40, 20.81, 20.50, 20.73]) },
    ]),
  },

  // 56. Methylcyclohexane (Babij 2016)
  {
    id: 'methylcyclohexane',
    name: 'Methylcyclohexane',
    formula: 'C7H14',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 5,
        values: mapVals(S6, [[1.60, 1.70], [1.59, 1.70], [1.57, 1.67], [1.59, 1.71], [1.61, 1.72], null]),
      },
      {
        assignment: 'CH₂, CH',
        mult: 'm',
        protons: 4,
        values: mapVals(S6, [[1.06, 1.39], [1.07, 1.39], [1.05, 1.38], [1.08, 1.40], [1.09, 1.40], null]),
      },
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[0.82, 0.92], [0.83, 0.93], [0.81, 0.91], [0.84, 0.94], [0.84, 0.94], null]),
      },
      {
        assignment: 'CH₃',
        mult: 'd',
        jHz: [6.6],
        protons: 3,
        values: mapVals(S6, [0.86, 0.85, 0.84, 0.86, 0.87, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CH₂CH', mult: 's', values: mapVals(S6, [35.51, 36.12, 34.96, 36.19, 36.58, null]) },
      { assignment: 'CH', mult: 's', values: mapVals(S6, [32.79, 33.47, 32.20, 33.56, 33.99, null]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [26.50, 27.09, 25.91, 27.21, 27.52, null]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [26.40, 26.97, 25.86, 27.09, 27.40, null]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [22.91, 23.16, 22.71, 23.22, 23.30, null]) },
    ]),
  },

  // 57. Methyl iso-butyl ketone (MIBK) (Babij 2016)
  {
    id: 'mibk',
    name: 'Methyl iso-butyl ketone (MIBK)',
    formula: 'C6H12O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 'd',
        jHz: [7.0],
        protons: 2,
        values: mapVals(S6, [2.30, 2.31, 2.30, 2.29, 2.35, 2.43]),
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [2.12, 2.06, 2.06, 2.05, 2.11, 2.21]),
      },
      {
        assignment: 'CH',
        mult: 'nonet',
        jHz: [6.8],
        protons: 1,
        values: mapVals(S6, [2.12, 2.06, 1.99, 2.05, 2.09, 2.08]),
      },
      {
        assignment: '(CH₃)₂',
        mult: 'd',
        jHz: [6.7],
        protons: 6,
        values: mapVals(S6, [0.92, 0.88, 0.85, 0.88, 0.91, 0.90]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [208.83, 207.75, 208.02, 209.34, 211.70, 218.10]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [52.82, 52.80, 51.74, 53.04, 53.41, 52.96]) },
      { assignment: 'CH₃CO', mult: 's', values: mapVals(S6, [30.34, 30.15, 29.98, 30.43, 30.27, 30.24]) },
      { assignment: 'CH', mult: 's', values: mapVals(S6, [24.66, 25.05, 23.83, 25.28, 25.70, 25.13]) },
      { assignment: '(CH₃)₂', mult: 's', values: mapVals(S6, [22.55, 22.73, 22.23, 22.75, 22.82, 22.26]) },
    ]),
  },

  // 58. Methyl tert-butyl ether (MTBE)
  {
    id: 'mtbe',
    name: 'tert-Butyl methyl ether (MTBE / TBME)',
    formula: 'C5H12O',
    category: 'Common Lab Solvent',
    chem21Rating: 'Problematic',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₃',
        mult: 's',
        protons: 3,
        values: { CDCl3: 3.22, 'Acetone-d6': 3.13, 'DMSO-d6': 3.08, C6D6: 3.04, CD3CN: 3.13, CD3OD: 3.20, D2O: 3.22 },
      },
      {
        assignment: '(CH₃)₃C',
        mult: 's',
        protons: 9,
        values: { CDCl3: 1.19, 'Acetone-d6': 1.13, 'DMSO-d6': 1.11, C6D6: 1.07, CD3CN: 1.14, CD3OD: 1.15, D2O: 1.21 },
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C', mult: 's', values: { CDCl3: 72.87, 'Acetone-d6': 72.81, 'DMSO-d6': 72.04, C6D6: 72.40, CD3CN: 73.17, CD3OD: 74.32, D2O: 75.62 } },
      { assignment: 'OCH₃', mult: 's', values: { CDCl3: 49.45, 'Acetone-d6': 49.35, 'DMSO-d6': 48.70, C6D6: 49.19, CD3CN: 49.52, CD3OD: 49.66, D2O: 49.37 } },
      { assignment: '(CH₃)₃C', mult: 's', values: { CDCl3: 26.99, 'Acetone-d6': 27.24, 'DMSO-d6': 26.79, C6D6: 27.09, CD3CN: 27.28, CD3OD: 27.22, D2O: 26.60 } },
    ]),
  },

  // 59. 2-Methyltetrahydrofuran (2-Me-THF) (Babij 2016)
  {
    id: 'me_thf_2',
    name: '2-Methyltetrahydrofuran (2-MeTHF)',
    formula: 'C5H10O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH(2)',
        mult: 'm',
        jHz: [6.1],
        protons: 1,
        values: mapVals(S6, [3.94, 3.83, 3.82, 3.85, 3.95, 4.03]),
      },
      {
        assignment: 'OCHaHb(5)',
        mult: 'td',
        jHz: [7.7, 5.9],
        protons: 1,
        values: mapVals(S6, [3.89, 3.78, 3.75, 3.79, 3.86, 3.88]),
      },
      {
        assignment: 'OCHaHb(5)',
        mult: 'td',
        jHz: [8.0, 6.3],
        protons: 1,
        values: mapVals(S6, [3.71, 3.58, 3.55, 3.60, 3.70, 3.74]),
      },
      {
        assignment: 'CH₂(3,4)',
        mult: 'm',
        protons: 3,
        values: mapVals(S6, [[1.81, 2.03], [1.75, 2.00], [1.72, 1.97], [1.76, 2.00], [1.85, 2.06], [1.86, 2.11]]),
      },
      {
        assignment: 'CH(3)',
        mult: 'm',
        protons: 1,
        values: mapVals(S6, [1.41, 1.34, 1.31, 1.35, 1.42, 1.47]),
      },
      {
        assignment: 'CH₃',
        mult: 'd',
        jHz: [6.1],
        protons: 3,
        values: mapVals(S6, [1.23, 1.14, 1.12, 1.15, 1.20, 1.23]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CH(2)', mult: 's', values: mapVals(S6, [75.23, 75.50, 74.21, 75.78, 76.75, 76.81]) },
      { assignment: 'CH₂O(5)', mult: 's', values: mapVals(S6, [67.72, 67.87, 66.65, 68.10, 68.68, 68.13]) },
      { assignment: 'CH₂(3)', mult: 's', values: mapVals(S6, [33.11, 33.80, 32.62, 33.85, 34.05, 32.93]) },
      { assignment: 'CH₂(4)', mult: 's', values: mapVals(S6, [25.92, 26.47, 25.32, 26.59, 26.77, 25.77]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [20.97, 21.29, 20.81, 21.34, 21.14, 20.34]) },
    ]),
  },

  // 60. Nitromethane
  {
    id: 'nitromethane',
    name: 'Nitromethane (MeNO₂)',
    formula: 'CH3NO2',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S12, [4.31, 4.31, 4.33, 3.01, 2.94, 3.59, 4.43, 4.42, 4.31, 4.28, 4.34, 4.40]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [62.49, 63.03, 62.50, 61.14, 61.16, 61.68, 63.21, 63.28, 63.66, 63.17, 63.08, 63.22]),
      },
    ]),
  },

  // 61. n-Pentane
  {
    id: 'n_pentane',
    name: 'n-Pentane',
    formula: 'C5H12',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 6,
        values: mapVals(S12, [1.31, 1.30, 1.27, 1.25, 1.23, 1.23, 1.27, 1.27, 1.29, 1.33, 1.29, null]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.0],
        protons: 6,
        values: mapVals(S12, [0.89, 0.89, 0.88, 0.87, 0.87, 0.84, 0.88, 0.86, 0.89, 0.90, 0.90, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂(3)',
        mult: 's',
        values: mapVals(S12, [34.87, 34.57, 34.16, 34.54, 34.45, 34.26, 34.83, 33.48, 34.89, 35.76, 35.30, null]),
      },
      {
        assignment: 'CH₂(2,4)',
        mult: 's',
        values: mapVals(S12, [23.00, 22.77, 22.38, 22.79, 22.72, 22.54, 22.98, 21.70, 23.08, 23.75, 23.38, null]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [14.18, 14.24, 14.08, 14.27, 14.25, 14.10, 14.29, 13.28, 14.37, 14.54, 14.39, null]),
      },
    ]),
  },

  // 62. Propane
  {
    id: 'propane',
    name: 'Propane',
    formula: 'C3H8',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 'sept',
        jHz: [7.3],
        protons: 2,
        values: mapVals(S12, [1.33, 1.32, 1.32, 1.32, 1.26, 1.26, 1.31, 1.29, 1.33, 1.33, 1.34, 1.30]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.3],
        protons: 6,
        values: mapVals(S12, [0.90, 0.90, 0.90, 0.89, 0.86, 0.84, 0.88, 0.87, 0.90, 0.90, 0.91, 0.88]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [16.82, 16.63, 16.37, 16.63, 16.60, 16.48, 16.78, 15.67, 16.91, 17.46, 17.19, null]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [16.60, 16.63, 16.63, 16.65, 16.66, 16.56, 16.68, 16.34, 16.73, 16.93, 16.80, null]),
      },
    ]),
  },

  // 63. 2-Propanol (Isopropanol / iPrOH)
  {
    id: 'isopropanol',
    name: '2-Propanol (Isopropanol / i-PrOH)',
    formula: 'C3H8O',
    category: 'Common Lab Solvent',
    chem21Rating: 'Recommended',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 'sept',
        jHz: [6.1],
        protons: 1,
        values: mapVals(S12, [3.82, 3.97, 4.04, 3.65, 3.67, 3.82, 3.90, 3.78, 3.87, 4.05, 3.92, 4.02]),
      },
      {
        assignment: '(CH₃)₂',
        mult: 'd',
        jHz: [6.1],
        protons: 6,
        values: mapVals(S12, [1.08, 1.17, 1.22, 0.95, 0.95, 1.04, 1.10, 1.04, 1.09, 1.20, 1.15, 1.17]),
      },
      {
        assignment: 'OH',
        mult: 'd',
        jHz: [4.3],
        protons: 1,
        values: { 'Acetone-d6': 3.39, 'DMSO-d6': 4.34, CD3CN: 2.51 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 's',
        values: mapVals(S12, [66.14, 64.67, 64.50, 64.12, 64.23, 64.18, 63.85, 64.92, 64.30, 66.69, 64.71, 64.88]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [25.70, 25.43, 25.14, 25.24, 25.18, 25.14, 25.67, 25.43, 25.55, 25.21, 25.27, 24.38]),
      },
    ]),
  },

  // 64. iso-Propyl acetate (Babij 2016)
  {
    id: 'isopropyl_acetate',
    name: 'iso-Propyl acetate (i-PrOAc)',
    formula: 'C5H10O2',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 'sept',
        jHz: [6.3],
        protons: 1,
        values: mapVals(S6, [4.99, 4.91, 4.86, 4.91, 4.95, 4.98]),
      },
      {
        assignment: 'CH₃CO',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [2.02, 1.94, 1.96, 1.94, 1.99, 2.07]),
      },
      {
        assignment: '(CH₃)₂',
        mult: 'd',
        jHz: [6.3],
        protons: 6,
        values: mapVals(S6, [1.23, 1.19, 1.17, 1.19, 1.22, 1.25]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: mapVals(S6, [170.63, 170.38, 169.72, 171.16, 172.52, 174.77]) },
      { assignment: 'CH', mult: 's', values: mapVals(S6, [67.64, 67.74, 66.89, 68.23, 69.08, 70.28]) },
      { assignment: '(CH₃)₂', mult: 's', values: mapVals(S6, [21.84, 22.00, 21.53, 22.06, 22.03, 21.44]) },
      { assignment: 'CH₃CO', mult: 's', values: mapVals(S6, [21.42, 21.19, 21.00, 21.55, 21.28, 21.53]) },
    ]),
  },

  // 65. Propylene
  {
    id: 'propylene',
    name: 'Propylene',
    formula: 'C3H6',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 'm',
        protons: 1,
        values: mapVals(S12, [5.79, 5.84, 5.83, 5.70, 5.72, 5.72, 5.81, 5.80, 5.85, 5.87, 5.82, 5.90]),
      },
      {
        assignment: 'CH₂(2)',
        mult: 'd',
        jHz: [17.0],
        protons: 1,
        values: mapVals(S12, [4.99, 5.03, 5.03, 4.98, 5.01, 4.98, 5.00, 5.03, 5.04, 5.03, 5.01, 5.06]),
      },
      {
        assignment: 'CH₂(1)',
        mult: 'd',
        jHz: [10.0],
        protons: 1,
        values: mapVals(S12, [4.89, 4.93, 4.94, 4.92, 4.95, 4.91, 4.90, 4.94, 4.93, 4.93, 4.91, 4.95]),
      },
      {
        assignment: 'CH₃',
        mult: 'd',
        jHz: [6.4],
        protons: 3,
        values: mapVals(S12, [1.69, 1.71, 1.73, 1.55, 1.55, 1.58, 1.68, 1.68, 1.70, 1.70, 1.70, 1.70]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH',
        mult: 's',
        values: mapVals(S12, [134.02, 134.21, 133.91, 133.61, 133.69, 133.57, 134.34, 133.55, 134.78, 136.00, 134.61, null]),
      },
      {
        assignment: 'CH₂',
        mult: 's',
        values: mapVals(S12, [115.74, 115.70, 115.74, 115.89, 115.92, 115.86, 116.03, 116.07, 116.12, 116.38, 116.04, null]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [19.27, 19.47, 19.50, 19.32, 19.38, 19.32, 19.42, 19.20, 19.48, 19.63, 19.50, null]),
      },
    ]),
  },

  // 66. Pyridine
  {
    id: 'pyridine',
    name: 'Pyridine',
    formula: 'C5H5N',
    category: 'Common Lab Solvent',
    chem21Rating: 'Problematic',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH(2,6)',
        mult: 'm',
        protons: 2,
        values: mapVals(S12, [8.54, 8.59, 8.62, 8.47, 8.53, 8.51, 8.58, 8.58, 8.57, 8.45, 8.53, 8.52]),
      },
      {
        assignment: 'CH(4)',
        mult: 'm',
        protons: 1,
        values: mapVals(S12, [7.65, 7.68, 7.68, 6.99, 6.98, 7.25, 7.76, 7.79, 7.73, 7.82, 7.85, 7.87]),
      },
      {
        assignment: 'CH(3,5)',
        mult: 'm',
        protons: 2,
        values: mapVals(S12, [7.25, 7.28, 7.29, 6.67, 6.66, 6.90, 7.35, 7.39, 7.33, 7.40, 7.44, 7.45]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH(2,6)',
        mult: 's',
        values: mapVals(S12, [150.57, 150.27, 149.90, 150.25, 150.27, 149.93, 150.67, 149.58, 150.76, 149.76, 150.07, 149.18]),
      },
      {
        assignment: 'CH(4)',
        mult: 's',
        values: mapVals(S12, [135.99, 136.16, 135.96, 135.17, 135.28, 135.32, 136.56, 136.05, 136.89, 139.62, 138.35, 138.27]),
      },
      {
        assignment: 'CH(3,5)',
        mult: 's',
        values: mapVals(S12, [124.08, 124.06, 123.75, 123.46, 123.58, 123.49, 124.57, 123.84, 124.77, 126.27, 125.53, 125.12]),
      },
    ]),
  },

  // 67. Pyrrole
  {
    id: 'pyrrole',
    name: 'Pyrrole',
    formula: 'C4H5N',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NH',
        mult: 'br s',
        protons: 1,
        values: mapVals(S12, [9.96, 8.69, 8.40, 7.71, 7.80, 8.61, 10.02, 10.75, 9.27, null, null, null]),
      },
      {
        assignment: 'CH(2,5)',
        mult: 'm',
        protons: 2,
        values: mapVals(S12, [6.66, 6.79, 6.83, 6.43, 6.48, 6.62, 6.77, 6.73, 6.75, 6.84, 6.72, 6.93]),
      },
      {
        assignment: 'CH(3,4)',
        mult: 'm',
        protons: 2,
        values: mapVals(S12, [6.02, 6.19, 6.26, 6.27, 6.37, 6.27, 6.07, 6.01, 6.10, 6.24, 6.08, 6.26]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH(2,5)',
        mult: 's',
        values: mapVals(S12, [118.03, 117.93, 117.77, 117.61, 117.78, 117.65, 117.98, 117.32, 118.47, 119.61, 118.28, 119.06]),
      },
      {
        assignment: 'CH(3,4)',
        mult: 's',
        values: mapVals(S12, [107.74, 108.02, 107.98, 108.15, 108.21, 108.03, 108.04, 107.07, 108.31, 108.85, 108.11, 107.83]),
      },
    ]),
  },

  // 68. Pyrrolidine
  {
    id: 'pyrrolidine',
    name: 'Pyrrolidine',
    formula: 'C4H9N',
    category: 'Gas / Organometallic',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂(2,5)',
        mult: 'm',
        protons: 4,
        values: mapVals(S12, [2.75, 2.82, 2.87, 2.54, 2.54, 2.64, null, 2.67, 2.75, 3.11, 2.80, 3.07]),
      },
      {
        assignment: 'CH₂(3,4)',
        mult: 'm',
        protons: 4,
        values: mapVals(S12, [1.59, 1.67, 1.68, 1.36, 1.33, 1.43, null, 1.55, 1.61, 1.93, 1.72, 1.87]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂(2,5)',
        mult: 's',
        values: mapVals(S12, [45.82, 47.02, 46.93, 47.12, 46.86, 46.75, null, 46.51, 47.57, 47.43, 47.23, 46.83]),
      },
      {
        assignment: 'CH₂(3,4)',
        mult: 's',
        values: mapVals(S12, [26.17, 25.83, 25.56, 25.75, 25.65, 25.59, null, 25.26, 26.34, 25.73, 26.29, 25.86]),
      },
    ]),
  },

  // 69. Silicone grease
  {
    id: 'silicone_grease',
    name: 'Silicone grease (Poly(dimethylsiloxane))',
    formula: '(C2H6OSi)n',
    category: 'Reagent / Stabilizer / Grease',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'SiCH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S12, [0.11, 0.09, 0.07, 0.26, 0.29, 0.14, 0.13, -0.06, 0.08, 0.16, 0.10, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'SiCH₃',
        mult: 's',
        values: mapVals(S12, [1.20, 1.22, 1.04, 1.37, 1.38, 1.09, 1.40, null, null, 2.87, 2.10, null]),
      },
    ]),
  },

  // 70. Sulfolane (Babij 2016)
  {
    id: 'sulfolane',
    name: 'Sulfolane',
    formula: 'C4H8O2S',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂SO₂',
        mult: 'm',
        protons: 4,
        values: mapVals(S6, [[3.02, 3.05], [2.93, 2.97], [2.97, 3.01], [2.92, 2.96], [2.99, 3.03], [3.15, 3.19]]),
      },
      {
        assignment: 'CH₂',
        mult: 'm',
        protons: 4,
        values: mapVals(S6, [[2.21, 2.25], [2.17, 2.21], [2.05, 2.09], [2.12, 2.16], [2.18, 2.21], [2.22, 2.26]]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CH₂SO₂', mult: 's', values: mapVals(S6, [51.16, 51.60, 50.51, 51.86, 52.04, 51.58]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [22.79, 23.31, 22.07, 23.38, 23.68, 22.84]) },
    ]),
  },

  // 71. tert-Amyl methyl ether (TAME) (Babij 2016)
  {
    id: 'tame',
    name: 'tert-Amyl methyl ether (TAME)',
    formula: 'C6H14O',
    category: 'Process / Green Solvent',
    chem21Rating: 'Recommended',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S6, [3.18, 3.10, 3.05, 3.10, 3.17, 3.20]),
      },
      {
        assignment: 'CH₂',
        mult: 'q',
        jHz: [7.5],
        protons: 2,
        values: mapVals(S6, [1.49, 1.46, 1.42, 1.46, 1.51, 1.55]),
      },
      {
        assignment: '(CH₃)₂C',
        mult: 's',
        protons: 6,
        values: mapVals(S6, [1.13, 1.07, 1.05, 1.08, 1.13, 1.17]),
      },
      {
        assignment: 'CH₃CH₂',
        mult: 't',
        jHz: [7.5],
        protons: 3,
        values: mapVals(S6, [0.87, 0.82, 0.79, 0.83, 0.86, 0.85]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C', mult: 's', values: mapVals(S6, [74.77, 74.73, 73.85, 75.16, 76.46, 77.73]) },
      { assignment: 'OCH₃', mult: 's', values: mapVals(S6, [49.04, 48.96, 48.29, 49.16, 49.32, 48.92]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [32.14, 32.91, 31.65, 32.90, 32.99, 31.69]) },
      { assignment: '(CH₃)₂', mult: 's', values: mapVals(S6, [24.50, 24.73, 24.20, 24.83, 24.83, 24.24]) },
      { assignment: 'CH₂CH₃', mult: 's', values: mapVals(S6, [8.22, 8.40, 8.00, 8.53, 8.47, 8.14]) },
    ]),
  },

  // 72. Tetrahydrofuran (THF)
  {
    id: 'thf',
    name: 'Tetrahydrofuran (THF)',
    formula: 'C4H8O',
    category: 'Common Lab Solvent',
    chem21Rating: 'Problematic',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂O(2,5)',
        mult: 'm',
        protons: 4,
        values: mapVals(S12, [3.62, 3.69, 3.76, 3.54, 3.57, 3.59, 3.63, 3.60, 3.64, 3.78, 3.71, 3.74]),
      },
      {
        assignment: 'CH₂(3,4)',
        mult: 'm',
        protons: 4,
        values: mapVals(S12, [1.79, 1.82, 1.85, 1.43, 1.40, 1.55, 1.79, 1.76, 1.80, 1.91, 1.87, 1.88]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₂O(2,5)',
        mult: 's',
        values: mapVals(S12, [68.03, 68.16, 67.97, 67.75, 67.80, 67.64, 68.07, 67.03, 68.33, 69.53, 68.83, 68.68]),
      },
      {
        assignment: 'CH₂(3,4)',
        mult: 's',
        values: mapVals(S12, [26.19, 25.98, 25.62, 25.79, 25.72, 25.68, 26.15, 25.14, 26.27, 26.69, 26.48, 25.67]),
      },
    ]),
  },

  // 73. Toluene
  {
    id: 'toluene',
    name: 'Toluene',
    formula: 'C7H8',
    category: 'Common Lab Solvent',
    chem21Rating: 'Problematic',
    source: 'Both',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH(3,5)',
        mult: 'm',
        protons: 2,
        values: mapVals(S12, [7.19, 7.24, 7.25, 7.09, 7.13, 7.13, 7.22, 7.25, 7.25, 7.20, 7.16, 7.34]),
      },
      {
        assignment: 'CH(2,4,6)',
        mult: 'm',
        protons: 3,
        values: mapVals(S12, [7.10, 7.15, 7.17, 6.99, 7.02, 7.05, 7.15, 7.18, 7.16, 7.15, 7.16, 7.25]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 3,
        values: mapVals(S12, [2.31, 2.34, 2.36, 2.11, 2.11, 2.16, 2.32, 2.30, 2.33, 2.33, 2.32, 2.35]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C(1)',
        mult: 's',
        values: mapVals(S12, [138.24, 138.36, 137.89, 137.84, 137.91, 137.65, 138.48, 137.35, 138.90, 139.92, 138.85, null]),
      },
      {
        assignment: 'CH(2,6)',
        mult: 's',
        values: mapVals(S12, [129.47, 129.35, 129.07, 129.33, 129.33, 129.12, 129.76, 128.88, 129.94, 130.58, 129.91, null]),
      },
      {
        assignment: 'CH(3,5)',
        mult: 's',
        values: mapVals(S12, [128.71, 128.54, 128.26, 128.51, 128.56, 128.31, 129.03, 128.18, 129.23, 129.79, 129.20, null]),
      },
      {
        assignment: 'CH(4)',
        mult: 's',
        values: mapVals(S12, [125.84, 125.62, 125.33, 125.66, 125.68, 125.43, 126.12, 125.29, 126.28, 126.82, 126.29, null]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [21.29, 21.53, 21.46, 21.37, 21.10, 21.23, 21.46, 20.99, 21.50, 21.62, 21.50, null]),
      },
    ]),
  },

  // 74. Triethylamine (Et3N)
  {
    id: 'triethylamine',
    name: 'Triethylamine (Et₃N / TEA)',
    formula: 'C6H15N',
    category: 'Common Lab Solvent',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH₂',
        mult: 'q',
        jHz: [7.0],
        protons: 6,
        values: mapVals(S12, [2.46, 2.48, 2.53, 2.39, 2.40, 2.39, 2.45, 2.43, 2.45, 3.12, 2.58, 2.57]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.0],
        protons: 9,
        values: mapVals(S12, [0.97, 0.99, 1.03, 0.95, 0.96, 0.93, 0.96, 0.93, 0.96, 1.31, 1.05, 0.99]),
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'NCH₂',
        mult: 's',
        values: mapVals(S12, [47.18, 46.75, 46.25, 46.82, 46.77, 46.36, 47.07, 45.74, 47.10, 48.45, 46.96, 47.19]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: mapVals(S12, [12.51, 12.12, 11.61, 12.39, 12.35, 11.87, 12.49, 11.74, 12.38, 9.51, 11.09, 9.07]),
      },
    ]),
  },

  // 75. o-Xylene (Babij 2016)
  {
    id: 'o_xylene',
    name: 'o-Xylene (1,2-Dimethylbenzene)',
    formula: 'C8H10',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'ArH',
        mult: 'm',
        protons: 4,
        values: mapVals(S6, [[7.08, 7.14], [7.03, 7.12], [7.04, 7.14], [7.05, 7.15], [7.01, 7.10], null]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S6, [2.26, 2.23, 2.21, 2.25, 2.24, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C(1,2)', mult: 's', values: mapVals(S6, [136.49, 137.03, 135.91, 137.51, 137.37, null]) },
      { assignment: 'CH(3,6)', mult: 's', values: mapVals(S6, [129.59, 130.28, 129.29, 130.46, 130.47, null]) },
      { assignment: 'CH(4,5)', mult: 's', values: mapVals(S6, [125.79, 126.58, 125.61, 126.78, 126.81, null]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [19.71, 19.68, 19.24, 19.79, 19.77, null]) },
    ]),
  },

  // 76. m-Xylene (Babij 2016)
  {
    id: 'm_xylene',
    name: 'm-Xylene (1,3-Dimethylbenzene)',
    formula: 'C8H10',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH(5)',
        mult: 't',
        jHz: [7.5],
        protons: 1,
        values: mapVals(S6, [7.15, 7.11, 7.13, 7.13, 7.08, 7.24]),
      },
      {
        assignment: 'CH(2,4,6)',
        mult: 'm',
        protons: 3,
        values: mapVals(S6, [[6.96, 7.00], [6.94, 6.99], [6.95, 6.99], [6.96, 7.01], [6.92, 6.97], [7.07, 7.14]]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S6, [2.32, 2.27, 2.26, 2.28, 2.27, 2.31]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C(1,3)', mult: 's', values: mapVals(S6, [137.78, 138.34, 137.07, 138.80, 138.79, null]) },
      { assignment: 'CH(2)', mult: 's', values: mapVals(S6, [129.91, 130.52, 129.51, 130.71, 130.70, null]) },
      { assignment: 'CH(5)', mult: 's', values: mapVals(S6, [128.15, 128.93, 127.98, 129.16, 129.13, null]) },
      { assignment: 'CH(4,6)', mult: 's', values: mapVals(S6, [126.04, 126.78, 125.83, 126.95, 126.99, null]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [21.33, 21.32, 20.83, 21.40, 21.42, null]) },
    ]),
  },

  // 77. p-Xylene (Babij 2016)
  {
    id: 'p_xylene',
    name: 'p-Xylene (1,4-Dimethylbenzene)',
    formula: 'C8H10',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'ArH',
        mult: 's',
        protons: 4,
        values: mapVals(S6, [7.06, 7.05, 7.05, 7.06, 7.02, 7.18]),
      },
      {
        assignment: 'CH₃',
        mult: 's',
        protons: 6,
        values: mapVals(S6, [2.31, 2.26, 2.24, 2.27, 2.26, 2.30]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C(1,4)', mult: 's', values: mapVals(S6, [134.67, 135.27, 134.03, 135.68, 135.71, null]) },
      { assignment: 'CH(2,3,5,6)', mult: 's', values: mapVals(S6, [128.92, 129.65, 128.69, 129.85, 129.84, null]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [20.94, 20.94, 20.49, 21.00, 21.02, null]) },
    ]),
  },

  // 78. Ethylbenzene (Babij 2016)
  {
    id: 'ethylbenzene',
    name: 'Ethylbenzene',
    formula: 'C8H10',
    category: 'Process / Green Solvent',
    chem21Rating: 'Problematic',
    source: 'Babij/CHEM21 (2016)',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH(3,5)',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[7.26, 7.30], [7.25, 7.29], [7.26, 7.29], [7.25, 7.30], [7.22, 7.26], null]),
      },
      {
        assignment: 'CH(2,6)',
        mult: 'm',
        protons: 2,
        values: mapVals(S6, [[7.15, 7.23], [7.19, 7.22], [7.14, 7.22], [7.21, 7.23], [7.16, 7.18], null]),
      },
      {
        assignment: 'CH(4)',
        mult: 'm',
        protons: 1,
        values: mapVals(S6, [[7.15, 7.23], [7.13, 7.17], [7.14, 7.22], [7.14, 7.19], [7.10, 7.14], null]),
      },
      {
        assignment: 'CH₂',
        mult: 'q',
        jHz: [7.6],
        protons: 2,
        values: mapVals(S6, [2.65, 2.63, 2.60, 2.63, 2.62, null]),
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.6],
        protons: 3,
        values: mapVals(S6, [1.24, 1.20, 1.17, 1.21, 1.21, null]),
      },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'C(1)', mult: 's', values: mapVals(S6, [144.25, 144.99, 143.65, 145.42, 145.48, null]) },
      { assignment: 'CH(3,5)', mult: 's', values: mapVals(S6, [128.31, 129.12, 128.18, 129.34, 129.33, null]) },
      { assignment: 'CH(2,6)', mult: 's', values: mapVals(S6, [127.85, 128.59, 127.63, 128.81, 128.80, null]) },
      { assignment: 'CH(4)', mult: 's', values: mapVals(S6, [125.58, 126.40, 125.50, 126.59, 126.62, null]) },
      { assignment: 'CH₂', mult: 's', values: mapVals(S6, [28.89, 29.43, 28.11, 29.50, 29.89, null]) },
      { assignment: 'CH₃', mult: 's', values: mapVals(S6, [15.60, 16.08, 15.55, 16.17, 16.25, null]) },
    ]),
  },

  // 79. Sodium acetate (in D2O, Gottlieb 1997)
  {
    id: 'sodium_acetate',
    name: 'Sodium acetate (NaOAc)',
    formula: 'C2H3NaO2',
    category: 'Reagent / Stabilizer / Grease',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      { assignment: 'CH₃', mult: 's', protons: 3, values: { D2O: 1.90 } },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: { D2O: 182.02 } },
      { assignment: 'CH₃', mult: 's', values: { D2O: 23.97 } },
    ]),
  },

  // 80. Sodium formate (in D2O, Gottlieb 1997)
  {
    id: 'sodium_formate',
    name: 'Sodium formate (HCOONa)',
    formula: 'CHNaO2',
    category: 'Reagent / Stabilizer / Grease',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      { assignment: 'HCO', mult: 's', protons: 1, values: { D2O: 8.44 } },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CO', mult: 's', values: { D2O: 171.67 } },
    ]),
  },

  // 81. Sodium carbonate & bicarbonate (in D2O, Gottlieb 1997)
  {
    id: 'sodium_carbonate',
    name: 'Sodium carbonate / bicarbonate (Na₂CO₃ / NaHCO₃)',
    formula: 'Na2CO3 / NaHCO3',
    category: 'Reagent / Stabilizer / Grease',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: {},
    shifts13C: buildSolventSignals([
      { assignment: 'CO₃²⁻ (Carbonate)', mult: 's', values: { D2O: 168.88 } },
      { assignment: 'HCO₃⁻ (Bicarbonate)', mult: 's', values: { D2O: 161.08 } },
    ]),
  },

  // 82. DSS (Sodium 3-(trimethylsilyl)propanesulfonate in D2O, Gottlieb 1997)
  {
    id: 'dss_standard',
    name: 'DSS (Sodium 3-(trimethylsilyl)propanesulfonate)',
    formula: 'C6H15NaO3SSi',
    category: 'Reagent / Stabilizer / Grease',
    source: 'Gottlieb/Fulmer (2010)',
    shifts1H: buildSolventSignals([
      { assignment: 'CH₂SO₃(1)', mult: 'm', protons: 2, values: { D2O: 2.91 } },
      { assignment: 'CH₂(2)', mult: 'm', protons: 2, values: { D2O: 1.76 } },
      { assignment: 'SiCH₂(3)', mult: 'm', protons: 2, values: { D2O: 0.63 } },
      { assignment: 'Si(CH₃)₃', mult: 's', protons: 9, values: { D2O: 0.00 } },
    ]),
    shifts13C: buildSolventSignals([
      { assignment: 'CH₂SO₃(1)', mult: 's', values: { D2O: 54.90 } },
      { assignment: 'CH₂(2)', mult: 's', values: { D2O: 19.66 } },
      { assignment: 'SiCH₂(3)', mult: 's', values: { D2O: 15.56 } },
      { assignment: 'Si(CH₃)₃', mult: 's', values: { D2O: -2.04 } },
    ]),
  },
  // ============================================================================
  // Common Lab Chemicals, Aqueous Workup Carryovers, Amines, Malonates & Reagents
  // ============================================================================
  {
    id: 'citric_acid',
    name: 'Citric acid (Workup Acid Carryover)',
    formula: 'C6H8O7',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂ (H_A, AB system)',
        mult: 'd',
        jHz: [15.4],
        protons: 2,
        values: {
          'DMSO-d6': 2.75,
          CDCl3: 2.92,
          CD3OD: 2.87,
          'Acetone-d6': 2.90,
          D2O: 2.98,
        },
      },
      {
        assignment: 'CH₂ (H_B, AB system)',
        mult: 'd',
        jHz: [15.4],
        protons: 2,
        values: {
          'DMSO-d6': 2.65,
          CDCl3: 2.81,
          CD3OD: 2.76,
          'Acetone-d6': 2.79,
          D2O: 2.84,
        },
      },
      {
        assignment: 'OH (tertiary)',
        mult: 'br s',
        protons: 1,
        values: { 'DMSO-d6': 5.15 },
      },
      {
        assignment: 'COOH (3×)',
        mult: 'br s',
        protons: 3,
        values: { 'DMSO-d6': 12.35 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C(O)OH (central)',
        mult: 's',
        values: {
          'DMSO-d6': 174.9,
          CDCl3: 175.2,
          CD3OD: 176.9,
          'Acetone-d6': 175.5,
          D2O: 179.0,
        },
      },
      {
        assignment: 'CH₂C(O)OH (2×)',
        mult: 's',
        values: {
          'DMSO-d6': 171.4,
          CDCl3: 171.6,
          CD3OD: 173.4,
          'Acetone-d6': 171.8,
          D2O: 175.8,
        },
      },
      {
        assignment: 'C-OH (quaternary)',
        mult: 's',
        values: {
          'DMSO-d6': 72.3,
          CDCl3: 73.1,
          CD3OD: 74.1,
          'Acetone-d6': 73.4,
          D2O: 75.9,
        },
      },
      {
        assignment: 'CH₂ (2×)',
        mult: 's',
        values: {
          'DMSO-d6': 43.0,
          CDCl3: 43.4,
          CD3OD: 44.2,
          'Acetone-d6': 43.7,
          D2O: 45.8,
        },
      },
    ]),
  },
  {
    id: 'dimethylamine',
    name: 'Dimethylamine (Me₂NH / DMF decomposition)',
    formula: 'C2H7N',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'N(CH₃)₂',
        mult: 's',
        protons: 6,
        values: { CDCl3: 2.42, 'DMSO-d6': 2.27, CD3OD: 2.36, D2O: 2.34 },
      },
      {
        assignment: 'NH',
        mult: 'br s',
        protons: 1,
        values: { CDCl3: 1.15, 'DMSO-d6': 1.65 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'N(CH₃)₂',
        mult: 's',
        values: { CDCl3: 38.4, 'DMSO-d6': 38.1, CD3OD: 37.6, D2O: 37.2 },
      },
    ]),
  },
  {
    id: 'dimethylamine_hcl',
    name: 'Dimethylamine hydrochloride (Me₂NH·HCl)',
    formula: 'C2H8ClN',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'N(CH₃)₂',
        mult: 's',
        protons: 6,
        values: { CDCl3: 2.75, 'DMSO-d6': 2.55, CD3OD: 2.70, D2O: 2.71 },
      },
      {
        assignment: 'NH₂⁺',
        mult: 'br s',
        protons: 2,
        values: { CDCl3: 9.40, 'DMSO-d6': 8.95 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'N(CH₃)₂',
        mult: 's',
        values: { CDCl3: 35.4, 'DMSO-d6': 34.4, CD3OD: 35.2, D2O: 35.1 },
      },
    ]),
  },
  {
    id: 'ammonia_ammonium',
    name: 'Ammonia / Ammonium salt (NH₃ / NH₄⁺)',
    formula: 'NH3 / NH4+',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NH₄⁺ (1:1:1 triplet, ¹J₁₄N-H = 51 Hz)',
        mult: 't',
        jHz: [51.0],
        protons: 4,
        values: { 'DMSO-d6': 7.10, CDCl3: 6.85, CD3CN: 6.12, 'Acetone-d6': 6.90 },
      },
      {
        assignment: 'NH₃ (dissolved gas)',
        mult: 'br s',
        protons: 3,
        values: { CDCl3: 0.52, 'DMSO-d6': 0.45, CD3CN: 0.65 },
      },
    ]),
    shifts13C: {},
  },
  {
    id: 'dimethyl_malonate',
    name: 'Dimethyl malonate',
    formula: 'C5H8O4',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₃',
        mult: 's',
        protons: 6,
        values: { CDCl3: 3.75, 'DMSO-d6': 3.66, CD3OD: 3.73 },
      },
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 2,
        values: { CDCl3: 3.40, 'DMSO-d6': 3.53, CD3OD: 3.45 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O',
        mult: 's',
        values: { CDCl3: 166.9, 'DMSO-d6': 167.2, CD3OD: 168.4 },
      },
      {
        assignment: 'OCH₃',
        mult: 's',
        values: { CDCl3: 52.6, 'DMSO-d6': 52.3, CD3OD: 52.8 },
      },
      {
        assignment: 'CH₂',
        mult: 's',
        values: { CDCl3: 41.2, 'DMSO-d6': 41.0, CD3OD: 41.6 },
      },
    ]),
  },
  {
    id: 'diethyl_malonate',
    name: 'Diethyl malonate',
    formula: 'C7H12O4',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₂CH₃',
        mult: 'q',
        jHz: [7.1],
        protons: 4,
        values: { CDCl3: 4.21, 'DMSO-d6': 4.12, CD3OD: 4.19 },
      },
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 2,
        values: { CDCl3: 3.37, 'DMSO-d6': 3.47, CD3OD: 3.41 },
      },
      {
        assignment: 'OCH₂CH₃',
        mult: 't',
        jHz: [7.1],
        protons: 6,
        values: { CDCl3: 1.28, 'DMSO-d6': 1.19, CD3OD: 1.26 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O',
        mult: 's',
        values: { CDCl3: 166.6, 'DMSO-d6': 166.8, CD3OD: 168.0 },
      },
      {
        assignment: 'OCH₂',
        mult: 's',
        values: { CDCl3: 61.5, 'DMSO-d6': 61.0, CD3OD: 62.3 },
      },
      {
        assignment: 'CH₂',
        mult: 's',
        values: { CDCl3: 41.6, 'DMSO-d6': 41.5, CD3OD: 42.1 },
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: { CDCl3: 14.1, 'DMSO-d6': 14.0, CD3OD: 14.2 },
      },
    ]),
  },
  {
    id: 'malonic_acid',
    name: 'Malonic acid',
    formula: 'C3H4O4',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 2,
        values: { 'DMSO-d6': 3.24, CDCl3: 3.42, CD3OD: 3.35, D2O: 3.46 },
      },
      {
        assignment: 'COOH',
        mult: 'br s',
        protons: 2,
        values: { 'DMSO-d6': 12.60 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'COOH',
        mult: 's',
        values: { 'DMSO-d6': 168.5, CDCl3: 169.8, CD3OD: 170.2, D2O: 171.6 },
      },
      {
        assignment: 'CH₂',
        mult: 's',
        values: { 'DMSO-d6': 41.9, CDCl3: 40.9, CD3OD: 41.8, D2O: 41.8 },
      },
    ]),
  },
  {
    id: 'meldrums_acid',
    name: "Meldrum's acid (2,2-Dimethyl-1,3-dioxane-4,6-dione)",
    formula: 'C6H8O4',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂',
        mult: 's',
        protons: 2,
        values: { CDCl3: 3.61, 'DMSO-d6': 3.99 },
      },
      {
        assignment: 'C(CH₃)₂',
        mult: 's',
        protons: 6,
        values: { CDCl3: 1.79, 'DMSO-d6': 1.68 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O',
        mult: 's',
        values: { CDCl3: 163.0, 'DMSO-d6': 164.3 },
      },
      {
        assignment: 'C(CH₃)₂ (acetal C)',
        mult: 's',
        values: { CDCl3: 106.2, 'DMSO-d6': 104.7 },
      },
      {
        assignment: 'CH₂',
        mult: 's',
        values: { CDCl3: 36.1, 'DMSO-d6': 36.4 },
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: { CDCl3: 27.5, 'DMSO-d6': 26.8 },
      },
    ]),
  },
  {
    id: 'dipea',
    name: "DIPEA (N,N-Diisopropylethylamine / Hünig's base)",
    formula: 'C8H19N',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH(CH₃)₂',
        mult: 'sept',
        jHz: [6.6],
        protons: 2,
        values: { CDCl3: 3.02, 'DMSO-d6': 2.94, CD3OD: 3.04 },
      },
      {
        assignment: 'NCH₂CH₃',
        mult: 'q',
        jHz: [7.1],
        protons: 2,
        values: { CDCl3: 2.52, 'DMSO-d6': 2.43, CD3OD: 2.55 },
      },
      {
        assignment: 'CH(CH₃)₂ + CH₂CH₃',
        mult: 'd',
        jHz: [6.6],
        protons: 15,
        values: { CDCl3: 1.01, 'DMSO-d6': 0.94, CD3OD: 1.03 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'NCH(CH₃)₂',
        mult: 's',
        values: { CDCl3: 48.4, 'DMSO-d6': 47.7, CD3OD: 49.5 },
      },
      {
        assignment: 'NCH₂CH₃',
        mult: 's',
        values: { CDCl3: 39.1, 'DMSO-d6': 38.5, CD3OD: 40.0 },
      },
      {
        assignment: 'CH(CH₃)₂',
        mult: 's',
        values: { CDCl3: 20.6, 'DMSO-d6': 20.5, CD3OD: 20.6 },
      },
      {
        assignment: 'CH₂CH₃',
        mult: 's',
        values: { CDCl3: 17.1, 'DMSO-d6': 16.9, CD3OD: 16.7 },
      },
    ]),
  },
  {
    id: 'dipea_hcl',
    name: "DIPEA·HCl (Protonated Hünig's base salt)",
    formula: 'C8H20ClN',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH(CH₃)₂',
        mult: 'sept',
        jHz: [6.6],
        protons: 2,
        values: { CDCl3: 3.66, 'DMSO-d6': 3.58, D2O: 3.74 },
      },
      {
        assignment: 'NCH₂CH₃',
        mult: 'q',
        jHz: [7.3],
        protons: 2,
        values: { CDCl3: 3.12, 'DMSO-d6': 3.08, D2O: 3.21 },
      },
      {
        assignment: 'CH(CH₃)₂',
        mult: 'd',
        jHz: [6.6],
        protons: 12,
        values: { CDCl3: 1.44, 'DMSO-d6': 1.27, D2O: 1.35 },
      },
      {
        assignment: 'NCH₂CH₃',
        mult: 't',
        jHz: [7.3],
        protons: 3,
        values: { CDCl3: 1.41, 'DMSO-d6': 1.23, D2O: 1.31 },
      },
      {
        assignment: 'NH⁺',
        mult: 'br s',
        protons: 1,
        values: { 'DMSO-d6': 9.65, CDCl3: 11.10 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'NCH(CH₃)₂',
        mult: 's',
        values: { CDCl3: 54.4, 'DMSO-d6': 53.5, D2O: 55.2 },
      },
      {
        assignment: 'NCH₂CH₃',
        mult: 's',
        values: { CDCl3: 42.5, 'DMSO-d6': 41.7, D2O: 43.3 },
      },
      {
        assignment: 'CH(CH₃)₂',
        mult: 's',
        values: { CDCl3: 18.6, 'DMSO-d6': 17.9, D2O: 18.0 },
      },
      {
        assignment: 'CH₂CH₃',
        mult: 's',
        values: { CDCl3: 12.0, 'DMSO-d6': 11.7, D2O: 11.9 },
      },
    ]),
  },
  {
    id: 'triethylamine_hcl',
    name: 'Triethylamine hydrochloride (Et₃N·HCl / TEA·HCl)',
    formula: 'C6H16ClN',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH₂CH₃',
        mult: 'q',
        jHz: [7.3],
        protons: 6,
        values: { CDCl3: 3.11, 'DMSO-d6': 3.06, CD3OD: 3.20, D2O: 3.19 },
      },
      {
        assignment: 'NCH₂CH₃',
        mult: 't',
        jHz: [7.3],
        protons: 9,
        values: { CDCl3: 1.41, 'DMSO-d6': 1.20, CD3OD: 1.31, D2O: 1.27 },
      },
      {
        assignment: 'NH⁺',
        mult: 'br s',
        protons: 1,
        values: { CDCl3: 11.70, 'DMSO-d6': 10.25 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'NCH₂CH₃',
        mult: 's',
        values: { CDCl3: 46.1, 'DMSO-d6': 45.4, CD3OD: 47.4, D2O: 47.2 },
      },
      {
        assignment: 'NCH₂CH₃',
        mult: 's',
        values: { CDCl3: 8.7, 'DMSO-d6': 8.6, CD3OD: 9.1, D2O: 8.9 },
      },
    ]),
  },
  {
    id: 'diethylamine',
    name: 'Diethylamine (Et₂NH)',
    formula: 'C4H11N',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH₂CH₃',
        mult: 'q',
        jHz: [7.1],
        protons: 4,
        values: { CDCl3: 2.66, 'DMSO-d6': 2.53, D2O: 2.62 },
      },
      {
        assignment: 'NCH₂CH₃',
        mult: 't',
        jHz: [7.1],
        protons: 6,
        values: { CDCl3: 1.11, 'DMSO-d6': 1.00, D2O: 1.07 },
      },
      {
        assignment: 'NH',
        mult: 'br s',
        protons: 1,
        values: { CDCl3: 0.95 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'NCH₂',
        mult: 's',
        values: { CDCl3: 44.1, 'DMSO-d6': 43.7, D2O: 43.5 },
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: { CDCl3: 15.4, 'DMSO-d6': 15.4, D2O: 14.3 },
      },
    ]),
  },
  {
    id: 'morpholine',
    name: 'Morpholine',
    formula: 'C4H9NO',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'OCH₂',
        mult: 't',
        jHz: [4.7],
        protons: 4,
        values: { CDCl3: 3.67, 'DMSO-d6': 3.51, D2O: 3.71 },
      },
      {
        assignment: 'NCH₂',
        mult: 't',
        jHz: [4.7],
        protons: 4,
        values: { CDCl3: 2.85, 'DMSO-d6': 2.66, D2O: 2.81 },
      },
      {
        assignment: 'NH',
        mult: 'br s',
        protons: 1,
        values: { CDCl3: 1.65, 'DMSO-d6': 2.05 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'OCH₂',
        mult: 's',
        values: { CDCl3: 68.1, 'DMSO-d6': 67.6, D2O: 67.5 },
      },
      {
        assignment: 'NCH₂',
        mult: 's',
        values: { CDCl3: 46.7, 'DMSO-d6': 46.2, D2O: 45.4 },
      },
    ]),
  },
  {
    id: 'piperidine',
    name: 'Piperidine',
    formula: 'C5H11N',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH₂(2,6)',
        mult: 't',
        jHz: [5.4],
        protons: 4,
        values: { CDCl3: 2.79, 'DMSO-d6': 2.66, D2O: 2.74 },
      },
      {
        assignment: 'CH₂(3,4,5)',
        mult: 'm',
        protons: 6,
        values: { CDCl3: 1.51, 'DMSO-d6': 1.43, D2O: 1.52 },
      },
      {
        assignment: 'NH',
        mult: 'br s',
        protons: 1,
        values: { CDCl3: 1.40 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'NCH₂(2,6)',
        mult: 's',
        values: { CDCl3: 47.5, 'DMSO-d6': 47.0, D2O: 46.6 },
      },
      {
        assignment: 'CH₂(3,5)',
        mult: 's',
        values: { CDCl3: 27.3, 'DMSO-d6': 26.8, D2O: 26.3 },
      },
      {
        assignment: 'CH₂(4)',
        mult: 's',
        values: { CDCl3: 25.2, 'DMSO-d6': 25.0, D2O: 24.4 },
      },
    ]),
  },
  {
    id: 'dmap',
    name: 'DMAP (4-Dimethylaminopyridine)',
    formula: 'C7H10N2',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'ArH(2,6)',
        mult: 'd',
        jHz: [6.2],
        protons: 2,
        values: { CDCl3: 8.22, 'DMSO-d6': 8.09, CD3OD: 8.05 },
      },
      {
        assignment: 'ArH(3,5)',
        mult: 'd',
        jHz: [6.2],
        protons: 2,
        values: { CDCl3: 6.49, 'DMSO-d6': 6.57, CD3OD: 6.64 },
      },
      {
        assignment: 'N(CH₃)₂',
        mult: 's',
        protons: 6,
        values: { CDCl3: 2.99, 'DMSO-d6': 2.94, CD3OD: 3.02 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'ArC(4)',
        mult: 's',
        values: { CDCl3: 154.2, 'DMSO-d6': 153.9, CD3OD: 156.1 },
      },
      {
        assignment: 'ArCH(2,6)',
        mult: 's',
        values: { CDCl3: 149.8, 'DMSO-d6': 149.4, CD3OD: 149.2 },
      },
      {
        assignment: 'ArCH(3,5)',
        mult: 's',
        values: { CDCl3: 106.6, 'DMSO-d6': 106.7, CD3OD: 107.7 },
      },
      {
        assignment: 'N(CH₃)₂',
        mult: 's',
        values: { CDCl3: 39.0, 'DMSO-d6': 38.6, CD3OD: 39.1 },
      },
    ]),
  },
  {
    id: 'tfa',
    name: 'Trifluoroacetic acid (TFA)',
    formula: 'C2HF3O2',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'COOH (exchangeable, conc. dependent)',
        mult: 'br s',
        protons: 1,
        values: { CDCl3: 11.50, 'DMSO-d6': 13.80 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O (q, ²J_CF = 36–43 Hz)',
        mult: 'q',
        jHz: [40.0],
        values: { CDCl3: 163.0, 'DMSO-d6': 158.9, CD3OD: 161.5, D2O: 163.5 },
      },
      {
        assignment: 'CF₃ (q, ¹J_CF = 285–292 Hz)',
        mult: 'q',
        jHz: [288.0],
        values: { CDCl3: 114.6, 'DMSO-d6': 116.2, CD3OD: 116.8, D2O: 116.6 },
      },
    ]),
  },
  {
    id: 'tsoh',
    name: 'p-Toluenesulfonic acid (TsOH / Tosylate)',
    formula: 'C7H8O3S',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'ArH (ortho to SO₃H)',
        mult: 'd',
        jHz: [8.1],
        protons: 2,
        values: { CDCl3: 7.76, 'DMSO-d6': 7.48, CD3OD: 7.70, D2O: 7.68 },
      },
      {
        assignment: 'ArH (meta)',
        mult: 'd',
        jHz: [8.1],
        protons: 2,
        values: { CDCl3: 7.26, 'DMSO-d6': 7.11, CD3OD: 7.23, D2O: 7.36 },
      },
      {
        assignment: 'ArCH₃',
        mult: 's',
        protons: 3,
        values: { CDCl3: 2.40, 'DMSO-d6': 2.29, CD3OD: 2.36, D2O: 2.39 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'ArC-SO₃',
        mult: 's',
        values: { CDCl3: 140.4, 'DMSO-d6': 145.6, CD3OD: 143.4, D2O: 142.5 },
      },
      {
        assignment: 'ArC-CH₃',
        mult: 's',
        values: { CDCl3: 141.9, 'DMSO-d6': 137.7, CD3OD: 141.6, D2O: 140.2 },
      },
      {
        assignment: 'ArCH (meta)',
        mult: 's',
        values: { CDCl3: 129.4, 'DMSO-d6': 128.1, CD3OD: 129.8, D2O: 129.6 },
      },
      {
        assignment: 'ArCH (ortho)',
        mult: 's',
        values: { CDCl3: 126.1, 'DMSO-d6': 125.5, CD3OD: 126.9, D2O: 125.5 },
      },
      {
        assignment: 'ArCH₃',
        mult: 's',
        values: { CDCl3: 21.5, 'DMSO-d6': 20.8, CD3OD: 21.3, D2O: 20.6 },
      },
    ]),
  },
  {
    id: 'msoh',
    name: 'Methanesulfonic acid / Mesylate (MsOH / MsO⁻)',
    formula: 'CH4O3S',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₃SO₃',
        mult: 's',
        protons: 3,
        values: { CDCl3: 3.09, 'DMSO-d6': 2.36, CD3OD: 2.70, D2O: 2.81 },
      },
      {
        assignment: 'SO₃H',
        mult: 'br s',
        protons: 1,
        values: { CDCl3: 10.95 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'CH₃SO₃',
        mult: 's',
        values: { CDCl3: 39.2, 'DMSO-d6': 39.7, CD3OD: 39.5, D2O: 39.2 },
      },
    ]),
  },
  {
    id: 'tartaric_acid',
    name: "Tartaric acid (Rochelle's salt workup carryover)",
    formula: 'C4H6O6',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH(OH) (2×)',
        mult: 's',
        protons: 2,
        values: { 'DMSO-d6': 4.31, CD3OD: 4.54, D2O: 4.54, 'Acetone-d6': 4.58 },
      },
      {
        assignment: 'OH (2×)',
        mult: 'br s',
        protons: 2,
        values: { 'DMSO-d6': 5.05 },
      },
      {
        assignment: 'COOH (2×)',
        mult: 'br s',
        protons: 2,
        values: { 'DMSO-d6': 12.65 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'COOH (2×)',
        mult: 's',
        values: { 'DMSO-d6': 173.1, CD3OD: 174.9, D2O: 175.6 },
      },
      {
        assignment: 'CH(OH) (2×)',
        mult: 's',
        values: { 'DMSO-d6': 72.1, CD3OD: 73.4, D2O: 72.8 },
      },
    ]),
  },
  {
    id: 'succinimide',
    name: 'Succinimide (NBS bromination byproduct)',
    formula: 'C4H5NO2',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂CH₂',
        mult: 's',
        protons: 4,
        values: { CDCl3: 2.76, 'DMSO-d6': 2.58, CD3OD: 2.69, D2O: 2.76 },
      },
      {
        assignment: 'NH',
        mult: 'br s',
        protons: 1,
        values: { CDCl3: 8.20, 'DMSO-d6': 11.09 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O',
        mult: 's',
        values: { CDCl3: 177.2, 'DMSO-d6': 179.1, CD3OD: 180.4 },
      },
      {
        assignment: 'CH₂CH₂',
        mult: 's',
        values: { CDCl3: 29.6, 'DMSO-d6': 29.6, CD3OD: 30.3 },
      },
    ]),
  },
  {
    id: 'nhs',
    name: 'N-Hydroxysuccinimide (NHS / HOSu)',
    formula: 'C4H5NO3',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'CH₂CH₂',
        mult: 's',
        protons: 4,
        values: { CDCl3: 2.83, 'DMSO-d6': 2.61, CD3OD: 2.71 },
      },
      {
        assignment: 'N-OH',
        mult: 'br s',
        protons: 1,
        values: { 'DMSO-d6': 10.52 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O',
        mult: 's',
        values: { CDCl3: 171.3, 'DMSO-d6': 172.8, CD3OD: 173.9 },
      },
      {
        assignment: 'CH₂CH₂',
        mult: 's',
        values: { CDCl3: 25.5, 'DMSO-d6': 25.4, CD3OD: 26.1 },
      },
    ]),
  },
  {
    id: 'tetramethylurea',
    name: 'Tetramethylurea (TMU — HATU / HBTU coupling byproduct)',
    formula: 'C5H12N2O',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'N(CH₃)₂ (4× CH₃)',
        mult: 's',
        protons: 12,
        values: { CDCl3: 2.81, 'DMSO-d6': 2.69, CD3OD: 2.80 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O',
        mult: 's',
        values: { CDCl3: 165.4, 'DMSO-d6': 164.8, CD3OD: 166.5 },
      },
      {
        assignment: 'N(CH₃)₂',
        mult: 's',
        values: { CDCl3: 38.6, 'DMSO-d6': 38.3, CD3OD: 38.7 },
      },
    ]),
  },
  {
    id: 'dcu',
    name: '1,3-Dicyclohexylurea (DCU — DCC coupling byproduct)',
    formula: 'C13H24N2O',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NH',
        mult: 'd',
        jHz: [7.8],
        protons: 2,
        values: { CDCl3: 4.12, 'DMSO-d6': 5.58 },
      },
      {
        assignment: 'NCH (cyclohexyl C1)',
        mult: 'm',
        protons: 2,
        values: { CDCl3: 3.49, 'DMSO-d6': 3.35 },
      },
      {
        assignment: 'CH₂ (cyclohexyl eq)',
        mult: 'm',
        protons: 4,
        values: { CDCl3: 1.92, 'DMSO-d6': 1.73 },
      },
      {
        assignment: 'CH₂ (cyclohexyl)',
        mult: 'm',
        protons: 4,
        values: { CDCl3: 1.69, 'DMSO-d6': 1.62 },
      },
      {
        assignment: 'CH₂ (cyclohexyl)',
        mult: 'm',
        protons: 6,
        values: { CDCl3: 1.34, 'DMSO-d6': 1.24 },
      },
      {
        assignment: 'CH₂ (cyclohexyl ax)',
        mult: 'm',
        protons: 6,
        values: { CDCl3: 1.12, 'DMSO-d6': 1.09 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O',
        mult: 's',
        values: { CDCl3: 156.7, 'DMSO-d6': 156.7 },
      },
      {
        assignment: 'NCH',
        mult: 's',
        values: { CDCl3: 49.0, 'DMSO-d6': 47.5 },
      },
      {
        assignment: 'CH₂(2,6)',
        mult: 's',
        values: { CDCl3: 33.9, 'DMSO-d6': 33.4 },
      },
      {
        assignment: 'CH₂(4)',
        mult: 's',
        values: { CDCl3: 25.7, 'DMSO-d6': 25.4 },
      },
      {
        assignment: 'CH₂(3,5)',
        mult: 's',
        values: { CDCl3: 25.0, 'DMSO-d6': 24.5 },
      },
    ]),
  },
  {
    id: 'edu_urea',
    name: 'EDU (1-Ethyl-3-(3-dimethylaminopropyl)urea — EDC byproduct)',
    formula: 'C8H19N3O',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NHCH₂',
        mult: 'q',
        jHz: [6.5],
        protons: 4,
        values: { CDCl3: 3.20, 'DMSO-d6': 2.98 },
      },
      {
        assignment: 'CH₂N(CH₃)₂',
        mult: 't',
        jHz: [6.7],
        protons: 2,
        values: { CDCl3: 2.38, 'DMSO-d6': 2.18 },
      },
      {
        assignment: 'N(CH₃)₂',
        mult: 's',
        protons: 6,
        values: { CDCl3: 2.23, 'DMSO-d6': 2.10 },
      },
      {
        assignment: 'CH₂CH₂CH₂',
        mult: 'p',
        jHz: [6.7],
        protons: 2,
        values: { CDCl3: 1.65, 'DMSO-d6': 1.47 },
      },
      {
        assignment: 'NHCH₂CH₃',
        mult: 't',
        jHz: [7.2],
        protons: 3,
        values: { CDCl3: 1.12, 'DMSO-d6': 0.98 },
      },
      {
        assignment: 'NH (2×)',
        mult: 'br s',
        protons: 2,
        values: { 'DMSO-d6': 5.82 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O',
        mult: 's',
        values: { CDCl3: 158.9, 'DMSO-d6': 158.1 },
      },
      {
        assignment: 'CH₂N(CH₃)₂',
        mult: 's',
        values: { CDCl3: 57.9, 'DMSO-d6': 57.1 },
      },
      {
        assignment: 'N(CH₃)₂',
        mult: 's',
        values: { CDCl3: 45.4, 'DMSO-d6': 45.2 },
      },
      {
        assignment: 'NHCH₂CH₂',
        mult: 's',
        values: { CDCl3: 39.7, 'DMSO-d6': 37.6 },
      },
      {
        assignment: 'NHCH₂CH₃',
        mult: 's',
        values: { CDCl3: 35.2, 'DMSO-d6': 34.1 },
      },
      {
        assignment: 'CH₂CH₂CH₂',
        mult: 's',
        values: { CDCl3: 27.6, 'DMSO-d6': 28.0 },
      },
      {
        assignment: 'CH₂CH₃',
        mult: 's',
        values: { CDCl3: 15.6, 'DMSO-d6': 15.7 },
      },
    ]),
  },
  {
    id: 'tppo',
    name: 'Triphenylphosphine oxide (TPPO / Ph₃P=O)',
    formula: 'C18H15OP',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'ArH (ortho, 6H)',
        mult: 'm',
        protons: 6,
        values: { CDCl3: 7.67, 'DMSO-d6': 7.64 },
      },
      {
        assignment: 'ArH (para, 3H)',
        mult: 'm',
        protons: 3,
        values: { CDCl3: 7.54, 'DMSO-d6': 7.60 },
      },
      {
        assignment: 'ArH (meta, 6H)',
        mult: 'm',
        protons: 6,
        values: { CDCl3: 7.46, 'DMSO-d6': 7.55 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'ArC (ipso, d, ¹J_CP = 104 Hz)',
        mult: 'd',
        jHz: [104.0],
        values: { CDCl3: 132.6, 'DMSO-d6': 132.7 },
      },
      {
        assignment: 'ArCH (ortho)',
        mult: 's',
        values: { CDCl3: 132.1, 'DMSO-d6': 131.6 },
      },
      {
        assignment: 'ArCH (para)',
        mult: 's',
        values: { CDCl3: 131.9, 'DMSO-d6': 132.1 },
      },
      {
        assignment: 'ArCH (meta)',
        mult: 's',
        values: { CDCl3: 128.5, 'DMSO-d6': 128.8 },
      },
    ]),
  },
  {
    id: 'boc_anhydride',
    name: 'Boc₂O (Di-tert-butyl dicarbonate)',
    formula: 'C10H18O5',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'C(CH₃)₃ (18H)',
        mult: 's',
        protons: 18,
        values: { CDCl3: 1.53, 'DMSO-d6': 1.46 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C=O',
        mult: 's',
        values: { CDCl3: 146.9, 'DMSO-d6': 146.3 },
      },
      {
        assignment: 'OC(CH₃)₃',
        mult: 's',
        values: { CDCl3: 83.2, 'DMSO-d6': 82.8 },
      },
      {
        assignment: 'C(CH₃)₃',
        mult: 's',
        values: { CDCl3: 27.5, 'DMSO-d6': 27.1 },
      },
    ]),
  },
  {
    id: 'tbaf_tba',
    name: 'Tetrabutylammonium salt (n-Bu₄N⁺ — TBAF / TBAB carryover)',
    formula: 'C16H36N+',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'NCH₂',
        mult: 'm',
        protons: 8,
        values: { CDCl3: 3.30, 'DMSO-d6': 3.16, D2O: 3.18 },
      },
      {
        assignment: 'NCH₂CH₂',
        mult: 'm',
        protons: 8,
        values: { CDCl3: 1.65, 'DMSO-d6': 1.57, D2O: 1.64 },
      },
      {
        assignment: 'CH₂CH₃',
        mult: 'sext',
        jHz: [7.3],
        protons: 8,
        values: { CDCl3: 1.44, 'DMSO-d6': 1.31, D2O: 1.35 },
      },
      {
        assignment: 'CH₃',
        mult: 't',
        jHz: [7.3],
        protons: 12,
        values: { CDCl3: 1.00, 'DMSO-d6': 0.93, D2O: 0.94 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'NCH₂',
        mult: 's',
        values: { CDCl3: 58.8, 'DMSO-d6': 57.5, D2O: 58.1 },
      },
      {
        assignment: 'NCH₂CH₂',
        mult: 's',
        values: { CDCl3: 24.1, 'DMSO-d6': 23.1, D2O: 23.3 },
      },
      {
        assignment: 'CH₂CH₃',
        mult: 's',
        values: { CDCl3: 19.7, 'DMSO-d6': 19.2, D2O: 19.3 },
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: { CDCl3: 13.7, 'DMSO-d6': 13.5, D2O: 13.1 },
      },
    ]),
  },
  {
    id: 'pinacol',
    name: 'Pinacol (B₂pin₂ / Suzuki-Miyaura byproduct)',
    formula: 'C6H14O2',
    category: 'Common Lab Chemical / Workup',
    source: 'Standard Lab Reference',
    shifts1H: buildSolventSignals([
      {
        assignment: 'C(CH₃)₂ (4× CH₃)',
        mult: 's',
        protons: 12,
        values: { CDCl3: 1.24, 'DMSO-d6': 1.05, CD3OD: 1.18 },
      },
      {
        assignment: 'OH (2×)',
        mult: 'br s',
        protons: 2,
        values: { CDCl3: 2.15, 'DMSO-d6': 3.99 },
      },
    ]),
    shifts13C: buildSolventSignals([
      {
        assignment: 'C-OH',
        mult: 's',
        values: { CDCl3: 75.1, 'DMSO-d6': 73.7, CD3OD: 75.7 },
      },
      {
        assignment: 'CH₃',
        mult: 's',
        values: { CDCl3: 25.0, 'DMSO-d6': 25.1, CD3OD: 25.2 },
      },
    ]),
  },
];

export interface NmrSignalMatch {
  queriedPeak: number;
  queriedIdx: number;
  signal: NmrSignalEntry;
  deltaPpm: number; // queriedPeak - signal.shift
  absDelta: number;
}

export interface NmrCompoundMatchResult {
  compound: NmrImpurityCompound;
  allSignals: NmrSignalEntry[];
  matchedSignals: NmrSignalMatch[];
  unmatchedSignals: NmrSignalEntry[];
  matchedQueryIndices: number[];
  bestAbsDelta: number;
  isResidualSolventPeak?: boolean;
}

export function normalizeMultiplicityBucket(mult: string): string {
  const m = mult.trim().toLowerCase();
  if (m === 's' || m === 'br s') return 's';
  if (m.startsWith('d')) return 'd'; // d, dd, dt
  if (m.startsWith('t')) return 't'; // t, td
  if (m.startsWith('q')) return 'q'; // q, qd
  if (m === 'sept' || m === 'nonet' || m === 'p' || m === 'm' || m === 'sext') return 'm';
  return 'm';
}

export function matchMultiplicityFilter(signalMult: string, filter: string): boolean {
  if (!filter || filter === 'ALL') return true;
  const bucket = normalizeMultiplicityBucket(signalMult);
  return bucket === filter.toLowerCase();
}

export function parseNmrPeakQueries(primary: string, extra: string[]): number[] {
  const rawList = [primary, ...(extra || [])];
  const out: number[] = [];
  for (const item of rawList) {
    if (!item) continue;
    const tokens = item.split(/[;\s,/]+/);
    for (const tok of tokens) {
      const clean = tok.replace(/,/g, '.').trim();
      if (!clean) continue;
      const num = Number.parseFloat(clean);
      if (Number.isFinite(num) && num >= -20 && num <= 250) {
        if (!out.some((x) => Math.abs(x - num) < 1e-4)) {
          out.push(num);
        }
      }
    }
  }
  return out.slice(0, 6);
}

export function searchNmrImpurities(
  solvent: NmrSolventId,
  nucleus: NmrNucleus,
  queriedPeaks: number[],
  tolerance: number,
  multFilter: string,
  includeLabChemicals: boolean = true
): NmrCompoundMatchResult[] {
  if (queriedPeaks.length === 0) return [];

  const results: NmrCompoundMatchResult[] = [];
  const solvMeta = DEUTERATED_SOLVENTS.find((s) => s.id === solvent);

  // Also check if the queried peak matches the deuterated solvent residual peak itself!
  if (solvMeta) {
    const residualEntries: NmrSignalEntry[] =
      nucleus === '1H'
        ? solvMeta.residual1H.map((r) => ({
            assignment: r.label,
            mult: r.mult,
            jHz: r.jHz ? [r.jHz] : undefined,
            protons: r.protons ?? 1,
            shift: r.shift,
          }))
        : solvMeta.residual13C.map((r) => ({
            assignment: r.label,
            mult: r.mult,
            jHz: r.jHz ? [r.jHz] : undefined,
            shift: r.shift,
          }));

    if (residualEntries.length > 0) {
      const matchedSignals: NmrSignalMatch[] = [];
      const matchedQueryIndices = new Set<number>();

      for (const sig of residualEntries) {
        if (nucleus === '1H' && !matchMultiplicityFilter(sig.mult, multFilter)) continue;
        for (let qIdx = 0; qIdx < queriedPeaks.length; qIdx++) {
          const q = queriedPeaks[qIdx];
          const delta = q - sig.shift;
          const absDelta = Math.abs(delta);
          if (absDelta <= tolerance) {
            matchedSignals.push({
              queriedPeak: q,
              queriedIdx: qIdx,
              signal: sig,
              deltaPpm: delta,
              absDelta,
            });
            matchedQueryIndices.add(qIdx);
          }
        }
      }

      if (matchedSignals.length > 0) {
        const matchedSet = new Set(matchedSignals.map((m) => m.signal));
        results.push({
          compound: {
            id: `residual_${solvent}`,
            name: `${solvMeta.label} Residual Solvent Peak`,
            formula: solvMeta.formulaLabel,
            category: 'Residual Solvent / Water',
            source: 'Both',
            shifts1H: { [solvent]: residualEntries },
            shifts13C: { [solvent]: residualEntries },
          },
          allSignals: residualEntries,
          matchedSignals,
          unmatchedSignals: residualEntries.filter((s) => !matchedSet.has(s)),
          matchedQueryIndices: Array.from(matchedQueryIndices),
          bestAbsDelta: Math.min(...matchedSignals.map((m) => m.absDelta)),
          isResidualSolventPeak: true,
        });
      }
    }
  }

  for (const comp of NMR_IMPURITY_DATABASE) {
    if (!includeLabChemicals && comp.category === 'Common Lab Chemical / Workup') {
      continue;
    }
    const signals = nucleus === '1H' ? comp.shifts1H[solvent] : comp.shifts13C[solvent];
    if (!signals || signals.length === 0) continue;

    const matchedSignals: NmrSignalMatch[] = [];
    const matchedQueryIndices = new Set<number>();

    for (const sig of signals) {
      if (nucleus === '1H' && !matchMultiplicityFilter(sig.mult, multFilter)) continue;

      for (let qIdx = 0; qIdx < queriedPeaks.length; qIdx++) {
        const q = queriedPeaks[qIdx];
        // Check either exact center shift or multiplet range if shiftMax is defined
        let delta = q - sig.shift;
        let absDelta = Math.abs(delta);

        if (sig.shiftMax !== undefined) {
          const halfSpan = Math.abs(sig.shiftMax - sig.shift);
          const low = sig.shift - halfSpan;
          const high = sig.shift + halfSpan;
          if (q >= low - tolerance && q <= high + tolerance) {
            if (q >= low && q <= high) {
              absDelta = 0;
              delta = 0;
            } else if (q < low) {
              delta = q - low;
              absDelta = Math.abs(delta);
            } else {
              delta = q - high;
              absDelta = Math.abs(delta);
            }
          }
        }

        if (absDelta <= tolerance) {
          matchedSignals.push({
            queriedPeak: q,
            queriedIdx: qIdx,
            signal: sig,
            deltaPpm: delta,
            absDelta,
          });
          matchedQueryIndices.add(qIdx);
        }
      }
    }

    if (matchedSignals.length > 0) {
      const matchedSet = new Set(matchedSignals.map((m) => m.signal));
      results.push({
        compound: comp,
        allSignals: signals,
        matchedSignals,
        unmatchedSignals: signals.filter((s) => !matchedSet.has(s)),
        matchedQueryIndices: Array.from(matchedQueryIndices),
        bestAbsDelta: Math.min(...matchedSignals.map((m) => m.absDelta)),
      });
    }
  }

  // Sort by: (1) number of distinct queried peaks matched descending, (2) bestAbsDelta ascending
  results.sort((a, b) => {
    if (b.matchedQueryIndices.length !== a.matchedQueryIndices.length) {
      return b.matchedQueryIndices.length - a.matchedQueryIndices.length;
    }
    return a.bestAbsDelta - b.bestAbsDelta;
  });

  return results;
}

export interface MultipletStick {
  ppm: number;
  height: number;
}

/**
 * Generates realistic first-order Pascal multiplet stick components for a signal at a virtual spectrometer frequency.
 * Default 400 MHz for 1H (so 7 Hz = 0.0175 ppm) and 100 MHz for 13C.
 */
export function generateMultipletSticks(
  sig: NmrSignalEntry,
  nucleus: NmrNucleus,
  freqMhz = nucleus === '1H' ? 400 : 100
): Array<{ ppm: number; intensity: number }> {
  const center = sig.shift;
  const baseArea = nucleus === '1H' ? Math.max(1, sig.protons ?? 1) : 1;
  const jHz = sig.jHz && sig.jHz.length > 0 ? sig.jHz[0] : 7.0;
  const dPpm = jHz / freqMhz;
  const m = sig.mult.trim().toLowerCase();

  let ratios: number[] = [1];
  if (m === 's' || m === 'br s') {
    ratios = [1];
  } else if (m === 'd') {
    ratios = [1, 1];
  } else if (m === 't') {
    ratios = [1, 2, 1];
  } else if (m === 'q') {
    ratios = [1, 3, 3, 1];
  } else if (m === 'p' || m === 'quint') {
    ratios = [1, 4, 6, 4, 1];
  } else if (m === 'sept') {
    ratios = [1, 6, 15, 20, 15, 6, 1];
  } else if (m === 'nonet') {
    ratios = [1, 8, 28, 56, 70, 56, 28, 8, 1];
  } else if (m === 'dd' || m === 'td') {
    ratios = [1, 1, 1, 1];
  } else {
    // Multiplet 'm' -> 5-line cluster
    ratios = [0.35, 0.75, 1.0, 0.75, 0.35];
  }

  const sumRatio = ratios.reduce((a, b) => a + b, 0);
  const n = ratios.length;
  const sticks: Array<{ ppm: number; intensity: number }> = [];

  for (let i = 0; i < n; i++) {
    const offsetSteps = i - (n - 1) / 2;
    const ppm = center + offsetSteps * dPpm;
    // Normalize so a 3H singlet is 3x tall, while a 3H triplet has integrated area 3 (middle peak ~1.5)
    const intensity = baseArea * (ratios[i] / Math.pow(sumRatio, 0.65));
    sticks.push({ ppm, intensity });
  }

  return sticks;
}
