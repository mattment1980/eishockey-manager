import type { LeagueFormat, Matchplan, Player } from '@ehm/schema';

export type Side = 0 | 1; // 0 = Heim, 1 = Gast
export type MatchPhase = 'regular' | 'playoff';
export type ShotLocation = 'slot' | 'circle' | 'point' | 'rebound';

export interface TeamInput {
  clubId: string;
  /** Anspruch des Spiels an die Fitness (E3.38), setzt die Engine zu Spielbeginn aus dem Tempo beider Aufstellungen */
  demand?: number;
  name: string;
  shortName: string;
  plan: Matchplan;
  players: Player[];
  /** Fähigkeiten des Trainerteams (Regelplätze, Reaktion, Matchups) */
  /** Trainerteam: Regelplätze, Reaktion, Matchup-Geschick, Züge; `discipline` = Disziplin des Cheftrainers (Staffwert 0–200, P-26 B3) */
  coach?: { slots: number; fastReaction: boolean; matchupSkill: number; traits?: string[]; assistantTraits?: string[]; discipline?: number };
  /** Chemie der Sturmreihen und Verteidigerpaare (0–100) */
  chemistry?: { lines: number[]; pairs: number[] };
  captainId?: string;
  /** Taktik-Eingespieltheit (Schlüssel "taktik:wert", 0–100) */
  familiarity?: Record<string, number>;
  /** Stärke in Anzeigepunkten (K-08: Moral gegen Stärkere); fehlt sie, rechnet die Engine sie aus dem Matchplan */
  strength?: number;
}

export interface MatchInput {
  home: TeamInput;
  away: TeamInput;
  seed: number | string;
  phase: MatchPhase;
  format: LeagueFormat;
  /** Volles Ereignisprotokoll behalten (Standard: ja) */
  keepEvents?: boolean;
  /** Heimvorteil aus Zuschauern und Stimmung (Standard: C.HOME) */
  homeEdge?: number;
}

export type EventType =
  | 'periodStart' | 'periodEnd' | 'faceoff' | 'breakout' | 'entry' | 'shot' | 'goal'
  | 'penalty' | 'penaltyEnd' | 'hit' | 'turnover' | 'lineChange' | 'shootoutAttempt';

export interface MatchEvent {
  /** Spielsekunde seit Spielbeginn */
  t: number;
  period: number;
  /** Sekunde im Drittel */
  clock: number;
  type: EventType;
  team: Side;
  /** Spielstärke aus Sicht von `team`, z. B. "5v4" */
  strength: string;
  result?: string;
  players?: Record<string, string>;
  xg?: number;
  location?: ShotLocation;
  /** Sturmreihe/Verteidigerpaar von `team` (nur bei 5-gegen-5) */
  line?: number | null;
  pair?: number | null;
  /** Reihe/Paar des Gegners (nur bei 5-gegen-5) */
  oppLine?: number | null;
  oppPair?: number | null;
}

export interface PlayerGameStats {
  playerId: string;
  team: Side;
  goals: number;
  assists: number;
  shotsOnGoal: number;
  shotAttempts: number;
  shotsMissed: number;
  shotsBlockedAgainst: number;
  blocks: number;
  hits: number;
  giveaways: number;
  takeaways: number;
  faceoffsWon: number;
  faceoffsLost: number;
  pim: number;
  plusMinus: number;
  toi: number;
  ppToi: number;
  shToi: number;
  xg: number;
  // Torhüter
  shotsAgainst: number;
  goalsAgainst: number;
  saves: number;
  /**
   * P-22 T-7: erwartete Gegentore aus den Schüssen aufs Tor, während er im Tor stand, gerechnet mit seinem Nennwert (ohne Tagesform
   * und Zustand, Aussetzer mit seiner Wahrscheinlichkeit). Maßstab der Torhüter-Form. Nur mit P-22 an; leeres Tor zählt nicht.
   */
  xgaNominal?: number;
}

export interface TeamStats {
  goals: number;
  shotsOnGoal: number;
  shotAttempts: number;
  xg: number;
  shotsBlocked: number; // eigene Schüsse geblockt
  shotsMissed: number;
  blocks: number; // gegnerische Schüsse geblockt
  hits: number;
  giveaways: number;
  takeaways: number;
  pim: number;
  powerPlays: number;
  powerPlayGoals: number;
  shortHandedGoals: number;
  faceoffsWon: number;
  breakouts: number;
  breakoutsClean: number;
  entriesControlled: number;
  entriesControlledSuccess: number;
  dumpIns: number;
  dumpInsRecovered: number;
  ozoneTime: number;
  shotsByPeriod: number[];
}

