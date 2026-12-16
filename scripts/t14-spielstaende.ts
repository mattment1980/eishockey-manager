/**
 * T-14 Schicht 9 (Oberfläche): Spielstände für die Bildschirmfotos.
 * Startet ein neues Spiel mit einem Manager-Verein, spielt bis zu Stichtagen und schreibt die Welt so, wie der Export
 * der Oberfläche sie schreibt (`exportWorldJson`) – ladbar über Hauptmenü › Spiel laden.
 *
 *   npx tsx scripts/t14-spielstaende.ts [--aus t14-spielstaende] [--seed 1] [--versuche 4]
 *
 * Zwei Läufe je Startwert:
 *   Liga 1, zweitstärkster Kader: Saisonstart, Saisonmitte, Playoffs, Euphorie, jede Sommerphase, Kader nach Abgängen.
 *   Liga 3, schwächster Kader:     Wechselfrist, Krise.
 * Krise und Euphorie entstehen im Spielverlauf (keine gesetzten Werte); fehlt ein Zustand, folgt der nächste Startwert.
 * Die Entscheidungen des Managers trifft die Rückfall-Logik (Co-Trainer stellt bei Ausfällen auf).
 * Nur Werkzeug: ändert nichts am Spiel.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { World } from '@ehm/schema';
import { OFFSEASON_PHASES, calmOf, compOf, offseasonPhase, overall, playDays, regularDays, rosterOf, addDays } from '@ehm/core';
import { ensureAcademy, exportWorldJson, generateWorld, importWorldJson, offseasonDay } from '@ehm/data';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k: string, d: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const OUT = join(ROOT, opt('--aus', 't14-spielstaende'));
const SEED0 = Number(opt('--seed', '1'));
const TRIES = Number(opt('--versuche', '4'));
mkdirSync(OUT, { recursive: true });

/** Schwelle Krise/Euphorie: Wortstufen aus CALM_LABEL („unruhig“ bzw. „harmonisch“) und Serie */
const CRISIS = { calm: -45, streak: 5 };
const EUPHORIA = { calm: 50, streak: 5 };

const strength = (w: World, clubId: string) => {
  const xs = rosterOf(w, clubId).map(overall).sort((a, b) => b - a).slice(0, 20);
  return xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
};

function start(seed: number, leagues: string[], rank: (n: number) => number): { w: World; me: string } {
  const w0 = generateWorld(2027 + seed);
  const cands = w0.clubs.filter((c) => leagues.includes(c.leagueId)).sort((a, b) => strength(w0, b.id) - strength(w0, a.id));
  const me = cands[rank(cands.length)]!.id;
  const w = ensureAcademy({ ...w0, clubs: w0.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) });
  return { w, me };
}

const step = (w: World, me: string): World => (offseasonPhase(w) !== null ? offseasonDay(w) : playDays(w, 1, undefined, { coverLineupOf: me }));

/** Serie aus den letzten gespielten Spielen des Vereins: + Siege in Folge, − Niederlagen in Folge */
function streak(w: World, me: string): number {
  const comp = compOf(w, me);
  if (!comp) return 0;
  const games = comp.fixtures.filter((f) => f.result && (f.home === me || f.away === me)).sort((a, b) => (a.date < b.date ? -1 : 1));
  let s = 0;
  for (let i = games.length - 1; i >= 0; i--) {
    const f = games[i]!;
    const [h, a] = f.result!.score;
    const won = f.home === me ? h > a : a > h;
    if (s === 0) s = won ? 1 : -1;
    else if (s > 0 && won) s++;
    else if (s < 0 && !won) s--;
    else break;
  }
  return s;
}

type Saved = { file: string; zustand: string; datum: string; verein: string; liga: string; ruhe: number; serie: number; kader: number; mb: number };
const saved: Saved[] = [];

function save(file: string, zustand: string, w: World, me: string) {
  const json = exportWorldJson(w);
  const back = importWorldJson(json);
  if (!back.ok) throw new Error(`${file}: Import schlägt fehl – ${back.errors.slice(0, 2).join('; ')}`);
  writeFileSync(join(OUT, `${file}.json`), json);
  const c = w.clubs.find((x) => x.id === me)!;
  const row = { file: `${file}.json`, zustand, datum: w.date, verein: `${c.city} ${c.nickname}`, liga: c.leagueId, ruhe: Math.round(calmOf(w, me)), serie: streak(w, me), kader: rosterOf(w, me).length, mb: +(json.length / 1e6).toFixed(1) };
  saved.push(row);
  console.log(`  ✓ ${row.file.padEnd(34)} ${row.datum}  ${row.verein} (${row.liga})  Ruhe ${row.ruhe}  Serie ${row.serie}  Kader ${row.kader}  ${row.mb} MB`);
}

const myStage = (w: World, me: string) => {
  const comp = compOf(w, me);
  return comp?.series.some((s) => !s.winner && (s.high === me || s.low === me)) ?? false;
};

