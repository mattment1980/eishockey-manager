/**
 * Ligensystem (V1.0, Entscheidungen Matthias 29.11.2026): mehrere Ligen je Land mit Stufe (1 = höchste),
 * zweigleisige Stufen (Oberliga Nord/Süd) als ein Wettbewerb mit Staffeln. Hilfen, um für einen Verein
 * Liga, Wettbewerb und Regeln zu finden – überall statt fester „einer Liga“ verwenden.
 */
import { INPUT_MSG, type Refused, refuseInput } from './input.ts';
import { clubOf, contractedTo } from './update.ts';
import type { Club, Competition, Contract, Fixture, League, Player, World } from '@ehm/schema';
import { summerOf, setSummer } from './summerState.ts';
import { humanClub } from './managers.ts';
import { YOUNG } from '../config/young.ts';
import { CLIMB, LEAVE } from '../config/talents.ts';
import { talentsOn } from './niveau.ts';
import type { YoungSlots } from './u23.ts';

/** `young` (K-18): Pflichtplätze für deutsche U23/U21-Feldspieler; fehlt = keine Regel (Liga 3) */
export interface Rules { maxRoster: number; importSlotsRoster: number; importSlotsGame: number; gameRoster: number; young?: YoungSlots }

export const leagueById = (world: World, leagueId: string): League | undefined => world.leagues.find((l) => l.id === leagueId);

/** Liga eines Vereins */
export function leagueOfClub(world: World, clubId: string): League {
  const c = clubOf(world, clubId);
  const l = c ? leagueById(world, c.leagueId) : undefined;
  return l ?? world.leagues[0];
}

/** Ligastufe eines Vereins (1 = höchste) */
export const levelOfClub = (world: World, clubId: string) => leagueOfClub(world, clubId).level;
/** Ligaebene, auf der der Verein in einer abgeschlossenen Saison gespielt hat; null = nicht im Archiv (neuer Verein, neue Welt) */
export function playedLevel(world: World, clubId: string, season: number): number | null {
  const a = world.archive.find((x) => x.season === season && x.table.some((r) => r.clubId === clubId));
  return a ? leagueById(world, a.leagueId)?.level ?? null : null;
}

/** Ligen nach Stufe sortiert (bei Staffeln Nord vor Süd) */
export const leaguesByLevel = (world: World): League[] =>
  [...world.leagues].sort((a, b) => a.level - b.level || (a.region === 'north' ? 0 : 1) - (b.region === 'north' ? 0 : 1));

/** Ligen einer Stufe (eine oder zwei Staffeln) */
export const leaguesOfLevel = (world: World, level: number): League[] => leaguesByLevel(world).filter((l) => l.level === level);

/** Alle Ligastufen, aufsteigend */
export const levels = (world: World): number[] => [...new Set(world.leagues.map((l) => l.level))].sort((a, b) => a - b);

/** Staffeln eines Wettbewerbs */
export const groupsOf = (comp: Competition): string[] => (comp.groups.length ? comp.groups : [comp.leagueId]);

/** Name einer Playoff-Runde nach der Zahl der Teilnehmer */
export const ROUND_NAMES: Record<number, string> = { 16: 'Achtelfinale', 8: 'Viertelfinale', 4: 'Halbfinale', 2: 'Finale' };

/**
 * Name eines Saisonziels, einzige Quelle für alle Texte (B-37). Die Ziele zählen gespielte Playoff-Runden (E4.11): erste, zweite und dritte
 * Runde. In Liga 3 mit zwei Staffeln beginnt der Playoff-Baum mit dem Achtelfinale, die Ziele heißen dort deshalb eine Runde früher.
 */
