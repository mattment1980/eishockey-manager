/**
 * Simulationsumgebung, Lieferung 6: HTML-Dashboard. Jeder Lauf schreibt neben `bericht.md` ein `dashboard.html` (eine Datei,
 * ohne fremde Quellen, hell und dunkel) und trägt sich in `sim-ergebnisse/index.html` ein (Übersicht aller Läufe).
 * Der Bericht entsteht einmal als Markdown; Diagramme stehen darin als Kommentarzeile (`chart(...)`) und werden hier zu SVG.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './simlab-lib.ts';

export type Chart =
  /** Verlauf: eine Linie je Reihe über gemeinsame x-Werte (eine Einheit, eine Achse) */
  | { type: 'lines'; title: string; unit?: string; x: string[]; series: { name: string; values: (number | null)[] }[]; note?: string }
  /** Abweichungen um null: ein Balken je Zeile, optional mit Intervall */
  | { type: 'bars'; title: string; unit?: string; rows: { label: string; value: number; lo?: number; hi?: number }[]; note?: string }
  /** Spannen um null (Tornado): je Zeile ein Balken von `a` bis `b` */
  | { type: 'spans'; title: string; unit?: string; rows: { label: string; a: number; b: number; aLabel: string; bLabel: string }[]; note?: string }
  /** Wert gegen Zielbereich: je Zeile eigene Skala (verschiedene Einheiten), Zielband, Intervall und Wert */
  | { type: 'targets'; title: string; rows: { label: string; value: number; lo?: number; hi?: number; ziel: string; ampel: string; digits?: number }[]; note?: string };

/** Diagramm als Zeile für den Bericht (in Markdown unsichtbar) */
export const chart = (c: Chart) => `<!--chart:${JSON.stringify(c)}-->`;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (v: number, d = 2) => (Number.isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }) : '–');
const sgn = (v: number, d = 2) => (Number.isFinite(v) ? (v > 0 ? '+' : '') + num(v, d) : '–');
const digitsFor = (span: number) => (span >= 200 ? 0 : span >= 20 ? 1 : 2);

/** Zielbereich aus dem Text („1 bis 3“, „höchstens 8“, „mind. 4“) */
export function parseZiel(ziel: string): [number, number] | null {
  const n = (s: string) => Number(s.replace(',', '.'));
  let m = /(-?[\d.,]+)\s*bis\s*(-?[\d.,]+)/.exec(ziel);
  if (m) return [n(m[1]), n(m[2])];
  m = /höchstens\s*(-?[\d.,]+)/.exec(ziel);
  if (m) return [0, n(m[1])];
  m = /mind\S*\s*(-?[\d.,]+)/.exec(ziel);
  if (m) return [n(m[1]), Infinity];
  return null;
}

/** Kürzen, ohne den Zusatz hinter „ · “ (z. B. die Liga) zu verlieren */
const short = (label: string, max: number) => {
  if (label.length <= max) return label;
  const i = label.lastIndexOf(' · ');
  const tail = i > 0 ? label.slice(i) : '';
  return label.slice(0, Math.max(8, max - tail.length - 1)) + '…' + tail;
};

const STATUS: Record<string, [string, string]> = { grün: ['ok', '✓'], gelb: ['warn', '!'], rot: ['bad', '✕'] };
const status = (a: string) => (STATUS[a] ? `<span class="st st-${STATUS[a][0]}"><i>${STATUS[a][1]}</i>${a}</span>` : esc(a));

function niceTicks(lo: number, hi: number, n = 5): number[] {
  // Rundungsrauschen (hi − lo nahe der Rechengenauigkeit): sonst kommt die Schleife unten nicht voran (T-10, Tornado hing)
  if (!(hi > lo) || hi - lo < 1e-9 * Math.max(1, Math.abs(hi), Math.abs(lo))) return [lo];
  const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag;
  const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-6 ? 0 : v);
  return out;
}

