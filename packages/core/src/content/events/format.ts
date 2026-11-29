/**
 * FORMAT DER EVENTS – Kurzanleitung (ausführlich mit Beispielen: docs/events-anleitung.md)
 *
 * Ein Event ist ein reiner Daten-Eintrag in einer der Dateien
 *   termine.ts (planbare Termine, ersetzen eine Trainingseinheit) · kabine.ts · wirtschaft.ts · fans.ts (Zufallsereignisse).
 * Keine Programmlogik: Bedingungen (`Cond`), Spieler-Auswahl (`Pick`), Ergebnisse (`OutcomeSpec`) und Wirkungen (`Effect`)
 * kommen aus dem festen Vokabular unten. Nur echte Sonderfälle verweisen mit `hook` auf eine Funktion in hooks.ts.
 *
 * Ergebnisse (`outcomes`) werden von oben nach unten geprüft – das erste, dessen `if` zutrifft (und dessen `subject`
 * jemanden findet), gilt. Der letzte Eintrag hat meist kein `if` (= sonst).
 *
 * Platzhalter in Texten: {subject} {subject2} = betroffene Spieler (Vor- und Nachname), {captain} = Kapitän,
 * {losingStreak} = Niederlagen in Folge.
 * Beträge in €, Moral/Fitness/Form/Stimmung in Punkten (0–100), `pct` = Anteil (0,05 = 5 %).
 * Bilder: `image` = Dateiname ohne Endung in apps/web/public/images/events/ (Datei zusätzlich in FILES in apps/web/src/images.ts).
 * Prüfen: pnpm check:params events (prüft u. a. jedes Event auf Bild, Platzhalter, Standardantwort; Bilanz: npx tsx scripts/event-check.ts).
 */
import type { TraitId } from '@ehm/schema';
import type { Effect, EventCategory, Outcome } from '../../events.ts';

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
}

/** Auswahl eines betroffenen Spielers. Findet sich niemand, passt das Event bzw. Ergebnis gerade nicht. */
export interface Pick {
  /** Kandidaten: Spieler, auf die mindestens einer der Filter zutrifft (ohne Angabe: ganzer Kader) */
  anyOf?: PlayerFilter[];
  /** Kandidaten je Charakterzug aneinandergehängt (Spieler mit zwei dieser Züge zählen doppelt) */
  traitList?: TraitId[];
  /** keine Kandidaten → ganzer Kader */
  orRoster?: true;
  /** ohne den bereits gewählten ersten Betroffenen */
  notFirst?: true;
  /** schon beim Planen gewählten Spieler nehmen, falls vorhanden */
  preferGiven?: true;
  /** zufällig (Schlüssel für den Wurf), der Stärkste oder der mit der niedrigsten Moral */
  by: { random: string } | 'best' | 'lowestMorale';
}

/** Wirkung wie in events.ts (`Effect`); `wear: true` = Betrag wird mit der Abnutzung multipliziert */
export type EffectSpec = Effect & { wear?: true };

/** Ein mögliches Ergebnis */
export interface OutcomeSpec {
  if?: Cond;
  /** Spieler, den dieses Ergebnis betrifft (Wirkungen mit target 'subject') */
  subject?: Pick;
  text: string;
  tone: Tone;
  effects: EffectSpec[];
}

/** Text mit Varianten: erste passende Variante gilt */
export type TextSpec = string | { if?: Cond; text: string }[];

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
  /** Ergebnisse – oder Verweis auf eine Sonderfunktion in hooks.ts */
  outcomes: OutcomeSpec[] | { hook: string };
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
  options: { id: string; label: string; hint: string; outcomes: OutcomeSpec[] }[];
  /** Antwort, die der Co-Trainer ohne Entscheidung wählt */
  fallback: string;
}
