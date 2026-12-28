/**
 * Fertige Varianten und Laufzeit-Profile für das Parameter-Labor (X-12) – für `scripts/labor.ts` und das Browser-Labor.
 * Aufruf mit Namen: `npx tsx scripts/labor.ts aufsteiger-hart`.
 * Jede Variante überschreibt Stellschrauben aus `core/config` oder `data/leagueSystem` (Pfad = Objekt.Schlüssel…).
 * Neue Variante: Eintrag ergänzen – Beschreibung in einem Satz, was sie prüfen soll.
 */
/** `fest` = Regeln ohne Stellschraube oder Schalter, die auch in der Variante neu bleiben – der Bericht nennt sie */
export interface Variante { text: string; params: Record<string, unknown>; fest?: string[] }

export const VARIANTEN: Record<string, Variante> = {
  'ohne-p23': {
    text: 'Ohne Vereinsprestige und Vereinsgelände (T-15; Schalter wird danach abgebaut, A-56)',
    params: { 'P23.ON': false },
  },
  'aufsteiger-hart': {
    text: 'Aufsteiger bekommen im 1./2. Jahr nur 25 / 60 % des Einnahmensprungs (heute 35 / 70 %)',
    params: { 'PROMOTION.PHASE': [0.25, 0.6] },
  },
  'aufsteiger-weich': {
    text: 'Aufsteiger bekommen 50 / 75 % des Einnahmensprungs',
    params: { 'PROMOTION.PHASE': [0.5, 0.75] },
  },
  'miete-hoch': {
    text: 'Große Hallen zahlen je Platz deutlich mehr Miete (Exponent 0,45 → 0,6)',
    params: { 'E.ARENA_SIZE_EXP': 0.6 },
  },
  'marketing-stark': {
    text: 'Marketing wirkt doppelt so stark auf die Fanbasis (P-09 degressiv −0,6/+0,3 → −1,2/+0,6 Punkte je Saison)',
    params: { 'DEGRESSIVE.MARKETING_FANBASE': { low: -1.2, normal: 0, high: 0.6 } },
  },
  'konkurrenz-stark': {
    text: 'Großstädte mit niedrigerem Grundniveau der Fanbasis (stärkere Konkurrenz, K-13)',
    params: { 'FAN_POTENTIAL.BASE': { A: 24, B: 32, C: 45, D: 47, E: 58 } },
  },
  // T-14 Schicht 5: Vergleichsstand für K-22 (Abdeckungsliste Abschnitt G). Zurückgesetzt ist jeder Stellwert, den K-22 geändert hat und der ohne die
  // Schalter noch wirkt – abgeglichen mit dem Stand vor K-22 (dd3b14bd, alle Werte in `config/`)
  'k22-aus': {
    text: 'Vergleichsstand vor K-22: Preise, Kaderplan, Einnahmen und Markt nach den alten Regeln, Standort bei Sponsoren wieder voll',
    params: { 'K22.PRICES': false, 'K22.PLAN': false, 'K22.INCOME': false, 'K22.MARKET': false, 'MARKET_VALUE.SPREAD': 1,
      'SQUAD.MAX_CONTRACT': [0.15, 0.12, 0.1], 'SALARY.GOALIE': 1, 'SALARY.DANGER_FROM_MONTH': 2, 'AGENTS.GEM_ASK': { gem: 0.75, solid: 1.15, flop: 1.7 },
      // spätester Tag erst Monate nach dem Saisonwechsel: Bedenkzeit wieder ungekürzt
      'DECISION.LATEST': '12-31' },
    fest: [
      'Klauseln wirken, sobald Auf- oder Abstieg feststeht, auch auf Vorverträge (L28, L58); vorher erst am 1. August',
      'Verfallene Vorverträge enden mit der Saisonbilanz (L78), Logenmiete in Betreiberhallen halbiert (L80)',
      'neu gemischte Spielstile der KI (O-114)',
      'nach einem Gehaltsverzicht gilt in Planung und Abfindung das volle Gehalt (B-48, B-49)',
      'Abstiegsgefahr gilt auch nach der Hauptrunde bis zur Entscheidung (L29, B-44)',
      'Sponsoren der Auf- und Absteiger nach der neuen Liga (L42)',
      'Hochrechnung des Kontos (bestimmt die Sparstufe): Prämie der Mannschaft und Sommerlager eingerechnet (L60), Playoff-Heimspiele nach der Chance je Runde (L65)',
      'Neue Frist eines Spielers, wenn die alte ohne offenes Angebot verstrichen ist; abgebrochene Gespräche gelten für Ausgelaufene über den Sommer weiter (L26)',
      'Startpreise stehen schon vor der ersten Planung der Startwelt',
    ],
  },
  // T-14 Schicht 3 (Abdeckungsliste Abschnitt E, M3c–M3e)
  'zustand-0': {
    text: 'A28: Wirkung des Zustands im Spiel 0 – Bereitschaft (Moral, Fitness), Form, Torhüter-Tagesform aus dem Zustand und Chemie der Reihen ohne Wirkung; Tank, Spielmoral und Eingespieltheit bleiben',
    params: { 'STATE.READY_UP': 0, 'STATE.READY_DOWN': 0, 'STATE.FORM_UP': 0, 'STATE.FORM_DOWN': 0, 'STATE.G_FORM_SHIFT_UP': 0, 'STATE.G_FORM_SHIFT_DOWN': 0, 'STATE.G_READY_SHIFT_UP': 0, 'STATE.G_READY_SHIFT_DOWN': 0, 'K08.CHEM_K': 0 },
  },
  // T-14 Schicht 3 (online-Vorgaben seit 22.12.2026): je Änderung die Rücknahme auf den Wert davor – Kennung wie in `docs/t14-daten/schicht3-aenderungen.md`
  'zurueck-S3-01': {
    text: 'Rücknahme S3-01 (E3.18/E3.19/E3.36): Eine Note gegen die Erwartung für Anzeige und Form; Form hält länger',
    params: { 'GRADES.REL.ON': false, 'COND.FORM_REVERT': 0.1, 'COND.FORM_GRADE_K': 4.2 },
  },
  'zurueck-S3-02': {
    text: 'Rücknahme S3-02 (E3.20/E3.40): Torhüter: Zustand wirkt nach unten schwächer, nach oben leicht stärker',
    params: { 'STATE.G_FORM_SHIFT_UP': 0.076, 'STATE.G_FORM_SHIFT_DOWN': 0.076, 'STATE.G_READY_SHIFT_UP': 0.05, 'STATE.G_READY_SHIFT_DOWN': 0.025 },
  },
  'zurueck-S3-03': {
    text: 'Rücknahme S3-03 (E3.21): Torhüterzustand in der Anzeige mit der Schärfe der Engine',
    params: { 'K08.K_G': 0.049 },
  },
  'zurueck-S3-04': {
    text: 'Rücknahme S3-04 (E3.23): Unklare Rollen erzeugen Reibung',
    params: { 'REL.ROLE_ON': false },
  },
  'zurueck-S3-05': {
    text: 'Rücknahme S3-05 (E3.24): Konflikte schlagen auf die Kabine durch',
    params: { 'CABIN.DISLIKE_W': 2, 'CABIN.ENEMY_W': 4 },
  },
  'zurueck-S3-06': {
    text: 'Rücknahme S3-06 (E3.25): KI bucht ein eigenes Sommerlager',
    params: { 'CAMP.AI_ON': false },
  },
  'zurueck-S3-07': {
    text: 'Rücknahme S3-07 (E3.26/E3.27): Anlässe seltener, aber schärfer',
    params: { 'LAGE.RATE': { cabin: 1, lead: 0.8 }, 'LAGE.NEUTRAL': 0.5, 'LAGE.STRENGTH': 1, 'EVT.AI_P12.PRESS_GAP': 2 },
  },
  'zurueck-S3-08': {
    text: 'Rücknahme S3-08 (E3.28): Eiszeit macht stärker müde',
    params: { 'COND.DRAIN_PER_MIN': 0.7 },
  },
  'zurueck-S3-09': {
    text: 'Rücknahme S3-09 (E3.34/E3.35): Moral kann hoch gehen (Kabine, Trainer, Druck, Heimkabine, Eiszeit)',
    params: { 'MORALE_MIDDLE.BEST_W': 0.08, 'MORALE_MIDDLE.WORST_W': 0.12, 'MORALE_MIDDLE.COACH_W': 0.08, 'MORALE_MIDDLE.OUTSIDE_W': 0.06, 'ROOMS.LOCKER_MORALE': [-3, 0, 1.5, 3], 'MORALE_MIDDLE.ICE_MAX': 8, 'MORALE_MIDDLE.ICE_UP_PER_MIN': 0, 'MORALE_MIDDLE.ICE_UP_MAX': 0 },
  },
  'zurueck-S3-10': {
    text: 'Rücknahme S3-10 (E3.37): Topfitness ist erreichbar',
    params: { 'STATE.REF_FITNESS.top': 82 },
  },
  'zurueck-S3-11': {
    text: 'Rücknahme S3-11 (E3.38): Fitness gemessen am Tempo des Spiels',
    params: { 'STATE.DEMAND_ON': false },
  },
  'zurueck-S3-12': {
    text: 'Rücknahme S3-12 (E3.39): Zustand wirkt in jeder Liga gleich viel (Punkte statt Prozent)',
    params: { 'STATE.ABS_REF': 0 },
  },
  'zurueck-S3-13': {
    text: 'Rücknahme S3-13 (E3.40): Topzustand der Feldspieler wirkt 1,5-mal so stark',
    params: { 'STATE.READY_UP': 0.043, 'STATE.FORM_UP': 0.02 },
  },
  'zurueck-S3-14': {
    text: 'Rücknahme S3-14 (E3.41): KI baut die Heimkabine zuerst',
    params: { 'AI_VENUE.ROOM_ORDER': ['medical', 'gym', 'homeLocker', 'vip', 'comfort', 'press'] },
  },
  'zurueck-S3-15': {
    text: 'Rücknahme S3-15 (E3.42): Fans urteilen gegen die Erwartung, Lieblinge verschieben die Mitte',
    params: { 'FANS_T14.ON': false },
  },
  'zurueck-S3-16': {
    text: 'Rücknahme S3-16 (E3.43): Vorstand bewertet im Sommer neu (halber Weg zu 60)',
    params: { 'BOARD_T14.ON': false },
  },
  'zurueck-S3-17': {
    text: 'Rücknahme S3-17 (E3.44): Pleitenserie zählt nur reguläre Niederlagen',
    params: { 'REL.STREAK_REG_ONLY': false },
  },
  'zurueck-S3-18': {
    text: 'Rücknahme S3-18 (E3.45/E3.50): KI hält ihren Gehaltsrahmen ein',
    params: { 'SQUAD.PRE_SHARE': [1, 1, 1], 'SQUAD.RELEGATION_CUT': [0, 0, 0], 'SQUAD.LEVEL_PAY_NEXT': false, 'SQUAD.FRAME_FOR_MIN': false, 'PLAN.APPROVED_FREE': false },
  },
  'zurueck-S3-19': {
    text: 'Rücknahme S3-19 (E3.46): Serien wirken beim Vorstand gegen die Erwartung, in beide Richtungen',
    params: { 'BOARD_STREAK.TRUST': 1, 'BOARD_STREAK.EXPECT': false },
  },
  'zurueck-S3-20': {
    text: 'Rücknahme S3-20 (E3.47): Dämpfer in Euphorie und Krise',
    params: { 'DAMPER.MAX': 1 },
  },
  'zurueck-S3-21': {
    text: 'Rücknahme S3-21 (E3.48): Normale Lage ist neutral (Finanzen, Mäzen, ein Fanliebling)',
    params: { 'CALM.FINANCE': [20, -20, -50, -80, -100], 'BACKER.PATRON_TRUST_MID': 50, 'FANS_T14.FAV_NORMAL': 0 },
  },
  'zurueck-S3-22': {
    text: 'Rücknahme S3-22 (E3.49): Zufallsereignisse mit Schweregrad, zehn schwere',
    params: { 'GRADES_T14.ON': false },
  },
  'zurueck-S3-23': {
    text: 'Rücknahme S3-23 (E3.54): Fans messen den Tabellenplatz am Saisonziel',
    params: { 'FANS_T14.GOAL.PER': 0 },
  },
  'zurueck-S3-24': {
    text: 'Rücknahme S3-24 (E3.53/E3.55): Trainerwechsel der KI: Saisonziel, Sommer, Stufe 2; Vorschuss nach Können',
    params: { 'COACH_FIRE.MAX_STAGE': 1, 'COACH_FIRE.GOAL.TRUST': 0, 'COACH_FIRE.SUMMER': false, 'COACH_CHANGE.TRUST.BASE': 0, 'COACH_CHANGE.TRUST.PER': 0, 'COACH_CHANGE.TRUST.MAX': 0 },
  },
  'zurueck-S3-25': {
    text: 'Rücknahme S3-25 (E3.55): 20 freie Cheftrainer, Suche durch den Sportdirektor',
    params: { 'STAFF_POOL.HEAD_COACHES': 4, 'COACH_FIRE.DIRECTOR': false },
  },
  'zurueck-S3-26': {
    text: 'Rücknahme S3-26 (E3.53): Unruhestifter: ab zwei Feinden, KI trennt sich früher',
    params: { 'TROUBLE.ENEMIES': 3, 'TROUBLE.BOND_BELOW': 40, 'TROUBLE_RELEASE.CABIN': -40, 'TROUBLE_RELEASE.MAX_STAGE': 0, 'TROUBLE_RELEASE.PROTECT_TOP': 0 },
  },
  'zurueck-S3-27': {
    text: 'Rücknahme S3-27 (E3.53): Kapitän prägt die Kabine stärker, KI wählt ihn bewusst',
    params: { 'CABIN.CAPTAIN_W': 1.5, 'CAPTAIN_AI.ON': false },
  },
  'zurueck-S3-28': {
    text: 'Rücknahme S3-28 (E3.54): KI macht Fan-Aktionen nur mit Anlass',
    params: { 'EVT.AI_TERMIN_CHANCE': 0.1, 'ST.AI_ACTIONS.DERBY_BELOW': 101 },
  },
  'zurueck-S3-29': {
    text: 'Rücknahme S3-29 (E3.53): KI ehrt den Mäzen und umwirbt den Vorstand in der Krise',
    params: { 'EVT.AI_P12.HONOR.CALM': -101, 'ST.AI_CRISIS.CALM': -101 },
  },
  'ohne-eingriffe': {
    text: 'T-14 S3 Punkt 5: KI ohne Eingriffe in Kabine, Fans, Vorstand und Mäzen; an bleiben Sponsorentermine, Krisengeld ab Stufe 2, Antworten auf Anlässe, Hallenbau',
    params: {
      'EVT.AI_P12.ASK_CALM': -101, 'EVT.AI_P12.ASK_CALM_COACH': -101, 'EVT.AI_P12.PRESS_BELOW': 0, 'EVT.AI_P12.BACKER_BELOW': 0,
      'EVT.AI_TERMIN_CHANCE': 0, 'EVT.AI_TERMINE.TALK_STREAK': 999, 'EVT.AI_TERMINE.EVENING_BELOW': 0, 'EVT.AI_TERMINE.AUTOGRAPH_BELOW': 0,
      'ST.AI_ACTIONS.OPENER': false, 'ST.AI_ACTIONS.DERBY': false,
      'COACH_FIRE.GOAL.TRUST': 0, 'COACH_FIRE.SUMMER': false, 'CAPTAIN_AI.CABIN': -101, 'EVT.AI_P12.HONOR.CALM': -101, 'ST.AI_CRISIS.CALM': -101,
      'COACH_FIRE.TRUST': { patron: 0, tradition: 0, promoted: 0, corporate: 0, development: 0 },
      'TROUBLE_RELEASE.CABIN': -101, 'TROUBLE_RELEASE.ON_WISH': false, 'TROUBLE_RELEASE.NO_RENEWAL': false,
      'PSYCH_STAFF.AI_SHARE': { 1: 0, 2: 0, 3: 0, 4: 0 },
      'CAMP.AI_ON': false, 'LOAD.AI_CAMPS': { title: 0, semifinal: 0, quarterfinal: 0, prePlayoffs: 0, survival: 0 },
      'DEGRESSIVE.FANCARE_MOOD': { low: 0, normal: 0, high: 0 }, 'DEGRESSIVE.FANCARE_PRICE_ANGER': { low: 1, normal: 1, high: 1 }, 'DEGRESSIVE.FANCARE_RISK': { low: 1, normal: 1, high: 1 },
      'PRICE_SEASON.STEP': 0, 'LEAD.RESET_MONTHS': 999,
    },
  },

  'p12-aus': {
    text: 'A29: Ruhe im Verein (P-12) aus – Vergleich mit und ohne P-12 (A-53)',
    params: { 'P12.ON': false },
  },
  'ki-ohne-steuerung': {
    text: 'A23: Die KI steuert die Belastung nicht – keine Rotation und keine Bremse des Co-Trainers, Saisonplan nach Schablone, keine Kurzlager, keine Spezialklinik',
    params: { 'LOAD.ROTATION': { dose: 0, rest: 0 }, 'LOAD.ROTATION_MIN': 0, 'LOAD.BRAKE': { build: 0, hold: 0 }, 'LOAD.PLAN_GOOD_FROM': 21, 'LOAD.AI_CAMPS': { title: 0, semifinal: 0, quarterfinal: 0, prePlayoffs: 0, survival: 0 }, 'LOAD.AI_CLINIC_TOP': 0 },
  },
  'auslaender-mehr': {
    text: 'Wieder mehr frische starke Ausländer für Liga 1 (Stand vor M-06)',
    params: { 'STRONG_IMPORTS.1.perSlot': 1, 'STRONG_IMPORTS.1.extra': 4 },
  },
};
