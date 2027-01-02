import { clubOf, playClubId, contractedTo } from '../base/index.ts';
import { loanPartnerThisSeason, seasonClubOf } from '../base/index.ts';
import { youthDevFactors } from '../academy/index.ts';
import { athleticsGain, ATHLETIC_ATTRS } from '../base/index.ts';
import { staffLevel } from '../people/index.ts';
import { ACADEMY } from '../config/youth.ts';
import { compOf, fixturesOfClub, formatDate, levelOfClub, marketAge, nextLeagueOf, niveauOf, talentsOn } from '../base/index.ts';
import type { World, Player, SkaterAttribute, GoalieAttribute, TestDay } from '@ehm/schema';
import { SKATER_ATTRIBUTES, GOALIE_ATTRIBUTES } from '@ehm/schema';
import { overall, toDisplay, ageOn, talentStars } from '../base/index.ts';
import { hash01, monthsBetween, monthKey } from '../base/index.ts';
import { hasTrait } from '../team/index.ts';
import { trainingDev, clearTrainingLog } from './training.ts';
import { planOf, planWeights, advanceRetrain, isRestPlan } from './summerPlans.ts';
import { isHuman } from '../base/index.ts';
import { DEV } from '../config/development.ts';
import { CLIMB } from '../config/talents.ts';
import { DEV_TRAITS } from '../config/development.ts';
import { BOARD } from '../config/board.ts';
import { seasonScore } from './seasonScore.ts';

/**
 * Spielerentwicklung und Alterung (Konzept „spielerentwicklung“):
 * - Während der Saison (September bis April) monatlich kleine Schritte, im Sommer zwei große (Z-3): Saisonbewertung bei den
 *   Exit-Gesprächen (Eishockey-Werte, Notenschnitt) und Leistungstest am 01.08. (Athletik, Sommerplan, Motivation).
 * - Junge Spieler wachsen Richtung Potenzial; Talent bestimmt die Obergrenze UND das Tempo.
 * - Treiber: Alter, Eiszeit, Trainer (Entwicklung, „Ausbilder“), Mentor im Team, Perfektionist, Professionalität.
 * - Physis entwickelt sich früh und baut ab etwa 30 ab; Technik später; mentale Werte wachsen am längsten.
 * Alle Werte bleiben ganzzahlig: Bruchteile werden deterministisch gerundet (Zufall aus Spieler, Monat, Attribut).
 */

export { DEV };

/** Liga-Stufe für die Entwicklung – nur mit mehreren spielenden Ligen (eine Liga allein hat keine Grenze) */
function devLevel(world: World, clubId: string | null | undefined): number | null {
  if (!clubId || !world.clubs.some((c) => c.id === clubId)) return null;
  const playable = world.leagues.filter((l) => l.playable);
  if (playable.length < 2) return null;
  return levelOfClub(world, clubId);
}

/** Entwicklungsgrenze eines Vereins (null = keine) */
export function devCapOfClub(world: World, clubId: string | null | undefined): number | null {
  return capAt(world, devLevel(world, clubId));
}

/** Entwicklungsgrenze einer Ligaebene (null = keine: oberste Liga oder nur eine spielende) */
function capAt(world: World, level: number | null): number | null {
  if (level === null || !world.leagues.some((l) => l.playable && l.level < level)) return null;
  return (talentsOn('CAP') ? niveauOf(world, level)?.top : undefined) ?? DEV.LEVEL_CAP[level] ?? null;
}

/** Ebene, in der ein Verein in der neuen Saison spielt: Ein Aufsteiger ist schon die höhere Liga, ein Absteiger nicht mehr */
function climbLevel(world: World, clubId: string): number | null {
  const level = devLevel(world, clubId);
  return level !== null && talentsOn('OPTION') ? nextLeagueOf(world, clubId).level : level;
}

/** Kann er in der nächsthöheren Liga mithalten? Junge mit ihrem Potenzial, Ältere mit ihrer heutigen Stärke gegen den Ligaschnitt (E-A2.0, E-A2.1) */
function reachesAbove(world: World, p: Player, level: number | null): boolean {
  const up = level === null || level <= 1 ? null : niveauOf(world, level - 1);
  return !!up && (marketAge(p.birthDate, world.date) <= CLIMB.AGE_MAX ? p.hidden.potential : overall(p)) >= up.avg;
}

/** Zu gut für die Liga dieses Vereins und gut genug für die nächste: Er will dort hin */
export function wantsUp(world: World, p: Player, clubId = p.contract?.clubId): boolean {
  if (!talentsOn('OPTION')) return aboveLeagueCap(world, p, clubId);
  if (!clubId) return false;
  const level = climbLevel(world, clubId), cap = capAt(world, level);
  return cap !== null && overall(p) >= cap && reachesAbove(world, p, level);
}

/** Fehlt ihm bei diesem Verein die höhere Liga? Beim eigenen Verein erfüllt die Aufstiegsoption den Wunsch */
export function missesClimb(world: World, p: Player, clubId: string): boolean {
  return wantsUp(world, p, clubId) && !givesOption(world, p, clubId);
}

/** Verlängert er bei diesem Verein mit Aufstiegsoption? */
export const givesOption = (world: World, p: Player, clubId: string): boolean => talentsOn('OPTION') && contractedTo(p, clubId) && climbView(world, p, clubId) === 'same';

