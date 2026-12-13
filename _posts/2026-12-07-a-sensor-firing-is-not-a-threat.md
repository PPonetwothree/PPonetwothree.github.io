---
title: "A Sensor Firing Is Not a Threat: Building VIPER, a Simulated Infrastructure-Protection Console"
author: Aadi Singh
date: 2026-12-07 00:00:00 +0000
tags: [critical-infrastructure, sensor-fusion, simulation, human-in-the-loop, viper]
excerpt: "Perimeter sensors fire all the time, and almost never because of an intruder. VIPER is a simulated command-and-control console that fuses sensors with transparent rules, keeps every response decision with a human, and shows its working. In three simulated hours of ordinary activity it raised 14 high-severity alerts, and four of them had no intruder behind them."
kicker: "Infrastructure"
thumbnail: /assets/img/thumbs/a-sensor-firing-is-not-a-threat.svg
image: /assets/img/og/a-sensor-firing-is-not-a-threat.jpg
---

*Project note on VIPER (Vigilant Infrastructure Protection & Emergency Response), an engineering demonstrator built with Python (FastAPI) and plain JavaScript. The code, documentation and test suite are on [GitHub](https://github.com/PPonetwothree/viperconcept). **Everything in it is simulated**: no hardware is connected, no real facility is modelled, and nothing has been tested in the field. Device specifications come from manufacturers' datasheets or are marked as estimates; all prices are estimates. Every number below comes from the simulator, run on a laptop.*

<p class="abstract"><strong>Summary.</strong> Airports, substations and fuel depots are ringed with sensors: thermal and optical cameras, fence-vibration detectors, radar, door contacts, smoke and leak detectors. Most of the time those sensors fire because of a fox, a gust of wind or a guard on patrol. VIPER is a simulated command-and-control console built around one idea: <em>a sensor firing is evidence, not a threat</em>. It correlates observations from independent sensor types within a 6-second window, combines them into an evidence score, classifies the result with a small set of written rules, and records which rules fired and why. It is a deterministic rule engine, not a machine-learning model, and it never dispatches a response on its own: an operator must verify the incident and explicitly authorise any action. In a simulated intrusion the alert escalated from medium to critical as thermal, optical and fence observations arrived. In three simulated hours of ordinary activity at the airport site, 5,261 observations produced 371 routine records, 72 low or medium alerts and 14 high-severity alerts. Ten of those 14 had an unauthorised person in the zone; four did not. The engine passes 8 scenario tests and 47 automated tests, and it runs either on a local server or entirely inside a web browser.</p>

## 1. The problem

Physical security systems have a nuisance-alarm problem. A fence-vibration sensor cannot tell a person climbing from a branch in the wind. A motion detector cannot tell a person from a dog. A thermal camera sees warm bodies, and it does not know who is authorised to be there. Each sensor on its own is honest but ambiguous.

The cost of that ambiguity falls on the operator. If every activation becomes an alarm, the console fills with noise, and people learn to dismiss alerts quickly. That habit is exactly what makes the rare real alert dangerous.

VIPER asks a narrower question than "can software detect intruders?". It asks: *can a console separate routine activity from incidents worth a human's attention, explain every decision it makes, and leave every response in human hands?* To answer that without a real facility, everything around the decision logic had to be simulated: the site, the sensors, the network and the people moving through it.

## 2. What VIPER is

<figure>
  <img src="{{ '/assets/img/viper/fig1-pipeline.svg' | relative_url }}" alt="Diagram of six boxes in a row: sensors, edge nodes, network, fusion rules, incident and operator. The first five are labelled automatic; the operator box is labelled human only. A dashed return arrow from the operator to the fusion stage notes that every action passes through the lifecycle state machine.">
  <figcaption>Figure 1. The path of one observation through VIPER. Author’s design.</figcaption>
</figure>

VIPER models three generic sites: an airport perimeter, an electrical substation and a fuel depot. Each has six zones and 31 to 33 simulated sensors. The layouts are conceptual on purpose; they show engineering relationships, not the security arrangements of any real place.

The sensors report to simulated **edge computers** (modelled on NVIDIA Jetson, Raspberry Pi 5 and ESP32 boards). In a real deployment these would run object detection on video and send only short *observations* upstream ("thermal camera TH-01 sees a 9.5 °C warm object in zone A"), never the video itself. In VIPER the detector is simulated, and it is deliberately imperfect: object labels are wrong 5–25% of the time, depending on the sensor. Observations then cross a simulated network (fibre, LTE, Wi-Fi, LoRaWAN) with modelled latency, clock drift and outages, before reaching the **fusion engine**.

Around that core sit the parts an engineer would need to judge whether the design is buildable: a catalogue of 32 real device profiles, each specification tagged as datasheet (DS) or estimate (EST); seven interactive wiring, power and network schematics; and a bill of materials. The bill of materials estimates the hardware for one site at about ₹15.6 lakh, with a plausible range of ₹8.2–23 lakh, before installation, cabling and civil works. Those prices are rough market estimates, not quotations.

## 3. Fusion without the word "AI"

The fusion engine is a short list of written rules. That was a deliberate choice. A trained model needs labelled field data, and this project has none; any model trained on the simulator would just learn the simulator. Written rules can be read, argued with and audited, and every incident in VIPER carries the exact list of rules that produced it.

Each observation goes through four stages:

- **Validate (V).** Is the sensor known and healthy, is the value physically plausible, and is the timestamp not in the future?
- **Time-align (T).** Edge-node clocks drift. VIPER estimates each node's offset from its heartbeats and corrects observation times; in the intrusion below, corrections reached 172 ms.
- **Correlate (K).** Observations from the same zone within **6 seconds** are grouped. Later observations within 45 seconds update the open incident instead of creating a new one.
- **Classify (R).** Rules R1–R7 decide what the group means. For example, R1 suppresses movement where access control shows authorised staff; R2 downgrades the group to wildlife if the cameras' labels mostly say "animal"; R3 treats fence-only vibration in high wind as weather; R6 raises a potential perimeter anomaly only when at least two independent sensor types agree and one of them is a perimeter sensor.

The groups are scored with an **evidence score**, a noisy-OR over *independent* sensor types:

> E = 1 − Π (1 − wᵢ · qᵢ)

Here *wᵢ* is a reliability weight for each sensor type (for example 0.60 for thermal, 0.55 for optical, 0.45 for fence vibration and 0.30 for a PIR motion detector) and *qᵢ* is the observation's quality. Two cameras of the same type count once, because they are not independent evidence. The noisy-OR is a standard way to combine independent causes ([Pearl, 1988](#ref1)).

The weights are illustrative. They would have to be calibrated against real alarm logs in a pilot. And the score is **not** the probability that a real intruder is present. That probability also depends on how often real intrusions happen at the site, a base rate the simulator cannot know. The interface says so wherever the score appears.

## 4. One intrusion, step by step

<figure>
  <img src="{{ '/assets/img/viper/fig2-intrusion.svg' | relative_url }}" alt="Step chart of evidence score over 100 seconds. A medium alert at 0.38 appears 6.8 seconds after a thermal detection, rises to 0.45 when an optical camera joins at about 58 seconds, and jumps to 0.66 and critical severity at 81 seconds after a 1.25 g fence-vibration reading. Observation ticks along the bottom show thermal, camera and fence detections.">
  <figcaption>Figure 2. A simulated person approaches zone A, climbs the fence and enters. Author’s analysis.</figcaption>
</figure>

Figure 2 follows a single injected intrusion at the airport site. A thermal camera picks up a warm object less than a second after the simulated person appears. The engine then waits out the 6-second correlation window to see whether anything corroborates it. Nothing does, so at 6.8 seconds it raises a **medium** alert for *unverified movement*: one sensor type, nobody authorised in the zone.

At about 58 seconds an optical camera adds a motion detection, and the score rises to 0.45. The alert stays medium, because nothing yet involves the perimeter. At 75 seconds the fence sensor records 1.25 g of vibration, above the 0.8 g level consistent with climbing or cutting. The merged incident is re-evaluated, and at 81 seconds it becomes a **critical** *potential perimeter anomaly*.

The detail I find most useful is that the incident is critical with an evidence score of only 0.66. **Severity and score are separate.** Severity comes from rules about *what kind* of evidence is present (a breach-level fence reading plus two other sensor types), while the score only measures how much independent evidence has accumulated. A single number that tried to do both would hide that distinction from the operator.

The same injected intrusion was run with 12 different random seeds. It ended critical in 10 of them and high in 2, where only two sensor types (fence with thermal, or fence with optical) caught the climber. The evidence score never exceeded 0.66.

Most of the time to first alert is the correlation window, by design. In this run the simulated edge processing took 32 ms, the network 1.7 ms and the fusion rules 0.08 ms; the 6 seconds of waiting is the price of not alerting on every single-sensor blip.

## 5. Three hours of ordinary activity

An intrusion that the engine catches is the easy half of the test. The harder half is what the console shows when nothing much is happening.

<figure>
  <img src="{{ '/assets/img/viper/fig3-background.svg' | relative_url }}" alt="Horizontal bar chart of records from three simulated hours: 371 normal-activity records, 54 low environmental disturbances, 18 medium unverified movements and 14 high potential perimeter anomalies. Below, a segmented bar splits the 14 high alerts into 10 with an unauthorised person in the zone, 2 with an animal, 1 with an authorised vehicle and 1 with an empty zone.">
  <figcaption>Figure 3. Records produced by three simulated hours at the airport site, with no injected attack. Author’s analysis.</figcaption>
</figure>

For Figure 3 the airport site ran for three simulated hours with its normal background: patrols, authorised vehicles, and about one random event a minute, of which 55% were animals, 30% wind gusts and 15% unauthorised people loitering near the fence. The simulator produced 5,261 observations.

**Table 1: What 5,261 observations became**

| Record | Severity | Count | What the operator sees |
|---|---|---|---|
| Normal activity | info | 371 | Logged and closed automatically |
| Environmental disturbance | low | 54 | Wildlife or wind; no action expected |
| Unverified movement | medium | 18 | One sensor type, nobody authorised |
| Potential perimeter anomaly | high | 14 | Needs verification |

*Records counted by their final state, after all merged updates.*

Most of the work is done by the routine rules. The 371 normal-activity records are patrols and authorised vehicles that tripped sensors; they are logged, so the record is complete, but nobody is asked to act on them. Wind and wildlife became 54 low-severity records instead of perimeter alarms.

The 14 high-severity alerts were then checked against the simulator's ground truth, which knows exactly what was in each zone. **Ten had an unauthorised person in the zone**, so they were correct alerts. Four did not. In two, an animal at the fence was first classified as wildlife, but when later fence vibration was merged into the same incident, the re-evaluation counted three sensor types and escalated it. One coincided with an authorised vehicle, and in one the zone was empty at the moment of escalation, most likely because the person had already moved on. This ground-truth check is approximate: it looks at who was in the zone at the moment of escalation, not at which object caused each observation.

So, on this simulated site, roughly two in seven high alerts were false. That is not a performance claim about real sites, where the mix of animals, weather and people is unknown. It is a pointer to a specific weakness. When a merged update arrives, the engine re-counts sensor types, but it does not give enough weight to an earlier, well-supported "animal" label. That is the first rule I would change, and the rule trace on each incident made it easy to find.

## 6. Keeping humans in charge

Detection is automatic; response is not. Every incident moves through a fixed lifecycle:

> detected → classified → alerted → **acknowledged → verified → response authorised → resolved → closed**

The steps in bold need a named operator, and the order is enforced. An operator cannot authorise a response to an incident nobody has verified as genuine. Even after verification, the response request is refused unless the operator ticks an explicit authorisation box and chooses a response category (security team, infrastructure operations, maintenance, emergency services or escalation). The server rejects out-of-order actions with an error, rather than relying on the interface to hide buttons.

An operator can also close an incident as a false positive or as verified but benign, and those decisions are recorded with a timestamp and a name. Every incident can be exported as a report showing the timing of each stage, the contributing observations, the rules that fired, and who decided what.

## 7. Clocks, faults and the boring parts

A good share of the engineering went into problems that are invisible when they work:

- **Two clocks.** Every stored timestamp is wall-clock UTC with millisecond precision. A separate simulation clock (T+) tracks world time, because the simulation can run at 2× or 5×.
- **Faults are incidents too.** A failed camera is reported by its edge node within 2 seconds and its data is excluded from fusion. A silent edge node is declared lost after missing heartbeats for 7 seconds, its observations are buffered locally and delivered late, and the late observations are flagged.
- **Power.** On a simulated mains failure, an uninterruptible power supply carries the edge nodes. VIPER raises a power incident, and records the restoration on the same incident.

Eight scenarios test these behaviours end to end: normal operation, an intrusion, wind and wildlife, a sensor fault, a network outage, a power cut, three simultaneous incidents, and the full human-in-the-loop workflow. They run on a virtual clock, so several simulated minutes take under a second; all eight pass, as do the project's 47 automated tests. Writing the scenarios caught real bugs. One example: observations were first assigned to the zone where the *camera* was mounted rather than the zone where the object actually was, so evidence about one zone could land in its neighbour.

## 8. Running it without a server

VIPER was built as a Python server with a browser dashboard. To share it as a static website, the same Python code now also runs *inside the visitor's browser* using [Pyodide](#ref2), a version of Python compiled to WebAssembly. When the page cannot find a VIPER server, it downloads Pyodide (about 10 MB on the first visit), loads the unchanged simulation, fusion and lifecycle modules, and runs them in the tab. The same eight scenarios pass there too.

The trade-offs are what you would expect. Each visitor gets a separate simulation, history is lost when the tab reloads, and the simulation runs only while the tab is open. For a demonstrator, those are acceptable.

## 9. Limitations

- **Everything is simulated.** The physics is simple (no occlusion, and no weather effects on imaging), and the edge detectors' error rates are assumptions. Results on real sensors would differ.
- **The weights are illustrative.** The per-sensor reliability weights and thresholds (6 s window, 0.8 g breach level, 8 m/s wind) are reasonable starting points, not calibrated values.
- **The false-alarm figure is one site, three hours, three seeds.** It depends heavily on the simulated mix of animals, wind and people, and on an approximate ground-truth check.
- **One operator, no authentication.** VIPER has no login, roles or audit sign-off. It is a single-user demonstrator and should only be run locally or as a public demo with no real data.
- **No hardware.** The code has an interface for real sensor adapters, but no hardware integration has been built or tested.

## 10. Conclusion

The useful output of a security console is not "how many sensors fired" but "which few things need a person to look at them now, and why". VIPER tries to make that second question answerable: it separates the score from the severity, writes down every rule it applies, and refuses to act without a human decision. Building it in simulation made the weak spots visible quickly. The three-hour run found a specific rule that lets wildlife escalate, which is exactly the kind of finding a transparent design is supposed to produce.

## References

<ol class="references">
  <li id="ref1">Pearl, J. (1988). <em>Probabilistic Reasoning in Intelligent Systems: Networks of Plausible Inference</em>. Morgan Kaufmann. (Noisy-OR model of independent causes.)</li>
  <li id="ref2">Pyodide project. <em>Pyodide: Python with the scientific stack, compiled to WebAssembly</em>. <a href="https://pyodide.org">https://pyodide.org</a></li>
</ol>
