---
title: "How Small Is Too Small? What Really Limits Thermal Detection"
author: Aadi Singh
date: 2026-12-01 18:00:00 +0000
tags: [hadr, computer-vision, thermal-imaging, drones, machine-learning]
excerpt: "The obvious limit on finding people from a drone is size: fly higher and people shrink to a few pixels. On real thermal data the bigger limit turns out to be heat contrast, and in particular people who appear cooler than the ground around them."
kicker: "Machine learning"
thumbnail: /assets/img/thumbs/how-small-is-too-small.svg
image: /assets/img/og/how-small-is-too-small.jpg
series: thermal-hadr
series_part: 3
---

*Technical note, the third in a series on thermal drone detection for disaster response, after [Finding People in the Heat]({{ '/2026/12/finding-people-in-the-heat/' | relative_url }}) and [Pixels to Coordinates]({{ '/2026/12/pixels-to-coordinates/' | relative_url }}). It asks which people a fine-tuned detector misses, and why. All results come from the test set used in the first article.*

<p class="abstract"><strong>Summary.</strong> Search teams want to fly high to cover ground fast, but people shrink as the drone climbs. This note asks how small a person can get before a detector stops finding them, using the fine-tuned YOLO11n model from the first article and all 2,611 people in the HIT-UAV test set. The answer is less obvious than expected. Above about 10 pixels across, recall barely changes with size, holding at 89–93%; it falls to 82% only below 10 pixels. Heat contrast matters more: people who barely stand out from their surroundings are found 75% of the time, against 94% for those who stand out strongly. The hardest cases are people who appear <em>cooler</em> than the ground around them, as happens when the sun heats roads and roofs; they make up 6.7% of the test set and only 75% are found. For operators, the lesson is to plan altitude so people stay above about 10 pixels, and to plan flight times, and training data, around heat contrast.</p>

## 1. The question

In the [first article]({{ '/2026/12/finding-people-in-the-heat/' | relative_url }}), a small detector fine-tuned on thermal drone footage found 91% of people in a public test set. That leaves 9% missed. In a search, the question is not just how many are missed but *which ones*, because that determines how to fly, when to fly and what data to collect next.

The intuitive answer is size. Flying higher covers more ground per minute, but every doubling of altitude halves a person's size in the image, and eventually there are too few pixels to tell a person from a warm rock. Classic sensor engineering captures this in the Johnson criteria, which relate the number of pixels across a target to the chance of detecting, recognising or identifying it (Johnson, 1958). So the natural question is: how many pixels does a modern detector need?

This note tests that question and two others, crowding and heat contrast, on every labelled person in the HIT-UAV test split.

## 2. Method

For each of the 2,611 labelled people, the analysis records:

- **Size:** the square root of the labelled box's width times its height, in pixels, a single number for how big the person appears.
- **Altitude and camera angle,** from the image filename.
- **Crowding:** how many other labelled people stand within two body-lengths.
- **Heat contrast:** how much brighter the hottest part of the person is than the median of the area around them, in 8-bit image grey levels. Because thermal cameras automatically rescale brightness in each frame, this is a measure of visual contrast in the image, not a calibrated temperature difference.
- **Whether the model found them:** a detection at confidence 0.25 or above overlapping their box with an intersection over union of at least 0.5, matched one-to-one in order of confidence, exactly as in the first article.

Both the fine-tuned model and the stock COCO-trained model were evaluated, so the analysis also shows how far fine-tuning moves each limit. The full analysis script is short and reuses the evaluation code from the first article.

## 3. Size: a soft limit, not a cliff

<figure>
  <img src="{{ '/assets/img/thermal-limits/fig1-size.svg' | relative_url }}" alt="Bar chart of recall by person size. Fine-tuned model: 82% under 10 px, then 89% to 93% for all larger sizes. Stock model: 0% to 6% at every size">
  <figcaption>Figure 1. Recall by size in pixels. Fine-tuned model in orange, stock model in magenta. Author’s analysis.</figcaption>
</figure>

**Table 1: Recall by person size, confidence 0.25**

