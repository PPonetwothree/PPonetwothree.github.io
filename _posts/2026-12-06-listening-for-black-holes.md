---
title: "Listening for Black Holes: Deep Learning Against the Matched Filter"
author: Aadi Singh
date: 2026-12-06 22:00:00 +0000
tags: [gravitational-waves, deep-learning, physics, signal-processing, ligo]
excerpt: "Can a small neural network find black hole mergers in detector noise as well as matched filtering, the method LIGO was built on? In clean Gaussian noise the matched filter wins, as theory says it must. Add the short instrument glitches that real detectors suffer from, and a bare matched filter collapses while the networks barely notice."
kicker: "Physics"
thumbnail: /assets/img/thumbs/listening-for-black-holes.svg
image: /assets/img/og/listening-for-black-holes.jpg
---

*Technical note on LIGO_01, the first project in a Physics ML series. The code, trained models and a project page are on [GitHub](https://github.com/PPonetwothree/LIGO_01). Every number below comes from a run on a laptop CPU, using simulated data.*

<p class="abstract"><strong>Summary.</strong> When two black holes merge, the gravitational waves they send out stretch and squeeze the 4 km arms of a LIGO detector by less than a thousandth of a proton's width. The signal, a rising "chirp" lasting about a second, is buried far below the instrument's noise. LIGO finds it with matched filtering: correlating the data against thousands of predicted waveforms. This project asks whether a small convolutional neural network (CNN) can do the same job. Two networks, one reading the raw time series and one reading a spectrogram, were trained on simulated Advanced LIGO noise and compared with a 66-template matched filter. In clean Gaussian noise, the matched filter is best: at a signal-to-noise ratio (SNR) of 8 it finds 99% of mergers, against 95% for the CNNs. But when a quarter of the noise samples contain short instrument glitches, the bare matched filter has to raise its threshold above them and finds about 1% of mergers below SNR 20, while the CNNs still find 94–95% at SNR 8. The networks learned what a chirp looks like, not just how loud it is.</p>

## 1. The question

Gravitational waves were first detected on 14 September 2015, when both LIGO detectors recorded GW150914, the merger of two black holes of about 36 and 29 solar masses. Since then, LIGO, Virgo and KAGRA have catalogued around a hundred such events. Almost all of them were found by matched filtering, a technique with a strong theoretical pedigree: for a known signal in stationary Gaussian noise, it is the optimal detector.

Matched filtering has two practical costs. It needs a bank of template waveforms covering every plausible pair of masses and spins, which runs to hundreds of thousands of templates. And real detector noise is not Gaussian. It contains "glitches", short bursts from the instrument and its environment, which can correlate with a template and look like a signal. Real pipelines handle this with extra signal-consistency tests.

Deep learning offers a different route. George & Huerta (2018) and Gabbard et al. (2018) showed that a CNN trained on simulated data can approach matched-filter sensitivity at a fraction of the computing cost. LIGO_01 reproduces that idea at a small scale, on a laptop CPU, and asks two questions: *how close does a small CNN get to the matched filter, and what happens when the noise contains glitches?*

## 2. Simulating a detector

No dataset download is needed. Every training sample is simulated on the fly, in four steps.

- **Noise.** Stationary Gaussian noise with the Advanced LIGO design sensitivity curve (Ajith's 2011 analytic fit). The noise is "coloured": seismic motion dominates below about 20 Hz, thermal noise in the middle, and laser shot noise at high frequency.
- **Signal.** A binary black hole merger with both masses between 10 and 50 solar masses. The waveform is a simplified model that stitches together a leading-order inspiral chirp, a smooth merger, and a ringdown (the damped oscillation of the final black hole). It has the right shape and the right scaling with mass, but it is not a precision waveform.
- **Loudness.** Each signal is rescaled to a chosen *optimal SNR*, the standard measure of how loud a signal is relative to the noise at each frequency. LIGO's single-detector threshold is roughly SNR 8. Training uses SNRs from 5 to 20.
- **Glitches.** A quarter of samples, signal or not, contain a sine-Gaussian burst: the usual model of a "blip" glitch, which lasts a few milliseconds and can be as loud as SNR 25.

<figure>
  <img src="{{ '/assets/img/ligo/examples.png' | relative_url }}" alt="Three columns showing 2 seconds of whitened detector data: noise only, noise with a black hole merger at SNR 20, and noise with a glitch. The top row shows the time series and the bottom row the spectrogram. The merger appears as a short rising track near 1.7 seconds; the glitch appears as a short vertical blob.">
  <figcaption>Figure 1. What the detectors see: 2 seconds of whitened strain (top) and its spectrogram (bottom). The merger is a short rising track; the glitch is a short blob. Author’s analysis.</figcaption>
</figure>

Before any model sees the data, it is **whitened**: divided, frequency by frequency, by the noise level at that frequency, then band-passed to 20–500 Hz, where these signals live. Whitening is the single most important preprocessing step. It stops the loud low-frequency noise from dominating and gives every input unit variance. Each sample is then 2 seconds at 2048 Hz, or 4,096 numbers.

## 3. Three detectors

**Table 1: The detectors compared**

| Detector | Input | Idea | Parameters |
|---|---|---|---|
| 1D CNN | whitened time series | stacked 1D convolutions act like a learned bank of filters; global pooling makes it insensitive to when the merger happens | 264,000 |
| Spectrogram CNN | log spectrogram, computed inside the model | a chirp is a rising track in time and frequency, a glitch a short blob; an image CNN can tell them apart | 310,000 |
| Matched filter | whitened time series | correlate against 66 templates on a 4-solar-mass grid, take the maximum over time and phase | none |

The networks were trained for 12 epochs. Each epoch simulates a fresh set of 8,000 samples, so the networks never see the same noise twice and cannot memorise it. Training both took about 15 minutes on a laptop CPU.

The matched filter is deliberately bare: it has no chi-squared signal-consistency veto, the test real pipelines use to reject glitches. That makes it a fair picture of the method's core and of the weakness the veto exists to fix.

## 4. How the test works

The test set has 3,000 noise-only samples and 400 signals at each of seven SNRs from 4 to 20. Each detector outputs a score, and a sample is flagged if its score exceeds a threshold. The threshold is set so that only 1% of noise-only samples are flagged: a **false-alarm probability** of 1% per 2-second window. The headline measure is **detection efficiency**, the share of real signals flagged at that threshold.

The threshold is set in two ways. In the textbook setting, it is chosen on Gaussian noise alone. In the realistic setting, it is chosen on the full background, glitches included, because a real search cannot choose which noise it gets.

## 5. Finding 1: in clean noise, the matched filter wins

**Table 2: Detection efficiency at 1% false-alarm probability, threshold set on Gaussian noise**

| SNR | 4 | 6 | 8 | 10 | 12+ |
|---|---|---|---|---|---|
| 1D CNN | 10% | 66% | 95% | 99.5% | 100% |
| Spectrogram CNN | 8% | 58% | 95% | 99.5% | 100% |
| Matched filter | 29% | 74% | 99.5% | 100% | 100% |

This is what theory predicts. In stationary Gaussian noise, matched filtering is the optimal detector for a known signal, and the templates here come from the same model as the injected signals. The CNNs come close: both find 95% of mergers at SNR 8, LIGO's rough threshold, and essentially all of them from SNR 10 upward. The gap is in the quietest signals, at SNR 4 and 6, where the matched filter's exact knowledge of the waveform counts most.

## 6. Finding 2: glitches break the bare matched filter

<figure>
  <img src="{{ '/assets/img/ligo/efficiency_vs_snr.png' | relative_url }}" alt="Two line charts of detection efficiency against SNR. Left, Gaussian noise background: all three detectors rise from low efficiency at SNR 4 to near 100% by SNR 8, with the matched filter slightly ahead. Right, background with glitches: the two CNNs look almost unchanged, while the matched filter stays near zero until SNR 15 and reaches 90% only at SNR 20.">
  <figcaption>Figure 2. Detection efficiency against SNR at a 1% false-alarm probability. Left: threshold set on Gaussian noise. Right: threshold set on noise with glitches. Author’s analysis.</figcaption>
</figure>

**Table 3: Detection efficiency at 1% false-alarm probability, threshold set on noise with glitches**

| SNR | 4 | 6 | 8 | 10 | 12 | 15 | 20 |
|---|---|---|---|---|---|---|---|
| 1D CNN | 9% | 61% | 95% | 99% | 100% | 100% | 100% |
| Spectrogram CNN | 8% | 57% | 95% | 99.5% | 100% | 100% | 100% |
| Matched filter | 2% | 1% | 1% | 1% | 1% | 3% | 90% |

Once glitches are part of the background, the picture changes completely. A loud glitch correlates with some template in the bank, so the matched filter's loudest glitch scores are higher than most real signals. To keep false alarms at 1%, its threshold has to rise above the glitch population, and then it misses almost every merger below SNR 20.

The CNNs barely change. They were trained with glitches in both classes, so loudness alone was never enough to call something a signal. They had to learn the *shape* of a chirp: a frequency that sweeps upward over a fraction of a second, then cuts off. A blip glitch has no such sweep. Glitch-containing noise samples trip the CNNs about 1.5% of the time at their threshold; for the matched filter, even at its much higher threshold, the figure is 3.6%.

Across all SNRs pooled, the area under the ROC curve is 0.946 for the 1D CNN, 0.940 for the spectrogram CNN and 0.837 for the matched filter.

**Why this matters:** the matched filter is not wrong; it is answering a narrower question than the one the data asks. Its optimality holds only for Gaussian noise. LIGO's real pipelines add a chi-squared test that checks whether a trigger's power is spread across frequencies the way a chirp's should be, and that test is what makes matched filtering work on real data. The CNNs learned an equivalent check on their own, from examples.

## 7. Searching a long recording

A detector that classifies 2-second windows is only useful if it can scan a continuous stream. To test this, the 1D CNN was slid across 64 seconds of simulated noise containing one merger with GW150914-like masses (36 and 29 solar masses) at SNR 10, scoring a new window every 0.125 seconds.

<figure>
  <img src="{{ '/assets/img/ligo/scan_synthetic_cnn1d.png' | relative_url }}" alt="Three panels over a 64 second stream: the whitened strain, which looks like featureless noise; a spectrogram zoomed on the highest-scoring window; and the network score, which jumps to 1.0 exactly at the true event time and stays near zero elsewhere apart from a few bumps up to about 0.5.">
  <figcaption>Figure 3. Sliding-window search with the 1D CNN over 64 seconds of simulated data with one merger at SNR 10. The red line marks the true event time. Author’s analysis.</figcaption>
</figure>

The merger is invisible in the raw strain, but the score jumps to 1.0 exactly at the event and sits at a median of 0.02 elsewhere. The few bumps up to about 0.5 are the important part. In a real search, the question is not whether the network fires on a signal, but how often it fires on noise that looks like one. That rate, measured by scanning long stretches of noise, is what turns a score into a statement like "a false alarm this loud happens once in a thousand years".

## 8. Limitations

- **Simulated data only.** The noise is stationary and Gaussian apart from the injected glitches. Real LIGO noise has spectral lines, slow drifts and many families of glitches.
- **A toy waveform.** The signal model is a simplified inspiral, merger and ringdown, not a precision waveform like IMRPhenomD. The code can switch to precision waveforms if PyCBC is installed.
- **A bare matched filter.** Without a chi-squared veto, the matched filter's collapse in Finding 2 overstates what a real pipeline would suffer. The fair reading is that the CNNs learned a glitch veto, not that they beat LIGO's search.
- **One detector.** Real detections rely on coincidence between at least two detectors, which removes most glitches on its own.
- **Untested on real data.** The code can scan real LIGO data around GW150914 from the Gravitational Wave Open Science Center, but that step has not yet been run.

## 9. Conclusion

Can a small neural network find black hole mergers as well as matched filtering? In the setting where matched filtering is provably optimal, no, but it comes close: within a few percentage points at the SNRs that matter. In the messier setting that real detectors live in, the network's advantage is not raw sensitivity but robustness, because it learned to recognise a chirp's shape rather than respond to anything loud. That is the same lesson LIGO learned the hard way, and encoded in its vetoes.

The next steps are the obvious ones: two detectors with a realistic time delay between them, precision waveforms, and training on real noise from LIGO's open data.

<div class="references" markdown="1">

## References

- Abbott, B. P., et al. (LIGO Scientific Collaboration and Virgo Collaboration) (2016). Observation of gravitational waves from a binary black hole merger. *Physical Review Letters, 116*, 061102. [arXiv:1602.03837](https://arxiv.org/abs/1602.03837)
- Abbott, B. P., et al. (2020). A guide to LIGO–Virgo detector noise and extraction of transient gravitational-wave signals. *Classical and Quantum Gravity, 37*, 055002. [arXiv:1908.11170](https://arxiv.org/abs/1908.11170)
- Ajith, P. (2011). Addressing the spin question in gravitational-wave searches: Waveform templates for inspiralling compact binaries with nonprecessing spins. *Physical Review D, 84*, 084037. [arXiv:1107.1267](https://arxiv.org/abs/1107.1267)
- Gabbard, H., Williams, M., Hayes, F., & Messenger, C. (2018). Matching matched filtering with deep networks for gravitational-wave astronomy. *Physical Review Letters, 120*, 141103. [arXiv:1712.06041](https://arxiv.org/abs/1712.06041)
- George, D., & Huerta, E. A. (2018). Deep learning for real-time gravitational wave detection and parameter estimation. *Physics Letters B, 778*, 64–70. [arXiv:1711.03121](https://arxiv.org/abs/1711.03121)
- Singh, A. (2026). *LIGO_01: Gravitational wave detection using deep learning*. [Code](https://github.com/PPonetwothree/LIGO_01)

</div>
