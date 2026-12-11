/**
 * FORMAT DER MAGAZIN-BAUSTEINE („Eiszeit“, L-02) – Kurzanleitung
 *
 * Ein Baustein ist ein Satz (oder Satzteil) mit Platzhaltern für einen festen Platz (`slot`) in einer Ausgabe.
 * Absätze werden aus mehreren Plätzen zusammengesetzt (z. B. Leitartikel: Einstieg → Fakten → Wendung → Schluss),
 * so entstehen viele Kombinationen. Keine Programmlogik in den Einträgen – fehlt ein Platzhalter oder eine Bedingung,
 * hier (Vokabular) und in media/magazine/facts.ts bzw. media/magazine/index.ts ergänzen.
 *
 * Kennung: Gruppe + Position (wird von `group` vergeben); neue Bausteine ans Ende ihrer Gruppe.
 * Sperre: Ein benutzter Baustein ist für die nächsten Ausgaben desselben Vereins gesperrt (MAGAZINE.LOCK).
 * Ein Baustein wird nur gewählt, wenn alle Platzhalter belegt sind und alle Bedingungen zutreffen.
 *
 * Bedingungen (`if`): Feld → Wert. true/false = Feld muss genau so sein; Zahl = Feld mindestens so groß;
 * [von, bis] = Feld im Bereich; Liste = Feld ist einer der Werte. Felder: siehe COND_FIELDS.
 *
 * Platzhalter in geschweiften Klammern, z. B. {team}. Vereine: Stadtname im Singular („Kassel gewinnt“),
 * {teamVoll} = voller Name (nur ohne Verb im Plural verwenden). Spieler: {spieler} = Vorname Nachname, {spielerNach} = Nachname.
 * Keine verdeckten Werte (Potenzial, Schmerzgrenzen, Engine-Zahlen) in Texten.
 */

export type CondValue = boolean | number | [number, number] | (string | number)[];
export type MagCond = Record<string, CondValue>;

export interface MagBlock {
  id: string;
  slot: string;
  text: string;
  if?: MagCond;
}

/** Zeile in einer Gruppe: Text und optional Bedingungen */
export type Row = string | [string, MagCond];

/** Gruppe von Bausteinen für einen Platz; Kennung = Präfix + laufende Nummer */
export const group = (prefix: string, slot: string, rows: Row[]): MagBlock[] =>
  rows.map((r, i) => (typeof r === 'string' ? { id: `${prefix}-${i + 1}`, slot, text: r } : { id: `${prefix}-${i + 1}`, slot, text: r[0], if: r[1] }));

/**
 * Bekannte Bedingungsfelder (Test prüft, dass nur diese benutzt werden).
 * month: Kalendermonat (1–12) · late: ab Januar · early: September/Oktober · playoffs: Playoff-/Abschlussausgabe
 * mine: betrifft den eigenen Verein · place/placeStart: Tabellenplatz am Monatsende/-anfang · n: Vereine der Liga
 * top3/bottom3: oben/unten in der Tabelle · streak: Siege in Folge · losing: Niederlagen in Folge · gap: Punkte Vorsprung
 * goals/assists/points: im Monat · avgGood: Notenschnitt ≤ 2,5 · avgBad: Notenschnitt ≥ 4,0 · pos: G/D/F
 * up/down/same: Bewegung im Power-Ranking · rank: Platz im Power-Ranking · last: Letzter im Ranking · shutouts: zu null im Monat
 * home: Heimspiel als Nächstes · derbyNext: Derby als nächstes Spiel · games: Spiele im Zeitraum · tone: Ton der Kolumne 1–5
 * first: erste Ausgabe der Saison · wins/losses: Siege/Niederlagen im Zeitraum · gd: Tordifferenz · trend: 'up'/'down'/'flat' (Kolumne)
 * steps: Plätze Bewegung im Power-Ranking · favorite: Favorit laut Saisonvorschau (Top 3) · ownWon: eigener Verein hat das Derby gewonnen
 */
export const COND_FIELDS = [
  'month', 'late', 'early', 'playoffs', 'mine', 'place', 'placeStart', 'n', 'top3', 'bottom3', 'streak', 'losing', 'gap',
  'goals', 'assists', 'points', 'avgGood', 'avgBad', 'pos', 'up', 'down', 'same', 'rank', 'last', 'shutouts', 'home', 'derbyNext',
  'games', 'tone', 'first', 'playoffTeam', 'champion', 'wins', 'losses', 'gd', 'trend', 'favorite', 'ownWon', 'steps',
] as const;
