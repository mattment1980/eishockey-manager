/**
 * Bauen auf dem Vereinsgelände (P-23 V8–V10, V13, V16, V21, B6): Optionen je Baufläche, Statue und Renovierung, Auftrag mit Bauzeit,
 * Fertigstellung im Tageslauf, Unterhalt je Bauwerk schalten. Nur Eigenmittel – kein Kredit, kein Anteil der Stadt, keine Lizenzauflage.
 * Je Baufläche ein Auftrag (Renovierung belegt die Fläche; Statuenallee: immer einer), insgesamt beliebig viele.
 * Schlüssel: Baufläche (`office` …), `statue:<legendId>`, `renovate:<Baufläche>` bzw. `renovate:statue:<legendId>`.
 */
import type { Club, ClubGrounds, GroundsBuild, GroundsUpkeep, News, PlotId, World } from '@ehm/schema';
import { PLOT_IDS } from '@ehm/schema';
import { GROUNDS as G } from '../../config/grounds.ts';
import { addMonths, addNews, book, clubOf, monthKey, p23On, updateClub } from '../../base/index.ts';
import { buildDoneNews } from './news.ts';
import { GROUNDS_PLOTS } from './catalog.ts';
import { plotDef, statuePrice, stepMonths, stepPrice } from './prices.ts';
import { decayFactor, decayStage, emptyGrounds, plotPoints } from './prestige.ts';
import { renovateCost } from './decay.ts';

export interface GroundsOption {
  key: string;
  /** Name des Bauschritts bzw. „Statue“ / „Renovierung“ */
  label: string;
  /** Zielstufe (Statue, Renovierung: 0) */
  to: number;
  price: number;
  months: number;
  /** Sperrgrund in Worten, null = bestellbar */
  blocked: string | null;
  /** Prestige-Punkte, die der Auftrag bringt (Renovierung: zurückgewonnene Punkte) */
  gain: number;
}

const isPlot = (k: string): k is PlotId => (PLOT_IDS as readonly string[]).includes(k);

/** Fläche, die ein Auftrag belegt (B6): Baufläche bzw. `statues` für alles an der Statuenallee */
const lot = (key: string) => {
  const k = key.startsWith('renovate:') ? key.slice(9) : key;
  return k.startsWith('statue:') ? 'statues' : k;
};

/** Baufläche (unbebaut, wenn sie im Spielstand fehlt) */
const plotOf = (g: ClubGrounds, id: PlotId) => g.plots[id] ?? emptyGrounds().plots[id]!;

/** Bauwerk zu einem Schlüssel ohne `renovate:` (Baufläche oder Statue) */
function entryOf(g: ClubGrounds, key: string): GroundsUpkeep | undefined {
  if (isPlot(key)) return g.plots[key]?.level ? g.plots[key] : undefined;
  if (key.startsWith('statue:')) return g.statues.find((s) => s.legendId === key.slice(7));
  return undefined;
}

/** Alle Bauschritte, Statuen und Renovierungen des Vereins mit Preis, Bauzeit und Sperrgrund */
export function groundsOptions(club: Club): GroundsOption[] {
  const g = club.grounds ?? emptyGrounds();
  const busy = new Set(g.builds.map((b) => lot(b.key)));
  const money = (price: number) => (club.finances.frozen ? 'Transfersperre – erst das Konto sanieren' : club.finances.balance < price ? 'Nicht genug Geld auf dem Konto' : null);
  const out: GroundsOption[] = [];
  for (const def of GROUNDS_PLOTS) {
    const p = g.plots[def.id];
    const level = p?.level ?? 0;
    if (level >= def.steps.length) continue;
    const to = level + 1;
    const price = stepPrice(def.id, to);
    const need = def.needs;
    const blocked =
      busy.has(def.id) ? 'Auf dieser Fläche wird schon gebaut'
      : need && (g.plots[need.plot]?.level ?? 0) < G[need.level] ? `Braucht ${plotDef(need.plot).name} (Stufe ${G[need.level]})`
      : p && level && decayStage(p.neglectMonths) > 0 ? 'Erst renovieren'
      : money(price);
    out.push({ key: def.id, label: def.steps[to - 1].name, to, price, months: stepMonths(to), blocked, gain: def.steps[to - 1].points });
  }
  // Statuen (V16): ab Museumsstufe, für Legenden ohne Statue, solange Sockel frei sind
  const statueBuilds = g.builds.filter((b) => b.key.startsWith('statue:')).length;
  const price = statuePrice(g.statues.length + statueBuilds);
  for (const l of club.hall?.legends ?? []) {
    if (g.statues.some((s) => s.legendId === l.playerId) || g.builds.some((b) => b.key === `statue:${l.playerId}`)) continue;
    const blocked =
      (g.plots.museum?.level ?? 0) < G.STATUE_NEEDS_MUSEUM ? `Braucht ${plotDef('museum').name} (Stufe ${G.STATUE_NEEDS_MUSEUM})`
      : g.statues.length + statueBuilds >= G.STATUE_SOCKETS ? 'Alle Sockel sind belegt'
      : busy.has('statues') ? 'An der Statuenallee wird schon gebaut'
      : money(price);
    out.push({ key: `statue:${l.playerId}`, label: 'Statue', to: 0, price, months: G.STATUE_MONTHS, blocked, gain: G.STATUE_POINTS });
  }
  // Renovierungen (V21)
  const keys = [...PLOT_IDS.filter((id) => g.plots[id]?.level), ...g.statues.map((s) => `statue:${s.legendId}`)];
  for (const key of keys) {
    const e = entryOf(g, key)!;
    const cost = renovateCost(e);
    if (!cost) continue;
    const full = isPlot(key) ? plotPoints(key, g.plots[key]!.level) : G.STATUE_POINTS;
    out.push({ key: `renovate:${key}`, label: 'Renovierung', to: 0, price: cost, months: G.RENOVATE_MONTHS, blocked: busy.has(lot(key)) ? 'Auf dieser Fläche wird schon gebaut' : money(cost), gain: full * (1 - decayFactor(e)) });
  }
  return out;
}

