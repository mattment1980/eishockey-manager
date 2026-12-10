/**
 * K-18 U23-Regel: Jahrgang (Saisonalter), Altersklassen und die **eine** Prüfung der Aufstellung für Ausländer- und U23/U21-Regel (1l).
 * Blattdatei (nur Konfiguration und Typen) – wird von Aufstellung, Personalnot, Markt, Planung und Oberfläche genutzt.
 * Regeln: `docs/u23-regel.md`; Stellschrauben `config/k18.ts`.
 *
 * Zählweise (1a–1f): Auf dem Spielbericht stehen 18 Feldspieler. In Liga 1 sind 3 Plätze deutschen U23-Feldspielern vorbehalten
 * (einer davon darf ein U24 sein) – höchstens 15 Feldspieler sind also „Ältere“ (ab 24, Ausländer, U24 über dem einen Platz).
 * In Liga 2 sind es 3 Plätze für U23, davon 2 für U21. Ein Pflichtplatz, den niemand besetzen kann, bleibt leer: Dann reicht es
 * nicht für vier Sturmreihen, gespielt wird mit drei (15 Feldspieler erfüllen die Regel immer). Gesperrt wird nie.
 */
import type { Matchplan, Player } from '@ehm/schema';
import { K18, k18 } from './config/k18.ts';
import { ageOn } from './ratings.ts';

export interface YoungSlots { u23: number; u21: number; u24: number }
export type YoungClass = 'u21' | 'u23' | 'u24';

/** Feldspieler auf dem Spielbericht bei voller Aufstellung */
export const GAME_SKATERS = 18;

/** Saisonalter (Jahrgangsprinzip, 1e/3b): Saison-Startjahr minus Geburtsjahr; fest für die ganze Saison */
export const seasonAge = (p: Pick<Player, 'birthDate'>, season: number): number => season - Number(p.birthDate.slice(0, 4));

/**
 * Alter für Markt und Planung (3b): mit Schalter `SEASON_AGE` das Saisonalter der Saison `season`, sonst das Tagesalter `dayAge`
 * (wie vor K-18). Entwicklung, Körper und Anzeige rechnen weiter mit dem echten Alter und rufen das hier nicht.
 */
export const planAge = (p: Pick<Player, 'birthDate'>, season: number, dayAge: number): number => (k18('SEASON_AGE') ? seasonAge(p, season) : dayAge);

/** Saison (Startjahr) zu einem Datum: Saisonwechsel am 01.08. */
export const seasonOfDate = (date: string): number => { const y = Number(date.slice(0, 4)); return Number(date.slice(5, 7)) >= 8 ? y : y - 1; };

/**
 * Alter für die Markt- und Planungsschicht (3b, N9): mit Schalter `SEASON_AGE` das Saisonalter der Saison, in die `date` fällt
 * (alle Grenzen springen einmal im Jahr, am Saisonwechsel), sonst das Tagesalter wie vor K-18. Entwicklung, Körper (Verletzung,
 * Abbau, Karriereende) und Anzeige rechnen weiter mit `ageOn`.
 */
export const marketAge = (birthDate: string, date: string): number => (k18('SEASON_AGE') ? seasonOfDate(date) - Number(birthDate.slice(0, 4)) : ageOn(birthDate, date));

/**
 * Obergrenze der Altersgruppe „jung“ am Markt (Segment, Potenzialaufschlag): mit Saisonalter = U23 der Regel (einen Jahrgang
 * schmaler als vorher, 3b), sonst der bisherige Wert `fallback` (SALARY_MARKET.YOUNG_MAX).
 */
export const youngMaxAge = (fallback: number): number => (k18('SEASON_AGE') ? K18.AGE_U23 : fallback);

/** Altersklasse eines Spielers in einer Saison (ohne Blick auf Pass und Position); null = älter */
export function ageClass(p: Pick<Player, 'birthDate'>, season: number): YoungClass | null {
  const a = seasonAge(p, season);
  return a <= K18.AGE_U21 ? 'u21' : a <= K18.AGE_U23 ? 'u23' : a === K18.AGE_U24 ? 'u24' : null;
}

/** Klasse für die Pflichtplätze: nur Feldspieler (1d) mit dem Pass der Heimatnation (1f, Doppelpass zählt) */
export function youngClass(p: Pick<Player, 'birthDate' | 'position' | 'nationalities'>, season: number, nation: string): YoungClass | null {
  if (p.position === 'G' || !p.nationalities.includes(nation)) return null;
  return ageClass(p, season);
}

/** Fällt der Spieler in der nächsten Saison aus den Pflichtplätzen heraus? (Kennzeichen Kader/Markt, 6a) */
export const dropsOutNext = (p: Pick<Player, 'birthDate' | 'position' | 'nationalities'>, season: number, nation: string, slots: YoungSlots): boolean => {
  const now = youngClass(p, season, nation), next = youngClass(p, season + 1, nation);
  if (!now) return false;
  const counts = (c: YoungClass | null) => c === 'u21' || c === 'u23' || (c === 'u24' && slots.u24 > 0);
  return counts(now) && !counts(next);
};

