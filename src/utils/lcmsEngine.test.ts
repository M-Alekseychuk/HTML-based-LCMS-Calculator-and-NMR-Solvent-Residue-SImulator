import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXCEL_ADDUCT_RULES,
  EXTENDED_ADDUCT_RULES,
  computeExpectedNeutralMass,
  evaluateAdductRows,
  solveReverseDelta,
  formatElnSummary,
  parseCustomAdductRecords,
  normalizeDecimalString,
  parsePositiveMass,
  parseIonVisual,
  splitLeadingMultiplier,
  tokenizeChemicalText,
  buildFullIonFormulaString,
  computeIsotopePattern,
  parseChemicalFormula,
  parseMassOrFormula,
  detectContaminantAlerts,
  parseObservedPeaks,
} from './lcmsEngine';

test('Excel table preserves all 31 positive and 15 negative ion entries', () => {
  const pos = EXCEL_ADDUCT_RULES.filter((r) => r.mode === 'ESI+');
  const neg = EXCEL_ADDUCT_RULES.filter((r) => r.mode === 'ESI-');
  assert.equal(pos.length, 31);
  assert.equal(neg.length, 15);
});

test('Excel example M=442.99250 reproduces exact [M+H]+, [M+3H]3+, [2M+Na]+, and [M+TFA-H]- values', () => {
  const { expectedNeutralMass } = computeExpectedNeutralMass('442.99250', '0');
  assert.ok(expectedNeutralMass !== null);
  assert.ok(Math.abs(expectedNeutralMass - 442.9925) < 1e-6);

  const rows = evaluateAdductRows(expectedNeutralMass, '', 0.3, 'All', EXCEL_ADDUCT_RULES);
  const byName = (name: string) => rows.find((r) => r.rule.name === name)?.calculatedMz ?? 0;

  assert.ok(Math.abs(byName('[M+H]+') - 443.999776) < 1e-5);
  assert.ok(Math.abs(byName('[M+3H]3+') - 148.671443) < 1e-5);
  assert.ok(Math.abs(byName('[M+MeCN+Na]+') - 507.008265) < 1e-5);
  assert.ok(Math.abs(byName('[2M+Na]+') - 908.974218) < 1e-5);
  assert.ok(Math.abs(byName('[M-H]-') - 441.985224) < 1e-5);
  assert.ok(Math.abs(byName('[M+TFA-H]-') - 555.978086) < 1e-5);
  assert.ok(Math.abs(byName('[3M-H]-') - 1327.970224) < 1e-5);
});

test('Global decimal normalization converts commas to dots across inputs and parsers', () => {
  assert.equal(normalizeDecimalString('442,9925'), '442.9925');
  assert.equal(normalizeDecimalString('-18,0106', true), '-18.0106');
  assert.equal(normalizeDecimalString('12,34.56'), '12.3456');

  const { expectedNeutralMass } = computeExpectedNeutralMass('442,9925', '0');
  assert.ok(expectedNeutralMass !== null);
  assert.ok(Math.abs(expectedNeutralMass - 442.9925) < 1e-6);
  assert.equal(parsePositiveMass('507,01'), 507.01);
});

test('Manual offset computes expected neutral mass accurately', () => {
  const res = computeExpectedNeutralMass('250.0000', '-18.0106');
  // 250 - 18.0106 = 231.9894
  assert.ok(res.expectedNeutralMass !== null);
  assert.ok(Math.abs(res.expectedNeutralMass - 231.9894) < 1e-5);
});

test('Matched adducts sort to top and trigger isMatch within tolerance window', () => {
  const allRules = [...EXCEL_ADDUCT_RULES, ...EXTENDED_ADDUCT_RULES];
  const rows = evaluateAdductRows(442.9925, '507.01', 0.05, 'ESI+', allRules);
  assert.equal(rows[0].rule.name, '[M+MeCN+Na]+');
  assert.equal(rows[0].isMatch, true);
  assert.ok((rows[0].absDelta ?? 99) < 0.01);
  // Reverse neutral M should recover ~442.994
  assert.ok(Math.abs((rows[0].reverseNeutralM ?? 0) - 442.994235) < 0.005);
});

