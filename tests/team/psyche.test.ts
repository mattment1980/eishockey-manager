/** P-12 Charakter: Grundeigenschaften (Schema a2, Erzeugung a3) */
import { describe, expect, it } from 'vitest';
import { PSYCHE_KEYS } from '@ehm/schema';
import { CONFIG, freshOf, archiveSeason, HOOKS, COMMANDS, runCommand, cabinPairs, applyEffects, psychFit, planAiTermine, psychAdvice, mondayOf, teamFundLeft, staffSalary, aiCoachChanges, coachSkill, compOf, aiReleaseTroublemakers, troublemakers, pairKey, calmTrend, eventCtx, isHuman, bonusMax, bonusPayout, revenueOf, cabinMood, calmOf, leadershipMood, moraleMiddle, climateIssues, squadOf, bondTarget, characterStage, characterYear, coupleToPsyche, seesRelation, initialTraits, levelOfClub, offerUtility, playDay, psycheRelation, relationOf, standardTerms, recoverFitness, rollPsyche, simulateMatch, traitScore, regularTable, updateRelations, summerRelations, boardAfterGames, streakWear, cabinCamps, unclearRoles, overall } from '@ehm/core';
import type { TeamInput } from '@ehm/core';
import type { Player } from '@ehm/schema';
import { LAB } from '@ehm/data';
import { aiSeason, startWorld } from '../fixtures.ts';
import { world, input } from '../helpers.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const clubOfPlan = (w: ReturnType<typeof startWorld>, id: string) => w.clubs.find((c) => c.id === id)!.matchplan!.forwardLines[0];

