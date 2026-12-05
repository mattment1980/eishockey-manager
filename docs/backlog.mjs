#!/usr/bin/env node
// Backlog-Werkzeug: liest docs/backlog.csv, prüft die Einträge und schreibt die Übersicht docs/backlog.md.
// Aufruf:  node docs/backlog.mjs            → prüfen + Übersicht schreiben
//          node docs/backlog.mjs --pruefen  → nur prüfen (Exit-Code 1 bei Fehlern)
// Liegt bewusst unter docs/ und braucht nur Node: Änderungen lösen kein Deploy aus.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const CSV = join(DIR, 'backlog.csv');
const MD = join(DIR, 'backlog.md');

const COLUMNS = ['id', 'titel', 'stapel', 'status', 'prio', 'groesse', 'gehoert_zu', 'naechster_schritt',
  'verantwortlich', 'blockiert_durch', 'bereich', 'verweis', 'alt', 'geaendert'];
const TYPES = {
  R: 'Release', P: 'Paket', K: 'Konzept', I: 'Idee', B: 'Bug', A: 'Anpassung', O: 'Beobachtung', T: 'Test/Kalibrierung',
};
// Wohin ein Eintrag gehören darf (Hierarchie): Ideen, Bugs, Anpassungen, Beobachtungen wandern in Konzepte,
// Tests oder direkt in Pakete; Konzepte in Pakete; Tests und Pakete in Releases.
const PARENTS = {
  R: [], P: ['R'], K: ['P'], T: ['R', 'P'], I: ['K', 'P'], B: ['T', 'K', 'P'], A: ['T', 'K', 'P'], O: ['T', 'K', 'P'],
};
const STATUS = ['neu', 'in Bearbeitung', 'Phase erledigt', 'erledigt', 'verworfen'];
const STAPEL = ['Now', 'Next', 'Nach R1', 'Erledigt'];
const PRIO = /^[ABC]\??$/;
const BEREICHE = ['Wirtschaft', 'Live-Spiel', 'Events', 'Spiel/Kader/Markt', 'Spielsimulation', 'Grafik/Sound',
  'Tutorial/UX', 'Technik/Doku'];
const MAX_ERLEDIGT = 5;

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const rows = parseCsv(readFileSync(CSV, 'utf8'));
const header = rows.shift();
const errors = [];
const warnings = [];
if (header.join(',') !== COLUMNS.join(',')) errors.push(`Kopfzeile weicht ab. Erwartet: ${COLUMNS.join(',')}`);

