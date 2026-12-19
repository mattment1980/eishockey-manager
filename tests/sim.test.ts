/** Tests: Simulationsumgebung, Lieferung 1 – strenges Überschreiben von Stellschrauben, Statistik über Welten, Zielwerte */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { CONFIG } from '@ehm/core';

const { PLAN, MORALE } = CONFIG;
import { LAB } from '@ehm/data';
import { checkOverrides, configHash, fnv, interval, paired, tQuantile, TARGETS } from '@ehm/sim';

describe('Stellschrauben überschreiben (streng)', () => {
  it('Tippfehler im letzten Pfadteil wird abgelehnt und legt nichts an', () => {
    expect(() => LAB.applyParams({ 'C.K_SHOTT': 0.05 })).toThrow(/Unbekannte Stellschraube/);
    expect('K_SHOTT' in (CONFIG.C as object)).toBe(false);
    expect(() => LAB.applyParams({ 'C': 1 })).toThrow();
    expect(() => LAB.applyParams({ 'toString.x': 1 })).toThrow();
  });

  it('falsche Form wird abgelehnt: Typ, Listenlänge, Schlüssel', () => {
    expect(() => LAB.applyParams({ 'C.HOME_BASE': '0.05' })).toThrow(/erwartet number/);
    expect(() => LAB.applyParams({ 'C.HOME_BASE': NaN })).toThrow(/gültige Zahl/);
    expect(() => LAB.applyParams({ 'PROMOTION.PHASE': [0.3] })).toThrow(/Liste mit 2/);
    expect(() => LAB.applyParams({ 'PLAN.GOAL_PLACE': { title: 1 } })).toThrow(/Schlüssel/);
  });

  it('bei einem Fehler bleibt alles unverändert (erst prüfen, dann setzen)', () => {
    const k = LAB.readParam('C.HOME_BASE');
    expect(() => LAB.applyParams({ 'C.HOME_BASE': 0.123, 'C.GIBT_ES_NICHT': 1 })).toThrow();
    expect(LAB.readParam('C.HOME_BASE')).toBe(k);
  });

  it('Objekte und Listen werden an Ort und Stelle geändert (wirkt auch über gehaltene Verweise) und sauber zurückgesetzt', () => {
    const goal = PLAN.GOAL_PLACE, toi = MORALE.EXPECTED_TOI;
    const before = JSON.stringify([goal, toi]);
    const undo = LAB.applyParams({ 'PLAN.GOAL_PLACE': { ...goal, title: 1 }, 'MORALE.EXPECTED_TOI': { ...toi, star: 19 } });
    expect(PLAN.GOAL_PLACE).toBe(goal);
    expect(goal.title).toBe(1);
    expect(toi.star).toBe(19);
    undo();
    expect(JSON.stringify([goal, toi])).toBe(before);
  });

  it('die Config-Prüfsumme ändert sich mit einem Override und kehrt zurück', () => {
    const h = configHash();
    const undo = LAB.applyParams({ 'UTILITY.ROLE_REALITY': 0.5 });
    expect(configHash()).not.toBe(h);
    undo();
    expect(configHash()).toBe(h);
    expect(fnv('abc')).toBe('1a47e90b');
  });

  it('checkOverrides prüft, ohne etwas zu ändern', () => {
    const h = configHash();
    checkOverrides({ 'C.HOME_BASE': 0.05 });
    expect(configHash()).toBe(h);
    expect(() => checkOverrides({ 'C.HOME_BASE': [1] })).toThrow();
  });

  it('core kopiert keine Config-Werte auf Modulebene (sonst wirkt ein Override dort nicht)', () => {
    const root = new URL('../packages/core/src/', import.meta.url).pathname;
    const names = Object.keys(CONFIG);
    const hits: string[] = [];
    const walk = (d: string) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f);
        if (statSync(p).isDirectory()) { if (f !== 'config') walk(p); continue; }
        if (!p.endsWith('.ts')) continue;
        readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
          const m = line.match(/^(?:export )?const \{[^}]+\} = ([A-Z_][A-Z_0-9]*);/);
          if (m && names.includes(m[1])) hits.push(`${p.replace(root, '')}:${i + 1}`);
        });
      }
    };
    walk(root);
    expect(hits).toEqual([]);
  });
});

