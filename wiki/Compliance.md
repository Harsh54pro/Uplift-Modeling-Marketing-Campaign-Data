# 03 · Why delivery changes the story

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

**Assignment is an opportunity. Exposure is delivery.** Among assigned users, 428,212 / 11,882,655 = 3.6037% saw an ad. No controls did. This pattern is called one-sided noncompliance.

## Three answers to three different questions

| Full-sample conversion comparison | Estimate | Interpretation |
|---|---:|---|
| Exposed minus controls | +5.1847 pp | Descriptive difference, vulnerable to selection |
| Assigned minus controls | +0.1152 pp | Effect of offering the campaign under the assignment assumptions |
| Assignment difference divided by delivery difference | +3.1964 pp | Estimated local effect of exposure under additional assumptions |

People who spend more time online may be easier to reach and more likely to buy. That example illustrates **selection bias**. The anonymous features cannot establish this particular explanation.

## Assignment as an instrument

An instrumental variable (IV) changes the chance of receiving an intervention. Here assignment is the candidate instrument for exposure. Its effect on delivery is the **first stage**. Its effect on conversion is the **reduced form**.

The Wald ratio divides the reduced form by the first stage. Use consistent units. Here 0.001151873 / 0.0360367 ≈ 0.031964. Expressed as percentage points, that is 3.1964.

For this ratio to represent a local average treatment effect (LATE), assume the usual consistency and no-interference conditions plus:

- **Relevance.** Assignment changes delivery.
- **Independence.** The instrument is as good as randomly assigned with respect to potential delivery and outcomes.
- **Exclusion.** Assignment changes the outcome only through exposure.
- **Monotonicity.** Nobody would receive the ad under control but lose it under assignment.

Compliers would receive the ad if assigned and would not otherwise. Never-takers would remain unexposed either way. Always-takers and defiers are the other theoretical possibilities. With one-sided access, the latter two are ruled out by design if control exposure is impossible. A control row alone cannot reveal compliance type.

<details>
<summary>Is a complier necessarily persuadable?</summary>

No. Compliance describes whether assignment changes **delivery**. Persuasion concerns whether the intervention changes **purchase**. Someone may receive the ad only when assigned and still buy either way.

</details>

**Practical consequence.** Under these assumptions, a group's assignment effect combines how often delivery changes and how strongly compliers respond. A reachability model can rank well even if it never learns conversion directly. A very small first stage makes subgroup ratios unstable.

---

← [02 · Read the experiment before fitting a model](Experiment) &nbsp; · &nbsp; [04 · How a ranking model learns](Machine-learning) →
