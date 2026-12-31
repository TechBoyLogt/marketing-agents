# Marketing agents template

A marketing workspace for [Claude Code](https://claude.com/claude-code) with multiple agents. Agents write
**drafts** (blogs, LinkedIn posts, newsletter, web copy, press, sales material, lead lists). People review and
publish. The agents are set up to never publish, send or schedule anything.

It is a template: you fill in your own company, product and voice before the first run.

## How it works

```
plan → agent writes → brand-reviewer → Word file → review layer 1 → review layer 2 → a person publishes
```

- **Agents** live in `.claude/agents/<team>/` (strategy, content, creative, influencer, PR, sales, ops). Ask in
  plain language ("write the LinkedIn posts for week 12"); Claude picks the agent.
- **Two review layers:** the sales reviewer checks every draft in detail (`## Review checklist`); the approver
  reads only the 3-line `## Summary for approver`.
- **Exports:** drafts become Word files, lead lists become Excel.
- **Weekly leads:** a small, checked batch from public business sources, skipping companies you already have.
- **Output language** defaults to **Dutch**; change it in `CLAUDE.md` (section "Languages").

## Setup

Built for Windows: the scheduled and one-command runs use PowerShell, and images are rendered with Microsoft Edge.

1. Install **Git**, **Node.js (LTS)** and **Claude Code**, and sign in.
2. Use this template, or clone it: `git clone https://github.com/<your-org>/<your-repo>.git`
3. In the folder: `npm install`.
4. **Fill in every `<...>` and `[FILL IN]`** in `CLAUDE.md` and `brand/`. Check `leads/config.json` if you use
   `/leads`.
5. Optional reference folders next to the repo, read-only for the agents:

   ```
   projects/
     <your-repo>/   this workspace
     website/       your website repo (product facts)
     blogs/         existing blogs (house style)
   ```

6. Open Claude Code in the repo, trust the folder and run `/status` to see that `../website` and `../blogs` are
   listed. If not, add their absolute paths to `.claude/settings.local.json` (per PC, not in git).
7. Test: ask for one LinkedIn post and check that a draft and a Word file appear in `drafts/`.

The review documents of `/weekdoc` and `/weekrun` need the Claude Docs connector. Without it you still get the
Markdown and Word files.

## Commands

In Claude Code:

| Command | What it does |
|---|---|
| `/weekrun [nn]` | Everything for one week that can be done now; asks open questions in the week doc |
| `/week [nn]` | Topic menu, then all drafts for one week of the content plan |
| `/weekdoc [nn]` | One review document per week; writes comments and edits back into the drafts |
| `/case [topic]` | Weekly use-case blog plus the post that links to it, after a few intake questions |
| `/leads [nn]` | This week's checked lead list |

In a terminal:

| Script | What it does |
|---|---|
| `npm run weekrun -- [nn]` | Unattended `/weekrun` |
| `npm run word -- drafts/<team>/<file>.md` | Markdown draft to Word |
| `npm run kaart -- drafts/creative/kaarten/<file>.json` | Render LinkedIn image cards |
| `npm run nieuws` | Collect news headlines from RSS feeds |
| `npm run leads:uitsluiten` | Build the list of companies to skip |
| `npm run leads:check -- <csv>` | Check a lead list |
| `npm run leads:excel -- <csv>` | Lead list to Excel |
| `npm run leads:overzicht -- <csv>` | Lead cards in Markdown |

## Folder structure

| Path | What |
|---|---|
| `CLAUDE.md` | Ground rules and business context for every agent |
| `brand/` | Style guide, glossary, decisions log, research standard |
| `drafts/` | All drafts per team |
| `.claude/agents/` | The agents |
| `.claude/skills/` | The slash commands |
| `.claude/settings.json` | Permissions, including the denied sending tools |
| `leads/` | Lead run settings |
| `tools/` | Word, Excel, image, news and scheduling scripts |

## Safety

- **Drafts only.** Mail, calendar, chat and CRM connectors are denied in `.claude/settings.json`. The list only
  covers the connectors named there: if you connect another tool that can send or publish, add it.
- **Never commit personal data.** `leads/local.json` (path to your own call list), `leads/uitsluiten.txt`, and
  `*.xlsx` / `*.csv` lists from your own tools in `leads/` are gitignored. Lead lists in `drafts/sales/` can
  contain names of directors and are not all ignored: keep your filled-in copy in a **private** repository.
- Keep customer data, credentials and analytics exports out of the repo.
- Lead research uses public business sources only. Check that it fits the privacy law that applies to you.
- Agents can be wrong. Check facts and claims before you publish.

## License

MIT, see [LICENSE](LICENSE).