test('Reverse delta solver identifies +59 Da MeCN+H2O / MeCN+NH4+ and -18 Da dehydration', () => {
  const solvedPlus59 = solveReverseDelta(400.0, '459.04', 'ESI+');
  assert.ok(solvedPlus59 !== null);
  assert.ok(solvedPlus59.candidates.some((c) => c.id.includes('rev_mecn_h2o') || c.id.includes('rev_mecn_nh4')));

  const solvedMinus18 = solveReverseDelta(400.0, '383.00', 'ESI+');
  assert.ok(solvedMinus18 !== null);
  // 383.00 - 401.007 = -18.007 vs [M+H]+ -> dehydration!
  assert.ok(solvedMinus18.candidates.some((c) => c.id.includes('rev_h2o_loss')));
});

test('ELN summary formatting outputs clean one-line SM summary and respects 0.3 Da boundary', () => {
  const rows = evaluateAdductRows(456.0, '515.06', 0.3, 'ESI+', [...EXCEL_ADDUCT_RULES, ...EXTENDED_ADDUCT_RULES]);
  const summary = formatElnSummary(456.0, '515.06', rows, 0.3);
  assert.ok(summary.includes('Starting Material: 456.00 Da'));
  assert.ok(summary.includes('Observed: 515.06 m/z'));
  assert.ok(summary.includes('SM Match: [M+MeCN+NH4]+'));

  // 0.35 Da error should NOT match under ± 0.3 Da tolerance
  const outsideRows = evaluateAdductRows(442.9925, '444.35', 0.3, 'ESI+', EXCEL_ADDUCT_RULES);
  assert.equal(outsideRows.find((r) => r.rule.name === '[M+H]+')?.isMatch, false);
});

test('Target mass matching differentiates target matches from SM matches and sorts target first', () => {
  const rows = evaluateAdductRows(442.9925, '522.99', 0.3, 'ESI+', EXCEL_ADDUCT_RULES, '', 500.0);
  assert.equal(rows[0].rule.name, '[M+Na]+');
  assert.equal(rows[0].isTargetMatch, true);
  assert.equal(rows[0].isStdMatch, false);
  assert.ok(Math.abs((rows[0].targetCalculatedMz ?? 0) - 522.989218) < 1e-4);
  assert.ok(Math.abs((rows[0].targetDeltaDa ?? 0) - 0.000782) < 1e-3);

  const summary = formatElnSummary(442.9925, '522.99', rows, 0.3, 500.0);
  assert.ok(summary.includes('Target: 500.00 Da'));
  assert.ok(summary.includes('Match: [M+Na]+'));
});

test('parseIonVisual splits [M+H-Boc]+, [M-H]-, and 2MeOH / 2M into explicit 2 x multiplier pill tokens', () => {
  const bocRule = EXTENDED_ADDUCT_RULES.find((r) => r.name === '[M+H-Boc]+');
  assert.ok(bocRule);
  const visBoc = parseIonVisual(bocRule);
  assert.deepEqual(visBoc.tokens, [
    { op: 'base', text: 'M', multiplier: null, body: 'M' },
    { op: '+', text: 'H', multiplier: null, body: 'H' },
    { op: '-', text: 'Boc', multiplier: null, body: 'Boc' },
  ]);
  assert.equal(visBoc.chargeSuffix, '+');
  assert.equal(visBoc.bracketParts.find((p) => p.text === '-' && p.isOperator)?.isSubtracted, true);
  assert.equal(visBoc.bracketParts.find((p) => p.text === 'Boc')?.isSubtracted, true);

  const negHRule = EXCEL_ADDUCT_RULES.find((r) => r.name === '[M-H]-');
  assert.ok(negHRule);
  const visNeg = parseIonVisual(negHRule);
  assert.equal(visNeg.chargeSuffix, '-');
  assert.deepEqual(visNeg.tokens, [
    { op: 'base', text: 'M', multiplier: null, body: 'M' },
    { op: '-', text: 'H', multiplier: null, body: 'H' },
  ]);

  const twoMeohRule = EXTENDED_ADDUCT_RULES.find((r) => r.name === '[M+2MeOH+H]+');
  assert.ok(twoMeohRule);
  const visMeoh = parseIonVisual(twoMeohRule);
  assert.deepEqual(visMeoh.tokens, [
    { op: 'base', text: 'M', multiplier: null, body: 'M' },
    { op: '+', text: '2 x MeOH', multiplier: '2', body: 'MeOH' },
    { op: '+', text: 'H', multiplier: null, body: 'H' },
  ]);

  const dimerRule = EXCEL_ADDUCT_RULES.find((r) => r.name === '[2M+Na]+');
  assert.ok(dimerRule);
  const visDimer = parseIonVisual(dimerRule);
  assert.deepEqual(visDimer.tokens, [
    { op: 'base', text: '2 x M', multiplier: '2', body: 'M' },
    { op: '+', text: 'Na', multiplier: null, body: 'Na' },
  ]);
});

