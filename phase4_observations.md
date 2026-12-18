# Phase 4 — Compliance-aware advertising policy optimization

## Scope and design
Source: executed `criteo_uplift_phase4_result.ipynb`, cells 2–12. Validation only: 2,797,221 rows, 84.9892% assigned, 8,197 conversions, 131,417 visits, 85,627 exposed users. Frozen split and validation labels verified. No final test scoring. All dollars are hypothetical incremental values, not realized revenue or actual campaign costs.

The experiment uses assignment propensity 0.85. With one-sided exposure, assignment effect τ and reachability c, expected net value is `Vτ − C_A` for cost per assignment and `Vτ − C_E c` for cost per exposed user (not per impression). Default V=$50, both costs=$0.05. Ten rankings (six base scores and four net-value scores), tied-score thresholds, 101-point fraction grid plus budget boundaries. 3,112 curve records. AIPW selects rules; IPW evaluates the same rules as sensitivity. No advertising and blanket are endpoints. Random baseline is an expected Bernoulli policy matched to predicted spend or target volume. Budget feasibility uses predicted costs, not actual spending.

## Estimator audit
| Outcome | Control rate | Assigned rate | Raw difference | IPW | AIPW |
|---|---:|---:|---:|---:|---:|
| Conversion | 0.001996 | 0.003095 | 0.001100 | 0.001098 | 0.000980 |
| Visit | 0.038111 | 0.048548 | 0.010437 | 0.010404 | 0.007629 |
| Exposure | 0 | 0.036018 | 0.036018 | 0.036013 | 0.035221 |

Conversion AIPW is about 11% below IPW; visit AIPW is about 27% below IPW. Both estimators are appropriate under known randomization assumptions, but this gap deserves an audit, not an automatic preference for the larger or smaller estimate. Nuisance arm averages (observed vs predicted): conversion control 0.001996 vs 0.001938; assigned 0.003095 vs 0.003122; visit control 0.038111 vs 0.038421; assigned 0.048548 vs 0.048712. Close arm calibration alone does not establish cross-arm balance of predicted potential outcomes. The Phase 5 notebook checks the exact IPW/AIPW adjustment identity and empirical propensity sensitivity. The gap might reflect chance covariate imbalance, variation in assignment mechanisms or model/estimator issues; the notebook does not establish its cause. No trial IDs available for cluster-level inference.

## Default scenario: selected validation policies
All fractions rounded as displayed. Profit and spend in USD; incremental conversions are estimated counts, not observed counts.

| Cost basis | Budget | Winner | Fraction | Predicted spend | AIPW spend | AIPW conversions | AIPW profit | IPW profit |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| Assignment | Unlimited | Response-only | 11.00% | 15,384.55 | 15,384.55 | 2,500.51 | 109,640.97 | 125,184.08 |
| Assignment | 1,000 | Response-only | 0.71% | 1,000 | 1,000 | 1,158.40 | 56,919.96 | 60,901.96 |
| Assignment | 5,000 | Response-only | 3.57% | 5,000 | 5,000 | 2,090.18 | 99,508.77 | 111,529.41 |
| Assignment | 10,000 | DR-learner | 6.00% | 8,391.55 | 8,391.55 | 2,312.59 | 107,238.03 | 125,020.21 |
| Assignment | 25,000 | Response-only | 11.00% | 15,384.55 | 15,384.55 | 2,500.51 | 109,640.97 | 125,184.08 |
| Exposure | Unlimited | Reachability-only | 96.92% | 4,927.38 | 4,923.62 | 2,743.58 | 132,255.43 | 148,671.47 |
| Exposure | 1,000 | Response-only | 2.35% | 999.98 | 1,004.12 | 1,835.34 | 90,762.68 | 100,883.80 |
| Exposure | 5,000 | Reachability-only | 96.92% | 4,927.38 | 4,923.62 | 2,743.58 | 132,255.43 | 148,671.47 |
| Exposure | 10,000 | Reachability-only | 96.92% | 4,927.38 | 4,923.62 | 2,743.58 | 132,255.43 | 148,671.47 |
| Exposure | 25,000 | Reachability-only | 96.92% | 4,927.38 | 4,923.62 | 2,743.58 | 132,255.43 | 148,671.47 |

### Interpretation
- Assignment charging makes broad targeting expensive. Blanket profit is −$2,835.12 under AIPW versus +$13,687.97 under IPW: even the sign is estimator-sensitive. Selective targeting is substantially more attractive under both estimators. The unconstrained response policy assigns 307,691 users (11%), with AIPW profit $109,640.97 and pointwise interval [$91,152.01, $128,129.93].
- Exposure charging makes broad targeting relatively cheap: predicted blanket exposure spend $4,931.41. The near-blanket reachability policy is only $155.58 above AIPW blanket profit ($132,099.84). This is not evidence of economically meaningful superiority to blanket. Its gain against budget-matched random is also small and uncertain.
- Tight budgets create value for selectivity even under exposure charging. At $1,000 predicted exposure budget, the response policy estimates $90,762.68 AIPW profit, but estimated exposure spend is $1,004.12 (IPW $1,037.76). At $5,000 the near-blanket policy has IPW spend $5,034.41, again above budget. Predicted feasibility is not a hard guarantee.
- The $10k assignment DR policy spends only $8,391.55. Maximizing profit is not equivalent to exhausting the budget. Net-value ranking with constant assignment cost is identical in ordering to the corresponding uplift learner, so it is not a distinct algorithm in that scenario.
- Response and reachability dominate most selected scenarios; the advanced DR learner wins one default budget. Qini rankings alone cannot determine economic winners. No superiority claim over all alternatives is justified before independent evaluation.