| Size | People | Fine-tuned recall | Stock recall |
|---|---|---|---|
| under 10 px | 157 | 82.2% | 0.0% |
| 10–12 px | 396 | 88.9% | 0.8% |
| 12–14 px | 594 | 93.1% | 4.9% |
| 14–17 px | 634 | 91.6% | 5.5% |
| 17–21 px | 494 | 92.3% | 2.8% |
| 21–26 px | 266 | 91.0% | 3.8% |
| 26 or more px | 70 | 88.6% | 1.4% |

Two findings stand out. First, **above about 10 pixels, size hardly matters to the fine-tuned model**: recall stays between 89% and 93% whether a person is 11 pixels across or 30. Below 10 pixels, it falls to 82%. That is a soft knee rather than a cliff, and the dataset contains too few smaller people (157 below 10 pixels, only 16 below 8) to say where a true cliff lies. Beyond that point the data simply runs out, which is itself a lesson: a detector's limits cannot be known beyond the conditions it was tested on.

Second, **the stock model fails at every size.** Its recall never rises above 6%, even for the largest people. Its problem was never resolution; it was that it had never seen people in thermal imagery. That confirms the first article's central point from a different angle.

### How size relates to altitude

<figure>
  <img src="{{ '/assets/img/thermal-limits/fig2-altitude.svg' | relative_url }}" alt="Chart of person size by altitude: median about 16 px at 60 m, 18 at 70 m, falling to about 11 px at 120 and 130 m, with the lowest 10% near 9 px at the top altitudes">
  <figcaption>Figure 2. Person size by flight altitude in the HIT-UAV test set. Author’s analysis.</figcaption>
</figure>

**Table 2: Person size and recall by altitude**

| Altitude | People | Median size | Middle 80% | Fine-tuned recall |
|---|---|---|---|---|
| 60 m | 1,231 | 15.9 px | 11.8–22.9 px | 95.0% |
| 70 m | 231 | 17.8 px | 13.0–25.0 px | 87.4% |
| 80 m | 228 | 16.1 px | 12.7–23.3 px | 89.5% |
| 90 m | 102 | 14.9 px | 11.2–19.4 px | 80.4% |
| 100 m | 163 | 13.4 px | 10.9–18.9 px | 84.7% |
| 110 m | 276 | 13.3 px | 10.4–17.1 px | 87.3% |
| 120 m | 193 | 11.0 px | 9.0–13.9 px | 90.7% |
| 130 m | 187 | 11.3 px | 9.0–13.7 px | 87.7% |

People shrink from a median of about 16 pixels at 60 metres to about 11 pixels at 120–130 metres, and at the top altitudes the smallest tenth fall just below 10 pixels. Recall by altitude does not follow size neatly: it is lowest at 90 metres, not at 130. That is because each altitude in HIT-UAV comes from different flights over different scenes at different times, so altitude is mixed up with background, crowding and heat contrast. Altitude matters through size, but on this data size is not the main driver.

**A rule of thumb for planning.** Keep the people you are looking for above about 10 pixels across. For the camera used in HIT-UAV, most people stay above that size up to about 130 metres, though the smallest tenth dip just below it at 120–130 metres. For another camera, the altitude at which a person reaches a given size scales with the camera's focal length in pixels: doubling the horizontal resolution, or halving the field of view, roughly doubles the altitude at which a person still spans 10 pixels. Confirm it with a test flight over people at known positions before relying on it.

## 4. Heat contrast: the bigger limit

<figure>
  <img src="{{ '/assets/img/thermal-limits/fig3-factors.svg' | relative_url }}" alt="Dumbbell chart comparing recall for hardest and easiest groups: heat contrast 75% versus 94%, a 19-point gap; crowding 89% versus 94%, 5 points; size 82% versus 92%, 9 points">
  <figcaption>Figure 3. The recall gap for each factor. Contrast matters most. Author’s analysis.</figcaption>
</figure>

**Table 3: Recall by heat contrast**

| Contrast (grey levels) | People | Fine-tuned recall |
|---|---|---|
| under 20 | 59 | 74.6% |
| 20–40 | 176 | 79.0% |
| 40–60 | 239 | 88.3% |
| 60–80 | 530 | 89.2% |
| 80 or more | 1,607 | 93.8% |

**Table 4: Recall by crowding**