describe('Grundeigenschaften (P-12)', () => {
  it('Schalter aus: Mitte plus die bisherigen Werte des Weltaufbaus', () => {
    const undo = LAB.applyParams({ 'P12.ON': false });
    try {
      const p = rollPsyche('x', 30, { professionalism: 140 });
      expect(p.professionalism).toBe(140);
      for (const k of PSYCHE_KEYS) if (k !== 'professionalism') expect(p[k]).toBe(100);
    } finally { undo(); }
  });

  it('Erzeugung ist wiederholbar und hängt an der Kennung', () => {
    expect(rollPsyche('1:p1', 24)).toEqual(rollPsyche('1:p1', 24));
    expect(rollPsyche('1:p1', 24)).not.toEqual(rollPsyche('2:p1', 24));
    const p = rollPsyche('1:p1', 24);
    for (const k of PSYCHE_KEYS) expect(p[k]).toBeGreaterThanOrEqual(1), expect(p[k]).toBeLessThanOrEqual(200);
  });

  it('Welt: Spieler und Staff tragen verschiedene Charaktere um die Mitte, Ältere sind weniger formbar', () => {
    const w = startWorld(2026, { singleLeague: true });
    const ego = w.players.map((p) => p.psyche.ego);
    const mean = ego.reduce((a, b) => a + b, 0) / ego.length;
    expect(mean).toBeGreaterThan(90);
    expect(mean).toBeLessThan(110);
    expect(new Set(ego).size).toBeGreaterThan(30);
    expect(new Set(w.staff.map((s) => s.psyche.sociability)).size).toBeGreaterThan(5);
    const mall = (from: number, to: number) => {
      const xs = w.players.filter((p) => { const a = w.season - Number(p.birthDate.slice(0, 4)); return a >= from && a <= to; }).map((p) => p.psyche.malleability);
      return xs.reduce((a, b) => a + b, 0) / xs.length;
    };
    expect(mall(18, 22)).toBeGreaterThan(mall(30, 36));
  });

  it('Züge: Schwelle mit Puffer, Altersgrenze, Psycho schließt Hitzkopf ein', () => {
    const base = rollPsyche('t', 30);
    const flat = Object.fromEntries(Object.keys(base).map((k) => [k, 100])) as typeof base;
    // Psycho: Ehrgeiz hoch, Nervenstärke, Selbstbeherrschung, Verträglichkeit tief → auch Hitzkopf passt, bleibt aber weg
    const psycho = { ...flat, ambition: 170, composure: 40, selfControl: 40, agreeableness: 40 };
    const t = initialTraits(psycho, 25, { kind: 'player' }, []).map((x) => x.id);
    expect(t).toContain('psycho');
    expect(t).not.toContain('hitzkopf');
    // Mentor entsteht erst ab 27
    const mentor = { ...flat, agreeableness: 160, professionalism: 160, sociability: 160 };
    expect(initialTraits(mentor, 24, { kind: 'player' }, []).some((x) => x.id === 'mentor')).toBe(false);
    expect(initialTraits(mentor, 29, { kind: 'player' }, []).some((x) => x.id === 'mentor')).toBe(true);
    // knapp unter der Schwelle: entsteht nicht neu, bleibt aber, wenn vorhanden (Puffer)
    const S = CONFIG.TRAIT_THRESHOLD.nervenbuendel;
    const nerv = { ...flat, composure: Math.round(100 - S + 3) };
    expect(traitScore(nerv, 'nervenbuendel')).toBeLessThan(S);
    expect(initialTraits(nerv, 25, { kind: 'player' }, []).some((x) => x.id === 'nervenbuendel')).toBe(false);
  });

  langsam('Psycho (a4b): mehr Strafen und Einschüchterung, nur mit eingeschalteten Werten', () => {
    const [h, a] = [world.clubs[0].id, world.clubs[1].id];
    const fmt = world.leagues[0].format;
    const psychos = (t: TeamInput): TeamInput => ({ ...t, players: t.players.map((p) => ({ ...p, traits: [{ id: 'psycho' as const, strength: 90 }] })) });
    const run = (seeds: number) => {
      let pim = 0;
      for (let s = 0; s < seeds; s++) {
        const r = simulateMatch({ home: psychos(input(h)), away: input(a), seed: s, phase: 'regular', format: fmt });
        pim += r.playerStats.filter((p) => p.team === 0).reduce((x, p) => x + (p.pim ?? 0), 0);
      }
      return { pim };
    };
    // neutrale Werte ausdrücklich setzen (seit T-14 E3.13 sind die Zugwirkungen im Standard eingeschaltet)
    const neutral = LAB.applyParams({ 'K08.PSYCHO_PEN': 1, 'K08.PSYCHO_MAJOR': 1, 'MOOD.PSYCHO_INTIMIDATE': 0 });
    let off: { pim: number };
    try { off = run(12); } finally { neutral(); }
    const undo = LAB.applyParams({ 'K08.PSYCHO_PEN': 2.5, 'K08.PSYCHO_MAJOR': 4, 'MOOD.PSYCHO_INTIMIDATE': 20 });
    try {
      const on = run(12);
      expect(on.pim).toBeGreaterThan(off.pim * 1.5);
    } finally { undo(); }
  });

  langsam('Provokateur und Opferbereit (a4b): Gegner kassieren mehr Strafen, Opferbereite blocken mehr – nur mit Werten', () => {
    const [h, a] = [world.clubs[0].id, world.clubs[1].id];
    const fmt = world.leagues[0].format;
    const withTrait = (t: TeamInput, id: 'provokateur' | 'opferbereit'): TeamInput => ({ ...t, players: t.players.map((p) => ({ ...p, traits: [{ id, strength: 90 }] })) });
    const run = (seeds: number) => {
      let awayPim = 0, homeBlocks = 0;
      for (let s = 0; s < seeds; s++) {
        const r1 = simulateMatch({ home: withTrait(input(h), 'provokateur'), away: input(a), seed: s, phase: 'regular', format: fmt });
        awayPim += r1.playerStats.filter((p) => p.team === 1).reduce((x, p) => x + p.pim, 0);
        const r2 = simulateMatch({ home: withTrait(input(h), 'opferbereit'), away: input(a), seed: s, phase: 'regular', format: fmt });
        homeBlocks += r2.teamStats[0].blocks;
      }
      return { awayPim, homeBlocks };
    };
    // neutrale Werte ausdrücklich setzen (seit T-14 E3.13 sind die Zugwirkungen im Standard eingeschaltet)
    const neutral = LAB.applyParams({ 'K08.PROVO': 1, 'K08.PROVO_HOT': 1, 'K08.PROVO_SELF': 1, 'K08.OPFER': 1, 'K08.OPFER_PK': 1 });
    let off: { awayPim: number; homeBlocks: number };
    try { off = run(10); } finally { neutral(); }
    const undo = LAB.applyParams({ 'K08.PROVO': 2, 'K08.OPFER': 2, 'K08.OPFER_PK': 2 });
    try {
      const on = run(10);
      expect(on.awayPim).toBeGreaterThan(off.awayPim * 1.15);
      expect(on.homeBlocks).toBeGreaterThan(off.homeBlocks * 1.1);
    } finally { undo(); }
  });

  it('Athlet erholt sich schneller, Karrierist zieht es zu größeren Vereinen (a4b)', () => {
    const w0 = startWorld(2026);
    const p0 = w0.players.find((p) => p.contract && p.position !== 'G')!;
    const tired = (traits: { id: 'athlet' | 'karrierist'; strength: number }[]) => ({ ...w0, players: w0.players.map((p) => (p.id === p0.id ? { ...p, traits, condition: { ...p.condition, fitness: 60, freshness: 60 } } : p)) });
    const fit = (w: typeof w0) => freshOf(recoverFitness(w, 1).players.find((p) => p.id === p0.id)!.condition);
    expect(fit(tired([{ id: 'athlet', strength: 80 }]))).toBeGreaterThan(fit(tired([])));
    // Angebot eines Vereins aus einer höheren Liga: Karrierist bewertet es höher
    const own = w0.clubs.find((c) => c.id === p0.contract!.clubId)!;
    const level = (id: string) => levelOfClub(w0, id) ?? 99;
    const higher = w0.clubs.find((c) => level(c.id) < level(own.id));
    if (higher) {
      const terms = standardTerms(w0, p0, higher, 2);
      const u = (w: typeof w0) => offerUtility(w, w.players.find((p) => p.id === p0.id)!, higher.id, terms, w.season + 1);
      expect(u(tired([{ id: 'karrierist', strength: 80 }]))).toBeGreaterThan(u(tired([])));
    }
  });

  it('Vereinsmensch verlängert lieber, Söldner jagt das Geld (a4b)', () => {
    const w0 = startWorld(2026);
    const p0 = w0.players.find((p) => p.contract && p.position !== 'G')!;
    const own = w0.clubs.find((c) => c.id === p0.contract!.clubId)!;
    const other = w0.clubs.find((c) => c.id !== own.id && c.leagueId === own.leagueId)!;
    const as = (id: 'vereinsmensch' | 'soeldner' | null) => ({ ...w0, players: w0.players.map((p) => (p.id === p0.id ? { ...p, traits: id ? [{ id, strength: 80 }] : [] } : p)) });
    const u = (w: typeof w0, club: typeof own, raise = 1) => {
      const t = standardTerms(w0, p0, club, 2);
      return offerUtility(w, w.players.find((p) => p.id === p0.id)!, club.id, { ...t, salary: Math.round(t.salary * raise) }, w.season + 1);
    };
    expect(u(as('vereinsmensch'), own)).toBeGreaterThan(u(as(null), own));
    // mehr Geld vom fremden Verein reizt den Söldner stärker
    expect(u(as('soeldner'), other, 1.3) - u(as('soeldner'), other)).toBeGreaterThan(u(as(null), other, 1.3) - u(as(null), other));
  });

  langsam('Beziehungen (a5): Basiswert gleich für beide, Alphatiere reiben sich, Reihenpartner rücken zusammen', () => {
    const base = rollPsyche('r', 25);
    const flat = Object.fromEntries(Object.keys(base).map((k) => [k, 100])) as typeof base;
    const ego = { ...flat, ego: 170, dominance: 170 };
    const nice = { ...flat, agreeableness: 160 };
    expect(psycheRelation(ego, nice)).toBe(psycheRelation(nice, ego));
    expect(psycheRelation(ego, ego)).toBeLessThan(psycheRelation(flat, flat) - 30);
    expect(psycheRelation(nice, nice)).toBeGreaterThan(psycheRelation(flat, flat));
    // ein paar Spieltage: Paare derselben Reihe haben positive Erlebnisse gesammelt
    let w = startWorld(2026, { singleLeague: true });
    for (let d = 0; d < 12; d++) w = playDay(w).world;
    const clubs = w.clubs.filter((c) => c.matchplan), club = clubs[0];
    const [a, b] = club.matchplan!.forwardLines[0];
    const pa = w.players.find((p) => p.id === a)!, pb = w.players.find((p) => p.id === b)!;
    expect(Object.keys(w.relations).length).toBeGreaterThan(0);
    // im Mittel aller ersten Reihen: Ein einzelnes Paar kann nach Niederlagen auch auseinanderrücken (K-1)
    const pairs = clubs.map((c) => { const [x, y] = c.matchplan!.forwardLines[0]; return w.relations[[x, y].sort().join('|')] ?? 0; });
    expect(pairs.reduce((t, x) => t + x, 0) / pairs.length).toBeGreaterThan(0);
    expect(relationOf(w, pa, pb, club.id)).toBeGreaterThanOrEqual(-100);
  });

  langsam('Reibung nach Niederlagen (K-1): verlierende Einheiten rücken weniger zusammen, Reizbare stärker', () => {
    const w0 = startWorld(2026, { singleLeague: true });
    const run = (loss: number) => {
      const undo = LAB.applyParams({ 'REL.LOSS': loss });
      try { let w = w0; for (let d = 0; d < 12; d++) w = playDay(w).world; return w; } finally { undo(); }
    };
    const off = run(0), on = run(CONFIG.REL.LOSS);
    const touchy = (id: string) => { const p = on.players.find((x) => x.id === id)!.psyche; return 200 - p.composure - p.agreeableness + p.ego; };
    const isPlayer = new Set(on.players.map((p) => p.id));
    const keys = Object.keys(off.relations).filter((k) => k.split('|').every((id) => isPlayer.has(id)) && (on.relations[k] ?? 0) < off.relations[k] - 0.01);
    expect(keys.length).toBeGreaterThan(20);
    // insgesamt weniger Zusammenhalt (Einzelpaare können abweichen: Beziehungen wirken auf Reihenchemie und Ergebnisse)
    const sum = (r: Record<string, number>) => Object.values(r).reduce((x, y) => x + y, 0);
    expect(sum(on.relations)).toBeLessThan(sum(off.relations));
    // Reizbare Paare verlieren im Schnitt mehr
    const drop = keys.map((k) => ({ d: off.relations[k] - (on.relations[k] ?? 0), t: k.split('|').reduce((s, id) => s + touchy(id), 0) })).sort((x, y) => x.t - y.t);
    const half = Math.floor(drop.length / 2), avg = (xs: { d: number }[]) => xs.reduce((s, x) => s + x.d, 0) / xs.length;
    expect(avg(drop.slice(half))).toBeGreaterThan(avg(drop.slice(0, half)));
  });

  langsam('Niederlage gegen die Erwartung (K-1b): Favoriten reiben sich mehr, Außenseiter weniger', () => {
    const w = playDay(startWorld(2026, { singleLeague: true })).world;
    const f = compOf(w, w.clubs[0].id)!.fixtures.find((x) => x.result && x.result.score[0] !== x.result.score[1])!;
    const loser = f.result!.score[0] < f.result!.score[1] ? f.home : f.away, winner = loser === f.home ? f.away : f.home;
    const games = [{ fixture: f, result: { ...f.result!, playerStats: [] } as never }];
    const at = (own: number) => updateRelations(w, games, new Map([[loser, own], [winner, 100]]));
    const fav = at(125), even = at(100), dog = at(75);
    const unit = clubOfPlan(w, loser);
    const k = pairKey(unit[0], unit[1]);
    // fehlender Eintrag = Beziehung 0 (wird nicht gespeichert)
    expect(fav.relations[k] ?? 0).toBeLessThan(even.relations[k] ?? 0);
    expect(dog.relations[k] ?? 0).toBeGreaterThan(even.relations[k] ?? 0);
  });

  it('Sommerpause (K-1d): normale Erlebnisse nehmen ab, Feindschaften und enge Freundschaften bleiben', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs.find((c) => c.matchplan)!;
    const [a, b, c] = club.matchplan!.forwardLines[0];
    const pa = w.players.find((p) => p.id === a)!, pb = w.players.find((p) => p.id === b)!;
    const kNorm = pairKey(a, b), kDeep = pairKey(a, c);
    const w0 = { ...w, relations: { [kNorm]: 10, [kDeep]: -300 } };
    const w1 = summerRelations(w0);
    if (relationOf(w0, pa, pb, club.id) > CONFIG.REL.ENEMY && relationOf(w0, pa, pb, club.id) < CONFIG.REL.CLOSE) expect(w1.relations[kNorm]).toBeCloseTo(10 * CONFIG.REL.SUMMER_KEEP, 5);
    expect(w1.relations[kDeep]).toBe(-300);
  });

  it('Charakter am Saisonende (a6): Kapitän gewinnt Führungswille, Formbarkeit sinkt, Züge bleiben stimmig', () => {
    const a = archiveSeason(aiSeason());
    const c0 = a.clubs.find((c) => c.matchplan)!;
    const capId = c0.matchplan!.forwardLines[0][1];
    const w0 = { ...a, clubs: a.clubs.map((c) => (c.id === c0.id ? { ...c, matchplan: { ...c.matchplan!, captain: capId } } : c)) };
    const w1 = characterYear(w0);
    const club = w0.clubs.find((c) => c.id === c0.id)!;
    const cap0 = w0.players.find((p) => p.id === club.matchplan!.captain)!, cap1 = w1.players.find((p) => p.id === cap0.id)!;
    expect(cap1.psyche.dominance).toBeGreaterThanOrEqual(cap0.psyche.dominance);
    if (cap0.psyche.malleability > CONFIG.PSYCHE.MALL_MIN + 5) {
      expect(cap1.psyche.malleability).toBeLessThan(cap0.psyche.malleability);
      expect(cap1.psyche.dominance).toBeGreaterThan(cap0.psyche.dominance);
    }
    for (const p of w1.players) expect(p.traits.length).toBeLessThanOrEqual(CONFIG.TRAITS.MAX_VISIBLE);
  });

  langsam('Bindung, Sichtbarkeit, Bester Freund (a8)', () => {
    let w = startWorld(2026, { singleLeague: true });
    const p0 = w.players.find((p) => p.contract && p.bond)!;
    expect(p0.bond!.value).toBeGreaterThan(0);
    expect(bondTarget(w, p0, p0.bond!.clubId)).toBeGreaterThan(0);
    const stage = characterStage(w, p0, p0.bond!.clubId);
    expect(stage).toBeGreaterThanOrEqual(1);
    expect(stage).toBeLessThanOrEqual(5);
    // zwei Reihenpartner eng befreundet seit über einem Jahr → nach den nächsten Spieltagen beste Freunde
    const club = w.clubs.find((c) => c.matchplan)!;
    const [a, b] = club.matchplan!.forwardLines[0];
    const k = [a, b].sort().join('|');
    w = { ...w, relations: { ...w.relations, [k]: 150 }, closeSince: { [k]: '2025-01-01' } };
    expect(typeof seesRelation(w, club.id, w.players.find((p) => p.id === a)!, w.players.find((p) => p.id === b)!)).toBe('boolean');
    for (let d = 0; d < 10; d++) w = playDay(w).world;
    const pa = w.players.find((p) => p.id === a)!;
    expect(pa.bestFriend).toBe(b);
  });

  it('Bindung sinkt (K-2): Feinde im Kader, Ehrgeiz gegen sportliche Lage', () => {
    const w = aiSeason();
    const last = regularTable(w, w.clubs.find((c) => c.matchplan)!.leagueId).at(-1)!.clubId;
    // Spieler mit dem höchsten Bindungsziel: Der Abzug für Ehrgeiz darf nicht an der Untergrenze 0 abgeschnitten werden
    const calmOf0 = (p: Player) => bondTarget(w, { ...p, psyche: { ...p.psyche, ambition: 100 } }, last);
    const p0 = w.players.filter((p) => p.bond?.clubId === last && p.contract).sort((a, b) => calmOf0(b) - calmOf0(a))[0];
    const w1 = { ...w, clubs: w.clubs.map((c) => (c.id === last ? { ...c, seasonGoal: 'title' as const } : c)) };
    const calm = { ...p0, psyche: { ...p0.psyche, ambition: 100 } }, hungry = { ...p0, psyche: { ...p0.psyche, ambition: 180 } };
    expect(bondTarget(w1, hungry, last)).toBeLessThan(bondTarget(w1, calm, last) - 5);
    expect(bondTarget(w, calm, last)).toBe(bondTarget(w1, calm, last)); // ohne Ehrgeiz kein Abzug
    // ein Feind mehr im Kader senkt das Ziel um BOND.ENEMY
    const mate = w1.players.find((p) => p.id !== p0.id && p.contract?.clubId === last)!;
    const k = pairKey(p0.id, mate.id);
    // übrige Beziehungen des Spielers neutral, damit die Obergrenze ENEMIES_MAX den einen Feind nicht abschneidet
    const clean = Object.fromEntries(Object.entries(w1.relations).filter(([key]) => !key.includes(p0.id)));
    const friendly = { ...w1, relations: { ...clean, [k]: 0 } };
    const hostile = { ...w1, relations: { ...clean, [k]: -300 } };
    const base = relationOf(friendly, calm, mate, last);
    if (base > CONFIG.REL.DISLIKE && base < CONFIG.REL.FRIEND) expect(bondTarget(friendly, calm, last) - bondTarget(hostile, calm, last)).toBeGreaterThanOrEqual(CONFIG.BOND.ENEMY - 1e-9); // dazu ggf. Unruhe (K-2b)
  });

  it('Unruhe kostet Bindung (K-2b): nur negative Ruhe, Vereinsmenschen schwächer, Karrieristen stärker', () => {
    const w = aiSeason();
    const clubs = w.clubs.filter((c) => c.matchplan).map((c) => ({ id: c.id, calm: calmOf(w, c.id) })).sort((a, b) => a.calm - b.calm);
    const trait = (id: 'vereinsmensch' | 'karrierist') => [{ id, strength: 80 }] as never;
    for (const { id, calm } of [clubs[0], clubs.at(-1)!]) {
      const p0 = { ...w.players.find((p) => p.contract?.clubId === id && p.bond)!, traits: [] };
      const plain = bondTarget(w, p0, id), loyal = bondTarget(w, { ...p0, traits: trait('vereinsmensch') }, id), career = bondTarget(w, { ...p0, traits: trait('karrierist') }, id);
      if (calm < 0 && plain > 0 && plain < 100) { expect(loyal).toBeGreaterThan(plain); expect(career).toBeLessThanOrEqual(plain); }
      if (calm >= 0) { expect(loyal).toBeCloseTo(plain, 9); expect(career).toBeCloseTo(plain, 9); }
    }
  });

  langsam('Vorstand spürt Pleitenserien (K-3): ab der dritten Pleite in Folge, je länger desto mehr', () => {
    let w = startWorld(2026, { singleLeague: true });
    let checked = 0;
    const undo = LAB.applyParams({ 'BOARD_STREAK.EXPECT': false }); // gegen die Erwartung: Test `ruhe` (E3.46)
    try { for (let d = 0; d < 40 && checked < 3; d++) {
      w = playDay(w).world;
      const last = compOf(w, w.clubs[0].id)!.fixtures.filter((f) => f.result && f.date === w.date);
      for (const f of last) for (const id of [f.home, f.away]) {
        const n = eventCtx(w, id, w.date).losingStreak;
        const before = w.clubs.find((c) => c.id === id)!.boardConfidence;
        const now = boardAfterGames(w, [f]).clubs.find((c) => c.id === id)!.boardConfidence;
        if (n < CONFIG.REL.LOSS_STREAK) expect(now).toBe(before);
        else { expect(Math.abs(before - now - Math.min(before, CONFIG.BOARD_STREAK.TRUST * streakWear(n)))).toBeLessThan(0.051); checked++; }
      }
    } } finally { undo(); }
    expect(checked).toBeGreaterThan(0);
    expect(streakWear(2)).toBe(1);
    expect(streakWear(10)).toBeGreaterThan(streakWear(5));
  });

  it('Lager (O-54): zwei verfeindete Wortführer mit je mindestens zwei Anhängern', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs.find((c) => c.matchplan)!;
    const sq = w.players.filter((p) => p.contract?.clubId === club.id).slice(0, 8);
    const [A, B, a1, a2, b1, b2, x, y] = sq;
    const all = cabinPairs(w, club.id).filter((p) => sq.some((q) => q.id === p.a.id) && sq.some((q) => q.id === p.b.id));
    const set = (vals: Record<string, number>) => all.map((p) => ({ ...p, value: vals[[p.a.id, p.b.id].sort().join('|')] ?? 0 }));
    const k = (u: { id: string }, v: { id: string }) => [u.id, v.id].sort().join('|');
    const base: Record<string, number> = { [k(A, B)]: -50, [k(A, a1)]: 50, [k(A, a2)]: 45, [k(B, b1)]: 50, [k(B, b2)]: 60, [k(x, A)]: 40, [k(x, B)]: 30, [k(y, A)]: 5, [k(y, B)]: -30 };
    const camps = cabinCamps(w, club.id, set(base))!;
    expect(camps).not.toBeNull();
    expect(new Set([camps[0].leader, camps[1].leader])).toEqual(new Set([A.id, B.id]));
    expect([...camps[0].members, ...camps[1].members]).not.toContain(x.id); // mag A nur um 10 lieber
    expect([...camps[0].members, ...camps[1].members]).not.toContain(y.id); // mag A zu wenig (unter CAMP_FOLLOW)
    // ohne Abneigung kein Lager; mit nur einem Anhänger auf einer Seite auch nicht
    expect(cabinCamps(w, club.id, set({ ...base, [k(A, B)]: -10 }))).toBeNull();
    expect(cabinCamps(w, club.id, set({ ...base, [k(B, b2)]: 10 }))).toBeNull();
  });

  it('Kabinenstimmung (b1): leicht positiv, eine tiefe Feindschaft drückt mehr als ihr Anteil, Warnung nur wenn der Trainer sie sieht', () => {
    const w0 = startWorld(2026, { singleLeague: true });
    const club = w0.clubs[0];
    const sq = squadOf(w0, club.id);
    const m0 = cabinMood(w0, club.id);
    expect(m0).toBeGreaterThan(-20);
    expect(m0).toBeLessThan(40);
    const [a, b] = sq;
    const key = [a.id, b.id].sort().join('|');
    const w1 = { ...w0, relations: { ...w0.relations, [key]: -300 } };
    const pairs = (sq.length * (sq.length - 1)) / 2;
    const unweighted = (relationOf(w0, a, b, club.id) - relationOf(w1, a, b, club.id)) / pairs;
    expect(m0 - cabinMood(w1, club.id)).toBeGreaterThan(1.5 * unweighted);
    const warned = climateIssues(w1, club.id).some((i) => i.text.includes('verfeindet'));
    expect(warned).toBe(seesRelation(w1, club.id, a, b));
  });

  it('Führungslage, Umfeld, Ruhe (b2): Vorstand, Fans, Finanzen, Mäzen; Druck von außen trifft Nervenschwache stärker', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs.find((c) => c.profile !== 'patron')!;
    const good = { ...club, boardConfidence: 90, mood: { ...club.mood, fans: 80 } };
    const bad = { ...club, boardConfidence: 20, mood: { ...club.mood, fans: 20 }, ...(club.lead ? { lead: { ...club.lead, stage: 3 } } : {}) };
    expect(leadershipMood(good)).toBeGreaterThan(40);
    expect(leadershipMood(bad)).toBeLessThan(-60);
    expect(Math.abs(calmOf(w, club.id))).toBeLessThanOrEqual(100);
    expect(club.environment).toBeGreaterThan(0.5);
    const p = squadOf(w, club.id)[0];
    const calm = { ...p, psyche: { ...p.psyche, composure: 160 } }, nervous = { ...p, psyche: { ...p.psyche, composure: 50 } };
    const drop = (x: typeof p) => moraleMiddle(w, x, club.id) - moraleMiddle(w, x, club.id, -100);
    expect(drop(nervous)).toBeGreaterThan(drop(calm));
    expect(drop(calm)).toBeGreaterThanOrEqual(0);
  });

  it('Eiszeit über der Rolle hebt die Moral-Mitte (E3.35), aus = unverändert', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const p0 = squadOf(w, club.id).find((x) => x.position !== 'G' && x.contract?.role === 'depth')!;
    const over = { ...p0, iceAvg: 16 }, fit = { ...p0, iceAvg: 8 };
    expect(moraleMiddle(w, over, club.id) - moraleMiddle(w, fit, club.id)).toBeCloseTo(3.6, 5);
    const undo = LAB.applyParams({ 'MORALE_MIDDLE.ICE_UP_PER_MIN': 0, 'MORALE_MIDDLE.ICE_UP_MAX': 0 });
    try {
      expect(moraleMiddle(w, over, club.id)).toBe(moraleMiddle(w, fit, club.id));
    } finally { undo(); }
  });

  it('Playoff-Prämie (b4): Favorit fordert mehr, gezahlt wird nur je erreichter Runde', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const fav = { ...club, seasonGoal: 'title' as const }, under = { ...club, seasonGoal: 'survival' as const };
    expect(bonusMax(fav)).toBeGreaterThan(bonusMax(under));
    const agreed = { ...club, events: { ...club.events, playoffBonus: { season: w.season, factor: 1 } } };
    const R = revenueOf(agreed);
    expect(bonusPayout(agreed, w.season, [], false)).toBe(0);
    expect(bonusPayout(agreed, w.season, ['Viertelfinale', 'Halbfinale'], false)).toBeCloseTo(R * 0.015, -3);
    expect(bonusPayout(agreed, w.season, ['Viertelfinale', 'Halbfinale', 'Finale'], true)).toBeCloseTo(R * 0.055, -3);
    expect(bonusPayout(agreed, w.season + 1, ['Viertelfinale'], false)).toBe(0);
  });

  it('Einzelgespräch (b5a): passende Absicht gelingt öfter als unpassende; höchstens 3 je Spieler und Saison', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const p0 = squadOf(w, club.id)[0];
    const nervous = { ...p0, psyche: { ...p0.psyche, composure: 50, ambition: 100, ego: 100 } };
    const rate = (option: string) => {
      let ok = 0;
      for (let i = 0; i < 200; i++) {
        const ctx = { ...eventCtx({ ...w, date: `2026-10-${String(1 + (i % 28)).padStart(2, '0')}` }, club.id, `2026-10-${String(1 + (i % 28)).padStart(2, '0')}`, { subject: nervous, option }), roll: (k: string) => ((i * 7919 + k.length * 31) % 1000) / 1000 };
        if (HOOKS.gespraech(ctx).tone === 'good') ok++;
      }
      return ok / 200;
    };
    expect(rate('aufbauen')).toBeGreaterThan(rate('fordern'));
    const done = [1, 2, 3].map((i) => ({ id: 'gespraech', date: `2026-09-0${i}`, subjects: [nervous.id] }));
    const full = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, events: { ...c.events, done } } : c)) };
    expect(HOOKS.gespraech(eventCtx(full, club.id, '2026-10-01', { subject: nervous, option: 'aufbauen' })).effects).toHaveLength(0);
  });

  it('Psychologe (b5a/b7): Rat vom Psychologen, ohne ihn vom Co-Trainer, einmal pro Woche', () => {
    const w = startWorld(2026, { singleLeague: true });
    const me = w.clubs.find((c) => isHuman(c)) ?? w.clubs[0];
    const n0 = w.market.news.length;
    const byCoach = COMMANDS.askPsychologist(w, me.id).market.news;
    expect(byCoach.length).toBe(n0 + 1);
    expect(byCoach.at(-1)!.text).toMatch(/^Co-Trainer/);
    const psy = { ...w.staff[0], id: 'psy-test', role: 'psychologist' as const, contract: { ...(w.staff.find((s) => s.contract)?.contract ?? ({} as never)), clubId: me.id } };
    const w2 = { ...w, staff: [...w.staff, psy] };
    const w3 = COMMANDS.askPsychologist(w2, me.id);
    expect(w3.market.news.length).toBe(n0 + 1);
    expect(w3.market.news.at(-1)!.text).toMatch(/^Psychologe/);
    expect(COMMANDS.askPsychologist(w3, me.id).market.news.length).toBe(n0 + 1);
  });

  it('Suspendierung (b5b): Spieler raus aus der Kabine, Wirkung auf ihn; Kapitänswechsel mit Gewinner und Verlierer', () => {
    const w0 = startWorld(2026, { singleLeague: true });
    const c0 = w0.clubs[0];
    // Startwelt ohne Kapitän: einen setzen
    const w = { ...w0, clubs: w0.clubs.map((c) => (c.id === c0.id ? { ...c, matchplan: { ...c.matchplan!, captain: squadOf(w0, c0.id)[0].id } } : c)) };
    const club = w.clubs.find((c) => c.id === c0.id)!;
    const sq = squadOf(w, club.id);
    const p = sq.find((x) => x.id !== club.matchplan!.captain)!;
    const w1 = runCommand(w, club.id, 'suspendPlayer', p.id, 3).world;
    const p1 = w1.players.find((x) => x.id === p.id)!;
    expect(p1.suspended).toBe(3);
    expect(p1.condition.morale).toBeLessThan(p.condition.morale);
    expect(cabinPairs(w1, club.id).some((x: { a: { id: string }; b: { id: string } }) => x.a.id === p.id || x.b.id === p.id)).toBe(false);
    expect(runCommand(w1, club.id, 'liftSuspension', p.id).world.players.find((x) => x.id === p.id)!.suspended).toBe(0);
    const old = sq.find((x) => x.id === club.matchplan!.captain)!;
    const w2 = COMMANDS.setMatchplan(w, club.id, { ...club.matchplan!, captain: p.id }).world;
    expect(w2.players.find((x) => x.id === p.id)!.condition.morale).toBeGreaterThan(p.condition.morale);
    expect(w2.players.find((x) => x.id === old.id)!.condition.morale).toBeLessThan(old.condition.morale);
  });

  it('Trainerwechsel (b5b): Entlassungen im Gedächtnis, Nachfolger wird teurer', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const head = w.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === club.id)!;
    const free = w.staff.find((s) => s.role === 'headCoach' && !s.contract)!;
    const r1 = COMMANDS.releaseStaff(w, club.id, head.id);
    const w1 = 'world' in r1 ? r1.world : r1;
    expect(w1.clubs.find((c) => c.id === club.id)!.events.coaching.changes).toHaveLength(1);
    const twice = { ...w1, clubs: w1.clubs.map((c) => (c.id === club.id ? { ...c, events: { ...c.events, coaching: { ...c.events.coaching, changes: ['2025-01-01', '2026-01-01', w1.date] } } } : c)) };
    const a = COMMANDS.hireStaff(w1, club.id, free.id).world.staff.find((s) => s.id === free.id)!.contract!.salary;
    const b = COMMANDS.hireStaff(twice, club.id, free.id).world.staff.find((s) => s.id === free.id)!.contract!.salary;
    expect(b / a).toBeCloseTo(CONFIG.COACH_CHANGE.SALARY[2]! / CONFIG.COACH_CHANGE.SALARY[0]!, 1);
  });

  it('Pressekonferenz (b5c): drei Fragen nach Lage, Antwort wirkt, offene beantwortet der Co-Trainer', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const crisis = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, boardConfidence: 30 } : c)) };
    const w1 = applyEffects(crisis, club.id, [{ kind: 'openPress' }], eventCtx(crisis, club.id, crisis.date));
    const press = w1.clubs.find((c) => c.id === club.id)!.events.press!;
    expect(press.questions).toHaveLength(3);
    expect(press.questions[0].id).toBe('pkTrainer');
    const w2 = COMMANDS.answerPk(w1, club.id, 'pkTrainer', 'hinterfragen');
    expect(w2.clubs.find((c) => c.id === club.id)!.boardConfidence).toBeGreaterThan(30);
    expect(w2.clubs.find((c) => c.id === club.id)!.events.press!.answered).toEqual(['pkTrainer']);
  });

  it('Psychologe beim Scouting (b5c): Einschätzung nur mit Psychologe', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const cand = w.players.find((p) => p.contract && p.contract.clubId !== club.id)!;
    expect(psychFit(w, club.id, cand)).toBeNull();
  });

  it('KI folgt bei schlechter Ruhe dem Rat ihres Psychologen (b7-1)', () => {
    if (!CONFIG.P12.ON) return;
    const w0 = startWorld(2026, { singleLeague: true });
    const club = w0.clubs.find((c) => c.controller.type === 'ai' && c.matchplan)!;
    const s0 = w0.staff.find((s) => s.role !== 'headCoach')!;
    const psy = { ...s0, id: 'psy-test', role: 'psychologist' as const, contract: { ...(s0.contract ?? {}), clubId: club.id } as typeof s0.contract };
    let date = w0.date; while (mondayOf(date) !== date) date = new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10);
    const crisis = { ...w0, date, staff: [...w0.staff, psy], clubs: w0.clubs.map((c) => (c.id === club.id ? { ...c, boardConfidence: 5, mood: { ...c.mood, fans: 5 } } : c)), players: w0.players.map((p) => (p.contract?.clubId === club.id ? { ...p, condition: { ...p.condition, morale: 25 } } : p)) };
    expect(calmOf(crisis, club.id)).toBeLessThan(CONFIG.EVT.AI_P12.ASK_CALM);
    const advice = psychAdvice(crisis, club.id, date);
    expect(advice).not.toBeNull();
    const plan = planAiTermine(crisis, date).clubs.find((c) => c.id === club.id)!.events.plan;
    if (advice!.id !== 'struktur') expect(plan[0]?.id).toBe(advice!.id);
    else expect(plan[0]?.id).toBe('pressekonferenz');
  });

  it('Topf der Vereinsführung (b7-2): Anteil am Umsatz nach Vereinstyp, leer in der Eskalation, sinkt mit gebuchten Maßnahmen', () => {
    if (!CONFIG.P12.ON) return;
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs.find((c) => c.matchplan && revenueOf(c) > 0)!;
    const full = teamFundLeft(w, club.id);
    expect(full).toBeCloseTo(revenueOf(club) * CONFIG.TEAM_FUND[club.profile], 0);
    const esc = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, lead: { ...c.lead!, stage: 1 } } : c)) };
    expect(teamFundLeft(esc, club.id)).toBe(0);
    const booked = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, events: { ...c.events, done: [...c.events.done, { id: 'teamEvent', date: w.date }] } } : c)) };
    expect(teamFundLeft(booked, club.id)).toBeLessThan(full);
  });

  it('Psychologen im Spiel (b7-3b): auf dem Staffmarkt, bei einem Teil der KI-Vereine nach Liga, steile Gehaltskurve', () => {
    if (!CONFIG.P12.ON) return;
    const w = startWorld(2026, {});
    expect(w.staff.filter((s) => s.role === 'psychologist' && !s.contract).length).toBeGreaterThanOrEqual(4);
    const withPsy = (lv: number) => { const cs = w.clubs.filter((c) => c.matchplan && c.controller.type === 'ai' && levelOfClub(w, c.id) === lv); return cs.filter((c) => w.staff.some((s) => s.role === 'psychologist' && s.contract?.clubId === c.id)).length / Math.max(1, cs.length); };
    expect(withPsy(1)).toBeGreaterThan(withPsy(3));
    // Spitzenmann im Verhältnis teurer als bei anderen Rollen (Basis jeweils 50.000 bzw. Rolle)
    expect(staffSalary('psychologist', 130) / staffSalary('psychologist', 70)).toBeGreaterThan(staffSalary('doctor', 130) / staffSalary('doctor', 70));
  });

  it('Trainerwechsel der KI (b7-3c): in der Krise mit Nachfolger derselben Klasse, sonst nicht', () => {
    if (!CONFIG.P12.ON) return;
    const w0 = startWorld(2026, { singleLeague: true });
    const club = w0.clubs.find((c) => c.controller.type === 'ai' && c.matchplan)!;
    const comp = compOf(w0, club.id)!;
    const mine = comp.fixtures.filter((f) => f.stage === 'regular' && (f.home === club.id || f.away === club.id)).sort((a, b) => a.date.localeCompare(b.date));
    const lost = new Set(mine.slice(0, 12).map((f) => f.id));
    const res = (f: (typeof mine)[number]) => ({ score: (f.home === club.id ? [1, 4] : [4, 1]) as [number, number], decidedIn: 'REG' as const, shots: [20, 30] as [number, number] });
    let date = mine[12].date; while (mondayOf(date) !== date) date = new Date(Date.parse(date) - 86400000).toISOString().slice(0, 10);
    const old = w0.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === club.id)!;
    const twin = { ...old, id: 'coach-twin', lastName: 'Nachfolger', contract: null };
    const base = {
      ...w0, date,
      competitions: w0.competitions.map((c) => (c === comp ? { ...c, fixtures: c.fixtures.map((f) => (lost.has(f.id) ? { ...f, result: res(f) } : f)) } : c)),
      clubs: w0.clubs.map((c) => (c.id === club.id ? { ...c, boardConfidence: 5, finances: { ...c.finances, balance: 5_000_000 } } : c)),
    };
    const coachOf = (w: typeof w0) => w.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === club.id)!;
    const changed = aiCoachChanges({ ...base, staff: [...w0.staff.filter((s) => !(s.role === 'headCoach' && !s.contract)), twin] }, date);
    expect(coachOf(changed).id).toBe('coach-twin');
    expect(changed.clubs.find((c) => c.id === club.id)!.events.coaching.changes.length).toBe(1);
    // nur ein viel schwächerer Kandidat auf dem Markt: Trainer bleibt
    const weak = { ...twin, ratings: { ...twin.ratings, tactics: 20, motivation: 20, discipline: 20, development: 20 } };
    expect(coachSkill(weak)).toBeLessThan(coachSkill(old) - CONFIG.COACH_FIRE.BELOW);
    const kept = aiCoachChanges({ ...base, staff: [...w0.staff.filter((s) => !(s.role === 'headCoach' && !s.contract)), weak] }, date);
    expect(coachOf(kept).id).toBe(old.id);
  });

  it('Unruhestifter (b7-4): erkannt nach sichtbaren Feindschaften und Bindung, in kaputter Kabine aufgelöst', () => {
    if (!CONFIG.P12.ON) return;
    const w0 = startWorld(2026, { singleLeague: true });
    const club = w0.clubs.find((c) => c.controller.type === 'ai' && c.matchplan)!;
    const squad = squadOf(w0, club.id);
    // nicht unter den drei Besten: die gibt die KI nie ab (PROTECT_TOP)
    const bad = [...squad].sort((a, b) => overall(b) - overall(a))[10];
    const head = w0.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === club.id)!;
    const rel: Record<string, number> = { ...w0.relations, [pairKey(bad.id, head.id)]: 150 };
    // Feindschaften des Unruhestifters, dazu eine vergiftete Kabine
    for (let i = 0; i < squad.length; i++) for (let j = i + 1; j < squad.length; j++) rel[pairKey(squad[i].id, squad[j].id)] = -150;
    const w = {
      ...w0, relations: rel,
      players: w0.players.map((p) => (p.id === bad.id ? { ...p, bond: { clubId: club.id, since: w0.date, value: 20 } } : p)),
      clubs: w0.clubs.map((c) => (c.id === club.id ? { ...c, boardConfidence: 5, mood: { ...c.mood, fans: 5 }, lead: { ...c.lead!, stage: 0, planEnd: 50_000_000, lower: 0 } } : c)),
    };
    expect(troublemakers(w, club.id).map((x) => x.p.id)).toContain(bad.id);
    const out = aiReleaseTroublemakers(w, w.date);
    const gone = out.players.find((p) => p.id === bad.id)!;
    expect(gone.contract).toBeNull();
    expect(out.market.news.some((n) => n.text.includes('beiderseitigem Einvernehmen'))).toBe(true);
    // höchstens einer je Monat
    expect(aiReleaseTroublemakers(out, out.date).players.filter((p) => p.contract?.clubId === club.id).length).toBe(squad.length - 1);
  });

  it('Verlauf der Ruhe (12c): Trendpfeil aus dem Wochenverlauf', () => {
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const at = (log: number[]) => ({ ...club, events: { ...club.events, calmLog: log } });
    expect(calmTrend(at([]), 10)).toBe(0);
    expect(calmTrend(at([0, 5, 8]), 20)).toBe(1);
    expect(calmTrend(at([30, 20, 10]), 5)).toBe(-1);
    expect(calmTrend(at([10, 12, 9]), 12)).toBe(0);
  });
});

