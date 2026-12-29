/**
 * Jugendarbeit (S-01, Konzept Projekt `jugendarbeit.md`, Zahlen Vorschlag 03.12.2026 – Grobprüfung, großes Balancing später).
 * Genutzt in: academy.ts (Indizes, Kosten, Bau), youthLeague.ts (Nachwuchsligen), data/academy.ts (Jahrgang, Kader, KI).
 * Prüfen: `pnpm sim seasons 10` (Ligastärke und Alter stabil), `pnpm simlab --welten 3 --saisons 4 --spiele wuerfel` (Kosten neutral).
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
  /** KI-Akademie (P-06): gedachter Nachwuchstrainer/-scout in Grundqualität bei diesen Akademiekosten je Saison (früher Etat 1 Mio. ≈ 70.000 € Jugend). Spanne 40.000–120.000 */
  VIRTUAL_REF: 70_000,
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
  /** Internatsplätze, die man abgeworbenen Talenten versprechen kann (Wunsch Matthias 03.12.2026); frei, sobald der Spieler den Nachwuchs verlässt */
  BOARDING_PLACES: { none: 0, families: 0, smallBoarding: 6, largeBoarding: 15 } as Record<Housing, number>,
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
  /** Stamm = die besten PLAYTIME_STARTERS (Torhüter: PLAYTIME_STARTERS_G) nach Stärke, danach PLAYTIME_ROTATION Ergänzungsspieler */
  PLAYTIME_STARTERS: 15, PLAYTIME_STARTERS_G: 1, PLAYTIME_ROTATION: 3,
  /** Sterne-Einschätzung des Nachwuchsleiters: Fehler bis ± STARS_ERROR × (1 − Talentindex/20) Sterne */
  STARS_ERROR: 2,

  // ── Stärken (intern) ─────────────────────────────────────────────────────
  /** Stärke eines 15-Jährigen beim Eintritt in die U17: Grundwert + Anteil am Potenzial über dem Anker + Basis-Entwicklung */
  START_Q: 50, START_POT_SHARE: 0.22, START_SD: 4,
  /** KI-Teamstärke (Mittel der Stammspieler) je Team; Talent und Entwicklung verschieben, dazu Zufall */
  AI_TEAM: { u17: 52, u20: 68 } as Record<'u17' | 'u20', number>,
  AI_TALENT: 0.4, AI_DEV: 25, AI_SD: 4,

  // ── Ruf, Hochziehen, Kader ───────────────────────────────────────────────
  /** Ruf läuft je Saison um diesen Anteil zum Schnitt der drei Indizes */
  REP_RATE: 0.25,
  ROSTER: 23,
  /** temporär hochgezogen: höchstens so viele gleichzeitig, Dauer in Tagen */
  UP_MAX: 3, UP_DAYS: 30,
  /** Manager: so viele Tage vor Ende des Hochziehens kommt eine Vorwarnung, wenn der Kader danach unter der Mindestbesetzung liegt. Spanne 3–14 (O-68) */
  UP_WARN_DAYS: 7,
  /** Nachwuchstrainer je Verein (U20, U17, Basis) */
  COACHES: 3,
  /** KI: Jugendkosten-Ziel = Anteil am Etat × Vereinstyp (wie bisher COSTS.YOUTH_*); Ausbau bei Kosten unter UP, Abbau über DOWN */
  AI_UP: 0.85, AI_DOWN: 1.3,
  /** Lücke im Plan (€ je Saison), ab der die KI im Nachwuchs spart (K-22 L54). Spanne 0–20.000 */
  AI_CUT_FROM: 5_000,
  /** Ab dieser Sparstufe legt die KI im Sommer alles still, was über Kostenziel und Mindeststandard der Liga liegt (A-149). Spanne 1–4 (4 = praktisch aus) */
  AI_FIT_STAGE: 2,
  /**
   * S-02b (Matthias 03.12.2026): KI steckt Überschuss in die Akademie – liegt der Kontostand über AI_SURPLUS_FROM × Etat, steigt ihr Kostenziel
   * um AI_SURPLUS_PER × (Anteil darüber), höchstens × AI_SURPLUS_MAX. Spanne FROM 0,1–0,3, MAX 1–2,5
   */
  AI_SURPLUS_FROM: 0.15, AI_SURPLUS_PER: 3, AI_SURPLUS_MAX: 2,
} as const;

