/**
 * Nachwuchsförderung der Liga (O-36, Matthias 11.12.2026; Vorbild: Sterne-Programm des DEB): Ein Topf je Liga, gespeist aus einem Teil
 * des Ligageldes (Medien) und einer Abgabe je Ausländer im Kader, wird zum Saisonstart für die Vorsaison verteilt – 70 % nach den Sternen
 * der Jugendarbeit (Ausbaugrad der Akademie, absolut 1–5), 30 % nach der Eiszeit junger Deutscher (U23) in der Hauptrunde.
 * Kein neues Geld: reine Umverteilung innerhalb der Liga. Gilt für KI und Manager.
 */
export const YOUTH_FUND = {
  /** Anteil des Ligageldes (Medien), der in den Topf fließt statt gleich verteilt zu werden. Spanne 0–0,5 */
  MEDIA_SHARE: 0.25,
  /** Abgabe je Ausländer im Kader (Stand Saisonende) je Ligaebene, €. Spanne Liga 1 0–40 T€ */
  IMPORT_LEVY: { 1: 15_000, 2: 6_000, 3: 3_000, 4: 3_000 } as Record<number, number>,
  /** Anteil des Topfs, der nach Sternen verteilt wird (Rest nach Eiszeit junger Deutscher). Spanne 0–1 */
  STAR_SHARE: 0.7,
  /** Ausbaugrad der Akademie (0 = Mindeststandard der Liga, 1 = Maßstab der Liga), ab dem es 5 Sterne gibt; darunter gleichmäßige Stufen. Spanne 0,6–1 */
  FULL_STARS_AT: 0.85,
  /**
   * Maßstab der Liga für den Ausbaugrad: Anteil der laufenden Kosten des Vollausbaus (Matthias 11.12.2026) – Sterne je Liga absolut,
   * 1 Stern beim Mindeststandard der Liga (ohne Standard: Mindestausbau). Spanne je Liga 0,2–1
   */
  FULL_REF: { 1: 1, 2: 0.6, 3: 0.35, 4: 0.35 } as Record<number, number>,
};