describe('Statistik über Welten', () => {
  it('t-Quantile: wenige Welten machen das Intervall breit', () => {
    expect(tQuantile(2, 95)).toBeCloseTo(4.303, 3);
    expect(tQuantile(7, 95)).toBeCloseTo(2.365, 3);
    expect(tQuantile(7, 99)).toBeCloseTo(3.499, 3);
    expect(tQuantile(100, 95)).toBe(1.96);
  });

  it('gepaarter Vergleich erkennt einen kleinen, gleichgerichteten Unterschied, den der ungepaarte Blick übersieht', () => {
    const base = [10, 20, 30, 40, 50, 60, 70, 80];
    const variant = base.map((x, i) => x + 1 + (i % 2 ? 0.2 : -0.2));
    const p = paired(base, variant, 0.5, 95);
    expect(p.n).toBe(8);
    expect(p.diff).toBeCloseTo(1, 6);
    expect(p.up).toBe(8);
    expect(p.corr).toBeGreaterThan(0.99);
    expect(p.verdict).toBe('echt und relevant');
    expect(paired(base, variant, 5, 95).verdict).toBe('echt, aber klein');
  });

  it('Rauschen bleibt „nicht unterscheidbar“ und nennt, was sichtbar gewesen wäre', () => {
    const p = paired([1, 5, 3, 8], [4, 2, 6, 3], 0.5, 95);
    expect(p.verdict).toBe('nicht unterscheidbar');
    expect(p.detectable).toBeGreaterThan(Math.abs(p.diff));
    expect(p.lo).toBeLessThan(0);
    expect(p.hi).toBeGreaterThan(0);
  });

  it('99 % ist strenger als 95 %; Sonderfälle', () => {
    const b = [1, 2, 3, 4], v = [1.5, 2.9, 3.4, 5.0];
    expect(paired(b, v, 0.1, 95).verdict).toBe('echt und relevant');
    expect(paired(b, v, 0.1, 99).verdict).toBe('nicht unterscheidbar');
    expect(paired([1, 2], [1, 2], 0.1).verdict).toBe('gleich');
    expect(paired([NaN], [NaN], 0.1).verdict).toBe('keine Daten');
    expect(paired([1], [2], 0.1).verdict).toBe('nicht unterscheidbar');
    const iv = interval([10, 12, 14]);
    expect(iv.mean).toBe(12);
    expect(iv.hi - iv.mean).toBeCloseTo((4.303 * 2) / Math.sqrt(3), 3);
  });
});

describe('Zielwerte', () => {
  it('eine Quelle, eindeutige Schlüssel und Bezeichnungen, gültige Bereiche', () => {
    expect(TARGETS).toBe(LAB.T);
    expect(new Set(TARGETS.map((t) => t.key)).size).toBe(TARGETS.length);
    expect(new Set(TARGETS.map((t) => t.label)).size).toBe(TARGETS.length);
    for (const t of TARGETS) {
      expect(t.lo, t.key).toBeLessThanOrEqual(t.hi);
      for (const [lo, hi] of Object.values(t.byLv ?? {})) expect(lo, t.key).toBeLessThanOrEqual(hi);
      if (t.mde !== undefined) expect(t.mde, t.key).toBeGreaterThan(0);
    }
  });

  it('Jahresüberschuss ist Zielkennzahl mit etwa 2 % im Mittel; klare Siege und Ein-Tor-Spiele sind erfasst', () => {
    const r = TARGETS.find((t) => t.key === 'result')!;
    expect([r.lo, r.hi]).toEqual([1, 3]);
    expect(TARGETS.some((t) => t.key === 'big')).toBe(true);
    expect(TARGETS.some((t) => t.key === 'one')).toBe(true);
    expect(TARGETS.find((t) => t.key === 'loss')!.hi).toBe(50);
  });
});

