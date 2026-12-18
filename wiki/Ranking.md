# 07 · Read a gain curve and calculate Qini

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

Take a list sorted from highest to lowest score. Move from left to right along the chart. Each step targets more people. The vertical position estimates the additional outcomes attributable to assigning everyone selected so far.

## Calculate a curve by hand

Toy experiment with four rows, assignment probability 0.5 and no tied scores. Each conversion contributes +2 if assigned or −2 if control. Nonconversions contribute zero under IPW.

| Rank | Z | Y | IPW signal | Running sum | Gain per eligible row |
|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 1 | +2 | 2 | 0.50 |
| 2 | 1 | 0 | 0 | 2 | 0.50 |
| 3 | 0 | 1 | −2 | 0 | 0 |
| 4 | 0 | 0 | 0 | 0 | 0 |

The curve starts at (0, 0). The denominator is always four. At 50% coverage, population-normalized gain is 2/4, while average uplift among the two selected rows is 2/2. Tiny samples are deliberately noisy.

<details>
<summary>What is the random line in this example?</summary>

It is flat at zero. Randomly targeting a fraction q captures q times the full-population gain in expectation. Here the endpoint is zero. A useful ordering can still have positive area above that line.

</details>

## Areas, units and ties

**AUUC** is the area under this cumulative gain curve. Using trapezoids, the four interval areas are 0.0625, 0.125, 0.0625 and 0. Total area is 0.25. **Qini** subtracts the area under the random line. In this example Qini is also 0.25.

In the project's convention, Qini = AUUC − ATE/2. Other software may use different normalizations. The website scales the displayed Qini by 10,000 and the gain curves by 100,000. A Qini score is an area, not the number of additional conversions at a particular budget.

**Ties** occur when many people receive the same score. A smooth evaluation curve can interpolate within a tied block. A deterministic threshold may admit that entire block at once. A point on the display is not necessarily an available campaign rule.

## Read the Model lab

1. Select Conversion and AIPW. Compare the response and reachability curves at 10% coverage.
2. Move to 100%. With the same sample and estimator every ranking selects everyone and meets at the same endpoint.
3. Switch to Analyst. The paired differences are measured on **validation**. The main curves describe **holdout**. Check the labels before comparing numbers.

A paired comparison uses the same users for both scores, preserving the correlation between their errors. A difference interval containing zero leaves the ordering uncertain. Failure to distinguish two models does not prove equality.

**Calibration check.** Group similar predicted effects, then compare each group's mean prediction to its estimated effect. A model may rank well while badly overstating the value of the top group. That matters when prices determine a cutoff.

---

← [06 · IPW, AIPW and honest evaluation](Estimation) &nbsp; · &nbsp; [08 · Turn an uplift score into a budget decision](Policy) →