export function goalName(world: World, clubId: string, goal: Club['seasonGoal'] | undefined = clubOf(world, clubId)?.seasonGoal): string {
  if (!goal) return '–';
  if (goal === 'survival') return 'Klassenerhalt';
  if (goal === 'prePlayoffs') return 'Pre-Playoffs';
  const f = leagueOfClub(world, clubId).format, comp = compOf(world, clubId);
  const size = (r: [number, number] | null | undefined) => (r ? r[1] - r[0] + 1 : 0);
  const teams = (size(f.directPlayoffs) + size(f.prePlayoffs) / 2) * (comp ? groupsOf(comp).length : 1);
  return ROUND_NAMES[teams / { quarterfinal: 1, semifinal: 2, title: 4 }[goal]] ?? 'Playoffs';
}

/** Wettbewerb, in dem ein Verein spielt */
export function compOf(world: World, clubId: string): Competition | null {
  const c = clubOf(world, clubId);
  if (!c) return null;
  return world.competitions.find((comp) => groupsOf(comp).includes(c.leagueId)) ?? null;
}

/** Wettbewerb einer Liga */
export const compOfLeague = (world: World, leagueId: string): Competition | null =>
  world.competitions.find((comp) => groupsOf(comp).includes(leagueId)) ?? null;

/** Wettbewerb des Managers (sonst der erste) – für Kopfzeile, Kalender, Ansichten */
export function humanComp(world: World): Competition | null {
  const h = humanClub(world);
  return (h && compOf(world, h.id)) ?? world.competitions[0] ?? null;
}

/** Wettbewerb im Wettbewerbsfeld ersetzen (über die Hauptliga) */
export function setComp(world: World, comp: Competition): World {
  if (world.competitions.includes(comp)) return world;
  return { ...world, competitions: world.competitions.map((c) => (c.leagueId === comp.leagueId ? comp : c)) };
}

/** Spiele eines Vereins in seinem Wettbewerb */
const clubFixturesCache = new WeakMap<Fixture[], Map<string, Fixture[]>>();
const NO_FIXTURES: Fixture[] = [];
/**
 * Zwischenspeicher je Spielliste (die Liste eines Wettbewerbs wird nie an Ort und Stelle geändert).
 * Das Ergebnis ist geteilt – nur lesen (filtern, suchen), nicht sortieren oder ändern.
 */
export const fixturesOfClub = (world: World, clubId: string): Fixture[] => {
  const fixtures = compOf(world, clubId)?.fixtures;
  if (!fixtures) return NO_FIXTURES;
  let m = clubFixturesCache.get(fixtures);
  if (!m) {
    m = new Map();
    for (const f of fixtures) for (const id of f.home === f.away ? [f.home] : [f.home, f.away]) { const l = m.get(id); if (l) l.push(f); else m.set(id, [f]); }
    clubFixturesCache.set(fixtures, m);
  }
  return m.get(clubId) ?? NO_FIXTURES;
};

/** Regeln (Kader, Ausländer) für einen Verein bzw. eine Liga */
export function rulesOfLeague(world: World, leagueId: string): Rules {
  const l = leagueById(world, leagueId);
  const country = world.countries.find((c) => c.id === l?.countryId) ?? world.countries[0];
  const rules: Rules = { ...country.rules, ...(l?.rules ?? {}) };
  // Pflichtplätze der Ligaebene (`SLOTS`; eine Liga kann eigene Zahlen tragen) (K-18)
  if (!rules.young && l && YOUNG.SLOTS[l.level]) rules.young = YOUNG.SLOTS[l.level];
  return rules;
}
export const rulesOf = (world: World, clubId: string): Rules => rulesOfLeague(world, leagueOfClub(world, clubId).id);

/**
 * Heimatnation eines Vereins (Ländercode, z. B. 'DE') – maßgeblich für Ausländerlizenzen, Landsleute, Markt.
 * Aus dem Land seiner Liga; Rückfall 'DE'. Neue Stellen nutzen diesen Helfer statt eines festen 'DE'
 * (Leitplanke `CLAUDE.md`); die vorhandenen werden beim Paket „Ligen anderer Länder“ umgestellt.
 */
