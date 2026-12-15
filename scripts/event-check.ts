/**
 * Event-Bilanz: Was bringt/kostet jedes Event, wie oft kommt es? Ohne Simulation in einer Sekunde.
 * Aufruf: npx tsx scripts/event-check.ts [id …] [--sim]
 *   id     nur diese Events zeigen (z. B. pyro choreo)
 *   --sim  zusätzlich echte Häufigkeit aus einer simulierten Saison aller Vereine (≈ 10 s)
 * Wahrscheinlichkeiten: „roll … below x“ = x; übrige Bedingungen (Charakterzug, Lage) werden als „bedingt“ markiert.
 */
import { generateWorld } from '@ehm/data';
import { playDays, TERMINE_SPEC, ZUFALL_SPEC, EVT } from '@ehm/core';
import type { OutcomeSpec, Cond } from '@ehm/core';

const args = process.argv.slice(2);
const only = args.filter((a) => !a.startsWith('--'));
const show = (id: string) => !only.length || only.includes(id);
const k = (v: number) => (Math.abs(v) >= 1000 ? `${v > 0 ? '+' : ''}${Math.round(v / 1000)} T€` : `${v > 0 ? '+' : ''}${v} €`);
const sgn = (v: number) => `${v > 0 ? '+' : ''}${v}`;

function sum(o: OutcomeSpec): string {
  const parts: string[] = [];
  for (const e of o.effects) {
    const w = e.wear ? '*' : '';
    if (e.kind === 'money') parts.push(`Geld ${k(e.amount)}${w}`);
    else if (e.kind === 'fans') parts.push(`Fans ${sgn(e.amount)}${w}`);
    else if (e.kind === 'sponsors') parts.push(`Sponsoren ${sgn(e.amount)}`);
    else if (e.kind === 'board') parts.push(`Vorstand ${sgn(e.amount)}`);
    else if (e.kind === 'morale') parts.push(`Moral ${e.target} ${sgn(e.amount)}${w}${e.traits ? ' (je Charakter)' : ''}`);
    else if (e.kind === 'fitness') parts.push(`Fitness ${e.target} ${sgn(e.amount)}`);
    else if (e.kind === 'conditioning') parts.push(`Kondition ${e.target} ${sgn(e.amount)}`);
    else if (e.kind === 'form') parts.push(`Form ${e.target} ${sgn(e.amount)}`);
    else if (e.kind === 'attendance') parts.push(`Zuschauer ${sgn(Math.round(e.pct * 100))} % × ${e.games} Spiel${w}`);
    else if (e.kind === 'chemistry' || e.kind === 'pairChemistry' || e.kind === 'familiarity') parts.push(`${e.kind} ${sgn(e.amount)}${w}`);
    else parts.push(e.kind);
  }
  return parts.join(', ') || 'keine Wirkung';
}
const condLabel = (c?: Cond): string => {
  if (!c) return 'sonst';
  if (c.wearBelow !== undefined && Object.keys(c).length === 1) return 'bei häufiger Wiederholung';
  if (c.roll && typeof c.below === 'number' && Object.keys(c).length === 2) return `${Math.round(c.below * 100)} %`;
  if (c.roll) return 'Zufall, bedingt';
  return `bedingt: ${Object.keys(c).join(', ')}`;
};
const outcomes = (list: OutcomeSpec[]) => list.map((o) => `      [${condLabel(o.if)}${o.subject && o.if ? ', braucht passenden Spieler' : ''}] ${o.tone}: ${sum(o)}`).join('\n');

console.log('\n=== Termine (planbar, ersetzen eine Trainingseinheit) ===   * = schwächer bei Wiederholung');
for (const t of TERMINE_SPEC.filter((x) => show(x.id))) {
  console.log(`\n  ${t.label} (${t.id})${t.cooldown ? ` · Pause ${t.cooldown} Wo.` : ''}${t.cost ? ` · Kosten ${k(-t.cost)}` : ''}`);
  if ('hook' in t.outcomes) console.log(`      Sonderfunktion hooks.ts › ${t.outcomes.hook}`);
  else console.log(outcomes(t.outcomes));
}

const total = ZUFALL_SPEC.reduce((s, e) => s + e.weight, 0);
console.log(`\n=== Zufallsereignisse (Abstand ${EVT.MIN_GAP}–${EVT.MAX_GAP} Tage; Anteil = Gewicht, solange alle möglich sind) ===`);
for (const e of ZUFALL_SPEC.filter((x) => show(x.id))) {
  console.log(`\n  ${e.title} (${e.id}) · Anteil ${Math.round((e.weight / total) * 100)} %${e.cooldown ? ` · Pause ${e.cooldown} Wo.` : ''}${e.when ? ` · nur wenn ${Object.keys(e.when).join(', ')}` : ''}${e.subjects ? ` · betrifft ${e.subjects.length} Spieler` : ''}`);
  for (const o of e.options) console.log(`    ${o.id === e.fallback ? '►' : '•'} ${o.label}\n${outcomes(o.outcomes)}`);
}
console.log('\n  ► = Standardantwort des Co-Trainers bzw. der KI');

if (args.includes('--sim')) {
  const t0 = Date.now();
  const w = playDays(generateWorld(2026, { singleLeague: true }), 1000);
  const n = new Map<string, number>();
  for (const c of w.clubs) for (const l of c.events.log) n.set(l.defId, (n.get(l.defId) ?? 0) + 1);
  console.log(`\n=== Häufigkeit in einer Saison (${w.clubs.length} Vereine, ${((Date.now() - t0) / 1000).toFixed(0)} s) – je Verein ===`);
  for (const e of [...TERMINE_SPEC, ...ZUFALL_SPEC].filter((x) => show(x.id))) {
    console.log(`  ${e.id.padEnd(18)} ${((n.get(e.id) ?? 0) / w.clubs.length).toFixed(1).padStart(5)}`);
  }
}
