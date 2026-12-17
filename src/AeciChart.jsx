import React from 'react';
import {
  AECI_BASELINE, AECI_EXTRAPOLATED_P80_POINTS, AECI_HORIZON_FALLBACK_POINTS, AECI_MEDIANS,
  AECI_MODELS, AECI_PACE, AECI_SOURCE, AECI_UNEVEN,
} from './data/aeciProgress';

const month = (date) => new Date(date).toLocaleDateString('en-US', {
  month: 'short', year: 'numeric', timeZone: 'UTC',
});
const crossing = points => month(points.at(-1)[0]);
const dashes = { pace: '3 4', slow10: '7 3', hardest2: '2 3' };
const link = 'underline decoration-current/30 underline-offset-2 hover:decoration-current';

export const ProjectionLines = ({ sx, sy, colors, active, scoreView, compact }) => {
  const trace = points => points.map(([date, score]) => `${sx(date)},${sy(score)}`).join(' ');
  const medians = AECI_MEDIANS.filter(p => active[p.id]);
  const lines = medians.map(p => ({ ...p, points: p.median }));
  if (active.pace) lines.push(AECI_PACE);
  if (active.uneven) lines.push(...AECI_UNEVEN);
  const y = sy(300);
  const baselineX = sx(AECI_BASELINE.month + '-15');
  return <>
    {active.band && medians.map(p => (
      <polygon key={p.id} points={trace([...p.lower, ...p.upper.slice().reverse()])}
        fill={colors[p.id]} opacity="0.14" data-band={p.id} />
    ))}
    {scoreView && (
      <line x1="0" x2="100%" y1={y} y2={y} stroke={colors.label} strokeDasharray="4 4" />
    )}
    {scoreView && !compact && medians.length === 2 && !active.uneven && (
      <g data-pooled-median={AECI_BASELINE.month}>
        <line x1={baselineX} x2={baselineX} y1={y - 22} y2={y} stroke={colors.text} opacity="0.55" />
        <path d={`M${baselineX},${y - 4}l4,4 -4,4 -4,-4Z`} fill={colors.text} />
        <text x={baselineX} y={y - 27} fontSize="11" textAnchor="middle" fontWeight="600" fill={colors.text}>
          Combined · {month(AECI_BASELINE.month)}
        </text>
      </g>
    )}
    {lines.map(({ id, points, label, cases }) => {
      const color = colors[id] || colors.uneven;
      const x = sx(points.at(-1)[0]);
      return <g key={id} data-projection={id}>
        <title>{`${label}${cases ? ' median' : ''} reaches 300 AECI in ${crossing(points)}`}</title>
        <polyline fill="none" points={trace(points)} stroke={color} strokeLinejoin="round"
          strokeWidth={cases ? 2.6 : 1.8} strokeDasharray={scoreView ? dashes[id] : '5 3'} />
        <circle cx={x} cy={y} r={cases ? 4 : 3} fill={color} stroke={colors.bg} strokeWidth="1" />
        {scoreView && (cases || (id === 'pace' && !compact)) && (
          <text x={x} y={y - (compact && id === 'rising' ? 25 : 10)} textAnchor="middle"
            fontSize={compact ? 10 : 12} fontWeight="600" fill={color}>
            {crossing(points)}
          </text>
        )}
      </g>;
    })}
  </>;
};

// Offsets separate the late-2026 cluster without moving observations in time or score.
const horizonLabels = {
  'GPT-6.2 Astra': [12, 5],
  'Mythos Preview': [-10, 1], 'Mythos 5': [-38, -7], 'Opus 5': [54, 28],
  'Model 2 early': [-46, -15], 'Model 2': [-44, -15], 'Mythos 5.1': [52, 29],
  'Opus 5.5': [46, 26], 'Model 4': [-35, -6], 'Model 5': [32, -6],
  'Mythos 5.2': [24, 6], 'Model 6': [-34, -13], 'Model 7': [-28, -18],
};
const scoreLabels = {
  'GPT-6.2 Astra': [16, 38],
  '3 Opus': [4, -18], 'Opus 4': [-5, -14], 'Opus 4.6': [-7, -15],
  'Model 2': [-22, -27], 'Model 4': [-16, -39], 'Model 7': [-9, -55],
  'Model 5': [14, 25], 'Model 6': [18, 13],
};

