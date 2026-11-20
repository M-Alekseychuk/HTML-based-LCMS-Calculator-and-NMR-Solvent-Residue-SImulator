export interface TlcStainEntry {
  id: string;
  name: string;
  groups: string[]; // Functional group tags for filtering
  selectivity: string;
  spotAppearance: string;
  heating: 'None' | 'Gentle heat' | 'Strong heat / char';
  recipe: string;
  notes: string;
}

export const TLC_STAINS: TlcStainEntry[] = [
  {
    id: 'uv254',
    name: 'UV Lamp (254 nm / 365 nm)',
    groups: ['General / Universal', 'Aromatic / Conjugated'],
    selectivity: 'Aromatic rings, heterocycles, α,β-unsaturated carbonyls, dienes',
    spotAppearance: 'Dark quenching purple spot on green F254 silica (or bright fluorescence at 365 nm)',
    heating: 'None',
    recipe: 'Non-destructive; use silica 60 F254 plates.',
    notes: 'Always mark UV-active spots with pencil before dipping in destructive stains.',
  },
  {
    id: 'kmno4',
    name: 'Potassium Permanganate (KMnO₄)',
    groups: ['General / Universal', 'Alkenes / Alkynes', 'Alcohols / Phenols', 'Aldehydes / Ketones'],
    selectivity: 'Alkenes, alkynes, alcohols, aldehydes, amines, sulfides, oxidizable groups',
    spotAppearance: 'Bright yellow spot on purple/pink background',
    heating: 'Gentle heat',
    recipe: '1.5 g KMnO₄ + 10 g K₂CO₃ + 1.25 mL 10% NaOH in 200 mL H₂O.',
    notes: 'Most universal bench stain. Alkenes/alkynes often appear immediately at rt; alcohols/esters appear on gentle warming.',
  },
  {
    id: 'ninhydrin',
    name: 'Ninhydrin',
    groups: ['Amines / Boc-Amines'],
    selectivity: 'Primary & secondary amines, amino acids, Boc-protected amines (with strong heat)',
    spotAppearance: 'Purple/violet (1° amine, Ruhemann’s purple), yellow/orange (2° amines, proline)',
    heating: 'Strong heat / char',
    recipe: '1.5 g ninhydrin in 100 mL n-BuOH (or EtOH) + 3 mL AcOH.',
    notes: 'Pro-tip: Boc-amines deprotect thermally on the hot plate/heat gun and stain brightly with ninhydrin!',
  },
  {
    id: 'cam',
    name: 'CAM (Cerium Ammonium Molybdate / Hanessian’s)',
    groups: ['General / Universal', 'Alcohols / Phenols', 'Carbohydrates / Polyols'],
    selectivity: 'Broad-spectrum: alcohols, esters, ethers, lactones, sugars, Boc/Cbz derivatives',
    spotAppearance: 'Dark blue/black spots on pale yellow-white background',
    heating: 'Strong heat / char',
    recipe: '0.5 g Ce(NH₄)₂(NO₃)₆ + 24 g (NH₄)₆Mo₇O₂₄·4H₂O in 500 mL H₂O + 28 mL conc. H₂SO₄.',
    notes: 'Extremely sensitive general stain (~10× more sensitive than PMA) with clean dark-blue contrast.',
  },
  {
    id: 'vanillin',
    name: 'Vanillin',
    groups: ['Alcohols / Phenols', 'Aldehydes / Ketones', 'Alkenes / Alkynes'],
    selectivity: 'Alcohols, phenols, ketones, terpenoids, natural products, heterocycles',
    spotAppearance: 'Characteristic colors (pink, blue, green, purple, orange depending on functional group)',
    heating: 'Strong heat / char',
    recipe: '15 g vanillin in 250 mL EtOH + 2.5 mL conc. H₂SO₄ (keep cold/dark).',
    notes: 'Color differences often distinguish closely running product vs byproduct spots.',
  },
  {
    id: 'anisaldehyde',
    name: 'p-Anisaldehyde',
    groups: ['Alcohols / Phenols', 'Aldehydes / Ketones', 'Carbohydrates / Polyols', 'Alkenes / Alkynes'],
    selectivity: 'Nucleophiles, alcohols, phenols, sugars, terpenes, aldehydes/ketones',
    spotAppearance: 'Vibrant pink, blue, violet, green, or grey spots',
    heating: 'Strong heat / char',
    recipe: '3.7 mL p-anisaldehyde in 135 mL EtOH + 5 mL conc. H₂SO₄ + 1.5 mL AcOH (store at 4 °C).',
    notes: 'Classic stain for natural product / carbohydrate chemistry; colors help track diastereomers.',
  },
  {
    id: 'pma',
    name: 'Phosphomolybdic Acid (PMA)',
    groups: ['General / Universal', 'Alcohols / Phenols', 'Alkenes / Alkynes'],
    selectivity: 'Alcohols, alkenes, steroids, lipids, esters, many low-UV organics',
    spotAppearance: 'Dark blue/green spots on yellow-green background',
    heating: 'Strong heat / char',
    recipe: '10 g phosphomolybdic acid in 100 mL EtOH.',
    notes: 'Very stable shelf life compared to vanillin/anisaldehyde.',
  },
  {
    id: 'dnp',
    name: '2,4-Dinitrophenylhydrazine (2,4-DNP)',
    groups: ['Aldehydes / Ketones'],
    selectivity: 'Aldehydes and ketones selectively (hydrazine condensation)',
    spotAppearance: 'Deep orange/red (conjugated) or yellow (aliphatic) spots',
    heating: 'Gentle heat',
    recipe: '12 g 2,4-DNP + 60 mL conc. H₂SO₄ + 80 mL H₂O in 200 mL EtOH.',
    notes: 'Appears rapidly at rt for aldehydes; gentle heating may help hindered ketones.',
  },
  {
    id: 'bcg',
    name: 'Bromocresol Green (BCG)',
    groups: ['Carboxylic Acids'],
    selectivity: 'Carboxylic acids and acidic phenols (pKa < ~5)',
    spotAppearance: 'Bright yellow spot on blue-green background',
    heating: 'None',
    recipe: '0.04 g bromocresol green in 100 mL EtOH; add 0.1 M NaOH dropwise until solution just turns blue.',
    notes: 'Make sure TLC plate is thoroughly dried of AcOH before dipping!',
  },
  {
    id: 'iodine',
    name: 'Iodine (I₂) Chamber',
    groups: ['General / Universal', 'Amines / Boc-Amines', 'Alkenes / Alkynes', 'Aromatic / Conjugated'],
    selectivity: 'Unsaturated compounds, aromatics, amines, heterocycles (reversible)',
    spotAppearance: 'Brown/amber spots on white silica',
    heating: 'None',
    recipe: 'Wide-mouth jar with I₂ crystals mixed in silica gel.',
    notes: 'Semi-non-destructive (iodine sublimes away after removing plate), though reactive alkenes can iodinate.',
  },
];

