---
name: case
description: Weekly use-case run ("<PRODUCT> in practice") - the sales reviewer gives the topic (a role and a task, e.g. HR drafting an employment contract), Claude asks a few intake questions, then writes the use-case blog and a LinkedIn post for the product page that links straight to that blog, reviews both and makes Word files. Use when the user types /case, or says "het onderwerp van deze week is ...", "maak de productblog over ...", "case van deze week". Drafts only; never publishes.
---

# Use case of the week

Follow `CLAUDE.md`. Everything is a draft. Series list and fixed rules: `brand/cases.md`.

## 1. Topic from the sales reviewer
- Argument given (e.g. `/case hr arbeidscontract`): that is the topic.
- No argument: show the open rows and the ideas for later from `brand/cases.md` and ask the sales reviewer which one, or their own.
- If a draft for this topic already exists (column "Bestand"), don't write it again: go to step 2 and use the answers
  to improve that draft.

## 2. Intake questions (always, before writing)
Ask the sales reviewer **4–5 short questions** in one go (AskUserQuestion where the answer is a choice, otherwise in chat):
1. What does this role do now for this task, and what takes the most time? (in prospects' own words)
2. A real situation they heard, anonymised. May we use it? (only with the customer's permission, else it stays a "Stel:" example)
3. Which documents, templates or systems do these people use? (e.g. Word template, Excel, accounting software, SharePoint)
4. What must always stay human work here?
5. Which week, and should a personal profile also share it?
Save the answers in the draft under `## Intake questions` (question + **Antwoord:**). If a question is skipped,
write `[AANVULLEN: sales reviewer]` at the spot in the blog that needs it (max 2). Unattended run: don't ask, use the
questions as an answer list in the draft, and write the blog so it reads fine without them.

Then check the features: only what is on `../website` (the product site's page content), with the status from
`CLAUDE.md`. A step the site doesn't confirm gets `[CONTROLEREN: product owner – ...]` (the maintainer asks).

## 3. Write
- `blog-writer`: `drafts/content/blog/<date>-blog-<slug>.md`, in the same format as earlier blogs in that folder,
  with the sales reviewer's answers worked in.
- Then `linkedin-writer`: one post for the **product page** in `drafts/content/linkedin/<date>-linkedin-product-<slug>.md`.
  It opens with the task of the role (not with <PRODUCT>), shows 2–3 steps, and links **directly to this blog**:
  `https://<product-site>/blog/<slug>?utm_source=linkedin&utm_medium=social&utm_campaign=<campaign>&utm_content=product-pagina`.
  Campaign: `<year>-w<week>-<topic>`. Optional, if asked for in question 5: a short post for a personal profile with
  the same link (`utm_content=<profile>`).
- Cover: an HTML file in `drafts/creative/covers/` (title + 2–3 document cards), rendered to
  `drafts/content/img/<date>-cover-<slug>.png` (Edge headless, 1600x900, like `tools/kaart.mjs`). The post gets the cover
  or a card from `npm run kaart`.

## 4. Review and Word
`brand-reviewer` on both drafts, then `npm run word -- <file>` for each. Update the row in `brand/cases.md`
(status, file). Record routine choices in the week overview with the rule from `brand/beslissingen.md`.

## 5. Finish
Add the blog and the post to the week's review doc with `/weekdoc <week>` (cover and card included).
Report in 5 lines max: what's ready, the open `[AANVULLEN]`/`[CONTROLEREN]`, and what the sales reviewer must check first.
Commit only when the user asks.
