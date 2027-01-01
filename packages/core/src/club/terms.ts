/** Vertragsangebote eines Vereins: Standardbedingungen, Klauseln, wer überhaupt in Frage kommt */
import { NO_PERKS } from '@ehm/schema';
import type { Club, Player, Terms, World } from '@ehm/schema';
import {
  clubOf, clubsKey, compOf, contractedTo, finalPlaceOf, group, hash01, isHuman, isImportDE, levelOfClub, marketAge, mondayOf, nextLeagueOf, overall, p12On, playerIndex, toDisplay,
} from '../base/index.ts';
import { AGENTS } from '../config/agents.ts';
import { AI_MONEY } from '../config/economy.ts';
import { TROUBLE_RELEASE } from '../config/board.ts';
import { FINE, SQUAD } from '../config/lead.ts';
import { SALARY } from '../config/market.ts';
import { placeOf } from '../arena/index.ts';
import { climbRefusal, climbView } from '../training/index.ts';
import { askFrom, expectedRole, homegrownDiscount, marketNews, strengthPayFactor, successChance, tendency, trails } from '../market/index.ts';
import { type Guide, contractYears, wantsRelegationClause } from '../lead/index.ts';
import { troublemakers } from '../team/index.ts';
import { reserveOf } from './rescue.ts';
import { protectedTop } from './troubleRelease.ts';

const dangerCache = new WeakMap<Club[], { comps: World['competitions']; leagues: World['leagues']; days: Map<string, boolean> }>();
/** Abstiegsgefahr (`inDanger`), je Verein und Tag einmal gerechnet: Der Markt fragt sie für jeden Kandidaten ab */
export function relegationDanger(world: World, clubId: string): boolean {
  const clubs = clubsKey(world);
  let c = dangerCache.get(clubs);
  if (!c || c.comps !== world.competitions || c.leagues !== world.leagues) dangerCache.set(clubs, (c = { comps: world.competitions, leagues: world.leagues, days: new Map() }));
  const key = `${world.season}:${world.date}:${clubId}`, hit = c.days.get(key);
  if (hit !== undefined) return hit;
  const v = inDanger(world, clubId);
  c.days.set(key, v);
  return v;
}

/** Abstiegsgefahr: ab `DANGER_FROM_MONTH` auf einem der letzten Plätze einer Liga mit Abstieg, bis die Saison entschieden ist */
function inDanger(world: World, clubId: string): boolean {
  const comp = compOf(world, clubId);
  if (!comp || comp.finished || !world.leagues.some((l) => l.level > levelOfClub(world, clubId))) return false;
  const m = SALARY.DANGER_FROM_MONTH;
  if (world.date < `${world.season + (m >= 8 ? 0 : 1)}-${String(m).padStart(2, '0')}-01`) return false;
  // Nach der Hauptrunde zählt deren Endstand: Entschieden ist der Abstieg erst mit den Playdowns
  const place = placeOf(world, clubId) ?? finalPlaceOf(world, clubId);
  const n = world.clubs.filter((c) => c.leagueId === clubOf(world, clubId)!.leagueId).length;
  return place !== null && place > n - SALARY.DANGER_PLACES;
}

/** Braucht ein neuer Vertrag einen Ligavertrag? Liga 1: Spieler über Zweitliga-Niveau; in Abstiegsgefahr: alle */
export function needsLeagueClause(world: World, p: Player, clubId: string): boolean {
  if (relegationDanger(world, clubId)) return true;
  if (nextLeagueOf(world, clubId).level !== 1) return false;
  return strengthPayFactor(world.leagues.filter((l) => l.playable).map((l) => l.payFactor ?? 1), p) >= SALARY.LEAGUE_CLAUSE_FROM;
}

/**
 * Klausel „weniger Gehalt bei Abstieg“ der KI (E3.45 B) nach der Leitlinie Absicherung. Nur mit einer spielenden Liga darunter (sonst enden bei
 * Abstieg alle Verträge) und solange die Liga der nächsten Saison offen ist.
 */
function relegationCutOf(world: World, club: Club, g: Guide): number {
  const level = levelOfClub(world, club.id);
  if (!world.leagues.some((l) => l.playable && l.level > level) || nextLeagueOf(world, club.id).level !== level) return 0;
  return SQUAD.RELEGATION_CUT[g.hedge];
}

export function standardTerms(world: World, p: Player, club: Club, factor: number, g?: Guide, forNext = false): Terms {
  const age = marketAge(p.birthDate, world.date);
  const imp = isImportDE(p);
  // P-09 E12/E13: Laufzeit und Klauseln nach den Leitlinien Zeithorizont und Absicherung (statt Altersregel und Reserve)
  const survival = club.seasonGoal === 'survival' || relegationDanger(world, club.id);
  const years = g ? contractYears(world, p, club.id, g) : climbView(world, p, club.id) === 'same' || age >= 31 || club.finances.balance < reserveOf(club) ? 1 : age <= 23 ? 2 : hash01(`jahre:${p.id}:${club.id}`) < 0.5 ? 1 : 2;
  const survives = years > 1 || forNext; // reicht der Vertrag über den nächsten Saisonwechsel?
  return {
    // Angebot nach Marktpreis (Stärke × Preis-Index), nicht nach Liga (Entscheidung Matthias 30.11.2026)
    // Eigengewächse bleiben beim Ausbildungsverein günstiger (HOMEGROWN_DISCOUNT)
    salary: Math.round((askFrom(world, p, club.id) * factor * (1 - homegrownDiscount(world, p, club.id))) / 500) * 500,
    // P-08: Vereine ohne Polster (Kontostand unter der Reserve) schließen nur Einjahresverträge – so passt sich das Personal schneller an
    years,
    role: expectedRole(world, p),
    perks: imp ? { housing: 1, car: 1, flights: 1, family: 0, extras: 0 } : { ...NO_PERKS, car: hash01(`auto:${p.id}`) < 0.4 ? 1 : 0 },
    bonus: { perPoint: 0, playoffs: 0 },
    // Üblich in Ligen mit Abstieg: Gehalt sinkt bei Abstieg, steigt bei Aufstieg (Gehaltsniveau der Ligen ist sehr verschieden)
    // Ligavertrag (Entscheidung Matthias 30.11.2026): in Liga 1 für Spieler über Zweitliga-Niveau, in Abstiegsgefahr für alle neuen Verträge
    clauses: { exit: imp && toDisplay(overall(p)) >= 13, relegation: g ? wantsRelegationClause(club, g, survival) : club.profile === 'promoted', league: needsLeagueClause(world, p, club.id) ? nextLeagueOf(world, club.id).level : null, promotionRaise: 0, relegationCut: g && survives ? relegationCutOf(world, club, g) : 0 },
    promises: [],
  };
}

