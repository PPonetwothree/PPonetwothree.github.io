---
title: "How Much of the Genome Is Broken? Copy-Number Burden and Survival in Soft-Tissue Sarcoma"
author: Aadi S.
date: 2026-12-06 22:45:00 +0000
tags: [cancer, sarcoma, genomics, survival-analysis, machine-learning, tcga]
excerpt: "In 255 sarcoma patients from the TCGA PanCancer Atlas, the share of the genome altered by copy-number change predicted death and progression better than tumour subtype, mutation burden or MSI. Each standard deviation of genome alteration raised the hazard of death by 38%."
kicker: "Health research"
thumbnail: /assets/img/thumbs/how-much-of-the-genome-is-broken.svg
image: /assets/img/og/how-much-of-the-genome-is-broken.jpg
---

<div class="med" markdown="1">

<p class="med-kicker">Clinical genomics · Research note</p>

<svg class="med-ecg" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,22 170,22 186,22 194,14 202,22 222,22 230,30 240,2 250,36 258,22 282,22 296,15 312,22 600,22" /></svg>

*Research note on the TCGA PanCancer Atlas sarcoma cohort. Every number comes from one reproducible run of an analysis pipeline (run `20261203-202520`, seed 42) on the public cBioPortal clinical file. The full paper is available as a [PDF]({{ '/assets/pdf/sarcoma_genomic_instability_paper.pdf' | relative_url }}). This is research analysis, not clinical guidance.*

<div class="med-glance">
  <div><span class="med-v">255</span><span class="med-l">patients</span></div>
  <div><span class="med-v">97</span><span class="med-l">deaths</span></div>
  <div><span class="med-v">65.5 mo</span><span class="med-l">median overall survival</span></div>
  <div><span class="med-v med-hi">HR 1.38</span><span class="med-l">death, per SD of genome altered</span></div>
</div>

<div class="med-abstract" markdown="1">

**Summary.** Adult soft-tissue sarcomas are rare and come in dozens of subtypes, but few molecular markers predict how a patient will do. Most of these tumours are driven by large copy-number changes rather than point mutations. This note asks whether the *amount* of the genome that is disrupted predicts outcome. In 255 patients, the fraction of genome altered (FGA) was the only one of six genomic metrics to survive correction for multiple testing. Each standard deviation of FGA raised the hazard of death by 38% (HR 1.38, 95% CI 1.12–1.71, q = 0.014) and of progression by 36% (HR 1.36, 1.14–1.62, q = 0.010), adjusted for subtype and age. Survival did not differ by subtype, mutation burden was low, and the best cross-validated model reached a C-index of only 0.59, because stage and grade are missing from the data.

</div>

## 1. The question

Soft-tissue sarcomas make up about 1% of adult cancers but span more than 50 histological subtypes. Prognosis still rests mainly on histology, grade, size and stage.

The Cancer Genome Atlas (TCGA) profiled the commonest adult sarcomas and found that, apart from synovial sarcoma, they carry few point mutations and are driven mainly by copy-number change [1]. Markers that work in other cancers, such as tumour mutation burden (TMB) and microsatellite instability (MSI), should therefore be rare here. That leaves a practical question: *does the amount of genome disruption, rather than the subtype label, track with how patients fare?*

## 2. Data and methods

The data are the cBioPortal clinical file for the TCGA PanCancer Atlas 2018 sarcoma study [4]: one primary tumour for each of 255 patients, with harmonised survival endpoints [3] and six summary genomic metrics. Ten columns were entirely empty, including AJCC stage and histologic grade, and nine held a single value. These 19 were dropped.

<div class="med-protocol" markdown="1">

**Protocol**

- **Subtypes:** leiomyosarcoma (LMS, reference), dedifferentiated liposarcoma (DDLPS), undifferentiated pleomorphic sarcoma (UPS), myxofibrosarcoma (MFS). Groups under 20 patients were pooled as *Other*.
- **Genomic metrics:** FGA, aneuploidy score, tumour break load, log TMB, MANTIS and MSIsensor, each standardised so hazard ratios are per one SD.
- **Survival:** Kaplan–Meier, log-rank tests and multivariable Cox models, with Schoenfeld tests of proportional hazards. The 12 adjusted genomic tests were corrected with the Benjamini–Hochberg false-discovery rate.
- **Radiation:** inverse probability of treatment weighting (IPTW) on age, sex, subtype, FGA and prior diagnosis, with stabilised weights and robust errors.
- **Prediction:** four Cox models and three 24-month classifiers, scored by stratified 5-fold cross-validation repeated 5 times. Imputation and scaling were fitted on training folds only, and elastic-net penalties were tuned in an inner loop.
- **Reproducibility:** one config file, fixed seed, data-schema checks, SHA-256 hash of the input file, and a tracked record of every parameter, metric and figure.

</div>

## 3. The cohort

The median age was 61 (range 20–90), and 54% of patients were women. Follow-up reached 188 months, with 97 deaths and 138 progressions.

