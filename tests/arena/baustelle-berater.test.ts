/** Z-5: Baustellen (Spatenstich, Ereignisse, Eröffnung) und Berater-Anrufe (Geheimtipps, Tryout, Vereinslose) */
import { describe, it, expect } from 'vitest';
import type { World, AgentCall } from '@ehm/schema';
import * as core from '@ehm/core';
import { advanceSummerToNext, offseasonDay, gemDates, summerTermine } from '@ehm/data';
import { humanSeason } from '../fixtures.ts';
import { offseasonPhase } from '@ehm/core';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const base: World = humanSeason();
const me = core.humanClub(base)!.id;
const clubOf = (w: World) => w.clubs.find((c) => c.id === me)!;
const rich = (w: World): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, finances: { ...c.finances, balance: 9_000_000, frozen: false } } : c)) });
const days = (w: World, n: number) => { for (let i = 0; i < n && offseasonPhase(w) !== null; i++) w = offseasonDay(w); return w; };

describe('Z-5 Baustelle', () => {
  const opts = core.venueOptions(clubOf(base)).filter((o) => !o.blocked);
  const stand = opts.find((o) => o.key.startsWith('block'));
  const small = opts.find((o) => !o.key.startsWith('block') && o.weeks > 0 && !o.operatorOnly);

  langsam('Tribüne: Spatenstich einige Tage nach der Bestellung, nicht sofort', () => {
    if (!stand) return;
    let w = core.orderVenueBuild(rich(base), me, stand.key, stand.operatorOnly ? 'operator' : 'cash').world;
    expect(core.openSiteNotices(w, me)).toHaveLength(0);
    w = days(w, 1);
    expect(core.openSiteNotices(w, me)).toHaveLength(0);
    const b = clubOf(w).venue.builds[0];
    const gb = core.groundbreakingDate(b);
    expect(core.daysBetween(b.start, gb)).toBeGreaterThanOrEqual(core.SITE.SPATENSTICH_AFTER);
    w = days(w, core.daysBetween(w.date, gb) + 1);
    const n = core.openSiteNotices(w, me);
    expect(n.map((x) => x.kind)).toEqual(['spatenstich']);
    expect(clubOf(w).events.log.some((e) => e.defId === 'bau.spatenstich')).toBe(true);
  });

  langsam('kleiner Ausbau: kein Spatenstich, nur Eröffnung', () => {
    if (!small) return;
    let w = core.orderVenueBuild(rich(base), me, small.key, 'cash').world;
    const b = clubOf(w).venue.builds[0];
    expect(core.hasGroundbreaking(b)).toBe(false);
    w = days(w, core.daysBetween(w.date, b.ready) + 1);
    const kinds = clubOf(w).venue.site.notices.map((x) => x.kind);
    expect(kinds).not.toContain('spatenstich');
    expect(kinds).toContain('eroeffnung');
  });

  it('Ereignis mit Wahl: Standardantwort nach der Frist, Verzug verschiebt die Fertigstellung', () => {
    if (!stand) return;
    let w = core.orderVenueBuild(rich(base), me, stand.key, stand.operatorOnly ? 'operator' : 'cash').world;
    const b0 = clubOf(w).venue.builds[0];
    // ein Ereignis von Hand setzen (Lieferengpass, Standard „warten“ = Verzug)
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, venue: { ...c.venue, site: { ...c.venue.site, pending: { defId: 'lieferengpass', buildKey: b0.key, date: w.date, due: core.addDays(w.date, 1) } } } } : c)) };
    expect(core.openDecisions(w, me).some((d) => d.kind === 'site')).toBe(true);
    w = days(w, 2);
    const b1 = clubOf(w).venue.builds[0];
    expect(clubOf(w).venue.site.pending).toBeNull();
    expect(b1.delayDays).toBeGreaterThanOrEqual(14);
    expect(b1.ready > b0.ready).toBe(true);
    expect(clubOf(w).venue.site.log[0].defId).toBe('lieferengpass');
  });

  it('Katalog: jede Standardantwort existiert, Platzhalter nur {bau}', () => {
    for (const d of core.SITE_EVENTS) {
      expect(d.options.some((o) => o.id === d.fallback)).toBe(true);
      expect(d.text('X')).not.toMatch(/\{/);
    }
  });
});

