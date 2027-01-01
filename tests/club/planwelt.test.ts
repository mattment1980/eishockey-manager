/** K-22: Womit der Verein plant – Gewichte des Planziels, neue Liga nach dem Abstieg, Zuschuss, Prämie und Lager im erwarteten Konto (Test-Check, Prüfbericht 5) */
import { describe, expect, it } from 'vitest';
import type { Club, Player, World } from '@ehm/schema';
import { LAB } from '@ehm/data';
import { beginSeasonFinances, levelOfClub, overall, planClubs, planPoints, posGroup, seatSupply } from '@ehm/core';
import { startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const base = startWorld(2026), s = base.season;
const put = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });
const club = (w: World, id: string) => w.clubs.find((c) => c.id === id)!;
const level = (lv: number) => base.clubs.filter((c) => c.matchplan && c.lead && levelOfClub(base, c.id) === lv);

describe('K-22 Womit der Verein plant', () => {
  langsam('Planziel: Anspruch und Geld wiegen zusammen 80 %, der Kader lässt sich noch ändern (L34)', () => {
    // der schwächste Kader der Liga, aber höchster Anspruch und meistes Geld: Rang 0,4 + 0,4 + 0,2 × 14 = 3,6 – besser als alle anderen
    const id = level(1).at(-1)!.id;
    expect(club(base, id).plan!.wish).toBe('survival');
    const w = put(base, id, (x) => ({ ...x, lead: { ...x.lead!, claim: 0 }, plan: { ...x.plan!, players: 1e9 } }));
    expect(club(planClubs(w, 1, s + 1), id).plan!.wish).toBe('title');
  });

  it('Mai: Absteiger planen den Kader mit den Stärken der neuen Liga, Aufsteiger auch (L28)', () => {
    const down = level(1).at(-1)!.id, up = level(2)[0].id;
    const w: World = { ...base, date: `${s + 1}-05-10`, competitions: base.competitions.map((c) => {
      const lv = base.leagues.find((l) => l.id === c.leagueId)!.level;
      return lv === 1 ? { ...c, finished: true, champion: level(1)[0].id, down: [down] } : lv === 2 ? { ...c, finished: true, champion: up, promoted: up } : c;
    }) };
    // Startwelt: Klassenerhalt in Liga 1 kostet gut 11,1 Punkte, der Titel in Liga 2 rund 11
    const after = planClubs(w, 2, s + 1), strength = (id: string) => club(after, id).plan!.strength;
    expect(strength(down)).toBeLessThan(11.1);
    expect(strength(up)).toBeGreaterThan(strength(down));
    for (const c of level(1).filter((x) => x.id !== down)) expect(strength(c.id), c.name).toBeGreaterThan(strength(down));
  });

  it('Mäzen: Gebucht wird der Zuschuss, den der Plan braucht (L21)', () => {
    const patrons = base.clubs.filter((x) => x.profile === 'patron' && x.matchplan).map((x) => x.id);
    const poor = { ...base, clubs: base.clubs.map((c) => (patrons.includes(c.id) ? { ...c, finances: { ...c.finances, balance: 0 } } : c)) };
    const after = beginSeasonFinances(poor), paid = patrons.map((id) => club(after, id));
    expect(paid.filter((c) => c.backer.grant > 0).length).toBeGreaterThan(0);
    expect(paid.map((c) => c.backer.grant)).toEqual(paid.map((c) => c.plan!.money.backer));
  });

  langsam('erwartetes Konto zum Saisonende: Mannschaftsprämie und Sommerlager sind abgezogen (L60)', () => {
    /** erwartetes Konto ohne Gehaltsrahmen, Einnahmen und Startkonto: Übrig bleiben die Kosten, um die es geht */
    const rest = (params: Record<string, unknown>) => {
      const undo = LAB.applyParams(params);
      try { return beginSeasonFinances(base).clubs.filter((c) => level(1).some((x) => x.id === c.id)).map((c) => ({ goal: c.seasonGoal, bonus: c.plan!.money.bonuses, v: c.lead!.planEnd + c.finances.budget - c.finances.incomePlan - c.finances.balance })); } finally { undo(); }
    };
    const on = rest({}), noBonus = rest({ 'EVT.PLAYOFF_BONUS.SHARE': { Viertelfinale: 0, Halbfinale: 0, Finale: 0, title: 0 } }), noCamp = rest({ 'CAMP.AI_ON': false });
    // Lager für Vereine mit Ziel Halbfinale oder Titel
    expect(on.map((x, i) => noCamp[i].v - x.v)).toEqual(on.map((x) => (['semifinal', 'title'].includes(x.goal!) ? 86_500 : 0)));
    // Startverträge kennen keine Prämien, im Plan steht also nur die Mannschaftsprämie. Gleich viel ist es, wo Saisonziel und Planziel gleich sind
    expect(on.filter((x, i) => x.bonus > 0 && Math.abs(noBonus[i].v - x.v - x.bonus) <= 1).length).toBeGreaterThanOrEqual(7);
  });

  it('Eintritt in eine Sparstufe: Im Monat danach plant der Verein neu, sonst nicht', () => {
    const [a, b] = level(1).map((c) => c.id);
    const planned = planClubs({ ...base, date: `${s}-11-03` }, 1, s + 1);
    const w: World = { ...planned, date: `${s + 1}-01-05`, clubs: planned.clubs.map((c) => (!c.plan ? c : { ...c, lead: { ...c.lead!, stage: c.id === a || c.id === b ? 1 : 0, stageSince: c.id === a ? `${s}-12` : c.id === b ? `${s}-10` : null } })) };
    const again = planPoints(w).clubs.filter((c, i) => c.plan !== w.clubs[i].plan).map((c) => c.id);
    // `b` war schon im Oktober in der Stufe, sein Plan vom November kennt sie
    expect(again).toEqual([a]);
    expect(club(planPoints(w), a).plan!.date).toBe(`${s + 1}-01-05`);
  });

  it('Vorrat für die nächste Saison: ohne Jugend, ohne laufende Verträge und ohne Spieler, die schon anderswo unterschrieben haben (L52)', () => {
    const [f1, f2, f3, f4, f5, d1] = [...base.players.filter((p) => p.contract && !p.youth && posGroup(p.position) === 'F').slice(0, 5), base.players.find((p) => p.contract && !p.youth && posGroup(p.position) === 'D')!];
    const ends = (p: Player, untilSeason: number): Player => ({ ...p, nextContract: null, contract: { ...p.contract!, untilSeason } });
    const w: World = { ...base, players: [
      ends(f1, s), // läuft aus
      { ...f2, contract: null, nextContract: null }, // vereinslos
      { ...ends(f3, s), nextContract: { ...f3.contract!, clubId: level(1)[0].id, untilSeason: s + 2 } }, // läuft aus, hat aber schon woanders unterschrieben
      ends(f4, s + 1), // noch ein Jahr Vertrag
      { ...f5, contract: null, nextContract: null, youth: true }, // Akademie
      { ...d1, contract: null, nextContract: null },
    ] as Player[] };
    const { lists } = seatSupply(w, s + 1), of = (g: string) => lists[g].map((x) => x.q);
    expect({ F: of('F'), D: of('D'), G: of('G') }).toEqual({ F: [overall(f1) / 10, overall(f2) / 10].sort((a, b) => b - a), D: [overall(d1) / 10], G: [] });
  });
});
