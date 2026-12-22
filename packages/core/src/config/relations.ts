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
  /**
   * je Spiel: zusammen in einer Reihe bzw. einem Verteidigerpaar SHARED (0–2). Sieg und Niederlage (K-1c, Matthias 14.12.2026) wirken mannschaftsweit
   * auf jedes Paar im Spielberichtsbogen: Sieg + WIN (0–1), Niederlage − Reibung (unten); Reihenpartner × UNIT (1–3)
   */
  SHARED: 0.6, WIN: 0.5, UNIT: 2,
  /**
   * K-1 Reibung nach Niederlage (Matthias 14.12.2026): je Paar im Spielberichtsbogen − LOSS × (1 + Reizbarkeit beider), Reihenpartner × UNIT.
   * Reizbarkeit je Person = Σ |Gewicht| × Abweichung von der Mitte (negatives Gewicht: nur der Teil unter der Mitte, positives: nur darüber);
   * ab der LOSS_STREAK. Niederlage in Folge × (1 + LOSS_STREAK_STEP × (Serie − LOSS_STREAK + 1)), wächst ohne Deckel (K-1e: eine Serie zermürbt). Gegen die Erwartung (K-1b): × 2^((eigene − gegnerische Mannschaftsstärke) / LOSS_DOUBLE) –
   * Pleite des Favoriten reibt mehr, des Außenseiters weniger (Abstand 40 bei Doppel 25 → × 3 bzw. × 0,33).
   * Spannen LOSS 0,2–1,5 · Gewichte 0–3 · LOSS_STREAK 2–5 · LOSS_STREAK_STEP 0,1–0,6 · LOSS_DOUBLE 10–50
   */
  LOSS: 0.4, LOSS_TOUCHY: { composure: -1.5, agreeableness: -1.5, selfControl: -1, ego: 1 } as Partial<Record<PsycheKey, number>>,
  LOSS_STREAK: 3, LOSS_STREAK_STEP: 0.3, LOSS_DOUBLE: 25,
  /**
   * T-14 (Matthias 21.12.2026): Pleitenserie nur aus Niederlagen nach regulärer Spielzeit – eine Niederlage n. V. oder im Penaltyschießen
   * (ein Punkt) beendet die Serie. Gilt überall, wo eine Serie zählt (Vorstand, Kabine, Trainerentlassung, Ereignisse). false = jede Niederlage zählt
   */
  STREAK_REG_ONLY: false,
  /** je Spiel: Mentor ↔ junger Spieler bis YOUNG_UNTIL (0–1); Seele der Mannschaft ↔ jeder im Kader (0–0,5) */
  MENTOR: 0.3, YOUNG_UNTIL: 23, SOUL: 0.15,
  /** je Spiel und Intrigant: INTRIG_PAIRS zufällige Paare anderer im Kader verlieren INTRIG (0–4); seine Mitspieler auf dem Eis verlieren INTRIG_COACH zum Cheftrainer (0–1) */
  INTRIG: 2, INTRIG_PAIRS: 2, INTRIG_COACH: 0.4,
  /** je Spiel: Konkurrenz – aufgestellter und gesund nicht aufgestellter Spieler derselben Positionsgruppe (0–1) */
  RIVAL: 0.15,
  /**
   * Unklare Rollen erzeugen Konflikte (T-14 S3 P4, Matthias 20.12.2026): je Spiel jedes benachbarte Paar auf gleicher Position in der Aufstellung
   * (C1–C2, C2–C3, C3–C4, ebenso LW, RW, LD, RD; Torhüter 1–2). Liegen beide in der Stärke auf dem Platz (Anzeigepunkte) weniger als ROLE_CLEAR
   * auseinander, ist nicht klar, wer die Nummer vor dem anderen ist: Beziehung − ROLE × (1 − Abstand / ROLE_CLEAR) × (1 + Ehrgeiz/Ego beider,
   * Gewichte ROLE_TOUCHY, nur der Teil über der Mitte). Gilt in jeder Liga gleich. ROLE_ON: Schalter der Variante `p4-rollen`.
   * Spannen ROLE_CLEAR 0,2–1 (0,5 → in der Startwelt 26–31 % der Nachbarpaare unklar) · ROLE 0–2 (1,0 → unklares Paar ≈ −14 gegenüber ohne, Matthias 20.12.2026) · Gewichte 0–2
   */
  ROLE_ON: false, ROLE_CLEAR: 0.5, ROLE: 1, ROLE_TOUCHY: { ego: 1, ambition: 1 } as Partial<Record<PsycheKey, number>>,
  /**
   * Spieler ↔ Cheftrainer je Spiel: − COACH_TOI je fehlender Minute Eiszeit gegen die Rolle (höchstens COACH_TOI_MAX),
   * − COACH_SCRATCH für Star/Top auf der Tribüne, + COACH_PLAY bei mindestens erwarteter Eiszeit; Spielerversteher halbiert Abzüge (× COACH_SOFT);
   * Förderer (Trainer oder Co) ↔ junger Spieler + FOERDERER
   */
  COACH_TOI: 0.25, COACH_TOI_MAX: 1.5, COACH_SCRATCH: 1, COACH_PLAY: 0.1, COACH_SOFT: 0.5, FOERDERER: 0.2,
  /** Verblassen je Spiel des Vereins (Anteil der Abweichung; 0,025 → halb vergessen nach rund 28 Spielen, K-1d Matthias 14.12.2026); zusammen Spielende verblassen × HOLD. Spanne 0,01–0,05 */
  DECAY: 0.025, HOLD: 0.3,
  /**
   * Sommerpause (K-1d, Matthias 14.12.2026): normale Erlebnisse nehmen deutlich ab – es bleibt SUMMER_KEEP der Abweichung. Tiefe Beziehungen
   * (Feindschaft ≤ ENEMY, enge Freundschaft ≥ CLOSE; sonst könnten beste Freunde über den Sommer nie entstehen) bleiben ganz. Spanne 0,2–0,7
   */
  SUMMER_KEEP: 0.4,
  /** Abweichungen unter FORGET (Betrag) werden gelöscht */
  FORGET: 0.2,
  /** Reihenchemie: Anteil der Beziehung (Beziehung × CHEM_SHARE, ±15 bei ±100), ersetzt mit P-12 die Zugpaar-Tabelle `COMPAT` */
  CHEM_SHARE: 0.15,
  /** Worte (Oberfläche, Warnungen): ab FRIEND „versteht sich gut“, ab CLOSE „enge Freundschaft“, bis DISLIKE „Abneigung“, bis ENEMY „Feindschaft“ */
  CLOSE: 60, FRIEND: 40, DISLIKE: -40, ENEMY: -60,
  /** Bester Freund (R17, Matthias 13.12.2026): Beziehung mindestens CLOSE länger als BEST_DAYS Tage; die Uhr stoppt unter CLOSE − BEST_BUFFER */
  BEST_DAYS: 365, BEST_BUFFER: 5,
  /** Beziehungsgeflecht sichtbar (R9, a8): wenn der Cheftrainer zu einem der beiden mindestens SEE_FROM hat; Psychologe, Menschenkenner, Feuerwehrmann senken die Schwelle um je SEE_HELP */
  SEE_FROM: 25, SEE_HELP: 15,
  /** P-12 b5c Psychologe beim Scouting: ab Charakterstufe FIT_STAGE; Streuung seiner Einschätzung FIT_NOISE × (1 − Qualität); Trainer ab ±FIT_COACH „gut“/„schwierig“. Spanne 1–5 / 0–60 / 10–40 */
  FIT_STAGE: 3, FIT_NOISE: 40, FIT_COACH: 20,
};

