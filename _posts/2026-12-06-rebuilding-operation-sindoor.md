---
title: "Rebuilding Operation Sindoor from the Public Record: A Campaign Simulator That Shows Its Sources"
author: Aadi Singh
date: 2026-12-06 22:30:00 +0000
tags: [india, pakistan, operation-sindoor, osint, simulation, wargaming, air-defence]
excerpt: "An offline, map-based reconstruction of the May 2025 India–Pakistan crisis, built so that every time, figure and damage claim traces to a public source, and anything no source states shows as UNKNOWN. Of 55 events, 20 are corroborated outside Indian official accounts; only 6 have a stated clock time."
kicker: "OSINT"
thumbnail: /assets/img/thumbs/rebuilding-operation-sindoor.svg
image: /assets/img/og/rebuilding-operation-sindoor.jpg
---

*Project note on the Operation Sindoor Multi-Domain Campaign Reconstruction Simulator, a browser application built with React, TypeScript and Leaflet. The code, data, guides and tests are on [GitHub](https://github.com/PPonetwothree/op-sndr). It is a study and teaching tool built from public accounts only. It contains no classified or leaked material, its map vectors are illustrative, and nothing in it should be read as an independent finding about what happened.*

<p class="abstract"><strong>Summary.</strong> Operation Sindoor, India's response to the Pahalgam terrorist attack of 22 April 2025, played out over four days, 7–10 May 2025, across land, air, sea and information. Most public narratives of those days run official claims, adversary claims, imagery analysis and rumour together. This project tries to keep them apart. It reconstructs the campaign as 55 events, 58 locations and 30 weapon systems, drawn from 36 public sources: Indian official, Pakistani official, media and independent. Every stated time, casualty figure, damage level and named weapon carries a verbatim citation; there are 139 in all. Each event has an evidence class, and the software will not mark an event as independently corroborated (GREEN) unless a source outside the Indian government confirms it, or a party concedes something against its own interest. On that rule, 20 events are GREEN and 32 rest on Indian official accounts alone. Only 6 events have a clock time stated by a source; the rest show TIME UNKNOWN. The application runs offline as a single HTML file, compares the accounts of each side, and keeps a record of how each event changed between releases. It is a reconstruction of what was said in public, not of what happened.</p>

## Key points

1. **The public record is thinner than the narratives built on it.** Of 55 events, only 6 have a clock time stated by any source. Strike order within a stated window, launch points, routes, formations and weapon-to-target pairings are almost never public.
2. **Corroboration is a rule, not a judgement call.** GREEN needs a qualifying account from outside the Indian government, or a statement against interest. The schema rejects anything else, so no one can upgrade an event by hand.
3. **Adding other accounts changed the picture a lot.** Before Pakistani statements and independent analyses were added, 1 of 54 events was GREEN. Afterwards, 20 of 55 were.
4. **Corroborating an event is not corroborating its damage.** An independent source may confirm that a strike happened and dispute what it hit. The simulator records damage separately, and an independent assessment changes the damage level only with the Indian claim still shown beside it.
5. **Official accounts disagree with each other, and the record should show it.** Where a later official statement seems to contradict an earlier one, both appear side by side with the explanation, if one was given.
6. **Showing "UNKNOWN" is a feature.** A tool that fills gaps with plausible detail teaches the wrong lesson about what open sources can establish.

## 1. Why build this

After a short, sharp crisis the information space fills quickly. Within days of 10 May 2025 there were official briefings from both governments, wire reports, satellite-imagery threads, think-tank papers and a great deal of unattributed claim and counter-claim. Most retellings mix these freely. A reader who wants to know *who said what, when, and on what evidence* has to rebuild the chain themselves.

I wanted a tool that does that work once, carefully, and lets anyone audit it. Two uses shaped it:

- **Study.** An analyst or student should be able to click any figure and see where it came from, read the exact words, and see what the other side and independent observers said about the same event.
- **Teaching and exercises.** An instructor should be able to walk a class through the campaign on a map, step by step, then run a tabletop exercise that is clearly separated from the historical record.

The design question throughout was: *what can a public-source reconstruction honestly show?* That question produced more rules than features.

## 2. Scope and what it is not

The simulator covers the prelude (22–23 April 2025: the Pahalgam attack and India's first non-military measures), the four days of military action (7–10 May), and the aftermath (the 11 May tri-service briefing, the 12 May DGMO talks and the Prime Minister's address).

It deliberately does **not**:

- invent clock times, strike sequences, routes, launch points, formations or weapon-to-target pairings;
- generate, trace or simulate satellite imagery;
- plot impact points (locations are town or district gazetteer points, with uncertainty rings);
- use leaked or classified material, or paywalled content read through archives or copies;
- score either side's performance with numbers no source gives.

Where the sources are silent, the interface says so: `TIME UNKNOWN`, `FORMATION UNKNOWN – ABSTRACT REPRESENTATION`, or `UNCITED` beside a field.

<figure>
  <img src="{{ '/assets/img/op-sindoor/fig1-map.png' | relative_url }}" alt="The simulator's map view at 07 May 2025, 01:20 IST. Struck locations in Pakistan and Pakistan-administered Kashmir are shown as red military symbols, Indian locations as blue. The selected event, the strike on Markaz Taiba at Muridke, shows TIME UNKNOWN, a GREEN evidence badge and a dashed line giving the briefers' stated distance from the International Border against the distance measured on the map. Left: filters and event sequence. Right: the event card. Bottom: the time slider.">
  <figcaption>Figure 1. The Geospatial Operations view with the 7 May strike at Muridke selected. The clock reads 01:20 IST, but the card says TIME UNKNOWN: briefers gave a strike window (01:05–01:30), not a time for each site. Screenshot from the application.</figcaption>
</figure>

## 3. The evidence model

Every event carries one of four evidence classes:

| Class | Meaning | Typical source |
|---|---|---|
| **GREEN** | Independently corroborated: *that it happened* is confirmed outside Indian official accounts | Independent imagery analysis, on-site reporting, a Pakistani acknowledgement, a statement against interest |
| **BLUE** | Indian official account | MEA and MoD briefing transcripts, PIB releases, the Prime Minister's address |
| **AMBER** | Media or analytical reconstruction | Wire reports, newspaper explainers |
| **GREY** | Unverified or disputed | Claims that one side made and the other rejected |

The important design decision is that GREEN is **earned through data, not assigned**. Each event can carry `accounts`: what other parties said about it, each with a stance (confirms occurrence, confirms damage, accepts the strike but disputes the damage, disputes the target, does not acknowledge, denies, concedes, or makes a competing claim). A schema check, run on every build and in every test, refuses a GREEN event unless one of those accounts qualifies (Figure 2). Linking a new source to an event never changes its class on its own.

<figure>
  <img src="{{ '/assets/img/op-sindoor/fig2-green-rule.svg' | relative_url }}" alt="Diagram. Starting class: BLUE (Indian official account), AMBER (media or analytical reconstruction) or GREY (unverified or disputed). An arrow leads to a check: is there a Pakistani official or independent source that confirms the event happened, confirms damage, or accepts the strike but disputes the damage or target, or does any party concede against its own interest? Yes leads to GREEN, meaning that it happened is independently corroborated. No leads to class unchanged. A note below says damage is a separate question that changes only through an independent assessment backed by a GREEN source.">
  <figcaption>Figure 2. The corroboration rule, as enforced by the data schema. Author's illustration.</figcaption>
</figure>

Two details matter here.

**A dispute can corroborate.** When Pakistan's military spokesman said a site at Muridke was a mosque and not a militant headquarters, he was disputing the *target*, but he was also confirming that a strike took place there. That counts towards GREEN for occurrence. It does not count towards India's description of what was hit.

**Concessions count from either side.** When India's Chief of Defence Staff acknowledged aerial losses on the first day, without giving a number, that was a statement against interest. It makes the 7 May air engagement GREEN, even though neither side's figures for aircraft lost can be verified.

## 4. From claim to citation

Every event card has quote markers beside its fields: time, location, casualties, damage, weapons, formation, attribution. Clicking one opens the **evidence trail**, which gives the source, where in it the claim appears (speaker, section or paragraph), and a verbatim excerpt of at most 30 words. Hindi excerpts carry an English gloss.

Three rules keep this honest:

1. **Excerpts are copied, never paraphrased inside quotation marks.** Early on, one citation had been taken from a search-engine summary that had reworded the article. It was caught and replaced with the article's actual opening sentence, checked against the live page. Since then every excerpt is checked word for word.
2. **The tests require citations.** A stated time, casualty figure, damage level or named weapon system without a citation fails the build.
3. **Every source records how much of it was read.** It is `read_in_full` (25 sources), `partially_read` (8) or `cited_not_retrieved` (3). A paywalled source such as the *Washington Post* or *New York Times* imagery analysis is registered by its headline, and nothing beyond the headline is taken from it.

Time gets the strictest rule. An event has a clock time only when a source states one. That leaves 6 of 55. For the 7 May strikes, briefers gave a 25-minute window for all nine sites; the simulator shows the window and marks the order of strikes inside it as illustrative. The missile attacks on Punjab air bases early on 10 May have a time because the morning briefing said they came "after 0140 hours". The wider Pakistani attack that night is given only as "approx. 1:30 am" in the Ministry of Defence's year-end review, so its card shows that wording, with its citation, rather than an exact time.

## 5. Accounts compared

The most useful screen in the simulator, I think, is the simplest: the **accounts compared** panel on each event card. It puts the Indian official account beside Pakistani official statements and independent analyses, each labelled with its stance.

<figure>
  <img src="{{ '/assets/img/op-sindoor/fig3-event-card.png' | relative_url }}" alt="Event card for EVT-011, Strike: Markaz Taiba, Muridke. It shows TIME UNKNOWN with the stated strike window, a GREEN badge, the event record, the weapon category with the briefing's wording, FORMATION UNKNOWN, damage as reported (destruction claimed), a note that the map vector is illustrative, and an Accounts compared section with three entries: Indian official (target destroyed), Pakistani official (accepts strike, disputes target: says a mosque was hit) and independent (confirms damage: Al Jazeera's on-site report).">
  <figcaption>Figure 3. One event, three accounts. India's briefers described a militant centre destroyed; Pakistan's military spokesman accepted the strike but said a mosque was hit; Al Jazeera's reporter on site after the strike found the administrative block and mosque struck. Screenshot from the application.</figcaption>
</figure>

There are 45 accounts across 28 events: 22 Pakistani official, 19 independent and 4 Indian statements against interest. Three cases show why the panel matters.

**Muridke (Figure 3).** All three accounts agree that something at the compound was hit. They disagree about what it was. The panel lets the reader see exactly where agreement ends.

**Aircraft losses on 7 May.** Pakistan claimed five Indian jets shot down. India's Chief of Defence Staff later acknowledged losses but called that figure incorrect, without giving his own. At the 11 May briefing the Director General of Air Operations said "Losses are a part of combat" and that all pilots were home, and claimed "a few" Pakistani aircraft downed. In August, India's air chief claimed five Pakistani fighters and one large aircraft. Pakistan denies losing any. The simulator records all of this under one event, marks the event GREEN because losses were conceded, and verifies none of the numbers.

**Casualty figures.** At the 11 May briefing India's DGMO cited reports of 35–40 Pakistani military fatalities. Pakistan's own figure for its armed forces is 11. Pakistan also says those killed on 6–7 May were 40 civilians, not militants. Both figures are shown; neither is averaged, adjusted or preferred.

### When official accounts disagree with each other

The hardest case was internal to India's own record. On 11 May the DGMO paid tribute to five Indian service personnel who had fallen. On 28 July 2025, in the Lok Sabha, the Defence Minister said that none of India's soldiers had suffered casualties. Read side by side, the two statements contradict each other.

In June 2026 the Ministry of Defence issued a clarification: the Minister's remark had answered false claims about pilots lost in the air, and the fallen are inscribed at the National War Memorial. The simulator does not quietly pick one statement. It shows all three (the briefing, the speech and the clarification) together on the relevant events, so a reader can see both the apparent contradiction and the official explanation.

A smaller example of the same discipline: several press reports said the Minister spoke of "seven camps" in that speech. The official transcript says nine. The press figure was not used.

## 6. What corroboration changed

Until version 0.5.0 the dataset leaned almost entirely on Indian official sources, and only one event (the Pahalgam attack, condemned by the UN Security Council) was GREEN. Version 0.6.0 added Pakistani official statements (the military spokesman via *Dawn* and Radio Pakistan), independent analyses (the Stimson Center's working paper and its review of commercial imagery, and Al Jazeera's on-site reporting) and Indian statements against interest.

<figure>
  <img src="{{ '/assets/img/op-sindoor/fig5-evidence-classes.svg' | relative_url }}" alt="Two stacked horizontal bars. Version 0.5.0, 54 events: 1 GREEN, 50 BLUE, 1 AMBER, 2 GREY. Version 0.10.0, 55 events: 20 GREEN, 32 BLUE, 1 AMBER, 2 GREY.">
  <figcaption>Figure 4. Evidence classes before and after other parties' accounts were added. Author's illustration from the project's data.</figcaption>
</figure>

What stayed BLUE is as informative as what moved. Three of the nine 7 May sites (Sawai Nala, Gulpur and Barnala) are not acknowledged by Pakistan, and no independent source places a strike there, so they remain Indian claims. The radar sites at Chunian, Pasrur and Sialkot, and the damage claimed at Skardu, rest on Indian accounts and imagery released by the Indian Air Force. An independent analyst's dispute of one of those images could only be found second-hand, so it was not used. These are listed in the Methods page's known limitations, not hidden.

## 7. Damage: claims beside assessments

Damage gets its own record per location, on a 0–5 scale, with a status of claimed, acknowledged or independently assessed. Seven records have an independent damage level: five air bases and the Lahore air-defence site, from the Stimson Center's working paper, and Muridke, from Al Jazeera's on-site reporting. At Sukkur, Bholari and Jacobabad, for example, the paper found a large hangar hit, no clear evidence that aircraft were hit, and the base not disabled; at Sargodha and Rahim Yar Khan, runways cratered to halt take-offs for a time. In each case the Indian claim stays visible next to the independent finding, and the record can be set to "independently verified" only when a GREEN source is attached.

The simulator never reproduces imagery. Instead an **imagery register** lists published imagery with who collected it, when, what the publisher says it shows, and a link to the publisher. It covers Maxar images of six air bases published by *India Today*, Damien Symon's images of Nur Khan and Murid, the Stimson Center's review, and imagery released by the IAF itself. The *New York Times* and *Washington Post* analyses appear by headline only, because I did not read them past their paywalls. Event cards and damage records link to the relevant entries.

## 8. What the map draws, and what it refuses to draw

The map (Figure 1) is the centre of the application, and most of its rules are about restraint.

- **Vectors are illustrative.** Lines start from abstract sector anchors on the Indian side, are labelled as illustrative, and fade with time. They are not flight paths, launch points, trajectories or firing solutions.
- **Formations are abstract** unless a source describes one, which almost never happens.
- **Locations carry uncertainty.** Dashed rings show plotting precision: 5 km for a town, 15 km for a district. For the 7 May camps, selecting a site draws the distance from the Line of Control or International Border stated by briefers against the distance measured on the map. Two camps were moved to village locations named in media reports after the check showed a mismatch.
- **Boundaries follow India's official view**, using Natural Earth's India point-of-view layer, with contested areas hatched and labelled and de facto lines dashed. It is approximate and not a Survey of India map.
- **Military symbols** use APP-6 frames, from an Indian perspective.
- **Clutter is managed, not hidden.** At low zoom, nearby inactive markers group into a numbered badge; selected and active locations are never grouped. Overlapping region labels give way to more important ones.

A **guided briefing** walks through 16 narrated steps from Pahalgam to the aftermath. Each step selects its event, frames the map and lists its sources, and the narration only paraphrases those sources.

## 9. The other modules

<figure>
  <img src="{{ '/assets/img/op-sindoor/fig4-overview.png' | relative_url }}" alt="Campaign Overview module: eight summary tiles (55 operational events, 22 Indian-reported targets, 15 military infrastructure events, 9 UAV activity events, 4 air-defence events, 33 damage reports, 6 civilian casualty reports, escalation level L1), four day cards for 7 to 10 May with peak escalation levels L4, L5, L5 and L7, a campaign timeline, and charts of events per day, events by domain and escalation level over time.">
  <figcaption>Figure 5. Campaign Overview. Counts are of event records, not of drones, missiles or people; every chart has a data-table view. Screenshot from the application.</figcaption>
</figure>

| Module | What it is for |
|---|---|
| Campaign Overview | Record counts, day cards, the campaign timeline and ten charts, each with a table view |
| Geospatial Operations | The map, filters, playback, day comparison, guided briefing and exports (map PNG with title block and sources, events and targets CSV) |
| Force & Weapons DB | 30 systems with a usage status limited to what sources establish; for example, the S-400 is officially confirmed as used, while its kill claims are unverified |
| Damage Assessment | The per-location damage records described above, editable, with every edit logged |
| Escalation Matrix | A 0–7 escalation ladder linked to the map and timeline, and a separate, turn-based tabletop exercise with umpire rulings |
| After-Action Review | A structured review that labels the basis of each statement, an evidence scorecard, and a full campaign PDF |
| Source Management | The source register with retrieval status and archive links, manual source entry, and an audit log |
| Methods & Data | The method statement, evidence and corroboration rules, imagery register, known limitations, how to cite, and the data dictionary |

The **tabletop exercise** is deliberately fenced off. Teams propose moves with an intended escalation rung and a rationale; an umpire accepts, modifies or rejects each one; a turn ends only when every move has a ruling. Nothing in the exercise touches the historical events, sources or damage records. A Historical/Hypothetical switch in the header also gates hypothetical force packages, so invented forces never appear in historical mode.

## 10. A record that remembers its own changes

A reconstruction like this changes as sources are added. An event that was BLUE in one version may be GREEN in the next. That creates a citation problem: two people quoting "the simulator" may have seen different data.

So every event card has a **record history**: what changed in that event in each release (evidence class, time, casualties, damage, citations, other accounts) and which sources came in with the change. It is generated from the project's git history at build time, and the build stops if an event ID ever points to a different event. The suggested citation names the version and data date, and the Methods page summarises each release. Version 0.6.0, for example, shows 18 events moving from BLUE to GREEN and one event added.

## 11. How it is built and tested

The application is React and TypeScript, with Vite, Tailwind, Leaflet for the map, Recharts for the charts and Zustand for state. It is about 15,000 lines of code, including tests and data scripts. The data is generated from source scripts and validated with Zod schemas that encode the evidence rules, so a mistake in the data fails the build rather than reaching the screen.

There are about 110 automated tests:

- **Unit and data tests (Vitest)** check the schemas and references, the citation requirements, stated-distance checks, the briefing script, URL handling (including hostile input), the tabletop rules and the record history.
- **Browser tests (Playwright)** run against the production build and fail on any page or console error. They cover every module, playback, the briefing, exports, sessions, the evidence trail, marker grouping and accessibility. Every module and the help panel are audited against WCAG 2.1 A/AA with axe-core.
- **Offline tests** open the packaged file from disk with the network blocked and confirm that nothing is requested.

The **offline edition** is a single HTML file of about 5.6 MB, with the code, data, terrain relief and styles inlined. It opens by double-click in Chrome, Edge or Firefox with no server and no internet, which suits classrooms and air-gapped machines, and it ships with a SHA-256 checksum and the user guide. Work (damage edits, linked sources, the exercise and the audit log) is saved per browser and moves between machines as JSON. A **Copy link** button produces a URL that restores the current view, but never anyone's edits.

The tests found real bugs. One was subtle: on a fresh load the app wrote its starting clock into the URL, so a reload jumped past the prelude and the first step skipped the Pahalgam attack. It showed up only as an occasional test failure until the cause was traced.

## 12. What building it taught me

**Open sources disagree more often about *what* than about *whether*.** For most events that are corroborated at all, both sides agree something happened. The disagreement is about the target, the damage, and the numbers. A tool that collapses those into one confidence score loses the most interesting part.

**Silence is information.** That Pakistan never acknowledged three of the nine sites struck on 7 May tells you something. So does the fact that most strike times were never given. Filling those gaps would have made a smoother animation and a worse reconstruction.

**Official records are not static.** Statements made in a briefing, in Parliament and in a later clarification can pull in different directions. Showing them together, dated, is more honest than choosing the most convenient one.

**The press copy is not the source.** A misquoted number ("seven camps") and a search summary that reworded an article were both caught only by going back to the original text. Verbatim excerpts with locators made those checks cheap.

**Constraints are easier to keep in code than in memory.** The GREEN rule, the citation requirements and the clock-time rule are all enforced by schemas and tests. Across eleven releases and 139 citations, I would not have kept them by discipline alone.

## 13. Limitations

- **Heavily weighted to Indian official sources.** 32 of 55 events still rest on them alone. Pakistan's military spokesman's website could not be read directly, so Pakistani statements come via *Dawn* and Radio Pakistan.
- **Some key sources are partial.** The 11 May tri-service briefing is used via a PTI wire report, and the *Washington Post* and *New York Times* imagery analyses by headline only.
- **Coverage of independent imagery is uneven.** Seven damage records have an independent level; several claimed radar and air-base strikes have none.
- **Locations are approximate**, plotted at town or district level, and the map is not an authoritative depiction of boundaries.
- **Analytical judgements remain.** Matching a site named by Pakistan to one named by India, assigning escalation rungs, and choosing a stance for each account all involve judgement. Each is labelled as such.
- **It is a snapshot.** New statements, memoirs or imagery could change many records. The record history is there so that those changes stay visible.

## 14. What next

The biggest gains would come from sources, not code: Pakistani official material read directly rather than through media, more independent imagery analysis for the official-only sites, and review by people who followed the crisis closely on either side. On the software side, the next useful pieces are a comparison view of two releases, side by side, and an export of the evidence trail for a whole module, for use in teaching notes.

Corrections are welcome. The repository's maintainer guide explains how to add a source, an event, a citation or an account without breaking the evidence rules.

<div class="references" markdown="1">

## References

Sources named in this post. The application's source register lists all 36, with retrieval status and archive links.

- Ministry of External Affairs (2025, 7 May). *Transcript of Special Briefing on OPERATION SINDOOR (May 07, 2025)*. [mea.gov.in](https://www.mea.gov.in/media-briefings.htm?dtl/39474/Transcript+of+Special+Briefing+on+OPERATION+SINDOOR+May+07+2025)
- Ministry of External Affairs (2025, 10 May). *Transcript of Special briefing by MOD on OPERATION SINDOOR (May 10, 2025)*. [mea.gov.in](https://www.mea.gov.in/media-briefings.htm?dtl/39491/Transcript_of_Special_briefing_by_MOD_on_OPERATION_SINDOOR_May_10_2025)
- PTI (2025, 11 May). *India inflicted heavy losses on Pakistan military: Armed Forces* (via The Week). [theweek.in](https://www.theweek.in/wire-updates/national/2025/05/12/del120-indopak-pakistani-2ndld-losses.html)
- Press Information Bureau (2025, 28 July). *Overall politico-military objective of Operation Sindoor was to punish Pakistan for fighting a proxy war…: Raksha Mantri in Lok Sabha*. [pib.gov.in](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2149356)
- Press Information Bureau (2025, 31 December). *Ministry of Defence: Year End Review – 2025*. [pib.gov.in](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210154)
- Press Information Bureau (2026, 27 June). *Statement on misrepresentation of Raksha Mantri's Parliamentary address of July 28, 2025*. [pib.gov.in](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2278444)
- *Dawn* (2025, 6 May). *Pakistan downs 5 Indian jets as retaliation for late-night strikes at 6 sites: officials*. [dawn.com](https://www.dawn.com/news/1908824)
- Radio Pakistan (2025, 13 May). *Marka-e-Haq: 40 civilians, 11 personnel of armed forces embraced martyrdom*. [radio.gov.pk](https://www.radio.gov.pk/13-05-2025/40-civilians-martyred-in-unprovoked-reprehensible-dastardly-indian-attacks)
- Clary, C. (2025, 28 May). *Four Days in May: The India-Pakistan Crisis of 2025*. Stimson Center. [stimson.org](https://www.stimson.org/2025/four-days-in-may-the-india-pakistan-crisis-of-2025/)
- Hussain, A. (2025, 8 May). *Inside Muridke: Did India hit a 'terror base' or a mosque?* Al Jazeera. [aljazeera.com](https://www.aljazeera.com/features/2025/5/8/inside-muridke-did-india-hit-a-terror-base-or-a-mosque)
- Al Jazeera (2025, 31 May). *India top general admits aerial 'losses' in recent conflict with Pakistan*. [aljazeera.com](https://www.aljazeera.com/news/2025/5/31/india-top-general-admits-losses-in-recent-conflict-with-pakistan)
- Al Jazeera (2025, 9 August). *India says six Pakistani aircraft shot down during May conflict*. [aljazeera.com](https://www.aljazeera.com/news/2025/8/9/india-says-six-pakistani-aircraft-shot-down-during-kashmir-conflict)
- *India Today* (2025, 13 May). *Clear satellite pics show extensive damage to Pak bases after Indian strikes*. [indiatoday.in](https://www.indiatoday.in/india/story/satellite-images-pakistan-air-bases-nur-khan-india-operation-sindoor-2723934-2025-05-13)
- *ThePrint* (2025, 26 May). *Fresh satellite images reveal extent of damage at Nur Khan airbase…* [theprint.in](https://theprint.in/defence/fresh-satellite-images-reveal-extent-of-damage-at-nur-khan-airbase-pakistan-takes-down-damaged-structures/2637522/)
- *The Washington Post* (2025, 14 May). *Indian strikes on Pakistan damaged six airfields, Post analysis finds* (headline only). [washingtonpost.com](https://www.washingtonpost.com/world/2025/05/14/india-pakistan-strikes-conflict-damage/)
- *The New York Times* (2025, 14 May). *India and Pakistan Talked Big, but Satellite Imagery Shows Limited Damage* (headline only). [nytimes.com](https://www.nytimes.com/interactive/2025/05/14/world/asia/india-pakistan-attack-damage-satellite-images.html)
- Natural Earth. *1:10m Cultural and Physical Vectors; Shaded Relief*. [naturalearthdata.com](https://www.naturalearthdata.com/)
- Singh, A. (2026). *Operation Sindoor – Multi-Domain Campaign Reconstruction Simulator* (v0.10.0). [Code](https://github.com/PPonetwothree/op-sndr)

</div>
