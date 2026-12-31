// Tools for the /leads pipeline (see .claude/skills/leads/SKILL.md).
//
//   node tools/leads.js week [nn]           -> prints this week's (or week nn's) region cluster and sector from leads/config.json
//   node tools/leads.js uitsluiten          -> leads/uitsluiten.txt: companies we already have (all earlier lead
//                                              files in drafts/sales + the sales reviewer's own list from leads/local.json)
//   node tools/leads.js check <file.csv> [--verwijder-dubbel]
//                                           -> checks columns, sources, empty personal fields, duplicates and
//                                              whether websites respond; exit code 1 on errors
//   node tools/leads.js excel <file.csv>    -> <file>.xlsx in the call-list column order, ready to paste into that list
//   node tools/leads.js overzicht <file.csv> -> <file>-leadkaarten.md: one card per lead (what they do, number,
//                                              website, LinkedIn, decision-maker, backstory) for `npm run word`
//
// Own call list: leads/local.json  { "salesLijst": "<path to>/Leads.xlsx" }  (per PC, not in git),
// or the environment variable LEADS_SALES_LIJST. Only company name and homepage are read from it.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SALES = path.join(ROOT, 'drafts', 'sales');
const LEADS = path.join(ROOT, 'leads');
const UITSLUITEN = path.join(LEADS, 'uitsluiten.txt');

const COLUMNS = ['Contact name', 'Functie', 'Phone', 'Algemene phone', 'Work email', 'Locatie', 'Datum gebeld',
  'Gesproken ja/nee/rec', 'Mail verstuurd ja/nee', 'Aantal medewerkers', 'Opmerkingen', 'Opvolging',
  'LinkedIn Profile', 'Primary industry', 'Primary sub-industry', 'Company homepage', 'Bedrijf', 'Omschrijving',
  'Kans', 'Instap', 'Waarom', 'Signaal', 'LinkedIn beslisser', 'Bron'];
// The first 17 columns match the call list (a lead-tool export); 'LinkedIn Profile' there is the COMPANY page.
// We also fill the decision-maker: 'Contact name' + 'LinkedIn beslisser' (public profile
// link found via search results or the company's own team page, never by opening/scraping LinkedIn).
// Direct numbers and personal email stay empty: the sales reviewer gets those.
const PERSONAL = ['Phone', 'Work email'];
const SALES_TRACKING = ['Datum gebeld', 'Gesproken ja/nee/rec', 'Mail verstuurd ja/nee', 'Opmerkingen', 'Opvolging'];
const REQUIRED = ['Bedrijf', 'Omschrijving', 'Company homepage', 'Algemene phone', 'Locatie', 'Primary industry', 'Functie', 'Kans', 'Instap', 'Waarom', 'Signaal', 'Bron'];
const CONFIG = () => JSON.parse(fs.readFileSync(path.join(LEADS, 'config.json'), 'utf8'));
const KANSEN = () => Object.keys(CONFIG().kansen).filter((k) => !k.startsWith('_'));
const KANS_KLEUR = { Training: 'FFE2EFDA', Platform: 'FFDDEBF7', 'Custom work': 'FFFFF2CC', 'Technology partner': 'FFFCE4D6' };
const splitKans = (v) => String(v || '').split('+').map((x) => x.trim()).filter(Boolean);

// ---------- helpers ----------
function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return { year: t.getUTCFullYear(), week: Math.ceil(((t - y) / 864e5 + 1) / 7) };
}

