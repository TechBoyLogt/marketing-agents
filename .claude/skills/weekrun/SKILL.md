---
name: weekrun
description: One command for the whole week - leads, topic menu, case intake, all drafts with images, review, Word files and the week's review doc, and processing the comments made in that doc. Each run does every step that can be done now and stops only where a person has to choose or answer, asking that question in the week doc. Use when the user types /weekrun, says "doe de week", "draai alles voor week 51", or when the scheduled run starts. Drafts only; never publishes.
---

# Weekrun: everything for one week, in one command

Follow `CLAUDE.md`. Run it again as often as you like: every run picks up where the last one stopped.
Week: the argument (`/weekrun 51`), otherwise the **next** ISO week.

The person-facing place for the whole week is **one doc: "Content week <nn>"** (`/weekdoc`). Every question for
the reviewers goes into that doc's overview tab (section "Vragen voor deze week", each with an answer line), not in
a separate file. On the next run, read their answers from the doc first.

## Steps (do each one that is not done yet, in this order)

1. **State.** Look up the week doc in `drafts/ops/weekoverzicht/*week-<nn>*` (link + rev). If it exists, read the
   overview tab and comments (`/weekdoc` part B) and write any answers or edits back into the `.md` files before
   anything else.
2. **Leads** (`/leads <nn>`), unless `drafts/sales/*-leads-week-<nn>-*.csv` exists. Independent of everything
   else; never waits for a person.
3. **News scan + topic menu** (`/week` steps 1–1b). No choices yet → put the menu (3–4 options per slot, advice
   marked) in the week doc under "Vragen voor deze week" and continue with step 4.
4. **Case intake** (`/case` steps 1–2). No topic from the sales reviewer yet → propose the next case from
   `brand/cases.md` and ask in the doc: "Akkoord met <case>, of een ander onderwerp?" plus the 4–5 intake questions.
5. **Write** what has answers: the chosen topics (`/week` step 2) and the case blog + post (`/case` step 3).
   Every piece gets a rendered image (`npm run kaart`, covers) in the same run.
6. **Review and Word** for everything new or changed (`/week` step 3, `/case` step 4).
7. **Week doc** (`/weekdoc <nn>`): create it, or update the tabs that changed; overview with status per piece,
   open questions on top, to-do per role.
8. **Report** in 5 lines: the doc link, what is ready, which questions wait for whom.

## Never

- Never ask in the chat when the doc can ask (the reviewers don't read this chat). Never guess an answer a person
  has to give (topics, `[AANVULLEN]`, product status).
- Never post, send or publish; never commit unless the user asks (scheduled runs: `git add drafts/` and commit
  "Weekrun week <nn>", no push).
- Never start a second batch of leads or a second doc for the same week.

## Scheduled / one-click run

`npm run weekrun` (or `tools/weekrun.ps1`) runs this unattended in the terminal and writes a log to `logs/`.
Unattended: no questions in the chat at all; everything open goes into the week doc.
