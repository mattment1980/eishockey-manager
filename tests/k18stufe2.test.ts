/** K-18 Stufe 2 „Eigene Jugend“: Einsatzverein, Ausbildungsentschädigung, Schalter */
import { describe, expect, it, afterEach } from 'vitest';
import {
  feeAmount, feeDue, feeFor, sign, levelOfClub, rosterOf, squadOf, playClubId, clubOf, updateClub, updatePlayer, overall, K18, K18_STAGE2, addDays, seasonAge,
  loanEligible, sendOnLoan, recallLoan, recallProblem, recallFreeUntil, longOutYoung, loanDay, trackLoans, coopSeasonChange, aiCoopRound, aiAssignLoans, coopDown,
  offerCoop, answerCoop, payrollOf, rosterCount, bestStrength, playDays, playDay, runTraining, mondayOf, compOf, pairKey, posGroup, payFactorOf,
  checkContractPromises, knownOwn, aiPerceived, seenPotential, updateScouting, aboveLeagueCap, fansChange, endLoansAtSeasonEnd,
} from '@ehm/core';
import { NO_PERKS, OffseasonSchema } from '@ehm/schema';
import type { Coop, Offer, Player, World } from '@ehm/schema';
import { generateWorld, LAB } from '@ehm/data';

const base = generateWorld(2026);
const clubsOf = (w: World, lv: number) => w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
let undo: (() => void) | null = null;
afterEach(() => { undo?.(); undo = null; });

const scaled = (p: Player, k: number): Player => ({ ...p, skater: Object.fromEntries(Object.entries(p.skater).map(([a, v]) => [a, Math.min(200, Math.round((v as number) * k))])) as Player['skater'] });

/** Eigengewächs: deutscher Feldspieler des Vereins, Jahrgang und Stärke gesetzt */
function homegrown(w: World, clubId: string, birthYear: number, strength: number): { world: World; p: Player } {
  const p0 = rosterOf(w, clubId).find((x) => x.position !== 'G' && x.nationalities.includes('DE'))!;
  const k = (strength * 10) / overall(p0);
  const skater = Object.fromEntries(Object.entries(p0.skater).map(([a, v]) => [a, Math.round((v as number) * k)])) as Player['skater'];
  const world = updatePlayer(w, p0.id, (x) => ({ ...x, birthDate: `${birthYear}-03-01`, youthClub: clubId, skater }));
  return { world, p: world.players.find((x) => x.id === p0.id)! };
}
const offerOf = (w: World, p: Player, clubId: string, forSeason = w.season): Offer => ({
  id: 'test', playerId: p.id, clubId, forSeason, date: w.date, status: 'open', raises: 0,
  terms: { salary: 40_000, years: 2, role: 'depth', perks: NO_PERKS, bonus: { perPoint: 0, playoffs: 0 }, clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 }, promises: [] },
});
const balance = (w: World, id: string) => clubOf(w, id)!.finances.balance;

describe('Einsatzverein (Baustein 0)', () => {
  it('ohne Förderlizenz ist der Einsatzkader gleich dem Vertragskader', () => {
    for (const c of base.clubs) expect(squadOf(base, c.id).map((p) => p.id)).toEqual(rosterOf(base, c.id).map((p) => p.id));
  });
  it('mit Förderlizenz: Vertrag beim Stammverein, Einsatz beim Partner', () => {
    const [home] = clubsOf(base, 1), [partner] = clubsOf(base, 3);
    const p = rosterOf(base, home.id)[0];
    const w = updatePlayer(base, p.id, (x) => ({ ...x, loan: { clubId: partner.id, since: base.date } }));
    const q = w.players.find((x) => x.id === p.id)!;
    expect(playClubId(q)).toBe(partner.id);
    expect(rosterOf(w, home.id).some((x) => x.id === p.id)).toBe(true);
    expect(squadOf(w, home.id).some((x) => x.id === p.id)).toBe(false);
    expect(squadOf(w, partner.id).some((x) => x.id === p.id)).toBe(true);
    expect(playClubId({ contract: null, loan: { clubId: partner.id, since: base.date } })).toBeUndefined();
  });
});

