---
name: weekdoc
description: Build or update the one review doc for a week ("Content week <nn>") - an overview tab plus one tab per blog/post with the clean text and the finished image - so the reviewers see everything in one place; and write their doc edits and comments back into the drafts ("verwerk mijn opmerkingen week <nn>"). Use when the user types /weekdoc, says "maak het weekdocument", "zet week 51 in een doc", or "verwerk mijn opmerkingen". Runs at the end of /week and /case. Drafts only; never publishes.
---

# Weekdoc: one review doc per week

Follow `CLAUDE.md`. The `.md` files in `drafts/` stay the source; the doc is the review layer on top of them.
Docs tools: the Claude Docs connector (`batch`, `update`, `read`, `query`, `export`, `create`). If they are not
available, say so and stop (the Word files still work).

## A. Build or update (`/weekdoc <nn>`, default: next ISO week)

1. **Find the week's drafts.** Every draft whose `utm_campaign` contains `-w<nn>-`, the case blog for that week
   (`brand/cases.md`), newsletter meant for that week, and the week overview
   (`drafts/ops/weekoverzicht/*week-<nn>*`). List them in the chat before building.
2. **Every piece gets a finished image.** Never only a description: the reviewers don't make images themselves.
   - LinkedIn posts: a card via `npm run kaart -- drafts/creative/kaarten/<date>-kaarten-week-<nn>.json`
     (types in `tools/kaart.mjs`; type `titelbeeld` takes an image from `brand/beelden/` if one fits the topic).
     If no fitting image exists: render the card without `beeld` (placeholder frame), put an image prompt
     under it in the doc, and list it as open for the maintainer.
   - Blogs: the cover in `drafts/content/img/` (Edge headless from `drafts/creative/covers/`).
   - Personal posts that need a real photo: the card as fallback, plus "[AANVULLEN: foto]".
   - Look at every PNG (Read) before it goes in: text not cut off, nothing empty.
3. **Create the doc** (first time this week) titled `Content week <nn>` with tabs, each with an explicit `order`:
   - `a0` **Overzicht**: one table (dag · kanaal · onderwerp · status · wat nog open is), then **one** checklist
     "Nog te doen" that merges the must-points of every draft's "Review checklist", grouped per role (sales reviewer,
     approver, maintainer, product owner via the maintainer), then the "Summary for approver" lines. Last line: the
     doc link and "Opmerkingen verwerken: typ `verwerk mijn opmerkingen week <nn>`".
   - `b01`, `b02`, … one tab per piece, in posting order, named `<dag> · <kanaal>: <onderwerp>`.
     Content: the image first, then the text exactly as it will be posted (link, closing question, hashtags),
     then one short italic line with what is still open. Leave out internal notes, fact tables, change logs,
     "Review checklist" and the frontmatter.
   Images: `upload_asset` (slug = the doc's slug) → `create` object `blob`, engine `blob`, payload
   `{"asset":"<opaque_id>"}` → `![<alt text>](blob/<blob id>)` in the markdown.
   Filling a placeholder or replacing a block: `update` on the tab's body node, engine `prose`, payload
   `{"ops":[{"op":"replace","target":{"kind":"blocks","ids":["<block id>"]},"with":{"as":"markdown","from":{"kind":"inline","content":"..."}}}]}`.
   **Updating an existing week doc:** replace a tab's content with `update` (never delete and recreate the
   tab), add new tabs with the next `b` order.
4. **Record the doc:** put the link at the top of the week overview (`drafts/ops/weekoverzicht/`) and in
   `OVERDRACHT.md`, so the next session finds it. Note the doc's current `rev` there too (needed for step B).
5. **Report** in 3 lines: the link, how many tabs, what is still open.

## B. Process the review (`verwerk mijn opmerkingen week <nn>`)

1. Find the doc from the week overview. Per piece tab: `export` as `text` and compare with the post/blog text in
   the `.md`. Where the doc differs, **the doc wins**: write the new text into the `.md` (only the post/blog text,
   keep the notes around it). Never overwrite a human edit with an older text.
2. Comments: `query` utterances under the doc. A change asked in a comment → make it in the doc and the `.md`;
   a question → answer it in the same thread (`create` utterance with `parent` = the thread's first comment).
   Never resolve a person's thread.
3. Open suggestion cards on a tab: leave them; say how many are still open.
4. Learn from it: when an edit or comment shows a general preference (a word to avoid, a format, an image
   style), add it to `brand/beslissingen.md` or the style guide, so the agents do it right next time.
5. Run `brand-reviewer` only on pieces whose meaning changed (not for wording), then `npm run word` on the
   changed `.md` files. Report in 3 lines what changed.

## Review rules

- **Images are delivered, not described** (see step A2).
- **Links in LinkedIn posts:** the UTM link stays in the `.md`, but in the post text use the short link once
  the team has chosen how (`brand/beslissingen.md`); until then the full UTM link, and the
  open choice listed once in the overview tab (not in every post).
- **Plain words:** no vague jargon; say what you mean.
- **One real closing question**, not a rhetorical or double question.
