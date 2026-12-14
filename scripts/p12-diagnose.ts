/**
 * P-12 Diagnose (a7, freigegeben von Matthias 13.12.2026): eine Saison einer Liga, P-12 aus gegen an.
 * Misst die Verteilung der Moral über die Saison (für die Eichung von P-22 soll sie etwa gleich bleiben) und die Beziehungen
 * am Saisonende (Freund- und Feindschaften je Kader). Aufruf: npx tsx scripts/p12-diagnose.ts [Startwert, Standard 2026]
 */
import { generateWorld, LAB } from '@ehm/data';
import { playDays, relationOf, squadOf, seasonRunning } from '@ehm/core';
import type { World } from '@ehm/schema';

const seed = Number(process.argv[2] ?? 2026);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const sd = (xs: number[]) => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2))); };
const q = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(p * (s.length - 1))]; };

function run(on: boolean) {
  const undo = LAB.applyParams({ 'P12.ON': on });
  try {
    const t0 = Date.now();
    let w: World = generateWorld(seed, { singleLeague: true });
    const samples: number[] = [], clubMeans: number[] = [];
    let days = 0;
    while (seasonRunning(w) && days < 400) {
      w = playDays(w, 7); days += 7;
      const ps = w.players.filter((p) => p.contract);
      for (const p of ps) samples.push(p.condition.morale);
      for (const c of w.clubs) { const sq = squadOf(w, c.id); if (sq.length) clubMeans.push(mean(sq.map((p) => p.condition.morale))); }
    }
    let friends = 0, close = 0, dislike = 0, enemies = 0, kader = 0;
    if (on) for (const c of w.clubs) {
      const sq = squadOf(w, c.id);
      if (sq.length < 15) continue;
      kader++;
      for (let i = 0; i < sq.length; i++) for (let j = i + 1; j < sq.length; j++) {
        const v = relationOf(w, sq[i], sq[j], c.id);
        if (v >= 60) close++; else if (v >= 40) friends++;
        if (v <= -60) enemies++; else if (v <= -40) dislike++;
      }
    }
    return { secs: (Date.now() - t0) / 1000, samples, clubMeans, kader, friends, close, dislike, enemies, stored: Object.keys(w.relations).length };
  } finally { undo(); }
}

for (const on of [false, true]) {
  const r = run(on);
  console.log(`\nP-12 ${on ? 'an' : 'aus'} (${r.secs.toFixed(0)} s)`);
  console.log(`  Moral Spieler: Mittel ${mean(r.samples).toFixed(1)}, Streuung ${sd(r.samples).toFixed(1)}, 10 % ${q(r.samples, 0.1).toFixed(0)}, 90 % ${q(r.samples, 0.9).toFixed(0)}, unter 35: ${((r.samples.filter((x) => x < 35).length / r.samples.length) * 100).toFixed(1)} %, über 85: ${((r.samples.filter((x) => x > 85).length / r.samples.length) * 100).toFixed(1)} %`);
  console.log(`  Moral je Verein (Wochenschnitt): Streuung ${sd(r.clubMeans).toFixed(1)}, 10 % ${q(r.clubMeans, 0.1).toFixed(0)}, 90 % ${q(r.clubMeans, 0.9).toFixed(0)}`);
  if (on) console.log(`  Beziehungen Saisonende je Kader (${r.kader}): enge Freundschaft ${(r.close / r.kader).toFixed(1)}, versteht sich gut ${(r.friends / r.kader).toFixed(1)}, Abneigung ${(r.dislike / r.kader).toFixed(1)}, Feindschaft ${(r.enemies / r.kader).toFixed(1)}; gespeicherte Paare ${r.stored}`);
}