describe('P-29 E1b: Spielwert folgt beim Erzeugen zum Teil dem Charakter', () => {
  it('Nervenstärke, Disziplin und Führung verschieben sich um COUPLE × (Grundeigenschaft − Mitte)', () => {
    const p = world.players.find((x) => x.position !== 'G')!;
    const ref = CONFIG.PSYCHE.NEUTRAL;
    const q: Player = { ...p, psyche: { ...p.psyche, composure: ref - 60, selfControl: ref + 40, dominance: ref }, skater: { ...p.skater, composure: 150, discipline: 100, leadership: 90 } };
    const c = coupleToPsyche(q);
    const k = CONFIG.PSYCHE.COUPLE;
    expect(c.skater.composure).toBe(Math.round(150 - 60 * k.composure));
    expect(c.skater.discipline).toBe(Math.round(100 + 40 * k.discipline));
    expect(c.skater.leadership).toBe(90);
  });
});

describe('Unklare Rollen (T-14 S3 P4)', () => {
  it('Nachbarn auf gleicher Position mit fast gleicher Stärke reiben sich; klare Abstände und Schalter aus ohne Wirkung', () => {
    const w = startWorld(2026);
    const club = w.clubs.find((c) => c.matchplan)!;
    const plan = club.matchplan!;
    const byId = new Map(w.players.map((p) => [p.id, p]));
    const [a, b] = [plan.forwardLines[0][1], plan.forwardLines[1][1]];
    // C2 genau so stark wie C1 → volle Unklarheit
    const twin = new Map(byId); twin.set(b, { ...byId.get(b)!, skater: { ...byId.get(a)!.skater! }, position: byId.get(a)!.position, psyche: byId.get(a)!.psyche });
    const hit = unclearRoles(plan, twin).find(([x, y]) => (x === a && y === b) || (x === b && y === a));
    expect(hit).toBeDefined();
    expect(hit![2]).toBeGreaterThanOrEqual(CONFIG.REL.ROLE);
    // C2 deutlich schwächer → kein Paar
    const weak = new Map(byId); const pb = byId.get(b)!;
    weak.set(b, { ...pb, skater: Object.fromEntries(Object.entries(pb.skater!).map(([k, v]) => [k, Math.max(1, (v as number) - 60)])) as typeof pb.skater });
    expect(unclearRoles(plan, weak).some(([x, y]) => (x === a && y === b) || (x === b && y === a))).toBe(false);
    expect(CONFIG.REL.ROLE_ON).toBe(true);
  });
});