describe('Ausbildungsentschädigung (5a/5b)', () => {
  const [home, other] = clubsOf(base, 1), [second] = clubsOf(base, 2), [third] = clubsOf(base, 3);
  it('Tabelle: steigt mit Stärke und Alter, sinkt mit der Liga des neuen Vereins', () => {
    const { p } = homegrown(base, home.id, base.season - 20, 11);
    const weak = homegrown(base, home.id, base.season - 20, 8).p, young = homegrown(base, home.id, base.season - 18, 11).p;
    expect(feeAmount(p, base.season, 1)).toBe(K18.FEE_TABLE[1][2]);
    expect(feeAmount(weak, base.season, 1)).toBeLessThan(feeAmount(p, base.season, 1));
    expect(feeAmount(young, base.season, 1)).toBeLessThanOrEqual(feeAmount(p, base.season, 1));
    expect(feeAmount(p, base.season, 2)).toBe(K18.FEE_TABLE[1][2] * K18.FEE_LEVEL[2]);
    expect(feeAmount(p, base.season, 3)).toBeLessThan(feeAmount(p, base.season, 2));
  });
  it('fällig für Eigengewächse beim ersten Wechsel weg vom Ausbildungsverein (unter Vertrag oder vereinslos), bis U23, nicht für den Ausbildungsverein selbst', () => {
    const { world: w, p } = homegrown(base, home.id, base.season - 20, 11);
    expect(feeDue(w, p, other.id)).toEqual({ amount: K18.FEE_TABLE[1][2], to: home.id });
    expect(feeFor(w, p, third.id)).toBe(K18.FEE_TABLE[1][2] * K18.FEE_LEVEL[3]);
    expect(feeDue(w, p, home.id)).toBeNull();
    // O-38 (E2): vereinslos nach dem Ausbildungsverein – ebenfalls fällig (erster Wechsel); war der letzte Verein ein anderer: frei
    expect(feeDue(w, { ...p, contract: null }, other.id)).toEqual({ amount: K18.FEE_TABLE[1][2], to: home.id });
    const career = (clubId: string) => [{ season: base.season - 1, leagueId: 'x', regular: { clubId, gp: 10, g: 0, a: 0, pim: 0, pm: 0, sog: 0, toi: 0, gs: 0, sa: 0, ga: 0, w: 0, so: 0 }, post: null }] as never;
    expect(feeDue(w, { ...p, contract: null, career: career(home.id) }, other.id)).not.toBeNull();
    expect(feeDue(w, { ...p, contract: null, career: career(second.id) }, other.id)).toBeNull();
    // schon einmal gewechselt: Vertrag bei einem dritten Verein bzw. Entschädigung schon gezahlt
    expect(feeDue(w, { ...p, contract: { ...p.contract!, clubId: second.id } }, other.id)).toBeNull();
    expect(feeDue(w, { ...p, feePaid: 10_000 }, other.id)).toBeNull();
    // kein Eigengewächs
    expect(feeDue(w, { ...p, youthClub: null }, other.id)).toBeNull();
    // U23 zählt in der ersten Saison des neuen Vertrags (Saisonalter): 22 ja, 23 nein
    const old = homegrown(base, home.id, base.season - 22, 11);
    expect(feeFor(old.world, old.p, other.id, base.season)).toBeGreaterThan(0);
    expect(feeFor(old.world, old.p, other.id, base.season + 1)).toBe(0);
  });
  it('Abschluss bucht die Entschädigung einmal: neuer Verein zahlt, Ausbildungsverein erhält; Vorvertrag zählt', () => {
    const { world: w, p } = homegrown(base, home.id, base.season - 20, 11);
    const fee = feeFor(w, p, other.id, w.season + 1);
    const after = sign(w, offerOf(w, p, other.id, w.season + 1));
    expect(balance(after, other.id)).toBe(balance(w, other.id) - fee);
    expect(balance(after, home.id)).toBe(balance(w, home.id) + fee);
    const q = after.players.find((x) => x.id === p.id)!;
    expect(q.feePaid).toBe(fee);
    expect(q.nextContract?.clubId).toBe(other.id);
    expect(feeDue(after, q, second.id, w.season + 1)).toBeNull();
    // Verlängerung beim Ausbildungsverein: nichts
    const ext = sign(w, offerOf(w, p, home.id, w.season + 1));
    expect(balance(ext, home.id)).toBe(balance(w, home.id));
    expect(ext.players.find((x) => x.id === p.id)!.feePaid).toBeUndefined();
  });
  it('Schalter FEE aus: keine Entschädigung, keine Buchung', () => {
    const { world: w, p } = homegrown(base, home.id, base.season - 20, 11);
    undo = LAB.applyParams({ 'K18.FEE': false });
    expect(feeDue(w, p, other.id)).toBeNull();
    const after = sign(w, offerOf(w, p, other.id, w.season + 1));
    expect(balance(after, other.id)).toBe(balance(w, other.id));
    expect(after.players.find((x) => x.id === p.id)!.feePaid).toBeUndefined();
  });
});