describe('Dashboard (HTML-Bericht)', () => {
  it('liest Zielbereiche aus dem Zieltext', async () => {
    const { parseZiel } = await import('../scripts/simlab-html.ts');
    expect(parseZiel('1 bis 3')).toEqual([1, 3]);
    expect(parseZiel('5.6 bis 6')).toEqual([5.6, 6]);
    expect(parseZiel('höchstens 8')).toEqual([0, 8]);
    expect(parseZiel('mind. 4')).toEqual([4, Infinity]);
    expect(parseZiel('–')).toBeNull();
  });

  it('wandelt Bericht und Diagrammzeilen in HTML ohne fremde Quellen', async () => {
    const { chart, mdToHtml } = await import('../scripts/simlab-html.ts');
    const html = mdToHtml([
      '# Titel <b>', '', '- Punkt mit `code` und **fett**', '',
      chart({ type: 'lines', title: 'Verlauf', x: ['1', '2', '3'], series: [{ name: 'a', values: [1, 2, null] }, { name: 'b', values: [3, 2, 1] }] }),
      chart({ type: 'bars', title: 'Abweichung', unit: '%', rows: [{ label: 'x', value: -1.5, lo: -2, hi: -1 }, { label: 'y', value: 2 }] }),
      chart({ type: 'spans', title: 'Tornado', rows: [{ label: 'p', a: -1, b: 2, aLabel: '0', bLabel: '1' }] }),
      chart({ type: 'targets', title: 'Ziele', rows: [{ label: 'Tore · Liga 1', value: 6.1, lo: 5.9, hi: 6.3, ziel: '5.6 bis 6', ampel: 'gelb' }] }),
      '| Kennzahl | Wert | Ampel |', '|---|---|---|', '| **Tore** | 6,1 | gelb |', '| Heim | 57,0 % | grün |',
    ]);
    expect(html).toContain('<h1>Titel &lt;b&gt;</h1>');
    expect(html).toContain('<code>code</code>');
    expect(html.match(/<svg /g)?.length).toBe(4);
    expect(html.match(/<figure class="viz">/g)?.length).toBe(4);
    expect(html).toContain('class="st st-warn"');
    expect(html).toContain('class="st st-ok"');
    expect(html).toContain('<td class="n">6,1</td>');
    expect(html).toContain('class="legend"'); // zwei Reihen → Legende
    expect(html).not.toMatch(/https?:\/\//); // keine fremden Quellen
    expect(html).not.toContain('<!--chart');
  });
});

describe('Standbilder: Zuschauer der Vorsaison (A-45a)', () => {
  it('attendanceOf fasst die Heimspiele je Verein zusammen, solange sie noch nicht geleert sind', async () => {
    const { aiSeason } = await import('./fixtures.ts');
    const w = aiSeason();
    const att = LAB.attendanceOf(w);
    const withGames = w.clubs.filter((c) => c.stadium.games.length);
    expect(withGames.length).toBeGreaterThan(0);
    expect(Object.keys(att).length).toBe(withGames.length);
    for (const c of withGames) {
      const a = att[c.id];
      expect(a.games).toBe(c.stadium.games.length);
      expect(Math.abs(a.avg - (a.standing + a.seated + a.business))).toBeLessThanOrEqual(2);
      expect(a.fill).toBeGreaterThan(0);
    }
  });
});

describe('Statistik-Bericht (T-14 D1)', () => {
  it('zählt Hauptrundenspiele, rechnet Kennzahlen und hält die Summenregeln', async () => {
    const { playDay, levelOfClub } = await import('@ehm/core');
    const { startWorld } = await import('./fixtures.ts');
    let w = startWorld(41);
    const sc = LAB.statCollector([1, 2, 3]);
    for (let d = 0, played = 0; d < 60 && played < 3; d++) {
      const byId = new Map(w.players.map((p) => [p.id, p]));
      const r = playDay(w, {});
      const fx = w.competitions.flatMap((c) => c.fixtures);
      for (const [fid, res] of Object.entries(r.results)) {
        const f = fx.find((x) => x.id === fid)!;
        sc.game(w, byId, f, levelOfClub(w, f.home), res);
      }
      if (Object.keys(r.results).length) played++;
      w = r.world;
    }
    const s = sc.end(1);
    expect(s.checks.games).toBeGreaterThan(0);
    for (const k of ['shots', 'blocks', 'periods', 'goalie', 'assists']) expect(s.checks[k], k).toBe(0);
    expect(s.st.stAtt).toBeGreaterThan(s.st.stSog);
    expect(s.st.stApg).toBeGreaterThan(1);
    expect(s.st.stApg).toBeLessThan(2);
    expect(s.info.goalsP1 + s.info.goalsP2 + s.info.goalsP3 + s.info.goalsOT).toBeCloseTo(100, 5);
  });
});
