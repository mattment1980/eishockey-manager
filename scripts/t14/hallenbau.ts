/**
 * T-14 S3 (Moral Liga 3): Was bauen die KI-Vereine je Liga an ihrer Halle? Stufen der Anlagen am Saisonende, Veränderung gegenüber
 * der Vorsaison (= gebaut bzw. stillgelegt), Kassenlage gegen die Schwelle „Geld übrig“ (AI_VENUE.SPARE) und Einmalgeld.
 *   pnpm tsx scripts/t14/hallenbau.ts <startwert> <saisons> [variante…]
 */
import type { Club, World } from '@ehm/schema';
import { CONFIG, levelOfClub, revenueOf } from '@ehm/core';
import { LAB } from '@ehm/data';

const [seedS, seasonsS, ...variants] = process.argv.slice(2);
const seed = Number(seedS ?? 11), seasons = Number(seasonsS ?? 3);
const undo = LAB.applyParams(Object.assign({}, ...variants.map((v) => LAB.VARIANTEN[v].params)));
const A = (CONFIG as unknown as { AI_VENUE: { SPARE: number; RESERVE: number; ROOM_CAP: Record<number, number> } }).AI_VENUE;
const KEYS = ['homeLocker', 'medical', 'gym', 'vip', 'kiosks', 'press', 'awayLocker'] as const;
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
type Snap = Record<string, { lv: number; f: Record<string, number>; comfort: number; seats: number; ratio: number; oneOff: number; frozen: boolean; ai: boolean }>;
const snap = (w: World): Snap => Object.fromEntries(w.clubs.filter((c) => c.matchplan).map((c: Club) => [c.id, {
  lv: levelOfClub(w, c.id), f: { ...c.venue.facilities }, comfort: c.venue.comfort, seats: c.arena.capacity,
  ratio: c.finances.balance / Math.max(1, revenueOf(c)), oneOff: c.lead?.oneOff ?? 0, frozen: !!(c.finances.frozen || c.finances.restructuring), ai: c.controller.type === 'ai',
}]));

let prev: Snap | null = null, n = 0;
const report = (w: World) => {
  n++;
  const s = snap(w);
  console.log(`\n=== Saisonende ${w.season} (Saison ${n} des Laufs) ===`);
  for (const lv of [1, 2, 3]) {
    const cs = Object.entries(s).filter(([, x]) => x.lv === lv && x.ai);
    const dist = (k: string) => [0, 1, 2, 3].map((st) => cs.filter(([, x]) => x.f[k] === st).length).join('/');
    console.log(`L${lv} (${cs.length} KI-Vereine) – Stufen 0/1/2/3: ` + KEYS.map((k) => `${k} ${dist(k)}`).join(' · ') + ` · Komfort ${[0, 1, 2, 3].map((st) => cs.filter(([, x]) => x.comfort === st).length).join('/')}`);
    console.log(`     Kasse/Umsatz Ø ${mean(cs.map(([, x]) => x.ratio)).toFixed(2)}, über Schwelle Räume (${A.SPARE}) ${cs.filter(([, x]) => x.ratio > A.SPARE).length}, über Reserve (${A.RESERVE}) ${cs.filter(([, x]) => x.ratio > A.RESERVE).length}, negativ ${cs.filter(([, x]) => x.ratio < 0).length}, Einmalgeld ${cs.filter(([, x]) => x.oneOff > 0).length}, gesperrt/Sanierung ${cs.filter(([, x]) => x.frozen).length}; Höchststufe Räume KI ${A.ROOM_CAP[lv]}`);
    if (prev) {
      const ch: Record<string, number> = {};
      for (const [id, x] of cs) {
        const p = prev[id];
        if (!p) continue;
        if (p.lv !== x.lv) { ch[`Ligawechsel ${p.lv}→${x.lv}`] = (ch[`Ligawechsel ${p.lv}→${x.lv}`] ?? 0) + 1; }
        for (const k of KEYS) if (x.f[k] !== p.f[k]) { const key = `${k} ${p.f[k]}→${x.f[k]}`; ch[key] = (ch[key] ?? 0) + 1; }
        if (x.comfort !== p.comfort) { const key = `comfort ${p.comfort}→${x.comfort}`; ch[key] = (ch[key] ?? 0) + 1; }
        if (x.seats !== p.seats) ch['Plätze geändert'] = (ch['Plätze geändert'] ?? 0) + 1;
      }
      console.log(`     Veränderung seit Vorsaison: ${Object.entries(ch).map(([k, v]) => `${k} ×${v}`).join(', ') || 'nichts'}`);
    }
  }
  prev = s;
};

LAB.simulateLab(seed, seasons, (_r, d, sec) => console.error(`Saison ${d} fertig (${sec.toFixed(0)} s)`), { t10: false, beforeSummer: (w) => { report(w); return w; } });
undo();
