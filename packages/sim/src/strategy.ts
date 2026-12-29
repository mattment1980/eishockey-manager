/**
 * Strategie-Lauf (Simulationsumgebung, Lieferung 4): derselbe Verein in derselben Welt rechnet je einmal mit jeder Strategie.
 * Der Vergleich ist damit gepaart je Welt. Je Lauf bekommt ein Verein je Ligaebene die Strategie (die Ligen hängen nur über
 * Markt und Auf-/Abstieg zusammen). Erster Auftrag: Prüfung „nur Gehälter“ (Projekt `simulationsumgebung-v2-nachtrag.md`).
 */
import { Rng, levelOfClub, updateClub, type MatchPlayer } from '@ehm/core';
import { LAB } from '@ehm/data';
import type { AiPolicy, World } from '@ehm/schema';
import { applyOverrides, configHash, type Overrides } from './overrides.ts';
import { quickPlayer, quickResult, type Calibration } from './match/quick.ts';
import { interval, mean, paired, type Paired } from './stats.ts';

/**
 * Regel einer Strategie (Stufe 2): „wenn …, dann …“. Geprüft wird nach jeder Saison vor der Sommerpause; alle zutreffenden Regeln
 * ändern in ihrer Reihenfolge die Grundeinstellung für die nächste Saison (nicht dauerhaft – jede Saison wird neu geprüft).
 * `wenn`: Kennzahl, Vergleich, Zahl – z. B. "konto < 0.05". `dann`: Felder der Strategie; `null` gibt ein Feld wieder der KI.
 */
export interface Rule { wenn: string; dann: { [K in keyof AiPolicy]?: AiPolicy[K] | null } }
export interface Strategy { text: string; policy: AiPolicy; rules?: Rule[] }

/** Kennzahlen für Regeln (Stand nach dem letzten Spiel der Saison) */
export const RULE_METRICS = {
  konto: 'Kontostand als Anteil am Etat (0.05 = 5 %)',
  ueberschuss: 'Ergebnis der laufenden Saison als Anteil am Ertrag',
  auslastung: 'mittlere Auslastung der Heimspiele (0–1)',
  fans: 'Fanbasis (1–100)',
  liga: 'Ligaebene (1–3)',
  saison: 'laufende Nummer der Saison im Lauf (1, 2, …)',
} as const;
export type RuleMetric = keyof typeof RULE_METRICS;

const RULE = /^\s*([a-zäöü]+)\s*(<=|>=|<|>|=)\s*(-?\d+(?:[.,]\d+)?)\s*$/i;
export function parseRule(text: string): { metric: RuleMetric; op: string; value: number } {
  const m = RULE.exec(text);
  if (!m || !(m[1] in RULE_METRICS)) throw new Error(`Regel nicht lesbar: „${text}“ – erwartet z. B. "konto < 0.05" (Kennzahlen: ${Object.keys(RULE_METRICS).join(', ')})`);
  return { metric: m[1] as RuleMetric, op: m[2], value: Number(m[3].replace(',', '.')) };
}
const holds = (v: number, op: string, x: number) => (op === '<' ? v < x : op === '>' ? v > x : op === '<=' ? v <= x : op === '>=' ? v >= x : v === x);

export function ruleMetrics(world: World, clubId: string, seasonIndex: number): Record<RuleMetric, number> {
  const c = world.clubs.find((x) => x.id === clubId)!;
  let inc = 0, res = 0;
  for (const m of c.finances.ledger) for (const v of Object.values(m.items)) { res += v; if (v > 0) inc += v; }
  const gm = c.stadium.games, cap = Math.max(1, c.arena.capacity);
  const fill = gm.length ? gm.reduce((t, x) => t + x.attendance.standing + x.attendance.seated + x.attendance.business, 0) / gm.length / cap : 0;
  return { konto: c.finances.balance / Math.max(1, c.finances.budget), ueberschuss: inc ? res / inc : 0, auslastung: fill, fans: c.fanBase, liga: levelOfClub(world, clubId), saison: seasonIndex };
}

/** Grundeinstellung plus alle zutreffenden Regeln */
export function policyWithRules(base: AiPolicy, rules: Rule[], metrics: Record<RuleMetric, number>): AiPolicy {
  const p: Record<string, unknown> = { ...base };
  for (const r of rules) {
    const c = parseRule(r.wenn);
    if (!holds(metrics[c.metric], c.op, c.value)) continue;
    for (const [k, v] of Object.entries(r.dann)) { if (v === null) delete p[k]; else p[k] = v; }
  }
  return p as AiPolicy;
}

