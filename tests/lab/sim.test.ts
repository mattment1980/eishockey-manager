/** Tests: Simulationsumgebung, Lieferung 1 – strenges Überschreiben von Stellschrauben, Statistik über Welten, Zielwerte */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { CONFIG } from '@ehm/core';

const { PLAN, MORALE } = CONFIG;
import { LAB } from '@ehm/data';
import { regularTable, levelOfClub, reviewLicences, seasonReview } from '@ehm/core';
import { aiSeason, startWorld } from '../fixtures.ts';
import { checkOverrides, configHash, fnv, interval, paired, tQuantile, TARGETS } from '@ehm/sim';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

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
    const root = new URL('../../packages/core/src/', import.meta.url).pathname;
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

  it('klare Siege und Ein-Tor-Spiele sind erfasst', () => {
    expect(TARGETS.some((t) => t.key === 'big')).toBe(true);
    expect(TARGETS.some((t) => t.key === 'one')).toBe(true);
  });

  it('Messfühler: abgewiesene Fans ab 5 % der Plätze, Alter in Bruchteilen, Unterhalt des Geländes gegen den Gehaltsrahmen (A-140)', () => {
    const w = startWorld(2026), c = w.clubs.find((x) => x.matchplan)!, at = (share: number) => ({ turnedAway: share * c.arena.capacity }) as (typeof c.stadium.games)[number];
    expect(LAB.turnedAway([{ ...c, stadium: { ...c.stadium, games: [at(0), at(0.04), at(0.06), at(0.5)] } }])).toEqual([4, 2]);
    const p = w.players.find((x) => x.contract?.clubId === c.id)!, one = { ...w, date: '2026-09-01', players: [{ ...p, birthDate: '2000-03-01' }] };
    expect(LAB.meanAge(one, [c])).toBeCloseTo(26.5, 1);
    expect(LAB.groundsStats([c]).upkeepShare).toBeGreaterThanOrEqual(0);
  });

  it('jede überwachte Mechanik hat zwei bis vier Größen, jede Größe eine bekannte Mechanik; nur sie bekommen eine Ampel (A-138)', () => {
    const mechs = LAB.MECHANIKEN.flatMap((b) => b.mechs), of = (m: string) => TARGETS.filter((t) => t.mech === m).length;
    expect(new Set(mechs).size).toBe(mechs.length);
    for (const m of mechs) { expect(of(m), m).toBeGreaterThanOrEqual(2); expect(of(m), m).toBeLessThanOrEqual(4); }
    for (const t of TARGETS) if (t.mech && t.mech !== LAB.REGEL) expect(mechs, t.key).toContain(t.mech);
    const none = LAB.stufe1([]).ziele.slice(1);
    for (const r of none) if (!r[10]) expect(['Info', 'keine Daten'], String(r[1])).toContain(r[6]);
  });
});

