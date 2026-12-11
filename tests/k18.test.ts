/** K-18 Stufe 1: Mindeststandard, Saisonalter, Abgang, Erstverhandlungsrecht, KI-Kaderplanung, Schalter */
import { describe, expect, it, afterEach } from 'vitest';
import {
  marketAge, seasonOfDate, ageOn, youngMaxAge, standardItems, standardLevelOf, meetsStandard, belowYouthLicence, standardPenalty, fillStrength,
  availability, firstTalkUntil, youngNeed, fillsNeed, afterSigning, countingShare, slotValue, slotAlternative, fourthLineLevel, aiYouthDecisions,
  levelOfClub, updateClub, rosterOf, youthOf, K18, familyOf, CONFIG, overall, partnerShare,
} from '@ehm/core';
import type { Player, World } from '@ehm/schema';
import { generateWorld, LAB, academyAtStandard } from '@ehm/data';

const base = generateWorld(2026);
const clubsOf = (w: World, lv: number) => w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
let undo: (() => void) | null = null;
afterEach(() => { undo?.(); undo = null; });

describe('Saisonalter in Markt und Planung (3b)', () => {
  it('Saison zu einem Datum: Wechsel am 01.08.; Saisonalter = Saison − Geburtsjahr', () => {
    expect(seasonOfDate('2026-08-01')).toBe(2026);
    expect(seasonOfDate('2027-07-31')).toBe(2026);
    expect(marketAge('2004-12-30', '2026-09-01')).toBe(22);
    expect(marketAge('2004-01-02', '2027-03-01')).toBe(22);
    // Tagesalter wäre im März 23 – das Saisonalter springt erst am Saisonwechsel
    expect(ageOn('2004-01-02', '2027-03-01')).toBe(23);
    expect(marketAge('2004-01-02', '2027-08-01')).toBe(23);
  });
  it('Segment „jung“ = U23 der Regel (einen Jahrgang schmaler); Schalter aus: Tagesalter und alte Grenze', () => {
    const p = { ...base.players.find((x) => x.position === 'C' && x.nationalities.includes('DE'))!, birthDate: '2003-03-01' };
    expect(youngMaxAge(CONFIG.SALARY_MARKET.YOUNG_MAX)).toBe(K18.AGE_U23);
    expect(familyOf({ date: '2026-09-01' }, p).endsWith(':b')).toBe(true); // Saisonalter 23 → beste Jahre
    undo = LAB.applyParams({ 'K18.SEASON_AGE': false });
    expect(youngMaxAge(CONFIG.SALARY_MARKET.YOUNG_MAX)).toBe(CONFIG.SALARY_MARKET.YOUNG_MAX);
    expect(marketAge('2004-01-02', '2027-03-01')).toBe(23);
    expect(familyOf({ date: '2026-09-01' }, p).endsWith(':j')).toBe(true); // Tagesalter 23 → jung (alt)
  });
});

