/**
 * Balancing-Messung (M-01/M-02/M-03, 01.12.2026): echte Saisons, Liga für Liga.
 *   npx tsx scripts/balance-check.ts [seed=2026] [saisons=1]   – Spiele, Torhüter, Fitness
 *   npx tsx scripts/balance-check.ts markt [seed=2026]          – Gehaltsfaktor, ab dem ein starker Spieler in eine tiefere Liga geht
 * Zielwerte (Matthias 01.12.2026): Tore/Spiel L1 ≈ 5,8, L2 ≈ 6,0–6,3; 10+ Tore ≤ 2–3 %; Torhüter mit 6+ Gegentoren ≈ 6–8 %;
 * Fitness spürbar (≈ 80–85 nach dichtem Programm); Wechsel nach unten (unter 30, Stärke der höheren Liga) L2 ab ≈ ×3, L3 ab ≈ ×5.
 */
import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
import { playDay, levelOfClub, teamStrength, toDisplay1, overall, ageOn, offerUtility, marketSalary, expectedRole } from '@ehm/core';
import { NO_PERKS } from '@ehm/schema';
import type { Player, Terms, World } from '@ehm/schema';

const pct = (n: number, d: number) => `${((n / Math.max(1, d)) * 100).toFixed(1)} %`;

function market(seed: number) {
  const w = generateWorld(seed);
  const byLevel = (lv: number) => w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
  const terms = (p: Player, k: number): Terms => ({ salary: Math.round(marketSalary(w, p) * k), years: 2, role: expectedRole(w, p), perks: NO_PERKS, bonus: { perPoint: 0, playoffs: 0 }, clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 }, promises: [] });
  const need = (p: Player, lv: number, ref: number) => { for (let k = 0.5; k <= 10; k += 0.05) { if (Math.max(...byLevel(lv).slice(0, 6).map((c) => offerUtility(w, p, c.id, terms(p, k), w.season))) >= ref) return k; } return 99; };
  console.log('Gehaltsfaktor, ab dem ein Erstligaspieler (Stärke ≥ 12,5) einem Erstliga-Angebot zum Marktgehalt ein Angebot aus Liga 2 / Liga 3 vorzieht');
  const ps = w.players.filter((p) => p.contract && levelOfClub(w, p.contract.clubId) === 1 && p.position !== 'G' && toDisplay1(overall(p)) >= 12.5);
  for (const [a0, a1] of [[18, 26], [26, 30], [30, 32], [32, 45]]) {
    const grp = ps.filter((p) => { const a = ageOn(p.birthDate, w.date); return a >= a0 && a < a1; }).slice(0, 10);
    if (!grp.length) continue;
    const res = grp.map((p) => {
      const ref = Math.max(...byLevel(1).filter((c) => c.id !== p.contract!.clubId).slice(0, 8).map((c) => offerUtility(w, p, c.id, terms(p, 1), w.season)));
      return [need(p, 2, ref), need(p, 3, ref)];
    });
    const fmt = (xs: number[]) => { const s = xs.sort((a, b) => a - b); return `min ×${s[0].toFixed(2)} · Median ×${s[Math.floor(s.length / 2)].toFixed(2)}`.replace('×99.00', 'nie'); };
    console.log(`  Alter ${a0}–${a1 - 1} (${grp.length} Spieler): Liga 2 ${fmt(res.map((r) => r[0]))} | Liga 3 ${fmt(res.map((r) => r[1]))}`);
  }
}

