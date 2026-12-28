import { COND } from '../config/condition.ts';
import { r1, p12On } from '../base/index.ts';
import { LOAD } from '../config/load.ts';
import { freshOf, withFresh } from '../base/index.ts';
import type { World, Club, Player, TraitId, EventLog, PsycheKey } from '@ehm/schema';
import { fixturesOfClub, losingStreak } from '../base/index.ts';
import { bookExpense, moneyScale, type LedgerCategory } from '../base/index.ts';
import { addDays, daysBetween, hash01 } from '../base/index.ts';
import { CHEM_START } from '../lineup/index.ts';
import { pairKey, hasTrait, cabinPairs, cabinCamps, type CabinPair } from '../team/index.ts';
import { mondayOf, gamesInWeek } from '../base/index.ts';
import { clamp } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { isHuman } from '../base/index.ts';
import { rolePromiseFor } from '../base/index.ts';
import { EVT } from '../config/events.ts';
import { REL } from '../config/relations.ts';
import { bonusFactor } from './teamBonus.ts';
import { openPress } from './press.ts';
import type { Direction, EventGrade, Display, Lean, Source, Trigger } from './eventFormat.ts';
import { TERMIN_LIST, RANDOM_LIST } from './eventCatalog.ts';
import { mergeTable, updateClub, clubOf, squadOf, staffOfClub } from '../base/index.ts';

/**
 * Events (Meilenstein 10): planbare Termine und Zufallsereignisse mit Entscheidung.
 * Die Ereignisse selbst stehen als Daten in `content/events/` (termine.ts, zufall.ts; Format in eventFormat.ts, Übersetzer eventCompile.ts) – ein neues Event ist ein neuer Eintrag dort.
 * Diese Datei enthält die Wirkungen (`Effect`), das Register und den Kontext; der Wochenablauf (planen, auswerten, entscheiden) steht in `eventWeek.ts`.
 *
 * - Termine plant der Manager beim Wochenstart; jeder Termin ersetzt eine Trainingseinheit.
 *   Stadionbezogene Aktionen (Familientag, Kindertag, Business-Spieltag …) sind seit M12a Spieltagsaktionen (`stadiumActions.ts`).
 * - Zufallsereignisse kommen etwa alle 2–3 Wochen beim Wochenstart, meist mit 2–3 Antworten.
 *   Ohne Entscheidung (Schnell weiter) wählt der Co-Trainer die Standardantwort.
 * - Wiederholte Termine nutzen sich ab (Wirkung sinkt), manche haben eine Pause.
 */

// ---------- Wirkungen ----------

/** Wen eine Wirkung trifft */
export type Target = 'team' | 'subject' | 'subject2' | 'subject3' | 'others';