describe('Schalter der Stufe 2', () => {
  it('jeder Schalter steht in der Config; Abbau nach Ertrag ist aus', () => {
    for (const s of K18_STAGE2) expect(typeof K18[s]).toBe('boolean');
    expect(K18.YIELD_DOWN).toBe(false);
  });
});

describe('Kooperation und Förderlizenz (COOP)', () => {
  // Welt mitten in der Saison (Spieltag 1 vorbei): Kooperation für die laufende Saison direkt gesetzt
  const season = base.season;
  const [up1, up1b] = clubsOf(base, 1), downs = clubsOf(base, 3);
  const withCoop = (w: World, upId: string, partnerId: string, extra: Partial<Coop> = {}): World =>
    updateClub(w, upId, (c) => ({ ...c, coop: { partnerId, fromSeason: season, untilSeason: season, years: 1, minCount: 1, minStrength: 0, ice: 'none' as const, sentIds: [], strikes: 0, ...extra } }));
  const midSeason = { ...base, date: `${season}-10-01` };
  const eligible = (w: World, clubId: string) => rosterOf(w, clubId).find((p) => loanEligible(w, p, clubId) && p.position !== 'G')!;

  it('Abgabe: Vertrag bleibt, Einsatz beim Partner; Kadergrenze, Gehalt und Saisonziel richtig verteilt', () => {
    let w = withCoop(midSeason, up1.id, downs[0].id);
    const p = eligible(w, up1.id);
    const payUp = payrollOf(w, up1.id).players, payDown = payrollOf(w, downs[0].id).players, count = rosterCount(w, up1.id, season);
    const r = sendOnLoan(w, up1.id, p.id);
    expect(r.error).toBeUndefined();
    w = r.world;
    const q = w.players.find((x) => x.id === p.id)!;
    expect(q.loan?.clubId).toBe(downs[0].id);
    expect(q.loanedTo).toEqual({ clubId: downs[0].id, season });
    expect(squadOf(w, downs[0].id).some((x) => x.id === p.id)).toBe(true);
    expect(rosterCount(w, up1.id, season)).toBe(count - 1);
    // O-40 b: Partner trägt die Hälfte, umgerechnet auf sein Gehaltsniveau; Stammverein den Rest
    const share = q.loan!.share!;
    expect(share).toBeCloseTo(K18.COOP_SALARY_SHARE * Math.min(1, payFactorOf(w, downs[0].id) / payFactorOf(w, up1.id)));
    expect(payrollOf(w, downs[0].id).players).toBe(payDown + Math.round(p.contract!.salary * share));
    expect(payrollOf(w, up1.id).players).toBe(payUp - p.contract!.salary + Math.round(p.contract!.salary * (1 - share)));
    expect(clubOf(w, up1.id)!.coop!.sentIds).toEqual([p.id]);
    // Saisonziel: zählt beim Partner nicht
    const without = bestStrength(updatePlayer(w, p.id, (x) => ({ ...x, contract: null })), downs[0].id);
    expect(bestStrength(w, downs[0].id)).toBe(without);
  });
  it('Abgabe wird abgelehnt: ohne Kooperation, älterer Spieler, unter der Mindeststärke, über der Höchstzahl', () => {
    const w0 = midSeason;
    const p = eligible(w0, up1.id);
    expect(sendOnLoan(w0, up1.id, p.id).error).toMatch(/Keine Kooperation/);
    const w = withCoop(w0, up1.id, downs[0].id, { minStrength: 20 });
    expect(sendOnLoan(w, up1.id, p.id).error).toMatch(/ab Stärke/);
    const old = rosterOf(w, up1.id).find((x) => seasonAge(x, season) > K18.AGE_U23)!;
    expect(sendOnLoan(withCoop(w0, up1.id, downs[0].id), up1.id, old.id).error).toMatch(/U23/);
    let full = withCoop(w0, up1.id, downs[0].id);
    const young = rosterOf(full, up1.id).filter((x) => loanEligible(full, x, up1.id));
    for (const x of young.slice(0, K18.COOP_MAX)) full = sendOnLoan(full, up1.id, x.id).world;
    if (young.length > K18.COOP_MAX) expect(sendOnLoan(full, up1.id, young[K18.COOP_MAX].id).error).toMatch(/Höchstens/);
  });
  it('Rückruf: Sperrfrist, Vorlauf, Rückkehr am Tag; Wechsel ab sofort beendet die Förderlizenz', () => {
    let w = withCoop(midSeason, up1.id, downs[0].id);
    const p = eligible(w, up1.id);
    w = sendOnLoan(w, up1.id, p.id).world;
    expect(recallLoan(w, up1.id, p.id).error).toMatch(/Tage nach der Abgabe/);
    w = { ...w, date: addDays(w.date, K18.COOP_RECALL_LOCK) };
    const r = recallLoan(w, up1.id, p.id);
    expect(r.error).toBeUndefined();
    w = r.world;
    expect(w.players.find((x) => x.id === p.id)!.loan!.recallOn).toBe(addDays(w.date, K18.COOP_RECALL_NOTICE));
    w = loanDay(w, addDays(w.date, K18.COOP_RECALL_NOTICE));
    expect(w.players.find((x) => x.id === p.id)!.loan).toBeUndefined();
    expect(squadOf(w, up1.id).some((x) => x.id === p.id)).toBe(true);
    // nach Playoff-Beginn kein freier Rückruf
    let late = sendOnLoan(withCoop(midSeason, up1.id, downs[0].id), up1.id, p.id).world;
    late = { ...late, date: addDays(recallFreeUntil(late, up1.id, downs[0].id), 1) };
    if (!longOutYoung(late, up1.id)) expect(recallProblem(late, late.players.find((x) => x.id === p.id)!)).toMatch(/Playoffs/);
  });
  it('Eiszeit-Zusage: am Monatswechsel geprüft; Bruch senkt die Moral und zählt; Verletzungszeit ruht', () => {
    let w = withCoop(midSeason, up1.id, downs[0].id, { ice: 'regular' });
    const p = eligible(w, up1.id);
    w = sendOnLoan(w, up1.id, p.id).world;
    const morale = w.players.find((x) => x.id === p.id)!.condition.morale;
    w = updatePlayer(w, p.id, (x) => ({ ...x, loan: { ...x.loan!, avail: 5, gp: 1, toi: 300 } }));
    w = loanDay(w, `${season}-11-01`);
    expect(clubOf(w, up1.id)!.coop!.strikes).toBe(1);
    expect(w.players.find((x) => x.id === p.id)!.condition.morale).toBe(Math.max(0, morale - K18.COOP_BREAK_MORALE));
    // gehalten bzw. zu wenige verfügbare Spiele (verletzt): kein Bruch
    w = updatePlayer(w, p.id, (x) => ({ ...x, loan: { ...x.loan!, avail: 5, gp: 5, toi: 5 * 12 * 60 } }));
    w = loanDay(w, `${season}-12-01`);
    w = updatePlayer(w, p.id, (x) => ({ ...x, loan: { ...x.loan!, avail: 1, gp: 0, toi: 0 } }));
    w = loanDay(w, `${season + 1}-01-01`);
    expect(clubOf(w, up1.id)!.coop!.strikes).toBe(1);
  });
  it('Spieltag zählt Eiszeit beim Partner (nur verfügbare Spiele)', () => {
    let w = withCoop(midSeason, up1.id, downs[0].id);
    const p = eligible(w, up1.id);
    w = sendOnLoan(w, up1.id, p.id).world;
    const game = (toi: number) => ({ fixture: { home: downs[0].id, away: downs[1].id, date: w.date }, result: { playerStats: [{ playerId: p.id, toi }] } });
    w = trackLoans(w, [game(600), game(0)]);
    expect(w.players.find((x) => x.id === p.id)!.loan).toMatchObject({ avail: 2, gp: 1, toi: 600 });
    w = updatePlayer(w, p.id, (x) => ({ ...x, suspended: 1 }));
    w = trackLoans(w, [game(600)]);
    expect(w.players.find((x) => x.id === p.id)!.loan!.avail).toBe(2);
  });
  it('Saisonwechsel: Förderlizenzen enden; Kooperation endet ohne Mindestzahl, bleibt sonst', () => {
    let w = withCoop(midSeason, up1.id, downs[0].id, { minCount: 2, untilSeason: season + 1 });
    w = withCoop(w, up1b.id, downs[1].id, { minCount: 1, untilSeason: season + 1 });
    w = sendOnLoan(w, up1.id, eligible(w, up1.id).id).world;
    w = sendOnLoan(w, up1b.id, eligible(w, up1b.id).id).world;
    const next = coopSeasonChange({ ...w, season: season + 1 }, season);
    expect(next.players.some((p) => p.loan || p.loanedTo)).toBe(false);
    expect(clubOf(next, up1.id)!.coop).toBeUndefined();
    expect(clubOf(next, up1b.id)!.coop).toMatchObject({ partnerId: downs[1].id, sentIds: [], strikes: 0 });
  });
  it('T-10 Stufe B (Fehler): Saisonende beendet Förderlizenzen vor dem Saisonwechsel, Aufstellungen beider Vereine nur aus dem eigenen Kader', () => {
    let w = withCoop(midSeason, up1.id, downs[0].id, { minCount: 1, untilSeason: season + 1 });
    const p = eligible(w, up1.id);
    w = sendOnLoan(w, up1.id, p.id).world;
    // Partner stellt den Förderspieler auf; Stammverein hat ihn nicht mehr in der Aufstellung
    const planIds = (x: World, id: string) => { const m = clubOf(x, id)!.matchplan!; return [...m.forwardLines.flat(), ...m.defensePairs.flat(), ...m.goalies]; };
    const ended = endLoansAtSeasonEnd(w);
    expect(ended.players.find((x) => x.id === p.id)!.loan).toBeUndefined();
    expect(ended.players.find((x) => x.id === p.id)!.loanedTo).toEqual({ clubId: downs[0].id, season }); // Saisonstatistik bis coopSeasonChange
    for (const id of [up1.id, downs[0].id]) {
      const squad = new Set(squadOf(ended, id).map((x) => x.id));
      expect(planIds(ended, id).every((x) => squad.has(x))).toBe(true);
    }
    expect(planIds(ended, downs[0].id)).not.toContain(p.id);
  });
  it('KI-Runde im Sommer: ein Partner je Richtung, ein bis zwei Ligen tiefer, gültige Bedingungen', () => {
    const w0 = { ...base, offseason: OffseasonSchema.parse({ phase: 1 }) };
    const w = aiCoopRound(w0);
    const coops = w.clubs.filter((c) => c.coop);
    expect(coops.length).toBeGreaterThan(0);
    const partners = coops.map((c) => c.coop!.partnerId);
    expect(new Set(partners).size).toBe(partners.length);
    for (const c of coops) {
      const gap = levelOfClub(w, c.coop!.partnerId) - levelOfClub(w, c.id);
      expect(gap === 1 || gap === 2).toBe(true);
      expect(c.coop!.fromSeason).toBe(base.season + 1);
      expect(c.coop!.minCount).toBeGreaterThanOrEqual(1);
      expect(c.coop!.minCount).toBeLessThanOrEqual(K18.COOP_MAX);
    }
    // Startwelt: in der laufenden Saison keine Kooperation
    expect(w.clubs.some((c) => coopDown(w, c.id))).toBe(false);
  });
  it('Manager bietet an: falsche Liga abgelehnt, KI-Partner antwortet; Manager-Partner bekommt ein Angebot', () => {
    const w0 = { ...base, offseason: OffseasonSchema.parse({ phase: 1 }), clubs: base.clubs.map((c) => (c.id === up1.id || c.id === downs[2].id ? { ...c, controller: { type: 'human' as const } } : c)) };
    const t = { years: 2, minCount: 2, minStrength: 8, ice: 'none' as const };
    expect(offerCoop(w0, up1.id, up1b.id, t).error).toMatch(/Ligen tiefer/);
    const r = offerCoop(w0, up1.id, downs[0].id, t);
    expect(r.error).toBeUndefined();
    expect(r.reply).toMatch(/sagt zu|lehnt ab/);
    const h = offerCoop(w0, up1.id, downs[2].id, t);
    const offer = clubOf(h.world, downs[2].id)!.coopOffers![0];
    expect(offer.fromId).toBe(up1.id);
    const a = answerCoop(h.world, downs[2].id, offer.id, true);
    expect(clubOf(a.world, up1.id)!.coop).toMatchObject({ partnerId: downs[2].id, minCount: 2, untilSeason: base.season + 2 });
    expect(offerCoop({ ...w0, offseason: null }, up1.id, downs[0].id, t).error).toMatch(/Sommerpause/);
  });
  it('Schalter COOP aus: keine Kooperation, keine Abgabe, keine KI-Runde', () => {
    undo = LAB.applyParams({ 'K18.COOP': false });
    const w = withCoop(midSeason, up1.id, downs[0].id);
    expect(coopDown(w, up1.id)).toBeNull();
    expect(sendOnLoan(w, up1.id, eligible(w, up1.id).id).error).toBeDefined();
    const s = { ...base, offseason: OffseasonSchema.parse({ phase: 1 }) };
    expect(aiCoopRound(s)).toBe(s);
  });
  it('kurzer Saisonlauf mit Förderspielern: KI gibt ab, Partner stellt sie auf, keine Abbrüche', () => {
    let w = base;
    // Liga 1 gibt an Liga 2 ab (Stärkegrenze der Liga 3 liegt unter den meisten jungen Erstliga-Spielern)
    const seconds = clubsOf(base, 2);
    for (const [i, c] of clubsOf(base, 1).entries()) w = withCoop(w, c.id, seconds[i].id);
    w = aiAssignLoans(w);
    const loans = w.players.filter((p) => p.loan);
    expect(loans.length).toBeGreaterThan(0);
    w = playDays(w, 20);
    const still = w.players.filter((p) => p.loan);
    expect(still.length).toBeGreaterThan(0);
    // Förderspieler stehen in Aufstellungen der Partner, nicht beim Stammverein
    for (const p of still) {
      const home = clubOf(w, p.contract!.clubId)!.matchplan!;
      expect([...home.forwardLines.flat(), ...home.defensePairs.flat(), ...home.goalies]).not.toContain(p.id);
    }
    const dressed = still.filter((p) => { const m = clubOf(w, p.loan!.clubId)!.matchplan!; return [...m.forwardLines.flat(), ...m.defensePairs.flat(), ...m.goalies].includes(p.id); });
    expect(dressed.length).toBeGreaterThan(0);
    expect(still.some((p) => (p.loan!.avail ?? 0) > 0)).toBe(true);
  });
});

