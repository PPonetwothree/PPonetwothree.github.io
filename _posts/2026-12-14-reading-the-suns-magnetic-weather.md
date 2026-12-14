---
title: "Reading the Sun's Magnetic Weather: Do Neural Networks Forecast Flares Better?"
author: Aadi Singh
date: 2026-12-14 06:00:00 +0000
tags: [solar-flares, space-weather, deep-learning, physics, forecasting]
excerpt: "Can a neural network that reads twelve hours of an active region's magnetic history forecast major solar flares better than logistic regression on today's numbers? On a physics-based simulator, history helps. On 331,000 real windows of SDO magnetic data, the simplest model wins, and the networks mostly learn to memorise."
kicker: "Physics"
thumbnail: /assets/img/thumbs/reading-the-suns-magnetic-weather.svg
image: /assets/img/og/reading-the-suns-magnetic-weather.jpg
---

*Technical note on SOLAR_03, the third project in a Physics ML series. The code, trained models and a project page are on [GitHub](https://github.com/PPonetwothree/SOLAR_03), and the full research paper is available as a [PDF]({{ '/assets/pdf/solar_flare_forecasting_paper.pdf' | relative_url }}). Every number below comes from runs on a laptop-class CPU.*

<p class="abstract"><strong>Summary.</strong> Solar flares are sudden releases of magnetic energy stored above sunspots. The big ones, GOES class M and X, black out radio on the sunlit side of the Earth and disturb navigation and satellites. NASA's Solar Dynamics Observatory measures the magnetic field of every sunspot group every 12 minutes, and a pipeline condenses each group into about 25 numbers. This project asks whether a neural network that reads 12 hours of those numbers forecasts an M- or X-class flare in the next 24 hours better than logistic regression on the latest values alone. It answers twice. On a physics-based simulator, where flares are driven by trends such as emerging flux, the networks that see the history gain a little. On SWAN-SF, a benchmark of 331,185 real 12-hour windows from 2010 to 2018, tested on years the models never saw, logistic regression is the best model (true skill statistic 0.872). An LSTM is statistically level with it, and a temporal CNN and an MLP are worse. One physical number, the magnetic flux along strong polarity inversion lines, gets within 0.05 of the best model.</p>

## 1. The question

The Sun's activity rises and falls over an 11-year cycle. Near its peak, sunspot groups, called active regions, appear by the dozen. A handful of them produce the large flares that matter for space weather. Forecasters at NOAA and elsewhere issue daily probabilities of M- and X-class flares. Those probabilities still rest heavily on expert judgement and on how often regions of a given type have flared in the past.

Since 2010, the Helioseismic and Magnetic Imager (HMI) on the Solar Dynamics Observatory (SDO) has measured the full vector magnetic field at the Sun's surface every 12 minutes. Its SHARP pipeline (Bobra et al. 2014) turns each active region into a set of physical parameters: how much magnetic flux it has, how twisted and sheared the field is, how much current flows, and how much flux sits along sharp boundaries between opposite polarities. Bobra & Couvidat (2015) showed that a support vector machine on these parameters forecasts M-class flares a day ahead with useful skill. Since then, many papers have applied deep networks and reported gains.

Those gains are hard to judge. Consecutive SHARP measurements of one region are nearly identical, so a random train/test split puts near-copies of test samples into training. Flares are rare, so accuracy is meaningless. And the solar cycle shifts how often flares happen from one year to the next. SOLAR_03 asks one question under strict conditions: *does reading the history with a neural network beat a linear model on today's numbers, when the test years and regions are kept apart?*

## 2. Why sunspots flare

A flare can only release the energy stored in the magnetic field above and beyond its lowest-energy, current-free state: the **free energy**. That energy builds up in two main ways. Surface motions shear and twist the field. And new magnetic flux rising from below pushes up against existing flux of opposite polarity. The second creates compact, strongly sheared boundaries between positive and negative field, known as polarity inversion lines. The most flare-productive regions, called delta spots, are the ones where opposite polarities are squeezed together.

Two things follow. **Size matters most**: bigger regions store more energy and can produce bigger flares. An X-class flare releases around 10<sup>32</sup> erg. And **the trigger is largely invisible**. When exactly a stressed region lets go is decided in the corona, not at the surface the magnetograph sees. Flare energies follow a power law: many small flares, few large ones. So even a perfect model of the surface can only ever give a probability.

## 3. Two datasets

**A simulator.** To test the methods where the answer is known, SOLAR_03 includes a generator built on the physics above. Magnetic flux emerges over about a day, then decays over days to weeks. Some regions develop a delta-spot episode that injects shear. Free energy accumulates, leaks away slowly, and is spent in flares drawn from the observed power law. The flare rate rises with stored energy and with ongoing flux emergence. Ten SHARP-like numbers are "observed" with noise, with degradation towards the edge of the Sun's disk, and with a hidden per-region factor no observation can reveal. By construction, the *trend* carries information here: a region whose flux is growing is about to become more dangerous.

**SWAN-SF.** The Space Weather ANalytics for Solar Flares benchmark (Angryk et al. 2020) packages real SHARP data from May 2010 to August 2018. It holds 331,185 windows of 12 hours at 12-minute cadence, each labelled with the largest flare in the following 24 hours. The data come in five partitions in time. Models here were trained on 2010 to 2013 (partitions 1 and 2), tuned on 2013 to 2014 (partition 3) and tested on 2014 to 2018 (partitions 4 and 5). That test set has 126,626 windows from 1,230 active regions, and only 1.7% of them are followed by an M- or X-class flare.

## 4. Six forecasters

**Table 1: The forecasters compared**

| Forecaster | Sees | Idea |
|---|---|---|
| LSTM | 12 h history | a recurrent network that reads the series step by step |
| 1D CNN | 12 h history | dilated convolutions that see patterns from 12 minutes to about 6 hours |
| MLP | latest values | a small neural network on a snapshot |
| Logistic regression + trends | latest values plus each parameter's 12 h mean, spread and slope | a linear model with hand-made history features |
| Logistic regression | latest values | the classical snapshot approach |
| R-value alone | one number | Schrijver's (2007) flux along strong polarity inversion lines; only a threshold is learned |

The headline score is the **true skill statistic (TSS)**: the share of flares caught minus the share of quiet periods falsely flagged. It runs from −1 to 1. Unlike accuracy, it does not reward always saying "no flare", and it does not change when flares become more or less common. That is why flare forecasters use it. Each model's alarm threshold was set on the tuning years and then applied once to the test years. Uncertainty comes from a bootstrap that resamples whole active regions, because windows from one region are not independent.

## 5. Finding 1: in the simulator, history helps a little

<figure>
  <img src="{{ '/assets/img/solar-flares/timeline.png' | relative_url }}" alt="Three panels over ten days for one simulated active region. Top: magnetic flux rises smoothly while hidden free energy climbs steeply, peaks around day 5, then drops in steps as flares release it. Middle: dozens of small flares and a few M-class ones, clustered around days 4.5 to 5.3. Bottom: hourly flare probabilities from five models rise from near zero on day 2 to 0.8 to 1.0 around day 4, stay high through day 6, then decay to about 0.1 by day 9.">
  <figcaption>Figure 1. One simulated active region crossing the Sun. Top: flux and hidden free energy. Middle: its flares, M class in orange. Bottom: hourly forecasts of an M flare in the next 24 hours; shading marks when one really followed. Author’s analysis.</figcaption>
</figure>

On 1,000 simulated test regions, every model that reads the history beat snapshot logistic regression (TSS 0.879), and each margin was statistically significant. The LSTM reached 0.903, the CNN 0.896, and logistic regression with three simple trend features per parameter 0.908. The networks found the signal the simulator planted. But they did not beat a linear model handed a summary of the same trend.

## 6. Finding 2: on real data, the simplest model wins

**Table 2: Test-set skill on SWAN-SF, 2014–2018**

| Forecaster | TSS (95% CI) | Heidke skill | Flares caught | False alarm ratio |
|---|---|---|---|---|
| LSTM | 0.853 (0.813–0.882) | 0.20 | 97% | 87% |
| 1D CNN | 0.821 (0.756–0.869) | 0.22 | 92% | 86% |
| MLP | 0.844 (0.792–0.881) | 0.22 | 94% | 86% |
| Logistic regression + trends | 0.867 (0.823–0.898) | 0.25 | 96% | 85% |
| **Logistic regression** | **0.872 (0.828–0.905)** | **0.28** | 95% | 82% |
| R-value alone | 0.826 (0.771–0.870) | 0.19 | 94% | 88% |

<figure>
  <img src="{{ '/assets/img/solar-flares/tss_ci.png' | relative_url }}" alt="Two dot plots of TSS with 95% confidence intervals for six forecasters. Left, simulated regions: the four history-aware or neural models cluster around 0.89 to 0.91, snapshot logistic regression at 0.88, and the R-value alone far behind at 0.62. Right, real SWAN-SF data: snapshot logistic regression is highest at 0.872, the LSTM at 0.853, the CNN lowest of the learned models at 0.821 with a wide interval, and the R-value alone at 0.826.">
  <figcaption>Figure 2. True skill statistic with 95% intervals from resampling active regions. Left: simulator. Right: real SWAN-SF test years. Author’s analysis.</figcaption>
</figure>

On real data the ranking reverses. Logistic regression on the latest values scores best on every measure. Its lead over the CNN (+0.052) and the MLP (+0.029) is statistically significant. Its lead over the LSTM (+0.019) is not, so the fair summary is that the LSTM matches the linear model and does not beat it. The trend features that helped in the simulator add nothing here. The same ordering holds in each test partition taken alone.

The physics shows up in what the linear model leans on. Its largest weight is on the R-value, the flux along strong-gradient polarity inversion lines, followed by field-gradient terms and current helicity. All of them measure concentrated, stressed magnetic field. The R-value alone reaches 0.826, close to the networks.

## 7. Why the networks fall behind

<figure>
  <img src="{{ '/assets/img/solar-flares/training.png' | relative_url }}" alt="Two line charts by training epoch. Left: training loss on a log scale falls steadily for the LSTM and CNN from about 0.04 to under 0.01, and more slowly for the MLP. Right: validation AUC on later years stays near 0.95 for the LSTM and MLP, while the CNN's falls from 0.95 after the first epoch to 0.87 by epoch 15.">
  <figcaption>Figure 3. Training loss (left) keeps falling while skill on later years (right) stalls or drops: the networks are memorising the training years. Author’s analysis.</figcaption>
</figure>

The training curves show what goes wrong. Over 15 passes through the data, the networks fit the training years ten times more closely, while their skill on the next year stays flat (LSTM) or falls (CNN). The best checkpoints come from the first or second pass. There are two reasons:

- **Far fewer examples than it looks.** The training set has 162,049 windows, but consecutive windows of one region share most of their 12 hours, and only 2,655 of them precede a major flare, from a few hundred regions. A network with 50,000 to 75,000 weights can memorise those regions.
- **The Sun changes between training and testing.** The models learned on the rising phase of solar cycle 24 and were tested on its peak and decline. Patterns specific to 2010–2013 do not carry over, and the stable signal, "how big and how stressed is this region now", is exactly what a linear model captures.

## 8. A forecast is not an alarm

At the thresholds that maximise TSS, every model catches about 95% of major flares. But 82–88% of its "flare coming" calls are false alarms, and the Heidke skill score, which rewards being right beyond chance, is only 0.2 to 0.3. This is not a defect of any one model. TSS weighs a missed flare and a false alarm in proportion to how rare each is, which suits a satellite operator who cannot afford to miss an X flare. Someone who must act on every alarm would set a higher threshold, catch fewer flares and raise fewer false alarms. The probabilities themselves are well calibrated: when the logistic model says 30%, flares follow about 30% of the time.

<figure>
  <img src="{{ '/assets/img/solar-flares/reliability.png' | relative_url }}" alt="Reliability diagram on log axes: forecast probability against observed frequency of M or X flares for five models. All curves lie close to the diagonal above a probability of about 0.03, with more scatter at lower probabilities." style="max-width:520px;margin:0 auto">
  <figcaption>Figure 4. Reliability on the SWAN-SF test years: forecast probability against how often a flare actually followed. Author’s analysis.</figcaption>
</figure>

## 9. Limitations

- **One run, light tuning.** Each network was trained once, with one set of settings. Stronger regularisation, using one window per region per day, or averaging several networks might close the gap.
- **Magnetic parameters only.** Recent flare history, the strongest single predictor in operational forecasting, was left out, as were magnetogram images and observations of the corona.
- **Regions near the limb.** SHARP measurements are unreliable near the edge of the disk, and those windows were not removed.
- **A qualitative simulator.** It was built to have the right causal shape, not the right numbers. Its lesson is that it is easy to build a world where deep learning helps, so success in simulation is not evidence about the Sun.
- **Comparing with other studies.** The TSS values here (0.82 to 0.87) are higher than Bobra and Couvidat's 0.76, but label definitions and sampling differ, so such comparisons say little.

## 10. Conclusion

Do neural networks that read an active region's magnetic history forecast major flares better than a linear model on today's numbers? In a simulated Sun built so that trends matter, they gain a little, and so does a linear model given the same trends. On nine years of real data, tested on years they never saw, they do not: logistic regression is best, an LSTM ties it, and the most flexible model memorises the most. Most of what the surface magnetic field says about tomorrow's flares is "how big and how stressed is this region right now", and that fits in a straight line.

The broader lesson is about evaluation, not about deep learning. A claimed gain in flare forecasting means little unless it is measured against a tuned linear baseline, on regions and years kept apart from training, with an honest confidence interval. The natural next steps are to add flare history, train on magnetogram images, and see whether either gives the networks something a straight line cannot capture.

<div class="references" markdown="1">

## References

- Ahmadzadeh, A., Aydin, B., Georgoulis, M. K., Kempton, D. J., Mahajan, S. S., & Angryk, R. A. (2021). How to train your flare prediction model: Revisiting robust sampling of rare events. *The Astrophysical Journal Supplement Series, 254*, 23.
- Angryk, R. A., Martens, P. C., Aydin, B., et al. (2020). Multivariate time series dataset for space weather data analytics. *Scientific Data, 7*, 227. [Data](https://doi.org/10.7910/DVN/EBCFKM)
- Bloomfield, D. S., Higgins, P. A., McAteer, R. T. J., & Gallagher, P. T. (2012). Toward reliable benchmarking of solar flare forecasting methods. *The Astrophysical Journal Letters, 747*, L41.
- Bobra, M. G., Sun, X., Hoeksema, J. T., et al. (2014). The Helioseismic and Magnetic Imager (HMI) vector magnetic field pipeline: SHARPs. *Solar Physics, 289*, 3549–3578.
- Bobra, M. G., & Couvidat, S. (2015). Solar flare prediction using SDO/HMI vector magnetic field data with a machine-learning algorithm. *The Astrophysical Journal, 798*, 135.
- Leka, K. D., Park, S.-H., Kusano, K., et al. (2019). A comparison of flare forecasting methods. II. Benchmarks, metrics, and performance results for operational solar flare forecasting systems. *The Astrophysical Journal Supplement Series, 243*, 36.
- Liu, H., Liu, C., Wang, J. T. L., & Wang, H. (2019). Predicting solar flares using a long short-term memory network. *The Astrophysical Journal, 877*, 121.
- Schrijver, C. J. (2007). A characteristic magnetic field pattern associated with all major solar flares and its use in flare forecasting. *The Astrophysical Journal Letters, 655*, L117–L120.
- Singh, A. (2026). *SOLAR_03: Solar flare forecasting using deep learning*. [Code](https://github.com/PPonetwothree/SOLAR_03) · [Paper (PDF)]({{ '/assets/pdf/solar_flare_forecasting_paper.pdf' | relative_url }})

</div>
