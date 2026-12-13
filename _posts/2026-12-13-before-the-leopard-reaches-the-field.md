---
title: "Before the Leopard Reaches the Field: Designing a Village Early Warning System"
author: Aadi Singh
tags: [human-wildlife-conflict, computer-vision, edge-ai, early-warning, leopards]
excerpt: "Villages on forest edges learn about leopards too late, by word of mouth. This is a design and feasibility note for an early warning system: infrared cameras, a YOLO detector on an edge computer, and WhatsApp and SMS alerts that keep escalating until a person answers. The verdict is that a 3–5 camera pilot is feasible for about ₹2.7–4.6 lakh, and that the hard parts are night-time accuracy, power, and people."
kicker: "Field tech"
thumbnail: /assets/img/thumbs/before-the-leopard-reaches-the-field.svg
image: /assets/img/og/before-the-leopard-reaches-the-field.jpg
---

*Design note. This is a proposed system and a desk-based feasibility assessment. **No hardware has been built or tested in the field.** Feasibility scores are my own judgements; every price is an indicative retail range checked in December 2026, not a quotation.*

<p class="abstract"><strong>Summary.</strong> In villages along forest boundaries, leopards turn up in fields, grazing land and village paths, mostly at dawn, dusk and night. Warnings travel by phone call and word of mouth, so they arrive late and patchily. The proposed system puts weatherproof infrared cameras on known movement corridors, runs a YOLO object detector on an edge computer beside them, and confirms a leopard only after it appears across several consecutive frames. Confirmed sightings are logged locally, sent over 4G when the signal allows, and turned into WhatsApp and SMS alerts for the affected zone. If nobody acknowledges within 2 minutes, a reminder goes out; after 5 minutes the alert escalates to secondary contacts and the Forest Department. My assessment scores the design 3.4 out of 5 for a 3–5 camera pilot. Edge computing and message delivery are close to off the shelf. Night-time detection accuracy, solar power through the monsoon, and whether a person answers an alert at 2 a.m. are the questions only a field pilot can settle.</p>

## 1. The problem

Leopards adapt well to farmland. They follow crop edges and stream beds, take dogs and goats, and are rarely seen until they are close. When someone does see one, the warning depends on who they call and who those people call next. By the time the next hamlet hears, the animal may have moved on, or someone may already have walked into it.

What villagers lack is not information about leopards in general but a fast, specific message: *a leopard was seen at this field, at this time, so stay away from there now.* The Forest Department, for its part, needs a reliable record of where and when sightings happen, rather than reports reconstructed after the fact.

The system described here does one thing: detect, log and notify. It never tries to chase, deter or capture an animal. All field action stays with the Forest Department.

## 2. How the system works

<figure>
  <img src="{{ '/assets/img/leopard-ews/fig1-schematic.svg' | relative_url }}" alt="Architecture diagram in five columns. Field site: three infrared cameras and a solar and battery supply. Edge node: preprocess frames, YOLO detection, track across frames, then a confidence gate. Confirmed detections go to a local event log, then over a 4G or Wi-Fi link to a cloud database, which triggers an alert engine. The alert engine sends WhatsApp and SMS alerts to the village safety group, village representatives and the Forest Department, who send acknowledgements back. Ambiguous detections go by a dashed line to a monitoring verifier, who approves or rejects them. A GIS dashboard reads from the database, and a LoRa gateway is shown dashed as a later addition.">
  <figcaption>Figure 1. System architecture. Dashed lines are human steps or later additions. Author’s design.</figcaption>
</figure>

**Field.** Weatherproof IP cameras with infrared night vision watch corridors, field edges and grazing land. Each has an ID and a GPS position. Power comes from solar panels and batteries, with grid backup where it exists.

