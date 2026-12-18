# Formula sheet · units first

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

## Notation

X is a pre-assignment profile. Z is assignment. D is exposure. Y is the chosen outcome. p is the assignment propensity. m₁ and m₀ are predicted outcome probabilities in each arm. τ is conditional assignment uplift. r is reach given assignment. N is the eligible population. π is a decision rule with values zero or one. V is incremental contribution per conversion and c is unit cost.

| Quantity | Calculation | Read it as |
|---|---|---|
| CATE | E[Y(1) − Y(0) given X] | Average effect for similar profiles |
| ATE | E[τ(X)] | Population average |
| ITT estimate | mean(Y assigned) − mean(Y control) | Assignment difference |
| First stage | mean(D assigned) − mean(D control) | Delivery difference |
| Wald estimate | ITT / first stage | Complier effect under IV assumptions |
| S or T uplift | m₁ − m₀ | Difference between predictions |
| IPW signal | ZY/p − (1 − Z)Y/(1 − p) | Weighted outcome contrast |
| AIPW signal ψ | m₁ − m₀ + Z(Y − m₁)/p − (1 − Z)(Y − m₀)/(1 − p) | Corrected contrast |
| Expected incremental events | sum of π × ψ across rows | Count on the evaluation scale |
| Cumulative gain at q | sum of top-q signals / N | Increment per eligible row |
| Average effect in selected group | gain(q) / q for q > 0 | Increment per selected row |
| Random gain | q × estimated ATE | Expected random benchmark |
| Qini | AUUC − estimated ATE / 2 | Area above random in this study |
| Expected assignment cost | c × sum of π | Price per selected user |
| Predicted exposure cost | c × sum of πr | Price per predicted exposed user |
| Profit | V × extra conversions − cost | Increment over no campaign |
| Gain over random | policy profit − comparator profit | Advantage of the selection rule |
| Break-even conversion value | cost / extra conversions | Minimum value when extra conversions are positive |

## Unit traps

- Probability 0.001 = 0.1 percentage points = 10 basis points = 100 extra outcomes per 100,000 eligible rows when applied to the entire population.
- A 0.1 percentage point rise from a 0.2% baseline is a 50% relative rise.
- Gain at a cutoff is a height. Qini is an area. A high area does not guarantee the best return at one fixed budget.
- In Phase 5 the exposure spending estimate uses a delivery-effect estimate under one-sided exposure. Predicted spending instead uses the reach model.

For derivations see [Estimators](Estimation), [Ranking](Ranking) and [Policy](Policy).

---

← [Practice lab · defend a campaign decision](Challenges) &nbsp; · &nbsp; [Glossary · 130 terms](Glossary) →