/**
 * Junger Spieler mit Luft nach oben, der nahe an der Entwicklungsgrenze seiner Liga steht oder darüber: Er will in eine höhere Liga.
 * Eine Stelle für alle Regeln dazu (Vertragsdauer, Seitwärtswechsel, Nachlass).
 */
export function outgrows(world: World, p: Player): boolean {
  if (!talentsOn('CLIMB') || !p.contract || p.youth || marketAge(p.birthDate, world.date) > CLIMB.AGE_MAX) return false;
  const ovr = overall(p);
  if (p.hidden.potential - ovr < CLIMB.ROOM) return false;
  const level = climbLevel(world, p.contract.clubId), cap = capAt(world, level);
  return cap !== null && ovr >= cap - CLIMB.NEAR && (!talentsOn('OPTION') || reachesAbove(world, p, level));
}

/** Angebot eines Vereins aus Sicht eines solchen Talents: `up` = nächste Saison höhere Liga, `same` = eigene oder tiefere; null = kein solches Talent */
export function climbView(world: World, p: Player, clubId: string): 'up' | 'same' | null {
  if (!outgrows(world, p)) return null;
  return nextLeagueOf(world, clubId).level < climbLevel(world, p.contract!.clubId)! ? 'up' : 'same';
}

/** Warum das Talent ein Angebot aus seiner Liga (noch) nicht annimmt; null = kein Einwand */
export function climbRefusal(world: World, p: Player, clubId: string, years = 1): string | null {
  if (climbView(world, p, clubId) !== 'same') return null;
  // Beim eigenen Verein jederzeit: Die Aufstiegsoption hält ihm den Weg nach oben offen
  if (world.date < `${world.season + 1}-${CLIMB.WAIT_UNTIL}` && !givesOption(world, p, clubId)) return `will höher spielen und wartet bis ${formatDate(`${world.season + 1}-${CLIMB.WAIT_UNTIL}`)} auf ein Angebot aus einer höheren Liga`;
  return years > 1 ? 'will höher spielen und unterschreibt in dieser Liga nur noch für ein Jahr' : null;
}

/** Spieler liegt über der Entwicklungsgrenze seiner Liga – er stagniert und will in eine höhere Liga */
export function aboveLeagueCap(world: World, p: Player, clubId = p.contract?.clubId): boolean {
  const cap = devCapOfClub(world, clubId);
  return cap !== null && overall(p) >= cap;
}

/** Ligafaktor auf das Wachstum (Grenze bzw. schnellere Entwicklung in höheren Ligen) */
function leagueGrowth(world: World, clubId: string | null | undefined, ovr: number, growth: number): number {
  const level = devLevel(world, clubId);
  if (level === null) return growth;
  const boost = DEV.LEVEL_BOOST[level];
  let g = boost && ovr >= boost.from ? growth * boost.factor : growth;
  const cap = devCapOfClub(world, clubId);
  if (cap !== null && g > 0) {
    const room = Math.max(0, cap - ovr);
    g = g <= room ? g : room + (g - room) * DEV.CAP_STALL;
  }
  return g;
}

type Cls = 'physical' | 'technical' | 'mental' | 'fixed';

const SKATER_CLASS: Record<SkaterAttribute, Cls> = {
  skating: 'physical', agility: 'physical', strength: 'physical', stamina: 'physical',
  puckHandling: 'technical', passing: 'technical', shotPower: 'technical', shotAccuracy: 'technical', faceoffs: 'technical',
  defPositioning: 'technical', stickChecking: 'technical', bodyChecking: 'technical', shotBlocking: 'technical',
  hockeyIQ: 'mental', anticipation: 'mental', composure: 'mental', workRate: 'mental',
  discipline: 'fixed', leadership: 'fixed',
};
const GOALIE_CLASS: Record<GoalieAttribute, Cls> = {
  reflexes: 'physical', agility: 'physical',
  positioning: 'technical', lowShots: 'technical', glove: 'technical', blocker: 'technical', reboundControl: 'technical', puckPlaying: 'technical',
  concentration: 'mental', composure: 'mental',
};

/** Wachstumsfaktor nach Alter und Attributklasse (0 … 1) */
export function growthByAge(age: number, cls: Cls, p?: Player): number {
  if (cls === 'fixed') return 0;
  // P-12 Spätzünder: Technik und Mental wachsen länger
  if (p && cls !== 'physical' && hasTrait(p, 'spaetzuender')) age -= DEV_TRAITS.spaetzuender.GROWTH_LATER;
  const g = DEV.GROWTH_AGE[cls === 'physical' || cls === 'technical' ? cls : 'mental'];
  for (const [upTo, f] of g.steps) if (age <= upTo) return f;
  return g.rest;
}

/** Abbau je Jahr in internen Punkten */
export function declineByAge(age: number, cls: Cls, p?: Player): number {
  // P-12 Athlet baut körperlich später ab, Schlendrian früher
  const shift = p ? (hasTrait(p, 'athlet') ? DEV_TRAITS.athlet.DECLINE_LATER : 0) - (hasTrait(p, 'schlendrian') ? DEV_TRAITS.schlendrian.DECLINE_EARLIER : 0) : 0;
  if (cls === 'physical') return Math.max(0, age - DEV.DECLINE_PHYSICAL_FROM - shift) * DEV.DECLINE_PHYSICAL;
  if (cls === 'technical') return Math.max(0, age - DEV.DECLINE_TECH_FROM) * DEV.DECLINE_TECH;
  if (cls === 'mental') return Math.max(0, age - DEV.DECLINE_MENTAL_FROM) * DEV.DECLINE_MENTAL;
  return 0;
}