describe('E1: Förderspieler über einen Spieltag und eine Trainingswoche', () => {
  const season = base.season;
  const partner = clubsOf(base, 2)[0];
  // Stammverein als Manager-Verein (kein KI-Rückruf), Förderspieler = schwächster wählbarer Feldspieler
  const up = clubsOf(base, 1)[0];
  const start = updateClub(base, up.id, (c) => ({ ...c, controller: { type: 'human' as const }, coop: { partnerId: partner.id, fromSeason: season, untilSeason: season, years: 1, minCount: 1, minStrength: 0, ice: 'none' as const, sentIds: [], strikes: 0 } }));
  const p0 = rosterOf(start, up.id).filter((p) => loanEligible(start, p, up.id) && p.position !== 'G').sort((a, b) => overall(a) - overall(b))[0];
  const loaned = sendOnLoan(start, up.id, p0.id).world;

  it('spielt beim Partner: Aufstellung, Statistik, Zustand, Moral, Chemie; Vertrag und Gehaltsanteil nach Gehaltsniveau', () => {
    let w = loaned;
    for (let i = 0; i < 8 && !(compOf(w, partner.id)?.stats.regular[p0.id]?.gp); i++) w = playDay(w).world;
    const p = w.players.find((x) => x.id === p0.id)!;
    expect(p.loan?.clubId).toBe(partner.id);
    const plan = clubOf(w, partner.id)!.matchplan!;
    const dressed = [...plan.forwardLines.flat(), ...plan.defensePairs.flat()];
    expect(dressed).toContain(p0.id);
    expect(compOf(w, partner.id)!.stats.regular[p0.id]).toMatchObject({ clubId: partner.id });
    expect(compOf(w, partner.id)!.stats.regular[p0.id].gp).toBeGreaterThan(0);
    expect(compOf(w, up.id)!.stats.regular[p0.id]).toBeUndefined();
    expect(p.condition).not.toEqual(p0.condition);
    expect(dressed.filter((id) => id !== p0.id).some((id) => w.chemistry[pairKey(p0.id, id)] !== undefined)).toBe(true);
    expect(p.contract!.clubId).toBe(up.id);
    const part = Math.round(p.contract!.salary * p.loan!.share!);
    const withoutLoan = updatePlayer(w, p0.id, (x) => { const { loan: _l, ...rest } = x; return rest as Player; });
    expect(payrollOf(w, partner.id).players - payrollOf(withoutLoan, partner.id).players).toBe(part);
    expect(payrollOf(withoutLoan, up.id).players - payrollOf(w, up.id).players).toBe(part);
  });

  it('trainiert beim Partner: Trainingswoche wie ein Spieler des Partners, nicht wie beim Stammverein', () => {
    const monday = mondayOf(addDays(loaned.date, 7));
    const cond = (w: World) => w.players.find((x) => x.id === p0.id)!.condition;
    const strip = (w: World, f: (x: Player) => Player) => updatePlayer(w, p0.id, (x) => { const { loan: _l, ...rest } = x; return f(rest as Player); });
    const asPartner = strip(loaned, (x) => ({ ...x, contract: { ...x.contract!, clubId: partner.id } }));
    const atHome = strip(loaned, (x) => x);
    // unterschiedliche Trainingspläne, damit Stammverein und Partner verschieden wirken
    const plan = (intensity: 'hard' | 'recovery') => [0, 1, 2].map(() => ({ focus: 'athletics' as const, intensity }));
    const hard = (w: World) => updateClub(updateClub(w, partner.id, (c) => ({ ...c, training: { ...c.training, plan: plan('hard'), keep: true } })), up.id, (c) => ({ ...c, training: { ...c.training, plan: plan('recovery'), keep: true } }));
    expect(cond(runTraining(hard(loaned), monday))).toEqual(cond(runTraining(hard(asPartner), monday)));
    expect(cond(runTraining(hard(atHome), monday))).not.toEqual(cond(runTraining(hard(loaned), monday)));
  });
});

