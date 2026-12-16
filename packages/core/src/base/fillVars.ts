/** Platzhalter `{name}` in einem Text füllen; unbekannte Platzhalter bleiben stehen. Blattdatei. */
export const fillVars = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
