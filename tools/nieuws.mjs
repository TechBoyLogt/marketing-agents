// News feeds for the weekly news scan (see brand/bronnen.md, section 2b, and the market-researcher agent).
//
//   npm run nieuws                 -> markdown overview on stdout: last 7 days
//   npm run nieuws -- 14           -> last 14 days
//   npm run nieuws -- 7 --alles    -> all headlines, not only the AI/privacy/cyber filter
//
// Reads only the RSS feeds the outlets publish for this purpose (no scraping) and the official Hacker News API.
// Output is a list of headlines with links: a starting point, never a source on its own. Open the article
// (or find a second, open source) before using a fact.

const DAYS = Number(process.argv.find(a => /^\d+$/.test(a)) || 7);
const ALL = process.argv.includes('--alles');

// Sites without their own RSS feed (or that block feed readers): Google News search feed restricted to that site.
// Links then go through news.google.com; open them to reach the article.
function gnews(site) {
  return `https://news.google.com/rss/search?q=site:${site}+when:${DAYS}d&hl=nl&gl=NL&ceid=NL:nl`;
}

// group: nl = Dutch news (what readers see), zak = business media (directors, owners), sector = trade papers
// and regional papers for the target segment (examples: change to your own), sec = international security news (tier 2 for security facts)
const FEEDS = [
  ['nl', 'NOS', 'https://feeds.nos.nl/nosnieuwsalgemeen'],
  ['nl', 'NOS Tech', 'https://feeds.nos.nl/nosnieuwstech'],
  ['nl', 'NOS Economie', 'https://feeds.nos.nl/nosnieuwseconomie'],
  ['nl', 'NU.nl', 'https://www.nu.nl/rss/Algemeen'],
  ['nl', 'NU.nl Tech', 'https://www.nu.nl/rss/Tech'],
  ['nl', 'NU.nl Economie', 'https://www.nu.nl/rss/Economie'],
  ['nl', 'RTL Nieuws', 'https://www.rtl.nl/rss.xml'],
  ['nl', 'De Telegraaf', 'https://www.telegraaf.nl/rss'],
  ['nl', 'AD', 'https://www.ad.nl/home/rss.xml'],
  ['nl', 'NRC', 'https://www.nrc.nl/rss/'],
  ['nl', 'de Volkskrant', 'https://www.volkskrant.nl/voorpagina/rss.xml'],
  ['nl', 'FD', 'https://fd.nl/?rss'],
  ['nl', 'Tweakers', 'https://tweakers.net/feeds/nieuws.xml'],
  ['nl', 'Security.NL', 'https://www.security.nl/rss/headlines.xml'],
  ['nl', 'Computable', 'https://www.computable.nl/rss'],
  ['nl', 'Emerce', 'https://www.emerce.nl/feed'],
  ['nl', 'AG Connect', 'https://www.agconnect.nl/feeds/articles.rss'],
  ['nl', 'Techzine', 'https://www.techzine.nl/feed/'],
  // zakelijk: what directors and owners read
  ['zak', 'MT/Sprout', 'https://www.mt.nl/feed'],
  ['zak', 'Sprout', 'https://www.sprout.nl/feed'],
  ['zak', 'EW', 'https://www.ewmagazine.nl/feed/'],
  ['zak', 'Quote', gnews('quotenet.nl')],
  ['zak', 'De Ondernemer', gnews('deondernemer.nl')],
  ['zak', 'BNR', gnews('bnr.nl')],
  ['zak', 'MKB-Nederland', gnews('mkb.nl')],
  ['zak', 'Accountant.nl', gnews('accountant.nl')],
  ['zak', 'Dutch IT Channel', gnews('dutchitchannel.nl')],
  // HR: example target sector (HR managers, recruiters)
  ['hr', 'PW.', gnews('pwnet.nl')],
  ['hr', 'HR Praktijk', gnews('hrpraktijk.nl')],
  ['hr', 'Personeelsnet', gnews('personeelsnet.nl')],
  ['hr', 'Rendement', 'https://www.rendement.nl/rss'],
  ['hr', 'HRcommunity', 'https://www.hrcommunity.nl/feed/'],
  ['hr', 'Flexnieuws', 'https://www.flexnieuws.nl/feed/'],
  ['hr', 'Recruitment Matters', 'https://www.recruitmentmatters.nl/feed/'],
  ['hr', 'Werf&', gnews('werf-en.nl')],
  ['hr', 'Intelligence Group', gnews('intelligence-group.nl')],
  // government: example target sector (municipalities, provinces, agencies)
  ['overheid', 'Binnenlands Bestuur', gnews('binnenlandsbestuur.nl')],
  ['overheid', 'iBestuur', gnews('ibestuur.nl')],
  ['overheid', 'VNG', 'https://vng.nl/rss.xml'],
  // sector and region: example segment (production, installation, construction)
  ['sector', 'Cobouw', gnews('cobouw.nl')],
  ['sector', 'Installatie.nl', 'https://www.installatie.nl/feed/'],
  ['sector', 'Technisch Weekblad', 'https://www.technischweekblad.nl/rss'],
  ['sector', 'Link Magazine', 'https://www.linkmagazine.nl/feed/'],
  // example regional source: add your own regional paper, e.g.
  // ['sector', 'Example regional source', gnews('<regional-newspaper-domain>')],
  ['sec', 'The Hacker News', 'https://feeds.feedburner.com/TheHackersNews'],
  ['sec', 'BleepingComputer', 'https://www.bleepingcomputer.com/feed/'],
];

