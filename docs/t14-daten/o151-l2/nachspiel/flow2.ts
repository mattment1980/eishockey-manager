import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { overall, ageOn, toDisplay1 } from '@ehm/core';
const S: any[] = process.argv.slice(2).map((f) => JSON.parse(gunzipSync(readFileSync(f)).toString()));
const q = (p: any) => overall(p) / 10, pot = (p: any) => p.hidden.potential / 10, avg = (x: number[]) => (x.reduce((a, b) => a + b, 0) / Math.max(1, x.length)).toFixed(2);
const G: [string, number, number][] = [['<21', 0, 21], ['21-23', 21, 24], ['24-27', 24, 28], ['28-30', 28, 31], ['31-33', 31, 34], ['34+', 34, 60]];
for (const w of S) { console.log('##', w.date); for (const [n, a, b] of G) { const P = w.players.filter((p: any) => !p.youth && ageOn(p.birthDate, w.date) >= a && ageOn(p.birthDate, w.date) < b); if (!P.length) continue; const c = (x: number, y: number) => P.filter((p: any) => q(p) >= x && q(p) < y).length;
  console.log(n.padEnd(6), 'n', P.length, 'Ø', avg(P.map(q)), 'Pot', avg(P.map(pot)), '<8', c(0, 8), '8', c(8, 9), '9-10', c(9, 11), '11-12', c(11, 13), '13+', c(13, 30)); } }
// Aufsteiger von unten
const r: any = {}, or: any = {}; let young = 0, tot = 0;
for (let i = 1; i < S.length; i++) { const vm = new Map<string, any>(S[i - 1].players.map((p: any) => [p.id, p])); for (const p of S[i].players) { const o = vm.get(p.id); if (p.youth || !o || q(p) < 9 || q(p) >= 11 || q(o) >= 9 || o.youth) continue; const a = ageOn(o.birthDate, S[i - 1].date); const g = G.find((x) => a >= x[1] && a < x[2])![0]; r[g] = (r[g] ?? 0) + 1; const k = p.id.slice(0, 2); or[k] = (or[k] ?? 0) + 1; } }
console.log('von unten nach Alter', r, 'Herkunft', or);
// neue Spieler je Art: erste Stärke, Potenzial, was wird daraus
const first = new Map<string, any>(); S.forEach((w, i) => w.players.forEach((p: any) => { if (!first.has(p.id)) first.set(p.id, { i, q: q(p), pot: pot(p), age: ageOn(p.birthDate, w.date), y: !!p.youth }); }));
const L = new Map<string, any>(S[S.length - 1].players.map((p: any) => [p.id, p]));
for (const pre of ['py', 'ps']) for (let i = 1; i < S.length; i++) { const X = [...first.entries()].filter(([id, f]) => id.startsWith(pre) && f.i === i); const alive = X.filter(([id]) => L.has(id)); console.log(pre, S[i].date, 'neu im April', X.length, 'davon Jugend', X.filter((x) => x[1].y).length, 'Alter', avg(X.map((x) => x[1].age)), 'Stärke', avg(X.map((x) => x[1].q)), 'Pot', avg(X.map((x) => x[1].pot)), '→ 2035 noch da', alive.length, 'Stärke', avg(alive.map(([id]) => q(L.get(id)))), 'ihre Anfangsstärke', avg(alive.map((x) => x[1].q)), 'Pot', avg(alive.map((x) => x[1].pot)), 'weg: Pot', avg(X.filter(([id]) => !L.has(id)).map((x) => x[1].pot))); }
