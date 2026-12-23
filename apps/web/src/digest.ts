/**
 * Info-Fenster (E-03/E-05): Anhalten während eines Live-Spiels und An/Aus je Gruppe.
 * Welche Meldung ins Fenster gehört, steht in `NEWS_TOPIC` (core/config/news.ts).
 */
import type { NewsGroup } from '@ehm/core';
import { loadUiFlag, saveUiFlag } from './store/persistence.ts';

let holds = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

/** Solange ein Live-Spiel läuft (oder unterbrochen ist), erscheint kein Fenster – das Ergebnis steht schon beim Anpfiff fest. */
export const digestHold = {
  add() { holds++; emit(); return () => { holds--; emit(); }; },
  get: () => holds > 0,
  count: () => holds,
  subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; },
};

const flag = (g: NewsGroup) => `news.off.${g}`;
export const groupOff = (g: NewsGroup) => loadUiFlag(flag(g));
export function setGroupOff(g: NewsGroup, off: boolean) { saveUiFlag(flag(g), off); emit(); }
export const subscribeSettings = digestHold.subscribe;