export interface AzeotropeEntry {
  solvent: string;
  formula: string;
  pureBpC: number;
  azeotropeBpC: number;
  waterPctWt: number;
  phases: 'Heterogeneous (2-phase)' | 'Homogeneous (1-phase)';
  note: string;
}

export const WATER_AZEOTROPES: AzeotropeEntry[] = [
  {
    solvent: 'Toluene',
    formula: 'C7H8',
    pureBpC: 110.6,
    azeotropeBpC: 84.1,
    waterPctWt: 20.2,
    phases: 'Heterogeneous (2-phase)',
    note: 'Gold standard for Dean-Stark & rotavap drying (separates on condensation).',
  },
  {
    solvent: 'Benzene',
    formula: 'C6H6',
    pureBpC: 80.1,
    azeotropeBpC: 69.3,
    waterPctWt: 8.8,
    phases: 'Heterogeneous (2-phase)',
    note: 'Low bp; avoid for routine use due to toxicity (prefer toluene or cyclohexane).',
  },
  {
    solvent: 'Cyclohexane',
    formula: 'C6H12',
    pureBpC: 80.7,
    azeotropeBpC: 69.5,
    waterPctWt: 8.4,
    phases: 'Heterogeneous (2-phase)',
    note: 'Non-toxic alternative to benzene for Dean-Stark water removal.',
  },
  {
    solvent: 'Acetonitrile (MeCN)',
    formula: 'CH3CN',
    pureBpC: 81.6,
    azeotropeBpC: 76.5,
    waterPctWt: 16.3,
    phases: 'Homogeneous (1-phase)',
    note: 'Great for stripping residual water from polar compounds / HPLC fractions.',
  },
  {
    solvent: 'Ethyl Acetate (EtOAc)',
    formula: 'C4H8O2',
    pureBpC: 77.1,
    azeotropeBpC: 70.4,
    waterPctWt: 8.5,
    phases: 'Heterogeneous (2-phase)',
    note: 'Removes moderate water easily during rotavap workup.',
  },
  {
    solvent: 'Ethanol (EtOH)',
    formula: 'C2H5OH',
    pureBpC: 78.3,
    azeotropeBpC: 78.2,
    waterPctWt: 4.4,
    phases: 'Homogeneous (1-phase)',
    note: 'Carries small amounts of water; ternary EtOH/benzene/H₂O removes more.',
  },
  {
    solvent: 'Isopropanol (i-PrOH)',
    formula: 'C3H8O',
    pureBpC: 82.3,
    azeotropeBpC: 80.3,
    waterPctWt: 12.6,
    phases: 'Homogeneous (1-phase)',
    note: 'High water-carrying capacity (12.6 wt%); helpful for drying alcohols/amines.',
  },
  {
    solvent: 'THF',
    formula: 'C4H8O',
    pureBpC: 66.0,
    azeotropeBpC: 63.4,
    waterPctWt: 5.3,
    phases: 'Homogeneous (1-phase)',
    note: 'Cannot dry wet THF by simple distillation alone; requires Na/benzophenone or molecular sieves.',
  },
  {
    solvent: 'Chloroform (CHCl₃)',
    formula: 'CHCl3',
    pureBpC: 61.2,
    azeotropeBpC: 56.1,
    waterPctWt: 2.8,
    phases: 'Heterogeneous (2-phase)',
    note: 'Low water capacity; dry over MgSO₄/Na₂SO₄ first.',
  },
  {
    solvent: 'Dichloromethane (DCM)',
    formula: 'CH2Cl2',
    pureBpC: 39.6,
    azeotropeBpC: 38.8,
    waterPctWt: 1.5,
    phases: 'Heterogeneous (2-phase)',
    note: 'Very small azeotropic water capacity.',
  },
];