function lines(c: Extract<Chart, { type: 'lines' }>): string {
  const W = 760, H = 260, L = 52, R = c.series.length <= 4 ? 130 : 16, T = 12, B = 30;
  const all = c.series.flatMap((s) => s.values).filter((v): v is number => v !== null && Number.isFinite(v));
  if (!all.length) return '';
  let lo = Math.min(...all), hi = Math.max(...all);
  if (lo > 0 && lo < (hi - lo) * 2) lo = 0;
  if (hi === lo) { hi += 1; lo -= 1; }
  const pad = (hi - lo) * 0.06; lo -= lo === 0 ? 0 : pad; hi += pad;
  const d = digitsFor(hi - lo);
  const n = c.x.length;
  const X = (i: number) => L + (n <= 1 ? 0.5 : i / (n - 1)) * (W - L - R), Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const grid = niceTicks(lo, hi).map((v) => `<line class="${v === 0 ? 'zero' : 'grid'}" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tick" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${num(v, d)}</text>`).join('');
  // Monate über mehrere Jahre: eine Marke je Jahr; sonst so viele, wie nebeneinander passen
  const wide = Math.max(...c.x.map((x) => x.length)) * 7 + 8;
  const every = n > 24 && /^\d{4}-\d\d$/.test(c.x[0]) ? 12 : Math.max(1, Math.ceil(n / Math.min(15, Math.floor((W - L - R) / wide))));
  const xt = c.x.map((x, i) => (i % every ? '' : `<text class="tick" x="${X(i)}" y="${H - 10}" text-anchor="middle">${esc(x)}</text>`)).join('');
  const paths = c.series.map((s, k) => {
    let p = '', pen = false;
    s.values.forEach((v, i) => { if (v === null || !Number.isFinite(v)) { pen = false; return; } p += `${pen ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`; pen = true; });
    const last = [...s.values.entries()].filter(([, v]) => v !== null && Number.isFinite(v as number)).at(-1);
    const end = last ? `<circle class="s${k + 1}f ring" cx="${X(last[0])}" cy="${Y(last[1] as number)}" r="4"/>${c.series.length <= 4 ? `<text class="lbl" x="${X(last[0]) + 8}" y="${Y(last[1] as number) + 4}">${esc(s.name)}</text>` : ''}` : '';
    return `<path class="s${k + 1}" d="${p}"/>${end}`;
  }).join('');
  // Fadenkreuz: je x-Wert eine Trefferfläche mit allen Reihen
  const bw = n <= 1 ? W - L - R : (W - L - R) / (n - 1);
  const hits = c.x.map((x, i) => {
    const tip = [`<b>${esc(x)}</b>`, ...c.series.map((s, k) => `<span class="key s${k + 1}b"></span><b>${s.values[i] === null || !Number.isFinite(s.values[i] as number) ? '–' : num(s.values[i] as number, d)}</b> ${esc(s.name)}`)].join('<br>');
    return `<rect class="hit" x="${X(i) - bw / 2}" y="${T}" width="${bw}" height="${H - T - B}" data-tip="${esc(tip)}" data-x="${X(i)}"/>`;
  }).join('');
  const legend = c.series.length >= 2 ? `<div class="legend">${c.series.map((s, k) => `<span><span class="key s${k + 1}b"></span>${esc(s.name)}</span>`).join('')}</div>` : '';
  return `${legend}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}">${grid}${xt}${paths}<line class="cross" x1="0" x2="0" y1="${T}" y2="${H - B}"/>${hits}</svg>`;
}

