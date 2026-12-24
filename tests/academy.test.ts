/** Tests: Jugendarbeit (S-01) – Akademie, Kosten, Bauten, Kader U17/U20, Nachwuchsligen, Kaderplanung, Hochziehen */
import { describe, it, expect } from 'vitest';
import type { World } from '@ehm/schema';
import { CONFIG,
  academyCost, youthTarget, orderBuild, finishBuilds, nextBuild, poolPerYear, academyIndices, youthPlayers, youthLeagueOf,
  playYouthRounds, youthRoundDate, finishYouthSeason, tempUp, expireTempUps, rosterCount, availability, upCount, ageOn,
  ACADEMY, helperFactor, setHelpers, devFactors, youthOf, levelOfClub, meetsStandard,
  BASIS, basisStrength, setFocus, focusShare, homegrownDiscount, HOMEGROWN_DISCOUNT, aboveLeagueCap, marketSalary, offerUtility, standardTerms,
  resolvePending, pendingCtx, youthRubric, noteYouth,
  boardingPlaces, ACADEMY as AC,
  POACH, rollApproaches, resolveApproach, pendingApproach, checkPromises, poachTalent, poachChance, topTalents, trainingFee, realStars, addDays, academyAtStandard, applyYouthPlans } from '@ehm/core';
import { generateWorld, ensureAcademy, youthYear, exportWorldJson, importWorldJson } from '@ehm/data';
import { human60 } from './fixtures.ts';

const fresh = (seed = 31): { w: World; me: string } => {
  let w = generateWorld(seed, { singleLeague: true });
  const me = w.clubs[0].id;
  w = ensureAcademy({ ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) });
  return { w, me };
};

describe('Akademie', () => {
  it('Startausstattung im bisherigen Jugendbudget, Indizes 1–20, Kader U17/U20 nur beim Manager', () => {
    const { w, me } = fresh();
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      // Untergrenze: Basis-Teams, beide Jugendteams und einfache Ausrüstung lassen sich nicht abspecken
      const floor = ACADEMY.BASIS_AGE_GROUPS * ACADEMY.BASIS_TEAM_COST + ACADEMY.TEAM_COST[c.academy.tiers.u17] + ACADEMY.TEAM_COST[c.academy.tiers.u20] + ACADEMY.EQUIPMENT_COST.basic + 2 * ACADEMY.HELPER_COST;
      // K-18 6b: Startakademien erfüllen den Mindeststandard ihrer Liga – auch wenn das über dem bisherigen Jugendbudget liegt
      const standard = academyCost(academyAtStandard(w, c, levelOfClub(w, c.id)), w.season).total;
      // 15 % Luft: Der Etat wird nach dem Einrichten der Akademie noch einmal an das Geld angepasst
      expect(academyCost(c, w.season).total).toBeLessThanOrEqual(Math.max(youthTarget(c) * 1.15, floor, standard));
      expect(meetsStandard(w, c)).toBe(true);
      const i = academyIndices(w, c);
      for (const v of [i.inflow, i.talent, i.dev, i.reputation]) { expect(v).toBeGreaterThanOrEqual(1); expect(v).toBeLessThanOrEqual(20); }
    }
    expect(youthPlayers(w, me, 'u17').length).toBeGreaterThan(10);
    expect(youthPlayers(w, me, 'u20').length).toBeGreaterThan(10);
    expect(youthPlayers(w, me).length).toBeLessThanOrEqual(2 * ACADEMY.ROSTER);
    // KI-Vereine: nur die Top-Talente (Abwerbung), keine Kader
    for (const c of w.clubs.filter((x) => x.id !== me && x.matchplan)) expect(youthPlayers(w, c.id).length).toBe(POACH.TOP_PER_CLUB);
    // Jugendspieler sind nicht auf dem Markt und zählen nicht zum Profikader
    const y = youthPlayers(w, me)[0];
    expect(availability(w, y, w.clubs[1].id).ok).toBe(false);
    expect(youthOf(w, me).length).toBe(0);
  });

  it('größerer Pool mit mehr Eisflächen; Bau mit Rate, fertig zum Saisonstart', () => {
    const { w, me } = fresh();
    const club = w.clubs.find((c) => c.id === me)!;
    const two = { ...club, academy: { ...club.academy, rinks: 2 } };
    expect(poolPerYear(two)).toBeGreaterThan(poolPerYear({ ...club, academy: { ...club.academy, rinks: 1 } }));
    const before = academyCost(club, w.season + 1).total;
    const b = nextBuild(club, 'center') ?? nextBuild(club, 'rink');
    expect(b).not.toBeNull();
    const kind = nextBuild(club, 'center') ? 'center' : 'rink';
    const r = orderBuild(w, me, kind);
    expect(r.error).toBeUndefined();
    const c2 = r.world.clubs.find((c) => c.id === me)!;
    expect(c2.academy.builds.length).toBe(1);
    const ready = c2.academy.builds[0].ready;
    expect(ready.endsWith('-09-01')).toBe(true);
    expect(academyCost(c2, Number(ready.slice(0, 4))).total).toBeGreaterThan(before);
    const done = finishBuilds(r.world, ready).clubs.find((c) => c.id === me)!;
    expect(done.academy.builds.length).toBe(0);
    if (kind === 'center') expect(done.academy.center).toBe(club.academy.center + 1); else expect(done.academy.rinks).toBe(club.academy.rinks + 1);
  });

  it('Übungsleiter: Unterbesetzung bremst die Entwicklung der Jugendspieler', () => {
    const { w, me } = fresh();
    const p = youthPlayers(w, me, 'u20')[0];
    const few = setHelpers(w, me, 0), many = setHelpers(w, me, 12);
    expect(helperFactor(few.clubs.find((c) => c.id === me)!)).toBeLessThan(helperFactor(many.clubs.find((c) => c.id === me)!));
    expect(devFactors(few, p, w.date).total).toBeLessThan(devFactors(many, p, w.date).total);
  });
});

