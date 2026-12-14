/** Schlüssel eines Paares und Zug-Abfrage – Blattdatei für Chemie und Beziehungen (kein Import-Kreis) */
import type { Player, TraitId } from '@ehm/schema';

export const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Ausprägung eines Zugs (0, wenn nicht aktiv; aktiv ab 50), als Anteil 0,5–1 */
export function hasTrait(p: Player, id: TraitId): number {
  const t = p.traits.find((x) => x.id === id);
  return t && t.strength >= 50 ? t.strength / 100 : 0;
}
