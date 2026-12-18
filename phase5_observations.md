# Phase 5 — Locked holdout evaluation

**Source:** executed `criteo_uplift_phase5_result.ipynb`, cells 3–15. This report describes saved outputs, not a new run. All dollar amounts are hypothetical incremental campaign economics, not observed revenue or spending.

## Executive conclusion

The validation-selected policies generalize to the held-out population. Under assignment pricing, concentrated targeting produces substantial estimated incremental profit versus the frozen random comparator. Under exposure pricing, nearly blanket targeting is competitive unless budget is tight. Conventional response and reachability scores remain competitive with sophisticated causal learners; holdout ranking results do not establish that any model is statistically superior. A persistent IPW–AIPW gap warrants explicit qualification of the causal and economic claims.

## Reproducibility and numerical integrity

- The frozen split and original policy/prediction provenance were checked; all 15 reloaded validation score arrays had maximum absolute difference **0**.
- Phase 4's JSON serialization rounded thresholds. For the reachability rule, the stored threshold was 0.00098228104773900003 vs recovered 0.00098228104773880314. The difference (~1.97e-16) excluded 9,521 identical boundary scores. Validation-only reconstruction restored the intended count exactly.
- Policies 0, 3, 4 already matched; 1, 2, 6 each recovered one row; 5, 7, 8, 9 each recovered 9,521 rows (the same reachability rule, not four distinct populations). All ten passed repair checks. No retraining or test-driven threshold selection is shown.
- Audit caveat: the executed notebook's export hashes `lockpath` (the original policy file), not the corrected JSON actually used. Preserve both files and the repair CSV and record both hashes for publication. Also, the corrected JSON is a list, whereas the original is a config/policies object. The executed repair cell relies on variables from earlier interactive runs; it is not a clean restart recipe by itself.

## Holdout population and balance

| Metric | Result |
|---|---:|
| Test rows | 2,793,907 |
| Assignment rate | 84.9792% |
| Conversions | 8,004 |
| Visits | 130,745 |
| Exposures | 85,537 |
| Largest absolute SMD | 0.050654 (f3) |

Controls had no exposure (assertion passed). Observed covariate balance is broadly good, but small SMDs need not imply exact conditional randomization. Phase 1 used full-population aggregate outcomes, including the holdout; thus this is a locked policy holdout, not a wholly unseen dataset in every respect.

## Estimator diagnostics

Effects are percentage points, rounded from displayed output.

| Outcome | Raw difference | IPW (p=.85) | AIPW (p=.85) | IPW (empirical p) | AIPW (empirical p) |
|---|---:|---:|---:|---:|---:|
| Conversion | 0.1148 | 0.1144 | 0.0952 | 0.1148 | 0.0952 |
| Visit | 1.0181 | 1.0117 | 0.7096 | 1.0181 | 0.7096 |
| Exposure | 3.6027 | 3.6018 | 3.5215 | 3.6027 | 3.5215 |

Changing the marginal propensity does not resolve the discrepancy. The verified identity is AIPW − IPW = (p − Z)(m1/p + m0/(1−p)) for outcomes. Mean adjustments were −0.000192 (SE 0.000029) for conversion and −0.003021 (SE 0.000192) for visit, in probability units. This persistent, nontrivial adjustment is a diagnostic signal, not proof that either estimator is correct. Possible explanations include conditional assignment imbalance, pooled trial heterogeneity or other design features; trial IDs are unavailable. Under correct constant randomized propensity and independent holdout sampling, the adjustment should average to zero in expectation. Avoid claiming doubly robust estimation resolves this issue automatically. Report both estimators, and seek dataset-design documentation before stronger claims. Intervals assume independent rows; unknown clustering may invalidate nominal coverage.

## Locked policy performance: primary AIPW

V=$50 per incremental conversion, cost=$0.05 per assignment or exposed user. Target fraction is the realized test share; predicted spend is based on assignment counts or model-predicted exposure, estimated spend uses causal exposure estimates. CI below is pointwise 95% for profit; gain interval is Bonferroni-adjusted across ten frozen policies against the **validation-frozen budget-random comparator**, not necessarily exactly test-budget matched. Values rounded from displayed outputs.

