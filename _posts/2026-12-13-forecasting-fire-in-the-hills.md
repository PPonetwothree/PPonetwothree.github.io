---
title: "Forecasting Fire in the Hills: A White Paper on HIMFIRE"
author: Aadi Singh
tags: [forest-fire, machine-learning, remote-sensing, himalaya, uttarakhand, early-warning]
excerpt: "HIMFIRE is a research framework for predicting where satellites will see forest fire in Uttarakhand 24, 48 and 72 hours ahead, on a 1 km grid, from open weather, vegetation, terrain and fire-history data. This white paper sets out the problem, the data, the models and the validation design, and the questions it is built to answer. No model has been trained yet, so it reports no results."
kicker: "White paper"
thumbnail: /assets/img/thumbs/forecasting-fire-in-the-hills.svg
---

*White paper, version 0.1 (December 2026). This describes a study design that is frozen but not yet run. **No model has been trained and no result exists**, so there are no accuracy figures here, by design. Anything marked as an estimate is a planning figure. The code and design documents are on [GitHub](https://github.com/PPonetwothree/HIMFIRE), and the full research proposal is available as a typeset [PDF]({{ '/assets/pdf/himfire_white_paper.pdf' | relative_url }}). Text licensed CC BY 4.0.*

<p class="abstract"><strong>Summary.</strong> Forest fires in Uttarakhand burn every spring, mostly between February and June, and they are spread across thousands of square kilometres of steep, roadless hillside. Fire managers need to know not only how dry the season is but <em>where</em> fire is most likely in the next few days. HIMFIRE is a research framework that asks whether open satellite and reanalysis data, fed to machine learning and deep learning models, can predict satellite-observed fire on a 1 km grid at 24, 48 and 72 hours ahead, and whether a model learned in one half of the state (Garhwal) still works in the other (Kumaon). It combines NASA FIRMS fire detections, ERA5-Land weather, MODIS and Sentinel-2 vegetation indices, terrain, land cover and human-access layers for 2012 to 2025. It compares simple baselines, gradient-boosted trees (XGBoost, LightGBM) and spatiotemporal neural networks (CNN-LSTM, ConvLSTM) under validation splits designed to stop the many ways geospatial models leak information from the future. Five hypotheses and their decision rules are fixed before any test data is touched. The paper is meant to be worth publishing whichever way the results fall.</p>

## 1. The problem

Uttarakhand's forests burn in a predictable season and an unpredictable pattern. The pre-monsoon months are hot and dry, the chir pine belt drops a thick, resinous carpet of needles, and most fires are lit by people, by accident or on purpose, often linked to farming and to the collection of forest products [[1]](#ref1). Chir pine covers roughly 28% of the state's forest area and is regarded as its most fire-prone zone [[1]](#ref1).

The state already gets fire danger indices for the whole region and satellite fire alerts once a fire is burning. What sits between the two is a forecast that is both *local* and *ahead of time*: which 1 km cells are most likely to show fire in the next one to three days, so that patrols, watchers and fire lines can go there first. That is the gap HIMFIRE is designed to test.

## 2. What exactly is predicted

The honest version of the target matters more than any model choice, so it comes first.

HIMFIRE predicts **satellite-observed active fire**: whether NASA's VIIRS sensor records at least one thermal anomaly in a 1 km cell during the next 1, 2 or 3 days. That is not the same as ignition. VIIRS passes over roughly twice a day, around 01:30 and 13:30 local solar time; it misses small, short, cloud-covered or under-canopy fires; and a fire may be seen a day after it starts. The model can only ever learn what the satellite can see.

Every experiment is also a **hindcast**. The weather used for day *t* is reanalysis, observed after the fact, not a forecast that a fire officer would have had at the time. An operational system would need numerical weather forecasts in place of reanalysis. One optional, clearly labelled experiment gives the model the "perfect" future weather to estimate how much that might add, and it never enters the headline tables.

Two label versions are kept. The headline label, *any fire*, includes cells that are already burning. Because fires persist for days, a model can look good on that label just by predicting that burning cells keep burning. A second label, *new fire*, counts only cells with no detection in the surrounding 3 × 3 km over the previous three days, which is a much harder test of whether a model anticipates fire rather than following it.

## 3. Scope

| Choice | Setting |
|---|---|
| Area | Uttarakhand only: 13 districts in two divisions, Garhwal (west) and Kumaon (east) |
| Period | 20 January 2012 (start of the VIIRS record) to 31 December 2025 |
| Season modelled | 1 February to 30 June, to be confirmed from the data before modelling |
| Grid | 1 km equal-area cells on a custom Albers projection |
| Time step | Daily, on Indian Standard Time calendar days |
| Horizons | 24, 48 and 72 hours |
| Domain | Forested cells: tree cover at least 30%, cropland under 20%, below 4,500 m |

The cropland rule keeps crop-residue burning in the plains districts, such as Haridwar and Udham Singh Nagar, from swamping the forest fire signal. Industrial and other persistent heat sources are masked out, and days with a sensor outage are dropped rather than counted as "no fire".

The study was first designed for Uttarakhand and Himachal Pradesh together. It was narrowed to Uttarakhand alone to keep the dataset to about 10 GB (an estimate) so the whole pipeline runs on a laptop. The 1 km grid still spans both states, so Himachal can be added later without renumbering a single cell.

## 4. Data

<figure>
  <img src="{{ '/assets/img/himfire/fig1-pipeline.svg' | relative_url }}" alt="Pipeline diagram. Five data sources on the left: fire labels from NASA FIRMS VIIRS 375 m; weather from ERA5-Land hourly and the CEMS fire weather index; vegetation from MODIS daily surface reflectance and Sentinel-2; terrain and fuel from the Copernicus DEM and ESA WorldCover; human access from OpenStreetMap roads, GHSL and WorldPop. All feed into a 1 km equal-area daily grid on IST calendar days, then a datacube with labels for fire in the next 24, 48 and 72 hours, then models (baselines, gradient-boosted trees, CNN-LSTM and ConvLSTM), then evaluation with leakage-safe splits, bootstrap confidence intervals and SHAP. A dashed box below shows a research dashboard that reads logged runs only.">
  <figcaption>Figure 1. The HIMFIRE pipeline as designed. Author’s design.</figcaption>
</figure>

Every input is open and free:

- **Fire labels.** NASA FIRMS active fire detections from VIIRS on Suomi-NPP at 375 m, standard-processing archive [[2]](#ref2). MODIS and NOAA-20 detections are used only for sensitivity checks.
- **Weather.** ERA5-Land hourly reanalysis at about 9 km [[3]](#ref3), chosen over ERA5 at 25 km because the terrain is so steep. Daily maximum temperature, humidity, vapour pressure deficit, rainfall, wind, soil moisture and solar radiation are computed per IST day, then interpolated to 1 km with a lapse-rate correction for elevation. The Copernicus Emergency Management Service fire weather indices (the Canadian FWI system) serve as a ready-made fire danger baseline [[4]](#ref4).
- **Vegetation and dryness.** MODIS daily surface reflectance for the full period, giving NDVI, EVI, a moisture index (NDMI) and a burn index (NBR). Sentinel-2 adds a higher-resolution check from 2019, since it does not cover the early years.
- **Terrain and fuel.** The Copernicus 30 m DEM, summarised to slope, aspect, ruggedness and heat load per cell; ESA WorldCover land-cover fractions; Hansen forest loss.
- **People.** Distance to roads (OpenStreetMap), to settlements (GHSL) and population density (WorldPop), as rough proxies for where people light fires.

From these come about ten feature groups: today's weather, the past 30 days of weather (dry spells, rainfall deficit), fire danger indices, vegetation state, vegetation drying over the past month, terrain, fuel, human access, recent fire history nearby, and the time of season. Latitude, longitude and cell numbers are deliberately *not* features, because they let a model memorise places instead of learning conditions.

One known gap: there may be no reliable open map of pine versus oak forest. If none can be found, forest type is left out and stated as a limitation, even though it is probably one of the strongest drivers.

## 5. Models

The comparison is built so that a fancy model has to earn its place.

**Baselines, in every table.** Climatology (how often this cell burned at this time of year in the training years), persistence (is there fire nearby right now), the fire weather index on its own, and a logistic regression. A model that cannot beat climatology and persistence has no claim to skill.

**Tabular machine learning.** Random forest, XGBoost, LightGBM and a small neural network, one per horizon, each cell-day treated as a row. Because fire cells are rare (well under 1% of forested cell-days is the expectation, to be measured), training keeps every fire and a sample of non-fire days, with weights that correct the probabilities back to the true base rate. Validation and test sets are never subsampled. No synthetic oversampling.

**Spatiotemporal deep learning.** Three PyTorch models that see 64 × 64 km patches over the past 7, 14 or 30 days: a plain CNN (space only), a CNN-LSTM (space, then time), and a ConvLSTM [[5]](#ref5) (space and time mixed inside the recurrent cell). They output risk maps for all three horizons at once, are trained with focal loss [[6]](#ref6) to cope with rare positives, and are run with five random seeds each.

All probabilities are calibrated on the validation years, so that "30% risk" should mean fire in about 30 of 100 such cells.

## 6. Keeping the future out

Most of the effort in this design goes into one problem: geospatial and time-series models are very good at cheating without anyone noticing. Fire today is next to fire tomorrow, in both space and time, so a random split of cell-days puts near-copies of the test data into training, and scores look excellent for the wrong reason [[7]](#ref7).

<figure>
  <img src="{{ '/assets/img/himfire/fig2-splits.svg' | relative_url }}" alt="Timeline of fire seasons 2012 to 2025 as coloured blocks. 2012 to 2020 green, labelled Train. 2021 and 2022 amber, labelled Validate. 2023 to 2025 red, labelled Test. Notes below say that validation years tune hyperparameters, early stopping, calibration and thresholds; a 3-day embargo before each boundary keeps label windows from straddling splits; and spatial-block, spatiotemporal and Garhwal-Kumaon holdouts are layered on top.">
  <figcaption>Figure 2. The primary temporal split. Author’s design.</figcaption>
</figure>

The rules:

- **Split by year, never by random cell-day.** Train on 2012–2020, tune on 2021–2022, test once on 2023–2025.
- **Split by space as well.** 25 km blocks, with a 10 km buffer around each test block that is kept out of training, and a variogram check that the blocks are big enough. The strictest test holds out both years *and* blocks.
- **An issue-time rule.** Every feature for day *t* may only use data available by 23:59 IST on day *t*, and each feature declares its time lag in the configuration so an automated test can check it. Some popular satellite products quietly average future days into today's value; those are banned or lagged.
- **Statistics from training only.** Normalisation, climatologies, anomalies and sampling weights are fitted on training years; calibration and alarm thresholds on validation.
- **The test set is touched once**, and every test evaluation is written to an append-only log.

## 7. Questions and how they will be judged

Each hypothesis has a decision rule fixed in advance. "Better" always means the 95% confidence interval of the difference, from a block bootstrap over space and time, excludes zero.

| | Hypothesis | Decided by |
|---|---|---|
| H1 | Weather + vegetation + terrain beats weather alone | Precision-recall AUC, best tree model, ablation |
| H2 | Spatiotemporal deep learning beats gradient-boosted trees | PR-AUC at two of three horizons |
| H3 | Models transfer between Garhwal and Kumaon, with some loss | Cross-region score above climatology; transfer gap above zero |
| H4 | Explainable AI identifies the drivers most associated with fire | SHAP rankings, reported only if stable across resamples |
| H5 | Vegetation dryness history improves early warning | PR-AUC and recall at a fixed alarm budget, with and without it |

Precision-recall AUC is the headline metric because fire is rare and ROC curves flatter rare-event models. Alongside it: Brier score and calibration error, and the numbers a fire officer would actually ask about, such as how many fires fall inside the top 5% of risk cells and how many false alarms come per 1,000 cell-days.

<figure>
  <img src="{{ '/assets/img/himfire/fig3-transfer.svg' | relative_url }}" alt="Schematic with two boxes, Garhwal (west) listing Uttarkashi, Chamoli, Rudraprayag, Tehri, Dehradun, Pauri and Haridwar, and Kumaon (east) listing Pithoragarh, Bageshwar, Almora, Champawat, Nainital and Udham Singh Nagar. A dashed strip between them is a 10 km buffer left out of training. Arrows run in both directions between them. A note defines the transfer gap as in-region score minus cross-region score with block-bootstrap intervals, with a model pooled over the whole state as the reference.">
  <figcaption>Figure 3. Experiment C, cross-regional transfer. Schematic, not a map. Author’s design.</figcaption>
</figure>

The experiments map onto these questions. **Experiment A** compares the baselines and tabular models and strips out one feature group at a time. **Experiment B** puts the deep models against the best tree model and varies how many past days they see. **Experiment C** trains in one division and tests in the other, in both directions. A final explainability track uses SHAP [[8]](#ref8) on the best tree model to ask which drivers matter, by month and by division. Its wording is fixed in advance too: features are "associated with higher predicted risk", never said to cause it.

The contribution is meant to hold whatever the outcome. If deep models do not beat a well-validated gradient-boosting model, that is a useful finding for anyone deciding what to deploy.

## 8. The research dashboard

The study comes with a local web dashboard for exploring results: a risk map of the state with observed detections overlaid, a forecast view for a district or drawn area, time series of weather and vegetation for any cell, a model comparison lab, and an explainability page. It is a research tool, not a warning system, and every screen says so. It has no hard-coded numbers: every figure it shows is read from a logged pipeline run, and where no run exists it says "not run".

## 9. Limitations

- **What the satellite sees is not what burns.** Small, brief, cloud-covered or under-canopy fires are missed, and how much is missed varies with terrain and season.
- **Hindcast, not forecast.** Observed weather is used in place of the forecasts an officer would actually have.
- **Weather is coarser than the grid.** Reanalysis at about 9 km cannot resolve valley-scale winds and humidity; the 1 km grid suggests more precision than the weather carries.
- **People are hard to model.** Most fires are human-caused [[1]](#ref1), and roads, settlements and population are coarse, mostly static proxies.
- **A weaker transfer test.** Garhwal and Kumaon share a climate, so success there says less about generalisation than a cross-state test would. Adding Himachal Pradesh would restore that test.
- **Static layers and ageing sensors.** Roads and land cover come from single snapshots, the MODIS satellites are past their design life, and forest type may be missing altogether.

## 10. Status and next steps

The design is frozen and the code is scaffolded: grid, label and split logic, feature definitions, model classes and metrics are written and unit-tested, and the data download is the next step. The planned order is data and exploratory checks, then Experiment A, then B and C, then explainability and the dashboard, then a journal paper. Results will be posted here when, and only when, the pipeline has produced them.

## References

<ol class="references">
  <li id="ref1">Bargali, H., Pandey, A., Bhatt, D. and Sundriyal, R. C. (2024). Loss of carbon stock in the forests of Uttarakhand due to unprecedented seasonal forest fires. <em>Frontiers in Forests and Global Change</em> 7. <a href="https://www.frontiersin.org/articles/10.3389/ffgc.2024.1352265/full">frontiersin.org</a></li>
  <li id="ref2">NASA FIRMS. Fire Information for Resource Management System: VIIRS 375 m active fire data. <a href="https://firms.modaps.eosdis.nasa.gov/">firms.modaps.eosdis.nasa.gov</a></li>
  <li id="ref3">Muñoz-Sabater, J. et al. (2021). ERA5-Land: a state-of-the-art global reanalysis dataset for land applications. <em>Earth System Science Data</em> 13, 4349–4383. <a href="https://doi.org/10.5194/essd-13-4349-2021">doi.org/10.5194/essd-13-4349-2021</a></li>
  <li id="ref4">Copernicus Emergency Management Service. Fire danger indices historical data from the Copernicus Emergency Management Service. Early Warning Data Store. <a href="https://ewds.climate.copernicus.eu/">ewds.climate.copernicus.eu</a></li>
  <li id="ref5">Shi, X. et al. (2015). Convolutional LSTM network: a machine learning approach for precipitation nowcasting. <em>Advances in Neural Information Processing Systems</em> 28. <a href="https://arxiv.org/abs/1506.04214">arxiv.org/abs/1506.04214</a></li>
  <li id="ref6">Lin, T.-Y. et al. (2017). Focal loss for dense object detection. <em>Proceedings of ICCV 2017</em>. <a href="https://arxiv.org/abs/1708.02002">arxiv.org/abs/1708.02002</a></li>
  <li id="ref7">Roberts, D. R. et al. (2017). Cross-validation strategies for data with temporal, spatial, hierarchical, or phylogenetic structure. <em>Ecography</em> 40, 913–929. <a href="https://doi.org/10.1111/ecog.02881">doi.org/10.1111/ecog.02881</a></li>
  <li id="ref8">Lundberg, S. M. and Lee, S.-I. (2017). A unified approach to interpreting model predictions. <em>Advances in Neural Information Processing Systems</em> 30. <a href="https://arxiv.org/abs/1705.07874">arxiv.org/abs/1705.07874</a></li>
</ol>