describe('Nachwuchsligen', () => {
  it('Spieltage im Wochenabstand, Tabellen und Statistik; Saisonende mit Meister', () => {
    const { w, me } = fresh(33);
    const lg0 = youthLeagueOf(w, me, 'u20')!;
    expect(lg0.rounds).toBeGreaterThan(0);
    let x = playYouthRounds(w, youthRoundDate(w, 4));
    const lg = youthLeagueOf(x, me, 'u20')!;
    expect(lg.played).toBe(5);
    expect(lg.rows.reduce((t, r) => t + r.gp, 0)).toBeGreaterThan(0);
    expect(youthPlayers(x, me, 'u20').some((p) => p.youth!.g > 0)).toBe(true);
    for (const t of ['u9', 'u11', 'u13', 'u15'] as const) expect(youthLeagueOf(x, me, t)!.played).toBeGreaterThan(0);
    x = finishYouthSeason(x, `${w.season + 1}-04-30`);
    expect(x.youth!.champions.length).toBe(x.youth!.leagues.length);
    expect(youthLeagueOf(x, me, 'u20')!.played).toBe(lg.rounds);
  });
});

describe('Kaderplanung und Hochziehen', () => {
  it('Jahrgang: Kandidaten mit Empfehlung, Umsetzung zum Saisonwechsel, Kader höchstens 23', () => {
    const { w: w0, me } = fresh(35);
    const season = w0.season + 1;
    let w = youthYear(w0, season);
    const cands = youthPlayers(w, me, 'cand');
    expect(cands.length).toBeGreaterThan(3);
    expect(youthPlayers(w, me).every((p) => p.youth!.keep !== null || p.youth!.team === 'u17' || p.youth!.team === 'u20')).toBe(true);
    // KI-Vereine übernehmen weiter direkt (Talente mit Fördervertrag oder vereinslos)
    expect(w.players.filter((p) => p.id.startsWith(`py${season}-`)).length).toBeGreaterThan(w.clubs.length);
    w = applyYouthPlans(w, season, `${season}-08-20`);
    expect(youthPlayers(w, me, 'cand').length).toBe(0);
    expect(youthPlayers(w, me, 'u17').length).toBeLessThanOrEqual(ACADEMY.ROSTER);
    expect(youthPlayers(w, me, 'u20').length).toBeLessThanOrEqual(ACADEMY.ROSTER);
    for (const p of youthPlayers(w, me, 'u17')) expect(season - Number(p.birthDate.slice(0, 4))).toBeLessThanOrEqual(16);
    expect(w.players.some((p) => p.contract?.clubId === me && p.youthClub === me)).toBe(true);
  });

  it('temporär hochziehen: ab 17, höchstens 3, zählt nicht zum Kader, endet nach Ablauf', () => {
    const { w: w0, me } = fresh(37);
    let w = w0;
    const before = rosterCount(w, me, w.season);
    const eligible = youthPlayers(w, me, 'u20').filter((p) => ageOn(p.birthDate, w.date) >= 17);
    for (const p of eligible.slice(0, 3)) { const r = tempUp(w, p.id); expect(r.error).toBeUndefined(); w = r.world; }
    expect(upCount(w, me)).toBe(3);
    expect(tempUp(w, eligible[3].id).error).toBeDefined();
    expect(rosterCount(w, me, w.season)).toBe(before);
    expect(w.players.filter((p) => p.contract?.clubId === me).length).toBe(before + 3);
    w = expireTempUps(w, '2099-01-01');
    expect(upCount(w, me)).toBe(0);
    expect(w.players.filter((p) => p.contract?.clubId === me).length).toBe(before);
  });

  it('Spielstand mit Jugend lässt sich speichern und laden', () => {
    const { w, me } = fresh(39);
    const r = importWorldJson(exportWorldJson(w));
    expect(r.ok).toBe(true);
    if (r.ok) expect(youthPlayers(r.world, me).length).toBe(youthPlayers(w, me).length);
    expect(levelOfClub(w, me)).toBeGreaterThan(0);
  });

  it('Basis: U9–U13 regional, U15 in vier Ligen nach Stärke; jedes Jahr rückt die Basis auf', () => {
    const { w, me } = fresh(41);
    const lgs = w.youth!.leagues;
    const u15 = lgs.filter((l) => l.team === 'u15').sort((a, b) => a.tier - b.tier);
    expect(u15.length).toBe(BASIS.U15_LEAGUES);
    const clubs = w.clubs.filter((c) => c.matchplan);
    expect(u15.reduce((n, l) => n + l.rows.length, 0)).toBe(clubs.length);
    const str = (id: string) => { const s = basisStrength(clubs.find((c) => c.id === id)!, 'u15'); return s.off + s.def + s.g; };
    const avg = (l: (typeof u15)[number]) => l.rows.reduce((n, r) => n + str(r.clubId), 0) / l.rows.length;
    expect(avg(u15[0])).toBeGreaterThan(avg(u15[u15.length - 1]));
    for (const t of ['u9', 'u11', 'u13'] as const) {
      const ids = lgs.filter((l) => l.team === t).flatMap((l) => l.rows.map((r) => r.clubId));
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBe(clubs.length);
    }
    const before = basisStrength(w.clubs.find((c) => c.id === me)!, 'u13');
    const w2 = youthYear(w, w.season + 1);
    const after = basisStrength(w2.clubs.find((c) => c.id === me)!, 'u15');
    expect(after.off + after.def + after.g).toBeGreaterThan(before.off + before.def + before.g - 3);
  });

  it('Philosophie: Wechsel wirkt über zwei Jahre, Offensiv-Schwerpunkt bringt mehr Stürmer', () => {
    const { w, me } = fresh(43);
    const w2 = setFocus(w, me, 'offense');
    const c = w2.clubs.find((x) => x.id === me)!;
    expect(focusShare(c, w.season)).toBe(0);
    expect(focusShare(c, w.season + 1)).toBeGreaterThan(0);
    expect(focusShare(c, w.season + 1)).toBeLessThan(1);
    expect(focusShare(c, w.season + 2)).toBe(1);
    // Vergleich zweier Akademien nach voller Umstellung
    const set = (f: 'offense' | 'defense') => { const x = setFocus(w, me, f); return { ...x, clubs: x.clubs.map((k) => (k.id === me ? { ...k, academy: { ...k.academy, focusSince: w.season - 5 } } : k)) }; };
    const count = (x: World) => { const y = youthYear(x, w.season + 1); return youthPlayers(y, me, 'cand').filter((p) => p.position === 'C' || p.position === 'LW' || p.position === 'RW').length; };
    let off = 0, def = 0;
    for (let i = 0; i < 4; i++) { const ws = { ...w, seed: w.seed + i } as World; off += count({ ...set('offense'), seed: ws.seed }); def += count({ ...set('defense'), seed: ws.seed }); }
    expect(off).toBeGreaterThan(def);
  });

  it('P-12 b6: Bindung macht die Verlängerung günstiger und das Angebot attraktiver, über der Ligagrenze nicht', () => {
    if (!CONFIG.P12.ON) return;
    const { w, me } = fresh(45);
    const pro = w.players.filter((p) => p.contract?.clubId === me && !p.youth && !aboveLeagueCap(w, p, me))[0];
    const withBond = (v: number) => ({ ...pro, bond: { clubId: me, since: w.date, value: v } });
    expect(homegrownDiscount(w, withBond(40), me)).toBe(0);
    expect(homegrownDiscount(w, withBond(80), me)).toBeGreaterThan(0.1);
    expect(homegrownDiscount(w, withBond(100), me)).toBeLessThanOrEqual(HOMEGROWN_DISCOUNT);
    const club = w.clubs.find((c) => c.id === me)!;
    const terms = standardTerms(w, pro, club, 1);
    expect(offerUtility(w, withBond(80), me, terms, w.season + 1)).toBeGreaterThan(offerUtility(w, withBond(30), me, terms, w.season + 1));
    expect(offerUtility(w, withBond(10), me, terms, w.season + 1)).toBeLessThan(offerUtility(w, withBond(30), me, terms, w.season + 1));
  });

  it('Eigengewächs: unter der Ligagrenze günstiger bei der Verlängerung, sonst nicht', () => {
    if (CONFIG.P12.ON) return;
    const { w, me } = fresh(45);
    // jüngster Profi des Vereins wird zum Eigengewächs erklärt
    const pro = w.players.filter((p) => p.contract?.clubId === me && !p.youth && !aboveLeagueCap(w, p, me)).sort((a, b) => b.birthDate.localeCompare(a.birthDate))[0];
    const own = pro && { ...pro, youthClub: me };
    expect(own).toBeDefined();
    expect(homegrownDiscount(w, own!, me)).toBe(HOMEGROWN_DISCOUNT);
    expect(HOMEGROWN_DISCOUNT).toBeGreaterThanOrEqual(0.15);
    expect(HOMEGROWN_DISCOUNT).toBeLessThanOrEqual(0.2);
    // fremder Verein bekommt keinen Rabatt, Spieler eines anderen Ausbildungsvereins auch nicht
    expect(homegrownDiscount(w, own!, w.clubs[1].id)).toBe(0);
    expect(homegrownDiscount(w, { ...own!, youthClub: w.clubs[1].id }, me)).toBe(0);
    // gleiches Angebot unter Marktgehalt ist für das Eigengewächs attraktiver
    const club = w.clubs.find((c) => c.id === me)!;
    const terms = { ...standardTerms(w, { ...own!, youthClub: null }, club, 1), salary: Math.round(marketSalary(w, own!) * (1 - HOMEGROWN_DISCOUNT)) };
    expect(standardTerms(w, own!, club, 1).salary).toBeLessThan(standardTerms(w, { ...own!, youthClub: null }, club, 1).salary);
    const a = offerUtility(w, own!, me, terms, w.season + 1);
    const b = offerUtility(w, { ...own!, youthClub: w.clubs[1].id }, me, terms, w.season + 1);
    expect(a).toBeGreaterThan(b);
  });
});

