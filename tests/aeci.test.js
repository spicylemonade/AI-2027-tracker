import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  AECI_CALIBRATION_POINTS, AECI_EXTRAPOLATED_P80_POINTS, AECI_MODELS,
  AECI_FIT, AECI_SOURCE, AECI_BASELINE, AECI_MEDIANS, AECI_UNEVEN, AECI_PACE,
  aeciFromLogHours, aeciLogHours,
} from '../src/data/aeciProgress.js';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('December 4 scores and dates come from one fit, including all 21 points in Figure 1', () => {
  const frozen = JSON.parse(readFileSync(new URL('../docs/data/aeci-2026-12-04.json', import.meta.url)));
  assert.equal(AECI_SOURCE.asOf, '2026-12-04');
  assert.equal(AECI_SOURCE.models.length, 21);
  assert.equal(new Set(AECI_MODELS.map(p => p.model)).size, 21);
  const coordinates = rows => rows.map(p => [p.model, p.internalDate, p.aeci, p.publicDate]);
  assert.deepEqual(coordinates(AECI_MODELS), coordinates(frozen.models));
  assert.ok(AECI_MODELS.every(p => p.approximate && p.aeciSource === 'digitized'));
  assert.equal(AECI_CALIBRATION_POINTS.length, 8);
  assert.deepEqual(AECI_CALIBRATION_POINTS.filter(p => /Mythos/.test(p.model)).map(p => p.model), ['Claude Mythos Preview (early)']);
  close(AECI_FIT.slope, 0.1410662537963703);
  close(AECI_FIT.intercept, -21.786311959953803);
});

test('internal snapshots use internal dates, and Mythos 5.2 replaces the older Model 3 snapshot', () => {
  const points = AECI_EXTRAPOLATED_P80_POINTS;
  assert.equal(points.length, 12);
  assert.deepEqual(points.filter(p => p.internal).map(p => [p.label, p.releaseDate, p.aeci]), [
    ['Model 2 early', '2026-07-10', 172.05], ['Model 2', '2026-08-07', 175.75],
    ['Model 4', '2026-09-25', 181.81], ['Model 5', '2026-10-21', 179.99],
    ['Model 6', '2026-11-06', 183.59], ['Model 7', '2026-11-10', 186.32],
  ]);
  const mythos = points.find(p => p.label === 'Mythos 5.2');
  assert.equal(mythos.internalDate, '2026-09-22');
  assert.equal(mythos.releaseDate, '2026-11-09');
  assert.match(mythos.note, /Model 3/);
  assert.ok(!points.some(p => p.label === 'Model 3'));
  for (const p of points) {
    assert.ok(p.low < p.hours && p.hours < p.high);
    close(aeciLogHours(p.aeci), Math.log10(p.hours));
    close(aeciFromLogHours(Math.log10(p.hours)), p.aeci);
  }
  close(points.at(-1).hours, 89.76116739128179);
});

test('Figure 2 medians and the pooled baseline exclude the three uneven-progress examples', () => {
  assert.deepEqual(AECI_BASELINE, { month: '2028-06', share: 69, cases: 216 });
  assert.deepEqual(AECI_MEDIANS.map(p => [p.id, p.cases, p.share, p.median.at(-1)[0].slice(0, 7)]), [
    ['rising', 108, 94, '2028-01'], ['constant', 108, 44, '2029-02'],
  ]);
  assert.equal(AECI_PACE.points.at(-1)[0].slice(0, 7), '2030-06');
  assert.deepEqual(AECI_UNEVEN.map(p => p.points.at(-1)[0].slice(0, 7)), ['2028-06', '2029-04', '2030-10']);
});

test('projection paths start at the last internal date and stop at 300 without altering the fitted curves', () => {
  const paths = AECI_MEDIANS.flatMap(p => [p.lower, p.median, p.upper]);
  for (const points of [...paths, AECI_PACE.points, ...AECI_UNEVEN.map(p => p.points)]) {
    assert.equal(points[0][0], AECI_MODELS.at(-1).internalDate);
    assert.ok(points[0][1] > 184 && points[0][1] < 186);
    assert.equal(points.at(-1)[1], 300);
    for (let i = 1; i < points.length; i++) {
      assert.ok(Date.parse(points[i][0]) > Date.parse(points[i - 1][0]));
      assert.ok(points[i][1] > points[i - 1][1]);
    }
  }
  for (const { lower, median, upper } of AECI_MEDIANS) {
    assert.ok(upper.at(-1)[0] < median.at(-1)[0]);
    assert.ok(median.at(-1)[0] < lower.at(-1)[0]);
    assert.ok(median.length > 5);
    for (const [date, score] of median) {
      close(aeciFromLogHours(aeciLogHours(score)), score);
      if (date <= '2027-12-31') assert.ok(score < 285);
    }
  }
});
