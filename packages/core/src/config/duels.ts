/**
 * Duell-Tabelle der Engine (P-29 Wertelogik, Entscheidungen `docs/engine-wertelogik.md`).
 *
 * Jede Situation hat je Seite einen Eintrag: `w` = Primärwerte mit Gewicht (Summe 1, je 0–1), `mods` = Modifikatoren, die dort wirken.
 * Effektiver Wert = Σ Gewicht × Primärwert + Σ m × (Modifikator − MOD_REF). m kommt aus `M` (Grundwert je Modifikator),
 * eine Abweichung je Situation aus `M_SIT`. Ausgang eines Duells = K × (Angriff − Abwehr) / 20 + Zufall N(0,1) − Lage;
 * Torchance (Schütze gegen Torhüter, Bedrängnis) im Maßstab `K_G`.
 *
 * Kein Spielwert wirkt in der Engine außerhalb dieser Tabelle; Ausnahmen sind nur die eigenen Aufgaben
 * Ausdauer (Tank), Disziplin (Strafen) und Führung (außerhalb des Eises).
 */

/** Eine Seite eines Duells: Primärwerte mit Gewicht und Modifikatoren */
export interface DuelSide {
  /** Primärwerte (Schlüssel wie in `skater`/`goalie`), Gewichte Summe 1; `side` = die Torhüterseite, auf die geschossen wird */
  w: Record<string, number>;
  /** Modifikatoren, die hier wirken (Stärke aus `DUELS.M` bzw. `DUELS.M_SIT`) */
  mods: string[];
}

const S = (w: Record<string, number>, ...mods: string[]): DuelSide => ({ w, mods });

