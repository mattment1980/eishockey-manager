/**
 * FORMAT DER EVENTS – Kurzanleitung (ausführlich mit Beispielen: docs/events-anleitung.md)
 *
 * Ein Event ist ein reiner Daten-Eintrag in einer der Dateien unter content/events/:
 *   termine.ts (planbare Termine, ersetzen eine Trainingseinheit) · zufall.ts (Zufallsereignisse) ·
 *   aktionen.ts (Spieltagsaktionen) · camp.ts (Trainingslager-Ereignisse) · gespraeche.ts (Saison-Exit-Gespräche, eigenes Format unten).
 * Keine Programmlogik: Bedingungen (`Cond`), Spieler-Auswahl (`Pick`), Ergebnisse (`OutcomeSpec`) und Wirkungen (`Effect`)
 * kommen aus dem festen Vokabular unten. Nur echte Sonderfälle verweisen mit `hook` auf eine Funktion in eventHooks.ts (Spieltagsaktionen: arena/stadium/actions.ts).
 *
 * Ergebnisse (`outcomes`) werden von oben nach unten geprüft – das erste, dessen `if` zutrifft (und dessen `subject`
 * jemanden findet), gilt. Der letzte Eintrag hat meist kein `if` (= sonst).
 *
 * Nachwuchs (S-01b): `youth: true` in der Spieler-Auswahl, Bedingungen youthAtLeast/housing/rinksAtMost, Wirkungen academyRep/potential/leaveYouth/helpers.
 * Platzhalter in Texten: {subject} {subject2} = betroffene Spieler (Vor- und Nachname), {subjectFirst} = Vorname, {captain} = Kapitän,
 * {losingStreak} = Niederlagen in Folge; Spieltagsaktionen zusätzlich {stehSitz} {business} (Zuschauer), {stimmung}, {freikarten}, {spende}.
 * Beträge in €, Moral/Fitness/Form/Stimmung in Punkten (0–100), `pct` = Anteil (0,05 = 5 %).
 * Bilder: `image` = Dateiname ohne Endung in apps/web/public/images/events/ (Datei zusätzlich in FILES in apps/web/src/images.ts).
 * Prüfen: pnpm check:params events (prüft u. a. jedes Event auf Bild, Platzhalter, Standardantwort; Bilanz: npx tsx scripts/event-check.ts).
 */
import type { PsycheKey, StaffRole, TraitId } from '@ehm/schema';
import type { Effect, EventCategory, Outcome } from './events.ts';

export type Tone = Outcome['tone'];