const items = rows.map((r, n) => {
  if (r.length !== COLUMNS.length) errors.push(`Zeile ${n + 2}: ${r.length} statt ${COLUMNS.length} Spalten (${r[0]})`);
  const o = Object.fromEntries(COLUMNS.map((c, i) => [c, (r[i] ?? '').trim()]));
  o.typ = o.id.split('-')[0];
  return o;
});
const byId = new Map();
for (const it of items) {
  if (!/^[RPKIBAOT]-\d+$/.test(it.id)) errors.push(`${it.id}: Kennung muss <Typ>-<Nummer> sein (Typ ${Object.keys(TYPES).join('/')})`);
  if (byId.has(it.id)) errors.push(`${it.id}: Kennung doppelt`);
  byId.set(it.id, it);
}
const done = (it) => it.status === 'erledigt' || it.status === 'verworfen';
for (const it of items) {
  const where = it.id;
  if (!it.titel) errors.push(`${where}: Titel fehlt`);
  if (!STATUS.includes(it.status)) errors.push(`${where}: Status „${it.status}“ unbekannt (${STATUS.join(' / ')})`);
  if (!PRIO.test(it.prio)) errors.push(`${where}: Prio „${it.prio}“ – erlaubt A, B, C (mit „?“ = Vorschlag)`);
  if (it.bereich && !BEREICHE.includes(it.bereich)) errors.push(`${where}: Bereich „${it.bereich}“ unbekannt`);
  if (it.typ === 'P') {
    if (!STAPEL.includes(it.stapel)) errors.push(`${where}: Paket braucht Stapel (${STAPEL.join(' / ')})`);
  } else if (it.stapel) errors.push(`${where}: Stapel nur bei Paketen`);
  if (!done(it)) {
    if (!it.naechster_schritt || it.naechster_schritt === '–') errors.push(`${where}: nächster Schritt fehlt`);
    if (!it.verantwortlich) errors.push(`${where}: verantwortlich fehlt`);
  }
  if (it.gehoert_zu) {
    const p = byId.get(it.gehoert_zu);
    if (!p) errors.push(`${where}: gehört zu ${it.gehoert_zu}, das es nicht gibt`);
    else if (!PARENTS[it.typ]?.includes(p.typ)) errors.push(`${where}: ${TYPES[it.typ]} darf nicht zu ${TYPES[p.typ]} gehören`);
  } else if (it.typ === 'P' || it.typ === 'T') warnings.push(`${where}: keinem Release zugeordnet`);
  for (const b of it.blockiert_durch.split(',').map((s) => s.trim()).filter(Boolean)) {
    if (b !== 'Matthias' && !byId.has(b)) errors.push(`${where}: blockiert durch ${b}, das es nicht gibt`);
  }
}
const pakete = items.filter((i) => i.typ === 'P');
const now = pakete.filter((p) => p.stapel === 'Now');
if (now.length > 1) errors.push(`Mehr als ein Paket in „Now“: ${now.map((p) => p.id).join(', ')}`);
const erledigt = pakete.filter((p) => p.stapel === 'Erledigt');
if (erledigt.length > MAX_ERLEDIGT) warnings.push(`${erledigt.length} erledigte Pakete – älteste aus der CSV streichen (stehen im CHANGELOG), höchstens ${MAX_ERLEDIGT}`);
for (const p of pakete) {
  if (p.stapel === 'Erledigt' && p.status !== 'erledigt') errors.push(`${p.id}: Stapel Erledigt, aber Status „${p.status}“`);
  if (p.stapel === 'Now' && p.status !== 'in Bearbeitung') warnings.push(`${p.id}: in „Now“, aber Status „${p.status}“`);
}

