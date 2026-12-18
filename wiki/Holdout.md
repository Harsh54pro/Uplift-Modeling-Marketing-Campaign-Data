# 09 · What survived the holdout?

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

The holdout contains **2,793,907 rows**, including 8,004 conversions. The project selected model scores and cutoffs using validation. These choices were fixed before the final comparison. Phase 1 had already used full-sample descriptive summaries, so the holdout was reserved for policy evaluation rather than completely hidden from all analysis.

## Compare the locked decisions

AIPW estimates at $50 per incremental conversion and $0.05 per charge. Amounts are rounded. Gain compares profit with the validation-frozen random policy.

| Charge | Cap | Model | Target | Profit | Gain | Adjusted 95% gain interval |
|---|---:|---|---:|---:|---:|---:|
| Assignment | $1k | Response | 0.71% | $40,684 | $40,732 | $22,839 to $58,625 |
| Assignment | $5k | Response | 3.57% | $89,286 | $89,525 | $67,184 to $111,867 |
| Assignment | $10k | DR | 6.00% | $91,020 | $91,422 | $68,791 to $114,053 |
| Assignment | $25k or unlimited | Response | 10.94% | $100,403 | $101,140 | $78,293 to $123,986 |
| Exposure | $1k | Response | 2.34% | $82,026 | $56,055 | $38,238 to $73,872 |
| Exposure | $5k or higher, including unlimited | Reachability | 96.89% | $127,959 | −$12 | −$246 to $222 |

<details>
<summary>How can a campaign earn $127,959 yet have a negative gain?</summary>

Profit compares against no campaign. Gain compares against another campaign. The frozen random policy earned an estimated $127,971. The $12 gap is tiny relative to uncertainty. There is no clear evidence of a ranking advantage here.

</details>

## What uncertainty means

A **standard error** estimates how much a statistic would fluctuate across repeated samples. A common approximate pointwise 95% interval is estimate ± 1.96 standard errors. Across repeated studies under the assumptions, approximately 95% of intervals made this way cover the true parameter.

Ten separate comparisons create more chances for false positives. A **Bonferroni** adjustment divides 0.05 by ten, giving 0.005 per comparison. The table shows family-wise adjusted intervals for gain. The website's individual profit intervals are pointwise. These address different questions.

The intervals rely on row independence. Unknown clustering and the [estimator gap](Estimation) limit causal confidence. The holdout does not establish that a specific learner is universally best.

## Stress test a fixed rule

In Holdout → Analyst, choose Assignment, Unlimited, AIPW. Set conversion value to $10 and unit cost to $0.25. Compare the new profit with the original $50 and $0.05 cell.

<details>
<summary>Predict the sign before opening the matrix</summary>

About 2,314 extra conversions would generate roughly $23,140. Charging 305,665 selected users a quarter each costs about $76,416. The rule loses about $53,300. Repricing keeps the audience fixed. Optimizing a different cutoff on these holdout results would require fresh evaluation data.

</details>

---

← [08 · Turn an uplift score into a budget decision](Policy) &nbsp; · &nbsp; [10 · Trace a figure back to its source](Reproduction) →
