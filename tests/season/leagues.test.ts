/** Ligensystem: vier Ligen, Staffeln Nord/Süd, Auf- und Abstieg, Klauseln, Ausländerlizenzen */
import { describe, expect, it } from 'vitest';
import type { World, Terms } from '@ehm/schema';
import { WorldSchema } from '@ehm/schema';
import * as core from '@ehm/core';
import { phasedByLevel, PROMOTION, offseasonPhase } from '@ehm/core';
import { NEWCOMER_CITIES, advanceOffseason, leagueAssignment } from '@ehm/data';
import { REGION_L2 } from '../../packages/data/src/leagueSystem.ts';
import { einmal, leagueSeason, startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const base = startWorld(2031);
// Eine komplette Saison aller Ligen, einmal für alle Tests dieser Datei (sie verändern die Welt nicht)
const played = einmal(leagueSeason);
const levelOf = (w: World, id: string) => core.levelOfClub(w, id);

describe('Ligensystem', () => {
  it('erzeugt vier spielbare Ligen mit Staffeln Nord (12) und Süd (14)', () => {
    expect(WorldSchema.safeParse(base).success).toBe(true);
    const count = (id: string) => base.clubs.filter((c) => c.leagueId === id).length;
    expect([count('de-1'), count('de-2'), count('de-3n'), count('de-3s')]).toEqual([14, 14, 12, 14]);
    expect(base.clubs.filter((c) => c.leagueId === 'de-3n').every((c) => c.region === 'north')).toBe(true);
    expect(base.clubs.filter((c) => c.leagueId === 'de-3s').every((c) => c.region === 'south')).toBe(true);
    // B-02: jeder Verein der 2. Liga hat seine Region aus REGION_L2 (Ost und Mitte nach Norden, nicht alle in den Süden)
    const l2 = base.clubs.filter((c) => c.leagueId === 'de-2');
    for (const c of l2) expect(Object.keys(REGION_L2), c.shortName).toContain(c.shortName);
    expect(l2.find((c) => c.shortName === 'KAS')?.region).toBe('north');
    expect(l2.find((c) => c.shortName === 'ROS')?.region).toBe('south');
    // Stärke fällt mit der Ligastufe
    const byId = new Map(base.players.map((p) => [p.id, p]));
    const avg = (lv: number) => {
      const cs = base.clubs.filter((c) => levelOf(base, c.id) === lv);
      return cs.reduce((s, c) => s + core.teamStrength(c.matchplan!, byId), 0) / cs.length;
    };
    expect(avg(1)).toBeGreaterThan(avg(2));
    expect(avg(2)).toBeGreaterThan(avg(3));
  });

  langsam('spielt alle Ligen; Oberliga in Staffeln, Nachsaison über Kreuz', () => {
    expect(played().competitions.length).toBe(3);
    expect(played().competitions.every((c) => c.finished && c.champion)).toBe(true);
    const ol = core.compOfLeague(played(), 'de-3n')!;
    expect(ol).toBe(core.compOfLeague(played(), 'de-3s'));
    expect(ol.groups.sort()).toEqual(['de-3n', 'de-3s']);
    // Nord: 11 Gegner × 4 = 44 Spiele, Süd: 13 × 4 = 52
    const games = (id: string) => ol.fixtures.filter((f) => f.stage === 'regular' && (f.home === id || f.away === id)).length;
    const n = played().clubs.find((c) => c.leagueId === 'de-3n')!, s = played().clubs.find((c) => c.leagueId === 'de-3s')!;
    expect(games(n.id)).toBe(44);
    expect(games(s.id)).toBe(52);
    // Achtelfinale mischt die Staffeln
    const r16 = ol.series.filter((x) => x.roundName === 'Achtelfinale');
    expect(r16.length).toBe(8);
    expect(r16.every((x) => played().clubs.find((c) => c.id === x.high)!.leagueId !== played().clubs.find((c) => c.id === x.low)!.leagueId)).toBe(true);
    // Je Staffel steigt der Letzte ab
    expect(ol.down.length).toBe(2);
  });

  langsam('Saisonwechsel: Auf- und Abstieg, Zielgrößen bleiben, neue Vereine aus der Regionalliga', () => {
    // ohne Sanierungsfälle: Ein Zwangsabstieg verschiebt die sportlichen Absteiger (eigener Test), hier geht es um den normalen Ablauf
    const sound = (x: World): World => ({ ...x, clubs: x.clubs.map((c) => ({ ...c, finances: { ...c.finances, restructuring: null } })) });
    let w = played();
    const l1 = core.compOfLeague(w, 'de-1')!, l2 = core.compOfLeague(w, 'de-2')!, ol = core.compOfLeague(w, 'de-3n')!;
    // Meldungen unterwegs mitschreiben (die Liste ist begrenzt, Vertragsmeldungen des ersten Markttags verdrängen ältere)
    const seen = new Set<string>();
    while (offseasonPhase(w) !== null) { w = advanceOffseason(sound(w)); for (const n of w.market.news) seen.add(n.text); }
    expect(WorldSchema.safeParse(w).success).toBe(true);
    // Aufsteiger nach der Lizenzprüfung (S-18): Meister oder Nachrücker
    expect(levelOf(w, l2.promoted || l2.champion!)).toBe(1);
    expect(levelOf(w, ol.promoted || ol.champion!)).toBe(2);
    for (const id of l1.down) expect(levelOf(w, id)).toBe(2);
    for (const id of ol.down) expect(levelOf(w, id)).toBe(4);
    const count = (id: string) => w.clubs.filter((c) => c.leagueId === id).length;
    expect([count('de-1'), count('de-2'), count('de-3n'), count('de-3s')]).toEqual([14, 14, 12, 14]);
    // Regionalliga-Absteiger ohne Spielbetrieb, ohne Spieler
    for (const id of ol.down) {
      expect(w.clubs.find((c) => c.id === id)!.matchplan).toBeNull();
      expect(w.players.some((p) => p.contract?.clubId === id)).toBe(false);
    }
    expect(w.competitions.length).toBe(3);
    // B-01: die Meldung über Aufsteiger aus der Regionalliga kommt an
    expect([...seen].some((t) => t.startsWith('Neu dabei:'))).toBe(true);
    // Ausländerlizenzen der neuen Liga eingehalten
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      const imps = w.players.filter((p) => p.contract?.clubId === c.id && !p.nationalities.includes('DE')).length;
      expect(imps).toBeLessThanOrEqual(core.rulesOf(w, c.id).importSlotsRoster);
    }
  });

  it('Startwelt (W-12): Kader samt Nebenleistungen liegen im Median im Gehaltsrahmen', () => {
    for (const lv of [1, 2, 3]) {
      const r = base.clubs.filter((c) => c.matchplan && levelOf(base, c.id) === lv).map((c) => { const p = core.payrollOf(base, c.id); return (p.players + p.perks + p.staff) / c.finances.salaryBudget; }).sort((a, b) => a - b);
      // K-18: Mit dem Saisonalter verschieben sich die Altersfaktoren der Starttabelle für einzelne Spieler – der Median der Liga 1 liegt je
      // Startwert bei 0,98–1,005 (vor K-18 0,98–1,002; das Einpassen rundet auf ganze Stärkepunkte). Toleranz 1 %.
      expect(r[r.length >> 1]).toBeLessThanOrEqual(1.01);
      expect(r[r.length >> 1]).toBeGreaterThan(0.9);
    }
  });

  langsam('Aufstiegslizenz (S-18): ohne Lizenz steigt der Nächste auf, ohne Kandidaten bleibt der Absteiger', () => {
    const champ = core.compOfLeague(played(), 'de-2')!.champion!;
    let w: World = { ...played(), competitions: played().competitions.map((c) => ({ ...c, promoted: null, licenceDenied: [] })) };
    w = { ...w, clubs: w.clubs.map((c) => (c.id === champ ? { ...c, finances: { ...c.finances, balance: -5_000_000 } } : c)) };
    expect(core.licenceCheck(w, champ).ok).toBe(false);
    w = core.reviewLicences(w, ['de-2']);
    const l2 = core.compOfLeague(w, 'de-2')!;
    expect(l2.licenceDenied[0]).toBe(champ);
    expect(l2.promoted).toBeTruthy();
    expect(l2.promoted).not.toBe(champ);
    expect(core.licenceCheck(w, l2.promoted!).ok).toBe(true);
    expect(core.leagueMoves(w).find((m) => m.kind === 'up' && m.from === 'de-2')?.clubId).toBe(l2.promoted);
    // niemand mit Lizenz: kein Aufsteiger, ein Absteiger weniger aus der Liga darüber
    const none: World = { ...w, competitions: w.competitions.map((c) => (c.leagueId === 'de-2' ? { ...c, promoted: '' } : c)) };
    const downs = (x: World) => core.leagueMoves(x).filter((m) => m.kind === 'down' && m.from === 'de-1').length;
    expect(core.leagueMoves(none).some((m) => m.kind === 'up' && m.from === 'de-2')).toBe(false);
    expect(downs(none)).toBe(downs(w) - 1);
  });

  langsam('Klassenerhalt ohne Lizenz-Aufsteiger (B-36): Anzeige, Bilanz und Sponsoren sehen keinen Abstieg', () => {
    const last = core.compOfLeague(played(), 'de-1')!.down[0];
    const normal: World = { ...played(), competitions: played().competitions.map((c) => (c.leagueId === 'de-2' ? { ...c, promoted: c.champion } : c)) };
    const none: World = { ...played(), competitions: played().competitions.map((c) => (c.leagueId === 'de-2' ? { ...c, promoted: '' } : c)) };
    expect(core.isRelegated(normal, last)).toBe(true);
    expect(core.isRelegated(none, last)).toBe(false);
    expect(core.nextLeagueOf(none, last).level).toBe(1);
    const goal = (w: World) => core.seasonReview({ ...w, clubs: w.clubs.map((c) => (c.id === last ? { ...c, seasonGoal: 'survival' as const } : c)) }, last).grades.sport;
    expect(goal(normal)).toBeLessThan(0);
    expect(goal(none)).toBe(0);
    // Solange Liga 2 noch läuft, gilt der sportliche Abstieg
    const open: World = { ...none, competitions: none.competitions.map((c) => (c.leagueId === 'de-2' ? { ...c, finished: false, promoted: null } : c)) };
    expect(core.isRelegated(open, last)).toBe(true);
  });

  langsam('Nachrücker nach Zwangsabstieg (E4.16): der erste mit Lizenz; ohne Lizenz bleibt der Absteiger; Sollgröße hält', () => {
    const l1 = core.compOfLeague(played(), 'de-1')!, down = l1.down[0];
    const reviewed = core.reviewLicences({ ...played(), competitions: played().competitions.map((c) => ({ ...c, promoted: null, licenceDenied: [] })) }, ['de-2']);
    const forced = reviewed.clubs.find((c) => c.leagueId === 'de-1' && c.id !== down)!.id;
    const l2 = core.compOfLeague(reviewed, 'de-2')!;
    const order = core.promotionOrderByPoints(reviewed, l2).filter((id) => id !== l2.promoted);
    const money = (w: World, ids: string[], v: number): World => ({ ...w, clubs: w.clubs.map((c) => (ids.includes(c.id) ? { ...c, venue: { ...c.venue, blocks: [] }, finances: { ...c.finances, balance: v, history: [] } } : c)) });
    const size = (lg: ReturnType<typeof leagueAssignment>) => [...lg.league.values()].filter((x) => x === 'de-1').length;
    // der Erste der Reihenfolge ist pleite, der Zweite hat eine Lizenz
    const a = leagueAssignment(money(money(reviewed, order, -9e9), [order[1]], 9e9), [forced]);
    expect(a.league.get(order[0])).toBe('de-2');
    expect(a.league.get(order[1])).toBe('de-1');
    expect(a.league.get(forced)).toBe('de-2');
    expect(a.league.get(down)).toBe('de-2');
    expect(size(a)).toBe(14);
    // niemand hat eine Lizenz: der sportliche Absteiger bleibt
    const b = leagueAssignment(money(reviewed, order, -9e9), [forced]);
    expect(b.league.get(down)).toBe('de-1');
    expect(b.moves.some((m) => m.clubId === down)).toBe(false);
    expect(size(b)).toBe(14);
  });

  it('Neulinge: genug echte Städte, keine doppelt, keine aus den Vorlagen (E4.17)', () => {
    const all = [...NEWCOMER_CITIES.north, ...NEWCOMER_CITIES.south].map(([c]) => c);
    expect(all.length).toBeGreaterThanOrEqual(72);
    expect(new Set(all).size).toBe(all.length);
    const used = new Set(base.clubs.map((c) => c.city));
    expect(all.filter((c) => used.has(c))).toEqual([]);
  });

  it('Saisonziele heißen nach der gespielten Runde: Liga 3 beginnt mit dem Achtelfinale (B-37)', () => {
    const one = (lv: number) => base.clubs.find((c) => levelOf(base, c.id) === lv)!.id;
    const names = (lv: number) => (['title', 'semifinal', 'quarterfinal', 'prePlayoffs', 'survival'] as const).map((g) => core.goalName(base, one(lv), g));
    expect(names(1)).toEqual(['Finale', 'Halbfinale', 'Viertelfinale', 'Pre-Playoffs', 'Klassenerhalt']);
    expect(names(2)).toEqual(names(1));
    expect(names(3)).toEqual(['Halbfinale', 'Viertelfinale', 'Achtelfinale', 'Pre-Playoffs', 'Klassenerhalt']);
  });

  langsam('Tabelle zählt kein Spiel mit einem Verein außerhalb der Liga (O-64)', () => {
    const comp = core.compOfLeague(played(), 'de-1')!, before = core.regularTableOf(played(), comp, 'de-1');
    const f = comp.fixtures.find((x) => x.stage === 'regular')!;
    const odd = { ...comp, fixtures: [...comp.fixtures, { ...f, id: 'fremd', away: 'gibt-es-nicht' }] };
    expect(core.regularTableOf(played(), odd, 'de-1')).toEqual(before);
  });

  langsam('Vertragsklauseln: Gehalt bei Aufstieg, Ligavertrag wird bei Abstieg ungültig', () => {
    const l1 = core.compOfLeague(played(), 'de-1')!, l2 = core.compOfLeague(played(), 'de-2')!;
    const up = l2.promoted || l2.champion!, down = l1.down[0];
    // ohne Gehaltsverzicht: Der endet mit der Saison, das Gehalt steigt dann ohnehin
    const pick = (clubId: string) => played().players.find((p) => p.contract?.clubId === clubId && p.contract.untilSeason > played().season && !p.contract.waiver && p.nationalities.includes('DE'))!;
    const a = pick(up), b = pick(down);
    const w0: World = {
      ...played(),
      players: played().players.map((p) =>
        p.id === a.id ? { ...p, contract: { ...p.contract!, clauses: { ...p.contract!.clauses, exit: false, relegation: false, promotionRaise: 0.2 } } }
        : p.id === b.id ? { ...p, contract: { ...p.contract!, clauses: { ...p.contract!.clauses, exit: false, relegation: false, league: 1 } } }
        : p),
    };
    let w = w0;
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    const a2 = w.players.find((p) => p.id === a.id);
    // nur der alte Vertrag; nach einem Aufhebungsvertrag im Sommer kann er neu unterschrieben haben (K-22 L25)
    if (a2?.contract && a2.contract.clubId === up && a2.contract.fromSeason === a.contract!.fromSeason) expect(a2.contract.salary).toBe(Math.round((a.contract!.salary * 1.2) / 500) * 500);
    const b2 = w.players.find((p) => p.id === b.id);
    // Der alte Ligavertrag (nur Liga 1) läuft nach dem Abstieg nicht weiter; ein im Sommer neu ausgehandelter Vertrag ist erlaubt
    expect(b2?.contract?.clubId === down && b2.contract.clauses.league === 1).toBe(false);
  });

  langsam('Ligaklausel der Sponsoren (P-06): nur diese Liga endet, Anpassung folgt dem Liganiveau, ohne Klausel bleibt', () => {
    // Absteiger der 2. Liga: Der aus Liga 1 kann durch einen Zwangsabstieg gerettet werden
    const down = core.compOfLeague(played(), 'de-2')!.down[0];
    const c0 = played().clubs.find((c) => c.id === down)!;
    const deals = c0.sponsors.deals.slice(0, 3).map((d, i) => ({ ...d, untilSeason: played().season + 3, relegationExit: false, leagueClause: (['leagueOnly', 'adjust', 'none'] as const)[i] }));
    expect(deals.length).toBe(3);
    const w0: World = { ...played(), clubs: played().clubs.map((c) => (c.id === down ? { ...c, sponsors: { ...c.sponsors, deals } } : c)) };
    let w = w0;
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    const after = w.clubs.find((c) => c.id === down)!.sponsors.deals;
    expect(after.some((d) => d.id === deals[0].id)).toBe(false);
    expect(after.find((d) => d.id === deals[1].id)!.base).toBeLessThan(deals[1].base);
    expect(after.find((d) => d.id === deals[2].id)!.base).toBe(deals[2].base);
  });

  langsam('Abstieg aus der Oberliga beendet das Spiel (ohne letzte Chance)', () => {
    const ol = core.compOfLeague(played(), 'de-3n')!;
    const me = ol.down[0];
    const w0: World = { ...played(), clubs: played().clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) };
    let w = w0;
    for (let i = 0; i < 4 && !w.fired && offseasonPhase(w) !== null; i++) w = advanceOffseason(w);
    expect(w.fired?.clubId).toBe(me);
    expect(w.fired?.final).toBe(true);
    expect(core.lastChance(w).fired).not.toBeNull();
  });

  it('Bewertung: Spieler schätzen die Abstiegsklausel, mögen Gehaltskürzung bei Abstieg nicht', () => {
    const club = base.clubs.find((c) => c.leagueId === 'de-2')!;
    const p = base.players.find((x) => !x.contract)!;
    const t = (cl: Partial<Terms['clauses']>): Terms => ({
      salary: 50_000, years: 2, role: 'regular', perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 }, bonus: { perPoint: 0, playoffs: 0 },
      clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0, ...cl }, promises: [],
    });
    expect(core.clauseValue(base, p, club.id, t({ relegation: true }))).toBeGreaterThan(0);
    expect(core.clauseValue(base, p, club.id, t({ relegationCut: 0.3 }))).toBeLessThan(0);
    expect(core.clauseValue(base, p, club.id, t({ league: 1 }))).toBeLessThan(0);
  });

  langsam('Etats und Sponsoren hängen von der Liga ab, die Gehaltsforderung nicht (ein Markt)', () => {
    const p = base.players.find((x) => !x.contract && x.position !== 'G')!;
    const c = (lid: string) => base.clubs.find((x) => x.leagueId === lid)!.id;
    const s1 = core.expectedSalary(base, p, c('de-1')), s2 = core.expectedSalary(base, p, c('de-2')), s3 = core.expectedSalary(base, p, c('de-3s'));
    // P-08: ein Gehaltsmarkt über alle Ligen – die Forderung hängt nicht vom bietenden Verein ab
    expect(s1).toBe(s2);
    expect(s2).toBe(s3);
    const avg = (lv: number, f: (x: World['clubs'][number]) => number) => {
      const cs = played().clubs.filter((x) => x.matchplan && levelOf(played(), x.id) === lv);
      return cs.reduce((t, x) => t + f(x), 0) / cs.length;
    };
    const sponsors = (x: World['clubs'][number]) => x.finances.ledger.reduce((t, m) => t + (m.items.sponsors ?? 0), 0);
    expect(avg(1, (x) => x.finances.budget)).toBeGreaterThan(avg(2, (x) => x.finances.budget));
    expect(avg(2, (x) => x.finances.budget)).toBeGreaterThan(avg(3, (x) => x.finances.budget));
    expect(avg(1, sponsors)).toBeGreaterThan(avg(2, sponsors));
    expect(avg(2, sponsors)).toBeGreaterThan(avg(3, sponsors));
  });

  it('Liga-Scouting umschalten', () => {
    const me = base.clubs.find((c) => c.leagueId === 'de-2')!.id;
    const w0: World = { ...base, scouting: { ...base.scouting, [me]: base.scouting[me] ?? { bank: {}, knowledge: {}, watch: [], leagues: [], lastUpdate: base.date } } };
    const w1 = core.toggleScoutLeague(w0, me, 'de-1');
    expect(w1.scouting[me].leagues).toEqual(['de-1']);
    expect(core.toggleScoutLeague(w1, me, 'de-1').scouting[me].leagues).toEqual([]);
  });
});