describe('Mindeststandard (1k) und Lizenzschwelle (1i)', () => {
  it('Startwelt: alle Akademien der Liga 1 und 2 erfüllen ihren Standard; Liga 3 hat keinen', () => {
    for (const lv of [1, 2]) for (const c of clubsOf(base, lv)) { expect(standardLevelOf(base, c)).toBe(lv); expect(meetsStandard(base, c)).toBe(true); }
    for (const c of clubsOf(base, 3)) expect(standardLevelOf(base, c)).toBeNull();
  });
  it('Auflagen je Liga: Liga 1 zusätzlich Leistungszentrum und Gastfamilien; KI ohne einzelne Nachwuchstrainer', () => {
    const c1 = clubsOf(base, 1)[0], c2 = clubsOf(base, 2)[0];
    expect(standardItems(base, c1, 1).map((x) => x.key)).toEqual(['helpers', 'center', 'housing']);
    expect(standardItems(base, c2, 2).map((x) => x.key)).toEqual(['helpers']);
    const human = { ...c1, controller: { type: 'human' as const } };
    expect(standardItems(base, human, 1).map((x) => x.key)).toContain('coaches');
  });
  it('darunter: unter der Lizenzschwelle, Strafe nach Stellschraube (Standard 0)', () => {
    const c = clubsOf(base, 1)[0];
    const w = updateClub(base, c.id, (x) => ({ ...x, academy: { ...x.academy, center: 0 } }));
    const low = w.clubs.find((x) => x.id === c.id)!;
    expect(meetsStandard(w, low)).toBe(false);
    expect(belowYouthLicence(w, low)).toBe(true);
    expect(standardPenalty(w, low)).toBe(K18.STANDARD_PENALTY[1]);
    undo = LAB.applyParams({ 'K18.STANDARD_PENALTY.1': 50_000 });
    expect(standardPenalty(w, low)).toBe(50_000);
    expect(standardPenalty(base, c)).toBe(0);
  });
  it('Frist für Aufsteiger: im Fristjahr gilt die Schwelle der alten Liga', () => {
    const c = clubsOf(base, 1)[0];
    let w = updateClub(base, c.id, (x) => ({ ...x, academy: { ...x.academy, center: 0, housing: 'none' as const, standardGrace: { until: base.season, level: 2 } } }));
    let cur = w.clubs.find((x) => x.id === c.id)!;
    expect(standardLevelOf(w, cur)).toBe(2);
    expect(meetsStandard(w, cur)).toBe(true);
    // nach der Frist gilt der Standard der Liga 1
    w = { ...w, season: w.season + 1 };
    cur = w.clubs.find((x) => x.id === c.id)!;
    expect(standardLevelOf(w, cur)).toBe(1);
    expect(meetsStandard(w, cur)).toBe(false);
  });
  it('Strategie „standard“: genau auf dem Mindeststandard; Schalter aus: Schwelle ist der Mindestbetrag', () => {
    const c = clubsOf(base, 1)[3];
    const at = academyAtStandard(base, c, 1);
    const w = { ...base, clubs: base.clubs.map((x) => (x.id === c.id ? at : x)) };
    expect(meetsStandard(w, at)).toBe(true);
    expect(at.academy.center).toBe(1);
    expect(at.academy.equipment).toBe('basic');
    undo = LAB.applyParams({ 'K18.STANDARD': false });
    expect(standardLevelOf(w, at)).toBeNull();
  });
  it('Platzhalter-Stärke folgt der U20 der Akademie (minus Abstand)', () => {
    const c = clubsOf(base, 1)[0];
    const s = c.academy.strength.u20!;
    expect(fillStrength(base, c).skater).toBeCloseTo((s.off + s.def) / 2 - K18.FILL_GAP);
  });
});

describe('Erstverhandlungsrecht (3f)', () => {
  /** Eigengewächs im letzten Vertragsjahr bei seinem Ausbildungsverein */
  const setup = (date: string) => {
    const club = clubsOf(base, 2)[0], other = clubsOf(base, 2)[1];
    const p = rosterOf(base, club.id).find((x) => x.position !== 'G')!;
    const w: World = { ...base, date, players: base.players.map((x) => (x.id === p.id ? { ...x, youthClub: club.id, nextContract: null, contract: { ...x.contract!, untilSeason: base.season } } : x)) };
    return { w, p: w.players.find((x) => x.id === p.id)!, club, other };
  };
  it('bis zum Stichtag verhandelt nur der Ausbildungsverein; danach auch andere', () => {
    const a = setup(`${base.season}-12-01`);
    expect(firstTalkUntil(a.w, a.p)).toBe(`${base.season}-12-31`);
    expect(availability(a.w, a.p, a.club.id).ok).toBe(true);
    const no = availability(a.w, a.p, a.other.id);
    expect(no.ok).toBe(false);
    if (!no.ok) expect(no.reason).toContain('Erstverhandlungsrecht');
    const b = setup(`${base.season + 1}-01-02`);
    expect(firstTalkUntil(b.w, b.p)).toBeNull();
    expect(availability(b.w, b.p, b.other.id).ok).toBe(true);
  });
  it('gilt nicht für fremde Spieler; Schalter aus: wie bisher ab 1. November', () => {
    const a = setup(`${base.season}-12-01`);
    const foreign = { ...a.p, youthClub: null };
    expect(firstTalkUntil(a.w, foreign)).toBeNull();
    undo = LAB.applyParams({ 'K18.FIRST_TALK': false });
    expect(availability(a.w, a.p, a.other.id).ok).toBe(true);
  });
});

