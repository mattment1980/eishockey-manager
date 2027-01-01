import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { overall, ageOn, levelOfClub, isImportDE } from '@ehm/core';
const S: any[] = process.argv.slice(2).filter((f) => f.includes('april')).map((f) => JSON.parse(gunzipSync(readFileSync(f)).toString()));
const E = process.argv.slice(2).filter((f) => f.includes('endwelt')).map((f) => { const w = JSON.parse(gunzipSync(readFileSync(f)).toString()); return w.world ?? w; });
const q = (p: any) => overall(p) / 10, pot = (p: any) => p.hidden.potential / 10, org = (p: any) => (p.id.startsWith('py') ? 'Akad' : p.id.startsWith('ps') ? 'Nach' : 'Start');
const add = (o: any, k: string, n = 1) => { o[k] = (o[k] ?? 0) + n; }; const ag = (p: any, d: string) => { const a = ageOn(p.birthDate, d); return a < 21 ? '<21' : a < 24 ? '21-23' : a < 28 ? '24-27' : a < 31 ? '28-30' : a < 34 ? '31-33' : '34+'; };
const lv = (w: any, p: any) => (p.contract ? levelOfClub(w, p.contract.clubId) : 0);
console.log('=== 1: ab 13');
for (const w of [...S, ...E]) { const B = w.players.filter((p: any) => !p.youth && q(p) >= 13), o: any = {}, a: any = {}; B.forEach((p: any) => { add(o, org(p) + (isImportDE(p) ? ' Ausl' : '')); add(a, ag(p, w.date)); }); console.log(w.seed, w.date, B.length, JSON.stringify(o), JSON.stringify(a)); }
const f: any = {}; for (let i = 1; i < S.length; i++) { const vm = new Map<string, any>(S[i - 1].players.map((p: any) => [p.id, p])), m = new Map<string, any>(S[i].players.map((p: any) => [p.id, p]));
  for (const p of S[i].players) if (!p.youth && q(p) >= 13) { const o = vm.get(p.id); if (!o) add(f, '+ neu ' + org(p) + (isImportDE(p) ? ' Ausl' : '')); else if (q(o) < 13) add(f, '+ hochentwickelt ' + org(p) + ' aus L' + lv(S[i - 1], o)); }
  for (const o of S[i - 1].players) if (!o.youth && q(o) >= 13) { const p = m.get(o.id); if (!p) add(f, '- weg ' + ag(o, S[i - 1].date)); else if (q(p) < 13) add(f, '- abgebaut'); } }
console.log('Summe 8 Jahre', f);
// Weg der Akademiespieler 13+ : Ligen und Potenzial
const last = S[S.length - 1]; for (const w of E) { const A = w.players.filter((p: any) => org(p) === 'Akad' && q(p) >= 13); console.log('Akad 13+ Endwelt', w.seed, A.length, 'Ausbildungsliga', JSON.stringify(A.reduce((o: any, p: any) => (add(o, 'L' + (p.youthClub ? levelOfClub(w, p.youthClub) : '?')), o), {}))); }
const path: any = {}; for (const p of last.players) if (org(p) === 'Akad' && pot(p) >= 13) { const line = S.map((w) => { const x = w.players.find((y: any) => y.id === p.id); return x ? `L${lv(w, x)}:${q(x).toFixed(1)}` : '-'; }).filter((x) => x !== '-'); add(path, `Start L${line[0][1]} → ${line[line.length - 1].slice(0, 2)}`); }
console.log('Akad Pot 13+ Weg', path);
console.log('=== 2: Liga 3 an der Grenze');
const mv: any = {}, gr: any = {}; let ten: number[] = [];
for (let i = 1; i < S.length; i++) { const m = new Map<string, any>(S[i].players.map((p: any) => [p.id, p])); for (const o of S[i - 1].players) { if (o.youth || lv(S[i - 1], o) !== 3) continue; const a = ageOn(o.birthDate, S[i - 1].date); const k = `${a < 24 ? 'bis 23' : a < 31 ? '24-30' : 'ab 31'} ${q(o) >= 9.5 ? 'ab 9,5' : q(o) >= 9 ? '9,0-9,5' : q(o) >= 8 ? '8' : '<8'}${a < 31 ? (pot(o) - q(o) >= 0.5 ? ' mit Luft' : ' ausgereizt') : ''}`; const p = m.get(o.id); const e = (mv[k] ??= { n: 0, hoch: 0, bleibt: 0, weg: 0, d: 0, dn: 0 }); e.n++; const l = p ? lv(S[i], p) : -1; if (l === 1 || l === 2) e.hoch++; else if (l === 3) { e.bleibt++; e.d += q(p) - q(o); e.dn++; } else e.weg++; } }
for (const k of Object.keys(mv).sort()) { const e = mv[k]; console.log(k.padEnd(28), 'n/Jahr', (e.n / 8).toFixed(0), 'hoch', (100 * e.hoch / e.n).toFixed(0) + '%', 'bleibt', (100 * e.bleibt / e.n).toFixed(0) + '%', 'frei/weg', (100 * e.weg / e.n).toFixed(0) + '%', 'Entw. der Bleibenden', (e.d / Math.max(1, e.dn)).toFixed(2)); }
for (const w of [S[0], last, ...E]) { const L = w.players.filter((p: any) => !p.youth && lv(w, p) === 3 && q(p) >= 9 && q(p) < 11); console.log(w.seed, w.date, 'L3 9-10:', L.length, 'Luft nach oben ≥0,5:', L.filter((p: any) => pot(p) - q(p) >= 0.5).length, '≥1:', L.filter((p: any) => pot(p) - q(p) >= 1).length, 'davon unter 31 und ≥0,5', L.filter((p: any) => pot(p) - q(p) >= 0.5 && ageOn(p.birthDate, w.date) < 31).length); }
console.log('=== 3: Verteilung nach Potenzial und Stärke');
const bins = [0, 7, 8, 9, 10, 11, 12, 13, 20], h = (X: number[]) => bins.slice(0, -1).map((b, i) => `${b}:${X.filter((x) => x >= b && x < bins[i + 1]).length}`).join(' ');
for (const w of [S[0], S[4], last, ...E]) { const P = w.players.filter((p: any) => !p.youth); console.log(w.seed, w.date, 'Stärke', h(P.map(q))); for (const o of ['Start', 'Akad', 'Nach']) console.log('   ', o, 'Stärke', h(P.filter((p: any) => org(p) === o).map(q)), '| Pot', h(P.filter((p: any) => org(p) === o).map(pot))); }
// unter 8: was wurde aus ihnen, und wer kam unten nach
const u: any = {}; const c: any = {}; for (let i = 1; i < S.length; i++) { const m = new Map<string, any>(S[i].players.map((p: any) => [p.id, p])); for (const o of S[i - 1].players) if (!o.youth && q(o) < 8) { const p = m.get(o.id), a = ag(o, S[i - 1].date); add(u, !p ? (a === '<21' || a === '21-23' ? 'weg jung' : a === '24-27' || a === '28-30' ? 'weg 24-30' : 'weg ab 31') : q(p) >= 8 ? 'aufgestiegen' : 'bleibt <8'); } }
console.log('Spieler <8, Summe 8 Jahre', u);
