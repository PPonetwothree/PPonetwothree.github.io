---
title: "Walking Around the Wall: Packaging Convexity-Driven Projection as a Python Library"
author: Aadi Singh
date: 2026-12-12 00:00:00 +0000
tags: [python, dimensionality-reduction, open-source, scikit-learn, convexdp]
excerpt: "Two points can be close as the crow flies and far apart on foot. Convexity-Driven Projection finds the linear directions where those detours live, and convexdp turns it into a pip-installable, scikit-learn-style library."
kicker: "Open source"
thumbnail: /assets/img/thumbs/walking-around-the-wall.svg
image: /assets/img/og/walking-around-the-wall.jpg
---

*Project note on [convexdp](https://pypi.org/project/convexdp/), a Python library I built around the Convexity-Driven Projection method of Suman Sanyal, Adlino Vital Afonso, Soumya Chanda and Yash Gautam. The code is on [GitHub](https://github.com/PPonetwothree/Convexity-Driven-Projection-repo). All figures come from synthetic data, generated with convexdp 0.2.0.*

Here is a small puzzle that stuck with me. Take two points on opposite sides of
a thin wall. As the crow flies, they're right next to each other. If you
actually have to walk, they're far apart, because you have to go around.

Most dimensionality reduction tools only see the crow's version. PCA, the
workhorse of the field, keeps the directions where the data spreads out the
most and ignores everything else. That works well until the interesting
structure (a hole, a wall, an obstacle) sits in a direction that just doesn't
have much variance. Then PCA flattens it away without a word.

**Convexity-Driven Projection (CDP)** is a method built around that puzzle. I
didn't invent it. It comes from Suman Sanyal, Adlino Vital Afonso, Soumya
Chanda and Yash Gautam, in their manuscript *Population Subspace Recovery and
Controlled Approximation for Convexity-Driven Projection* (under review, 2026).
What I did was take their reproducibility code and turn it into something
anyone can `pip install`: [**convexdp**](https://pypi.org/project/convexdp/).
This post is about what CDP does, why I bothered, and what I learned along the
way.

<figure>
  <img src="{{ '/assets/img/convexdp/01-detour-pair.png' | relative_url }}" alt="Two points beside a shelf in a warehouse: 0.069 apart in a straight line, 0.201 apart on foot">
  <figcaption>Figure 1. Two points on either side of a shelf in the library's warehouse dataset. The straight line goes through the shelf; the walk has to go round it, so this pair gets a detour weight of 0.66.</figcaption>
</figure>

## The idea in one paragraph

CDP looks for pairs of points that are *misleadingly close*. It connects every
point to its nearest neighbours to make a graph, then for each nearby pair it
compares two distances: the straight-line distance `δ` and the walking distance
`ρ` along the graph. Their ratio gives a **detour weight**:

```
c = 1 - δ / ρ
```

If you can walk almost straight from one point to the other, `c` is near 0.
If you have to go the long way round, `c` is near 1. CDP then adds up the
directions between all these pairs, each weighted by its `c`, into a small
`d × d` matrix (the *detour operator*), and keeps its top eigenvectors. Those
are the linear directions in which the detours live.

<figure>
  <img src="{{ '/assets/img/convexdp/02-how-cdp-works.png' | relative_url }}" alt="The four steps of CDP on the warehouse floor: neighbour graph, close pairs, detour weights, projection directions">
  <figcaption>Figure 2. The four steps on the warehouse floor. (1) The neighbour graph flows around the shelves. (2) Only close pairs are examined. (3) Pairs that must walk around a shelf get large weights (darker blue). (4) The directions where those heavy pairs point become the projection axes.</figcaption>
</figure>
The output is still a plain linear projection, just like PCA. You get a
`components_` matrix you can read, reuse and apply to new data. It's just
chosen for a different reason: "keep the walls" instead of "keep the spread".

## The example that convinced me

The cleanest demonstration is a tall, hollow, elliptical tube. The cross-section
is a ring (there's a hole you must walk around), and the height is long but
completely featureless.

```python
import numpy as np
from sklearn.decomposition import PCA
from convexdp import CDP, subspace_distance

rng = np.random.RandomState(0)
n = 2000
theta = rng.uniform(0, 2 * np.pi, n)
X = np.column_stack([1.15 * np.cos(theta),        # ellipse, x
                     np.sin(theta),               # ellipse, y
                     rng.uniform(-12, 12, n)])    # tall, empty height

cross_section = np.eye(3)[:2]
cdp = CDP().fit(X)
pca = PCA(2).fit(X)
print(subspace_distance(cdp.components_, cross_section))   # ~0.009
print(subspace_distance(pca.components_, cross_section))   # 1.0
```

PCA grabs the height, because that's where the variance is, and the ring
gets smeared out. CDP's directions land almost exactly on the
cross-section (a subspace distance of about 0.009), so the projection shows the
hole. Same data, same number of dimensions, opposite answers.

<figure>
  <img src="{{ '/assets/img/convexdp/03-tube-pca-vs-cdp.png' | relative_url }}" alt="A tall hollow tube, its PCA projection (a smear with no ring) and its CDP projection (a clean ring)">
  <figcaption>Figure 3. Colour follows the angle around the tube. PCA keeps the height and smears the ring out; CDP keeps the cross-section, so the hole survives.</figcaption>
</figure>
In fairness, and the original authors are careful about this too, that example
is *constructed*. On the standard benchmark shapes in the library (two rooms
joined by a door, a warehouse floor, a U-shape) the obstacles happen to sit in
the high-variance plane, and CDP and PCA agree closely. When I ran both through
`compare_methods`, their detour errors matched to the second decimal. CDP isn't
"better PCA". It answers a different question, and that question only matters
when the walls and the variance point in different directions.

## Why build a library at all?

The original repository is reproducibility code for a paper, and it's
excellent at that job: frozen seeds, a frozen protocol, a run order you follow
step by step to regenerate every figure and table. But it isn't something you
can drop into your own project. It even refuses settings outside the paper's
protocol, which is exactly right for reproducing a paper and exactly wrong for
exploring your own data.

So I wanted three things:

1. `pip install convexdp` and it just works.
2. It behaves like any other scikit-learn transformer, so it slots into
   `Pipeline`, `GridSearchCV` and the rest.
3. The paper code stays untouched, so the reproduction is never at risk.

The library lives in its own folder (`lib/convexdp/`), completely separate from
the study code, and a test checks that its exact operator matches the paper
implementation to floating-point round-off on the study's data.

## Design choices I'm happy with

**Refusing to guess.** This is my favourite part. CDP only has something to say
if your data actually contain detours. On a convex blob, every walk is
basically a straight line, so the detour operator is zero and *any* set of
directions is equally (un)justified. Rather than quietly hand back arbitrary
eigenvectors, `fit` raises an `UnidentifiedProjectionError` with a status that
tells you why: `zero_operator` (no detours found), `rank_below_q` (fewer
signal directions than you asked for) or `unseparated` (the top eigenvalues
tie). You can opt into a warning instead, but the default is honesty. I'd
rather a tool tell me "I don't know" than make something up.

**Scale invariance by default.** `tau`, the threshold for "close", is measured
as a fraction of the data's diameter, so rescaling or shifting your data gives
exactly the same directions.

**Memory that doesn't explode.** The exact method runs Dijkstra from every
point that has a candidate pair, in memory-bounded blocks, so memory grows with
the number of edges and pairs rather than `n²`. For bigger data there's a
landmark approximation, which agreed with the exact subspace to about 0.002 in
my runs while being several times faster at 20,000 points.

**Saying no to the GPU.** I looked at GPU support and decided against it.
Shortest paths are about 90% of the run time, and there's no pip-installable
GPU implementation of them. Parallel Dijkstra across CPU processes
(`n_jobs=-1`) and a mini-batch estimator were a more honest speed-up than a GPU
flag that would only accelerate the cheap part.

## From "it works" to "it's useful": version 0.2

The first release did the core job. Version 0.2 is where I tried to make it
something you'd actually reach for when exploring a dataset:

- **Interpretation:** `feature_importances_` and `loadings_frame()` show which
  input columns drive each direction, plus plots for projections, detour pairs,
  scree and loadings.
- **Choosing settings:** `tau="auto"` picks the smallest stable threshold,
  computing the graph only once. `tau_sweep`, `bootstrap_stability` and a
  `score` method make it play nicely with `GridSearchCV`.
- **Real data:** `standardize=True`, mean/median filling for missing values,
  pandas in and out, and `save`/`load`.
- **Scale:** `MiniBatchCDP` with `partial_fit` for data that doesn't fit in one
  graph.
- **Extensions:** `KernelCDP` (non-linear), `SparseCDP` (directions with only a
  few non-zero loadings), `SupervisedCDP` (class boundaries act as walls) and a
  `DetourOutlierDetector`.

A typical exploration session now looks like this:

```python
import convexdp
from convexdp.datasets import make_two_rooms

X = make_two_rooms(1000, random_state=0)       # 2-D floor plan + 8 noise columns

model = convexdp.CDP(tau="auto").fit(X)
model.feature_importances_                     # ~[0.51, 0.49, 0, 0, ...]: the floor plan
convexdp.bootstrap_stability(X, n_resamples=20)  # how much the axes wobble
convexdp.compare_methods(X, ["cdp", "pca", "umap", "tsne"])
```

On the two-room floor plan, the importances put essentially all the weight on
the two real columns and none on the eight noise columns, and the directions
barely move across bootstrap resamples (median subspace distance around 0.01).
That's the kind of sanity check I want before trusting a projection.

<figure>
  <img src="{{ '/assets/img/convexdp/04-feature-importances.png' | relative_url }}" alt="Feature importances: about 0.5 each for the two floor-plan columns, zero for the eight noise columns">
  <figcaption>Figure 4. Feature importances on the two-room dataset: the two floor-plan columns carry all the weight.</figcaption>
</figure>

There's also a command-line tool, so you don't need to write any Python:

```bash
convexdp points.csv --skip-header -o projected.csv --tau auto
```

## Things I learned shipping it

**Packaging is its own project.** Releases go to PyPI through GitHub's trusted
publishing, with no API tokens stored anywhere. I also wanted signed
provenance attestations, so anyone can verify that a wheel was built from this
repository. The very first release ran straight into an outage at Sigstore,
the signing service, so 0.1.0 went out unsigned. I put provenance back in 0.1.2,
with retries in the workflow so a flaky signing service doesn't block a
release. Small lesson: merge the release PR *before* tagging, or the tag
points at old code. Ask me how I know.

**Naming is hard, and taken.** `cdp` and `cdproj` were already on PyPI.
`convexdp` was free, and it's now the install name, import name and CLI name,
which keeps life simple.

**Documentation is the product.** I wrote a long beginner-friendly usage
manual before adding most of the 0.2 features, and it shaped the API more than
I expected. If something was awkward to explain, it usually meant it was
awkward to use.

I built the library with help from an AI coding assistant, which was great for
churning through tests, packaging and docs. The method, and the care that went
into its theory and evaluation, belong to the original authors.

## Credit and licensing

CDP is the work of **Suman Sanyal, Adlino Vital Afonso, Soumya Chanda and Yash
Gautam**. If you use it in research, please cite their manuscript (the
repository has a `CITATION.cff`). My repository is a fork of
[their original](https://github.com/adlinovitalafonso-ad/Convexity-Driven-Projection),
and the paper's study code there remains theirs.

The `convexdp` library is released under the BSD 3-Clause licence. The rest of
the fork carries its own licence and `NOTICE` file crediting the authors; the
details are in
[`LICENSE_STATUS.md`](https://github.com/PPonetwothree/Convexity-Driven-Projection-repo/blob/main/LICENSE_STATUS.md).
The manuscript itself isn't covered by either licence.

## What's next

- **Real-world case studies.** Every example so far is synthetic. I want to try
  CDP on data where obstacles mean something: indoor positioning, robot
  configuration spaces, or sensor data with physically impossible regions.
- **Faster shortest paths.** Dijkstra is the bottleneck. Smarter pruning of
  candidate pairs, or reusing paths across nearby sources, could buy a lot.
- **Better guidance on settings.** `tau="auto"` is a good start, but I'd like
  clearer diagnostics for when the neighbourhood graph itself is lying to you
  (shortcuts across a thin wall, or a graph that falls apart into pieces).
- **Feedback.** If you try it on your own data, especially if CDP says "I
  don't know", I'd love to hear about it.

```bash
pip install convexdp
```

- Library on PyPI: <https://pypi.org/project/convexdp/>
- Code and usage manual: <https://github.com/PPonetwothree/Convexity-Driven-Projection-repo>
- Original CDP repository: <https://github.com/adlinovitalafonso-ad/Convexity-Driven-Projection>