export const talentSpeed = (potential: number) => DEV.TALENT_MIN + (talentStars(potential) - 0.5) * DEV.TALENT_PER_STAR;

/** Gründe für das Entwicklungstempo (für Anzeige und Bericht) */
export interface DevFactors {
  age: number;
  talent: number;
  playtime: number;
  coach: number;
  mentor: number;
  personality: number;
  /** Training: Umfang der Einheiten und Einzeltraining (nur während der Saison) */
  training: number;
  /** Produkt aller Faktoren */
  total: number;
  /** Abstand zum Potenzial (intern) */
  gap: number;
  /** Liga: schnellere Entwicklung starker Spieler in höheren Ligen (1 = keine) */
  league: number;
  /** Entwicklungsgrenze der Liga (intern), null = keine */
  cap: number | null;
  /** über der Grenze: stagniert, will in eine höhere Liga */
  capped: boolean;
  /** junger Spieler, der seiner Liga entwächst (nahe an der Grenze oder darüber) */
  near: boolean;
}

/** Eiszeitfaktor aus der laufenden Saison (Tribüne bremst, viel Eiszeit fördert) */
function playtimeFactor(world: World, p: Player): number {
  if (!p.contract) return DEV.PLAY_FREE; // vereinslos: nur Eigentraining
  const part = loanPartnerThisSeason(world, p);
  let st = compOf(world, p.contract.clubId)?.stats.regular[p.id];
  let played = fixturesOfClub(world, p.contract.clubId).filter((f) => f.result && f.stage === 'regular').length;
  if (part) {
    // K-18 Stufe 2 (3a): Eiszeit über Stammverein und Partner zusammen; Spiele des Vereins, bei dem er mehr gespielt hat
    const a = st, b = compOf(world, part)?.stats.regular[p.id];
    st = a || b ? { ...(a ?? b)!, gp: (a?.gp ?? 0) + (b?.gp ?? 0), toi: (a?.toi ?? 0) + (b?.toi ?? 0), gs: (a?.gs ?? 0) + (b?.gs ?? 0) } : undefined;
    played = fixturesOfClub(world, seasonClubOf(world, p)!).filter((f) => f.result && f.stage === 'regular').length;
  }
  if (played < DEV.PLAY_START_GAMES) return 1; // Saison hat kaum begonnen
  if (!st || st.gp === 0) return DEV.PLAY_NONE;
  const share = st.gp / played;
  if (p.position === 'G') return DEV.PLAY_GOALIE_BASE + DEV.PLAY_GOALIE_SPAN * Math.min(1, st.gs / Math.max(1, played * DEV.PLAY_GOALIE_SHARE));
  const minutes = st.toi / 60 / st.gp;
  return (DEV.PLAY_BASE + DEV.PLAY_SPAN * share) * (DEV.PLAY_MINUTES.find(([from]) => minutes >= from)?.[1] ?? DEV.PLAY_MINUTES_REST);
}

/** Faktoren des Entwicklungstempos eines Spielers */
export function devFactors(world: World, p: Player, date: string, withTraining = true, clubId: string | undefined = playClubId(p)): DevFactors {
  const age = ageOn(p.birthDate, date);
  const staff = clubId ? world.staff.filter((s) => contractedTo(s, clubId)) : [];
  const devCoach = staff.filter((s) => s.role === 'assistantCoach' || s.role === 'youthCoach' || s.role === 'goalieCoach').reduce((m, s) => Math.max(m, toDisplay(s.ratings.development)), 0) || DEV.COACH_NONE;
  const ausbilder = staff.some((s) => s.traits.some((t) => t.id === 'ausbilder' && t.strength >= DEV.AUSBILDER_MIN));
  const coachPro = (DEV.COACH_BASE + (devCoach / 20) * DEV.COACH_SPAN) * (ausbilder && age <= DEV.YOUNG_UNTIL ? DEV.AUSBILDER : 1);
  const mentorHere = clubId && age <= DEV.YOUNG_UNTIL
    ? world.players.some((m) => m.id !== p.id && playClubId(m) === clubId && hasTrait(m, 'mentor') && ageOn(m.birthDate, date) >= DEV.MENTOR_FROM)
    : false;
  const mentor = mentorHere ? DEV.MENTOR : 1;
  const personality = (DEV.PERSONALITY_BASE + (p.psyche.professionalism / 200) * DEV.PERSONALITY_SPAN) * (hasTrait(p, 'perfektionist') ? DEV.PERFEKTIONIST : 1)
    * (hasTrait(p, 'schlendrian') ? DEV_TRAITS.schlendrian.DEV : 1); // P-12 Schlendrian
  const talent = talentSpeed(p.hidden.potential);
  // Jugendspieler (S-01): Spielzeit im Jugendteam und Entwicklungsfaktor der Akademie statt Profi-Spielzeit/Trainer
  const yf = youthDevFactors(world, p);
  const playtime = yf ? yf.playtime : playtimeFactor(world, p);
  const coach = yf ? yf.coach : coachPro;
  const training = (withTraining && clubId ? trainingDev(clubOf(world, clubId), p).factor : 1)
    * (withTraining && clubId && hasTrait(p, 'trainingsweltmeister') ? DEV_TRAITS.trainingsweltmeister.TRAIN_DEV : 1); // P-12
  const ovr = overall(p);
  const level = devLevel(world, clubId);
  const boost = level !== null ? DEV.LEVEL_BOOST[level] : undefined;
  const league = boost && ovr >= boost.from ? boost.factor : 1;
  const cap = devCapOfClub(world, clubId);
  const capped = cap !== null && ovr >= cap && p.hidden.potential > ovr;
  return { age, talent, playtime, coach, mentor, personality, training, league, cap, capped, near: outgrows(world, p), total: talent * playtime * coach * mentor * personality * training * league * (capped ? DEV.CAP_STALL : 1), gap: Math.max(0, p.hidden.potential - ovr) };
}