const closeUpLabels = {
  'GPT-6.2 Astra': [16, 10],
  'Model 2 early': [-12, -9], 'Model 2': [-12, -9], 'Model 4': [-12, -15],
  'Model 5': [33, 3], 'Model 6': [-12, -11], 'Model 7': [-12, -13],
  'Mythos Preview': [-8, -12], 'Mythos 5': [-10, -6], 'Opus 5': [10, 18],
  'Opus 5.5': [18, 24], 'Mythos 5.1': [12, 16], 'Mythos 5.2': [12, 12],
};
const smallLabels = {
  'GPT-6.2 Astra': [-47, 0],
  'Model 2': [-30, -17], 'Model 4': [-28, -29], 'Model 7': [-11, -38],
  'Mythos Preview': [-8, 0],
};
const smallCloseUpLabels = {
  'GPT-6.2 Astra': [-12, 54],
  'Model 2 early': [-12, -3], 'Model 2': [-10, -6], 'Model 4': [-9, -4],
  'Model 5': [9, 6], 'Model 6': [-8, -9], 'Model 7': [-6, -11],
};

export const AeciPoints = ({ sx, sy, colors, scoreView, compact, zoomed, uncertainty, Bar, formatHours, left, right }) => {
  const models = scoreView ? AECI_MODELS : AECI_HORIZON_FALLBACK_POINTS;
  const points = models.map(p => ({
    ...p, x: sx(scoreView ? p.scoreDate : p.releaseDate), y: sy(p.aeci),
  }));
  const labels = compact ? (zoomed ? smallCloseUpLabels : smallLabels)
    : zoomed ? closeUpLabels : scoreView ? scoreLabels : horizonLabels;
  return <g data-series={scoreView ? 'aeci' : 'aeci-horizon'}>
    {uncertainty && points.map(p =>
      <Bar key={p.model} x={p.x} low={p.low} high={p.high} color={colors.aeci} estimated />)}
    {points.map(({ label, x, y, internal, aeci, provider }) => {
      if (x < left || x > right) return null;
      let offset = labels[label];
      if (scoreView && compact && !zoomed) offset = internal || provider ? scoreLabels[label] : null;
      if (!scoreView && zoomed && label === 'Model 5') offset = [-10, -1];
      if (!offset) return null;
      let [dx, dy] = offset;
      const text = label === 'Model 7' && scoreView ? `Model 7 · ${aeci.toFixed(1)}`
        : provider && dx > 0 && right - x < 82 ? label.replace(' Astra', '') : label;
      const labelWidth = text.length * 5.7 + 4;
      if (dx < 0 && x + dx - labelWidth < left) dx = 8;
      if (dx > 0) dx = Math.max(5, Math.min(dx, right - x - labelWidth));
      if (dx > 0 && x + dx + labelWidth > right) dx = -10;
      const color = scoreView && !internal && !provider ? colors.label : colors.aeci;
      return <g key={label} pointerEvents="none">
        {(Math.abs(dy) >= 5 || Math.abs(dx) >= 20) && <line x1={x} y1={y} x2={x + dx} y2={y + dy}
          stroke={color} opacity="0.55" strokeWidth="0.9" />}
        <text x={x + dx + Math.sign(dx) * 3} y={y + dy + 3.5} textAnchor={dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle'}
          fill={color} stroke={colors.bg} strokeWidth="3" paintOrder="stroke"
          fontSize={label === 'Model 7' ? 11.5 : 10} fontWeight="600">
          {text}
        </text>
      </g>;
    })}
    {points.map(p => {
      const { x, y } = p;
      const date = (scoreView && p.internalDate) || p.internal ? 'Internal on ' + p.internalDate : 'Released on ' + p.publicDate;
      const horizon = scoreView ? '' : ` Estimated p80 ≈${formatHours(p.hours)} (90% range ${formatHours(p.low)}–${formatHours(p.high)}).`;
      return <g key={p.model} data-model={p.label}>
        <title>{`${p.model} · ${p.approximate ? '≈' : ''}${p.aeci} AECI. ${date}.${horizon} ${p.note}`}</title>
        {p.provider
          ? <rect x={x - 4} y={y - 4} width="8" height="8" fill={colors.aeci} stroke={colors.bg} />
          : scoreView && !p.internal
          ? <circle cx={x} cy={y} r={zoomed ? 4 : 3.4} fill={colors.label} stroke={colors.bg} strokeWidth="1" />
          : <polygon points={`${x},${y - 5} ${x + 4.7},${y + 3.5} ${x - 4.7},${y + 3.5}`}
              fill={p.internal ? colors.aeci : colors.bg} stroke={p.internal ? colors.bg : colors.aeci}
              strokeWidth={p.internal ? 0.8 : 1.5} />}
      </g>;
    })}
  </g>;
};

export const ProjectionSummary = ({ colors, StatBlock, uneven }) => (
  <>
    <div className="grid gap-4 sm:grid-cols-3">
      <StatBlock label="Combined median" value={month(AECI_BASELINE.month)}
        sub={`${AECI_BASELINE.share}% of ${AECI_BASELINE.cases} cases by end of 2028`} />
      {AECI_MEDIANS.map(p =>
        <StatBlock key={p.id} label={p.label} value={<span style={{ color: colors[p.id] }}>{crossing(p.median)}</span>}
          sub={`${p.share}% of ${p.cases} cases by end of 2028`} />
      )}
    </div>
    <div className="space-y-2 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
      <p>
        The <a className={link} href={AECI_SOURCE.blog}>Anthropic Institute</a> modeled how quickly AI could improve
        if labs keep investing without deliberately slowing progress. In the faster scenario, the same percentage
        increase in compute contributes more to research over time. Shading covers the middle half of
        each group. The percentages show how often the simulations reach 300 by the end of 2028.
        The authors assign no probabilities to these scenarios.
      </p>
      <p>
        Extending the 2026 pace of 32.3 points per year would put 300 in {crossing(AECI_PACE.points)}.
        {' '}The <a className={link} href={AECI_SOURCE.url + '#page=5'}>working paper</a> also illustrates
        how slow progress on a subset of research tasks could delay that milestone.
      </p>
      {uneven && <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {AECI_UNEVEN.map(p => <li key={p.id} className="inline-flex items-center gap-2">
          <svg width="22" height="8" aria-hidden="true"><line x2="22" y1="4" y2="4" stroke={colors.uneven}
            strokeWidth="2" strokeDasharray={dashes[p.id]} /></svg>
          {p.label} · ≈{crossing(p.points)}
        </li>)}
      </ul>}
    </div>
  </>
);

export const ModelDetails = () => (
  <details className="text-[12px] leading-relaxed text-neutral-600 dark:text-neutral-400">
    <summary className="cursor-pointer font-medium">AECI scores, dates and task estimates</summary>
    <p className="mt-3">
      Claude scores come from the <a className={link} href={AECI_SOURCE.url + '#page=2'}>December 4 AECI fit</a>.
      The AECI graph uses Claude’s internal release dates. The task graph uses public release dates where available.
      Anthropic’s <a className={link} href={AECI_SOURCE.riskUpdate}>December risk update</a> identifies Mythos 5.2
      as a later snapshot of METR’s Model 3. The two Model 2 points are separate snapshots.
    </p>
    <p className="mt-2">
      <a className={link} href={AECI_SOURCE.kaplan}>Anthropic’s Figure 2</a> uses public settings for GPT-6.2 Astra
      and internal settings for Claude. Both charts place Astra at public release. Parentheses show the tracker’s
      90% range for task hours at 80% success. For GPT-6.2 Astra, the range holds the score fixed and excludes
      uncertainty from applying a Claude calibration to an OpenAI model.
    </p>
    <table className="mt-3 w-full text-right tabular-nums text-[11px] sm:text-[12px]">
      <thead><tr><th className="text-left">Model</th><th>Internal date</th><th>≈ AECI</th><th>Est. hours</th></tr></thead>
      <tbody>
        {AECI_MODELS.slice().reverse().map(p => {
          const estimate = AECI_EXTRAPOLATED_P80_POINTS.find(row => row.model === p.model);
          return <tr key={p.model} className="border-t border-black/10 dark:border-white/10">
            <th scope="row" className="py-1.5 pr-1 text-left font-medium">
              {p.model.replace('Anthropic ', '').replace(' (internal)', '')}
              {p.internal && <span className="block text-purple-700 dark:text-purple-300">Internal only</span>}
              {p.publicDate && <span className="block font-normal">Public {p.releaseSource
                ? <a className={link} href={p.releaseSource}>{p.publicDate}</a>
                : p.publicDate}</span>}
            </th>
            <td className="whitespace-nowrap">{p.internalDate ?? '—'}</td>
            <td>{p.approximate ? p.aeci.toFixed(2) : p.aeci}</td>
            <td>{estimate ? <>
              {estimate.hours.toFixed(1)}
              <span className="block whitespace-nowrap">({Math.round(estimate.low)}–{Math.round(estimate.high)})</span>
            </> : '—'}</td>
          </tr>;
        })}
      </tbody>
    </table>
    <a className={link + ' inline-block mt-3'} href="https://github.com/spicylemonade/AI-2027-tracker/blob/master/docs/methodology.md#anthropics-projections-to-300">
      Projection methodology and sources
    </a>
  </details>
);