/** Bedingung. Mehrere Felder in einem Objekt = alle müssen zutreffen (UND); `any` = mindestens eine (ODER). */
export interface Cond {
  /** Zufall: deterministischer Wurf (0–1) mit diesem Schlüssel liegt unter `below` */
  roll?: string;
  /** Schwelle zu `roll`: Zahl oder abhängig vom Charakterzug des Kapitäns */
  below?: number | { captainTrait: TraitId; yes: number; no: number };
  /** Niederlagen in Folge mindestens */
  losingStreakAtLeast?: number;
  /** Fanstimmung unter */
  fansBelow?: number;
  /** Fanstimmung über (P-12) */
  fansAbove?: number;
  /** Durchschnittsmoral des Kaders unter / über */
  avgMoraleBelow?: number;
  avgMoraleAbove?: number;
  /** mindestens ein Spieler mit Moral unter */
  someoneMoraleBelow?: number;
  /** Spiele / Heimspiele des Vereins in dieser Woche */
  gamesAtLeast?: number;
  gamesAtMost?: number;
  homeGamesAtLeast?: number;
  /** Monate (1–12) des Datums */
  months?: number[];
  /** gewählte Variante eines Termins */
  option?: string;
  /** Abnutzung (1 = frisch, sinkt bei Wiederholung innerhalb von 4 Wochen) unter */
  wearBelow?: number;
  /** betroffener Spieler hat einen dieser Charakterzüge */
  subjectTrait?: TraitId[];
  /** betroffener Spieler spielt eine dieser Positionen (G, LD, RD, C, LW, RW) */
  subjectPosition?: string[];
  /** Verein hat einen Kapitän */
  hasCaptain?: boolean;
  /** Nachwuchs (S-01b): mindestens so viele eigene Spieler in U17/U20 (nur Manager-Vereine haben Kader) */
  youthAtLeast?: number;
  /** Wohnraum der Akademie ist einer von (none, families, smallBoarding, largeBoarding) */
  housing?: string[];
  /** höchstens so viele Eisflächen */
  rinksAtMost?: number;
  // ---- P-12 b3a: Lage, Beziehungen, Charakter (Lagewerte −100 … +100, aus `flow` in den Kontext gereicht) ----
  cabinBelow?: number; cabinAbove?: number;
  leadBelow?: number; leadAbove?: number;
  /** Vorstandsvertrauen, Mäzen-Stimmung, Sponsorenstimmung (0–100) */
  boardBelow?: number; boardAbove?: number;
  backerBelow?: number; backerAbove?: number;
  sponsorsBelow?: number;
  /** Verein hat einen aktiven Mäzen */
  hasPatron?: boolean;
  /** Siege in Folge mindestens */
  winStreakAtLeast?: number;
  /** Umfeldfaktor über (nervöser Standort) */
  envAbove?: number;
  /** Beziehung zwischen {subject} und {subject2} unter / über */
  pairBelow?: number; pairAbove?: number;
  /** Beziehung des Cheftrainers zu {subject} (und {subject2}, falls vorhanden) mindestens */
  coachRelationAtLeast?: number;
  /** Beziehung des Kapitäns zu {subject} und {subject2} mindestens */
  captainRelationAtLeast?: number;
  /** Grundeigenschaft von {subject} über / unter (0–200, 100 = Mitte) */
  subjectPsycheAbove?: { key: PsycheKey; value: number };
  subjectPsycheBelow?: { key: PsycheKey; value: number };
  /** {subject} hat mindestens so viele Freunde im Kader (Beziehung ab REL.FRIEND) */
  subjectFriendsAtLeast?: number;
  /** Trainerteam (Cheftrainer oder Co-Trainer) hat diesen Zug (Stärke ab 50) */
  staffTrait?: TraitId;
  /** Staff mit dieser Rolle im Verein (z. B. psychologist) */
  hasStaff?: StaffRole;
  /** Vereinsregel dieser Saison aktiv (z. B. strafenkatalog) */
  rule?: string;
  /** dieses Event wurde in den letzten `weeks` Wochen mit dieser Antwort beantwortet */
  recentAnswer?: { id: string; option: string; weeks: number };
  /** Wurf mit Chance aus Werten: Grundchance + coachRel × Beziehung Trainer–{subject}/100 + Σ Gewicht × (Grundeigenschaft − 100)/100 */
  chance?: { key: string; base: number; coachRel?: number; psyche?: Partial<Record<PsycheKey, number>> };
  /** b5c: Tabellenplatz höchstens; Platz schlechter als das Saisonziel (mit Spielraum 1) */
  placeAtMost?: number;
  behindGoal?: true;
  /** b5c: Eskalationsstufe der Finanzen mindestens */
  stageAtLeast?: number;
  /** b5c: Derby (Rivale) in dieser Woche */
  derbyWeek?: true;
  /** b5c: eines dieser Ereignisse in den letzten `weeks` Wochen */
  recentEvent?: { ids: string[]; weeks: number };
  /** b5c: in den letzten Wochen ist ein Kabinen-Anlass durchgesickert */
  recentLeak?: number;
  /** Zusage: Ergebnis bei Prüfung (nur in Ergebnissen, die eine Zusage auswerten) */
  pledge?: 'kept' | 'broken';
  any?: Cond[];
  not?: Cond;
}

/** Filter für Spieler (alle Felder müssen zutreffen) */
export interface PlayerFilter {
  trait?: TraitId;
  professionalismBelow?: number;
  moraleBelow?: number;
  /** Stärke intern (1–200, Anzeige × 10): über / mindestens */
  overallAbove?: number;
  overallAtLeast?: number;
  nationality?: string;
  /** kein Torhüter */
  skater?: true;
  /** nicht in der Aufstellung oder in der 4. Sturmreihe */
  benchOrFourthLine?: true;
  /** älter als so viele Jahre (Jahrgang) */
  olderThan?: number;
  /** Nachwuchs: mindestens so alt (Jahre am Datum) */
  ageAtLeast?: number;
  /** Nachwuchs: Talent mindestens so viele Sterne (echte Einschätzung 0,5–5) */
  starsAtLeast?: number;
  /** P-12: Eiszeit (gleitender Schnitt) unter der Erwartung seiner Rolle */
  iceShort?: true;
  /** P-12: Form über / Bindung unter */
  formAbove?: number;
  bondBelow?: number;
  /** P-12: Fanliebling bzw. Eigengewächs des Vereins */
  fanFavorite?: true;
  homegrown?: true;
}