describe('Z-5 Berater-Anrufe', () => {
  it('2–4 Geheimtipps je Sommer zwischen Exit-Gesprächen und Ende Juli', () => {
    const talks = summerTermine(base, me).find((t) => t.id === 'talks')!.date;
    const d = gemDates(base, me, talks);
    expect(d.length).toBeGreaterThanOrEqual(2);
    expect(d.length).toBeLessThanOrEqual(4);
    for (const x of d) { expect(x > talks).toBe(true); expect(x <= `${talks.slice(0, 4)}-07-31`).toBe(true); }
  });

  langsam('„Weiter“ hält am Tag eines Anrufs; Tryout kostet, endet nach zwei Monaten, danach Vertrag möglich', () => {
    let w = core.initScouting(rich(base), me);
    let call: AgentCall | undefined;
    for (let i = 0; i < 30 && !call && offseasonPhase(w) !== null; i++) {
      w = advanceSummerToNext(w, me);
      call = core.openAgentCalls(w, me).find((a) => a.kind === 'gem');
      for (const a of core.openAgentCalls(w, me)) if (a.kind !== 'gem') w = core.answerAgent(w, me, a.id, 'decline').world;
      w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, venue: { ...c.venue, site: { ...c.venue.site, notices: c.venue.site.notices.map((n) => ({ ...n, seen: true })) } } } : c)) };
    }
    expect(call).toBeTruthy();
    expect(call!.date).toBe(w.date);
    expect(['gem', 'solid', 'flop']).toContain(call!.tier);
    const before = clubOf(w).finances.ledger.reduce((s, l) => s + (l.items.salaries ?? 0), 0);
    const r = core.answerAgent(w, me, call!.id, 'tryout');
    expect(r.error).toBeUndefined();
    w = r.world;
    const p = w.players.find((x) => x.id === call!.playerId)!;
    expect(p.tryout?.clubId).toBe(me);
    expect(w.scouting[me].knowledge[p.id]).toBeGreaterThanOrEqual(core.AGENTS.TRYOUT_KNOW_START);
    const fee = core.tryoutFee(call!);
    expect(fee).toBeGreaterThan(call!.ask * core.AGENTS.TRYOUT_DAYS / 365);
    expect(clubOf(w).finances.ledger.reduce((s, l) => s + (l.items.salaries ?? 0), 0)).toBeLessThan(before);
    // zwei Monate später: beendet (oder abgeworben)
    w = days(w, core.AGENTS.TRYOUT_DAYS + 1);
    const a = clubOf(w).agents.calls.find((x) => x.id === call!.id)!;
    expect(['ended', 'snapped']).toContain(a.status);
    if (a.status === 'ended') {
      expect(core.tryoutsEnding(w, me)).toHaveLength(1);
      const s = core.answerAgent(w, me, a.id, 'sign');
      if (!s.error) {
        const q = s.world.players.find((x) => x.id === a.playerId)!;
        expect(q.contract?.clubId ?? q.nextContract?.clubId).toBe(me);
        expect(q.tryout).toBeNull();
      }
    }
  });

  it('Qualität der Geheimtipps: Mischung etwa 15/70/15', () => {
    const n = { gem: 0, solid: 0, flop: 0 };
    for (let i = 0; i < 400; i++) {
      const r = core.hash01(`gem-art:${me}:2027-06-${String(1 + (i % 28)).padStart(2, '0')}:${i}`);
      n[r < core.AGENTS.GEM_TIER.gem ? 'gem' : r < core.AGENTS.GEM_TIER.gem + core.AGENTS.GEM_TIER.solid ? 'solid' : 'flop']++;
    }
    expect(n.gem / 400).toBeGreaterThan(0.08);
    expect(n.solid / 400).toBeGreaterThan(0.6);
    expect(n.flop / 400).toBeGreaterThan(0.08);
  });
});
