/**
 * Stellschrauben der Vereinsführung (P-09, Konzept K-14). Vorläufige Werte, Eichung nach der Gesamtmessung (E50).
 * Genutzt in: core/lead/*, economy.ts (Saisonplanung), market/ai.ts (Monat), data/academy.ts (Jahrgang).
 * Prüfen: pnpm check:full; Wirtschaft über viele Saisons: pnpm simlab --welten 3 --saisons 6 --spiele wuerfel.
 */
import type { ClubProfile } from '@ehm/schema';

export type Risk = 'careful' | 'mid' | 'bold';

/**
 * Charakter des Vorstands je Vereinstyp (E46, Matthias 08./09.12.2026). Geduld = höchste Amortisationsdauer einer Investition in Jahren
 * (ungeduldig 2, mittel 4, geduldig 6, sehr geduldig 8). Risikofreude = wie tief der schlechte Fall gehen darf (RISK_FLOOR).
 * Dazu eine feste Eigenart je Verein (EIGEN_*), aus dem Vereinsnamen bestimmt (wiederholbar). Beim Mäzen-Club ist es der Mäzen (E3).
 */
export const CHARACTER: Record<ClubProfile, { patience: number; risk: Risk }> = {
  corporate: { patience: 6, risk: 'careful' },
  patron: { patience: 2, risk: 'bold' },
  tradition: { patience: 4, risk: 'mid' },
  development: { patience: 8, risk: 'careful' },
  promoted: { patience: 4, risk: 'careful' },
};

export const LEAD = {
  /** E32: Boden des schlechten Falls als Anteil der Kreditlinie (vorsichtig: über 0 €, mittel: halbe Linie, risikofreudig: ganze Linie) */
  RISK_FLOOR: { careful: 0, mid: 0.5, bold: 1 } as Record<Risk, number>,
  /** E46: Eigenart je Verein – Geduld ±Jahre, Boden ±Anteil der Kreditlinie */
  EIGEN_PATIENCE: 1, EIGEN_FLOOR: 0.25,
  /** E5/E40c: Verschiebung der Haltung durch das Vertrauen zur Sommerplanung (je 10 Punkte unter/über 50), höchstens ±MAX_SHIFT */
  TRUST_PATIENCE: 0.3, TRUST_FLOOR: 0.05, MAX_SHIFT_PATIENCE: 1.5, MAX_SHIFT_FLOOR: 0.25,

  // ── schlechter Fall der Saison (E24, E48) ──────────────────────────────────
  /** Zuschauer vorsichtig: Anteil der Spieltagserlöse (Tageskarten, Catering) weniger; Dauerkarten sind sicher. Spanne 0,05–0,2 */
  ATT_DOWN: 0.12,
  /** Playoffs: der schlechte Fall rechnet „keine Playoffs“ (alle geplanten Playoff-Einnahmen fallen weg) */
  PLAYOFFS_LOST: 1,
  /** Prämien höher als geplant: Anteil der Spielergehälter. Spanne 0–0,05 */
  BONUS_EXTRA: 0.02,
  /** Freie Sponsorenflächen: Anteil des erwarteten Erlöses, der im schlechten Fall fehlt */
  FREE_SLOTS_DOWN: 0.5,

  // ── Strukturrisiken (Mehrjahresbild, Obergrenze; E24, E45a) ──────────────────
  /** Abstieg (nur bei Saisonziel Klassenerhalt): Anteil des Einnahmenrückgangs, der in der Folgesaison anfällt */
  RELEGATION_SHARE: 0.5,
  /** Auslaufender Sponsorvertrag: Ersatz im schlechten Fall nur zu diesem Anteil (E45a) */
  SPONSOR_REPLACE_BAD: 0.6,
  /** Mäzen-Ausstieg droht unter dieser Stimmung: der Zuschuss fällt im Mehrjahresbild weg */
  PATRON_RISK_MOOD: 40,

  // ── Korridor und Verwendung (E7, E8, E25, E41) ──────────────────────────────
  /** Aufbau des Polsters unter der Untergrenze: Anteil der Lücke je Saison (Vorbild Tilgung 34 %) */
  BUILD_RATE: 0.34,
  /** Einmalgeld über der Obergrenze wird über so viele Saisons verteilt */
  ONE_OFF_YEARS: 3,
  /** Eingeplante Playoff-Runde (E25, ab Saisonziel Viertelfinale): Heimspiele der Mindestzahl einer Serie */
  SAFE_PLAYOFF_HOMES: 2,

  // ── Eskalation (E11, E32, E41) ─────────────────────────────────────────────
  /** E31 (5), Baustein 4: Vertrauen, das der Eintritt in Stufe 2 kostet (ersetzt die monatlichen Abzüge für Minus und Kreditlinie, E40d/E45d) */
  TRUST_ENTER_STAGE2: 5,
  /** Abstand zwischen Ein- und Ausstieg einer Stufe: Anteil am Umsatz */
  HYSTERESIS: 0.02,
  /** Notausgang (E10): Abfindung verhandelt bzw. erzwungen (Anteil der Restkosten), Verlust an Glaubwürdigkeit */
  RELEASE_FEE_NEGOTIATED: 0.5, RELEASE_FEE_FORCED: 0.8,
  CRED_NEGOTIATED: 0.03, CRED_FORCED: 0.12,
  /** Glaubwürdigkeit erholt sich je Monat um diesen Betrag Richtung Startwert */
  CRED_RECOVER: 0.004,
  /** Notausgang: höchstens so viele Auflösungen je Monat */
  RELEASE_MAX_MONTH: 2,

  // ── Saisonziel (E35, E42) ──────────────────────────────────────────────────
  /** Monat, mit dessen Abschluss das endgültige Ziel feststeht (Deadline Day 31.08.) */
  GOAL_MONTH: '08',
};