/** Regler und Stärken der Modifikatoren */
export const DUELS = {
  /** Schärfe aller Duelle: Gewicht des Unterschieds der effektiven Werte je 20 Punkte. 0,035 (×1,25 mit K_G): Labor neutral Tag 39 +1 Stärkepunkt L1/L3 ≈ 65 %, 3+ Tore +1,3; größer macht die Spiele schnell einseitig (0,06 → 3+ Tore 43,6 %); Spanne 0,02–0,1 (T-14 E2.35) */
  K: 0.035,
  /** Torchance: Gewicht Schütze gegen Torhüter und Bedrängnis je 20 Punkte (exp-Form). 0,10 (×1,25 mit K, gleiches Verhältnis zu den Feldspielern); Spanne 0,03–0,3 (T-14 E2.35) */
  K_G: 0.1,
  /** Fester Bezugswert für den Aussetzer des Torhüters. Keine Stellschraube */
  MOD_REF: 140,
  /**
   * Nullpunkt der Modifikatoren = eigenes Niveau des Spielers: Durchschnitt dieser Primärwerte (Feldspieler) bzw. der Torhüter-Primärwerte.
   * Ein Kopfwert über dem eigenen Können verbessert, darunter verschlechtert; die Wirkung je Punkt (m) bleibt. Damit wirken Modifikatoren
   * in jeder Liga gleich – vorher fester Nullpunkt 140, der in tiefen Ligen den Schützen stärker bremste als den Torhüter (T-14 E2.24)
   */
  LEVEL_F: ['skating', 'agility', 'puckHandling', 'passing', 'shotPower', 'shotAccuracy', 'faceoffs', 'defPositioning', 'stickChecking', 'bodyChecking', 'shotBlocking', 'strength'],
  LEVEL_G: ['reflexes', 'positioning', 'agility', 'glove', 'blocker', 'lowShots', 'reboundControl'],
  /**
   * Grundwert m je Modifikator: Punkte des effektiven Werts je Punkt Modifikator über dem eigenen Niveau (E4, T-14 E2.24). Spanne 0–1.
   * Startwerte aus der Wirkungskarte (P-29 Schritt 5, `docs/t14-daten/wirkungskarte.md`): Spielintelligenz groß, Antizipation, Nervenstärke und Einsatz klein (Abwehr: Antizipation groß über die Häufigkeit).
   */
  M: { hockeyIQ: 0.7, anticipation: 0.3, composure: 0.2, workRate: 0.3 } as Record<string, number>,
  /** Grundwert m der Torhüter-Modifikatoren: Konzentration (jeder Schuss), Nervenstärke (nur knappe Schlussphase, daher größer), Puckspiel (Hilfe für die Verteidiger, Soll kein). Startwerte aus der Wirkungskarte; Spanne 0–1 */
  M_G: { concentration: 0.07, composure: 0.3, puckPlaying: 0.1 } as Record<string, number>, // Nervenstärke 0,6 → 0,3: gemessen 11 % statt Soll klein (T-14 E2.31)
  /** Abweichung von m je Situation: `M_SIT[situation][modifikator]`. Anfangs leer (E4: erst differenzieren, wenn einzelne Szenen nicht gefallen) */
  M_SIT: {} as Record<string, Record<string, number>>,
  /** Anteil der Abwehrform an den Werten des Deckenden in den Drittel-Szenen (E2.4: Szene 70 / Form 30). Spanne 0–0,5 */
  DZ_MIX: 0.3,
  /**
   * Pass öffnet den Schuss: Nach gewonnenem Querpass, Pass in den Slot oder Pass an die blaue Linie zählt der Passgeber zu diesem Anteil mit seiner Spalte `press.pass`
   * auf der Seite des Schützen in der Bedrängnis (Schütze zum Rest mit `press.att`). 0 = Pass wirkt nur im Duell der Szene. Spanne 0–0,6 (T-14 E2.10)
   */
  PASS_OPEN: 0.6,
  /**
   * Angriffspunkte je Einheit des Duell-Ausgangs (K × Vorsprung / 20), wo ein Vorsprung Punkte verschiebt statt ein Duell zu entscheiden:
   * Konter (begrenzt `K08.RUSH_MIN`/`RUSH_MAX`) und Gefahr des Abprallers (begrenzt `K08.RB_DANGER_MIN`/`MAX`). Startwert, Schritt 5; Spanne 1–20
   */
  PTS_PER_UNIT: 5,
  /** Icing-Rennen: Lage gegen den Stürmer; 0,67 ≈ 25 % Sieg des Stürmers bei gleich guten Spielern (wie heute `K08.SK_ICING`). Spanne 0–2 */
  ICING_RACE: 0.67,
  /** Pass-Einstieg (E2.6): Bei Einstieg „automatisch“ wird gepasst, wenn der Vorteil des Passes den des Tragens um mehr als so viele Punkte übertrifft. Lage; Spanne 0–30 */
  PASS_ENTRY_EDGE: 5,
};

/**
 * Feldspieler-Duelle (E1, E2). Schlüssel `bereich.situation`; Seiten tragen ihren Namen in der Situation
 * (z. B. `nz.carry` gegen `nz.gap` bzw. `nz.trap`). Spalten des Arbeitsblatts „P-29 Duell-Tabelle“.
 */
