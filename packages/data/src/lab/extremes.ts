/**
 * Verteilung aller Zahlenwerte der Welt je Saison (`--detail`): Für jedes Zahlenfeld von Verein, Spieler und Staff Durchschnitt, Quartile, kleinster und
 * größter Wert samt Kennung – damit auffällt, wenn einzelne Werte davonlaufen, die kein Durchschnitt zeigt. Liest die Welt nur.
 */
import type { World } from '@ehm/schema';
import { contractedTo, levelOfClub } from '@ehm/core';

/** [Zahl, Durchschnitt, kleinster, unteres Quartil, Mitte, oberes Quartil, größter, Kennung des kleinsten, Kennung des größten] */
export type Spread = [number, number, number, number, number, number, number, string, string];
/** Gruppe (z. B. `Verein L1`, `Spieler frei`) → Pfad des Feldes → Verteilung */
export type Extremes = Record<string, Record<string, Spread>>;

/** Verläufe und Protokolle früherer Saisons: wachsen mit der Zeit und sagen nichts über den Stand; gezählt wird ihre Länge */
const LOGS = new Set(['history', 'goalRecord', 'done', 'log', 'career', 'seasons', 'changes', 'games', 'months', 'attendance', 'ledger']);
/** Schlüssel, die eine Kennung, ein Datum oder eine Saison sind, zu einem Pfad zusammenfassen */
const keyOf = (k: string) => (/\d|^[a-z]{1,3}-/.test(k) ? '*' : k);

function walk(x: unknown, path: string, put: (path: string, v: number) => void): void {
  if (typeof x === 'number') { if (Number.isFinite(x)) put(path, x); else put(`${path} (keine Zahl)`, 1); return; }
  if (!x || typeof x !== 'object') return;
  if (Array.isArray(x)) { put(`${path}#`, x.length); for (const y of x) walk(y, `${path}[]`, put); return; }
  for (const [k, y] of Object.entries(x)) {
    const p = path ? `${path}.${keyOf(k)}` : keyOf(k);
    if (LOGS.has(k)) put(`${p}#`, Array.isArray(y) ? y.length : y && typeof y === 'object' ? Object.keys(y).length : 0);
    else walk(y, p, put);
  }
}

const round = (v: number) => (Number.isInteger(v) ? v : Number(v.toPrecision(6)));
function spread(xs: [number, string][]): Spread {
  xs.sort((a, b) => a[0] - b[0]);
  const at = (q: number) => round(xs[Math.round((xs.length - 1) * q)][0]);
  return [xs.length, round(xs.reduce((t, [v]) => t + v, 0) / xs.length), at(0), at(0.25), at(0.5), at(0.75), at(1), xs[0][1], xs[xs.length - 1][1]];
}

export function extremes(w: World): Extremes {
  const all = new Map<string, Map<string, [number, string][]>>();
  const add = (group: string, id: string, x: unknown) => {
    let g = all.get(group);
    if (!g) all.set(group, (g = new Map()));
    walk(x, '', (path, v) => { const xs = g!.get(path); if (xs) xs.push([v, id]); else g!.set(path, [[v, id]]); });
  };
  const level = new Map(w.clubs.filter((c) => c.matchplan).map((c) => [c.id, levelOfClub(w, c.id)]));
  for (const c of w.clubs) if (level.has(c.id)) add(`Verein L${level.get(c.id)}`, c.id, c);
  for (const p of w.players) {
    const club = [...level.keys()].find((id) => contractedTo(p, id));
    add(p.youth ? 'Nachwuchs' : club ? `Spieler L${level.get(club)}` : 'Spieler frei', p.id, p);
  }
  for (const s of w.staff) add(`Staff ${s.role}${s.contract ? '' : ' frei'}`, s.id, s);
  for (const p of w.abroad) add('Ausland', 'id' in p ? String(p.id) : '', p);
  add('Welt', 'welt', { market: w.market, spieler: w.players.length, staff: w.staff.length, vereine: level.size, beziehungen: w.relations.length });
  return Object.fromEntries([...all].map(([g, m]) => [g, Object.fromEntries([...m].map(([p, xs]) => [p, spread(xs)]))]));
}