/**
 * Basis-Teams U9–U15 (S-01b): Stärke des ersten Teams je Altersklasse (intern wie Spielerstärke, Mittel der Stammspieler).
 * Jedes Jahr rückt jede Altersklasse eine Stufe auf und wächst; die U9 kommt neu aus Zulauf und Talent.
 * Die U15 bestimmt die Startstärke der Kandidaten für die U17 (U15_TO_START je Punkt über START).
 */
export const BASIS = {
  /** Mittlere Stärke je Altersklasse (Anker für alle Vereine gleich) */
  START: { u9: 26, u11: 34, u13: 42, u15: 50 } as Record<'u9' | 'u11' | 'u13' | 'u15', number>,
  /** Neue U9: je Punkt Talent- bzw. Zulauf-Index über 10, Streuung */
  NEW_TALENT: 0.35, NEW_INFLOW: 0.2, NEW_SD: 2.5,
  /** Zuwachs beim Aufrücken (eine Altersklasse = zwei Jahre) × Entwicklungsfaktor der Basis, Streuung */
  GROWTH: 8, GROWTH_SD: 1.5,
  /** Stärke der U15 über dem Anker wirkt auf die Startstärke der Kandidaten (Anteil je Punkt) */
  U15_TO_START: 0.6,
  /** Gewicht von Angriff, Abwehr, Tor in der U15-Stärke für den Kandidaten-Bonus */
  U15_WEIGHTS: { off: 0.45, def: 0.35, g: 0.2 },
  /** Meistertitel einer Nachwuchsliga: Schub für den Ruf der Akademie */
  TITLE_REP: 0.4,
  /** Regionale Ligen U9–U13: Zielgröße je Staffel */
  REGIONAL_SIZE: 8,
  /** Deutsche Nachwuchsliga U15: Anzahl Ligen (jedes Jahr nach Stärke neu eingeteilt) */
  U15_LEAGUES: 4,
};

/**
 * Ausbildungsphilosophie (S-01b): Verschiebung der Attribute neuer Spieler (intern) und der Basis-Stärken,
 * Positionsgewichte; Breite/Spitze wirken auf Poolgröße und Ausnahmetalente. Ein Wechsel wirkt über FOCUS_YEARS.
 */
export const YOUTH_FOCUS = {
  FOCUS_YEARS: 2,
  ATTR: {
    balanced: {},
    offense: { shotPower: 6, shotAccuracy: 6, puckHandling: 6, passing: 5, hockeyIQ: 3, defPositioning: -4, stickChecking: -3, bodyChecking: -3, shotBlocking: -4 },
    defense: { defPositioning: 6, stickChecking: 5, bodyChecking: 5, shotBlocking: 6, anticipation: 3, shotPower: -3, shotAccuracy: -4, puckHandling: -3 },
    goalies: {},
    athletics: { skating: 6, agility: 5, strength: 6, stamina: 6, puckHandling: -3, passing: -3, hockeyIQ: -2 },
  } as Record<'balanced' | 'offense' | 'defense' | 'goalies' | 'athletics', Record<string, number>>,
  /** Positionsgewichte (C, LW, RW, LD, RD, G) als Faktor auf die Grundgewichte */
  POS: {
    balanced: [1, 1, 1, 1, 1, 1], offense: [1.15, 1.15, 1.15, 0.9, 0.9, 1], defense: [0.9, 0.9, 0.9, 1.3, 1.3, 1],
    goalies: [1, 1, 1, 1, 1, 2], athletics: [1, 1, 1, 1, 1, 1],
  } as Record<'balanced' | 'offense' | 'defense' | 'goalies' | 'athletics', number[]>,
  /** Torhüter-Schmiede: Potenzial und Torwartwerte neuer Torhüter (intern) */
  GOALIE_POT: 5, GOALIE_ATTR: 5,
  /** Basis-Stärken je Schwerpunkt (Offensive, Defensive, Torhüter) */
  BASIS: {
    balanced: [0, 0, 0], offense: [2, -1, 0], defense: [-1, 2, 0], goalies: [0, 0, 3], athletics: [1, 1, 0],
  } as Record<'balanced' | 'offense' | 'defense' | 'goalies' | 'athletics', number[]>,
  /** Breite/Spitze: Faktor auf die Poolgröße und die Chance auf ein Ausnahmetalent */
  BREADTH: { wide: { pool: 1.2, except: 0.7 }, mixed: { pool: 1, except: 1 }, top: { pool: 0.85, except: 1.4 } } as Record<'wide' | 'mixed' | 'top', { pool: number; except: number }>,
};

