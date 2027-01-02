/**
 * Neue Ausländer im Sommer (T-14 Schicht 7, Paket A2, Konzept `docs/t14-daten/schicht7/konzept-paket-a2.md`): Jede Liga bekommt Spitze, Stammspieler
 * und Breite für die Plätze, die spielen dürfen und noch offen sind. Sie kommen im Mai, direkt vor dem Kaderplan; am 1. August rechnet dieselbe Regel nach.
 * Dazu kommen im Mai wenige Superstars. Werte: `leagueSystem.ts` IMPORT_CURVE, `core/config/talents.ts` STAR.
 */
import type { Player, Position, World } from '@ehm/schema';
import { CONFIG, Rng, ageOn, dealSignal, nextLeagueOf, nextSeasonContract, niveauOf, overall, rulesOfLeague, talentsOn } from '@ehm/core';
import { IMPORT_CURVE, IMPORT_LAST_AGE } from './leagueSystem.ts';
import { WorldGenerator, namesInUse } from './generator.ts';
import { IMPORT_ORIGINS } from './names.ts';

const isImport = (p: Player) => !p.nationalities.includes('DE');
const POSITIONS: [Position, number][] = [['C', 3], ['LW', 3], ['RW', 3], ['LD', 3], ['RD', 3], ['G', 1.5]];

/** Stand, gegen den gerechnet wird: Verein jedes Spielers und Liga jedes Vereins in der neuen Saison (`year` = ihr Startjahr) */
export interface CurveState { players: Player[]; year: number; clubOf: (p: Player) => string | undefined; leagueOf: (clubId: string) => string | undefined }
/** So viele fehlen: Stärke intern von–bis, Alter */
export interface Missing { level: number; part: number; n: number; from: number; to: number; age: [number, number] }

/** Zahl ganzer Spieler je Teil, Summe bleibt gleich */
function split(total: number, shares: number[]): number[] {
  let sum = 0, done = 0;
  return shares.map((s) => { sum += s; const n = Math.round(total * sum) - done; done += n; return n; });
}

/**
 * Fehlende Ausländer je Liga und Teil der Kurve: offene Plätze nach Anteilen, minus freie Ausländer. Jeder freie zählt genau einmal, bei der höchsten
 * Liga, die in seinem Teil noch Bedarf hat; ab `IMPORT_LAST_AGE` gar nicht, weil er ohne Vertrag sicher aufhört. Zahlen die Vereine für Ausländer dieser
 * Stärke unter dem Basispreis, kommen weniger.
 */
export function missingImports(world: World, s: CurveState): Missing[] {
  const levelOf = (id: string) => world.leagues.find((l) => l.id === id);
  const need = Object.entries(IMPORT_CURVE).flatMap(([lv, curve]) => {
    const level = Number(lv), avg = niveauOf(world, level)?.avg;
    if (avg === undefined) return [];
    const count = new Map<string, number>();
    for (const p of s.players) { const c = isImport(p) ? s.clubOf(p) : undefined; if (c) count.set(c, (count.get(c) ?? 0) + 1); }
    const open = world.clubs.filter((c) => c.matchplan).reduce((t, c) => {
      const league = levelOf(s.leagueOf(c.id) ?? '');
      return league?.playable && league.level === level ? t + Math.max(0, rulesOfLeague(world, league.id).importSlotsGame - (count.get(c.id) ?? 0)) : t;
    }, 0);
    const ns = split(open, curve.parts.map((x) => x.share));
    return curve.parts.map((x, part): Missing => ({ level, part, n: ns[part], from: avg + x.from, to: avg + x.to, age: curve.age }));
  });
  const free = s.players.filter((p) => isImport(p) && !p.youth && !p.arrival?.star && !s.clubOf(p) && ageOn(p.birthDate, `${s.year}-08-01`) < IMPORT_LAST_AGE).map(overall).sort((a, b) => b - a);
  for (const q of free) {
    // Stärker als die Spitze einer Liga zählt dort zur Spitze
    const hit = need.find((m) => m.n > 0 && q >= m.from && (q < m.to || m.part === 0));
    if (hit) hit.n--;
  }
  return need.map((m) => {
    const pay = dealSignal(world, (m.from + m.to) / 20, (fam) => fam.split(':')[1] === 'a');
    return { ...m, n: Math.round(m.n * Math.max(0, Math.min(1, 1 + pay / (1 - CONFIG.BASE_PRICE.FLOOR)))) };
  });
}

