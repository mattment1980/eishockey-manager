/** Stadion: Abrechnung eines Heimspiels */
import { clubOf } from '../../base/index.ts';
import { moneyScale } from '../../base/index.ts';
import { vipAction } from '../../base/index.ts';
import { applyEffects, eventCtx, logEvent } from '../../effects/index.ts';
import { isHuman } from '../../base/index.ts';
import { addNews, myNews } from '../../base/index.ts';
import { clamp } from '../../base/index.ts';
import { creditSponsorTermin } from '../../marketing/index.ts';
import { actionDef } from './actions.ts';
import { STANDS } from '@ehm/schema';
import type { Fixture, HomeGameReport, World } from '@ehm/schema';
import { cateringOf } from './catering.ts';
import { ST, map } from './constants.ts';
import { r1 } from '../../base/index.ts';
import type { GameForecast } from './demand.ts';
import { priceUpsetMood, refPrices } from './prices.ts';
import { levelOfClub } from '../../base/index.ts';

/** Heimspiel auswerten: Bericht, Stimmung, Spieltagsaktion (Wirkungen, Log, Sponsorentermin). Buchung macht `bookFixture`. */
export function settleHomeGame(world: World, fixture: Fixture, fc: GameForecast): { world: World; report: HomeGameReport; catering: ReturnType<typeof cateringOf>; actionCost: number } {
  const club = clubOf(world, fixture.home)!;
  const res = fixture.result;
  const won = res ? res.score[0] > res.score[1] : null;
  const action = fc.actionId ? actionDef(fc.actionId) ?? null : null;
  const cat = cateringOf(world, club, fc, won, action);
  // K-13 1d (B-09): Kosten der Aktion nach Größe des Vereins, wie ihre Geldwirkungen
  const actionCost = action?.cost ? Math.round((action.cost * moneyScale(club)) / 500) * 500 : 0;
  const report: HomeGameReport = {
    fixtureId: fixture.id, date: fixture.date, opponent: fixture.away, playoffs: fc.playoffs, derby: fc.derby,
    attendance: fc.attendance, demand: map((s) => Math.round(fc.demand[s])), away: fc.away, turnedAway: fc.turnedAway, free: fc.free,
    atmosphere: fc.atmosphere, homeEdge: fc.homeEdge, tickets: fc.tickets, catering: cat.income, costs: cat.costs + actionCost, actionId: fc.actionId,
  };
  // Stimmung: Preisniveau beim Catering, überteuerte Tickets, volle Halle
  // K-13 1b: ab 10 % über dem üblichen Preis ärgern sich die Fans (je Heimspiel, wächst mit der Abweichung)
  const ref = refPrices(club, levelOfClub(world, club.id));
  const priceRatio = fc.tickets / Math.max(1, STANDS.reduce((t, s) => t + fc.attendance[s] * ref[s], 0));
  const moodD = ST.PRICING[club.stadium.catering.pricing].mood + priceUpsetMood(priceRatio - 1) + (fc.fill > 0.97 ? 0.2 : 0);
  let w: World = {
    ...world,
    clubs: world.clubs.map((c) => {
      if (c.id !== club.id) return c;
      const actions = { ...c.stadium.actions };
      delete actions[fixture.id];
      const actionSponsors = { ...c.stadium.actionSponsors };
      delete actionSponsors[fixture.id];
      return { ...c, mood: { ...c.mood, fans: r1(clamp(c.mood.fans + moodD, 0, 100)) }, stadium: { ...c.stadium, actions, actionSponsors, games: [...c.stadium.games, report] } };
    }),
  };
  if (cat.incident && isHuman(club)) {
    w = addNews(w, myNews(fixture.date, `Catering: Störung beim Heimspiel (Kühlung/Kassen) – ${Math.round(cat.incident / 1000)} T€ Zusatzkosten im Eigenbetrieb.`, 'stadium.incident'));
  }
  if (action) {
    const k = Math.pow(ST.WEAR, club.stadium.games.slice(-4).filter((g) => g.actionId === action.id).length);
    const ctx = eventCtx(w, club.id, fixture.date);
    const out = action.after({ ...ctx, report, k, won });
    w = applyEffects(w, club.id, out.effects, ctx);
    w = logEvent(w, club.id, { date: fixture.date, defId: action.id, title: `Spieltagsaktion: ${action.label}`, text: out.text, tone: out.tone }, action.id);
    if (action.sponsorTermin) {
      w = creditSponsorTermin(w, club.id, club.stadium.actionSponsors[fixture.id]);
      // VIP-Bereich (S-02a): Business-Spieltag wirkt je Stufe stärker
      const extra = vipAction(club) * k;
      if (extra) w = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, mood: { ...c.mood, sponsors: r1(clamp(c.mood.sponsors + extra, 0, 100)) } } : c)) };
    }
  }
  return { world: w, report, catering: cat, actionCost };
}