/** Importspieler: ohne Pass des Landes (Nationalität `countryCode`, z. B. `homeNation(world, clubId)`) */
export const isImport = (p: Player, countryCode: string) => !p.nationalities.includes(countryCode);

export function homeNation(world: World, clubId?: string | null): string {
  const l = clubId ? leagueOfClub(world, clubId) : undefined;
  return world.countries.find((c) => c.id === l?.countryId)?.code ?? 'DE';
}

/** Saison läuft noch in irgendeinem Wettbewerb */
export const seasonRunning = (world: World) => world.competitions.some((c) => !c.finished);

/** Platz eines Vereins nach der Hauptrunde (in seiner Staffel), sonst null */
export function finalPlaceOf(world: World, clubId: string): number | null {
  const comp = compOf(world, clubId);
  if (!comp?.finalStandings) return null;
  const c = clubOf(world, clubId)!;
  const list = comp.groupStandings?.[c.leagueId] ?? comp.finalStandings;
  const i = list.indexOf(clubId);
  return i >= 0 ? i + 1 : null;
}

/** Kurzname einer Liga für Listen */
export const leagueShort = (l: League) => l.shortName || l.name;

const sportDown = (comp: Competition): string[] => (comp.down.length ? comp.down : comp.relegated ? [comp.relegated] : []);

/**
 * Sportliche Absteiger, die drinbleiben, weil aus der Liga darunter niemand eine Aufstiegslizenz bekam (E4.16): je Wettbewerb ohne
 * Aufsteiger einer aus der Liga darüber. Steht erst fest, wenn der Wettbewerb darunter entschieden ist.
 */
function sparedClubs(world: World): Set<string> {
  const out = new Set<string>();
  for (const comp of world.competitions) {
    if (!comp.finished || comp.promoted !== '') continue;
    const champ = clubOf(world, comp.champion);
    const above = champ && leagueFor(world, (leagueById(world, comp.leagueId)?.level ?? 0) - 1, champ.region);
    const upper = above && compOfLeague(world, above.id);
    const id = upper && sportDown(upper).find((x) => clubOf(world, x)?.leagueId === above.id && !out.has(x));
    if (id) out.add(id);
  }
  return out;
}

/** Absteiger aller Wettbewerbe der laufenden Saison (ohne Vereine, die mangels Aufsteiger drinbleiben) */
export function relegatedClubs(world: World): string[] {
  const spared = sparedClubs(world);
  return [...new Set(world.competitions.flatMap(sportDown))].filter((id) => !spared.has(id));
}

/** Steigt der Verein nach dieser Saison ab? Einzige Quelle für Anzeige, Vorstand und Sponsoren (B-36) */
export const isRelegated = (world: World, clubId: string): boolean => relegatedClubs(world).includes(clubId);

/** Saison abgerechnet (Sommerpause bis zum 31.07.): Prämien und alle Monate bis Ende Juli sind schon gebucht, für die laufende Saison kommt nichts mehr */
export const seasonClosed = (world: World): boolean => !!world.offseason && world.competitions.every((c) => c.finished);

/** Regeln, die für einen Verein in einer Saison gelten (nächste Saison: Liga nach Auf-/Abstieg, sobald feststehend) */
export function rulesOfFor(world: World, clubId: string, season: number): Rules {
  return season > world.season ? rulesOfLeague(world, nextLeagueOf(world, clubId).id) : rulesOf(world, clubId);
}

// ---------------------------------------------------------------- Auf- und Abstieg

export interface LeagueMove { clubId: string; from: string; to: string; kind: 'up' | 'down' }

/** Liga für eine Stufe und Region (bei Staffeln die passende, sonst die einzige) */
export function leagueFor(world: World, level: number, region: Club['region']): League | undefined {
  const ls = leaguesOfLevel(world, level);
  return ls.find((l) => l.region === region) ?? ls.find((l) => !l.region) ?? ls[0];
}

