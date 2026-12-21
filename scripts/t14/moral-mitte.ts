/**
 * T-14 S3 E3.34/E3.35: Zerlegung der Moral-Mitte je Verein und Baustein (nur lesen, Stellschrauben wie gerade gesetzt).
 *   pnpm tsx scripts/t14/moral-mitte.ts [welt.json]                       → Zerlegung einer gespeicherten Welt
 *   pnpm tsx scripts/t14/moral-mitte.ts --lauf <seed> <saisons> [variante…] → Welt rechnen (Lab), am Ende der letzten Saison zerlegen,
 *                                                                          dazu Moral je Verein und Woche (Phasen der Besten)
 */
import { readFileSync } from 'node:fs';
import type { Player, World } from '@ehm/schema';
import { LAB } from '@ehm/data';
import {
  MORALE, MORALE_MIDDLE as M, expectedIce, hasTrait, levelOfClub, lockerMorale, moraleMiddle, newImport, outsidePressure, relationOf,
  simulateMatch, squadOf, staffOfClub,
} from '@ehm/core';

const d = (x: number) => (x - 100) / 100;
const hi = (x: number) => Math.max(0, d(x));
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const f1 = (x: number) => (x >= 0 ? '+' : '') + x.toFixed(1);
const KEYS = ['mid', 'morale', 'char', 'cabin', 'coach', 'ice', 'locker', 'home', 'out'] as const;
type Row = Record<(typeof KEYS)[number], number> & { name: string; level: number; best: number; worst: number; coachRel: number; outRaw: number; check: number };

export function decompose(w: World): Row[] {
  const rows: Row[] = [];
  for (const club of w.clubs) {
    if (!club.matchplan) continue;
    const ps = squadOf(w, club.id).filter((p: Player) => p.position !== 'G');
    if (!ps.length) continue;
    const head = staffOfClub(w, club.id).find((s) => s.role === 'headCoach');
    const outRaw = outsidePressure(club);
    const a: Record<string, number[]> = {};
    const push = (k: string, v: number) => (a[k] ??= []).push(v);
    for (const p of ps) {
      const s = p.psyche;
      let ch = 0;
      for (const [k, wt] of Object.entries(M.CHAR)) ch += wt * d(s[k as keyof typeof s]);
      ch -= M.EGO * hi(s.ego);
      const rel = squadOf(w, club.id).filter((q) => q.id !== p.id).map((q) => relationOf(w, p, q, club.id)).sort((x, y) => y - x);
      const b = mean(rel.slice(0, M.BEST_N)), wo = mean(rel.slice(-M.WORST_N));
      const cab = (b * M.BEST_W + wo * M.WORST_W) * (hasTrait(p, 'einzelgaenger') ? M.LONER : 1);
      const cr = head ? relationOf(w, p, head, club.id) : 0;
      let ice = 0;
      if (p.iceAvg !== null) {
        const short = expectedIce(p) - MORALE.TOI_GRACE - p.iceAvg;
        if (short > 0) ice = -Math.min(M.ICE_MAX, short * M.ICE_PER_MIN) * Math.max(0, 1 + hi(s.ego) - hi(s.agreeableness));
        const extra = p.iceAvg - expectedIce(p) - M.ICE_UP_GRACE;
        if (extra > 0) ice += Math.min(M.ICE_UP_MAX, extra * M.ICE_UP_PER_MIN);
      }
      const home = hasTrait(p, 'heimweh') && newImport(w, p, club.id) ? -M.HOMESICK : 0;
      const out = outRaw * M.OUTSIDE_W * Math.max(0, 1 - d(s.composure));
      const sum = M.BASE + ch + cab + cr * M.COACH_W + ice + lockerMorale(club) + home + out;
      const real = moraleMiddle(w, p, club.id, outRaw);
      push('char', ch); push('cabin', cab); push('coach', cr * M.COACH_W); push('ice', ice); push('home', home); push('out', out);
      push('best', b); push('worst', wo); push('coachRel', cr); push('mid', real); push('morale', p.condition.morale);
      push('check', Math.abs(Math.max(M.MIN, Math.min(M.MAX, sum)) - real));
    }
    rows.push({
      name: club.name, level: levelOfClub(w, club.id), locker: lockerMorale(club), outRaw,
      mid: mean(a.mid), morale: mean(a.morale), char: mean(a.char), cabin: mean(a.cabin), coach: mean(a.coach), ice: mean(a.ice), home: mean(a.home), out: mean(a.out),
      best: mean(a.best), worst: mean(a.worst), coachRel: mean(a.coachRel), check: Math.max(...a.check),
    });
  }
  return rows.sort((x, y) => x.level - y.level || y.mid - x.mid);
}