/** Bauschritt, Statue oder Renovierung bestellen (Eingabe des Managers; bezahlt sofort aus dem Konto) */
export function orderGroundsBuild(world: World, clubId: string, key: string): { world: World; error?: string } {
  if (!p23On()) return { world, error: 'Das Vereinsgelände ist noch nicht verfügbar' };
  const club = clubOf(world, clubId);
  if (!club) return { world, error: 'Verein fehlt' };
  const o = groundsOptions(club).find((x) => x.key === key);
  if (!o) return { world, error: 'Bauschritt nicht möglich' };
  if (o.blocked) return { world, error: o.blocked };
  const build: GroundsBuild = { key, to: o.to, due: addMonths(world.date, o.months), cost: o.price };
  const sub = key.startsWith('renovate:') ? 'renovate' : key.startsWith('statue:') ? 'statue' : 'build';
  return {
    world: updateClub(world, clubId, (c) => {
      const g = c.grounds ?? emptyGrounds();
      return book({ ...c, grounds: { ...g, builds: [...g.builds, build] } }, monthKey(world.date), 'grounds', -o.price, sub);
    }),
  };
}

/** Bauwerk nach einem fertigen Auftrag (Manager mit Bauzeit, KI sofort) */
export function applyGroundsBuild(club: Club, key: string, to: number, date: string): Club {
  const g = club.grounds ?? emptyGrounds();
  if (key.startsWith('renovate:')) {
    const k = key.slice(9);
    const fresh = <T extends GroundsUpkeep>(e: T): T => ({ ...e, upkeep: true, neglectMonths: 0, owed: 0 });
    if (isPlot(k)) return { ...club, grounds: { ...g, plots: { ...g.plots, [k]: fresh(plotOf(g, k)) } } };
    return { ...club, grounds: { ...g, statues: g.statues.map((s) => (`statue:${s.legendId}` === k ? fresh(s) : s)) } };
  }
  if (key.startsWith('statue:'))
    return { ...club, grounds: { ...g, statues: [...g.statues, { legendId: key.slice(7), upkeep: true, neglectMonths: 0, owed: 0, builtOn: date }] } };
  if (!isPlot(key)) return club;
  const p = plotOf(g, key);
  return { ...club, grounds: { ...g, plots: { ...g.plots, [key]: { ...p, level: Math.max(p.level, to), builtOn: date } } } };
}

/** Fällige Aufträge aller Vereine fertigstellen (Tageslauf) */
export function finishGroundsBuilds(world: World, date: string): World {
  let w = world;
  const news: News[] = [];
  for (const c of world.clubs) {
    const due = c.grounds?.builds.filter((b) => b.due <= date);
    if (!due?.length) continue;
    w = updateClub(w, c.id, (x) => {
      let y: Club = { ...x, grounds: { ...x.grounds!, builds: x.grounds!.builds.filter((b) => b.due > date) } };
      for (const b of due) y = applyGroundsBuild(y, b.key, b.to, date);
      return y;
    });
    const done = clubOf(w, c.id)!;
    for (const b of due) news.push(...buildDoneNews(done, b, date));
  }
  return news.length ? addNews(w, news) : w;
}

/** Unterhalt eines Bauwerks ein- oder ausschalten (Baufläche bzw. `statue:<legendId>`); hält den Zustand, heilt nicht (B3) */
export function setGroundsUpkeep(world: World, clubId: string, key: string, on: boolean): { world: World; error?: string } {
  if (!p23On()) return { world, error: 'Das Vereinsgelände ist noch nicht verfügbar' };
  const club = clubOf(world, clubId);
  const g = club?.grounds;
  if (!g || !entryOf(g, key)) return { world, error: 'Bauwerk fehlt' };
  return {
    world: updateClub(world, clubId, (c) => {
      const x = c.grounds!;
      if (isPlot(key)) return { ...c, grounds: { ...x, plots: { ...x.plots, [key]: { ...plotOf(x, key), upkeep: on } } } };
      return { ...c, grounds: { ...x, statues: x.statues.map((s) => (`statue:${s.legendId}` === key ? { ...s, upkeep: on } : s)) } };
    }),
  };
}