/**
 * Sportlicher Auf- und Abstieg nach der Saison (ohne Lizenzverfahren, Entscheidung Matthias):
 * Meister einer Stufe steigt eine Stufe auf, Absteiger (`down`) eine Stufe ab; zweigleisig nach Region.
 * Aus der untersten gespielten Stufe geht es in die Regionalliga (kein Spielbetrieb).
 */
export function leagueMoves(world: World): LeagueMove[] {
  const moves: LeagueMove[] = [];
  // Kein Verein mit Lizenz: der sportliche Absteiger der Liga darüber bleibt (Klassenerhalt)
  const spared = sparedClubs(world);
  for (const comp of world.competitions) {
    if (!comp.finished) continue;
    const level = leagueById(world, comp.leagueId)?.level ?? 0;
    // Aufstiegslizenz (S-18): geprüfter Aufsteiger, sonst der Meister; '' = niemand erhält eine Lizenz
    const up = comp.promoted === null ? comp.champion : comp.promoted || null;
    if (up && level > 1) {
      const c = clubOf(world, up);
      const to = c && leagueFor(world, level - 1, c.region);
      if (c && to && to.playable) moves.push({ clubId: up, from: c.leagueId, to: to.id, kind: 'up' });
    }
    for (const id of sportDown(comp)) {
      if (spared.has(id)) continue;
      const c = clubOf(world, id);
      const to = c && leagueFor(world, level + 1, c.region);
      if (c && to) moves.push({ clubId: id, from: c.leagueId, to: to.id, kind: 'down' });
    }
  }
  return moves;
}

/** Liga eines Vereins in der nächsten Saison (nach Auf-/Abstieg, sobald die Saison entschieden ist) */
export function nextLeagueOf(world: World, clubId: string): League {
  const m = movesOf(world).get(clubId);
  return (m && leagueById(world, m.to)) || leagueOfClub(world, clubId);
}

// ---------------------------------------------------------------- Verträge nach Auf- und Abstieg

/**
 * Was wird aus einem Vertrag, wenn der Verein die Ligastufe wechselt? Einzige Stelle für diese Regel (Saisonwechsel, Planung, Markt, Oberfläche):
 * Regionalliga = alle Verträge enden · Abstiegsklausel = endet bei Abstieg · Ligavertrag = endet außerhalb seiner Ligastufe · sonst Gehalt laut Klausel.
 * Stand der Wechsel am Ende von `season` bei der Unterschrift schon fest (`moveKnown`), ist er für die neue Liga geschlossen: Dieser Wechsel löst weder Abstiegsklausel noch
 * Gehaltsklausel aus. Ein Ligavertrag, der ausdrücklich nur für die alte Liga gilt, endet trotzdem (L58)
 */
export function contractAfterMove<T extends Contract>(c: T, from0: number, to: number, playable: boolean, season: number): { ends: 'regional' | 'relegation' | 'league' } | { ends: null; contract: T } {
  if (!playable) return { ends: 'regional' };
  const from = c.moveKnown === season ? to : from0;
  if (to > from && c.clauses.relegation) return { ends: 'relegation' };
  if (c.clauses.league !== null && c.clauses.league !== to) return { ends: 'league' };
  const k = to < from ? 1 + c.clauses.promotionRaise : to > from ? 1 - c.clauses.relegationCut : 1;
  return { ends: null, contract: k === 1 ? c : { ...c, salary: Math.round((c.salary * k) / 500) * 500 } };
}

const movesCache = new WeakMap<Competition[], WeakMap<Club[], Map<string, LeagueMove>>>();
/** Feststehende Auf- und Absteiger nach Verein (leer, solange keine Liga entschieden ist) */
function movesOf(world: World): Map<string, LeagueMove> {
  let a = movesCache.get(world.competitions);
  if (!a) movesCache.set(world.competitions, (a = new WeakMap()));
  let m = a.get(world.clubs);
  if (!m) a.set(world.clubs, (m = new Map(leagueMoves(world).map((x) => [x.clubId, x]))));
  return m;
}

