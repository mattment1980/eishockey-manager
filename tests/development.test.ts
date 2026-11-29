/** Tests: Spielerentwicklung, Alterung, Nachwuchsjahrgang */
import { describe, it, expect } from 'vitest';
import { WorldSchema } from '@ehm/schema';
import {
  playDays, overall, ageOn, developSummer, devFactors, talentSpeed, youthOf, signYouth, ovrChange, attrChange,
  devCapOfClub, aboveLeagueCap, offerUtility, standardTerms, DEV,
} from '@ehm/core';
import { generateWorld, advanceOffseason, offseasonPhase, youthIntake, exportWorldJson, importWorldJson } from '@ehm/data';

describe('Spielerentwicklung', () => {
  it('Junge mit Lücke zum Potenzial wachsen im Sommer, Ältere bauen ab', () => {
    const w = generateWorld(91, { singleLeague: true });
    const { world: after } = developSummer(w, w.season + 1);
    const young = w.players.filter((p) => ageOn(p.birthDate, w.date) <= 20 && p.hidden.potential - overall(p) > 15);
    const old = w.players.filter((p) => ageOn(p.birthDate, w.date) >= 33 && p.position !== 'G');
    const delta = (list: typeof young) => list.reduce((s, p) => s + overall(after.players.find((x) => x.id === p.id)!) - overall(p), 0) / list.length;
    expect(young.length).toBeGreaterThan(5);
    expect(old.length).toBeGreaterThan(5);
    expect(delta(young)).toBeGreaterThan(2);
    expect(delta(old)).toBeLessThan(-1);
  });

  it('Talent beschleunigt die Entwicklung', () => {
    expect(talentSpeed(130)).toBeGreaterThan(talentSpeed(100));
    expect(talentSpeed(100)).toBeGreaterThan(talentSpeed(75));
    const w = generateWorld(92, { singleLeague: true });
    const p = w.players.find((x) => ageOn(x.birthDate, w.date) <= 21)!;
    const hi = devFactors(w, { ...p, hidden: { ...p.hidden, potential: 140 } }, w.date);
    const lo = devFactors(w, { ...p, hidden: { ...p.hidden, potential: 80 } }, w.date);
    expect(hi.total).toBeGreaterThan(lo.total);
  });

  it('entwickelt monatlich während der Saison und zeigt die Veränderung seit Saisonbeginn', () => {
    let w = generateWorld(93, { singleLeague: true });
    w = playDays(w, 30); // bis in den Dezember
    const p = w.players.find((x) => x.contract && ageOn(x.birthDate, w.date) <= 21)!;
    expect(p.dev.history.length).toBeGreaterThanOrEqual(2);
    expect(ovrChange(p)).not.toBeUndefined();
    expect(attrChange(p, 'skating')).not.toBeUndefined();
  });
});

describe('Entwicklungsgrenze je Liga', () => {
  const w = generateWorld(2026);
  const club = (leagueId: string) => w.clubs.find((c) => c.leagueId === leagueId)!;
  it('Grenze nur unterhalb der 1. Liga; eine einzelne Liga hat keine', () => {
    expect(devCapOfClub(w, club('de-1').id)).toBeNull();
    expect(devCapOfClub(w, club('de-2').id)).toBe(DEV.LEVEL_CAP[2]);
    expect(devCapOfClub(w, club('de-3s').id)).toBe(DEV.LEVEL_CAP[3]);
    const single = generateWorld(91, { singleLeague: true });
    expect(devCapOfClub(single, single.clubs[0].id)).toBeNull();
  });
  it('über der Grenze stagniert der Spieler im Sommer – in der 1. Liga wächst er weiter', () => {
    const ol = club('de-3s');
    const base = w.players.find((p) => p.contract?.clubId === ol.id && ageOn(p.birthDate, w.date) <= 21 && p.position !== 'G')!;
    // künstlich über die Grenze heben (alle Feldspielerwerte), Potenzial deutlich darüber
    const lift = (p: typeof base) => ({ ...p, skater: Object.fromEntries(Object.entries(p.skater).map(([k, v]) => [k, v + 40])) as typeof p.skater, hidden: { ...p.hidden, potential: 170 } });
    const strong = lift(base);
    expect(overall(strong)).toBeGreaterThan(DEV.LEVEL_CAP[3]);
    const hbl = club('de-1');
    const inHbl = { ...strong, contract: { ...strong.contract!, clubId: hbl.id } };
    const ww = { ...w, players: w.players.map((p) => (p.id === base.id ? strong : p)) };
    const wh = { ...w, players: w.players.map((p) => (p.id === base.id ? inHbl : p)) };
    const grow = (x: typeof ww) => overall(developSummer(x, x.season + 1).world.players.find((p) => p.id === base.id)!) - overall(strong);
    expect(grow(wh)).toBeGreaterThan(grow(ww) + 3);
    expect(devFactors(ww, strong, w.date).capped).toBe(true);
    expect(aboveLeagueCap(ww, strong)).toBe(true);
  });
  it('über der Grenze bewertet er Angebote aus der eigenen Liga schlechter', () => {
    const ol = club('de-3s'), ol2 = w.clubs.find((c) => c.leagueId === 'de-3s' && c.id !== ol.id)!;
    const base = w.players.find((p) => p.contract?.clubId === ol.id && p.position !== 'G')!;
    const strong = { ...base, skater: Object.fromEntries(Object.entries(base.skater).map(([k, v]) => [k, v + 40])) as typeof base.skater };
    const terms = standardTerms(w, strong, ol2, 1);
    const ww = { ...w, players: w.players.map((p) => (p.id === base.id ? strong : p)) };
    const u = offerUtility(ww, strong, ol2.id, terms, w.season + 1);
    // gleiche Welt ohne höhere spielende Liga: keine Grenze, kein Wechselwunsch
    const flat = { ...ww, leagues: ww.leagues.map((l) => (l.level < 3 ? { ...l, playable: false } : l)) };
    expect(aboveLeagueCap(ww, strong, ol2.id)).toBe(true);
    expect(aboveLeagueCap(flat, strong, ol2.id)).toBe(false);
    expect(offerUtility(flat, strong, ol2.id, terms, w.season + 1) - u).toBeGreaterThan(0.25);
  });
});