type AttrMap = Record<string, number>;

/** Attribute eines Spielers mit ihren Klassen */
function attrsOf(p: Player): { group: 'skater' | 'goalie'; keys: readonly string[]; cls: Record<string, Cls> }[] {
  const out: { group: 'skater' | 'goalie'; keys: readonly string[]; cls: Record<string, Cls> }[] = [{ group: 'skater', keys: SKATER_ATTRIBUTES, cls: SKATER_CLASS }];
  if (p.position === 'G' && p.goalie) out.push({ group: 'goalie', keys: GOALIE_ATTRIBUTES, cls: GOALIE_CLASS });
  return out;
}

/** Deterministisch runden: 2,3 wird mit 30 % Wahrscheinlichkeit zu 3 */
const roundBy = (v: number, key: string) => {
  const f = Math.floor(v);
  return f + (hash01(key) < v - f ? 1 : 0);
};

/**
 * Monatlicher Entwicklungsschritt in der Saison: `share` = Anteil eines Jahres (Monat ≈ 0,04).
 * Die beiden Sommerschritte (Saisonbewertung, Leistungstest) stehen weiter unten.
 */
export function developPlayer(world: World, p: Player, date: string, share: number, tag: string): Player {
  const f = devFactors(world, p, date, true);
  // Trainingsschwerpunkte verschieben, welche Attribute wachsen
  const owner = p.contract ? clubOf(world, p.contract!.clubId) : undefined;
  const tw = owner ? trainingDev(owner, p).weights : {};
  const ageG = p.position === 'G' ? f.age - DEV.GOALIE_AGE_SHIFT : f.age;
  const ovr = overall(p);
  const gap = Math.max(0, p.hidden.potential - ovr);
  // gewünschter Zuwachs der Gesamtstärke in diesem Schritt
  // Ligafaktoren (Grenze, schnellere Entwicklung oben) wirken erst unten in `leagueGrowth`
  const baseTotal = f.talent * f.playtime * f.coach * f.mentor * f.personality * f.training;
  let growth = gap * DEV.YEAR_RATE * share * baseTotal;
  // Jugendspieler (S-01): Zuwachs je Jahr begrenzt
  if (p.youth && !p.contract) growth = Math.min(growth, ACADEMY.MAX_GAIN_YEAR * share);
  growth = leagueGrowth(world, playClubId(p), ovr, growth);
  const noise = (k: string) => DEV.NOISE_MIN + hash01(`${tag}:${p.id}:${k}`) * DEV.NOISE_SPAN;
  // S-02a: Athletiktrainer × Kraftraum steigern in der Saison den Zuwachs der Athletik-Attribute
  const ath = owner ? athleticsGain(owner, staffLevel(world, owner.id, 'athleticsCoach')) : 1;
  const next = { skater: { ...p.skater } as AttrMap, goalie: p.goalie ? ({ ...p.goalie } as AttrMap) : undefined };

  for (const g of attrsOf(p)) {
    const vals = g.group === 'skater' ? next.skater : next.goalie!;
    // Wachstum auf die Attribute verteilen: nach Altersfaktor der Klasse, normiert, damit die Gesamtstärke ≈ growth steigt
    const weights = g.keys.map((k) => growthByAge(ageG, g.cls[k], p) * (tw[k] ?? 1));
    const mean = weights.reduce((a, b) => a + b, 0) / Math.max(1, weights.filter((w) => w > 0).length || 1);
    g.keys.forEach((k, i) => {
      let delta = mean > 0 ? growth * (weights[i] / mean) * noise(k) * (ATHLETIC_ATTRS.has(k) ? ath : 1) : 0;
      // Frust: unzufriedene Spieler (z. B. Stars ohne Eiszeit) verlieren in der Saison an Stärke
      if (p.condition.morale < DEV.FRUST_BELOW) delta -= DEV.FRUST_RATE * ((DEV.FRUST_BELOW - p.condition.morale) / DEV.FRUST_BELOW) / DEV.SEASON_MONTHS;
      if (k === 'leadership') delta += (f.age >= DEV.LEADERSHIP_FROM ? DEV.LEADERSHIP_OLD : DEV.LEADERSHIP_YOUNG) * share;
      if (k === 'discipline') delta += (hash01(`${tag}:${p.id}:disz`) - 0.5) * DEV.DISCIPLINE_SWING * share;
      const v = vals[k] + roundBy(delta, `${tag}:${p.id}:${k}:r`);
      vals[k] = Math.max(1, Math.min(200, v));
    });
  }
  return capToPotential(p, ovr, freezeGoalieSkater(p, next));
}