/** Vertrag, wie er in der kommenden Saison gilt: Klauseln wirken, sobald Auf- oder Abstieg feststeht; null = er gilt dann nicht mehr */
function inNextLeague<T extends Contract>(world: World, c: T): T | null {
  const m = movesOf(world).get(c.clubId);
  if (!m) return c;
  const to = leagueById(world, m.to);
  const r = contractAfterMove(c, leagueById(world, m.from)?.level ?? 9, to?.level ?? 9, !!to?.playable, world.season);
  return r.ends ? null : r.contract;
}

/** Jugendspieler im ersten Jahr seines Fördervertrags (A-100) */
export const firstYearYouth = (world: Pick<World, 'season'>, p: Player): boolean => p.contract?.youth === world.season;

/** Am 1. August der neuen Saison so alt, dass er sicher aufhört */
const lastSeason = (world: World, p: Player): boolean => p.birthDate <= `${world.season + 1 - LEAVE.LAST_AGE}-08-01`;

/** Verlässt er nach dieser Saison das Spiel, auch mit Vertrag? Angekündigt (`market/farewell.ts`) oder zu alt für eine weitere Saison (B-72) */
export const leavesAfter = (world: World, p: Player): boolean => talentsOn('LEAVE') && !p.youth && (p.leaving?.season === world.season || lastSeason(world, p));

/** Läuft der heutige Vertrag mit dieser Saison aus – nach Laufzeit oder weil eine Klausel nach dem Abstieg greift? */
export const endsWithSeason = (world: World, p: Player): boolean => !!p.contract && (p.contract.untilSeason <= world.season || !inNextLeague(world, p.contract));

/** Vertrag nach dem Ende eines Gehaltsverzichts: Er gilt nur bis Saisonende, danach das volle Gehalt. Eine Regel für Saisonwechsel und Planung */
export function waiverEnded(c: Contract): Contract {
  if (!c.waiver) return c;
  const { waiver, ...rest } = c;
  return { ...rest, salary: rest.salary + waiver.amount };
}

/** Vertrag des Spielers für die kommende Saison: unterschriebener neuer, sonst der weiterlaufende zum vollen Gehalt; null auch, wenn er dann nicht mehr spielt */
export function nextSeasonContract(world: World, p: Player): Contract | null {
  if (leavesAfter(world, p)) return null;
  if (p.nextContract) return inNextLeague(world, p.nextContract);
  return p.contract && p.contract.untilSeason > world.season ? inNextLeague(world, waiverEnded(p.contract)) : null;
}

/** Aufstiegsoption offen: für die neue Saison unterschrieben, aber noch frei für einen höheren Verein (Schicht 7) */
export const optionOpen = (world: World, p: Player): boolean => !!p.nextContract?.option && world.date <= `${world.season + 1}-${CLIMB.OPTION_UNTIL}`;

/** Steht fest, wo er nächste Saison spielt? */
export const settledNext = (world: World, p: Player): boolean => !!p.nextContract && !optionOpen(world, p);

/** Darf dieser Verein ihn über die Aufstiegsoption holen? Verglichen werden beide Vereine in der neuen Saison */
export const optionFor = (world: World, p: Player, clubId: string): boolean => optionOpen(world, p) && nextLeagueOf(world, clubId).level < nextLeagueOf(world, p.nextContract!.clubId).level;

/** Kennung der feststehenden Auf- und Abstiege für Zwischenspeicher, die an der Spielerliste hängen: Mit der Entscheidung verfallen Verträge, ohne dass sich ein Spieler ändert */
export const movesKey = (world: World): string => [...movesOf(world).values()].map((m) => `${m.clubId}>${m.to}`).join();

