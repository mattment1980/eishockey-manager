/**
 * Vereinslose Spieler über mehrere Saisons (S-17/W-11): wer bleibt liegen und warum?
 *   npx tsx scripts/fa-check.ts [seed=2026] [saisons=5]
 * Stichtag je Saison: Saisonstart (nach der Sommerpause) und 1. Dezember.
 */
import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
import { playDay, levelOfClub, toDisplay1, overall, ageOn, payrollOf, rulesOf, marketSalary } from '@ehm/core';
import type { World } from '@ehm/schema';

const seed = Number(process.argv[2] ?? 2026);
const seasons = Number(process.argv[3] ?? 5);
let w: World = generateWorld(seed);
const firstSeen = new Map<string, string>();
const imp = (p: World['players'][number]) => !p.nationalities.includes('DE');
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const k = (x: number) => `${Math.round(x / 1000)}k`;

function report(label: string) {
  for (const p of w.players) if (!p.contract && !p.nextContract && !firstSeen.has(p.id)) firstSeen.set(p.id, w.date);
  for (const id of [...firstSeen.keys()]) { const p = w.players.find((x) => x.id === id); if (!p || p.contract || p.nextContract) firstSeen.delete(id); }
  const free = w.players.filter((p) => !p.contract && !p.nextContract);
  const strong = free.filter((p) => toDisplay1(overall(p)) >= 11);
  const daysOut = (p: World['players'][number]) => (Date.parse(w.date) - Date.parse(firstSeen.get(p.id)!)) / 864e5;
  console.log(`\n== ${label} (${w.date}) · Vereinslose ${free.length} · Stärke ≥11: ${strong.length}`);
  if (strong.length) {
    const ages = strong.map((p) => ageOn(p.birthDate, w.date));
    console.log(`  Ausländer ${strong.filter(imp).length} · Deutsche ${strong.filter((p) => !imp(p)).length} · Torhüter ${strong.filter((p) => p.position === 'G').length}`);
    console.log(`  Alter: ≤25 ${ages.filter((a) => a <= 25).length} · 26–29 ${ages.filter((a) => a >= 26 && a <= 29).length} · 30–32 ${ages.filter((a) => a >= 30 && a <= 32).length} · 33+ ${ages.filter((a) => a >= 33).length}`);
    const d = strong.map(daysOut);
    console.log(`  ohne Verein: <120 T ${d.filter((x) => x < 120).length} · 120–365 T ${d.filter((x) => x >= 120 && x < 365).length} · 1–2 J ${d.filter((x) => x >= 365 && x < 730).length} · >2 J ${d.filter((x) => x >= 730).length}`);
    console.log(`  Marktgehalt Median ${k(med(strong.map((p) => marketSalary(w, p))))} (Ausländer ${k(med(strong.filter(imp).map((p) => marketSalary(w, p))))}, Deutsche ${k(med(strong.filter((p) => !imp(p)).map((p) => marketSalary(w, p))))})`);
  }
  for (const lv of [1, 2]) {
    const cs = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
    let slots = 0, room = 0, roomPos = 0, roster = 0;
    for (const c of cs) {
      const mine = w.players.filter((p) => (p.nextContract?.clubId ?? p.contract?.clubId) === c.id);
      roster += mine.length;
      slots += Math.max(0, rulesOf(w, c.id).importSlotsRoster - mine.filter(imp).length);
      const r = c.finances.salaryBudget - payrollOf(w, c.id).players;
      room += r; if (r > 0) roomPos++;
    }
    const sal = w.players.filter((p) => p.contract && levelOfClub(w, p.contract.clubId) === lv && toDisplay1(overall(p)) >= 11).map((p) => p.contract!.salary);
    console.log(`  Liga ${lv}: freie Ausländerlizenzen ${slots} · Kader Ø ${(roster / cs.length).toFixed(1)} · Gehaltsspielraum Σ ${k(room)} (${roomPos}/${cs.length} Vereine >0) · Gehalt Stärke≥11 Median ${k(med(sal))} · Preis-Index ${w.market.priceIndex[lv]?.toFixed(2) ?? '-'}`);
  }
}

for (let s = 0; s < seasons; s++) {
  report(`Saison ${w.season}/${w.season + 1} Start`);
  let dec = false;
  for (let i = 0; i < 400; i++) {
    if (!dec && w.date >= `${w.season}-12-01`) { dec = true; report('1. Dezember'); }
    const r = playDay(w);
    if (!Object.keys(r.results).length) break;
    w = r.world;
  }
  while (offseasonPhase(w) !== null) w = advanceOffseason(w);
}
report('Ende');
