/**
 * P-12 Schlussschritt „Aufräumen und Kalibrieren der Anlässe“ – Rauchtest (nur nach Rückfrage laufen lassen, keine Kalibrierung im Skript).
 * Eine Liga über eine ganze Saison (bis Saisonende oder Tage-Grenze), wöchentlich gemessen. Ein Verein spielt als Manager-Verein ohne
 * Eingaben (Co-Trainer entscheidet), damit die Last an Fenstern und Meldungen sichtbar wird.
 *
 * Fragen an den Lauf:
 *  1. Wie viele Anlässe je Verein und Monat, aus welcher Quelle, wie viele Fenster beim Manager?
 *  2. Wie verteilt sich die Ruhe über die Saison, wie viele Vereine rutschen in eine tiefe Krise (Ruhe < −40), wie viele kommen
 *     innerhalb von 8 Wochen wieder heraus (über −10)?
 *  3. Bewegen sich die Beziehungen (Freundschaften, Abneigungen, Feindschaften, Integrationsfiguren, Lager)?
 *  4. Bindung und Wechselwünsche.
 *  5. Nutzt die KI ihre Mittel (Termine aus P-12, Topf, Trainerwechsel, Unruhestifter, Suspendierung, Pressekonferenzen)?
 *  6. (O-54) In wie vielen Vereinswochen gibt es Unruhestifter bzw. zwei Lager?
 *  7. (O-55) Sommerpause: Was bleibt von Beziehungen und Bindung, gehen Spieler mit Wechselwunsch, entstehen beste Freunde?
 *
 * Aufruf: npx tsx scripts/p12-rauchtest.ts [Tage je Saison, Standard 400 = ganze Saison] [Startwerte, Standard 2026,2027] [Saisons, Standard 1]
 */
import { generateWorld } from '@ehm/data';
import { advanceOffseason } from '@ehm/data';
import { CONFIG, RANDOM_EVENTS, TERMINE, advanceDays, cabinCamps, cabinHubs, cabinMood, cabinPairs, calmOf, daysBetween, leadershipMood, offseasonPhase, seasonRunning, troublemakers } from '@ehm/core';
import type { World } from '@ehm/schema';

