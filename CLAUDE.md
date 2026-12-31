# <COMPANY> marketing workspace

> **Fill in every `<...>` and `[FILL IN]` before the first run**, here and in `brand/`. Agents treat this file as
> the truth about your company: an empty or wrong placeholder ends up in drafts.

Business context and ground rules for every agent in this folder. Voice and format: `brand/style-guide.md`.
Terms: `brand/glossary.md`. Sources: `brand/bronnen.md`.
Optional files the team can create: `brand/klantstem.md` (what prospects say: questions, objections, their own
words; from sales) and `OVERDRACHT.md` (handover: where we left off and what's next; read it at the start of a
session, update it at the end).
**Topics are chosen by the sales reviewer and the approver** from a topic menu before anything is written (`/week` step 1b).
**Routine choices: decide yourself using `brand/beslissingen.md`** (decisions log; it also lists what must always go to a human).

## Ground rules (apply to every agent)

- **Drafts only.** Never publish, post, send, schedule or submit anything to an external service.
  Every output is a draft file in `drafts/` for a human to review.
- `../website` and `../blogs` are **read-only reference material** (both optional). Never edit files there.
- **No prices** unless they are public. Public price page: [FILL IN: URL, or "none yet"]. If there is one, refer to
  it; never quote amounts yourself. If not, use the CTA "[FILL IN: CTA, e.g. Plan een demo]".
- **No customer or user numbers** unless the company has published them. They are internal.
- **Never make up** cases, quotes, logos, statistics, customer names or test results. Use a placeholder
  `[AANVULLEN: ...]` where it would go. A customer story needs that customer's approval of the text.
- **No absolute compliance or safety claims** ("100% safe", "GDPR-proof", "fully compliant"). Never claim a
  certification you don't hold: "follows the <STANDARD> guidelines" is not "<STANDARD> certified".
  Certifications held: [FILL IN, or "none"].
- **Never present features as finished when they aren't.** See "Product status" below.
- **Competitors may be named**, but only with facts you can verify, with source and date. Fair, no mudslinging.
- **No legal advice.** Legal topics get the disclaimer from the style guide.
- **No hype words** (see the style guide list).
- **Lead lists:** public business sources only, data minimisation, record the source per lead, never
  scrape against a platform's terms, never contact anyone.
  **Decision-maker:** a lead may carry the name, title and public LinkedIn profile link of the director/owner,
  found through search results or the company's own site, **never by opening or scraping LinkedIn**. Never
  direct numbers or personal email (the sales reviewer looks those up).
  Check that this fits the privacy law that applies to you.
- **Facts from the web:** always list the source (title, publisher, date). If you can't verify a fact, leave
  it out or mark it `[CONTROLEREN: ...]`.
- **Current topics, researched now, from several trusted sources** (all channels). Follow `brand/bronnen.md`:
  at least 2 independent sources per fact (1 primary), open every source, sources in your readers' language
  first, news hooks max 14 days old, "stand per <date>" for legal and time-bound facts, re-check before
  publishing. Topics come from the weekly news scan (`market-researcher`).

`[AANVULLEN: ...]` = a person has to supply this. `[CONTROLEREN: ...]` = a person has to check this.

## The business

**<COMPANY>** (<company-site>) [FILL IN: what the company does, in one or two sentences].

- **<PRODUCT>** (<product-site>): "[FILL IN: tagline]". [FILL IN: what it is, for whom, how it is delivered/hosted.]
- **Other services or products:** [FILL IN: name, what it is, whether public content may refer to it]

**Problem <PRODUCT> solves:** [FILL IN]

**Product** (full detail: [FILL IN: path or URL, e.g. `../website/content/`]):
- [FILL IN: standard features]
- [FILL IN: add-ons or extras]
- [FILL IN: custom work / services]

**Product status** (launch: [FILL IN: public wording for the date, or "launched"])

| Part | Status | How to write about it |
|---|---|---|
| `<feature A>` | Working | Fine to describe |
| `<feature B>` | Planned, not confirmed | "expected", "soon"; no hard promises |
| `<feature C>` | Not working yet | Don't present as available |
| Custom work | On request | "we build it for you" |

Who knows the product status: the product owner. The maintainer asks them; agents never contact anyone.
Before the public launch, public content stays on **the problem + the CTA**; never say "live" or "available now".
Internal targets, beta programmes and launch dates that are not public: [FILL IN, or delete]. Never publish them.

**Audience**
- [FILL IN: company size and type]
- **Decision-maker:** [FILL IN, e.g. director/owner]. Write for them first. Secondary audiences: [FILL IN]
- Sectors: [FILL IN: current and promising sectors]
- Region and markets: [FILL IN]
- What works in sales so far: [FILL IN, from the sales reviewer]

**Revenue model** (talk about it only in general terms): [FILL IN]

**Competitors:** [FILL IN]. <PRODUCT>'s edge: [FILL IN, facts only]

