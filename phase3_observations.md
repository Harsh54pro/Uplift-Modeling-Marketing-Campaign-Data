# Phase 3 — Orthogonal uplift learning and validation inference

## Scope and conclusion
The executed notebook verified the frozen split (8,388,464 training and 2,797,221 validation rows), fitted two-fold cross-fitted outcome nuisance models and DR/R learners for conversion and visit. The final test remains reserved. Reachability alone is a competitive ranking baseline; additional causal-model complexity has not demonstrated a clear incremental ranking benefit over reachability on validation.

## Recorded results
The tables below reproduce the saved notebook text outputs (rounded as displayed). Qini and AUUC are population-normalized, not percentages. IPW and AIPW use assignment propensity 0.85. AIPW uses training-only outcome nuisance models.

### Training diagnostics

```text
                    model     rows    seconds
0   conversion_fold0_arm0   628868   3.915774
1   conversion_fold0_arm1  3565469  19.057341
2   conversion_fold1_arm0   628518   3.841922
3   conversion_fold1_arm1  3565609  20.560439
4           conversion_DR  8388464  18.184121
5            conversion_R  8388464  18.772470
6        visit_fold0_arm0   628868   3.767388
7        visit_fold0_arm1  3565469  20.931537
8        visit_fold1_arm0   628518   3.813457
9        visit_fold1_arm1  3565609  22.126785
10               visit_DR  8388464  19.140224
11                visit_R  8388464  19.357908
```

### Ranking metrics and paired IPW differences

```text
       outcome              model estimator      Qini      AUUC       ATE
5   conversion      Response-only      AIPW  0.000437  0.000927  0.000980
7   conversion  Reachability-only      AIPW  0.000431  0.000921  0.000980
11  conversion          R-learner      AIPW  0.000430  0.000920  0.000980
9   conversion         DR-learner      AIPW  0.000426  0.000916  0.000980
1   conversion          S-learner      AIPW  0.000378  0.000868  0.000980
13  conversion          S-float64      AIPW  0.000326  0.000816  0.000980
3   conversion          T-learner      AIPW  0.000288  0.000778  0.000980
15  conversion  Random (expected)      AIPW  0.000000  0.000490  0.000980
10  conversion          R-learner       IPW  0.000502  0.001051  0.001098
6   conversion  Reachability-only       IPW  0.000494  0.001043  0.001098
8   conversion         DR-learner       IPW  0.000490  0.001039  0.001098
4   conversion      Response-only       IPW  0.000489  0.001038  0.001098
0   conversion          S-learner       IPW  0.000453  0.001002  0.001098
12  conversion          S-float64       IPW  0.000400  0.000949  0.001098
2   conversion          T-learner       IPW  0.000324  0.000873  0.001098
14  conversion  Random (expected)       IPW  0.000000  0.000549  0.001098
27       visit          R-learner      AIPW  0.003185  0.007000  0.007629
25       visit         DR-learner      AIPW  0.003173  0.006988  0.007629
17       visit          S-learner      AIPW  0.003137  0.006952  0.007629
23       visit  Reachability-only      AIPW  0.003136  0.006950  0.007629
21       visit      Response-only      AIPW  0.003058  0.006872  0.007629
19       visit          T-learner      AIPW  0.002904  0.006718  0.007629
29       visit  Random (expected)      AIPW  0.000000  0.003814  0.007629
16       visit          S-learner       IPW  0.004594  0.009796  0.010404
24       visit         DR-learner       IPW  0.004594  0.009796  0.010404
26       visit          R-learner       IPW  0.004591  0.009793  0.010404
22       visit  Reachability-only       IPW  0.004579  0.009781  0.010404
20       visit      Response-only       IPW  0.004396  0.009598  0.010404
18       visit          T-learner       IPW  0.004357  0.009559  0.010404
28       visit  Random (expected)       IPW  0.000000  0.005202  0.010404
```

