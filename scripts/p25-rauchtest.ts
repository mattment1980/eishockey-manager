/**
 * P-25 Rauchtest (Bau, entfällt mit dem Abbau von P25.ON): eine Liga, eine Saison mit Schalter an, dazu Sommerpause und die ersten
 * Wochen der Folgesaison. Zeigt die Lagen aus der Bauanleitung (Abschnitt 6): Frische und Fitness am Spieltag, Kondition je Monat,
 * Phasen und Bremse des Co-Trainers, Verletzte.
 * Aufruf: npx tsx scripts/p25-rauchtest.ts [Startwert] [--alle-ligen] [--kurz] [--saisons=N]   (Stellschrauben: EHM_PARAMS='{"LOAD.FRESH_RECOVER":0.22}')
 * Gemessen wird am Vorabend des Spieltags (nach der Erholung über Nacht); das Training einer Woche, die mit einem Spiel am Montag
 * beginnt, ist dann noch nicht eingerechnet.
 */
import { generateWorld, advanceOffseason, LAB } from '@ehm/data';
import { addDays, advanceDays, conditioningBase, fitnessOf, injuredCount, mondayOf, offseasonPhase, rotatePlan, seasonRunning, squadOf } from '@ehm/core';
import type { Player, World } from '@ehm/schema';

const args = process.argv.slice(2);
const seed = Number(args.find((a) => /^\d+$/.test(a)) ?? 2026);
const short = args.includes('--kurz');
LAB.applyParams({ 'P25.ON': true, ...(process.env.EHM_PARAMS ? JSON.parse(process.env.EHM_PARAMS) : {}) });

const mean = (a: number[]) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN);
const q = (a: number[], p: number) => (a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : NaN);
const f1 = (v: number) => (Number.isNaN(v) ? '  –  ' : v.toFixed(1).padStart(5));
const row = (label: string, a: number[]) => console.log(`  ${label.padEnd(44)} Ø ${f1(mean(a))}   10 % ${f1(q(a, 0.1))}   90 % ${f1(q(a, 0.9))}   n ${a.length}`);

const newStats = () => ({
  fresh: new Map<string, number[]>(), fit: [] as number[], line1: [] as number[], heavy: [] as number[],
  cond: new Map<string, number[]>(), condOverBase: new Map<string, number[]>(), injured: [] as number[],
  phase: new Map<string, number>(), braked: 0, weeks: 0, brakeRun: new Map<string, number>(), brakeRunMax: new Map<string, number>(),
  ways: new Map<string, string>(), relapses: new Map<string, number>(), rehabDays: 0, outDays: 0, clubDays: 0,
  low: 0, games: 0, rotRest: 0, rotDosed: 0, rotGames: 0, rotByClub: new Map<string, number>(),
});
let S = newStats();
const push = (m: Map<string, number[]>, k: string, v: number) => { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); };

/** Vorabend eines Spieltags: Zustand der aufgestellten Spieler der Vereine, die morgen spielen */
function sample(w: World, tag: string): void {
  const tomorrow = addDays(w.date, 1);
  const byId = new Map(w.players.map((p) => [p.id, p]));
  for (const comp of w.competitions) {
    for (const f of comp.fixtures) {
      if (f.date !== tomorrow || f.result) continue;
      for (const id of [f.home, f.away]) {
        const club = w.clubs.find((c) => c.id === id)!;
        const plan = club.matchplan;
        if (!plan) continue;
        const sk = [...plan.forwardLines.flat(), ...plan.defensePairs.flat()].map((x) => byId.get(x)).filter((p): p is Player => !!p);
        const week = mondayOf(tomorrow);
        const n = comp.fixtures.filter((x) => (x.home === id || x.away === id) && x.date >= week && x.date < addDays(week, 7)).length;
        const fr = mean(sk.map((p) => p.condition.freshness));
        push(S.fresh, `${tag}${Math.min(3, n)} Spiel(e) in der Woche`, fr);
        const phase = club.training.week?.start === week ? club.training.week.phase ?? 'eigener Plan' : 'Woche noch nicht trainiert';
        push(S.fresh, `${tag}Phase ${phase}`, fr);
        S.fit.push(mean(sk.map((p) => fitnessOf(p.condition))));
        S.line1.push(mean((plan.forwardLines[0] ?? []).map((x) => byId.get(x)).filter((p): p is Player => !!p).map((p) => p.condition.freshness)));
        const top = sk.filter((p) => (p.iceAvg ?? 0) > 25);
        if (top.length) S.heavy.push(mean(top.map((p) => p.condition.freshness)));
        S.games++;
        // Rotation: was der Co-Trainer für dieses Spiel ändern würde (Stand Vorabend)
        const moves = rotatePlan(w, club, plan, squadOf(w, club.id), tomorrow).moves.filter((m) => m.by === 'coach');
        S.rotRest += moves.filter((m) => m.kind === 'rest').length;
        S.rotDosed += moves.filter((m) => m.kind === 'dosed').length;
        if (moves.length) { S.rotGames++; S.rotByClub.set(id, (S.rotByClub.get(id) ?? 0) + 1); }
        if (fr < 78) S.low++;
        push(S.cond, tomorrow.slice(0, 7), mean(sk.map((p) => p.condition.conditioning)));
        push(S.condOverBase, tomorrow.slice(0, 7), mean(sk.map((p) => p.condition.conditioning - conditioningBase(p))));
      }
    }
  }
}

