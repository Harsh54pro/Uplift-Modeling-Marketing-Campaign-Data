# 06 · IPW, AIPW and honest evaluation

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

A learner proposes a ranking. An estimator measures how well a rule performs. You can evaluate an S-learner with AIPW or evaluate a DR-learner with IPW. The two choices answer separate questions.

## Why weight observations?

With assignment probability p = 0.85, a treated observation represents about 1 / 0.85 = 1.18 observations in its potential-outcome population. A control observation represents about 1 / 0.15 = 6.67. Inverse probability weighting (IPW) balances these contributions in expectation.

    IPW signal = ZY/p − (1 − Z)Y/(1 − p)

At fixed X, the expected assigned term is p × m₁ / p = m₁. The control term similarly recovers m₀, under the identification and propensity assumptions. Average the signals over all eligible rows to estimate the overall effect.

<details>
<summary>Why does a control conversion contribute a negative number?</summary>

It is evidence about purchases that could occur without assignment. The estimator subtracts that baseline. It does not attribute harm to that particular purchase.

</details>

## Add predictions to reduce noise

Augmented inverse probability weighting (AIPW) uses two outcome models. It starts with their predicted difference and uses weighted errors to correct it.

    ψ = m₁ − m₀ + Z(Y − m₁)/p − (1 − Z)(Y − m₀)/(1 − p)

The DR-learner regresses a signal of this form on X. AIPW evaluation instead averages signals for a fixed decision rule. The average over **all** eligible rows of policy × ψ estimates incremental events per eligible row for that policy.

Under suitable causal and statistical assumptions, the estimator can be consistent if either the propensity model or both arm-specific outcome regressions are correct. This is **double robustness**. It cannot repair unobserved confounding, interference or a poorly defined intervention by itself.

## Why cross-fit?

1. Split training rows into folds A and B.
2. Fit outcome models on A and predict B. Reverse the roles.
3. Assemble out-of-fold predictions so each row's label was unavailable to its predictor.
4. Build the DR and R targets and train the effect regressions. Keep validation and holdout separate.

The project used two training folds. Cross-fitting reduces the influence of fitting one's own noise. It does not replace a separate policy evaluation.

## Investigate the gap

| Holdout effect | Raw difference | IPW | AIPW |
|---|---:|---:|---:|
| Conversion | 0.1148 pp | 0.1144 pp | 0.0952 pp |
| Visit | 1.0181 pp | 1.0117 pp | 0.7096 pp |
| Exposure | 3.6027 pp | 3.6018 pp | 3.5215 pp |

Subtracting IPW from AIPW yields (p − Z) × [m₁/p + m₀/(1 − p)]. If the constant propensity is correct conditional on X and predictions are independent of evaluation labels, this adjustment has mean zero in expectation. The observed discrepancy persists even using the empirical assignment rate. Trial heterogeneity or conditional imbalance are possible explanations. Trial identifiers are unavailable.

**Analyst task.** Switch estimators in Policy lab while keeping the budget fixed. The audience stays the same. Which reported quantities change?

---

← [05 · S, T, D, DR and R learners](Learners) &nbsp; · &nbsp; [07 · Read a gain curve and calculate Qini](Ranking) →