function normName(s) {
  return String(s || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    // only legal forms: sector words ("Bouw", "Techniek") can tell two different companies apart
    .replace(/(^|\s)(b\.?\s?v\.?|n\.?\s?v\.?|v\.?o\.?f\.?|holding)(?=\s|$)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
function normDomain(s) {
  const m = String(s || '').trim().match(/^(?:https?:\/\/)?(?:www\.)?([^/\s?#]+)/i);
  return m ? m[1].toLowerCase() : '';
}

function parseCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const sep = (text.split('\n')[0].match(/;/g) || []).length >= (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"' && cell === '') q = true; // like Excel: a quote mid-cell is a plain character
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x.trim() !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell); if (row.some((x) => x.trim() !== '')) rows.push(row);
  return { sep, rows };
}
function toCsv(rows, sep = ';') {
  const esc = (v) => (/[";\n\r,]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return '\uFEFF' + rows.map((r) => r.map(esc).join(sep)).join('\r\n') + '\r\n';
}
function readCsvObjects(file) {
  const { rows } = parseCsv(fs.readFileSync(file, 'utf8'));
  const header = rows[0].map((h) => h.trim());
  const badRows = rows.slice(1).map((r, i) => [i + 2, r.length]).filter(([, n]) => n !== header.length);
  return { header, badRows, items: rows.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()]))) };
}

async function readXlsxCompanies(file) {
  const ExcelJS = require('exceljs');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const out = [];
  const cellText = (v) => (v && typeof v === 'object' ? (v.text || v.hyperlink || v.result || '') : v);
  // A lead-tool export calls the column "Company name"; our own lists use "Bedrijf".
  // A sheet can hold more than one table (e.g. a follow-up table to the right of the main list), so every
  // header cell found starts its own column; rows below it are read from that column.
  const isNameHeader = (v) => /^(bedrijf|company name|bedrijfsnaam)$/i.test(String(v || '').trim());
  wb.eachSheet((ws) => {
    const tables = []; // { iName, iHome }
    ws.eachRow((row, n) => {
      const vals = row.values.map(cellText);
      for (const t of tables) {
        const name = vals[t.iName]; const home = t.iHome > 0 ? vals[t.iHome] : '';
        // skip loose notes in a side table ("Eerder gepland: ..."): a company name has no colon and is short
        if (isNameHeader(name) || /:/.test(String(name || '')) || String(name || '').length > 80) continue;
        if (name || home) out.push({ Bedrijf: String(name || ''), 'Company homepage': String(home || '') });
      }
      vals.forEach((v, iName) => {
        if (iName < 1 || !isNameHeader(v)) return;
        // a homepage column belongs to this table if it comes before the next table's name column
        const next = vals.findIndex((w, i) => i > iName && isNameHeader(w));
        const iHome = vals.findIndex((w, i) => i > iName && (next < 0 || i < next) && /homepage|website/i.test(String(w || '')));
        tables.push({ iName, iHome });
      });
    });
  });
  return out;
}

function salesListPath() {
  if (process.env.LEADS_SALES_LIJST) return process.env.LEADS_SALES_LIJST;
  const local = path.join(LEADS, 'local.json');
  if (fs.existsSync(local)) return JSON.parse(fs.readFileSync(local, 'utf8')).salesLijst || '';
  return '';
}

function loadExclusions() {
  if (!fs.existsSync(UITSLUITEN)) return { names: new Map(), domains: new Map() };
  const names = new Map(); const domains = new Map();
  for (const line of fs.readFileSync(UITSLUITEN, 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const [name, domain, src] = line.split('\t');
    if (name) names.set(normName(name), src || '');
    if (domain) domains.set(domain, src || '');
  }
  return { names, domains };
}

// ---------- commands ----------
function cmdWeek(arg) {
  const cfg = CONFIG();
  const { year, week } = isoWeek();
  const w = arg ? Number(arg) : week;
  // Calling is done per region cluster: stay in the cluster marked "nu", rotate the sector per week
  const cluster = (cfg.regios || []).find((r) => r.status === 'nu');
  if (!cluster) throw new Error('Geen regio met status "nu" in leads/config.json (regios)');
  const sector = cfg.sectorRotatie[(w - 1) % cfg.sectorRotatie.length];
  const pick = { regio: cluster.naam, plaatsen: cluster.plaatsen, sector };
  console.log(JSON.stringify({ jaar: year, week: w, ...pick, aantal: cfg.aantalPerWeek, medewerkers: cfg.medewerkers,
    lessenBelronde: cfg.lessenBelronde,
    functies: cfg.functies, kansen: cfg.kansen, combinaties: cfg.combinaties, mix: cfg.mix,
    technologiepartnerSectoren: cfg.technologiepartnerSectoren }, null, 2));
}

async function cmdUitsluiten() {
  const entries = [];
  const add = (name, home, src) => {
    const d = normDomain(home);
    if (name || d) entries.push([String(name || '').replace(/\t/g, ' ').trim(), d, src]);
  };
  const files = fs.existsSync(SALES) ? fs.readdirSync(SALES).filter((f) => /leads/i.test(f) && /\.(csv|xlsx)$/i.test(f)) : [];
  for (const f of files) {
    const full = path.join(SALES, f);
    if (f.endsWith('.csv')) {
      for (const it of readCsvObjects(full).items) add(it.Bedrijf, it['Company homepage'], f);
    } else if (!files.includes(f.replace(/\.xlsx$/i, '.csv'))) {
      for (const it of await readXlsxCompanies(full)) add(it.Bedrijf, it['Company homepage'], f);
    }
  }
  const own = salesListPath();
  let ownCount = 0;
  if (own) {
    if (!fs.existsSync(own)) {
      console.error(`LET OP: eigen bellijst niet gevonden: ${own}`);
    } else {
      const items = own.toLowerCase().endsWith('.csv') ? readCsvObjects(own).items : await readXlsxCompanies(own);
      for (const it of items) add(it.Bedrijf, it['Company homepage'], 'lijst-sales');
      ownCount = items.length;
    }
  } else {
    console.error('LET OP: geen eigen bellijst ingesteld (leads/local.json of LEADS_SALES_LIJST). Alleen eerdere conceptlijsten worden uitgesloten.');
  }
  fs.mkdirSync(LEADS, { recursive: true });
  fs.writeFileSync(UITSLUITEN, ['# bedrijf\tdomein\tbron (gegenereerd door tools/leads.js uitsluiten, niet bewerken)',
    ...entries.map((e) => e.join('\t'))].join('\n') + '\n');
  console.log(`${entries.length} bedrijven uitgesloten (${files.length} eerdere lijsten, ${ownCount} uit de eigen bellijst) -> leads/uitsluiten.txt`);
}

async function urlOk(url) {
  const u = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(u, { method, redirect: 'follow', signal: AbortSignal.timeout(12000),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; lead-check)' } });
      if (r.status < 400 || r.status === 403 || r.status === 429) return { ok: true, status: r.status };
      if (method === 'GET') return { ok: false, status: r.status };
    } catch (e) {
      if (method === 'GET') return { ok: false, status: e.name === 'TimeoutError' ? 'timeout' : (e.cause && e.cause.code) || e.message };
    }
  }
  return { ok: false, status: '?' };
}

async function cmdCheck(file, removeDup) {
  const { header, items, badRows } = readCsvObjects(file);
  const errors = []; const warnings = [];
  for (const [r, n] of badRows) errors.push(`rij ${r}: ${n} cellen i.p.v. ${header.length} (puntkomma in tekst zonder aanhalingstekens?)`);
  const missing = COLUMNS.filter((c) => !header.includes(c));
  const extra = header.filter((c) => !COLUMNS.includes(c));
  if (missing.length) errors.push(`Kolommen ontbreken: ${missing.join(', ')}`);
  if (extra.length) errors.push(`Onbekende kolommen: ${extra.join(', ')}`);
  if (!missing.length && header.join('|') !== COLUMNS.join('|')) errors.push('Kolomvolgorde wijkt af van de bellijst');

  const excl = loadExclusions();
  if (!fs.existsSync(UITSLUITEN)) warnings.push('leads/uitsluiten.txt bestaat niet: eerst `npm run leads:uitsluiten`');
  const seenN = new Map(); const seenD = new Map(); const drop = new Set();
  const self = path.basename(file);

  items.forEach((it, i) => {
    const r = `rij ${i + 2} (${it.Bedrijf || '?'})`;
    for (const c of REQUIRED) if (!it[c]) errors.push(`${r}: ${c} is leeg`);
    for (const c of PERSONAL) if (it[c]) errors.push(`${r}: ${c} is ingevuld (direct nummer en persoonlijke mail zoekt de sales reviewer zelf op)`);
    if (it['LinkedIn Profile'] && !/linkedin\.com\/company\//i.test(it['LinkedIn Profile'])) errors.push(`${r}: LinkedIn Profile is geen bedrijfspagina (linkedin.com/company/...)`);
    if (it['LinkedIn beslisser'] && !/linkedin\.com\/in\//i.test(it['LinkedIn beslisser'])) errors.push(`${r}: LinkedIn beslisser is geen profiel-link (linkedin.com/in/...)`);
    if (it['LinkedIn beslisser'] && !it['Contact name']) errors.push(`${r}: LinkedIn beslisser zonder Contact name`);
    if (it['Contact name'] && !it['LinkedIn beslisser'] && !/team|over-ons|organisatie|contact/i.test(it.Bron)) warnings.push(`${r}: Contact name zonder LinkedIn-link of teampagina in Bron`);
    for (const c of SALES_TRACKING) if (it[c]) errors.push(`${r}: ${c} is ingevuld (kolom van de sales reviewer)`);
    if (it.Bron && !/https?:\/\//.test(it.Bron)) errors.push(`${r}: Bron heeft geen URL`);
    if (it.Bron && !/\d{4}-\d{2}-\d{2}/.test(it.Bron)) warnings.push(`${r}: Bron heeft geen datum (JJJJ-MM-DD)`);
    if (/€\s?\d|\d\s?(euro|eur)\b/i.test(`${it.Waarom} ${it.Signaal} ${it.Opmerkingen}`)) errors.push(`${r}: noemt een bedrag (geen prijzen of omzet/vermogen in de lijst)`);
    const kansen = KANSEN();
    for (const k of splitKans(it.Kans)) if (!kansen.includes(k)) errors.push(`${r}: Kans '${k}' onbekend (toegestaan: ${kansen.join(', ')})`);
    const instaps = kansen.map((k) => CONFIG().kansen[k].instap);
    if (it.Instap && !instaps.includes(it.Instap)) warnings.push(`${r}: Instap '${it.Instap}' wijkt af van ${instaps.join(' / ')} (reden in Waarom?)`);
    const n = normName(it.Bedrijf); const d = normDomain(it['Company homepage']);
    const dupIn = (n && seenN.has(n)) || (d && seenD.has(d));
    if (dupIn) { errors.push(`${r}: dubbel in deze lijst`); drop.add(i); }
    const src = (d && excl.domains.get(d)) || (n && excl.names.get(n));
    if (src && src !== self) { errors.push(`${r}: staat al in ${src}`); drop.add(i); }
    if (n) seenN.set(n, i); if (d) seenD.set(d, i);
  });

  // websites respond? (parallel, max 6 at a time)
  const queue = items.map((it, i) => [i, it]).filter(([, it]) => it['Company homepage']);
  const results = [];
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const [i, it] = queue.shift();
      results.push([i, it, await urlOk(it['Company homepage'])]);
    }
  }));
  for (const [i, it, res] of results.sort((a, b) => a[0] - b[0])) {
    if (!res.ok) warnings.push(`rij ${i + 2} (${it.Bedrijf}): website reageert niet (${res.status}): ${it['Company homepage']}`);
  }

  if (removeDup && drop.size) {
    const { sep, rows } = parseCsv(fs.readFileSync(file, 'utf8'));
    const kept = [rows[0], ...rows.slice(1).filter((_, i) => !drop.has(i))];
    fs.writeFileSync(file, toCsv(kept, sep));
    console.log(`${drop.size} dubbele rij(en) verwijderd uit ${self}.`);
    return cmdCheck(file, false);
  }

  const telling = {};
  for (const it of items) for (const k of splitKans(it.Kans)) telling[k] = (telling[k] || 0) + 1;
  console.log(`Leads: ${items.length}  |  fouten: ${errors.length}  |  waarschuwingen: ${warnings.length}`);
  console.log(`Per kans: ${Object.entries(telling).map(([k, n]) => `${k} ${n}`).join(', ') || '-'}`);
  for (const e of errors) console.log(`FOUT  ${e}`);
  for (const w of warnings) console.log(`LET OP  ${w}`);
  process.exitCode = errors.length ? 1 : 0;
}

async function cmdExcel(file) {
  const ExcelJS = require('exceljs');
  const { items } = readCsvObjects(file);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'marketing-agents';
  const ws = wb.addWorksheet('Leads', { views: [{ state: 'frozen', ySplit: 1 }] });
  const width = { Kans: 24, Instap: 22, Waarom: 50, Signaal: 50, Bron: 45, Bedrijf: 28, 'Company homepage': 30, Functie: 22,
    'Primary industry': 18, 'Primary sub-industry': 24, Locatie: 16, 'Aantal medewerkers': 14, Opmerkingen: 30, Opvolging: 20 };
  ws.columns = COLUMNS.map((c) => ({ header: c, key: c, width: width[c] || 14 }));
  for (const it of items) ws.addRow(Object.fromEntries(COLUMNS.map((c) => [c, it[c] || ''])));
  const head = ws.getRow(1);
  head.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  head.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  head.alignment = { vertical: 'middle', wrapText: true };
  head.height = 30;
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: COLUMNS.length } };
  const col = (name) => COLUMNS.indexOf(name) + 1;
  for (let r = 2; r <= items.length + 1; r++) {
    const row = ws.getRow(r);
    row.alignment = { vertical: 'top', wrapText: true };
    for (const c of ['Company homepage', 'LinkedIn Profile', 'LinkedIn beslisser']) {
      const cell = row.getCell(col(c));
      if (!cell.value) continue;
      const url = /^https?:\/\//.test(cell.value) ? cell.value : `https://${cell.value}`;
      cell.value = { text: String(cell.value), hyperlink: url };
      cell.font = { color: { argb: 'FF0563C1' }, underline: true };
    }
    row.getCell(col('Gesproken ja/nee/rec')).dataValidation = { type: 'list', allowBlank: true, formulae: ['"ja,nee,rec"'] };
    row.getCell(col('Mail verstuurd ja/nee')).dataValidation = { type: 'list', allowBlank: true, formulae: ['"ja,nee"'] };
    row.getCell(col('Datum gebeld')).numFmt = 'dd-mm-yyyy';
    const kans = row.getCell(col('Kans'));
    const eerste = splitKans(kans.value)[0];
    if (KANS_KLEUR[eerste]) kans.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: KANS_KLEUR[eerste] } };
  }
  // second sheet: what each label means, so the reader doesn't need the config
  const uitleg = wb.addWorksheet('Uitleg kansen');
  uitleg.columns = [{ header: 'Kans', key: 'k', width: 22 }, { header: 'Dienst', key: 'd', width: 60 },
    { header: 'Instap', key: 'i', width: 26 }, { header: 'Aantal in deze lijst', key: 'n', width: 20 }];
  const cfg = CONFIG();
  for (const k of KANSEN()) {
    const n = items.filter((it) => splitKans(it.Kans).includes(k)).length;
    const r = uitleg.addRow({ k, d: cfg.kansen[k].dienst, i: cfg.kansen[k].instap, n });
    if (KANS_KLEUR[k]) r.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: KANS_KLEUR[k] } };
  }
  uitleg.getRow(1).font = { bold: true };
  const out = file.replace(/\.csv$/i, '.xlsx');
  await wb.xlsx.writeFile(out);
  console.log(`Excel: ${path.relative(ROOT, out)} (${items.length} leads)`);
}