/** Torhüter: Feldspielerwerte sind Nebensache, nur Ruhe/Führung/Disziplin zählen – nicht künstlich wachsen lassen */
function freezeGoalieSkater(p: Player, next: { skater: AttrMap; goalie?: AttrMap }): Player {
  if (p.position === 'G') {
    for (const k of SKATER_ATTRIBUTES) if (k !== 'composure' && k !== 'leadership' && k !== 'discipline') next.skater[k] = p.skater[k];
  }
  return { ...p, skater: next.skater as Player['skater'], goalie: next.goalie as Player['goalie'] };
}

/** nie über das Potenzial hinaus wachsen (Abbau bleibt möglich) */
function capToPotential(p: Player, ovr: number, np: Player): Player {
  return overall(np) > Math.max(ovr, p.hidden.potential) ? { ...np, skater: p.skater, goalie: p.goalie } : np;
}

// ---------------------------------------------------------------- Entwicklung in zwei Schritten (Z-3)
//
// Der große Sommerschritt ist geteilt: Die **Saisonbewertung** (am Tag der Exit-Gespräche, alle Vereine) bewegt nur die
// Eishockey-Werte (Technik, Defensive, Mentales; Torhüter Stellungsspiel, Technik, Konzentration, Ruhe) – mit dem Notenschnitt
// (S-23). Der **Leistungstest** am 01.08. bewegt nur die Athletik (Eislaufen, Beweglichkeit, Kraft, Ausdauer; Torhüter Reflexe,
// Beweglichkeit) – mit Sommerplan, Sommer-Motivation aus dem Exit-Gespräch, Urlaub, Sommerform und Altersabbau.
// Beide Schritte rechnen den Zuwachs wie früher der gemeinsame Sommerschritt und nehmen sich ihren Teil davon; der
// Leistungstest gleicht je Spieler aus (`REVIEW_WEIGHT`), sodass die Gesamtentwicklung je Jahr gleich bleibt.

export type SummerPart = 'review' | 'athletic';
const inPart = (cls: Cls, part: SummerPart) => (part === 'athletic' ? cls === 'physical' : cls !== 'physical');

/** Sommer-Motivation eines Spielers aus seinem Exit-Gespräch (1 = neutral; KI-Vereine und Neuzugänge ohne Gespräch: 1) */
export function summerDrive(world: World, p: Player): number {
  const t = world.clubs.find((c) => c.summer?.talks[p.id])?.summer?.talks[p.id];
  const kar = hasTrait(p, 'karrierist') ? DEV_TRAITS.karrierist.DRIVE : 1; // P-12 Karrierist: mehr Antrieb im Sommer
  if (!t || (!t.answer && !t.reviewAnswer)) return kar;
  let m = (t.startMorale + t.reviewMorale) * DEV.DRIVE_PER_MORALE;
  if (m < 0) m *= (1 + DEV.DRIVE_DIVA * hasTrait(p, 'diva')) * (DEV.DRIVE_PRO_BASE - DEV.DRIVE_PRO * (p.psyche.professionalism / 200));
  return Math.max(DEV.DRIVE_MIN, Math.min(DEV.DRIVE_MAX, t.drive * t.reviewDrive * (1 + m) * kar));
}

/** Zuwachs je Attribut wie im früheren gemeinsamen Sommerschritt (ohne Zufall) und die Wirkung auf die Gesamtstärke */
function summerBase(world: World, p: Player, ageG: number, growth: number) {
  const base: { group: 'skater' | 'goalie'; key: string; cls: Cls; d: number }[] = [];
  for (const g of attrsOf(p)) {
    const weights = g.keys.map((k) => growthByAge(ageG, g.cls[k], p));
    const mean = weights.reduce((a, b) => a + b, 0) / Math.max(1, weights.filter((w) => w > 0).length || 1);
    g.keys.forEach((k, i) => base.push({ group: g.group, key: k, cls: g.cls[k], d: mean > 0 ? growth * (weights[i] / mean) : 0 }));
  }
  /** Gesamtstärke-Zuwachs, wenn nur die Attribute `part` (oder alle) wachsen */
  const gain = (part?: SummerPart) => {
    const sk: AttrMap = { ...p.skater }, gk: AttrMap | undefined = p.goalie ? { ...p.goalie } : undefined;
    for (const b of base) {
      if (part && !inPart(b.cls, part)) continue;
      if (p.position === 'G' && b.group === 'skater') continue;
      if (b.group === 'skater') sk[b.key] += b.d; else if (gk) gk[b.key] += b.d;
    }
    return overall({ ...p, skater: sk as Player['skater'], goalie: gk as Player['goalie'] }) - overall(p);
  };
  return { base, gain };
}

export interface DevReportLine {
  playerId: string;
  before: number;
  after: number;
  jump: boolean;
  /** Saisonbewertung: Notenschnitt, benotete Spiele, Urteil */
  grade?: number | null;
  games?: number;
  verdict?: 'limit' | 'flop' | null;
  /** Gründe als Kürzel (Anzeige) */
  reasons: string[];
}

