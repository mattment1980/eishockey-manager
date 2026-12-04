import type { World, Player } from '@ehm/schema';
import { rulesOf } from './leagues.ts';
import { hash01 } from './calendar.ts';
import { DEV } from './config/development.ts';
import { ageOn, overall, toDisplay, talentStars } from './ratings.ts';
import { retrainOptions } from './summerPlans.ts';
import { groupOf } from './positions.ts';
import { playerView } from './scouting.ts';
import { rosterCount } from './market/index.ts';
import { youthOf, signYouth, releaseYouth } from './youth.ts';

/**
 * Combine zum Trainingsauftakt: Leistungsdaten aus den Attributen (plus Tagesform).
 * Vier Stationen – 30-m-Sprint auf dem Eis, Bankdrücken (Wiederholungen mit 80 kg),
 * Pendellauf (Stufe) und Schussgeschwindigkeit bzw. bei Torhütern Reaktionszeit.
 * Ergebnisse werden am Spieler gespeichert (höchstens drei Jahre), damit man den Vergleich zum Vorjahr sieht.
 */

export type CombineEntry = Player['combine'][number];

export interface Discipline {
  key: 'sprint' | 'bench' | 'endurance' | 'shot';
  name: string;
  unit: string;
  /** kleiner ist besser */
  lowerBetter: boolean;
  digits: number;
}

export const DISCIPLINES: Discipline[] = [
  { key: 'sprint', name: '30-m-Sprint', unit: 's', lowerBetter: true, digits: 2 },
  { key: 'bench', name: 'Bankdrücken 80 kg', unit: 'Wdh.', lowerBetter: false, digits: 0 },
  { key: 'endurance', name: 'Pendellauf', unit: 'Stufe', lowerBetter: false, digits: 1 },
  { key: 'shot', name: 'Schusshärte', unit: 'km/h', lowerBetter: false, digits: 0 },
];
/** Für Torhüter ersetzt die Reaktionszeit die Schusshärte */
export const GOALIE_SHOT: Discipline = { key: 'shot', name: 'Reaktionszeit', unit: 'ms', lowerBetter: true, digits: 0 };

export const disciplineFor = (d: Discipline, p: Player): Discipline => (d.key === 'shot' && p.position === 'G' ? GOALIE_SHOT : d);

/** Messwerte eines Spielers (deterministisch aus Attributen und Startwert) */
export function combineResult(p: Player, season: number): CombineEntry {
  // Streuung −0,5 … 0,5: überwiegend fest je Spieler (Veranlagung), nur ein kleiner Teil wechselt je Jahr –
  // so spiegelt die Veränderung zum Vorjahr vor allem die Entwicklung im Sommer (Z-6)
  const r = (k: string) => DEV.COMBINE_STABLE * (hash01(`combine:${p.id}:${k}`) - 0.5) + (1 - DEV.COMBINE_STABLE) * (hash01(`combine:${season}:${p.id}:${k}`) - 0.5);
  const s = p.skater;
  const g = p.goalie;
  const speed = p.position === 'G' && g ? g.agility : (s.skating * 0.65 + s.agility * 0.35);
  const sprint = 4.75 - (speed / 200) * 1.0 + r('sp') * 0.12;
  const bench = Math.max(2, Math.round(4 + (s.strength / 200) * 24 + r('bp') * 4));
  const endurance = Math.round((8 + (s.stamina / 200) * 8 + (s.workRate / 200) * 0.8 + r('en') * 0.8) * 10) / 10;
  const shot = p.position === 'G' && g
    ? Math.round(330 - (g.reflexes / 200) * 130 - (g.concentration / 200) * 20 + r('re') * 18)
    : Math.round(118 + (s.shotPower / 200) * 62 + (s.strength / 200) * 6 + r('sh') * 6);
  return { season, sprint: Math.round(sprint * 100) / 100, bench, endurance, shot };
}

/** Combine für den Kader eines Vereins durchführen (nur einmal je Saison) */
export function runCombine(world: World, clubId: string): World {
  const players = world.players.map((p) => {
    if (p.contract?.clubId !== clubId || p.combine.some((c) => c.season === world.season)) return p;
    return { ...p, combine: [...p.combine, combineResult(p, world.season)].slice(-3) };
  });
  return { ...world, players };
}

export interface CombineRow {
  player: Player;
  now: CombineEntry;
  prev: CombineEntry | null;
}

/** Ergebnisse der aktuellen Saison für einen Verein */
export function combineRows(world: World, clubId: string): CombineRow[] {
  return world.players
    .filter((p) => p.contract?.clubId === clubId)
    .map((p) => {
      const now = p.combine.find((c) => c.season === world.season);
      const prev = [...p.combine].reverse().find((c) => c.season < world.season) ?? null;
      return now ? { player: p, now, prev } : null;
    })
    .filter((x): x is CombineRow => !!x);
}