```text
       outcome estimator          model          reference  delta_Qini  \
0   conversion       IPW      S-learner  Reachability-only   -0.000041   
2   conversion       IPW      T-learner  Reachability-only   -0.000170   
5   conversion       IPW  Response-only  Reachability-only   -0.000005   
10  conversion       IPW     DR-learner  Reachability-only   -0.000004   
13  conversion       IPW      R-learner  Reachability-only    0.000009   
16  conversion       IPW      S-float64  Reachability-only   -0.000094   
38       visit       IPW      S-learner  Reachability-only    0.000015   
40       visit       IPW      T-learner  Reachability-only   -0.000222   
43       visit       IPW  Response-only  Reachability-only   -0.000184   
48       visit       IPW     DR-learner  Reachability-only    0.000014   
51       visit       IPW      R-learner  Reachability-only    0.000012   

          se    ci_low   ci_high  
0   0.000030 -0.000099  0.000018  
2   0.000036 -0.000241 -0.000099  
5   0.000016 -0.000035  0.000026  
10  0.000014 -0.000031  0.000024  
13  0.000017 -0.000025  0.000042  
16  0.000028 -0.000149 -0.000038  
38  0.000049 -0.000081  0.000110  
40  0.000118 -0.000454  0.000009  
43  0.000049 -0.000279 -0.000089  
48  0.000052 -0.000087  0.000115  
51  0.000049 -0.000084  0.000108  
```

### Reachability deciles and Wald intervals

```text
       outcome              model  bin       n  control_events  \
30  conversion  Reachability-only    1  271335               1   
31  conversion  Reachability-only    2  285792               0   
32  conversion  Reachability-only    3  275944               4   
33  conversion  Reachability-only    4  285539               4   
34  conversion  Reachability-only    5  279625               9   
35  conversion  Reachability-only    6  279938               8   
36  conversion  Reachability-only    7  279768              30   
37  conversion  Reachability-only    8  279835              90   
38  conversion  Reachability-only    9  279709             153   
39  conversion  Reachability-only   10  279736             539   
90       visit  Reachability-only    1  271335               9   
91       visit  Reachability-only    2  285792              29   
92       visit  Reachability-only    3  275944              48   
93       visit  Reachability-only    4  285539             107   
94       visit  Reachability-only    5  279625             154   
95       visit  Reachability-only    6  279938             295   
96       visit  Reachability-only    7  279768            1521   
97       visit  Reachability-only    8  279835            4539   
98       visit  Reachability-only    9  279709            3259   
99       visit  Reachability-only   10  279736            6041   

    assigned_events  exposed  mean_score  mean_predicted_reach       ITT  \
30               13      189    0.001020              0.001020  0.000032   
31               11      275    0.001341              0.001341  0.000045   
32               12      341    0.001691              0.001691 -0.000045   
33               27      563    0.002208              0.002208  0.000018   
34               41      789    0.003139              0.003139 -0.000042   
35               66     1245    0.005336              0.005336  0.000087   
36              167     2293    0.009429              0.009429 -0.000013   
37              671     4861    0.020772              0.020772  0.000677   
38             1065    13594    0.056872              0.056872  0.000833   
39             5286    61477    0.250740              0.250740  0.009386   
90               93      189    0.001020              0.001020  0.000182   
91              224      275    0.001341              0.001341  0.000246   
92              337      341    0.001691              0.001691  0.000277   
93              711      563    0.002208              0.002208  0.000431   
94             1065      789    0.003139              0.003139  0.000809   
95             1771     1245    0.005336              0.005336  0.000417   
96             8636     2293    0.009429              0.009429  0.000071   
97            26421     4861    0.020772              0.020772  0.002943   
98            21242    13594    0.056872              0.056872  0.011669   
99            54915    61477    0.250740              0.250740  0.086984   

     ITT_low  ITT_high  first_stage  first_low  first_high      LATE  \
30 -0.000025  0.000089     0.000819   0.000703    0.000936  0.038801   
31  0.000019  0.000072     0.001132   0.000998    0.001266  0.040000   
32 -0.000145  0.000054     0.001454   0.001300    0.001608 -0.031281   
33 -0.000083  0.000119     0.002320   0.002128    0.002511  0.007697   
34 -0.000192  0.000108     0.003320   0.003088    0.003551 -0.012674   
35 -0.000061  0.000235     0.005232   0.004942    0.005522  0.016600   
36 -0.000290  0.000264     0.009642   0.009249    0.010035 -0.001308   
37  0.000185  0.001169     0.020436   0.019867    0.021006  0.033121   
38  0.000195  0.001470     0.057177   0.056240    0.058115  0.014565   
39  0.008147  0.010624     0.258550   0.256745    0.260356  0.036301   
90  0.000016  0.000348     0.000819   0.000703    0.000936  0.222222   
91 -0.000029  0.000520     0.001132   0.000998    0.001266  0.216970   
92 -0.000085  0.000639     0.001454   0.001300    0.001608  0.190616   
93 -0.000089  0.000951     0.002320   0.002128    0.002511  0.185909   
94  0.000170  0.001448     0.003320   0.003088    0.003551  0.243768   
95 -0.000456  0.001291     0.005232   0.004942    0.005522  0.079786   
96 -0.001905  0.002047     0.009642   0.009249    0.010035  0.007414   
97 -0.000476  0.006362     0.020436   0.019867    0.021006  0.144003   
98  0.008744  0.014594     0.057177   0.056240    0.058115  0.204085   
99  0.082884  0.091084     0.258550   0.256745    0.260356  0.336429   

    LATE_low  LATE_high  
30 -0.030532   0.108133  
31  0.016577   0.063423  
32 -0.099509   0.036948  
33 -0.035684   0.051078  
34 -0.057838   0.032489  
35 -0.011679   0.044879  
36 -0.030048   0.027431  
37  0.009078   0.057163  
38  0.003425   0.025706  
39  0.031530   0.041071  
90  0.021430   0.423014  
91 -0.024174   0.458114  
92 -0.057822   0.439054  
93 -0.037526   0.409344  
94  0.051785   0.435752  
95 -0.086906   0.246477  
96 -0.197497   0.212324  
97 -0.023127   0.311133  
98  0.153135   0.255035  
99  0.320923   0.351935  
```