const pct = (xs: number[], q: number) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))]; };

export function report(rows: Row[], detail = true): void {
  if (detail) {
    console.log('Liga | Verein                 | Mitte | Moral | Charakter | Kabine (best/schlecht) | Trainer (Bez.) | Eiszeit | Heimkab. | Heimweh | außen (roh)');
    for (const r of rows) console.log(`L${r.level}   | ${r.name.padEnd(22).slice(0, 22)} | ${r.mid.toFixed(1)} | ${r.morale.toFixed(1)} | ${f1(r.char)} | ${f1(r.cabin)} (${r.best.toFixed(0)}/${r.worst.toFixed(0)}) | ${f1(r.coach)} (${r.coachRel.toFixed(0)}) | ${f1(r.ice)} | ${f1(r.locker)} | ${f1(r.home)} | ${f1(r.out)} (${r.outRaw.toFixed(0)})`);
  }
  console.log('\nSpanne über alle Vereine: min … p10 … Ø … p90 … max');
  for (const k of KEYS) { const xs = rows.map((r) => r[k]); console.log(`  ${k.padEnd(7)} ${Math.min(...xs).toFixed(1)} … ${pct(xs, 0.1).toFixed(1)} … ${mean(xs).toFixed(1)} … ${pct(xs, 0.9).toFixed(1)} … ${Math.max(...xs).toFixed(1)}`); }
  console.log(`  roh: beste Beziehungen ${Math.min(...rows.map((r) => r.best)).toFixed(0)} … ${Math.max(...rows.map((r) => r.best)).toFixed(0)}, schlechteste ${Math.min(...rows.map((r) => r.worst)).toFixed(0)} … ${Math.max(...rows.map((r) => r.worst)).toFixed(0)}, Trainer ${Math.min(...rows.map((r) => r.coachRel)).toFixed(0)} … ${Math.max(...rows.map((r) => r.coachRel)).toFixed(0)}, außen ${Math.min(...rows.map((r) => r.outRaw)).toFixed(0)} … ${Math.max(...rows.map((r) => r.outRaw)).toFixed(0)}`);
  console.log(`  Kontrolle eigene Summe gegen moraleMiddle: max Abweichung ${Math.max(...rows.map((r) => r.check)).toFixed(2)}`);
  console.log('\nJe Liga: Ø (beste 3 Vereine nach Mitte)');
  for (const lv of [...new Set(rows.map((r) => r.level))].sort()) {
    const xs = rows.filter((r) => r.level === lv), top = [...xs].sort((a, b) => b.mid - a.mid).slice(0, 3);
    const f = (k: (typeof KEYS)[number]) => `${mean(xs.map((r) => r[k])).toFixed(1)} (${mean(top.map((r) => r[k])).toFixed(1)})`;
    console.log(`  L${lv}: ` + KEYS.map((k) => `${k} ${f(k)}`).join(' · ') + ` · roh außen ${mean(xs.map((r) => r.outRaw)).toFixed(0)} (${mean(top.map((r) => r.outRaw)).toFixed(0)}), Trainer ${mean(xs.map((r) => r.coachRel)).toFixed(0)}, beste/schlechteste Bez. ${mean(xs.map((r) => r.best)).toFixed(0)}/${mean(xs.map((r) => r.worst)).toFixed(0)}`);
  }
}

