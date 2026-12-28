/**
 * Meldungen und Info-Fenster (E-03/E-05): jede Meldung an den Manager hat eine Art aus dem Katalog,
 * und der Katalog bestimmt, was ins Fenster kommt.
 */
import { describe, expect, it } from 'vitest';
import { NEWS_TOPICS } from '@ehm/schema';
import { NEWS_TOPIC } from '@ehm/core';
import { humanSeason } from '../fixtures.ts';

describe('Meldungen: Art und Info-Fenster', () => {
  it('Katalog deckt jede Art ab', () => {
    for (const t of NEWS_TOPICS) expect(NEWS_TOPIC[t], t).toBeDefined();
  });
  it('Meldungen an den Manager haben eine Art (neue Meldung → Art wählen, siehe config/news.ts)', () => {
    const w = humanSeason();
    const mine = w.market.news.filter((n) => n.mine);
    expect(mine.length).toBeGreaterThan(10);
    const without = mine.filter((n) => n.topic === 'other').map((n) => n.text);
    expect(without).toEqual([]);
    // In einer gespielten Saison kommt etwas fürs Fenster zusammen (mindestens Verletzungen)
    expect(mine.some((n) => NEWS_TOPIC[n.topic].popup)).toBe(true);
  });
});