test('splitLeadingMultiplier, tokenizeChemicalText, and buildFullIonFormulaString handle subscripts, superscripts, and M', () => {
  assert.deepEqual(splitLeadingMultiplier('2MeOH'), { multiplier: '2', body: 'MeOH' });
  assert.deepEqual(splitLeadingMultiplier('107Ag'), { multiplier: null, body: '107Ag' });

  assert.deepEqual(tokenizeChemicalText('H2O'), [
    { text: 'H', kind: 'text' },
    { text: '2', kind: 'sub' },
    { text: 'O', kind: 'text' },
  ]);
  assert.deepEqual(tokenizeChemicalText('2 x MeOH'), [{ text: '2 x MeOH', kind: 'text' }]);
  assert.deepEqual(
    tokenizeChemicalText('M + H+ − CO', { allowChargeSup: true }),
    [
      { text: 'M + H', kind: 'text' },
      { text: '+', kind: 'sup' },
      { text: ' − CO', kind: 'text' },
    ]
  );
  assert.deepEqual(
    tokenizeChemicalText('107Ag+', { allowChargeSup: true, allowIsotopeSup: true }),
    [
      { text: '107', kind: 'sup' },
      { text: 'Ag', kind: 'text' },
      { text: '+', kind: 'sup' },
    ]
  );

  const coRule = EXTENDED_ADDUCT_RULES.find((r) => r.name === '[M+H-CO]+');
  assert.ok(coRule);
  assert.equal(buildFullIonFormulaString(coRule), 'M + H+ − CO');

  const dimerRule = EXCEL_ADDUCT_RULES.find((r) => r.name === '[2M+Na]+');
  assert.ok(dimerRule);
  assert.equal(buildFullIonFormulaString(dimerRule), '2 x M + Na+');
});

