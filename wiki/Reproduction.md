# 10 · Trace a figure back to its source

[Home](Home) · [Glossary](Glossary) · [Formulas](Formulas) · [Practice lab](Challenges)

## Where each number comes from

The executed files for Phases 1–5 follow the pattern `criteo_uplift_phaseN_result.ipynb`. Their companion reports are `phaseN_observations.md`. The table identifies the relevant fields within each `result_json/phaseN_results.json` export.

| Phase | Notebook question | Export keys to inspect |
|---|---|---|
| 1 | Are the data intact and what changed? | cells, quality, balance, estimates |
| 2 | How do the baselines rank? | split_counts, ranking_metrics, calibration, top_fraction_results |
| 3 | What do cross-fitted learners add? | paired_differences, groups, ranking_metrics |
| 4 | Which thresholds were selected? | curves, per_model, selected_policies |
| 5 | How did the frozen policies perform? | locked_policies, ranking_curves, estimator_gap, repricing |
| 6 | What goes to the website? | criteo_uplift_phase6_export.ipynb and manifest.json |

Website data.js and research.js contain aggregate subsets. The original notebook and export filenames refer to the research workspace. The exercises below can run offline even when the raw data are unavailable.

## Reproduce an effect with Python

```python
assigned = (13680 + 23031) / (11454443 + 428212)
control = 4063 / 2096937
delivery = 428212 / (11454443 + 428212)
print(round(100 * (assigned - control), 4))
print(round(100 * (assigned - control) / delivery, 4))
```

Expected results are 0.1152 and 3.1964 percentage points. The second calculation needs the [instrumental variable assumptions](Compliance).

## Audit the no-cap assignment result

If you have the phase exports, run from the project root.

```python
import json
from pathlib import Path

rows = json.loads(Path("result_json/phase5_results.json").read_text(
    encoding="utf-8"))["locked_policies"]
r, = [x for x in rows if x["scenario"] == "assignment"
      and x["budget"] is None and x["estimator"] == "AIPW"]
profit = 50 * r["incremental_conversions"] - 0.05 * r["n_target"]
assert abs(profit - r["profit"]) < 0.01
print(round(profit), round(profit - r["random_budget_profit"]))
```

Expected output is 100403 and 101140. Use full-precision counts until the final display.

## Checks worth repeating

- **Storage.** The original typed CSV and compressed Parquet matched on row count, binary totals and two aggregate hash checks. Parquet retained double precision. Float32 reduced distinct values for f2 and f10 during modeling.
- **Separation.** Training used 8,388,464 rows. Validation used 2,797,221. Holdout used 2,793,907. The original split must be reproduced to compare scores.
- **Thresholds.** Rounding a reachability cutoff by roughly 2 × 10⁻¹⁶ excluded 9,521 tied validation scores. The project recovered the intended cutoff using validation and checked 15 reloaded score arrays. A small numerical change can cause a large audience change.
- **Provenance.** The Phase 5 record originally hashed the original policy file. The later manifest distinguishes original and corrected policy hashes. Preserve both artifacts and repair records. The repair cell depended on earlier interactive state, so a clean rerun requires reconstructing those dependencies.
- **Publication.** Keep row-level data and per-user predictions outside this wiki.

<details>
<summary>Where would you look for the claim that conversion effects differ between IPW and AIPW?</summary>

Start with Phase 5 audit and estimator_gap. Compare both nominal and empirical propensity results. Ranking metrics alone cannot explain the discrepancy.

</details>

---

← [09 · What survived the holdout?](Holdout) &nbsp; · &nbsp; [Practice lab · defend a campaign decision](Challenges) →