/** Ein Sommerschritt (Saisonbewertung oder Leistungstest) für einen Spieler */
export function developSummerPart(world: World, p: Player, date: string, part: SummerPart, year: number): { player: Player; line: DevReportLine } {
  const tag = `sommer${year}`;
  // K-18 Stufe 2 (3a): Saisonbewertung mit Trainer und Mentor des Vereins mit mehr Spielen, Leistungstest beim Stammverein
  const f = devFactors(world, p, date, false, part === 'review' ? seasonClubOf(world, p) : p.contract?.clubId);
  const ageG = p.position === 'G' ? f.age - DEV.GOALIE_AGE_SHIFT : f.age;
  const ovr = overall(p);
  const gap = Math.max(0, p.hidden.potential - ovr);
  const reasons: string[] = [];
  const share = 1 - DEV.SEASON_SHARE;
  // Wirkung je Schritt: Saisonbewertung mit Leistung (S-23), Leistungstest mit Sommerplan, Motivation, Urlaub, Sommerform
  const sc = part === 'review' ? seasonScore(world, p) : null;
  const plan = part === 'athletic' ? planOf(world, p) : null;
  const drive = part === 'athletic' ? summerDrive(world, p) : 1;
  // Z-6: Trainingsplan im Urlaub (je Spieler, Manager-Vereine) statt „Entspannen“
  const vac = part === 'athletic' && plan && !isRestPlan(plan) && p.contract && isHuman(clubOf(world, p.contract!.clubId)) ? BOARD.PLANS_DEV : 1;
  const sform = part === 'athletic' ? summerFormOf(`${tag}:${p.id}`) : 1;
  const form = sform * drive * vac;
  const growthMod = sc ? Math.max(DEV.GRADE_GROWTH_MIN, Math.min(DEV.GRADE_GROWTH_MAX, 1 + DEV.GRADE_GROWTH * sc.score)) : form * (plan?.growth ?? 1);
  const declineMod = sc
    ? Math.max(DEV.GRADE_DECLINE_MIN, Math.min(DEV.GRADE_DECLINE_MAX, 1 - DEV.GRADE_DECLINE * sc.score))
    : (DEV.DECLINE_FORM_BASE - Math.min(DEV.DECLINE_FORM_CAP, form)) * (plan?.decline ?? 1);
  const baseTotal = f.talent * f.playtime * f.coach * f.mentor * f.personality;
  let growth = gap * DEV.YEAR_RATE * share * baseTotal * growthMod;
  // Entwicklungssprung (einmal je Sommer, verteilt auf beide Schritte)
  // P-12 Spätzünder: ab JUMP_FROM deutlich höhere Chance, dass „der Knoten platzt“
  const late = hasTrait(p, 'spaetzuender') > 0 && ageG >= DEV_TRAITS.spaetzuender.JUMP_FROM;
  const jump = gap > DEV.JUMP_GAP && (ageG <= DEV.JUMP_AGE || late) && hash01(`${tag}:${p.id}:sprung`) < DEV.JUMP_CHANCE * f.talent * (late ? DEV_TRAITS.spaetzuender.JUMP : 1);
  if (jump) growth += gap * DEV.JUMP_SHARE;
  // gute Saison: zusätzlicher Zuwachs auch nahe am Potenzial (darüber nie)
  if (sc && sc.score > 0) growth += Math.min(gap, DEV.GRADE_BONUS * sc.score);
  // Jugendspieler (S-01): Zuwachs je Jahr begrenzt
  if (p.youth && !p.contract) growth = Math.min(growth, ACADEMY.MAX_GAIN_YEAR * share);
  // Liga: im Sommer zählt schon der neue Verein (Vertrag ab der nächsten Saison)
  growth = leagueGrowth(world, part === 'review' && loanPartnerThisSeason(world, p) ? seasonClubOf(world, p) : p.nextContract?.clubId ?? p.contract?.clubId, ovr, growth);
  const { base, gain } = summerBase(world, p, ageG, growth);
  // Gewicht des Schritts: Saisonbewertung fest, Leistungstest gleicht aus (Gesamtentwicklung je Jahr bleibt gleich)
  let k: number = DEV.REVIEW_WEIGHT;
  if (part === 'athletic') {
    const gA = gain('athletic');
    k = gA > 1e-6 ? Math.max(DEV.ATHLETIC_K_MIN, Math.min(DEV.ATHLETIC_K_MAX, (gain() - DEV.REVIEW_WEIGHT * gain('review')) / gA)) : 0;
  }
  // Sommerplan (nur Athletik): Schwerpunkte verschieben den Zuwachs innerhalb der Athletik-Werte
  const pw = plan ? planWeights(plan) : {};
  const athl = base.filter((b) => inPart(b.cls, 'athletic') && b.d > 0);
  const planNorm = athl.length && plan ? athl.reduce((a, b) => a + b.d, 0) / Math.max(1e-9, athl.reduce((a, b) => a + b.d * (pw[b.key] ?? 1), 0)) : 1;
  const noise = (key: string) => DEV.NOISE_MIN + hash01(`${tag}:${part}:${p.id}:${key}`) * DEV.NOISE_SPAN;
  const pro = DEV.PRO_DECLINE_BASE - p.psyche.professionalism / DEV.PRO_DECLINE_DIV;
  const next = { skater: { ...p.skater } as AttrMap, goalie: p.goalie ? ({ ...p.goalie } as AttrMap) : undefined };
  let decl = 0;
  for (const b of base) {
    if (!inPart(b.cls, part)) continue;
    const vals = b.group === 'skater' ? next.skater : next.goalie!;
    let delta = k * b.d * (part === 'athletic' ? (pw[b.key] ?? 1) * planNorm : 1) * noise(b.key);
    const dl = declineByAge(ageG, b.cls, p) * pro * noise(`${b.key}:abbau`) * declineMod;
    delta -= dl;
    decl += dl;
    if (b.key === 'leadership') delta += (f.age >= DEV.LEADERSHIP_FROM ? DEV.LEADERSHIP_OLD : DEV.LEADERSHIP_YOUNG) * share;
    if (b.key === 'discipline') delta += (hash01(`${tag}:${p.id}:disz`) - 0.5) * DEV.DISCIPLINE_SWING * share;
    vals[b.key] = Math.max(1, Math.min(200, vals[b.key] + roundBy(delta, `${tag}:${part}:${p.id}:${b.key}:r`)));
  }
  const np = capToPotential(p, ovr, freezeGoalieSkater(p, next));
  const after = overall(np);
  // Gründe für die Anzeige
  if (jump && after - ovr > 3) reasons.push(late ? 'spaetzuender' : 'sprung');
  if (sc && sc.score >= 0.5) reasons.push('noten+');
  if (sc && sc.score <= -0.5) reasons.push('noten-');
  if (part === 'review' && f.playtime >= 1.1) reasons.push('eiszeit+');
  if (part === 'review' && f.playtime <= 0.85) reasons.push('eiszeit-');
  if (part === 'review' && f.coach >= 1.12) reasons.push('trainer');
  if (part === 'review' && f.mentor > 1) reasons.push('mentor');
  if (f.capped) reasons.push('grenze');
  if (gap <= 3 && after >= ovr) reasons.push('limit');
  if (decl >= 4) reasons.push('alter');
  if (plan && isRestPlan(plan) && isHuman(clubOf(world, p.contract?.clubId))) reasons.push('entspannt');
  else if (plan && plan.id !== 'balanced') reasons.push(`plan:${plan.id}`);
  if (part === 'athletic') {
    const talk = !!world.clubs.find((c) => c.summer?.talks[p.id]);
    if (drive >= 1.06) reasons.push('motiviert');
    if (drive <= 0.94) reasons.push(hasTrait(p, 'diva') ? 'diva' : 'unmotiviert');
    if (!talk && isHuman(world.clubs.find((c) => c.id === (p.nextContract?.clubId ?? p.contract?.clubId)))) reasons.push('neu');
    if (sform >= 1.4) reasons.push('form+');
    if (sform <= 0.65) reasons.push('form-');
  }
  const verdict = sc ? (sc.score >= DEV.VERDICT ? 'limit' : sc.score <= -DEV.VERDICT ? 'flop' : null) : null;
  return { player: np, line: { playerId: p.id, before: ovr, after, jump: jump && after - ovr > 3, grade: sc?.grade ?? null, games: sc?.games ?? 0, verdict, reasons } };
}

