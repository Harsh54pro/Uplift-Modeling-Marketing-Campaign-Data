# Uplift modeling 101

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

**You have one ad left. Who gets it?** Imagine two groups of shoppers. The figures below are invented for practice.

| Group | Purchase rate without assignment | With assignment |
|---|---:|---:|
| Loyal shoppers | 80% | 82% |
| Occasional shoppers | 10% | 16% |

<details>
<summary>Choose a group before opening the answer</summary>

Loyal shoppers are more likely to buy. But for every 100 assignments, the expected number of **additional** purchases is two among loyal shoppers and six among occasional shoppers. With equal costs and margins, choose the occasional shoppers. If you picked loyal shoppers, you answered a useful but different question about sales volume.

</details>

That difference between **who buys** and **whose behavior changes** is the starting point for this project. The next surprise is that most people assigned to the campaign never saw the ad.

## Pick a route

- **First time here?** Follow the numbered lessons. Each ends with a question you can answer without writing code.
- **Exploring the website?** Open the matching chapter below. Start in Story and switch to Analyst for the evidence.
- **Preparing for an interview?** Try [the case challenges](Challenges) before opening the solutions.
- **Looking up a term?** Use the [alphabetical glossary](Glossary) or [formula sheet](Formulas).

## From a business question to a decision

| Website chapter | Question | Wiki lesson |
|---|---|---|
| Overview | Why can a good predictor waste money? | [01 · Uplift](Uplift) |
| Experiment | What was randomized? | [02 · Design](Experiment) and [03 · Delivery](Compliance) |
| Baselines | How do trees learn a score? | [04 · ML foundations](Machine-learning) |
| Model lab | How do we learn and measure effects? | [05 · Learners](Learners), [06 · Estimators](Estimation) and [07 · Ranking](Ranking) |
| Policy lab | Which names are worth paying for? | [08 · Economics](Policy) |
| Holdout | Would the decision survive a new sample? | [09 · Evaluation](Holdout) |
| Evidence | Can I trace the results? | [10 · Reproduction guide](Reproduction) |

## The result worth investigating

With the study's assumed prices and no budget cap, the selected rule targeted **10.94%** of holdout users when every assignment cost money. When only exposed users cost money, it targeted **96.89%**. Why would the same experiment suggest such different choices? Work through the lessons or jump to the [pricing exercise](Policy).

All dollar values are hypothetical. Each empirical result is labeled by sample. The website uses aggregate exports. Individual records are unnecessary for the exercises.

---

[01 · What does an ad change?](Uplift) →
