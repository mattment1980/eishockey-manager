/**
 * Fertige Varianten und Laufzeit-Profile für das Parameter-Labor (X-12) – für `scripts/labor.ts` und das Browser-Labor.
 * Aufruf mit Namen: `npx tsx scripts/labor.ts aufsteiger-hart`.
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
  // T-14 Schicht 3 (Abdeckungsliste Abschnitt E, M3c–M3e)
  'zustand-0': {
    text: 'A28: Wirkung des Zustands im Spiel 0 – Bereitschaft (Moral, Fitness), Form, Torhüter-Tagesform aus dem Zustand und Chemie der Reihen ohne Wirkung; Tank, Spielmoral und Eingespieltheit bleiben',
    params: { 'STATE.READY_UP': 0, 'STATE.READY_DOWN': 0, 'STATE.FORM_UP': 0, 'STATE.FORM_DOWN': 0, 'STATE.G_FORM_SHIFT_UP': 0, 'STATE.G_FORM_SHIFT_DOWN': 0, 'STATE.G_READY_SHIFT_UP': 0, 'STATE.G_READY_SHIFT_DOWN': 0, 'K08.CHEM_K': 0 },
  },
  // T-14 Schicht 3 P3: Einzeländerungen, jede als eigene Variante gegen die Basis, dazu alle zusammen
  'p3-formnote': {
    text: 'P3 Note gegen die Erwartung (E3.18/E3.19): eine Note für Anzeige und Form, Form = (Mittelnote − Note) × 4,2, ohne eigenen Formzufall (Streuung der Form ≈ 11)',
    params: { 'GRADES.REL.ON': true },
  },
  'p3-torhueter': {
    text: 'P3 Torhüter schwächer (E3.20): Verschiebung der Tagesform aus Form und Bereitschaft × 0,7 – Torhüter top ≈ +0,25 statt +0,36 Stärkepunkte',
    params: { 'STATE.G_FORM_SHIFT_UP': 0.053, 'STATE.G_FORM_SHIFT_DOWN': 0.053, 'STATE.G_READY_SHIFT_UP': 0.035, 'STATE.G_READY_SHIFT_DOWN': 0.017 },
  },
  'p3-th-umrechnung': {
    text: 'P3 Umrechnung Torhüterzustand in Punkte mit der Schärfe der Engine (E3.21): K08.K_G 0,049 (toter Wert) → 0,1 wie DUELS.K_G – Anzeige, Schätzung, Tagesstärke, KI-Aufstellung',
    params: { 'K08.K_G': 0.1 },
  },
  'p4-rollen': {
    text: 'P4 Unklare Rollen erzeugen Konflikte (E3.23): benachbarte Spieler gleicher Position mit weniger als 0,5 Punkten Abstand reiben sich (1,0 je Spiel × Ego/Ehrgeiz)',
    params: { 'REL.ROLE_ON': true },
  },
  'p4-kabine': {
    text: 'P4 Konflikte schlagen auf die Kabine durch (E3.24): Gewicht von Paaren in Abneigung 2 → 8, in Feindschaft 4 → 16 (Probe: zerstrittene Kabinen −6 → −22, Median +8 → +2)',
    params: { 'CABIN.DISLIKE_W': 8, 'CABIN.ENEMY_W': 16 },
  },
  'p4-ki-lager': {
    text: 'P4 KI bucht ein eigenes Sommerlager wie der Manager (E3.25): Teambuilding bei Ø Moral < 52 oder Ruhe < 0, Skandinavien bei Ziel Titel/Halbfinale, sonst zu Hause; 14 bzw. 7 Tage nach Geld',
    params: { 'CAMP.AI_ON': true },
  },
  'p4-anlaesse': {
    text: 'P4 Anlässe seltener, aber schärfer (E3.26/E3.27): Raten aus der Lage × 0,6 (Kabine 1 → 0,6, Führung 0,8 → 0,5, neutral 0,5 → 0,3), psychologische Wirkung je Anlass × 1/0,6 (gleicher Druck); KI-Pressekonferenz frühestens alle 6 Wochen',
    params: { 'LAGE.RATE': { cabin: 0.6, lead: 0.5 }, 'LAGE.NEUTRAL': 0.3, 'LAGE.STRENGTH': 1 / 0.6, 'EVT.AI_P12.PRESS_GAP': 6 },
  },
  'p5-belastung': {
    text: 'P5 Eiszeit macht müde (E3.28): Frischeverlust je Eiszeitminute 0,7 → 1,0 – Vielspieler vor dem Spiel ≈ 88 % → 83–84 % (Ziel 80–82), vierte Reihe bleibt ≈ 94 %',
    params: { 'COND.DRAIN_PER_MIN': 1.0 },
  },
  'p6-moral-mitte': {
    text: 'P6 Moral muss hoch gehen können (E3.34/E3.35): Treiber der Moral-Mitte stärker – Kabine × 2 (beste 0,08 → 0,16, schlechteste 0,12 → 0,24), Trainer 0,08 → 0,12, Druck von außen 0,06 → 0,08, Heimkabine [−3, 0, 1,5, 3] → [−3, 0, 2,5, 5], Eiszeit: Abzug höchstens 8 → 12, neu Zuschlag 0,6 je Minute über Rolle + 2, höchstens 4',
    params: {
      'MORALE_MIDDLE.BEST_W': 0.16, 'MORALE_MIDDLE.WORST_W': 0.24, 'MORALE_MIDDLE.COACH_W': 0.12, 'MORALE_MIDDLE.OUTSIDE_W': 0.08,
      'ROOMS.LOCKER_MORALE': [-3, 0, 2.5, 5], 'MORALE_MIDDLE.ICE_MAX': 12, 'MORALE_MIDDLE.ICE_UP_PER_MIN': 0.6, 'MORALE_MIDDLE.ICE_UP_MAX': 4,
    },
  },
  'p6-form': {
    text: 'P6 Form muss hoch gehen können (E3.36, nur mit p3-formnote): Rücklauf zur Mitte je Spiel 0,10 → 0,04 (Formphasen halten 4–6 Wochen), Formpunkte je Note 4,2 → 2,7 (gleiche Einzelstreuung ≈ 12) – Mannschaft mit Moral + Fitness top ≈ Form 62 (heute 57); gerechnet aus `scripts/t14/form-spirale.ts`',
    params: { 'GRADES.REL.ON': true, 'COND.FORM_REVERT': 0.04, 'COND.FORM_GRADE_K': 2.7 },
  },
  'p6-fitness': {
    text: 'P6 Fitness muss hoch gehen können (E3.37): Bezugswert top 82 → 78 (= sehr gut geführter Verein in der Saison: Kondition nahe der Grenze 82–85 × Frische ≈ 95 %); jeder Fitnesspunkt über normal (72) zählt × 1,67, Wirkung von „top“ unverändert (E3.17), unter 72 unverändert (E3.33)',
    params: { 'STATE.REF_FITNESS.top': 78 },
  },
  'p3p5-alle': {
    text: 'T-14 S3 P3–P5 alle zusammen: p3-formnote, p3-torhueter, p3-th-umrechnung, p4-rollen, p4-kabine, p4-ki-lager, p4-anlaesse, p5-belastung',
    params: {
      'GRADES.REL.ON': true,
      'STATE.G_FORM_SHIFT_UP': 0.053, 'STATE.G_FORM_SHIFT_DOWN': 0.053, 'STATE.G_READY_SHIFT_UP': 0.035, 'STATE.G_READY_SHIFT_DOWN': 0.017,
      'K08.K_G': 0.1,
      'REL.ROLE_ON': true, 'CABIN.DISLIKE_W': 8, 'CABIN.ENEMY_W': 16, 'CAMP.AI_ON': true,
      'LAGE.RATE': { cabin: 0.6, lead: 0.5 }, 'LAGE.NEUTRAL': 0.3, 'LAGE.STRENGTH': 1 / 0.6, 'EVT.AI_P12.PRESS_GAP': 6,
      'COND.DRAIN_PER_MIN': 1.0,
    },
  },
  'p6-alle': {
    text: 'T-14 S3 P3–P6 alle zusammen: p3p5-alle + p6-moral-mitte + p6-form + p6-fitness (gemeinsamer Lauf nach E3.34–E3.37)',
    params: {
      'GRADES.REL.ON': true,
      'STATE.G_FORM_SHIFT_UP': 0.053, 'STATE.G_FORM_SHIFT_DOWN': 0.053, 'STATE.G_READY_SHIFT_UP': 0.035, 'STATE.G_READY_SHIFT_DOWN': 0.017,
      'K08.K_G': 0.1,
      'REL.ROLE_ON': true, 'CABIN.DISLIKE_W': 8, 'CABIN.ENEMY_W': 16, 'CAMP.AI_ON': true,
      'LAGE.RATE': { cabin: 0.6, lead: 0.5 }, 'LAGE.NEUTRAL': 0.3, 'LAGE.STRENGTH': 1 / 0.6, 'EVT.AI_P12.PRESS_GAP': 6,
      'COND.DRAIN_PER_MIN': 1.0,
      'MORALE_MIDDLE.BEST_W': 0.16, 'MORALE_MIDDLE.WORST_W': 0.24, 'MORALE_MIDDLE.COACH_W': 0.12, 'MORALE_MIDDLE.OUTSIDE_W': 0.08,
      'ROOMS.LOCKER_MORALE': [-3, 0, 2.5, 5], 'MORALE_MIDDLE.ICE_MAX': 12, 'MORALE_MIDDLE.ICE_UP_PER_MIN': 0.6, 'MORALE_MIDDLE.ICE_UP_MAX': 4,
      'COND.FORM_REVERT': 0.04, 'COND.FORM_GRADE_K': 2.7,
      'STATE.REF_FITNESS.top': 78,
    },
  },  'p6-anspruch': {
    text: 'P6 Fitness am Anspruch des Spiels (E3.38): Bezug der Fitness je Spiel + 1,5 × (Tempo beider Aufstellungen − 12); Aufstellung mit dem Ø-Tempo der eigenen Liga',
    params: { 'STATE.DEMAND_ON': true },
  },
  'p6-alle-anspruch': {
    text: 'T-14 S3 P3–P6 alle zusammen mit Anspruch des Spiels: p6-alle + p6-anspruch (E3.38)',
    params: {
      'GRADES.REL.ON': true,
      'STATE.G_FORM_SHIFT_UP': 0.053, 'STATE.G_FORM_SHIFT_DOWN': 0.053, 'STATE.G_READY_SHIFT_UP': 0.035, 'STATE.G_READY_SHIFT_DOWN': 0.017,
      'K08.K_G': 0.1,
      'REL.ROLE_ON': true, 'CABIN.DISLIKE_W': 8, 'CABIN.ENEMY_W': 16, 'CAMP.AI_ON': true,
      'LAGE.RATE': { cabin: 0.6, lead: 0.5 }, 'LAGE.NEUTRAL': 0.3, 'LAGE.STRENGTH': 1 / 0.6, 'EVT.AI_P12.PRESS_GAP': 6,
      'COND.DRAIN_PER_MIN': 1.0,
      'MORALE_MIDDLE.BEST_W': 0.16, 'MORALE_MIDDLE.WORST_W': 0.24, 'MORALE_MIDDLE.COACH_W': 0.12, 'MORALE_MIDDLE.OUTSIDE_W': 0.08,
      'ROOMS.LOCKER_MORALE': [-3, 0, 2.5, 5], 'MORALE_MIDDLE.ICE_MAX': 12, 'MORALE_MIDDLE.ICE_UP_PER_MIN': 0.6, 'MORALE_MIDDLE.ICE_UP_MAX': 4,
      'COND.FORM_REVERT': 0.04, 'COND.FORM_GRADE_K': 2.7,
      'STATE.REF_FITNESS.top': 78,
      'STATE.DEMAND_ON': true,
    },
  },  'p6-punkte': {
    text: 'P6 Zustand in Punkten (E3.39): Zuschlag (Faktor − 1) × 120 auf jeden Spielwert statt Faktor – gleiche Wirkung in jeder Liga, Liga 1 ≈ unverändert',
    params: { 'STATE.ABS_REF': 120 },
  },
  'p6-alle-punkte': {
    text: 'T-14 S3 P3–P6 alle zusammen mit Anspruch des Spiels und Zustand in Punkten: p6-alle-anspruch + p6-punkte (E3.38, E3.39)',
    params: {
      'GRADES.REL.ON': true,
      'STATE.G_FORM_SHIFT_UP': 0.053, 'STATE.G_FORM_SHIFT_DOWN': 0.053, 'STATE.G_READY_SHIFT_UP': 0.035, 'STATE.G_READY_SHIFT_DOWN': 0.017,
      'K08.K_G': 0.1,
      'REL.ROLE_ON': true, 'CABIN.DISLIKE_W': 8, 'CABIN.ENEMY_W': 16, 'CAMP.AI_ON': true,
      'LAGE.RATE': { cabin: 0.6, lead: 0.5 }, 'LAGE.NEUTRAL': 0.3, 'LAGE.STRENGTH': 1 / 0.6, 'EVT.AI_P12.PRESS_GAP': 6,
      'COND.DRAIN_PER_MIN': 1.0,
      'MORALE_MIDDLE.BEST_W': 0.16, 'MORALE_MIDDLE.WORST_W': 0.24, 'MORALE_MIDDLE.COACH_W': 0.12, 'MORALE_MIDDLE.OUTSIDE_W': 0.08,
      'ROOMS.LOCKER_MORALE': [-3, 0, 2.5, 5], 'MORALE_MIDDLE.ICE_MAX': 12, 'MORALE_MIDDLE.ICE_UP_PER_MIN': 0.6, 'MORALE_MIDDLE.ICE_UP_MAX': 4,
      'COND.FORM_REVERT': 0.04, 'COND.FORM_GRADE_K': 2.7,
      'STATE.REF_FITNESS.top': 78,
      'STATE.DEMAND_ON': true,
      'STATE.ABS_REF': 120,
    },
  },  'p6-wirkung': {
    text: 'P6 Wirkung × 1,5 nach oben (E3.40): Bereitschaft top 4,3 → 6,45 %, Form top 2,0 → 3,0 %, Torhüter Form 0,053 → 0,0795, Bereitschaft 0,035 → 0,0525 (mit p3-torhueter); nach unten unverändert (E3.33). Topphase ≈ +0,75, alles top ≈ +1,9',
    params: { 'STATE.READY_UP': 0.0645, 'STATE.FORM_UP': 0.03, 'STATE.G_FORM_SHIFT_UP': 0.0795, 'STATE.G_READY_SHIFT_UP': 0.0525 },
  },
  'p6-kabine': {
    text: 'P6 KI baut die Heimkabine zuerst (E3.41): Reihenfolge der Räume Heimkabine → Medizin → Kraftraum → VIP → Komfort → Presse (vorher Medizin → Kraftraum → Heimkabine); Sportbauten weiter nur mit Einmalgeld (T-08 F7)',
    params: { 'AI_VENUE.ROOM_ORDER': ['homeLocker', 'medical', 'gym', 'vip', 'comfort', 'press'] },
  },
  'p6-final': {
    text: 'T-14 S3 Schritt 6 komplett: p6-alle-punkte + p6-wirkung + p6-kabine (E3.34–E3.41)',
    params: {
      'GRADES.REL.ON': true,
      'STATE.G_FORM_SHIFT_UP': 0.0795, 'STATE.G_FORM_SHIFT_DOWN': 0.053, 'STATE.G_READY_SHIFT_UP': 0.0525, 'STATE.G_READY_SHIFT_DOWN': 0.017,
      'K08.K_G': 0.1,
      'REL.ROLE_ON': true, 'CABIN.DISLIKE_W': 8, 'CABIN.ENEMY_W': 16, 'CAMP.AI_ON': true,
      'LAGE.RATE': { cabin: 0.6, lead: 0.5 }, 'LAGE.NEUTRAL': 0.3, 'LAGE.STRENGTH': 1 / 0.6, 'EVT.AI_P12.PRESS_GAP': 6,
      'COND.DRAIN_PER_MIN': 1.0,
      'MORALE_MIDDLE.BEST_W': 0.16, 'MORALE_MIDDLE.WORST_W': 0.24, 'MORALE_MIDDLE.COACH_W': 0.12, 'MORALE_MIDDLE.OUTSIDE_W': 0.08,
      'ROOMS.LOCKER_MORALE': [-3, 0, 2.5, 5], 'MORALE_MIDDLE.ICE_MAX': 12, 'MORALE_MIDDLE.ICE_UP_PER_MIN': 0.6, 'MORALE_MIDDLE.ICE_UP_MAX': 4,
      'COND.FORM_REVERT': 0.04, 'COND.FORM_GRADE_K': 2.7,
      'STATE.REF_FITNESS.top': 78,
      'STATE.DEMAND_ON': true,
      'STATE.ABS_REF': 120,
      'STATE.READY_UP': 0.0645, 'STATE.FORM_UP': 0.03,
      'AI_VENUE.ROOM_ORDER': ['homeLocker', 'medical', 'gym', 'vip', 'comfort', 'press'],
    },
  },

  'p7-fans-vorstand': {
    text: 'T-14 S3 Punkt 5: p6-final + Fans gegen die Erwartung, Lieblinge verschieben die Mitte (E3.42) + Neubewertung des Vorstands im Sommer (E3.43) + Pleitenserie nur aus regulären Niederlagen',
    params: {
      'GRADES.REL.ON': true,
      'STATE.G_FORM_SHIFT_UP': 0.0795, 'STATE.G_FORM_SHIFT_DOWN': 0.053, 'STATE.G_READY_SHIFT_UP': 0.0525, 'STATE.G_READY_SHIFT_DOWN': 0.017,
      'K08.K_G': 0.1,
      'REL.ROLE_ON': true, 'CABIN.DISLIKE_W': 8, 'CABIN.ENEMY_W': 16, 'CAMP.AI_ON': true,
      'LAGE.RATE': { cabin: 0.6, lead: 0.5 }, 'LAGE.NEUTRAL': 0.3, 'LAGE.STRENGTH': 1 / 0.6, 'EVT.AI_P12.PRESS_GAP': 6,
      'COND.DRAIN_PER_MIN': 1.0,
      'MORALE_MIDDLE.BEST_W': 0.16, 'MORALE_MIDDLE.WORST_W': 0.24, 'MORALE_MIDDLE.COACH_W': 0.12, 'MORALE_MIDDLE.OUTSIDE_W': 0.08,
      'ROOMS.LOCKER_MORALE': [-3, 0, 2.5, 5], 'MORALE_MIDDLE.ICE_MAX': 12, 'MORALE_MIDDLE.ICE_UP_PER_MIN': 0.6, 'MORALE_MIDDLE.ICE_UP_MAX': 4,
      'COND.FORM_REVERT': 0.04, 'COND.FORM_GRADE_K': 2.7,
      'STATE.REF_FITNESS.top': 78,
      'STATE.DEMAND_ON': true,
      'STATE.ABS_REF': 120,
      'STATE.READY_UP': 0.0645, 'STATE.FORM_UP': 0.03,
      'AI_VENUE.ROOM_ORDER': ['homeLocker', 'medical', 'gym', 'vip', 'comfort', 'press'],
      'FANS_T14.ON': true,
      'BOARD_T14.ON': true,
      'REL.STREAK_REG_ONLY': true,
    },
  },

  'p7-ohne-serie': {
    text: 'T-14 S3 Punkt 5: p7-fans-vorstand ohne die neue Pleitenserie (Vorgänger für den Vergleich): Serie zählt alle Niederlagen',
    params: {
      'GRADES.REL.ON': true,
      'STATE.G_FORM_SHIFT_UP': 0.0795, 'STATE.G_FORM_SHIFT_DOWN': 0.053, 'STATE.G_READY_SHIFT_UP': 0.0525, 'STATE.G_READY_SHIFT_DOWN': 0.017,
      'K08.K_G': 0.1,
      'REL.ROLE_ON': true, 'CABIN.DISLIKE_W': 8, 'CABIN.ENEMY_W': 16, 'CAMP.AI_ON': true,
      'LAGE.RATE': { cabin: 0.6, lead: 0.5 }, 'LAGE.NEUTRAL': 0.3, 'LAGE.STRENGTH': 1 / 0.6, 'EVT.AI_P12.PRESS_GAP': 6,
      'COND.DRAIN_PER_MIN': 1.0,
      'MORALE_MIDDLE.BEST_W': 0.16, 'MORALE_MIDDLE.WORST_W': 0.24, 'MORALE_MIDDLE.COACH_W': 0.12, 'MORALE_MIDDLE.OUTSIDE_W': 0.08,
      'ROOMS.LOCKER_MORALE': [-3, 0, 2.5, 5], 'MORALE_MIDDLE.ICE_MAX': 12, 'MORALE_MIDDLE.ICE_UP_PER_MIN': 0.6, 'MORALE_MIDDLE.ICE_UP_MAX': 4,
      'COND.FORM_REVERT': 0.04, 'COND.FORM_GRADE_K': 2.7,
      'STATE.REF_FITNESS.top': 78,
      'STATE.DEMAND_ON': true,
      'STATE.ABS_REF': 120,
      'STATE.READY_UP': 0.0645, 'STATE.FORM_UP': 0.03,
      'AI_VENUE.ROOM_ORDER': ['homeLocker', 'medical', 'gym', 'vip', 'comfort', 'press'],
      'FANS_T14.ON': true,
      'BOARD_T14.ON': true,
      'REL.STREAK_REG_ONLY': false,
    },
  },

  'ruhe-grundlinie': {
    text: 'T-14 S3 Punkt 5 E3.45–E3.49 – als zweite Variante hinter p7-fans-vorstand: Gehaltspuffer, Gehalt bei Abstieg, bewilligte Ausgaben frei; Serien des Vorstands gegen die Erwartung × 1,5; Dämpfer an den Rändern; Finanzen 0, Mäzen 60, ein Liebling normal; Zufallsereignisse mit Schweregrad',
    params: {
      'SQUAD.PRE_SHARE': [0.95, 0.9, 0.85], 'SQUAD.RELEGATION_CUT': [0.1, 0.2, 0.3], 'SQUAD.LEVEL_PAY_NEXT': true, 'PLAN.APPROVED_FREE': true,
      'SQUAD.FRAME_FOR_MIN': true,
      'BOARD_STREAK.EXPECT': true, 'BOARD_STREAK.TRUST': 1.5,
      'DAMPER.MAX': 3,
      'CALM.FINANCE': [0, -20, -50, -80, -100], 'BACKER.PATRON_TRUST_MID': 60, 'FANS_T14.FAV_NORMAL': 1,
      'GRADES_T14.ON': true,
    },
  },

  'ki-massnahmen': {
    text: 'T-14 S3 Punkt 5 E3.53–E3.55 – hinter p7-fans-vorstand+ruhe-grundlinie+fans-ziel: Trainerwechsel (Saisonziel, Sommer, Stufe 2, Vorschuss nach Können gegen die Liga, 20 freie Cheftrainer, Suche durch den Sportdirektor), Fan-Aktionen nur mit Anlass, Unruhestifter ab 2 Feinden, Kapitän × 3 und Wahl nach Können, Mäzen ehren, Aktionen für den Vorstand in der Krise. Mit ohne-eingriffe dahinter bleiben Definition der Unruhestifter und Ernennung des Kapitäns an',
    params: {
      'COACH_FIRE.MAX_STAGE': 2, 'COACH_FIRE.GOAL.TRUST': 40, 'COACH_FIRE.SUMMER': true, 'COACH_CHANGE.TRUST.BASE': 1 / 6, 'COACH_CHANGE.TRUST.PER': 1 / 6, 'COACH_CHANGE.TRUST.MAX': 0.5,
      'COACH_FIRE.DIRECTOR': true, 'STAFF_POOL.HEAD_COACHES': 20, 'EVT.AI_TERMIN_CHANCE': 0, 'ST.AI_ACTIONS.DERBY_BELOW': 50,
      'TROUBLE.ENEMIES': 2, 'TROUBLE.BOND_BELOW': 101, 'TROUBLE_RELEASE.CABIN': -10, 'TROUBLE_RELEASE.MAX_STAGE': 1, 'TROUBLE_RELEASE.PROTECT_TOP': 3,
      'CABIN.CAPTAIN_W': 3, 'CAPTAIN_AI.ON': true, 'CAPTAIN_AI.CABIN': -10,
      'EVT.AI_P12.HONOR.CALM': -30, 'ST.AI_CRISIS.CALM': -30,
    },
  },

  'fans-ziel': {
    text: 'T-14 S3 Punkt 5 E3.54 – hinter p7-fans-vorstand+ruhe-grundlinie: Der Tabellenplatz gegen das Saisonziel verschiebt die Mitte der Fanstimmung, 4 je Platz, höchstens ± 15, ab dem 10. Spiel; E3.56: Vorstand geht im Sommer 70 % statt 50 % des Wegs zu 60',
    params: { 'FANS_T14.GOAL.PER': 4, 'BOARD_T14.SUMMER_PULL': 0.7 },
  },

  'ohne-eingriffe': {
    text: 'T-14 S3 Punkt 5: KI ohne Eingriffe in Kabine, Fans, Vorstand und Mäzen – als zweite Variante hinter p7-fans-vorstand; an bleiben Sponsorentermine, Krisengeld ab Stufe 2, Antworten auf Anlässe, Hallenbau',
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
