/**
 * Magazin „Eiszeit“ prüfen (L-02): Saison mit Manager-Verein spielen, alle Ausgaben erzeugen,
 * Wiederholungen der Textbausteine zählen und offene Platzhalter suchen. Optional eine Ausgabe als Text ausgeben.
 * Aufruf: npx tsx scripts/magazin-check.ts [Startwert=2026] [Verein-Nr=0] [--ausgabe n] [--md datei] [--saisons n]
 */
import { writeFileSync } from 'node:fs';
import { generateWorld, advanceOffseason } from '@ehm/data';
import { playDays, MAGAZINE_BLOCKS, magazineOf, columnistOf, offseasonPhase } from '@ehm/core';
import type { World, MagazineIssue } from '@ehm/schema';

const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const plain = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const seed = Number(plain[0] ?? 2026);
const clubNo = Number(plain[1] ?? 0);
const show = opt('--ausgabe');
const md = opt('--md');
const seasons = Number(opt('--saisons') ?? 1);

let w: World = generateWorld(seed);
const pick = w.clubs.filter((c) => c.leagueId === 'de-2')[clubNo] ?? w.clubs[clubNo];
w = { ...w, clubs: w.clubs.map((c) => (c.id === pick.id ? { ...c, controller: { type: 'human' as const } } : c)) };
const all: MagazineIssue[] = [];
const t0 = Date.now();
for (let s = 0; s < seasons; s++) {
  w = playDays(w, 400);
  const mag = magazineOf(w.clubs.find((c) => c.id === pick.id)!);
  all.push(...mag.issues);
  if (s < seasons - 1) while (offseasonPhase(w) !== null) w = advanceOffseason(w);
}
console.log(`${pick.name}: ${all.length} Ausgaben in ${seasons} Saison(s), ${((Date.now() - t0) / 1000).toFixed(0)} s`);

// Texte und offene Platzhalter
const texts = (i: MagazineIssue) => [i.headline, i.sub, i.lead.title, ...i.lead.paras, i.column.title, ...i.column.paras, i.teamIntro, ...i.team.map((x) => x.text), ...i.ranking.map((r) => r.text), ...(i.interview ? [i.interview.intro, ...i.interview.qa.flatMap((x) => [x.q, x.a])] : [])];
const open = all.flatMap((i) => texts(i).filter((t) => /\{\w+\}/.test(t)).map((t) => `Ausgabe ${i.no}: ${t}`));
console.log(`Offene Platzhalter: ${open.length}`);
for (const o of open.slice(0, 10)) console.log('  ' + o);

// Wiederholungen: gleiche Sätze über die Ausgaben
const count = new Map<string, number>();
for (const i of all) for (const t of texts(i)) for (const sentence of t.split(/(?<=[.!?])\s+/)) if (sentence.length > 25) count.set(sentence, (count.get(sentence) ?? 0) + 1);
const rep = [...count.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
const sentences = [...count.values()].reduce((a, b) => a + b, 0);
console.log(`Sätze gesamt ${sentences}, davon wiederholt ${rep.reduce((t, [, n]) => t + n - 1, 0)} (${rep.length} verschiedene)`);
for (const [s, n] of rep.slice(0, 8)) console.log(`  ${n}× ${s.slice(0, 100)}`);
console.log(`Bausteine im Katalog: ${MAGAZINE_BLOCKS.length}`);
console.log('Titel: ' + all.map((i) => `${i.no} „${i.headline}“ (${i.cover})`).join(' · '));

function render(i: MagazineIssue): string {
  const club = (id: string) => w.clubs.find((c) => c.id === id);
  const pl = (id: string) => { const p = w.players.find((x) => x.id === id); return p ? `${p.firstName} ${p.lastName}` : id; };
  const kind = i.kind === 'month' ? '' : i.kind === 'playoffs' ? ' – Playoff-Ausgabe' : ' – Saisonfinale';
  const col = columnistOf(w, pick.id);
  const L: string[] = [];
  L.push(`# Eiszeit – ${i.league} · Ausgabe ${i.no}${kind}`, `*${i.month} · erschienen ${i.date} · Titelbild: magazine/cover-${i.cover}*`, '', `## ${i.headline}`, `**${i.sub}**`, '');
  L.push(`### ${i.lead.title}`, ...i.lead.paras.flatMap((p) => [p, '']));
  L.push(`### Kolumne „${i.column.name}“ – ${i.column.title}`, `*von ${i.column.author} (Porträt ${i.column.portrait}, Ton ${i.column.tone}/5)*`, '', ...i.column.paras.flatMap((p) => [p, '']));
  L.push('### Team des Monats', i.teamIntro, '');
  for (const s of i.team) L.push(`- **${s.pos} ${pl(s.id)}** (${club(s.clubId)?.shortName}) – ${s.gp} Sp, ${s.pos === 'G' ? `Fq ${((s.sv ?? 0) * 100).toFixed(1)} %, GSAx ${s.gsax}` : `${s.g} T, ${s.a} V, ${s.pm > 0 ? '+' : ''}${s.pm}`}, Ø ${s.avg.toFixed(2)}: ${s.text}`);
  L.push('', '### Power-Ranking');
  for (const r of i.ranking) L.push(`${r.rank}. ${club(r.clubId)?.name} ${r.prev == null ? '(neu)' : r.prev > r.rank ? `▲${r.prev - r.rank}` : r.prev < r.rank ? `▼${r.rank - r.prev}` : '='} · ${r.rec.join('-')} · ${r.text}`);
  if (i.interview) {
    L.push('', `### Interview: ${i.interview.name} (${i.interview.role})`, `*${i.interview.intro}*`, '');
    for (const x of i.interview.qa) L.push(`**${x.q}**`, x.a, '');
  }
  void col;
  return L.join('\n');
}

if (show) {
  const i = all.find((x) => x.no === Number(show)) ?? all[0];
  const text = render(i);
  if (md) writeFileSync(md, text); else console.log('\n' + text);
}
