/**
 * Schneller Geldfluss-Vergleich (S-02b, 03.12.2026): statt eines Langzeit-Tests über 15 Saisons zwei Stände mit gleichem Startwert
 * über wenige Saisons laufen lassen und je Liga, Posten und Vereinstyp vergleichen – zeigt in ≈ 5 Minuten, wohin Geld anders fließt.
 *   npx tsx scripts/geldfluss.ts [saisons=4] [ausgabe=/tmp/geldfluss.json] [startwerte=2026,2027]
 *   Stellschrauben-Variante: GELDFLUSS_PARAMS='{"COSTS.AI_YOUTH_FLOOR":true}' (wie LANGZEIT_PARAMS)
 *   Vergleich: npx tsx scripts/geldfluss.ts vergleich a.json b.json
 * Für den Vorher-Stand: `git worktree add /tmp/vorher main`, dort `pnpm install --offline`, Skript hineinkopieren und laufen lassen.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { generateWorld, advanceOffseason, offseasonPhase, LAB } from '@ehm/data';
import { playDays, levelOfClub } from '@ehm/core';

type Row = { seed: number; season: number; key: string; n: number; budget: number; bal: number; deep: number; fan: number; items: Record<string, number> };

if (process.argv[2] === 'vergleich') {
  const [a, b] = [process.argv[3], process.argv[4]].map((f) => JSON.parse(readFileSync(f, 'utf8')) as Row[]);
  const agg = (rs: Row[], key: string, season: number) => {
    const xs = rs.filter((r) => r.key === key && r.season === season), n = xs.reduce((t, x) => t + x.n, 0) || 1;
    const items: Record<string, number> = {};
    for (const x of xs) for (const [k, v] of Object.entries(x.items)) items[k] = (items[k] ?? 0) + (v * x.n) / n;
    const avg = (f: (x: Row) => number) => xs.reduce((t, x) => t + f(x) * x.n, 0) / n;
    return { bal: avg((x) => x.bal), deep: avg((x) => x.deep), fan: avg((x) => x.fan), budget: avg((x) => x.budget), items };
  };
  for (const key of [...new Set(a.map((r) => r.key))]) {
    for (const season of [...new Set(a.map((r) => r.season))]) {
      const x = agg(a, key, season), y = agg(b, key, season);
      const diff = [...new Set([...Object.keys(x.items), ...Object.keys(y.items)])].map((k) => [k, (y.items[k] ?? 0) - (x.items[k] ?? 0)] as const)
        .sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])).slice(0, 8).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${Math.round(v / 1000)}`);
      console.log(`${key.padEnd(12)} S${season}  Konto/Etat ${(x.bal * 100).toFixed(0)}→${(y.bal * 100).toFixed(0)} %  tief im Minus ${(x.deep * 100).toFixed(0)}→${(y.deep * 100).toFixed(0)} %  Fanbasis ${x.fan.toFixed(1)}→${y.fan.toFixed(1)}  | ${diff.join(' · ')}`);
    }
  }
} else {
  LAB.applyParams(JSON.parse(process.env.GELDFLUSS_PARAMS ?? '{}'));
  const n = Number(process.argv[2] ?? 4), out = process.argv[3] ?? '/tmp/geldfluss.json';
  const seeds = (process.argv[4] ?? '2026,2027').split(',').map(Number);
  const res: Row[] = [];
  for (const seed of seeds) {
    let w = generateWorld(seed);
    for (let s = 0; s < n; s++) {
      w = playDays(w, 1000);
      const groups = new Map<string, typeof w.clubs>();
      for (const c of w.clubs.filter((x) => x.matchplan)) {
        for (const key of [`Liga ${levelOfClub(w, c.id)}`, c.profile]) groups.set(key, [...(groups.get(key) ?? []), c]);
      }
      for (const [key, cs] of groups) {
        const av = (f: (c: (typeof cs)[number]) => number) => cs.reduce((t, c) => t + f(c), 0) / cs.length;
        const items: Record<string, number> = {};
        for (const c of cs) for (const m of c.finances.ledger) for (const [k, v] of Object.entries(m.items)) items[k] = (items[k] ?? 0) + v / cs.length;
        res.push({ seed, season: s + 1, key, n: cs.length, budget: av((c) => c.finances.budget), bal: av((c) => c.finances.balance / c.finances.budget), deep: av((c) => (c.finances.balance < -0.15 * c.finances.budget ? 1 : 0)), fan: av((c) => c.fanBase), items });
      }
      while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    }
  }
  writeFileSync(out, JSON.stringify(res));
  console.log(`${seeds.length} Welten × ${n} Saisons → ${out}`);
}
