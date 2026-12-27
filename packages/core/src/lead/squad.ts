/**
 * P-09 Baustein 3 (E1, E12, E13 Lieferung 1, E14, E27, E28, E29, E40 b/f/h): Kaderplanung unter der Vereinsführung.
 *
 * - Planungszeitpunkte (E14): je Saison und Verein neu gezogen, aus dem Startwert der Welt bestimmt (wiederholbar); Sommerplanung zum
 *   Saisonwechsel, Herbst- und Winterprüfung (Abstiegsgefährdete prüfen im Winter bewusst spät), Vorplanung der nächsten Saison.
 * - Leitlinien (E12, Entwurf Abschnitt 11): die Vereinsführung leitet sie zu jedem Planungspunkt aus Charakter, Vertrauen, Auftrag,
 *   Rahmen und Eskalation ab; Zeithorizont, Zahlungsbereitschaft und Absicherung wandern je Planungspunkt höchstens eine Stufe
 *   (E27, E40b), die Kaderbreite folgt Eskalation und Geld sofort. Abwärts (weniger Ausgaben) sofort.
 * - Kaderplanung (E13): keine eigene Geldlogik mehr – harter Rahmen der Führung, Zahlungsbereitschaft und Vertragsinhalte nach Leitlinien.
 * - Anträge (E1, E29a): Nachverpflichtung bei sportlicher Chance, Ersatz bei langem Ausfall eines Stammspielers; nur ohne Eskalation,
 *   nur Verträge bis Saisonende, das Konto bleibt im erwarteten Fall über der Untergrenze. Ein bewilligter Antrag ändert den Plan (E37).
 */
import { marketAge } from '../base/index.ts';
import type { Club, Player, World } from '@ehm/schema';
import { planningStart } from '../market/index.ts';
import { TARGET, SALARY_MARKET } from '../config/market.ts';
import { AI_MONEY, PLAN } from '../config/economy.ts';
import { compOf, contractCost, contractedTo, group, hash01, addDays, daysBetween, k22Market, k22Plan, playerIndex, updateClub } from '../base/index.ts';
import { LOYAL } from '../config/k22.ts';
import { stance } from '../base/index.ts';
import { overall } from '../base/index.ts';
import { DYNASTY } from '../config/k22.ts';
import { LEAD, LEAD_DATES, SQUAD } from '../config/lead.ts';
import { planFloor } from './stress.ts';

export type GuideKey = 'horizon' | 'pay' | 'hedge';
export type Guide = Record<GuideKey, number>;

export const GUIDE_LABEL: Record<GuideKey, [string, string, string]> = {
  horizon: ['jetzt', 'ausgewogen', 'Zukunft'],
  pay: ['nüchtern', 'mit Augenmaß', 'hitzig'],
  hedge: ['fest', 'normal', 'flexibel'],
};

/** Planungstermine einer Saison (E14) – gezogen je Verein, Abstiegsgefährdete prüfen im Winter spät */
export function planDates(club: Club, season: number, survival: boolean): NonNullable<NonNullable<Club['lead']>['dates']> {
  const r = (k: string) => hash01(`plan:${k}:${club.id}:${season}`);
  const autumn = addDays(`${season}-10-01`, Math.floor(r('herbst') * LEAD_DATES.AUTUMN_DAYS));
  const winter = addDays(`${season + 1}-01-05`, Math.floor((survival ? 0.6 + r('winter') * 0.4 : r('winter') * 0.7) * LEAD_DATES.WINTER_DAYS));
  // K-22: Phase I im Oktober, je Verein gezogen
  const pre = k22Plan() ? addDays(`${season}-${LEAD_DATES.PLAN_FROM}`, Math.floor(r('vor') * LEAD_DATES.PLAN_DAYS)) : addDays(`${season}-10-15`, Math.floor(r('vor') * LEAD_DATES.PRE_DAYS));
  return { autumn, winter, pre };
}

/** Hat die Vorplanung der nächsten Saison begonnen? (E14; alt: fest ab 1. November) */
export function prePlanning(world: World, club: Club): boolean {
  const d = club.lead?.dates?.pre;
  return world.date >= (d ?? planningStart(world.season));
}

const step = (cur: number, want: number) => (want > cur ? cur + 1 : want); // hoch höchstens eine Stufe, runter sofort

/**
 * Leitlinien zur Planung (Entwurf Abschnitt 11). `free` = freier Anteil des Rahmens, `oneOff` = Einmalgeld vorhanden,
 * `sportTask` = Auftrag des Vorstands ist sportlich (Baustein 4).
 */
