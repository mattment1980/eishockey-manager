/**
 * Kennzahlen einer Testwelt: eine Saison aller Ligen plus Sommerpause. Gemeinsam genutzt von `scripts/kennzahlen.ts` (allein,
 * für `check:params`) und `scripts/fingerprint.ts ki --kennzahlen` (in `check:full` an der Fingerabdruck-Welt, ohne eigene Rechnung).
 * Beide rechnen dieselbe Welt (Startwert `KENNZAHLEN_SEED`), daher gilt dieselbe Basis `scripts/kennzahlen-basis.json`.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import type { World } from '@ehm/schema';
import { LAB } from '@ehm/data';
import { levelOfClub, payrollOf, overall, toDisplay, ageOn } from '@ehm/core';

/** Startwert der Kennzahlen-Welt = Fingerabdruck „ki“ (P-10 Block P; vorher 2026) */
export const KENNZAHLEN_SEED = 4242;

const BASIS = new URL('./kennzahlen-basis.json', import.meta.url);
type Row = { key: string; label: string; value: number; digits: number; range?: [number, number] };

export type Rows = Row[];

/** Kennzahlen am Ende der Saison (vor der Sommerpause) */
export function seasonRows(w: World): Rows {
  const rows: Row[] = [];
  const add = (key: string, label: string, value: number, digits = 1, range?: [number, number]) => rows.push({ key, label, value, digits, range });
  // Zielbereiche für Tore, Heimsiege, Verlängerung und Auslastung kommen aus der einen Quelle (`T` in `data/lab/analyse.ts`)
  const half = ([lo, hi]: [number, number]): [number, number] => [lo / 2, hi / 2];
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

  // Spiel (alle Ligen, alle Spiele der Saison)
  const games = w.competitions.flatMap((c) => c.fixtures).filter((f) => f.result);
  add('goals', 'Tore je Team und Spiel', avg(games.map((f) => (f.result!.score[0] + f.result!.score[1] - (f.result!.decidedIn === 'SO' ? 1 : 0)) / 2)), 2, half(LAB.targetRange('goals')));
  add('shots', 'Schüsse je Team und Spiel', avg(games.map((f) => (f.result!.shots[0] + f.result!.shots[1]) / 2)), 1, [27, 33]);
  add('home', 'Heimsiege %', (games.filter((f) => f.result!.score[0] > f.result!.score[1]).length / games.length) * 100, 1, LAB.targetRange('home'));
  add('ot', 'Verlängerung %', (games.filter((f) => f.result!.decidedIn !== 'REG').length / games.length) * 100, 1, LAB.targetRange('ot'));
  const lines = games.flatMap((f) => f.result!.team ?? []);
  const pp = lines.reduce((t, l) => t + l.pp, 0);
  if (pp) add('pp', 'Überzahlquote %', (lines.reduce((t, l) => t + l.ppg, 0) / pp) * 100, 1, [15, 21]);

  // Wirtschaft und Zuschauer je Ligaebene
  for (const lv of [1, 2, 3]) {
    const clubs = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
    if (!clubs.length) continue;
    const fill = avg(clubs.map((c) => avg(c.finances.attendance) / c.arena.capacity)) * 100;
    add(`fill${lv}`, `Liga ${lv}: Auslastung %`, fill, 1, LAB.targetRange('fill', lv));
    const reps = clubs.flatMap((c) => c.stadium.games);
    add(`edge${lv}`, `Liga ${lv}: Heimvorteil Ø`, avg(reps.map((g) => g.homeEdge)), 3, [0.035, 0.045]);
    add(`result${lv}`, `Liga ${lv}: Saisonergebnis Ø (T€)`, avg(clubs.map((c) => c.finances.ledger.reduce((t, m) => t + Object.values(m.items).reduce((a, b) => a + b, 0), 0))) / 1000, 0);
    // P-06 (Matthias 07.12.2026): am Umsatz der Saison (Einnahmen ohne Zuschüsse) statt am Etat (Planungsgröße)
    const revenue = (c: (typeof clubs)[number]) => c.finances.ledger.reduce((t, m) => t + Object.entries(m.items).reduce((a, [k, v]) => a + (v > 0 && k !== 'subsidy' ? v : 0), 0), 0);
    add(`payU${lv}`, `Liga ${lv}: Gehälter in % des Umsatzes`, avg(clubs.map((c) => { const p = payrollOf(w, c.id); return (p.players + p.perks + p.staff) / Math.max(1, revenue(c)); })) * 100, 0);
  }
  const playing = w.clubs.filter((c) => c.matchplan);
  const injuries = w.players.reduce((t, p) => t + p.injuries.filter((i) => i.date.startsWith(String(w.season)) || i.date.startsWith(String(w.season + 1))).length, 0);
  add('inj', 'Verletzungen je Team und Saison', injuries / playing.length, 1);
  return rows;
}

/** Kennzahlen nach der Sommerpause */
export function summerRows(w: World): Rows {
  const rows: Row[] = [];
  const add = (key: string, label: string, value: number, digits = 1, range?: [number, number]) => rows.push({ key, label, value, digits, range });
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  for (const lv of [1, 2, 3]) {
    const ids = new Set(w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv).map((c) => c.id));
    const ps = w.players.filter((p) => p.contract && ids.has(p.contract.clubId));
    if (ps.length) add(`str${lv}`, `Liga ${lv}: Ø Spielerstärke`, avg(ps.map((p) => toDisplay(overall(p)))), 2);
  }
  const contracted = w.players.filter((p) => p.contract);
  add('age', 'Ø Alter (Vertragsspieler)', avg(contracted.map((p) => ageOn(p.birthDate, w.date))), 1, [25.5, 28.5]);
  return rows;
}

/** Vergleich mit der Basis als Text; mit `save` als neue Basis speichern */
export function report(rows: Rows, seconds: number, save: boolean): string {
  const out: string[] = [];
  const base: Record<string, number> = existsSync(BASIS) ? JSON.parse(readFileSync(BASIS, 'utf8')) : {};
  let bad = 0;
  out.push(`\nKennzahlen (Startwert ${KENNZAHLEN_SEED}, ${seconds.toFixed(0)} s)        jetzt      Basis    Δ`);
  for (const r of rows) {
    const b = base[r.key];
    const diff = b === undefined ? 0 : Number(r.value.toFixed(r.digits)) - b;
    const d = b === undefined ? '' : Math.abs(diff) < 10 ** -r.digits / 2 ? '±0' : (diff > 0 ? '+' : '') + diff.toFixed(r.digits);
    const off = r.range && (r.value < r.range[0] || r.value > r.range[1]);
    if (off) bad++;
    const mark = off ? `  ⚠ Ziel ${r.range![0]}–${r.range![1]}` : '';
    out.push(`  ${r.label.padEnd(38)} ${r.value.toFixed(r.digits).padStart(9)} ${(b === undefined ? '–' : b.toFixed(r.digits)).padStart(9)}  ${d.padStart(7)}${mark}`);
  }
  out.push(bad ? `\n${bad} Kennzahl(en) außerhalb des Zielbereichs.` : '\nAlle Kennzahlen im Zielbereich.');
  if (save) {
    writeFileSync(BASIS, JSON.stringify(Object.fromEntries(rows.map((r) => [r.key, Number(r.value.toFixed(r.digits))])), null, 2) + '\n');
    out.push('Neue Basis gespeichert (scripts/kennzahlen-basis.json).');
  }
  return out.join('\n');
}