export type Effect =
  /** P-12 b3a: `react` skaliert nach einer Grundeigenschaft: Betrag × (1 + k × (Wert − 100)/100), z. B. Kritik trifft Nervenschwache: composure, k −1 */
  | { kind: 'morale'; target: Target; amount: number; traits?: Partial<Record<TraitId, number>>; react?: { key: PsycheKey; k: number } }
  | { kind: 'fitness'; target: Target; amount: number }
  /** Kondition (P-25): Höchstniveau, Punkte */
  | { kind: 'conditioning'; target: Target; amount: number }
  /** Chemie aller aktuellen Reihen (Punkte Richtung 100) */
  | { kind: 'chemistry'; amount: number }
  /** Chemie zwischen den beiden betroffenen Spielern */
  | { kind: 'pairChemistry'; amount: number }
  | { kind: 'fans'; amount: number }
  /** Fanbasis (langfristig, Punkte) */
  | { kind: 'fanBase'; amount: number }
  | { kind: 'sponsors'; amount: number }
  /** Geld: positiv = Einnahme, negativ = Ausgabe */
  | { kind: 'money'; amount: number; cat: LedgerCategory }
  | { kind: 'board'; amount: number }
  /** Zuschauerbonus (Anteil der Halle) für die nächsten Heimspiele */
  | { kind: 'attendance'; pct: number; games: number }
  /** nächstes eigenes Spiel wird zum „Spiel der Saison“ */
  | { kind: 'gameOfSeason' }
  /** Taktik-Eingespieltheit aller Systeme (Punkte) */
  | { kind: 'familiarity'; amount: number }
  /** Wochenplan: Belastung (Training) zusätzlich */
  | { kind: 'form'; target: Target; amount: number }
  /** Rollen-Versprechen im Vertrag des Betroffenen (wird monatlich geprüft wie Vertragsversprechen) */
  | { kind: 'promise' }
  /** Betroffener setzt die nächsten Spiele aus */
  | { kind: 'suspend'; games: number }
  /** Nachwuchs (S-01b): Ruf der Akademie (Punkte 1–20) */
  | { kind: 'academyRep'; amount: number }
  /** Nachwuchs: Potenzial des Betroffenen (intern 1–200) */
  | { kind: 'potential'; target: Target; amount: number }
  /** Nachwuchs: Betroffener hört auf (verlässt die Akademie) */
  | { kind: 'leaveYouth' }
  /** Nachwuchs: Übungsleiter (Anzahl) */
  | { kind: 'helpers'; amount: number }
  // ---- P-12 b3a ----
  /**
   * Beziehung (nachhaltig, verblasst langsam): pair = {subject}–{subject2}; subjectCoach/subject2Coach = zum Cheftrainer; subjectTeam = {subject}
   * zu allen; team = alle Paare; camps = zwischen den Lagern; mediator = {subject} zu {subject2} und {subject3}; pair23 = {subject2}–{subject3}
   */
  | { kind: 'relation'; between: 'pair' | 'pair23' | 'subjectCoach' | 'subject2Coach' | 'subjectTeam' | 'team' | 'camps' | 'mediator' | 'friendsCoach' | 'enemiesCoach' | 'teamCoach'; amount: number }
  /** Mäzen-Stimmung (Punkte) */
  | { kind: 'backer'; amount: number }
  /** Bindung an den Verein (Stoß, läuft zum Zielwert zurück) */
  | { kind: 'bond'; target: Target; amount: number }
  /** Gehalt unter laufendem Vertrag anheben (Anteil, z. B. 0,1) */
  | { kind: 'raise'; target: Target; pct: number }
  /** Vertrag auflösen, Abfindung × share (Ausführung in `flow`, Markt-Regeln) */
  | { kind: 'release'; share: number }
  /** Zusage mit Prüfung: Siege in den nächsten Tagen, Tore des Betroffenen, Neuverpflichtung bis zur Frist */
  | { kind: 'pledge'; pledge: 'wins' | 'goals' | 'signing'; target: number; days: number }
  /** Termin in der nächsten Woche einplanen (ersetzt eine Trainingseinheit wie geplante Termine) */
  | { kind: 'planTermin'; id: string }
  /** Vereinsregel für diese Saison */
  | { kind: 'rule'; id: string }
  /** Gehaltsrahmen (Anteil, z. B. 0,05) */
  | { kind: 'budget'; pct: number }
  /** Kabinen-Anlass wird öffentlich (durchgesickert) */
  | { kind: 'leak' }
  /** P-12 b5c: Pressekonferenz eröffnen (Fragen nach der Lage, `effects/press.ts`) */
  | { kind: 'openPress' }
  /** P-12 b4: Mannschaftsprämie für die Playoffs vereinbaren (Anteil der Forderung, 1 = voll) */
  | { kind: 'teamBonus'; share: number };

export interface Outcome {
  text: string;
  tone: EventLog['tone'];
  effects: Effect[];
  /** Spieler, auf den sich 'subject' bezieht, wenn er sich erst beim Auswerten ergibt */
  subject?: Player;
  /** P-12: zweiter Beteiligter, der sich erst beim Auswerten ergibt (z. B. Partner im Einzelgespräch „Konflikt“) */
  subject2?: Player;
}