/** Sommerschritt für alle Spieler: Saisonbewertung (`review`) bzw. Leistungstest (`athletic`) */
export function developSummerStep(world: World, year: number, part: SummerPart, date: string): { world: World; report: Map<string, DevReportLine> } {
  const report = new Map<string, DevReportLine>();
  const players = world.players.map((p) => {
    // Wer erst für die neue Saison kam, kommt mit der Stärke, die er dann hat (Schicht 7)
    if ((p.arrival?.season ?? 0) > world.season) return p;
    const r = developSummerPart(world, p, date, part, year);
    report.set(p.id, r.line);
    return logHistory(r.player, date.slice(0, 7));
  });
  // Umschulungen machen im Sommer einen großen Schritt (≈ drei Monate, im Leistungstest)
  const w = { ...world, players };
  return { world: part === 'athletic' ? advanceRetrain(w, 3, date) : w, report };
}

/** Log-normaler Faktor mit Mittelwert 1 (deterministisch aus dem Schlüssel) */
export function summerFormOf(key: string): number {
  const u1 = Math.max(1e-6, hash01(`${key}:u1`)), u2 = hash01(`${key}:u2`);
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  const sd = DEV.SUMMER_FORM_SD;
  return Math.exp(z * sd - (sd * sd) / 2);
}

const monthIn = (month: string) => {
  const m = Number(month.slice(5, 7));
  return m >= 9 || m <= 4; // September bis April
};

/** Verlauf fortschreiben (ein Eintrag je Monat, höchstens 36) */
function logHistory(p: Player, month: string): Player {
  const h = p.dev.history.filter((x) => x.month !== month);
  return { ...p, dev: { ...p.dev, history: [...h, { month, ovr: Math.round(overall(p) * 10) / 10 }].slice(-36) } };
}

