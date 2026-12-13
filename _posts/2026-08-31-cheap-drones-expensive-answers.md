---
title: "Cheap Drones, Expensive Answers: The Cost Asymmetry in Counter-Drone Defence"
author: Aadi Singh
tags: [c-uas, drones, air-defence, defence-economics, india]
excerpt: "A $4 million missile against a $50,000 drone looks like a losing trade. It is, but not only for the reason usually given. Why cost-exchange ratios mislead, what really constrains air defence, and how to build a layered defence that can last."
kicker: "Defence"
thumbnail: /assets/img/thumbs/cheap-drones-expensive-answers.svg
image: /assets/img/og/cheap-drones-expensive-answers.jpg
---

*An analysis of the economics of defeating one-way attack drones: what each layer of defence costs per kill, why the headline cost-exchange ratio is the wrong measure, and what a sustainable counter-drone posture looks like. For the technologies themselves, see [The Future of C-UAS Technology]({{ '/2026/11/the-future-of-c-uas-technology/' | relative_url }}).*

<p class="abstract"><strong>Summary.</strong> One-way attack drones such as the Shahed-136 cost tens of thousands of dollars; the missiles often used to shoot them down cost millions. The resulting cost-exchange ratio of 50:1 or more has become a shorthand for why drones are "winning". This essay argues that the ratio is real but misleading. It ignores the value of what is being defended, and it hides the tighter constraint: production. In 2025 Lockheed Martin delivered 620 PAC-3 MSE interceptors, while Ukrainian intelligence estimated Russia was building around 2,700 Geran-2 drones a month. No defender can buy or build its way out of that gap with missiles. The answer is a layered defence that pushes most engagements down to the cheapest tier able to defeat the threat (guns, interceptor drones, guided rockets, electronic warfare and, increasingly, lasers) and keeps expensive missiles for targets only they can stop. That makes sensing, command and control, and industrial capacity as important as any single weapon.</p>

## 1. Introduction

Every few weeks a new comparison circulates: a multi-million-dollar missile fired at a drone that costs less than a family car. During the Red Sea crisis, the US Navy Secretary told Congress in April 2024 that the Navy had expended nearly $1 billion in munitions in the Middle East, much of it against Houthi drones and missiles (Aviation Week, 2024). Navy figures later put the total at about $1.85 billion between October 2023 and October 2024 (Business Insider, 2024). In Ukraine, Russia launches Shahed-type drones by the hundreds in a single night.

The intuitive conclusion is that the defender is losing an economic war. This essay asks whether that is the right way to see it, and if not, what is. It proceeds in four steps: the prices on both sides; the problem with the cost-exchange ratio; the constraint that matters more, which is quantity; and what a sustainable defence looks like, including for India.

## 2. The prices

All figures below are open-source estimates, not official unit prices, and they vary widely by source, variant, contract and year. They are useful for orders of magnitude, not precise accounting.

### 2.1 The attackers

**Table 1: Approximate unit cost of common attack drones**

| Drone | Approximate unit cost | Notes |
|---|---|---|
| Shahed-136 / Geran-2 | $20,000–$80,000 | Most estimates $20,000–$50,000; Russian-built versions estimated at $30,000–$80,000 as they were hardened and upgraded. CSIS uses $35,000 as a planning figure |
| FPV attack drone | Hundreds of dollars | Short range; battlefield use rather than strategic strikes |

The Shahed is the defining case: slow, loud and easy to shoot down individually, but cheap enough to launch in large numbers, often mixed with decoys that cost even less.

### 2.2 The defenders

**Table 2: Approximate cost of counter-drone options**