/** Jeden Tag: Wege der Angeschlagenen, Rückfälle, Tage im Aufbau und Tage verletzt */
function daily(w: World): void {
  S.clubDays += w.clubs.filter((c) => c.matchplan).length;
  for (const p of w.players) {
    const i = p.injury;
    if (!i || !p.contract || w.date >= i.out) continue;
    const key = `${p.id}:${i.date}`;
    if (i.way) S.ways.set(key, i.way);
    if (i.relapses) S.relapses.set(key, i.relapses);
    if (i.rehab) S.rehabDays++; else S.outDays++;
  }
}

/** Montag: Phasen und Bremse der trainierten Woche zählen */
function weekly(w: World): void {
  const week = mondayOf(w.date);
  if (w.date !== week) return;
  for (const c of w.clubs) {
    const wk = c.training.week;
    if (!c.matchplan || wk?.start !== week) continue;
    S.weeks++;
    S.phase.set(wk.phase ?? 'eigener Plan', (S.phase.get(wk.phase ?? 'eigener Plan') ?? 0) + 1);
    const run = wk.braked ? (S.brakeRun.get(c.id) ?? 0) + 1 : 0;
    if (wk.braked) S.braked++;
    S.brakeRun.set(c.id, run);
    S.brakeRunMax.set(c.id, Math.max(S.brakeRunMax.get(c.id) ?? 0, run));
  }
  const clubs = w.clubs.filter((c) => c.matchplan);
  S.injured.push(mean(clubs.map((c) => injuredCount(w, c.id))));
}