/** Spieler eines Vereins; für die kommende Saison nur, wessen Vertrag dann gilt (verfallene Vorverträge eines Absteigers zählen nicht, L28) */
export function rosterCount(world: World, clubId: string, forSeason: number, pred: (p: Player) => boolean = () => true): number {
  return world.players.filter((p) => pred(p) && !p.youth?.upUntil && (
    forSeason === world.season
      ? contractedTo(p, clubId) && !p.loan // K-18 Stufe 2: Förderspieler zählen beim Stammverein nicht auf die Kadergrenze
      : nextSeasonContract(world, p)?.clubId === clubId
  )).length;
}

// ---------------------------------------------------------------- Ausländerlizenzen beim Ligawechsel

/**
 * Ausländer im Kader der neuen Saison gegenüber den Lizenzen der neuen Liga (nach Auf-/Abstieg).
 * Über dem Limit wählt der Manager in der Kaderplanung, wer geht; sonst gehen beim Saisonwechsel die schwächsten.
 */
export function importSurplus(world: World, clubId: string): { limit: number; imports: string[]; surplus: number; league: League } {
  const league = nextLeagueOf(world, clubId);
  const limit = rulesOfLeague(world, league.id).importSlotsRoster;
  const imports = world.players
    .filter((p) => !p.nationalities.includes('DE'))
    .filter((p) => nextSeasonContract(world, p)?.clubId === clubId)
    .map((p) => p.id);
  return { limit, imports, surplus: Math.max(0, imports.length - limit), league };
}

/** Manager wählt die Ausländer, die beim Ligawechsel gehen (umschalten) */
export function toggleImportRelease(world: World, clubId: string, playerId: string): World;
export function toggleImportRelease(world: World, clubId: string, playerId: string): World | Refused {
  if (!world.offseason) return world;
  const cur = summerOf(world, clubId).importRelease;
  if (!cur.includes(playerId) && !world.players.some((p) => p.id === playerId && contractedTo(p, clubId))) return refuseInput(world, INPUT_MSG.unknown);
  const importRelease = cur.includes(playerId) ? cur.filter((x) => x !== playerId) : [...cur, playerId];
  return setSummer(world, clubId, (s) => ({ ...s, importRelease }));
}

/** Liga des Manager-Vereins (sonst die erste Liga der Welt) */
export const humanLeague = (world: World): League => leagueOfClub(world, humanClub(world)?.id ?? '');

/** Gehaltsniveau der Liga eines Vereins (1 = 2. Liga); ohne Verein 1 */
export const payFactorOf = (world: World, clubId: string | null | undefined): number =>
  clubId ? leagueOfClub(world, clubId).payFactor ?? 1 : 1;

/** Zahl der Niederlagen in Folge bis zum letzten gespielten Spiel (nur reguläre; eine Niederlage n. V./P. beendet die Serie) */
export function losingStreak(world: World, clubId: string): number {
  const games = fixturesOfClub(world, clubId).filter((f) => f.result);
  let n = 0;
  for (let i = games.length - 1; i >= 0; i--) {
    const f = games[i], r = f.result!;
    const mine = f.home === clubId ? r.score[0] : r.score[1], theirs = f.home === clubId ? r.score[1] : r.score[0];
    if (mine < theirs && r.decidedIn === 'REG') n++; else break;
  }
  return n;
}

/** Siege in Folge bis zum letzten gespielten Spiel (`regOnly`: nur nach regulärer Spielzeit, ein Sieg n. V./P. beendet die Serie) */
export function winStreak(world: World, clubId: string, regOnly = false): number {
  const games = fixturesOfClub(world, clubId).filter((f) => f.result);
  let n = 0;
  for (let i = games.length - 1; i >= 0; i--) {
    const f = games[i], r = f.result!;
    const mine = f.home === clubId ? r.score[0] : r.score[1], theirs = f.home === clubId ? r.score[1] : r.score[0];
    if (mine > theirs && (!regOnly || r.decidedIn === 'REG')) n++; else break;
  }
  return n;
}
