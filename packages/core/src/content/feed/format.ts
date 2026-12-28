/**
 * FORMAT DES SOCIAL-MEDIA-FEEDS (L-07) – Kurzanleitung
 *
 * Ein Post ist ein reiner Daten-Eintrag in posts.ts: Absender (`from`), Anlass (`on`), Ton (`tone`), Text mit Platzhaltern,
 * optional Bedingungen (`if`, festes Vokabular unten), ein betroffener Spieler (`subject`) und ein Bild-Pool (`image`).
 * Keine Programmlogik in den Einträgen – fehlt Vokabular, hier und in feed.ts (`check`) ergänzen.
 * Neue Posts ans Ende ihrer Gruppe; die Kennung entsteht aus Gruppe + Position.
 *
 * Perspektive: {verein} ist immer der Verein des Managers, {gegner} der Gegner – auch in Posts der Gegner-Fans.
 *
 * Platzhalter:
 *   {verein} {kurz} {stadt} · {gegner} {gegnerKurz} {gegnerStadt} · {ergebnis} (aus Sicht {verein}) {ergebnisGegner} (aus Sicht {gegner})
 *   {spieler} {spielerVorname} {spielerNachname} (= `subject`) · {tore} {punkte} (des Spielers im Spiel) · {paraden} {fangquote} (Torhüter)
 *   {strafen} (Strafen des Spielers) · {platz} {punkteTabelle} {serie} (Spiele in Folge) · {zuschauer} · {trainer} {kapitaen} {sponsor}
 *   {ausfall} (z. B. „drei Wochen“) · {termin} (Termin/Ereignis) · {runde} {serienstand} (Playoffs) · {tag} (Wochentag des Spiels)
 *   {halle} (Name der eigenen Halle)
 *
 * Anlass „stadium“ (S-02a): Rückmeldung zur Halle nach einem Heimspiel; Bedingung `stadium` = Thema (arena/venue/signals.ts STADIUM_TOPICS).
 * Ist ein Platzhalter in der Lage nicht belegt (z. B. {zuschauer} bei Auswärtsspielen), wird der Post nicht gewählt.
 *
 * Bilder: Schlüssel unter apps/web/public/images/feed/ ohne Endung (z. B. 'fans-jubel'); mehrere = Pool.
 * Prüfen: npx vitest run tests/media/feed.test.ts (Platzhalter, Bedingungen, Bilder, Abdeckung je Absender und Anlass).
 */
import type { FeedSender, FeedTone, TraitId } from '@ehm/schema';

export type { FeedSender, FeedTone };
/** Anlass: Ergebnis, Vorbericht (Vortag), Alltag, Tabelle, Zu-/Abgang, Verletzung, Termin/Ereignis im Verein */
export type FeedOccasion = 'result' | 'preview' | 'daily' | 'table' | 'transfer' | 'injury' | 'event' | 'stadium';
/** Betroffener Spieler: Torschütze (meiste Tore), Topscorer (meiste Punkte), eigener Torhüter, Strafensünder, Zu-/Abgang/Verletzter (Anlass), beliebiger Leistungsträger */
export type FeedSubject = 'scorer' | 'star' | 'goalie' | 'sinner' | 'news' | 'any';

/** Bedingungen. Mehrere Felder = alle müssen zutreffen. */
export interface FeedCond {
  /** Spiel (result/preview): Sieg, Heimspiel, Derby, Playoffs */
  won?: boolean;
  home?: boolean;
  derby?: boolean;
  playoffs?: boolean;
  /** Ergebnis: knapp (1 Tor), hoch (ab 4 Tore Unterschied), n. V./n. P., zu null gespielt, selbst ohne Tor */
  close?: boolean;
  blowout?: boolean;
  overtime?: boolean;
  shootout?: boolean;
  shutout?: boolean;
  shutoutAgainst?: boolean;
  /** Serien (inkl. dieses Spiels) */
  winStreakAtLeast?: number;
  losingStreakAtLeast?: number;
  /** Tabellenplatz von/bis; unteres Drittel/oberes Drittel */
  placeAtMost?: number;
  placeAtLeast?: number;
  bottom?: boolean;
  top?: boolean;
  /** Fanstimmung (0–100) */
  fansBelow?: number;
  fansAbove?: number;
  /** Spieler (`subject`): Tore/Punkte im Spiel, Strafen, Fangquote in % */
  goalsAtLeast?: number;
  pointsAtLeast?: number;
  penaltiesAtLeast?: number;
  savePctAtLeast?: number;
  savePctBelow?: number;
  /** Spieler: Charakterzug, Torhüter/Verteidiger/Stürmer, Ausländer, jung (≤ 21), erfahren (≥ 32) */
  subjectTrait?: TraitId[];
  subjectPos?: 'G' | 'D' | 'F';
  subjectImport?: boolean;
  subjectYoung?: boolean;
  subjectVeteran?: boolean;
  /** Anlass transfer: Zugang oder Abgang */
  transfer?: 'in' | 'out';
  /** Anlass event: Kennungen der Termine/Ereignisse/Aktionen; Ton des Ereignisses */
  event?: string[];
  eventGood?: boolean;
  /** Monate (1–12) */
  months?: number[];
  /** Anlass stadium: Themen der Halle (arena/venue/signals.ts), z. B. ['queue'] */
  stadium?: string[];
}

export interface PostDef {
  id: string;
  from: FeedSender;
  on: FeedOccasion;
  tone: FeedTone;
  text: string;
  subject?: FeedSubject;
  if?: FeedCond;
  /** Bild-Pool (sonst Standard-Pool nach Absender/Anlass/Ton) */
  image?: string[];
}
