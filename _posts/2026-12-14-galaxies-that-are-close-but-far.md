---
title: "Galaxies That Are Close but Far: Testing Convexity-Driven Projection on Real Data"
author: Aadi Singh
date: 2026-12-14 11:00:00 +0000
tags: [dimensionality-reduction, galaxies, convexdp, machine-learning, astronomy]
excerpt: "Convexity-Driven Projection keeps the 'walls' in a point cloud: pairs that are close in a straight line but far apart on foot. Until now it had only been tested on made-up shapes. On 17,736 real galaxies it beats PCA, LPP, Isomap and UMAP at its own job, every time, and its axes point at colour, size and concentration. It is not a class-sorting tool, and in raw pixel space it loses its footing."
kicker: "Machine learning"
thumbnail: /assets/img/thumbs/galaxies-that-are-close-but-far.svg
image: /assets/img/og/galaxies-that-are-close-but-far.jpg
---

*Research note on [galaxy-cdp-benchmark](https://github.com/PPonetwothree/galaxy-cdp-benchmark). The full paper is available as a [PDF]({{ '/assets/pdf/galaxy_cdp_paper.pdf' | relative_url }}), with a [plain-language guide]({{ '/assets/pdf/galaxy_cdp_layman_guide.pdf' | relative_url }}) for readers without a maths background. It brings together two earlier projects: the [convexdp library]({{ site.baseurl }}{% post_url 2026-12-12-walking-around-the-wall %}) and [GALAXY_02]({{ site.baseurl }}{% post_url 2026-12-14-sorting-galaxies-by-shape %}). Every number below comes from runs on 4 CPU cores.*

<p class="abstract"><strong>Summary.</strong> Convexity-Driven Projection (CDP) is a linear way of flattening data that keeps <em>detours</em>: pairs of points that are close in a straight line but far apart when you have to travel through the data, like two flats on opposite sides of a wall. Its evaluations so far used only constructed shapes. Here it is tested on 17,736 real galaxies from Galaxy10 DECaLS, described by 13 classical shape statistics and, separately, by 50 numbers compressed from their images. CDP, PCA, Locality Preserving Projections, Isomap and UMAP each draw a 2-D map. Each map is scored with the detour metrics proposed alongside CDP, plus standard metrics, over five independent samples of 5,000 galaxies and on galaxies held out from fitting. On the shape statistics, CDP keeps detours best by a wide margin: its fixed-pairs detour error is 0.39, against 0.54–0.57 for the other linear maps and Isomap and 0.92 for UMAP. It wins in every sample and on unseen galaxies, and its axes are stable and readable: they contrast how concentrated a galaxy's light is with how large and how red it is. The price is a map that groups galaxy types poorly, because the "walls" in this data are not the lines between types. On image data, LPP keeps detours better and CDP's axes change from sample to sample. CDP's default setting for what counts as "nearby" also turns out to be too small in 13 dimensions.</p>

## 1. The question

In [an earlier post]({{ site.baseurl }}{% post_url 2026-12-12-walking-around-the-wall %}) I packaged CDP, a method by Suman Sanyal, Adlino Vital Afonso, Soumya Chanda and Yash Gautam, as a Python library. I ended that post with a to-do item: *every example so far is synthetic*. The method's papers and my library test it on Swiss rolls, tori, two rooms joined by a door and a warehouse floor. Those are shapes where someone put the walls in on purpose.

This project does that to-do. Take a real dataset where nobody placed the walls, run CDP against the usual alternatives, and score everyone fairly. *Does CDP still do what it claims, what does it cost, and what does it find?*

## 2. The idea in one picture

Join every point to its nearest neighbours, and measure the distance between two points in two ways: straight (as the crow flies) and walking along the web. Their ratio, the **detour ratio**, is close to 1 when you can walk straight. It is close to 0 when something is in the way.

<figure>
  <img src="{{ '/assets/img/galaxy-cdp/detour_diagram.png' | relative_url }}" alt="A C-shaped cloud of points joined by a neighbour web. Two points on either side of the gap are 1.06 apart in a straight line but 4.42 apart walking round the ring: a detour ratio of 0.24." style="max-width:520px;margin:0 auto">
  <figcaption>Figure 1. Points i and j are close as the crow flies (dashed) but far on foot (red). Their detour ratio is 0.24. Author’s analysis.</figcaption>
</figure>

CDP adds up the directions between nearby pairs, weighting each by how big its detour is, and keeps the top two directions. The result is an ordinary linear projection, like PCA, chosen to "keep the walls" instead of "keep the spread". On a hollow tube the difference is stark:

<figure>
  <img src="{{ '/assets/img/galaxy-cdp/tube_pca_vs_cdp.png' | relative_url }}" alt="A hollow tube in 3-D; PCA flattens it into a smeared band, CDP keeps a clean ring.">
  <figcaption>Figure 2. The synthetic tube from the convexdp post. PCA keeps the long axis and loses the hole; CDP keeps the cross-section. Author’s analysis.</figcaption>
</figure>

## 3. Why galaxies?

Galaxy shapes are not one solid blob. They run from compact, red, smooth ellipticals to extended, blue, structured discs, with barred, edge-on and merging systems on side branches. Colour and shape famously split into two populations with a thin "green valley" between them. That is a gap the data has to flow around, the kind of non-convexity CDP is meant to keep.

**Galaxy10 DECaLS** has 17,736 colour images from the DESI Legacy Imaging Surveys, each sorted into one of ten types by Galaxy Zoo volunteers. I described each galaxy in two ways:

- **Morphology (13-D):** the 13 classical shape statistics from [GALAXY_02]({{ site.baseurl }}{% post_url 2026-12-14-sorting-galaxies-by-shape %}). These are concentration, asymmetry, smoothness, Gini, M<sub>20</sub>, ellipticity, size, two colours, bar and arm strength, peak fraction and number of peaks. Each is robust-scaled.
- **Pixels (50-D):** 32×32 grey images compressed to 50 principal components (85% of the variance). No astronomy goes into this description.

Each method ran on five independent, class-balanced samples of 5,000 galaxies.

## 4. The contestants and the scorecard

| Method | Keeps | Linear? |
|---|---|---|
| **CDP** | directions of detours | yes (orthonormal) |
| **PCA** | directions of most spread | yes (orthonormal) |
| **LPP** | neighbours close together | yes |
| **Isomap** | walking distances, via a bent map | no |
| **UMAP** | fuzzy "who is near whom" networks | no |

The main score is the one proposed with CDP. Build a neighbour web on the real data, then re-weight the *same* web with distances on the 2-D map. Then ask whether the detour ratios survive. The **fixed-pairs detour error** follows the original detour pairs, and the **reselected-pairs** version re-finds them on the map. Re-weighting the web makes this work for non-linear maps too. I also report trustworthiness (are map neighbours real neighbours?), 10-class accuracy of a nearest-neighbour classifier on the map, the library's own metrics, and CDP's mathematical certificate.

```python
# the same graph, re-weighted by the embedding: works for any 2-D map Y
S  = dijkstra(graph(X, rows, cols), indices=sources)      # walking distances, original
St = dijkstra(graph(Y, rows, cols), indices=sources)      # walking distances, on the map
r, rt = E / S, Et / St                                    # detour ratios before and after
adm = r <= 0.8                                            # the paper's admissible pairs
detour_err_fixed = abs(r[adm].mean() - rt[adm].mean()) / r[adm].mean()
```

Every method and metric is listed in full in the paper's appendix.

## 5. Finding 1: on shape statistics, CDP wins its own game, every time

**Table 1: Morphology space, mean ± sd over 5 samples of 5,000 galaxies**

| Method | Fixed detour error ↓ | Reselected detour error ↓ | Trustworthiness ↑ | kNN accuracy ↑ |
|---|---|---|---|---|
| **CDP** | **0.389 ± 0.010** | **0.210 ± 0.013** | 0.760 ± 0.010 | 0.289 ± 0.020 |
| PCA | 0.548 ± 0.009 | 0.329 ± 0.011 | 0.830 ± 0.002 | 0.347 ± 0.005 |
| LPP | 0.537 ± 0.010 | 0.318 ± 0.011 | 0.829 ± 0.002 | 0.355 ± 0.009 |
| Isomap | 0.573 ± 0.012 | 0.325 ± 0.015 | 0.831 ± 0.003 | 0.360 ± 0.011 |
| UMAP | 0.919 ± 0.013 | 0.453 ± 0.026 | **0.948 ± 0.003** | **0.473 ± 0.008** |

CDP's fixed-pairs detour error is about 30% lower than the next best, and it beat every baseline in **all five** samples, on both detour errors. I also fitted each method on one half of the galaxies and mapped 5,000 galaxies from the *other* half. CDP's error on the unseen galaxies was 0.394, essentially its in-sample value, while the other linear maps stayed at 0.54–0.55. That is a practical advantage of a linear map: you fit it once and apply it to new data with one matrix product.

<figure>
  <img src="{{ '/assets/img/galaxy-cdp/metrics.png' | relative_url }}" alt="Bar charts of five metrics for five methods in two feature spaces. CDP has the shortest bars for the detour errors in the morphology row, and the shortest for trustworthiness and kNN accuracy.">
  <figcaption>Figure 3. Detour errors (lower is better), trustworthiness and kNN accuracy (higher is better). Top: morphology. Bottom: pixels. Author’s analysis.</figcaption>
</figure>

## 6. Finding 2: the walls are not the lines between galaxy types

The price shows in the last two columns. CDP's map is the worst at keeping neighbours together and at telling the ten types apart. UMAP is clearly best at that: it draws a separate island for edge-on discs, round smooth galaxies and spirals.

<figure>
  <img src="{{ '/assets/img/galaxy-cdp/embeddings.png' | relative_url }}" alt="Ten scatter plots of 5,000 galaxies coloured by type. UMAP shows coloured islands; CDP, PCA, LPP and Isomap show overlapping clouds.">
  <figcaption>Figure 4. The five maps for one sample, coloured by Galaxy Zoo type. Top: morphology. Bottom: pixels. Author’s analysis.</figcaption>
</figure>

Why the trade-off? I took every pair with a strong detour (ratio ≤ 0.5) and checked the two galaxies' types. They belong to **different types 89.3% of the time, against 88.6% for random pairs**. The gaps CDP keeps simply do not follow the Galaxy Zoo categories. Two small effects stand out:

- **Mergers are over-represented**, up to 1.15×. Their double nuclei and lopsided light put them in sparse, odd corners that walks must go around.
- **Pairs of edge-on discs are strongly under-represented** (0.65×). They form one tight, solid group where every walk is nearly straight.

<figure>
  <img src="{{ '/assets/img/galaxy-cdp/class_enrichment.png' | relative_url }}" alt="Two 10x10 heatmaps of class-pair enrichment among strong detours. Morphology shows a red Merging row and a dark blue Edge-on/Edge-on cell; pixels are almost uniform.">
  <figcaption>Figure 5. How over- (red) or under-represented (blue) each pair of types is among strong detours. Author’s analysis.</figcaption>
</figure>

## 7. Finding 3: CDP's axes mean something

A linear map is a recipe of weights, and CDP's recipe is stable across samples (Figure 6):

- **Axis 1** sets *how concentrated the light is* (peak fraction +0.53, Gini +0.46) against *how big and how red* the galaxy is (size −0.43, r−z −0.35, g−r −0.33).
- **Axis 2** is mostly *colour* (g−r +0.53, r−z +0.50).

The statistics that pick out bars, arms and mergers get almost no weight. The detour structure in this feature space lives in brightness profile, size and colour, which is where the red-and-compact versus blue-and-extended split sits.

<figure>
  <img src="{{ '/assets/img/galaxy-cdp/cdp_loadings.png' | relative_url }}" alt="Two horizontal bar charts of CDP loadings on 13 morphology features; peak fraction, Gini, size and colours dominate, with tiny error bars.">
  <figcaption>Figure 6. CDP's two directions in morphology space, mean ± sd over five samples. Author’s analysis.</figcaption>
</figure>

## 8. Finding 4: in pixel space, CDP loses its footing

On the 50 image numbers, CDP still beats PCA, Isomap and UMAP on detour error (0.769, against 0.834, 0.838 and 1.144). **LPP beats it**, though (0.652). And CDP's axes are not reproducible: the plane it picks changes from sample to sample (subspace distance about 0.7 on a 0-to-1 scale) at every setting I tried. Detour structure exists in the images, but it is spread over many directions of similar strength, so which two win depends on the sample. **Check stability before reading CDP's loadings in high-dimensional raw data.**

## 9. Finding 5: the default "nearby" is too small in 13 dimensions

CDP only examines pairs closer than τ, set by default to 10% of the data's widest distance. In many dimensions, distances bunch up, so that rule can catch almost nothing. In one 2,000-galaxy test it caught **11 detour pairs**, and the answer was essentially random. I set τ instead so that a fixed share of pairs (the closest 10%) are candidates. That gave about 1.2 million detour pairs per fit and stable axes. A sweep shows the trade-off:

<figure>
  <img src="{{ '/assets/img/galaxy-cdp/tau_sensitivity.png' | relative_url }}" alt="Four line charts against tau: detour error and trustworthiness rise with tau, kNN accuracy rises for morphology, and instability is lowest near tau 0.2 for morphology but stays high for pixels.">
  <figcaption>Figure 7. CDP as τ grows. Smaller τ keeps detours better but neighbourhoods worse, and larger τ drifts towards PCA. Morphology is most stable near τ = 0.2; pixels are unstable throughout. Author’s analysis.</figcaption>
</figure>

## 10. Finding 6: the certificate holds, and says little

CDP comes with a per-pair guarantee: after projection, a pair's detour ratio changes by a factor between ψ and 1/φ\*, both computable from the map. It held for **all 20,000 pairs** I checked per method and space, a good sanity check of the theory and the code. But on real data the upper bound is loose. For 90% of pairs it allows a change of up to about 30×, because in 13 or 50 dimensions almost every path has an edge nearly perpendicular to any flat 2-D view. On the paper's 3-D toy example the same number was 1.55.

## 11. What I take from it

- **CDP does what it says on real data**, in a meaningful, moderate-dimensional feature space. It is best at keeping detours, it generalises to new galaxies, and its axes are readable.
- **It is not a clustering picture.** If you want to see galaxy types, use UMAP.
- **Pick τ by the share of pairs, not the share of the diameter,** and check the eigengap and stability before you interpret anything.
- **Be careful in raw high-dimensional spaces**, where LPP did better and CDP's plane was unstable.

**Limitations.**

- Samples of 5,000 galaxies, and 2-D maps only.
- Default settings for the baselines.
- The pixel space is compressed luminance, not a learned representation. GALAXY_02's networks would make a natural third space.
- There is no external ground truth for "the walls" in this data, so detour preservation is judged by CDP's own metrics, with standard metrics alongside.

## 12. Read more and reproduce

- Full paper (16 pages, with code for every method and metric): [PDF]({{ '/assets/pdf/galaxy_cdp_paper.pdf' | relative_url }})
- Plain-language guide (11 pages, no maths needed): [PDF]({{ '/assets/pdf/galaxy_cdp_layman_guide.pdf' | relative_url }})
- Code, results and figures: [github.com/PPonetwothree/galaxy-cdp-benchmark](https://github.com/PPonetwothree/galaxy-cdp-benchmark)

```bash
pip install -r requirements.txt
python -m galcdp.prepare && python -m galcdp.run && python -m galcdp.sensitivity && python -m galcdp.extra
```

## Credit

CDP is the work of **Suman Sanyal, Adlino Vital Afonso, Soumya Chanda and Yash Gautam** (arXiv:2509.22043, and a manuscript under review). Galaxy10 DECaLS comes from Henry Leung and Jo Bovy, with labels from Galaxy Zoo volunteers and images from the DESI Legacy Imaging Surveys. I ran this study with help from an AI coding assistant.
