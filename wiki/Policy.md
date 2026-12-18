# 08 · Turn an uplift score into a budget decision

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

Suppose a purchase is worth V = $50 in incremental contribution. The campaign charge c is $0.05. A score estimates a user's assignment effect τ. A separate model estimates reach r, the probability an assigned user sees an ad.

| Billing rule | Expected cost per selection | Expected incremental profit per selection |
|---|---:|---:|
| Per assignment | c | Vτ − c |
| Per exposed user | cr | Vτ − cr |

A binary exposure flag cannot tell us how many impressions were served. An exposure charge here applies once per exposed user.

## Your turn as campaign manager

For one toy segment, τ = 0.0006 and r = 0.04. Imagine 10,000 eligible users.

<details>
<summary>How many extra conversions and how much value?</summary>

10,000 × 0.0006 = 6 expected extra conversions. At $50 each the contribution is $300 before advertising cost.

</details>

<details>
<summary>Would you target the segment under each contract?</summary>

Assignment costs $500, giving −$200. Expected delivery is 400 users, costing $20 under exposure pricing and leaving +$280. The same segment changes from unattractive to attractive.

</details>

For assignment pricing, break-even uplift is c/V = 0.001, or 0.1 percentage points. For exposure pricing it is cr/V. With 4% reach, that is 0.00004, or 0.004 points. Positive expected value alone does not guarantee a place under a tight spending cap.

## What Phase 4 actually optimized

On 2,797,221 validation rows, the project compared six base rankings and four net-value rankings across feasible score thresholds. It included no targeting and blanket targeting. It used AIPW profit to select rules under predicted spending caps. This is a search over candidate rules, without a claim of global optimality over every possible audience.

The five caps were $1,000, $5,000, $10,000, $25,000 and unlimited. Two pricing schemes produced ten policy labels. Several labels select the same rule.

**Try Policy lab.** Start with Assignment, AIPW and $10k. The selected DR rule spends about $8,381 on the holdout. A budget is a ceiling. Selecting additional people can reduce expected profit. Change to Exposure and $5k, then try IPW.

<details>
<summary>Why can estimated exposure spending exceed the cap?</summary>

The eligibility test uses predicted reach. Evaluation estimates delivery separately. For the $5k exposure rule IPW estimates about $5,029 of spend. Neither prediction nor evaluation is an actual invoice.

</details>

**Compare like with like.** The chart's dashed line represents random targeting at equal audience share. The holdout gain figure uses the random policy fixed on validation for the budget comparison. These can differ when the holdout population changes.

---

← [07 · Read a gain curve and calculate Qini](Ranking) &nbsp; · &nbsp; [09 · What survived the holdout?](Holdout) →