/** Alles, was ein Event zum Entscheiden und Auswerten braucht */
export interface EventCtx {
  world: World;
  club: Club;
  date: string;
  roster: Player[];
  subject?: Player;
  subject2?: Player;
  subject3?: Player;
  /** P-12 b3a: Lagewerte des Vereins (−100 … +100) und Umfeldfaktor, von `flow` übergeben (Bereich club) */
  lage?: { cabin: number; lead: number; env: number };
  /** P-12 b3a: Siege in Folge; Ergebnis einer Zusage bei der Prüfung */
  winStreak?: number;
  pledgeState?: 'kept' | 'broken';
  /** Event und Antwort, die gerade ausgewertet werden (für Zusagen) */
  pendingOption?: { defId: string; option: string };
  /** P-12 b3a: Beziehungen aller Spielerpaare im Kader (einmal je Kontext berechnet) */
  pairs?: () => CabinPair[];
  /** gewählte Variante eines Termins */
  option?: string;
  /** deterministischer Zufall 0–1 für einen Schlüssel */
  roll: (key: string) => number;
  /** Wie oft wurde dieses Event in den letzten `weeks` Wochen schon gemacht? */
  recent: (id: string, weeks: number) => number;
  /** Spiele des Vereins in dieser Woche */
  games: number;
  homeGames: number;
  /** Niederlagen in Folge (alle Wettbewerbe) */
  losingStreak: number;
}

export type EventCategory = 'team' | 'economy' | 'fans';

/** Planbarer Termin */
export interface TerminDef {
  id: string;
  category: EventCategory;
  label: string;
  /** Bild (Datei in apps/web/public/images/events/ ohne Endung) */
  image?: string;
  /** Kurzbeschreibung inkl. Vor- und Nachteilen für die Anzeige */
  pros: string;
  cons: string;
  /** Kosten in € (zur Anzeige; gebucht wird über die Wirkungen) */
  cost?: number;
  /** Pause in Wochen, bevor der Termin wieder möglich ist */
  cooldown?: number;
  /** Varianten (z. B. Ton der Besprechung) */
  options?: { id: string; label: string }[];
  /** P-12: nur mit (`p12`) bzw. ohne Schalter (`off`) */
  only?: 'p12' | 'off' | 'p25';
  /** Termin braucht einen Spieler (z. B. Einzelgespräch); Filter für die Auswahl */
  subject?: (p: Player, ctx: EventCtx) => boolean;
  /** zählt als Pflichttermin für einen Sponsor */
  sponsorTermin?: boolean;
  /** Grund, warum der Termin diese Woche nicht geht (null = möglich) */
  blocked?: (ctx: EventCtx) => string | null;
  resolve: (ctx: EventCtx) => Outcome;
}

/** Zufallsereignis mit Entscheidung */
export interface RandomDef {
  id: string;
  category: EventCategory;
  /** Bild (Datei in apps/web/public/images/events/ ohne Endung) */
  image?: string;
  /** relative Häufigkeit */
  weight: number;
  /** Pause in Wochen nach dem letzten Auftreten */
  cooldown?: number;
  /** Betroffene Spieler wählen; null = Ereignis passt gerade nicht */
  subjects?: (ctx: EventCtx) => Player[] | null;
  /** Kann es gerade auftreten? */
  when?: (ctx: EventCtx) => boolean;
  title: (ctx: EventCtx) => string;
  text: (ctx: EventCtx) => string;
  options: { id: string; label: string; hint: string; resolve: (ctx: EventCtx) => Outcome; lean?: Lean }[];
  /** Antwort, die der Co-Trainer ohne Entscheidung wählt */
  fallback: string;
  alwaysAsk?: boolean;
  aiRule?: 'finance' | 'troublemaker';
  // ---- P-12 b3a (Bedeutung in eventFormat.ts) ----
  source: Source;
  direction: Direction;
  display: Display;
  grade?: EventGrade;
  priority: number;
  public: boolean;
  leak: number;
  trigger?: Trigger;
  only?: 'p12' | 'off' | 'p25';
  /** stiller Anlass: Ergebnis ohne Antwort */
  silent?: (ctx: EventCtx) => Outcome;
}