// One readable card per lead, so the caller sees the whole picture before calling. Written as a draft .md
// (frontmatter + review sections, like every draft); `npm run word` turns it into the Word file.
// A LinkedIn search link the sales reviewer opens while logged in: one click to the people or the company page,
// without us opening or scraping LinkedIn.
const zoekLinkedIn = (type, q) => `https://www.linkedin.com/search/results/${type}/?keywords=${encodeURIComponent(
  String(q || '').replace(/\([^)]*\)/g, '').replace(/\b(b\.?\s?v\.?|holding)\b/gi, '').replace(/\s+/g, ' ').trim())}`;

function cmdOverzicht(file) {
  const { items } = readCsvObjects(file);
  const url = (u) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
  const link = (text, u) => (u ? `[${text}](${url(u)})` : '');
  const cell = (s) => String(s || '').replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ');
  const naam = path.basename(file, '.csv');
  const week = (naam.match(/week-(\d+)/) || [, ''])[1];
  const datum = (naam.match(/^(\d{4}-\d{2}-\d{2})/) || [, new Date().toISOString().slice(0, 10)])[1];
  const L = ['---', 'status: concept', 'agent: lead-researcher', 'taal: nl', 'kanaal: sales', `datum: ${datum}`, '---', '',
    `# Leadkaarten${week ? ` week ${week}` : ''}`, '',
    `${items.length} bedrijven, sterkste eerst. Per bedrijf: wat ze doen, wie beslist, en waarom we bellen. ` +
    'Directe nummers en persoonlijke mail staan er niet in: die zoek je zelf op.', ''];
  L.push('| # | Bedrijf | Plaats | Kans | Instap |', '|---|---|---|---|---|');
  items.forEach((it, i) => L.push(`| ${i + 1} | ${cell(it.Bedrijf)} | ${cell(it.Locatie)} | ${cell(it.Kans)} | ${cell(it.Instap)} |`));
  items.forEach((it, i) => {
    const beslisser = [it['Contact name'], it.Functie].filter(Boolean).join(', ');
    L.push('', `## ${i + 1}. ${it.Bedrijf}`, '');
    if (it.Omschrijving) L.push(it.Omschrijving, '');
    L.push(
      `- **Plaats:** ${cell(it.Locatie)}`,
      `- **Branche:** ${cell([it['Primary industry'], it['Primary sub-industry']].filter(Boolean).join(' / '))}`,
      `- **Medewerkers:** ${cell(it['Aantal medewerkers'])}`,
      `- **Telefoon (algemeen):** ${cell(it['Algemene phone'])}`,
      `- **Website:** ${link(normDomain(it['Company homepage']) || it['Company homepage'], it['Company homepage'])}`,
      `- **LinkedIn bedrijf:** ${link('bedrijfspagina', it['LinkedIn Profile']) || link('zoek het bedrijf op LinkedIn', zoekLinkedIn('companies', it.Bedrijf))}`,
      `- **Beslisser:** ${cell(beslisser) || 'onbekend'}${it['LinkedIn beslisser'] ? ` (${link('LinkedIn-profiel', it['LinkedIn beslisser'])})`
        : ` (${link('zoek op LinkedIn', zoekLinkedIn('people', [it['Contact name'] || 'directeur', it.Bedrijf].join(' ')))})`}`,
      `- **Kans:** ${cell(it.Kans)}, instap: ${cell(it.Instap)}`,
      '', `**Waarom bellen:** ${cell(it.Waarom)}`, '', `**Signaal:** ${cell(it.Signaal)}`, '',
      `*Bronnen:* ${cell(it.Bron).replace(/(https?:\/\/[^\s;,)]+)/g, (u) => link(normDomain(u), u))}`);
  });
  L.push('', '## Review checklist',
    '- [ ] Klopt de beslisser nog (LinkedIn-profielen kunnen verouderd zijn; zelfde bedrijf en functie?)',
    '- [ ] Open punten met [CONTROLEREN] in Signaal', '',
    '## Summary for approver',
    `Leadkaarten${week ? ` week ${week}` : ''}: ${items.length} bedrijven met achtergrond, voor de belronde. Geen besluit nodig.`, '');
  const out = file.replace(/\.csv$/i, '-leadkaarten.md');
  fs.writeFileSync(out, L.join('\n'));
  console.log(`Leadkaarten: ${path.relative(ROOT, out)} (${items.length} leads). Daarna: npm run word -- ${path.relative(ROOT, out).replace(/\\/g, '/')}`);
}

// ---------- main ----------
(async () => {
  const [cmd, ...args] = process.argv.slice(2);
  try {
    if (cmd === 'week') return cmdWeek(args[0]);
    if (cmd === 'uitsluiten') return await cmdUitsluiten();
    if (cmd === 'check' && args[0]) return await cmdCheck(args[0], args.includes('--verwijder-dubbel'));
    if (cmd === 'excel' && args[0]) return await cmdExcel(args[0]);
    if (cmd === 'overzicht' && args[0]) return cmdOverzicht(args[0]);
    console.log('Gebruik: node tools/leads.js week [nn] | uitsluiten | check <file.csv> [--verwijder-dubbel] | excel <file.csv> | overzicht <file.csv>');
    process.exitCode = 2;
  } catch (e) {
    if (e.code === 'EBUSY' || e.code === 'EPERM') console.error(`Bestand is geopend (Excel?): ${e.path}. Sluit het en probeer opnieuw.`);
    else console.error(e.message);
    process.exitCode = 1;
  }
})();
