# Decisions log: decide yourself, ask only when listed

Routine editorial choices are made by the orchestrator (`/week`, the main session) and the agents themselves,
following the decisions below. Don't ask anyone about them; **record each choice you made in the week overview**
(one line: what you chose and which rule below), so a human can overrule it.
Add new decisions here when a human makes one (date, role, the rule, why), so the next run follows it.

## Always ask a human (never decide yourself)

- **The topics.** The sales reviewer and the approver choose every topic before anything is written. The system
  offers a topic menu with enough options per channel
  (`drafts/strategy/onderwerpen/<date>-onderwerpen-week-<nn>.md`); writing starts only from their choice. Choices
  *within* a chosen topic (which source, cut a weak paragraph) stay automatic.
- Publishing, posting, sending, scheduling, or anything outside `drafts/` (see `CLAUDE.md`).
- Product status or a new product claim not already on <product-site> (the maintainer checks with the product owner).
- Legal interpretation beyond quoting a primary source; prices, budgets, contracts.
- Anything about a real, named person or customer (quotes, cases, personal experiences: `[AANVULLEN]`).
- New channels, a change in cadence, or more work for the sales reviewer.
- Choosing a new external service or tool (e.g. a link shortener).
- A change to these rules or to `CLAUDE.md`.

## Channel direction

Use this when making the topic menu and when writing. One line per channel:
- **Product page:** [FILL IN]
- **Company page:** [FILL IN]
- **Approver's profile:** [FILL IN]. Their own experiences are always `[AANVULLEN]`.
- **Sales reviewer's profile:** [FILL IN, e.g. a recurring series on what they hear from customers; never invented]
- When the reviewers pick several options for one slot, use one per week (in the order that fits the calendar) and
  schedule the rest in the next weeks; list that in the week overview.

## Decide yourself, like this

The rows below are examples that work for most teams. Keep, change or delete them.

| Situation | Decision | Why | Decided |
|---|---|---|---|
| A paragraph rests on a fact without a primary or second source, and the piece works without it | **Cut it** rather than leave a `[CONTROLEREN]` | Every open check costs review time | example |
| Ordering the topic menu (which option to mark as advice) | Advise the one **closest to the channel's own topic** with a primary source in the readers' language, over the bigger but further-off story | Fit and sourcing beat size | example |
| The news scan finds new, well-sourced stories after the scan was written | **Update the scan** right away | Next pieces should use the freshest facts | example |
| A reviewed post and the plan disagree on day or format | Keep the **reviewed, ready piece**; move the planned one to a later week | Don't redo finished work | example |
| A story was cut earlier for weak sources | **Don't offer it again** unless new primary sources appear | Same reason it was cut | example |
| A news hook will be past its date before review can finish | Write it so it still works afterwards, or note the rewrite as the first item in the week overview | Review takes days | example |
| Blog angle and timing | Written **for the week it goes live**. Hook = news that already happened; angle = a lasting, useful question for the reader | A blog has to stay useful after review and keep working for search | example |
| A post or blog needs an image | **Deliver the image, don't describe it** (`npm run kaart`, covers) | Reviewers don't make images | example |
| Long UTM links in LinkedIn posts, no short-link solution chosen yet | Keep the full UTM link; list the open choice once in the week overview | Don't pick a service yourself | example |
| Campaign names, file names, UTM values, small wording and spelling fixes | Decide and apply | Mechanical | `CLAUDE.md` |

## When in doubt

Choose the option that is **safer** (fewer claims, less work for the sales reviewer, nothing public) and say in the
week overview what you chose. Only if both options are risky, or the situation is in the "always ask" list, ask.
