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
    text: 'Marketing wirkt doppelt so stark auf die Fanbasis (±1,2 statt ±0,6 Punkte je Saison)',
    params: { 'INVEST.MARKETING_FANBASE': { low: -1.2, normal: 0, high: 1.2 } },
  },
  'konkurrenz-stark': {
    text: 'Fanbasis baut in Großstädten schneller ab (Konkurrenz A −1,2 statt −0,7)',
    params: { 'CATCHMENT.DRIFT': { A: -1.2, B: -0.6, C: 0, D: 0.15, E: 0.25 } },
  },
  'auslaender-mehr': {
    text: 'Wieder mehr frische starke Ausländer für Liga 1 (Stand vor M-06)',
    params: { 'STRONG_IMPORTS.1.perSlot': 1, 'STRONG_IMPORTS.1.extra': 4 },
  },
};

/** Laufzeit-Profile: Welten × Saisons (Laufzeit grob bei 2 Kernen; mehr Kerne = schneller), Basis wird zwischengespeichert */
export const PROFILE: Record<string, { welten: number; saisons: number; text: string }> = {
  schnell: { welten: 2, saisons: 3, text: '2 Welten × 3 Saisons, ≈ 3–4 Min je Variante – erster Eindruck, viel Zufall' },
  mittel: { welten: 3, saisons: 6, text: '3 Welten × 6 Saisons, ≈ 10–12 Min je Variante – Richtung erkennbar' },
  voll: { welten: 5, saisons: 10, text: '5 Welten × 10 Saisons, ≈ 25–30 Min je Variante – Bestätigung vor dem Deploy' },
};