const MIN: Required<Pick<AiPolicy, 'youth' | 'venue' | 'office' | 'staff'>> = { youth: 'min', venue: 'none', office: 'min', staff: 'min' };
const without = (k: keyof typeof MIN): AiPolicy => { const p: AiPolicy = { ...MIN }; delete p[k]; return p; };

/** Fertige Strategien; eigene als JSON, z. B. '{"name":"sparfuchs","office":"min","salary":0.9}' */
export const STRATEGIES: Record<string, Strategy> = {
  'nur-gehaelter': { text: 'nichts investieren: Nachwuchs, Halle, Geschäftsstelle und Personal auf dem Minimum, alles Geld in Gehälter', policy: { ...MIN } },
  standard: { text: 'wie nur-gehaelter, aber die Akademie genau auf dem Mindeststandard der Liga (K-18; nur-gehaelter liegt darunter)', policy: { ...MIN, youth: 'standard' } },
  'plus-nachwuchs': { text: 'wie nur-gehaelter, aber Nachwuchs wie die KI', policy: without('youth') },
  'plus-stadion': { text: 'wie nur-gehaelter, aber Hallenausbau wie die KI', policy: without('venue') },
  'plus-geschaeftsstelle': { text: 'wie nur-gehaelter, aber Geschäftsstelle wie die KI', policy: without('office') },
  'plus-personal': { text: 'wie nur-gehaelter, aber Personal wie die KI', policy: without('staff') },
  kontrolle: { text: 'alles wie die KI', policy: {} },
  // die drei Strategien des früheren Langzeit-Tests (Stufe 2)
  sparfuchs: { text: 'Gehaltsrahmen × 0,7, sonst wie die KI', policy: { salary: 0.7 } },
  'all-in': { text: 'Gehaltsrahmen × 1,3, sonst wie die KI', policy: { salary: 1.3 } },
  // T-14 Schicht 6 (E9): der ganze Überschuss in einen Topf, sonst wie die KI
  'alles-kader': { text: 'Überschuss ganz in den Kader, kein Hallenausbau, sonst wie die KI', policy: { surplus: 'squad', venue: 'none' } },
  'alles-halle': { text: 'Überschuss ganz in Halle und Geschäftsstelle, sonst wie die KI', policy: { surplus: 'invest' } },
  'nachwuchs-hoch': { text: 'Überschuss ganz in den Nachwuchs, Ausbau ohne Obergrenze, sonst wie die KI', policy: { youth: 'high', surplus: 'youth' } },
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
  fill: { label: 'Auslastung %', digits: 1, better: 1 },
  budget: { label: 'Etat (Tsd.)', digits: 0, better: 1 },
  // wirkt die Strategie überhaupt? Plätze der Halle und Ausgaben für den Nachwuchs
  seats: { label: 'Plätze der Halle', digits: 0, better: 1 },
  youth: { label: 'Nachwuchskosten (Tsd.)', digits: 0, better: 1 },
} as const;
export type SeriesKey = keyof typeof SERIES;
export type Point = Record<SeriesKey, number> & { level: number; out: boolean };

export interface StrategyJob {
  kind: 'strategie'; seed: number; seasons: number; name: string; policy: AiPolicy; wealth: Wealth; cal: Calibration | null; params: Overrides;
  /** Stufe 2: Regeln, die die Strategie nach jeder Saison anpassen */
  rules?: Rule[];
  /**
   * Vorgegebener sportlicher Erfolg (Vereins-Rechner, Mehrjahreslauf): Der Verein gewinnt im Mittel diesen Anteil seiner Spiele,
   * unabhängig vom Kader (nur mit gewürfelten Ergebnissen). So lässt sich ablesen, wohin Fanbasis, Konto und Etat bei festem Tabellenplatz laufen.
   */
  winShare?: number;
}

/** Siegquote für einen Tabellenplatz: Erster 72 %, Letzter 28 %, dazwischen gleichmäßig */
export const winShareOfPlace = (place: number, teams = 14) => 0.72 - 0.44 * (Math.min(teams, Math.max(1, place)) - 1) / Math.max(1, teams - 1);