describe('KI-Kaderplanung (4a, 4d, 4e)', () => {
  const y = (year: number, over: Partial<Player> = {}): Player => ({ ...base.players.find((p) => p.position === 'C')!, id: `y${year}${Math.random()}`, birthDate: `${year}-04-01`, nationalities: ['DE'], ...over });
  it('Zielbestand 4: Liga 1 höchstens ein U24, Liga 2 mindestens drei U21', () => {
    const n1 = youngNeed([y(2004), y(2003), y(2003)], K18.SLOTS[1], 1, 2026, 'DE');
    expect(n1.have).toBe(2);
    expect(n1.open).toBe(2);
    expect(n1.u24Free).toBe(false);
    const n2 = youngNeed([y(2004), y(2005), y(2006)], K18.SLOTS[2], 2, 2026, 'DE');
    expect(n2.open).toBe(1);
    expect(n2.openU21).toBe(2);
    // nur noch U21-Plätze offen: ein U23 füllt nichts, ein U21 schon
    expect(fillsNeed(y(2004), n2, 2026, 'DE')).toBe(false);
    expect(fillsNeed(y(2007), n2, 2026, 'DE')).toBe(true);
    expect(afterSigning(y(2007), n2, 2026, 'DE').open).toBe(0);
    expect(youngNeed([], undefined, 3, 2026, 'DE').open).toBe(0);
  });
  it('Altersklippe: Pflichtwert nur für Jahre, in denen der Spieler zählt', () => {
    expect(countingShare(y(2004), 2, 2026, 'DE', K18.SLOTS[2])).toBe(0.5); // 2026 U23, 2027 raus
    expect(countingShare(y(2004), 2, 2026, 'DE', K18.SLOTS[1])).toBe(1); // 2027 als U24
    expect(countingShare(y(2007), 3, 2026, 'DE', K18.SLOTS[2])).toBe(1);
  });
  it('Pflichtwert aus der Alternative des Platzes: Platzhalter der Akademie bzw. drei Reihen', () => {
    const c = clubsOf(base, 1)[0];
    const byId = new Map(base.players.map((p) => [p.id, p]));
    const ref = fourthLineLevel(c, byId);
    expect(slotAlternative(base, c, 1, ref, byId)).toBeCloseTo(Math.min(ref, fillStrength(base, c).skater));
    expect(slotValue(base, c, 1, byId)).toBeGreaterThan(0);
    // unter der Lizenzschwelle: Alternative sind drei Reihen (über dem Platzhalter, unter der vierten Reihe)
    const w = updateClub(base, c.id, (x) => ({ ...x, academy: { ...x.academy, helpers: 0 } }));
    const low = w.clubs.find((x) => x.id === c.id)!;
    const alt3 = slotAlternative(w, low, 1, ref, byId);
    expect(alt3).toBeLessThan(ref);
  });
  it('Übernahme nach Wert: starkes Talent ja, schwaches nein; AI_PLAN aus: feste Zahl nach Potenzial', () => {
    const c = clubsOf(base, 1)[0];
    const pool = base.players.filter((p) => !p.contract && !p.youth && p.position !== 'G').slice(0, 2);
    const mk = (p: Player, q: number, pot: number): Player => {
      const f = q / Math.max(1, overall(p));
      return { ...p, youthClub: c.id, birthDate: `${base.season - 16}-02-02`, nationalities: ['DE'], position: 'C', skater: Object.fromEntries(Object.entries(p.skater).map(([k, v]) => [k, Math.max(1, Math.min(200, Math.round(v * f)))])) as Player['skater'], hidden: { ...p.hidden, potential: pot } };
    };
    const strong = mk(pool[0], 95, 150), weak = mk(pool[1], 40, 60);
    const w: World = { ...base, players: base.players.map((p) => (p.id === strong.id ? strong : p.id === weak.id ? weak : p)) };
    expect(youthOf(w, c.id).length).toBe(2);
    const after = aiYouthDecisions(w, c.id);
    expect(after.players.find((p) => p.id === strong.id)!.contract?.clubId).toBe(c.id);
    expect(after.players.find((p) => p.id === weak.id)!.contract).toBeNull();
    expect(after.players.find((p) => p.id === weak.id)!.youthClub).toBeNull();
  });

  it('O-40 d: bei vollem Kader übernimmt die KI ein Talent nur mit Kooperation (Förderlizenz zum Saisonstart)', () => {
    const c = clubsOf(base, 1)[0];
    const byId = new Map(base.players.map((p) => [p.id, p]));
    const ref = fourthLineLevel(c, byId);
    const filler = base.players.find((p) => p.contract?.clubId === c.id && p.position === 'C')!;
    const pad = Array.from({ length: 40 }, (_, i) => ({ ...filler, id: `pad${i}`, contract: { ...filler.contract!, untilSeason: base.season + 3 } }));
    const t0 = base.players.filter((p) => !p.contract && !p.youth && p.position !== 'G')[5];
    const f = (ref + 10) / Math.max(1, overall(t0));
    const talent: Player = { ...t0, youthClub: c.id, birthDate: `${base.season - 16}-02-02`, nationalities: ['DE'], position: 'C', skater: Object.fromEntries(Object.entries(t0.skater).map(([k, v]) => [k, Math.max(1, Math.min(200, Math.round(v * f)))])) as Player['skater'], hidden: { ...t0.hidden, potential: ref + 50 } };
    const full: World = { ...base, players: [...base.players.map((p) => (p.id === talent.id ? talent : p)), ...pad] };
    expect(aiYouthDecisions(full, c.id).players.find((p) => p.id === talent.id)!.contract?.clubId ?? null).toBeNull();
    const partner = clubsOf(base, 2)[0];
    const coop = { partnerId: partner.id, fromSeason: base.season + 1, untilSeason: base.season + 1, years: 1, minCount: 1, minStrength: 0, ice: 'none' as const, sentIds: [], strikes: 0 };
    const withCoop: World = { ...full, clubs: full.clubs.map((x) => (x.id === c.id ? { ...x, coop } : x)) };
    expect(aiYouthDecisions(withCoop, c.id).players.find((p) => p.id === talent.id)!.contract?.clubId).toBe(c.id);
  });

  it('O-40 b: Gehaltsanteil des Partners nach seinem Gehaltsniveau (höchstens die Hälfte)', () => {
    expect(partnerShare(2, 1)).toBeCloseTo(K18.COOP_SALARY_SHARE / 2);
    expect(partnerShare(1, 1)).toBeCloseTo(K18.COOP_SALARY_SHARE);
    expect(partnerShare(1, 2)).toBeCloseTo(K18.COOP_SALARY_SHARE);
  });

  it('O-37: Talent heute klar unter der Alternative, aber mit hohem Potenzial wird übernommen (Horizont bis U23, Erwartungswert), mit niedrigem nicht', () => {
    const c = clubsOf(base, 1)[0];
    const byId = new Map(base.players.map((p) => [p.id, p]));
    // Pflichtplätze voll besetzt annehmen: nur die vierte Reihe zählt als Alternative
    const ref = fourthLineLevel(c, byId);
    const pool = base.players.filter((p) => !p.contract && !p.youth && p.position !== 'G').slice(2, 4);
    const mk = (p: Player, q: number, pot: number): Player => {
      const f = q / Math.max(1, overall(p));
      return { ...p, youthClub: c.id, birthDate: `${base.season - 16}-02-02`, nationalities: ['DE'], position: 'C', skater: Object.fromEntries(Object.entries(p.skater).map(([k, v]) => [k, Math.max(1, Math.min(200, Math.round(v * f)))])) as Player['skater'], hidden: { ...p.hidden, potential: pot } };
    };
    // heute deutlich unter der Alternative: in den drei Vertragsjahren bleibt die Schätzung darunter (alter Wert 0), bis U23 nicht
    const floor = Math.min(ref, slotAlternative(base, c, 1, ref, byId));
    const hi = mk(pool[0], floor - 30, floor + 70), lo = mk(pool[1], floor - 30, floor - 20);
    const w: World = { ...base, players: base.players.map((p) => (p.id === hi.id ? hi : p.id === lo.id ? lo : p)) };
    const after = aiYouthDecisions(w, c.id);
    expect(after.players.find((p) => p.id === hi.id)!.contract?.clubId).toBe(c.id);
    expect(after.players.find((p) => p.id === lo.id)!.contract?.clubId ?? null).not.toBe(c.id);
  });
});