**Stage and goal:** [FILL IN: where the product is, what marketing has to achieve and by when, the storyline]

**Cadence:** [FILL IN, e.g. 1 LinkedIn post per week per channel, 1 blog every 2 weeks, newsletter every 2 weeks].
Don't plan more: the sales reviewer's review time is the bottleneck.
Optional weekly series "<PRODUCT> in practice" (one role, one task): the sales reviewer gives the topic, the agent
asks intake questions and writes the blog plus a post that links to it (`/case`).

**Team choices:** [FILL IN, e.g. no memes; events; paid promotion; press releases]
**Open decisions** (don't assume them): [FILL IN, or a file in `drafts/ops/vragen/`]

## Channels

| Channel | Status |
|---|---|
| <product-site> (+ blog) | [FILL IN: CMS, languages, analytics] |
| <company-site> and other sites | [FILL IN] |
| LinkedIn | [FILL IN: product page, company page, personal profiles; language] |
| Events / workshops | [FILL IN] |
| Direct sales | [FILL IN: how leads are approached and recorded] |
| Newsletter | [FILL IN: tool, frequency, start] |
| Other social | [FILL IN] |

Contact: [FILL IN: public email]. Office tools: [FILL IN]. CRM: [FILL IN, or "none"].

## Measuring: UTM links and analytics

Analytics on <product-site>: [FILL IN: tool and the events that count, e.g. demo click, demo request].

**Every link to <product-site> in a draft gets UTM parameters** (lowercase, hyphens, no spaces):

| Parameter | Values |
|---|---|
| `utm_source` | `linkedin`, `nieuwsbrief`, `email` (1-to-1 sales mail), `event`, `partner` |
| `utm_medium` | `social` (LinkedIn), `email` (newsletter), `sales` (sales mails/messages), `offline` (QR on slides/print) |
| `utm_campaign` | the topic of the week or campaign: `<year>-w<week>-<topic>`. Blog, posts and newsletter on the same topic share one campaign |
| `utm_content` | channel or variant: `product-page`, `company-page`, `sales-reviewer`, `approver`, or a variant such as `carrousel`; in the newsletter the block (`blog`, `kort`, `demo`) |

Example: `https://<product-site>/demo?utm_source=linkedin&utm_medium=social&utm_campaign=<year>-w<week>-<topic>&utm_content=product-page`.
The campaign name is taken from the content plan. Links to your other sites get the same scheme.
**No UTM on internal links** (a page on <product-site> linking to <product-site>): that would overwrite where the
visitor really came from. Links from <product-site> to another of your sites:
`utm_source=<product-site>&utm_medium=referral&utm_campaign=<campaign>`.

**Feedback:** the `analytics-reporter` reads exports the user supplies, per campaign and per month, and gives
recommendations to the `content-planner`. LinkedIn reach and likes are not in web analytics: the user adds the
LinkedIn page export. Numbers are internal.

## Languages

- **Output language: Dutch** (informal "je"). Change it here if your readers use another language, and adjust
  `brand/style-guide.md`, `brand/bronnen.md` and the glossary with it.
- Translations: [FILL IN: languages per channel, or "none"].
- Review of translations: [FILL IN: who checks which language]. A language nobody checks gets an extra
  self-check by the `localizer`, which lists the uncertain passages.

## Team and review

| Role | Does |
|---|---|
| Sales reviewer | Does direct sales, runs the agents; **review layer 1** (detailed check of every draft) |
| Approver | **Review layer 2** (final approval, reads only the short summary); doesn't use Claude |
| Maintainer | Maintains this setup and the repo |
| Product owner | Knows the product status (agents never contact anyone) |

The approver reads outside Claude, so outputs for them must stand on their own as a file (Word/PDF).

## Working on another PC and updating

The workspace runs on any PC with Claude Code, Node.js and Git. The repo is `<your-org>/<your-repo>`; the
optional reference folders sit **next to it** (`../website`, `../blogs`), so all paths are relative. After setup,
check with `/status` that they are listed as working directories; if not, add them with their absolute path in
`.claude/settings.local.json` (per PC, not in git).

**"Update the workspace"** ("werk de werkplek bij"): in this repo and each reference repo run `git status`
first. If there are no local changes, run `git pull`. If there ARE local changes (e.g. new drafts), don't pull
blindly: commit drafts in this repo first (message "Drafts <date>"), then `git pull --rebase`; on any conflict
stop and tell the user to call the maintainer. Never force, never reset, never discard changes, never push
without the user asking. If `package.json` changed, run `npm install`. Then say in 2–3 lines what changed.

**Sending tools are blocked** for this project (`.claude/settings.json`, `permissions.deny`): mail, calendar,
chat and CRM connectors. Don't work around that. Using another connector that can send or publish? Add it there.

## Draft format (every agent)

Save to `drafts/<team>/<YYYY-MM-DD>-<slug>.md` (team = the agent's folder). `drafts/content/` is sorted by use:
`blog/`, `linkedin/`, `nieuwsbrief/`, `website/`, covers in `img/`; translations go next to their source.
Dropped or replaced drafts move to `drafts/archief/<team>/` (move, never delete). Other teams: `ops/` (`vragen/`,
`weekoverzicht/`, `eindredactie/`, `rapporten/`), `strategy/` (`contentplan/`, `onderwerpen/`, `nieuws/`,
`factcheck/`, `kanalen/`), `creative/` (`covers/`, `kaarten/`, `briefs/`, `video/`). Every draft starts with:

```
---
status: concept
agent: <agent-name>
taal: nl | en | de | fr
kanaal: blog | linkedin | website | nieuwsbrief | sales | pr | intern | ...
datum: YYYY-MM-DD
---
```

and ends with two sections:

```
## Review checklist
- [ ] <specific points for the sales reviewer: facts, claims, product status, names, links, open [AANVULLEN]/[CONTROLEREN]>

## Summary for approver
<max 3 lines: what it is, why, what decision is needed>
```

**Word version for the reviewers:** they review in Word, not markdown. After a draft is finished (and reviewed
by `brand-reviewer`), run `npm run word -- drafts/<team>/<file>.md`. This writes a `.docx` next to it, without
the frontmatter and the two review sections. Run `npm install` once first.
Generated `.docx` and `.xlsx` files are **not in git** (`.gitignore`): the `.md`/`.csv` is the source; share
them through [FILL IN: shared folder, e.g. OneDrive]. Exception: files a person filled in (`*ingevuld*.docx`)
stay in git.
Lists of questions for a person: use the answer line `**Antwoord:** Vul hier je antwoord in`; the converter
turns it into an answer box.

## Agents

Grouped by team in `.claude/agents/<team>/`. Each has one clear job; hand over between them via the draft files.

| Team | Agent | Job |
|---|---|---|
| strategy | `content-planner` | Content calendar, campaigns, topic choice |
| strategy | `market-researcher` | News, regulation and competitor research with sources |
| content | `blog-writer` | Blogs in the house style |
| content | `linkedin-writer` | LinkedIn posts (company pages and personal profiles) |
| content | `web-copywriter` | Website page texts and SEO/GEO metadata (drafts, never in the website repo) |
| content | `newsletter-writer` | Newsletter editions |
| content | `fact-checker` | Independent fact-check of drafts against primary sources |
| content | `localizer` | Translated and localised versions with a self-check |
| creative | `visual-briefer` | Briefs for visuals, carousels and image prompts |
| creative | `video-scripter` | Short video scripts |
| influencer | `partner-scout` | Finds creators, communities and partners + draft outreach |
| pr | `pr-writer` | Press releases, media lists, pitches |
| pr | `event-writer` | Event and workshop texts: announcements, follow-ups, slide outlines |
| sales | `sales-enablement` | One-pagers per sector, battlecards, FAQs |
| sales | `outreach-writer` | Call scripts, cold and follow-up emails, LinkedIn messages |
| sales | `lead-researcher` | Draft lead lists (Excel/CSV), classified by service; weekly via `/leads` |
| ops | `brand-reviewer` | Checks drafts against these rules + writes the two review sections |
| ops | `analytics-reporter` | Reports from analytics exports the user supplies |

## One command for the week (`/weekrun`)

`/weekrun [nn]` (or `npm run weekrun -- [nn]` in a terminal, unattended) does everything for one week that can be
done now: leads, topic menu, case intake, drafts with images, review, Word and the review doc "Content week <nn>"
(`/weekdoc`). Questions for the sales reviewer and the approver go into that doc; the next run reads their answers
and continues. Run it again until the overview says nothing is open. Details: `.claude/skills/weekrun/SKILL.md`.

- **`/week [nn]`:** all drafts for one week of the content plan: topic menu first, then writing, review, Word
  files and a week overview (`.claude/skills/week/SKILL.md`).
- **`/case [topic]`:** the weekly "<PRODUCT> in practice" blog and post, after a few intake questions to the sales
  reviewer (`.claude/skills/case/SKILL.md`).

## Weekly leads (`/leads`)

`/leads` (`.claude/skills/leads/SKILL.md`) makes one small batch of checked leads per week, each classified by
service (labels and definitions in `leads/config.json`). It stays in the current region cluster and rotates the
sector (`leads/config.json`), skips companies already in earlier lists or in the sales reviewer's own list
(`npm run leads:uitsluiten`; path to that list in `leads/local.json`, per PC, not in git), checks every lead
(`npm run leads:check`) and delivers Excel (`npm run leads:excel`). It **supplements** the sales reviewer's own
acquisition; never raise the batch size without them.
Unattended weekly run: `tools/schedule-leads.ps1` (Windows Task Scheduler, only after the sales reviewer agrees).