export { EVT };

/** auf eine Nachkommastelle runden (Stimmung, Wirkungen) */

// ---------- Katalog-Zugriff ----------

/** Register: die übersetzten Listen aus `eventCatalog.ts`, Reihenfolge wie im Katalog (die Zufallsauswahl hängt daran) */
export const TERMINE: TerminDef[] = TERMIN_LIST;
export const RANDOM_EVENTS: RandomDef[] = RANDOM_LIST;
export const terminDef = (id: string) => TERMINE.find((t) => t.id === id);
export const randomDef = (id: string) => RANDOM_EVENTS.find((t) => t.id === id);

// ---------- Kontext ----------

export function eventCtx(world: World, clubId: string, date: string, extra: Partial<EventCtx> = {}): EventCtx {
  const club = clubOf(world, clubId)!;
  const roster = squadOf(world, clubId);
  const start = mondayOf(date);
  const end = addDays(start, 7);
  const homeGames = fixturesOfClub(world, clubId).filter((f) => f.home === clubId && f.date >= start && f.date < end).length;
  return {
    world, club, date, roster,
    roll: (key) => hash01(`${world.seed}:${clubId}:${date}:${key}`),
    recent: (id, weeks) => club.events.done.filter((d) => d.id === id && daysBetween(d.date, date) < weeks * 7).length,
    games: gamesInWeek(world, clubId, start),
    homeGames,
    losingStreak: losingStreak(world, clubId),
    pairs: once(() => cabinPairs(world, clubId)),
    ...extra,
  };
}

function once<T>(f: () => T): () => T {
  let v: T | undefined, done = false;
  return () => (done ? v! : ((done = true), (v = f())));
}

/** Abnutzung eines Termins: 1 = volle Wirkung */
export { wear } from './eventWear.ts';

/** Terminplätze in einer Woche (jeder ersetzt eine Trainingseinheit) */
export const terminSlots = (games: number) => (games >= 3 ? 1 : 2);

/** Warum ein Termin gerade nicht geht (Pause, Wochenlage) */
/** Termin in diesem Spiel verfügbar (P-12: umgebaute Termine nur mit, ersetzte nur ohne Schalter) */
export const terminActive = (def: TerminDef): boolean => !def.only || (def.only === 'p12') === p12On();

export function terminBlocked(def: TerminDef, ctx: EventCtx): string | null {
  if (def.only && (def.only === 'p12') !== p12On()) return 'nicht verfügbar';
  if (def.cooldown && ctx.recent(def.id, def.cooldown) > 0) return `erst wieder in einigen Wochen möglich`;
  return def.blocked?.(ctx) ?? null;
}

// ---------- Wirkungen anwenden ----------

function targets(t: Target, ctx: EventCtx): Player[] {
  if (t === 'team') return ctx.roster;
  if (t === 'subject') return ctx.subject ? [ctx.subject] : [];
  if (t === 'subject2') return ctx.subject2 ? [ctx.subject2] : [];
  if (t === 'subject3') return ctx.subject3 ? [ctx.subject3] : [];
  return ctx.roster.filter((p) => p.id !== ctx.subject?.id && p.id !== ctx.subject2?.id && p.id !== ctx.subject3?.id);
}