/** Auswahl eines betroffenen Spielers. Findet sich niemand, passt das Event bzw. Ergebnis gerade nicht. */
export interface Pick {
  /** Kandidaten: Spieler, auf die mindestens einer der Filter zutrifft (ohne Angabe: ganzer Kader) */
  anyOf?: PlayerFilter[];
  /** Kandidaten je Charakterzug aneinandergehängt (Spieler mit zwei dieser Züge zählen doppelt) */
  traitList?: TraitId[];
  /** keine Kandidaten → ganzer Kader */
  orRoster?: true;
  /** aus dem eigenen Nachwuchs (U17/U20, nicht hochgezogen) statt aus dem Profikader */
  youth?: true;
  /** ohne den bereits gewählten ersten Betroffenen */
  notFirst?: true;
  /** schon beim Planen gewählten Spieler nehmen, falls vorhanden */
  preferGiven?: true;
  // ---- P-12 b3a: Wahl unter den Passenden, gewichtet nach Ausprägung (Matthias 13.12.2026) ----
  /** Grundeigenschaft: hoch oder niedrig; gewichtet nach Abstand zur Mitte (nur Spieler auf der richtigen Seite) */
  psyche?: { key: PsycheKey; high: boolean };
  /** Beziehung zum ersten Gewählten unter / über; gewichtet nach Abstand zur Schwelle */
  relationToFirst?: { below?: number; above?: number };
  /** hat im Kader mindestens eine Beziehung in diesem Bereich (unter / über); gewichtet nach deren Zahl – für Paar-Anlässe der erste Beteiligte */
  hasRel?: { below?: number; above?: number };
  /** Beziehung zum Cheftrainer unter / über; gewichtet nach Abstand */
  relationToCoach?: { below?: number; above?: number };
  /** Zahl der Freunde im Kader (Beziehung ab REL.FRIEND) höchstens / mindestens */
  friendsAtMost?: number;
  friendsAtLeast?: number;
  /** höchstens so alt (Jahre am Datum) */
  ageAtMost?: number;
  /** im ersten Jahr im Verein (Bindung seit < 1 Jahr) */
  newInClub?: true;
  /** Import (Leitplanke: Heimatnation des Vereins) */
  isImport?: true;
  /** gleiche Positionsgruppe wie der erste Gewählte bevorzugt (Gewicht × 2) */
  samePosAsFirst?: true;
  /** Gewicht × 2 für Spieler mit einem dieser Züge */
  double?: TraitId[];
  /** b5c: erster Beteiligter des jüngsten dieser Ereignisse in den letzten `weeks` Wochen */
  fromRecent?: { ids: string[]; weeks: number };
  /** zuerst der Kapitän, falls es einen gibt (Wortführer des Mannschaftsrats) */
  captainFirst?: true;
  /** Wortführer eines Lagers (Lagerbildung): 0 = größeres, 1 = kleineres Lager */
  camp?: 0 | 1;
  /** zufällig (Schlüssel für den Wurf), gewichtet nach den Merkmalen oben (Schlüssel), der Stärkste oder der mit der niedrigsten Moral */
  by: { random: string } | { weighted: string } | 'best' | 'lowestMorale';
}

/**
 * Wirkung wie in events.ts (`Effect`). Zusätze:
 * `wear: true` = Betrag × Abnutzung · `round: true` = danach auf ganze € runden ·
 * `ticketShare` (nur Spieltagsaktionen) = Betrag × gerundeter Anteil der Ticketeinnahmen des Heimspiels
 */
export type EffectSpec = Effect & { wear?: true; round?: true; ticketShare?: number };

