import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { levelOfClub, overall, marketPrice, bidRoom, financialPower, endsWithSeason } from '@ehm/core';
import { surcharge } from '../packages/core/src/club/bidLimit.ts';
const G = (p: any) => (p.position === 'G' ? 'G' : /D/.test(p.position) ? 'D' : 'F'), N: any = { F: 6, D: 4, G: 1 };
const A: any = {}; let sumPay = 0, top14 = 0, top15 = 0, extra = 0, spareSum = 0, n4 = 0;
for (const f of process.argv.slice(2)) { const w: any = JSON.parse(gunzipSync(readFileSync(f)).toString());
  const cl = w.clubs.filter((c: any) => c.plan && c.lead && levelOfClub(w, c.id) === 1).sort((a: any, b: any) => b.plan.players - a.plan.players), rich = cl.slice(0, 4).map((c: any) => c.id);
  const sq: any = {}; for (const c of cl) sq[c.id] = w.players.filter((p: any) => p.contract?.clubId === c.id && !p.youth);
  for (const c of cl.slice(0, 4)) { n4++; spareSum += Math.max(0, c.plan.spare); for (const p of sq[c.id]) { sumPay += p.contract.salary; const q = overall(p) / 10; if (q >= 14) top14 += p.contract.salary; if (q >= 15) top15 += p.contract.salary; } }
  for (const c of cl) for (const p of sq[c.id]) { const q = overall(p) / 10; if (q < 12) continue;
    const g = G(p), price = marketPrice(w, p);
    const want = cl.filter((x: any) => x.id !== c.id).flatMap((x: any) => { const mates = sq[x.id].filter((y: any) => G(y) === g).sort((a: any, b: any) => overall(b) - overall(a)), old = mates[N[g] - 1]; if (!old || overall(old) / 10 > q - 0.5) return [];
      const lim = price + surcharge(w, p, bidRoom(w, x.id, p, x.lead.guide.pay)) * Math.max(1, financialPower(w, x.id, w.season + 1, q)), money = Math.max(0, x.plan.spare) + (old.contract?.salary ?? 0);
      return [{ id: x.id, lim, money, top: Math.min(lim, money) }]; }).filter((x: any) => x.top >= price).sort((a: any, b: any) => b.top - a.top);
    const k = Math.floor(Math.min(q, 15)), e = (A[k] ??= { n: 0, want: 0, one: 0, up: 0, lim: 0, end: 0, hi: 0, own4: 0 });
    e.n++; e.want += want.length; if (want.length) { e.one++; e.up += want[0].top / price - 1; } e.own4 += rich.includes(c.id) ? 1 : 0; if (endsWithSeason(w, p)) e.end++;
    if (rich.includes(c.id) && want.length) extra += want[0].top - price; } }
for (const k of Object.keys(A)) { const e = A[k]; console.log(`Stärke ${k}: ${(e.n / process.argv.slice(2).length).toFixed(0)} Spieler, bei den 4 Reichsten ${(100 * e.own4 / e.n).toFixed(0)} %, anderer L1-Verein würde ihn in die ersten Reihen nehmen und kann zahlen: ${(100 * e.one / e.n).toFixed(0)} % (Ø ${(e.want / e.n).toFixed(1)} Vereine), dessen Grenze über Preis im Schnitt aller ${(100 * e.up / e.n).toFixed(1)} %`); }
console.log('Gehälter 4 Reichste', Math.round(sumPay / n4 / 1e4) / 100, 'Anteil ab 14', (100 * top14 / sumPay).toFixed(0), '% ab 15', (100 * top15 / sumPay).toFixed(0), '% ; frei je Verein', Math.round(spareSum / n4 / 1000), 'T€; Mehrkosten je Verein, wenn alle zur Grenze des besten Fremden zahlen', Math.round(extra / n4 / 1000), 'T€');