const t0 = Date.now();
let w = generateWorld(seed, { singleLeague: !args.includes('--alle-ligen') });
console.log(`P-25 Rauchtest · Startwert ${seed} · ${w.clubs.filter((c) => c.matchplan).length} Vereine · Stellschrauben ${process.env.EHM_PARAMS ?? '(Standard)'}`);
const seasons = Number((args.find((x) => x.startsWith('--saisons=')) ?? '--saisons=1').split('=')[1]);
for (let n = 1; n <= seasons; n++) {
  S = newStats();
  console.log(`\n================ Saison ${n} (${w.season}) ================`);
  // Kalendertag für Kalendertag
  for (let i = 0; i < (short ? 30 : 400) && seasonRunning(w); i++) { sample(w, ''); w = advanceDays(w, 1); weekly(w); daily(w); }

  console.log('\nFrische der aufgestellten Feldspieler am Spieltag (Mannschaftsschnitt, %)');
  for (const k of [...S.fresh.keys()].sort()) row(k, S.fresh.get(k)!);
  row('erste Sturmreihe', S.line1);
  row('Spieler mit Ø Eiszeit über 25 Min.', S.heavy);
  console.log(`  Spiele mit Mannschaftsschnitt unter 78 %: ${S.low} von ${S.games} (${((100 * S.low) / Math.max(1, S.games)).toFixed(1)} %)`);
  console.log('\nFitness am Spieltag (Kondition × Frische / 100; Bezug schwach 62 / normal 72 / top 82)');
  row('alle Mannschaften', S.fit);
  console.log('\nKondition der aufgestellten Feldspieler je Monat (Mannschaftsschnitt) · dahinter: über dem Grundniveau');
  for (const k of [...S.cond.keys()].sort()) console.log(`  ${k}   Ø ${f1(mean(S.cond.get(k)!))}   10 % ${f1(q(S.cond.get(k)!, 0.1))}   90 % ${f1(q(S.cond.get(k)!, 0.9))}   · +${f1(mean(S.condOverBase.get(k)!))}`);
  console.log('\nTrainingswochen nach Phase');
  for (const [k, v] of [...S.phase].sort()) console.log(`  ${k.padEnd(14)} ${String(v).padStart(5)}  (${((100 * v) / Math.max(1, S.weeks)).toFixed(1)} %)`);
  const runs = [...S.brakeRunMax.values()];
  console.log(`  vom Co-Trainer gebremst: ${S.braked} von ${S.weeks} Wochen (${((100 * S.braked) / Math.max(1, S.weeks)).toFixed(1)} %); längste Folge je Verein Ø ${f1(mean(runs))}, höchstens ${Math.max(0, ...runs)}`);
  {
    const per = [...S.rotByClub.values()];
    console.log(`\nRotation des Co-Trainers (Stand Vorabend): in ${S.rotGames} von ${S.games} Mannschaftsspielen (${((100 * S.rotGames) / Math.max(1, S.games)).toFixed(1)} %) · Pausen ${S.rotRest}, dosiert ${S.rotDosed} · je Verein ${per.length ? Math.min(...per) : 0}–${per.length ? Math.max(...per) : 0} Spiele`);
  }
  {
    const clubs = w.clubs.filter((c) => c.matchplan);
    const lv = [0, 1, 2, 3].map((l) => clubs.filter((c) => (c.diagnostics ?? 0) === l).length);
    const camps = clubs.flatMap((c) => (c.shortCamps ?? []).filter((x) => x.season === w.season));
    const kinds = new Map<string, number>();
    for (const c of camps) kinds.set(c.kind, (kinds.get(c.kind) ?? 0) + 1);
    const DIAG = [0, 25000, 60000, 120000];
    const money = clubs.map((c) => DIAG[c.diagnostics ?? 0] + (c.shortCamps ?? []).filter((x) => x.season === w.season && x.done).reduce((t, x) => t + x.days * 10000, 0) + (c.loadMoney?.season === w.season ? c.loadMoney.clinic : 0));
    console.log(`\nGeld der KI für Belastungssteuerung (Saison): Ø ${Math.round(mean(money) / 1000)} T€ je Verein, höchstens ${Math.round(Math.max(...money) / 1000)} T€ · ohne Ausgaben ${money.filter((m) => !m).length} von ${clubs.length} Vereinen`);
    console.log(`  Diagnostik Stufe 0/1/2/3: ${lv.join(' / ')} Vereine · Kurz-Trainingslager ${camps.length} (${[...kinds].map(([k, v]) => `${k} ${v}`).join(', ') || '–'}) · Spezialklinik Ø ${Math.round(mean(clubs.map((c) => (c.loadMoney?.season === w.season ? c.loadMoney.clinic : 0))) / 1000)} T€`);
  }
  console.log(`\nVerletzte je Team (montags, mit Aufbau): Ø ${f1(mean(S.injured))}, höchstens ${f1(Math.max(...S.injured))}`);
  console.log(`  je Team und Tag: verletzt oder angeschlagen ohne Aufbau ${(S.outDays / Math.max(1, S.clubDays)).toFixed(2)} · im Aufbau ${(S.rehabDays / Math.max(1, S.clubDays)).toFixed(2)}`);
  {
    const n = new Map<string, number>();
    for (const v of S.ways.values()) n.set(v, (n.get(v) ?? 0) + 1);
    console.log(`  Wege der Angeschlagenen: ${[...n].sort().map(([k, v]) => `${k} ${v}`).join(' · ') || 'keine'} · Rückfälle ${[...S.relapses.values()].reduce((a, b) => a + b, 0)}`);
  }
  if (!short) {
    const lined = (x: World) => { const byId = new Map(x.players.map((p) => [p.id, p])); return x.clubs.filter((c) => c.matchplan).flatMap((c) => [...c.matchplan!.forwardLines.flat(), ...c.matchplan!.defensePairs.flat()]).map((id) => byId.get(id)).filter((p): p is Player => !!p); };
    const over = (x: World) => mean(lined(x).map((p) => p.condition.conditioning - conditioningBase(p)));
    console.log('\nSommer (Kondition über dem Grundniveau, aufgestellte Feldspieler)');
    console.log(`  Saisonende                    +${f1(over(w))}`);
    while (offseasonPhase(w) !== null) {
      const ph = offseasonPhase(w);
      w = advanceOffseason(w);
      console.log(`  nach Phase ${String(ph)} (${w.date})      +${f1(over(w))}   Frische Ø ${f1(mean(lined(w).map((p) => p.condition.freshness)))}`);
    }
  }
}
if (!short) {
  for (const k of [...S.fresh.keys()]) S.fresh.delete(k);
  for (let i = 0; i < 35; i++) { sample(w, 'Folgesaison: '); w = advanceDays(w, 1); }
  console.log('\nFrische am Spieltag in den ersten 5 Wochen der Folgesaison');
  for (const k of [...S.fresh.keys()].sort()) row(k, S.fresh.get(k)!);
}
console.log(`\nLaufzeit ${((Date.now() - t0) / 1000).toFixed(0)} s`);
