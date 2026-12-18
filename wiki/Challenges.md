# Practice lab · defend a campaign decision

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

Pick a case and write down your decision first. Each correct answer earns one point. For extra practice, explain the mechanism to someone who has never trained a model.

## Round 1 · Build intuition

<details>
<summary>1. A group has a 12% purchase rate with ads and 10% without. Is the uplift 2% or 20%?</summary>

The absolute change is 2 percentage points, equal to 0.02 in probability units. The relative increase is 20%. State the unit every time.

</details>

<details>
<summary>2. A colleague says 5.38% of exposed users converted, so ads caused 5.38 purchases per 100. What is missing?</summary>

The counterfactual conversion rate. Delivery selects a particular subset. Start with the randomized assignment comparison in [Experiment](Experiment).

</details>

<details>
<summary>3. Can you use predicted exposure when actual exposure is forbidden?</summary>

Yes, if it is predicted only from information available before the decision and trained without leaking evaluation outcomes. Actual delivery is post-assignment.

</details>

## Round 2 · Diagnose a model

<details>
<summary>4. An S-learner gives exactly the same predictions under both flag settings. What do you inspect?</summary>

Check that the flag was passed correctly, that the two scoring matrices differ only in that column, and whether the trees split on assignment. Compare a T-learner and the aggregate experiment before concluding the true effect is zero.

</details>

<details>
<summary>5. A DR training target equals −6.3. Should you automatically clip it to zero?</summary>

No. Inverse weights can create extreme signed signals. Inspect propensity, overlap, implementation and variance. Automatic clipping changes the target. See [Learners](Learners).

</details>

<details>
<summary>6. Two rankings end at different gains when everyone is targeted. Which model wins?</summary>

Investigate the discrepancy first. With identical evaluation rows, weights, outcome, estimator and normalization, the full-audience endpoint must agree.

</details>

## Round 3 · Make a recommendation

<details>
<summary>7. In Policy lab select Exposure, $1k and IPW. Did the model guarantee a $1,000 invoice?</summary>

No. Predicted feasibility passed. Estimated IPW spend is about $1,026. A production system would need spend monitoring and a cap mechanism.

</details>

<details>
<summary>8. Should you replace the reachability ranking just because a DR estimate looks larger?</summary>

Compare equivalent samples and metrics, paired uncertainty, operating costs and out-of-sample policy value. Changing the model and estimator at once obscures what caused the difference.

</details>

<details>
<summary>9. The holdout pricing matrix reveals a better cutoff. Can this sample certify the revised policy?</summary>

The matrix reprices a fixed cutoff. Choosing a new rule after looking at the holdout makes that sample part of development. Reserve fresh data or run a prospective randomized comparison.

</details>

**Review path.** Missed 1–3? Revisit [the experiment](Experiment). Missed 4–6? Try the [four-row curve](Ranking). Missed 7–9? Repeat the [pricing exercise](Policy) and [holdout comparison](Holdout).

---

← [10 · Trace a figure back to its source](Reproduction) &nbsp; · &nbsp; [Formula sheet · units first](Formulas) →
