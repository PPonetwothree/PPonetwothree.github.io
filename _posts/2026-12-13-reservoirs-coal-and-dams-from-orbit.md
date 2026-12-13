---
title: "Reservoirs, Coal and Dams from Orbit: Two Years of Pakistan's Infrastructure in Free Satellite Imagery"
author: Aadi Singh
date: 2026-12-13 08:00:00 +0000
tags: [geoint, remote-sensing, osint, critical-infrastructure, pakistan, cpec]
excerpt: "After Gwadar, the same free 10-metre Sentinel-2 imagery went over Pakistan's two largest reservoirs, the Thar coalfield and its new railway, and two dams under construction. It is very good at how much and when: water area on every clear day, hectares of new mine, the month earthworks reached a given kilometre. It is poor at what. The hardest part was not finding change but proving that light was not the change."
kicker: "GEOINT"
thumbnail: /assets/img/thumbs/reservoirs-coal-and-dams-from-orbit.svg
image: /assets/img/og/reservoirs-coal-and-dams-from-orbit.jpg
series: pakistan-from-orbit
series_part: 2
---

*Self-learning research on open-source geospatial intelligence (GEOINT), following on from [Watching Gwadar from Orbit]({% post_url 2026-12-07-watching-gwadar-from-orbit %}). The code, processed data and a findings note for each study are on [GitHub](https://github.com/PPonetwothree/gis_pak), and the studies are also published as an [interactive site](https://pponetwothree.github.io/gis_pak/). **Everything here comes from free imagery and published reporting. It is a training exercise, not an official assessment, and nothing was checked on the ground.***

<p class="abstract"><strong>Summary.</strong> The Gwadar study showed what free 10-metre imagery can and cannot say about one port. This piece takes the same toolkit to four more kinds of infrastructure, all between November 2024 and November 2026: the Tarbela and Mangla reservoirs, the Thar coalfield's two open-pit mines, the new Thar coal railway, and the Diamer-Bhasha and Mohmand dams under construction. It also returns to Gwadar's main quay to test a published claim that warships crowded it in May 2025. The reservoirs gave the cleanest results: water area on more than 50 clear dates each, with Mangla falling to 45 km² in March 2025, a seventh of its October peak. Both Thar mines grew by about a quarter. The railway, which has no published route, was traced from the imagery at 117 km, and its earthworks were dated month by month, from about 19 km in November 2024 to 116 km in November 2026. At the dams, terrain shading swamped real change until the comparison was stratified by how directly the sun struck each slope. After that correction, ground was still changing at both dams in both years, at 3 to 16 times the false-alarm rate on nearby natural ground. The quay held three or four ship-length objects on 13 May 2025, which fits the report but cannot confirm it. The common lesson: free imagery measures <em>how much</em> and <em>when</em> well, and <em>what</em> badly.</p>

## 1. From one port to a country

[The Gwadar paper]({% post_url 2026-12-07-watching-gwadar-from-orbit %}) asked a narrow question about a single site. Most of the work went into rejecting false alarms, and the result was mostly an absence: no new construction, very few large ships. That left an obvious next question. If the method works, it should also produce positive findings where things really are changing.

So the project grew to four more targets, chosen because each one tests a different part of the method:

1. **Reservoirs** (Tarbela and Mangla): a large, fast-changing signal that is easy to separate from land. This tests whether the pipeline can produce a long, dense time series.
2. **An open-pit coalfield** (Thar Blocks I and II): a bright target in a bright desert. This tests whether change can be separated from a background that looks almost the same.
3. **A new railway** (the Thar coal rail link): a line with no published route. This tests whether imagery can locate something and then date its construction.
4. **Dams under construction** (Diamer-Bhasha and Mohmand): small changes inside deep mountain gorges. This tests whether change can be separated from terrain shadow.

A fifth piece returns to Gwadar to check a specific claim made in the press.

The project measures change and activity. Unlike the earlier Gwadar paper, it does not look for single points of failure or chokepoints. It also does not try to locate sites that public sources leave unlocated, such as army formations reported at Gwadar without a position. Construction progress, water storage and port activity are what open-source monitoring is good at, and they need no more than that.

## 2. Data and common method

**Imagery.** Sentinel-2 Level-2A surface reflectance ([ref 1](#ref1)), read as Cloud-Optimised GeoTIFFs from the public AWS archive ([ref 2](#ref2)). Each study lists every pass over its site, reads just the window it needs from each band, and joins tiles from the same satellite pass where a site crosses a tile edge. Cloud and shadow are masked with the scene classification layer that comes with the data. **Terrain** for the dams comes from the Copernicus 30 m DEM ([ref 3](#ref3)).

**Confidence.** Each finding is stated as a key judgment with a confidence word. **High** means visible in several images and hard to explain any other way. **Moderate** means the observation is real but its meaning is an inference. **Low** means it could be haze, light or an artefact. Interpretations that the pixels cannot support are marked *(guess)*.

**Reproducibility.** Every step is a short Python script. None of them needs an account or API key. Raw imagery is not committed; the scripts fetch it again.

## 3. Tarbela and Mangla: water you can measure

### 3.1 Method

Water absorbs shortwave infrared almost completely, so the Modified Normalised Difference Water Index, MNDWI ([ref 4](#ref4)), which compares green with shortwave infrared, separates it cleanly from land. For each clear pass, water was counted inside a fixed outline drawn generously around each reservoir. About 420 passes were scanned, and dates with more than a small fraction of cloud inside the outline were dropped. That left **54 clear dates at Tarbela and 65 at Mangla**.

### 3.2 A false alarm that changed the method

The first version used a fixed MNDWI threshold, and in September 2025 it showed Tarbela losing about 30 km² of water in a week. Nothing had moved. Haze had pushed the whole lake's index down, so a threshold that suited clear days missed open water on a hazy one. The fix was to choose the threshold separately for each date with Otsu's method ([ref 5](#ref5)), which splits each date's own histogram into water and land. With that change the September drop disappeared.

### 3.3 Results

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/reservoir_area.jpg' | relative_url }}" alt="Two line charts of water surface area against date, November 2024 to November 2026. Tarbela ranges from about 104 to 230 square kilometres and Mangla from about 45 to 308, with peaks in September–October each year.">
  <figcaption>Figure 1. Water surface on every clear date at Tarbela (top) and Mangla (bottom). Grey bands mark June to September, the monsoon and snow-melt season. Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

Both reservoirs follow the expected cycle: they are drawn down through winter and spring and refilled by snow-melt and the monsoon. The size of the swing is what stands out.

- **Tarbela** ranged from **104 km²** (April 2025) to **230 km²** (September 2025).
- **Mangla** ranged from **45 km²** (March 2025) to **308 km²** (October 2025).

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/mangla_low_high.jpg' | relative_url }}" alt="Two true-colour images of Mangla reservoir. On 20 March 2025 the reservoir is a narrow channel in a wide bed of exposed brown mud. On 21 October 2025 the same basin is full of dark water.">
  <figcaption>Figure 2. Mangla at its lowest and highest clear dates, same colour stretch. Red: measured waterline. White dashes: analysis outline. Contains modified Copernicus Sentinel data 2025.</figcaption>
</figure>

Spring 2025 was the low point of the period. Spring 2026 lows were much higher: 157 km² at Tarbela and 167 km² at Mangla. Comparing the same calendar day across years, on 25 November Tarbela held 193, 197 and 167 km² and Mangla 174, 282 and 201 km² in 2024, 2025 and 2026. Both reservoirs therefore began winter 2026–27 with less water surface than a year earlier.

### 3.4 Answer

The areas are reliable (**high confidence**). What they imply for stored water is less certain (**moderate**), because area is not volume. The relationship between them depends on the shape of each basin, and Tarbela's has been changing as sediment builds up. The operator publishes daily levels ([ref 6](#ref6)). I did not use them, so that the imagery would remain an independent record, but they are the obvious check for a next version.

## 4. Thar: two mines and a railway

The Thar coalfield in Sindh holds one of the world's larger lignite deposits ([ref 7](#ref7)). Two open-pit mines, Block I and Block II, feed mine-mouth power plants ([ref 8](#ref8)). A new railway of about 105 km is being built to carry the coal to the main line at Chhor ([ref 9](#ref9)).

### 4.1 Mines: use the monsoon

In the dry season, a mine dump and a sand dune look almost identical at 10 m. The difference appears in the monsoon. From July to October the desert turns green, and a mine does not. So the footprint of each mine was taken as the ground joined to the pit that stayed bare (low NDVI) through the monsoon, accumulated over the monsoons seen so far.

That needed one adjustment. The 2026 monsoon was weak: median desert NDVI was 0.36 and 0.35 in 2024 and 2025, but only 0.23 in 2026. A fixed threshold read the drier desert as bare ground, and showed the mines roughly tripling in size. Setting the threshold relative to each year's desert removed that artefact.

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/thar_mines.jpg' | relative_url }}" alt="Four true-colour panels of the two Thar coal mines in November 2024 and November 2026, with coloured outlines showing bare ground after each monsoon growing outward.">
  <figcaption>Figure 3. Block I and Block II in November 2024 and November 2026. Outlines: bare through the 2024 (yellow), 2025 (cyan) and 2026 (red) monsoons. Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

**Block II** grew from **1,322 to 1,640 ha (+24%)**, and **Block I** from **1,284 to 1,618 ha (+26%)**. Block II grew mainly to the south-west and Block I to the east and north-east (**high confidence**). *(Guess: these are the directions in which the pits are being advanced; the mine plans were not checked.)*

### 4.2 Railway: locate it, then date it

No public map of the route existed. In the November 2026 image, though, the corridor is a thin, bright stripe across the dunes. A least-cost path, run over a surface where the stripe was cheap to cross and the dunes were expensive, followed it from the mines to Chhor. The traced line is **117 km** long, close to the reported 105 km; the difference is in the endpoints and the curves.

To date construction, the script cut a cross-section every 100 m along the line and checked, on 42 clear passes (one a month for each half of the line), whether the centre of each section was brighter than the ground on either side. A section counted as built only once it stayed bright on every later date, so that a passing track or a sand drift did not count.

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/rail_progress.jpg' | relative_url }}" alt="Step chart of kilometres of line with lasting earthworks, rising from about 19 km in November 2024 to 78 km in October 2025 and 116 km in November 2026, against a dashed line at 117 km.">
  <figcaption>Figure 4. Length of the traced line with lasting earthworks, monthly. The large step in September–October 2025 follows the end of the monsoon. Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/rail_chips.jpg' | relative_url }}" alt="Pairs of small image chips along the railway: untouched dunes in November 2024 above, a continuous straight embankment in November 2026 below.">
  <figcaption>Figure 5. Close-ups along the traced line. Top: November 2024. Bottom: November 2026. Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

The earthworks covered about **19 km in November 2024, 78 km in November 2025 and 116 km in November 2026** (**high confidence**). That measures the formation, not a working railway: rails, sleepers and signals are far below 10 m. Public reports in July 2026 put the project at about 60% ([ref 9](#ref9)), which fits an embankment that is further along than the track laid on it (**moderate**).

## 5. Dams under construction: when light is the signal

Diamer-Bhasha on the Indus and Mohmand on the Swat are two of the largest dams being built in Pakistan ([refs 10, 11](#ref10)). A dam under construction has no lake to measure, so this study looked for ground that changed between one autumn and the next around each dam axis.

### 5.1 The problem

Diamer-Bhasha sits in a gorge whose slopes rise more than 2 km above the river. Compare two images taken in the same week one year apart and the mountains themselves seem to change. A slightly hazier day lifts the shadows, and every shaded slope reads as "brighter". In the raw difference, that effect was larger than any construction.

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/bhasha_light.jpg' | relative_url }}" alt="Three difference maps of the same Diamer-Bhasha image pair. The first is covered in bright and dark streaks following the slopes. The second is weaker but still patterned. The third is mostly flat grey with a few isolated patches.">
  <figcaption>Figure 6. One Diamer-Bhasha image pair (20 November 2024 and 20 November 2025) compared three ways. Left: raw difference, mostly light, not change. Centre: after a single brightness match. Right: after matching within groups of pixels lit at the same angle. The spread of differences falls from 2.7% to 1.9% reflectance. Contains modified Copernicus Sentinel data 2024–2025.</figcaption>
</figure>

I tried three fixes that did not work well enough: compositing several dates, fitting a linear gain and offset between images, and matching the brightness of the whole image at once. Each removed some of the effect but left the slope pattern.

### 5.2 The fix

What worked used the free terrain model. From each pixel's slope and aspect and the sun's position at the time of the image, the script computes how directly the sun strikes that pixel (the cosine of the incidence angle). Pixels are then sorted into 12 groups by that angle, and each group in the later image is matched to the same group in the earlier one. A shaded slope is only ever compared with other shaded slopes.

The rest of the method was built to resist chance:

- **Autumn only** (late September to mid-December), when skies are clearest and snow is limited.
- **One-to-one image pairs** across years, no more than five calendar days apart, so the sun is in nearly the same place. That gave 9 pairs for 2024–25 and 10 for 2025–26.
- **A vote.** A pixel counts as changed only if its brightness moved by more than 3% reflectance in at least two-thirds of the pairs.
- **A control ring** of natural ground, 0.5 to 3 km outside each works zone, that gets exactly the same test. Its change rate is the false-alarm rate.

### 5.3 Results

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/dam_change_area.jpg' | relative_url }}" alt="Bar charts of hectares that got brighter or darker at each dam. Diamer-Bhasha: 20 and 18 ha in 2024–25, 7 and 8 ha in 2025–26. Mohmand: 50 and 20 ha in 2024–25, 30 and 9 ha in 2025–26.">
  <figcaption>Figure 7. Ground that changed in each works zone, by year. Bars use a 3% reflectance threshold; whiskers show the range for 2% to 4%. Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

| Dam | Year | Changed (ha) | Changed per 1,000 ha, works zone | Changed per 1,000 ha, control ring |
|---|---|---|---|---|
| Mohmand | 2024–25 | 70 | 29.7 | 2.6 |
| Mohmand | 2025–26 | 39 | 16.4 | 1.0 |
| Diamer-Bhasha | 2024–25 | 38 | 19.9 | 6.0 |
| Diamer-Bhasha | 2025–26 | 15 | 7.6 | 2.2 |

At **Mohmand**, the works zone changed at 11 to 16 times the rate of the ring around it. The changes include a hillside cut of about 19 ha opened in 2025, a borrow area that grew, a reshaped river bed below the axis, and fill near the axis. The Swat's own channel across the site was dry in every autumn image, which fits the operator's report that the river was diverted in August 2024 ([ref 12](#ref12)).

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/mohmand_patches.jpg' | relative_url }}" alt="A grid of true-colour chips of four changed patches at Mohmand in autumn 2024, 2025 and 2026. Patch A shows a vegetated hillside replaced by a bare cut in 2025.">
  <figcaption>Figure 8. Mohmand: the four largest changed patches in the same autumn week of 2024, 2025 and 2026. A: hillside cut opened in 2025. B: borrow area. C: reshaped river bed downstream. D: fill near the axis. Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

At **Diamer-Bhasha** the ratio is smaller, about 3 to 3.5 times the ring, mainly because the natural ground in the steeper gorge still shows more false change after correction. The largest patch, about 12 ha on the left bank beside the Indus at the published axis, changed between autumn 2024 and autumn 2025, and by autumn 2026 a long new shadow fell from it towards the river. That means a tall vertical face: a deep cut or a structure. *(Guess: excavation for the left abutment and foundation, which fits reporting on the start of main-dam works in 2026 ([ref 13](#ref13)).)*

### 5.4 Answer

Work went on at both dams in both years (**high confidence**). Less ground changed in the second year at both sites, but that does **not** mean work slowed (**moderate**). Once excavation is done, a dam rises in place: concrete going up changes the view from directly above very little, and a flat image shows no height.

## 6. Gwadar revisited: warships at the quay in May 2025?

In August 2025 an article citing commercial imagery said that by 10 May 2025 Gwadar's 600-metre berth was "packed with warships" ([ref 14](#ref14)). That was during the India–Pakistan fighting of May 2025, which I reconstructed from open sources in [Rebuilding Operation Sindoor]({% post_url 2026-12-06-rebuilding-operation-sindoor %}). Can free imagery check a claim like that?

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/may2025_quay.jpg' | relative_url }}" alt="Four enlarged true-colour views of the Gwadar quay face on 28 April, 5 May, 13 May and 2 June 2025. On 13 May several long grey objects line most of the quay.">
  <figcaption>Figure 9. The Gwadar quay face on 28 April, 5 May, 13 May and 2 June 2025, enlarged. Contains modified Copernicus Sentinel data 2025.</figcaption>
</figure>

Only partly. On 13 May 2025, the first clear image after the reported date, **three or four grey, ship-length objects** (about 100 to 150 m each) lined most of the quay face. On 28 April it was almost empty, and on 5 May it held one or two. A rough measure of bright objects in the water strip in front of the quay rose from 7–22% on clear April dates to 41% on 13 May, and stayed at 28–42% through 2 June. Their colour and length fit frigates *(guess)*, but at 10 m a frigate and a small cargo ship look alike, and cloud hid 6 to 12 May.

The Gwadar paper's vessel index found no large ship at the commercial wharf. A closer look at the quay face itself adds a nuance. From April 2026, objects line the whole quay on every later study date, and the yard behind it was resurfaced between April and September 2026 (**moderate**). They may be vessels alongside, or containers and equipment staged on the quay edge: 10 m pixels cannot tell which (**low**).

<figure>
  <img src="{{ '/assets/img/pakistan-from-orbit/gwadar_quay.jpg' | relative_url }}" alt="A strip of small true-colour chips of the Gwadar main quay on successive dates, with objects appearing along the quay edge from April 2026.">
  <figcaption>Figure 10. The main quay at Gwadar on each study date, November 2024 to November 2026. From April 2026, objects sit along the whole quay edge. Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

Free imagery can therefore be **consistent with** a report like the May 2025 one (**moderate** that ship-sized objects crowded the quay; **low** on what they were). It cannot **confirm** it.

## 7. Key judgments

| # | Judgment | Confidence |
|---|---|---|
| 1 | Mangla's water surface fell to 45 km² in March 2025, a seventh of its October 2025 peak; spring 2025 was the low point of the period at both reservoirs. | High |
| 2 | Both reservoirs began winter 2026–27 with less water surface than a year earlier; what that means for storage is an inference. | High (area) / Moderate (storage) |
| 3 | Both Thar mines grew by about a quarter between the 2024 and 2026 monsoons. | High |
| 4 | Earthworks for the Thar coal railway reached about 116 of 117 traced km by November 2026, from about 19 km two years earlier. | High |
| 5 | The rail formation is further along than reported overall progress, consistent with track and systems lagging the embankment. | Moderate |
| 6 | Ground was changing at both Mohmand and Diamer-Bhasha in both years, well above the false-alarm rate. | High |
| 7 | Less change in 2025–26 does not indicate slower work at either dam. | Moderate |
| 8 | Three or four ship-length objects lined the Gwadar quay on 13 May 2025; what they were cannot be determined at 10 m. | Moderate / Low |

## 8. Limitations

- **Identity.** At 10 m, a ship and a barge, a railway and a haul road, a quarry and a landslide can look the same. The imagery shows that something is there and how big it is. It rarely shows what it is.
- **Height.** Dams and buildings rising in place are almost invisible from directly above.
- **Gaps.** A clear image every few days is a lot, but cloud hid the key days in May 2025, and the monsoon hides most of July and August every year.
- **Area is not volume, and earthworks are not completion.** The numbers are exact about what they measure. Turning them into "storage" or "percent complete" is an inference.
- **No ground truth.** Nothing was checked on the ground or against higher-resolution imagery.

## 9. What I learned

The first lesson is that each target needed its own idea of "normal". Reservoir water needed a threshold for each date, because haze moves the whole scene. Desert greenness needed a threshold for each year, because a weak monsoon moves the whole desert. Mountain light needed a correction for each slope angle, because the sun moves the shadows. In every case a fixed rule produced a dramatic false result: a lake that lost 30 km² in a week, mines that tripled, mountains that changed. In every case the fix was to measure the target against its own surroundings at the same moment.

The second lesson is the value of a control. The ring of natural ground around each dam cost almost nothing to add, and it turned "the works zone changed" into "the works zone changed eleven times faster than ground that nobody touched". Without that ring, the Diamer-Bhasha result would not have been worth stating.

The third lesson concerns press claims. Free imagery rarely settles them. It can still say whether a claim is consistent with what was visible, and say exactly which days it could not see.

## 10. Next steps

- **Sentinel-1 radar** to see through monsoon cloud and to measure dam height from shadow and layover.
- **WAPDA's daily reservoir levels** to turn area into volume and to test the area series.
- **A finer DEM or stereo imagery** for the dams, to reduce the remaining terrain effect at Diamer-Bhasha.
- **Extending the railway method** to other new lines, where reported progress can be compared with visible earthworks.

## Data and code availability

Code, processed data and a findings note for each study: <https://github.com/PPonetwothree/gis_pak>, in the folders `reservoirs/`, `thar-coal/`, `dam-construction/`, `military-facilities/` and `change-detection/`. Each folder has a README that explains every step. The studies, with an interactive map, are at <https://pponetwothree.github.io/gis_pak/>. Sites are configured in `config/sites.json`, so adding a new site is mostly a matter of adding an entry.

## References

<ol class="references">
  <li id="ref1">European Space Agency. <em>Sentinel-2 User Handbook</em>. ESA, 2015. Copernicus Sentinel data 2024–2026.</li>
  <li id="ref2">Element 84 / AWS Open Data. <em>Sentinel-2 Cloud-Optimized GeoTIFFs</em> (<code>sentinel-cogs</code> bucket). <a href="https://registry.opendata.aws/sentinel-2-l2a-cogs/">https://registry.opendata.aws/sentinel-2-l2a-cogs/</a></li>
  <li id="ref3">European Space Agency / AWS Open Data. <em>Copernicus DEM GLO-30</em>. <a href="https://registry.opendata.aws/copernicus-dem/">https://registry.opendata.aws/copernicus-dem/</a></li>
  <li id="ref4">Xu, H. (2006). Modification of normalised difference water index (NDWI) to enhance open water features in remotely sensed imagery. <em>International Journal of Remote Sensing</em>, 27(14), 3025–3033.</li>
  <li id="ref5">Otsu, N. (1979). A threshold selection method from gray-level histograms. <em>IEEE Transactions on Systems, Man, and Cybernetics</em>, 9(1), 62–66.</li>
  <li id="ref6">Water and Power Development Authority (WAPDA), Pakistan. <a href="https://www.wapda.gov.pk/">https://www.wapda.gov.pk/</a>; background: <a href="https://en.wikipedia.org/wiki/Tarbela_Dam">Tarbela Dam</a> and <a href="https://en.wikipedia.org/wiki/Mangla_Dam">Mangla Dam</a>, <em>Wikipedia</em>.</li>
  <li id="ref7">Thar coalfield. <em>Wikipedia</em>. <a href="https://en.wikipedia.org/wiki/Thar_coalfield">https://en.wikipedia.org/wiki/Thar_coalfield</a>; Sindh Coal Authority, <a href="https://sca.sindh.gov.pk/thar-coalfield-blocks">Thar coalfield blocks</a>.</li>
  <li id="ref8">Global Energy Monitor. <em>Thar Block II Coal Mine</em>. <a href="https://gem.wiki/Thar_Block_II_Coal_Mine">https://gem.wiki/Thar_Block_II_Coal_Mine</a></li>
  <li id="ref9">Thar coal rail link project nears completion. <em>ProPakistani</em>, 24 July 2026. <a href="https://propakistani.pk/2026/07/24/thar-coal-rail-link-project-nears-completion/">https://propakistani.pk/2026/07/24/thar-coal-rail-link-project-nears-completion/</a></li>
  <li id="ref10">Diamer-Bhasha Dam. <em>Wikipedia</em>. <a href="https://en.wikipedia.org/wiki/Diamer-Bhasha_Dam">https://en.wikipedia.org/wiki/Diamer-Bhasha_Dam</a>; WAPDA, <a href="https://wapda.gov.pk/diamer-basha-dam/">Diamer Basha Dam</a>.</li>
  <li id="ref11">Mohmand Dam. <em>Wikipedia</em>. <a href="https://en.wikipedia.org/wiki/Mohmand_Dam">https://en.wikipedia.org/wiki/Mohmand_Dam</a>; WAPDA, <a href="https://wapda.gov.pk/?p=2097">Mohmand Dam Hydropower Project</a>.</li>
  <li id="ref12">Mohmand Dam river diversion and main dam works. <em>Business Recorder</em>. <a href="https://www.brecorder.com/news/amp/40349836">https://www.brecorder.com/news/amp/40349836</a></li>
  <li id="ref13">RCC works on main dams of Diamer-Bhasha and Dasu to commence this year. <em>The Nation</em>, 16 February 2026. <a href="https://www.nation.com.pk/16-Feb-2026/rcc-works-main-dams-diamer-bhasha-dasu-commence-year">https://www.nation.com.pk/16-Feb-2026/rcc-works-main-dams-diamer-bhasha-dasu-commence-year</a></li>
  <li id="ref14">Gwadar and Karachi under watch: satellite imagery reveals Pakistan Navy's retreat during Operation Sindoor. <em>The Defense News</em>, 18 August 2025. <a href="https://www.thedefensenews.com/Gwadar-and-Karachi-Under-Watch-Satellite-Imagery-Reveals-Pakistan-Navys-Retreat-During-Operation-Sindoor/">link</a></li>
</ol>
