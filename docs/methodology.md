# Task horizons and AECI projections

Updated December 17, 2026. The tracker uses the December 4 AECI fit, the December 17 Epoch ECI snapshot and METR's TH1.1 results. The [Task horizons](https://ai2027tracker.com/#horizons) view shows the estimates in hours. [AECI to 300](https://ai2027tracker.com/#aeci) shows Anthropic’s models and projections in points. The [analysis output](data/horizon-analysis.json) contains the calibration and validation results.

## Summary

A p80 horizon is the amount of human work in a software task an agent can complete with 80% success. METR's last published TH1.1 p80 is 3.10 h for Claude Mythos Preview (early). On the Task horizons chart, the tracker follows a strict source priority: **METR published p80** first, **Epoch ECI** for released models without a METR p80, and **Anthropic AECI** for internal models and releases without an Epoch score (Mythos Preview). The [AECI to 300](https://ai2027tracker.com/#aeci) view keeps Anthropic's full AECI series, including GPT-6.2 Astra.

| Model | Index | Score | p80 estimate | 90% range |
|---|---|---|---:|---:|
| GPT-6 Astra | Epoch ECI | 168.71 | 8.6 h | 4.1–17.0 h |
| GPT-6.3 Astra | Epoch ECI | 175.08 | 21.6 h | 9.4–47.9 h |
| Claude Mythos Preview | AECI | 167.95 | 6.7 h | 2.9–17.3 h |
| Claude Mythos 5 | AECI | 169.91 | 8.9 h | 3.9–21.1 h |
| Anthropic Model 2 early (internal) | AECI | 172.05 | 12.0 h | 5.2–29.4 h |
| Claude Opus 5 | AECI | 170.73 | 10.0 h | 4.3–24.5 h |
| Anthropic Model 2 (internal) | AECI | 175.75 | 20.2 h | 8.3–52.8 h |
| Claude Mythos 5.1 | AECI | 174.58 | 17.1 h | 7.2–43.6 h |
| Claude Opus 5.5 | AECI | 177.37 | 25.4 h | 10.2–69.3 h |
| Anthropic Model 4 (internal) | AECI | 181.81 | 47.5 h | 19.0–134 h |
| Anthropic Model 5 (internal) | AECI | 179.99 | 36.8 h | 14.6–99.7 h |
| Anthropic Model 6 (internal) | AECI | 183.59 | 61.1 h | 22.7–171 h |
| Claude Mythos 5.2 | AECI | 179.44 | 34.0 h | 13.9–96.4 h |
| Anthropic Model 7 (internal) | AECI | 186.32 | 89.8 h | 32.3–297 h |
| GPT-6.2 Astra | AECI | 176.4 | 22.1 h | 9.2–53.1 h |

The AI 2027 scenario reaches 77.8 h on December 17 after scaling to TH1.1. The comparison for each model uses the curve at that model's date.

1. **Model 7 is about six weeks ahead at the central estimate.** Its 90% range includes the scenario curve. All AECI estimates share one calibration, so they provide correlated evidence.
2. **ECI and AECI diverge for recent models.** They differ by less than two points on the seven measured Claude models both score. The difference grows to ten points for Opus 5.5.
3. **Coding coverage alone does not explain the gap.** Indexes using only software or agentic benchmarks predicted METR worse than the full ECI.
4. **The validation set is small.** The ECI ranges held 11 of 12 forward tests. Three of five AECI results fell inside their ranges.

## Anthropic's projections to 300

