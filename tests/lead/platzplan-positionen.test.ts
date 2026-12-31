/** B-66: Platzplan, Marktangebot und Auffüllen nach Position. Sollwerte von Hand */
import { describe, expect, it } from 'vitest';
import type { PlanSlot, Player, Position, World } from '@ehm/schema';
import { CONFIG, assignSlots, contractSquadOf, emptySlots, fillFromU20, overall, planStrength, seatStrength, seatSupply, slotRating, thinnest, youthPlayers } from '@ehm/core';
import { ensureHumanYouth } from '@ehm/data';
import { startWorld } from '../fixtures.ts';

const w = startWorld(2026), club = w.clubs.find((c) => c.matchplan)!;
const model = w.players.find((p) => p.position === 'RW' && p.contract)!;
/** Spieler mit genau dieser Stärke auf seiner Position: alle Attribute gleich */
const man = (position: Position, q: number, id: string): Player => {
  const flat = Object.fromEntries(Object.keys(model.skater).map((k) => [k, q * 10])) as Player['skater'];
  return { ...model, id, position, skater: flat, retrain: null };
};
const squad = (o: Partial<Record<Position, number[]>>) => Object.entries(o).flatMap(([pos, qs]) => qs!.map((q, i) => ({ p: man(pos as Position, q, `${pos}${i}`), salary: 1000 })));
/** Sturmplätze mit den Stärken 13, 12, 11, 10 je Position, dazu zwei Ergänzungsplätze mit 9 */
const slots = (): PlanSlot[] => emptySlots(w, club, 11).filter((s) => s.line[0] === 'F').map((s) => ({ ...s, q: { F1: 13, F2: 12, F3: 11, F4: 10, FX: 9 }[s.line as 'F1'] }));
const at = (xs: PlanSlot[], id: string) => xs.find((s) => s.playerId === id)?.id;
const openPos = (xs: PlanSlot[]) => xs.filter((s) => !s.playerId).map((s) => s.pos).sort();

describe('Platzplan nach Position (B-66)', () => {
  it('5 Rechtsaußen, 3 Center: Der fünfte geht auf den Ergänzungsplatz, der Center-Platz bleibt offen', () => {
    const r = assignSlots(slots(), squad({ RW: [13, 12, 11, 10, 10], LW: [13, 12, 11, 10], C: [13, 12, 11] })).slots;
    expect(at(r, 'RW4')).toMatch(/^FX/);
    expect(openPos(r)).toEqual(['C', 'F']);
  });
  it('voller Kader mit 9 Rechtsaußen: fremde Position erst, wenn die Ergänzungsplätze voll sind; niemand bleibt ohne Platz', () => {
    const r = assignSlots(slots(), squad({ RW: [13, 12, 11, 10, 10, 10, 10, 10, 10], LW: [13, 12, 11, 10], C: [13] }));
    expect(r.extra).toBe(0);
    expect(r.slots.filter((s) => s.line === 'FX').every((s) => s.playerId?.startsWith('RW'))).toBe(true);
    expect(r.slots.filter((s) => s.pos === 'C' && s.playerId?.startsWith('RW'))).toHaveLength(3);
  });
  it('schwache Center blockieren keine Spitzenplätze, solange der Gruppe Spieler fehlen', () => {
    const r = assignSlots(slots(), squad({ C: [9, 9, 9, 9], RW: [13, 12, 11, 10], LW: [13, 12, 11, 10] })).slots;
    expect(r.filter((s) => s.pos === 'C' && !s.playerId).map((s) => s.line)).toEqual(['F1', 'F2']);
  });
  it('eine einzige Lücke gehört der Position, der jemand fehlt, nicht der stärksten Reihe', () => {
    const r = assignSlots(slots(), squad({ RW: [12, 12, 11, 10, 10], LW: [12, 12, 11, 10, 10], C: [13, 12, 11] })).slots;
    expect(openPos(r)).toEqual(['C']);
  });
  it('gezielt für den Center-Platz geholt: Der Außenstürmer behält ihn, der Platz gilt als besetzt', () => {
    const mates = squad({ RW: [13.9, 12, 11, 10], LW: [13, 12, 11, 10], C: [12, 11, 10] });
    expect(openPos(assignSlots(slots(), mates).slots)).toContain('C');
    const r = assignSlots(slots(), mates, { 'F1-C': 'RW0' }).slots;
    expect(at(r, 'RW0')).toBe('F1-C');
    expect(openPos(r)).not.toContain('C');
    // wer nicht mehr da ist, hält nichts frei
    expect(openPos(assignSlots(slots(), mates, { 'F1-C': 'weg' }).slots)).toContain('C');
  });
  it('Planstärke: Auf fremder Position zählt der Spieler mit Abzug, wie in der Aufstellung', () => {
    const p = man('RW', 12, 'x'), s = slots().find((x) => x.id === 'F1-C')!;
    expect(seatStrength(p, 'RW')).toBeCloseTo(12, 5);
    expect(seatStrength(p, 'C')).toBeCloseTo(12 * 0.92, 5);
    expect(seatStrength(p, 'C')).toBeCloseTo(slotRating(p, 'C') / 10, 9);
    expect(seatStrength(p, 'F')).toBeCloseTo(12, 5);
    const real = (pos: string) => planStrength([{ ...s, pos, playerId: 'x' }], (_, at) => seatStrength(p, at));
    expect(real('C') / real('RW')).toBeCloseTo(0.92, 5);
  });
  it('Schalter aus: Der fünfte Rechtsaußen besetzt den Center-Platz wie vorher', () => {
    CONFIG.SEATS.ON = false;
    try { expect(openPos(assignSlots(slots(), squad({ RW: [13, 12, 11, 10, 10], LW: [13, 12, 11, 10], C: [13, 12, 11] })).slots)).toEqual(['F', 'F']); } finally { CONFIG.SEATS.ON = true; }
  });
});