**Edge node.** An NVIDIA Jetson Orin Nano (or a Raspberry Pi 5 with an AI accelerator) sits near the cameras. It drops blurred or blocked frames, runs a YOLO model that labels leopards, people, cattle, dogs and other animals, and tracks each object across frames. A detection becomes a *confirmed* sighting only if it clears a confidence threshold and persists for several consecutive frames; that rules out most shadows, swaying leaves and passing dogs. Anything ambiguous goes to a named person for a quick visual check instead of straight to the village.

Detection happens on the edge, not in the cloud. That matters because 4G is weakest exactly where the cameras go. A confirmed sighting is logged locally with its clip, time and camera, and waits there until the link returns.

**Cloud.** A central database stores every event. An alert engine decides who to warn from the camera's zone rather than from the model's confidence alone: a leopard near houses is critical, one at a forest boundary with no people about is logged for monitoring staff. A GIS dashboard shows camera positions, sighting history, heatmaps and recurring corridors.

**People.** Alerts carry the photo, place, time and plain safety advice: avoid the area, keep children and livestock away, do not approach or photograph the animal.

## 3. Escalation

<figure>
  <img src="{{ '/assets/img/leopard-ews/fig2-escalation.svg' | relative_url }}" alt="Timeline with five points. 0 minutes: alert to the safety group, representatives and Forest Department. 2 minutes: reminder to the primary village representative. 5 minutes: escalate to secondary contacts and Forest staff. Ongoing: new sightings join the same incident. Closure: an authorised person closes the incident and everyone is told.">
  <figcaption>Figure 2. Escalation after a confirmed detection. Author’s design.</figcaption>
</figure>

The system tracks two separate things for every event: what the detector concluded (detected, verified, rejected) and what happened to the alert (sent, acknowledged, escalated, authority notified, closed). Keeping them apart stops a high confidence score from being mistaken for a confirmed danger, and stops a delivered message from being mistaken for a response. Acknowledging means "I received this", nothing more. Only an authorised verifier or the Forest Department can close an incident.

## 4. Is it feasible?

<figure>
  <img src="{{ '/assets/img/leopard-ews/fig3-feasibility.svg' | relative_url }}" alt="Horizontal bar chart of feasibility scores from 1 to 5. Edge computing 4.5, alert delivery 4, cost 4, detection model 3, power 3, connectivity 3, permissions and data 3, community and operations 2.5, shown in red.">
  <figcaption>Figure 3. Feasibility by area, scored by the author from the specification and current off-the-shelf options. Overall 3.4 out of 5.</figcaption>
</figure>

- **Edge computing (4.5).** A Jetson Orin Nano runs a small YOLO model in real time on a few streams. One node can serve 2 or 3 nearby cameras.
- **Alert delivery (4).** WhatsApp Business Platform and SMS gateways are mature and cheap per message. In India, bulk SMS needs sender and template registration on the DLT system, and WhatsApp needs approved message templates. Both take time and should start early.
- **Cost (4).** See section 5.
- **Detection model (3).** Fine-tuning YOLO is well established, including on thermal imagery (I tried it for finding people in [drone footage]({{ '/2026/12/finding-people-in-the-heat/' | relative_url }})). Leopards at night are harder: infrared images are grey, the animal is often half hidden, and real sightings are rare, so there is little local training data. The pilot's first months should record footage silently, with no public alerts, to build that data.
- **Power (3).** The edge node draws roughly 7–25 W. Surviving a run of cloudy monsoon days needs a 200–300 W panel and a large battery, or inference triggered only when motion is detected.
- **Connectivity (3).** Forest edges have weak 4G. Local detection, store-and-forward, SMS fallback and later a LoRa gateway cover most of the gap.
- **Permissions and data (3).** The project needs a Forest Department partner, consent to put poles on private land, and a policy for images of villagers, whom the cameras will inevitably capture too.
- **Community and operations (2.5).** This is the weakest link. An alert helps only if someone acts on it at night, and a handful of false alarms can teach a village to ignore the system. It needs named night-time verifiers, drills, and public alerts switched on only once false alarms are rare.

## 5. What a pilot costs

