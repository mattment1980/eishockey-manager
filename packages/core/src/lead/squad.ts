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
import { marketAge } from '../u23.ts';
import { k18 } from '../config/k18.ts';
import type { Club, Player, World } from '@ehm/schema';
import { TARGET, SALARY_MARKET } from '../config/market.ts';
import { AI_MONEY, PLAN } from '../config/economy.ts';
import { hash01, addDays, daysBetween } from '../calendar.ts';
import { stance } from './character.ts';
import { ageOn, overall } from '../ratings.ts';

export type GuideKey = 'horizon' | 'pay' | 'hedge' | 'depth';
export type Guide = Record<GuideKey, number>;

export const GUIDE_LABEL: Record<GuideKey, [string, string, string]> = {
  horizon: ['jetzt', 'ausgewogen', 'Zukunft'],
  pay: ['Marktpreis', 'etwas darüber', 'deutlich darüber'],
  hedge: ['fest', 'normal', 'flexibel'],
  depth: ['Mindestbesetzung', 'Soll', 'mit Reserve'],
};

/** Planungstermine einer Saison (E14) – gezogen je Verein, Abstiegsgefährdete prüfen im Winter spät */
export function planDates(club: Club, season: number, survival: boolean): NonNullable<NonNullable<Club['lead']>['dates']> {
  const r = (k: string) => hash01(`plan:${k}:${club.id}:${season}`);
  const autumn = addDays(`${season}-10-01`, Math.floor(r('herbst') * LEAD_DATES.AUTUMN_DAYS));
  const winter = addDays(`${season + 1}-01-05`, Math.floor((survival ? 0.6 + r('winter') * 0.4 : r('winter') * 0.7) * LEAD_DATES.WINTER_DAYS));
  const pre = addDays(`${season}-10-15`, Math.floor(r('vor') * LEAD_DATES.PRE_DAYS));
  return { autumn, winter, pre };
}

/** Fenster der Planungspunkte in Tagen (Herbst ab 01.10., Winter ab 05.01., Vorplanung ab 15.10.) */
export const LEAD_DATES = { AUTUMN_DAYS: 45, WINTER_DAYS: 40, PRE_DAYS: 50 };

/** Hat die Vorplanung der nächsten Saison begonnen? (E14; alt: fest ab 1. November) */
export function prePlanning(world: World, club: Club): boolean {
  const d = club.lead?.dates?.pre;
  return world.date >= (d ?? `${world.season}-11-01`);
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
  if (useTrust && (trust < 45 || x.sportTask)) horizon = Math.max(0, horizon - 1);
  else if (useTrust && trust >= 70) horizon = Math.min(2, horizon + 1);
  // Zahlungsbereitschaft: Rahmen knapp oder Eskalation = Marktpreis; freier Rahmen oder Einmalgeld = höher; dazu Auftrag oder Druck = höchste
  let pay = L.stage >= 1 || x.free < 0.05 ? 0 : x.free >= 0.1 || L.oneOff > 0 ? 1 : 0;
  if (pay >= 1 && useTrust && (x.sportTask || trust < 45)) pay = 2;
  // Absicherung: Grundstufe aus der Risikofreude (vorsichtig = flexibel); Klassenerhalt oder Konto nahe der Untergrenze → flexibler
  let hedge = st.risk === 'careful' ? 2 : st.risk === 'mid' ? 1 : 0;
  if (x.survival || club.finances.balance < L.lower) hedge = Math.min(2, hedge + 1);
  // Kaderbreite: Eskalation = Mindestbesetzung, Einmalgeld = mit Reserve, sonst Soll (ohne Trägheit, E40b)
  const depth = L.stage >= 1 ? 0 : L.oneOff > 0 ? 2 : 1;
  // Ab Stufe 1 schiebt das Vertrauen nicht Richtung mehr Ausgaben (E40c)
  if (L.stage >= 1) pay = 0;
  return { horizon: step(cur.horizon, horizon), pay: step(cur.pay, pay), hedge: step(cur.hedge, hedge), depth };
}

// ── Instrumente der Leitlinien (Werte je Stufe, vorläufig; Eichung nach der Gesamtmessung) ─────────────────────────

export const SQUAD = {
  /** Zahlungsbereitschaft: Aufschlag auf den Marktpreis (Obergrenze im Bieterwettstreit) und Zahl der Nachbesserungen je Stufe */
  PAY_FACTOR: [0, 0.5, 1] as number[], // × SALARY_MARKET.BID_MAX
  RAISES: [1, 2, 3] as number[],
  /** Absicherung: höchster Anteil eines Einzelvertrags am Rahmen je Stufe (fest · normal · flexibel) */
  MAX_CONTRACT: [0.15, 0.12, 0.1] as number[],
  /** Kaderbreite: Zuschlag auf das Soll (F, D) je Stufe; Mindestbesetzung bei Stufe 0 */
  DEPTH_EXTRA: [0, 0, 1] as number[],
  /** Antrag „sportliche Chance“: Platz höchstens so weit vom Zielplatz der nächsten Stufe; Kandidat mindestens so viel besser als der Schwächste */
  REQUEST_REACH: 2, REQUEST_MARGIN: 1.5,
  /** Antrag „Ersatz“: Stammspieler (Top-N der Gruppe nach Stärke) fällt mindestens so viele Tage aus */
  REQUEST_STARTERS: { F: 9, D: 4, G: 1 } as Record<'F' | 'D' | 'G', number>, REQUEST_OUT_DAYS: 30,
  /** Eiszeit für Junge (E28): Vorsprung bei der Aufstellung für Spieler bis YOUNG_AGE je Stufe des Zeithorizonts (Auswahlwert-Punkte) */
  YOUNG_AGE: 22, YOUNG_BONUS: [0, 4, 10] as number[],
};

/** Bietfaktor auf den Marktpreis nach Zahlungsbereitschaft (E12); Verlängerung eigener Leistungsträger eine Stufe höher (E40f) */
export const payFactor = (g: Guide, ownKey = false) => 1 + SALARY_MARKET.BID_MAX * SQUAD.PAY_FACTOR[Math.min(2, g.pay + (ownKey ? 1 : 0))];

/** Zielgröße je Gruppe nach Kaderbreite */
export function squadTarget(g: Guide): Record<'F' | 'D' | 'G', number> {
  if (g.depth === 0) return { ...AI_MONEY.CUT_KEEP };
  const x = SQUAD.DEPTH_EXTRA[g.depth];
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

/** Spielraum für einen Antrag: erwarteter Fall darf in den Korridor greifen, nie unter die Untergrenze (E29a) */
export const requestRoom = (club: Club, outlook: number) => (club.lead && club.lead.stage === 0 ? Math.max(0, outlook - club.lead.lower) : 0);

/** E28: Option für die Aufstellung des KI-Trainers nach der Leitlinie Zeithorizont (null = kein Vorsprung) */
export function youngOption(world: World, club: Club): { born: string; bonus: number } | undefined {
  if (!club.lead || club.controller.type !== 'ai') return undefined;
  const bonus = SQUAD.YOUNG_BONUS[club.lead.guide.horizon] ?? 0;
  // K-18 3b: mit Saisonalter zählt der Jahrgang (Saisonalter bis YOUNG_AGE), sonst das Tagesalter
  const born = k18('SEASON_AGE') ? `${world.season - SQUAD.YOUNG_AGE - 1}-12-31` : `${Number(world.date.slice(0, 4)) - SQUAD.YOUNG_AGE - 1}${world.date.slice(4)}`;
  return bonus ? { born, bonus } : undefined;
}
