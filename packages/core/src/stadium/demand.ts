/** Stadion: Nachfrage, Prognose je Heimspiel, Heimvorteil */
import { compOf, fixturesOfClub, levelOfClub } from '../leagues.ts';
import { hash01, daysBetween } from '../calendar.ts';
import { C } from '../engine/constants.ts';
import { overall, toDisplay } from '../ratings.ts';
import { clamp } from '../rng.ts';
import { businessManager } from '../sponsors/index.ts';
import { actionDef } from './actions.ts';
import type { ActionDef } from './actions.ts';
import { lastResults, regularTable } from '../standings.ts';
import { STANDS } from '@ehm/schema';
import type { Club, Fixture, StandValues, World } from '@ehm/schema';
import { ST, map, r1, sumOf } from './constants.ts';
import { DEMAND, FANS } from '../config/stadium.ts';
import { fanCushion, fanLoyalty } from '../fans.ts';
import { pricesOf, refPrices, seatsOf } from './prices.ts';

export interface Factor { key: string; label: string; pct: number }

export interface GameForecast {
  fixtureId: string;
  derby: boolean;
  playoffs: boolean;
  top: boolean;
  /** Grundnachfrage aus der Fanbasis */
  base: number;
  factors: Factor[];
  seats: StandValues;
  /** tatsächliche Preise (inkl. Aufschläge und Aktion) */
  prices: StandValues;
  demand: StandValues;
  attendance: StandValues;
  away: number;
  free: number;
  turnedAway: number;
  total: number;
  fill: number;
  atmosphere: number;
  homeEdge: number;
  tickets: number;
  actionId: string | null;
}

export function placeOf(world: World, clubId: string): number | null {
  const comp = compOf(world, clubId);
  if (!comp || comp.day < 6 || comp.finalStandings) return null;
  const lid = world.clubs.find((c) => c.id === clubId)!.leagueId;
  const i = regularTable(world, lid).findIndex((r) => r.clubId === clubId);
  return i >= 0 ? i + 1 : null;
}

/** Wie oft wurde die Aktion in den letzten 4 Heimspielen gemacht? */
export const actionWear = (club: Club, id: string) => Math.pow(ST.WEAR, club.stadium.games.slice(-4).filter((g) => g.actionId === id).length);

/** Spieltagsaktion für dieses Heimspiel (geplant oder vom Geschäftsführer vorgeschlagen) */
export function actionFor(world: World, club: Club, fixture: Fixture): ActionDef | null {
  // eigene Planung, sonst Geschäftsführer (wenn erlaubt); KI-Vereine nur zu besonderen Anlässen
  const gm = club.stadium.autoActions && businessManager(world, club.id);
  const id = club.stadium.actions[fixture.id] ?? (club.controller.type === 'ai' ? aiAction(world, club, fixture) : gm ? suggestAction(world, club, fixture) : null);
  const def = id ? actionDef(id) : undefined;
  return def && !actionBlocked(world, club, fixture, def) ? def : null;
}

/** Grund, warum eine Aktion bei diesem Heimspiel nicht geht (null = möglich) */
export function actionBlocked(world: World, club: Club, fixture: Fixture, def: ActionDef): string | null {
  if (def.cooldown) {
    const recent = club.stadium.games.slice(-def.cooldown).some((g) => g.actionId === def.id);
    if (recent) return `erst nach ${def.cooldown} Heimspielen wieder möglich`;
  }
  return def.blocked?.({ world, club, fixture }) ?? null;
}

const isFirstHome = (world: World, club: Club, fixture: Fixture) =>
  fixture.stage === 'regular' && !fixturesOfClub(world, club.id).some((f) => f.home === club.id && f.stage === 'regular' && f.day < fixture.day);

/**
 * Nachfrage, Zuschauer, Stimmung und Heimvorteil eines Heimspiels (deterministisch).
 * Ohne `gameDay` ist es die Erwartung vorab (ohne Tagesschwankung) – so zeigt die Planung kein Vorwissen.
 * Mit `gameDay` (Spiel, Abrechnung) kommt die Tagesschwankung des Publikums dazu (±`ST.DAY_SWING`, Wunsch Matthias).
 */