describe('Dashboard (HTML-Bericht)', () => {
  it('liest Zielbereiche aus dem Zieltext', async () => {
    const { parseZiel } = await import('../../scripts/simlab-html.ts');
    expect(parseZiel('1 bis 3')).toEqual([1, 3]);
    expect(parseZiel('5.6 bis 6')).toEqual([5.6, 6]);
    expect(parseZiel('höchstens 8')).toEqual([0, 8]);
    expect(parseZiel('mind. 4')).toEqual([4, Infinity]);
    expect(parseZiel('–')).toBeNull();
  });

  it('wandelt Bericht und Diagrammzeilen in HTML ohne fremde Quellen', async () => {
    const { chart, mdToHtml } = await import('../../scripts/simlab-html.ts');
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
    const { aiSeason } = await import('../fixtures.ts');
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
  langsam('zählt Hauptrundenspiele, rechnet Kennzahlen und hält die Summenregeln', async () => {
    const { playDay, levelOfClub } = await import('@ehm/core');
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

describe('T-14 Schicht 4: Messfühler Saison und Liga', () => {
  it('liest Tabelle, Serien, Schlusslicht und Meister aus der gespielten Saison', () => {
    const w = aiSeason();
    const comp = w.competitions[0];
    const lv = levelOfClub(w, comp.champion!);
    const { league, clubs } = LAB.leagueCollector().end(w, lv);
    const table = regularTable(w, comp.leagueId);
    expect(league.groups).toHaveLength(1);
    expect(league.groups[0].last).toBe(table.at(-1)!.clubId);
    expect(league.groups[0].bottom).toBeCloseTo(table.at(-1)!.pts / table.at(-1)!.gp, 6);
    // jede entschiedene Serie genau einmal, der schlechter Platzierte steht hinten
    expect(league.series).toHaveLength(comp.series.filter((s) => s.winner).length);
    expect(league.series.every(([, h, l]) => h < l)).toBe(true);
    expect(league.series.filter(([st, , , u]) => st === 'playoffs' && u).length).toBe(comp.series.filter((s) => s.stage === 'playoffs' && s.winner === s.low).length);
    expect(clubs.get(comp.champion!)!.post).toBe(3);
    expect([...clubs.values()].filter((c) => c.post >= 2)).toHaveLength(2);
    expect(league.champFirst).toBe(table[0].clubId === comp.champion);
    // Niederlagenserie unabhängig nachgezählt
    const longest = Math.max(...table.map(({ clubId }) => {
      let n = 0, best = 0;
      for (const f of comp.fixtures.filter((x) => x.stage === 'regular' && x.result && (x.home === clubId || x.away === clubId)).sort((a, b) => a.day - b.day)) {
        const i = f.home === clubId ? 0 : 1;
        n = f.result!.score[i] < f.result!.score[1 - i] ? n + 1 : 0; best = Math.max(best, n);
      }
      return best;
    }));
    expect(league.groups[0].streak).toBe(longest);
  });

  /** Kleiner Lauf: je Saison zwei Staffeln in Liga 3, je ein Aufsteiger und Absteiger, Saison 1 mit Ausreißern */
  const run = (seasons: number, seed = 1) => {
    const lg = (lv: number, i: number): LAB.LeagueLg => ({
      groups: (lv === 3 ? ['N', 'S'] : ['X']).map((id) => ({ id, top: 2, bottom: i === 0 ? 0.1 : id === 'S' ? 0.6 : 1, first: `${id}1`, last: `${id}9`, streak: i === 0 ? 40 : 10, streakClub: `${id}9` })),
      series: [['playoffs', 1, 8, i % 2 ? 1 : 0], ['prePlayoffs', 7, 10, 1]], champFirst: true, champUp: lv === 1 ? null : i !== 1, noneUp: false, denied: i === 1 && lv === 2 ? ['balance'] : [], venueFine: 1,
    });
    const club = (id: string, lv: number, extra = {}) => ({ id, lv, rank: 1, of: 14, ppg: 1, strength: id.startsWith('w') ? 9 : 12, champion: false, lid: `L${lv}`, place: 1, post: 0, goalOk: true, ...extra });
    const data = Array.from({ length: seasons }, (_, i) => ({
      season: 2026 + i, events: [], restructuring: 0, moves: [], faStart: { ge11: 0, ge9: 0 }, priceIndex: {},
      leagues: [1, 2, 3].map((lv) => ({ lv, games: 1, goals: 6, pairs: [[1, 1]], teams: 14, champions: [`m${i % 4}`], favN: 10, favW: i === 0 ? 0 : 8, favOt: 2, strengthAvg: 12, ppgTop: 2, ppgBottom: 1, income: 1, expense: 1, liga: lg(lv, i) })),
      // Neuling n<i> kommt jede Saison ab der zweiten in Liga 3 dazu
      clubs: [club('a', 1), club('b', 1), club('w', 1), club('c', 2), club('d', 3), ...(i ? [club(`n${i}`, 3, { ppg: 0.5 })] : [])],
      levelAfter: { a: 1, b: 1, w: 1, c: 2, d: 3 },
    }));
    return { mode: 'basis', seed, seasons, strategies: {}, names: {}, data } as unknown as LAB.Run;
  };
  const value = (runs: LAB.Run[], key: string, lv: number) => LAB.stufe1(runs).ziele.find((r) => r[1] === LAB.T.find((t) => t.key === key)!.label && r[3] === `Liga ${lv}`)?.[4];

  it('Saison 1 zählt nicht, Liga 3 je Staffel; Startwelt nur aus Saison 1', () => {
    const r = [run(3)];
    expect(value(r, 'top4', 1)).toBe(80);
    expect(value(r, 'ppgSpread', 1)).toBe(1);
    expect(value(r, 'ppgSpread', 3)).toBeCloseTo(1.2, 6);
    expect(value(r, 'lgLast', 3)).toBe(50);
    expect(value(r, 'lgStreakOut', 1)).toBe(0);
    expect(value(r, 'lgStartGap', 1)).toBeCloseTo(2, 6);
    expect(value(r, 'lgSeries', 1)).toBe(50);
    expect(value(r, 'lgNoUp', 2)).toBe(50);
    expect(value(r, 'lgNew', 3)).toBe(0.5);
  });

  it('Aufsteiger hält die Klasse auch, wenn er gleich weiter aufsteigt; wer absteigt, nicht', () => {
    const r = run(3), at = (id: string, lvs: number[]) => r.data.forEach((s, i) => { s.clubs.push({ ...s.clubs[0], id, lv: lvs[i] }); s.levelAfter[id] = lvs[i + 1]; });
    // u steigt nach dem Aufstieg weiter auf, v wieder ab, x bleibt: zwei von drei
    at('u', [3, 2, 1, 1]); at('v', [3, 2, 3, 3]); at('x', [3, 2, 2, 2]);
    expect(value([r], 'promoSurvive', 2)).toBeCloseTo(200 / 3, 6);
  });

  it('derselbe Letzte erst ab vier Welten', () => {
    expect(value([run(2)], 'lgStartLast', 1)).toBeNull();
    expect(value([1, 2, 3, 4].map((s) => run(2, s)), 'lgStartLast', 1)).toBe(100);
  });

  it('Bericht nennt Lizenzgründe und Wechsel gegen das Format', () => {
    const md = LAB.leagueReport([{ key: 'x', runs: [run(3)] }])!.md;
    expect(md).toContain('Kontostand 1');
    expect(md).toMatch(/3 Abweichungen in 3 Sommern/);
    expect(LAB.leagueReport([{ key: 'x', runs: [{ ...run(1), data: [] }] }])).toBeNull();
  });
});

describe('T-14 Schicht 4: Regeln (E4.11, E4.16)', () => {
  it('Achtelfinale zählt wie die erste Playoff-Runde der anderen Ligen', () => {
    const w = aiSeason();
    const comp = w.competitions[0];
    // Runden umbenannt wie in Liga 3: Achtelfinale → Viertelfinale → Halbfinale
    const NAMES: Record<string, string> = { Viertelfinale: 'Achtelfinale', Halbfinale: 'Viertelfinale', Finale: 'Halbfinale' };
    const old = seasonReview(w, comp.champion!);
    const loser = comp.series.find((s) => s.roundName === 'Viertelfinale')!;
    const id = loser.winner === loser.high ? loser.low : loser.high;
    const l3 = { ...w, competitions: [{ ...comp, series: comp.series.map((s) => ({ ...s, roundName: NAMES[s.roundName] ?? s.roundName })) }] };
    const grade = () => seasonReview({ ...l3, clubs: l3.clubs.map((c) => (c.id === id ? { ...c, seasonGoal: 'quarterfinal' as const } : c)) }, id).grades.sport;
    expect(grade()).toBe(0);
    // in den anderen Ligen ändert die Regel nichts, ohne sie zählt das Achtelfinale nicht
    const undo = LAB.applyParams({ 'LEAGUE_T14.ROUND_LEVEL': false });
    try {
      expect(grade()).toBeLessThan(0);
      expect(seasonReview(w, comp.champion!).grades).toEqual(old.grades);
    } finally { undo(); }
  });

  it('Saisonbilanz: knapp verfehlt kostet weniger als deutlich verfehlt, ein Abstieg immer voll (E4.25)', () => {
    const w = aiSeason(), comp = w.competitions[0];
    const lost = (round: string) => { const s = comp.series.find((x) => x.roundName === round)!; return s.winner === s.high ? s.low : s.high; };
    const cost = (id: string, goal: 'title' | 'semifinal' | 'quarterfinal' | 'survival', from: typeof goal) => {
      const at = (g: typeof goal) => { const r = seasonReview({ ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, seasonGoal: g, boardConfidence: 60 } : c)) }, id); return r.confidenceAfter; };
      return at(from) - at(goal);
    };
    // Aus im Viertelfinale: Ziel Viertelfinale erreicht (0), Halbfinale knapp (−3), Finale deutlich verfehlt (−7)
    expect(cost(lost('Viertelfinale'), 'semifinal', 'quarterfinal')).toBe(3);
    expect(cost(lost('Viertelfinale'), 'title', 'quarterfinal')).toBe(7);
    // Abstieg: der kleine Abzug greift nicht
    const after = () => seasonReview({ ...w, clubs: w.clubs.map((c) => (c.id === comp.down[0] ? { ...c, seasonGoal: 'survival' as const, boardConfidence: 60 } : c)) }, comp.down[0]).confidenceAfter;
    const full = after(), undo = LAB.applyParams({ 'BOARD.NEAR_MISS': 0 });
    try { expect(after()).toBe(full); } finally { undo(); }
  });

  it('Saisonziele nach Kaderrang: 2 Titel, 3 Halbfinale, 3 Viertelfinale, 3 Pre-Playoffs, Rest Klassenerhalt (E4.21)', () => {
    const goals = aiSeason().clubs.map((c) => c.seasonGoal);
    expect(['title', 'semifinal', 'quarterfinal', 'prePlayoffs', 'survival'].map((g) => goals.filter((x) => x === g).length)).toEqual([2, 3, 3, 3, goals.length - 11]);
  });

  it('Nachrücker: Meister, zweiter Finalist, dann Punkte; der erste mit Lizenz steigt auf, der Absteiger nie', () => {
    const w0 = aiSeason();
    const comp = w0.competitions[0];
    const upper = { ...w0.leagues.find((l) => l.id === comp.leagueId)!, id: 'de-oben', level: 1, region: null };
    const lower = { ...w0.leagues.find((l) => l.id === comp.leagueId)!, level: 2 };
    const fin = comp.series.filter((s) => s.stage === 'playoffs').sort((a, b) => b.roundNo - a.roundNo)[0];
    const second = fin.winner === fin.high ? fin.low : fin.high;
    const table = regularTable(w0, comp.leagueId).map((r) => r.clubId);
    const rich = (ok: string[]) => ({ ...w0, leagues: [upper, lower], competitions: [{ ...comp, promoted: null, licenceDenied: [] }],
      clubs: w0.clubs.map((c) => ({ ...c, venue: { ...c.venue, blocks: [] }, finances: { ...c.finances, history: [], balance: ok.includes(c.id) ? 1e9 : -1e9 } })) });
    const up = (ok: string[]) => { const c = reviewLicences(rich(ok)).competitions[0]; return [c.promoted, c.licenceDenied] as const; };
    expect(up(table)[0]).toBe(comp.champion);
    expect(up([second, table.find((id) => id !== comp.champion && id !== second)!])[0]).toBe(second);
    const third = table.find((id) => id !== comp.champion && id !== second)!;
    const [promoted, denied] = up([third, table.filter((id) => ![comp.champion, second, third].includes(id))[3]]);
    expect(promoted).toBe(third);
    expect(denied).toEqual([comp.champion, second]);
    expect(up(comp.down.length ? comp.down : [])[0]).toBe('');
  });
});
