// Usage: node tools/md2docx.js drafts/<team>/<file>.md [out.docx]   (default: same name, .docx)
// Converts a draft (the simple markdown the agents write) to a Word file for the reviewers.
// Leaves out the frontmatter and the review sections ("Review checklist", "Summary for approver").
// Needs the npm package `docx`: run `npm install` once in this folder's parent.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat,
  Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, Footer, PageNumber, ExternalHyperlink,
} = require('docx');

const [, , inPath, outArg] = process.argv;
const outPath = outArg || inPath.replace(/\.md$/, '.docx');
let text = fs.readFileSync(inPath, 'utf8').replace(/\r\n/g, '\n');
const fm = (text.match(/^---\n([\s\S]*?)\n---\n/) || [, ''])[1];
const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus',
  'september', 'oktober', 'november', 'december'];
const isoDatum = ((fm.match(/^datum:\s*(.*)$/m) || [, ''])[1]).trim();
const dm = isoDatum.match(/^(\d{4})-(\d{2})-(\d{2})$/);
const datum = dm ? `${Number(dm[3])} ${MAANDEN[Number(dm[2]) - 1]} ${dm[1]}` : isoDatum;
text = text.replace(/^---\n[\s\S]*?\n---\n/, ''); // frontmatter
// Workflow sections are for the review process, not for the reader of the Word file
text = text.replace(/\n## (Review checklist|Summary for approver)[\s\S]*$/, '\n');

const FONT = 'Calibri';
const ACCENT = '1F4E79';
const CONTENT_W = 9026; // A4 minus 1" margins, in DXA
const PLACEHOLDER = 'Vul hier je antwoord in';

function runs(s, base = {}) {
  const out = [];
  for (const part of s.split(/(\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/)) {
    if (!part) continue;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (link) {
      out.push(new ExternalHyperlink({ link: link[2],
        children: [new TextRun({ ...base, text: link[1], color: '0563C1', underline: {} })] }));
    } else if (part.startsWith('**')) out.push(new TextRun({ ...base, text: part.slice(2, -2), bold: true }));
    else if (part.startsWith('*') && part.length > 2) out.push(new TextRun({ ...base, text: part.slice(1, -1), italics: true }));
    else if (part.startsWith('`')) out.push(new TextRun({ ...base, text: part.slice(1, -1), font: 'Consolas' }));
    else out.push(new TextRun({ ...base, text: part }));
  }
  return out;
}

function answerBox() {
  const border = { style: BorderStyle.SINGLE, size: 6, color: '9DB3C8' };
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: [CONTENT_W],
    rows: [new TableRow({ cantSplit: true, children: [new TableCell({
      width: { size: CONTENT_W, type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'EEF3F8' },
      borders: { top: border, bottom: border, left: border, right: border },
      margins: { top: 120, bottom: 120, left: 160, right: 160 },
      children: [
        new Paragraph({ children: [new TextRun({ text: PLACEHOLDER, italics: true, color: '7F7F7F' })] }),
        new Paragraph({ children: [] }),
      ],
    })] })],
  });
}

const children = [];
let numInstance = 0;
let lastWasNumbered = false;
let para = null; // pending paragraph lines
let item = null; // pending list item {kind, level, text}

function flushPara() {
  if (para === null) return;
  const s = para.join(' ').trim();
  para = null;
  const m = s.match(/^\*\*([^*]+):\*\*\s*Vul hier je antwoord in$/);
  if (m) {
    children.push(new Paragraph({ spacing: { before: 120, after: 60 }, keepNext: true,
      children: [new TextRun({ text: m[1] + ':', bold: true, color: ACCENT })] }));
    children.push(answerBox());
    children.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
    return;
  }
  children.push(new Paragraph({ spacing: { after: 120 }, children: runs(s) }));
}

function flushItem() {
  if (!item) return;
  const { kind, level } = item;
  let s = item.text.join(' ').trim();
  if (kind === 'check') {
    children.push(new Paragraph({ indent: { left: 720 * (level + 1), hanging: 360 }, spacing: { after: 60 },
      children: [new TextRun({ text: '☐  ' }), ...runs(s.replace(/^\[ \]\s*/, ''))] }));
  } else if (kind === 'num') {
    if (!lastWasNumbered) numInstance++;
    children.push(new Paragraph({ numbering: { reference: 'nums', level, instance: numInstance },
      spacing: { after: 60 }, children: runs(s) }));
  } else {
    children.push(new Paragraph({ numbering: { reference: 'bullets', level }, spacing: { after: 60 }, children: runs(s) }));
  }
  lastWasNumbered = kind === 'num' ? true : lastWasNumbered;
  item = null;
}