/** Spieler mit Gesamtstärke zwischen `from` und `to`: einmal erzeugen, Abweichung ausgleichen, mit demselben Startwert neu erzeugen */
function makePlayer(world: World, year: number, key: string, names: Set<string>, rng: Rng, o: { from: number; to: number; age: [number, number] }): Player {
  const target = rng.float(o.from, o.to), position = rng.weighted(POSITIONS.map((x) => x[0]), POSITIONS.map((x) => x[1]));
  const nationality = rng.weighted(IMPORT_ORIGINS.map((x) => x[0]), IMPORT_ORIGINS.map((x) => x[1])), age = rng.int(o.age[0], o.age[1]), seed = rng.int(1, 2 ** 31 - 1);
  const make = (quality: number) => new WorldGenerator({ seed, season: year, idPrefix: `${key}-`, takenNames: names }).generatePlayer({ position, quality, age, nationality, clubId: null });
  let quality = target, p = make(quality);
  for (let i = 0; i < 2 && Math.abs(overall(p) - target) > 1; i++) { quality += target - overall(p); p = make(quality); }
  names.add(`${p.firstName} ${p.lastName}`);
  return p;
}

/** Neue Ausländer nach der Kurve; `pass` hält die Kennungen der beiden Zeitpunkte auseinander */
export function curveImports(world: World, s: CurveState, pass: 'mai' | 'august'): Player[] {
  const rng = new Rng(`${world.seed}:auslaender:${s.year}:${pass}`), names = new Set(namesInUse(world));
  let i = 0;
  return missingImports(world, s).flatMap((m) => Array.from({ length: m.n }, () => ({ ...makePlayer(world, s.year, `i${s.year}${pass[0]}${i++}`, names, rng, m), arrival: { season: s.year } })));
}

/** Nach der Saisonbilanz, vor dem Kaderplan: die Ausländer der neuen Saison und die Superstars kommen auf den Markt */
export function summerImports(world: World): World {
  if (world.leagues.filter((l) => l.playable).length < 2) return world;
  const year = world.season + 1;
  let w = world;
  if (talentsOn('CURVE')) {
    const fresh = curveImports(w, { players: w.players, year, clubOf: (p) => nextSeasonContract(w, p)?.clubId, leagueOf: (id) => nextLeagueOf(w, id).id }, 'mai');
    w = { ...w, players: [...w.players, ...fresh] };
  }
  const avg = niveauOf(w, 1)?.avg, { OVER, AGE } = CONFIG.STAR;
  if (talentsOn('STARS') && avg !== undefined) {
    const rng = new Rng(`${world.seed}:superstars:${year}`), names = new Set(namesInUse(w));
    const stars = Array.from({ length: CONFIG.STAR.COUNT * w.leagues.filter((l) => l.playable && l.level === 1).length }, (_, i): Player => ({
      ...makePlayer(w, year, `k${year}-${i}`, names, rng, { from: avg + OVER[0], to: avg + OVER[1], age: [AGE[0], AGE[1]] }), arrival: { season: year, star: true },
    }));
    w = { ...w, players: [...w.players, ...stars], market: { ...w.market, asking: { ...w.market.asking, ...Object.fromEntries(stars.map((p) => [p.id, 1 + CONFIG.STAR.ENTRY])) } } };
  }
  return w;
}