export const DUEL_TABLE: Record<string, DuelSide> = {
  // Bully (E2.1): Center gegen Center
  'fo': S({ faceoffs: 0.85, strength: 0.15 }, 'hockeyIQ'),

  // Aufbau (E2.2): Scheibenführender je Aufbau-Art gegen Forecheck bzw. Bandenduell
  'bo.short': S({ passing: 0.8, defPositioning: 0.2 }, 'hockeyIQ'),
  'bo.d2d': S({ passing: 0.5, skating: 0.2, defPositioning: 0.2, agility: 0.1 }, 'hockeyIQ'),
  'bo.boards': S({ puckHandling: 0.4, strength: 0.4, agility: 0.2 }, 'workRate'),
  'bo.stretch': S({ passing: 0.8, defPositioning: 0.2 }, 'hockeyIQ', 'composure'),
  'bo.carry': S({ skating: 0.5, puckHandling: 0.4, agility: 0.1 }, 'hockeyIQ'),
  'bo.forecheck': S({ skating: 0.3, stickChecking: 0.3, bodyChecking: 0.2, agility: 0.1, defPositioning: 0.1 }, 'hockeyIQ', 'anticipation', 'workRate'),
  'bo.boardsD': S({ strength: 0.5, bodyChecking: 0.3, stickChecking: 0.2 }, 'workRate'),

  // Neutrale Zone (E2.3, E2.6, E5): Einstieg mit Scheibe / Pass gegen Gap bzw. Falle; Dump-in Jäger gegen Verteidiger; Abseits gegen festen Wert
  'nz.carry': S({ skating: 0.4, puckHandling: 0.4, agility: 0.2 }, 'hockeyIQ'),
  'nz.gap': S({ skating: 0.4, defPositioning: 0.4, stickChecking: 0.2 }, 'anticipation'),
  'nz.trap': S({ defPositioning: 0.4, agility: 0.3, stickChecking: 0.3 }, 'anticipation'),
  'nz.pass': S({ passing: 0.8, skating: 0.2 }, 'hockeyIQ'),
  'nz.passD': S({ defPositioning: 0.5, stickChecking: 0.5 }, 'anticipation'),
  'nz.chase': S({ skating: 0.7, strength: 0.3 }, 'anticipation', 'workRate'),
  'nz.retrieve': S({ skating: 0.4, puckHandling: 0.3, strength: 0.3 }, 'workRate'),
  'nz.offside': S({ skating: 0.5, defPositioning: 0.5 }, 'hockeyIQ', 'anticipation'),

  // Angriffsdrittel (E2.3): Angreifer der Szene gegen seinen Deckenden (zu 1 − DZ_MIX Szene, zu DZ_MIX Abwehrform)
  'oz.ecke': S({ strength: 0.65, bodyChecking: 0.35 }, 'workRate'),
  'oz.kreisen': S({ skating: 0.2, agility: 0.2, puckHandling: 0.3, passing: 0.3 }),
  'oz.linie': S({ passing: 0.5, defPositioning: 0.3, skating: 0.2 }, 'hockeyIQ'),
  'oz.slotpass': S({ passing: 0.7, agility: 0.3 }, 'hockeyIQ', 'composure'),
  'oz.quer': S({ passing: 0.7, agility: 0.2, defPositioning: 0.1 }, 'hockeyIQ'),
  'oz.torraum': S({ strength: 0.6, bodyChecking: 0.2, defPositioning: 0.2 }, 'anticipation', 'workRate'),
  'dz.ecke': S({ strength: 0.4, bodyChecking: 0.4, defPositioning: 0.2 }, 'workRate'),
  'dz.kreisen': S({ defPositioning: 0.5, stickChecking: 0.3, skating: 0.2 }, 'anticipation'),
  'dz.linie': S({ defPositioning: 0.5, stickChecking: 0.3, skating: 0.2 }, 'anticipation'),
  'dz.slotpass': S({ defPositioning: 0.4, stickChecking: 0.4, agility: 0.2 }, 'anticipation'),
  'dz.quer': S({ defPositioning: 0.4, stickChecking: 0.4, agility: 0.2 }, 'anticipation'),
  'dz.torraum': S({ strength: 0.5, defPositioning: 0.3, bodyChecking: 0.2 }, 'anticipation', 'workRate'),
  // Abwehrform (E2.4)
  'form.zone': S({ defPositioning: 0.6, stickChecking: 0.4 }, 'anticipation'),
  'form.man': S({ skating: 0.4, strength: 0.3, bodyChecking: 0.3 }, 'workRate'),
  'form.swarm': S({ defPositioning: 0.5, shotBlocking: 0.5 }, 'anticipation'),
  // Mismatch (E7): Eingespieltheit der Reihe (Lage) mit Modifikator Spielintelligenz, keine Primärwerte
  'mism': S({}, 'hockeyIQ'),

  // Schuss (E2.3, E2.5, E5): Schütze je Angriffstaktik gegen den Torhüter; Block; Vorbeischießen und Torchance gegen Bedrängnis
  'shot.slot': S({ shotAccuracy: 0.6, shotPower: 0.2, agility: 0.2 }, 'composure'),
  'shot.point': S({ shotPower: 0.6, shotAccuracy: 0.4 }, 'composure'),
  'shot.netFront': S({ shotAccuracy: 0.3, puckHandling: 0.3, defPositioning: 0.2, strength: 0.2 }, 'composure'),
  'shot.cycle': S({ shotAccuracy: 0.4, shotPower: 0.3, puckHandling: 0.3 }, 'composure'),
  'shot.rebound': S({ strength: 0.4, shotAccuracy: 0.2, agility: 0.2, defPositioning: 0.2 }, 'anticipation', 'workRate'),
  'shot.miss': S({ shotAccuracy: 1 }, 'composure'),
  'shot.block': S({ shotAccuracy: 0.5, puckHandling: 0.2, agility: 0.2, defPositioning: 0.1 }),
  'shot.blocker': S({ shotBlocking: 0.7, defPositioning: 0.3 }, 'anticipation'),
  'shot.aim': S({ shotAccuracy: 1 }, 'hockeyIQ'),
  'shot.power': S({ shotPower: 1 }),
  'press.att': S({ puckHandling: 0.4, agility: 0.3, skating: 0.3 }, 'composure'),
  // Blocken stellt die Schussbahn zu (T-14 E2.31)
  'press.def': S({ defPositioning: 0.25, stickChecking: 0.25, bodyChecking: 0.25, shotBlocking: 0.25 }, 'anticipation'),
  // Passgeber nach Querpass, Slotpass oder Pass an die blaue Linie: wie gut der Pass den Schützen freispielt (Anteil `DUELS.PASS_OPEN`, T-14 E2.10)
  'press.pass': S({ passing: 1 }, 'hockeyIQ'),

  // Lose Scheibe, Konter, Icing-Rennen, Verlängerung, Penalty (E2.3, E5)
  'loose': S({ skating: 0.6, strength: 0.4 }, 'anticipation', 'workRate'),
  'rush.att': S({ skating: 0.8, puckHandling: 0.2 }, 'hockeyIQ', 'composure'),
  'rush.back': S({ skating: 0.8, stickChecking: 0.2 }, 'workRate'),
  'icing.att': S({ skating: 1 }, 'workRate'),
  'icing.def': S({ skating: 1 }, 'workRate'),
  'ot.att': S({ skating: 0.5, puckHandling: 0.5 }, 'hockeyIQ'),
  'ot.def': S({ skating: 0.4, defPositioning: 0.3, stickChecking: 0.3 }, 'anticipation'),
  'so': S({ puckHandling: 0.5, shotAccuracy: 0.5 }, 'composure'),
};