let table = null; // pending markdown table lines

function cells(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
}

function flushTable() {
  if (!table) return;
  const rows = table.filter((l) => !/^\s*\|?\s*:?-{2,}/.test(l)).map(cells);
  table = null;
  const n = Math.max(...rows.map((r) => r.length));
  // Width per column in proportion to its longest cell, with a floor so short columns stay readable
  const longest = [...Array(n)].map((_, i) => Math.max(4, ...rows.map((r) => (r[i] || '').length)));
  const capped = longest.map((l) => Math.min(l, 60));
  const total = capped.reduce((a, b) => a + b, 0);
  const widths = capped.map((l) => Math.floor((l / total) * CONTENT_W));
  widths[n - 1] += CONTENT_W - widths.reduce((a, b) => a + b, 0);
  const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
  children.push(new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0,
      cantSplit: true,
      children: widths.map((w, ci) => new TableCell({
        width: { size: w, type: WidthType.DXA },
        borders: { top: border, bottom: border, left: border, right: border },
        margins: { top: 40, bottom: 40, left: 80, right: 80 },
        shading: ri === 0 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'DCE6F0' } : undefined,
        children: [new Paragraph({ children: runs((r[ci] || '').replace(/<br\s*\/?>/g, ' '),
          { size: 17, bold: ri === 0 ? true : undefined }) })],
      })),
    })),
  }));
  children.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
}

function flushAll() { flushPara(); flushItem(); flushTable(); }

for (const raw of text.split('\n')) {
  const line = raw.replace(/\s+$/, '');
  if (!line.trim()) { flushAll(); continue; }
  if (/^\s*\|/.test(line)) { flushPara(); flushItem(); (table = table || []).push(line); continue; }
  flushTable();

  let m;
  if ((m = line.match(/^(#{1,3})\s+(.*)$/))) {
    flushAll(); lastWasNumbered = false;
    const lvl = m[1].length;
    const heading = [HeadingLevel.TITLE, HeadingLevel.HEADING_1, HeadingLevel.HEADING_2][lvl - 1];
    children.push(new Paragraph({ heading, children: runs(m[2]) }));
    if (lvl === 1) {
      children.push(new Paragraph({ spacing: { after: 240 },
        children: [new TextRun({ text: ['Concept', datum, 'marketing-agents'].filter(Boolean).join(' · '), color: '7F7F7F', size: 20 })] }));
    }
    continue;
  }
  if (/^---$/.test(line)) {
    flushAll(); lastWasNumbered = false;
    children.push(new Paragraph({ spacing: { before: 120, after: 120 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'BFBFBF', space: 1 } }, children: [] }));
    continue;
  }
  if ((m = line.match(/^(\s*)(-|\d+\.)\s+(.*)$/))) {
    flushAll();
    const level = m[1].length >= 2 ? 1 : 0;
    let kind = m[2] === '-' ? 'bullet' : 'num';
    if (kind === 'bullet' && /^\[ \]/.test(m[3])) kind = 'check';
    if (kind !== 'num' && level === 0) lastWasNumbered = false;
    item = { kind, level, text: [m[3]] };
    continue;
  }
  if (item && /^\s+/.test(line)) { item.text.push(line.trim()); continue; } // continuation of list item
  flushItem();
  if (para === null) { para = []; lastWasNumbered = false; }
  para.push(line.trim());
}
flushAll();

const doc = new Document({
  creator: 'marketing-agents',
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 40, bold: true, color: ACCENT },
        paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 30, bold: true, color: ACCENT },
        paragraph: { spacing: { before: 360, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 25, bold: true, color: '262626' },
        paragraph: { spacing: { before: 280, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [
    { reference: 'bullets', levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
      { level: 1, format: LevelFormat.BULLET, text: '◦', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 1440, hanging: 360 } } } },
    ] },
    { reference: 'nums', levels: [
      { level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
      { level: 1, format: LevelFormat.DECIMAL, text: '%2.', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 1440, hanging: 360 } } } },
    ] },
  ] },
  sections: [{
    properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT,
      children: [new TextRun({ children: ['Pagina ', PageNumber.CURRENT], color: '7F7F7F', size: 18 })] })] }) },
    children,
  }],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(outPath, buf); console.log('wrote', outPath); });