export function deriveGuide(club: Club, x: { free: number; sportTask: boolean; survival: boolean }): Guide {
  const L = club.lead!;
  const st = stance(club);
  const cur = L.guide;
  const trust = club.boardConfidence;
  const useTrust = true;
  // Zeithorizont: Grundstufe aus der Geduld; Druck (niedriges Vertrauen, sportlicher Auftrag) Richtung „jetzt“, hohes Vertrauen Richtung „Zukunft“
  let horizon = st.patience <= 3 ? 0 : st.patience <= 6 ? 1 : 2;
  if (useTrust && (trust < LEAD.TASK_BELOW || x.sportTask)) horizon = Math.max(0, horizon - 1);
  else if (useTrust && trust >= 70) horizon = Math.min(2, horizon + 1);
  // Bietertyp (L41); ohne K-22 die alte Zahlungsbereitschaft: Rahmen knapp oder Eskalation = Marktpreis, freier Rahmen oder Einmalgeld = höher
  let pay = L.stage >= 1 || x.free < 0.05 ? 0 : x.free >= 0.1 || L.oneOff > 0 ? 1 : 0;
  if (pay >= 1 && useTrust && (x.sportTask || trust < LEAD.TASK_BELOW)) pay = 2;
  // Absicherung: Grundstufe aus der Risikofreude (vorsichtig = flexibel); Klassenerhalt oder Konto nahe der Untergrenze → flexibler
  let hedge = st.risk === 'careful' ? 2 : st.risk === 'mid' ? 1 : 0;
  if (x.survival || club.finances.balance < L.lower) hedge = Math.min(2, hedge + 1);
  // Ab Stufe 1 schiebt das Vertrauen nicht Richtung mehr Ausgaben (E40c)
  if (L.stage >= 1) pay = 0;
  return { horizon: step(cur.horizon, horizon), pay: k22Market() ? bidderOf(club) : step(cur.pay, pay), hedge: step(cur.hedge, hedge) };
}

/**
 * Bietertyp (K-22 L41, Matthias): 0 nüchtern, 1 normal, 2 hitzig – aus der Risikofreude des Vorstands. Unter Druck (wenig Vertrauen) eine Stufe höher
 * (Panikkäufe), ab Eskalationsstufe 1 ist jeder nüchtern. Welchen Anteil des Mehrwerts er bietet: `SLOT_PLAN.BID_SHARE` (L47).
 */
export function bidderOf(club: Club): number {
  if ((club.lead?.stage ?? 0) >= 1 || club.finances.frozen) return 0;
  // In einer Dynastie steht der Stil fest (L46)
  const fixed = club.dynasty ? DYNASTY.BID[club.profile] : undefined;
  if (fixed !== undefined) return fixed;
  const risk = stance(club).risk;
  return Math.min(2, (risk === 'bold' ? 2 : risk === 'mid' ? 1 : 0) + (club.boardConfidence < LEAD.TASK_BELOW ? 1 : 0));
}

/** Bietfaktor auf den Marktpreis nach Zahlungsbereitschaft (E12); Verlängerung eigener Leistungsträger eine Stufe höher (E40f) */
export const payFactor = (g: Guide, ownKey = false) => 1 + SALARY_MARKET.BID_MAX * SQUAD.PAY_FACTOR[Math.min(2, g.pay + (ownKey ? 1 : 0))];

/** Zielgröße je Gruppe: Eskalation = Mindestbesetzung, mit Einmalgeld etwas Reserve, sonst Soll (mit K-22 gilt stattdessen der Platzplan) */
export function squadTarget(lead: Pick<NonNullable<Club['lead']>, 'stage' | 'oneOff'>): Record<'F' | 'D' | 'G', number> {
  if (lead.stage >= 1) return { ...AI_MONEY.CUT_KEEP };
  const x = lead.oneOff > 0 ? SQUAD.DEPTH_EXTRA : 0;
  // B-12: Soll höchstens bis zur Obergrenze je Positionsgruppe (GROUP_MAX)
  const within = (k: 'F' | 'D' | 'G', v: number) => Math.min(AI_MONEY.GROUP_MAX[k], Math.max(AI_MONEY.CUT_KEEP[k], v));
  return { F: within('F', TARGET.F + x), D: within('D', TARGET.D + x), G: within('G', TARGET.G) };
}

/** B-12: Wie viele Spieler einer Positionsgruppe die KI noch aufnehmen darf (Obergrenze GROUP_MAX; `have` = Bestand der Gruppe) */
export const groupRoom = (g: 'F' | 'D' | 'G', have: number) => Math.max(0, AI_MONEY.GROUP_MAX[g] - have);

/** Laufzeit nach Zeithorizont und Absicherung (statt fester Altersregel und Reserve) */
export function contractYears(world: World, p: Player, clubId: string, g: Guide): number {
  const age = marketAge(p.birthDate, world.date);
  const coin = hash01(`jahre:${p.id}:${clubId}`);
  if (k22Market()) {
    const some = coin < LOYAL.TWO_SHARE ? 2 : 1;
    if (age > LOYAL.OLD_UNTIL) return 1;
    if (age >= LOYAL.OLD_FROM) return g.hedge === 0 ? 2 : g.hedge === 1 ? some : 1;
    if (g.hedge === 2) return age <= 23 && g.horizon === 2 ? 2 : some;
    if (age <= 23 && g.horizon === 2) return g.hedge === 0 ? 3 : 2;
    return g.horizon === 0 ? some : 2;
  }
  if (g.hedge === 2) return age <= 23 && g.horizon === 2 ? 2 : 1;
  if (age >= 31) return 1;
  if (g.horizon === 2 && age <= 23) return g.hedge === 0 ? 3 : 2;
  if (g.horizon === 0) return age <= 25 && coin < 0.5 ? 2 : 1;
  return g.hedge === 0 ? 2 : coin < 0.5 ? 1 : 2;
}

