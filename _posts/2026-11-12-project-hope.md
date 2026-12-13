---
title: "PROJECT HOPE: A Quiet Game for People Affected by Cancer"
author: Aadi Singh
date: 2026-11-12 18:00:00 +0000
tags: [cancer, game-design, accessibility, privacy, health]
excerpt: "A cozy pixel-art world where nothing is required: you can explore, rest, learn a little about cancer, or write privately, and skipping anything costs you nothing. The design rules behind it, the clinical gate on its educational content, and why it is still a preview."
kicker: "Health & games"
thumbnail: /assets/img/thumbs/project-hope.svg
image: /assets/img/og/project-hope.jpg
---

*Project note on PROJECT HOPE, a browser game built with Phaser, React and TypeScript. You can [play the preview in your browser](https://pponetwothree.github.io/project-hope/): it needs no account, and nothing you do in it leaves your device. The code, design documents and test suite are on [GitHub](https://github.com/PPonetwothree/project-hope). This is a preview build: its educational content has not been reviewed by a clinician, and the game is not medical advice, a medical device or therapy.*

<p class="abstract"><strong>Summary.</strong> Most health apps for people with cancer are trackers, reminders or information portals, and almost all of them ask something of the user. PROJECT HOPE asks nothing. It is a small pixel-art world with five places to walk around, nine characters to talk to, 20 optional quests and 20 short activities. Every activity can be paused, left or skipped, and skipping a quest gives the same reward as finishing it. There are no timers, scores, streaks or leaderboards. A library of sample lessons about cancer sits behind a clinical review gate, so that in a production build only clinician-approved content can appear; today that means none. Everything the player writes stays on their device, and the game makes no network requests once it has loaded. It works offline, by keyboard, mouse or touch, and with large text, high contrast and reduced motion. It passes 57 unit tests and 24 browser tests, but it has not yet been reviewed by clinicians, a safeguarding lead or disabled players, and it is not ready for patients.</p>

## 1. The idea

A cancer diagnosis tends to fill a person's days with things they have to do: appointments, medicines, forms, conversations they did not choose. Energy runs low. People are often expected to be informed, organised and brave, sometimes all at once.

PROJECT HOPE starts from the opposite brief. It is a place to explore when you have energy, rest when you are tired, learn when you are curious, and say something when you want to. It should never tell anyone how they ought to feel.

Five rules shaped every decision:

1. **Nothing is required.** Every activity can be skipped, and walking around doing nothing is a valid way to play.
2. **No scores about the person.** Rewards are flowers and ornaments for a garden, never a judgement.
3. **Company, not coaching.** The characters listen, wonder and share. They do not cheer anyone on or try to fix them.
4. **Small sessions.** Every activity fits into a few minutes and can be stopped halfway.
5. **Private by construction.** No accounts, no cloud, no analytics, nothing sent anywhere.

## 2. The world

The world is drawn in 16-pixel tiles with a soft palette: greens, muted blues, warm yellows and wood. There is no hospital in it, and no medical imagery. All of the art, 16 kinds of ground tile and 69 objects and icons, is drawn by code at runtime, so the game ships no image or sound files and has nothing to lose when offline.

**Table 1: Five places, each with a theme**

| Place | Theme | Who you meet | What you can do |
|---|---|---|---|
| The Village of Voices | Identity, feelings, belonging | Mira, Theo, Rowan, Nia | Finish a story, name feelings, sit by the river, tend your own garden |
| The Knowledge Library | Health literacy | Sage | Read sample lessons, a glossary, myth-or-fact cards |
| The Garden of Small Things | Everyday wellbeing | Wren | Pattern and memory games, sorting seeds, a greenhouse for resting |
| The Circle of Friends | Communication and company | Juno, Sol | Practise a hard conversation, prepare questions, pack for an appointment |
| The Horizon | Meaning and creativity | Marlow | Write a letter to yourself, paint, weave a story, look at the stars |

<figure>
  <img src="{{ '/assets/img/project-hope/fig1-village.png' | relative_url }}" alt="A pixel-art village square seen from above: a stone square with a well, a noticeboard and a lamp post, a white library with columns, cottages with coloured roofs, round trees and a few villagers.">
  <figcaption>Figure 1. The Village of Voices, the hub of the world. The library is top left; the player's cottage and garden plot are below. Screenshot from the game.</figcaption>
</figure>

Players walk with the arrow keys or W, A, S and D, or click or tap where they want to go. Touch screens get on-screen direction buttons. Every location is open from the start, and a hidden glade rewards anyone curious enough to look behind the greenhouse.

## 3. Company, not coaching

The characters were written to a few rules: acknowledge a feeling before trying to fix it, never say "stay positive", and let every offer be declined warmly. Rowan, who sits by the river, has a quest whose only objective is to sit with him for a while.

<figure>
  <img src="{{ '/assets/img/project-hope/fig2-rowan.png' | relative_url }}" alt="A dialogue box over the village. Rowan, wearing a blue beanie, says: Hello. I'm Rowan. I'm not doing anything in particular. You're welcome to not do it with me. Four replies are offered, including: I feel like everyone expects me to be strong, and: Sit down without saying anything.">
  <figcaption>Figure 2. Rowan's quest asks nothing. If you say you feel everyone expects you to be strong, he replies: "You don't have to perform strength here." Screenshot from the game.</figcaption>
</figure>

Other conversations do practical work. At the café, Juno plays "Sam", a friend who means well but keeps saying the wrong thing ("You look great! You'd never know anything was wrong."), and the player tries out replies. No reply is marked best. One of the options is for a player with few people to ask for help, and the response points out that care teams can often connect people with support. The game never assumes a player has family nearby.

Characters also rotate through their small talk, so a second visit does not repeat the first.

## 4. Activities with nothing to lose

All 20 activities run inside one shared frame. It provides instructions, a choice of three levels ("gentle", "standard" and "a little more", which change only how long an activity lasts), and buttons to pause, skip, leave and replay. There are no timers anywhere. In the memory game, cards stay face up until you choose the next one, and you can peek at all of them whenever you like.

Feedback describes the activity, never the person. A different answer gets "let's look at that one together" and an explanation, never "wrong". Activities that might ask for something personal always offer a fictional alternative.

<figure>
  <img src="{{ '/assets/img/project-hope/fig3-emotions.png' | relative_url }}" alt="The Emotion Palette activity. A scenario reads: Theo waited all afternoon for a friend who, in the end, could not come. Below is a grid of sixteen labelled colour swatches, from Calm and Hopeful to Lonely, Sad and Angry; Sad, Tired and Lonely are selected.">
  <figcaption>Figure 3. The Emotion Palette, answered for a character instead of for yourself. Every colour carries its word, so colour is never the only cue. Screenshot from the game.</figcaption>
</figure>

The brief called for some drag-and-drop activities. They were built as tap-to-place instead, because drag-and-drop shuts out keyboard and switch users and is awkward on many touch screens.

None of these activities is described as training, therapy or rehabilitation, and the game makes no claim that they improve memory, mood or anything else. A unit test fails the build if an activity's description uses that kind of language.

## 5. Learning, behind a clinical gate

The Knowledge Library holds 14 short lessons in six modules, from "What is cancer?" through diagnosis, treatment and supportive care to life during and after treatment. There are also 28 glossary entries, ten myth-or-fact cards and two picture guides. Each lesson comes in three lengths, a short version, a fuller one and a detailed one, with an optional quick check that never calls an answer wrong.

All of it is sample material, drafted from public patient information. **None of it has been reviewed by a clinician.** So the content carries a review status, and a single gate decides what the interface may show.

**Table 2: Review statuses and where content appears**

| Status | Meaning | Preview build | Production build |
|---|---|---|---|
| Draft | Being written | Hidden | Hidden |
| Awaiting clinical review | Written, unchecked | Shown, labelled as sample material | Hidden |
| Approved for publication | Signed off by a qualified reviewer | Shown | Shown, with the reviewer's role and review dates |

Approved content also needs a reviewer's role and an approval date, and it disappears automatically once its review date has passed. The interface can only obtain clinical content through the gate, and tests enforce every row of Table 2. A production build of the current content was checked by hand: the library shelves are empty and explain why.

<figure>
  <img src="{{ '/assets/img/project-hope/fig4-lesson.png' | relative_url }}" alt="A lesson titled What is cancer? in the Knowledge Library. A yellow banner says Sample material: nothing in this library has been reviewed by a clinician yet. A badge on the lesson repeats the warning. Tabs offer The short version, A bit more, and In more detail, above a short explanation and an optional quick check.">
  <figcaption>Figure 4. A sample lesson. The warning appears on the library, on the lesson, and in a banner on every screen of the preview build. Screenshot from the game.</figcaption>
</figure>

Whatever a lesson says, the game never answers a question about the player's own health. Ask Sage, the librarian, and she points you to your treating team for any new or worrying symptom, and to local emergency services for anything urgent. Then she offers to help you write the question down.

That is what **My Care Notebook** is for: an appointment checklist, a list of questions grouped by topic (diagnosis, treatment, side effects, when to seek help, medicines, support, follow-up), space to note what the care team said, and a question sheet to print or download. It asks for no diagnosis, results or treatment details, and it is not a medical record.

## 6. Privacy by construction

The game is a folder of static files. Once loaded, it makes no network requests apart from its own files, and a browser test checks that. Saves, the journal and the notebook live in the browser's own database. A unit test scans the source code and fails if any code that sends data over the network appears.

The game says plainly that local storage is **not encrypted**: anyone who can open the same browser can open the game. On first run it asks whether other people use the device; if so, it shows a reminder wherever you can write and offers to keep journal entries only until the page is closed. Players can download everything as one file, download the journal as text, or delete everything after a confirmation that lists exactly what will go.

The hardest design question was safeguarding. The brief said two things that pull against each other: never analyse what people write in their journal, and do not carry on as if nothing happened if someone writes that they might harm themselves. The compromise is narrow and visible. At the moment an entry is saved, the text is compared on the device with a short list of explicit phrases. A match opens a support message that says what the game cannot do (see what you write, or call for help) and points to real people. Nothing about the match is stored or sent, and the entry is saved unchanged. The check will miss things and sometimes trigger on fiction, which is why a "Need support right now?" link is also visible wherever the player can write. Whether the check should exist at all is a decision for a safeguarding lead.

The support page also lists local helplines, but the game ships with none. It never invents contact details. The organisation that deploys it adds verified ones to a configuration file.

## 7. Accessibility

Accessibility was part of the design from the start: the people this game is for include children and older adults, people in active treatment with fatigue or "chemo brain", and people with visual, hearing or mobility difficulties.

<figure>
  <img src="{{ '/assets/img/project-hope/fig5-high-contrast.png' | relative_url }}" alt="The quest log in high-contrast mode with large text: white text on black, yellow highlighted buttons and thick white outlines. It reads: Everything here is optional. Nothing expires, nothing is lost by leaving it, and skipping gives you the same keepsake as finishing.">
  <figcaption>Figure 5. The quest log with high contrast and large text switched on. Every quest can be skipped from here. Screenshot from the game.</figcaption>
</figure>

- **Text and colour.** Four text sizes, a high-contrast theme, and words beside every colour.
- **Motion.** One switch, which follows the system setting by default, stops every animation, fade and shimmer.
- **Input.** Full keyboard play, click-to-walk, and on-screen buttons for touch. Dialogs keep keyboard focus inside them and hand it back when they close.
- **Sound.** Sound is off by default, in case the player is in a waiting room. When it is on, each sound has a caption, and nothing is ever conveyed by sound alone.
- **Effort.** Autosave on every change, pause anywhere, a "shorter activities" setting, and a simple-language mode.
- **Screen readers.** Everything you read or type is ordinary HTML with labels and live regions. The canvas only draws the world.

## 8. How it was built and tested

The world runs in Phaser 3. Everything the player reads or types (menus, dialogue, activities, the journal, the library) is React on top. The two share one set of state stores and a small typed bridge, so there is only ever one copy of the game's state. Quests, dialogue, maps, items and lessons are data, validated against schemas. The whole thing is about 10,000 lines of TypeScript.

The tests aim at the promises rather than the code. The 57 unit tests check, among other things, that every quest can be completed and skipped, that skipping never takes anything away, that every map object can actually be walked to, that every dialogue line leads somewhere, and that the clinical gate behaves as in Table 2. The 24 browser tests play the game in Edge: creating a character, walking, talking, travelling between all five places, saving and reloading, writing and deleting journal entries, the safety message, every activity's pause and skip buttons, keyboard-only use, export and deletion, and a full session with the network switched off.

That last test found the most important bug. The offline cache stored every file correctly, but the browser refused to use the cached scripts because of a `Vary` header the local web server sent, so the built game showed a blank page offline. The fix was a single option on the cache lookup.

## 9. What it is not, yet

- **Not clinically reviewed.** Every lesson is sample material. A production build currently shows an empty library.
- **Not safeguarding-reviewed.** The distress pathway and the phrase check need sign-off, and local support contacts need adding.
- **Not tested with people.** No player affected by cancer, no clinician and no disabled player has used it. The tone of the dialogue most needs their judgement.
- **Not fully accessible.** It has not been tested with screen readers, and the map itself cannot be explored without sight; every activity can be reached from menus instead.
- **Narrow testing.** It has only been tested in a Chromium browser on a laptop, not in Firefox or Safari, or on real phones.
- **Not a treatment.** No claim is made that playing it improves anyone's health, mood or memory.

## 10. Next

The next steps depend on other people more than on code. The game needs clinical review of every lesson, a safeguarding review and verified local support contacts, and play-testing with people affected by cancer. On the software side, the plan is to strip unapproved content from production builds entirely, add a way to move around the world without sight, and give the four newer places the depth of the village.

<figure>
  <img src="{{ '/assets/img/project-hope/fig6-lighthouse.png' | relative_url }}" alt="Dusk at the Horizon: a dark blue sea with stars above a sandy beach, a white and teal lighthouse with its lamp glowing, an easel, a bench and a lamp post.">
  <figcaption>Figure 6. The Horizon. Marlow, the lighthouse keeper: "People think a lighthouse is for showing the way. It isn't. It only says: here is one fixed thing." Screenshot from the game.</figcaption>
</figure>

<div class="references" markdown="1">

## References

- National Cancer Institute. *What Is Cancer?* [cancer.gov](https://www.cancer.gov/about-cancer/understanding/what-is-cancer)
- World Health Organization. *Cancer* (fact sheet). [who.int](https://www.who.int/news-room/fact-sheets/detail/cancer)
- World Health Organization. *Palliative care* (fact sheet). [who.int](https://www.who.int/news-room/fact-sheets/detail/palliative-care)
- World Wide Web Consortium (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*. [w3.org](https://www.w3.org/TR/WCAG21/)
- Singh, A. (2026). *PROJECT HOPE: Beyond the Diagnosis*. [Code](https://github.com/PPonetwothree/project-hope) · [Playable preview](https://pponetwothree.github.io/project-hope/)

</div>