function games(seed: number, seasons: number) {
  let w: World = generateWorld(seed);
  type G = { lv: number; tot: number; diff: number; ot: boolean; gap: number; favWon: boolean; gaMax: number; pulled: boolean; d: number; homeWon: boolean };
  const gs: G[] = [];
  const fit: Record<number, number[]> = { 1: [], 2: [], 3: [] };
  for (let s = 0; s < seasons; s++) {
    for (let i = 0; i < 400; i++) {
      const before = w;
      const byId = new Map(before.players.map((p) => [p.id, p]));
      const r = playDay(before);
      if (!Object.keys(r.results).length) break;
      for (const [fid, res] of Object.entries(r.results)) {
        const f = before.competitions.flatMap((c) => c.fixtures).find((x) => x.id === fid)!;
        const lv = levelOfClub(before, f.home);
        const st = [f.home, f.away].map((id) => { const c = before.clubs.find((x) => x.id === id)!; return c.matchplan ? toDisplay1(teamStrength(c.matchplan, byId)) : 0; });
        const [a, b] = res.score;
        const gks = res.playerStats.filter((x) => x.shotsAgainst > 0);
        gs.push({ lv, tot: a + b, diff: Math.abs(a - b), ot: res.decidedIn !== 'REG', gap: Math.abs(st[0] - st[1]), favWon: (st[0] >= st[1]) === (a > b), gaMax: Math.max(0, ...gks.map((x) => x.goalsAgainst)), pulled: gks.length > 2, d: st[0] - st[1], homeWon: a > b });
        for (const id of [f.home, f.away]) {
          const c = before.clubs.find((x) => x.id === id)!;
          for (const pid of [...c.matchplan!.forwardLines.flat(), ...c.matchplan!.defensePairs.flat()]) { const p = byId.get(pid); if (p) fit[lv].push(p.condition.fitness); }
        }
      }
      w = r.world;
    }
    if (s < seasons - 1) while (offseasonPhase(w) !== null) w = advanceOffseason(w); // nächste Saison
  }
  console.log(`Welt ${seed}, ${seasons} Saison(s), ${gs.length} Spiele (Hauptrunde + Playoffs)`);
  for (const lv of [1, 2, 3]) {
    const g = gs.filter((x) => x.lv === lv);
    if (!g.length) continue;
    const avg = g.reduce((t, x) => t + x.tot, 0) / g.length;
    const gap = (lo: number, hi: number) => { const s = g.filter((x) => x.gap >= lo && x.gap < hi); return `${pct(s.filter((x) => x.favWon).length, s.length)} (${s.length})`; };
    console.log(`\nLiga ${lv}: ${g.length} Spiele · Tore/Spiel ${avg.toFixed(2)} · 8+ Tore ${pct(g.filter((x) => x.tot >= 8).length, g.length)} · 10+ Tore ${pct(g.filter((x) => x.tot >= 10).length, g.length)} · 12+ ${pct(g.filter((x) => x.tot >= 12).length, g.length)}`);
    const vr = g.reduce((t, x) => t + (x.tot - avg) ** 2, 0) / g.length;
    console.log(`  Streuung der Torsumme: Varianz/Mittel ${(vr / avg).toFixed(2)} (reiner Zufall = 1,0; NHL ≈ 1,0–1,1)`);
    console.log(`  Differenz 4+ ${pct(g.filter((x) => x.diff >= 4).length, g.length)} · 6+ ${pct(g.filter((x) => x.diff >= 6).length, g.length)} · Ein-Tor-Spiele (inkl. OT) ${pct(g.filter((x) => x.diff === 1).length, g.length)} · Verlängerung ${pct(g.filter((x) => x.ot).length, g.length)}`);
    console.log(`  Torhüter mit 6+ Gegentoren ${pct(g.filter((x) => x.gaMax >= 6).length, g.length)} · 8+ ${pct(g.filter((x) => x.gaMax >= 8).length, g.length)} · Torhüterwechsel ${pct(g.filter((x) => x.pulled).length, g.length)}`);
    console.log(`  Favorit gewinnt: <0,3 ${gap(0, 0.3)} · 0,3–0,8 ${gap(0.3, 0.8)} · 0,8–1,5 ${gap(0.8, 1.5)} · >1,5 ${gap(1.5, 99)}`);
    // Siegchance je Stärkepunkt: logistische Kurve P(Heimsieg) = 1 / (1 + e^-(h + k·Δ)), Δ = Heimstärke − Gaststärke (Anzeigepunkte)
    let h = 0, k = 0;
    for (let it = 0; it < 3000; it++) {
      let gh = 0, gk = 0;
      for (const x of g) { const p = 1 / (1 + Math.exp(-(h + k * x.d))); const e = (x.homeWon ? 1 : 0) - p; gh += e; gk += e * x.d; }
      h += (0.5 * gh) / g.length; k += (0.5 * gk) / g.length;
    }
    const pw = (dd: number) => (100 / (1 + Math.exp(-k * dd))).toFixed(0);
    console.log(`  Siegchance nach Stärkeunterschied (ohne Heimvorteil): +0,5 → ${pw(0.5)} % · +1 → ${pw(1)} % · +2 → ${pw(2)} % · +3 → ${pw(3)} % (je Punkt bei Gleichstand ≈ +${(k * 25).toFixed(1)} Prozentpunkte; Heimvorteil allein ${(100 / (1 + Math.exp(-h))).toFixed(0)} %; Spanne Δ ${Math.min(...g.map((x) => x.d)).toFixed(1)} bis ${Math.max(...g.map((x) => x.d)).toFixed(1)})`);
    const fs = fit[lv].sort((x, y) => x - y);
    console.log(`  Fitness aufgestellter Feldspieler vor dem Spiel: Ø ${(fs.reduce((t, x) => t + x, 0) / fs.length).toFixed(1)} · 10 % unter ${fs[Math.floor(fs.length * 0.1)].toFixed(1)} · 1 % unter ${fs[Math.floor(fs.length * 0.01)].toFixed(1)} · Minimum ${fs[0].toFixed(1)}`);
  }
}

const args = process.argv.slice(2);
if (args[0] === 'markt') market(Number(args[1] ?? 2026));
else games(Number(args[0] ?? 2026), Number(args[1] ?? 1));
