/**
 * Personalnot (S-16): zu wenige einsatzfähige Spieler für ein Spiel.
 * 1. Drei Sturmreihen statt vier – die gesunden Spieler der 4. Reihe füllen die Lücken (4. Reihe bekommt keine Eiszeit).
 * 2. Reicht das nicht, füllt der Nachwuchs: Manager-Vereine nehmen die besten passenden U20-Spieler des eigenen Nachwuchses (S-27,
 *    echte Spieler mit Statistik, ohne Kader- und Ausländerregeln); danach – und bei KI-Vereinen immer – Platzhalter je Spiel
 *    (Stärke nach Nachwuchs-Investition), nie im Kader, ohne Saisonstatistik, Sterne, Verletzungen.
 */
import type { Club, Fixture, Matchplan, Player, Position } from '@ehm/schema';
import { GOALIE_ATTRIBUTES, SKATER_ATTRIBUTES } from '@ehm/schema';
import { hash01 } from './calendar.ts';
import { isAvailable } from './injuries.ts';
import { SHORTAGE } from './config/season.ts';

export const TEMP_PREFIX = 'nw:';
/** Nachwuchs-Platzhalter eines einzelnen Spiels (nicht in `world.players`) */
export const isTemp = (id: string) => id.startsWith(TEMP_PREFIX);

const FIRST = ['Lukas', 'Jonas', 'Leon', 'Felix', 'Max', 'Paul', 'Tim', 'Noah', 'Elias', 'Ben', 'Moritz', 'Jakob'];
const LAST = ['Huber', 'Bauer', 'Wagner', 'Maier', 'Schmid', 'Fischer', 'Weber', 'Hofmann', 'Brandl', 'Seidl', 'Lechner', 'Kraus'];
const F_POS: Position[] = ['LW', 'C', 'RW'];
const D_POS: Position[] = ['LD', 'RD'];

export interface Shortage {
  plan: Matchplan;
  temps: Player[];
  /** mit drei Sturmreihen */
  threeLines: boolean;
}

/** Platzhalter bauen: Werte gleichmäßig auf die Zielstärke, neutral in Form und Moral, ohne Eigenschaften */
function makeTemp(template: Player, club: Club, fixture: Fixture, k: number, pos: Position, birthYear: number): Player {
  const key = `${TEMP_PREFIX}${fixture.id}:${club.id}:${k}`;
  const [lo, hi] = SHORTAGE.TEMP_STRENGTH[club.investments?.youth ?? 'normal'];
  const v = Math.round((lo + hash01(`${key}:st`) * (hi - lo)) * 10);
  const flat = <K extends string>(keys: readonly K[], x: number) => Object.fromEntries(keys.map((a) => [a, x])) as Record<K, number>;
  const g = pos === 'G';
  return {
    ...template,
    id: key,
    // eigenes Gesicht statt dem der Vorlage (über die Platzhalter-ID)
    face: undefined,
    firstName: FIRST[Math.floor(hash01(`${key}:f`) * FIRST.length)],
    lastName: LAST[Math.floor(hash01(`${key}:l`) * LAST.length)],
    birthDate: `${birthYear}-06-01`,
    position: pos,
    skater: flat(SKATER_ATTRIBUTES, g ? 30 : v),
    goalie: g ? flat(GOALIE_ATTRIBUTES, v) : template.goalie,
    hidden: { potential: 50, consistency: 50, injuryProneness: 50, professionalism: 50, adaptability: 50, malleability: 50 },
    condition: { fitness: 100, form: 50, morale: 55 },
    traits: [],
    contract: template.contract ? { ...template.contract, clubId: club.id, promises: [] } : null,
    nextContract: null,
    youthClub: club.id,
    career: [], injury: null, injuries: [], suspended: 0, retrain: null, combine: [],
  };
}

/**
 * Aufstellung für ein Spiel bei Personalnot. `plan` ist bereits durch `coverPlan` gelaufen (freie Spieler eingesetzt);
 * `pool` = alle Spieler mit Vertrag (für Vorlagen). Ohne Ausfall bleibt alles unverändert.
 */
export function applyShortage(plan: Matchplan, roster: Player[], club: Club, fixture: Fixture, template?: Player, youth: Player[] = []): Shortage {
  const byId = new Map(roster.map((p) => [p.id, p]));
  const ok = (id: string) => { const p = byId.get(id); return !!p && isAvailable(p, fixture.date); };
  const next: Matchplan = structuredClone(plan);
  const holesF = next.forwardLines.some((l) => l.some((id) => !ok(id)));
  const holesD = next.defensePairs.some((l) => l.some((id) => !ok(id)));
  const holesG = next.goalies.some((id) => !ok(id));
  if (!holesF && !holesD && !holesG) return { plan, temps: [], threeLines: false };

  let threeLines = false;
  if (holesF || holesD) {
    // 1. Drei Sturmreihen: gesunde Spieler der 4. Reihe springen ein, die 4. Reihe bekommt keine Eiszeit
    threeLines = true;
    const pool = next.forwardLines[3].filter(ok);
    const fill = (arr: string[]) => arr.map((id) => (ok(id) ? id : pool.shift() ?? id));
    next.forwardLines = next.forwardLines.map((l, i) => (i < 3 ? fill(l) : l)) as Matchplan['forwardLines'];
    next.defensePairs = next.defensePairs.map((l) => fill(l)) as Matchplan['defensePairs'];
    const s = next.forwardShares.slice(0, 3);
    const sum = s.reduce((t, x) => t + x, 0) || 1;
    next.forwardShares = [...s.map((x) => x / sum), 0];
  }
  // 2. Nachwuchs füllt, was dann noch fehlt
  const temps: Player[] = [];
  const base = template ?? roster[0];
  const gTemplate = roster.find((p) => p.position === 'G') ?? template ?? base;
  const birthYear = Number(fixture.date.slice(0, 4)) - 18;
  const group = (p: Position) => (p === 'G' ? 'G' : p === 'LD' || p === 'RD' ? 'D' : 'F');
  const usedYouth = new Set<string>();
  const temp = (pos: Position) => {
    // S-27: zuerst echte U20-Spieler des eigenen Nachwuchses (bester passender)
    const y = youth.find((p) => !usedYouth.has(p.id) && group(p.position) === group(pos));
    if (y) { usedYouth.add(y.id); temps.push(y); return y.id; }
    const t = makeTemp(pos === 'G' ? gTemplate : base, club, fixture, temps.length, pos, birthYear);
    temps.push(t);
    return t.id;
  };
  next.forwardLines = next.forwardLines.map((l, i) => (i < 3 || !threeLines ? l.map((id, k) => (ok(id) ? id : temp(F_POS[k]))) : l)) as Matchplan['forwardLines'];
  next.defensePairs = next.defensePairs.map((l) => l.map((id, k) => (ok(id) ? id : temp(D_POS[k])))) as Matchplan['defensePairs'];
  next.goalies = next.goalies.map((id) => (ok(id) ? id : temp('G'))) as Matchplan['goalies'];
  // 4. Reihe ohne Eiszeit: mit der 1. Reihe belegen, damit keine kranken Spieler im Aufgebot stehen
  if (threeLines) next.forwardLines[3] = [...next.forwardLines[0]];
  // Starttorhüter: ein gesunder eigener Torhüter vor dem Platzhalter
  if (isTemp(next.goalies[0]) && !isTemp(next.goalies[1])) next.goalies = [next.goalies[1], next.goalies[0]];
  return { plan: next, temps, threeLines };
}