export function homeGameForecast(world: World, fixture: Fixture, opts: { place?: number | null; action?: string | null; gameDay?: boolean } = {}): GameForecast {
  const comp = compOf(world, fixture.home)!;
  const home = world.clubs.find((c) => c.id === fixture.home)!;
  const away = world.clubs.find((c) => c.id === fixture.away)!;
  const n = world.clubs.filter((c) => c.leagueId === home.leagueId).length || 14;
  const place = opts.place !== undefined ? opts.place : placeOf(world, home.id);
  const oppPlace = placeOf(world, away.id);
  const D = DEMAND;
  const factors: Factor[] = [];
  const add = (key: string, label: string, pct: number) => { if (Math.abs(pct) >= 0.005) factors.push({ key, label, pct }); };
  const playoffs = fixture.stage === 'playoffs';
  const derby = home.rivals.includes(away.id) || away.rivals.includes(home.id);
  const top = derby || playoffs || (oppPlace !== null && oppPlace <= 4);
  // Sport (treue Fans dämpfen schlechte Phasen)
  const cushion = fanCushion(home);
  const soft = (pct: number) => (pct < 0 ? pct * (1 - cushion) : pct);
  if (place) add('table', `Tabellenplatz ${place}`, soft(((n / 2 + 0.5 - place) / n) * D.TABLE));
  const form = lastResults(comp, home.id, 5);
  if (form.length >= 3) add('form', 'Form (letzte 5)', soft((form.filter((r) => r.code === 'S' || r.code === 'SnV').length / form.length - 0.5) * D.FORM));
  add('opponent', `Gegner ${away.shortName}`, (away.fanBase / 100) * D.OPP_FANS - D.OPP_BASE + (oppPlace ? ((n / 2 + 0.5 - oppPlace) / n) * D.OPP_TABLE : 0));
  if (derby) add('derby', 'Derby', D.DERBY);
  if (playoffs) {
    const ser = comp.series.find((s) => s.id === fixture.seriesId);
    add('stage', ser?.roundName ?? 'Playoffs', D.PLAYOFFS + D.PLAYOFF_ROUND * (ser?.roundNo ?? 1));
  } else if (fixture.stage !== 'regular') add('stage', fixture.stage === 'playdowns' ? 'Playdowns' : 'Pre-Playoffs', D.OTHER_STAGE);
  // Termin
  const wd = new Date(`${fixture.date}T12:00:00Z`).getUTCDay();
  add('weekday', ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][wd], ST.WEEKDAY[wd]);
  const md = fixture.date.slice(5);
  if (isFirstHome(world, home, fixture)) add('season', 'Saisonauftakt', D.OPENER);
  else if (md >= '12-26' || md <= '01-06') add('season', 'Feiertage', D.HOLIDAYS);
  else if (md.startsWith('11')) add('season', 'November', D.NOVEMBER);
  // Umfeld
  add('mood', 'Fanstimmung', ((home.mood.fans - 50) / 50) * D.FAN_MOOD);
  const loyalty = fanLoyalty(home);
  add('loyalty', 'Treue der Fans', ((loyalty - 50) / 50) * FANS.DEMAND);
  const roster = world.players.filter((p) => p.contract?.clubId === home.id);
  const star = roster.length ? Math.max(...roster.map((p) => toDisplay(overall(p)))) : 12;
  const homegrown = roster.filter((p) => p.youthClub === home.id).length;
  add('idols', 'Stars und Eigengewächse', clamp((star - D.STAR_FROM) * D.STAR_PER_POINT, D.STAR_MIN, D.STAR_MAX) + Math.min(D.HOMEGROWN_MAX, homegrown * D.HOMEGROWN_EACH));
  if (home.events.attendance) add('event', 'Vereinsleben (Events)', home.events.attendance.pct / 0.75);
  // Aktion
  const action = opts.action !== undefined ? (opts.action ? actionDef(opts.action) ?? null : null) : actionFor(world, home, fixture);
  const k = action ? actionWear(home, action.id) : 1;
  if (opts.gameDay) add('luck', 'Tagesform des Publikums', (hash01(`zuschauer:${fixture.id}:${world.season}`) - 0.5) * 2 * ST.DAY_SWING);

  const base = home.fanBase * ST.FANS_PER_POINT * (0.5 + 0.4 * (home.fanBase / 100)) * (D.LEVEL[levelOfClub(world, home.id)] ?? 1);
  const mult = Math.max(0.3, 1 + factors.reduce((t, f) => t + f.pct, 0));
  const seats = seatsOf(home);
  const cap = home.arena.capacity;
  const list = pricesOf(home);
  const ref = refPrices(home);
  // Playoffs zählen zwar als Topspiel, der Zuschlag gilt aber nur einmal (W-07: vorher Playoff- × Topspiel-Zuschlag)
  const sur = 1 + (playoffs ? home.stadium.playoffSurcharge : top ? home.stadium.topSurcharge : 0);
  const accept = 1 + (playoffs ? ST.ACCEPT_PLAYOFF : top ? ST.ACCEPT_TOP : 0);
  const prices = map((s) => list[s] * sur * (action?.priceFactor?.[s] ?? 1));
  const standMood = { standing: ((home.mood.fans - 50) / 50) * 0.05, seated: 0, business: ((home.mood.sponsors - 50) / 50) * 0.15 };
  const demand = map((s) => {
    const priceF = clamp(Math.pow((ref[s] * accept) / Math.max(0.5, prices[s]), ST.ELASTICITY[s] * (1 + ((50 - loyalty) / 50) * FANS.PRICE)), 0.3, 1.8);
    const act = (action?.demand?.[s] ?? 0) * k * (action?.weekdayOnly && (wd === 0 || wd >= 5) ? 0.5 : 1);
    return base * mult * (seats[s] / cap) * (1 + standMood[s]) * priceF * (1 + act);
  });
  // Gästefans (Stehplatz), Derby und Playoffs bringen mehr mit
  const dist = 0.5 + hash01([home.id, away.id].sort().join(':')) * 1;
  const awayWant = away.fanBase * ST.AWAY_PER_POINT * dist * (derby ? 2.2 : 1) * (playoffs ? ST.AWAY_PLAYOFF : 1) * clamp(Math.pow(ref.standing / prices.standing, 0.5), 0.6, 1.3);
  const awayN = Math.round(Math.min(awayWant, seats.standing * ST.AWAY_BLOCK * (derby ? 1.5 : 1)));
  demand.standing += awayN;
  // Überhang Stehplatz weicht teilweise auf Sitzplätze aus
  const spill = Math.max(0, demand.standing - seats.standing) * ST.SPILL;
  demand.seated += spill;
  // Dauerkarten (nur Hauptrunde): Inhaber kommen zu 92 % – auch zu schwachen Spielen; Einzelkarten zahlen nur die übrigen
  const held = heldSeats(world, home, fixture);
  const attendance = map((s) => Math.round(Math.min(seats[s], Math.max(demand[s], held[s]))));
  const turnedAway = Math.round(Math.max(0, STANDS.reduce((t, s) => t + Math.max(0, demand[s] - attendance[s]), 0) - spill));
  // Freikarten füllen freie Plätze (ohne Eintritt)
  const freeBy = { standing: 0, seated: 0, business: 0 };
  if (action?.freeFill) {
    const want = Math.round(cap * action.freeFill * k);
    freeBy.standing = Math.min(seats.standing - attendance.standing, Math.round(want * 0.6));
    freeBy.seated = Math.min(seats.seated - attendance.seated, want - freeBy.standing);
    attendance.standing += freeBy.standing; attendance.seated += freeBy.seated;
  }
  const free = freeBy.standing + freeBy.seated;
  const total = sumOf(attendance);
  const fill = total / cap;
  // Stimmung in der Halle: Menge, Stehplatzanteil, Fanstimmung, Derby, Playoffs, Gästeblock, Aktion
  const ser = playoffs ? comp.series.find((s) => s.id === fixture.seriesId) : undefined;
  const atmosphere = clamp(
    5 + 35 * fill + Math.min(25, (attendance.standing / Math.max(1, total) / 0.6) * 20) + (home.mood.fans - 50) * 0.35
      + (derby ? 10 : 0) + (playoffs ? 6 + 2 * (ser?.roundNo ?? 1) : 0) + Math.min(5, (awayN / Math.max(1, total)) * 60) + (action?.atmosphere ?? 0) * k,
    0, 100,
  );
  const homeEdge = homeEdgeOf(Math.min(1, fill), atmosphere);
  const tickets = STANDS.reduce((t, s) => t + Math.max(0, attendance[s] - freeBy[s] - held[s]) * prices[s], 0);
  return {
    fixtureId: fixture.id, derby, playoffs, top, base, factors, seats, prices, demand, attendance, away: awayN, free, turnedAway, total, fill,
    atmosphere: r1(atmosphere), homeEdge, tickets: Math.round(tickets), actionId: action?.id ?? null,
  };
}

