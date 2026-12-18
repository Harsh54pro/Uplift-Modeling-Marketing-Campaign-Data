# 01 · What does an ad change?

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

Suppose a customer sees an ad and buys. Did the ad work? You saw the purchase. You did not see what the same customer would have done without the campaign.

## Two possible worlds

Let **Z** be the assignment switch and **Y** a purchase indicator. A value of 1 means yes. Write Y(1) for the outcome under assignment and Y(0) for the outcome under control. These are *potential outcomes*. The alternative you never observe is the counterfactual.

| Intuitive label | Y(0) | Y(1) | Effect |
|---|---:|---:|---:|
| Persuadable | 0 | 1 | +1 |
| Sure thing | 1 | 1 | 0 |
| Lost cause | 0 | 0 | 0 |
| Sleeping dog | 1 | 0 | −1 |

These labels describe possible pairs of outcomes. You cannot read someone's pair from a dataset with only one outcome per person. Even an ideal experiment usually estimates **averages**.

## From one person to a useful prediction

- **ITE**, individual treatment effect, is Y(1) − Y(0) for one person.
- **ATE**, average treatment effect, averages that difference over the population.
- **CATE**, conditional average treatment effect, averages it among people with features X like a given profile. The Greek letter τ, pronounced *tau*, often represents this function.

Suppose a segment's conversion rate rises from 2% to 3%. The estimated effect is 0.01 in probability units, **one percentage point**, or 50% relative lift. For 10,000 similar people, that is 100 extra purchases in expectation. It says nothing certain about which 100 people changed.

<details>
<summary>Can a zero average hide useful targeting?</summary>

Yes. If two equal-sized groups have effects of +4 and −4 percentage points, their average effect is zero. Selecting only the first group could help. You would need evidence on fresh data that the sign difference persists.

</details>

**Try it on the site.** In Overview, switch from Unlimited to $1k. Which constraint matters more now, the probability of buying or the extra purchases per dollar? Keep that question in mind through Phase 4.

---

← [Uplift modeling 101](Home) &nbsp; · &nbsp; [02 · Read the experiment before fitting a model](Experiment) →
