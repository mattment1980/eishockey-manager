/**
 * Stellschrauben: Spielernoten (L-02, grades.ts). Rein darstellend – keine Wirkung auf Moral, Markt, Entwicklung oder Engine.
 * Rechenweg: Leistungspunkte je Spieler (positiv = gut) → Kurve je Position (CURVE) → Note = BASE − Kurve, auf halbe Noten gerundet, 1,0–6,0.
 * Die Kurve dämpft gute Leistungen (Tore sind seltene große Ausschläge) und macht die Verteilung je Position gleich breit;
 * sie ist mit scripts/noten-check.ts auf die Zielverteilung kalibriert (03.12.2026).
 * Zielverteilung (Projekt spielernoten.md): Schnitt ≈ 3,3 · 1,0–1,5 ≈ 3 % · 2,0–2,5 ≈ 20 % · 3,0–3,5 ≈ 45 % · 4,0–4,5 ≈ 25 % · 5,0–6,0 ≈ 7 %.
 * Prüfen nach Änderung: npx tsx scripts/noten-check.ts [welten] [saisons] (Verteilung je Position/Liga) und pnpm check:params grades.
 */

/** Gewichte der Feldspieler; je Position getrennt (Stürmer F, Verteidiger D). Spanne je Wert etwa ±50 %. */
export interface SkaterWeights {
  GOAL: number;
  ASSIST: number;
  /** je eigenem xG (gute Spiele ohne Tor erkennen) */
  IXG: number;
  /** je Schuss aufs Tor */
  SOG: number;
  /** Corsi-Anteil der eigenen Einheit bei 5-gegen-5: (CF % − 50 %) × Gewicht, voll ab CORSI_SAMPLE Schussversuchen */
  CF: number;
  /** xG-Anteil der eigenen Einheit bei 5-gegen-5: (xGF % − 50 %) × Gewicht, voll ab XG_SAMPLE xG */
  XGF: number;
  /** je gewonnenem minus verlorenem Bully (nur Center) */
  FACEOFF: number;
  TAKEAWAY: number;
  /** je Puckverlust (negativ) */
  GIVEAWAY: number;
  BLOCK: number;
  HIT: number;
  PLUS_MINUS: number;
  /** je Strafminute (negativ) */
  PIM: number;
  /** je Minute in Unterzahl (Vertrauen des Trainers) */
  SH_MIN: number;
  /** Zusatz für Siegtor, Überzahl- und Unterzahltor */
  GWG: number;
  PPG: number;
  SHG: number;
  /** Eiszeit, ab der die Leistung voll zählt (Sekunden); darunter rückt die Note zur Mitte (bis TOI_FLOOR) */
  TOI_FULL: number;
}

