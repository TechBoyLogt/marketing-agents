// LinkedIn cards in the house style, rendered to PNG with Edge headless. No AI images, no memes.
//
//   npm run kaart -- drafts/creative/kaarten/<file>.json
//
// The JSON is a list of cards. Every card: { "bestand": "name" (no extension), "merk": "product" | "training" |
// "company", "type": ..., plus fields per type }. Output: HTML + PNG (1080x1350, 4:5, best on mobile) in
// drafts/creative/kaarten/. Types:
//   vraag     { label, vraag, sub }                       one big question
//   stelling  { label, titel, sub, bron }                 one statement
//   cijfers   { label, a: {getal, tekst}, b: {getal, tekst}, sub, bron }   two numbers side by side
//   voorna    { label, voor: {kop, tekst}, na: {kop, tekst}, sub }        before / after
//   titelbeeld { titel, nadruk, beeld }   square 1200x1200: bold title top-left, "nadruk" (the last words of the
//              title) underlined in the accent colour, the image "beeld" (path from the repo root) below. No logo.
//              Without "beeld" an empty frame with "[beeld]" is drawn, so the title can be reviewed before the
//              image exists.
// Options for every type: "quote" (a sentence in large italics on top, e.g. what prospects say), "afzender":
// { naam, regel } (replaces the brand logo, for personal posts), "uitlijning": "boven".
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const OUT = path.join(ROOT, 'drafts', 'creative', 'kaarten');
const W = 1080, H = 1350;
const size = c => c.type === 'titelbeeld' ? [1200, 1200] : [W, H];

const EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find(p => fs.existsSync(p));

// Brands (example themes). Logo files go in brand/logos/<merk>.svg (or .png); when present they replace the text
// wordmark. Colours can be overridden in brand/logos/kleuren.json: { "<merk>": { "bg": "#...", "accent": "#...", ... } }.
const LOGOS = path.join(ROOT, 'brand', 'logos');
const logoFile = merk => ['svg', 'png'].map(e => path.join(LOGOS, `${merk}.${e}`)).find(p => fs.existsSync(p));
const logoImg = (file, merk) => `<div class="logofile logo-${merk}"><img src="${pathToFileURL(file)}"></div>`;
const MERK = {
  product: {
    bg: '#14213d', fg: '#f5f7ff', muted: '#c9cfe0', accent: '#7fd8be', panel: '#1f2f52', line: '#33456e',
    logo: '<div class="wm">Product</div>',
  },
  training: {
    bg: '#ffffff', fg: '#1b2a41', muted: '#4f5d75', accent: '#f4b942', panel: '#eef2f7', line: '#d5dde8', mark: '#1b4d89',
    logo: '<div class="wm wm-training">Training</div>',
  },
  company: {
    bg: '#f6f5f2', fg: '#1d1d1f', muted: '#55565c', accent: '#3a6ea5', panel: '#ffffff', line: '#e2e0da',
    logo: '<div class="wm">Company</div>',
  },
};
const kleurenFile = path.join(LOGOS, 'kleuren.json');
const kleuren = fs.existsSync(kleurenFile) ? JSON.parse(fs.readFileSync(kleurenFile, 'utf8')) : {};
for (const [merk, m] of Object.entries(MERK)) {
  Object.assign(m, kleuren[merk] || {});
  const f = logoFile(merk);
  if (f) m.logo = logoImg(f, merk);
}

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/(\w)-(\w)/g, '$1‑$2'); // non-breaking hyphen: never split 'AI-niveau' over two lines

function body(c) {
  const label = c.label ? `<div class="label">${esc(c.label)}</div>` : '';
  const bron = c.bron ? `<div class="bron">${esc(c.bron)}</div>` : '';
  const sub = c.sub ? `<p class="sub">${esc(c.sub)}</p>` : '';
  const quote = c.quote ? `<blockquote>"${esc(c.quote)}"</blockquote>` : '';
  return quote + inner(c, label, sub, bron);
}

function inner(c, label, sub, bron) {
  switch (c.type) {
    case 'vraag':
      return `${label}<h1 class="q">${esc(c.vraag)}</h1>${sub}${bron}`;
    case 'stelling':
      return `${label}<h1>${esc(c.titel)}</h1>${sub}${bron}`;
    case 'cijfers':
      return `${label}<div class="nums">
        <div class="num"><b>${esc(c.a.getal)}</b><span>${esc(c.a.tekst)}</span></div>
        <div class="arrow">→</div>
        <div class="num hi"><b>${esc(c.b.getal)}</b><span>${esc(c.b.tekst)}</span></div></div>${sub}${bron}`;
    case 'voorna':
      return `${label}<div class="vn">
        <div class="box"><div class="k">${esc(c.voor.kop)}</div><div class="t">${esc(c.voor.tekst)}</div></div>
        <div class="arrow down">↓</div>
        <div class="box hi"><div class="k">${esc(c.na.kop)}</div><div class="t">${esc(c.na.tekst)}</div></div></div>${sub}${bron}`;
    default:
      throw new Error(`unknown type "${c.type}" in ${c.bestand}`);
  }
}