/**
 * Charakterzüge in der Jugend (S-01b): beim Übergang U17 → U20 und U20 → Profis.
 * Chance je Übergang, Gewichte aus den Nachwuchstrainern (Motivation, Disziplin) und dem Wohnraum.
 */
export const YOUTH_TRAITS = {
  CHANCE: 0.3, MAX_TRAITS: 2,
  /** Internat: Professionalität (versteckt, intern) je Übergang */
  PRO_BOARDING: 6, PRO_FAMILIES: 2,
};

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

/**
 * Abwerbung in beide Richtungen (S-01b Teil 2, Entscheidungen 5/16) – Genutzt in: core/academy/youthPoach.ts.
 * Gegen den Manager: im Winter (Dezember) und Sommer fragen Vereine mit höherer Liga oder höherem Akademie-Ruf bei Top-Talenten an.
 * Durch den Manager: „Top-Talente der Liga“ (echte Spieler bei KI-Vereinen), Angebot an den Spieler, feste Ausbildungsentschädigung an den Verein.
 */
export const POACH = {
  /** Ausbildungsentschädigung (€) je Alter (bis 16 / 17–18 / ab 19) und echter Sterne-Stufe (unter 3,5 / 3,5–4,5 / ab 4,5); angelehnt an die echte Regel. Spanne 10.000–60.000 */
  FEE: [[10_000, 15_000, 20_000], [20_000, 30_000, 40_000], [35_000, 50_000, 60_000]],
  /** Anfragen nur bei Talenten ab so vielen echten Sternen (Potenzial-Sterne 0,5–5) */
  MIN_STARS: 4,
  /** Chance je Fenster und Talent: Grundwert + je halbem Stern über MIN_STARS. Spanne 0,1–0,5 */
  CHANCE: 0.2, CHANCE_PER_HALF: 0.08,
  /** höchstens so viele Anfragen je Fenster (eine Entscheidung nach der anderen) */
  MAX_PER_WINDOW: 1,
  /** Tage bis zur Antwort; danach entscheidet der Nachwuchsleiter (Standard: Perspektive versprechen) */
  DECIDE_DAYS: 14,
  /** Fördergeld je Sterne-Stufe (einmalig, € – bindet das Talent bis zum nächsten Sommer) */
  BONUS: [8_000, 15_000, 25_000],
  /** Perspektive versprechen: Chance, dass er bleibt – Grundwert + Unterschied Ligastufe/Ruf zum anfragenden Verein */
  STAY_BASE: 0.7, STAY_PER_LEVEL: -0.15, STAY_PER_REP: -0.02,
  /** Monate (1–12) mit Anfragefenster während der Saison */
  WINTER_MONTH: 12,

  // ── Durch den Manager ─────────────────────────────────────────────────────
  /** Top-Talente je KI-Verein mit Spielbetrieb (alle Ligen, sobald es einen Manager gibt; echte Spieler, 15–19 Jahre) */
  TOP_PER_CLUB: 2,
  /** aus so vielen gezogenen Kandidaten wird der beste genommen (Top-Talent) */
  TOP_DRAW: 6,
  /** Zusage: Wert des Angebots gegen die jetzige Perspektive (Logistik); je Ligastufe besser / je Ruf-Punkt der Akademie (ein Wechsel zu einer schwächeren Akademie ist unwahrscheinlich) */
  ACCEPT_BASE: -1.5, ACCEPT_PER_LEVEL: 0.4, ACCEPT_PER_REP: 0.15, ACCEPT_TIER: 0.2,
  /** Wert der Zusätze: Perspektive (Hochzieh-Versprechen), Internatsplatz (nur mit Internat), Fördergeld je 10.000 € */
  OFFER_PROMISE: 0.5, OFFER_HOUSING: 0.5, OFFER_PER_10K: 0.3,
  /** Abgeworbene dürfen den Kader bis zum Saisonwechsel um so viele überschreiten (dann gilt wieder ACADEMY.ROSTER) */
  ROSTER_EXTRA: 3,
  /** Steilheit der Zusage-Kurve */
  ACCEPT_SLOPE: 1.6,
};
