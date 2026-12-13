---
title: "The Arithmetic Was Right: Building Kaizen, a Multi-Agent Decision Copilot That Never Writes Its Own Numbers"
author: Aadi Singh
date: 2026-12-07 12:00:00 +0000
tags: [multi-agent, llm, decision-support, d2c, kaizen]
excerpt: "Kaizen is a team of software agents that turns a direct-to-consumer brand's scattered exports into a weekly list of decisions. Its one hard rule is that no agent writes a number: every figure comes from a recorded calculation, and a critic rejects anything else. In a stress test the critic stopped every corrupted number. Then the system gave a confident-looking wrong answer to a pricing question, with every number checked and correct."
kicker: "AI systems"
thumbnail: /assets/img/thumbs/the-arithmetic-was-right.svg
image: /assets/img/og/the-arithmetic-was-right.jpg
---

*Project note on Kaizen, a minimum viable product built with Python, DuckDB, LangGraph and Streamlit. A read-only snapshot of its dashboard is live at [kaizenproj.netlify.app](https://kaizenproj.netlify.app); the code, tests and the scripts that reproduce every number and figure here (`experiments/`) are on [GitHub](https://github.com/PPonetwothree/kaizen). **All data is synthetic**: the brand ("Glow & Co"), its 12 products, its competitors and their annual report are invented by a generator with a fixed random seed. Every number below comes from one offline run on a laptop, with data ending on 3 November 2026 and no language-model calls.*

<p class="abstract"><strong>Summary.</strong> A small Indian direct-to-consumer (D2C) brand sells on its own Shopify store, Amazon and Flipkart, and its data lives in a dozen exports that never quite agree. Kaizen is a multi-agent copilot that reads those exports and produces a weekly brief of ranked decisions. Four analyst agents (pricing, inventory, cash, market) run in parallel; a critic checks their work; a briefing agent writes it up. The central design rule is that <em>agents never write numbers</em>. They write sentence templates with placeholders, and each placeholder is bound to a calculation that a separate tool service has run and recorded, with its formula, inputs and source rows. That turns the critic's job into a mechanical check. On the synthetic brand, one weekly run produced 16 findings from 77 recorded calculations in under a second. In a stress test, every injected numerical error was rejected: wrong values, typos, numbers with no calculation, and citations of calculations or sources that do not exist. What the critic cannot see is meaning: flipped direction words and quantities written in words passed every time. And on the question "can we raise the price of our serum by 8%?", Kaizen advised against it with numbers that were all correctly computed, even though the simulator never lets price affect demand. Checking the arithmetic is not the same as checking the answer.</p>

## 1. The problem

Picture the founder of a small skincare brand. Orders arrive through three channels, each with its own export format and its own codes for the same product. Stock lives in a spreadsheet, ad spend in two dashboards, cash in a Tally ledger, and competitors' prices in someone's notes. The questions that matter each week are simple to ask and tedious to answer:

- Why did our margin fall last month?
- Can we raise the price of our best-selling serum by 8% without losing volume?
- What should we reorder before the festive sale?
- Will we run short of cash in the next 13 weeks?

A large language model (LLM) can read the exports and write a fluent answer to any of these. The trouble is that it can also write a fluent number that nobody computed. Language models are known to produce confident statements that the source does not support ([Ji et al., 2023](#ref1)), and in a business brief a plausible wrong number is worse than no number: it gets acted on.

Kaizen asks a narrower question than "can an LLM run a brand's analytics?". It asks: *can a team of agents produce decisions where every number is traceable to a calculation and its source rows, and where a checker can verify that mechanically?*

## 2. The design rule: agents never write numbers

<figure>
  <img src="{{ '/assets/img/kaizen/fig1-architecture.svg' | relative_url }}" alt="Flow diagram. Eleven source files go through ingestion into a DuckDB warehouse. An orchestrator plans the run, sends four analysts in parallel to a tool service that is the only place numbers are made, and passes their findings to a critic. Approved findings go to a briefing agent and then the founder. Footnote: median weekly run time 0.82 seconds, analysts 0.4 to 0.7 seconds each, critic 21 milliseconds.">
  <figcaption>Figure 1. One weekly run on the synthetic brand. Author’s design.</figcaption>
</figure>

Kaizen has three layers (Figure 1).

**Ingestion.** Every file goes through the same seven steps: log it with a checksum (so the same file is never loaded twice), parse it, recognise which source it is from its column headers and map it to a common schema, match its product codes to the master list, validate it (totals, duplicates, missing days, types), drop personal data, and store it, raising a change event that later triggers alerts.

**The tool service.** This is the only code that computes numbers: contribution margin and a margin bridge, price elasticity and price scenarios, demand forecasts and reorder points, a 13-week cash forecast, receivables ageing, and debt-service coverage. Each call stores a *calculation* record (tool, formula, inputs, output) and *evidence* records that point back to the exact rows, document page or URL it used. Evidence pointers are built by code from a fixed list of tables; they are never free-form SQL written by an agent.

**The agents.** An orchestrator built with LangGraph ([LangChain, 2024](#ref2)) reads the question, picks the areas it touches, and runs the relevant analysts in parallel. Each analyst calls the tool service and returns *findings*. A critic checks every finding; anything rejected is sent back once for a retry. A briefing agent ranks what survives by rupee impact and writes the brief.

The warehouse is DuckDB ([Raasveldt and Mühleisen, 2019](#ref3)), a single-file analytical database, which keeps the whole system runnable on a laptop.

## 3. A finding is a template, not a sentence

<figure>
  <img src="{{ '/assets/img/kaizen/fig2-finding.svg' | relative_url }}" alt="The reorder finding for the 200 ml serum. The claim template reads: name has cover of stock cover (on hand plus in transit) against a supplier lead time of lead, with demand running at daily units a day. A table binds each placeholder to a field of one reorder_plan calculation: Niacinamide Face Serum 200 ml, 24 days, 21 days, 55.2 and, for the action, 1,641. A side panel lists the critic's four mechanical checks.">
  <figcaption>Figure 2. What the inventory agent hands to the critic. Author’s design.</figcaption>
</figure>

An analyst never returns a finished sentence. It returns a template with placeholders, plus a list of *figures*. Each figure names a calculation and a field inside it, such as `output.days_of_cover`, along with how to format it (rupees, percent, days, units). The text the founder reads is produced by filling the template with those formatted figures (Figure 2).

That structure makes the critic's checks mechanical:

1. Does each figure's value equal the stored output (or input) of the calculation it cites?
2. Is each displayed string exactly what the formatter produces for that value? In the code the display is derived from the value, so this holds by construction.
3. After every figure's display text is removed, is any other number left in the claim or the action? If so, it came from nowhere, and the finding is rejected.
4. Does every evidence pointer exist? A finding with no evidence at all is not rejected but shown as a *hypothesis*.

The critic also lowers the confidence label when the sources an area depends on are stale, or when some channel product codes are still unmatched. Every finding carries a confidence label (high, medium, low) and a one-line reason, so the founder can see *why* the system is unsure, not just that it is.

There is a cost. The agents cannot improvise prose about numbers they did not compute, so the briefs read as somewhat formal. For a document someone will act on, that is a trade I would make again.

## 4. Getting the data in

The synthetic brand's 11 source files load in about 2 seconds:

- **Orders:** 47,469 order lines from Shopify (16,040), Amazon (19,141) and Flipkart (12,288).
- **The rest:** 2,184 daily inventory rows, 52,266 shipment and return rows, 2,548 ad-spend rows, 343 bank-ledger entries, 6 market-watch entries, and a 3-page competitor annual report.

Two things happen on the way in that a founder would never think to ask for.

**Personal data is dropped before anything is stored.** The Shopify export carries buyers' billing names, phone numbers, shipping addresses and cities. Those four columns are removed at ingestion, so nothing downstream, including any cloud model, can see them. The aim is to collect only what the analysis needs, in line with India's Digital Personal Data Protection Act, 2023.

**Product codes are reconciled across channels.** Amazon and Flipkart use their own codes for the same product. Of the 36 channel codes, 12 matched the master list exactly and 22 matched after normalisation (stripping channel prefixes, punctuation and case). The remaining 2, Flipkart's codes for the gift box and the sheet-mask pack, covered 860 order lines. They raised a warning and were queued with a suggested match for a person to confirm. In the demo those suggestions are accepted automatically; with a real brand, an unconfirmed code would keep lowering the confidence of every pricing and inventory finding until someone confirmed it.

## 5. One weekly run

The weekly run calls all four analysts. On the synthetic brand it took a median of 0.82 seconds over five runs. The pricing analyst, the slowest, took 0.65 seconds; the critic took 21 milliseconds. It produced **16 findings** citing 77 calculations, 114 bound figures and 40 evidence records. The critic approved all 16, which is expected: the templates were written with the checks in mind, so in normal operation there is nothing to catch. Nine findings were labelled high confidence, six medium and one low.

**Table 1: The top five actions in the weekly brief**

| Area | Finding | Action | Confidence |
|---|---|---|---|
| Cash | Cash is ₹11,31,363 today; with ₹7,44,230 of planned stock purchases, the 13-week forecast bottoms out at ₹1,62,071 in week 9 | Keep at least ₹8,90,000 in the bank; the low point is ₹7,27,929 short of that | medium |
| Inventory | Niacinamide serum 200 ml: 24 days of cover against a 21-day lead time, selling 55.2 units a day | Order 1,641 units by 3 Nov; ₹5,12,367 of margin depends on it | high |
| Pricing | Contribution margin fell from 26.2% to 17.3% of gross revenue (−8.9 points); deeper discounts cost 5.0 points and ad spend 4.3 | Cap festive discounts on the worst-margin products and review Meta bids | high |
| Inventory | Vitamin C serum 30 ml: 19 days of cover against a 21-day lead time | Order 1,401 units by 3 Nov; ₹4,00,396 of margin depends on it | high |
| Cash | Flipkart owes ₹2,42,471, now 27 days past due | Raise a settlement dispute this week | high |

*Ranked by rupee impact. Wording shortened from the brief; all figures as produced.*

The other eleven findings include ₹2,27,370 of cash tied up in a slow-moving under-eye cream (191 days of cover), a sheet-mask pack that loses money on all three channels (on Flipkart, a 35% discount and 20.3% of units returned to origin), a competitor's 15.4% price cut on a directly comparable serum, and a debt-service coverage ratio of 0.56, which the brief labels as analysis, not lending advice.

These are the stories the synthetic generator was built to contain, so finding them shows that the pipeline works end to end. It does not show that the system would find the important problems in a real brand's data.

## 6. Trying to fool the critic

To see what the critic actually guards against, I took the 16 approved findings and corrupted each one in nine different ways, one at a time, then ran the critic again. The corruptions imitate the mistakes an LLM-written analyst could make.

<figure>
  <img src="{{ '/assets/img/kaizen/fig3-critic.svg' | relative_url }}" alt="Horizontal stacked bars, one per corruption type. Wrong values, typos, numbers with no calculation, citations of a calculation without that value, citations of a non-existent calculation and citations of a non-existent source are all rejected: 15 of 15 or 16 of 16. Findings with no source are all downgraded to hypothesis, 16 of 16. A flipped direction word passed in all 4 findings where it applied, and an unchecked amount written in words passed in all 16.">
  <figcaption>Figure 3. Critic stress test on one weekly run. Author’s analysis.</figcaption>
</figure>

**Table 2: Critic stress test results**

| Corruption | Applied to | Stopped | How |
|---|---|---|---|
| A number 3% off the tool's result | 15 | 15 | rejected: value does not match the calculation |
| A typo in a number typed into the text | 15 | 15 | rejected: number with no calculation |
| An extra number with no calculation | 16 | 16 | rejected: number with no calculation |
| Citing a calculation that lacks the value | 15 | 15 | rejected: field not found |
| Citing a calculation that does not exist | 15 | 15 | rejected: unknown calculation |
| Citing a source that does not exist | 16 | 16 | rejected: evidence not found |
| Citing no source at all | 16 | 16 | downgraded to hypothesis |
| Flipping a direction word ("fell" → "rose") | 4 | 0 | passed |
| An unchecked amount in words ("roughly double") | 16 | 0 | passed |

*"Applied to": findings where the corruption was possible; one finding, a news item, has no numbers to corrupt, and only four contained one of the direction words tested. All 16 unmodified copies passed.*

The pattern is clean. **Every error that involves a digit is caught**, because the critic does not need to understand the sentence to know that a number has no calculation behind it. **Every error that involves meaning gets through.** A finding that says margin "rose" when the bridge shows it fell has exactly the same numbers as the correct one. "Roughly double" contains no digits at all.

Kaizen has a second check for this: an optional, batched call to a cloud model that reads each approved finding's wording against its figures and can only lower confidence, never raise it. That check is written but has not been tested, because no model was connected for this run. Until it is, the honest description of the critic is that it verifies numbers, not claims.

## 7. Where the checks run out

The most useful result came from a question the critic passed without complaint.

> *Can we raise the price of our 200 ml serum by 8% without losing volume?*

Kaizen's answer: an 8% increase moves the average net price from ₹552 to ₹596. With an estimated price elasticity of −3.00, volume falls 24%, and 28-day contribution margin falls by ₹23,833. The increase only pays off if volume falls by less than 16.9%. **Recommendation: do not raise the price across the board.** Confidence: low, because "festive demand and discounts move together in this data".

Every number in that answer is correctly computed from the data, and the critic rightly approved it. But the answer is wrong.

<figure>
  <img src="{{ '/assets/img/kaizen/fig4-elasticity.svg' | relative_url }}" alt="Scatter plot of daily net price against units sold for the 200 ml serum over 179 days. Ordinary days cluster at about 610 to 625 rupees and 20 to 55 units. Festive build-up days sit near 555 rupees with 36 to 70 units, and marketplace sale days near 490 to 515 rupees with 55 to 85 units. A dashed fitted curve slopes steeply down, with elasticity -3.21, which Kaizen clamps to -3.00. A note says the simulator never lets price change demand; adding sale and festive indicators gives -0.88 with a 95 percent interval of -6.76 to 4.79.">
  <figcaption>Figure 4. Price against units sold for the 200 ml serum, 179 days with sales. Author’s analysis.</figcaption>
</figure>

In the generator, a product's daily demand depends on a growth trend, weekends, a monsoon dip, a marketplace sale and the festive build-up. Price is not in the formula. The simulated customers do not respond to price at all, so the true elasticity is zero. What does vary is the discount, and it varies with the same events that drive demand: discounts deepen to 30% on Amazon and Flipkart during the marketplace sale, and to 18–20% on every channel in the festive build-up, exactly when demand is already high. Figure 4 shows the result. The data has three clusters, and a line through them slopes steeply down. The fitted elasticity is −3.21, which Kaizen clamps to its lower limit of −3.00.

This is the textbook problem of price endogeneity, a form of omitted-variable bias ([Angrist and Pischke, 2009](#ref4)): price moves with something else that also moves demand. Adding indicators for the sale and festive periods moves the estimate to −0.88, but its 95% bootstrap interval runs from −6.76 to +4.79. On ordinary days the price barely moves (a standard deviation of ₹2.88), so there is no clean variation to learn from. The data simply cannot answer the question.

In this simulated world, the right answer was the opposite of Kaizen's. With demand unchanged, an 8% increase adds about ₹57,301 of contribution margin over 28 days.

Two things went right. The confidence label was low, and its reason named the actual problem. Two things went wrong. A clamped estimate was used as if it were a measurement, and the headline recommendation was stated firmly even though its own confidence label said not to trust it. When the elasticity cannot be estimated, the honest answer is "we don't know; test it", for example by raising the price on one channel for two weeks. That is the first thing I would change.

The general lesson is the one I care most about. **A system can verify that its arithmetic matches its data without verifying that its model of the world is right.** Traceability tells you where a number came from, not whether it means what the sentence says.

## 8. Models: what is built and what is tested

Kaizen routes each language task by type, sensitivity and budget: a small local model (Qwen3-4B through Ollama) for routine writing and tagging, a cloud model (Claude) for ambiguous questions and the semantic check, and fixed templates when neither is available. Work marked as containing personal data is never sent to the cloud, every call's tokens and cost are logged, and cloud use stops at a monthly budget (₹2,000 by default). Model-written text is accepted only if it passes the same stray-number check as the agents' templates; otherwise the template text is used.

All of that routing code is written, but **none of it has been run against a live model**. Every result in this note comes from the template-only mode. Because the agents never depend on a model for numbers, the system works end to end without one, which also made the experiments above reproducible.

## 9. Limitations

- **Synthetic data, built with its own answers.** The generator plants the problems the agents look for. Finding them shows the pipeline works, not that it would find what matters in a real brand.
- **No real users.** No founder has used Kaizen. Whether the briefs change any decision is untested.
- **The critic checks numbers, not meaning.** As Table 2 shows, wording errors pass. The semantic check that might catch some of them is untested.
- **Causal claims are unguarded.** The price result in Section 7 is the clearest case, but the margin bridge has the same issue in a milder form: it attributes a change to discounts and ad spend by accounting, not by testing what caused it.
- **One run, one seed, one end date.** The stress test covers 16 findings from a single weekly run. The timings are from one laptop.
- **Not built yet.** Google Sheets read and write, emailed PDF reports, a live news and price watcher, a Hindi brief, and the 40-question benchmark from the product requirements document.

## 10. What I would change next

1. **Say "unknown" when the data cannot identify an effect.** When the elasticity hits its limit or its interval is wide, the price scenario should not recommend a direction. It should propose a test, with the volume change that would make the increase break even (16.9% here) as the threshold to watch.
2. **Connect and evaluate the semantic check.** Run it against the flipped-direction corruptions from Section 6 and measure how many it catches, and how often it wrongly downgrades a correct finding.
3. **Build the benchmark.** Forty questions with reference answers written from the generator's ground truth, run across the five configurations the requirements document describes, so that changes are measured rather than judged by eye.

## 11. Conclusion

Kaizen's main idea, that agents cite calculations instead of writing numbers, did what it was meant to do. Every number in the brief can be opened to its formula and the rows behind it, and the critic stopped every corrupted figure in the stress test. That is a real guarantee, and it is cheap: the critic runs in milliseconds and needs no model.

But the most instructive answer Kaizen gave was a wrong one that passed every check. The arithmetic was right; the assumption beneath it was not. Making numbers traceable turned out to be the easy part. The harder part is getting the system to recognise when the data cannot answer the question, and to say so as plainly as it states its numbers.

## References

<ol class="references">
  <li id="ref1">Ji, Z., Lee, N., Frieske, R., Yu, T., Su, D., Xu, Y., Ishii, E., Bang, Y. J., Madotto, A., and Fung, P. (2023). Survey of hallucination in natural language generation. <em>ACM Computing Surveys</em>, 55(12), 1–38.</li>
  <li id="ref2">LangChain (2024). <em>LangGraph documentation</em>. <a href="https://langchain-ai.github.io/langgraph/">https://langchain-ai.github.io/langgraph/</a></li>
  <li id="ref3">Raasveldt, M., and Mühleisen, H. (2019). DuckDB: an embeddable analytical database. <em>Proceedings of the 2019 International Conference on Management of Data (SIGMOD)</em>, 1981–1984.</li>
  <li id="ref4">Angrist, J. D., and Pischke, J.-S. (2009). <em>Mostly Harmless Econometrics: An Empiricist's Companion</em>. Princeton University Press.</li>
</ol>
