# Criteo uplift — Phase 2 observations

## Status and provenance
Source: executed `criteo_uplift_phase2_result.ipynb`, cells 4, 6, 8, 10 and 14 (zero-based). All seven baseline training runs and the export cell completed. The final test outcomes were counted for split diagnostics but no test model scores or policy results were reported. All model comparisons below are validation-only.

## 1. Frozen experimental split

| Split | Control | Assigned | Total | Control conversions | Assigned conversions |
|---|---:|---:|---:|---:|---:|
| Train | 1,257,386 | 7,131,078 | 8,388,464 | 2,432 | 22,141 |
| Validation | 419,884 | 2,377,337 | 2,797,221 | 838 | 7,359 |
| Test | 419,667 | 2,374,240 | 2,793,907 | 793 | 7,211 |

Total: 13,979,592. The split is based on a seeded hash of row ordinal, independent of assignment and outcomes. Frozen split SHA-256: `de7ad6125582b316df132a44697af39263ff4cadad2e5eb1f751dab5b5da8a16`. Retain the actual artifact, not just its seed. Use the known assignment probability 0.85 throughout, subject to the experimental design assumption.

## 2. Engineering and precision
The training and validation feature matrices together occupy 512 MiB in float32. The seven LightGBM fits took approximately 247 seconds in total (not end-to-end runtime). Fixed configuration: 150 rounds, 31 leaves, 127 bins, minimum 1,000 observations per leaf, learning rate 0.08.

Float32 preserved the number of distinct training values for ten features, but f2 fell from 1,736,905 to 776,729 (55.28% loss), and f10 from 329,620 to 315,293 (4.35% loss). This does not establish predictive degradation: histogram learners already discretize features. Preserve the original float64 Parquet, retain float32 in the main comparison for comparability, and assess a float64 sensitivity model before deciding whether to change precision.

## 3. Validation ranking results

| Outcome | Model | AUUC | Qini |
|---|---|---:|---:|
| Conversion | Reachability-only | 0.001043 | 0.000494 |
| Conversion | Response-only | 0.001038 | 0.000489 |
| Conversion | S-learner | 0.001002 | 0.000453 |
| Conversion | T-learner | 0.000873 | 0.000324 |
| Conversion | Random (expected) | 0.000549 | 0 |
| Visit | S-learner | 0.009796 | 0.004594 |
| Visit | Reachability-only | 0.009781 | 0.004579 |
| Visit | Response-only | 0.009598 | 0.004396 |
| Visit | T-learner | 0.009559 | 0.004357 |
| Visit | Random (expected) | 0.005202 | 0 |

AUUC is the area under population-normalized cumulative IPW gain; Qini subtracts the random-targeting area. The overall validation IPW assignment effects are 0.1098 percentage points for conversion and 1.0404 pp for visit.

The key observation is that reachability alone is competitive with causal learners. For conversion its Qini leads S by 0.000041, and for visit S leads reachability by only 0.000015. Neither difference establishes superiority without paired inference. These rankings concern assignment effects, not causal effects of exposure for every individual. A conventional response score is also competitive; prediction and causal ranking need not be empirically very different when response, exposure and uplift are correlated.

## 4. Targeting concentration

| Outcome | Model | Top 10% uplift (pp) | Top 20% uplift (pp) | Top 30% uplift (pp) | Top 50% uplift (pp) |
|---|---|---:|---:|---:|---:|
| Conversion | S | 0.9372 | 0.4974 | 0.3439 | 0.2063 |
| Conversion | T | 0.8183 | 0.4373 | 0.2960 | 0.1799 |
| Conversion | Response | 0.9825 | 0.5167 | 0.3525 | 0.2133 |
| Conversion | Reachability | 0.9386 | 0.5109 | 0.3631 | 0.2194 |
| Visit | S | 9.1832 | 4.9600 | 3.3488 | 2.0279 |
| Visit | T | 8.7484 | 4.8107 | 3.2765 | 1.9887 |
| Visit | Response | 7.9468 | 4.8317 | 3.3194 | 2.0498 |
| Visit | Reachability | 8.6988 | 4.9327 | 3.3870 | 2.0418 |

For conversion, targeting the top 10% using response-only yields an estimated 2,748 incremental conversions on the validation-population scale, around 89% of blanket assignment's estimated 3,071. Reachability captures approximately 99% at 30%. For visits the S-learner captures about 88% at 10%. These are noisy IPW estimates, not observed counterfactual individual outcomes or realized advertising profit. Tied score boundaries are interpolated, corresponding to randomized inclusion within a tied group. Do not infer that remaining users have zero or negative effect without uncertainty analysis.

## 5. Predictive diagnostics

| Outcome | Model | Control ROC-AUC | Assigned ROC-AUC | Control AP | Assigned AP |
|---|---|---:|---:|---:|---:|
| Conversion | S | .897167 | .914125 | .124373 | .172376 |
| Conversion | T | .959029 | .932352 | .189872 | .188853 |
| Visit | S | .948862 | .946386 | .482206 | .523840 |
| Visit | T | .948454 | .946393 | .479565 | .523882 |

Conversion T has better response log loss (control .008734 vs .016822; assigned .016697 vs .019725) but worse causal ranking than S. This is direct evidence that predictive quality is not a sufficient criterion for choosing an uplift model. The conversion S model's relatively poor control loss warrants investigation, not a definitive diagnosis. Only 838 control conversions are present in validation despite its 2.8 million rows.

Compliance model: assigned-validation ROC-AUC .920452, AP .393886, log loss .098575, Brier .026666. Mean predicted exposure 3.6056%, observed 3.6018%. The all-validation mean predicted exposure is 3.5259%. Mean calibration does not guarantee local calibration.

## 6. Phase 3 decisions
- Keep both outcomes and the same frozen split; do not score test.
- Add cross-fitted nuisance predictions and DR/R learners with known propensity. No exhaustive hyperparameter search yet.
- Compare all candidates using the same IPW Qini and paired, approximate uncertainty for Qini differences; supplement with AIPW ranking as a variance-reduction sensitivity.
- Inspect top-fraction gains, score calibration and the decomposition of assignment effects into reachability and conditional complier effects. Use assignment as IV within pre-treatment score groups; report first-stage uncertainty and suppress unstable ratios.
- Check float64 sensitivity for the conversion S learner with identical parameters.
- Keep reachability and response as genuine competitors; do not assume complex causal ML wins.
- Select candidates for further policy analysis only after Phase 3. No final test evaluation or cost/profit optimization yet.

## Limitations
Validation was already used to compare models; subsequent comparisons on it remain exploratory. The dataset contains no observed individual counterfactuals or actual impression costs. LATE requires randomization, exclusion, monotonicity and a relevant first stage; conditional LATE is a group-level estimand, not an individual treatment effect. Inference assumes independent rows and a common assignment probability; unavailable experiment IDs prevent trial-level clustered inference. Numerical results above are transcribed from saved notebook outputs; no retraining was performed here.
