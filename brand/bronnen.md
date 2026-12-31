# Research standard (all agents, all channels)

Topics must be current, and current means researched **at the time of writing** from **several trusted sources**.
AI and tech news changes by the hour, so a fact from memory or from last week is not enough.

The source lists below assume Dutch readers and topics around AI, privacy and security. Adjust them to your market
and subject.

## 1. Two independent sources per fact
- Every fact that carries a piece (a date, a number, a legal status, an incident, a product change) needs
  **at least 2 independent sources**, of which **at least 1 primary** (tier 1). Independent means: not one article
  quoting the other, not two outlets copying the same press agency text (ANP) without own reporting.
- One source only? Then it is not a fact yet: leave it out, or write it as "volgens <bron>" and mark
  `[CONTROLEREN: maar 1 bron]`.
- Sources disagree? Name both, give the primary source's version, mark `[CONTROLEREN: bronnen spreken elkaar tegen]`.
- **Open every source** (WebFetch). A search-result snippet is not a source. If a page can't be opened, it doesn't count.

## 2. Trusted sources (tiers)
**Tier 1, primary:** the original publisher of the fact.
- EU: EUR-Lex, Europese Commissie (digital-strategy.ec.europa.eu, AI Office), European Data Protection Board, ENISA.
- NL: Autoriteit Persoonsgegevens (incl. AI & algoritmes rapportages), NCSC, Rijksoverheid / overheid.nl,
  Officiële bekendmakingen, Tweede Kamer (kamerstukken), RDI (Rijksinspectie Digitale Infrastructuur).
- BE: Gegevensbeschermingsautoriteit, CCB (Centrum voor Cybersecurity België). DE: BSI, BfDI.
- Companies about themselves: official press release, product page, documentation, changelog, trust/privacy page
  (Microsoft, OpenAI, Google, Anthropic, Mistral). Note the date: these pages change.
- Court rulings (rechtspraak.nl, CURIA), official reports and studies (with methodology).
**Tier 2, established journalism (own reporting, corrections policy):** NOS, NU.nl, RTL Nieuws, De Telegraaf, AD,
NRC, de Volkskrant, Trouw, FD, BNR, Tweakers, Computable, Emerce, AG Connect, Security.NL, VRT NWS, De Tijd; Reuters,
AP, BBC, Financial Times, The Verge, Ars Technica, Euractiv, Politico Europe, heise. Opinion pieces and columns in
these outlets are not tier 2: they show what is being discussed, not what is true.

## 2b. Readers' language first (default: Dutch)
Dutch readers follow NOS, NU.nl, RTL Nieuws, De Telegraaf, AD, NRC, de Volkskrant and FD, so a topic that is in
that news is one they already know about. Therefore:
- **Main sources Dutch where they exist.** Primary: Dutch publishers (AP, Rijksoverheid, NCSC, CBS, RDI, Tweede
  Kamer) and the Dutch-language version of EU texts. Second source: Dutch journalism (tier 2 list above).
  English sources only when there is no Dutch equivalent (e.g. a Microsoft or OpenAI product page), or as the
  extra independent source.
- **Check the Dutch news every time.** Before choosing or writing a topic, look at what the big Dutch outlets
  (NOS, NU.nl, RTL Nieuws, De Telegraaf, AD, NRC, de Volkskrant, FD) report about your subjects (e.g. AI, privacy, data leaks,
  cybersecurity) in the last 7 days. If a story is big in the Dutch news, it should be discussed or at least
  referred to; if a piece ignores it, say why.
- **What people talk about, not only what's in the news.** Directors also know topics from Instagram, TikTok,
  LinkedIn, YouTube or from someone who told them about it (a viral AI trend, a deepfake, a scam, an AI app
  everyone is trying). Look for those too: Dutch outlets often write about what goes viral ("gaat viraal",
  "trend op TikTok"), which also gives you a citable source. Social media posts themselves are **never a source
  for a fact** (tier 3 at best): they only show *that* people talk about something. The facts behind it still need
  2 sources as in section 1.
- **NOS and FD are must-checks**: every news scan looks at both, and says what they reported
  on your subjects that week (or that they reported nothing). NOS = what everyone saw; FD = what directors read.
- **Trade media for your sectors:** [FILL IN per sector: the titles your readers read].
- **Business media count too.** Directors read FD, Quote, BNR, MT/Sprout, De Ondernemer and EW, plus regional
  papers ([FILL IN: your region]). A story that is there is a story our readers know.
- **The feeds tool:** `npm run nieuws` (`tools/nieuws.mjs`) collects the headlines of all these outlets from their RSS
  feeds (or a Google News feed per site where there is none; no scraping) plus Hacker News. Run it before every news
  scan and save it as `drafts/strategy/nieuws/<date>-nieuwsfeeds.md`. Headlines are leads, not sources.
- **Hacker News** (news.ycombinator.com, a forum) = early signal only, never a source. **The Hacker News**
  (thehackernews.com) and **BleepingComputer** = tier 2 for security facts.
- **Dutch angle on international news.** If something is international (a Microsoft change, an EU decision), look
  for the Dutch coverage and the Dutch consequence (AP, Dutch companies, Dutch politics), and use that as the hook.
**Tier 3, background only (never as the only support):** vendor blogs about others, law-firm and consultancy blogs,
LinkedIn posts, Wikipedia, Medium, press-release portals, AI-generated sites. Can point you to a tier-1 source.
**Never:** content farms, sites that copy news without attribution, anonymous social posts, forums as proof.

## 3. Recency
- News hook for a piece: **max 14 days old** at the time of writing (blog), max 7 days (LinkedIn), unless it is an
  evergreen explainer. Say the age in the topic proposal.
- Legal and time-bound facts (AI Act deadlines, digital omnibus/postponements, NIS2 / Cyberbeveiligingswet,
  AVG fines, product features, pricing of competitors): always search the **newest status** and write
  "stand per <datum>" in the draft.
- Every source in Bronnen gets: title, publisher, **publication date**, URL, and **geraadpleegd op <datum>**.

## 4. Re-check before publishing
Review takes days. Right before publishing the time-bound facts
get a **freshness re-check** (`fact-checker`, or `market-researcher`): anything new since the draft date? Changed facts are fixed or flagged, never silently kept.

## 5. Weekly news scan
`market-researcher` writes `drafts/strategy/nieuws/<date>-nieuwsscan-week-<nn>.md` at the start of each week (and on
request). It is the shared topic source for `content-planner`, `/week`, the `blog-writer` and the
LinkedIn posts. A topic without a news scan or research brief from the last 7 days is not current enough.