<p class="med-tcap"><span class="med-tag">Table 1</span> Cohort by histological subtype</p>

| Subtype | n | Median age | Male % | Radiation % | Median FGA | Median TMB /Mb | Deaths | Median OS (mo) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| LMS | 100 | 58 | 34 | 16 | 0.35 | 1.30 | 39 | 80.5 |
| DDLPS | 59 | 63 | 66 | 5 | 0.21 | 1.07 | 26 | 60.0 |
| UPS | 50 | 69 | 48 | 53 | 0.51 | 1.52 | 16 | 46.8 |
| MFS | 25 | 60 | 44 | 60 | 0.45 | 1.93 | 9 | 64.2 |
| Other | 21 | 34 | 43 | 48 | 0.07 | 1.00 | 7 | 64.8 |
| **All** | **255** | **61** | **46** | **28** | **0.34** | **1.30** | **97** | **65.5** |

<p class="med-note">Other = synovial sarcoma, MPNST and desmoid fibromatosis. FGA, fraction of genome altered; TMB, tumour mutation burden; OS, overall survival.</p>

## 4. Findings

### Finding 1: Subtype did not predict survival

The survival curves for the five groups overlap (Figure 1): log-rank p = 0.81 for overall survival (OS), 0.78 for disease-specific survival and 0.76 for progression-free survival (PFS). In the adjusted OS model no subtype differed from LMS (HRs 0.86–1.25, all p > 0.4). Age was the only significant term: each decade raised the hazard of death by 24% (HR 1.24, 95% CI 1.05–1.46, p = 0.010).

<figure>
  <img src="{{ '/assets/img/sarcoma/fig1-km-subtype.png' | relative_url }}" alt="Three Kaplan–Meier panels for overall, disease-specific and progression-free survival. The curves for LMS, DDLPS, UPS, MFS and Other overlap closely in every panel, with log-rank p-values between 0.76 and 0.81.">
  <figcaption><span class="med-tag">Figure 1</span> Kaplan–Meier estimates of OS, disease-specific survival and PFS by subtype. P-values from multi-group log-rank tests.</figcaption>
</figure>

### Finding 2: The fraction of genome altered predicted death and progression

<div class="med-finding" markdown="1">

**Key result.** FGA was the one genomic metric that stayed significant after adjustment for subtype and age and after FDR correction, for both endpoints. **OS: HR 1.38 per SD (1.12–1.71), q = 0.014. PFS: HR 1.36 (1.14–1.62), q = 0.010.**

</div>

Aneuploidy score pointed the same way (OS HR 1.28, p = 0.022) but did not survive correction (q = 0.087). Tumour break load, TMB and both MSI scores showed nothing (all q > 0.5).

<figure>
  <img src="{{ '/assets/img/sarcoma/fig2-forest.png' | relative_url }}" alt="Forest plot of adjusted hazard ratios per standard deviation for six genomic metrics, for overall and progression-free survival. Fraction of genome altered sits clearly to the right of 1 for both endpoints; the other metrics straddle 1.">
  <figcaption><span class="med-tag">Figure 2</span> Adjusted hazard ratios (per 1 SD, 95% CI) for six genomic metrics. Cox models adjusted for subtype and age; highlighted points have FDR q &lt; 0.05.</figcaption>
</figure>

Splitting at the median gives the same picture (Figure 3): patients with high FGA had shorter OS (log-rank p = 0.025) and PFS (p = 0.039). FGA varies a lot by subtype, from a median of 0.07 in the Other group to 0.51 in UPS, but its effect held after adjusting for subtype. It is not a stand-in for histology.

<figure>
  <img src="{{ '/assets/img/sarcoma/fig3-km-fga.png' | relative_url }}" alt="Two Kaplan–Meier panels comparing tumours above and below median fraction of genome altered. In both overall and progression-free survival, the high-FGA curve falls below the low-FGA curve.">
  <figcaption><span class="med-tag">Figure 3</span> OS and PFS for tumours above and below the median FGA, with 95% confidence bands.</figcaption>
</figure>

### Finding 3: Mutation burden and MSI were low

Median TMB was 1.3 mutations per megabase. Twelve tumours (4.7%) reached the common 10/Mb threshold, and only one, an LMS at 25.1/Mb, was MSI-high on both callers (MANTIS 0.62, MSIsensor 13.1). The two MSI callers agreed only moderately (Spearman ρ = 0.35), so any MSI call here needs confirming with a second assay.

<figure>
  <img src="{{ '/assets/img/sarcoma/fig4-tmb-msi.png' | relative_url }}" alt="Three panels: TMB by subtype on a log scale with most tumours below 10 per megabase; a scatter of MANTIS against MSIsensor scores showing weak agreement; and fraction of genome altered by subtype, highest in UPS and lowest in Other. Dashed red lines mark the thresholds.">
  <figcaption><span class="med-tag">Figure 4</span> TMB by subtype, agreement between the two MSI callers, and FGA by subtype. Dashed lines mark TMB ≥ 10/Mb, MANTIS ≥ 0.4 and MSIsensor ≥ 10.</figcaption>
