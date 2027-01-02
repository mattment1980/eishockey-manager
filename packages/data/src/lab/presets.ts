/**
 * Fertige Varianten und Laufzeit-Profile für das Parameter-Labor (X-12) – für `pnpm simlab`.
 * Aufruf mit Namen: `pnpm simlab aufsteiger-hart`.
 * Jede Variante überschreibt Stellschrauben aus `core/config` oder `data/leagueSystem` (Pfad = Objekt.Schlüssel…).
 * Neue Variante: Eintrag ergänzen – Beschreibung in einem Satz, was sie prüfen soll.
 */
export interface Variante { text: string; params: Record<string, unknown> }

export const VARIANTEN: Record<string, Variante> = {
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
  // T-14 Schicht 7, Paket A (Talente und Markt): `vorher` = Stand online; die übrigen schalten je eine Änderung ab
  vorher: { text: 'Schicht 7 Paket A aus: feste Grenze, kein Zug nach oben, Nachschub wie bisher', params: { 'TALENTS_ON.CAP': false, 'TALENTS_ON.CLIMB': false, 'TALENTS_ON.SEEK': false, 'TALENTS_ON.IMPORTS': false, 'TALENTS_ON.FILLERS': false, 'TALENTS_ON.KEEP': false, 'TALENTS_ON.OPTION': false, 'TALENTS_ON.CURVE': false, 'TALENTS_ON.STARS': false } },
  'ohne-grenze': { text: 'Schicht 7: feste Entwicklungsgrenze statt oberstem Viertel', params: { 'TALENTS_ON.CAP': false } },
  'ohne-aufstieg': { text: 'Schicht 7: Talente ohne Zug nach oben, höhere Ligen ohne frühe Suche', params: { 'TALENTS_ON.CLIMB': false, 'TALENTS_ON.SEEK': false } },
  'ohne-auslaender': { text: 'Schicht 7: starke Ausländer wie bisher', params: { 'TALENTS_ON.IMPORTS': false } },
  'ohne-lueckenfueller': { text: 'Schicht 7: Lückenfüller wie bisher auf Ligaschnitt', params: { 'TALENTS_ON.FILLERS': false } },
  'ohne-uebernahme': { text: 'Schicht 7: Liga 3 übernimmt erst ab Potenzial 11', params: { 'TALENTS_ON.KEEP': false } },
  // Paket A2: `paket-a` = Stand S7-L1, die übrigen schalten einen Teil ab
  'paket-a': { text: 'Schicht 7 Paket A2 aus: ohne Aufstiegsoption, Ausländerkurve und Superstars', params: { 'TALENTS_ON.OPTION': false, 'TALENTS_ON.CURVE': false, 'TALENTS_ON.STARS': false } },
  'ohne-option': { text: 'Schicht 7: ohne Aufstiegsoption, alle Talente mit Luft wollen nach oben', params: { 'TALENTS_ON.OPTION': false } },
  'ohne-kurve': { text: 'Schicht 7: neue Ausländer wie in Paket A, erst am 1. August', params: { 'TALENTS_ON.CURVE': false } },
  'kurve-alt': { text: 'Schicht 7: Ausländerkurve Liga 1 wie in S7-L2 (25 / 40 / 35)', params: { 'IMPORT_CURVE.1.parts.0.share': 0.25, 'IMPORT_CURVE.1.parts.1.share': 0.4, 'IMPORT_CURVE.1.parts.2.share': 0.35 } },
  'kurve-40': { text: 'Schicht 7: Ausländerkurve Liga 1 mit 40 / 30 / 30', params: { 'IMPORT_CURVE.1.parts.0.share': 0.4, 'IMPORT_CURVE.1.parts.1.share': 0.3, 'IMPORT_CURVE.1.parts.2.share': 0.3 } },
  'ohne-mai': { text: 'Schicht 7: Karriereende und Ausstiegsklausel erst am 1. August', params: { 'TALENTS_ON.LEAVE': false } },
  'ohne-stars': { text: 'Schicht 7: ohne Superstars', params: { 'TALENTS_ON.STARS': false } },
  // T-14 Schicht 3 (Abdeckungsliste Abschnitt E, M3c–M3e)
  'zustand-0': {
    text: 'A28: Wirkung des Zustands im Spiel 0 – Bereitschaft (Moral, Fitness), Form, Torhüter-Tagesform aus dem Zustand und Chemie der Reihen ohne Wirkung; Tank, Spielmoral und Eingespieltheit bleiben',
    params: { 'STATE.READY_UP': 0, 'STATE.READY_DOWN': 0, 'STATE.FORM_UP': 0, 'STATE.FORM_DOWN': 0, 'STATE.G_FORM_SHIFT_UP': 0, 'STATE.G_FORM_SHIFT_DOWN': 0, 'STATE.G_READY_SHIFT_UP': 0, 'STATE.G_READY_SHIFT_DOWN': 0, 'K08.CHEM_K': 0 },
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