describe('Nachwuchsjahrgang', () => {
  it('jeder Verein bekommt Talente, KI entscheidet sofort, der Manager selbst', () => {
    let w = generateWorld(94, { singleLeague: true });
    const me = w.clubs[0].id;
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) };
    w = youthIntake(w, w.season + 1);
    expect(youthOf(w, me).length).toBeGreaterThanOrEqual(4);
    for (const c of w.clubs.filter((x) => x.id !== me)) expect(youthOf(w, c.id).length).toBe(0);
    const youngsters = w.players.filter((p) => p.id.startsWith(`py${w.season + 1}-`));
    expect(youngsters.length).toBeGreaterThanOrEqual(w.clubs.length * 4);
    expect(youngsters.every((p) => { const a = ageOn(p.birthDate, `${w.season + 1}-07-15`); return a >= 16 && a <= 18; })).toBe(true);
    const pick = youthOf(w, me)[0];
    const r = signYouth(w, pick.id);
    expect(r.error).toBeUndefined();
    expect(r.world.players.find((p) => p.id === pick.id)!.contract!.clubId).toBe(me);
  });

  it('Sommerpause: Jahrgang im Sommertraining, offene Talente werden beim Saisonwechsel frei', () => {
    let w = generateWorld(95, { singleLeague: true });
    const me = w.clubs[0].id;
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) };
    w = playDays(w, 400);
    while (offseasonPhase(w) !== null && w.offseason?.phase !== 3) w = advanceOffseason(w);
    expect(youthOf(w, me).length).toBeGreaterThan(0);
    // Tag der Leistungstests: Ergebnisse für den eigenen Kader, ohne Einzelmeldungen vorab
    const td = w.offseason!.testDay!;
    expect(td.clubId).toBe(me);
    expect(td.seen).toBe(false);
    expect(td.lines.length).toBeGreaterThan(15);
    expect(td.lines.some((l) => Object.keys(l.attrs).length > 0)).toBe(true);
    expect(w.market.news.some((n) => n.text.startsWith('Sommertraining:') || n.text.startsWith('Entwicklungssprung:'))).toBe(false);
    w = advanceOffseason(w); // Saisonwechsel
    expect(youthOf(w, me).length).toBe(0);
    expect(WorldSchema.safeParse(w).success).toBe(true);
  });

  it('migriert v7-Spielstände', () => {
    const w = generateWorld(96, { singleLeague: true });
    const raw = JSON.parse(exportWorldJson(w));
    raw.schemaVersion = 7;
    for (const p of raw.players) { delete p.dev; delete p.youthClub; }
    const res = importWorldJson(JSON.stringify(raw));
    expect(res.ok).toBe(true);
    if (res.ok) expect(Object.keys(res.world.players[0].dev.ref).length).toBeGreaterThan(0);
  });
});