/**
 * Final- oder Meisterprämie statt eines Teils des Gehalts (P-09 F5): gleicher Wert für den Spieler, der die unsichere Prämie nur mit `BONUS_RISK` zählt.
 * Titel ab `BONUS_TITLE_FROM` Chance, sonst Finale; null = keine Chance oder Gehalt zu klein
 */
export function forSuccess(world: World, clubId: string, t: Terms): Terms | null {
  const ch = successChance(world, clubId), title = ch.title >= FINE.BONUS_TITLE_FROM, chance = title ? ch.title : ch.final;
  const x = Math.round((t.salary * FINE.BONUS_SHARE) / 500) * 500;
  if (x <= 0 || chance <= 0) return null;
  const amount = Math.round(x / (chance * FINE.BONUS_RISK) / 1000) * 1000;
  return { ...t, salary: t.salary - x, bonus: { ...t.bonus, ...(title ? { title: amount } : { final: amount }) } };
}

/** Unruhestifter, deren Vertrag die KI nicht verlängert (die geschützten Besten ausgenommen) */
const unwanted = (w: World, clubId: string): string[] => { const top = protectedTop(w, clubId); return troublemakers(w, clubId).map((x) => x.p.id).filter((id) => !top.has(id)); };

/** Wer für ein Angebot des Vereins in Frage kommt (ohne Position, Preis und Ausländerplätze) */
export function offerable(w: World, club: Club, forSeason: number): (p: Player) => boolean {
  const mine = new Set(w.market.offers.filter((o) => o.clubId === club.id && o.status === 'open').map((o) => o.playerId));
  // P-12 b7: Unruhestifter (was der Staff sieht) werden nicht verlängert
  const trouble = new Set(p12On() && TROUBLE_RELEASE.NO_RENEWAL ? unwanted(w, club.id) : []);
  return (p) => !mine.has(p.id) && (forSeason > w.season || !p.contract)
    // B-12: Transfersperre (Konto unter der Kreditlinie) – nur eigene Spieler verlängern (wie checkLimits), keine Fehlversuche
    && (!club.finances.frozen || contractedTo(p, club.id)) && !trouble.has(p.id)
    // Talente, die nach oben wollen, fragt in ihrer Liga vor Juni niemand
    && !climbRefusal(w, p, club.id)
    // Z-5: Spieler im Tryout bei einem Manager-Verein fallen der Liga nur gelegentlich auf (je Woche)
    && (!p.tryout || hash01(`tryout-ki:${p.id}:${mondayOf(w.date)}`) < AGENTS.TRYOUT_AI_NOTICE);
}

/**
 * B-12 Vorvertrag: in der Vorplanung bietet die KI Vereinslosen „ab nächster Saison“ – sofort nur bei einer Lücke unter der Mindestbesetzung
 * der laufenden Saison (Entscheidung des Vereins, Matthias 11.12.2026)
 */
export function startOf(w: World, clubId: string, forSeason: number, p: Player, t: Terms): Terms {
  const g = group(p.position);
  const now = w.players.filter((x) => contractedTo(x, clubId) && !x.loan && group(x.position) === g).length;
  return forSeason > w.season && !p.contract ? { ...t, fromNext: now >= AI_MONEY.CUT_KEEP[g] } : t;
}

/** Eigenes offenes Angebot um `raise` € nachbessern (auf Wunsch mit neuer Laufzeit), mit Meldung an einen mitbietenden Manager */
export function raiseOffer(w0: World, club: Club, offerId: string, raise: number, years?: number): World {
  let w: World = { ...w0, market: { ...w0.market, offers: w0.market.offers.map((x) => (x.id === offerId ? { ...x, terms: { ...x.terms, salary: x.terms.salary + raise, ...(years ? { years } : {}) }, raises: x.raises + 1, date: w0.date } : x)) } };
  const p = playerIndex(w).get(w.market.offers.find((x) => x.id === offerId)!.playerId)!;
  const humanOffer = w.market.offers.find((x) => x.playerId === p.id && x.status === 'open' && isHuman(clubOf(w, x.clubId)));
  if (humanOffer) {
    // Fenster nur, wenn das Angebot des Managers danach nicht mehr klar vorne liegt (Matthias 01.12.2026)
    const code = tendency(w, p, humanOffer.clubId).code;
    const threat = trails(code) || code === 'close';
    const text = `${club.name} bessert das Angebot für ${p.firstName} ${p.lastName} nach.${trails(code) ? ' Euer Angebot liegt nicht mehr vorne.' : code === 'close' ? ' Es wird eng.' : ''}`;
    w = { ...w, market: marketNews(w.market, { date: w.date, text, kind: 'offer', mine: true, topic: threat ? 'market.raise.threat' : 'market.raise' }) };
  }
  return w;
}
