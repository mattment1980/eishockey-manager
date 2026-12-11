/**
 * K-18 Abnahme „Schalter einzeln“ (Projekt `k18-start-briefing-stufe1.md`): Jeder Baustein muss allein aus- und einschaltbar sein.
 * Je Lauf eine Saison mit Sommerpause und Start der Folgesaison in der vollen Welt (gewürfelte Ergebnisse): keine Abbrüche, und die
 * gemeinsame Prüfung stimmt in jedem Spiel (mit Regel: keine Aufstellung mit zu vielen Älteren bei vier Reihen; nie über der Ausländergrenze
 * durch den Ersatz der KI).
 *
 *   npx tsx scripts/k18-schalter.ts            alle Schalter einzeln aus, dazu „nur dieser an“ und „alle an“
 *   npx tsx scripts/k18-schalter.ts RULE FILL  nur diese (dazu ON, ALLE, VOLL für Hauptschalter aus, alle an, alle an mit YIELD_UP/YIELD_DOWN)
 */
import { readFileSync } from 'node:fs';
import { generateWorld, advanceOffseason, offseasonPhase, LAB } from '@ehm/data';
import { playDay, matchInputFor, checkPlan, rulesOf, homeNation, isTemp, levelOfClub, type MatchPlayer } from '@ehm/core';
import { quickResult, type Calibration } from '../packages/sim/src/match/quick.ts';

const SWITCHES = ['RULE', 'STANDARD', 'FILL', 'THREE_LINES_COST', 'SEASON_AGE', 'LEAVE', 'FIRST_TALK', 'AI_PLAN', 'COOP', 'FEE', 'YIELD_UP', 'YIELD_DOWN'] as const;
const cal = (JSON.parse(readFileSync(new URL('../packages/sim/calibration.json', import.meta.url), 'utf8')) as { levels: Calibration }).levels;
const only = process.argv.slice(2);

function run(label: string, params: Record<string, boolean>): boolean {
  const undo = LAB.applyParams(params);
  const t0 = Date.now();
  let games = 0, bad = 0, three = 0, temps = 0;
  try {
    let w = generateWorld(2026);
    const play: MatchPlayer = (input, ctx) => {
      for (const t of [input.home, input.away]) {
        const rules = rulesOf(ctx.world, t.clubId);
        const byId = new Map(t.players.map((p) => [p.id, p]));
        // Platzhalter der Personalnot zählen nicht (Kennung ohne „u:“), die für Pflichtplätze schon
        const noCount = new Set(t.players.filter((p) => isTemp(p.id) && !p.id.startsWith('nw:u:')).map((p) => p.id));
        const c = checkPlan(t.plan, byId, rules, { season: ctx.world.season, nation: homeNation(ctx.world, t.clubId), noCount });
        games++;
        if (c.missing > 0) bad++;
        if (!(t.plan.forwardShares[3] > 0)) three++;
        temps += t.players.filter((p) => p.id.startsWith('nw:u:')).length;
      }
      return quickResult(input, levelOfClub(ctx.world, ctx.fixture.home), cal);
    };
    for (let i = 0; i < 400; i++) { const r = playDay(w, {}, { play }); if (!Object.keys(r.results).length) break; w = r.world; }
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    for (let i = 0; i < 10; i++) w = playDay(w, {}, { play }).world;
    // Stichprobe: Engine-Eingabe eines Spiels der Folgesaison lässt sich bauen
    const f = w.competitions.flatMap((c) => c.fixtures).find((x) => !x.result);
    if (f) matchInputFor(w, f);
    const ok = bad === 0;
    console.log(`${ok ? '✓' : '✗'} ${label.padEnd(34)} ${String(games).padStart(5)} Aufstellungen · Regel verletzt ${bad} · drei Reihen ${three} · Platzhalter Pflicht ${temps} · ${Math.round((Date.now() - t0) / 1000)} s`);
    return ok;
  } catch (e) {
    console.log(`✗ ${label.padEnd(34)} Abbruch: ${(e as Error).message.split('\n')[0]}`);
    return false;
  } finally { undo(); }
}

let ok = true;
const want = (k: string) => !only.length || only.includes(k);

for (const s of SWITCHES) if (want(s)) ok = run(`${s} aus`, { [`YOUNG.${s}`]: false }) && ok;
for (const s of SWITCHES) if (want(s)) ok = run(`nur ${s} an`, Object.fromEntries(SWITCHES.filter((x) => x !== s).map((x) => [`YOUNG.${x}`, false]))) && ok;
if (!only.length || only.includes('ON')) ok = run('ON aus', { 'YOUNG.ON': false }) && ok;
if (!only.length || only.includes('ALLE')) ok = run('alle an', {}) && ok;
// Stufe 2: Ausbau und Abbau nach Ertrag sind standardmäßig aus – einmal alles an, auch diese beiden
if (!only.length || only.includes('VOLL')) ok = run('alle an mit YIELD_UP und YIELD_DOWN', { 'YOUNG.YIELD_UP': true, 'YOUNG.YIELD_DOWN': true }) && ok;
console.log(ok ? '\nAlle Schalter-Läufe ohne Abbruch, Regelprüfung stimmig.' : '\nFehler – siehe oben.');
process.exit(ok ? 0 : 1);
