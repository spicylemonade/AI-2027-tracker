import paths from './aeciPaths.js';
import estimates from './horizonEstimates.js';
import { fitLogHorizon, predictHorizon } from './metrFit.js';
import { PUBLISHED_METR_P80_POINTS } from './metrProgress.js';

// All scores use the paper's December 4 fit. A new fit changes the historical scores too.
export const AECI_MODELS = estimates.aeciModels.map(p => ({
  ...p,
  approximate: !p.provider,
  aeciSource: p.provider ? 'reported' : 'digitized',
  scoreDate: p.internalDate ?? p.publicDate,
  label: p.model.replace(/^(Claude |Anthropic )/, '').replace(' (internal)', ''),
  note: p.provider ? 'Public settings. The tracker holds this AECI score fixed when estimating the range.'
    : p.model === 'Claude Mythos 5.2' ? 'A later snapshot of METR’s Model 3.' : '',
}));
export const AECI_SOURCE = { ...estimates.aeciSource, models: AECI_MODELS };
export const AECI_CALIBRATION_POINTS = AECI_MODELS.filter(p => p.metrId).map(p => ({
  ...p,
  eci: p.aeci, // fitLogHorizon's numerical input; the public scale is AECI.
  hours: PUBLISHED_METR_P80_POINTS.find(m => m.id === p.metrId).hours,
}));
export const AECI_FIT = fitLogHorizon(AECI_CALIBRATION_POINTS);
export const AECI_EXTRAPOLATED_P80_POINTS = AECI_MODELS.filter(p => p.internal || p.publicDate).map(p => ({
  ...p,
  releaseDate: p.publicDate ?? p.internalDate,
  hours: predictHorizon(AECI_FIT, p.aeci),
  low: estimates.aeci[p.model].low,
  high: estimates.aeci[p.model].high,
}));
// Released models with an Epoch ECI score use ECI on the Task horizons chart (METR > ECI > AECI priority).
const AECI_REPLACED_BY_ECI = new Set([
  'Claude Mythos 5', 'Claude Opus 5', 'Claude Mythos 5.1',
  'Claude Opus 5.5', 'Claude Mythos 5.2', 'GPT-6.2 Astra',
]);
export const AECI_HORIZON_FALLBACK_POINTS = AECI_EXTRAPOLATED_P80_POINTS.filter(
  p => !AECI_REPLACED_BY_ECI.has(p.model),
);

// Figure 2. Paths are [date, AECI] vertices, not extrapolations from our horizon fit.
// The paper reports the pooled median crossing month, not a pooled trajectory.
export const AECI_BASELINE = { month: '2028-06', share: 69, cases: 216 };
export const AECI_MEDIANS = [
  { id: 'rising', label: 'Rising compute elasticity', share: 94, cases: 108, ...paths.rising },
  { id: 'constant', label: 'Constant compute elasticity', share: 44, cases: 108, ...paths.constant },
];
export const HORIZON_PROJECTION = AECI_MEDIANS.find(p => p.id === 'rising');
export const AECI_UNEVEN = [
  { id: 'slow2', label: '2% slow', points: paths.slow2 },
  { id: 'slow10', label: '10% slow', points: paths.slow10 },
  { id: 'hardest2', label: 'Hardest 2% slow', points: paths.hardest2 },
];

// Figure 2 extends the fitted trend at the date of Model 7, slightly below its score.
export const AECI_PACE = { id: 'pace', label: '2026 pace', points: paths.pace };

export const aeciLogHours = score => (AECI_FIT.intercept + AECI_FIT.slope * score) / Math.LN10;
export const aeciFromLogHours = log => (log * Math.LN10 - AECI_FIT.intercept) / AECI_FIT.slope;