| Layer | Example | Approximate cost per shot | Notes |
|---|---|---|---|
| Long-range missile | Patriot PAC-3 MSE | ~$4–5 million | Designed for ballistic missiles and aircraft |
| Naval missile | SM-2 | ~$2–2.5 million | Used heavily in the Red Sea |
| Drone-launched interceptor | Coyote | ~$125,000 | Derived from a $75 million award for 600 units |
| Guided rocket | APKWS | ~$20,000–35,000 | Laser-guided 70 mm rocket; used against drones from aircraft |
| Interceptor drone | Ukrainian anti-Shahed interceptors (e.g. Sting) | ~$1,000–4,000 | Mass-produced; Ukraine reports receiving over 1,500 a day |
| Gun | Gepard 35 mm | ~$100–600 per round | Several to dozens of rounds per kill; programmable rounds cost more |
| Laser | DragonFire (UK) | ~£10 per shot in energy | Excludes large development and purchase costs; affected by weather |
| Electronic warfare | Jamming, spoofing | Near zero per engagement | Less effective against drones with autonomous or inertial navigation |

<figure>
  <img src="{{ '/assets/img/cuas-cost/fig1-cost-per-shot.svg' | relative_url }}" alt="Log-scale chart of cost per shot: PAC-3 MSE $3.9M–5.3M, SM-2 $2M–2.5M, Coyote $125k, APKWS $20k–35k, interceptor drone $1k–4k, 35 mm gun round $100–600, DragonFire laser about $13, against a Shahed cost band of $20k–80k">
  <figcaption>Figure 1. Cost per shot across counter-drone options, against the estimated cost of a Shahed-type drone. Gun costs are per round, not per kill. Author’s illustration from open-source estimates.</figcaption>
</figure>

## 3. Why the cost-exchange ratio misleads

The **cost-exchange ratio** compares what the defender spends to stop an attack with what the attacker spends to mount it. At around $4 million per PAC-3 shot against a $35,000–50,000 drone, the ratio is roughly 80–115 to 1, before counting the second missile often fired to make sure.

The ratio captures something real, but as a guide to decisions it has three flaws.

**First, it ignores what is being defended.** Analysts at CSIS have argued that judging air defence by cost-exchange ratio obscures both the complexity of engagements and the value they protect (Rumbaugh, 2024). A $2 million SM-2 that saves a $2 billion destroyer and its crew is a bargain. A $4 million interceptor that protects a power station keeping a city's lights on in winter may be too. The right comparison is not interceptor against drone, but cost of defence against cost of the damage prevented.

**Second, it treats all shots as equal.** What matters is cost per *defeat*: the price of each shot multiplied by the shots needed per kill, plus a share of the system's fixed costs. A gun round is cheap, but it may take dozens. A laser shot costs almost nothing, but the system costs tens of millions and works only in clear air at short range.

**Third, it ignores the attacker's purpose.** Cheap drones are often used to exhaust defences, so that expensive missiles are spent before the cruise and ballistic missiles arrive. Here the cost ratio is a symptom; the real damage is to the defender's magazine.

<figure>
  <img src="{{ '/assets/img/cuas-cost/fig2-two-views.svg' | relative_url }}" alt="Two panels. Cost-exchange view: a $4 million interceptor against a $35,000 drone gives a ratio of about 115 to 1. Value-protected view: $4–8 million of defence protecting a destroyer worth over $2 billion is about 0.2–0.4% of its value">
  <figcaption>Figure 2. The same intercept judged two ways. Illustrative figures. Author’s illustration.</figcaption>
</figure>

## 4. The binding constraint is quantity

Even a rich defender willing to pay for every shot runs into a harder wall: interceptors cannot be produced fast enough.

- Lockheed Martin delivered **620** PAC-3 MSE interceptors in 2025, a record, for the United States and all its partners combined. A seven-year agreement signed in January 2026 aims to raise capacity to about 2,000 a year (Lockheed Martin, 2026).
- Ukrainian intelligence estimated in 2025 that Russia could produce around **2,700 Geran-2 drones a month**, mostly at the Alabuga plant in Tatarstan, with a target of 79,000 drones, including decoys, for the year (Ukrainska Pravda, 2025). These figures come from one side of the war and cannot be independently verified, but even half would make the point.

