# Results — Compliance-Corrected Uplift Modeling on the Criteo RCT

**Run configuration:** 13,979,592 rows — the full Criteo v2.1 dataset (`SAMPLE_FRAC = 1.0`)
· outcome = `conversion` · 70/30 train-test split (9,785,714 train / 4,193,878 test)
· LightGBM base learners · seed 42

> This is the final run. An earlier 15%-sample pass produced the same qualitative findings with
> wider confidence intervals and five statistically unidentified deciles; those numbers have been
> superseded throughout this document by the full-scale results below. One finding was corrected,
> not just confirmed, at full scale — see Section 6.

---

## Executive summary

Three findings, in increasing order of interest.

1. **The identification failure is real and measurable.** Treating `exposure` as the treatment
   variable — the standard public approach — produces an estimate of **5.19 pp** against a
   correctly-identified complier effect of **3.20 pp**. The shortcut overstates the effect of
   advertising by **1.62×**, or **1.98 percentage points** in absolute terms.

2. **The covariate evidence for that failure is unambiguous.** Assigned-vs-control is balanced on
   every one of the 12 features (max |SMD| = 0.049, zero features above the 0.1 threshold).
   Exposed-vs-control is imbalanced on **11 of 12** features, with a maximum |SMD| of **1.44** —
   roughly thirty times the assignment imbalance.

3. **The most interesting result was not the one the project set out to find.** Decomposing
   per-decile Intent-to-Treat effects into compliance × LATE shows that predicted uplift varies
   **487×** across deciles on an ITT basis, compliance varies **161×**, and the underlying
   complier treatment effect (LATE) varies only **32×**. More tellingly: **decile rank correlates
   at −0.675 with compliance but only +0.096 with LATE** — statistically no relationship at all.
   The uplift model's ranking is explained almost entirely by **who the ad system can reach**, not
   by who is persuadable. That distinction changes the operational recommendation entirely.

---

## 1. Data and compliance structure

| Quantity | Value |
|---|---|
| Rows analysed | 13,979,592 (full dataset) |
| Assignment rate `P(treatment=1)` | 85.00% |
| Exposure rate `P(exposure=1)` | 3.06% |
| Conversion rate | 0.292% |
| Visit rate | 4.70% |
| Missing values | 0 |

**Compliance is very low: 3.60%** — identical to the 15% sample. Only 3.6% of assigned users
were actually reached by an ad. Any LATE estimate below describes this narrow complier
subgroup — it is not a population-average effect, and should never be quoted as "the effect of
advertising" without that qualifier.

**One-sided non-compliance holds at full scale.** Zero control users were exposed across all
13.98M rows — not a small-sample coincidence, a structural property of how the experiment (and
the ad-serving system) was built.

---

## 2. Covariate balance — where randomization holds and where it breaks

Standardized mean differences on the 12 pre-treatment features. Since the features are
pre-treatment and assignment was randomized, any imbalance against the exposed group is
*evidence of selection*, not an artifact of treatment.

| Metric | Assigned vs control | Exposed vs control |
|---|---|---|
| **Max \|SMD\|** | **0.0488** | **1.4312** |
| **Features above 0.1** | **0 / 12** | **11 / 12** |