describe('Abwerbung (S-01b Teil 2)', () => {
  const star = (w: World, id: string, pot = 132): World => ({ ...w, players: w.players.map((p) => (p.id === id ? { ...p, hidden: { ...p.hidden, potential: pot } } : p)) });
  const bal = (w: World, id: string) => w.clubs.find((c) => c.id === id)!.finances.balance;
  /** Manager-Verein mit schwachem Ruf, ein KI-Verein mit sehr gutem: der fragt an */
  const setup = (seed: number) => {
    const { w: w0, me } = fresh(seed);
    const other = w0.clubs.find((c) => c.id !== me && c.matchplan)!.id;
    let w: World = { ...w0, clubs: w0.clubs.map((c) => (c.id === me ? { ...c, academy: { ...c.academy, reputation: 3 } } : c.id === other ? { ...c, academy: { ...c.academy, reputation: 18 } } : c)) };
    const p = youthPlayers(w, me, 'u20')[0];
    w = star(w, p.id);
    // alle anderen eigenen Jugendspieler unter die Anfrage-Schwelle
    w = { ...w, players: w.players.map((x) => (x.youthClub === me && x.youth && x.id !== p.id ? { ...x, hidden: { ...x.hidden, potential: 90 } } : x)) };
    return { w, me, other, pid: p.id };
  };
  /** Anfrage erzwingen: Fenster durchprobieren, bis eines trifft */
  const ask = (w: World): World => { for (let k = 0; k < 40; k++) { const x = rollApproaches(w, w.date, `t${k}`); if (x.clubs.some((c) => c.academy.approach)) return x; } throw new Error('keine Anfrage'); };

  it('Top-Talente: echte Spieler 15–19 bei den KI-Vereinen der Liga, Jahreswechsel flutet den Markt nicht', () => {
    const { w, me } = fresh(51);
    const tops = topTalents(w, me);
    expect(tops.length).toBe(POACH.TOP_PER_CLUB * w.clubs.filter((c) => c.matchplan && c.id !== me).length);
    for (const p of tops) { const a = w.season - Number(p.birthDate.slice(0, 4)); expect(a).toBeGreaterThanOrEqual(15); expect(a).toBeLessThanOrEqual(19); }
    const free = (x: World) => x.players.filter((p) => !p.contract && !p.youth && !p.youthClub).length;
    const w2 = youthYear(w, w.season + 1);
    expect(topTalents(w2, me).length).toBe(tops.length);
    // höchstens ein zusätzlicher Vereinsloser je KI-Verein aus den Top-Talenten (Rest wie bisher aus dem Jahrgang)
    const w0 = youthYear({ ...w, players: w.players.filter((p) => !(p.youth && p.youthClub !== me)) }, w.season + 1);
    expect(free(w2) - free(w0)).toBeLessThanOrEqual(w.clubs.length);
  });

  it('Anfrage: ziehen lassen bringt die feste Entschädigung, das Talent wechselt', () => {
    const { w: w0, me, other, pid } = setup(53);
    const w = ask(w0);
    const pa = pendingApproach(w, me)!;
    expect(pa.player.id).toBe(pid);
    expect(pa.fee).toBe(trainingFee(pa.player, w.season));
    expect(pa.fee).toBeGreaterThanOrEqual(10_000);
    expect(pa.fee).toBeLessThanOrEqual(60_000);
    const from = pa.from.id;
    const w2 = resolveApproach(w, me, 'release');
    const p = w2.players.find((x) => x.id === pid)!;
    expect(p.youthClub).toBe(from);
    expect(bal(w2, me) - bal(w, me)).toBe(pa.fee);
    expect(pendingApproach(w2, me)).toBeNull();
    expect(other).toBeDefined();
  });

  it('Anfrage: Fördergeld bindet ein Jahr, keine neue Anfrage', () => {
    const { w: w0, me, pid } = setup(55);
    const w = ask(w0);
    const pa = pendingApproach(w, me)!;
    const w2 = resolveApproach(w, me, 'bonus');
    expect(w2.players.find((x) => x.id === pid)!.youthClub).toBe(me);
    expect(bal(w, me) - bal(w2, me)).toBe(pa.bonus);
    let x = w2;
    for (let k = 0; k < 40; k++) x = rollApproaches(x, x.date, `b${k}`);
    expect(pendingApproach(x, me)).toBeNull();
  });

  it('Perspektive: bleibt er, muss er bis zum Stichtag hochgezogen werden – sonst geht er', () => {
    // Saat suchen, bei der er nach dem Versprechen bleibt
    for (const seed of [57, 59, 61, 63, 65, 67]) {
      const { w: w0, me, pid } = setup(seed);
      const w = ask(w0);
      const w2 = resolveApproach(w, me);
      const p = w2.players.find((x) => x.id === pid)!;
      if (p.youthClub !== me) continue;
      expect(p.youth!.promise).not.toBeNull();
      const w3 = checkPromises(w2, addDays(p.youth!.promise!.until, 1));
      expect(w3.players.find((x) => x.id === pid)!.youthClub).toBe(p.youth!.promise!.clubId);
      // gehalten: einmal hochgezogen → bleibt
      const kept = { ...w2, players: w2.players.map((x) => (x.id === pid ? { ...x, youth: { ...x.youth!, upAt: addDays(x.youth!.promise!.since, 5) } } : x)) };
      const w4 = checkPromises(kept, addDays(p.youth!.promise!.until, 1));
      expect(w4.players.find((x) => x.id === pid)!.youthClub).toBe(me);
      expect(w4.players.find((x) => x.id === pid)!.youth!.promise).toBeNull();
      return;
    }
    throw new Error('kein Fall, in dem er bleibt');
  });

  it('Abwerben durch den Manager: Angebot wirkt auf die Zusage, ein Versuch je Saison, Entschädigung an den Verein', () => {
    const { w, me } = fresh(69);
    const p = topTalents(w, me)[0];
    const none = poachChance(w, me, p, { promise: false, housing: false, money: 0 });
    const rich = poachChance(w, me, p, { promise: true, housing: false, money: 30_000 });
    expect(rich).toBeGreaterThan(none);
    const from = p.youthClub!;
    const r = poachTalent(w, me, p.id, { promise: true, housing: false, money: 1_000_000 });
    expect(r.error).toBeUndefined();
    expect(r.accepted).toBe(true);
    const moved = r.world.players.find((x) => x.id === p.id)!;
    expect(moved.youthClub).toBe(me);
    expect(moved.youth!.promise).not.toBeNull();
    expect(bal(r.world, from) - bal(w, from)).toBe(trainingFee(p, w.season));
    expect(poachTalent(r.world, me, topTalents(r.world, me)[0].id, { promise: false, housing: false, money: 0 }).error).toBeUndefined();
    const again = poachTalent(r.world, me, p.id, { promise: false, housing: false, money: 0 });
    expect(again.error).toBeDefined();
    expect(realStars(p)).toBeGreaterThan(0);
  });

  it('Nachwuchs-Events: betroffen ist ein eigener Jugendspieler, Wirkung auf Akademie und Spieler', () => {
    const { w: w0, me } = fresh(71);
    const y = youthPlayers(w0, me, 'u20')[0];
    const set = (defId: string): World => ({ ...w0, clubs: w0.clubs.map((c) => (c.id === me ? { ...c, events: { ...c.events, pending: { defId, date: w0.date, subjects: [y.id] } } } : c)) });
    const w = set('jugendEltern');
    expect(pendingCtx(w, me)?.ctx.subject?.id).toBe(y.id);
    const rep = w.clubs.find((c) => c.id === me)!.academy.reputation;
    const w2 = resolvePending(w, me, 'eiszeit');
    expect(w2.clubs.find((c) => c.id === me)!.academy.reputation).toBeLessThan(rep);
    expect(w2.players.find((p) => p.id === y.id)!.condition.morale).toBeGreaterThan(y.condition.morale);
    // Ex-Profi: ein Übungsleiter mehr
    const w3 = resolvePending({ ...w0, clubs: w0.clubs.map((c) => (c.id === me ? { ...c, events: { ...c.events, pending: { defId: 'jugendExProfi', date: w0.date, subjects: [] } } } : c)) }, me, 'ja');
    expect(w3.clubs.find((c) => c.id === me)!.academy.helpers).toBe(w0.clubs.find((c) => c.id === me)!.academy.helpers + 1);
  });

  it('Magazin-Rubrik Nachwuchs: mit Meilenstein im Zeitraum, sonst nur jede zweite Ausgabe mit Spielen', () => {
    const { w: w0, me } = fresh(73);
    expect(youthRubric(w0, me, 1, '2000-01-01', w0.date)).toBeNull();
    const w = noteYouth(w0, me, w0.date, 'jugendHoch', 'Hochgezogen', 'Max Muster spielt bei den Profis mit.', 'good');
    const r = youthRubric(w, me, 1, '2000-01-01', w0.date)!;
    expect(r.paras.some((p) => p.includes('Max Muster'))).toBe(true);
    expect(r.paras.join(' ')).not.toMatch(/\{\w+\}/);
  });

  it('Internatsplätze: begrenzt (klein 6), belegt beim Abwerben mit Platz, frei sobald er den Nachwuchs verlässt', () => {
    const { w: w0, me } = fresh(75);
    let w: World = { ...w0, clubs: w0.clubs.map((c) => (c.id === me ? { ...c, academy: { ...c.academy, housing: 'smallBoarding' as const } } : c)) };
    const club = () => w.clubs.find((c) => c.id === me)!;
    expect(boardingPlaces(w, club())).toEqual({ used: 0, total: AC.BOARDING_PLACES.smallBoarding });
    const rich = { promise: false, housing: true, money: 1_000_000 };
    const tops = topTalents(w, me);
    let n = 0;
    for (const p of tops) {
      const r = poachTalent(w, me, p.id, rich);
      if (r.error) { expect(r.error).toMatch(/Internatsplatz|voll/); break; }
      w = r.world; n++;
    }
    expect(boardingPlaces(w, club()).used).toBe(Math.min(n, AC.BOARDING_PLACES.smallBoarding));
    if (n >= AC.BOARDING_PLACES.smallBoarding) {
      const next = topTalents(w, me)[0];
      expect(poachTalent(w, me, next.id, rich).error).toBe('Kein Internatsplatz frei');
    }
    // einer wird Profi (verlässt den Nachwuchs) → Platz frei
    const b = w.players.find((p) => p.youth?.boarding && p.youthClub === me)!;
    w = { ...w, players: w.players.map((p) => (p.id === b.id ? { ...p, youth: null } : p)) };
    expect(boardingPlaces(w, club()).used).toBe(Math.min(n, AC.BOARDING_PLACES.smallBoarding) - 1);
  });
});