export const GRADES = {
  /** Note bei durchschnittlicher Leistung (Punkte + SHIFT = 0); höher = strenger. Spanne 3,5–4,0 */
  BASE: 3.7,
  /**
   * Kurve je Position: x = Punkte + SHIFT; x ≤ 0 → Note um NEG × x schlechter; x > 0 → Note um POS × x^EXP besser
   * (EXP < 1 dämpft Ausreißer nach oben). Größere NEG/POS = breitere Verteilung.
   */
  CURVE: {
    F: { SHIFT: 0, NEG: 1.6, POS: 0.94, EXP: 0.72 },
    D: { SHIFT: 0.06, NEG: 1.19, POS: 0.92, EXP: 0.94 },
    G: { SHIFT: 0.42, NEG: 0.58, POS: 0.64, EXP: 1.06 },
  },
  /** Unter dieser Eiszeit keine Note („o. B.“), Sekunden */
  MIN_TOI: 300,
  /** Anteil der Leistung, der bei sehr wenig Eiszeit noch zählt (0–1) */
  TOI_FLOOR: 0.5,
  /** Schussversuche bzw. xG der Einheit, ab denen CF %/xGF % voll zählen */
  CORSI_SAMPLE: 16,
  XG_SAMPLE: 1.2,
  F: {
    GOAL: 0.8, ASSIST: 0.45, IXG: 0.6, SOG: 0.05, CF: 1.6, XGF: 2.0, FACEOFF: 0.04, TAKEAWAY: 0.08, GIVEAWAY: 0.08,
    BLOCK: 0.04, HIT: 0.02, PLUS_MINUS: 0.2, PIM: 0.05, SH_MIN: 0.02, GWG: 0.25, PPG: 0.05, SHG: 0.3, TOI_FULL: 900,
  } as SkaterWeights,
  D: {
    GOAL: 0.65, ASSIST: 0.35, IXG: 0.4, SOG: 0.04, CF: 2.2, XGF: 2.8, FACEOFF: 0, TAKEAWAY: 0.07, GIVEAWAY: 0.1,
    BLOCK: 0.08, HIT: 0.02, PLUS_MINUS: 0.25, PIM: 0.05, SH_MIN: 0.04, GWG: 0.25, PPG: 0.05, SHG: 0.3, TOI_FULL: 1200,
  } as SkaterWeights,
  G: {
    /** je gehaltenem Tor über Erwartung (xG gegen − Gegentore) */
    GSAX: 0.55,
    /** Fangquote gegen Bezugswert: (Quote − SV_BASE) × Gewicht (erst ab MIN_SHOTS Schüssen) */
    SV: 6,
    SV_BASE: 0.905,
    MIN_SHOTS: 10,
    /** Zu-null-Spiel (mindestens MIN_SHOTS Schüsse, ganzes Spiel) */
    SHUTOUT: 0.5,
    /** viel Arbeit: je Schuss über WORK_FROM leicht belohnt */
    WORK: 0.01,
    WORK_FROM: 28,
  },
  /** Mannschaftsfaktor: Sieg leicht besser, Klatsche (ab BLOWOUT Toren Unterschied) leicht schlechter */
  TEAM: { WIN: 0.15, LOSS: -0.1, BLOWOUT: 4, BLOWOUT_LOSS: -0.25 },
  /** Ø Note in Listen erst ab so vielen benoteten Spielen */
  MIN_GAMES_AVG: 5,
  /**
   * Note gegen die Erwartung (T-14 S3 P3, Matthias 20.12.2026): Leistungspunkte minus erwartete Leistungspunkte aus den Nennwerten.
   * Eine Note für Anzeige und Form – wer genau das Erwartete leistet, bekommt BASE; die Form ändert sich um (BASE − Note) × `COND.FORM_GRADE_K`.
   * ON: Schalter der Variante `p3-formnote` (aus = heutige absolute Note, Form nach `FORM_EXP`).
   * Erwartung Feldspieler = Σ Gewicht × Merkmal, Merkmale [1, h, h·q, h·qd, h·gap, h·own, gap]: h = Eiszeit in Stunden; q = Offensivwert − Abwehr
   * der gegnerischen Feldspieler; qd = Abwehrwert − Offensive der gegnerischen Feldspieler; own = Gesamtwert − Stärke der eigenen Mannschaft;
   * gap = Stärke eigene − gegnerische Mannschaft (alles Anzeigepunkte, Nennwerte). Torhüter: Gegentore gegen seinen Nennwert (`xgaNominal`),
   * Erwartung [1, gap]. Gewichte und Kurve an berechneten Spielen geeicht (`scripts/t14/noten-erwartung.ts`): Mittel je Gruppe = BASE,
   * Verteilung wie oben (1,0–1,5 ≈ 3 % … 5,0–6,0 ≈ 7 %).
   */
  REL: {
    ON: false,
    BASE: 3.3,
    /** Eichung 20.12.2026, 1 Welt × 60 Spieltage (≈ 55.000 Noten): Ø Note je Gruppe 3,30, je Liga 3,22–3,41; Verteilung 4,5 / 21 / 45,5 / 21,5 / 7 % */
    F: [-0.114, 2.6763, 0.1611, 0.1442, 0.4076, 0.3727, 0.054],
    D: [-0.1381, 0.6789, -0.0556, 0.2854, 0.2241, -0.0966, 0.127],
    G: [0.0727, 0.0468],
    CURVE: {
      F: { SHIFT: 0.15, NEG: 1.1531, POS: 0.7963, EXP: 0.9169 },
      D: { SHIFT: 0.1594, NEG: 1.0431, POS: 0.6919, EXP: 1.165 },
      G: { SHIFT: -0.0812, NEG: 0.6112, POS: 0.6962, EXP: 1.06 },
    },
  },
};