export function applyEffects(world: World, clubId: string, effects: Effect[], ctx: EventCtx): World {
  let w = world;
  const changed = new Map<string, Player>();
  const get = (p: Player) => changed.get(p.id) ?? w.players.find((x) => x.id === p.id)!;
  let club = clubOf(w, clubId)!;
  let rel: Record<string, number> | undefined;
  const gone = new Set<string>();
  for (const e of effects) {
    switch (e.kind) {
      case 'morale':
      case 'fitness':
      case 'form':
        for (const p0 of targets(e.target, ctx)) {
          const p = get(p0);
          let amount = e.amount;
          if (e.kind === 'morale' && e.traits) for (const [t, f] of Object.entries(e.traits)) if (hasTrait(p, t as TraitId)) amount *= f!;
          if (e.kind === 'morale' && e.react) amount *= Math.max(0, 1 + e.react.k * (p.psyche[e.react.key] - 100) / 100);
          // Wirkung „fitness“ trifft die Frische (Erholung über Tage), × EVENT_FRESH, weil die Frische nur anteilig auf die Fitness wirkt
          const condition = e.kind === 'fitness'
            ? withFresh(p.condition, r1(clamp(freshOf(p.condition) + amount * LOAD.EVENT_FRESH, COND.FITNESS_MIN, 100)))
            : { ...p.condition, [e.kind]: r1(clamp(p.condition[e.kind] + amount, 0, 100)) };
          changed.set(p.id, { ...p, condition });
        }
        break;
      case 'conditioning':
        for (const p0 of targets(e.target, ctx)) {
          const p = get(p0);
          changed.set(p.id, { ...p, condition: { ...p.condition, conditioning: r1(clamp(p.condition.conditioning + e.amount, LOAD.COND_MIN, 100)) } });
        }
        break;
      case 'chemistry': {
        const plan = club.matchplan;
        if (!plan) break;
        const delta = new Map<string, number>();
        for (const u of [...plan.forwardLines, ...plan.defensePairs]) for (let i = 0; i < u.length; i++) for (let j = i + 1; j < u.length; j++) {
          const k = pairKey(u[i], u[j]);
          delta.set(k, r1(clamp((delta.get(k) ?? w.chemistry[k] ?? CHEM_START) + e.amount, 0, 100)));
        }
        w = { ...w, chemistry: mergeTable(w.chemistry, delta) };
        break;
      }
      case 'pairChemistry':
        if (ctx.subject && ctx.subject2) {
          const k = pairKey(ctx.subject.id, ctx.subject2.id);
          w = { ...w, chemistry: { ...w.chemistry, [k]: r1(clamp((w.chemistry[k] ?? CHEM_START) + e.amount, 0, 100)) } };
        }
        break;
      case 'fans':
        club = { ...club, mood: { ...club.mood, fans: r1(clamp(club.mood.fans + e.amount, 0, 100)) } };
        break;
      case 'fanBase':
        club = { ...club, fanBase: r1(clamp(club.fanBase + e.amount, 1, 100)) };
        break;
      case 'sponsors':
        club = { ...club, mood: { ...club.mood, sponsors: r1(clamp(club.mood.sponsors + e.amount, 0, 100)) } };
        break;
      case 'board':
        club = { ...club, boardConfidence: r1(clamp(club.boardConfidence + e.amount, 0, 100)) };
        break;
      case 'attendance': {
        const cur = club.events.attendance;
        club = { ...club, events: { ...club.events, attendance: { pct: Math.max(cur?.pct ?? 0, e.pct), games: Math.max(cur?.games ?? 0, e.games) } } };
        break;
      }
      case 'gameOfSeason': {
        const next = fixturesOfClub(w, clubId).find((f) => !f.result && f.date >= ctx.date);
        if (next) club = { ...club, events: { ...club.events, gameOfSeason: next.id } };
        break;
      }
      case 'familiarity': {
        const fam: Record<string, number> = {};
        for (const [k, v] of Object.entries(club.familiarity)) fam[k] = r1(clamp(v + e.amount, 0, 100));
        club = { ...club, familiarity: fam };
        break;
      }
      case 'promise':
        if (ctx.subject) {
          const p = get(ctx.subject);
          const type = rolePromiseFor(p);
          if (p.contract && !p.contract.promises.some((x) => x.type === type && x.status !== 'broken')) {
            changed.set(p.id, { ...p, contract: { ...p.contract, promises: [...p.contract.promises.filter((x) => x.type !== type), { type, status: 'ok', strikes: 0 }] } });
          }
        }
        break;
      case 'suspend':
        if (ctx.subject) { const p = get(ctx.subject); changed.set(p.id, { ...p, suspended: Math.max(p.suspended, e.games) }); }
        break;
      case 'academyRep':
        club = { ...club, academy: { ...club.academy, reputation: r1(clamp(club.academy.reputation + e.amount, 1, 20)) } };
        break;
      case 'helpers':
        club = { ...club, academy: { ...club.academy, helpers: Math.round(clamp(club.academy.helpers + e.amount, 0, 20)) } };
        break;
      case 'potential':
        for (const p0 of targets(e.target, ctx)) { const p = get(p0); changed.set(p.id, { ...p, hidden: { ...p.hidden, potential: Math.round(clamp(p.hidden.potential + e.amount, 40, 200)) } }); }
        break;
      case 'leaveYouth':
        if (ctx.subject?.youth) gone.add(ctx.subject.id);
        break;
      case 'money':
        // Geld wird nach den übrigen Wirkungen gebucht
        break;
      // ---- P-12 b3a ----
      case 'relation':
        rel = relationEffect(rel ?? { ...w.relations }, e, ctx, club);
        break;
      case 'backer':
        club = { ...club, backer: { ...club.backer, mood: r1(clamp(club.backer.mood + e.amount, 0, 100)) } };
        break;
      case 'bond':
        for (const p0 of targets(e.target, ctx)) { const p = get(p0); if (p.bond) changed.set(p.id, { ...p, bond: { ...p.bond, value: r1(clamp(p.bond.value + e.amount, 0, 100)) } }); }
        break;
      case 'raise':
        for (const p0 of targets(e.target, ctx)) { const p = get(p0); if (p.contract) changed.set(p.id, { ...p, contract: { ...p.contract, salary: Math.round((p.contract.salary * (1 + e.pct)) / 500) * 500 } }); }
        break;
      case 'pledge':
        if (ctx.pendingOption) club = { ...club, events: { ...club.events, pledges: [...club.events.pledges, {
          defId: ctx.pendingOption.defId, option: ctx.pendingOption.option, kind: e.pledge, target: e.target, from: ctx.date, until: addDays(ctx.date, e.days),
          ...(ctx.subject && { subject: ctx.subject.id }),
        }] } };
        break;
      case 'planTermin':
        if (!club.events.plan.some((x) => x.id === e.id)) club = { ...club, events: { ...club.events, plan: [...club.events.plan, { id: e.id }] } };
        break;
      case 'rule':
        club = { ...club, events: { ...club.events, rules: [...club.events.rules.filter((r) => r.id !== e.id), { id: e.id, season: w.season }] } };
        break;
      case 'budget':
      {
        const salaryBudget = Math.round((club.finances.salaryBudget * (1 + e.pct)) / 10_000) * 10_000, more = salaryBudget - club.finances.salaryBudget;
        // K-22: Mehr Rahmen ist Spielerbudget – auch im Kaderplan der laufenden Saison, nach dem die KI bietet
        const plan = club.plan?.season === w.season ? { plan: { ...club.plan, players: club.plan.players + more, frame: club.plan.frame + more, spare: club.plan.spare + more } } : {};
        club = { ...club, finances: { ...club.finances, salaryBudget }, ...plan };
      }
        break;
      case 'openPress':
        club = { ...club, events: { ...club.events, press: openPress({ ...ctx, club }) } };
        break;
      case 'teamBonus':
        club = { ...club, events: { ...club.events, playoffBonus: { season: w.season, factor: e.share * bonusFactor(club, ctx.subject) } } };
        break;
      case 'release':
      case 'leak':
        // `release` führt `flow` aus (Markt-Regeln), `leak` wertet der Ablauf aus (Darstellung)
        break;
    }
  }
  if (rel) w = { ...w, relations: rel };
  w = { ...w, clubs: w.clubs.map((c) => (c.id === clubId ? club : c)), players: changed.size ? w.players.map((p) => changed.get(p.id) ?? p) : w.players };
  if (gone.size) w = { ...w, players: w.players.filter((p) => !gone.has(p.id)) };
  // P-08: Beträge nach Größe des Vereins (Umsatz der Vorsaison)
  const scale = moneyScale(club);
  for (const e of effects) if (e.kind === 'money' && e.amount) w = bookExpense(w, clubId, e.cat, -Math.round((e.amount * scale) / 500) * 500, 'event');
  return w;
}

