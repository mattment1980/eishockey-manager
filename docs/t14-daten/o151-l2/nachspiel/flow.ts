import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { overall, isImportDE, levelOfClub, ageOn } from '@ehm/core';
const S: any[] = process.argv.slice(2).map((f) => JSON.parse(gunzipSync(readFileSync(f)).toString()));
const adult = (p: any) => !p.youth, q = (p: any) => overall(p) / 10, inB = (p: any) => q(p) >= 9 && q(p) < 11;
const add = (o: any, k: string, n = 1) => { o[k] = (o[k] ?? 0) + n; };
const all: any = {}; const origin: any = {};
console.log('Jahre', S.map((w) => w.date).join(' '));
for (let i = 0; i < S.length; i++) { const w = S[i], m = new Map(w.players.map((p: any) => [p.id, p])); const B = w.players.filter((p: any) => adult(p) && inB(p));
  const ages: any = {}; for (const p of B) { const a = ageOn(p.birthDate, w.date); add(ages, a < 21 ? '<21' : a < 24 ? '21-23' : a < 28 ? '24-27' : a < 31 ? '28-30' : a < 34 ? '31-33' : '34+'); }
  const pre: any = {}; for (const p of B) add(pre, p.id.startsWith('py') ? 'py' : p.id.startsWith('ps') ? 'ps' : 'start');
  console.log(w.date, 'Bestand', B.length, 'Import', B.filter((p: any) => isImportDE(p)).length, 'Alter', JSON.stringify(ages), 'Herkunft', JSON.stringify(pre), 'Pos', JSON.stringify(B.reduce((o: any, p: any) => (add(o, p.position), o), {})), 'je Liga', JSON.stringify(B.reduce((o: any, p: any) => (add(o, p.contract ? String(levelOfClub(w, p.contract.clubId)) : 'frei'), o), {})));
  if (!i) continue; const v = S[i - 1], vm = new Map<string, any>(v.players.map((p: any) => [p.id, p])); const f: any = {};
  for (const p of B) { const o = vm.get(p.id); if (!o) add(f, `+ neu ${p.id.startsWith('py') ? 'py' : p.id.startsWith('ps') ? 'ps' : 'sonst'}${isImportDE(p) ? ' Ausl' : ''}`); else if (!adult(o)) add(f, `+ aus Jugend`); else if (!inB(o)) add(f, q(o) < 9 ? '+ von unten' : '+ von oben'); }
  for (const o of v.players) if (adult(o) && inB(o)) { const p: any = m.get(o.id); if (!p) add(f, `- weg ${ageOn(o.birthDate, v.date) >= 32 ? 'ab 32' : ageOn(o.birthDate, v.date) >= 24 ? '24-31' : 'bis 23'}`); else if (!adult(p)) add(f, '- in Jugend'); else if (!inB(p)) add(f, q(p) < 9 ? '- nach unten' : '- nach oben'); }
  console.log('   ', JSON.stringify(f)); for (const k in f) add(all, k, f[k]); }
console.log('Schnitt je Jahr', Object.fromEntries(Object.entries(all).map(([k, n]: any) => [k, +(n / (S.length - 1)).toFixed(1)])));
// Lebenslauf: mittlere Jahresentwicklung je Alter und Stärkeband
const dev: any = {}; for (let i = 1; i < S.length; i++) { const vm = new Map<string, any>(S[i - 1].players.map((p: any) => [p.id, p])); for (const p of S[i].players) { const o = vm.get(p.id); if (!o || !adult(o)) continue; const a = ageOn(o.birthDate, S[i - 1].date), k = (a < 21 ? '18-20' : a < 24 ? '21-23' : a < 28 ? '24-27' : a < 31 ? '28-30' : a < 34 ? '31-33' : '34+') + '|' + (q(o) < 8 ? '<8' : q(o) < 9 ? '8' : q(o) < 11 ? '9-10' : q(o) < 13 ? '11-12' : '13+'); (dev[k] ??= []).push(q(p) - q(o)); } }
for (const k of Object.keys(dev).sort()) console.log(k, 'n', dev[k].length, 'Ø', (dev[k].reduce((a: number, b: number) => a + b, 0) / dev[k].length).toFixed(2));
// Altersaufbau gesamt
for (const w of S) { const o: any = {}; for (const p of w.players) if (adult(p)) { const a = ageOn(p.birthDate, w.date); add(o, a < 21 ? '<21' : a < 24 ? '21-23' : a < 28 ? '24-27' : a < 31 ? '28-30' : a < 34 ? '31-33' : '34+'); } console.log(w.date, 'alle', w.players.filter(adult).length, JSON.stringify(o), 'Ø Stärke', (w.players.filter(adult).reduce((t: number, p: any) => t + q(p), 0) / w.players.filter(adult).length).toFixed(2)); }
