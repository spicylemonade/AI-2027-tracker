import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const predictions = JSON.parse(readFileSync(new URL('../src/data/predictions.json', import.meta.url)));
const scored = predictions.filter(p => p.accuracyScore !== null && p.accuracyScore !== undefined);

// The published rubric (blog post B002) scores in 20% increments.
test('every score is a band of the rubric', () => {
  const offRubric = scored.filter(p => ![0, 20, 40, 60, 80, 100].includes(p.accuracyScore));
  assert.deepEqual(offRubric.map(p => `${p.id}=${p.accuracyScore}`), []);
});

test('status labels agree with scores', () => {
  const allowed = {
    'Confirmed Accurate': [80, 100],
    'Partially Accurate': [40, 60, 80],
    'Inaccurate / Debunked': [0, 20],
    'In Progress / Monitoring': [0, 20, 40, 60, 80, 100],
  };
  for (const p of scored) assert.ok(allowed[p.status]?.includes(p.accuracyScore), `${p.id}: ${p.status} at ${p.accuracyScore}`);
});

const year = predictions.filter(p => p.timelineSegment.endsWith('2026'));

test('the December review covers all 43 entries and respects the mid-2027 deadline', () => {
  assert.equal(year.length, 43);
  assert.deepEqual(year.filter(p => p.accuracyScore === null).map(p => p.id), ['P056']);
  assert.match(year.find(p => p.id === 'P056').predictedDate, /Mid 2027/);
  for (const p of year) {
    assert.ok(p.lastEvaluated >= '2026-12-15', p.id);
    assert.equal(p.lastEvaluated, p.analystCommentary.at(-1).date, p.id);
    assert.ok(p.supportingEvidence.length && p.actualOutcome && p.qualitativeAccuracy, p.id);
  }
});

test('the DC march is scored against a single city, and the year-end numbers are provisional', () => {
  const dc = year.find(p => p.id === 'P071');
  assert.equal(dc.accuracyScore, 20);
  assert.equal(dc.status, 'Inaccurate / Debunked');
  assert.match(dc.actualOutcome, /17 cities/);
  assert.ok(dc.supportingEvidence.some(e => e.url === 'https://aitreatymarch.org/press/'));
  for (const p of year.filter(p => ['End of 2026', '2026'].includes(p.predictedDate) || ['P060', 'P071'].includes(p.id))) {
    if (p.lastEvaluated < '2027-01-01') assert.ok(p.provisional, p.id);
  }
});
