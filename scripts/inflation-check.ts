/**
 * Ursachen-Messung Langlauf (Matthias 07.12.2026): Woher kommt die Stärke-Inflation aller Ligen, und warum wachsen Fans und
 * Umsatz in Liga 1/2, in Liga 3 aber kaum? Je Saison und Liga:
 *  - Stärke: Kaderspieler zum Saisonstart, Zerlegung der Änderung in Entwicklung der Gebliebenen, Zugänge (Nachwuchs, neu in der Welt,
 *    aus anderen Ligen) und Abgänge; weltweit neue und ausgeschiedene Spieler.
 *  - Fans: Fanbasis, Bestandteile der Fanbasis-Änderung (fanBaseChange), Hallengröße, Auslastung, Ticketpreis.
 *  - Umsatz je Posten aus der Abschlussbilanz.
 * Aufruf: npx tsx scripts/inflation-check.ts <startwert> [saisons=20] [wuerfel|engine]  → schreibt infl-<startwert>.json
 */
import { writeFileSync } from 'node:fs';
import { LAB } from '@ehm/data';
import { quickPlayer } from '@ehm/sim';
import { overall, toDisplay1, levelOfClub, fanBaseChange, ageOn } from '@ehm/core';
import type { World } from '@ehm/schema';
import { loadCalibration } from './simlab-lib.ts';

const seed = Number(process.argv[2] ?? 2026);
const seasons = Number(process.argv[3] ?? 20);
const play = (process.argv[4] ?? 'wuerfel') === 'wuerfel' ? quickPlayer(loadCalibration() as never) : undefined;

type Snap = Map<string, { str: number; lv: number; club: string | null; age: number }>;
const snap = (w: World): Snap => new Map(w.players.map((p) => [p.id, {
  str: toDisplay1(overall(p)), lv: p.contract ? levelOfClub(w, p.contract.clubId) : 0, club: p.contract?.clubId ?? null, age: ageOn(p.birthDate, `${w.season}-08-01`),
}]));
const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
const r2 = (x: number) => Math.round(x * 100) / 100;

const out: unknown[] = [];
let prev: Snap | null = null;
let fanParts: Record<number, Record<string, number[]>> = {};
const t0 = Date.now();