function titelbeeld(c, m) {
  const t = String(c.titel), n = c.nadruk && t.endsWith(c.nadruk) ? c.nadruk : '';
  const head = n ? `${esc(t.slice(0, t.length - n.length))}<u>${esc(n)}</u>` : esc(t);
  const img = c.beeld ? `<img src="${pathToFileURL(path.resolve(ROOT, c.beeld))}">` : '<div class="leeg">[beeld]</div>';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:1200px;height:1200px;overflow:hidden;font-family:"Segoe UI",Arial,sans-serif;background:${m.bg}}
h1{position:absolute;left:80px;right:120px;top:110px;margin:0;font-size:68px;line-height:1.2;font-weight:800;letter-spacing:-.01em;color:${m.mark || m.fg}}
u{text-decoration:none;white-space:nowrap;border-bottom:7px solid ${m.accent};padding-bottom:6px}
.beeld{position:absolute;left:0;right:0;top:420px;bottom:0;display:flex;align-items:flex-end;justify-content:center}
.beeld img{max-width:100%;max-height:100%;object-fit:contain}
.leeg{width:1040px;height:700px;margin-bottom:60px;border:4px dashed ${m.line};border-radius:28px;display:flex;align-items:center;justify-content:center;font-size:48px;color:${m.muted}}
</style></head><body><h1>${head}</h1><div class="beeld">${img}</div></body></html>`;
}

function html(c) {
  const m = MERK[c.merk || 'product'];
  if (!m) throw new Error(`unknown merk "${c.merk}"`);
  if (c.type === 'titelbeeld') return titelbeeld(c, m);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;font-family:"Segoe UI",Arial,sans-serif;background:${m.bg};color:${m.fg}}
.wrap{position:absolute;left:96px;right:96px;top:${c.uitlijning === 'boven' ? 130 : 150}px;bottom:220px;display:flex;flex-direction:column;justify-content:${c.uitlijning === 'boven' ? 'flex-start' : 'center'}}
blockquote{margin:0 0 64px;font-size:66px;line-height:1.15;font-weight:700;font-style:italic;color:${m.fg};border-left:12px solid ${m.mark || m.accent};padding-left:36px}
.afz{position:absolute;left:96px;right:96px;bottom:60px;font-size:30px;color:${m.muted}}
.afz b{color:${m.fg}}
.label{font-size:30px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${m.mark || m.accent};margin-bottom:40px}
h1{font-size:92px;line-height:1.05;margin:0 0 44px;font-weight:800;letter-spacing:-.02em}
h1.q{font-size:96px}
.sub{font-size:42px;line-height:1.35;margin:0;color:${m.muted}}
.bron{margin-top:48px;font-size:24px;line-height:1.4;color:${m.muted}}
.nums{display:flex;align-items:center;gap:36px;margin-bottom:56px}
.num{flex:1;background:${m.panel};border:2px solid ${m.line};border-radius:28px;padding:44px 36px}
.num b{display:block;font-size:150px;line-height:1;font-weight:800;letter-spacing:-.03em}
.num span{display:block;font-size:34px;margin-top:18px;color:${m.muted}}
.num.hi{border-color:${m.accent}}
.num.hi b{color:${m.mark || m.accent}}
.arrow{font-size:80px;color:${m.muted}}
.vn{display:flex;flex-direction:column;align-items:stretch;gap:18px;margin-bottom:48px}
.box{background:${m.panel};border:2px solid ${m.line};border-radius:28px;padding:38px 44px}
.box.hi{border-color:${m.accent}}
.box .k{font-size:30px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:${m.muted};margin-bottom:12px}
.box.hi .k{color:${m.mark || m.accent}}
.box .t{font-size:52px;font-weight:700;line-height:1.15}
.arrow.down{text-align:center;font-size:60px;line-height:1}
.logofile{position:absolute;left:96px;bottom:48px;height:78px;max-width:420px}
.logofile img{height:100%;width:auto;max-width:420px;object-fit:contain}
.wm{position:absolute;left:96px;bottom:56px;font-size:40px;font-weight:800;letter-spacing:-.01em;color:${m.fg}}
.wm-training{color:${m.mark || m.fg};border-bottom:8px solid ${m.accent};padding-bottom:4px}
</style></head><body><div class="wrap">${body(c)}</div>${c.afzender
    ? `<div class="afz"><b>${esc(c.afzender.naam)}</b>${c.afzender.regel ? ` · ${esc(c.afzender.regel)}` : ''}</div>`
    : m.logo}</body></html>`;
}

const spec = process.argv[2];
if (!spec) { console.error('usage: npm run kaart -- <cards.json>'); process.exit(1); }
const cards = JSON.parse(fs.readFileSync(spec, 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
if (!EDGE) console.error('Edge not found: writing HTML only.');
for (const c of cards) {
  const h = path.join(OUT, `${c.bestand}.html`);
  const png = path.join(OUT, `${c.bestand}.png`);
  fs.writeFileSync(h, html(c));
  if (EDGE) {
    execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      `--window-size=${size(c).join(',')}`, `--screenshot=${png}`, pathToFileURL(h).href], { stdio: 'ignore' });
  }
  console.log(`wrote ${path.relative(ROOT, EDGE ? png : h)}`);
}