const FILTER = /\b(AI|A\.I\.|ai-\w+|AI-\w+|ChatGPT|Copilot|OpenAI|Anthropic|Claude|Gemini|Mistral|LLM|kunstmatige intelligentie|chatbot|privacy|datalek|data breach|hack\w*|phishing|deepfake|algoritme\w*|AVG|GDPR|cyber\w*|ransomware|AI Act|NIS2|Autoriteit Persoonsgegevens|MCP)\b/i;

const since = Date.now() - DAYS * 864e5;
const clean = s => (s || '')
  .replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/&#0?39;|&#8217;|&rsquo;/g, "'").replace(/&#8216;|&lsquo;/g, "'").replace(/&quot;|&#8220;|&#8221;/g, '"')
  .replace(/&amp;/g, '&').replace(/&#8211;|&ndash;/g, '-').replace(/\s+/g, ' ').trim();
const tag = (it, t) => clean((it.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1]);

async function readFeed([group, name, url]) {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (rss reader)' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) return { name, error: `HTTP ${r.status}`, items: [] };
    const xml = await r.text();
    const items = xml.split(/<item[\s>]/).slice(1).map(it => ({
      group, name,
      title: tag(it, 'title'),
      link: tag(it, 'link') || (it.match(/<guid[^>]*>([^<]+)/) || [])[1] || '',
      date: Date.parse(tag(it, 'pubDate') || tag(it, 'dc:date')) || 0,
    })).filter(i => i.title && (!i.date || i.date >= since) && (ALL || FILTER.test(i.title)));
    return { name, items };
  } catch (e) { return { name, error: e.message, items: [] }; }
}

async function hackerNews() {
  const url = `https://hn.algolia.com/api/v1/search?tags=story&numericFilters=created_at_i>${Math.floor(since / 1000)},points>250&hitsPerPage=60`;
  try {
    const j = await (await fetch(url, { signal: AbortSignal.timeout(20000) })).json();
    return j.hits.filter(h => ALL || FILTER.test(h.title) || /model|security|leak|breach|crypt/i.test(h.title))
      .sort((a, b) => b.points - a.points).slice(0, 15);
  } catch (e) { return { error: e.message }; }
}

const day = d => d ? new Date(d).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' }) : '?';
// Own feeds in parallel; Google News feeds one by one with a pause (it answers 429 to bursts), one retry.
const sleep = ms => new Promise(r => setTimeout(r, ms));
const isG = f => f[2].startsWith('https://news.google.com/');
const direct = Promise.all(FEEDS.filter(f => !isG(f)).map(readFeed));
const viaGoogle = [];
for (const f of FEEDS.filter(isG)) {
  let r = await readFeed(f);
  if (r.error === 'HTTP 429') { await sleep(20000); r = await readFeed(f); }
  viaGoogle.push(r);
  await sleep(3000);
}
const results = [...await direct, ...viaGoogle];
const hn = await hackerNews();
const all = results.flatMap(r => r.items);

// Same story in several outlets = bigger. Group Dutch items by shared keywords is unreliable; we show the count of
// outlets per day instead and leave the judgement to the researcher.
const out = [];
out.push(`# Nieuwsfeeds, laatste ${DAYS} dagen (opgehaald ${new Date().toLocaleString('nl-NL')})`, '');
out.push('Koppen uit RSS-feeds: een startpunt, geen bron. Open het artikel of zoek een tweede, open bron voor elk feit (`brand/bronnen.md`).', '');
for (const [group, title] of [
  ['nl', 'Nederlandse media'],
  ['zak', 'Zakelijke media (directeuren, ondernemers)'],
  ['hr', 'HR-vakmedia (HR, recruitment)'],
  ['overheid', 'Overheid (gemeenten, provincies, uitvoering)'],
  ['sector', 'Vakbladen en regio (voorbeeld: maak, installatie, bouw)'],
  ['sec', 'Internationaal: security (tier 2 voor securityfeiten)'],
]) {
  const items = all.filter(i => i.group === group).sort((a, b) => b.date - a.date);
  out.push(`## ${title} (${items.length})`, '');
  for (const i of items) out.push(`- ${day(i.date)} · **${i.name}** · [${i.title}](${i.link})`);
  out.push('');
}
out.push('## Vroege signalen: Hacker News (forum, Engelstalig; nooit een bron, volg de link naar het origineel)', '');
if (hn.error) out.push(`- niet gelukt: ${hn.error}`);
else for (const h of hn) out.push(`- ${h.points} punten · [${h.title}](${h.url || `https://news.ycombinator.com/item?id=${h.objectID}`}) · [discussie](https://news.ycombinator.com/item?id=${h.objectID})`);
out.push('', '## Feeds niet gelukt', '');
const failed = results.filter(r => r.error);
out.push(failed.length ? failed.map(r => `- ${r.name}: ${r.error}`).join('\n') : '- geen');
console.log(out.join('\n'));