describe('Marktangebot und dünnste Position (B-66)', () => {
  it('Angebot je Platz: Außenstürmer zählen auf dem Center-Platz mit Abzug, stärkster dort zuerst', () => {
    const free = [man('RW', 14, 'a'), man('C', 12, 'b'), man('C', 13.5, 'c')].map((p) => ({ ...p, contract: null, nextContract: null, youth: null })) as Player[];
    const x: World = { ...w, players: [...w.players.filter((p) => p.contract), ...free] };
    const list = seatSupply(x, w.season).lists.C.filter((e) => ['a', 'b', 'c'].includes(e.id));
    expect(list.map((e) => e.id)).toEqual(['c', 'a', 'b']);
    expect(list[1].q).toBeCloseTo(14 * 0.92, 5);
  });
  it('dünnste Position, bei Gleichstand alle', () => {
    const ps = squad({ C: [1, 1], LW: [1], RW: [1] }).map((x) => x.p);
    expect(thinnest('F', ps)).toEqual(['LW', 'RW']);
    expect(thinnest('D', ps)).toEqual(['LD', 'RD']);
  });
});

describe('Lücke am 1. August beim Manager (B-66)', () => {
  const human = ensureHumanYouth({ ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, controller: { type: 'human' as const, name: 'Test' } } : c)) } as World, club.id);
  /** Kader mit nur zwei Centern: Center ist die dünnste Position */
  const thin: World = { ...human, players: (() => { let n = 0; return human.players.filter((p) => !(p.contract?.clubId === club.id && p.position === 'C' && ++n > 2)); })() };
  const u20 = (x: World, pos: string) => youthPlayers(x, club.id, 'u20').filter((p) => p.position === pos).sort((a, b) => overall(b) - overall(a));
  it('der beste echte U20-Spieler der dünnsten Position bekommt den Vertrag und verlässt die U20', () => {
    const best = u20(thin, 'C')[0], r = fillFromU20(thin, club.id, 'F', w.season + 1)!;
    expect(best).toBeDefined();
    expect(r.p.id).toBe(best.id);
    expect(r.p.lastName).toBe(best.lastName);
    expect(r.p.youth).toBeNull();
    expect(r.p.contract).toMatchObject({ clubId: club.id, fromSeason: w.season + 1, untilSeason: w.season + CONFIG.YOUTH_FILL.YEARS });
    expect(r.world.players).toHaveLength(thin.players.length);
    expect(youthPlayers(r.world, club.id, 'u20').some((p) => p.id === best.id)).toBe(false);
    expect(contractSquadOf(r.world, club.id).some((p) => p.id === best.id)).toBe(true);
  });
  it('ohne Center in der U20 kommt der nächstbeste Stürmer, ohne Stürmer niemand', () => {
    const none: World = { ...thin, players: thin.players.filter((p) => !(p.youth && p.position === 'C')) };
    const wing = youthPlayers(none, club.id, 'u20').filter((p) => ['LW', 'RW'].includes(p.position)).sort((a, b) => overall(b) - overall(a))[0];
    expect(fillFromU20(none, club.id, 'F', w.season + 1)!.p.id).toBe(wing.id);
    expect(fillFromU20({ ...none, players: none.players.filter((p) => !p.youth) }, club.id, 'F', w.season + 1)).toBeNull();
  });
});
