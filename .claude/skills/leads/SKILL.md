---
name: leads
description: Make this week's batch of researched leads for the sales reviewer in one run - pick region and sector from the rotation, exclude companies already known, research, classify each lead by service (Training, Platform, Custom work, Technology partner), check every lead, review and deliver a week tab in the leads doc plus an Excel file for the call list. Use when the user types /leads, asks "maak nieuwe leads" / "leads voor week 51", or when a scheduled weekly run starts. Drafts only; never contacts anyone.
---

# Lead run

Follow `CLAUDE.md` (lead lists: public business sources only, data minimisation, source per lead, never
contact anyone). The output is a **draft list** for the sales reviewer, who decides whom to call; this run never
mails, calls, connects or messages anyone. It fills the decision-maker's name and public LinkedIn link (found via
search results or the company's own site, never by opening LinkedIn), but never direct numbers or personal email.

**Supplement, not a replacement:** the sales reviewer keeps doing their own acquisition. This run delivers a
small, steady batch (`aantalPerWeek` in `leads/config.json`) to work through next to that. Never
raise the batch size on your own: call time is the limit.

## 1. Week and criteria
- `node tools/leads.js week [nn]` (no argument: current ISO week) gives the region cluster (with its towns),
  sector, number, size, roles, the service labels (`kansen`) with their signals, the weekly `mix`, the extra
  sectors for `Technology partner` and `lessenBelronde` (what worked in earlier calls; pass it to the researcher).
- **Regions:** calling is done per cluster of towns (`regios` in `leads/config.json`). The run stays in the cluster
  with status `nu`; only the sector rotates per week. When the sales reviewer says a cluster is done, set it to
  `gedaan` and the next to `nu` (they choose the next one; if none is marked `later`, ask via the note).
  An argument from the user (`/leads 51`, or "<sector> in <town>") overrides the rotation for this run.
- If `drafts/sales/*-leads-week-<nn>-*.csv` already exists, stop and say so (no second batch for the same week).

## 2. Exclusion list
- `npm run leads:uitsluiten` builds `leads/uitsluiten.txt` from all earlier lead lists in `drafts/sales/` and
  the sales reviewer's own list (path in `leads/local.json`). If it reports that this list is missing or not set,
  continue, but put that at the top of the note (step 6): duplicates with that list are then possible.

## 3. Research (`lead-researcher`)
Brief the agent with: region cluster and its towns, sector, `lessenBelronde`, number (research ~30% extra so the
checks can drop some), size, roles, the labels and `mix` (it classifies every lead in `Kans` + `Instap`; mix is a
guide, not a quota), the path `leads/uitsluiten.txt` (skip every company in it), and the output path
`drafts/sales/<date>-leads-week-<nn>-<regio-slug>-<sector>.csv`. It writes the CSV and the `.md` note.

## 4. Check
1. `npm run leads:check -- <csv> --verwijder-dubbel`. Fix every `FOUT` (have the researcher redo a row, or
   remove the row). A website that doesn't respond (`LET OP`): check the row once more; remove it if the company
   can't be confirmed.
2. **Signal check:** an independent `general-purpose` agent (model sonnet) opens the `Bron` URLs of every lead
   and checks per row: does the company exist at that address, is the size indication supported, does the
   `Signaal` say what the source says (a vacancy still online, news within 6 months), and does every label in
   `Kans` have its own signal (for `Technology partner`: both the financial and the digital half)? For `Training`:
   no sign that the company already had such a course? Is the company part of a larger group (then only `Training`
   is allowed)?
   Decision-maker: does the search result or team page really name this person at this company in this role
   (the checker also never opens LinkedIn pages; doubt → empty both columns)?
   An agency credit in the footer is context only, never a reason to drop. It reports
   `klopt` / `aanpassen: ...` / `verwijderen: ...` per row and changes nothing itself. Apply the verdicts.
   Unverifiable but plausible → keep with `[CONTROLEREN: ...]` in `Signaal`.
3. Trim to `aantal` leads, best fit first (signal strength, size within range, sector match). Run the check once more.

## 5. Excel, leads doc, review
- `npm run leads:excel -- <csv>` writes the `.xlsx` (the call-list columns, links, ja/nee pick-lists): only for
  pasting new rows into the sales reviewer's own list.
- `npm run leads:overzicht -- <csv>` writes `<csv>-leadkaarten.md`: one card per lead (what they do, branche, size,
  general number, website, LinkedIn company page, decision-maker with profile link, backstory, sources).
- **The leads doc** (Claude Docs; ids in `leadsDoc` in `leads/config.json`; while they are empty, create the doc
  once, with an Overzicht tab, and store the ids there) is what the sales reviewer reads, not Word. Per run, in
  one `batch` on that doc:
  1. a new tab `Week <nn> · <regio> · <sector>` holding the cards (the `.md` from `# Leadkaarten` up to
     `## Review checklist`, title line replaced by the tab title, plus one line with the number of leads and the
     top 3 to call first), placed with order `'b' + (999999 - <jaar><week>)` so the newest week is on top;
  2. on the Overzicht tab: the week's rows **at the top** of the table (Week · Bedrijf · Plaats · Kans · Instap),
     a mention chip to the new tab on the "Leadkaarten per week" line, and the "Huidige regio" sentence updated if
     the cluster changed. Read the Overzicht outline first; never recreate the doc or a tab (`update` instead).
  Before building, read the comments on earlier week tabs (`query` utterances): call outcomes or "verkeerde
  beslisser" notes go into the note's open points, and companies marked as not interesting never come back.
  Docs tools not available (e.g. an unattended run): skip the doc, run `npm run word` on the `-leadkaarten.md`
  instead and say in the note that the doc still needs the week tab.
- `brand-reviewer` on the `.md` note (it writes "Review checklist" and "Summary for approver").
- If a shared folder is configured for drafts (see `CLAUDE.md`), copy the `.xlsx` there.

## 6. The note for the sales reviewer (`.md`, written by the researcher, completed by you)
Keep it short, Dutch, `kanaal: sales`:
- week, region, sector, number of leads **per Kans**, how many were dropped in the checks and why (one line each kind)
- **top 3 to call first** (across labels), with the reason and the `Instap` in one line each
- open points (`[CONTROLEREN]`, own list not found, etc.)
- the link to the week's tab in the leads doc; reminder: direct numbers and personal email are looked up by the
  sales reviewer; call results go in their own list, so next week's run skips those companies automatically.

## 7. Finish
- `git add drafts/sales leads/config.json` and commit "Leads week <nn>" (no push unless the user asks).
  Never commit `leads/local.json` or `leads/uitsluiten.txt` (gitignored: they come from the private call list).
- Report in 4 lines max: number of leads, the doc link (week tab), what dropped out, what must be checked.

## Scheduled runs
When this runs unattended (`tools/schedule-leads.ps1`), never ask questions: when something is unclear,
write it under open points in the note and continue. If research yields fewer good leads than `aantal`,
deliver fewer; never pad the list with weak or unverified companies.