describe('E1-Entscheidungen (Matthias 10.12.): Versprechen ruhen, Partner kennt Förderspieler', () => {
  const season = base.season;
  const up = clubsOf(base, 1)[0], partner = clubsOf(base, 2)[0];
  const start = updateClub(base, up.id, (c) => ({ ...c, controller: { type: 'human' as const }, coop: { partnerId: partner.id, fromSeason: season, untilSeason: season, years: 1, minCount: 1, minStrength: 0, ice: 'none' as const, sentIds: [], strikes: 0 } }));
  const p0 = rosterOf(start, up.id).filter((p) => loanEligible(start, p, up.id) && p.position !== 'G').sort((a, b) => overall(a) - overall(b))[0];
  const promised = updatePlayer(start, p0.id, (x) => ({ ...x, contract: { ...x.contract!, promises: [{ type: 'top6F' as const, status: 'ok' as const, strikes: 0 }] } }));

  it('Versprechen ruhen während der Förderlizenz, ohne Förderlizenz wird geprüft', () => {
    const loaned = sendOnLoan(promised, up.id, p0.id).world;
    const pr = (w: World) => w.players.find((x) => x.id === p0.id)!.contract!.promises[0];
    let a = loaned, b = promised;
    for (let i = 0; i < 3; i++) { a = checkContractPromises(a); b = checkContractPromises(b); }
    expect(pr(a)).toMatchObject({ status: 'ok', strikes: 0 });
    // zu Hause (nicht in den ersten zwei Reihen) wäre es gebrochen
    const plan = clubOf(b, up.id)!.matchplan!;
    if (!plan.forwardLines.slice(0, 2).flat().includes(p0.id)) expect(pr(b).status).toBe('broken');
  });
  it('Partner kennt aufgenommene Förderspieler wie eigene, solange sie bei ihm spielen', () => {
    const w = sendOnLoan(start, up.id, p0.id).world;
    const p = w.players.find((x) => x.id === p0.id)!;
    expect(knownOwn(p, partner.id)).toBe(true);
    expect(aiPerceived(w, partner.id, p)).toBe(overall(p));
    expect(seenPotential(w, partner.id, p)).toBe(p.hidden.potential);
    const sc = updateScouting(w, w.date, []);
    if (sc.scouting[partner.id]) expect(sc.scouting[partner.id].knowledge[p.id]).toBe(400);
    // ohne Förderlizenz: nicht mehr wie ein eigener
    const back = updatePlayer(w, p0.id, (x) => { const { loan: _l, ...rest } = x; return rest as Player; });
    expect(knownOwn(back.players.find((x) => x.id === p0.id)!, partner.id)).toBe(false);
  });
});