/** Vorab-Anzeige eines Heimspiels: erwartete Spanne und Vorverkauf (die genaue Zahl gibt es erst am Spieltag) */
export interface AttendanceOutlook { expected: number; low: number; high: number; presale: number; capacity: number }

export function attendanceOutlook(world: World, fixture: Fixture, fc: GameForecast = homeGameForecast(world, fixture)): AttendanceOutlook {
  const home = world.clubs.find((c) => c.id === fixture.home)!;
  const cap = home.arena.capacity;
  const r100 = (x: number) => Math.round(x / 100) * 100;
  const held = sumOf(heldSeats(world, home, fixture));
  // Vorverkauf: Dauerkarten von Anfang an, Einzelkarten steigen zum Spieltag hin (4 Wochen vorher 20 %, am Spieltag 85 %)
  const days = Math.max(0, daysBetween(world.date, fixture.date));
  const share = clamp(0.85 - (0.65 * days) / 28, 0.2, 0.85);
  const presale = Math.min(fc.total, held + Math.max(0, fc.total - fc.free - held) * share);
  return {
    expected: fc.total,
    low: Math.min(cap, r100(fc.total * (1 - ST.DAY_SWING))),
    high: Math.min(cap, r100(fc.total * (1 + ST.DAY_SWING))),
    presale: Math.round(presale / 10) * 10,
    capacity: cap,
  };
}