const args = process.argv.slice(2);
if (args[0] === '--lauf') {
  const [seedS, seasonsS, ...variants] = args.slice(1);
  const seed = Number(seedS), seasons = Number(seasonsS);
  const params = Object.assign({}, ...variants.map((v) => { const x = LAB.VARIANTEN[v]; if (!x) throw new Error(`Variante ${v} fehlt`); return x.params; }));
  const undo = LAB.applyParams(params);
  console.log(`Lauf Startwert ${seed}, ${seasons} Saisons, Varianten: ${variants.join(', ') || 'Basis'}`);
  // Moral je Verein und Spieltag (Feldspieler), ab Saison 2 (E3.30)
  const daily = new Map<string, { name: string; level: number; vals: number[] }>();
  let first = -1, lastDate = '';
  let done = 0;
  LAB.simulateLab(seed, seasons, (_r, n, sec) => console.error(`Saison ${n} fertig (${sec.toFixed(0)} s)`), {
    t10: false,
    play: (input, ctx) => {
      const w = ctx.world;
      if (first < 0) first = w.season;
      if (w.date !== lastDate && w.season > first) {
        lastDate = w.date;
        for (const c of w.clubs) {
          if (!c.matchplan) continue;
          const ps = squadOf(w, c.id).filter((p) => p.position !== 'G');
          const key = `${c.id}|${w.season}`;
          const e = daily.get(key) ?? { name: c.name, level: levelOfClub(w, c.id), vals: [] };
          e.vals.push(mean(ps.map((p) => p.condition.morale)));
          daily.set(key, e);
        }
      }
      return simulateMatch(input);
    },
    beforeSummer: (w) => {
      done++;
      if (done === seasons) { console.log(`\n=== Zerlegung am Ende der Saison ${w.season} (vor der Sommerpause) ===`); report(decompose(w), args.includes('--detail')); }
      return w;
    },
  });
  undo();
  // Phasen: längste Strecke (Spieltage des Vereins) mit Ø Moral ≥ 75 je Verein und Saison; Bestwert je Liga und Saison
  console.log('\n=== Moral der Vereine über die Saison (ab Saison 2) ===');
  const byLv = new Map<number, { name: string; mean: number; max: number; run75: number; days: number }[]>();
  for (const e of daily.values()) {
    let run = 0, best = 0;
    for (const v of e.vals) { run = v >= 75 ? run + 1 : 0; best = Math.max(best, run); }
    (byLv.get(e.level) ?? byLv.set(e.level, []).get(e.level)!).push({ name: e.name, mean: mean(e.vals), max: Math.max(...e.vals), run75: best, days: e.vals.length });
  }
  for (const [lv, xs] of [...byLv].sort((a, b) => a[0] - b[0])) {
    xs.sort((a, b) => b.mean - a.mean);
    console.log(`L${lv}: Vereins-Saisons ${xs.length}; Ø Moral min ${Math.min(...xs.map((x) => x.mean)).toFixed(1)} / Ø ${mean(xs.map((x) => x.mean)).toFixed(1)} / max ${Math.max(...xs.map((x) => x.mean)).toFixed(1)}; Höchstwert ${Math.max(...xs.map((x) => x.max)).toFixed(1)}; Vereins-Saisons mit ≥ 75 über ≥ 8 Spieltage (≈ 4 Wochen): ${xs.filter((x) => x.run75 >= 8).length}`);
    console.log(`     beste 3: ${xs.slice(0, 3).map((x) => `${x.name} Ø ${x.mean.toFixed(1)} max ${x.max.toFixed(1)} Strecke≥75 ${x.run75}`).join(' | ')}`);
  }
} else {
  const file = args[0] ?? 'tests/.fixtures/ai-season.json';
  const w: World = JSON.parse(readFileSync(file, 'utf8'));
  console.log(`Datei ${file}, Datum ${w.date}`);
  report(decompose(w));
}
