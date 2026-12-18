# Criteo uplift modeling — Phase 1 observations

**Scope:** Full-population data engineering and causal identification; executed Kaggle notebook `criteo_uplift_phase1_result.ipynb`, cells 4–16. No predictive models or targeting policies have yet been validated.

## 1. Data engineering

| Metric | Observed result |
|---|---:|
| Rows | 13,979,592 |
| Original CSV | 3,097.64 MiB |
| ZSTD Parquet | 175.04 MiB |
| Compression ratio | 17.70× |
| Storage reduction | 94.35% |
| Conversion time | 11.54 s |
| CSV benchmark query | 4.687 s |
| Parquet benchmark query | 0.102 s |
| Parquet repeat query | 0.102 s |

The selected aggregation was approximately 46× faster on Parquet in this run; this is a cache-sensitive benchmark, not a universal speedup. Row count, binary totals and two order-independent row hash aggregates matched between typed CSV and Parquet. This is strong probabilistic integrity evidence, not proof of row-wise equality. All 12 anonymized features retain double precision on disk; four binary indicators use unsigned 8-bit storage. There were no missing or nonfinite feature values or invalid binary values. Retain Parquet as the analytical source, not as the default website download.

## 2. Experimental structure

| Assignment | Exposure | Users | Conversions | Visits | Conversion rate | Visit rate |
|---|---|---:|---:|---:|---:|---:|
| Control | No | 2,096,937 | 4,063 | 80,105 | 0.1938% | 3.8201% |
| Assigned | No | 11,454,443 | 13,680 | 399,314 | 0.1194% | 3.4861% |
| Assigned | Yes | 428,212 | 23,031 | 177,510 | 5.3784% | 41.4538% |

Assignment probability is approximately 85%; 3.6037% of assigned users were exposed, and no control users were exposed. Total conversions: 40,774; total visits: 656,929. No conversions without visits were observed. Exposure is a post-assignment variable: neither exposure nor visit may be used as an input to the conversion uplift model. The low outcome rate and 85:15 allocation make the control conversion count particularly important for validation.

## 3. Balance and selection

| Feature | Assignment vs control SMD | Exposure vs control SMD |
|---|---:|---:|
| f0 | -0.006866 | -0.829328 |
| f1 | 0.023994 | 0.423080 |
| f2 | -0.006241 | 0.023627 |
| f3 | -0.048836 | -1.431246 |
| f4 | 0.007966 | 0.435162 |
| f5 | -0.030557 | -0.626774 |
| f6 | -0.040448 | -1.363218 |
| f7 | 0.021270 | 0.583278 |
| f8 | -0.022433 | -0.995681 |
| f9 | 0.024001 | 0.861768 |
| f10 | 0.010563 | 0.405305 |
| f11 | -0.005160 | -0.319637 |

All assignment contrasts have absolute SMD below 0.05; 11 of 12 exposure contrasts exceed 0.1. This supports observed covariate balance for assignment but does not prove randomization. Exposure selection is substantial, especially f3, f6 and f8. Do not interpret the exposed-control comparison as an identified exposure effect.

## 4. Causal estimates

All effects below are percentage points (pp); intervals are approximate 95% confidence intervals from the executed notebook.

| Outcome | Control rate | Assigned rate | Naive exposed-control contrast | Assignment ITT (95% CI) | Wald LATE (95% CI) |
|---|---:|---:|---:|---:|---:|
| Conversion | 0.1938% | 0.3089% | 5.184652 | 0.115187 [0.108450, 0.121924] | 3.196386 [3.009984, 3.382788] |
| Visit | 3.8201% | 4.8543% | 37.633670 | 1.034240 [1.005562, 1.062918] | 28.699618 [27.911218, 29.488018] |

The common first-stage effect is 0.036037 (SE 0.000054); the squared robust first-stage t statistic is 444,220.21. Low compliance is not evidence of a statistically weak first stage here. The ITT is the assignment effect; the Wald ratio is a local average exposure effect among compliers only under IV assumptions (random assignment, exclusion, relevance, monotonicity and no interference). The naive contrast and LATE are different quantities; their numerical difference is not a clean estimate of bias without additional assumptions. Both ITT intervals exclude zero; printed p-values of zero reflect numerical underflow, not literally zero probability. The covariance-aware delta-method intervals assume independent observations; clustering by experiment cannot be assessed from the available columns. The displayed covariance rounds to zero; this does not mean it was omitted.

## 5. Implications for Phase 2

- Freeze a reproducible 60/20/20 split independent of assignment and outcomes. Approximately 1.26M control users in training and 419k in each held-out split are expected, with about 813 control conversions per held-out split; actual counts must be checked.
- Model assignment uplift for both visit and conversion using f0–f11 only. Compare a response-only ranker, S-learner and T-learner, and train an exposure-probability model among assigned users for later policy analysis.
- Evaluate on validation only using randomized-assignment IPW cumulative gain, Qini above random, AUUC, grouped uplift calibration and outcome-probability diagnostics. No test-set model selection. Phase 1 used full-population aggregate diagnostics, so the final test set is untouched for predictive fitting/selection, not literally unseen for descriptive analysis.
- Keep original double-precision Parquet. Phase 2 uses float32 model matrices to control memory; report collisions introduced by float32 on the training features and stop on overflow. Fixed model hyperparameters are initial baselines, not optimized choices.
- Do not claim causal heterogeneity from noisy deciles or optimize profit until the later validation and uncertainty stages. Visit is a complementary outcome, not a substitute for conversion.

**Publication status:** Phase 1 complete and supported by executed outputs. Phase 2 predictive findings pending. No actual advertising spend or impression counts are supplied; future profit models must be hypothetical and explicit about cost basis.