<figure>
  <img src="{{ '/assets/img/leopard-ews/fig4-cost.svg' | relative_url }}" alt="Bar chart of indicative pilot costs in thousands of rupees, each a low to high range: 5 infrared IP cameras 30 to 60; 2 edge AI nodes 80 to 120; 2 solar and battery sets 70 to 110; enclosures, poles, mounting and cabling 60 to 100; 2 4G routers and SIMs 8 to 15; 6 months of data, cloud and messaging 25 to 50. Total 2.7 to 4.6 lakh rupees.">
  <figcaption>Figure 4. Indicative cost of a five-camera pilot with two shared edge nodes. Estimates, not quotations.</figcaption>
</figure>

The edge computer is the largest and least certain line: NVIDIA raised Jetson prices by up to 101% in July 2026 [[1]](#ref1). A Raspberry Pi 5 with an AI accelerator could roughly halve that line at lower frame rates. Consumer 4G solar cameras are widely sold in India [[2]](#ref2), but they run their own cloud apps, so the pilot needs plain IP cameras whose stream the edge node can read. The figures leave out team time and installation labour.

## 6. Risks

<figure>
  <img src="{{ '/assets/img/leopard-ews/fig5-risks.svg' | relative_url }}" alt="Three by three risk matrix of likelihood against impact. High likelihood and high impact: missed leopard at night. Medium likelihood, high impact: no acknowledgement at night, monsoon power shortfall. High likelihood, medium impact: 4G dropouts. Medium likelihood, medium impact: false-alarm fatigue, theft or vandalism. Low likelihood, medium impact: weather or animal damage, privacy complaint.">
  <figcaption>Figure 5. Risk matrix, author’s judgement before any field data.</figcaption>
</figure>

The three risks in the red corner are all about the moments the system exists for: a leopard at night that the model misses, an alert at night that nobody answers, and a node that has gone dark after a week of monsoon cloud.

## 7. What would make it go or stop

A pilot of 3–5 cameras in one village should only start sending alerts to the whole village once it passes four checks:

1. **Accuracy.** Night-time recall that the Forest Department accepts, and a false-alarm rate villagers will tolerate (for example, under one a week).
2. **Power.** Each node keeps running through 3 cloudy days.
3. **People.** In drills, a representative acknowledges within 5 minutes at night at least 9 times in 10.
4. **Delivery.** An alert reaches phones within 60 seconds of detection in 95% of tests, including during 4G dropouts.

Before that, alerts go only to the project team, then to village representatives and the Forest Department.

## 8. Limitations

- **Nothing is built yet.** Every number above is an estimate or a judgement, and the feasibility scores are mine.
- **No local data.** I have not measured how well any model detects leopards on these cameras at night; that is the pilot's first job.
- **Open decisions.** The pilot village, the Forest Department partner, who verifies ambiguous detections at night, and Jetson versus Raspberry Pi are all still open.

## 9. Conclusion

The parts of this system that sound hardest, running AI at the edge and sending messages to phones, are the easiest to buy. The parts that sound mundane, keeping a box powered in the monsoon and getting someone to answer at 2 a.m., are where it will succeed or fail. A small, silent pilot is the cheapest way to find out.

## References

<ol class="references">
  <li id="ref1">CNX Software (22 July 2026). <em>NVIDIA increases the price of Jetson modules and devkits by up to 101%</em>. <a href="https://cnx-software.com/2026/07/22/nvidia-increases-the-price-of-jetson-modules-and-devkits-by-up-to-101">cnx-software.com</a></li>
  <li id="ref2">Example retail listing: CP PLUS CP-Z44R 4MP 4G solar pan-tilt camera, Flipkart. <a href="https://www.flipkart.com/cp-plus-cp-z44r-4mp-4g-solar-panel-18000mah-battary-pan-tilt-zoom-water-proof-security-camera/p/itmdd08280b21ca2">flipkart.com</a></li>
</ol>