export interface CoolingBathEntry {
  composition: string;
  tempC: number;
  notes: string;
}

export const COOLING_BATHS: CoolingBathEntry[] = [
  { composition: 'Ice / Water', tempC: 0, notes: 'Standard 0 °C bath; keep crushed ice submerged.' },
  { composition: 'Ice / NaCl (3:1 w/w)', tempC: -20, notes: 'Classic salt-ice slush for −15 to −20 °C.' },
  { composition: 'Ice / CaCl₂·6H₂O (1:1.4 w/w)', tempC: -40, notes: 'Achieves sub-zero without dry ice (brief hold).' },
  { composition: 'Dry Ice / Acetonitrile', tempC: -41, notes: 'Steady −41 °C slush; clean, non-flammable.' },
  { composition: 'Dry Ice / Chloroform', tempC: -61, notes: 'Use only in well-ventilated fume hood.' },
  { composition: 'Dry Ice / Isopropanol', tempC: -77, notes: 'Less foaming than acetone; slightly higher viscosity.' },
  { composition: 'Dry Ice / Acetone', tempC: -78, notes: 'Standard −78 °C bath (add dry ice slowly to avoid foaming).' },
  { composition: 'Liquid N₂ / Ethyl Acetate', tempC: -84, notes: 'Stir LN₂ into EtOAc to form thick slush.' },
  { composition: 'Liquid N₂ / Hexanes (or Heptane)', tempC: -94, notes: 'Useful for −90 to −95 °C lithiations.' },
  { composition: 'Liquid N₂ / Methanol', tempC: -98, notes: 'Classic −98 °C slush for rapid halogen–lithium exchange.' },
  { composition: 'Liquid N₂ / Pentane', tempC: -131, notes: 'Flammable; keep oxygen condensed out!' },
  { composition: 'Liquid Nitrogen (LN₂)', tempC: -196, notes: 'Cryogenic; beware O₂ condensation in traps.' },
];

