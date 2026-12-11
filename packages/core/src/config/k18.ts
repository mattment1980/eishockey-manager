/**
 * Stellschrauben und Schalter K-18: Stufe 1 „Jugendökonomie“ und Stufe 2 „Eigene Jugend“ (Kooperation und Förderlizenz,
 * Ausbildungsentschädigung, Ausbau der Akademie nach Ertrag; Entscheidungen: Projekt `k18-stufe2-entscheidungen.md`).
 * Stufe 1 (U23-Regel, Auffüllen aus der Akademie, Mindeststandard,
 * Saisonalter, weniger Angebot, Erstverhandlungsrecht, KI-Kaderplanung). Konzept: Projekt `k18-konzept.md`;
 * Entscheidungen des Baus und Messwerte: `docs/k18-bauvermerke.md`; Regeln: `docs/u23-regel.md`.
 * Genutzt in: u23.ts (Regel, Prüfung, Auffüllen, Mindeststandard), lineup.ts, injuries.ts, shortage.ts, matchday.ts,
 * market/*, lead/squad.ts, youth.ts, data/academy.ts, data/generator.ts, sim/match/quick.ts.
 * Prüfen nach Änderung: pnpm check:params k18 (zusätzlich: pnpm simlab --welten 3 --saisons 6 --spiele wuerfel).
 *
 * **Schalter:** `ON` ist der Hauptschalter – aus = Verhalten wie vor K-18 (Fallback `main` @ 7239de8, Fingerabdruck
 * `scripts/fingerprint-basis-vor-k18.txt`). Jeder Baustein hat einen eigenen Schalter und ist einzeln abschaltbar.
 * Im Code nie direkt lesen, sondern über `k18('RULE')` (= `ON` und Baustein an).
 */
import type { Housing } from '@ehm/schema';

