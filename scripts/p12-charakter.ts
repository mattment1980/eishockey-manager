/**
 * P-12 Rauchtest Charakter (ohne Spielsimulation): erzeugt Welten und zeigt die Verteilung der Grundeigenschaften
 * (Mittel, Streuung, Ausreißer, Zusammenhänge, Reife mit dem Alter) für Spieler und Staff.
 * Aufruf: npx tsx scripts/p12-charakter.ts [Anzahl Welten, Standard 3]
 */
import { generateWorld } from '@ehm/data';
import { ageOn } from '@ehm/core';
import { PSYCHE_KEYS, type Psyche } from '@ehm/schema';

const worlds = Number(process.argv[2] ?? 3);
const players: { p: Psyche; age: number }[] = [];
const staff: Psyche[] = [];
for (let i = 0; i < worlds; i++) {
  const w = generateWorld(1000 + i);
  for (const p of w.players) players.push({ p: p.psyche, age: ageOn(p.birthDate, w.date) });
  for (const s of w.staff) staff.push(s.psyche);
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const sd = (xs: number[]) => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2))); };
const corr = (a: number[], b: number[]) => { const ma = mean(a), mb = mean(b); return mean(a.map((x, i) => (x - ma) * (b[i] - mb))) / (sd(a) * sd(b)); };
const f = (x: number, d = 1) => x.toFixed(d).padStart(6);

console.log(`Spieler ${players.length}, Staff ${staff.length} aus ${worlds} Welten\n`);
console.log('Grundeigenschaft      Mittel  Streu  <40 %  >160 %   Staff-Mittel');
for (const k of PSYCHE_KEYS) {
  const xs = players.map((x) => x.p[k]);
  const lo = (xs.filter((x) => x < 40).length / xs.length) * 100, hi = (xs.filter((x) => x > 160).length / xs.length) * 100;
  console.log(`${k.padEnd(20)} ${f(mean(xs))} ${f(sd(xs))} ${f(lo)} ${f(hi)}   ${f(mean(staff.map((s) => s[k])))}`);
}
const col = (k: keyof Psyche) => players.map((x) => x.p[k]);
console.log(`\nZusammenhang Ego ↔ Verträglichkeit        ${f(corr(col('ego'), col('agreeableness')), 2)}`);
console.log(`Zusammenhang Professionalität ↔ Ehrgeiz   ${f(corr(col('professionalism'), col('ambition')), 2)}`);
const extreme = players.filter((x) => PSYCHE_KEYS.some((k) => k !== 'malleability' && (x.p[k] < 40 || x.p[k] > 160))).length;
console.log(`Spieler mit mindestens einem extremen Wert ${f((extreme / players.length) * 100)} %`);

console.log('\nAlter   Anzahl  Profess.  Nervenst.  Selbstb.  Formbark.');
for (const [a, b] of [[16, 20], [21, 24], [25, 28], [29, 32], [33, 45]]) {
  const g = players.filter((x) => x.age >= a && x.age <= b);
  if (!g.length) continue;
  const m = (k: keyof Psyche) => f(mean(g.map((x) => x.p[k])));
  console.log(`${`${a}–${b}`.padEnd(7)} ${String(g.length).padStart(6)}  ${m('professionalism')}    ${m('composure')}     ${m('selfControl')}    ${m('malleability')}`);
}