/** Anwesende Dauerkarteninhaber je Bereich (nur Hauptrunde der Verkaufssaison) */
export function heldSeats(world: World, club: Club, fixture: Fixture): StandValues {
  const st = club.stadium.seasonTickets;
  if (!st.holders || st.season !== world.season || fixture.stage !== 'regular') return { standing: 0, seated: 0, business: 0 };
  return map((s) => Math.round(st.holders![s] * ST.ST_SHOW));
}

/** Hauptrunden-Heimspiele der Saison */
export const homeEdgeOf = (fill: number, atmosphere: number) =>
  Math.round((C.HOME_BASE + C.HOME_CROWD * clamp(fill, 0, 1) + C.HOME_ATMOS * clamp(atmosphere / 100, 0, 1)) * 10000) / 10000;

export const ATMOSPHERE_LABEL = (v: number) => (v >= 80 ? 'Hexenkessel' : v >= 65 ? 'laut' : v >= 50 ? 'ordentlich' : v >= 35 ? 'verhalten' : 'leise');

export function suggestAction(world: World, club: Club, fixture: Fixture): string | null {
  const ok = (id: string) => { const d = actionDef(id); return d && !actionBlocked(world, club, fixture, d) && actionWear(club, id) === 1 ? id : null; };
  const fc = homeGameForecast(world, fixture, { action: null });
  const openTermine = club.sponsors.deals.filter((d) => d.untilSeason >= world.season).reduce((t, d) => t + Math.max(0, d.termine - d.termineDone), 0);
  if (isFirstHome(world, club, fixture)) return ok('lichtshow');
  if (fc.derby) return ok('fantag') ?? ok('lichtshow');
  if (openTermine > 0 && fc.attendance.business < fc.seats.business * 0.97) return ok('sponsorenabend');
  if (fc.fill < 0.62) return ok('familientag') ?? ok('freikarten');
  if (club.stadium.games.length % 6 === 5) return ok('kindertag');
  return null;
}

/** KI-Vereine: Lichtshow zum Saisonauftakt, Fan-Tag im Derby, gelegentlich ein Business-Spieltag für offene Sponsoren-Pflichttermine */
export function aiAction(world: World, club: Club, fixture: Fixture): string | null {
  const ok = (id: string) => { const d = actionDef(id); return d && !actionBlocked(world, club, fixture, d) ? id : null; };
  if (isFirstHome(world, club, fixture)) return ok('lichtshow');
  if (club.rivals.includes(fixture.away)) return ok('fantag');
  const open = club.sponsors.deals.filter((d) => d.untilSeason >= world.season).some((d) => d.termine > d.termineDone);
  if (open && club.stadium.games.length % ST.AI_PROMO_EVERY === ST.AI_PROMO_EVERY - 1) return ok('sponsorenabend');
  return null;
}

/** Saisonbeginn: Spielberichte leeren, Wechsel des Catering-Modells umsetzen, Durchschnittspreis setzen */