| Other people within two body-lengths | People | Fine-tuned recall |
|---|---|---|
| none | 998 | 93.8% |
| 1 | 719 | 89.8% |
| 2–3 | 661 | 88.7% |
| 4 or more | 233 | 88.8% |

Heat contrast has by far the largest effect. People who stand out strongly from their surroundings are found 94% of the time; those who barely stand out, 75%. Crowding matters less: isolated people are found 94% of the time, people with neighbours about 89%, probably because boxes around tightly grouped people overlap and are easily merged or misplaced.

### People who look cold

<figure>
  <img src="{{ '/assets/img/thermal-limits/fig4-crops.svg' | relative_url }}" alt="Eight real thermal crops in an inferno colour palette. Top row: four people who appear as bright warm shapes on a cooler background, all found. Bottom row: four people on bright, warm backgrounds, some appearing darker than their surroundings, all missed">
  <figcaption>Figure 4. Real crops from the test set. Top: high contrast, found. Bottom: low contrast, missed. Author’s selection from HIT-UAV.</figcaption>
</figure>

Looking at the missed people reveals a pattern. Many are on bright, warm backgrounds, and some appear *darker* than the ground around them. This typically happens when the sun heats roads, roofs and sand towards or above skin temperature: the person becomes the cooler object in the scene, and the familiar "warm shape on cool ground" fades or reverses. HIT-UAV does not record the time of day for each frame, so this explanation is inferred from the images rather than confirmed.

Measured directly, 174 of the 2,611 people (6.7%) appear cooler than their immediate surroundings. The model finds **75%** of them, against **92%** of people who appear warmer. A detector trained mostly on warm-on-cool examples has learned to look for warm blobs, and people who are not warm blobs are the ones it misses.

## 5. What this means for operations

1. **Plan altitude for at least 10 pixels.** Above that, on this data, size costs little. Below it, recall starts to fall, and the data runs out before showing how fast.
2. **Plan flight times for contrast.** Thermal search works best at night and in the early morning, when the ground has cooled. In the middle of a hot day, expect more misses, particularly over roads, roofs and bare earth, and treat a clear sweep with more caution.
3. **Train for the hard cases.** Collect and label footage of people on warm backgrounds and in daytime heat, including people who appear cooler than the ground. A few hundred well-chosen examples of the failure case are worth more than thousands of easy ones.
4. **Re-fly crowded areas.** Groups are found as groups but individuals within them can be missed or merged. A second, lower pass over clusters gives a more reliable count.
5. **Report what the detector cannot see.** A search log should record altitude, time of day and ground conditions alongside detections, so commanders know where "no detection" is trustworthy and where it is not.

## 6. Limitations

- **One dataset, one camera.** HIT-UAV covers urban and campus scenes in one country. The size threshold and contrast effects may differ for other cameras, terrain and climates.
- **Few very small people.** Only 157 people are below 10 pixels, and only 16 below 8, so the analysis cannot locate the point where detection collapses.
- **Contrast is measured in image brightness,** which each frame rescales automatically, not in calibrated temperature.
- **Factors overlap.** Small people, crowded scenes and low contrast often occur together; the comparisons here are descriptive, not a controlled experiment that isolates each cause.
- **One model and one threshold.** Results are for the fine-tuned YOLO11n at confidence 0.25.

## 7. Conclusion

How small is too small? On this data, about 10 pixels is where recall starts to slip, but size turns out to be a softer limit than heat contrast. The people a fine-tuned thermal detector misses are, above all, the people who do not look warm: those on sun-heated ground, or cooler than their surroundings. That points to three practical responses: fly at an altitude that keeps people above 10 pixels, fly when the ground is cool where possible, and train the next model on exactly the cases this one misses.

<div class="references" markdown="1">

## References

- Johnson, J. (1958). Analysis of image forming systems. *Proceedings of the Image Intensifier Symposium*, US Army Engineer Research and Development Laboratories, Fort Belvoir, VA.
- Suo, J., Wang, T., Zhang, X., Chen, H., Zhou, W., & Shi, W. (2023). HIT-UAV: A high-altitude infrared thermal dataset for Unmanned Aerial Vehicle-based object detection. *Scientific Data, 10*, 227. [doi:10.1038/s41597-023-02066-6](https://doi.org/10.1038/s41597-023-02066-6)

</div>