| ID | Cost basis | Budget | Model | Target % | Predicted spend | Estimated spend | Profit | Profit 95% CI | Gain vs frozen random | Adjusted gain CI |
|---:|---|---:|---|---:|---:|---:|---:|---|---:|---|
| 0 | Assignment | Unlimited | Response | 10.94 | 15,283 | 15,283 | 100,403 | 82,502–118,304 | 101,140 | 78,293–123,986 |
| 1 | Assignment | 1,000 | Response | 0.71 | 986 | 986 | 40,684 | 28,101–53,267 | 40,732 | 22,839–58,625 |
| 2 | Assignment | 5,000 | Response | 3.57 | 4,989 | 4,989 | 89,286 | 73,113–105,459 | 89,525 | 67,184–111,867 |
| 3 | Assignment | 10,000 | DR | 6.00 | 8,381 | 8,381 | 91,020 | 74,220–107,819 | 91,422 | 68,791–114,053 |
| 4 | Assignment | 25,000 | Response | 10.94 | 15,283 | 15,283 | 100,403 | 82,502–118,304 | 101,140 | 78,293–123,986 |
| 5 | Exposure | Unlimited | Reachability | 96.89 | 4,909 | 4,917 | 127,959 | 108,578–147,341 | −12 | −246–222 |
| 6 | Exposure | 1,000 | Response | 2.34 | 991 | 991 | 82,026 | 66,717–97,336 | 56,055 | 38,238–73,872 |
| 7 | Exposure | 5,000 | Reachability | 96.89 | 4,909 | 4,917 | 127,959 | 108,578–147,341 | −12 | −246–222 |
| 8 | Exposure | 10,000 | Reachability | 96.89 | 4,909 | 4,917 | 127,959 | 108,578–147,341 | −12 | −246–222 |
| 9 | Exposure | 25,000 | Reachability | 96.89 | 4,909 | 4,917 | 127,959 | 108,578–147,341 | −12 | −246–222 |

All assignment policies and tight-budget exposure policy have positive adjusted lower gain bounds under stated assumptions. Near-blanket exposure policies do not; no evidence of meaningful improvement over frozen random. The repeated policies are identical decisions evaluated under different budget labels, not independent successes. Predicted budgets are met; IPW estimated exposure spend is $1,025.53 for the $1,000 policy and $5,028.94 for the $5,000 policy, illustrating that model-based feasibility is not guaranteed. AIPW estimates meet these budgets, but neither is observed spend under deployment.

### IPW sensitivity

| Policy IDs | IPW profit | IPW gain vs frozen random | Adjusted gain CI |
|---|---:|---:|---|
| 0,4 | 127,658 | 125,442 | 100,755–150,129 |
| 1 | 52,837 | 52,693 | 32,186–73,200 |
| 2 | 113,364 | 112,644 | 88,150–137,137 |
| 3 | 117,207 | 115,998 | 91,210–140,787 |
| 5,7,8,9 | 154,697 | 11 | −223–246 |
| 6 | 103,367 | 71,974 | 52,325–91,624 |

Qualitative conclusions are robust to the two estimators, while dollar estimates differ materially. For example, unrestricted assignment profit falls from validation AIPW $109,641 to holdout $100,403 (~8.4%); the $1,000 exposure policy falls from $90,763 to $82,026 (~9.6%). These are comparisons of similar-sized but different cohorts, not formal tests of deterioration.

## Ranking generalization

| Model | Conversion IPW Qini | Conversion AIPW Qini | Visit IPW Qini | Visit AIPW Qini |
|---|---:|---:|---:|---:|
| Reachability | .000499 | .000405 | .004614 | .003009 |
| Response | .000509 | .000415 | .004340 | .002882 |
| S | .000473 | .000388 | .004710 | .003104 |
| T | .000345 | .000294 | .004477 | .002811 |
| DR | .000488 | .000395 | .004626 | .003041 |
| R | .000479 | .000388 | .004651 | .003076 |

Response leads conversion and S leads visit on both estimators in the descriptive holdout table. This is not a new selection rule or a paired significance test. Qini is the area above the random gain line, in incremental outcomes per eligible user; AUUC adds half the overall estimated effect. Holdout curve interpolation is descriptive, not an implementable tie-splitting policy. Full 101-point curves and repricing grid (V=10,50,100; c=.01,.05,.25) were exported by the notebook but individual repricing values are not displayed in the uploaded notebook; use the actual JSON for the website rather than fabricating these values.

## Publication recommendations

1. Present assignment vs exposure pricing as the principal business insight; show confidence intervals and both estimators.
2. Explain reachability vs responsiveness from Phase 3, with IV assumptions and uncertainty. Do not claim individual complier labels or identified individual causal effects.
3. Keep validation model/policy selection and holdout results visibly separate. No test retuning. For interactive repricing use the fixed policies, not a newly optimized holdout threshold.
4. Distinguish expected exposure cost from realized impression billing; exposure is binary and the dataset has no actual campaign prices.
5. Publish aggregate JSON, code, methodology and audit metadata only. Keep row-level data, model predictions, and full Parquet outside the static website. Verify licensing before redistribution.
6. Preserve the original and corrected policy artifacts and hashes. Document conditional propensity uncertainty, lack of trial IDs, rare conversion outcomes and row-independence assumptions.