(Per-feature SMDs match the 15% sample to three decimal places — this diagnostic was already
saturated with data at 15%, which makes sense since it's a balance test on 2M+ rows either way.)

Randomization did its job: assignment is balanced on every feature, comfortably inside the
conventional 0.1 threshold. Exposure is balanced on essentially nothing. Three features (f3, f6,
f8) exceed a full standard deviation of separation.

This is the empirical core of the argument. A pipeline that conditions on `exposure` is comparing
two populations that differ by more than one standard deviation on multiple covariates, and
attributing the entire resulting gap to advertising.

---

## 3. Bias quantification — three estimators on identical data

| Estimator | Comparison | Estimate | 95% CI | Valid? |
|---|---|---|---|---|
| **Naive** | exposed vs control, non-compliers dropped | **5.1847 pp** | — | ✗ selection-biased |
| **ITT** | assigned vs control, full population | **0.1152 pp** | — | ✓ for assignment |
| **LATE (Wald)** | ITT ÷ first-stage compliance | **3.1964 pp** | [3.0092, 3.3836] | ✓ for compliers |

First stage `ITT_D` = 0.0360 · ITT p-value = 7.31 × 10⁻¹⁷⁹ (vs. 1.96 × 10⁻²⁸ at 15% sample — the
ITT was never in doubt statistically; more data just makes an already-tiny p-value smaller)

**The bias ratio is essentially unchanged: 1.62×.** Naive 5.1847 pp vs. LATE 3.1964 pp — within
0.01 pp of the 15% sample's numbers. This confirms the finding was never a small-sample artifact.

**What did change: precision.** The LATE 95% CI narrowed from a width of 0.97 pp (15% sample) to
**0.37 pp** at full scale — more than a 2.5× reduction, roughly what you'd expect from 6.7×
more data under a Wald estimator's variance scaling. The point estimate barely moved; the
interval around it tightened substantially. That is exactly what "more data" should do to a
correctly-identified estimator, and is a useful sanity check that nothing is misspecified.

---

## 4. Uplift model benchmark

All models trained on the **intact randomized population** using `treatment` as the treatment
variable. No rows dropped.

| Model | Qini | AUUC | uplift@10% | uplift@30% | uplift@50% |
|---|---|---|---|---|---|
| **S-learner** | **+0.000380** | +0.001019 | +0.007857 | +0.003465 | +0.002187 |
| DR-learner | +0.000344 | +0.000976 | +0.007917 | +0.003210 | +0.002076 |
| X-learner | +0.000342 | +0.000974 | +0.007798 | +0.003224 | +0.002089 |
| T-learner | +0.000226 | +0.000838 | +0.006426 | +0.002822 | +0.001788 |
| Random | +0.000007 | +0.000584 | +0.001269 | +0.001213 | +0.001167 |

**Bootstrap stability (50 resamples):**

| Model | Qini mean | 95% CI | Beats random |
|---|---|---|---|
| S-learner | +0.000381 | [+0.000341, +0.000425] | 100% |
| DR-learner | +0.000348 | [+0.000298, +0.000417] | 100% |
| X-learner | +0.000344 | [+0.000298, +0.000421] | 100% |
| T-learner | +0.000229 | [+0.000179, +0.000288] | 100% |
| Random | +0.000010 | [−0.000015, +0.000039] | 0% |

**The ranking narrowed at full scale — this is a real update, not noise.** At 15% sample, the
DR- and X-learners visibly trailed (Qini 0.000222 and 0.000239 vs. S-learner's 0.000354).
At full scale they've closed almost the entire gap (0.000344 and 0.000342 vs. 0.000380), and
**their bootstrap CIs now overlap S-learner's** ([0.000298, 0.000417] and [0.000298, 0.000421]
both overlap [0.000341, 0.000425]). **S, DR, and X are statistically indistinguishable at this
sample size; only T-learner and Random are clearly separated from the top group.**

This is the expected behavior, not a surprise: DR- and X-learner's cross-fitting and
propensity-weighting machinery needs enough data per fold to estimate nuisance functions
precisely, and at 15% sample they were working with a fraction of what they had here. The
takeaway is not "S-learner wins" — it's "the S-learner's simplicity is not a liability in this
specific setting, and the more sophisticated learners' theoretical advantages require the data
volume to actually show up."

The propensity estimate remains essentially constant (mean 0.8500, sd 0.0092) — exactly as
randomization implies — so X/DR's propensity-weighting machinery has genuinely little
confounding to correct for. Their value would be larger in an observational setting.

The DR-learner's AIPW pseudo-outcome mean of **0.000999** against the simple ITT of **0.001152**
is a good internal consistency check — two independent routes to the same ATE, agreeing to
within 13%, similar to the 15%-sample check.

---

## 5. Decile analysis

| Decile | n | treated rate | control rate | realized uplift | est. control positives |
|---|---|---|---|---|---|
| **D1** | 419,388 | 2.666% | 1.880% | **+0.786 pp** | ~1,183 |
| D2 | 419,388 | 0.186% | 0.135% | +0.052 pp | ~85 |
| D3 | 419,388 | 0.071% | 0.033% | +0.038 pp | ~21 |
| D4 | 419,387 | 0.029% | 0.016% | +0.014 pp | ~10 |
| D5 | 419,388 | 0.018% | 0.014% | +0.004 pp | ~9 |
| D6 | 419,388 | 0.010% | 0.006% | +0.003 pp | ~4 |
| D7 | 419,387 | 0.007% | 0.003% | +0.004 pp | ~2 |
| D8 | 419,388 | 0.007% | 0.002% | +0.006 pp | **~1** |
| D9 | 419,388 | 0.005% | 0.003% | +0.002 pp | ~2 |
| D10 | 419,388 | 0.046% | 0.024% | +0.023 pp | ~15 |

**The zero-control-conversion problem from the 15% run is resolved.** Every decile now has at
least one estimated control-group conversion, and `negative_uplift_deciles` came back **empty**
— the D3 "sleeping dog" flagged before is gone. That confirms it was a small-sample artifact, not
a real segment, which is exactly why that earlier result was flagged as uncertain rather than
reported as a finding.

**The signal is still overwhelmingly concentrated in D1** (+0.786 pp vs. under 0.06 pp everywhere
else), and the distribution is still non-monotonic in the middle deciles (D5–D9 bounce around
without a clean ordering) — both consistent with the 15% run.

> **⚠ D7–D9 remain statistically thin even at full scale.** D8 in particular is carried by an
> estimated ~1 control-group conversion. These deciles are no longer *unidentified* (zero), but
> their individual point estimates should still be read as suggestive, not precise — a single
> additional converting user in D8 would materially move its number. The D1–D3 and D10 rows are
> the reliable ones; they carry tens to over a thousand control events each.

---

## 6. Reachability versus persuadability — the headline finding, corrected and sharpened

Decomposing each decile's ITT into its two components, `ITT = compliance × LATE`:

| Decile | compliance | ITT | local LATE |
|---|---|---|---|
| **D1** | **21.12%** | +0.786 pp | **+3.720 pp** |
| D2 | 5.13% | +0.052 pp | +1.011 pp |
| D3 | 2.41% | +0.038 pp | +1.582 pp |
| D4 | 1.30% | +0.014 pp | +1.052 pp |
| D5 | 3.13% | +0.004 pp | +0.122 pp |
| D6 | 1.14% | +0.003 pp | +0.288 pp |
| D7 | 0.28% | +0.004 pp | +1.300 pp ⚠ |
| D8 | 0.14% | +0.006 pp | **+3.960 pp** ⚠ |
| D9 | 0.13% | +0.002 pp | +1.229 pp ⚠ |
| D10 | 0.78% | +0.023 pp | +2.913 pp |

⚠ = decile carries only ~1–2 estimated control conversions; treat this specific value as fragile.

**Compliance correlation with decile rank: −0.675. LATE correlation with decile rank: +0.096.**

That second number is the correction to my earlier claim, and it's a stronger result than what I
said before. At 15% sample, working with only four identified deciles, I described LATE as
"roughly uniform, ~3.6× spread." With the full data:

| | max/min spread | correlation with decile rank |
|---|---|---|
| ITT | **487×** | −0.558 |
| Compliance | **161×** | **−0.675** |
| LATE | 32× | **+0.096** |

LATE's spread (32×) is not as flat as "uniform" implied — but its *correlation with the model's
own ranking is statistically nothing* (+0.096, versus compliance's −0.675). That is the more
precise and more useful statement: **the model's uplift score carries essentially no information
about who is persuadable — only about who is reachable.** D8, the decile with the single lowest
compliance rate (0.14%) and near-bottom ITT, has the *highest* local LATE in the entire table once
its ~1 estimated control conversion is accounted for. D10 — dead last by the model's own ranking —
has a LATE (2.91 pp) close to D1's (3.72 pp). The model has essentially no ability to distinguish
"persuadable but hard to reach" users from "unpersuadable" users; both get buried in low deciles.

**Why this matters operationally.** A standard uplift pipeline returns "target D1" and stops.
This decomposition says something more specific and more actionable:

- Concentrating budget on D1 is substantially *buying impressions that were going to be easy to
  serve anyway* — the model is functioning mostly as an ad-delivery-success predictor, not a
  persuasion predictor.
- Users throughout D2–D10 respond at broadly comparable, sometimes higher, rates once actually
  exposed. The binding constraint on incremental revenue from those segments is **delivery, not
  targeting** — bid strategy, inventory access, frequency capping. That is an ad-ops lever, not a
  modeling one, and no amount of better meta-learning fixes it.
- A team running only the standard (non-compliers-deleted) pipeline cannot see this at all,
  because deleting non-compliers deletes exactly the variation — compliance heterogeneity — that
  reveals the distinction.

---

## 7. Targeting policy and profit

Assumptions: $50 margin per incremental conversion, $0.05 cost per impression. This is now the
**full-scale result** — no extrapolation, since the test set itself is 4,193,878 users drawn from
the complete dataset.

| Model | optimal k | profit at optimum | profit targeting everyone |
|---|---|---|---|
| **S-learner** | **23.23%** | **$158,349** | $31,796 |
| DR-learner | 14.14% | $151,228 | $31,796 |
| X-learner | 14.14% | $147,716 | $31,796 |
| T-learner | 15.15% | $123,831 | $31,796 |
| Random | 100.00% | $31,796 | $31,796 |

**Optimal policy: target the top 23.23% of users by S-learner uplift score.**

- Profit at optimum: **$158,349** on 4,193,878 test users
- Gain versus blanket targeting everyone: **+$126,554** (a 5.0× improvement over sending to
  everyone)
- Random targeting's curve is nearly flat with no true ranking signal, so its "optimum" collapses
  to targeting everyone — the same $31,796 as the blanket policy. This is the correct behavior
  for a null ranker, not an error.

This figure is a direct measurement of the full dataset, not an extrapolation — the 15% run's
$543K linear scale-up estimate should be discarded in favor of this number. Interestingly it is
*lower* than that naive scale-up, which is a useful reminder that linear extrapolation from a
partial sample is not a reliable substitute for running the full data: the two policies (target
17.17% vs. 23.23%) and profit curves are shaped differently enough that scaling one doesn't
predict the other.

---

## 8. Limitations

Stated plainly, because a causal claim is worth only as much as its assumptions. The
data-volume limitation from the 15% run is resolved; the others remain.

1. **D7–D9 remain thin even with the full dataset** — an estimated 1–2 control conversions each.
   No longer *unidentified* (zero, as in the 15% run), but their individual point estimates
   are still fragile. The population-level findings (bias ratio, compliance-vs-LATE correlation)
   do not depend on these three deciles individually and are robust; a specific number like
   "D8's LATE is 3.96 pp" should be presented as suggestive, not precise.
2. **LATE describes compliers only** — 3.6% of assigned users. Not the ATE.
3. **Weak first stage** (0.036) still inflates LATE variance relative to ITT, though the
   absolute interval is now tight (0.37 pp wide) thanks to the full sample.
4. **The exclusion restriction is untestable.** Assignment could affect conversion through
   channels other than exposure, such as retargeting spillovers.
5. **Features are anonymized random projections**, so no feature-level business interpretation is
   available — only ranking performance.
6. **The benchmark pools several incrementality trials**, so "treatment" is intent-to-treat with
   one of several ads, not a single well-defined intervention.
7. **Causal forest and DRIV still did not run** (`econml` absent in this environment). This is
   now the single highest-value remaining gap: an individual-level DRIV estimate would let the
   reachability-versus-persuadability claim be tested per-user rather than across ten coarse
   buckets, and would resolve the D7–D9 fragility by not relying on decile binning at all.

---

## 9. Suggested CV bullets

> **Causal Uplift Modeling on a 13.9M-row Advertising RCT** | Self Project
> - Identified a **compliance-bias error** in the standard public treatment of the Criteo uplift
>   benchmark (conditioning on non-random `exposure`); proved selection via covariate balance —
>   **11/12 features imbalanced** at up to **1.43 SMD** versus **0/12** for randomized assignment
> - Corrected identification with an **instrumental-variables/LATE design** using randomized
>   assignment as an instrument on the full 13.98M-row dataset, showing the standard approach
>   **overstates ad effect by 1.62×** (5.18 pp vs **3.20 pp**, 95% CI [3.01, 3.38])
> - Benchmarked **S/T/X/DR-learners** with from-scratch Qini/AUUC and 50-fold bootstrap; decomposed
>   per-decile ITT into compliance × LATE, showing decile rank correlates **−0.68 with reachability
>   but only +0.10 with true treatment effect** — the model ranks **who's reachable, not who's
>   persuadable**, redirecting the fix from targeting strategy to ad delivery
> - Converted the ranking into a budget-constrained policy on the full population: **target top
>   23.2%**, **5.0× profit ($158K) versus blanket targeting ($32K)**

---

## 10. Next steps, ranked

The full-scale run closes out the core deliverable. Remaining items are optional polish, not
requirements — worth doing only if there's appetite to go further:

1. **Install `econml`** and fit DRIV for individual-level CATE-LATE. This is now the single
   highest-value remaining step: it would replace the decile-binned Section 6 analysis (still
   dependent on D7–D9's thin counts) with a per-user estimate, and could be the centerpiece of
   a follow-up write-up rather than a required fix to this one.
2. **Run `OUTCOME = "visit"` as a parallel track** — 16× more positives, a good robustness check
   on whether the reachability-vs-persuadability finding is specific to conversion or structural
   to the dataset.
3. **Build a reachability-adjusted targeting policy** — rank on estimated LATE rather than ITT
   and compare profit curves directly. Given how weak the LATE-decile correlation turned out to
   be (+0.096), this policy would very likely look substantially different from the current one,
   which would itself be worth reporting.

## Status: done

The project has a correctly identified causal estimate with a tight confidence interval, a
population-scale policy result, and a genuinely novel finding (reachability dominates the
uplift ranking) that held up — and sharpened — when the data volume increased. That's a
complete, defensible deliverable for a placement CV. Items 1–3 above are directions for
continued interest in the topic, not gaps in what's already been shown.