export interface UnitStats {
  toi: number;
  corsiFor: number;
  corsiAgainst: number;
  xgFor: number;
  xgAgainst: number;
  goalsFor: number;
  goalsAgainst: number;
  shotsFor: number;
  shotsAgainst: number;
}

export interface TeamLineStats {
  lines: UnitStats[];
  pairs: UnitStats[];
}

export interface TickerLine {
  /** Spielsekunde seit Spielbeginn */
  t: number;
  period: number;
  clock: string;
  type: 'goal' | 'penalty' | 'save' | 'period' | 'info' | 'shootout' | 'chance' | 'coach';
  team?: Side;
  text: string;
}

export interface RuleReport {
  team: Side;
  ruleId: string;
  name: string;
  activations: number;
  activeSeconds: number;
  goalsFor: number;
  goalsAgainst: number;
  shotsFor: number;
  shotsAgainst: number;
}

/** Reihe gegen Reihe bei 5-gegen-5: [Heimreihe][Gastreihe] */
export interface LineMatrix {
  toi: number[][];
  shotsHome: number[][];
  shotsAway: number[][];
  goalsHome: number[][];
  goalsAway: number[][];
}

export interface ShootoutAttempt {
  team: Side;
  shooterId: string;
  goalieId: string;
  scored: boolean;
}

/** Spielzustand der Engine ab Zeitpunkt t (für die Darstellung auf der Eisfläche) */
export interface ReplayStep {
  t: number;
  k: 'faceoff' | 'breakout' | 'neutral' | 'loose' | 'offense';
  /** Team mit der Scheibe; beim Bully das verteidigende Team (null = Mittelkreis) */
  team: Side | null;
  /** Aktion in der Angriffszone (0 = erste nach dem Eintritt) */
  n?: number;
  q?: 'controlled' | 'dump' | 'rush' | 'turnover';
}

/** Wer ab Zeitpunkt t auf dem Eis steht (Feldspieler: erst Stürmer, dann Verteidiger) */
export interface ReplayIce {
  t: number;
  skaters: [string[], string[]];
  forwards: [number, number];
  /** Torhüter im Tor (null = vom Eis genommen) */
  goalies: [string | null, string | null];
}

export interface MatchReplay { steps: ReplayStep[]; ice: ReplayIce[] }

/** Szenenprotokoll der Engine K-08 (A-12): ein Eintrag je Szene mit eigener Spielsekunde; Felder je Art siehe docs/engine-k08.md */
export interface SceneEntry { t: number; kind: string; side: Side; [field: string]: unknown }

export interface MatchResult {
  score: [number, number];
  decidedIn: 'REG' | 'OT' | 'SO';
  periodScores: [number, number][];
  teamStats: [TeamStats, TeamStats];
  lineStats: [TeamLineStats, TeamLineStats];
  playerStats: PlayerGameStats[];
  ticker: TickerLine[];
  events: MatchEvent[];
  shootout?: { attempts: ShootoutAttempt[]; score: [number, number] };
  rules: RuleReport[];
  lineMatrix: LineMatrix;
  emptyNetGoals: [number, number];
  /** P-22: Tankstand (Fitness im Spiel) je Spieler am Spielende – nur für Labor und Tests, geht nicht in den Spielstand */
  tankEnd?: Record<string, number>;
  /** P-22: Duelle im Angriff, davon vom Zustand entschieden [entschieden, alle] – nur Labor und Tests */
  stateDuels?: [number, number];
  /** Ablauf für die Eisfläche, nur mit `keepEvents` */
  replay?: MatchReplay;
  /** Szenenprotokoll (nur K-08 mit `keepEvents`): Grundlage für Zeitlupe und Kommentar */
  scenes?: SceneEntry[];
  /** Momentum je halbe Spielminute (−100 … +100 aus Sicht Heim; nur K-08 mit `keepEvents`) */
  momentum?: number[];
  /** gewürfeltes Ergebnis ohne Engine (Simulationsumgebung): Statistik nur grob, keine Spielernoten */
  synthetic?: boolean;
}
