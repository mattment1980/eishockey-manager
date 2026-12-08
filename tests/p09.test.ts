/** Tests: P-09 KI-Vereinsführung (Konzept K-14) – Schalter alt/neu je Baustein; Baustein 0: B-10, E38 (Abstiegsklausel), E36 (Nachverhandlung) */
import { describe, it, expect, afterEach } from 'vitest';
import type { Terms, World } from '@ehm/schema';
import * as core from '@ehm/core';
import { CONFIG, aiYouthDecisions, clauseValue, leagueOutlook, summerOf, OFFSEASON_PHASES } from '@ehm/core';
import { runCommand, advanceOffseason, offseasonPhase } from '@ehm/data';
import { world } from './helpers.ts';
import { humanSeason } from './fixtures.ts';

afterEach(() => { for (const k of Object.keys(CONFIG.P09) as (keyof typeof CONFIG.P09)[]) CONFIG.P09[k] = true; });

/** Offenes Talent eines Vereins (nach der Akademie, ohne Vertrag) mit hohem Potenzial */
function withTalent(w: World, clubId: string): { w: World; id: string } {
  const p = w.players.find((x) => !x.contract && !x.youth)!;
  return { id: p.id, w: { ...w, players: w.players.map((x) => (x.id === p.id ? { ...x, youthClub: clubId, hidden: { ...x.hidden, potential: 150 } } : x)) } };
}

describe('P-09 Schalter', () => {
  it('jeder Schalter steht auf dem Zweig auf „neu“; p09AllOld stellt alle auf „alt“', () => {
    for (const v of Object.values(CONFIG.P09)) expect(v).toBe(true);
    CONFIG.p09AllOld();
    for (const v of Object.values(CONFIG.P09)) expect(v).toBe(false);
  });
});

describe('Baustein 0: B-10 Eigengewächse behalten ihren Ausbildungsverein', () => {
  const ai = world.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;

  it('KI übernimmt ein Talent: Vertrag beim eigenen Verein, Ausbildungsverein bleibt vermerkt', () => {
    const { w, id } = withTalent(world, ai.id);
    const p = aiYouthDecisions(w, ai.id).players.find((x) => x.id === id)!;
    expect(p.contract?.clubId).toBe(ai.id);
    expect(p.youthClub).toBe(ai.id);
  });

  it('Befehl signYouth des Managers: Ausbildungsverein bleibt vermerkt, zählt für den Eigengewächs-Rabatt', () => {
    const { w, id } = withTalent(world, ai.id);
    const r = runCommand(w, ai.id, 'signYouth', id);
    expect(r.error).toBeFalsy();
    const p = r.world.players.find((x) => x.id === id)!;
    expect(p.youthClub).toBe(ai.id);
    expect(core.homegrownDiscount(r.world, p, ai.id)).toBeGreaterThan(0);
  });

  it('Schalter „alt“: Status geht wie in der Baseline verloren', () => {
    CONFIG.P09.B0 = false;
    const { w, id } = withTalent(world, ai.id);
    expect(aiYouthDecisions(w, ai.id).players.find((x) => x.id === id)!.youthClub).toBeNull();
  });
});

describe('Baustein 0: E38 Abstiegsklausel nur nach Abstiegsrisiko', () => {
  const club = world.clubs.find((c) => c.matchplan)!;
  const p = world.players.find((x) => !x.contract)!;
  const terms = (relegation: boolean): Terms => ({
    salary: 50_000, years: 2, role: 'regular', perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 }, bonus: { perPoint: 0, playoffs: 0 },
    clauses: { exit: false, relegation, league: null, promotionRaise: 0, relegationCut: 0 }, promises: [],
  });

  it('Wert = Faktor × Abstiegsrisiko, ohne festen Grundwert', () => {
    const v = clauseValue(world, p, club.id, terms(true)) - clauseValue(world, p, club.id, terms(false));
    expect(v).toBeCloseTo(CONFIG.UTILITY.RELEGATION_PER_RISK * leagueOutlook(world, club.id).down, 10);
  });

  it('Schalter „alt“: Grundwert kommt dazu', () => {
    CONFIG.P09.B0 = false;
    const v = clauseValue(world, p, club.id, terms(true)) - clauseValue(world, p, club.id, terms(false));
    expect(v).toBeCloseTo(CONFIG.UTILITY.RELEGATION_BASE + CONFIG.UTILITY.RELEGATION_PER_RISK * leagueOutlook(world, club.id).down, 10);
  });
});

describe('Baustein 0: E36 Nachverhandlung beim Vorstand ohne Zuschuss', () => {
  const base = humanSeason();
  const me = base.clubs[0].id;
  const toPhase = (w: World, id: string) => { while (offseasonPhase(w) !== null && OFFSEASON_PHASES[offseasonPhase(w)!].id !== id) w = advanceOffseason(w); return w; };
  const review = toPhase(base, 'review');
  const ready = core.choosePackage({ ...review, clubs: review.clubs.map((c) => (c.id === me ? { ...c, boardConfidence: 100 } : c)) }, me, 'steady');

  /** Erste Saisonnummer, in der die Nachverhandlung gelingt (Zufall hängt an Saison und Verein) */
  function won(): World {
    for (let s = 0; s < 40; s++) {
      const w = core.negotiateBoard({ ...ready, season: ready.season + s }, me);
      if (summerOf(w, me).board.negotiated === 'won') return w;
    }
    throw new Error('keine gewonnene Nachverhandlung gefunden');
  }

  it('gewonnen: 5 % mehr Rahmen, kein Geld der Gesellschafter', () => {
    const b = summerOf(won(), me).board;
    expect(b.salaryFactor).toBeCloseTo(1.05, 5);
    expect(b.grant).toBe(0);
  });

  it('Schalter „alt“: Gesellschafter legen 5 % des Rahmens dazu', () => {
    CONFIG.P09.B0 = false;
    expect(summerOf(won(), me).board.grant).toBeGreaterThan(0);
  });
});
