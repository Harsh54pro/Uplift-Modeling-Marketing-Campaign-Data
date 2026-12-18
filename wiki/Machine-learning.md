# 04 · How a ranking model learns

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

A **feature** is an input, a **label** is the observed outcome used for training, and a **score** orders new cases. A classifier can estimate the probability of a binary label. A regressor predicts a numerical target, including a constructed treatment-effect signal.

## A miniature decision tree

Imagine a training sample with 20 purchases in 1,000 rows. The root predicts 2%. A split on a feature separates 200 rows with 12 purchases from 800 rows with eight. The two leaves predict 6% and 1%. That split helps predict purchase. It says nothing yet about whether an ad caused one.

**Gradient boosting** grows trees in sequence. Each new tree uses the current loss gradient to improve earlier predictions. LightGBM groups feature values into bins to search for useful splits efficiently. For binary classification, the model updates a raw score that is transformed into a probability.

| Phase 2 setting | Meaning | Why it matters |
|---|---|---|
| 150 rounds | Boosting iterations | Too many can fit noise |
| Learning rate 0.08 | Scale of each update | Smaller steps usually need more rounds |
| 31 leaves | Maximum terminal groups per tree | Controls complexity |
| Minimum 1,000 rows per leaf | Limit on small groups | Still few conversions when events are rare |
| 127 bins | Maximum histogram bins per feature | Trades split resolution for speed |

These are the project's baseline settings. The Phase 3 effect regressions used different settings.

## Two useful shortcuts

**Response-only** ranks by predicted outcome probability under assignment. **Reachability-only** ranks by probability of delivery among assigned users. Both are valuable benchmarks. The second probability differs from the propensity of being assigned in the first place.

## Avoid being fooled by accuracy

Only 40,774 of nearly 14 million rows converted. A model predicting no conversions for everyone would be about 99.71% accurate and provide no ranking. ROC-AUC checks how often a positive outranks a negative. Precision measures how many flagged cases are positive. Recall measures how many positive cases are found. PR-AUC summarizes precision versus recall across thresholds. None directly measures causal gain.

<details>
<summary>Can two models rank identically but disagree on value?</summary>

Yes. Changing predicted uplifts from 1%, 2%, 3% to 2%, 4%, 6% preserves order but doubles estimated value. Ranking and calibration require separate checks.

</details>

**Site exercise.** Open Baselines → Conversion → 10%. The response ranking captures about 2,748 estimated extra validation conversions. Switch to Visit. Then inspect score bins in Analyst mode. When observed uplift and predicted uplift differ, check the interval and bin size before assuming miscalibration.

---

← [03 · Why delivery changes the story](Compliance) &nbsp; · &nbsp; [05 · S, T, D, DR and R learners](Learners) →
