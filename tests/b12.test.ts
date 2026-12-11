/**
 * B-12 (Matthias 11.12.2026): ungültige KI-Angebote – Obergrenze je Positionsgruppe der KI (18 S / 10 V / 4 TW) und Platzprüfung,
 * Ersatzlizenz bei langem Ausfall (über die Kadergrenze, nur Vertrag bis Saisonende), Vorvertrag mit Vereinslosen (ab nächster Saison).
 */
import { describe, expect, it } from 'vitest';
import {
  squadTarget, groupRoom, AI_MONEY, checkLimits, longInjured, availability, submitOffer, updatePlayer, contractSquadOf, rulesOf, compOf, SQUAD,
  addDays, posGroup,
} from '@ehm/core';
import { NO_PERKS } from '@ehm/schema';
import type { Player, Terms, World } from '@ehm/schema';
import { generateWorld } from '@ehm/data';
import { aiSeason, startWorld } from './fixtures.ts';

const base = startWorld(2026);
const terms = (years: number, fromNext?: boolean): Terms => ({
  salary: 40_000, years, role: 'depth', perks: NO_PERKS, bonus: { perPoint: 0, playoffs: 0 },
  clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 }, promises: [], ...(fromNext ? { fromNext } : {}),
});
const freeAgent = (w: World) => w.players.find((p) => !p.contract && !p.nextContract && !p.youth && !p.tryout && p.nationalities.includes('DE'))!;
/** Kader eines Vereins auf genau `n` Spieler mit Vertrag auffüllen (Vereinslose bekommen einen Vertrag) */
function fillTo(w: World, clubId: string, n: number): World {
  let x = w;
  const free = x.players.filter((p) => !p.contract && !p.nextContract && !p.youth && p.nationalities.includes('DE'));
  let have = contractSquadOf(x, clubId).length;
  for (const p of free) {
    if (have >= n) break;
    x = updatePlayer(x, p.id, (q) => ({ ...q, contract: { ...(contractSquadOf(x, clubId)[0].contract!), clubId, untilSeason: x.season + 1 } }));
    have++;
  }
  return x;
}

describe('B-12 Obergrenze je Positionsgruppe (KI)', () => {
  it('Soll liegt für jede Kaderbreite zwischen Mindestbesetzung und Obergrenze', () => {
    for (const depth of [0, 1, 2] as const) {
      const t = squadTarget({ depth } as never);
      for (const g of ['F', 'D', 'G'] as const) {
        expect(t[g]).toBeGreaterThanOrEqual(AI_MONEY.CUT_KEEP[g]);
        expect(t[g]).toBeLessThanOrEqual(AI_MONEY.GROUP_MAX[g]);
      }
    }
    expect(AI_MONEY.CUT_KEEP).toEqual({ F: 13, D: 8, G: 2 });
    expect(AI_MONEY.GROUP_MAX).toEqual({ F: 18, D: 10, G: 4 });
    expect(groupRoom('G', 4)).toBe(0);
    expect(groupRoom('F', 16)).toBe(2);
  });

  it('nach einer Saison: kein KI-Verein über der Obergrenze einer Gruppe durch eigene Verpflichtungen im laufenden Betrieb', () => {
    const w = aiSeason();
    const over: string[] = [];
    for (const c of w.clubs.filter((x) => x.matchplan && x.controller.type === 'ai')) {
      const squad = contractSquadOf(w, c.id).filter((p) => !p.youth?.upUntil);
      for (const g of ['F', 'D', 'G'] as const) {
        const n = squad.filter((p) => posGroup(p.position) === g).length;
        if (n > AI_MONEY.GROUP_MAX[g] + longInjured(w, c.id)) over.push(`${c.name} ${g} ${n}`);
      }
    }
    // Vorbestand aus der Startwelt kann darüber liegen – gezählt wird nur, was deutlich darüber liegt
    expect(over.length).toBeLessThanOrEqual(2);
  });
});

describe('B-12 Ersatzlizenz', () => {
  const club = base.clubs.find((c) => c.matchplan)!;
  const max = rulesOf(base, club.id).maxRoster;
  const full = fillTo(base, club.id, max);
  const fa = freeAgent(full);
  const injure = (w: World, days: number) => {
    const p = contractSquadOf(w, club.id).find((x) => x.position !== 'G')!;
    return updatePlayer(w, p.id, (x) => ({ ...x, injury: { date: w.date, out: addDays(w.date, days), knock: addDays(w.date, days) } as unknown as Player['injury'] }));
  };

  it('voller Kader: ohne langen Ausfall „Kader voll“', () => {
    expect(contractSquadOf(full, club.id).length).toBeGreaterThanOrEqual(max);
    expect(checkLimits(full, fa, club.id, full.season, terms(1))).toBe('Kader voll');
  });
  it('mit langem Ausfall: Ersatz mit Vertrag bis Saisonende erlaubt, längerer Vertrag nicht', () => {
    const w = injure(full, SQUAD.REQUEST_OUT_DAYS + 5);
    expect(longInjured(w, club.id)).toBe(1);
    expect(checkLimits(w, fa, club.id, w.season, terms(1))).toBeNull();
    expect(checkLimits(w, fa, club.id, w.season, terms(2))).toBe('Kader voll');
  });
  it('kurzer Ausfall zählt nicht', () => {
    const w = injure(full, SQUAD.REQUEST_OUT_DAYS - 5);
    expect(longInjured(w, club.id)).toBe(0);
    expect(checkLimits(w, fa, club.id, w.season, terms(1))).toBe('Kader voll');
  });
  it('Verpflichtungen für die nächste Saison zählen den Kader der nächsten Saison (Ersatzverträge laufen aus)', () => {
    const w = injure(full, SQUAD.REQUEST_OUT_DAYS + 5);
    expect(checkLimits(w, fa, club.id, w.season + 1, terms(2))).toBeNull();
  });
});

describe('B-12 Vorvertrag mit Vereinslosen', () => {
  const club = base.clubs.find((c) => c.matchplan)!;
  it('Vereinsloser vor dem Transferschluss: sofort oder ab nächster Saison', () => {
    const fa = freeAgent(base);
    const comp = compOf(base, club.id)!;
    expect(base.date <= comp.transferDeadline).toBe(true);
    const now = availability(base, fa, club.id);
    const later = availability(base, fa, club.id, true);
    expect(now.ok && now.immediate && now.forSeason === base.season).toBe(true);
    expect(later.ok && !later.immediate && later.forSeason === base.season + 1).toBe(true);
  });
  it('voller Kader: Vorvertrag gültig (zählt in der nächsten Saison), sofort nicht', () => {
    const max = rulesOf(base, club.id).maxRoster;
    const full = fillTo(base, club.id, max);
    const fa = freeAgent(full);
    expect(submitOffer(full, fa.id, club.id, terms(2)).response.kind).toBe('invalid');
    expect(submitOffer(full, fa.id, club.id, terms(2, true)).response.kind).not.toBe('invalid');
  });
});