LAB.simulateLab(seed, seasons, (_r, done, sec) => console.log(`Welt ${seed}: Saison ${done}/${seasons} (${sec} s)`), {
  play,
  onSeasonStart: (w, season) => {
    const cur = snap(w);
    const row: Record<string, unknown> = { season };
    for (const lv of [1, 2, 3]) {
      const now = [...cur.entries()].filter(([, v]) => v.lv === lv);
      const o: Record<string, number> = { n: now.length, str: r2(mean(now.map(([, v]) => v.str))) };
      if (prev) {
        const stay = now.filter(([id]) => prev!.get(id)?.lv === lv);
        const fromYouthOrNew = now.filter(([id]) => !prev!.has(id) || prev!.get(id)!.lv === 0);
        const fromWorldNew = now.filter(([id]) => !prev!.has(id));
        const fromOther = now.filter(([id]) => (prev!.get(id)?.lv ?? 0) > 0 && prev!.get(id)!.lv !== lv);
        const leftAll = [...prev.entries()].filter(([id, v]) => v.lv === lv && cur.get(id)?.lv !== lv);
        o.stayN = stay.length; o.stayDev = r2(mean(stay.map(([id, v]) => v.str - prev!.get(id)!.str)));
        o.stayDevU24 = r2(mean(stay.filter(([, v]) => v.age < 24).map(([id, v]) => v.str - prev!.get(id)!.str)));
        o.stayDev30 = r2(mean(stay.filter(([, v]) => v.age >= 30).map(([id, v]) => v.str - prev!.get(id)!.str)));
        o.inN = now.length - stay.length; o.inStr = r2(mean(now.filter(([id]) => prev!.get(id)?.lv !== lv).map(([, v]) => v.str)));
        o.inFaN = fromYouthOrNew.length - fromWorldNew.length; o.inNewN = fromWorldNew.length; o.inNewStr = r2(mean(fromWorldNew.map(([, v]) => v.str)));
        o.inNewYoungN = fromWorldNew.filter(([, v]) => v.age <= 20).length;
        o.inOtherN = fromOther.length; o.inOtherStr = r2(mean(fromOther.map(([, v]) => v.str)));
        o.outN = leftAll.length; o.outStr = r2(mean(leftAll.map(([, v]) => v.str)));
      }
      row[`l${lv}`] = o;
    }
    // weltweit: neue Spieler (Nachwuchs, Importe, Füllspieler) gegen ausgeschiedene
    if (prev) {
      const born = [...cur.entries()].filter(([id]) => !prev!.has(id));
      const gone = [...prev.entries()].filter(([id]) => !cur.has(id));
      row.world = { n: cur.size, str: r2(mean([...cur.values()].map((v) => v.str))), bornN: born.length, bornStr: r2(mean(born.map(([, v]) => v.str))), bornGe10: born.filter(([, v]) => v.str >= 10).length, goneN: gone.length, goneStr: r2(mean(gone.map(([, v]) => v.str))), goneAge: r2(mean(gone.map(([, v]) => v.age))) };
    }
    prev = cur;
    out.push(row);
  },
  beforeSummer: (w) => {
    fanParts = {};
    for (const c of w.clubs) {
      if (!c.matchplan) continue;
      const lv = levelOfClub(w, c.id);
      const fc = fanBaseChange(w, c);
      const m = (fanParts[lv] ??= {});
      for (const [k, v] of fc.parts ?? []) (m[k] ??= []).push(v);
      (m.Mitte ??= []).push(fc.drift ?? 0);
      (m.Summe ??= []).push(fc.delta);
    }
    return w;
  },
  onSeasonClosed: (w, season) => {
    const row = out.find((x) => (x as { season: number }).season === season) as Record<string, unknown> | undefined ?? { season };
    for (const lv of [1, 2, 3]) {
      const cs = w.clubs.filter((c) => c.matchplan && c.finances.history.some((h) => h.season === season) && levelOfClub(w, c.id) === lv);
      const items: Record<string, number> = {};
      for (const c of cs) for (const [k, v] of Object.entries(c.finances.history.find((h) => h.season === season)!.items)) items[k] = (items[k] ?? 0) + v / Math.max(1, cs.length);
      const keep = ['tickets', 'playoffs', 'catering', 'merch', 'sponsors', 'media', 'subsidy', 'loges', 'rental', 'mediaOwn', 'salaries', 'staff', 'social', 'youth'];
      const lvRow = (row[`l${lv}`] ??= {}) as Record<string, unknown>;
      lvRow.items = Object.fromEntries(keep.map((k) => [k, Math.round((items[k] ?? 0) / 1000)]));
      lvRow.fans = r2(mean(cs.map((c) => c.fanBase)));
      lvRow.cap = Math.round(mean(cs.map((c) => c.arena.capacity)));
      lvRow.price = r2(mean(cs.map((c) => c.finances.ticketPrice)));
      lvRow.fanParts = Object.fromEntries(Object.entries(fanParts[lv] ?? {}).map(([k, v]) => [k, r2(mean(v))]));
    }
    if (!out.includes(row)) out.push(row);
  },
});
// onSeasonStart-Zeilen gehören zur Saison des Starts; zusammenführen
const bySeason = new Map<number, Record<string, unknown>>();
for (const r of out as Record<string, unknown>[]) {
  const s = r.season as number;
  const x = bySeason.get(s) ?? { season: s };
  for (const [k, v] of Object.entries(r)) x[k] = typeof v === 'object' && v && typeof x[k] === 'object' ? { ...(x[k] as object), ...(v as object) } : v;
  bySeason.set(s, x);
}
writeFileSync(`infl-${seed}.json`, JSON.stringify([...bySeason.values()], null, 1));
console.log(`fertig in ${Math.round((Date.now() - t0) / 1000)} s → infl-${seed}.json`);
