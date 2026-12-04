/**
 * Strategie-Lauf (Simulationsumgebung, Lieferung 4): derselbe Verein in derselben Welt rechnet je einmal mit jeder Strategie.
 * Der Vergleich ist damit gepaart je Welt. Je Lauf bekommt ein Verein je Ligaebene die Strategie (die Ligen hängen nur über
 * Markt und Auf-/Abstieg zusammen). Erster Auftrag: Prüfung „nur Gehälter“ (Projekt `simulationsumgebung-v2-nachtrag.md`).
 */
import { levelOfClub } from '@ehm/core';
import { LAB } from '@ehm/data';
import type { AiPolicy, World } from '@ehm/schema';
import { applyOverrides, configHash, type Overrides } from './overrides.ts';
import { quickPlayer, type Calibration } from './match/quick.ts';
import { interval, mean, paired, type Paired } from './stats.ts';

export interface Strategy { text: string; policy: AiPolicy }

const MIN: Required<Pick<AiPolicy, 'youth' | 'venue' | 'office' | 'staff'>> = { youth: 'min', venue: 'none', office: 'min', staff: 'min' };
const without = (k: keyof typeof MIN): AiPolicy => { const p: AiPolicy = { ...MIN }; delete p[k]; return p; };

/** Fertige Strategien; eigene als JSON, z. B. '{"name":"sparfuchs","office":"min","salary":0.9}' */
export const STRATEGIES: Record<string, Strategy> = {
  'nur-gehaelter': { text: 'nichts investieren: Nachwuchs, Halle, Geschäftsstelle und Personal auf dem Minimum, alles Geld in Gehälter', policy: { ...MIN } },
  'plus-nachwuchs': { text: 'wie nur-gehaelter, aber Nachwuchs wie die KI', policy: without('youth') },
  'plus-stadion': { text: 'wie nur-gehaelter, aber Hallenausbau wie die KI', policy: without('venue') },
  'plus-geschaeftsstelle': { text: 'wie nur-gehaelter, aber Geschäftsstelle wie die KI', policy: without('office') },
  'plus-personal': { text: 'wie nur-gehaelter, aber Personal wie die KI', policy: without('staff') },
  kontrolle: { text: 'alles wie die KI', policy: {} },
};

export type Wealth = 'arm' | 'mittel' | 'reich';
const QUANTILE: Record<Wealth, number> = { arm: 0.2, mittel: 0.5, reich: 0.8 };

/** Je Ligaebene der Verein an der gewählten Stelle der Etat-Rangliste (arm = unteres Fünftel, reich = oberes Fünftel) */
export function pickClubs(world: World, wealth: Wealth): { id: string; name: string; level: number }[] {
  return [1, 2, 3].flatMap((level) => {
    const cs = world.clubs.filter((c) => c.matchplan && c.controller.type === 'ai' && levelOfClub(world, c.id) === level).sort((a, b) => a.finances.budget - b.finances.budget || a.id.localeCompare(b.id));
    const c = cs[Math.min(cs.length - 1, Math.round(QUANTILE[wealth] * (cs.length - 1)))];
    return c ? [{ id: c.id, name: c.name, level }] : [];
  });
}

/** Kennzahlen eines Strategie-Vereins je Saison */
export const SERIES = {
  place: { label: 'Platz in der Pyramide', digits: 1, better: -1 },
  ppg: { label: 'Punkte je Spiel', digits: 2, better: 1 },
  strength: { label: 'Kaderstärke', digits: 2, better: 1 },
  margin: { label: 'Jahresüberschuss %', digits: 1, better: 1 },
  balance: { label: 'Kontostand (Tsd.)', digits: 0, better: 1 },
  income: { label: 'Ertrag (Tsd.)', digits: 0, better: 1 },
  frame: { label: 'Gehaltsrahmen (Tsd.)', digits: 0, better: 1 },
  fans: { label: 'Fanbasis', digits: 1, better: 1 },
} as const;
export type SeriesKey = keyof typeof SERIES;
export type Point = Record<SeriesKey, number> & { level: number; out: boolean };

export interface StrategyJob { kind: 'strategie'; seed: number; seasons: number; name: string; policy: AiPolicy; wealth: Wealth; cal: Calibration | null; params: Overrides }
export interface StrategyResult { configHash: string; seconds: number; name: string; seed: number; wealth: Wealth; clubs: { id: string; name: string; level: number; series: Point[] }[] }