/**
 * Torhüter-Duelle (E3). `side` = Fanghand, Stockhand oder Tiefe Schüsse, je nachdem, wohin geschossen wird.
 * Puckspiel kämpft nicht selbst: Hilfe-Modifikator für die eigenen Verteidiger (`GOALIE_HELP`).
 */
export const GOALIE_TABLE: Record<string, DuelSide> = {
  'g.shot': S({ positioning: 0.45, reflexes: 0.3, side: 0.25 }, 'concentration', 'composure'),
  'g.pass': S({ reflexes: 0.55, agility: 0.2, side: 0.25 }, 'concentration', 'composure'),
  'g.rebound': S({ reflexes: 0.6, agility: 0.2, side: 0.2 }, 'concentration', 'composure'),
  'g.crease': S({ positioning: 0.5, lowShots: 0.3, reflexes: 0.2 }, 'concentration', 'composure'),
  'g.rebCtrl': S({ reboundControl: 1 }, 'concentration'),
  'g.so': S({ reflexes: 0.4, positioning: 0.3, agility: 0.3 }, 'composure'),
};

/** Situationen der eigenen Verteidiger, in denen das Puckspiel des Torhüters als Hilfe-Modifikator wirkt (E3) */
export const GOALIE_HELP: string[] = ['bo.short', 'bo.d2d', 'bo.stretch', 'bo.carry', 'nz.retrieve', 'icing.def'];
