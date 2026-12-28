/** Tests: Events (Termine, Zufallsereignisse, Stimmung) */
import { describe, it, expect } from 'vitest';
import { WorldSchema } from '@ehm/schema';
import { comp } from '../helpers.ts';
import { startWorld, human60 } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

describe('Events', () => {
  it('Katalog: eindeutige IDs, jede Standardantwort existiert', async () => {
    const core = await import('@ehm/core');
    expect(core.TERMINE.length).toBeGreaterThanOrEqual(9);
    expect(core.RANDOM_EVENTS.length).toBeGreaterThanOrEqual(15);
    const ids = [...core.TERMINE, ...core.RANDOM_EVENTS].map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of core.RANDOM_EVENTS) expect(!!r.silent || r.options.some((o) => o.id === r.fallback)).toBe(true);
  });

  langsam('Termine ersetzen Trainingseinheiten und wirken; „Spiel der Saison“ gibt Formschub', async () => {
    const core = await import('@ehm/core');
    let w = startWorld(91, { singleLeague: true });
    const me = w.clubs[0].id;
    // P-12: der Teamabend ist umgebaut (eigener Termin, nur mit Schalter)
    const abend = core.CONFIG.P12.ON ? 'teamabendP12' : 'teamabend';
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const }, events: { ...c.events, plan: [{ id: abend }, { id: 'spielDerSaison' }] } } : c)) };
    const before = w.players.filter((p) => p.contract?.clubId === me).reduce((s, p) => s + p.condition.morale, 0);
    // Woche wie im Tagesablauf: Training, Heilen, Wochen-Events, Ausfälle decken (P-10 C: früher startWeek)
    const date = core.nextMatchDate(w)!;
    w = core.coverInjuries(core.runWeekEvents(core.healInjuries(core.runTraining(w, date), date), date), date, { human: false });
    const club = w.clubs.find((c) => c.id === me)!;
    expect(club.training.week!.units).toHaveLength(1);
    expect(club.events.plan).toHaveLength(0);
    expect(club.events.log.map((l) => l.defId)).toEqual(expect.arrayContaining([abend, 'spielDerSaison']));
    expect(club.events.gameOfSeason).not.toBeNull();
    const fx = comp(w)!.fixtures.find((f) => f.id === club.events.gameOfSeason)!;
    const input = core.matchInputFor(w, fx);
    const team = fx.home === me ? input.home : input.away;
    const p0 = team.players[0];
    expect(p0.condition.form).toBeGreaterThan(w.players.find((p) => p.id === p0.id)!.condition.form);
    const after = w.players.filter((p) => p.contract?.clubId === me).reduce((s, p) => s + p.condition.morale, 0);
    expect(after).not.toBe(before);
  });

  it('Saison: Anlässe aus der Lage (P-12 b3a), Popups mit Abstand, Stimmungswerte bleiben im Rahmen', async () => {
    const core = await import('@ehm/core');
    const w = human60();
    const me = w.clubs[0].id;
    const club = w.clubs.find((c) => c.id === me)!;
    const randoms = club.events.done.filter((d) => core.RANDOM_EVENTS.some((r) => r.id === d.id));
    expect(randoms.length).toBeGreaterThanOrEqual(4);
    // inkl. stiller und ausgelöster Anlässe (Geburtstage, Spiele …)
    expect(randoms.length).toBeLessThanOrEqual(90);
    // Drossel: zwischen zwei Popups mindestens LAGE.POPUP_GAP Tage
    // Geldentscheidungen (`alwaysAsk`, z. B. Playoff-Prämie) sind von der Drossel ausgenommen (b4)
    const pops = randoms.filter((d) => d.popup && !core.RANDOM_EVENTS.find((r) => r.id === d.id)?.alwaysAsk).map((d) => d.date);
    for (let i = 1; i < pops.length; i++) expect(core.daysBetween(pops[i - 1], pops[i])).toBeGreaterThanOrEqual(core.CONFIG.LAGE.POPUP_GAP);
    for (const c of w.clubs) { expect(c.mood.fans).toBeGreaterThanOrEqual(0); expect(c.mood.fans).toBeLessThanOrEqual(100); }
    expect(WorldSchema.safeParse(w).success).toBe(true);
  });
});