/** P-12 b3a: Neigung einer Antwort in Grundeigenschaften (Wahl von KI-Trainer und Co-Trainer, gewichtet) */
export type Lean = Partial<Record<PsycheKey, number>>;
/** P-12 b3a: Quelle (Lagewert), Richtung, Darstellung eines Anlasses */
export type Source = 'cabin' | 'lead' | 'neutral';
export type Direction = 'good' | 'bad' | 'open';
/** Schweregrad eines Zufallsereignisses (E3.49, `GRADES_T14`): klein, mittel, schwer; schwere laufen in einem eigenen Topf */
export type EventGrade = 'small' | 'medium' | 'severe';
export type Display = 'popup' | 'note' | 'feed' | 'noteFeed';
/** P-12 b3a: ausgelöste Anlässe hängen an einem Ereignis statt an den Raten */
export type Trigger = 'bestFriends' | 'friendLeft' | 'reunion' | 'birthday' | 'milestone' | 'christmas' | 'transferWish'
  | 'playoffStart' | 'press' | 'homeLoss' | 'bigGame' | 'playoffHero' | 'shootoutWin' | 'derby' | 'devJump' | 'coachChange' | 'marketInterest' | 'contractEnd' | 'badGame' | 'highLoss';

/** Ein mögliches Ergebnis */
export interface OutcomeSpec {
  if?: Cond;
  /** Spieler, den dieses Ergebnis betrifft (Wirkungen mit target 'subject') */
  subject?: Pick;
  /** Text; P-12 b3a: auch Textliste `{ pick: […] }` (Zufallswahl) */
  text: TextSpec;
  tone: Tone;
  effects: EffectSpec[];
}

/** Text mit Varianten: erste passende Variante gilt; `{ pick: […] }` = Zufallswahl unter den passenden (P-12 b3a: abwechslungsreiche Texte) */
export type TextSpec = string | { if?: Cond; text: string }[] | { pick: (string | { if?: Cond; text: string })[] };

/** Planbarer Termin */
export interface TerminSpec {
  id: string;
  category: EventCategory;
  label: string;
  image?: string;
  pros: string;
  cons: string;
  /** Kosten zur Anzeige (gebucht wird über die Wirkungen) */
  cost?: number;
  /** Pause in Wochen */
  cooldown?: number;
  options?: { id: string; label: string }[];
  /** Termin braucht einen Spieler – Filter für die Auswahl beim Planen */
  subject?: PlayerFilter;
  sponsorTermin?: boolean;
  /** Gründe, warum der Termin diese Woche nicht geht */
  blocked?: { if: Cond; reason: string }[];
  /** Ergebnisse – oder Verweis auf eine Sonderfunktion in eventHooks.ts */
  outcomes: OutcomeSpec[] | { hook: string };
  /** P-12: nur mit Schalter (`p12`) bzw. nur ohne (`off`: vorhandener Termin, den P-12 durch einen umgebauten ersetzt); `p25`: nur mit Kondition und Frische */
  only?: 'p12' | 'off' | 'p25';
}

/** Zufallsereignis mit Entscheidung */
export interface RandomSpec {
  id: string;
  category: EventCategory;
  image?: string;
  /** relative Häufigkeit */
  weight: number;
  /** Pause in Wochen nach dem letzten Auftreten */
  cooldown?: number;
  /** kann nur auftreten, wenn … */
  when?: Cond;
  /** betroffene Spieler (der Reihe nach: {subject}, {subject2}) */
  subjects?: Pick[];
  title: string;
  text: TextSpec;
  /** Antworten (Event mit Handlung); stille Anlässe haben keine, sondern `outcomes` */
  options: { id: string; label: string; hint: string; outcomes: OutcomeSpec[]; /** Ergebnisse mit Schweregraden (E3.49), sonst `outcomes` */ graded?: OutcomeSpec[]; lean?: Lean }[];
  /** Antwort, die der Co-Trainer ohne Entscheidung wählt (P-12: nur noch ohne Trainer-Charakter) */
  fallback: string;
  // ---- P-12 b3a (alle optional; ohne Angabe: Quelle aus `category`, Richtung offen, Popup) ----
  source?: Source;
  direction?: Direction;
  display?: Display;
  /** Schweregrad (E3.49); ohne Angabe gilt die allgemeine Schärfe der Anlässe */
  grade?: EventGrade;
  /** Vorrang beim Fragen (Standard 1) */
  priority?: number;
  /** öffentlich: immer sichtbar; sonst Kabine – Meldung nur mit Wissen des Trainers */
  public?: true;
  /** Grundchance, dass ein Kabinen-Anlass durchsickert (0–1) */
  leak?: number;
  /** ausgelöst statt gezogen */
  trigger?: Trigger;
  /** immer als Popup beim Manager (Ausnahme von der Drossel; Geldentscheidung, Matthias 13.12.2026) */
  alwaysAsk?: true;
  /** KI-Vereine entscheiden nach der Vereinsführung statt nach dem Trainer (Antworten zahlen / gegenangebot / ablehnen) */
  /** KI-Regel statt Wahl nach Charakter: 'finance' Geldfragen (b4), 'troublemaker' Unruhestifter freigeben (Option mit Auflösung, b7) */
  aiRule?: 'finance' | 'troublemaker';
  /** nur mit P-12 im Topf (`p12`) bzw. nur ohne (`off`: vorhandener Eintrag, den P-12 durch einen umgebauten ersetzt) */
  only?: 'p12' | 'off' | 'p25';
  /** stiller Anlass: Ergebnisse ohne Antwort */
  outcomes?: OutcomeSpec[];
}