function bars(rows: { label: string; a: number; b: number; lo?: number; hi?: number; tip: string; text: string }[], title: string): string {
  const W = 760, L = 250, R = 150, rowH = 26, T = 22, H = T + rows.length * rowH + 8;
  const vals = rows.flatMap((r) => [r.a, r.b, r.lo ?? 0, r.hi ?? 0]).filter(Number.isFinite);
  let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals);
  if (hi === lo) hi = lo + 1;
  const pad = (hi - lo) * 0.04; lo -= lo < 0 ? pad : 0; hi += hi > 0 ? pad : 0;
  const d = digitsFor(hi - lo);
  const X = (v: number) => L + ((v - lo) / (hi - lo)) * (W - L - R);
  const grid = niceTicks(lo, hi, 6).map((v) => `<line class="${v === 0 ? 'zero' : 'grid'}" x1="${X(v)}" x2="${X(v)}" y1="${T - 4}" y2="${H - 6}"/><text class="tick" x="${X(v)}" y="${T - 8}" text-anchor="middle">${num(v, d)}</text>`).join('');
  const body = rows.map((r, i) => {
    const y = T + i * rowH + 5, x1 = X(Math.min(r.a, r.b)), x2 = X(Math.max(r.a, r.b));
    const mid = (r.a + r.b) / 2;
    const iv = r.lo !== undefined && r.hi !== undefined && Number.isFinite(r.lo) && Number.isFinite(r.hi) ? `<line class="iv" x1="${X(r.lo)}" x2="${X(r.hi)}" y1="${y + 8}" y2="${y + 8}"/>` : '';
    return `<g data-tip="${esc(r.tip)}"><rect class="hit" x="0" y="${y - 5}" width="${W}" height="${rowH}"/><text class="lbl" x="${L - 8}" y="${y + 12}" text-anchor="end">${esc(r.label.length > 36 ? r.label.slice(0, 35) + '…' : r.label)}</text>`
      + `<rect class="${mid >= 0 ? 'pos' : 'neg'}" x="${x1}" y="${y}" width="${Math.max(1.5, x2 - x1)}" height="16" rx="3"/>${iv}<text class="val" x="${W - R + 8}" y="${y + 12}">${esc(r.text)}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${grid}${body}</svg>`;
}

function targets(c: Extract<Chart, { type: 'targets' }>): string {
  const W = 760, L = 290, R = 190, rowH = 30, H = c.rows.length * rowH + 6;
  const body = c.rows.map((r, i) => {
    const y = i * rowH + 6, z = parseZiel(r.ziel);
    const vs = [r.value, r.lo ?? r.value, r.hi ?? r.value, ...(z ? [z[0], Number.isFinite(z[1]) ? z[1] : Math.max(r.value, z[0]) * 1.3] : [])].filter(Number.isFinite);
    let lo = Math.min(...vs), hi = Math.max(...vs);
    const pad = (hi - lo || Math.abs(hi) || 1) * 0.25; lo -= pad; hi += pad;
    const X = (v: number) => L + ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (W - L - R);
    const d = r.digits ?? 2;
    const band = z ? `<rect class="band" x="${X(z[0])}" y="${y + 3}" width="${Math.max(2, X(z[1]) - X(z[0]))}" height="14" rx="3"/>` : '';
    const iv = r.lo !== undefined && Number.isFinite(r.lo) && Number.isFinite(r.hi as number) ? `<line class="iv" x1="${X(r.lo)}" x2="${X(r.hi as number)}" y1="${y + 10}" y2="${y + 10}"/>` : '';
    const tip = `<b>${num(r.value, d)}</b> ${esc(r.label)}<br>Ziel ${esc(r.ziel)}${r.lo !== undefined && Number.isFinite(r.lo) ? `<br>95-%-Intervall ${num(r.lo, d)} bis ${num(r.hi as number, d)}` : ''}`;
    return `<g data-tip="${esc(tip)}"><rect class="hit" x="0" y="${y - 4}" width="${W}" height="${rowH}"/><text class="lbl" x="${L - 10}" y="${y + 14}" text-anchor="end">${esc(short(r.label, 44))}</text>`
      + `<line class="grid" x1="${L}" x2="${W - R}" y1="${y + 10}" y2="${y + 10}"/>${band}${iv}<circle class="dot ring" cx="${X(r.value)}" cy="${y + 10}" r="5"/>`
      + `<text class="val" x="${W - R + 10}" y="${y + 14}"><tspan class="strong">${num(r.value, d)}</tspan> · Ziel ${esc(r.ziel)}${r.ampel && r.ampel !== 'Info' ? ' · ' + esc(r.ampel) : ''}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}">${body}</svg><div class="legend"><span><span class="key bandk"></span>Zielbereich</span><span><span class="key dotk"></span>Wert</span><span><span class="key ivk"></span>95-%-Intervall</span></div>`;
}

function renderChart(c: Chart): string {
  let svg = '';
  if (c.type === 'lines') svg = lines(c);
  else if (c.type === 'targets') svg = targets(c);
  else if (c.type === 'bars') {
    const d = digitsFor(Math.max(...c.rows.map((r) => Math.abs(r.value)), 0.001) * 2);
    svg = bars(c.rows.map((r) => ({ label: r.label, a: 0, b: r.value, lo: r.lo, hi: r.hi, text: sgn(r.value, d), tip: `<b>${sgn(r.value, d)}${c.unit ? ' ' + esc(c.unit) : ''}</b> ${esc(r.label)}${r.lo !== undefined && Number.isFinite(r.lo) ? `<br>95-%-Intervall ${sgn(r.lo, d)} bis ${sgn(r.hi as number, d)}` : ''}` })), c.title);
  } else {
    const d = digitsFor(Math.max(...c.rows.flatMap((r) => [Math.abs(r.a), Math.abs(r.b)]), 0.001) * 2);
    svg = bars(c.rows.map((r) => ({ label: r.label, a: r.a, b: r.b, text: `${sgn(r.a, d)} / ${sgn(r.b, d)}`, tip: `${esc(r.label)}<br><b>${sgn(r.a, d)}</b> bei ${esc(r.aLabel)}<br><b>${sgn(r.b, d)}</b> bei ${esc(r.bLabel)}` })), c.title);
  }
  if (!svg) return '';
  return `<figure class="viz"><figcaption>${esc(c.title)}${'unit' in c && c.unit ? ` <span class="unit">(${esc(c.unit)})</span>` : ''}</figcaption>${svg}${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}</figure>`;
}

const inline = (s: string) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(|])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
const cell = (s: string) => inline(s).replace(/(^|[\s(])(grün|gelb|rot)(?=$|[\s),.])/g, (_m, p: string, a: string) => p + status(a));

/** Bericht (Markdown-Teilmenge: Überschriften, Listen, Tabellen, Absätze, Diagrammzeilen) → HTML-Körper */
export function mdToHtml(md: string[]): string {
  const out: string[] = [];
  let i = 0;
  while (i < md.length) {
    const l = md[i];
    if (l.startsWith('<!--chart:')) { out.push(renderChart(JSON.parse(l.slice(10, -3)) as Chart)); i++; }
    else if (/^#{1,3} /.test(l)) { const n = l.indexOf(' '); out.push(`<h${n}>${inline(l.slice(n + 1))}</h${n}>`); i++; }
    else if (l.startsWith('|')) {
      const rows: string[][] = [];
      while (i < md.length && md[i].startsWith('|')) { rows.push(md[i].slice(1, md[i].endsWith('|') ? -1 : undefined).split('|').map((c) => c.trim())); i++; }
      const body = rows.filter((r, k) => !(k === 1 && r.every((c) => /^-+$/.test(c))));
      const numeric = (c: string) => /^[*]*[-+–]?[\d.,]+(\s*%|\s*Tsd\.)?[*]*(\s*\(|$)/.test(c) || c === '–';
      out.push(`<div class="tbl"><table><thead><tr>${body[0].map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.slice(1).map((r) => `<tr>${r.map((c, k) => `<td${k > 0 && numeric(c) ? ' class="n"' : ''}>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (l.startsWith('- ')) {
      const items: string[] = [];
      while (i < md.length && md[i].startsWith('- ')) { items.push(`<li>${inline(md[i].slice(2))}</li>`); i++; }
      out.push(`<ul>${items.join('')}</ul>`);
    } else if (l.trim()) { out.push(`<p>${inline(l)}</p>`); i++; }
    else i++;
  }
  return out.join('\n');
}

const CSS = `
:root{color-scheme:light;--page:#f9f9f9;--surface:#fff;--ink:#191919;--ink2:#666;--grid:#e7e7e7;--line:#d9d9d9;--s1:#257de0;--s2:#f47230;--s3:#00b894;--s4:#f2a600;--s5:#ee7fac;--s6:#008a17;--s7:#6a4ce2;--s8:#ec4647;--pos:#257de0;--neg:#ec4647;--band:#cce3fd;--good:#0aac23;--warn:#fbb315;--bad:#dc3c3d}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--page:#0b0b0b;--surface:#191919;--ink:#efefef;--ink2:#9c9c9c;--grid:#303030;--line:#3a3a3a;--s1:#338ced;--s2:#e76624;--s3:#00a888;--s4:#d28e05;--s5:#e24d8b;--s6:#0aac23;--s7:#9887ef;--s8:#eb6263;--pos:#338ced;--neg:#eb6263;--band:#0e3d7e}}
*{box-sizing:border-box}body{margin:0;background:var(--page);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1060px;margin:0 auto;padding:24px 20px 80px}a{color:var(--s1)}
h1{font-size:1.5rem;margin:0 0 8px}h2{font-size:1.15rem;margin:36px 0 10px;padding-top:14px;border-top:1px solid var(--line)}h3{font-size:1rem;margin:22px 0 8px}
p,ul{margin:8px 0}ul{padding-left:20px;color:var(--ink2)}li strong,li code{color:var(--ink)}code{font:0.85em ui-monospace,Menlo,Consolas,monospace;background:var(--grid);padding:1px 4px;border-radius:3px}
nav{font-size:.85rem;margin-bottom:14px}
.tbl{overflow-x:auto;background:var(--surface);border:1px solid var(--line);border-radius:6px;margin:10px 0 18px}
table{border-collapse:collapse;width:100%;font-size:.85rem}th,td{padding:6px 10px;text-align:left;border-bottom:1px solid var(--grid);vertical-align:top}
th{color:var(--ink2);font-weight:600;white-space:nowrap;position:sticky;top:0;background:var(--surface)}td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}tr:last-child td{border-bottom:0}
.st{white-space:nowrap}.st i{display:inline-grid;place-items:center;width:15px;height:15px;border-radius:50%;font:700 10px/1 system-ui;color:#fff;margin-right:5px;font-style:normal}
.st-ok i{background:var(--good)}.st-warn i{background:var(--warn);color:#0b0b0b}.st-bad i{background:var(--bad)}
.viz{margin:12px 0 20px;padding:14px 16px 10px;background:var(--surface);border:1px solid var(--line);border-radius:6px}
.viz figcaption{font-weight:600;margin-bottom:6px}.viz .unit,.note{color:var(--ink2);font-weight:400;font-size:.85rem}.viz svg{display:block;width:100%;height:auto;overflow:visible}
.grid{stroke:var(--grid);stroke-width:1}.zero{stroke:var(--ink2);stroke-width:1}.tick,.lbl,.val{font-size:11.5px;fill:var(--ink2)}.lbl{fill:var(--ink)}.val .strong,.strong{fill:var(--ink);font-weight:600}
path{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.ring{stroke:var(--surface);stroke-width:2}
.s1{stroke:var(--s1)}.s2{stroke:var(--s2)}.s3{stroke:var(--s3)}.s4{stroke:var(--s4)}.s5{stroke:var(--s5)}.s6{stroke:var(--s6)}.s7{stroke:var(--s7)}.s8{stroke:var(--s8)}
.s1f{fill:var(--s1)}.s2f{fill:var(--s2)}.s3f{fill:var(--s3)}.s4f{fill:var(--s4)}.s5f{fill:var(--s5)}.s6f{fill:var(--s6)}.s7f{fill:var(--s7)}.s8f{fill:var(--s8)}
.s1b{background:var(--s1)}.s2b{background:var(--s2)}.s3b{background:var(--s3)}.s4b{background:var(--s4)}.s5b{background:var(--s5)}.s6b{background:var(--s6)}.s7b{background:var(--s7)}.s8b{background:var(--s8)}
.pos{fill:var(--pos)}.neg{fill:var(--neg)}.band{fill:var(--band)}.dot{fill:var(--ink)}.iv{stroke:var(--ink);stroke-width:2;opacity:.55}
.hit{fill:transparent}g[data-tip]:hover .lbl{font-weight:600}.cross{stroke:var(--ink2);stroke-width:1;visibility:hidden;pointer-events:none}
.legend{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:.8rem;color:var(--ink2);margin:2px 0 6px}.key{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px}
.bandk{background:var(--band)}.dotk{background:var(--ink);border-radius:50%}.ivk{background:var(--ink);height:2px;vertical-align:middle;opacity:.55}
#tip{position:fixed;z-index:9;pointer-events:none;background:var(--surface);color:var(--ink2);border:1px solid var(--line);border-radius:6px;padding:7px 10px;font-size:.8rem;line-height:1.45;box-shadow:0 4px 14px rgba(0,0,0,.18);max-width:340px;display:none}#tip b{color:var(--ink)}
`;
const JS = `
const tip=document.getElementById('tip');
function show(e,el){tip.innerHTML=el.dataset.tip;tip.style.display='block';const r=tip.getBoundingClientRect();let x=e.clientX+14,y=e.clientY+14;if(x+r.width>innerWidth-8)x=e.clientX-r.width-14;if(y+r.height>innerHeight-8)y=e.clientY-r.height-14;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px';
 const c=el.closest('svg')?.querySelector('.cross');if(c&&el.dataset.x){c.setAttribute('x1',el.dataset.x);c.setAttribute('x2',el.dataset.x);c.style.visibility='visible';}}
function hide(el){tip.style.display='none';const c=el.closest('svg')?.querySelector('.cross');if(c)c.style.visibility='hidden';}
document.querySelectorAll('[data-tip]').forEach(el=>{el.addEventListener('pointermove',e=>show(e,el));el.addEventListener('pointerleave',()=>hide(el));});
`;

const page = (title: string, body: string, nav: string) => `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${CSS}</style></head>
<body><main>${nav}${body}</main><div id="tip"></div><script>${JS}</script></body></html>
`;

export interface Meta { name: string; title: string; kind: string; date: string; commit: string; summary: string }

/** Bericht schreiben: `bericht.md`, `dashboard.html`, Eintrag in der Übersicht */
export function writeReport(name: string, kind: string, md: string[], info: { commit: string; summary: string }): string {
  const base = join(ROOT, 'sim-ergebnisse');
  const dir = join(base, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'bericht.md'), md.join('\n') + '\n');
  const title = (md.find((l) => l.startsWith('# ')) ?? `# ${name}`).slice(2);
  writeFileSync(join(dir, 'dashboard.html'), page(title, mdToHtml(md), '<nav><a href="../index.html">← alle Läufe</a></nav>'));
  const meta: Meta = { name, title, kind, date: new Date().toISOString(), commit: info.commit, summary: info.summary };
  writeFileSync(join(dir, 'meta.json'), JSON.stringify(meta));
  writeIndex();
  return join('sim-ergebnisse', name, 'dashboard.html');
}

/** Zusätzlicher Bericht neben dem Hauptbericht: `<file>.md` und `<file>.html` mit Diagrammen */
export function writeExtra(name: string, file: string, md: string[]): void {
  const dir = join(ROOT, 'sim-ergebnisse', name), up = '../'.repeat(file.split('/').length - 1);
  writeFileSync(join(dir, `${file}.md`), md.join('\n') + '\n');
  writeFileSync(join(dir, `${file}.html`), page((md.find((l) => l.startsWith('# ')) ?? `# ${file}`).slice(2), mdToHtml(md), `<nav><a href="${up}dashboard.html">← Hauptbericht</a></nav>`));
}

/** Übersicht aller Läufe mit `meta.json`, neueste zuerst */
export function writeIndex(): void {
  const base = join(ROOT, 'sim-ergebnisse');
  if (!existsSync(base)) return;
  const metas: Meta[] = [];
  for (const d of readdirSync(base)) { const f = join(base, d, 'meta.json'); if (existsSync(f)) { try { metas.push(JSON.parse(readFileSync(f, 'utf8')) as Meta); } catch { /* überspringen */ } } }
  metas.sort((a, b) => b.date.localeCompare(a.date));
  const when = (iso: string) => new Date(iso).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' });
  const md = ['# Simulationsumgebung – alle Läufe', '', `${metas.length} Läufe in \`sim-ergebnisse/\`. Befehle und Bedeutung: \`docs/simlab.md\`.`, ''];
  const rows = metas.map((m) => `<tr><td><a href="${encodeURI(m.name)}/dashboard.html">${esc(m.title)}</a></td><td>${esc(m.kind)}</td><td class="n">${esc(when(m.date))}</td><td><code>${esc(m.commit)}</code></td><td>${esc(m.summary)}</td></tr>`).join('');
  const table = `<div class="tbl"><table><thead><tr><th>Lauf</th><th>Werkzeug</th><th>Datum</th><th>Code</th><th>Umfang</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  writeFileSync(join(base, 'index.html'), page('Simulationsumgebung – alle Läufe', mdToHtml(md) + table, ''));
}
