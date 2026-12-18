# 05 · S, T, D, DR and R learners

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

A **meta-learner** is a recipe for turning standard prediction tools into effect estimates. LightGBM is the base learning algorithm here. The recipe determines which examples, targets and weights it sees.

Use the same toy profile throughout. Suppose the predicted purchase probability is **8% under assignment** and **5% under control**. Write these as m₁(x) and m₀(x). The estimated uplift is 0.08 − 0.05 = 0.03.

## S-learner · one shared model

1. Fit a single model using X and the assignment flag Z to predict Y.
2. Copy a new profile twice. Set the flag to 1 in one copy and 0 in the other.
3. Subtract the two predictions.

Both arms share training information. If assignment adds little predictive power, regularization or tree splitting can ignore the flag. Then the two predictions become identical even when small real effects exist.

## T-learner · two outcome models

Fit one predictor on assigned users and one on controls. Apply **both** to every new profile and subtract control from assigned. This allows different response patterns in each arm. With 85% assignment, the control model has fewer examples. Its errors enter the difference too.

## D-learner · direct learning, additional background

D-learning is a direct contrast approach. It is distinct from the project's DR-learner. A simple binary-treatment formulation codes A = 2Z − 1, giving +1 or −1. Fit a function f(X) to the target 2AY using weighted squared error with weight 1 / P(A given X) for the observed arm.

Why does this work? Weighting gives both arms equal influence in expectation. The two conditional target means are 2m₁ and −2m₀. Their equally weighted average is m₁ − m₀. Factor-of-two conventions differ across formulations. Rare outcomes can make these signed targets noisy. For background see [direct learning and related methods](https://onlinelibrary.wiley.com/doi/10.1002/sim.10333).

## DR-learner · a corrected training target

Start with the estimated difference m₁ − m₀. For an assigned row, add its outcome prediction error divided by p. For a control row, subtract its error divided by 1 − p. Fit a regression of these corrected targets on X.

For a control purchase with p = 0.85, the target is 0.03 − (1 − 0.05) / 0.15 ≈ **−6.3033**. This is a training signal. It is not a probability or a claim about this person's causal response. A rare control purchase carries considerable weight.

## R-learner · explain the residual

First remove predictable outcome variation and expected assignment. In the project, m = p m₁ + (1 − p)m₀. Learn τ(X) by minimizing squared errors in the relationship

    Y − m(X) ≈ (Z − p) × τ(X)

The implementation regresses (Y − m)/(Z − p) on X with weights (Z − p)². For the same profile, m = 0.0755. An assigned nonbuyer gives a target of −0.0755 / 0.15 ≈ −0.5033 and weight 0.0225. Squaring the denominator in the weight recovers the residual loss.

## What else might you encounter?

An **X-learner** uses the opposite arm's model to impute missing potential outcomes, learns effect functions within each arm and blends them. A **causal forest** combines trees designed to detect differences in treatment effects. Both are extensions for further study. Neither they nor a standalone D-learner were evaluated among the six main rankings.

<details>
<summary>Which scores can be obtained from the two T-learner predictions alone?</summary>

The response-only score is 0.08 and T-learner uplift is 0.03. Reachability requires delivery information. DR and R require additional fitting in this project.

</details>

**Try it.** In Model lab, compare S, T, DR and R, then switch to Response-only. Model complexity alone is a poor reason to choose a campaign rule. See [how the rankings are evaluated](Ranking).

---

← [04 · How a ranking model learns](Machine-learning) &nbsp; · &nbsp; [06 · IPW, AIPW and honest evaluation](Estimation) →
