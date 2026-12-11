/** Tests: Verletzungen und medizinische Abteilung */
import { describe, it, expect } from 'vitest';
import { WorldSchema } from '@ehm/schema';
import { playDay } from '@ehm/core';
import { generateWorld, importWorldJson, exportWorldJson } from '@ehm/data';
import { world, input, comp } from './helpers.ts';

describe('Verletzungen & medizinische Abteilung', () => {
  it('Saison: im Schnitt 1–2 Verletzte je Team, Verletzte stehen nie in der Aufstellung eines Spiels', async () => {
    const core = await import('@ehm/core');
    let w = generateWorld(88, { singleLeague: true });
    expect(w.clubs.every((c) => ['doctor', 'physio', 'athleticsCoach'].every((r) => w.staff.some((s) => s.contract?.clubId === c.id && s.role === r)))).toBe(true);
    const counts: number[] = [];
    for (let i = 0; i < 60; i++) {
      w = core.playDay(w).world;
      for (const c of w.clubs) counts.push(core.injuredCount(w, c.id));
      const f = comp(w)!.fixtures.find((x) => x.day === comp(w)!.day + 1);
      if (f) {
        const input = core.matchInputFor(w, f);
        for (const t of [input.home, input.away]) {
          // Personalnot (S-16): drei Sturmreihen bzw. Nachwuchs-Platzhalter – ein Verletzter steht nie mehr auf dem Eis
          const byId = new Map([...w.players, ...t.players.filter((p) => core.isTemp(p.id))].map((p) => [p.id, p]));
          const lines = t.plan.forwardShares[3] === 0 ? t.plan.forwardLines.slice(0, 3) : t.plan.forwardLines;
          const ids = [...lines.flat(), ...t.plan.defensePairs.flat(), ...t.plan.goalies];
          expect(ids.every((id) => core.isAvailable(byId.get(id)!, f.date))).toBe(true);
        }
      }
    }
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    expect(avg).toBeGreaterThan(0.6);
    expect(avg).toBeLessThan(2.6);
    expect(w.players.some((p) => p.injuries.length > 0 || p.injury)).toBe(true);
  });

  it('Ausfälle werden ersetzt, Physio verkürzt, Staff-Markt: einstellen und entlassen', async () => {
    const core = await import('@ehm/core');
    const w = generateWorld(89, { singleLeague: true });
    const club = w.clubs[0];
    const roster = w.players.filter((p) => p.contract?.clubId === club.id);
    const star = club.matchplan!.forwardLines[0][1];
    const date = comp(w)!.fixtures[0].date;
    const hurt = roster.map((p) => (p.id === star ? { ...p, injury: core.makeInjury(w, p, date, 'game', 'test') } : p));
    const { plan, swaps } = core.coverPlan(club.matchplan!, hurt, date);
    expect(swaps).toHaveLength(1);
    expect(plan.forwardLines.flat()).not.toContain(star);
    // Physio: ohne Physiotherapeut dauert es länger
    const physio = w.staff.find((s) => s.contract?.clubId === club.id && s.role === 'physio')!;
    const noPhysio = { ...w, staff: w.staff.filter((s) => s.id !== physio.id) };
    expect(core.medicalFactors(noPhysio, club.id).duration).toBeGreaterThan(core.medicalFactors(w, club.id).duration);
    // Staff-Markt
    const before = w.clubs[0].finances.balance;
    const fired = core.releaseStaff(w, physio.id);
    expect(fired.staff.find((s) => s.id === physio.id)!.contract).toBeNull();
    expect(fired.clubs[0].finances.balance).toBeLessThan(before);
    const cand = fired.staff.find((s) => !s.contract && s.role === 'physio' && s.id !== physio.id)!;
    const hired = core.hireStaff(fired, club.id, cand.id, 2);
    expect(hired.error).toBeUndefined();
    expect(hired.world.staff.find((s) => s.id === cand.id)!.contract!.clubId).toBe(club.id);
    expect(core.hireStaff(hired.world, club.id, physio.id, 1).error).toBeDefined(); // nur ein Physio
    expect(WorldSchema.safeParse(hired.world).success).toBe(true);
  });

  // Migrationen ruhen während der Entwicklung (Matthias 04.12.2026): veraltete Stände werden abgewiesen
  it.skip('alte Spielstände bekommen eine medizinische Abteilung', () => {
    const w = generateWorld(90, { singleLeague: true });
    const raw = JSON.parse(exportWorldJson(w));
    raw.schemaVersion = 12;
    raw.staff = raw.staff.filter((s: { role: string }) => !['doctor', 'physio', 'athleticsCoach'].includes(s.role));
    for (const p of raw.players) { delete p.injury; delete p.injuries; }
    const r = importWorldJson(JSON.stringify(raw));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.world.clubs.every((c) => r.world.staff.some((s) => s.contract?.clubId === c.id && s.role === 'doctor'))).toBe(true);
  });
});