export interface RuleCheck {
  /** Feldspieler mit Eiszeit */
  skaters: number;
  imports: number;
  /** Ausländer über dem Limit */
  importsOver: number;
  /** besetzte Pflichtplätze (U23 einschließlich angerechnetem U24) und darunter U21 */
  u23: number; u21: number;
  /** verlangt (0 = keine Regel) */
  needU23: number; needU21: number;
  /** fehlende Pflichtplätze bei dieser Aufstellung (0 = Regel erfüllt) */
  missing: number;
  ok: boolean;
}

export interface CheckRules { importSlotsGame: number; young?: YoungSlots }
export interface CheckContext {
  season: number;
  /** Heimatnation (`homeNation`) */
  nation: string;
  /** Spieler, die für die Pflicht nicht zählen: Platzhalter der Personalnot (1j-3), Hochgezogene unter der Lizenzschwelle (1g) */
  noCount?: ReadonlySet<string>;
}

/** Die gemeinsame Prüfung: Ausländer- und U23/U21-Regel für die Spieler mit Eiszeit (Feldspieler) und die Torhüter */
export function checkDressed(skaters: Player[], goalies: Player[], rules: CheckRules, ctx: CheckContext): RuleCheck {
  const imports = [...skaters, ...goalies].filter((p) => !p.nationalities.includes(ctx.nation)).length;
  const importsOver = Math.max(0, imports - rules.importSlotsGame);
  const y = rules.young;
  let u21 = 0, u23 = 0, u24 = 0;
  for (const p of skaters) {
    if (ctx.noCount?.has(p.id)) continue;
    const c = youngClass(p, ctx.season, ctx.nation);
    if (c === 'u21') u21++; else if (c === 'u23') u23++; else if (c === 'u24') u24++;
  }
  if (!y) return { skaters: skaters.length, imports, importsOver, u23: u21 + u23, u21, needU23: 0, needU21: 0, missing: 0, ok: importsOver === 0 };
  const credited = u21 + u23 + Math.min(u24, y.u24);
  // höchstens (18 − Pflichtplätze) Ältere; höchstens (18 − U21-Plätze) Spieler, die nicht U21 sind
  const missA = Math.max(0, skaters.length - credited - (GAME_SKATERS - y.u23));
  const missB = Math.max(0, skaters.length - u21 - (GAME_SKATERS - y.u21));
  const missing = Math.max(missA, missB);
  return { skaters: skaters.length, imports, importsOver, u23: credited, u21, needU23: y.u23, needU21: y.u21, missing, ok: importsOver === 0 && missing === 0 };
}

/** Kennungen der Feldspieler mit Eiszeit (Reihen mit Anteil 0 – „Reihe ohne Eiszeit“ – zählen nicht) */
export function dressedSkaterIds(plan: Matchplan): string[] {
  const ids = new Set<string>();
  plan.forwardLines.forEach((l, i) => { if ((plan.forwardShares[i] ?? 0) > 0) for (const id of l) ids.add(id); });
  plan.defensePairs.forEach((l, i) => { if ((plan.defenseShares[i] ?? 0) > 0) for (const id of l) ids.add(id); });
  return [...ids];
}

/** Die gemeinsame Prüfung für einen Plan; Spieler, die `byId` nicht kennt, werden übergangen */
export function checkPlan(plan: Matchplan, byId: ReadonlyMap<string, Player>, rules: CheckRules, ctx: CheckContext): RuleCheck {
  const pick = (ids: string[]) => ids.map((id) => byId.get(id)).filter((p): p is Player => !!p);
  return checkDressed(pick(dressedSkaterIds(plan)), pick([...new Set(plan.goalies)]), rules, ctx);
}

/** Sturmreihen ohne Eiszeit (heute höchstens die vierte) */
export const missingLines = (plan: Pick<Matchplan, 'forwardShares'>): number => plan.forwardShares.filter((s) => !(s > 0)).length;

/**
 * Kosten von drei Reihen (1m) in Anzeigepunkten der Mannschaftsstärke: Abschlag je Sturmreihe ohne Eiszeit. Die Engine rechnet die
 * Müdigkeit selbst – der Abschlag gilt nur, wo mit `teamStrength` gerechnet wird (gewürfeltes Spiel, Bewertungen der KI).
 */
export function threeLinesCost(plan: Pick<Matchplan, 'forwardShares'>, level: number): number {
  if (!k18('THREE_LINES_COST')) return 0;
  return missingLines(plan) * (K18.LINE_COST[level] ?? K18.LINE_COST[3] ?? 0);
}
