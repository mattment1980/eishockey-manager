/** Z-4: Sportdirektor, Suchaufträge, Scouting-Schub, Meldungen, KI-Unschärfe */
import { describe, it, expect } from 'vitest';
import type { World } from '@ehm/schema';
import { WorldSchema } from '@ehm/schema';
import {
  addSearch, removeSearch, moveSearch, directorWeek, directorReports, openReports, markReportsSeen, openDecisions, matchesSearch,
  hireStaff, updateScouting, initScouting, addDays, aiPerceived, overall, DIRECTOR, directorOf, uncoveredNeeds, levelOfClub, marketPlayers, ageOn, knowledgeSd, offseasonPhase } from '@ehm/core';
import { advanceOffseason } from '@ehm/data';
import { human60, humanSeason, startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const raw = human60();
const me = raw.clubs[0].id;
// Ausgangslage: Manager-Verein mit Scouting, aber ohne Sportdirektor
const base: World = initScouting({ ...raw, staff: raw.staff.map((s) => (s.role === 'sportsDirector' && s.contract?.clubId === me ? { ...s, contract: null } : s)) }, me);
const withDirector = (w: World): World => {
  const d = w.staff.filter((s) => !s.contract && s.role === 'sportsDirector').sort((a, b) => b.ratings.scouting - a.ratings.scouting)[0];
  expect(d).toBeDefined();
  return hireStaff(w, me, d.id, 2).world;
};

describe('Z-4 Sportdirektor und Suchaufträge', () => {
  it('ohne Sportdirektor keine Suchaufträge; höchstens fünf; Priorität und Löschen', () => {
    expect(directorOf(base, me)).toBeNull();
    expect(addSearch(base, me, { positions: ['C'] }).error).toBeTruthy();
    let w = withDirector(base);
    for (let i = 0; i < DIRECTOR.MAX_SEARCHES; i++) w = addSearch(w, me, { positions: ['C'], ageMax: 30 + i }).world;
    expect(addSearch(w, me, {}).error).toBeTruthy();
    const ids = w.scouting[me].searches.map((s) => s.id);
    w = moveSearch(w, me, ids[1], -1);
    expect(w.scouting[me].searches[0].id).toBe(ids[1]);
    w = removeSearch(w, me, ids[0]);
    expect(w.scouting[me].searches.length).toBe(DIRECTOR.MAX_SEARCHES - 1);
    expect(WorldSchema.safeParse(w).success).toBe(true);
  });

  it('Suche gibt passende Kandidaten an die Scouts, Meldung sobald gut gescoutet, Haltepunkt', () => {
    let w = withDirector(base);
    w = addSearch(w, me, { positions: ['LD', 'RD'], ageMax: 32 }).world;
    const s = w.scouting[me].searches[0];
    w = directorWeek(w);
    const q = w.scouting[me].queue[s.id];
    expect(q.length).toBeGreaterThan(0);
    expect(q.length).toBeLessThanOrEqual(DIRECTOR.PER_SEARCH);
    for (const id of q) {
      const p = w.players.find((x) => x.id === id)!;
      expect(['LD', 'RD']).toContain(p.position);
      expect(ageOn(p.birthDate, w.date)).toBeLessThanOrEqual(32);
      expect(matchesSearch(w, me, s, p)).toBe(true);
      expect(marketPlayers(w, me).some((x) => x.id === id)).toBe(true);
    }
    // Kandidat fertig gescoutet → Meldung, Nachricht, offene Entscheidung
    const k = { ...w.scouting[me].knowledge, [q[0]]: 260 };
    w = { ...w, scouting: { ...w.scouting, [me]: { ...w.scouting[me], knowledge: k } } };
    w = directorReports(w, w.date);
    expect(openReports(w, me).map((r) => r.playerId)).toContain(q[0]);
    expect(w.market.news.some((n) => n.topic === 'director')).toBe(true);
    expect(openDecisions(w, me).some((d) => d.kind === 'director')).toBe(true);
    // gemeldet = nicht erneut in der Liste der Scouts
    w = directorWeek(w);
    expect(w.scouting[me].queue[s.id]).not.toContain(q[0]);
    w = markReportsSeen(w, me);
    expect(openReports(w, me).length).toBe(0);
  });

  it('Schub für die Scouts: mehr Kenntnis in derselben Zeit', () => {
    const later = (w: World) => updateScouting(w, addDays(w.scouting[me].lastUpdate, 14), []);
    const sum = (w: World) => Object.values(w.scouting[me].knowledge).reduce((a, b) => a + b, 0);
    const without = later(base), withD = later(withDirector(base));
    expect(sum(withD)).toBeGreaterThan(sum(without));
  });

  it('KI sieht fremde Spieler unscharf (bis ± Kenntnis-Streuung × 1,7, P-09 E16, dazu die Vorsicht, A-112), eigene genau; Sportdirektor verkleinert den Fehler', () => {
    const ai = base.clubs.find((c) => c.controller.type === 'ai' && c.leagueId === base.clubs[0].leagueId)!;
    const strip = (w: World) => ({ ...w, staff: w.staff.map((s) => (s.role === 'sportsDirector' && s.contract?.clubId === ai.id ? { ...s, contract: null } : s)) });
    const plain = strip(base);
    const others = base.players.filter((p) => p.contract && p.contract.clubId !== ai.id).slice(0, 300);
    const err = (w: World) => others.map((p) => Math.abs(aiPerceived(w, ai.id, p) / overall(p) - 1));
    const e0 = err(plain);
    expect(Math.max(...e0)).toBeLessThanOrEqual(knowledgeSd(plain, ai.id, 'player') * 1.7 * 1.5 + 1e-9);
    expect(Math.max(...e0)).toBeGreaterThan(0.05);
    const own = base.players.find((p) => p.contract?.clubId === ai.id)!;
    expect(aiPerceived(plain, ai.id, own)).toBe(overall(own));
    // mit (starkem) Sportdirektor kleinerer Fehler
    const sd = plain.staff.find((s) => !s.contract && s.role === 'sportsDirector')!;
    const withSd = { ...plain, staff: plain.staff.map((s) => (s.id === sd.id ? { ...s, contract: { ...(base.staff.find((x) => x.contract)!.contract!), clubId: ai.id } , ratings: { ...s.ratings, scouting: 180 } } : s)) };
    const avg = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
    expect(avg(err(withSd))).toBeLessThan(avg(e0) * 0.6);
  });

  it('KI-Vereine: in der 1. Liga alle mit Sportdirektor', () => {
    const w = startWorld(2031);
    const l1 = w.clubs.filter((c) => c.controller.type === 'ai' && c.matchplan && levelOfClub(w, c.id) === 1);
    expect(l1.length).toBeGreaterThan(5);
    for (const c of l1) expect(directorOf(w, c.id)).not.toBeNull();
  });

  it('Hinweis: offene Stellen ohne Suchauftrag', () => {
    let w = withDirector(base);
    // Kader künstlich ausdünnen: alle Torhüter laufen aus
    w = { ...w, players: w.players.map((p) => (p.contract?.clubId === me && p.position === 'G' ? { ...p, contract: { ...p.contract!, untilSeason: w.season }, nextContract: null } : p)) };
    expect(uncoveredNeeds(w, me, w.season + 1).some((n) => n.group === 'G')).toBe(true);
    w = addSearch(w, me, { positions: ['G'] }).world;
    expect(uncoveredNeeds(w, me, w.season + 1).some((n) => n.group === 'G')).toBe(false);
  });

  langsam('Scouts und Sportdirektor arbeiten auch im Sommer (montags)', () => {
    const hs = humanSeason();
    const id = hs.clubs[0].id;
    let w = initScouting(hs, id);
    const start = w.scouting[id].lastUpdate;
    const k0 = Object.values(w.scouting[id].knowledge).reduce((a, b) => a + b, 0);
    for (let i = 0; i < 3 && offseasonPhase(w) !== null; i++) w = advanceOffseason(w);
    expect(w.scouting[id].lastUpdate > start).toBe(true);
    expect(Object.values(w.scouting[id].knowledge).reduce((a, b) => a + b, 0)).toBeGreaterThan(k0);
  });
});
