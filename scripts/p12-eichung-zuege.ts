/**
 * P-12 a4a: Schwellen der Charakterzüge auf die Zielhäufigkeit eichen (R10; erzeugte Welten, keine Spielsimulation).
 * Je Zug die Schwelle, bei der der Anteil (Spieler: an allen Spielern; Staff: an den Mitgliedern der passenden Rollen) dem Ziel
 * in `TRAIT_RULES` entspricht – mit Alters- und Rollenbedingung. Danach die tatsächliche Verteilung mit Ausschlüssen.
 * Aufruf: npx tsx scripts/p12-eichung-zuege.ts [Welten, Standard 6] [--write]   (--write schreibt TRAIT_THRESHOLD in config/traits.ts)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { generateWorld } from '@ehm/data';
import { CONFIG, ageOn, initialTraits, traitScore } from '@ehm/core';
import { TRAIT_IDS, type Psyche, type StaffRole, type TraitId } from '@ehm/schema';

const worlds = Number(process.argv.find((a) => /^\d+$/.test(a)) ?? 6);
const write = process.argv.includes('--write');
const { TRAIT_RULES, TRAIT_THRESHOLD } = CONFIG;

const players: { p: Psyche; age: number }[] = [];
const staff: { p: Psyche; age: number; role: StaffRole }[] = [];
for (let i = 0; i < worlds; i++) {
  const w = generateWorld(2000 + i);
  for (const p of w.players) players.push({ p: p.psyche, age: ageOn(p.birthDate, w.date) });
  for (const s of w.staff) staff.push({ p: s.psyche, age: ageOn(s.birthDate, w.date), role: s.role });
}

// Schwellen in Runden: Ausschlüsse und die Obergrenze sichtbarer Züge nehmen Züge weg, daher wird das Ziel je Runde
// um den Fehlbetrag der Vorrunde angehoben (effektives Ziel), bis der Ist-Anteil passt.
const found: Partial<Record<TraitId, number>> = {};
const warn: string[] = [];
const eff = Object.fromEntries(TRAIT_IDS.map((id) => [id, TRAIT_RULES[id].target])) as Record<TraitId, number>;
const poolOf = (id: TraitId) => { const r = TRAIT_RULES[id]; return r.kind === 'player' ? players : staff.filter((s) => !r.roles || r.roles.includes(s.role)); };
function thresholds() {
  for (const id of TRAIT_IDS) {
    const r = TRAIT_RULES[id];
    const ageOk = (a: number) => (r.minAge === undefined || a >= r.minAge) && (r.maxAge === undefined || a <= r.maxAge);
    const pool = poolOf(id);
    const scores = pool.filter((x) => ageOk(x.age)).map((x) => traitScore(x.p, id)).sort((a, b) => b - a);
    const n = Math.round(eff[id] * pool.length);
    if (n > scores.length && !warn.some((w) => w.startsWith(id))) warn.push(`${id}: Ziel ${n} größer als die ${scores.length} Personen im erlaubten Alter`);
    found[id] = Math.round((scores[Math.max(0, Math.min(scores.length - 1, n - 1))] ?? 0) * 10) / 10;
  }
  Object.assign(TRAIT_THRESHOLD, found);
}
function actual(): Map<TraitId, number> {
  const c = new Map<TraitId, number>();
  for (const x of players) for (const z of initialTraits(x.p, x.age, { kind: 'player' }, [])) c.set(z.id, (c.get(z.id) ?? 0) + 1);
  for (const x of staff) for (const z of initialTraits(x.p, x.age, { kind: 'staff', role: x.role }, [])) c.set(z.id, (c.get(z.id) ?? 0) + 1);
  return c;
}
for (let round = 0; round < 8; round++) {
  thresholds();
  const c = actual();
  for (const id of TRAIT_IDS) {
    const ist = (c.get(id) ?? 0) / poolOf(id).length;
    if (ist > 0) eff[id] = Math.min(0.5, eff[id] * (TRAIT_RULES[id].target / ist));
  }
}
thresholds();

// tatsächliche Verteilung mit Ausschlüssen (Weltaufbau)
const count = new Map<TraitId, number>();
const perPlayer: number[] = [];
for (const x of players) {
  const t = initialTraits(x.p, x.age, { kind: 'player' }, []);
  perPlayer.push(t.length);
  for (const z of t) count.set(z.id, (count.get(z.id) ?? 0) + 1);
}
const staffPer: number[] = [];
for (const x of staff) {
  const t = initialTraits(x.p, x.age, { kind: 'staff', role: x.role }, []);
  staffPer.push(t.length);
  for (const z of t) count.set(z.id, (count.get(z.id) ?? 0) + 1);
}

const pct = (a: number, b: number) => `${((a / Math.max(1, b)) * 100).toFixed(1)} %`.padStart(7);
console.log(`Spieler ${players.length}, Staff ${staff.length} aus ${worlds} Welten\n`);
console.log('Zug                    Schwelle   Ziel    Ist');
for (const id of TRAIT_IDS) {
  const r = TRAIT_RULES[id];
  const base = r.kind === 'player' ? players.length : staff.filter((s) => !r.roles || r.roles.includes(s.role)).length;
  console.log(`${id.padEnd(22)} ${String(found[id]).padStart(7)}  ${pct(r.target, 1)} ${pct(count.get(id) ?? 0, base)}`);
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const share = (xs: number[], f: (n: number) => boolean) => pct(xs.filter(f).length, xs.length);
console.log(`\nSpieler: Ø ${mean(perPlayer).toFixed(2)} Züge, ohne Zug ${share(perPlayer, (n) => n === 0)}, zwei und mehr ${share(perPlayer, (n) => n >= 2)}, drei und mehr ${share(perPlayer, (n) => n >= 3)}`);
console.log(`Staff:   Ø ${mean(staffPer).toFixed(2)} Züge, ohne Zug ${share(staffPer, (n) => n === 0)}`);
if (warn.length) console.log(`\nHinweise:\n- ${warn.join('\n- ')}`);

if (write) {
  const file = new URL('../packages/core/src/config/traits.ts', import.meta.url);
  const src = readFileSync(file, 'utf8');
  const body = TRAIT_IDS.map((id) => `${id}: ${found[id]}`).reduce((lines, item) => {
    const last = lines[lines.length - 1];
    if (last && (last + ', ' + item).length <= 130) lines[lines.length - 1] = `${last}, ${item}`;
    else lines.push(item);
    return lines;
  }, [] as string[]).map((l) => `  ${l},`).join('\n');
  const out = src.replace(/export const TRAIT_THRESHOLD: Record<TraitId, number> = \{[\s\S]*?\n\};/, `export const TRAIT_THRESHOLD: Record<TraitId, number> = {\n${body}\n};`);
  writeFileSync(file, out);
  console.log('\nSchwellen in config/traits.ts geschrieben.');
}