describe('Vom Chat gesetzt (B20, B21, B27)', () => {
  const season = base.season;
  const up = clubsOf(base, 1)[0], partner = clubsOf(base, 2)[0];
  const withCoop = updateClub(base, up.id, (c) => ({ ...c, coop: { partnerId: partner.id, fromSeason: season, untilSeason: season, years: 1, minCount: 1, minStrength: 0, ice: 'none' as const, sentIds: [], strikes: 0 } }));
  it('B21: Förderlizenz auch für deutsche U23-Torhüter', () => {
    const g = rosterOf(withCoop, up.id).find((p) => p.position === 'G')!;
    const young = updatePlayer(withCoop, g.id, (x) => ({ ...x, birthDate: `${season - 20}-03-01`, nationalities: ['DE'] }));
    expect(loanEligible(young, young.players.find((x) => x.id === g.id)!, up.id)).toBe(true);
  });
  it('B20: Stärkegrenze für den Wechselwunsch nach dem Vertragsverein – beim Partner über der Grenze heißt nicht „will höher spielen“', () => {
    const p0 = rosterOf(withCoop, up.id).filter((p) => loanEligible(withCoop, p, up.id) && p.position !== 'G')[0];
    let w = updatePlayer(withCoop, p0.id, (x) => scaled(x, 140 / overall(x)));
    w = updatePlayer(w, p0.id, (x) => ({ ...x, loan: { clubId: partner.id, since: w.date } }));
    const p = w.players.find((x) => x.id === p0.id)!;
    expect(aboveLeagueCap(w, p, partner.id)).toBe(true);
    expect(aboveLeagueCap(w, p)).toBe(false);
  });
  it('B27: Fans zählen nur Eigengewächse in der Aufstellung (mit COOP); ohne COOP alle unter Vertrag', () => {
    const club = clubOf(withCoop, up.id)!;
    const plan = club.matchplan!;
    const dressed = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
    const bench = rosterOf(withCoop, up.id).filter((p) => !dressed.has(p.id)).slice(0, 6);
    expect(bench.length).toBeGreaterThan(0);
    let w = withCoop;
    for (const p of bench) w = updatePlayer(w, p.id, (x) => ({ ...x, youthClub: up.id }));
    const core = (x: World) => fansChange(x, clubOf(x, up.id)!, null).fans;
    expect(core(w)).toEqual(core(withCoop));
    undo = LAB.applyParams({ 'K18.COOP': false });
    expect(core(w)).not.toEqual(core(withCoop));
  });
});