/** Monatliche Entwicklung für alle abgeschlossenen Monate zwischen zwei Daten (während der Saison) */
export function developMonths(world: World, from: string, to: string): World {
  const months = monthsBetween(monthKey(from), monthKey(to)).filter(monthIn);
  if (!months.length) return world;
  let players = world.players;
  for (const m of months) {
    const date = `${m}-28`;
    players = players.map((p) => logHistory(developPlayer({ ...world, players }, p, date, DEV.SEASON_SHARE / DEV.SEASON_MONTHS, m), m));
  }
  return advanceRetrain(clearTrainingLog({ ...world, players }), months.length, `${months[months.length - 1]}-28`);
}

/** Veränderung eines Attributs seit Saisonbeginn (für Pfeile); undefined = kein Referenzwert */
export function attrChange(p: Player, key: string, goalie = false): number | undefined {
  const ref = p.dev.ref[goalie ? `g.${key}` : key];
  if (ref === undefined) return undefined;
  const now = goalie ? p.goalie?.[key as GoalieAttribute] : p.skater[key as SkaterAttribute];
  return now === undefined ? undefined : now - ref;
}

/** Veränderung der Gesamtstärke seit Saisonbeginn (intern) */
export function ovrChange(p: Player): number | undefined {
  if (!Object.keys(p.dev.ref).length) return undefined;
  const refPlayer: Player = {
    ...p,
    skater: { ...p.skater, ...Object.fromEntries(Object.entries(p.dev.ref).filter(([k]) => !k.startsWith('g.'))) } as Player['skater'],
    goalie: p.goalie ? ({ ...p.goalie, ...Object.fromEntries(Object.entries(p.dev.ref).filter(([k]) => k.startsWith('g.')).map(([k, v]) => [k.slice(2), v])) } as Player['goalie']) : undefined,
  };
  return overall(p) - overall(refPlayer);
}

const refOf = (p: Player): Record<string, number> => ({ ...p.skater, ...(p.goalie ? Object.fromEntries(Object.entries(p.goalie).map(([k, v]) => [`g.${k}`, v])) : {}) });

/** Saisonwechsel: aktueller Stand wird Referenz für die Entwicklungspfeile der neuen Saison */
export function resetDevRef(world: World): World {
  return { ...world, players: world.players.map((p) => ({ ...p, dev: { ...p.dev, ref: refOf(p) } })) };
}

/** Referenzstand für Spieler ohne Verlauf setzen (neue Welt, alte Spielstände) */
export function seedDevRef(world: World): World {
  if (!world.players.some((p) => !Object.keys(p.dev.ref).length)) return world;
  return {
    ...world,
    players: world.players.map((p) => (Object.keys(p.dev.ref).length ? p : {
      ...p,
      dev: { ...p.dev, ref: refOf(p) },
    })),
  };
}

/** Entwicklungsbericht für den Verein (Saisonbewertung bzw. Leistungstest): Vorher/Nachher je Spieler, Werte, Gründe */
export function buildTestDay(before: World, after: World, report: Map<string, DevReportLine>, clubId: string, kind: TestDay['kind'] = 'athletic'): TestDay {
  const prev = new Map(before.players.map((p) => [p.id, p]));
  const lines: TestDay['lines'] = [];
  for (const p of after.players) {
    // Spieler, die bleiben oder kommen (Abgänge mit Vorvertrag anderswo nicht; beim Leistungstest vor dem Saisonwechsel
    // auch nicht, wer ohne neuen Vertrag geht)
    const expires = kind === 'athletic' && !!p.contract && p.contract.untilSeason <= after.season && p.nextContract?.clubId !== clubId;
    const stays = contractedTo(p, clubId) && !expires && !(p.nextContract && p.nextContract.clubId !== clubId);
    if (!stays && p.nextContract?.clubId !== clubId) continue;
    const r = report.get(p.id);
    const o = prev.get(p.id);
    if (!r || !o) continue;
    const attrs: Record<string, number> = {};
    for (const k of SKATER_ATTRIBUTES) if (p.skater[k] !== o.skater[k]) attrs[k] = p.skater[k] - o.skater[k];
    if (p.goalie && o.goalie) for (const k of GOALIE_ATTRIBUTES) if (p.goalie[k] !== o.goalie[k]) attrs[`g.${k}`] = p.goalie[k] - o.goalie[k];
    lines.push({
      playerId: p.id, before: Math.round(r.before * 10) / 10, after: Math.round(r.after * 10) / 10, jump: r.jump, attrs,
      grade: r.grade ?? null, games: r.games ?? 0, verdict: r.verdict ?? null, reasons: r.reasons,
    });
  }
  return { clubId, kind, seen: false, lines };
}

/** Beide Sommerschritte hintereinander (Saisonbewertung, dann Leistungstest) – für Prüfskripte und Tests */
export function developSummer(world: World, year: number): { world: World; report: Map<string, DevReportLine> } {
  const a = developSummerStep(world, year, 'review', `${year}-05-25`);
  const b = developSummerStep(a.world, year, 'athletic', `${year}-08-01`);
  const report = new Map<string, DevReportLine>();
  for (const [id, r] of a.report) {
    const s = b.report.get(id);
    report.set(id, s ? { ...s, before: r.before, jump: r.jump || s.jump, reasons: [...new Set([...r.reasons, ...s.reasons])] } : r);
  }
  return { world: b.world, report };
}