export function runStrategyJob(job: StrategyJob, onSeason?: (done: number, seconds: number) => void): StrategyResult {
  const t0 = Date.now();
  applyOverrides(job.params);
  const hash = configHash();
  let picked: ReturnType<typeof pickClubs> = [];
  const run = LAB.simulateLab('basis', job.seed, job.seasons, (_r, done, seconds) => onSeason?.(done, seconds), {
    play: job.cal ? quickPlayer(job.cal) : undefined,
    setup: (w) => { picked = pickClubs(w, job.wealth); return LAB.applyPolicies(w, Object.fromEntries(picked.map((c) => [c.id, job.policy]))); },
  });
  type ClubRow = { id: string; lv: number; rank: number; ppg: number; balance: number; result: number; income: number; strength: number | null; fans: number; frame: number };
  type Season = { leagues: { lv: number; teams: number }[]; clubs: ClubRow[] };
  const data = (run as unknown as { data: Season[] }).data;
  const clubs = picked.map((c) => ({
    ...c,
    series: data.map((s): Point => {
      const all = s.leagues.reduce((t, l) => t + l.teams, 0);
      const row = s.clubs.find((x) => x.id === c.id);
      // nicht mehr in den drei Ligen (Zwangsabstieg in die Regionalliga): letzter Platz, übrige Werte fehlen
      if (!row) return { level: 4, out: true, place: all + 1, ppg: NaN, strength: NaN, margin: NaN, balance: NaN, income: NaN, frame: NaN, fans: NaN };
      const above = s.leagues.filter((l) => l.lv < row.lv).reduce((t, l) => t + l.teams, 0);
      return {
        level: row.lv, out: false, place: above + row.rank, ppg: row.ppg, strength: row.strength ?? NaN, margin: row.income > 0 ? (100 * row.result) / row.income : NaN,
        balance: row.balance / 1000, income: row.income / 1000, frame: row.frame / 1000, fans: row.fans,
      };
    }),
  }));
  return { configHash: hash, seconds: Math.round((Date.now() - t0) / 100) / 10, name: job.name, seed: job.seed, wealth: job.wealth, clubs };
}

/** Abschnitte der Laufzeit: Anfang (Saison 1–3), Mitte, Ende (letztes Drittel) */
export function phases(seasons: number): { label: string; from: number; to: number }[] {
  if (seasons <= 3) return [{ label: `Saison 1–${seasons}`, from: 0, to: seasons }];
  const end = Math.max(4, seasons - Math.max(2, Math.round(seasons / 3)));
  const out = [{ label: 'Saison 1–3', from: 0, to: 3 }];
  if (end > 3) out.push({ label: `Saison 4–${end}`, from: 3, to: end });
  if (end < seasons) out.push({ label: `Saison ${end + 1}–${seasons}`, from: end, to: seasons });
  return out;
}

export interface StrategyCell { mean: number; lo: number; hi: number; n: number; vs: Paired | null }
export interface StrategyTable {
  wealth: Wealth; level: number; clubs: string[]; seasons: number;
  /** je Strategie und Kennzahl: Werte je Abschnitt (Mittel über Welten, Unterschied zur Bezugsstrategie gepaart je Welt) */
  rows: { name: string; cells: Record<SeriesKey, StrategyCell[]>; perSeason: Record<SeriesKey, number[]>; ahead: { place: number | null; balance: number | null }; out: number }[];
}

/**
 * Auswertung: je Ausgangslage und Ligaebene eine Tabelle. Einheit ist die Welt; verglichen wird gegen `base` (derselbe Verein,
 * dieselbe Welt). `ahead` = erste Saison, ab der die Strategie im Mittel der Welten bis zum Schluss vor der Bezugsstrategie liegt.
 */
export function compareStrategies(results: StrategyResult[], base: string, seasons: number): StrategyTable[] {
  const names = [...new Set(results.map((r) => r.name))];
  const wealths = [...new Set(results.map((r) => r.wealth))];
  const seeds = [...new Set(results.map((r) => r.seed))].sort((a, b) => a - b);
  const ph = phases(seasons);
  const tables: StrategyTable[] = [];
  for (const wealth of wealths) for (const level of [1, 2, 3]) {
    const get = (name: string, seed: number) => results.find((r) => r.name === name && r.seed === seed && r.wealth === wealth)?.clubs.find((c) => c.level === level);
    const avg = (pts: Point[] | undefined, k: SeriesKey, from: number, to: number) => (pts ? mean(pts.slice(from, to).map((p) => p[k]).filter(Number.isFinite)) : NaN);
    const rows = names.map((name) => {
      const cells = {} as Record<SeriesKey, StrategyCell[]>, perSeason = {} as Record<SeriesKey, number[]>;
      for (const k of Object.keys(SERIES) as SeriesKey[]) {
        cells[k] = ph.map((p) => {
          const own = seeds.map((s) => avg(get(name, s)?.series, k, p.from, p.to));
          const ref = seeds.map((s) => avg(get(base, s)?.series, k, p.from, p.to));
          return { ...interval(own), vs: name === base ? null : paired(ref, own, 0, 95) };
        });
        perSeason[k] = Array.from({ length: seasons }, (_, i) => mean(seeds.map((s) => (get(name, s)?.series[i]?.[k] ?? NaN) - (get(base, s)?.series[i]?.[k] ?? NaN)).filter(Number.isFinite)));
      }
      const aheadOf = (k: SeriesKey) => {
        const d = perSeason[k].map((x) => x * SERIES[k].better);
        let first: number | null = null;
        for (let i = seasons - 1; i >= 0 && d[i] > 0; i--) first = i + 1;
        return first;
      };
      const out = seeds.filter((s) => get(name, s)?.series.some((p) => p.out)).length;
      return { name, cells, perSeason, ahead: { place: name === base ? null : aheadOf('place'), balance: name === base ? null : aheadOf('balance') }, out };
    });
    const clubs = [...new Set(seeds.map((s) => get(names[0], s)?.name).filter((x): x is string => !!x))];
    if (clubs.length) tables.push({ wealth, level, clubs, seasons, rows });
  }
  return tables;
}