/** P-12 b3a: Beziehungswirkung eines Anlasses auf die gespeicherte Abweichung je Paar (Basiswert bleibt) */
function relationEffect(rel: Record<string, number>, e: Extract<Effect, { kind: 'relation' }>, ctx: EventCtx, club: Club): Record<string, number> {
  const add = (a?: { id: string }, b?: { id: string }) => {
    if (!a || !b || a.id === b.id) return;
    const k = pairKey(a.id, b.id);
    rel[k] = r1((rel[k] ?? 0) + e.amount);
  };
  const coach = staffOfClub(ctx.world, club.id).find((s) => s.role === 'headCoach');
  const { subject: s1, subject2: s2, subject3: s3, roster } = ctx;
  switch (e.between) {
    case 'pair': add(s1, s2); break;
    case 'pair23': add(s2, s3); break;
    case 'mediator': add(s1, s2); add(s1, s3); break;
    case 'subjectCoach': add(s1, coach); break;
    case 'subject2Coach': add(s2, coach); break;
    case 'subjectTeam': for (const p of roster) add(s1, p); break;
    case 'team': for (let i = 0; i < roster.length; i++) for (let j = i + 1; j < roster.length; j++) add(roster[i], roster[j]); break;
    // b5b: Freunde (ab REL.FRIEND) bzw. Gegner (ab REL.DISLIKE) von {subject} zum Cheftrainer; alle zum Cheftrainer
    case 'friendsCoach':
    case 'enemiesCoach':
      for (const x of ctx.pairs?.() ?? []) {
        const other = x.a.id === s1?.id ? x.b : x.b.id === s1?.id ? x.a : null;
        if (other && (e.between === 'friendsCoach' ? x.value >= REL.FRIEND : x.value <= REL.DISLIKE)) add(other, coach);
      }
      break;
    case 'teamCoach': for (const p of roster) add(p, coach); break;
    case 'camps': {
      const camps = cabinCamps(ctx.world, club.id, ctx.pairs?.());
      if (camps) for (const a of camps[0].members) for (const b of camps[1].members) add({ id: a }, { id: b });
      break;
    }
  }
  return rel;
}