// ---------------------------------------------------------------- Spieltagsaktionen

/** Bedingung an das Heimspiel (für `blocked` von Spieltagsaktionen) */
export interface GameCond {
  /** Wettbewerbsphase: regular, prePlayoffs, playoffs, playdowns */
  stage?: string[];
  /** erstes Heimspiel der Hauptrunde */
  firstHomeGame?: true;
  /** Gegner ist ein Rivale */
  derby?: true;
  any?: GameCond[];
  not?: GameCond;
}

/** Spieltagsaktion: gehört zu genau einem Heimspiel, kostet keine Trainingseinheit */
export interface ActionSpec {
  id: string;
  label: string;
  /** Bild in apps/web/public/images/stadium/ (ohne Endung) */
  image?: string;
  pros: string;
  cons: string;
  /** Kosten in € (als Spieltagskosten gebucht) */
  cost?: number;
  /** Pause in Heimspielen */
  cooldown?: number;
  sponsorTermin?: boolean;
  /** zählt für die Fanbasis als Familien-/Nachwuchsaktion */
  family?: boolean;
  /** wirkt am Wochenende nur halb */
  weekdayOnly?: boolean;
  /** Zusatznachfrage je Bereich (Anteil), Preisfaktor je Bereich, Freikarten (Anteil der Halle), Catering je Kopf (Faktor), Stimmung (Punkte) */
  demand?: Partial<Record<'standing' | 'seated' | 'business', number>>;
  priceFactor?: Partial<Record<'standing' | 'seated' | 'business', number>>;
  freeFill?: number;
  spend?: number;
  atmosphere?: number;
  blocked?: { if: GameCond; reason: string }[];
  /** Ergebnis nach dem Spiel (Abnutzung = Wiederholung in den letzten 4 Heimspielen) – oder Sonderfunktion */
  after: OutcomeSpec[] | { hook: string };
}

// ---------------------------------------------------------------- Trainingslager

/** Ereignis im Trainingslager (zwei je Camp, Antwortkarten) */
export interface CampEventSpec {
  id: string;
  title: string;
  image?: string;
  /** betroffene Spieler (der Reihe nach {subject}, {subject2}); im Trainingslager zusätzlich by: youngest / topLeadership / lowestProfessionalism */
  subjects?: CampPick[];
  text: TextSpec;
  answers: { id: string; label: string; hint: string; outcomes: OutcomeSpec[] }[];
  fallback: string;
}
export type CampPick = { by: 'youngest' | 'topLeadership'; notFirst?: true } | { by: 'lowestProfessionalism'; amongFirst: number; seasonKey: string };

// ---------------------------------------------------------------- Saison-Exit-Gespräche

/**
 * Zahl in Gesprächen: fest oder Grundwert + Summe (Gewicht × Faktor), danach optional × Diva-Faktor (1 + Ausprägung Diva).
 * Faktoren: 'pro' = Professionalität (0–1), { trait } = Ausprägung des Charakterzugs (0 oder 0,5–1), { roll } = Zufall 0–1;
 * mehrere Faktoren in einer Liste werden erst addiert, dann gewichtet. Beispiel „0,3 + 0,6 × Professionalität“:
 * { base: 0.3, plus: [{ k: 0.6, of: 'pro' }] }
 */