describe('Aufstellung zum Anpfiff (S-11/S-12)', async () => {
  const { prepareMatchday, lineupQuestion, coverLineup, nextMatchDay, humanClub } = await import('@ehm/core');
  const { human60 } = await import('./fixtures.ts');
  it('Vorbereiten lässt die Manager-Aufstellung stehen, meldet Ausfälle, „KI stellt auf“ ersetzt nur diese; playDay läuft danach ohne Doppelung', () => {
    const w0 = human60();
    const me = humanClub(w0)!;
    // Ausfälle aus der Testwelt vorher ersetzen (sauberer Ausgangspunkt)
    const ready = coverLineup(prepareMatchday(w0), me.id);
    const date = nextMatchDay(ready)!;
    expect(ready.prepared).toBe(date);
    expect(prepareMatchday(ready)).toBe(ready); // zweites Mal: nichts zu tun
    // einen aufgestellten Spieler sperren (Ausfall wie verletzt)
    const plan = ready.clubs.find((c) => c.id === me.id)!.matchplan!;
    const victim = plan.forwardLines[0][0];
    const hurt = { ...ready, players: ready.players.map((p) => (p.id === victim ? { ...p, suspended: 2 } : p)) };
    const plays = hurt.competitions.some((c) => c.fixtures.some((f) => f.date === date && (f.home === me.id || f.away === me.id)));
    if (plays) {
      expect(lineupQuestion(hurt, me.id).map((x) => x.playerId)).toContain(victim);
      const fixed = coverLineup(hurt, me.id);
      const plan2 = fixed.clubs.find((c) => c.id === me.id)!.matchplan!;
      expect(plan2.forwardLines.flat()).not.toContain(victim);
      // alle übrigen Plätze unverändert
      const same = plan.forwardLines.flat().filter((id, i) => id !== victim && plan2.forwardLines.flat()[i] === id).length;
      expect(same).toBe(plan.forwardLines.flat().length - 1);
      expect(lineupQuestion(fixed, me.id)).toEqual([]);
    }
    // Monatsabschlüsse laufen nicht doppelt
    const months = (w: typeof w0) => w.clubs.find((c) => c.id === me.id)!.finances.ledger.length;
    expect(months(playDay(ready).world)).toBe(months(playDay(w0).world));
  });

  it('„Schnell weiter“ (T-16): askLineupOf hält bei Ausfall an, coverLineupOf stellt ohne Rückfrage um und spielt weiter', async () => {
    const { playDays } = await import('@ehm/core');
    const w0 = human60();
    const ready = coverLineup(prepareMatchday(w0), humanClub(w0)!.id);
    const me = humanClub(ready)!;
    const date = ready.prepared!;
    const plays = ready.competitions.some((c) => c.fixtures.some((f) => f.date === date && (f.home === me.id || f.away === me.id)));
    if (!plays) return;
    const victim = me.matchplan!.forwardLines[0][0];
    const hurt = { ...ready, players: ready.players.map((p) => (p.id === victim ? { ...p, suspended: 2 } : p)) };
    // mit Rückfrage: bleibt vor dem Spiel stehen
    expect(playDays(hurt, 1, undefined, { askLineupOf: me.id }).date).toBe(hurt.date);
    // ohne Rückfrage: Co-Trainer ersetzt, der Spieltag wird gespielt
    const auto = playDays(hurt, 1, undefined, { coverLineupOf: me.id });
    expect(auto.date > hurt.date).toBe(true);
    expect(auto.market.news.some((n) => n.topic === 'lineup.cover')).toBe(true);
  });
});