## Interpretation
- Conversion IPW Qini: R 0.000502, reachability 0.000494, DR 0.000490; AIPW ranks response-only first (0.000437), followed by reachability (0.000431) and R (0.000430). The paired R-minus-reachability IPW interval [-0.000025, 0.000042] includes zero. T is lower than reachability (difference -0.000170, interval [-0.000241, -0.000099]).
- Visit IPW Qini is about 0.00459 for S, DR and R, versus 0.004579 for reachability. AIPW favors R (0.003185), but differences are small. No equivalence claim follows from nonsignificance.
- FLOAT64 S conversion Qini (0.000400 IPW) is below FLOAT32 S (0.000453). Retain float32 for model inputs; this single sensitivity comparison does not prove universal precision safety.
- Validation ATE differs across estimators: conversion 0.001098 IPW vs 0.000980 AIPW; visit 0.010404 vs 0.007629. Audit assignment imbalance and nuisance calibration; retain both estimators. A discrepancy alone does not establish bias in either method.
- Reachability first stage increases from 0.000819 to 0.258550 (~316-fold). Highest-decile conversion ITT is 0.009386, LATE 0.036301 (95% interval 0.031530–0.041071); lowest-decile LATE 0.038801 has interval -0.030532–0.108133. Visit LATE in highest decile is 0.336429. The data support a reachability contribution to assignment-effect heterogeneity, not constant responsiveness. Only one control conversion appears in the lowest decile and zero in the second, so normal intervals are fragile there. Negative point estimates do not establish harmful subgroups.
- Wald interpretation requires random assignment, exclusion, monotonicity, relevance and no interference; these assumptions are not all testable. Paired rank intervals are exploratory, conditional on empirical ranks, unadjusted for multiple comparisons. Pooled experiment data may violate independent-observation approximations.

## Phase 4 decision
Use validation only to compare conversion-based policies under hypothetical assignment and exposure costs. Compare IPW and AIPW net value, budget-matched random policies, and frozen score thresholds. For exposure cost, use the known one-sided exposure structure, with IPW and model-augmented exposure estimates. Cost per exposed user is not cost per impression. Visit remains a secondary diagnostic, not an additional monetized outcome (avoids double counting). Select on validation, then evaluate frozen policies on test in Phase 5. Do not claim realized profit or confirmed superiority yet.