/** Spielfunktion mit vorgegebener Siegquote für die gewählten Vereine; alle anderen Spiele wie `quickPlayer` */
export function forcedPlayer(cal: Calibration, clubIds: Set<string>, winShare: number): MatchPlayer {
  const normal = quickPlayer(cal);
  return (input, ctx) => {
    const home = clubIds.has(ctx.fixture.home), away = clubIds.has(ctx.fixture.away);
    if (home === away) return normal(input, ctx);
    const res = quickResult(input, levelOfClub(ctx.world, ctx.fixture.home), cal);
    const want = new Rng(`platz:${input.seed}`).next() < winShare;
    const won = (res.score[0] > res.score[1]) === home;
    if (want === won) return res;
    // Ergebnis spiegeln (die Spielerstatistik bleibt, wie sie ist – für Kasse, Fans und Tabelle zählen Sieger und Ergebnis)
    return { ...res, score: [res.score[1], res.score[0]], periodScores: res.periodScores.map((p) => [p[1], p[0]] as [number, number]) };
  };
}
export interface StrategyResult { configHash: string; seconds: number; name: string; seed: number; wealth: Wealth; clubs: { id: string; name: string; level: number; series: Point[] }[] }

export function runStrategyJob(job: StrategyJob, onSeason?: (done: number, seconds: number) => void): StrategyResult {
  const t0 = Date.now();
  applyOverrides(job.params);
  const hash = configHash();
  let picked: ReturnType<typeof pickClubs> = [];
  if (job.winShare !== undefined && !job.cal) throw new Error('Vorgegebener Tabellenplatz geht nur mit gewürfelten Ergebnissen (--spiele wuerfel)');
  for (const r of job.rules ?? []) parseRule(r.wenn);
  let forced: MatchPlayer | null = null, seasonIndex = 0;
  const base = job.cal ? quickPlayer(job.cal) : null;
  const engine = !job.cal;
  const player: MatchPlayer = (input, ctx) => (forced ?? base!)(input, ctx);
  const run = LAB.simulateLab(job.seed, job.seasons, (_r, done, seconds) => onSeason?.(done, seconds), {
    play: engine ? undefined : player,
    setup: (w) => {
      picked = pickClubs(w, job.wealth);
      if (job.winShare !== undefined) forced = forcedPlayer(job.cal!, new Set(picked.map((c) => c.id)), job.winShare);
      return LAB.applyPolicies(w, Object.fromEntries(picked.map((c) => [c.id, job.policy])));
    },
    // Stufe 2: Regeln nach jeder Saison prüfen, Strategie für den Sommer und die nächste Saison setzen
    beforeSummer: !job.rules?.length ? undefined : (w) => {
      seasonIndex++;
      let x = w;
      for (const c of picked) {
        if (!x.clubs.some((k) => k.id === c.id && k.controller.type === 'ai')) continue;
        const policy = policyWithRules(job.policy, job.rules!, ruleMetrics(x, c.id, seasonIndex));
        x = updateClub(x, c.id, (k) => ({ ...k, controller: { ...k.controller, policy } }));
      }
      return x;
    },
  });
  const clubs = seriesOf((run as unknown as { data: LabSeason[] }).data, picked);
  return { configHash: hash, seconds: Math.round((Date.now() - t0) / 100) / 10, name: job.name, seed: job.seed, wealth: job.wealth, clubs };
}

type ClubRow = { id: string; lv: number; rank: number; ppg: number; balance: number; result: number; income: number; strength: number | null; fans: number; frame: number; fill: number | null; budget: number; venue: { seats: number }; biz: { items: { youth: number } } };
type LabSeason = { leagues: { lv: number; teams: number }[]; clubs: ClubRow[] };

/** Verlauf je Saison der gewählten Vereine aus den Rohdaten eines Welt-Laufs */
function seriesOf(data: LabSeason[], picked: { id: string; name: string; level: number }[]): StrategyResult['clubs'] {
  return picked.map((c) => ({
    ...c,
    series: data.map((s): Point => {
      const all = s.leagues.reduce((t, l) => t + l.teams, 0);
      const row = s.clubs.find((x) => x.id === c.id);
      // nicht mehr in den drei Ligen (Zwangsabstieg in die Regionalliga): letzter Platz, übrige Werte fehlen
      if (!row) return { ...(Object.fromEntries(Object.keys(SERIES).map((k) => [k, NaN])) as Record<SeriesKey, number>), level: 4, out: true, place: all + 1 };
      const above = s.leagues.filter((l) => l.lv < row.lv).reduce((t, l) => t + l.teams, 0);
      return {
        level: row.lv, out: false, place: above + row.rank, ppg: row.ppg, strength: row.strength ?? NaN, margin: row.income > 0 ? (100 * row.result) / row.income : NaN,
        balance: row.balance / 1000, income: row.income / 1000, frame: row.frame / 1000, fans: row.fans, fill: row.fill === null ? NaN : 100 * row.fill, budget: row.budget / 1000,
        seats: row.venue.seats, youth: -row.biz.items.youth / 1000,
      };
    }),
  }));
}