/** Lauf Liga 1: Saison und Sommer bis zum nächsten Saisonstart */
function runTop(seed: number): { euphoria: boolean } {
  let { w, me } = start(seed, ['de-1'], () => 1);
  console.log(`Liga 1 · Startwert ${seed}`);
  // Saisonstart: letzter Stand vor dem ersten Pflichtspiel
  let startSnap: World | null = null;
  let mid = false, po = false, eu = false, minRoster = Infinity, minSnap: World | null = null;
  const phases = new Set<number>();
  let played = false;
  for (let i = 0; i < 800; i++) {
    const comp = compOf(w, me)!;
    const ph = offseasonPhase(w);
    if (ph === null && comp.day === 0 && !w.offseason) startSnap = w;
    if (ph === null && comp.day >= 1 && startSnap) { save('01-saisonstart-liga1', 'Saisonstart', startSnap, me); startSnap = null; }
    if (!mid && ph === null && comp.day >= Math.floor(regularDays(comp) / 2)) { save('02-saisonmitte-liga1', 'Saisonmitte', w, me); mid = true; }
    if (!po && ph === null && myStage(w, me)) { save('04-playoffs-liga1', 'Playoffs, eigene Serie läuft', w, me); po = true; }
    if (!eu && ph === null && streak(w, me) >= EUPHORIA.streak && calmOf(w, me) >= EUPHORIA.calm) { save('07-euphorie-liga1', 'Euphorie (Siegesserie, Ruhe hoch)', w, me); eu = true; }
    if (comp.day >= 1) played = true;
    if (played && ph !== null && !phases.has(ph)) {
      phases.add(ph);
      const p = OFFSEASON_PHASES[ph]!;
      save(`05-sommer-${ph}-${p.id}`, `Sommerpause Phase ${ph}: ${p.name}`, w, me);
    }
    if (played && ph !== null && ph >= 4) { const n = rosterOf(w, me).length; if (n < minRoster) { minRoster = n; minSnap = w; } }
    if (ph === null && phases.size > 0) break; // neue Saison läuft
    w = step(w, me);
  }
  if (!po) console.log('  – eigene Playoffs nicht erreicht');
  if (minSnap) save('08-kader-nach-abgaengen', 'Kader nach vielen Abgängen (Sommer, kleinster Kader)', minSnap, me);
  return { euphoria: eu };
}

/** Lauf Liga 3: Wechselfrist und Krise */
function runLow(seed: number, needDeadline: boolean): { crisis: boolean } {
  let { w, me } = start(seed, ['de-3n', 'de-3s'], (n) => n - 1);
  console.log(`Liga 3 · Startwert ${seed}`);
  let dl = !needDeadline, cr = false;
  for (let i = 0; i < 60 && offseasonPhase(w) !== null; i++) w = step(w, me); // Vorbereitung des Neustarts
  for (let i = 0; i < 200 && offseasonPhase(w) === null; i++) {
    const comp = compOf(w, me)!;
    if (!dl && w.date >= addDays(comp.transferDeadline, -6)) { save('03-wechselfrist-liga3', 'Woche vor der Wechselfrist', w, me); dl = true; }
    if (!cr && streak(w, me) <= -CRISIS.streak && calmOf(w, me) <= CRISIS.calm) { save('06-krise-liga3', 'Krise (Pleitenserie, Ruhe tief)', w, me); cr = true; }
    if (dl && cr) break;
    w = step(w, me);
  }
  return { crisis: cr };
}

const t0 = Date.now();
let euphoria = false, crisis = false, deadline = true;
for (let k = 0; k < TRIES && !(euphoria && crisis); k++) {
  const seed = SEED0 + k;
  if (k === 0) euphoria = runTop(seed).euphoria;
  else if (!euphoria) { /* nur Euphorie nachholen */ euphoria = runTopEuphoria(seed); }
  if (!crisis) { crisis = runLow(seed, deadline).crisis; deadline = false; }
}

/** weitere Startwerte nur für die Euphorie (Saison ohne Sommer) */
function runTopEuphoria(seed: number): boolean {
  for (const r of [0, 1, 2]) {
    let { w, me } = start(seed, ['de-1'], () => r);
    console.log(`Liga 1 · Euphorie · Startwert ${seed} · Rang ${r + 1}`);
    for (let i = 0; i < 60 && offseasonPhase(w) !== null; i++) w = step(w, me);
    for (let i = 0; i < 200 && offseasonPhase(w) === null; i++) {
      if (streak(w, me) >= EUPHORIA.streak && calmOf(w, me) >= EUPHORIA.calm) { save('07-euphorie-liga1', 'Euphorie (Siegesserie, Ruhe hoch)', w, me); return true; }
      w = step(w, me);
    }
  }
  return false;
}

if (!euphoria) console.log('  ! keine Euphorie gefunden');
if (!crisis) console.log('  ! keine Krise gefunden');
writeFileSync(join(OUT, 'liste.json'), JSON.stringify(saved, null, 1));
console.log(`fertig in ${((Date.now() - t0) / 60000).toFixed(1)} min → ${OUT}`);
