/** Inhalte des Magazins „Eiszeit“ (L-02): alle Textbausteine und die Lokalkolumnisten. Format: format.ts */
import { LEITARTIKEL } from './leitartikel.ts';
import { KOLUMNE } from './kolumne.ts';
import { TEAM_DES_MONATS } from './teamDesMonats.ts';
import { POWER_RANKING } from './powerRanking.ts';
import { INTERVIEW } from './interview.ts';
import type { MagBlock } from './format.ts';

export { COLUMNISTS, COLUMN_NAMES, PORTRAITS } from './kolumnisten.ts';
export { COND_FIELDS, type MagBlock, type MagCond } from './format.ts';

/** Teile der Ausgabe mit ihren Bausteinen (Zählung im Katalog-Test) */
export const MAGAZINE_PARTS: Record<string, MagBlock[]> = {
  leitartikel: LEITARTIKEL, kolumne: KOLUMNE, teamDesMonats: TEAM_DES_MONATS, powerRanking: POWER_RANKING, interview: INTERVIEW,
};
export const MAGAZINE_BLOCKS: MagBlock[] = Object.values(MAGAZINE_PARTS).flat();
