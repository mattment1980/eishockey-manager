/**
 * Jugendarbeit (S-01, Konzept Projekt `jugendarbeit.md`, Zahlen Vorschlag 03.12.2026 – Grobprüfung, großes Balancing später).
 * Genutzt in: academy.ts (Indizes, Kosten, Bau), youthLeague.ts (Nachwuchsligen), data/academy.ts (Jahrgang, Kader, KI).
 * Prüfen: `pnpm sim seasons 10` (Ligastärke und Alter stabil), `npx tsx scripts/econ-check.ts 4 2026` (Kosten neutral).
 */
import type { CityClass, EquipmentLevel, Housing } from '@ehm/schema';

export const ACADEMY = {
  // ── Kosten je Saison (€) ────────────────────────────────────────────────
  /** Basis-Team U9–U15 (Eis, Übungsleiter, Fahrten); je Eisfläche 4 Teams (U9, U11, U13, U15) */
  BASIS_TEAM_COST: 15_000,
  BASIS_AGE_GROUPS: 4,
  /** Spielbetrieb U17/U20 je Team nach Stufe der Nachwuchsliga */
  TEAM_COST: { 1: 50_000, 2: 35_000, 3: 20_000 } as Record<number, number>,
  /** Unterhalt je zusätzlicher Eisfläche (nach Vermietung) */
  RINK_UPKEEP: 60_000,
  HOUSING_COST: { none: 0, families: 25_000, smallBoarding: 80_000, largeBoarding: 180_000 } as Record<Housing, number>,
  /** Betrieb Leistungszentrum je Stufe 0–3 */
  CENTER_COST: [0, 40_000, 90_000, 160_000],
  EQUIPMENT_COST: { basic: 10_000, good: 30_000, top: 60_000 } as Record<EquipmentLevel, number>,

  /** Übungsleiter je Person und Saison; Abdeckung (Anzahl / Bedarf) wirkt auf Entwicklung und Abbrecher */
  HELPER_COST: 8_000,
  /** Faktor Entwicklung bei Abdeckung 0 … 1 (darüber + HELPER_BONUS je zusätzlichem bis HELPER_BONUS_MAX) */
  HELPER_MIN: 0.85, HELPER_BONUS: 0.01, HELPER_BONUS_MAX: 0.03,
  /** Abbrecher-Faktor bei Abdeckung 0 (linear bis 1 bei voller Abdeckung) */
  HELPER_DROPOUT: 1.4,

  // ── Bauten (einmalig, über LOAN_YEARS abbezahlt, Zins LOAN_RATE) ────────
  /** zweite bzw. dritte Eisfläche */
  RINK_BUILD: 2_500_000,
  /** Wohnraum: Bau für die Zielstufe (Gastfamilien ohne Bau; großes Internat ab kleinem: Differenz) */
  HOUSING_BUILD: { none: 0, families: 0, smallBoarding: 1_200_000, largeBoarding: 3_000_000 } as Record<Housing, number>,
  /** Leistungszentrum: Bau je Stufe (Stufe 1, 2, 3) */
  CENTER_BUILD: [0, 400_000, 1_000_000, 1_500_000],
  LOAN_YEARS: 10,
  LOAN_RATE: 0.03,
  /** Bau fertig zum nächsten 1. September, der mindestens so viele Tage entfernt ist */
  BUILD_MIN_DAYS: 60,

  // ── Zulauf ───────────────────────────────────────────────────────────────
  /** Kinder je Basis-Team und Geburtsjahrgang (Team à 23 über zwei Jahrgänge) */
  PER_TEAM_YEAR: 11.5,
  /** Füllgrad der Teams nach Einwohnerklasse (A Großstadt … E Kleinstadt) */
  FILL: { A: 1.0, B: 0.92, C: 0.84, D: 0.77, E: 0.7 } as Record<CityClass, number>,
  /** Füllgrad je weiterem Team (1., 2., 3. Team) */
  TEAM_FILL: [1, 0.85, 0.65],
  /** Spieler von außerhalb je Jahrgang nach Wohnraum */
  HOUSING_EXTRA: { none: 0, families: 1, smallBoarding: 3, largeBoarding: 6 } as Record<Housing, number>,
  /** Ruf wirkt auf den Füllgrad: Faktor REP_FILL_BASE + Ruf/20 × REP_FILL_SPAN */
  REP_FILL_BASE: 0.85, REP_FILL_SPAN: 0.3,
  /** Abbrecher je Jahr (Grundwert) × Wohnraum; Spanne ≈ 4–20 % */
  DROPOUT: 0.1,
  DROPOUT_HOUSING: { none: 1.15, families: 1.0, smallBoarding: 0.8, largeBoarding: 0.65 } as Record<Housing, number>,
  /** wenig Perspektive (Potenzial unter LOW_POT) bzw. kein Nachwuchstrainer erhöht das Risiko */
  DROPOUT_LOW_POT: 85, DROPOUT_LOW_POT_FACTOR: 1.6, DROPOUT_NO_COACH: 1.25,

  // ── Talent ───────────────────────────────────────────────────────────────
  /** Anker (für alle Vereine gleich, Entscheidung 10): mittleres Potenzial eines 15-Jährigen und Streuung */
  POT_MEAN: 95, POT_SD: 11,
  /** Verschiebung des Mittels je Punkt Talent-Index über/unter 10 (intern) */
  POT_PER_INDEX: 0.6,
  /** Chance auf ein Ausnahmetalent je Kandidat: Index 1 → MIN, Index 20 → MAX; Potenzial EXCEPT_FROM + bis EXCEPT_SPAN */
  EXCEPT_MIN: 0.01, EXCEPT_MAX: 0.05, EXCEPT_FROM: 124, EXCEPT_SPAN: 26,
  /** Talent-Index: Grundwert + bester Jugendscout (Anzeige 1–20) × SCOUT_WEIGHT + je weiterem Jugendscout + Ruf × REP_WEIGHT + Internat */
  TALENT_BASE: 4, SCOUT_WEIGHT: 0.45, SCOUT_EXTRA: 1.5, REP_WEIGHT: 0.2,
  TALENT_HOUSING: { none: 0, families: 0, smallBoarding: 1, largeBoarding: 2 } as Record<Housing, number>,

  // ── Entwicklung ──────────────────────────────────────────────────────────
  /** Nachwuchstrainer: ohne COACH_NONE, sonst COACH_BASE + Entwicklung/20 × COACH_SPAN */
  COACH_NONE: 0.8, COACH_BASE: 0.9, COACH_SPAN: 0.22,
  CENTER_DEV: [1.0, 1.03, 1.06, 1.09],
  EQUIPMENT_DEV: { basic: 0.97, good: 1.0, top: 1.03 } as Record<EquipmentLevel, number>,
  TIER_DEV: { 1: 1.08, 2: 1.0, 3: 0.93 } as Record<number, number>,
  /** Eiszeit: nur Haupthalle (mit Profis geteilt) bzw. 2/3 Flächen */
  RINK_DEV: { 1: 0.95, 2: 1.0, 3: 1.03 } as Record<number, number>,
  /** Höchster Zuwachs eines Jugendspielers je Jahr (intern, 18 = 1,8 Anzeige) – Sprünge und Sommerform treffen Ausnahmetalente mit großer Lücke sonst zu stark */
  MAX_GAIN_YEAR: 18,
  /** Spielzeit im Jugendteam nach Rang im Kader (Stamm / Ergänzung / Tribüne) */
  PLAYTIME: [1.05, 0.95, 0.8],

  // ── Stärken (intern) ─────────────────────────────────────────────────────
  /** Stärke eines 15-Jährigen beim Eintritt in die U17: Grundwert + Anteil am Potenzial über dem Anker + Basis-Entwicklung */
  START_Q: 50, START_POT_SHARE: 0.22, START_DEV: 15, START_SD: 4,
  /** KI-Teamstärke (Mittel der Stammspieler) je Team; Talent und Entwicklung verschieben, dazu Zufall */
  AI_TEAM: { u17: 52, u20: 68 } as Record<'u17' | 'u20', number>,
  AI_TALENT: 0.4, AI_DEV: 25, AI_SD: 4,

  // ── Ruf, Hochziehen, Kader ───────────────────────────────────────────────
  /** Ruf läuft je Saison um diesen Anteil zum Schnitt der drei Indizes */
  REP_RATE: 0.25,
  ROSTER: 23,
  /** temporär hochgezogen: höchstens so viele gleichzeitig, Dauer in Tagen */
  UP_MAX: 3, UP_DAYS: 30,
  /** Nachwuchstrainer je Verein (U20, U17, Basis) */
  COACHES: 3,
  /** KI: Jugendkosten-Ziel = Anteil am Etat × Vereinstyp (wie bisher COSTS.YOUTH_*); Ausbau bei Kosten unter UP, Abbau über DOWN */
  AI_UP: 0.85, AI_DOWN: 1.3,
} as const;

/** Nachwuchsligen U17/U20: Größe je Stufe (Stufe 3 zweigleisig nach Region), Auf-/Abstieg, Wertung */
export const YOUTH_LEAGUE = {
  SIZES: [12, 16] as number[],
  /** Absteiger je Stufe = Aufsteiger aus der Stufe darunter (Stufe 3: je Staffel der Erste) */
  MOVES: 2,
  /** Spieltage im Wochenabstand ab dem ersten Spieltag der Profis */
  /** Tore je Team und Spiel im Mittel; Stärkeunterschied je 10 Punkte (intern) */
  GOALS: 3.1, DIFF_PER_10: 0.33, HOME: 0.15,
  /** Punkte: Sieg, Sieg nach Verlängerung, Niederlage nach Verlängerung */
  WIN: 3, OT_WIN: 2, OT_LOSS: 1,
};
