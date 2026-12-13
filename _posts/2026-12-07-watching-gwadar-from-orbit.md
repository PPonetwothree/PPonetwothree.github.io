---
title: "Watching Gwadar from Orbit: What Free Satellite Imagery Can and Cannot Say About a Strategic Port"
author: Aadi Singh
date: 2026-12-07 12:00:00 +0000
tags: [geoint, remote-sensing, osint, critical-infrastructure, cpec, gwadar]
excerpt: "Two years of free 10-metre Sentinel-2 imagery over Gwadar, Pakistan's CPEC port. The port, its reclaimed land and the new international airport did not visibly change between November 2024 and November 2026. In 79 usable passes there was no large ship at the commercial wharf. Getting to those two sentences took more work on false alarms than on findings."
kicker: "GEOINT"
thumbnail: /assets/img/thumbs/watching-gwadar-from-orbit.svg
image: /assets/img/og/watching-gwadar-from-orbit.jpg
series: pakistan-from-orbit
series_part: 1
---

*Self-learning research paper on open-source geospatial intelligence (GEOINT). The code, processed data and an intelligence-style report are on [GitHub](https://github.com/PPonetwothree/gis_pak/tree/main/infrastructure-assessment), and the typeset version is available as a [PDF]({{ '/assets/pdf/gwadar_geoint_paper.pdf' | relative_url }}). It picks up the port at the end of [Borrowed Roads, Contested Sovereignty]({% post_url 2026-03-11-borrowed-roads-contested-sovereignty %}) and asks what can be seen of it from space. **Everything here comes from free imagery and published reporting. It is a training exercise, not an official assessment.***

<p class="abstract"><strong>Summary.</strong> Gwadar is the deep-water port at the southern end of the China–Pakistan Economic Corridor. This paper asks three questions of free 10-metre Sentinel-2 imagery covering November 2024 to November 2026. Did the port's infrastructure change? How busy is the port? Where are its structural weak points? Whole-area change detection over about 1,200 km² found no confirmed new construction. Every high-ranking candidate turned out on inspection to be seasonal water, vegetation, terrain shadow or a change in surface tone. The port terminal, its reclaimed land and the New Gwadar International Airport look the same at both ends of the period. A vessel index built from every archived pass kept 79 scenes after quality control. In those scenes, automated detection followed by a visual check found four vessel sightings and no ship of 100 m or more at the commercial wharf. That fits published throughput of about 8,300 containers in 2025, but resolution limits and a gap in usable imagery in March–April 2026 keep confidence low. The clearest structural finding is geographic: the port and old town reach the mainland only across an isthmus 0.93–1.05 km wide. A recurring lesson is that, at this resolution, most of the analyst's time goes into proving automated detections wrong.</p>

## 1. Why Gwadar, and why from orbit

Gwadar is a town on Pakistan's Makran coast, about 120 km from the Iranian border. Since 2013 its port has been operated by China Overseas Port Holding Company, and since 2015 it has been the flagship of the China–Pakistan Economic Corridor (CPEC). The strategic argument for it is well known: a warm-water outlet for western China, and a possible alternative to routes through the Strait of Malacca.

Public claims about Gwadar vary a lot. In 2026 alone, one analysis described the port's "missing cargo" ([Asia Times, July 2026](#ref5)), while another said its "moment has finally arrived" and reported about 11,000 containers handled in April 2026 ([Asia Times, May 2026](#ref6)). Sources also disagree about how much desalinated water the city receives and when its new airport opened ([refs 4, 7, 8](#ref4)).

Satellite imagery cannot settle every one of those questions. It does give an independent record that does not depend on anyone's press release. Since February 2017 the European Space Agency's two (now three) Sentinel-2 satellites have imaged Gwadar every two to five days, at no cost to the user. This paper asks how far that free record goes, and where it stops.

Three questions:

1. **Change.** Did the port, the airports and the roads change physically between November 2024 and November 2026?
2. **Activity.** How busy is the port, judged by ships visible in imagery?
3. **Vulnerability.** Where are the single points of failure?

## 2. Data

**Imagery.** Sentinel-2 Level-2A surface reflectance ([ref 1](#ref1)), MGRS tile 41RMH, read from the public Cloud-Optimised GeoTIFF archive on AWS ([ref 2](#ref2)). The archive needs no account or key. Cloud-Optimised GeoTIFFs let a script read just the window it needs over HTTP, so each date of the 1,200 km² study area costs about 80 MB instead of the full 110 km tile. Bands used: blue, green, red and near-infrared at 10 m; shortwave infrared (SWIR) and the scene classification layer at 20 m, resampled to 10 m.

**Study area.** 62.22–62.62°E, 25.05–25.315°N. It covers Gwadar town and port on the hammerhead peninsula, the West and East Bays, the old airport and the new international airport about 25 km to the north-east.

**Dates.** For change detection I picked the clearest scene in five months spaced about six months apart: 19 Nov 2024, 23 May 2025, 19 Nov 2025, 3 May 2026 and 14 Nov 2026. The main comparison is November to November, so the season is the same at both ends. For the vessel index I used every scene in the archive between December 2024 and November 2026: 351 entries, including some duplicate processing runs of the same pass.

**Context.** Published reporting on the airport, the port, power, water and security ([refs 3, 4–9](#ref3)). Where sources conflict, the paper says so rather than choosing one.

<figure>
  <img src="{{ '/assets/img/gwadar/overview.jpg' | relative_url }}" alt="True-colour satellite image of Gwadar on 14 November 2026 with labelled sites: the port terminal, reclaimed land and northern breakwater on the hammerhead peninsula, the isthmus chokepoint, the old airport, a roundabout, the new international airport in the north-east, and a harbour settlement on East Bay.">
  <figcaption>Figure 1. Sites located in this study, Sentinel-2 true colour, 14 November 2026. Blue: port facilities. Orange: airports. Red: chokepoint. Positions with their basis and confidence are in <code>data/sites.geojson</code>. Contains modified Copernicus Sentinel data 2026.</figcaption>
</figure>

## 3. Question 1: did the infrastructure change?

### 3.1 Method

I used change-vector analysis ([Malila, 1980](#ref10)), one of the simplest change-detection methods and easy to explain:

1. **Mask clouds and shadow** using the scene classification layer.
2. **Normalise the second date to the first.** On pixels that are land in both images, each band of the 2026 image is rescaled so that its mean and spread match the 2024 image. This removes overall differences in illumination and atmosphere.
3. **Measure change.** For each pixel, take the straight-line distance between its 2024 and 2026 values across the five bands. A large distance means the surface changed.
4. **Threshold.** Flag pixels more than three standard deviations above the mean change. Ignore open sea, because turbidity and sun glint change constantly and have nothing to do with infrastructure.
5. **Clean up.** Merge flagged pixels into areas, remove specks, and keep areas of 1 ha or more.
6. **Check land–water transitions separately** with the water index NDWI ([McFeeters, 1996](#ref11)). Sea turning into land would indicate reclamation, and land turning into water would indicate dredging.

### 3.2 What the algorithm found

The run returned 106 surface-change areas (about 296 ha) and 46 sea-to-land areas (about 241 ha). On paper that looks like a lot of construction. I checked the top 25 by eye, comparing before and after images for each. **None of them was new infrastructure.** The false positives fell into four types:

- **Seasonal water and vegetation.** November 2024 followed a wet spell. Ponds and green patches present then had dried out by November 2026.
- **Terrain shadow.** Steep hills cast dark shadows, and the water index read some of them as water. These produced the largest "sea-to-land" areas inland.
- **Sea-surface change.** Plankton and turbid water at the southern edge of the area looked like new land.
- **Surface tone.** One area looked like a newly built roundabout north of the old airport. On closer inspection the roundabout is visible in the 2024 image too. What changed was the colour of the soil around it.

<figure>
  <img src="{{ '/assets/img/gwadar/change_pitfalls.jpg' | relative_url }}" alt="Three pairs of before-and-after image chips. First: a dark hill shadow that was classified as water. Second: a green pond in 2024 that has dried out by 2026. Third: a road junction with a roundabout that is visible on both dates.">
  <figcaption>Figure 2. Three flagged "changes", none of them new infrastructure. Top: hill shadow read as water. Middle: a seasonal pond dried out. Bottom: a roundabout that was already there in 2024. Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

I then looked directly at each major site.

**Port.** The wharf, the finger pier, the container yard and the bright reclaimed land to the east look the same on both dates (Figure 3). The dredged approach channel shows as a darker band in the bay on both.

<figure>
  <img src="{{ '/assets/img/gwadar/port_compare.jpg' | relative_url }}" alt="Two satellite images of Gwadar port terminal, 19 November 2024 and 14 November 2026, side by side. The wharf, pier, yard and reclaimed land are the same on both.">
  <figcaption>Figure 3. Gwadar Port terminal, November 2024 (left) and November 2026 (right). Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

**New Gwadar International Airport.** The runway, which I measured at roughly 3.6–3.9 km on the imagery, and the taxiway, apron and terminal are all present in November 2024. Apart from minor access-road work at the north-west corner, they look the same in November 2026 (Figure 4). That fits reports that the airport opened in late 2024 or January 2025 ([ref 4](#ref4), [ref 8](#ref8)). Aircraft are too small to count at 10 m.

<figure>
  <img src="{{ '/assets/img/gwadar/ngia_compare.jpg' | relative_url }}" alt="Two satellite images of New Gwadar International Airport, November 2024 and November 2026. The long runway, apron and terminal buildings look the same.">
  <figcaption>Figure 4. New Gwadar International Airport (about 25.30°N, 62.50°E), November 2024 and November 2026. Contains modified Copernicus Sentinel data 2024–2026.</figcaption>
</figure>

### 3.3 Answer

No physical growth of the port, its reclaimed land or the new airport is visible over the two years (**moderate confidence**). Ten-metre pixels cannot show work inside the existing footprint, such as new buildings, equipment, cranes or fit-out, so this is "no change visible", not "nothing happened".

## 4. Question 2: how busy is the port?

### 4.1 Method

Ships make good targets for optical satellites. A steel hull reflects strongly in near-infrared, while deep water is almost black, so a ship stands out against the sea ([Kanjir et al., 2018](#ref12)). The obvious method is to threshold near-infrared over water and count the bright blobs. My first version did exactly that, and in the summer months it counted hundreds or even thousands of "ships" per scene.

Each fix in the final method corresponds to one failure of that first version:

| Problem | Fix |
|---|---|
| Plankton blooms and turbid water brighten whole patches of sea | Compare each pixel with its own **median** across all scenes, and with its **local surroundings** within about 200 m. A ship is a small bright spot; a bloom is a wide bright area. |
| Haze and blooms affect whole scenes | Reject any scene in which more than 0.5% of open-water pixels are bright |
| Surf and tidal edges along the shore | Ignore water within 50 m of the shoreline, except at the berths |
| Fishing boats in West Bay are not port traffic | Use East Bay only |
| One hull split into several blobs; small boats unreliable | Close small gaps; count only hulls of 60 m or more in open water and 100 m or more at the berths |
| Undetected clouds | Check every remaining detection of 100 m or more **by eye** |

### 4.2 Results

Of the 351 archive entries, 79 passes survived all the checks. Almost none came from May to September, when monsoon haze and plankton blooms are common, and none came from March or April 2026 (Figure 5).

<figure>
  <img src="{{ '/assets/img/gwadar/fig-vessel-passes.svg' | relative_url }}" alt="Bar chart of usable Sentinel-2 passes per month from December 2024 to November 2026. Most usable passes fall between October and February, with up to 12 in November 2025. May to September in both years, and March to April 2026, have almost none. Four months are marked with a verified vessel sighting: January 2025, March 2025, May 2026 and November 2026.">
  <figcaption>Figure 5. Usable passes per month and months with a verified vessel sighting. Author’s analysis.</figcaption>
</figure>

The detector flagged 20 hulls of 100 m or more. When I checked them by eye, 4 were real: three ships under way with visible wakes, and one group of small craft moored along the northern breakwater. The other 16 were 9 small clouds the cloud mask had missed, 5 lines of floating algae and 2 shoreline edges (Figure 6). **No ship of 100 m or more was seen at the commercial wharf in any of the 79 passes.**

<figure>
  <img src="{{ '/assets/img/gwadar/ship_gallery.jpg' | relative_url }}" alt="Grid of 20 false-colour image chips of automated ship detections. Four, outlined in green, are real vessels, three with visible wakes and one group moored along a breakwater. The rest are puffy clouds, thin red streaks of floating algae and pieces of shoreline.">
  <figcaption>Figure 6. All 20 large-hull detections, checked by eye. False colour (near-infrared shown red). Green frames mark the 4 real vessels. Contains modified Copernicus Sentinel data 2025–2026.</figcaption>
</figure>

### 4.3 Answer, and why confidence is low

The imagery fits a port with very little large-ship traffic (**low confidence**). Published figures point the same way: about 8,300 containers in the whole of 2025 ([ref 5](#ref5)), which is a handful of small feeder calls a month. Three things keep confidence low:

- **Ships at the quay can blend into it.** At 10 m, a hull moored against a quay can merge with the quay's own bright pixels. I checked several scenes by eye and found no ship alongside, but the automated measure is weaker at the berths than in open water.
- **The record has gaps.** The quality checks that remove false ships also remove most of the monsoon season. The reported jump to about 11,000 containers in April 2026 ([ref 6](#ref6)) falls in a two-month window with no usable passes, so this study can neither confirm nor contradict it.
- **A snapshot is not a census.** Each pass is one instant around 10:30 local time. A ship that calls for a few hours between passes is never seen.

## 5. Question 3: where are the weak points?

Gwadar's old town and port sit on a hammerhead peninsula joined to the mainland by a sandy neck. I measured the neck on the water mask: it is **0.93–1.05 km wide over about 2 km**, between 25.124° and 25.140°N (Figure 7). The Eastbay Expressway runs along its eastern shore ([ref 3](#ref3)), and the town's main streets fill the rest. There is no second land route.

<figure>
  <img src="{{ '/assets/img/gwadar/isthmus.jpg' | relative_url }}" alt="Satellite image of the narrow isthmus joining Gwadar town to the mainland, with two red arrows marking a width of about one kilometre between West Bay and East Bay. The port terminal is visible at the bottom.">
  <figcaption>Figure 7. The isthmus, measured shore to shore on the water mask, 14 November 2026. Contains modified Copernicus Sentinel data 2026.</figcaption>
</figure>

This makes the port depend on a single corridor. A security incident, a protest blockade or a storm surge on the neck would cut road movement between the port and the Makran Coastal Highway. The area has been attacked before: armed militants assaulted the Gwadar Port Authority complex in March 2024 ([ref 9](#ref9)). Published reporting points to two further dependencies that imagery cannot show. The city is not connected to Pakistan's national grid and imports electricity from Iran. Its drinking water comes from desalination, with reported plant capacities that conflict, from 1.2 to 8 million gallons a day ([ref 5](#ref5), [ref 6](#ref6), [ref 7](#ref7)).

The finding that all land access crosses one narrow isthmus rests on geography alone, and I hold it with **high confidence**. A proper network analysis, testing alternative routes and travel times, would need the OpenStreetMap road graph, which this study could not reach.

## 6. Key judgments

| # | Judgment | Confidence |
|---|---|---|
| 1 | The footprint of the port and its reclaimed land did not grow visibly between November 2024 and November 2026. | Moderate |
| 2 | Large-ship activity at the commercial wharf was low. | Low |
| 3 | New Gwadar International Airport was complete by November 2024 and has not been expanded since. | High |
| 4 | All land access to the port and old town crosses a single isthmus about 1 km wide. | High |

## 7. Limitations

- **Resolution.** At 10 m, buildings, cranes, aircraft, vehicles and boats under about 20 m are invisible or unreliable. "No visible change" is weaker evidence than "no change".
- **Seasonal gaps.** Usable optical imagery is concentrated between October and February. Radar imagery, which sees through haze and cloud, would fill those gaps.
- **Thresholds were tuned on the same data.** The detection thresholds were adjusted by looking at these scenes. They have not been tested on another port or validated against ship-tracking (AIS) data.
- **One analyst.** Every visual check was done by one person, with no second reviewer.
- **Reporting conflicts.** Throughput, desalination capacity and the airport's opening date differ between sources. The paper reports the ranges and does not choose between them.

## 8. What I learned

The finished maps hide where the time went. Most of it went into proving the computer wrong. The change detector "found" more than 500 ha of change and none of it was construction. The ship detector "found" thousands of ships, then twenty, of which four were real. At free resolution, an automated detection is a question for the analyst, not an answer. A method is only as good as the checks that catch its false positives, and the honest way to report it is to show those checks rather than just the final count.

The second lesson concerns absence. "No ship at the wharf in 79 passes" sounds strong. It becomes much weaker once you list what the sensor can miss and when it was not looking. Writing that list is what turns a hunch into a judgment with a stated confidence.

## 9. Next steps

- **Sentinel-1 radar** to count ships through haze and cloud, filling the monsoon and March–April 2026 gaps.
- **AIS ship-tracking data** to test the imagery-based vessel index directly.
- **The OpenStreetMap road network** for a route and single-point-of-failure analysis.
- **GDELT or ACLED event data** for a mapped layer of security incidents.
- **Sub-metre commercial imagery** of the wharf at a few key dates, to check the berth findings.

## Data and code availability

Code, processed data and the intelligence-style report: <https://github.com/PPonetwothree/gis_pak/tree/main/infrastructure-assessment>. The pipeline reruns from scratch with no account or API key: `find_scenes.py`, `download_aoi.py`, `change_detection.py`, `vessel_count.py`, `make_figures.py`. Downloaded imagery is not committed; the scripts fetch it again. Analyst labels for every large-hull detection are in `data/processed/vessels_verified.csv`.

## References

<ol class="references">
  <li id="ref1">European Space Agency. <em>Sentinel-2 User Handbook</em>. ESA, 2015. Copernicus Sentinel data 2024–2026.</li>
  <li id="ref2">Element 84 / AWS Open Data. <em>Sentinel-2 Cloud-Optimized GeoTIFFs</em> (<code>sentinel-cogs</code> bucket). <a href="https://registry.opendata.aws/sentinel-2-l2a-cogs/">https://registry.opendata.aws/sentinel-2-l2a-cogs/</a></li>
  <li id="ref3">Gwadar Eastbay Expressway. <em>Wikipedia</em>. <a href="https://en.wikipedia.org/wiki/Gwadar_Eastbay_Expressway">https://en.wikipedia.org/wiki/Gwadar_Eastbay_Expressway</a></li>
  <li id="ref4">New Gwadar International Airport. <em>Wikipedia</em>. <a href="https://en.wikipedia.org/wiki/New_Gwadar_International_Airport">https://en.wikipedia.org/wiki/New_Gwadar_International_Airport</a></li>
  <li id="ref5">Gwadar's missing cargo and fast-closing window. <em>Asia Times</em>, July 2026. <a href="https://asiatimes.com/2026/07/gwadars-missing-cargo-and-fast-closing-window/">https://asiatimes.com/2026/07/gwadars-missing-cargo-and-fast-closing-window/</a></li>
  <li id="ref6">Gwadar's moment has finally arrived in Pakistan. <em>Asia Times</em>, May 2026. <a href="https://asiatimes.com/2026/05/gwadars-moment-has-finally-arrived-in-pakistan/">https://asiatimes.com/2026/05/gwadars-moment-has-finally-arrived-in-pakistan/</a></li>
  <li id="ref7">Gwadar CPEC projects: airport, water and port status. <em>Pakera</em>. <a href="https://pakera.pk/check-gwadar-cpec-projects-airport-water-port-status-pakistan/">https://pakera.pk/check-gwadar-cpec-projects-airport-water-port-status-pakistan/</a></li>
  <li id="ref8">New Gwadar International Airport: another China-built white elephant? <em>RSIS Commentary</em>, S. Rajaratnam School of International Studies, February 2025. <a href="https://rsis.edu.sg/rsis-publication/rsis/new-gwadar-international-airport-another-china-built-white-elephant/">https://rsis.edu.sg/rsis-publication/rsis/new-gwadar-international-airport-another-china-built-white-elephant/</a></li>
  <li id="ref9">2024 Gwadar attack. <em>Wikipedia</em>. <a href="https://en.wikipedia.org/wiki/2024_Gwadar_attack">https://en.wikipedia.org/wiki/2024_Gwadar_attack</a></li>
  <li id="ref10">Malila, W. A. (1980). Change vector analysis: an approach for detecting forest changes with Landsat. <em>Proceedings of the Symposium on Machine Processing of Remotely Sensed Data</em>, 326–335. Purdue University.</li>
  <li id="ref11">McFeeters, S. K. (1996). The use of the Normalized Difference Water Index (NDWI) in the delineation of open water features. <em>International Journal of Remote Sensing</em>, 17(7), 1425–1432.</li>
  <li id="ref12">Kanjir, U., Greidanus, H., &amp; Oštir, K. (2018). Vessel detection and classification from spaceborne optical images: a literature survey. <em>Remote Sensing of Environment</em>, 207, 1–26.</li>
</ol>
