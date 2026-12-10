/** K-18 Stufe 2 „Eigene Jugend“: Einsatzverein, Ausbildungsentschädigung, Schalter */
import { describe, expect, it, afterEach } from 'vitest';
import { feeAmount, feeDue, feeFor, sign, levelOfClub, rosterOf, squadOf, playClubId, clubOf, updatePlayer, overall, K18, K18_STAGE2 } from '@ehm/core';
import { NO_PERKS } from '@ehm/schema';
import type { Offer, Player, World } from '@ehm/schema';
import { generateWorld, LAB } from '@ehm/data';

const base = generateWorld(2026);
const clubsOf = (w: World, lv: number) => w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
let undo: (() => void) | null = null;
afterEach(() => { undo?.(); undo = null; });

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
  it('fällig nur für Eigengewächse unter Vertrag beim Ausbildungsverein, bis U23, nicht für den Ausbildungsverein selbst', () => {
    const { world: w, p } = homegrown(base, home.id, base.season - 20, 11);
    expect(feeDue(w, p, other.id)).toEqual({ amount: K18.FEE_TABLE[1][2], to: home.id });
    expect(feeFor(w, p, third.id)).toBe(K18.FEE_TABLE[1][2] * K18.FEE_LEVEL[3]);
    expect(feeDue(w, p, home.id)).toBeNull();
    // vereinslos (nicht verlängert): frei
    expect(feeDue(w, { ...p, contract: null }, other.id)).toBeNull();
    // schon einmal gewechselt: Vertrag bei einem dritten Verein bzw. Entschädigung schon gezahlt
    expect(feeDue(w, { ...p, contract: { ...p.contract!, clubId: second.id } }, other.id)).toBeNull();
    expect(feeDue(w, { ...p, feePaid: true }, other.id)).toBeNull();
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
    expect(q.feePaid).toBe(true);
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