test('Unmatched ESI+ table sorts strictly ascending by m/z weight with [M]•+ highlighted as reference and includes M+H2O adducts', () => {
  const allRules = [...EXCEL_ADDUCT_RULES, ...EXTENDED_ADDUCT_RULES];
  const rows = evaluateAdductRows(442.9925, '', 0.3, 'ESI+', allRules);

  for (let i = 1; i < rows.length; i++) {
    const prev = rows[i - 1].calculatedMz ?? 0;
    const curr = rows[i].calculatedMz ?? 0;
    assert.ok(prev <= curr + 1e-9, `Expected ${rows[i - 1].rule.name} (${prev}) <= ${rows[i].rule.name} (${curr})`);
  }

  const idxM3H = rows.findIndex((r) => r.rule.name === '[M+3H]3+');
  const idxM2H = rows.findIndex((r) => r.rule.name === '[M+2H]2+');
  const idxSubH2O = rows.findIndex((r) => r.rule.name === '[M+H-H2O]+');
  const idxRef = rows.findIndex((r) => r.rule.name === '[M]•+');
  const idxMH = rows.findIndex((r) => r.rule.name === '[M+H]+');
  const idxAddH2O = rows.findIndex((r) => r.rule.name === '[M+H2O+H]+');
  const idxAddH2ONa = rows.findIndex((r) => r.rule.name === '[M+H2O+Na]+');
  const idx2MH = rows.findIndex((r) => r.rule.name === '[2M+H]+');

  assert.ok(idxM3H < idxM2H);
  assert.ok(idxM2H < idxSubH2O);
  assert.ok(idxSubH2O < idxRef);
  assert.ok(idxRef < idxMH);
  assert.ok(idxMH < idxAddH2O);
  assert.ok(idxAddH2O < idxAddH2ONa);
  assert.ok(idxAddH2ONa < idx2MH);

  assert.equal(rows[idxRef].isReference, true);
  assert.equal(rows[idxMH].isReference, false);
  assert.ok(Math.abs((rows[idxAddH2O].calculatedMz ?? 0) - (442.9925 + 19.017841)) < 1e-5);
  assert.ok(Math.abs((rows[idxAddH2ONa].calculatedMz ?? 0) - (442.9925 + 40.999783)) < 1e-5);

  const negRows = evaluateAdductRows(442.9925, '', 0.3, 'ESI-', allRules);
  const idxNegRef = negRows.findIndex((r) => r.rule.name === '[M]•-');
  const idxNegH2O = negRows.findIndex((r) => r.rule.name === '[M+H2O-H]-');
  assert.ok(idxNegRef >= 0);
  assert.equal(negRows[idxNegRef].isReference, true);
  assert.ok(idxNegH2O > idxNegRef);
  assert.ok(Math.abs((negRows[idxNegH2O].calculatedMz ?? 0) - (442.9925 + 17.003289)) < 1e-5);
});

test('Custom CSV/XLSX record parser extracts positive and negative adducts cleanly', () => {
  const parsed = parseCustomAdductRecords([
    { 'Ion name': '[M+Cs]+', 'Ion mass': 'M + 132.905', Charge: '1+', Mult: '1', Mass: '132,9049' },
    { 'Ion name': '[M+SCN]-', 'Ion mass': 'M + 57.975', Charge: '1-', Mult: '1', Mass: '57.9757' },
  ]);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].mode, 'ESI+');
  assert.equal(parsed[0].offset, 132.9049);
  assert.equal(parsed[1].mode, 'ESI-');
  assert.equal(parsed[1].offset, 57.9757);
});

