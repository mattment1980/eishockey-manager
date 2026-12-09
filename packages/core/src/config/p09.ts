/**
 * Schalter alt/neu für P-09 KI-Vereinsführung (Konzept K-14, E23): je Baustein ein Schalter.
 * `true` = neue Logik, `false` = Verhalten wie `baseline/k13`. Die Schalter gelten für die ganze Welt (KI und Manager gleich).
 *
 * Technische Prüfung (E50): mit allen Schaltern auf `false` muss der Fingerabdruck gleich der Baseline bleiben
 * (`P09_ALT=1 pnpm check:full --umbau`). In der Simulationsumgebung überschreibbar, z. B. `{ 'P09.B0': false }`.
 * Nach der Eichung wird der alte Code entfernt und diese Datei aufgelöst.
 */
export const P09 = {
  /**
   * Baustein 0: B-10 Eigengewächse behalten ihren Ausbildungsverein auch nach dem Fördervertrag (KI und Befehl `signYouth`);
   * E38 Abstiegsklausel nur nach Abstiegsrisiko (ohne festen Grundwert); E36 Nachverhandlung beim Vorstand ohne Zuschuss.
   */
  B0: true,
  /**
   * Baustein 1: Instrumente. Ticketpreise einmal je Saison (E26, E39): KI und delegierender Manager passen sie zur Sommerplanung
   * in einem Schritt an (`PRICE_SEASON`), keine Monatsanpassung, kein Rücksprung zum Zielpreis; der Manager ändert sie nur bis zum
   * Dauerkartenverkauf, danach gesperrt bis zum Saisonende (Playoffs eingeschlossen).
   */
  B1: true,
  /**
   * Baustein 2: Existenz. Stresstest und Korridor zur Sommerplanung (E7, E24, E32, E41, E48), Gehaltsrahmen aus sicheren Einnahmen (E25),
   * Eskalation in Stufen mit Notausgang (E10, E11), Saisonziel zweistufig aus der bestmöglichen Aufstellung (E35, E42), Startzustand neuer
   * Vereine (E30), Jahrgang erst ab Stufe 3 gesperrt (E41).
   */
  B2: true,
  /** Baustein 3: Kaderplanung Lieferung 1 – Rahmen hart, vier Leitlinien, Anträge, Planungszeitpunkte, Eiszeit für Junge (E1, E12–E14, E28, E29) */
  B3: true,
  /** Baustein 4: Charakter, Anspruch, Vertrauen als Kanal, Aufträge, Zurücksetzer, Finanznote, monatliches Vertrauen (E2–E6, E31–E37, E43–E46) */
  B4: true,
  /** Baustein 5: Wissen – Schätzungen je Staff-Rolle, neue Kandidatenbewertung, Klauseln nach Alter (E13 Lieferung 2, E15–E17) */
  B5: true,
  /** Baustein 6: Investitionswahl in zwei Währungen, Einnahme-Hebel, Jugendertrag, Einmalgeld, Trägheit (E8, E18, E20, E26, E27, E39) */
  B6: true,
  /**
   * Feinschliff nach dem Abschlusstest (Matthias 09.12.2026, Bauvermerke 25–27). Je Punkt ein Schalter; `false` = Stand des Zweigs
   * `sicherung/p09-stand-2026-12-09`. Gemessen wird jeder Punkt einzeln gegen diesen Stand.
   *
   * F1: Absteiger ohne Klausel lösen zum Saisonbeginn nur erzwungen auf (volle Abfindung, Verlust an Glaubwürdigkeit) – die Abstiegsklausel bleibt klar besser.
   */
  F1: true,
  /** F2: Startwelt – die schwächsten Vereine jeder Liga geben ihren teuersten Spielern eine Abstiegsklausel (`FINE.START_CLAUSE_*`). */
  F2: true,
  /** F3 (O-29): Sponsorenboni nach Saisonziel geplant statt pauschal (`CALC.SPONSOR_EXTRA_BY_GOAL`); Anteil über „Pre-Playoffs“ nicht im Rahmen (E25). */
  F3: true,
  /** F4 (O-30): Mit Einmalgeld verlängert die KI eigene Spieler zur höchsten Zahlungsbereitschaft über Markt. */
  F4: true,
  /** F5 (O-30): Final- und Meisterprämie in Verträgen; Spieler werten sie mit Erfolgschance × Abschlag, die KI bietet sie mit Einmalgeld ab Ziel Halbfinale. */
  F5: true,
  /** Baustein 7 (E17, E29, E49): Oberfläche Wissen, Krisenschritte des Managers, Ereignisse der Vereinsführung im Vereinsleben und Feed. */
  B7: true,
  /** F6 (Bauvermerk 28): Tausch im Sommer (`summerUpgrades`, W-13) kostet 80 % Abfindung und etwas Glaubwürdigkeit statt 50 % ohne Rufschaden. */
  F6: true,
  /**
   * F7 (T-08, Matthias 09.12.2026): Bauten ohne neue Plätze in der Amortisationsprüfung der KI (`venuePays`). Alt: pauschal 12 % Ertrag
   * der Bausumme (nach Unterhalt immer 16,7 Jahre – die KI baute Logen, Räume, Komfort und Übernahme nie). Neu: Ertragsbauten mit der
   * Differenz der Saisonkalkulation mit und ohne Bau (Unschärfe des Geschäftsführers); Sportbauten (Medizin, Kraftraum, Kabinen) wie die
   * Sportstufen (E47 c) nur mit Einmalgeld, ohne Amortisation (eine Stufe je Sommer, bis zur Höchststufe der Liga).
   */
  F7: true,
  /** F8 (T-08, O-32): Startkader neuer Vereine in zwei Durchgängen auf `SALARY.NEWCOMER_FIT_SHARE` des Rahmens eingepasst (alt: ein Durchgang mit FIT_SHARE). */
  F8: true,
};

/** Alle Schalter auf „alt“ (technische Prüfung E50); wirkt in-place, damit Overrides und gehaltene Referenzen gleich bleiben */
export function p09AllOld(): void {
  for (const k of Object.keys(P09) as (keyof typeof P09)[]) P09[k] = false;
}
