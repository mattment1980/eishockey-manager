/**
 * P-12 b6 Auskunft im Verhandlungsfenster (R25): was dem Spieler wichtig ist und was ihm an einem Angebot gefällt bzw. nicht.
 * Eine Quelle: Vorlieben (`preferences`) und Teile des Nutzens (`utilityParts`). Genauigkeit nach Charakterstufe des fragenden Vereins
 * (Scouting, Sichtbarkeit eigener Spieler); nur Worte.
 */
import type { Player, Terms, World } from '@ehm/schema';
import { OFFER_TALK, PREFS } from '../config/market.ts';
import { PRIORITY_WORDS, REASON_WORDS } from '../content/market/angebot.ts';
import { characterStage } from '../people/index.ts';
import { calmWeight, preferences, utilityParts, type UtilityParts } from './valuation.ts';

const countAt = (list: number[], stage: number) => list[Math.max(0, Math.min(list.length - 1, stage))];

/** „XY legt viel Wert auf …“: die wichtigsten Vorlieben, so viele, wie der Verein ihn kennt */
export function playerPriorities(world: World, clubId: string, p: Player): string[] {
  const n = countAt(OFFER_TALK.PRIO_COUNT, characterStage(world, p, clubId));
  if (!n) return [];
  const pr = preferences(world, p);
  const B = PREFS.BASE;
  const scored: [string, number][] = [
    ['money', pr.money / B.money], ['role', pr.role / B.role], ['sport', pr.sport / B.sport], ['security', pr.security / B.security],
    ['family', pr.family ? OFFER_TALK.FAMILY : 0], ['calm', calmWeight(p)], ['friend', p.bestFriend ? OFFER_TALK.FRIEND : 0],
  ];
  const top = scored.filter(([, v]) => v >= OFFER_TALK.PRIO_FROM).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => PRIORITY_WORDS[k]);
  return top.length ? top : [PRIORITY_WORDS.money];
}

/** „Ihm gefällt X, er mag Y nicht“: die stärksten Plus- und Minuspunkte eines abgegebenen Angebots */
export function offerReasons(world: World, clubId: string, p: Player, terms: Terms, forSeason: number): { likes: string[]; dislikes: string[] } {
  const n = countAt(OFFER_TALK.REASON_COUNT, characterStage(world, p, clubId));
  if (!n) return { likes: [], dislikes: [] };
  const parts = Object.entries(utilityParts(world, p, clubId, terms, forSeason)) as [keyof UtilityParts, number][];
  const named = parts.filter(([k, v]) => REASON_WORDS[k] && Math.abs(v) >= OFFER_TALK.MENTION);
  const likes = named.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => REASON_WORDS[k].like);
  const dislikes = named.filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]).slice(0, n).map(([k]) => REASON_WORDS[k].dislike);
  return { likes, dislikes };
}