test('computeIsotopePattern reproduces exact halogen (Cl, Br, Cl+Br), Boron M-1, Carbon 13C, and z=2 isotope patterns', () => {
  // 1x Cl -> 100 : ~32.0
  const cl1 = computeIsotopePattern({ Cl: 1 }, 400.0, '[M+H]+', 'unit');
  assert.equal(cl1.peaks.length, 2);
  assert.equal(cl1.peaks[0].label, 'M');
  assert.equal(cl1.peaks[0].relativeIntensity, 100);
  assert.equal(cl1.peaks[1].label, 'M+2');
  assert.ok(Math.abs(cl1.peaks[1].relativeIntensity - (0.2424 / 0.7576) * 100) < 0.2);

  // 1x Br -> 100 : ~97.3
  const br1 = computeIsotopePattern({ Br: 1 }, 400.0, '[M+H]+', 'unit');
  assert.equal(br1.peaks.length, 2);
  assert.ok(Math.abs(br1.peaks[1].relativeIntensity - (0.4931 / 0.5069) * 100) < 0.2);

  // 1x Cl + 1x Br -> M+2 is base peak (100%)
  const clBr = computeIsotopePattern({ Cl: 1, Br: 1 }, 400.0, '[M+H]+', 'unit');
  assert.equal(clBr.peaks.length, 3);
  assert.equal(clBr.peaks[1].label, 'M+2');
  assert.equal(clBr.peaks[1].isBasePeak, true);
  assert.equal(clBr.peaks[1].relativeIntensity, 100);

  // 0 atoms -> single monoisotopic peak
  const mono = computeIsotopePattern({}, 500.0, '[M+H]+', 'unit');
  assert.equal(mono.peaks.length, 1);
  assert.equal(mono.peaks[0].label, 'M');

  // 20 Carbons -> M+1 ~ 21.6%
  const c20 = computeIsotopePattern({ C: 20 }, 400.0, '[M+H]+', 'unit');
  assert.ok(c20.peaks.length >= 2);
  assert.equal(c20.peaks[1].label, 'M+1');
  assert.ok(Math.abs(c20.peaks[1].relativeIntensity - 20 * (0.0107 / 0.9893) * 100) < 0.5);

  // 1x B -> M-1 (10B) at ~24.8% below M (11B)
  const b1 = computeIsotopePattern({ B: 1 }, 350.0, '[M+H]+', 'unit');
  assert.equal(b1.peaks.length, 2);
  assert.equal(b1.peaks[0].label, 'M-1');
  assert.ok(Math.abs(b1.peaks[0].relativeIntensity - (0.199 / 0.801) * 100) < 0.2);
  assert.equal(b1.peaks[1].label, 'M');
  assert.equal(b1.peaks[1].isBasePeak, true);

  // Doubly charged [M+2H]2+ halves m/z spacing (~0.9985 m/z instead of ~1.997)
  const clZ2 = computeIsotopePattern({ Cl: 1 }, 600.0, '[M+2H]2+', 'unit');
  assert.ok(Math.abs(clZ2.peaks[1].deltaMz - 1.99705 / 2) < 1e-4);
});

test('parseChemicalFormula & parseMassOrFormula compute exact monoisotopic masses, handle parentheses/abbreviations, and sync isotope counts', () => {
  // Aspirin C9H8O4 -> 9*12 + 8*1.007825032 + 4*15.994914619 = 180.0422587
  const aspirin = parseChemicalFormula('C9H8O4');
  assert.ok(aspirin.result);
  assert.ok(Math.abs(aspirin.result.exactMass - 180.042259) < 1e-5);
  assert.equal(aspirin.result.canonicalFormula, 'C9H8O4');
  assert.equal(aspirin.result.isotopeCounts.C, 9);

  // Chlorinated molecule with parentheses & Boc abbreviation: BocNH(CH2)2Cl -> C5H9O2 + NH + C2H4 + Cl = C7H14ClNO2
  const bocAmine = parseMassOrFormula('BocNH(CH2)2Cl');
  assert.equal(bocAmine.isFormula, true);
  assert.equal(bocAmine.canonicalFormula, 'C7H14ClNO2');
  assert.equal(bocAmine.isotopeCounts?.Cl, 1);
  assert.equal(bocAmine.isotopeCounts?.C, 7);
  assert.ok(Math.abs((bocAmine.mass ?? 0) - (7 * 12 + 14 * 1.007825032 + 34.968852682 + 14.003074004 + 2 * 15.994914619)) < 1e-5);

  // Salt/hydrate dot separator
  const hclSalt = parseChemicalFormula('C6H7N.HCl');
  assert.ok(hclSalt.result);
  assert.equal(hclSalt.result.canonicalFormula, 'C6H8ClN');

  // Invalid symbol returns clean error
  const invalid = parseMassOrFormula('C10H12Xz');
  assert.equal(invalid.mass, null);
  assert.ok(invalid.error && invalid.error.includes('Xz'));
});