const maxDays = Number(process.argv[2] ?? 400);
const seeds = (process.argv[3] ?? '2026,2027').split(',').map(Number);
const seasons = Number(process.argv[4] ?? 1);
const REL = CONFIG.REL;
const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(0)} %` : '–');
const q = (xs: number[], f: number) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(f * s.length))] : 0; };
const f1 = (x: number) => x.toFixed(1).replace('.', ',');

function run(seed: number) {
  let w: World = generateWorld(seed, { singleLeague: true });
  const human = w.clubs.find((c) => c.matchplan)!;
  w = { ...w, clubs: w.clubs.map((c) => (c.id === human.id ? { ...c, controller: { type: 'human' as const } } : c)) };
  for (let s = 1; s <= seasons; s++) {
    w = season(w, seed, s, human.id);
    if (s === seasons) break;
    w = summer(w);
  }
}

/** Ende der Saison: Lage vor der Sommerpause merken; nach der Pause vergleichen (O-55) */
function summer(world: World): World {
  const ids = world.clubs.filter((c) => c.matchplan).map((c) => c.id);
  const devs = (w: World) => Object.values(w.relations).map(Math.abs);
  const enemies = (w: World) => ids.reduce((n, id) => n + cabinPairs(w, id).filter((p) => p.value <= REL.ENEMY).length, 0);
  const wishers = world.players.filter((p) => p.contract && ids.includes(p.contract.clubId) && p.bond && p.bond.value < CONFIG.BOND.WISH);
  const before = { dev: devs(world), enemies: enemies(world), best: world.players.filter((p) => p.bestFriend).length };
  let w = world;
  while (offseasonPhase(w) !== null) w = advanceOffseason(w);
  const after = { dev: devs(w), enemies: enemies(w), best: w.players.filter((p) => p.bestFriend).length };
  const left = wishers.filter((p) => w.players.find((x) => x.id === p.id)?.contract?.clubId !== p.contract!.clubId).length;
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  console.log(`7. Sommerpause bis ${w.date}: Erlebnisse (Summe |Abweichung|) ${sum(before.dev).toFixed(0)} → ${sum(after.dev).toFixed(0)} (${pct(sum(after.dev), sum(before.dev))}) · Feindschaften in Kadern ${before.enemies} → ${after.enemies} · Spieler mit besten Freunden ${before.best} → ${after.best}`);
  console.log(`   Wechselwunsch am Saisonende ${wishers.length} Spieler, davon im Sommer gegangen ${left} (${pct(left, wishers.length)})`);
  return w;
}

function season(world: World, seed: number, nr: number, humanId: string): World {
  const t0 = Date.now();
  let w = world;
  const start = w.date;
  const ids = w.clubs.filter((c) => c.matchplan).map((c) => c.id);
  const weekly = new Map<string, number[]>(ids.map((id) => [id, []]));
  const cabinW = new Map<string, number[]>(ids.map((id) => [id, []]));
  let trouble = 0, camps = 0, weeks = 0;
  const troubleIds = new Set<string>();
  let days = 0;
  while (days < maxDays && seasonRunning(w) && !w.offseason) {
    w = advanceDays(w, 7); // Kalendertage (playDays zählt Spieltage)
    days = daysBetween(start, w.date);
    for (const id of ids) {
      weekly.get(id)!.push(calmOf(w, id)); cabinW.get(id)!.push(cabinMood(w, id));
      const pairs = cabinPairs(w, id);
      const tm = troublemakers(w, id, pairs);
      weeks++;
      if (tm.length) { trouble++; tm.forEach((t) => troubleIds.add(t.p.id)); }
      if (cabinCamps(w, id, pairs)) camps++;
    }
  }
  const months = days / 30.44;
  const clubs = w.clubs.filter((c) => ids.includes(c.id));
  console.log(`\n=== Startwert ${seed}, Saison ${nr}: ${clubs.length} Vereine, ${days} Tage (${f1(months)} Monate), ${((Date.now() - t0) / 1000).toFixed(0)} s, Ende ${w.date}`);

  // 1. Anlässe
  const src = new Map(RANDOM_EVENTS.map((d) => [d.id, `${d.source}/${d.direction}`]));
  const bySrc = new Map<string, number>(), byId = new Map<string, number>();
  let total = 0;
  for (const c of clubs) for (const d of c.events.done) {
    if (d.date < start || !src.has(d.id)) continue;
    total++; bySrc.set(src.get(d.id)!, (bySrc.get(src.get(d.id)!) ?? 0) + 1); byId.set(d.id, (byId.get(d.id) ?? 0) + 1);
  }
  const hc = clubs.find((c) => c.id === humanId)!;
  const hPop = hc.events.done.filter((d) => d.date >= start && d.popup).length;
  const hNews = w.market.news.filter((n) => n.mine && n.date >= start).length;
  console.log(`1. Anlässe: ${f1(total / clubs.length / months)} je Verein und Monat · Manager-Verein: ${f1(hPop / months)} Fenster und ${f1(hNews / months)} Meldungen je Monat`);
  console.log(`   je Quelle/Richtung (je Verein und Monat): ${[...bySrc].sort().map(([k, v]) => `${k} ${f1(v / clubs.length / months)}`).join(' · ')}`);
  console.log(`   häufigste: ${[...byId].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${f1(v / clubs.length / months)}`).join(' · ')}`);
  const never = RANDOM_EVENTS.filter((d) => d.only === 'p12' && !byId.has(d.id)).map((d) => d.id);
  console.log(`   nie ausgelöst (P-12): ${never.length} – ${never.join(', ')}`);

  // 2. Ruhe
  const all = [...weekly.values()].flat();
  console.log(`2. Ruhe über alle Wochen: 10 % ${q(all, 0.1).toFixed(0)} · Median ${q(all, 0.5).toFixed(0)} · 90 % ${q(all, 0.9).toFixed(0)} · min ${q(all, 0).toFixed(0)} · max ${q(all, 1).toFixed(0)}`);
  const cab = [...cabinW.values()].flat();
  console.log(`   Kabine: 10 % ${q(cab, 0.1).toFixed(0)} · Median ${q(cab, 0.5).toFixed(0)} · 90 % ${q(cab, 0.9).toFixed(0)} · Führung am Ende Median ${q(clubs.map((c) => leadershipMood(c)), 0.5).toFixed(0)}`);
  let crises = 0, recovered = 0, clubsInCrisis = 0;
  for (const [, xs] of weekly) {
    let had = false;
    for (let i = 0; i < xs.length; i++) {
      if (xs[i] < -40 && (i === 0 || xs[i - 1] >= -40)) {
        crises++; had = true;
        if (xs.slice(i + 1, i + 9).some((v) => v > -10)) recovered++;
      }
    }
    if (had) clubsInCrisis++;
  }
  console.log(`   tiefe Krise (< −40): ${clubsInCrisis} von ${clubs.length} Vereinen, ${crises} Einbrüche, davon ${recovered} binnen 8 Wochen wieder über −10 (${pct(recovered, crises)})`);

  // 3. Beziehungen am Ende
  const rel = clubs.map((c) => {
    const pairs = cabinPairs(w, c.id);
    return { friends: pairs.filter((p) => p.value >= REL.FRIEND).length, close: pairs.filter((p) => p.value >= REL.CLOSE).length,
      dislike: pairs.filter((p) => p.value <= REL.DISLIKE).length, enemy: pairs.filter((p) => p.value <= REL.ENEMY).length,
      hubs: cabinHubs(pairs).size, camps: cabinCamps(w, c.id, pairs) ? 1 : 0, pairs: pairs.length };
  });
  const avg = (k: keyof (typeof rel)[number]) => f1(rel.reduce((s, r) => s + r[k], 0) / rel.length);
  console.log(`3. Beziehungen je Verein (Ende): ${avg('pairs')} Paare · Freundschaft ${avg('friends')} · eng ${avg('close')} · Abneigung ${avg('dislike')} · Feindschaft ${avg('enemy')} · Integrationsfiguren ${avg('hubs')} · Vereine mit zwei Lagern ${rel.filter((r) => r.camps).length}`);
  console.log(`   Beste Freunde im Kader: ${w.players.filter((p) => p.bestFriend && p.contract && ids.includes(p.contract.clubId)).length}`);

  // 4. Bindung
  const bonds = w.players.filter((p) => p.contract && ids.includes(p.contract.clubId) && p.bond).map((p) => p.bond!.value);
  console.log(`4. Bindung: 10 % ${q(bonds, 0.1).toFixed(0)} · Median ${q(bonds, 0.5).toFixed(0)} · 90 % ${q(bonds, 0.9).toFixed(0)} · Wechselwunsch (unter ${CONFIG.BOND.WISH}) ${bonds.filter((b) => b < CONFIG.BOND.WISH).length} Spieler (${pct(bonds.filter((b) => b < CONFIG.BOND.WISH).length, bonds.length)})`);

  // 5. Mittel der Vereine
  const p12Termine = new Set(TERMINE.filter((t) => t.only === 'p12').map((t) => t.id));
  const tCount = new Map<string, number>();
  let coachChanges = 0, releases = 0, suspensions = 0, psy = 0;
  for (const c of clubs) {
    for (const d of c.events.done) if (d.date >= start) {
      if (p12Termine.has(d.id)) tCount.set(d.id, (tCount.get(d.id) ?? 0) + 1);
      if (d.id === 'unruhestifterAufgeloest') releases++;
      if (d.id === 'suspendierung') suspensions++;
    }
    coachChanges += c.events.coaching.changes.filter((x) => x >= start).length;
    if (w.staff.some((s) => s.role === 'psychologist' && s.contract?.clubId === c.id)) psy++;
  }
  console.log(`5. Mittel: Termine aus P-12 ${[...tCount].map(([k, v]) => `${k} ${v}`).join(' · ') || 'keine'}`);
  console.log(`   Trainerwechsel ${coachChanges} · Unruhestifter aufgelöst ${releases} · Suspendierungen ${suspensions} · Vereine mit Psychologe ${psy} von ${clubs.length}`);
  const morale = w.players.filter((p) => p.contract && ids.includes(p.contract.clubId)).map((p) => p.condition.morale);
  console.log(`   Moral am Ende: 10 % ${q(morale, 0.1).toFixed(0)} · Median ${q(morale, 0.5).toFixed(0)} · 90 % ${q(morale, 0.9).toFixed(0)}`);
  console.log(`6. Unruhestifter in ${trouble} von ${weeks} Vereinswochen (${pct(trouble, weeks)}), ${troubleIds.size} verschiedene Spieler · zwei Lager in ${camps} Vereinswochen (${pct(camps, weeks)})`);
  return w;
}

for (const s of seeds) run(s);
