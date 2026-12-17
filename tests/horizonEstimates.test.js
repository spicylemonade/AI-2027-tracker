import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import estimates from '../src/data/horizonEstimates.js';
import {
  ECI_EXTRAPOLATED_P80_POINTS, ECI_FIT, METR_PROGRESS_SNAPSHOT,
  SCENARIO_REBASE_FACTOR, danielCurveHoursFromDecimalYear, danielCurveHoursForDate,
  scenarioHoursForDate,
} from '../src/data/metrProgress.js';
import { AECI_EXTRAPOLATED_P80_POINTS, AECI_FIT } from '../src/data/aeciProgress.js';

const analysis = JSON.parse(readFileSync(new URL('../docs/data/horizon-analysis.json', import.meta.url)));
const close = (a, b, tolerance = 1e-3) => assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`);

test('the JavaScript fits reproduce the Python pipeline', () => {
  close(ECI_FIT.slope, analysis.eci.fit.slope);
  close(ECI_FIT.intercept, analysis.eci.fit.intercept);
  close(AECI_FIT.slope, analysis.aeci.fit.slope);
  close(AECI_FIT.intercept, analysis.aeci.fit.intercept);
  for (const p of ECI_EXTRAPOLATED_P80_POINTS) close(p.hours, estimates.eci[p.model].hours);
  for (const p of AECI_EXTRAPOLATED_P80_POINTS) {
    close(p.hours, estimates.aeci[p.model].hours);
    assert.equal(p.releaseDate, analysis.aeci.estimates[p.model].date);
  }
  close(SCENARIO_REBASE_FACTOR, estimates.scenarioRebaseFactor);
  close(METR_PROGRESS_SNAPSHOT.danielCurveToday.hours, analysis.scenario.hoursAsOf);
});

test('site estimates are the generated ones, as 90% ranges around their central values', () => {
  assert.equal(estimates.level, 0.9);
  assert.equal(estimates.asOf, analysis.asOf);
  for (const group of ['eci', 'aeci']) {
    for (const [model, row] of Object.entries(estimates[group])) {
      assert.deepEqual(row, Object.fromEntries(['hours', 'low', 'high'].map(k => [k, analysis[group].estimates[model][k]])));
      assert.ok(row.low < row.hours && row.hours < row.high);
    }
  }
});

test('the score component of each interval uses local error widths around the December 4 fit', () => {
  const input = JSON.parse(readFileSync(new URL('../docs/data/aeci-2026-12-04.json', import.meta.url)));
  assert.ok(input.published <= analysis.asOf);
  for (const { model, localError, aeci } of input.models.filter(row => row.localError)) {
    const row = analysis.aeci.estimates[model];
    assert.equal(row.aeci, aeci);
    localError.forEach((side, i) => close(side / 1.96, row.scoreSd[i]));
  }
  const astra = analysis.aeci.estimates['GPT-6.2 Astra'];
  assert.equal(astra.scoreSd, null);
  close(astra.low * astra.high, astra.hours ** 2, 0.005);
  const m7 = estimates.aeci['Anthropic Model 7 (internal)'];
  assert.deepEqual([m7.low, m7.hours, m7.high].map(Math.round), [32, 90, 297]);
});

test('every AECI point shown has a generated range and a position against the curve', () => {
  assert.deepEqual(AECI_EXTRAPOLATED_P80_POINTS.map(p => p.model).sort(), Object.keys(estimates.aeci).sort());
  for (const p of AECI_EXTRAPOLATED_P80_POINTS) {
    assert.ok(Number.isFinite(estimates.lagWeeks[`${p.model.replace(' (internal)', '')}, AECI`]), p.model);
  }
});

test('the scenario curve matches its authors, then moves onto TH1.1', () => {
  const minutesAt = (year) => danielCurveHoursFromDecimalYear(year) * 60;
  assert.ok(Math.abs(danielCurveHoursForDate('2025-04-03') * 60 - 15) < 1);
  assert.ok(Math.abs(minutesAt(2026.3) / 231 - 1) < 0.05);
  assert.ok(Math.abs(minutesAt(2026.35) / 279 - 1) < 0.1);
  close(scenarioHoursForDate('2025-04-03') * 60, 12.09, 0.01);
});

// Each of these guards a sentence in the chart's caption, so a refresh that changes it fails here.
test('caption claims still hold', () => {
  const { scenario, backtest, astraSensitivity: s, aeci, frontierBenchmarkCoverage: coverage, indexComparison } = analysis;
  const estimated = Object.keys(scenario.lagWeeks).filter(label => !/measured/.test(label));
  for (const label of estimated) {
    const [ahead, behind] = scenario.lagWeeksFromRange[label];
    const includesCurve = ahead < 0 && behind > 0;
    const outsideCurve = [
      'Claude Mythos Preview, AECI', 'Anthropic Model 4, AECI',
      'Claude Fable 5.1, ECI', 'Claude Opus 5.5, ECI',
      'Claude Fable 5.2, ECI', 'GPT-6.2 Astra, ECI', 'GPT-6.3 Astra, ECI',
    ];
    assert.equal(includesCurve, !outsideCurve.includes(label), `${label}: ${ahead} to ${behind}`);
  }
  assert.equal(Math.round(scenario.lagWeeks['GPT-6 Astra, ECI']), 5);
  assert.equal(Math.round(scenario.lagWeeks['GPT-6.3 Astra, ECI']), 10);
  assert.equal(Math.round(-scenario.lagWeeks['Claude Mythos Preview, AECI']), 13);
  assert.equal(Math.round(-scenario.lagWeeks['Anthropic Model 7, AECI']), 6);
  assert.equal(Math.round(scenario.lagWeeks['Claude Mythos 5.2, AECI']), 1);
  close(aeci.measuredMythosEarly, 3.1, 0.01);
  for (const [label, weeks] of Object.entries(scenario.lagWeeksWithAuthorsFactor)) {
    const shift = scenario.lagWeeks[label] - weeks;
    assert.ok(shift > 1 && shift < 2.5, `${label} shifted ${shift} weeks`);
  }

  assert.equal(backtest.tests, 12);
  assert.equal(Math.round(backtest.eci.coverageMonteCarlo * backtest.tests), 11);
  assert.equal(backtest.eci.rmseFactor.toFixed(1), '1.4');
  assert.equal(backtest.lastSevenBelowPrediction, 7);
  close(s.withBridgedMythos.mythosActualOverPredicted, 1.39, 0.01);
  const variants = [s.pooledLinear, s.quadratic.hours, s.quadraticWithMythos.hours, s.withBridgedMythos.hours,
    s.last10Models, s.theilSen, s.openAiOnly, s.claudeOnly];
  assert.equal(Math.round(Math.min(...variants)), 4);
  assert.equal(Math.round(Math.max(...variants)), 13);
  assert.equal(aeci.forwardTests.length, 5);
  assert.equal(aeci.forwardTests.filter(t => t.inside).length, 3);

  const gaps = aeci.aeciMinusEci;
  assert.ok(gaps.slice(0, 7).every(g => Math.abs(g.gap) <= 2));
  assert.equal(Math.round(Math.max(...gaps.map(g => g.gap))), 10);
  assert.equal(coverage['GPT-6 Astra'].benchmarks, 28);
  assert.equal(coverage['GPT-6 Astra'].agentic.length, 8);
  assert.ok(['MirrorCode', 'FrontierSWE'].every(b => coverage['GPT-6 Astra'].agentic.includes(b)));
  assert.equal(coverage['GPT-6.3 Astra'].benchmarks, 11);
  assert.equal(coverage['GPT-6.3 Astra'].agentic.length, 2);
  for (const row of indexComparison.slice(1)) assert.ok(row.looFactor > row.publishedEciSameModels.looFactor);
  const fits = Object.values(aeci.acrossFits);
  assert.equal(fits.length, 4);
  // Holding the calibration set fixed, December's refit moves the Opus 5.5 estimate substantially.
  assert.ok(fits.at(-1).hours['Claude Opus 5.5'] > 1.5 * fits.at(-2).hours['Claude Opus 5.5']);
});