export const K18 = {
  // ── Schalter ─────────────────────────────────────────────────────────────
  /** Hauptschalter: alles K-18 Stufe 1 (aus = Verhalten wie Fallback) */
  ON: true,
  /** U23/U21-Regel je Liga, gemeinsame Prüfung mit der Ausländerregel, Reihenfolge, Pflicht zum Auffüllen (1a–1h, 1j, 1j-2, 1l) */
  RULE: true,
  /** Mindeststandard Liga 1/2: Ausstattung, Jahrgangssperre, Frist, Strafe (1k) */
  STANDARD: true,
  /** Auffüllen aus der Akademie: Platzhalter in Stärke der eigenen U20, Lizenzschwelle (1i, 1j-3) */
  FILL: true,
  /** Abschlag je fehlender Reihe in Würfeltabelle und KI-Bewertung (1m) */
  THREE_LINES_COST: true,
  /** Saisonalter (Jahrgang) in Markt und Planung statt Tagesalter (3b) */
  SEASON_AGE: true,
  /** Abgang nicht übernommener Talente ab `LEAVE_AGE` statt `FREE_AGENTS.LEAVE_FROM_AGE` (3e) */
  LEAVE: true,
  /** Erstverhandlungsrecht des Ausbildungsvereins bis `FIRST_TALK_UNTIL` (3f) */
  FIRST_TALK: true,
  /** KI-Kaderplanung: Zielbestand, Pflichtwert, Übernahme nach Wert (4a, 4c, 4d, 4e) */
  AI_PLAN: true,

  // ── Schalter Stufe 2 „Eigene Jugend“ (alle aus = Verhalten der Stufe 1, Fingerabdruck `scripts/fingerprint-basis-k18-stufe1.txt`) ──
  /** Kooperation und Förderlizenz: Abschluss im Sommer, Einsatz beim Partner, Rückruf, Eiszeit-Zusage (2a–2j, 3a, 4b, 4f) */
  COOP: true,
  /** Ausbildungsentschädigung beim ersten Wechsel eines Eigengewächses bis U23 (5a/5b) */
  FEE: true,
  /** KI baut die Akademie nach Ertrag aus (E20 in `aiAcademyWants`). Aus, bis Matthias die Rechnung gesehen hat */
  YIELD_UP: false,
  /** KI baut die Akademie nach Ertrag ab. Bleibt aus, bis die Grundwerte geeicht sind (Entscheidung Matthias 10.12.2026) */
  YIELD_DOWN: false,

  // ── Regel (1a–1e) ────────────────────────────────────────────────────────
  /**
   * Pflichtplätze für deutsche Feldspieler je Ligaebene: `u23` Plätze gesamt, davon mindestens `u21` für U21,
   * höchstens `u24` der Plätze darf ein U24 belegen. Liga 3: keine Regel. Gelesen über `rulesOf` (eine Liga kann in
   * `League.rules.young` eigene Zahlen tragen). Entscheidung Matthias (1a–1c) – nicht ohne Rücksprache ändern.
   */
  SLOTS: { 1: { u23: 3, u21: 0, u24: 1 }, 2: { u23: 3, u21: 2, u24: 0 } } as Record<number, { u23: number; u21: number; u24: number }>,
  /** Saisonalter, bis zu dem ein Spieler als U23 / U21 zählt, und das Saisonalter des U24 (1e: Saison S − Geburtsjahr) */
  AGE_U23: 22, AGE_U21: 20, AGE_U24: 23,

  // ── Kosten von drei Reihen (1m) ──────────────────────────────────────────
  /**
   * Abschlag auf die Mannschaftsstärke (Anzeigepunkte) je Sturmreihe ohne Eiszeit, je Ligaebene. Gemessen mit der Engine
   * (`scripts/k18-eichung.ts`, 6.000 Spiegel-Spiele je Liga mit der Fitness aus 3 Welten × 2 Saisons): Drei Reihen verlieren gegen
   * vier 46,8 / 48,0 / 48,4 % – das sind −0,18 / −0,12 / −0,10 Stärkepunkte, während `teamStrength` ohne vierte Reihe um
   * +0,13 / +0,12 / +0,10 steigt. Abschlag = Differenz. Spanne 0,1–0,5. Wirkt nur im gewürfelten Spiel und in Bewertungen,
   * nie in der Engine (die rechnet Müdigkeit selbst).
   */
  LINE_COST: { 1: 0.3, 2: 0.24, 3: 0.2 } as Record<number, number>,

  // ── Auffüllen aus der Akademie (1h, 1i) ──────────────────────────────────
  /** höchstens so viele Platzhalter für Pflichtplätze je Spiel (1h) */
  FILL_MAX: 3,
  /**
   * Abstand der Platzhalter unter der U20-Stärke der eigenen Akademie (intern, 10 = 1,0 Anzeige): Die Platzhalter sind die
   * Ergänzungsspieler der U20, nicht ihre Stammspieler. Spanne 0–15.
   */
  FILL_GAP: 5,
  /** Streuung der Platzhalter-Stärke je Spiel (intern, ±). Spanne 0–6 */
  FILL_SPREAD: 3,

  // ── Mindeststandard (1k) ─────────────────────────────────────────────────
  /**
   * Feste Ausstattung der Akademie als Lizenzauflage je Ligaebene (Vorschlag des Baus nach dem Beispiel im Konzept – Matthias
   * vorlegen): `helpers` = Abdeckung mit Übungsleitern (1 = nach Bedarf), `coaches` = Nachwuchstrainer (U20, U17; nur
   * Manager-Vereine – die KI führt einen gedachten Trainer), `center` = Leistungszentrum mindestens Stufe, `housing` = Wohnraum
   * mindestens. U17 und U20 sind immer im Spielbetrieb.
   */
  STANDARD_TABLE: {
    1: { helpers: 1, coaches: 2, center: 1, housing: 'families' },
    2: { helpers: 1, coaches: 2, center: 0, housing: 'none' },
  } as Record<number, { helpers: number; coaches: number; center: number; housing: Housing }>,
  /**
   * Strafe je Saison unter dem Mindeststandard (€) je Ligaebene. Stufe 2 (Entscheidung 10.12.): deutlich über der Ersparnis,
   * Startwerte 300 T€ (Liga 1) / 100 T€ (Liga 2), im Lauf eichen; Stufe 1 hatte 0. Spanne 0–600.000
   */
  STANDARD_PENALTY: { 1: 300_000, 2: 100_000 } as Record<number, number>,
  /** Frist für Aufsteiger in Saisons (im Fristjahr gilt die Schwelle der alten Liga). Spanne 0–2 */
  STANDARD_GRACE: 1,
  /** KI fällt erst ab dieser Eskalationsstufe unter den Mindeststandard (Stilllegen, Abbau). Spanne 2–4 */
  STANDARD_AI_BELOW_STAGE: 3,

  // ── Markt (3e, 3f) ───────────────────────────────────────────────────────
  /** Vereinslose verlassen die Welt ab diesem Alter (vor K-18: 19). Stufe wählt Matthias nach der Messung 18 gegen 19 */
  LEAVE_AGE: 18,
  /** Erstverhandlungsrecht: bis zu diesem Tag (MM-TT) des letzten Vertragsjahres verhandelt nur der Ausbildungsverein */
  FIRST_TALK_UNTIL: '12-31',

  // ── KI-Kaderplanung (4a, 4d) ─────────────────────────────────────────────
  /** Zielbestand junger Deutscher (Feldspieler) je Verein in Liga 1 und 2 (4a) */
  TARGET_YOUNG: 4,
  /** davon in Liga 2 mindestens so viele U21, in Liga 1 höchstens so viele U24 */
  TARGET_U21: { 1: 0, 2: 3 } as Record<number, number>,
  TARGET_U24: { 1: 1, 2: 0 } as Record<number, number>,
  /**
   * Übernahme nach Wert (4d): Ein Talent des KI-Jahrgangs wird übernommen, wenn sein Wert über die Laufzeit des Fördervertrags
   * (Stärkepunkte in der Aufstellung gegen den Platzhalter der eigenen Akademie, mit erwarteter Entwicklung) das Gehalt trägt.
   * `KEEP_YEAR_GAIN` = erwarteter Zuwachs je Jahr als Anteil der Lücke zum (geschätzten) Potenzial. Spanne 0,1–0,3
   */
  KEEP_YEAR_GAIN: 0.17,
  /** Wert eines Stärkepunkts (intern) je Saison in Euro bei Gehaltsniveau 1 – wie in der Marktbewertung der KI (`market/ai.ts`, Auswahlwert). Spanne 3.000–5.000 */
  KEEP_POINT_EURO: 4000,
  /** höchstens so viele Übernahmen je Verein und Jahrgang (Grenze neben der Kadergröße). Spanne 2–6 */
  KEEP_MAX: 4,

  // ── Stufe 2: Kooperation und Förderlizenz (2a–2j, 3a, 4b, 4f) ─────────────
  /** höchstens so viele Förderspieler je Verein gleichzeitig (2c) */
  COOP_MAX: 4,
  /** Anteil des Gehalts, den der Partner trägt, solange der Spieler bei ihm spielt (fest, Entscheidung 10.12.) */
  COOP_SALARY_SHARE: 0.5,
  /** Rückruf: kein Rückruf in den ersten Tagen nach der Abgabe; Vorlauf bis zur Rückkehr (Tage) */
  COOP_RECALL_LOCK: 14, COOP_RECALL_NOTICE: 7,
  /** „Pflichtspieler fällt lange aus“ (Rückruf nach Playoff-Beginn, KI-Rückruf c): Ausfall mindestens so viele Tage. Spanne 14–42 */
  COOP_LONG_OUT_DAYS: 21,
  /** Stammplatz beim Stammverein (KI ruft zurück bzw. gibt nicht ab): Rang auf der genauen Position höchstens – C/LW/RW 3 (Reihe 1–3), D 6, G 2 */
  COOP_REGULAR_RANK: { C: 3, LW: 3, RW: 3, D: 6, LD: 6, RD: 6, G: 2 } as Record<string, number>,
  /** O-40 (a): KI ruft nur zurück, wenn der Spieler zu Hause innerhalb dieses Rangs je Position stünde (zwei Sturmreihen, vier Verteidiger) – Abstand zur Abgabe. Spanne F 1–3, D 2–6 */
  COOP_RECALL_RANK: { C: 2, LW: 2, RW: 2, D: 4, LD: 4, RD: 4, G: 1 } as Record<string, number>,
  /** Mindestkader beim Stammverein nach der Abgabe (Stürmer, Verteidiger, Torhüter) */
  COOP_KEEP_SQUAD: { F: 13, D: 8, G: 2 } as Record<string, number>,
  /** junge Deutsche, die der Stammverein über seine Pflichtplätze hinaus behält (Puffer bei Ausfällen) */
  COOP_KEEP_YOUNG: 1,
  /** Abstand unter der Stärkegrenze der Partnerliga (Anzeige): nur wer darunter liegt, wird abgegeben; KI ruft beim Erreichen zurück */
  COOP_CAP_MARGIN: 0.3,
  /**
   * Eiszeit-Zusage (2i): Anteil der Spiele, in denen er verfügbar war (Verletzung/Sperre ruhen), und mittlere Eiszeit (Minuten) je Spiel.
   * Geprüft zum Monatswechsel, ab `COOP_ICE_MIN_GAMES` verfügbaren Spielen im Monat
   */
  COOP_ICE: { regular: { share: 0.8, minutes: 8 }, top: { share: 0.8, minutes: 13 } } as Record<string, { share: number; minutes: number }>,
  COOP_ICE_MIN_GAMES: 3,
  /** Bruch der Zusage: Moral des Spielers sinkt; ab so vielen Brüchen in einer Saison endet die Kooperation zum Saisonwechsel */
  COOP_BREAK_MORALE: 8, COOP_BREAK_MAX: 2,
  /** KI-Partner: Wert eines Pflichtplatzes, den ein Förderspieler deckt (€ je Saison bei Gehaltsniveau 1). Spanne 0–40.000 */
  COOP_SLOT_EURO: 15_000,
  /** KI sagt so viele Förderspieler weniger zu, als sie im Frühjahr als Kandidaten zählt (Puffer bis zum Saisonwechsel). Spanne 0–2 */
  COOP_AI_SPARE: 1,
  /** Angebote an Manager-Vereine gelten so viele Tage */
  COOP_OFFER_DAYS: 21,

  // ── Stufe 2: Ausbau der Akademie nach Ertrag (E20, `academyYield.ts`) ─────
  /** Ausbau, wenn der Ertrag mindestens diesen Anteil der Kosten nach dem Schritt trägt (1 = Gewinnschwelle). Spanne 0,5–1,5 */
  YIELD_UP_RATIO: 1,
  /** Abbau (Schalter `YIELD_DOWN`, aus), wenn der Ertrag unter diesem Anteil der Kosten liegt. Spanne 0,1–0,8 */
  YIELD_DOWN_RATIO: 0.3,
  /** geschätzte Wahrscheinlichkeit, dass ein Eigengewächs im letzten Vertragsjahr wechselt (erwartete Entschädigung). Spanne 0,2–0,6 */
  YIELD_FEE_CHANCE: 0.4,

  // ── Stufe 2: Ausbildungsentschädigung (5a/5b) ────────────────────────────
  /**
   * Ausbildungsentschädigung (€) beim ersten Wechsel eines Eigengewächses weg vom Ausbildungsverein, solange er dort unter Vertrag steht
   * und in der ersten Saison des neuen Vertrags noch U23 ist. Zeilen = Saisonalter (bis 19 / 20–21 / 22), Spalten = Stärke nach
   * `FEE_STRENGTH` (Anzeige; nicht nach Potenzial – die Tabelle verrät nichts Verstecktes). Werte für einen neuen Verein in Liga 1,
   * tiefere Ligen über `FEE_LEVEL`. Vom Bau gesetzt, im Lauf zu eichen (zusammen mit dem Erstverhandlungsrecht). Spanne je Wert ×0,5–×2.
   */
  FEE_TABLE: [[10_000, 25_000, 50_000, 90_000], [10_000, 30_000, 60_000, 110_000], [10_000, 30_000, 70_000, 130_000]],
  /** Stärkegrenzen der Spalten (Anzeige): unter 9 / 9 bis unter 10,5 / 10,5 bis unter 12 / ab 12 */
  FEE_STRENGTH: [9, 10.5, 12],
  /** Anteil der Tabelle je Ligaebene des neuen Vereins – ein Drittligist zahlt wenig, damit die Entschädigung keinen Spieler aus der Welt drängt (B5). Spanne 0,1–1 */
  FEE_LEVEL: { 1: 1, 2: 0.5, 3: 0.2 } as Record<number, number>,
  /** Faktor auf die ganze Tabelle – zum Eichen in der Simlab (1 = Tabelle wie oben). Spanne 0,5–3 */
  FEE_SCALE: 1,
  /** Die KI verteilt die Entschädigung in ihrer Bewertung auf so viele Vertragsjahre (Kosten je Jahr neben dem Gehalt). Spanne 1–4 */
  FEE_SPREAD_YEARS: 3,
};

type Switch = 'RULE' | 'STANDARD' | 'FILL' | 'THREE_LINES_COST' | 'SEASON_AGE' | 'LEAVE' | 'FIRST_TALK' | 'AI_PLAN' | 'COOP' | 'FEE' | 'YIELD_UP' | 'YIELD_DOWN';
/** Schalter der Stufe 2 (alle aus = Stufe 1) – für Prüfskripte und Simlab-Varianten */
export const K18_STAGE2 = ['COOP', 'FEE', 'YIELD_UP', 'YIELD_DOWN'] as const;
/** Baustein aktiv? (Hauptschalter und Baustein) */
export const k18 = (part: Switch): boolean => K18.ON && K18[part];
