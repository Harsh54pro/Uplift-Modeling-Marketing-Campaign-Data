# Uplift Modeling on the Criteo Advertising RCT — A Compliance-Corrected Pipeline

Causal inference on a 13.9M-row randomized controlled trial, with an emphasis on getting the
identification right before getting the model right.

**Author:** Harsh Ranjan · BS-MS Economics, IIT Kharagpur

---

## TL;DR

The Criteo uplift dataset ships with two treatment-like columns. One is randomized, one is not.
The most widely circulated public solutions treat them as interchangeable — which discards the
randomization the experiment exists to provide and produces a materially inflated estimate of
advertising's effect.

This repo:

1. **Documents** the identification error and measures how large the resulting bias is.
2. **Estimates** the Intent-to-Treat effect on the intact randomized population.
3. **Recovers** the effect of actual ad exposure via an instrumental-variables (LATE) design.
4. **Benchmarks** S-, T-, X- and DR-learners plus a causal forest with implemented-from-scratch
   Qini/AUUC and bootstrapped confidence intervals.
5. **Converts** the best ranking into a budget-constrained targeting policy with a profit optimum.

---

## The problem

| Column | Meaning | Randomized? |
|---|---|---|
| `treatment` | User was **assigned** to the ad campaign | **Yes** — by experimental design |
| `exposure` | User was **actually shown** the ad | **No** — determined by ad-auction dynamics |

Exposure sits downstream of assignment. Whether an assigned user is actually reached depends on
bid wins, inventory, and session activity — all correlated with how commercially active that user
already is. Exposure is an *outcome of the system*, not a coin flip.

The common public approach drops every `treatment=1, exposure=0` row and proceeds as though
`exposure` were the treatment. This is **conditioning on a post-treatment variable**. The
surviving "treated" group is a self-selected slice of reachable, high-activity users, and the
resulting comparison against the control group confounds the ad's effect with the fact that
reachable users convert more anyway.

### Why this is not a nitpick

Randomization guarantees covariate balance between **assigned** and **control** users. It
guarantees nothing about **exposed** versus **control**. The notebook tests this directly using
standardized mean differences on the 12 pre-treatment features — assignment is balanced, exposure
is not, and the imbalance is large. Since the features are pre-treatment and assignment was
random, any imbalance between exposed and control users is proof of selection rather than an
artifact of the treatment.

---

## The correction

With one-sided non-compliance (no control user can be exposed), the Wald estimator identifies
the average treatment effect for **compliers** — users exposed if and only if assigned:

```
LATE = ITT_Y / ITT_D = (E[Y|Z=1] − E[Y|Z=0]) / (E[D|Z=1] − E[D|Z=0])
```

where `Z` = `treatment` (instrument), `D` = `exposure` (endogenous regressor), `Y` = `conversion`.

Three estimators are computed on identical data:

| Estimator | Comparison | Valid? |
|---|---|---|
| Naive | exposed vs control, non-compliers deleted | ✗ selection-biased |
| ITT | assigned vs control, full population | ✓ unbiased for assignment |
| LATE | ITT scaled by first-stage compliance | ✓ unbiased for compliers |

The gap between the naive figure and LATE is the measured cost of the shortcut.

---

## Repo contents

```
├── uplift_compliance_corrected.ipynb   # the full analysis
├── README.md
└── uplift_results.json                 # emitted by the notebook — all headline numbers
```

## Notebook structure

| Section | Contents |
|---|---|
| 0–1 | Config, stratified loading |
| 2 | **Compliance diagnosis** — one-sidedness, compliance rate, SMD covariate-balance test |
| 3 | **Bias quantification** — naive vs ITT vs LATE, delta-method CIs, first-stage strength |
| 4 | Qini / AUUC / uplift@k implemented from scratch |
| 5 | Train-test split on the full randomized population |
| 6 | S-, T-, X-, DR-learners, causal forest, random baseline |
| 7 | Model comparison, Qini & uplift curves, decile analysis |
| 8 | **Heterogeneous LATE** — decile-level Wald ratios |
| 9 | Budget-constrained targeting policy and profit curve |
| 10 | Bootstrap stability of the model ranking |
| 11–12 | JSON export, summary, limitations |

---

## Methods implemented

