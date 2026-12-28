/**
 * Z-5: Berater-Anrufe (S-03/S-26) – ausländische Geheimtipps (nur im Sommer) und deutsche Vereinslose (immer mal wieder).
 * Rein Manager-Vereine; die Spieler sind danach normale Vereinslose (KI-Vereine aller Ligen und das Ausland können zugreifen).
 */
export const AGENTS = {
  /** Geheimtipps je Sommer (von–bis), Zeitraum: Tag nach den Exit-Gesprächen bis zu diesem Tag (MM-DD) */
  GEM_PER_SUMMER: [2, 4] as [number, number],
  GEM_UNTIL: '07-31',
  /** Mischung der echten Qualität (Matthias 04.12.2026): Schnäppchen 15 %, solide 70 %, Flop 15 % */
  GEM_TIER: { gem: 0.15, solid: 0.7, flop: 0.15 },
  /** Stärke (intern, 10 = 1 Anzeigepunkt) relativ zum Schnitt der eigenen Liga: von–bis je Qualität; Schnäppchen = echter Knaller */
  GEM_QUALITY: { gem: [30, 45], solid: [-5, 8], flop: [-28, -16] } as Record<'gem' | 'solid' | 'flop', [number, number]>,
  /** Forderung des Beraters × Marktgehalt nach echter Stärke (er preist alle gleich an: Schnäppchen günstig, Flop teuer). Blind zugreifen soll im Mittel nicht besser sein als der Markt; prüfen mit scripts/t14/geheimtipps.ts (O-101) */
  GEM_ASK: { gem: 0.85, solid: 1.25, flop: 1.7 } as Record<'gem' | 'solid' | 'flop', number>,
  /** Alter der Geheimtipps von–bis */
  GEM_AGE: [21, 28] as [number, number],
  /** Kenntnisstand der eigenen Scouts beim Anruf (Punkte 0–400): Grundwert + Qualität der Scouts (0–1) × Zuschlag → Stufe 1–2 */
  GEM_KNOW_BASE: 40, GEM_KNOW_SCOUTS: 140,
  /** Angebot gilt so viele Tage (Haltepunkt mit Frist), danach abgesagt */
  DUE_DAYS: 3,
  /** Tryout: Dauer (Tage) und Preis = Forderung × Dauer/365 × Faktor (wesentlich teurer als ein normaler Vertrag). Spanne Faktor 1,5–4 */
  TRYOUT_DAYS: 61, TRYOUT_FACTOR: 2.5,
  /** Tryout: Chance je Woche, dass ein Verein aus dem Ausland zuschlägt (je echter Qualität); Vereine der eigenen Ligen bieten über den normalen Markt */
  TRYOUT_ABROAD: { gem: 0.04, solid: 0.015, flop: 0.005 } as Record<'gem' | 'solid' | 'flop', number>,
  /** Tryout: Chance je Woche, dass Vereine der eigenen Ligen den Spieler bemerken (dann bieten sie wie für jeden Vereinslosen). Spanne 0–0,2 */
  TRYOUT_AI_NOTICE: 0.06,
  /** Tryout: Kenntnis der eigenen Scouts wächst über die Dauer von diesem Wert auf 400 (genau) */
  TRYOUT_KNOW_START: 120,
  /** Deutsche Vereinslose: Chance je Montag (Sommer und Saison bis zur Wechselfrist), mindestens so viele Tage Abstand */
  FREE_CHANCE: 0.22, FREE_GAP: 21,
  /** Deutsche Vereinslose: Mindeststärke relativ zum Schnitt der eigenen Liga (intern) */
  FREE_MIN_REL: -12,
};
