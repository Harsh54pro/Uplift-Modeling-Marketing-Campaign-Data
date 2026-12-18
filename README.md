# Uplift Modeling on the Criteo Advertising RCT

**Who should get the ad, and is it worth paying for?** This is a causal inference and uplift modeling
study of a 13.98-million-user randomized advertising experiment. It is split into six phases and covers
data engineering, causal identification, uplift learners, profit-based targeting and a locked holdout test.

**Author:** Harsh Ranjan · BS-MS Economics, IIT Kharagpur

[![Website](https://img.shields.io/badge/Interactive%20study-live-2ea44f)](https://harsh54pro.github.io/Uplift-Modeling-Marketing-Campaign-Data/)
[![Wiki](https://img.shields.io/badge/Wiki-Uplift%20101-blue)](https://github.com/Harsh54pro/Uplift-Modeling-Marketing-Campaign-Data/wiki)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB)
![LightGBM](https://img.shields.io/badge/LightGBM-uplift%20learners-orange)

- **Interactive website:** https://harsh54pro.github.io/Uplift-Modeling-Marketing-Campaign-Data/
- **Wiki course (10 lessons + glossary, formulas, case challenges):** https://github.com/Harsh54pro/Uplift-Modeling-Marketing-Campaign-Data/wiki

---

## TL;DR

1. **Assignment is randomized. Exposure is not.** Only 3.60% of users assigned to the campaign were ever
   shown the ad. Assigned and control users are balanced on all 12 features (max |SMD| < 0.05).
   Exposed users differ from control users on 11 of the 12 features (max |SMD| = 1.43).
2. **The common shortcut gives the wrong answer.** Comparing exposed users with control users gives
   **+5.18 pp** in conversion. The intent-to-treat effect of assignment is **+0.115 pp**, and the
   instrumental-variables (Wald LATE) effect for compliers is **+3.20 pp**.
3. **Reach explains most of the ranking.** A model that only predicts *who can be reached*
   matches S-, T-, DR- and R-learners on Qini. More complex causal models did not show a clear ranking advantage.
4. **The pricing model changes the decision.** With hypothetical prices of $50 per incremental conversion
   and $0.05 per user, the best policy targets **10.94%** of holdout users when you pay per *assignment*.
   It targets **96.89%** when you pay per *exposed* user.
5. **The policies held up on the locked holdout.** All assignment-priced policies beat a budget-matched
   random comparator, even at the lower bound of the Bonferroni-adjusted interval.

---

## The identification problem

| Column | Meaning | Randomized? |
|---|---|---|
| `treatment` | User was **assigned** to the campaign | **Yes**, by design |
| `exposure` | User was **actually shown** the ad | **No**, it depends on ad auctions, inventory and user activity |

Many public solutions drop the `treatment=1, exposure=0` rows and treat `exposure` as the treatment.
That conditions on a post-treatment variable. Reachable, high-activity users are then compared with
everyone else, so the result mixes the effect of the ad with the fact that these users convert more anyway.

This study models the **assignment effect (ITT)** with randomization-based IPW and AIPW estimators.
It recovers the **effect of exposure for compliers** with a Wald estimator, which is valid here because
non-compliance is one-sided: no control user was exposed in any of the 13.98M rows.

```
LATE = ITT_Y / ITT_D = (E[Y|Z=1] − E[Y|Z=0]) / (E[D|Z=1] − E[D|Z=0])
```

| Outcome | Naive exposed vs control | ITT (95% CI) | Wald LATE (95% CI) |
|---|---:|---:|---:|
| Conversion | 5.18 pp | 0.115 pp [0.108, 0.122] | 3.20 pp [3.01, 3.38] |
| Visit | 37.63 pp | 1.034 pp [1.006, 1.063] | 28.70 pp [27.91, 29.49] |

The first-stage effect is 0.0360 (robust F ≈ 444,000). Compliance is low, but the instrument is not weak.

---

## Project phases

| Phase | Notebook | Observations | What it does |
|---|---|---|---|
| 1 | [`criteo_uplift_phase1_result.ipynb`](criteo_uplift_phase1_result.ipynb) | [notes](phase1_observations.md) | CSV → ZSTD Parquet (3.1 GB → 175 MB, 17.7×), integrity checks, compliance structure, covariate balance, naive vs ITT vs LATE |
| 2 | [`criteo_uplift_phase2_result.ipynb`](criteo_uplift_phase2_result.ipynb) | [notes](phase2_observations.md) | Frozen hashed 60/20/20 split, LightGBM baselines (response-only, reachability-only, S-, T-learner), IPW Qini/AUUC |
| 3 | [`criteo_uplift_phase3_result.ipynb`](criteo_uplift_phase3_result.ipynb) | [notes](phase3_observations.md) | Cross-fitted DR- and R-learners, AIPW evaluation, paired inference, separating reachability from responsiveness |
| 4 | [`criteo_uplift_phase4_result.ipynb`](criteo_uplift_phase4_result.ipynb) | [notes](phase4_observations.md) | Compliance-aware profit optimization under assignment vs exposure pricing and budget caps, on validation only |
| 5 | [`criteo_uplift_phase5_result.ipynb`](criteo_uplift_phase5_result.ipynb) | [notes](phase5_observations.md) | Locked holdout evaluation of the 10 frozen policies, IPW/AIPW gap diagnostics, ranking generalization |
| 6 | [`criteo_uplift_phase6_export.ipynb`](criteo_uplift_phase6_export.ipynb) | — | Packages aggregate results into JSON with SHA-256 manifest for the website |

Model selection used only the validation split. The test split was scored once, in Phase 5.

### Holdout results (Phase 5, AIPW, hypothetical $50 value / $0.05 cost)

| Pricing | Budget | Winning score | Users targeted | Est. profit | Gain vs random (adjusted CI) |
|---|---:|---|---:|---:|---|
| Per assignment | Unlimited | Response-only | 10.94% | $100,403 | $101,140 [78,293 – 123,986] |
| Per assignment | $10,000 | DR-learner | 6.00% | $91,020 | $91,422 [68,791 – 114,053] |
| Per exposure | $1,000 | Response-only | 2.34% | $82,026 | $56,055 [38,238 – 73,872] |
| Per exposure | Unlimited | Reachability-only | 96.89% | $127,959 | −$12 [−246 – 222] |

All dollar values are hypothetical incremental economics, not observed revenue or spend.

---

## Repository layout

```
├── criteo_uplift_phase1_result.ipynb … phase5_result.ipynb   # executed Kaggle notebooks
├── criteo_uplift_phase6_export.ipynb                         # dashboard data export
├── phase1_observations.md … phase5_observations.md           # written findings per phase
├── result_json/                                              # aggregate results + SHA-256 manifest
├── site/                                                     # interactive website (deployed to GitHub Pages)
├── wiki/                                                     # source of the GitHub wiki
├── Criteo-Uplift-Wiki.zip                                    # wiki bundle
├── uplift_compliance_corrected.ipynb                         # earlier single-notebook version
├── uplifting-complaince_reboot.ipynb, Phase_4_Criteo_Uplift.ipynb, uplifting-complaince_1.ipynb  # working drafts
├── RESULTS.md, uplift_results.json                           # results of the earlier single-notebook version
└── README.md
```

---

## Running it

The notebooks were run on Kaggle.

```bash
pip install numpy pandas pyarrow scikit-learn lightgbm statsmodels matplotlib
```

1. Download `criteo-uplift-v2.1.csv` from [Kaggle](https://www.kaggle.com/datasets/arashnic/uplift-modeling)
   or the [Criteo AI Lab](https://ailab.criteo.com/criteo-uplift-prediction-dataset/).
2. Run Phase 1 to build `criteo_uplift.parquet`. The file is about 175 MB and is not committed because it exceeds GitHub's 100 MB limit.
3. Run Phases 2–6 in order. Each phase reads the artifacts saved by the previous one.
4. To view the website locally, open `site/index.html` through a static server, for example:
   ```bash
   python -m http.server -d site 8000
   ```

---

## Dataset

Criteo AI Lab, *A Large Scale Benchmark for Uplift Modeling* (Diemert et al., AdKDD 2018), v2.1:
13,979,592 users, 12 anonymized dense features (`f0`–`f11`), `treatment` (≈85% assigned),
`exposure`, and the binary outcomes `visit` (4.70%) and `conversion` (0.29%).

## Limitations

- **LATE applies only to compliers** (3.6% of assigned users). It is not the population-average effect of advertising.
- **The exclusion restriction cannot be tested.** Rows are assumed independent, and trial IDs are not available, so clustering cannot be checked.
- **IPW and AIPW disagree, and the gap persists.** AIPW is about 17% lower for conversion on holdout. Both estimates are reported, and neither is assumed correct.
- **Features are anonymized random projections**, so feature-level business interpretation is impossible.
- **All prices are hypothetical.** Predicted budget feasibility does not guarantee actual spend.

## References

- Diemert, E., Betlei, A., Renaudin, C., Amini, M-R. (2018). *A Large Scale Benchmark for Uplift Modeling.* AdKDD.
- Künzel, S., Sekhon, J., Bickel, P., Yu, B. (2019). *Metalearners for estimating heterogeneous treatment effects using machine learning.* PNAS.
- Nie, X., Wager, S. (2021). *Quasi-oracle estimation of heterogeneous treatment effects.* Biometrika.
- Kennedy, E. (2023). *Towards optimal doubly robust estimation of heterogeneous causal effects.* EJS.
- Angrist, J., Imbens, G., Rubin, D. (1996). *Identification of Causal Effects Using Instrumental Variables.* JASA.
- Chernozhukov, V. et al. (2018). *Double/debiased machine learning for treatment and structural parameters.* Econometrics Journal.
- Radcliffe, N., Surry, P. (2011). *Real-World Uplift Modelling with Significance-Based Uplift Trees.*
