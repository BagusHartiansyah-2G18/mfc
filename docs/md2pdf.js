const fs = require('fs');
const path = require('path');
const { chromium } = require('C:/Users/bhar1609/Downloads/BGS/MicroFE/base/node_modules/playwright');

const mdPath = 'C:/Users/bhar1609/Downloads/BGS/MicroFE/base/docs/modul/# ANALISIS KONDISI TENAGA KERJA MANPOWER.md';
const outPath = 'C:/Users/bhar1609/Downloads/BGS/MicroFE/base/docs/modul/ANALISIS KONDISI TENAGA KERJA MANPOWER.pdf';

const md = fs.readFileSync(mdPath, 'utf8');

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function inline(s) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return t;
}

const lines = md.split(/\r?\n/);
const out = [];
let i = 0;
let listType = null;
function closeList() {
  if (listType) {
    out.push(`</${listType}>`);
    listType = null;
  }
}

function splitRow(row) {
  let cells = row.trim();
  cells = cells.replace(/^\|/, '').replace(/\|$/, '');
  return cells.split('|').map((c) => c.trim());
}

while (i < lines.length) {
  const raw = lines[i];
  const line = raw.replace(/\s+$/, '');

  if (line.trim() === '') {
    closeList();
    i++;
    continue;
  }

  // horizontal rule
  if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
    closeList();
    out.push('<hr/>');
    i++;
    continue;
  }

  // heading
  const h = line.match(/^(#{1,6})\s+(.*)$/);
  if (h) {
    closeList();
    const lvl = h[1].length;
    out.push(`<h${lvl}>${inline(h[2])}</h${lvl}>`);
    i++;
    continue;
  }

  // table
  if (/^\s*\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\s*\|[\s:\-|]+\|\s*$/.test(lines[i + 1])) {
    closeList();
    const headerCells = splitRow(line);
    i += 2; // skip header + separator
    const body = [];
    while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
      body.push(splitRow(lines[i]));
      i++;
    }
    out.push('<table><thead><tr>' + headerCells.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>' +
      body.map((r) => '<tr>' + r.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') +
      '</tbody></table>');
    continue;
  }

  // blockquote
  if (/^\s*>/.test(line)) {
    closeList();
    const quote = [];
    while (i < lines.length && /^\s*>/.test(lines[i])) {
      quote.push(lines[i].replace(/^\s*>\s?/, ''));
      i++;
    }
    out.push('<blockquote>' + quote.map((q) => `<p>${inline(q)}</p>`).join('') + '</blockquote>');
    continue;
  }

  // ordered list
  const ol = line.match(/^\s*(\d+)\.\s+(.*)$/);
  if (ol) {
    if (listType !== 'ol') {
      closeList();
      out.push('<ol>');
      listType = 'ol';
    }
    out.push(`<li>${inline(ol[2])}</li>`);
    i++;
    continue;
  }

  // unordered list
  const ul = line.match(/^\s*[-*+]\s+(.*)$/);
  if (ul) {
    if (listType !== 'ul') {
      closeList();
      out.push('<ul>');
      listType = 'ul';
    }
    out.push(`<li>${inline(ul[1])}</li>`);
    i++;
    continue;
  }

  // paragraph (accumulate consecutive plain lines)
  closeList();
  const para = [line.trim()];
  i++;
  while (
    i < lines.length &&
    lines[i].trim() !== '' &&
    !/^\s*(#{1,6})\s+/.test(lines[i]) &&
    !/^\s*>/.test(lines[i]) &&
    !/^\s*(\d+)\.\s+/.test(lines[i]) &&
    !/^\s*[-*+]\s+/.test(lines[i]) &&
    !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i]) &&
    !/^\s*\|.*\|\s*$/.test(lines[i])
  ) {
    para.push(lines[i].trim());
    i++;
  }
  out.push(`<p>${inline(para.join(' '))}</p>`);
}
closeList();

const bodyHtml = out.join('\n');

const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8"/>
<style>
  @page { size: A4; margin: 20mm 18mm 22mm 18mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Segoe UI", "Calibri", Arial, sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    color: #1f2933;
    margin: 0;
  }
  h1 {
    font-size: 19pt;
    color: #0f3d5c;
    border-bottom: 3px solid #0f3d5c;
    padding-bottom: 8px;
    margin: 24px 0 16px;
    line-height: 1.3;
  }
  h1:first-child { margin-top: 0; }
  h2 {
    font-size: 14.5pt;
    color: #14507a;
    margin: 22px 0 10px;
    padding-left: 10px;
    border-left: 4px solid #2e7bb0;
  }
  h3 {
    font-size: 12.5pt;
    color: #173f5f;
    margin: 16px 0 8px;
  }
  p { margin: 8px 0; text-align: justify; }
  ul, ol { margin: 8px 0 8px 0; padding-left: 26px; }
  li { margin: 3px 0; text-align: justify; }
  strong { color: #102a43; }
  code {
    background: #eef2f6;
    color: #b5322f;
    padding: 1px 5px;
    border-radius: 3px;
    font-family: Consolas, monospace;
    font-size: 10pt;
  }
  blockquote {
    margin: 14px 0;
    padding: 10px 16px;
    background: #f1f6fa;
    border-left: 5px solid #2e7bb0;
    color: #24425e;
    font-style: italic;
  }
  blockquote p { margin: 4px 0; }
  hr {
    border: none;
    border-top: 1px solid #d5dde5;
    margin: 22px 0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 14px 0;
    font-size: 10.5pt;
    page-break-inside: avoid;
  }
  th, td {
    border: 1px solid #c6d2de;
    padding: 8px 12px;
    text-align: left;
  }
  th {
    background: #0f3d5c;
    color: #ffffff;
    font-weight: 600;
  }
  tbody tr:nth-child(even) { background: #f4f8fb; }
  h1, h2, h3 { page-break-after: avoid; }
  table, blockquote, li { page-break-inside: avoid; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:/Users/bhar1609/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe',
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: outPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '20mm', right: '18mm', bottom: '22mm', left: '18mm' },
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate:
      '<div style="width:100%;font-size:8pt;color:#8a99a8;font-family:Segoe UI,Arial,sans-serif;padding:0 18mm;display:flex;justify-content:space-between;">' +
      '<span>Analisis Kondisi Tenaga Kerja Manpower Supply — Sumbawa Barat</span>' +
      '<span>Halaman <span class="pageNumber"></span> dari <span class="totalPages"></span></span>' +
      '</div>',
  });
  await browser.close();
  console.log('PDF created:', outPath);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