/** Ergebnis protokollieren; P-12 b3a: mit Antwort, Beteiligten und ob als Popup gezeigt (Gedächtnis der Anlässe) */
export function logEvent(world: World, clubId: string, entry: EventLog, doneId: string, extra: { option?: string; subjects?: string[]; popup?: boolean; quiet?: boolean; news?: boolean } = {}): World {
  const w = updateClub(world, clubId, (c) => ({ ...c, events: { ...c.events, log: extra.quiet ? c.events.log : [entry, ...c.events.log].slice(0, 40), done: [...c.events.done, { id: doneId, date: entry.date, ...(extra.option && { option: extra.option }), ...(extra.subjects && { subjects: extra.subjects }), ...(extra.popup && { popup: true }) }].slice(p12On() ? -200 : -60) } }));
  // Nachrichten nur für den Verein des Managers; KI-Vereine führen ihr Vereinsleben still
  return isHuman(clubOf(w, clubId)!) && !extra.quiet && extra.news !== false ? addNews(w, myNews(entry.date, `${entry.title}: ${entry.text}`, 'event')) : w;
}

/** Formschub im „Spiel der Saison“ */
export const isGameOfSeason = (c: Club, fixtureId: string) => c.events.gameOfSeason === fixtureId;

export const MOOD_LABEL = (v: number) => (v >= 80 ? 'euphorisch' : v >= 62 ? 'gut' : v >= 42 ? 'normal' : v >= 25 ? 'gereizt' : 'aufgebracht');
export const SPONSOR_LABEL = (v: number) => (v >= 80 ? 'begeistert' : v >= 62 ? 'zufrieden' : v >= 42 ? 'normal' : v >= 25 ? 'skeptisch' : 'verärgert');