The [Anthropic Institute post](https://www.anthropic.com/research/acceleration-in-ai-capabilities) and [working paper](https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf#page=5) simulate AI research without deliberate efforts to slow progress. Compute elasticity measures the percentage change in research output from a 1% increase in compute, holding other inputs fixed. The two main groups differ in whether that effect changes over time.

| Scenario | Median month at 300 AECI | Cases reaching 300 by end of 2028 |
|---|---|---|
| Rising compute elasticity | January 2028 | 94% of 108 |
| Constant compute elasticity | February 2029 | 44% of 108 |
| Both groups combined | June 2028 | 69% of 216 |

These are shares of parameter combinations. They do not assign probabilities to future events. [Section 7](https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf#page=30) gives the combined median. The diamond marks that month at 300, with no invented combined path. The two colored curves are pointwise medians. Shading covers the middle half of each group on each date. The dotted reference extends the fitted 2026 pace of 32.3 points per year, reaching 300 in June 2030.

The three optional uneven-progress paths illustrate slower improvement on certain research tasks. When those tasks account for 2% or 10% of initial research spending, the chart implies crossings around June 2028 or April 2029. When the slowest tasks are also the hardest 2%, the crossing moves to roughly October 2030. Only the first crosses by the end of 2028. These examples are separate from the 216 cases.

**Reading the paper.** [Figure 1](https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf#page=2) provides 21 observations. The extraction script maps the marker centers to dates using the January 2024 and January 2027 ticks and to AECI using the 110 and 200 ticks. The stored hundredths preserve the graph coordinates for replication. They overstate the precision of the underlying index. The three hollow markers, Opus 5, Mythos 5.1 and Model 5, belong in the model history even though the authors excluded them from their trend.

[Figure 2](https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf#page=5) uses evenly spaced year ticks. We keep its median line vertices, sample the band edges and uneven paths every five points, and interpolate at 300. Fitted paths start on November 10 slightly below the measured Model 7 score. Only the crossing month is meaningful. The task-horizon view shows only the blue rising-elasticity median, translated using the same log fit as the models. This conversion is the tracker's extrapolation. The paper projects AECI and discusses **50%** success as an illustration. It provides no p80 forecasts.

## ECI estimate

**Fit.** Ordinary least squares of ln(p80 hours) on Epoch ECI, for the 20 models released since 2023 that have both a published METR p80 and an Epoch score:

ln(p80) = −22.1910 + 0.14429 × ECI, with R² 0.970, residual SD 0.317, and a leave-one-out error factor of 1.40.

The fit is descriptive, and it depends on one snapshot of Epoch's scores. Epoch refits all scores jointly, so a refresh must replace every row at once.

**Range.** The 90% range is a Monte Carlo predictive interval. Each draw takes one of Epoch's 500 joint posterior score sets, refits the line, and adds model-to-model scatter. METR's own sampling error is left out of the headline range. Adding it, by resampling METR's tasks within task families, widens Astra to 2.7–30.9 h. That reconstruction matches METR's published p80s within 0.04%.

**Backtest.** Each model from o1 onward was predicted using only models released before it.

| Predictor | RMSE factor | Bias factor |
|---|---:|---:|
| ECI, all earlier models | 1.44 | 0.93 |
| ECI, last 10 models | 1.39 | 0.94 |
| Last measured model + 5 ECI points per doubling | 1.35 | 0.97 |
| Release date only | 1.92 | 1.50 |

ECI clearly beats the release date. The three ECI variants are too close to separate on 12 tests, so the chart keeps the simplest one. The range held 11 of 12 results, both with the classical interval and with the Monte Carlo interval. The miss was GPT-5.4.

| Model | Released | Actual ÷ predicted |
|---|---|---:|
| o1 | 2024-12-05 | 0.82 |
| Claude 3.7 Sonnet | 2025-02-24 | 1.61 |
| o3 | 2025-04-16 | 1.40 |
| Claude Opus 4 | 2025-05-22 | 1.56 |
| Claude Opus 4.1 | 2025-08-05 | 1.20 |
| GPT-5 | 2025-08-07 | 0.81 |
| Gemini 3 Pro | 2025-11-18 | 0.77 |
| Claude Opus 4.5 | 2025-11-24 | 0.88 |
| GPT-5.2 | 2025-12-11 | 0.81 |
| Claude Opus 4.6 | 2026-02-05 | 0.67 |
| Gemini 3.1 Pro | 2026-02-19 | 0.94 |
| GPT-5.4 | 2026-03-05 | 0.45 |

The last 7 all came in below prediction, with a geometric mean of 0.74, which is a warning that the line may run high. Mythos Preview (early) points the other way: it has no Epoch score, and on an interpolated score of 159.6 it came in at 1.35× the prediction.

**Sensitivity of the Astra estimate.** These are alternatives, not a distribution.

| Variant | Astra p80 | Note |
|---|---:|---|
| Last 10 models only | 3.6 h | |
| Quadratic in ECI | 4.1 h | curvature p = 0.083 |
| 5 points per doubling, from GPT-5.4 | 4.3 h | |
| Quadratic with interpolated Mythos | 6.0 h | curvature p = 0.24 |
| Line × recent backtest bias | 6.7 h | |
| OpenAI models only | 6.8 h | |
| **Pooled line (shown)** | **9.0 h** | |
| Drop tasks under 4 minutes | 9.2 h | METR-flagged modelling choice |
| Add interpolated Mythos to the line | 9.6 h | |
| Theil-Sen robust line | 12.0 h | |
| Drop tasks under 1 minute | 12.1 h | METR-flagged modelling choice |
| 5 points per doubling, from interpolated Mythos | 11.5 h | |
| Claude models only | 13.6 h | |

Vendor intercepts (p = 0.89) and a release-date term (p = 0.63) add nothing significant, so the pooled line stays.

## Does a coding-focused index do better?

No, on the data available. Domain indexes were built the way Epoch builds its domain-specific ECI: hold benchmark parameters fixed and refit each model's capability on a subset. The benchmark lists were chosen before looking at results.

| Index | Models | R² | LOO factor | Published ECI on same models | Astra p80 |
|---|---:|---:|---:|---|---:|
| ECI without METR's own benchmark | 20 | 0.970 | 1.39 | 0.971, 1.40 | 9.1 h |
| Software engineering benchmarks | 16 | 0.904 | 1.68 | 0.955, 1.44 | 11.4 h |
| Agentic benchmarks | 11 | 0.811 | 1.82 | 0.920, 1.52 | 5.6 h |

METR's data enters ECI as one benchmark, but removing it barely changes the estimate, so target leakage is negligible. Astra's ECI uses 24 benchmarks, 7 of them agentic: APEX-Agents, EBR-bench, FrontierCode, FrontierSWE, GSO-Bench, MirrorCode and Remote Labor Index.

This doesn't prove that better long-horizon coding tests would add nothing. It shows that the ones already in Epoch's data don't predict METR's results better than the full index.

## AECI estimate

AECI is Anthropic's fork of ECI, built mostly on internal benchmarks. Anthropic says its scores are not directly comparable with Epoch's, so the two never share a fit.

**Fit.** The calibration uses eight Claude models with published p80s, including the early Mythos Preview snapshot. The December fit gives ln(p80 hours) = −21.7863 + 0.14107 × AECI, with R² 0.977 and residual SD 0.323.

**Dates and names.** All observations use the paper's December 4 scale. [Kaplan's chart](https://www.anthropic.com/research/measuring-capabilities-pacing-frontier) confirms the November point at 186.3 and supplies the same-fit Opus 4.7 and 4.8 scores used in the interpolation check. The [December risk update](https://anthropic.com/dec-2026-aird-risk-update) explains that the August report's Model 2 is now Model 2 early. Both snapshots appear in Figure 1. A later snapshot of the former Model 3 became [Mythos 5.2](https://www.anthropic.com/claude-fable-and-mythos-5-2). We show Mythos 5.2 once per view. Figure 1 omits Model 1 and a separate Model 3 score, so we cannot assign either a point on this fit.

**GPT-6.2 Astra.** [Kaplan’s Figure 2](https://www.anthropic.com/research/measuring-capabilities-pacing-frontier) reports 176.4 AECI for this model at public settings. Both views use [November 17, 2026](https://deploymentsafety.openai.com/gpt-6-2-astra-sol), its public release date. The square marks this observation. The hours come from the tracker’s eight-Claude fit. Anthropic tested Claude at its best internal settings, so this comparison is approximate. No model-specific error bar was published for Astra. Its 90% prediction interval uses the Student-t calculation below with the score fixed. It omits both score error and uncertainty about applying a Claude fit to OpenAI models. The separate GPT-6 Astra point uses Epoch ECI.

**Refits.** Each refit moves the whole scale. We refit the calibration each time. The December results show how much even the task estimates can change.

| Fit | Line slope | Opus 5 score → p80 | Opus 5.5 score → p80 |
|---|---:|---:|---:|
| July | 0.182 | 162.10 → 9.2 h | |
| September | 0.168 | 165.18 → 10.1 h | 169.36 → 20.3 h |
| October | 0.149 | 169.33 → 9.8 h | 174.56 → 21.3 h |
| December | 0.147 | 170.73 → 12.3 h | 177.37 → 32.7 h |

This comparison uses the seven calibrators common to all four fits. Adding Mythos Preview (early) lowers Opus 5.5 to the displayed 25.4 h.

**Uncertainty.** The paper gives no per-model local ranges. We approximate them with the violet bars in Figure 2.1.1.A of the [December risk update](https://anthropic.com/dec-2026-aird-risk-update). That report uses a slightly later fit. We take only widths relative to each marker, never score levels. Local error measures movement relative to three previous releases. It avoids counting movement of the whole scale twice, but can miss shifts between earlier and later models.

The [frozen input](data/aeci-2026-12-04.json) stores the lower and upper distances in points as `localError`. The extracted 2048 × 1317 image has about 8.62 pixels per point. A marker can hide the end of a bar. We use 1.5 points for obscured lower ends on Mythos 5, Mythos 5.2, Model 4 and Model 5, and 3.8 points for the upper end of Mythos 5.2 obscured by Model 4. These choices approximate the extent of the occlusion. Model 7's local distances are about 3.0 below and 5.0 above.

For each Claude estimate the script draws 40,000 standard normal values and scales each side by its distance divided by 1.96. It predicts log hours at each perturbed score and adds Student-t prediction error with six degrees of freedom. The 5th and 95th percentiles give the reported range. It is conditional on this calibration and does not account for different refits or METR sampling error. The shaded projection bands in the AECI view describe a different quantity.

**How it compares with ECI.** On the same seven Claude models both fits have R² about 0.972. Leave-one-out error factors are 1.55 for AECI and 1.52 for ECI. The seven-model AECI fit predicts Mythos Preview (early) at 4.56 h against a measured 3.10 h. In five forward tests, actual divided by predicted was 1.38, 1.05, 0.55, 0.42 and 0.68. Three of five fell inside the 90% range.

| Model | AECI | ECI | Gap | METR p80? |
|---|---:|---:|---:|---|
| Claude 3 Opus | 124.16 | 125.63 | -1.47 | yes |
| Claude 3.5 Sonnet | 130.00 | 130.00 | 0.00 | yes |
| Claude 3.5 Sonnet (October 2024) | 132.94 | 133.42 | -0.48 | yes |
| Claude 3.7 Sonnet | 140.47 | 140.99 | -0.52 | yes |
| Claude Opus 4 | 143.49 | 142.83 | 0.66 | yes |
| Claude Opus 4.5 | 151.75 | 151.82 | -0.07 | yes |
| Claude Opus 4.6 | 157.63 | 156.30 | 1.33 | yes |
| Claude Opus 4.7 | 161.10 | 157.55 | 3.55 | no |
| Claude Opus 4.8 | 164.40 | 159.89 | 4.51 | no |
| Claude Opus 5 | 170.73 | 164.45 | 6.28 | no |
| Claude Mythos 5.1 / Fable 5.1 | 174.58 | 166.90 | 7.68 | no |
| Claude Opus 5.5 | 177.37 | 168.36 | 9.01 | no |

On Epoch's index Opus 5.5 is 8.1 h (3.8–16.1 h), against 25.4 h on AECI. Neither fit has measured p80s that high to test against.

## AI 2027 scenario curve

**Checked against its authors.** The curve matches the [authors' grading sheet](https://docs.google.com/spreadsheets/d/1JfEJRIwGe7fSCIW14eC7q0sEhVWHEdetykVh9g9XnF8/edit?gid=1928509176#gid=1928509176):

| Check | Curve | Authors |
|---|---:|---:|
| At publication (2025-04-03) | 15.4 min | 15 min |
| At 2026.30 | 221 min | 231 min |
| Reaches 279 min | 2026.364 | 2026.35 |

Beyond the authors' graded window it is a mathematical continuation of their trajectory.

**Rebased to TH1.1.** The curve is on METR's older TH1.0 scale, and the published points are on TH1.1, so they can't be compared directly. The curve is scaled so that it matches TH1.1 at Claude 3.7 Sonnet, the best model when AI 2027 was published: 12.09 min ÷ 15.44 min = 0.783. The authors make the same adjustment with 2/3, from 15 to 10 min. METR's current file gives 12.09 min, so the chart uses that.

A constant factor is an approximation. The TH1.1 ÷ TH1.0 ratio across 15 models ranges from 0.37 to 1.37, and it rises over time. The authors note that they care more about the pace of progress than absolute values. Any comparison with the curve carries this uncertainty, on top of the ranges below.

**Weeks relative to the curve**, comparing each model's date with when the curve reached its estimate:

| Point | Central | From its range | With authors' 2/3 |
|---|---:|---:|---:|
| Mythos Preview (early), measured | 3.0 ahead | 13.1 ahead to 7.3 behind | 5.3 ahead |
| GPT-6 Astra, ECI | 5.0 behind | 2.3 ahead to 14.3 behind | 3.2 behind |
| GPT-6.3 Astra, ECI | 9.7 behind | 2.7 behind to 18.1 behind | 8.1 behind |
| Mythos Preview, AECI | 13.3 ahead | 23.6 ahead to 2.0 ahead | 15.3 ahead |
| Mythos 5, AECI | 7.6 ahead | 16.6 ahead to 2.7 behind | 9.4 ahead |
| Model 2 early, AECI | 6.4 ahead | 15.1 ahead to 3.4 behind | 8.1 ahead |
| Opus 5, AECI | 2.4 ahead | 11.6 ahead to 7.7 behind | 4.3 ahead |
| Mythos 5.1, AECI | 2.6 ahead | 10.9 ahead to 6.9 behind | 4.1 ahead |
| Model 2, AECI | 7.7 ahead | 16.0 ahead to 1.6 behind | 9.3 ahead |
| Opus 5.5, AECI | 3.3 ahead | 11.4 ahead to 5.9 behind | 4.7 ahead |
| Mythos 5.2, AECI | 1.0 behind | 7.0 ahead to 9.4 behind | 0.3 ahead |
| Model 4, AECI | 8.1 ahead | 15.7 ahead to 0.1 ahead | 9.4 ahead |
| Model 5, AECI | 2.3 ahead | 10.0 ahead to 6.1 behind | 3.7 ahead |
| Model 6, AECI | 4.1 ahead | 11.3 ahead to 4.1 behind | 5.3 ahead |
| Model 7, AECI | 6.4 ahead | 14.1 ahead to 1.6 behind | 7.6 ahead |
| GPT-6.2 Astra, AECI | 6.0 behind | 1.4 ahead to 15.0 behind | 4.6 behind |

The ranges for Mythos Preview and Model 4 lie above the curve, the latter by just one day at the lower bound. That difference is too small to interpret given uncertainty about the conversion. The measured early Mythos Preview range includes the curve.

Task horizons use public dates for named models and first internal deployment dates for numbered models. The AECI view uses internal dates for Claude, following Figure 1, and the public date for GPT-6.2 Astra. For example, Mythos 5.2 plots on September 22 in AECI points and November 9 in task hours.

## Other evidence checked

**GPT-5.6 Sol.** METR's direct measurement is a p50, not a p80, and it isn't plotted: no model-independent conversion exists, and METR called none of its Sol numbers robust. It is still a useful check. A p50 fit on ECI predicts 20.9 h (12.4–35.3 h). METR found 11.3 h (95% CI 5–40 h) under standard scoring, and 71 h (13–11,400 h) when discarding cheating attempts. Both are consistent with the fit, but the intervals are wide enough to be a weak test.

**METR's acceleration assessment.** METR estimates that Anthropic's AECI has grown 1.9× as fast since October 2025 (95% CI 1.5–2.8×), and would not be surprised by 1.3× or 3×. Its own comparison across calibrations and model sets runs from 0.99× to 1.90×, with Epoch's ECI on public models at the bottom and AECI on Anthropic models at internal release dates at the top. Its robustness analyses of AECI find 1.1× to 2.9×. METR says the AECI trend could be partly an artifact of overfitting to the benchmarks, and that Anthropic redacted a majority of the evidence it found most informative. In August, AI Futures estimated overall AI R&D uplift at 1.2–1.26×.

## What changed from the September 7 audit

The audit (commit `453ed64`) was right about the main problems. Where later analysis replaced part of it, the reason is below.

| Audit decision | Now | Why |
|---|---|---|
| Compute the fit from dated data, not a hard-coded line | Kept | The old line can't be reproduced |
| No converted GPT-5.6 Sol point | Kept | See above |
| Label Epoch intervals as 90% | Kept | That is Epoch's level |
| Separate AECI series | Kept | Anthropic says the scales aren't comparable |
| Pan and zoom, with viewport tests | Kept | Still useful |
| Red curve flagged as an unvalidated reconstruction | Changed | It matches the authors' numbers, but it needed a TH1.1 rebase |
| "Index + fit envelope" bounds, with no joint coverage claim | Replaced | The Monte Carlo interval is a joint 90% range, and it held 11 of 12 forward tests |
| "Estimate bounds" selector, uncertainty on by default | Removed | Clutter; uncertainty is now one toggle, off by default |
| Frozen refit of ECI without METR, on the September input | Retired | Same question answered on November data: 9.1 h against 9.0 h |
| Frozen METR bootstrap artifacts | Retired | Regenerated by the pipeline from the same task data |
| Four separate documents | Consolidated | This file |

## Limitations

- **Extrapolation.** Astra sits 11 ECI points above the highest calibration model. Opus 5.5 and Model 7 sit 13 and 22 AECI points above theirs. The intervals assume the line keeps holding, and the sensitivity table shows it may not.
- **METR's measurement limits.** METR treats measurements above 16 h as unreliable, and its horizon page has been marked as no longer actively updated since 2026-09-08. Estimates above 16 h can't currently be confirmed with those tasks.
- **Benchmark saturation.** METR says Anthropic's internal benchmarks are increasingly saturated: Model 4 scores above 50% on all of those it was tested on. METR finds its acceleration estimate reasonably robust to this, but that is a claim about the trend, not about one model's score. The December risk update also reports much lower benchmark information near Model 7 than around AECI 150.
- **Harness and effort.** Epoch aggregates reasoning settings, so a METR run and an Epoch score may not use the same configuration.
- **Vendor-run index.** AECI relies mostly on internal benchmarks that outsiders can't inspect.
- **Assumption behind the AECI ranges.** The local score errors are approximate and the intervals omit shifts across refits. The 7-model refit comparison shows substantial sensitivity in December.
- **Few data points.** There are 12 ECI forward tests and 5 for AECI. Neither can establish calibration precisely.

## Reproducing

```bash
python3 -m venv .venv && .venv/bin/pip install numpy scipy pyyaml
.venv/bin/python scripts/horizon_analysis.py
npm test
```

The Python analysis reads [the December snapshot](data/aeci-2026-12-04.json) and generates the site data and full results. The tests check the JavaScript fit, model dates, scenario comparisons and crossing months. To independently check all 21 coordinates and rebuild the projection paths, run the following in the same environment.

```bash
.venv/bin/pip install pymupdf
curl -fsSL 'https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf' -o /tmp/ai2027-working-paper.pdf
.venv/bin/python scripts/extract_aeci_paths.py /tmp/ai2027-working-paper.pdf
npm test
```

The extraction script checks the source PDF's SHA-256 before using its drawing order. A revised paper needs a fresh review of the figures.

| Input | Source |
|---|---|
| `metr-benchmark-results-1_1.yaml.gz`, `metr-benchmark-results-1_0.yaml.gz` | METR's published results |
| `metr-task-results-2026-09-07.json.gz`, `metr-task-bootstrap-source.json` | METR's task-level results, with the model mapping |
| `epoch-eci-draws-2026-12-17.json.gz` | Epoch's ECI scores and 500 posterior draws |
| `epoch-eci-observations-2026-12-17.json.gz` | Epoch's benchmark parameters and observations |
| `aeci-fits.json` | Earlier July, September and October AECI fits used for sensitivity checks |
| `aeci-2026-12-04.json` | December scores, dates, calibration matches and local uncertainty estimates |

## Sources

- METR: [Time horizons](https://metr.org/time-horizons/), [TH1.1 results](https://metr.org/assets/benchmark_results_1_1.yaml), [TH1.1 announcement](https://metr.org/blog/2026-01-29-time-horizon-1-1/), [GPT-5.6 Sol report](https://metr.org/blog/2026-06-26-gpt-5-6-sol/), [Claude Opus 5.5 evaluation](https://metr.org/blog/2026-09-22-claude-opus-5-5/), [AI R&D acceleration assessment](https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/), [note on redactions](https://x.com/METR_Evals/status/2118412194702598339)
- Epoch AI: [ECI](https://epoch.ai/eci), [methodology](https://epoch.ai/data/eci-documentation/methodology), [domain-specific ECI](https://epoch.ai/data/eci-documentation/domain-specific-eci), [model scores](https://epoch.ai/data/benchmarked_models.csv), [posterior draws](https://epoch.ai/data/eci_bootstraps.json), [benchmark parameters](https://epoch.ai/data/eci_benchmarks.csv), [benchmark observations](https://epoch.ai/data/processed_data_for_eci.csv)
- Anthropic: [Claude Opus 5 system card](https://www-cdn.anthropic.com/c5fbac3f0b1280a933ebd26d3cb8bb9f5bdeaf48/Claude%20Opus%205%20System%20Card.pdf), [Claude Opus 5.5 system card](https://www-cdn.anthropic.com/fc1b44717c85dc068bc6ba5024219938094694bd/Claude%20Opus%205.5%20System%20Card.pdf)
- AI Futures Project: [Q2.5 2026 timelines update](https://blog.aifutures.org/p/q25-2026-timelines-update-uplift), [grading sheet](https://docs.google.com/spreadsheets/d/1JfEJRIwGe7fSCIW14eC7q0sEhVWHEdetykVh9g9XnF8/edit?gid=1928509176#gid=1928509176)