/** Abstiegsklausel nach Absicherung: flexibel bei Abstiegsrisiko für alle, normal nur beim Aufsteiger (wie bisher), fest nie */
/**
 * Abstiegsklausel nach der Leitlinie Absicherung (E12, E15, E38). Seit B0 ist die Klausel fair bepreist (Wert nur nach Abstiegsrisiko), sie ist also
 * eine Versicherung mit Prämie. Abschlussprüfung 09.12.: flexibel = jeder Verein ohne Playoff-Ziel, normal = Abstiegskampf und Aufsteiger, fest = nie.
 * Vorher nutzte „normal“ sie nur beim Aufsteiger – abgestiegene Vereine trugen dann den ganzen Kader eine Liga tiefer (Sanierung, Insolvenz).
 */
export const wantsRelegationClause = (club: Club, g: Guide, survival: boolean) =>
  g.hedge === 2 ? survival || club.profile === 'promoted' || club.seasonGoal === 'prePlayoffs' : g.hedge === 1 ? survival || club.profile === 'promoted' : false;

/** Saisonziel der nächsten Stufe in Reichweite? (Antrag „sportliche Chance“) */
export function inReach(club: Club, place: number | null): boolean {
  if (!club.seasonGoal || place == null) return false;
  const order = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'] as const;
  const i = order.indexOf(club.seasonGoal as (typeof order)[number]);
  const next = order[Math.min(order.length - 1, i + 1)];
  return place <= PLAN.GOAL_PLACE[next] + SQUAD.REQUEST_REACH;
}

/** Lange ausfallende Stammspieler je Gruppe (Antrag „Ersatz“) */
export function longOut(world: World, roster: Player[], group: (p: Player) => 'F' | 'D' | 'G'): ('F' | 'D' | 'G')[] {
  const out: ('F' | 'D' | 'G')[] = [];
  for (const g of ['F', 'D', 'G'] as const) {
    const starters = roster.filter((p) => group(p) === g).sort((a, b) => overall(b) - overall(a)).slice(0, SQUAD.REQUEST_STARTERS[g]);
    if (starters.some((p) => p.injury && daysBetween(world.date, p.injury.out) >= SQUAD.REQUEST_OUT_DAYS)) out.push(g);
  }
  return out;
}

/** Spielraum für einen Antrag: erwarteter Fall darf in den Korridor greifen, nie unter die Untergrenze (E29a) oder den Tilgungspfad */
export const requestRoom = (club: Club, outlook: number) => (club.lead && club.lead.stage === 0 ? Math.max(0, outlook - planFloor(club.lead)) : 0);

// ── Abgänge in der Saison (K-22 L57) ───────────────────────────────────────

/** Stammspieler einer Gruppe: die Stärksten nach `SQUAD.REQUEST_STARTERS` */
export const starters = (world: World, clubId: string, g: 'F' | 'D' | 'G'): Player[] =>
  world.players.filter((p) => contractedTo(p, clubId) && !p.loan && group(p.position) === g).sort((a, b) => overall(b) - overall(a)).slice(0, SQUAD.REQUEST_STARTERS[g]);

/** Abgang eines Stammspielers festhalten; vor dem Ende seines Vertrags aufrufen */
export function noteLeaver(world: World, clubId: string, p: Player): World {
  const g = group(p.position), comp = compOf(world, clubId);
  if (!comp || comp.finished || !p.contract || !starters(world, clubId, g).some((x) => x.id === p.id)) return world;
  const x = { date: world.date, group: g, q: overall(p), cost: contractCost(p.contract) };
  return updateClub(world, clubId, (c) => (c.lead ? { ...c, lead: { ...c.lead, left: [...(c.lead.left ?? []), x] } } : c));
}

/** Abgänge, die noch keinen Ersatz haben: Jede Verpflichtung der Gruppe seit dem Abgang zählt für einen */
export function openLeavers(world: World, club: Club): NonNullable<NonNullable<Club['lead']>['left']> {
  const left = club.lead?.left ?? [];
  if (!left.length) return [];
  const idx = playerIndex(world);
  const signed = world.market.offers.filter((o) => o.clubId === club.id && o.forSeason === world.season && (o.status === 'accepted' || o.status === 'open'))
    .map((o) => ({ date: o.date, g: group(idx.get(o.playerId)?.position ?? 'C') }));
  return left.filter((x) => {
    const k = signed.findIndex((s) => s.g === x.group && s.date >= x.date);
    if (k >= 0) signed.splice(k, 1);
    return k < 0;
  });
}
