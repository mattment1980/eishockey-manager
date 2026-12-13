/**
 * Beziehungen (P-12 a5; Konzept R6, R7; Entwurf `docs/p12-charaktermatrix.md`, freigegeben von Matthias 13.12.2026).
 * Skala −100 … +100, für beide Seiten gleich. Beziehung = Basiswert (aus Grundeigenschaften und festen Gemeinsamkeiten, nicht gespeichert)
 * + Abweichung aus Erlebnissen (gespeichert in `world.relations`, verblasst zum Basiswert). Alle Werte sind Startwerte (T-07).
 */
import type { PsycheKey } from '@ehm/schema';

/** Charaktermatrix: Abweichung einer Grundeigenschaft d = (Wert − 100) / 100, also −1 … +1 */
export const REL_MATRIX = {
  /** Grundton: Die meisten kommen miteinander aus (gleicht den mittleren Abzug für Unterschiede aus) */
  BASE: 36,
  /** jeder für sich, beide addiert; negative Gewichte zählen nur den Teil über der Mitte */
  GENERAL: { agreeableness: 35, ego: -25, sociability: 8 } as Partial<Record<PsycheKey, number>>,
  /** gleich und gleich gesellt sich gern: Abzug je Abstand */
  SIMILAR: { sociability: 25, professionalism: 22, ambition: 15, adaptability: 12, selfControl: 8 } as Partial<Record<PsycheKey, number>>,
  /** beide über der Mitte: Alphatiere und große Egos reiben sich, Gesellige verbinden sich */
  BOTH_HIGH: { ego: -120, dominance: -80, sociability: 40 } as Partial<Record<PsycheKey, number>>,
  /** Kreuz (in beide Richtungen): Eigenschaft der einen Person trifft Eigenschaft der anderen; hoch = über, tief = unter der Mitte */
  CROSS: [
    { a: 'dominance', aHigh: true, b: 'agreeableness', bHigh: true, w: 40 }, // Leitwolf und Verträgliche
    { a: 'ego', aHigh: true, b: 'agreeableness', bHigh: false, w: -50 }, // Ego trifft Unverträglichen
    { a: 'selfControl', aHigh: false, b: 'composure', bHigh: false, w: -45 }, // Hitzkopf reizt Nervöse
    { a: 'professionalism', aHigh: true, b: 'professionalism', bHigh: false, w: -50 }, // Profi und Schlendrian
  ] as { a: PsycheKey; aHigh: boolean; b: PsycheKey; bHigh: boolean; w: number }[],
};

export const REL = {
  /** feste Gemeinsamkeiten im Basiswert: Landsleute fern der Heimat (gemeinsame Nationalität, nicht die des Vereins), Altersabstand höchstens AGE_GAP Jahre, gleicher Ausbildungsverein; je 0–15 */
  COUNTRYMEN: 8, SAME_AGE: 4, AGE_GAP: 2, SAME_YOUTH: 6,
  /** je Spiel: zusammen in einer Reihe bzw. einem Verteidigerpaar (0–2), zusätzlich bei Sieg (0–1) */
  SHARED: 0.6, WIN: 0.2,
  /** je Spiel: Mentor ↔ junger Spieler bis YOUNG_UNTIL (0–1); Seele der Mannschaft ↔ jeder im Kader (0–0,5) */
  MENTOR: 0.3, YOUNG_UNTIL: 23, SOUL: 0.15,
  /** je Spiel und Intrigant: INTRIG_PAIRS zufällige Paare anderer im Kader verlieren INTRIG (0–4); seine Mitspieler auf dem Eis verlieren INTRIG_COACH zum Cheftrainer (0–1) */
  INTRIG: 2, INTRIG_PAIRS: 2, INTRIG_COACH: 0.4,
  /** je Spiel: Konkurrenz – aufgestellter und gesund nicht aufgestellter Spieler derselben Positionsgruppe (0–1) */
  RIVAL: 0.15,
  /**
   * Spieler ↔ Cheftrainer je Spiel: − COACH_TOI je fehlender Minute Eiszeit gegen die Rolle (höchstens COACH_TOI_MAX),
   * − COACH_SCRATCH für Star/Top auf der Tribüne, + COACH_PLAY bei mindestens erwarteter Eiszeit; Spielerversteher halbiert Abzüge (× COACH_SOFT);
   * Förderer (Trainer oder Co) ↔ junger Spieler + FOERDERER
   */
  COACH_TOI: 0.25, COACH_TOI_MAX: 1.5, COACH_SCRATCH: 1, COACH_PLAY: 0.1, COACH_SOFT: 0.5, FOERDERER: 0.2,
  /** Verblassen je Spiel des Vereins (Anteil der Abweichung; ≈ 0,036 → nach einer Saison rund 15 % übrig); zusammen Spielende verblassen × HOLD */
  DECAY: 0.036, HOLD: 0.3,
  /** Abweichungen unter FORGET (Betrag) werden gelöscht */
  FORGET: 0.2,
  /** Reihenchemie: Anteil der Beziehung (Beziehung × CHEM_SHARE, ±15 bei ±100), ersetzt mit P-12 die Zugpaar-Tabelle `COMPAT` */
  CHEM_SHARE: 0.15,
  /** Worte (Oberfläche, Warnungen): ab FRIEND „versteht sich gut“, ab CLOSE „enge Freundschaft“, bis DISLIKE „Abneigung“, bis ENEMY „Feindschaft“ */
  CLOSE: 60, FRIEND: 40, DISLIKE: -40, ENEMY: -60,
  /** Bester Freund (R17, Matthias 13.12.2026): Beziehung mindestens CLOSE länger als BEST_DAYS Tage; die Uhr stoppt unter CLOSE − BEST_BUFFER */
  BEST_DAYS: 365, BEST_BUFFER: 5,
};