/** Verbesserung gegenüber dem Vorjahr (positiv = besser) */
export function combineDelta(row: CombineRow, d: Discipline): number | null {
  if (!row.prev) return null;
  const dd = disciplineFor(d, row.player);
  const diff = row.now[d.key] - row.prev[d.key];
  return dd.lowerBetter ? -diff : diff;
}

/** Bestwerte je Disziplin (Torhüter getrennt bei der Schussstation) */
export function combineLeaders(rows: CombineRow[]): { discipline: Discipline; row: CombineRow }[] {
  const out: { discipline: Discipline; row: CombineRow }[] = [];
  for (const d of DISCIPLINES) {
    const pool = rows.filter((r) => (d.key === 'shot' ? r.player.position !== 'G' : true));
    const best = [...pool].sort((a, b) => (d.lowerBetter ? a.now[d.key] - b.now[d.key] : b.now[d.key] - a.now[d.key]))[0];
    if (best) out.push({ discipline: d, row: best });
  }
  const goalies = rows.filter((r) => r.player.position === 'G').sort((a, b) => a.now.shot - b.now.shot);
  if (goalies[0]) out.push({ discipline: GOALIE_SHOT, row: goalies[0] });
  return out;
}

/** Größter Sprung gegenüber dem Vorjahr über alle Disziplinen (Anteil an typischer Spannweite) */
export function combineRiser(rows: CombineRow[]): { row: CombineRow; score: number } | null {
  const span: Record<string, number> = { sprint: 0.3, bench: 6, endurance: 1.5, shot: 10 };
  let best: { row: CombineRow; score: number } | null = null;
  for (const r of rows) {
    if (!r.prev) continue;
    const score = DISCIPLINES.reduce((a, d) => a + (combineDelta(r, d) ?? 0) / (r.player.position === 'G' && d.key === 'shot' ? 25 : span[d.key]), 0);
    if (!best || score > best.score) best = { row: r, score };
  }
  return best && best.score > 0.3 ? best : null;
}

// ---------------------------------------------------------------- Talenteabend

export interface TalentReport {
  player: Player;
  age: number;
  /** Einschätzung des Scouts */
  stars: number;
  potential: string;
  overall: string;
  strengths: string[];
  weaknesses: string[];
  /** Spieler im Kader auf derselben Position (nächste Saison) */
  depth: number;
  /** Bedarf in der Positionsgruppe */
  need: 'hoch' | 'mittel' | 'gering';
  /** Wie viele Spieler der Positionsgruppe er bereits heute übertrifft */
  beats: number;
  work: string;
  quote: string;
  /** Empfehlung des Co-Trainers */
  recommend: boolean;
}

const ATTR_NAME: Record<string, string> = {
  skating: 'Eislaufen', agility: 'Wendigkeit', puckHandling: 'Scheibenführung', passing: 'Passspiel', shotPower: 'Schusskraft',
  shotAccuracy: 'Schussgenauigkeit', faceoffs: 'Bullys', defPositioning: 'Stellungsspiel', stickChecking: 'Stockarbeit',
  bodyChecking: 'Körperspiel', shotBlocking: 'Schüsse blocken', strength: 'Kraft', stamina: 'Ausdauer', hockeyIQ: 'Spielverständnis',
  anticipation: 'Antizipation', composure: 'Nervenstärke', workRate: 'Einsatz',
  reflexes: 'Reflexe', positioning: 'Stellungsspiel', lowShots: 'Flache Schüsse', glove: 'Fanghand', blocker: 'Stockhand',
  reboundControl: 'Abpraller', puckPlaying: 'Scheibenspiel', concentration: 'Konzentration',
};
export const attrName = (k: string) => ATTR_NAME[k] ?? k;

const RELEVANT: Record<'F' | 'D' | 'G', string[]> = {
  F: ['skating', 'agility', 'puckHandling', 'passing', 'shotPower', 'shotAccuracy', 'faceoffs', 'strength', 'hockeyIQ', 'workRate'],
  D: ['skating', 'passing', 'defPositioning', 'stickChecking', 'bodyChecking', 'shotBlocking', 'strength', 'hockeyIQ', 'anticipation', 'shotPower'],
  G: ['reflexes', 'positioning', 'lowShots', 'glove', 'blocker', 'reboundControl', 'puckPlaying', 'agility', 'concentration', 'composure'],
};