export interface PkaEntry {
  species: string;
  conjugateForm: string;
  role: 'Acid' | 'Base (conj. acid)' | 'Hydride / Organometallic';
  pkaWater: string;
  pkaDmso: string;
  notes: string;
}

export const PKA_REFERENCE: PkaEntry[] = [
  { species: 'HCl', conjugateForm: 'HCl / Cl⁻', role: 'Acid', pkaWater: '−6.3', pkaDmso: '1.8', notes: 'Strong mineral acid (4 M in dioxane or aq.).' },
  { species: 'p-TsOH', conjugateForm: 'TsOH / TsO⁻', role: 'Acid', pkaWater: '−2.8', pkaDmso: '0.9', notes: 'Organic-soluble strong acid catalyst.' },
  { species: 'TFA (CF₃COOH)', conjugateForm: 'TFA / TFA⁻', role: 'Acid', pkaWater: '0.2', pkaDmso: '3.4', notes: 'Volatile; standard for Boc/t-Bu cleavage.' },
  { species: 'Citric acid (pKa₁ / 2 / 3)', conjugateForm: 'H₃Cit / H₂Cit⁻', role: 'Acid', pkaWater: '3.1 / 4.8 / 6.4', pkaDmso: '—', notes: 'Mild aq. workup acid; removes amine salts cleanly.' },
  { species: 'Formic acid (HCOOH)', conjugateForm: 'HCOOH / HCOO⁻', role: 'Acid', pkaWater: '3.75', pkaDmso: '—', notes: 'Volatile; standard LC-MS modifier (0.1%).' },
  { species: 'Acetic acid (AcOH)', conjugateForm: 'AcOH / AcO⁻', role: 'Acid', pkaWater: '4.76', pkaDmso: '12.3', notes: 'Note ~7.5 unit jump in aprotic DMSO.' },
  { species: 'Pyridine', conjugateForm: 'PyH⁺ / Py', role: 'Base (conj. acid)', pkaWater: '5.2', pkaDmso: '3.4', notes: 'Mild nucleophilic/acyl-transfer base.' },
  { species: 'Imidazole', conjugateForm: 'ImH⁺ / Im', role: 'Base (conj. acid)', pkaWater: '7.0', pkaDmso: '—', notes: 'Standard catalyst for TBS/TBDPS silylations.' },
  { species: 'NH₄Cl / NH₃ (aq.)', conjugateForm: 'NH₄⁺ / NH₃', role: 'Base (conj. acid)', pkaWater: '9.25', pkaDmso: '10.5', notes: 'Sat. aq. NH₄Cl (~pH 5) quenches basic reactions gently.' },
  { species: 'DMAP', conjugateForm: 'DMAPH⁺ / DMAP', role: 'Base (conj. acid)', pkaWater: '9.6', pkaDmso: '—', notes: 'Super-nucleophilic acylation / Boc catalyst.' },
  { species: 'NaHCO₃ / CO₃²⁻', conjugateForm: 'HCO₃⁻ / CO₃²⁻', role: 'Base (conj. acid)', pkaWater: '10.3', pkaDmso: '—', notes: 'K₂CO₃/Cs₂CO₃ are stronger in polar aprotic solvents (DMF/MeCN).' },
  { species: 'Triethylamine (Et₃N)', conjugateForm: 'Et₃NH⁺ / Et₃N', role: 'Base (conj. acid)', pkaWater: '10.75', pkaDmso: '9.0', notes: 'bp 89 °C; easy to evaporate.' },
  { species: 'DIPEA (Hünig’s base)', conjugateForm: 'DIPEAH⁺ / DIPEA', role: 'Base (conj. acid)', pkaWater: '10.75', pkaDmso: '—', notes: 'Non-nucleophilic hindered amine; standard for amide couplings.' },
  { species: 'DBU', conjugateForm: 'DBUH⁺ / DBU', role: 'Base (conj. acid)', pkaWater: '13.5', pkaDmso: '13.9', notes: 'Strong non-nucleophilic amidine base (eliminations, Fmoc).' },
  { species: 'KOtBu (t-BuOH)', conjugateForm: 't-BuOH / t-BuO⁻', role: 'Base (conj. acid)', pkaWater: '17', pkaDmso: '32.2', notes: 'Much stronger in DMSO/THF than in protic media.' },
  { species: 'LiHMDS (HN(SiMe₃)₂)', conjugateForm: 'HMDS / HMDS⁻', role: 'Hydride / Organometallic', pkaWater: '~26', pkaDmso: '25.8', notes: 'Hindered non-nucleophilic enolate base (THF, −78 °C).' },
  { species: 'LDA (i-Pr₂NH)', conjugateForm: 'i-Pr₂NH / i-Pr₂N⁻', role: 'Hydride / Organometallic', pkaWater: '~36', pkaDmso: '~36', notes: 'Kinetic enolate / directed ortho-metalation base.' },
  { species: 'n-BuLi (butane)', conjugateForm: 'C₄H₁₀ / C₄H₉⁻', role: 'Hydride / Organometallic', pkaWater: '~50', pkaDmso: '~50', notes: 'Halogen–lithium exchange, super-strong deprotonation.' },
];