## Paired gains against frozen budget-matched random (AIPW)
| Policy | Random profit | Gain | Pointwise 95% CI | Break-even conversion value |
|---|---:|---:|---|---:|
| Assignment unlimited / $25k | −311.86 | 109,952.83 | [93,476.92, 126,428.74] | 6.15 |
| Assignment $1k | −20.27 | 56,940.23 | [44,126.41, 69,754.06] | 0.86 |
| Assignment $5k | −101.35 | 99,610.13 | [83,451.47, 115,768.79] | 2.39 |
| Assignment $10k | −170.10 | 107,408.14 | [91,197.39, 123,618.88] | 3.63 |
| Exposure unlimited / $5k+ | 131,992.09 | 263.33 | [−419.44, 946.11] | 1.79 |
| Exposure $1k | 26,786.99 | 63,975.69 | [51,019.62, 76,931.76] | 0.55 |

Volume matching and budget matching differ for exposure charging: at $1k exposure budget, same-volume random AIPW profit is $3,100.68, versus $26,786.99 for budget-matched random. The targeted cohort is substantially more reachable. Break-even value = estimated spend / positive incremental conversions; not a confidence bound. All intervals above are exploratory and conditional on selection; they do not correct validation optimization bias.

## Economic sensitivity: unconstrained validation winners
| Cost basis | Value | Cost | Model | Fraction | AIPW profit | IPW profit |
|---|---:|---:|---|---:|---:|---:|
| Assignment | 10 | .01 | Response | .1100 | 21,928.19 | 25,036.82 |
| Assignment | 10 | .05 | Response | .0357 | 15,901.75 | 18,305.88 |
| Assignment | 10 | .25 | Response | .0071 | 6,583.99 | 7,380.39 |
| Assignment | 50 | .01 | Reachability | .2998 | 126,824.85 | 143,830.40 |
| Assignment | 50 | .05 | Response | .1100 | 109,640.97 | 125,184.08 |
| Assignment | 50 | .25 | Response | .0357 | 79,508.77 | 91,529.41 |
| Assignment | 100 | .01 | Reachability | .3800 | 262,204.19 | 295,684.39 |
| Assignment | 100 | .05 | Response | .1200 | 235,148.94 | 266,197.14 |
| Assignment | 100 | .25 | DR | .0600 | 189,301.41 | 224,865.78 |
| Exposure | 10 | .01 | Reachability | .9692 | 26,451.09 | 29,734.29 |
| Exposure | 10 | .05 | Reachability | .5399 | 22,592.89 | 25,811.24 |
| Exposure | 10 | .25 | Net value / DR | .0429 | 13,772.32 | 15,962.55 |
| Exposure | 50 | .01 | Reachability | .9733 | 136,194.57 | 152,698.92 |
| Exposure | 50 | .05 | Reachability | .9692 | 132,255.43 | 148,671.47 |
| Exposure | 50 | .25 | Reachability | .5399 | 112,964.46 | 129,056.18 |
| Exposure | 100 | .01 | Reachability | .9733 | 273,373.94 | 306,404.80 |
| Exposure | 100 | .05 | Reachability | .9733 | 269,434.71 | 302,376.94 |
| Exposure | 100 | .25 | Reachability | .5399 | 250,022.77 | 282,762.06 |

Higher cost relative to conversion value generally reduces targeting breadth. At high exposure cost and low value, compliance-aware DR ranking wins this exploratory grid. That particular rule was not frozen for test, so it is a hypothesis, not a confirmed result. These are best grid candidates, not globally optimal policies; exposure ranking by net value need not solve a budget-constrained knapsack (benefit/cost ranking or constrained optimization would be additional candidates requiring separate validation). Grid construction includes budget boundary points even for unconstrained sensitivity. A minor prefix-grid implementation can include the first tie group above a tiny requested fraction; actual candidate size is used for budgets, so this does not invalidate frozen rules.

## Phase 5 protocol and limitations
1. Verify split, validation prediction hash and exact policy membership reproduction from saved models before opening holdout.
2. Evaluate the ten frozen rules without changing thresholds or random probabilities. Duplicate rules across budgets are not independent discoveries.
3. Report AIPW primary and IPW sensitivity, propensity audit, paired profit gains, multiplicity-conscious intervals, predicted and estimated budget feasibility. Add a test-covariate-only matched random diagnostic, separately labeled.
4. Reprice fixed rules across scenarios, never choose a new test winner. Export compact curves and tables for the website.
5. Phase 1 used full-population aggregate statistics, so the test is held out from model fitting and policy selection, not wholly unseen. IID intervals are approximate; pooled experimental structure, unknown actual costs, interference and external validity limit claims. No observed profit, no individual causal labels, no guarantee of spending or real deployment performance.

Artifacts retained: `phase4_frozen_policies.json`, `phase4_results.json`, Phase 2 frozen split/manifest/models, Phase 3 validation predictions/models. The executed notebook confirms successful export; the actual JSON/model artifacts were not uploaded here, so Phase 5 will verify them on Kaggle.
