# 02 · Read the experiment before fitting a model

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

The Criteo export has **13,979,592 rows**. Read each row as an experimental observation. The study uses an assignment probability of 0.85. The observed proportion is close to that figure.

| Field | Meaning | Available when ranking? |
|---|---|---|
| f0 through f11 | Twelve anonymized features used as pre-assignment inputs | Yes |
| treatment, Z | Assigned to the advertising arm | Used in training and evaluation. At scoring time we compare hypothetical settings. |
| exposure, D | Actually saw an ad | No |
| visit | Recorded visit | An outcome |
| conversion | Recorded conversion | An outcome |

The feature names do not establish meanings such as income or age. In particular, a strong split on f3 cannot be interpreted as a demographic finding.

## Rebuild the full-sample result

| Group | Rows | Conversions | Visits |
|---|---:|---:|---:|
| Control | 2,096,937 | 4,063 | 80,105 |
| Assigned, unseen | 11,454,443 | 13,680 | 399,314 |
| Assigned, seen | 428,212 | 23,031 | 177,510 |

1. Combine both assigned rows. There were 36,711 conversions among 11,882,655 assignments.
2. Divide conversions by rows within each arm. Assigned users converted at 0.3089%, controls at 0.1938%.
3. Subtract. The **intention-to-treat** estimate is +0.1152 percentage points, about 115 additional conversions per 100,000 assignments. Its approximate 95% interval is +0.1085 to +0.1219 points.

Why keep the unseen users? Assignment is the decision under study. Dropping them changes the comparison after assignment.

## What permits a causal reading?

Assignment must be independent of potential outcomes, possibly conditional on recorded features. Both arms need positive probability. The observed outcome should match the assigned intervention, and one user's assignment should not change another's outcome. Pooled experiments or unrecorded interactions could complicate those assumptions.

**Analyst task.** In Experiment → Analyst, find f3 in Feature balance. Its absolute standardized mean difference is about 0.049 for assigned versus control and 1.431 for exposed versus control. Standardization divides the mean difference by a pooled standard deviation. It makes differently scaled features comparable. Balance on measured features cannot certify randomization.

<details>
<summary>A model predicts conversion almost perfectly after adding visit. Is that a win?</summary>

No. Visit occurs after assignment and may be part of the pathway to conversion. It is unavailable when deciding whom to assign. This is leakage even if a random train/test split produces excellent metrics.

</details>

---

← [01 · What does an ad change?](Uplift) &nbsp; · &nbsp; [03 · Why delivery changes the story](Compliance) →
