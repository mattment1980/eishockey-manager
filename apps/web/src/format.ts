/** Zahl mit einer Nachkommastelle und deutschem Komma */
export const fmt1 = (n: number) => n.toFixed(1).replace('.', ',');
export const pct1 = (n: number) => `${(n * 100).toFixed(1).replace('.', ',')} %`;

/**
 * Stärke einer Wirkung in Worten statt Prozent (Regel: keine Prozentwirkungen in Texten; UI-013, UI-014).
 * `change` ist die relative Änderung (+0,08 = 8 % mehr). Grenzen nur für die Anzeige.
 */
const EFFECT_STEPS: [number, string][] = [[0.02, 'kaum'], [0.06, 'leicht'], [0.15, 'spürbar']];
export function effectStrength(change: number): string {
  const a = Math.abs(change);
  return EFFECT_STEPS.find(([max]) => a < max)?.[1] ?? 'deutlich';
}
/** „deutlich mehr“ / „leicht weniger“ / „kaum Wirkung“ */
export function effectMoreLess(change: number): string {
  const w = effectStrength(change);
  return w === 'kaum' ? 'kaum Wirkung' : `${w} ${change > 0 ? 'mehr' : 'weniger'}`;
}

/** Helle Farbe (relative Leuchtdichte > 0,35)? Für Schrift oder Fläche auf Vereinsfarben (UI-026, UI-027) */
export function isLightColor(hex: string): boolean {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
  if (!m) return true;
  const [r, g, b] = m.slice(1).map((h) => { const v = parseInt(h, 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.35;
}
