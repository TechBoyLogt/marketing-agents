---
name: week
description: Write all drafts for one week of the content plan in one run - the blog (in blog weeks), the LinkedIn posts, visuals, brand review, Word files and a week overview for the sales reviewer. Use when the user types /week, asks "maak de concepten voor volgende week" / "schrijf week 50", or when a scheduled weekly run starts. Drafts only; never publishes.
---

# Week run

Follow `CLAUDE.md`. Everything is a draft; nothing is posted, sent or scheduled.

## 1. Which week
- Argument given (e.g. `/week 50`): that ISO week. No argument: **next** ISO week (from today's date).
- Read the rows for that week in the newest `drafts/strategy/contentplan/*contentplan*.md` (section "Weekkalender").
  If the week is missing, or the plan is older than the decisions in `CLAUDE.md`
  (e.g. channels, cadence, launch), stop and say the plan needs updating first (`content-planner`).
- Skip items that already have a draft in `drafts/` for that week (check the file names and the week overview).
- **News scan first** (`brand/bronnen.md`): if there is no `drafts/strategy/nieuws/*nieuwsscan*.md` from the last 7 days,
  first run `npm run --silent nieuws > drafts/strategy/nieuws/<date>-nieuwsfeeds.md`, then `market-researcher` for a scan
  (it starts from that feeds file) before writing. Where the scan has a fresher, well-sourced hook for a planned
  topic, use it (same campaign name); if the scan makes a planned topic outdated, swap it and say so in the overview.

## 1b. Topic choice by the sales reviewer and the approver (always, before writing)
They choose the topics (`brand/beslissingen.md`). Look for `drafts/strategy/onderwerpen/*onderwerpen-week-<nn>.md`:
- **Missing:** have `content-planner` write it from the plan and the news scan: per slot (blog in blog weeks, each
  LinkedIn channel) **3–4 options**, each with working title, hook + sources, why now, audience, fit with the plan,
  and the advised option marked. Plus 2–3 reserve topics. Every choice line ends with
  `**Antwoord:** Vul hier je antwoord in`. Run `npm run word` on it. **Stop here** and report: "Onderwerpen klaar ter
  keuze". Write nothing else.
- **Present but not answered** (no choice filled in per slot): stop and say which slots still need a choice.
- **Answered** (in the `.md`, or the sales reviewer gives the choices in the chat; write them into the `.md` first):
  write only the chosen topics in step 2. A slot marked "plan volgen" uses the plan's topic.

## 2. Write (use the agents, in parallel where independent)
- **Use-case blog + product page post:** these come from `/case` (the sales reviewer gives the topic, intake
  questions, the post links straight to the blog). In `/week`, skip the product page slot when a `/case` post exists
  for that week.
- **Blog** (only in blog weeks): `blog-writer`. Written for the week it goes live: hook = news that already
  happened (past tense), angle = a lasting, useful question for the decision-maker (`brand/beslissingen.md`). Cover
  visual: an HTML file in `drafts/creative/covers/` in the house style, rendered to PNG with Edge headless,
  1600x900, into `drafts/content/img/`.
- **LinkedIn**: `linkedin-writer`, all channels from `CLAUDE.md` in one file
  `drafts/content/linkedin/<date>-linkedin-week-<nn>.md`, each with UTM link (campaign from the plan) and a
  rendered image (`npm run kaart`). Plain words, one real closing question. Never invent experiences of real
  people: `[AANVULLEN]`.
- **News facts** (legal or competitor facts): the writer must use sources it actually opened, 2 independent
  per fact (`brand/bronnen.md`); if the item hinges on a legal or competitor fact, have `market-researcher` check it first.
- **Newsletter** only when `CLAUDE.md` says it has started, in weeks without a blog: `newsletter-writer`.

## 3. Review and Word
- `brand-reviewer` on every new draft (it fixes what it can and writes "Review checklist" / "Summary for approver").
- Then `npm run word -- <file>` for each reviewed draft. If a `.docx` is locked (open in Word), report it.
- If a shared folder is configured for drafts (see `CLAUDE.md`), copy the `.docx` files there.

## 4. Week overview for the sales reviewer
Write `drafts/ops/weekoverzicht/<date>-weekoverzicht-week-<nn>.md` (usual draft format, `kanaal: intern`), short:
- table: day, channel, topic, file, status (`klaar voor review` / `[AANVULLEN] nodig` / `wacht op feitencheck`)
- the must-points from each draft's "Review checklist", grouped per role
- what costs the sales reviewer the most time this week
- **Keuzes die ik zelf maakte:** every routine choice made during the run, one line each with the rule from
  `brand/beslissingen.md` it follows, so a human can overrule it
Then `npm run word` on it.

## 4b. Review doc
Run `/weekdoc <nn>`: one doc "Content week <nn>" with an overview tab and one tab per piece, each with its finished
image (render every card; never leave only a visual description). Put the doc link at the top of the week overview.

## 5. Finish
- `git add drafts/` and commit "Concepten week <nn>" (no push unless the user asks).
- Report in 5 lines max: what's ready, what's waiting on whom, anything that failed.

## Scheduled runs
When this runs unattended (e.g. Windows Task Scheduler with `claude -p "/week"`), never ask questions: when
something is unclear, write it in the week overview as an open point and continue with the rest.