/** Bezug aus einem Welt-Lauf ohne Eingriff: die gewählten Vereine derselben Welt (`kontrolle` rechnet dieselbe Welt, ein eigener Lauf entfällt) */
export const resultFromRun = (run: unknown, like: StrategyResult, name: string): StrategyResult =>
  ({ configHash: like.configHash, seconds: 0, name, seed: like.seed, wealth: like.wealth, clubs: seriesOf((run as { data: LabSeason[] }).data, like.clubs.map(({ id, name: n, level }) => ({ id, name: n, level }))) });

/** Etabliert = nach dem ersten Aufstieg mindestens so viele Saisons nicht wieder abgestiegen */
export const HELD_SEASONS = 4;
export interface Climb {
  level: number; name: string; worlds: number;
  /** Welten mit Aufstieg über die Startliga, davon lang genug beobachtet, davon etabliert */
  up: number; judged: number; held: number;
  /** Anteil der Saisons über bzw. unter der Startliga (%), Unterschied zum Bezug gepaart je Welt */
  above: number; below: number; aboveVs: Paired | null;
  /** Punkte je Spiel gegen den Bezug (%), nur Saisons ab der dritten, in denen beide in derselben Liga spielen */
  points: Paired | null;
  /** Anteil der Saisons mit Konto im Minus (%) */
  minus: number;
}

/** Aufstieg, Etablieren und Punkte je Strategie und Startliga über die ersten `horizon` Saisons; Strategien mit kürzerem Lauf fehlen */
export function climbs(results: StrategyResult[], base: string, horizon: number): Climb[] {
  const names = [...new Set(results.map((r) => r.name))].filter((n) => results.filter((r) => r.name === n).every((r) => r.clubs.every((c) => c.series.length >= horizon)));
  const pc = (x: number, n: number) => (n ? (100 * x) / n : NaN);
  return [1, 2, 3].flatMap((level) => names.flatMap((name): Climb[] => {
    const rows = results.filter((r) => r.name === name).flatMap((r) => {
      const own = r.clubs.find((c) => c.level === level)?.series.slice(0, horizon);
      const ref = results.find((x) => x.name === base && x.seed === r.seed && x.wealth === r.wealth)?.clubs.find((c) => c.level === level)?.series.slice(0, horizon);
      return own ? [{ own, ref }] : [];
    });
    if (!rows.length) return [];
    let up = 0, judged = 0, held = 0;
    for (const { own } of rows) {
      const at = own.findIndex((p) => p.level < level);
      if (at < 0) continue;
      up++;
      const after = own.slice(at, at + HELD_SEASONS), lost = after.some((p) => p.level > own[at].level);
      if (lost || after.length === HELD_SEASONS) { judged++; if (!lost) held++; }
    }
    const share = (pts: Point[] | undefined, f: (p: Point) => boolean) => (pts ? pc(pts.filter(f).length, pts.length) : NaN);
    const points = rows.map(({ own, ref }) => {
      const same = own.flatMap((p, i) => (i >= 2 && ref?.[i] && !p.out && ref[i].level === p.level ? [[p.ppg, ref[i].ppg]] : []));
      const b = mean(same.map((x) => x[1]));
      return same.length ? 100 * (mean(same.map((x) => x[0])) / b - 1) : NaN;
    });
    return [{
      level, name, worlds: rows.length, up, judged, held, above: mean(rows.map((x) => share(x.own, (p) => p.level < level))), below: mean(rows.map((x) => share(x.own, (p) => p.level > level))),
      aboveVs: name === base ? null : paired(rows.map((x) => share(x.ref, (p) => p.level < level)), rows.map((x) => share(x.own, (p) => p.level < level)), 0, 95),
      points: name === base ? null : paired(points.map((p) => (Number.isFinite(p) ? 0 : NaN)), points, 0, 95),
      minus: pc(rows.flatMap((x) => x.own).filter((p) => p.balance < 0).length, rows.flatMap((x) => x.own).filter((p) => !p.out).length),
    }];
  }));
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
        let first: number | null = null, end = seasons - 1;
        // kürzerer Lauf als der Bezug: nur die gerechneten Saisons
        while (end >= 0 && !Number.isFinite(d[end])) end--;
        for (let i = end; i >= 0 && d[i] > 0; i--) first = i + 1;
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