const QUOTES: Record<string, string[]> = {
  top: ['„So einen hatten wir lange nicht im Nachwuchs.“', '„Wenn der gesund bleibt, spielt er in drei Jahren in unserer ersten Reihe.“', '„Den dürfen wir nicht gehen lassen.“'],
  good: ['„Solider Junge, braucht Zeit – aber die Anlagen sind da.“', '„Mit einem guten Mentor kann daraus etwas werden.“', '„Kein Wunderkind, aber ein echter Arbeiter.“'],
  weak: ['„Ehrlich gesagt: Für unser Niveau wird es eng.“', '„Netter Kerl, aber mir fehlt die Fantasie für den Profibereich.“', '„Vielleicht eine Liga tiefer eine Chance.“'],
};

/** Scouting-Bericht eines Talents für den Talenteabend */
export function talentReport(world: World, clubId: string, p: Player): TalentReport {
  const age = ageOn(p.birthDate, world.date);
  const v = playerView(world, clubId, p, age);
  const grp = groupOf(p);
  const src = (grp === 'G' ? p.goalie : p.skater) as Record<string, number>;
  const ranked = RELEVANT[grp].filter((k) => src?.[k] != null).sort((a, b) => src[b] - src[a]);
  const strengths = ranked.slice(0, 3).map(attrName);
  const weaknesses = ranked.slice(-2).reverse().map(attrName);
  const mates = world.players.filter((x) => x.id !== p.id && x.contract?.clubId === clubId && (x.contract.untilSeason > world.season || x.nextContract?.clubId === clubId) && groupOf(x) === grp);
  const depth = mates.length;
  const target = grp === 'F' ? 14 : grp === 'D' ? 9 : 3;
  const young = mates.filter((x) => ageOn(x.birthDate, world.date) <= 21).length;
  const need: TalentReport['need'] = depth < target - 1 || young === 0 ? 'hoch' : depth <= target ? 'mittel' : 'gering';
  const ov = overall(p);
  const beats = mates.filter((x) => overall(x) < ov).length;
  const prof = p.hidden.professionalism;
  const work = prof >= 140 ? 'vorbildlich – ist als Erster auf dem Eis' : prof >= 100 ? 'ordentlich' : 'lässig – muss man antreiben';
  void v;
  // Der Nachwuchsleiter kennt seine Talente gut: Einschätzung mit kleiner Unschärfe
  const err = (k: string, w: number) => (hash01(`talent:${p.id}:${k}`) - 0.5) * w;
  const stars = Math.max(0.5, Math.min(5, Math.round(talentStars(p.hidden.potential + err('pot', 16)) * 2) / 2));
  const tier = stars >= 3.5 ? 'top' : stars >= 2.5 ? 'good' : 'weak';
  const quote = QUOTES[tier][Math.floor(hash01(`talent:${p.id}`) * QUOTES[tier].length)];
  const recommend = tier === 'top' || (tier === 'good' && need !== 'gering');
  const ceiling = toDisplay(p.hidden.potential + err('pot', 16));
  const potential = ceiling >= 14 ? 'kann ein Leistungsträger werden' : ceiling >= 12 ? 'kann Stammspieler werden' : ceiling >= 10 ? 'Potenzial zum Ergänzungsspieler' : 'für die Liga wohl zu schwach';
  const est = toDisplay(ov + err('ovr', 10));
  return { player: p, age, stars, potential, overall: `${Math.max(1, est - 1)}–${Math.min(20, est + 1)}`, strengths, weaknesses, depth, need, beats, work, quote, recommend };
}

/** Kurztext, wenn ein Talent auf eine andere Position umgeschult werden könnte */
export const retrainHint = (p: Player) => retrainOptions(p).map((o) => o.to).join(', ');

/** Platz im Kader für die nächste Saison */
export const freeRosterSpots = (world: World, clubId: string) => rulesOf(world, clubId).maxRoster - rosterCount(world, clubId, world.season + 1);

/** Co-Trainer entscheidet den Jahrgang: Empfohlene bekommen (wenn Platz ist) einen Fördervertrag, der Rest wird freigegeben */
export function coachYouth(world: World, clubId: string): World {
  let w = world;
  const reports = youthOf(w, clubId).map((p) => talentReport(w, clubId, p)).sort((a, b) => b.stars - a.stars);
  // Ohne Empfehlung behält der Co-Trainer wenigstens den Besten, wenn auf seiner Position Bedarf ist
  const keepBest = !reports.some((r) => r.recommend) && reports[0] && reports[0].stars >= 2 && reports[0].need === 'hoch' ? reports[0].player.id : null;
  for (const r of reports) {
    if (r.recommend || r.player.id === keepBest) {
      const res = signYouth(w, r.player.id);
      w = res.error ? releaseYouth(w, r.player.id) : res.world;
    } else w = releaseYouth(w, r.player.id);
  }
  return w;
}