export interface DryingAgentEntry {
  reagent: string;
  capacity: string;
  speed: string;
  acidBase: 'Neutral' | 'Slightly acidic' | 'Basic';
  notes: string;
}

export const DRYING_AGENTS: DryingAgentEntry[] = [
  {
    reagent: 'MgSO₄ (anhydrous)',
    capacity: 'High (up to 7 H₂O)',
    speed: 'Very fast',
    acidBase: 'Slightly acidic',
    notes: 'Fastest general drying agent; avoid with acid-sensitive ketals/epoxides/silyl ethers if sitting long.',
  },
  {
    reagent: 'Na₂SO₄ (anhydrous)',
    capacity: 'High (up to 10 H₂O)',
    speed: 'Moderate',
    acidBase: 'Neutral',
    notes: 'Neutral & non-clumping (easy to decant/filter); great for acid-sensitive compounds.',
  },
  {
    reagent: 'K₂CO₃ (anhydrous)',
    capacity: 'Moderate (1.5 H₂O)',
    speed: 'Moderate',
    acidBase: 'Basic',
    notes: 'Ideal for drying amines, basic heterocycles, and acid-sensitive esters/acetals.',
  },
  {
    reagent: '3Å / 4Å Molecular Sieves',
    capacity: 'Very high (~20 wt%)',
    speed: 'Slow (hours)',
    acidBase: 'Neutral',
    notes: '3Å for MeOH/EtOH/MeCN; 4Å for DCM/THF/DMF/toluene. Activate at 200–300 °C under vacuum.',
  },
  {
    reagent: 'CaCl₂ (anhydrous)',
    capacity: 'High (6 H₂O)',
    speed: 'Fast',
    acidBase: 'Neutral',
    notes: 'Inexpensive; DO NOT use with alcohols, phenols, amines, or amides (forms complexes).',
  },
];