</figure>

### Finding 4: Radiation showed no clear effect after weighting

Radiation use depended heavily on subtype: 53–60% of UPS and MFS patients received it, against 5% of DDLPS. Weighting balanced age and FGA (standardised mean differences 0.02 and 0.03) and cut the largest subtype imbalance from 0.75 to 0.14 or less. After weighting, radiation was not significantly associated with OS (HR 0.66, 95% CI 0.38–1.15, p = 0.14) or PFS (HR 1.17, 0.76–1.80, p = 0.47).

<figure>
  <img src="{{ '/assets/img/sarcoma/fig5-iptw.png' | relative_url }}" alt="Two weighted Kaplan–Meier panels comparing patients who did and did not receive radiation. The overall survival curves separate slightly in favour of radiation; the progression-free curves overlap.">
  <figcaption><span class="med-tag">Figure 5</span> OS and PFS by radiation therapy after inverse probability of treatment weighting.</figcaption>
</figure>

### Finding 5: Prediction models were weak

Genomic features added more than clinical ones, and the tuned elastic-net Cox model did best, but no model reached a C-index of 0.6 (Table 2, Figure 6). When refitted on all patients, the elastic-net model for PFS kept only one feature: FGA.

<p class="med-tcap"><span class="med-tag">Table 2</span> Cross-validated C-index (mean of 25 splits)</p>

| Model | OS | PFS |
|---|---:|---:|
| Cox, clinical | 0.526 | 0.513 |
| Cox, genomic | 0.579 | 0.549 |
| Cox, clinical + genomic | 0.580 | 0.570 |
| **Elastic-net Cox (nested tuning)** | **0.588** | **0.576** |

<figure>
  <img src="{{ '/assets/img/sarcoma/fig6-cindex.png' | relative_url }}" alt="Box plots of C-index across 25 cross-validation splits for four Cox models, for overall and progression-free survival. All boxes sit just above the dashed chance line at 0.5, with the clinical-only model lowest.">
  <figcaption><span class="med-tag">Figure 6</span> C-index across 25 cross-validation splits for each survival model. The dashed line marks chance (0.5).</figcaption>
</figure>

## 5. What it means

Three separate lines of evidence point at the same marker. FGA was significant after adjustment, it survived correction for multiple testing, and it was the one feature a penalised model chose to keep. That fits sarcoma biology: these tumours are driven by copy-number change, so FGA measures the main mutational process at work.

The absence of subtype differences should not be over-read. Grade and stage are missing, and they differ between subtypes. The weak prediction models say more about the missing inputs than about absent signal: established sarcoma nomograms rely on grade, size and depth.

<div class="med-limits" markdown="1">

**Limitations**

- **No stage, grade or size.** The strongest known prognostic factors are absent, so every adjusted estimate may still be confounded.
- **One retrospective cohort.** No external cohort was used to validate the models or the FGA effect.
- **Small subgroups.** Synovial sarcoma, MPNST and desmoid tumours were too few to study alone.
- **Observational treatment data.** The radiation estimate can still be biased by unmeasured reasons for treatment choice.
- **Limited diversity.** 87% of patients were White.
- **Summary genomics only.** Gene-level events such as TP53, RB1 or MDM2 changes were not modelled.

</div>

## 6. Conclusion

In this cohort, how much of the genome is altered predicted death and progression better than what kind of sarcoma it was. FGA is cheap to derive from routine copy-number profiling. The next step is to test it in a cohort that records grade and stage, and see whether it adds to an established nomogram.

<div class="references" markdown="1">

## References

1. Cancer Genome Atlas Research Network (2017). Comprehensive and integrated genomic characterization of adult soft tissue sarcomas. *Cell, 171*(4), 950–965.e28. [doi:10.1016/j.cell.2017.10.014](https://doi.org/10.1016/j.cell.2017.10.014)
2. Hoadley, K. A., et al. (2018). Cell-of-origin patterns dominate the molecular classification of 10,000 tumors from 33 types of cancer. *Cell, 173*(2), 291–304.e6. [doi:10.1016/j.cell.2018.03.022](https://doi.org/10.1016/j.cell.2018.03.022)
3. Liu, J., et al. (2018). An integrated TCGA pan-cancer clinical data resource to drive high-quality survival outcome analytics. *Cell, 173*(2), 400–416.e11. [doi:10.1016/j.cell.2018.02.052](https://doi.org/10.1016/j.cell.2018.02.052)
4. Cerami, E., et al. (2012). The cBio cancer genomics portal: an open platform for exploring multidimensional cancer genomics data. *Cancer Discovery, 2*(5), 401–404. [doi:10.1158/2159-8290.CD-12-0095](https://doi.org/10.1158/2159-8290.CD-12-0095)
5. Davidson-Pilon, C. (2019). lifelines: survival analysis in Python. *Journal of Open Source Software, 4*(40), 1317. [doi:10.21105/joss.01317](https://doi.org/10.21105/joss.01317)

</div>

</div>