describe('Events: Sperre, Eiszeit-Versprechen, KI-Vereine (Lücken 29.11.2026)', () => {
  langsam('„Ein Spiel auf die Tribüne“ sperrt den Spieler für das nächste Spiel', async () => {
    const core = await import('@ehm/core');
    let w = startWorld(93, { singleLeague: true });
    const me = w.clubs[0].id;
    const plan = w.clubs[0].matchplan!;
    const pid = plan.forwardLines[0][0];
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const }, events: { ...c.events, pending: { defId: 'feiern', date: w.date, subjects: [pid] } } } : c)) };
    w = core.resolvePending(w, me, 'sperre');
    expect(w.players.find((p) => p.id === pid)!.suspended).toBe(1);
    expect(core.isAvailable(w.players.find((p) => p.id === pid)!, w.date)).toBe(false);
    const fx = comp(w)!.fixtures.find((f) => f.home === me || f.away === me)!;
    const inp = core.matchInputFor(w, fx);
    const team = fx.home === me ? inp.home : inp.away;
    expect(team.plan.forwardLines.flat()).not.toContain(pid);
    // bis nach dem ersten eigenen Spiel spielen: Sperre ist abgesessen
    while (!comp(w)!.fixtures.some((f) => f.result && (f.home === me || f.away === me))) w = core.playDay(w).world;
    expect(w.players.find((p) => p.id === pid)!.suspended).toBe(0);
  });

  it('„Mehr Eiszeit in Aussicht stellen“ wird zum Versprechen im Vertrag', async () => {
    const core = await import('@ehm/core');
    let w = startWorld(94, { singleLeague: true });
    const me = w.clubs[0].id;
    const p = w.players.find((x) => x.contract?.clubId === me && x.position === 'LD')!;
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const }, events: { ...c.events, pending: { defId: 'eiszeit', date: w.date, subjects: [p.id] } } } : c)) };
    w = core.resolvePending(w, me, 'versprechen');
    expect(w.players.find((x) => x.id === p.id)!.contract!.promises.map((x) => x.type)).toContain('top4D');
  });

  it('KI-Vereine erleben Termine, Zufallsereignisse und Spieltagsaktionen – ohne Nachrichten für den Manager', async () => {
    const core = await import('@ehm/core');
    const w = human60();
    const me = w.clubs[0].id;
    const ai = w.clubs.filter((c) => c.id !== me);
    const termine = ai.flatMap((c) => c.events.log.filter((l) => core.TERMINE.some((t) => t.id === l.defId)));
    const randoms = ai.flatMap((c) => c.events.log.filter((l) => core.RANDOM_EVENTS.some((r) => r.id === l.defId)));
    expect(termine.length).toBeGreaterThan(5);
    expect(randoms.length).toBeGreaterThan(ai.length * 3);
    expect(ai.some((c) => c.stadium.games.some((g) => g.actionId))).toBe(true);
    const own = new Set(w.clubs.find((c) => c.id === me)!.events.log.map((l) => `${l.title}: ${l.text}`));
    const aiTexts = new Set(ai.flatMap((c) => c.events.log.map((l) => `${l.title}: ${l.text}`)).filter((t) => !own.has(t)));
    expect(w.market.news.filter((n) => aiTexts.has(n.text)).length).toBe(0);
    expect(WorldSchema.safeParse(w).success).toBe(true);
  });
});

describe('Termine je Woche und Werbedreh (T-14 Sonde 6)', async () => {
  const core = await import('@ehm/core');
  it('setTermine nimmt höchstens terminSlots Termine je Woche an; Werbedreh hat eine Wartezeit', () => {
    const w = human60();
    const me = core.humanClub(w)!;
    const wk = core.addDays(core.mondayOf(w.date), 7);
    const slots = core.terminSlots(core.gamesInWeek(w, me.id, wk));
    const day = (k: number) => core.addDays(wk, k);
    const ok = core.runCommand(w, me.id, 'setTermine', Array.from({ length: slots }, (_, k) => ({ id: 'autogrammstunde', day: day(k) })));
    expect(ok.error).toBeUndefined();
    const many = core.runCommand(w, me.id, 'setTermine', Array.from({ length: 5 }, (_, k) => ({ id: 'werbedreh', day: day(k % 7) })));
    expect(many.error).toMatch(/Zu viele Termine/);
    expect(many.world).toBe(w);
    expect(core.terminDef('werbedreh')!.cooldown).toBeGreaterThan(0);
  });
});