test('detectContaminantAlerts flags Ph3PO, DIPEA, and TFA background ions within tolerance', () => {
  const posAlerts = detectContaminantAlerts([279.09, 130.16], 0.3, 'ESI+');
  assert.ok(posAlerts.some((a) => a.rule.id === 'bg_ph3po_h' && a.peakIndex === 0));
  assert.ok(posAlerts.some((a) => a.rule.id === 'bg_dbp_h' && a.peakIndex === 0));
  assert.ok(posAlerts.some((a) => a.rule.id === 'bg_dipea' && a.peakIndex === 1));

  // Under strict HRMS 0.05 Da tolerance, 279.093 only matches Ph3PO (279.0933), not DBP (279.1591)
  const hrmsAlerts = detectContaminantAlerts([279.093], 0.05, 'ESI+');
  assert.equal(hrmsAlerts.length, 1);
  assert.equal(hrmsAlerts[0].rule.id, 'bg_ph3po_h');

  const negAlerts = detectContaminantAlerts([112.99], 0.3, 'ESI-');
  assert.ok(negAlerts.some((a) => a.rule.id === 'bg_neg_tfa'));
});

test('Multi-peak evaluation matches both SM and Target peaks and formats combined ELN summary', () => {
  assert.deepEqual(parseObservedPeaks('444,00', ['501,05']), [444.0, 501.05]);
  assert.deepEqual(parseObservedPeaks('444.00; 501.05 426.00'), [444.0, 501.05, 426.0]);

  const rows = evaluateAdductRows(
    442.9925,
    '444.00',
    0.3,
    'ESI+',
    EXCEL_ADDUCT_RULES,
    '',
    500.0,
    ['501.01']
  );
  const mhRow = rows.find((r) => r.rule.name === '[M+H]+');
  assert.ok(mhRow);
  assert.equal(mhRow.isStdMatch, true);
  assert.equal(mhRow.matchedStdPeakIndex, 0);
  assert.equal(mhRow.isTargetMatch, true);
  assert.equal(mhRow.matchedTargetPeakIndex, 1);

  const summary = formatElnSummary(442.9925, '444.00', rows, 0.3, 500.0, ['501.01']);
  assert.ok(summary.includes('P1 444.00'));
  assert.ok(summary.includes('P2 501.01'));
  assert.ok(summary.includes('SM [M+H]+'));
  assert.ok(summary.includes('Target [M+H]+'));
});

test('Extended adducts include [M+MeCN+H2O+H]+, [M+MeCN+H2O+Na]+, and negative mixed solvent adducts', () => {
  const allRules = [...EXCEL_ADDUCT_RULES, ...EXTENDED_ADDUCT_RULES];
  const rowsPos = evaluateAdductRows(400.0, '460.044', 0.05, 'ESI+', allRules);
  assert.equal(rowsPos[0].rule.name, '[M+MeCN+H2O+H]+');
  assert.equal(rowsPos[0].isStdMatch, true);
  assert.ok(Math.abs((rowsPos[0].calculatedMz ?? 0) - 460.04439) < 1e-4);

  const acnH2oRule = EXTENDED_ADDUCT_RULES.find((r) => r.name === '[M+MeCN+H2O+H]+');
  assert.ok(acnH2oRule);
  const vis = parseIonVisual(acnH2oRule);
  assert.deepEqual(
    vis.tokens.map((t) => t.body),
    ['M', 'MeCN', 'H2O', 'H']
  );

  const rowsNeg = evaluateAdductRows(400.0, '486.025', 0.05, 'ESI-', allRules);
  assert.equal(rowsNeg[0].rule.name, '[M+MeCN+FA-H]-');
  assert.equal(rowsNeg[0].isStdMatch, true);
});

test('Contaminant library flags m/z ~120 background ions and Caprolactam/DBU', () => {
  const alerts120 = detectContaminantAlerts([120.05], 0.3, 'ESI+');
  assert.ok(alerts120.some((a) => a.rule.id === 'bg_mecn_dmso_h'));
  assert.ok(alerts120.some((a) => a.rule.id === 'bg_benzotriazole'));
  assert.ok(alerts120.some((a) => a.rule.id === 'bg_phenethyl_iminium'));

  const dbuAlert = detectContaminantAlerts([153.14], 0.05, 'ESI+');
  assert.ok(dbuAlert.some((a) => a.rule.id === 'bg_dbu'));
});




