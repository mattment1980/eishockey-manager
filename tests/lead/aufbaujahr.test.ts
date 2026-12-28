/** Tests: B-13 Eskalationsstufe – Aufbaujahr (Plan unter der Untergrenze, ändert E41) und Hochrechnung nach dem Ausscheiden (B1) */
import { postseasonOver, postseasonReached } from '@ehm/core';
import { describe, it, expect } from 'vitest';
import type { Competition, Series, World } from '@ehm/schema';
import * as core from '@ehm/core';
import { world } from '../helpers.ts';

const ai = world.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.lead)!;
const withLead = (w: World, patch: Partial<NonNullable<typeof ai.lead>>, balance = 1_000_000): { w: World; club: typeof ai } => {
  const club = { ...ai, finances: { ...ai.finances, balance }, lead: { ...ai.lead!, lower: 500_000, floor: 0, seasonRisk: 0, path: null, stage: 0, requests: 0, planEnd: 600_000, ...patch } };
  return { club, w: { ...w, clubs: w.clubs.map((c) => (c.id === ai.id ? club : c)) } };
};

describe('B-13 A2: Aufbaujahr', () => {
  it('Plan erreicht die Untergrenze: Hochrechnung darüber → Stufe 0', () => {
    const { w, club } = withLead(world, { planEnd: 600_000 });
    expect(core.stageOf(w, club, 700_000)).toBe(0);
  });
  it('Plan unter der Untergrenze (Polster in Raten): Stufe 1, auch wenn die Hochrechnung darüber liegt', () => {
    const { w, club } = withLead(world, { planEnd: 300_000 });
    expect(core.stageOf(w, club, 700_000)).toBe(1);
  });
  it('Schulden auf dem Tilgungspfad: Stufe 1 (ändert E41), auch wenn die Hochrechnung den Pfad hält', () => {
    const { w, club } = withLead(world, { planEnd: -200_000, path: -200_000, floor: -500_000 }, -300_000);
    expect(core.stageOf(w, club, -150_000)).toBe(1);
  });
  it('Anträge senken den Plan, machen aber kein Aufbaujahr', () => {
    const { w, club } = withLead(world, { planEnd: 450_000, requests: 150_000 });
    expect(core.stageOf(w, club, 700_000)).toBe(0);
  });
  it('Rundung des Etats (Plan knapp unter der Untergrenze) zählt nicht als Aufbaujahr', () => {
    const { w, club } = withLead(world, { planEnd: 495_000 });
    expect(core.stageOf(w, club, 700_000)).toBe(0);
  });
});

describe('B-13 B1: nach der Hauptrunde', () => {
  const comp0 = core.compOf(world, ai.id)!;
  const others = (comp0.groups.length ? comp0.groups : [comp0.leagueId]);
  const table = world.clubs.filter((c) => c.matchplan && others.includes(c.leagueId)).map((c) => c.id);
  const fmt = world.leagues.find((l) => l.id === ai.leagueId)!.format;
  const s = (id: string, stage: Series['stage'], roundNo: number, high: string, low: string, winner: string | null, roundName = 'Viertelfinale'): Series =>
    ({ id, stage, roundName, roundNo, bestOf: 7, high, low, winsHigh: 0, winsLow: 0, winner });
  const put = (clubIdAt: number, patch: Partial<Competition>): World => {
    const order = table.filter((x) => x !== ai.id);
    order.splice(clubIdAt - 1, 0, ai.id);
    const comp = { ...comp0, finalStandings: order, groupStandings: comp0.groups.length ? Object.fromEntries(comp0.groups.map((g) => [g, order])) : null, ...patch };
    return { ...world, competitions: world.competitions.map((c) => (c === comp0 ? comp : c)) };
  };

  it('Hauptrunde läuft: nichts entschieden', () => {
    expect(postseasonOver(world, ai.id)).toBe(false);
  });
  it('Playoffs verpasst (nicht gesetzt, keine Serie): vorbei', () => {
    expect(postseasonOver(put(table.length, { series: [] }), ai.id)).toBe(true);
  });
  it('in offener Serie: nicht vorbei; ausgeschieden: vorbei; erste Playoff-Runde erreicht zählt für die Prämie (A-59)', () => {
    const [a, b, c] = table.filter((x) => x !== ai.id);
    expect(postseasonOver(put(1, { series: [s('x', 'playoffs', 2, ai.id, a, null)] }), ai.id)).toBe(false);
    const out = put(1, { series: [s('x', 'playoffs', 2, ai.id, a, a), s('y', 'playoffs', 2, b, c, null)] });
    expect(postseasonOver(out, ai.id)).toBe(true);
    // Pre-Playoffs allein zählen nicht
    expect(postseasonReached(put(8, { series: [s('z', 'prePlayoffs', 1, ai.id, a, a)] }), ai.id).playoffs).toBe(false);
    expect(postseasonReached(out, ai.id)).toEqual({ playoffs: true, final: false, champion: false });
  });
  it('direkt gesetzt, Pre-Playoffs laufen noch: nicht vorbei', () => {
    if (!fmt.prePlayoffs) return;
    const [a, b] = table.filter((x) => x !== ai.id);
    expect(postseasonOver(put(fmt.directPlayoffs[0], { series: [s('p', 'prePlayoffs', 1, a, b, null, 'Pre-Playoffs')] }), ai.id)).toBe(false);
  });
  it('Hochrechnung: nach dem Ausscheiden keine Playoff-Heimspiele mehr', () => {
    const [a] = table.filter((x) => x !== ai.id);
    const out = put(1, { series: [s('x', 'playoffs', 2, ai.id, a, a)] });
    const rest = core.seasonCalc(out, ai.id, { ...core.defaultAssumptions(ai), playoffs: 'final' }, 'rest');
    expect(rest.lines.playoffs ?? 0).toBe(0);
    const open = put(1, { series: [s('x', 'playoffs', 2, ai.id, a, null)] });
    const rest2 = core.seasonCalc(open, ai.id, { ...core.defaultAssumptions(ai), playoffs: 'final' }, 'rest');
    expect(rest2.lines.playoffs ?? 0).toBeGreaterThan(0);
  });
});