for (const w of warnings) console.log(`Hinweis: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`FEHLER: ${e}`);
  console.error(`\n${errors.length} Fehler in docs/backlog.csv – Übersicht nicht geschrieben.`);
  process.exit(1);
}
if (process.argv.includes('--pruefen')) {
  console.log(`docs/backlog.csv ok (${items.length} Einträge).`);
  process.exit(0);
}

// ---------- Übersicht schreiben ----------
const children = (id) => items.filter((i) => i.gehoert_zu === id);
const esc = (s) => (s || '').replace(/\|/g, '\\|');
const prioKey = (p) => 'ABC'.indexOf(p[0]) * 2 + (p.endsWith('?') ? 1 : 0);
const sortPrio = (a, b) => prioKey(a.prio) - prioKey(b.prio) || num(a.id) - num(b.id);
const num = (id) => Number(id.split('-')[1]);
const blocked = (it) => (it.blockiert_durch ? ` ⏸ ${it.blockiert_durch}` : '');
const statusMark = (it) => ({ 'in Bearbeitung': ' ▶', 'Phase erledigt': ' ✓', erledigt: ' ✔', verworfen: ' ✗' })[it.status] ?? '';
const line = (it) => `- **${it.id}** ${esc(it.titel)}${it.groesse ? ` · ${it.groesse}` : ''} · ${it.prio}${statusMark(it)}${blocked(it)} — ${esc(it.naechster_schritt)} *(${it.verantwortlich})*`;
function tree(it, depth = 0) {
  const pad = '  '.repeat(depth);
  const out = [pad + line(it)];
  for (const c of children(it.id).sort(sortPrio)) out.push(...tree(c, depth + 1));
  return out;
}
function table(list) {
  if (!list.length) return ['*– keine –*'];
  return [
    '| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |',
    '|---|---|---|---|---|---|---|---|---|',
    ...list.sort(sortPrio).map((i) => `| ${i.id} | ${esc(i.titel)} | ${i.prio} | ${i.groesse} | ${i.status} | ${esc(i.naechster_schritt)} | ${i.verantwortlich} | ${i.blockiert_durch} | ${i.alt} |`),
  ];
}
const open = (it) => !done(it);
const free = (typ) => items.filter((i) => i.typ === typ && !i.gehoert_zu && open(i));
const nextIds = Object.keys(TYPES).map((t) => {
  const max = Math.max(0, ...items.filter((i) => i.typ === t).map((i) => num(i.id)));
  return `${t}-${String(max + 1).padStart(t === 'R' ? 1 : 2, '0')}`;
}).join(', ');
const today = new Date().toISOString().slice(0, 10);

const md = [
  '# Backlog – Übersicht',
  '',
  `> **Automatisch erzeugt** aus \`docs/backlog.csv\` mit \`node docs/backlog.mjs\` (${today}). Nicht von Hand ändern – Änderungen nur in der CSV. Wer gerade woran arbeitet: \`docs/arbeitsstand.md\`.`,
  '',
  `Zeichen: ▶ in Bearbeitung · ✓ Phase erledigt · ⏸ blockiert durch · Prio A = für R1 nötig, B = für R1 schön, C = später, „?“ = Vorschlag, noch nicht bestätigt. Nächste freie Kennungen: ${nextIds}.`,
  '',
  '## Releases',
  '',
  ...items.filter((i) => i.typ === 'R').map(line),
  '',
  '## Aktivitäten (Pakete)',
  '',
  ...['Now', 'Next', 'Nach R1'].flatMap((s) => {
    const list = pakete.filter((p) => p.stapel === s);
    return [`### ${s}`, '', ...(list.length ? list.flatMap((p) => tree(p)) : ['*– leer –*']), ''];
  }),
  '## Tests & Kalibrierung',
  '',
  'Beobachtungen hängen am Test, der sie misst. Reine Parameter-Kalibrierung geht direkt in die Umsetzung; Konzept nur bei Änderungen an Engine oder Oberfläche.',
  '',
  ...items.filter((i) => i.typ === 'T' && open(i)).sort((a, b) => num(a.id) - num(b.id)).flatMap((t) => [...tree(t), '']),
  '## Konzepte',
  '',
  ...['A', 'B', 'C'].flatMap((p) => {
    const list = items.filter((i) => i.typ === 'K' && open(i) && !i.gehoert_zu && i.prio[0] === p);
    return list.length ? [`### Prio ${p}`, '', ...list.sort(sortPrio).flatMap((k) => tree(k)), ''] : [];
  }),
  '## Ideen (noch keinem Konzept zugeordnet)',
  '',
  ...['A', 'B', 'C'].flatMap((p) => {
    const list = free('I').filter((i) => i.prio[0] === p);
    return list.length ? [`### Prio ${p}`, '', ...table(list), ''] : [];
  }),
  '## Bugs & Anpassungen (noch keinem Paket zugeordnet)',
  '',
  ...table([...free('B'), ...free('A')]),
  '',
  '## Beobachtungen ohne Test',
  '',
  ...table(free('O')),
  '',
  '## Wartet auf Matthias',
  '',
  ...table(items.filter((i) => open(i) && (i.blockiert_durch.includes('Matthias') || (i.verantwortlich === 'Matthias' && i.prio.endsWith('?'))))),
  '',
  '## Erledigt (letzte Pakete, Details im CHANGELOG)',
  '',
  ...(erledigt.length ? erledigt.map((p) => `- **${p.id}** ${esc(p.titel)} (${p.geaendert})`) : ['*– keine –*']),
  '',
];
writeFileSync(MD, md.join('\n'));
console.log(`docs/backlog.md geschrieben (${items.length} Einträge, ${warnings.length} Hinweise).`);