/**
 * P-12 a8 Bindung an den Verein (R15): langsamer Wert 0–100. Je Spiel des Vereins läuft sie um RATE × (1 + Verträglichkeit − Ego, je über der
 * Mitte) Richtung Ziel = BASE + Heimat + Zugehörigkeit + Freunde + Trainer − gebrochene Versprechen + Fanliebling. Wirkung im Markt mit b6.
 */
export const BOND = {
  BASE: 40, START: 40,
  /** Ausbildungsverein (Eigengewächs) */
  HOME: 15,
  /** je Jahr im Verein, höchstens TENURE_MAX */
  TENURE_PER_YEAR: 4, TENURE_MAX: 20,
  /** je Freund im Kader (Beziehung ≥ REL.FRIEND), höchstens FRIENDS_MAX; Beziehung zum Cheftrainer × COACH */
  FRIEND: 3, FRIENDS_MAX: 12, COACH: 0.1,
  /** je gebrochenem Versprechen im laufenden Vertrag */
  BROKEN: 8,
  /** Fanliebling */
  FAN_FAVORITE: 10,
  /** Tempo je Spiel des Vereins (≈ 0,02: nach einer Saison rund zwei Drittel des Weges) */
  RATE: 0.02,
};

/**
 * P-12 a8 Fanliebling (R16, Matthias 13.12.2026): am Saisonende frühestens nach MIN_SEASONS Saisons im Verein, Chance je Saison
 * BASE + PERF × Anteil der Punkte am Vereinsbesten + HOMEGROWN + FIGHTER (Kämpfer oder Leader). Wirkung: Bindung, Fanstimmung + FANS je Spiel, wenn er spielt.
 */
export const FAN_FAV = { MIN_SEASONS: 3, BASE: 0.03, PERF: 0.12, HOMEGROWN: 0.05, FIGHTER: 0.05, FANS: 0.2 };

/**
 * P-12 a8 Sichtbarkeit (R9): eigene Spieler Stufe 1–5, + 1 je STEP_MONTHS Monate im Verein (mit Psychologe je STEP_MONTHS_PSY);
 * mindestens die Stufe aus dem Scouting. Beziehungsgeflecht: sichtbar, wenn der Cheftrainer zu einem der beiden mindestens SEE_FROM hat
 * (Psychologe, Menschenkenner, Feuerwehrmann senken die Schwelle um je SEE_HELP).
 */
export const SIGHT = { STEP_MONTHS: 6, STEP_MONTHS_PSY: 3, SEE_FROM: 25, SEE_HELP: 15 };
