/**
 * Entscheidungsprotokoll der Simulationsumgebung (Teststrategie T-10, Stufe 0.4/0.5) – Blattdatei ohne Abhängigkeiten.
 * Entscheidungsstellen der KI melden hier je Entscheidung eine Zeile (Verein, Art, Option, Wertansatz, Wahl, Grund der Ablehnung).
 * Außerhalb der Simulationsumgebung aus (`PROBE.on = false`): dann nur ein Vergleich je Aufruf, kein Einfluss auf das Spiel
 * (Fingerabdruck unverändert). Die Simulationsumgebung schaltet es je Lauf an und leert das Protokoll je Saison (`data/lab/run.ts`).
 */
export interface ProbeEntry {
  /** Art der Entscheidung: offer, keep, academy, venue, coop, coopOffer, recall, release, stage, invest, grounds;
   *  Markt (T-14 S5): deal, final, finalOpen, undecided, slot, assign, surplus, trust, importCut, limit (Gebotsgrenze gegen den Marktpreis) */
  kind: string;
  club: string;
  /** gewählte bzw. geprüfte Option (z. B. Bau-Schlüssel, Akademie-Schritt, Spieler-Gruppe) */
  option: string;
  chosen: boolean;
  /** Wertansatz der KI (Einheit je Art) und Kosten in € */
  value?: number;
  cost?: number;
  /** Grund, warum nicht gewählt (bzw. Anlass der Wahl) */
  reason?: string;
  /** Bezug für den späteren Abgleich erwartet gegen eingetreten (Spieler-, Bau-Kennung) */
  ref?: string;
  /** Platz des Kaderplans, um den es ging (T-14 S5) */
  slot?: string;
  /** weitere Zahlen für die Auswertung (T-14 S5) */
  data?: Record<string, number>;
}

export const PROBE: { on: boolean; log: ProbeEntry[] } = { on: false, log: [] };

/** Entscheidung festhalten (nur in der Simulationsumgebung) */
export function probe(e: ProbeEntry): void {
  if (PROBE.on) PROBE.log.push(e);
}