At those rates, one country's drone output for a single month exceeds a year's global production of the West's main air-defence interceptor several times over. **Money is not the binding constraint; the production line is.** That is why the cost debate, though framed in dollars, is really about which weapons can be built in thousands rather than hundreds.

<figure>
  <img src="{{ '/assets/img/cuas-cost/fig3-production.svg' | relative_url }}" alt="Bar chart of annual units: PAC-3 MSE delivered in 2025, 620; PAC-3 MSE capacity target, 2,000; estimated Geran-2 output, about 32,400">
  <figcaption>Figure 3. Annual production: the West’s main air-defence interceptor against Russia’s estimated Shahed-type output. The drone figure is a Ukrainian estimate and unverified. Author’s illustration.</figcaption>
</figure>

## 5. What works: layered, cheap-first defence

The lesson from Ukraine, the Red Sea and elsewhere is not to abandon missiles but to stop spending them on drones whenever something cheaper will do. A sustainable counter-drone posture has four features.

**1. Push engagements down the cost ladder.** Each threat should be engaged by the cheapest layer able to defeat it. Electronic warfare first where it works; then guns and interceptor drones for slow, low drones; guided rockets and drone-launched interceptors for faster or more distant ones; missiles only for jets, cruise missiles and ballistic missiles. Ukraine's mobile fire groups, pickup trucks with machine guns and searchlights, and its mass-produced interceptor drones are the clearest example. Interceptor drones costing $1,000–4,000 have, by the estimate of an official at Ukraine's Prytula Foundation, brought the cost ratio against Shaheds to between 1:20 and 1:3 in the defender's favour (see also Military Times, 2026).

**2. Invest in seeing and deciding, not just shooting.** Cheap shooters have short range. They are effective only if radars, acoustic sensors and command-and-control networks put them in the right place at the right time and assign each target to the right layer. A missile defence that cannot tell a $35,000 drone from a cruise missile fast enough will fire missiles at both.

**3. Treat directed energy as the next layer, not a silver bullet.** Lasers such as the UK's DragonFire and Israel's Iron Beam promise a marginal cost per shot measured in pounds or dollars. But they need a clear line of sight, are degraded by rain, fog and smoke, must dwell on each target for seconds, and cost a great deal to build and install. They will thin out drone raids; they will not replace guns and missiles.

**4. Make industrial capacity part of air defence.** Contracts that guarantee demand over years, simpler designs that can be made in thousands, and multiple suppliers matter as much as any technical breakthrough. The aim is a magazine that grows faster than the attacker's arsenal.

<figure>
  <img src="{{ '/assets/img/cuas-cost/fig4-cost-ladder.svg' | relative_url }}" alt="Cost ladder from most to least expensive: missiles, drone-launched interceptors, guided rockets, interceptor drones, guns, lasers and electronic warfare, each with cost per shot, best target and main limitation">
  <figcaption>Figure 4. The cost ladder: each layer’s cost, best use and main limitation. Author’s illustration.</figcaption>
</figure>

## 6. Implications for India

India faced this problem directly in May 2025. During Operation Sindoor, Indian officials reported that Pakistan launched several hundred drones across the western border over a few days (accounts range from 300–400 to nearly 1,000), and that most were brought down (Deccan Herald, 2025; The News Minute, 2025). These figures come from Indian sources and have not been independently verified. What stands out is the reported mix of defences: legacy L-70 40 mm and ZU-23 guns and upgraded Shilka systems did much of the work against drones, alongside Akash missiles, all tied together by the Army's Akashteer command-and-control network.

That is the layered, cheap-first model in practice: decades-old guns, made relevant again by modern sensing and networking. Three priorities follow:

- **Scale the cheap layers.** Modernise and multiply gun systems and programmable ammunition, and build a domestic interceptor-drone industry able to produce in thousands.
- **Extend networked command and control.** Akashteer's reported success argues for extending it, and similar systems in the Air Force and Navy, so that every shooter can be cued by every sensor.
- **Reserve high-end missiles for high-end threats.** Systems such as the S-400 and MR-SAM are scarce and expensive to replace; they should not be spent on drones that a gun can stop.

