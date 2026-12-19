/**
 * T-14 Schicht 2b (E2.19): Kader-Profil gegen Taktik. Geprüfte Mannschaft mit Spezialistenprofil (Profilwerte aller Feldspieler +25 %, übrige
 * Werte zusammen um denselben Betrag weniger – gleiche Summe) und einer Taktik; Gegner = Feld mit eigener Taktik. Eingespieltheit 90, nur „Torhüter raus“.
 *   npx tsx scripts/t12/varianten-t14-kader.ts [Spiele je Zelle=5000] → scripts/t12/phase4-t14p-varianten.json
 */
import { writeFileSync } from 'node:fs';
import type { P3Mod } from './p3mods.ts';

const N = Number(process.argv[2] ?? 5000);
const PROFILES: Record<string, string[]> = {
  neutral: [], pass: ['passing', 'hockeyIQ'], kraft: ['strength', 'bodyChecking'],
  tempo: ['skating', 'agility', 'puckHandling'], schuss: ['shotAccuracy', 'shotPower'],
};
const TACS: [string, string][] = [['offensiveZone', 'cycle'], ['offensiveZone', 'point'], ['offensiveZone', 'slot'], ['offensiveZone', 'netFront'],
  ['breakout', 'short'], ['breakout', 'boards'], ['breakout', 'stretch'], ['breakout', 'carry']];
const out: unknown[] = [];
for (const [pn, plus] of Object.entries(PROFILES)) for (const [d, o] of TACS) {
  const mods: P3Mod[] = [{ k: 'tac', set: { [d]: o }, fam: 90, rules: 'pullOnly' } as P3Mod];
  if (plus.length) mods.push({ k: 'profile', group: 'F', plus, pct: 0.25 }, { k: 'profile', group: 'D', plus, pct: 0.25 });
  out.push({ block: 3, value: null, id: `P:${pn}:${d}=${o}`, gruppe: 'P', key: pn, stufe: 'kader', label: `${pn} mit ${d}=${o}`, n: N, p3: { k: 'multi', mods } });
}
writeFileSync(new URL('./phase4-t14p-varianten.json', import.meta.url), JSON.stringify({ varianten: out }));
console.log(out.length, 'Zellen à', N);