/**
 * Kabinenstimmung (R13, P-12 b1): gewichteter Mittelwert der Beziehungen aller Spielerpaare im Kader, −100 … +100, neutral 0.
 * Kein Speicherwert, wird aus den Beziehungen berechnet. Ziel T-07: meist leicht positiv, über +80 oder unter −80 selten.
 */
export const CABIN = {
  /** Kabinengrafik (12c, nur Anzeige): als Außenseiter gilt, wer seit mindestens OUTSIDER_DAYS im Verein ist und keinen Freund im Kader hat. Spanne 30–120 */
  OUTSIDER_DAYS: 60,
  /** Gewicht eines Paares in Abneigung (≤ REL.DISLIKE) bzw. Feindschaft (≤ REL.ENEMY); 1 = zählt wie jedes andere Paar. Höher = eine tiefe Feindschaft drückt die ganze Kabine stärker. Spanne 1–12 bzw. 1–24 (Variante `p4-kabine` 8/16, E3.24: sonst gehen Konflikte im Schnitt über ≈ 300 Paare unter) */
  DISLIKE_W: 2, ENEMY_W: 4,
  /** Integrationsfigur: Spieler mit mindestens HUB_FRIENDS Beziehungen ab REL.FRIEND; alle seine Paare zählen HUB_W-fach. Spanne HUB_FRIENDS 3–10, HUB_W 1–3 */
  HUB_FRIENDS: 6, HUB_W: 1.5,
  /** Kapitän: seine Paare zählen CAPTAIN_W-fach (mindestens wie eine Integrationsfigur, wenn er eine ist; E3.53). Spanne 1–5 */
  CAPTAIN_W: 1.5,
  /**
   * Lager (O-54, Matthias 14.12.2026): zwei Wortführer mit Beziehung höchstens REL.DISLIKE; Anhänger ist, wer zum Wortführer mindestens
   * CAMP_FOLLOW hat und ihn um mindestens CAMP_GAP lieber mag als den anderen (keine Freundschaft nötig – Abneigung trifft meist Einzelgänger).
   * Jede Seite mindestens CAMP_MIN Spieler mit Wortführer. Diagnose 14.12.: 10/20 → Lager in etwa 4 von 28 Vereins-Saisons.
   * Spanne CAMP_MIN 3–6 · CAMP_FOLLOW 0–30 · CAMP_GAP 10–40
   */
  CAMP_MIN: 3, CAMP_FOLLOW: 10, CAMP_GAP: 20,
};


/** P-12 b7 Unruhestifter (Matthias 14.12.2026): mindestens ENEMIES Feindschaften im Kader (Beziehung ≤ REL.ENEMY, nur was der Staff sieht) und Bindung unter BOND_BELOW. Spannen 2–5 / 20–60 */
export const TROUBLE = { ENEMIES: 3, BOND_BELOW: 40 };

/**
 * Kapitän der KI (E3.53): Jeder KI-Verein bestimmt einen Kapitän aus den POOL Führungsstärksten. Mit der Trefferchance des Cheftrainers
 * (`EVT.PSY.ADVICE_MIN` … `ADVICE_MAX` nach seiner Motivation) den in der Kabine Beliebtesten – nur Beziehungen, die er sieht –, sonst den, mit dem
 * er selbst am besten auskommt. Zum Saisonstart und wenn ein neuer Trainer die Kabine kennt, löst er einen zerstrittenen Kapitän ab; in der Krise
 * (Kabine unter CABIN und Ruhe unter CALM) höchstens einmal je Saison. CABIN −101 = kein Wechsel in der Krise. Spannen POOL 3–8 · CABIN −40–0 · CALM −50–−10
 */
export const CAPTAIN_AI = { ON: false, POOL: 5, CABIN: -10, CALM: -30, START_GAMES: 3 };
