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
  'staerke-schwach': {
    text: 'Stärke wirkt schwächer auf Zweikämpfe und Schüsse (C.K / C.K_SHOT 0,06 → 0,05) – Favoriten gewinnen seltener',
    params: { 'C.K': 0.05, 'C.K_SHOT': 0.05 },
  },
  'staerke-deutlich-schwach': {
    text: 'Stärke wirkt deutlich schwächer (C.K / C.K_SHOT 0,06 → 0,045)',
    params: { 'C.K': 0.045, 'C.K_SHOT': 0.045 },
  },
  'tagesform-mehr': {
    text: 'Mehr Tagesform-Zufall bei Team und Torhüter (0,08 / 0,10 → 0,12 / 0,14)',
    params: { 'C.DAY_FORM_SD': 0.12, 'C.GOALIE_FORM_SD': 0.14 },
  },
  'fehlschuss-relativ': {
    text: 'Fehlschüsse hängen von Genauigkeit gegen die gegnerische Abwehr ab statt vom festen Wert (bessere Ligen schießen nicht mehr automatisch genauer)',
    params: { 'C.MISS_REL': 1 },
  },
  'fehlschuss-relativ-2': {
    text: 'Wie fehlschuss-relativ, dazu Grund-Fehlschussquote 0,30 → 0,28',
    params: { 'C.MISS_REL': 1, 'C.MISS_BASE': 0.28 },
  },
  'fehlschuss-relativ-a': {
    text: 'Fehlschüsse relativ, Genauigkeit wirkt schwächer (0,14 → 0,10), Grundquote 0,30 → 0,31',
    params: { 'C.MISS_REL': 1, 'C.MISS_ACC': 0.1, 'C.MISS_BASE': 0.31 },
  },
  'fehlschuss-relativ-b': {
    text: 'Fehlschüsse relativ, Genauigkeit wirkt deutlich schwächer (0,14 → 0,08)',
    params: { 'C.MISS_REL': 1, 'C.MISS_ACC': 0.08 },
  },
  'kantersieg-sanft': {
    text: 'Ab 4 Toren Vorsprung: Führender schießt 30 % weniger, Zurückliegender 15 % weniger (M-07)',
    params: { 'C.BLOWOUT_LEAD': 0.3, 'C.BLOWOUT_TRAIL': 0.15 },
  },
  'kantersieg-stark': {
    text: 'Ab 4 Toren Vorsprung: Führender 50 % weniger, Zurückliegender 30 % weniger (M-07)',
    params: { 'C.BLOWOUT_LEAD': 0.5, 'C.BLOWOUT_TRAIL': 0.3 },
  },
  'bezug-kader': {
    text: 'Disziplin, Ausdauer und Abpraller-Kontrolle gegen den Durchschnitt beider Kader statt festen Wert (M-07)',
    params: { 'C.DISCIPLINE_REL': 1, 'C.STAMINA_REL': 1, 'C.REBOUND_REL': 1 },
  },
  'tore-weniger-l1': {
    text: 'Nur Torquote insgesamt senken (alle Q-Werte × 0,94) – zum Vergleich',
    params: { 'C.Q_SLOT': 0.1128, 'C.Q_CIRCLE': 0.05236, 'C.Q_POINT': 0.02444, 'C.Q_REBOUND': 0.2162 },
  },
};

/** Laufzeit-Profile: Welten × Saisons (Laufzeit grob bei 2 Kernen; mehr Kerne = schneller), Basis wird zwischengespeichert */
export const PROFILE: Record<string, { welten: number; saisons: number; text: string }> = {
  schnell: { welten: 2, saisons: 3, text: '2 Welten × 3 Saisons, ≈ 3–4 Min je Variante – erster Eindruck, viel Zufall' },
  mittel: { welten: 3, saisons: 6, text: '3 Welten × 6 Saisons, ≈ 10–12 Min je Variante – Richtung erkennbar' },
  voll: { welten: 5, saisons: 10, text: '5 Welten × 10 Saisons, ≈ 25–30 Min je Variante – Bestätigung vor dem Deploy' },
};