describe('Verletzung senkt die Form (S-15)', async () => {
  const { withInjury, INJ } = { ...(await import('@ehm/core')), INJ: (await import('../packages/core/src/config/injuries.ts')).INJ };
  it('Abzug je erwarteter Ausfallwoche, begrenzt; Rückfall halb', () => {
    const p = world.players.find((x) => x.position !== 'G')!;
    const base = { ...p, condition: { ...p.condition, form: 60 } };
    const inj = (days: number) => ({ kind: 'zerrung' as const, date: world.date, out: world.date, knock: world.date, est: [days, days] as [number, number], play: false, relapses: 0, cause: 'game' as const });
    expect(withInjury(base, inj(3)).condition.form).toBeCloseTo(60 - INJ.FORM_HIT_MIN, 5);
    expect(withInjury(base, inj(200)).condition.form).toBeCloseTo(60 - INJ.FORM_HIT_MAX, 5);
    expect(withInjury(base, inj(200), 0.5).condition.form).toBeCloseTo(60 - INJ.FORM_HIT_MAX / 2, 5);
  });
});

describe('Dünner Kader: Ausfall ohne Ersatz sperrt den Spieltag nicht', async () => {
  const core = await import('@ehm/core');
  const { human60 } = await import('./fixtures.ts');
  it('lineupStuck erkennt Ausfälle ohne gesunden Ersatz, lineupQuestion fragt dann nicht', () => {
    const me = core.humanClub(human60())!.id;
    const w0 = core.coverLineup(core.prepareMatchday(human60()), me);
    const date = w0.prepared!;
    const plan = w0.clubs.find((c) => c.id === me)!.matchplan!;
    const dressed = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
    const victim = plan.forwardLines[0][0];
    // alle nicht aufgestellten Feldspieler verletzt, dazu ein aufgestellter Stürmer → kein Ersatz möglich
    const inj = { kind: 'zerrung' as const, date, out: '2999-01-01', knock: '2999-01-01', est: [9, 9] as [number, number], play: false, relapses: 0, cause: 'game' as const };
    const w = { ...w0, players: w0.players.map((p) => (p.contract?.clubId === me && p.position !== 'G' && (!dressed.has(p.id) || p.id === victim) ? { ...p, injury: inj } : p)) };
    expect(core.lineupStuck(w, me)).toEqual([victim]);
    expect(core.lineupQuestion(w, me)).toEqual([]);
  });
  it('B-15: Torhüter hat den Verein verlassen – der Co-Trainer stellt einen Torhüter ins Tor, nie einen Feldspieler', async () => {
    const core = await import('@ehm/core');
    const club = world.clubs[0];
    const date = comp(world)!.fixtures[0].date;
    const starter = club.matchplan!.goalies[0];
    // Kader ohne den Starttorhüter (wie nach einem Abgang im Sommer), die Aufstellung nennt ihn noch
    const without = world.players.filter((p) => p.contract?.clubId === club.id && p.id !== starter);
    const fieldOnly = (plan: { goalies: string[]; forwardLines: string[][]; defensePairs: string[][] }, roster: typeof without) => {
      const byId = new Map(roster.map((p) => [p.id, p]));
      for (const id of plan.goalies) expect(byId.get(id)?.position ?? 'G').toBe('G');
      for (const id of [...plan.forwardLines.flat(), ...plan.defensePairs.flat()]) expect(byId.get(id)?.position).not.toBe('G');
    };
    // a) ein dritter Torhüter steht bereit: er rückt nach
    const third = world.players.find((p) => p.position === 'G' && p.contract && p.contract.clubId !== club.id)!;
    const withThird = [...without, { ...third, contract: { ...third.contract!, clubId: club.id } }];
    const a = core.coverPlan(club.matchplan!, withThird, date).plan;
    expect(a.goalies).toContain(third.id);
    expect(a.goalies).not.toContain(starter);
    fieldOnly(a, withThird);
    // b) kein freier Torhüter: kein Feldspieler ins Tor (der Platz bleibt offen, beim Anpfiff füllt ihn die Personalnot)
    fieldOnly(core.coverPlan(club.matchplan!, without, date).plan, without);
  });
});