/** `kenner`: Menschenkenner im Trainerteam (P-12) – liefert `EVENT_TRAITS.menschenkenner.TALK`, sonst 0; in Inhalten mit k = 1 */
export type TalkFactor = 'pro' | 'kenner' | { trait: TraitId } | { roll: string };
export type Num = number | { base?: number; plus?: { k: number; of: TalkFactor | TalkFactor[] }[]; times?: 'diva' };

/** Bedingung im Gespräch (mehrere Felder = UND) */
export interface TalkCond {
  /** Zufall unter Schwelle */
  roll?: string;
  below?: Num;
  /** Spieler hat Charakterzug */
  trait?: TraitId;
  /** Professionalität über (0–1) */
  proAbove?: number;
  position?: string[];
  /** mindestens so viele Spiele */
  gpAtLeast?: number;
  /** Fangquote vorhanden (Torhüter mit Schüssen) */
  hasSvp?: true;
  /** Vertrag endet mit dieser Saison (oder fehlt) */
  contractEnds?: true;
  /** Saisonbewertung (Z-3): Urteil „Limit verschoben“ bzw. „Leistung nicht gebracht“ */
  verdict?: 'limit' | 'flop';
  /** Saisonbewertung mit Notenschnitt */
  hasGrade?: true;
  any?: TalkCond[];
  not?: TalkCond;
}

/** Ergebnis einer Antwort: Text, Ton, Moral zum Saisonstart, Sommer-Motivation, weitere Wirkungen */
export interface TalkOutcomeSpec {
  if?: TalkCond;
  text: string;
  tone: Tone;
  startMorale?: Num;
  /** Sommer-Motivation (Faktor, 1 = neutral): wie intensiv der Spieler im Sommer trainiert – wirkt im Leistungstest am 01.08. */
  drive?: Num;
  /** raise (Gehalt +pct), bonus (Punkteprämie), promise (Rollen-Versprechen passend zur Position), release (Vertrag endet), money (Kosten) */
  effects?: ({ kind: 'raise'; pct: number } | { kind: 'bonus'; perPoint: number } | { kind: 'promise' } | { kind: 'release' } | { kind: 'money'; amount: number })[];
}

export interface TalkAnswerSpec { id: string; label: string; hint: string; hiddenIf?: TalkCond; outcomes: TalkOutcomeSpec[] }

/**
 * Gesprächsthema. Platzhalter: {name} (Vorname), {age}, {gp} Spiele, {points}, {toi} Minuten je Spiel, {svp} Fangquote in %,
 * {league} Liga des Vereins, {promise} versprochene Rolle (passend zur Position),
 * {dev} Veränderung der Gesamtstärke in der Saisonbewertung („+0,6“), {grade} Notenschnitt („2,45“).
 * Welches Thema ein Spieler bekommt, regelt `talkTopic` in exitTalks.ts.
 */
export interface TalkTopicSpec {
  id: string;
  title: string;
  /** Was der Spieler sagt (Varianten mit Bedingung möglich) */
  say: string | { if?: TalkCond; text: string }[];
  answers: TalkAnswerSpec[];
  /** Antwort des Co-Trainers */
  fallback: string;
}

/**
 * Baustellen-Ereignis (Z-5, Datei baustelle.ts): tritt an einer laufenden Baustelle des Vereins auf, Wahl mit Frist.
 * Platzhalter: {bau} = Bezeichnung des Baus. Zusätzlich zu den Wirkungen: `delayWeeks` = Verzug in Wochen (Zahl oder [von, bis]),
 * `costShare` = Mehrkosten als Anteil der Bausumme (Zahl oder [von, bis]; Betreiberhalle: Betreiber zahlt, Miete steigt etwas).
 * Negative `delayWeeks` = der Bau wird früher fertig.
 */
export interface SiteOutcomeSpec {
  if?: Cond;
  text: string;
  tone: Tone;
  delayWeeks?: number | [number, number];
  costShare?: number | [number, number];
  effects?: EffectSpec[];
}
export interface SiteEventSpec {
  id: string;
  weight: number;
  image?: string;
  title: string;
  text: string;
  options: { id: string; label: string; outcomes: SiteOutcomeSpec[] }[];
  /** Antwort des Geschäftsführers ohne Entscheidung */
  fallback: string;
  /** nur Bauten mit mindestens so vielen Wochen Bauzeit */
  minWeeks?: number;
}