## 7. Conclusion

The headline cost-exchange ratio is right that firing million-dollar missiles at cheap drones is unsustainable, but for the wrong reason. A missile that saves a ship is not a waste of money. What makes the trade unsustainable is arithmetic of quantity: attack drones are built in tens of thousands, and high-end interceptors in hundreds. The defender's answer is a layered defence that matches each threat to the cheapest layer able to defeat it, a sensing and command network that makes that matching possible, and an industrial base built to supply cheap interceptors at the scale drones are built. The side that solves the production problem, not the one with the most sophisticated missile, will hold the advantage.

<div class="references" markdown="1">

## References

- Aviation Week (2024). Nearly $1B in munitions fired in Red Sea, Mediterranean, U.S. Navy chief says. [aviationweek.com](https://aviationweek.com/defense/missile-defense-weapons/nearly-1b-munitions-fired-red-sea-mediterranean-us-navy-chief-says)
- Business Insider (2024). The US Navy fired nearly $2 billion in weapons over a year of fighting in the Middle East. [businessinsider.nl](https://www.businessinsider.nl/the-us-navy-fired-nearly-2-billion-in-weapons-over-a-year-of-fighting-in-the-middle-east)
- CSIS (n.d.). Calculating the cost-effectiveness of Russia's drone strikes. [csis.org](https://www.csis.org/analysis/calculating-cost-effectiveness-russias-drone-strikes)
- Deccan Herald (2025). Air defence guns deployed from Kargil had destroyed 300 Pakistani drones: Indian Army. [deccanherald.com](https://www.deccanherald.com/amp/story/india%2Fair-defence-guns-deployed-from-kargil-had-destroyed-300-pakistani-drones-indian-army-3558305)
- Lockheed Martin (2025). Lockheed Martin's PAC-3 MSE achieves record production year. [lockheedmartin.com](https://lockheedmartin.com/en-us/news/features/2025/lockheed-martins-pac-3mse-achieves-record-production-year.html)
- Lockheed Martin (2026). Lockheed Martin and Department of War advance landmark acquisition transformation to accelerate PAC-3 MSE production. [news.lockheedmartin.com](https://news.lockheedmartin.com/2026-01-06-Lockheed-Martin-and-Department-of-War-Advance-Landmark-Acquisition-Transformation-to-Accelerate-PAC-3-R-MSE-Production)
- Military Times (2026). Novel interceptor drones bend air defense economics in Ukraine's favor. [militarytimes.com](https://www.militarytimes.com/global/europe/2026/03/05/novel-interceptor-drones-bend-air-defense-economics-in-ukraines-favor/)
- Rumbaugh, W. (2024). Cost and value in air and missile defense intercepts. CSIS. [csis.org](https://www.csis.org/analysis/cost-and-value-air-and-missile-defense-intercepts)
- The News Minute (2025). 300 to 400 drones used by Pakistan in coordinated intrusion across LoC, says India. [thenewsminute.com](https://www.thenewsminute.com/news/300-to-400-drones-used-by-pakistan-in-coordinated-intrusion-across-loc-says-india)
- The War Zone (n.d.). What does a Shahed-136 really cost? [twz.com](https://www.twz.com/news-features/what-does-a-shahed-136-really-cost)
- The War Zone (n.d.). What the Navy's ship-launched missiles actually cost. [twz.com](https://www.twz.com/sea/what-the-navys-ship-launched-missiles-actually-cost)
- Ukrainska Pravda (2025). Russia ramps up Shahed drone production to 2,700 per month – Ukraine's Defence Intelligence. [pravda.com.ua](https://www.pravda.com.ua/eng/news/2025/09/06/7529592/)
- Wikipedia (n.d.). DragonFire (weapon). [wikipedia.org](https://www.wikipedia.org/wiki/DragonFire_(weapon))

</div>
