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
};

/** Alle Schalter auf „alt“ (technische Prüfung E50); wirkt in-place, damit Overrides und gehaltene Referenzen gleich bleiben */
export function p09AllOld(): void {
  for (const k of Object.keys(P09) as (keyof typeof P09)[]) P09[k] = false;
}