describe('O-68: Ende des Hochziehens beim Manager – Vorwarnung, Lücke sichtbar', async () => {
  const core = await import('@ehm/core');
  const { addDays, rosterOf, posGroup, tempUp, warnTempUpEnd, runCommand, ROSTER_MIN } = core;
  /** Manager-Verein mit genau der Mindestbesetzung, einer davon hochgezogener Stürmer, alle Stürmer und Verteidiger aufgestellt */
  const setup = () => {
    let w = human60();
    const club = core.humanClub(w)!;
    const youth = w.players.find((p) => p.youthClub === club.id && p.youth && p.youth.team !== 'cand' && posGroup(p.position) === 'F' && core.ageOn(p.birthDate, w.date) >= 17);
    if (!youth) return null;
    w = tempUp(w, youth.id).world;
    const mp = club.matchplan!;
    const keepF = rosterOf(w, club.id).filter((p) => posGroup(p.position) === 'F' && p.id !== youth.id).slice(0, ROSTER_MIN.F - 1);
    const keepD = rosterOf(w, club.id).filter((p) => posGroup(p.position) === 'D').slice(0, ROSTER_MIN.D);
    const keep = new Set([...keepF, ...keepD, youth].map((p) => p.id));
    w = { ...w, players: w.players.map((p) => (p.contract?.clubId === club.id && posGroup(p.position) !== 'G' && !keep.has(p.id) ? { ...p, contract: null } : p)) };
    const f = [youth, ...keepF].map((p) => p.id), d = keepD.map((p) => p.id);
    const plan = { ...mp, forwardLines: [0, 1, 2, 3].map((k) => [f[3 * k], f[3 * k + 1], f[3 * k + 2]]) as typeof mp.forwardLines, defensePairs: [0, 1, 2].map((k) => [d[2 * k], d[2 * k + 1]]) as typeof mp.defensePairs };
    w = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, matchplan: plan } : c)) };
    return { w, club, youth: w.players.find((p) => p.id === youth.id)! };
  };

  it('Vorwarnung: UP_WARN_DAYS vor dem Ende, wenn der Kader danach unter der Mindestbesetzung liegt', () => {
    const s = setup();
    expect(s).not.toBeNull();
    if (!s) return;
    const day = addDays(s.youth.youth!.upUntil!, -CONFIG.ACADEMY.UP_WARN_DAYS);
    const w = warnTempUpEnd(s.w, day);
    expect(w.market.news[0].text).toMatch(new RegExp(`endet das Hochziehen von ${s.youth.firstName} ${s.youth.lastName}.*Mindestbesetzung`));
    expect(w.market.news[0].topic).toBe('lineup.cover');
    expect(warnTempUpEnd(s.w, addDays(day, 1))).toBe(s.w);
  });

  it('Zurück in die Akademie ohne Ersatz: bleibt im Plan, Meldung „kein Ersatz“ einmal', () => {
    const s = setup();
    expect(s).not.toBeNull();
    if (!s) return;
    const r = runCommand(s.w, s.club.id, 'sendDown', s.youth.id);
    expect(r.error).toBeUndefined();
    const news = r.world.market.news.filter((n) => n.text.startsWith(`Kein Ersatz für ${s.youth.firstName} ${s.youth.lastName}`));
    expect(news).toHaveLength(1);
    expect(r.world.clubs.find((c) => c.id === s.club.id)!.matchplan!.forwardLines.flat()).toContain(s.youth.id);
    const again = core.refreshLineup(r.world, s.club.id);
    expect(again.market.news.filter((n) => n.text === news[0].text)).toHaveLength(1);
  });
});