**Meta-learners.** S-learner (treatment as a feature), T-learner (two independent outcome
models), X-learner (Künzel et al. 2019 — propensity-weighted combination of imputed treatment
effects, designed for exactly the unbalanced-arm situation here), and DR-learner (cross-fitted
AIPW pseudo-outcome, consistent if either the outcome models or the propensity model is correct).
Causal forest via `econml` where installed.

**Evaluation.** Qini coefficient, AUUC, and uplift@k are implemented directly rather than called
from a library, because packages disagree on normalization conventions and published numbers are
frequently not comparable across them. A random-targeting baseline is included throughout —
without it, a positive Qini is uninterpretable. Model rankings are bootstrapped, so the
conclusion is an interval rather than a single number.

**Heterogeneous LATE.** Within each decile of predicted uplift, a local Wald ratio separates two
very different explanations for a high uplift score: users who are genuinely *more persuadable*,
versus users who are merely *easier to reach*. The first implies "target these users"; the second
implies "fix ad delivery". Standard uplift pipelines cannot distinguish them.

---

## Running it

```bash
pip install numpy pandas scikit-learn matplotlib statsmodels
pip install lightgbm   # optional — falls back to sklearn HistGradientBoosting
pip install econml     # optional — enables causal forest and DRIV sections
```

Download `criteo-uplift-v2.1.csv` from
[Kaggle](https://www.kaggle.com/datasets/arashnic/uplift-modeling) and set `DATA_PATH` in the
config cell.

```python
DATA_PATH   = "criteo-uplift-v2.1.csv"
SAMPLE_FRAC = 0.15    # 0.15 to iterate; 1.0 for the final run
OUTCOME     = "conversion"   # or "visit" — ~25x more positives, much tighter intervals
```

Sampling is stratified on the (treatment, exposure, outcome) cell so the rare
treated-and-exposed-and-converted cell survives. Every figure in the notebook is recomputed from
whatever sample is chosen; nothing is hard-coded.

---

## Dataset

Criteo AI Lab, *A Large Scale Benchmark for Uplift Modeling* (Diemert et al., AdKDD 2018).
~13.9M users, 12 anonymized dense features (randomly projected, so no feature-level business
interpretation is possible), one binary treatment indicator, an exposure indicator, and two
binary outcomes (`visit`, `conversion`). Treatment share ≈ 84.6% — advertisers hold out only a
small control group because withholding ads costs them revenue.

---

## Limitations

Stated plainly, because a causal claim is only as good as its assumptions:

- **Compliance is low**, so LATE describes a small complier subgroup. It is not the ATE and
  should not be quoted as "the effect of advertising" without that qualifier. A weak first stage
  also inflates LATE variance, which is why its confidence interval is far wider than the ITT's.
- **The exclusion restriction is untestable.** Assignment could in principle affect conversion
  through channels other than exposure, such as retargeting spillovers.
- **Features are anonymized random projections**, so only ranking performance is interpretable —
  no feature-level business narrative is available.
- **The benchmark pools several incrementality trials**, so "treatment" is an intent-to-treat
  with one of several ads rather than a single well-defined intervention.
- **Conversion is rare (~0.2%)**, so the control cell inside any top-k slice is thin. At small
  `SAMPLE_FRAC` the model ranking may not be statistically distinguishable from random — the
  notebook checks this explicitly and says so rather than reporting a winner regardless.

---

## References

- Diemert, E., Betlei, A., Renaudin, C., Amini, M-R. (2018). *A Large Scale Benchmark for Uplift Modeling.* AdKDD.
- Künzel, S., Sekhon, J., Bickel, P., Yu, B. (2019). *Metalearners for estimating heterogeneous treatment effects using machine learning.* PNAS.
- Wager, S., Athey, S. (2018). *Estimation and Inference of Heterogeneous Treatment Effects using Random Forests.* JASA.
- Angrist, J., Imbens, G., Rubin, D. (1996). *Identification of Causal Effects Using Instrumental Variables.* JASA.
- Chernozhukov, V. et al. (2018). *Double/debiased machine learning for treatment and structural parameters.* Econometrics Journal.
- Radcliffe, N., Surry, P. (2011). *Real-World Uplift Modelling with Significance-Based Uplift Trees.*
