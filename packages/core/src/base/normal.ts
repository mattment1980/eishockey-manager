/** Normalverteilung (Blattdatei): Dichte, Verteilungsfunktion und Erwartungswert des positiven Teils – für Bewertungen unter Unsicherheit */

/** Dichte der Standardnormalverteilung */
export const normPdf = (z: number): number => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

/** Verteilungsfunktion der Standardnormalverteilung (Abramowitz/Stegun 26.2.17, Fehler < 1e-7) */
export function normCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const p = normPdf(z) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}

/** E[max(0, X)] für X ~ N(mu, sd²); bei sd = 0 einfach max(0, mu) */
export const expectedPositive = (mu: number, sd: number): number => (sd > 0 ? mu * normCdf(mu / sd) + sd * normPdf(mu / sd) : Math.max(0, mu));
/** P(X > 0) für X ~ N(mu, sd²) */
export const chancePositive = (mu: number, sd: number): number => (sd > 0 ? normCdf(mu / sd) : mu > 0 ? 1 : 0);
