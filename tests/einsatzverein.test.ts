/**
 * Wächter E1 (Architektur-Review 5): Vertragsverein oder Einsatzverein. Mit der Förderlizenz (`Player.loan`) hat ein Spieler zwei Vereine:
 *   - Vertragsverein: `contractedTo`, `contractClubId`, `contractSquadOf` – Gehalt, Vertrag, Markt, Kadergrenze, Sommer, Buchungen
 *   - Einsatzverein:  `playsFor`, `playClubId`, `squadOf`             – Aufstellung, Spieltag, Training, Zustand, Moral, Chemie, Eiszeit,
 *                                                                        Statistik, Behandlung
 * In `packages/core` und `packages/data` vergleicht keine Stelle `contract?.clubId` direkt und keine ruft `rosterOf` – jede sagt über den
 * Helfernamen, welchen Verein sie meint. Erlaubt nur in `core/src/update.ts` (die Helfer selbst) und in der kurzen Liste unten.
 * Einordnung aller Stellen: `docs/k18-bauvermerke.md`, Abschnitt „Auftrag E1“.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const REPO = new URL('../', import.meta.url).pathname;
const ROOTS = ['packages/core/src', 'packages/data/src'];
const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : /\.ts$/.test(f) ? [join(d, f)] : []));

/** Erlaubte direkte Stellen: Datei → Anzahl, mit Begründung */
const ALLOWED: Record<string, { n: number; why: string }> = {
  'packages/core/src/update.ts': { n: 99, why: 'die Helfer selbst' },
  // Entscheidung Matthias offen (E1, 10.12.2026): Wissen des Partners über Förderspieler, Versprechen eines Förderspielers
  'packages/core/src/scouting.ts': { n: 4, why: 'E1 ?-Fall 2: Kennt der Partner Förderspieler wie eigene?' },
  'packages/core/src/market/ai.ts': { n: 1, why: 'E1 ?-Fall 1: Versprechen im Vertrag eines Förderspielers' },
};

describe('Vertragsverein oder Einsatzverein (E1)', () => {
  it('kein direkter Vergleich mit contract.clubId und kein rosterOf in core und data (außer erlaubt)', () => {
    const bad: string[] = [];
    for (const root of ROOTS) for (const f of files(join(REPO, root))) {
      const rel = relative(REPO, f);
      const src = readFileSync(f, 'utf8');
      const hits = src.split('\n').map((l, i) => [i + 1, l] as const).filter(([, l]) => /contract\??\.clubId\s*[!=]==?/.test(l) || /\brosterOf\(/.test(l));
      const allow = ALLOWED[rel];
      if (allow && hits.length <= allow.n) continue;
      for (const [n, l] of hits) bad.push(`${rel}:${n}  ${l.trim().slice(0, 100)}`);
    }
    expect(bad, 'Vertrags- oder Einsatzverein? contractedTo/contractSquadOf bzw. playsFor/squadOf verwenden').toEqual([]);
  });
  it('die Erlaubt-Liste ist nicht größer als nötig', () => {
    for (const [rel, { n }] of Object.entries(ALLOWED)) {
      if (rel.endsWith('update.ts')) continue;
      const src = readFileSync(join(REPO, rel), 'utf8');
      const hits = src.split('\n').filter((l) => /contract\??\.clubId\s*[!=]==?/.test(l) || /\brosterOf\(/.test(l)).length;
      expect(hits, rel).toBe(n);
    }
  });
});
