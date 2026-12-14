---
title: "Sorting Galaxies by Shape: What Deep Learning Sees That Classical Statistics Miss"
author: Aadi Singh
date: 2026-12-14 09:00:00 +0000
tags: [galaxies, astronomy, deep-learning, physics, computer-vision]
excerpt: "Can a small neural network sort 17,736 real galaxies into the shapes Galaxy Zoo volunteers see, and how much better is it than the hand-made shape statistics astronomers used before? About 19 points better, almost all of it on bars and spiral arms. And the sky's rotational symmetry turns out to matter: a network has to be taught that a galaxy has no 'up'."
kicker: "Physics"
thumbnail: /assets/img/thumbs/sorting-galaxies-by-shape.svg
image: /assets/img/og/sorting-galaxies-by-shape.jpg
---

*Technical note on GALAXY_02, the second project in a Physics ML series. The code, trained models and a project page are on [GitHub](https://github.com/PPonetwothree/GALAXY_02), and the full research paper is available as a [PDF]({{ '/assets/pdf/galaxy_morphology_paper.pdf' | relative_url }}). Every number below comes from runs on a laptop-class CPU.*

<p class="abstract"><strong>Summary.</strong> A galaxy's shape records its history: smooth ellipticals are old and settled, spirals are still forming stars, and lopsided or double-cored galaxies are colliding. Volunteers in the Galaxy Zoo project have classified hundreds of thousands of galaxies by eye. This project trains neural networks on 17,736 of those classifications, using colour images from the DESI Legacy Imaging Surveys shrunk to 64 by 64 pixels, and compares them with the approach astronomers used before deep learning: measuring a dozen shape statistics, such as how concentrated and how lopsided the light is, and classifying on those. On 1,772 test galaxies, a small residual network reaches 83.9% accuracy across ten classes and a plain convolutional network 83.5%, a statistical tie. The classical approach reaches 64.7%. Nearly all of the gap is on bars and spiral arms, which are patterns in space that a few summary numbers cannot hold. The remaining mistakes are physically sensible, and a network that is not taught that galaxies look the same at any angle gives a different answer for the same galaxy rotated, in more than a third of cases.</p>

## 1. The question

In 1926 Edwin Hubble sorted galaxies into a sequence: smooth ellipticals at one end, spirals with ever more open arms at the other, with barred spirals on a parallel branch. The scheme has lasted because shape tracks physics. Ellipticals are made of old, red stars on random orbits. Spirals are rotating disks where gas is still turning into young, blue stars. Mergers and disturbed galaxies are caught in the middle of a collision.

Modern surveys photograph hundreds of millions of galaxies, far too many to classify by eye. Before deep learning, astronomers automated the job with a handful of *non-parametric* shape statistics: how concentrated the light is towards the centre, how lopsided it is, how clumpy it is. Since 2015, convolutional neural networks trained on Galaxy Zoo labels have taken over, and the Galaxy Zoo team now runs its own networks on new surveys.

GALAXY_02 asks how big the difference really is, on one public benchmark, with both approaches trained on the same images and judged on the same held-out galaxies: *what do the networks see that the classical statistics miss, and where do both still go wrong?*

## 2. The physics of a galaxy's shape

**Light profiles.** The brightness of most galaxies falls off with radius following the Sérsic law, set by a single index *n*. Disks have *n* ≈ 1: their light fades exponentially. Ellipticals and the central bulges of spirals have *n* ≈ 4: a sharp, bright core with wide, faint wings. So the more concentrated a galaxy's light, the more bulge-dominated it is.

**Spiral arms and bars.** Spiral arms are close to logarithmic spirals, curves that cross every circle at the same angle, the pitch angle. Tightly wound spirals have pitch angles near 10°, loose ones 25° or more. The arms are density waves: stars and gas move through them, and the compressed gas lights up with new blue stars. About a third of disk galaxies also have a bar, a straight bar of stars across the centre that funnels gas inwards.

**Projection and colour.** We see every galaxy in 2D. A spiral seen edge-on is just a thin line, so a flat-looking galaxy may be a disk at an angle rather than truly elongated. Colour adds what shape cannot: bulges and ellipticals are yellow-red, star-forming arms blue.

**Symmetry.** A galaxy's orientation on the sky and the direction its arms wind say nothing about its type. Rotate or mirror the picture and the correct answer is unchanged. This is a physical symmetry of the problem, and the question of how a learner should use it turns out to matter.

<figure>
  <img src="{{ '/assets/img/galaxy-zoo/toy_galaxies.png' | relative_url }}" alt="Left: three Sérsic brightness profiles on a log scale, for n of 0.5, 1 and 4, crossing at the half-light radius; the n=4 profile has the brightest core and the widest wings. Right: ten simulated galaxies, one per class: a clumpy blue disturbed galaxy, a pair of merging nuclei, round, slightly elongated and cigar-shaped yellow smooth galaxies, a barred spiral, tight and loose two-armed spirals, and edge-on disks with and without a bulge.">
  <figcaption>Figure 1. The ingredients of morphology. Left: Sérsic light profiles. Right: toy galaxies for each of the ten classes, built from bulges, disks, logarithmic spiral arms and bars. Author’s analysis.</figcaption>
</figure>

## 3. The data

**Galaxy10 DECaLS** (Leung & Bovy 2019; Walmsley et al. 2022) packages 17,736 colour images from the DESI Legacy Imaging Surveys, each labelled with one of ten classes from Galaxy Zoo volunteer votes. The classes run from round smooth galaxies (2,645) to the rare cigar-shaped smooth ones (334). I cropped the centre of each image and shrank it to 64 by 64 pixels, small enough to train on a laptop. The galaxies were split 80/10/10 into training, tuning and test sets, keeping the class mix the same in each. The test set was used once, at the end.

<figure>
  <img src="{{ '/assets/img/galaxy-zoo/examples.png' | relative_url }}" alt="A grid of 80 small colour images of real galaxies, eight per row, one row per class from disturbed and merging galaxies through smooth, barred and spiral galaxies to edge-on disks. Many images include neighbouring stars and galaxies." style="max-width:560px;margin:0 auto">
  <figcaption>Figure 2. Real test galaxies at the 64 by 64 resolution the models see, one row per class. Author’s analysis.</figcaption>
</figure>

## 4. Two ways to classify a galaxy

**The classical way.** For each galaxy, the code measures 13 numbers that astronomers have used for twenty years: concentration, asymmetry and clumpiness (the "CAS" system), the Gini coefficient and M<sub>20</sub> (how unequally the light is spread, and how far the brightest light sits from the centre), ellipticity, size, two colours, the strength of two-fold symmetric structure such as bars, and the number of bright peaks. A gradient-boosted tree classifier learns the classes from those numbers.

**The deep learning way.** Two convolutional networks look at the pixels directly: a plain VGG-style network with 585,000 weights and a small residual network (ResNet) with 2.8 million. During training, every image is randomly rotated, mirrored, shifted and zoomed, to teach the network that a galaxy has no "up". At test time each galaxy is shown in all eight of its 90° rotations and mirror images, and the answers are averaged.

## 5. Finding 1: the networks win by 19 points, on bars and arms

**Table 1: Test-set results on 1,772 galaxies**

| Method | Accuracy (95% CI) | Macro F1 | Right answer in top two |
|---|---|---|---|
| Classical statistics + gradient boosting | 64.7% (62.4–67.0) | 62.5% | – |
| CNN, 585k weights | 83.5% (81.7–85.2) | 81.1% | 94.4% |
| **ResNet, 2.8M weights** | **83.9% (82.1–85.5)** | **81.4%** | **94.5%** |

Both networks beat the classical approach by about 19 points, far outside the uncertainty. The two networks are statistically tied (McNemar test, *p* = 0.61), even though one is five times bigger. At 64 pixels the images, not the model size, are the limit.

<figure>
  <img src="{{ '/assets/img/galaxy-zoo/per_class.png' | relative_url }}" alt="Grouped bar chart of recall for each of the ten classes. The two networks, at 0.35 to 0.96, beat the classical method in every class. The gap is largest for barred spirals (0.46 against 0.89) and cigar-shaped galaxies (0.61 against 0.85 to 0.88), and smallest for edge-on disks without a bulge (0.89 against 0.91 to 0.92). Disturbed galaxies are the hardest class for every method.">
  <figcaption>Figure 3. Share of each class found by each method. Author’s analysis.</figcaption>
</figure>

The gap is not even. The classical statistics nearly match the networks on edge-on disks, whose defining feature, extreme flatness, is one of the 13 numbers. They do reasonably on round smooth galaxies, which concentration and colour pick out. They fail on **bars** (46% found, against 89%) and on **spiral arm types**: a bar or an arm is a pattern at a particular place and angle, and averaging the light into a few numbers throws it away. The figure below shows why: in the classical feature planes, the broad families sit in different places but overlap heavily.

<figure>
  <img src="{{ '/assets/img/galaxy-zoo/morphology_space.png' | relative_url }}" alt="Three scatter plots of about 14,000 galaxies coloured by family. Concentration against asymmetry: edge-on disks extend to higher concentration, everything else overlaps. Gini against M20: smooth galaxies cluster at high Gini, spirals at lower Gini, with heavy overlap. Ellipticity against colour: edge-on disks sit at high ellipticity, smooth galaxies are redder, spirals bluer, with overlap in the middle.">
  <figcaption>Figure 4. Training galaxies in three classical feature planes, coloured by broad family. Author’s analysis.</figcaption>
</figure>

## 6. Finding 2: the mistakes are physical

<figure>
  <img src="{{ '/assets/img/galaxy-zoo/confusion_resnet.png' | relative_url }}" alt="Confusion matrix for the ResNet, ten by ten. The diagonal is strong, 86 to 96 percent for most classes. The main off-diagonal cells: 36 percent of disturbed galaxies predicted as loose spirals, 16 percent of tight spirals as loose spirals, 8 percent of tight spirals as round smooth, and 7 percent of barred spirals as loose spirals." style="max-width:560px;margin:0 auto">
  <figcaption>Figure 5. Where the ResNet goes wrong: rows are the volunteers' label, columns the network's answer, in percent of each row. Author’s analysis.</figcaption>
</figure>

The errors cluster between classes that are physically close:

- **Disturbed galaxies** are the hardest class: only 36% are recognised, and another 36% are called loose spirals. "Disturbed" is a catch-all for irregular, clumpy galaxies, and their knots of star formation look much like the patchy arms of a loose spiral.
- **Tight against loose spirals** differ only in how wound the arms are. At 64 pixels the arms of a tightly wound spiral are barely resolved, and volunteers disagree on this boundary too.
- When the network is wrong, the volunteers' answer is its second choice two times out of three.

Some errors are not errors at all. Saliency maps, which show the pixels that would most change the answer, reveal that the network looks at the galaxy's own disk, bar and arms rather than the stars around it. They also turn up galaxies labelled as face-on spirals that are clearly seen almost edge-on: the labels are majority votes, and majorities can be wrong.

<figure>
  <img src="{{ '/assets/img/galaxy-zoo/saliency.png' | relative_url }}" alt="Ten real galaxies, one per class, with a heat map below each showing which pixels most affect the network's answer. The bright regions follow each galaxy's own light, along the disk for edge-on galaxies, and ignore neighbouring stars. Two galaxies labelled tight and loose spiral appear as highly inclined disks.">
  <figcaption>Figure 6. One test galaxy per class (top) and the pixels that drive the network's answer (bottom). Author’s analysis.</figcaption>
</figure>

## 7. Finding 3: a network must be told that galaxies have no "up"

To see what the rotation trick buys, I retrained the CNN without any rotations or mirrors in training, and on 10% and 30% of the training galaxies, with and without them.

**Table 2: Teaching the symmetry, CNN test accuracy**

| Training galaxies | 1,419 | 4,257 | 14,192 |
|---|---|---|---|
| Rotated in training, 8 views averaged at test | 70.7% | 80.9% | 83.5% |
| Rotated in training, one view at test | 69.9% | 80.0% | 83.4% |
| Not rotated in training, one view at test | 67.6% | 74.5% | 80.7% |
| Not rotated in training, 8 views averaged at test | 72.2% | 79.3% | 84.3% |
| Galaxies given the same answer in all 8 orientations, rotated in training | 76% | 81% | 83% |
| Same, not rotated in training | 43% | 54% | 62% |

<figure>
  <img src="{{ '/assets/img/galaxy-zoo/data_efficiency.png' | relative_url }}" alt="Two line charts against the number of training galaxies on a log scale. Left: test accuracy. The CNN trained with rotations reaches about 0.70, 0.80 and 0.83 with one view. Trained without rotations it reaches about 0.68, 0.75 and 0.81 with one view, but about 0.72, 0.79 and 0.84 when its answers are averaged over eight orientations. The classical method stays between 0.58 and 0.65. Right: the share of test galaxies given the same class in all eight orientations rises from 0.76 to 0.83 for the rotation-trained network, but only from 0.43 to 0.62 without rotations.">
  <figcaption>Figure 7. Left: test accuracy as the training set grows. Right: how often the network gives the same answer for the same galaxy turned eight ways. Author’s analysis.</figcaption>
</figure>

A network that never sees a rotated galaxy does not work out the symmetry for itself. Turn the same galaxy by 90°, or mirror it, and it changes its mind for 38% of test galaxies even after training on all 14,000. Read off one view at a time, it is 2 to 6 points less accurate. The symmetry can be imposed in either of two places, and both work about as well. Training on rotated copies teaches it to the network. Averaging the answers over eight orientations at test time imposes it from outside: the unrotated network then catches up, and at full size even edges ahead (84.3% against 83.5%, not statistically significant). What does not work is ignoring the symmetry. The lesson is a physicist's one: a known symmetry of the problem is free information, and a learner should be given it.

## 8. What the network learned

<figure>
  <img src="{{ '/assets/img/galaxy-zoo/embedding.png' | relative_url }}" alt="Left: a two-dimensional map of the test galaxies made from the network's internal features, coloured by class. Round smooth, in-between smooth, merging, barred, tight spiral and the two edge-on classes form separate islands; disturbed galaxies are scattered among the spirals. Right: the same map drawn with galaxy thumbnails, with smooth yellow galaxies on one side, face-on spirals in the middle and thin edge-on disks in their own group.">
  <figcaption>Figure 8. A 2D map (t-SNE) of how the network represents the test galaxies, coloured by label (left) and drawn with the galaxies themselves (right). Author’s analysis.</figcaption>
</figure>

The network was never told how the classes relate. Yet in its internal representation smooth galaxies, face-on spirals and edge-on disks form separate regions, barred spirals sit at one side of the spirals, and disturbed galaxies are scattered among the spirals, just where the confusion matrix says they get confused. Accuracy does not fall with distance over this sample (redshift up to about 0.2): it stays between 81% and 87% in every fifth of the test set.

## 9. Limitations

- **One run each.** Every model was trained once with one random seed. The confidence intervals cover the choice of test galaxies, not training luck, and differences of a point or two between networks are within that noise.
- **Low resolution.** Images were shrunk to 64 pixels to train on a CPU. That hurts the finest structure, tight spiral arms above all, for both approaches.
- **Confident labels only.** Galaxy10 keeps galaxies whose volunteers largely agreed. On the full, messier population of a survey, every method would score lower.
- **Labels are votes.** The ten classes are thresholds on volunteer vote fractions, so galaxies near a threshold are ambiguous by construction.
- **A simple classical baseline.** Fitting Sérsic profiles or measuring each colour band separately might narrow the gap somewhat, though not on bars and arms.

## 10. Conclusion

How much does deep learning add to galaxy classification? On ten Galaxy Zoo classes, about 19 points of accuracy over the classical shape statistics, nearly all of it on bars and spiral arms, which are patterns in space that summary numbers average away. Where morphology is one global number, such as the flatness of an edge-on disk, the classical statistics are almost as good. Bigger networks do not help at this resolution, while giving the network the sky's rotational symmetry does: it must be built in, in training or at test time, because a network will not find it on its own.

The natural next steps are sharper images, predicting the full spread of volunteer votes instead of a single class, and networks with rotational symmetry built into their structure.

<div class="references" markdown="1">

## References

- Conselice, C. J. (2003). The relationship between stellar light distributions of galaxies and their formation histories. *The Astrophysical Journal Supplement Series, 147*, 1–28.
- Dieleman, S., Willett, K. W., & Dambre, J. (2015). Rotation-invariant convolutional neural networks for galaxy morphology prediction. *Monthly Notices of the Royal Astronomical Society, 450*, 1441–1459.
- He, K., Zhang, X., Ren, S., & Sun, J. (2016). Deep residual learning for image recognition. *Proceedings of CVPR*, 770–778.
- Hubble, E. P. (1926). Extragalactic nebulae. *The Astrophysical Journal, 64*, 321–369.
- Leung, H. W., & Bovy, J. (2019). Deep learning of multi-element abundances from high-resolution spectroscopic data. *Monthly Notices of the Royal Astronomical Society, 483*, 3255–3277.
- Lintott, C. J., Schawinski, K., Slosar, A., et al. (2008). Galaxy Zoo: morphologies derived from visual inspection of galaxies from the Sloan Digital Sky Survey. *Monthly Notices of the Royal Astronomical Society, 389*, 1179–1189.
- Lotz, J. M., Primack, J., & Madau, P. (2004). A new nonparametric approach to galaxy morphological classification. *The Astronomical Journal, 128*, 163–182.
- Walmsley, M., Lintott, C., Géron, T., et al. (2022). Galaxy Zoo DECaLS: detailed visual morphology measurements from volunteers and deep learning for 314,000 galaxies. *Monthly Notices of the Royal Astronomical Society, 509*, 3966–3988.
- Singh, A. (2026). *GALAXY_02: Galaxy morphology classification using deep learning*. [Code](https://github.com/PPonetwothree/GALAXY_02) · [Paper (PDF)]({{ '/assets/pdf/galaxy_morphology_paper.pdf' | relative_url }})

</div>