describe('M-06 Aufsteiger wachsen stufenweise in die neue Liga', () => {
  const arch = (season: number, leagueId: string) => ({ season, leagueId, table: [{ clubId: 'X' }] });
  const mk = (archive: unknown[]) => ({
    leagues: [{ id: 'L1', level: 1 }, { id: 'L2', level: 2 }],
    clubs: [{ id: 'X', leagueId: 'L1' }],
    archive,
  }) as never;
  const base = (lv: number) => (lv === 1 ? 100 : 40);
  it('1. Jahr, 2. Jahr, danach voll; ohne Aufstieg voll', () => {
    expect(phasedByLevel(mk([arch(2026, 'L2')]), 'X', base)).toBeCloseTo(40 + 60 * PROMOTION.PHASE[0]);
    expect(phasedByLevel(mk([arch(2027, 'L1'), arch(2026, 'L2')]), 'X', base)).toBeCloseTo(40 + 60 * PROMOTION.PHASE[1]);
    expect(phasedByLevel(mk([arch(2028, 'L1'), arch(2027, 'L1'), arch(2026, 'L2')]), 'X', base)).toBe(100);
    expect(phasedByLevel(mk([]), 'X', base)).toBe(100);
    expect(phasedByLevel(mk([arch(2026, 'L1')]), 'X', base)).toBe(100);
  });
});
