/**
 * Knappheitsmarkt (Konzept Matthias 30.11.2026): In der Spitze bestimmen Angebot und Nachfrage den Preis.
 * Je Zelle (Stärkeband × Positionsgruppe × Deutsch/Import) ein Zuschlag oder Abschlag auf die Gehaltsforderung,
 * einmal je Transferfenster berechnet. Keine Anzeige in der Oberfläche – nur Nachrichten.
 * Stellschrauben: config/market.ts SCARCITY. Der Zuschlag wirkt in marketSalary (valuation.ts, scarcityOf).
 */
import type { News, Player, World } from '@ehm/schema';
import { SCARCITY as SC } from '../config/market.ts';
import { compOf, rulesOfFor } from '../leagues.ts';
import { overall, toDisplay } from '../ratings.ts';
import { payrollFor } from '../restructuring.ts';
import { humanClubIds } from '../managers.ts';
import { addNews, myNews } from '../news.ts';
import { group, isImportDE } from './labels.ts';
import { marketSalary, scarcityBand, scarcityKey } from './valuation.ts';
import { contractedTo } from '../update.ts';

export { SC as SCARCITY };
type Band = keyof typeof SC.BANDS;
type Group = 'F' | 'D' | 'G';
const BANDS: Band[] = ['top', 'elite'];
const GROUPS: Group[] = ['F', 'D', 'G'];

/** Aktuelles Transferfenster: Kaderplanung für die nächste Saison (ab November) oder laufende Saison */
export function scarcityWindowOf(world: World): { id: string; forSeason: number } {
  const planning = world.date >= `${world.season}-${String(SC.PLANNING_MONTH).padStart(2, '0')}-01`;
  return planning ? { id: `${world.season}-planung`, forSeason: world.season + 1 } : { id: `${world.season}-saison`, forSeason: world.season };
}

/** Steht der Spieler im Fenster zur Verfügung? (vereinslos oder Vertrag läuft vor `forSeason` aus, ohne Anschlussvertrag) */
const onMarket = (p: Player, forSeason: number) => !p.youth && !p.nextContract && (!p.contract || p.contract.untilSeason < forSeason);

/** Vertrag eines Spielers bei `clubId` für die Saison `season` */
const signedFor = (p: Player, clubId: string, season: number) =>
  (p.nextContract?.clubId === clubId && (p.nextContract.fromSeason ?? season) <= season) || (contractedTo(p, clubId) && p.contract.untilSeason >= season);

/** Angebot, Nachfrage und Faktor je Zelle für das Fenster (rein) */
export function scarcityTable(world: World, forSeason: number): Record<string, { supply: number; demand: number; factor: number }> {
  // Bezahlbarkeit ohne bestehenden Zuschlag messen (sonst schaukelt sich der Preis auf)
  const base: World = { ...world, market: { ...world.market, scarcity: {} } };
  const cell = (p: Player) => { const b = scarcityBand(p); return b ? scarcityKey(b, group(p.position) as Group, isImportDE(p)) : null; };
  const supply: Record<string, number> = {};
  const salaries: Record<string, number[]> = {};
  for (const p of world.players) {
    const k = cell(p);
    if (!k) continue;
    (salaries[k] ??= []).push(marketSalary(base, p));
    if (onMarket(p, forSeason)) supply[k] = (supply[k] ?? 0) + 1;
  }
  // übliches Gehalt je Zelle: Median aller Spieler der Zelle
  const typical: Record<string, number> = {};
  for (const [k, list] of Object.entries(salaries)) { const s = [...list].sort((a, b) => a - b); typical[k] = s[Math.floor(s.length / 2)]; }

  const demand: Record<string, number> = {};
  for (const club of world.clubs.filter((c) => c.matchplan && compOf(world, c.id))) {
    const roster = world.players.filter((p) => signedFor(p, club.id, forSeason));
    const free = club.finances.salaryBudget - payrollFor(world, club.id, forSeason);
    const importsFree = roster.filter(isImportDE).length < rulesOfFor(world, club.id, forSeason).importSlotsRoster;
    for (const b of BANDS) for (const g of GROUPS) {
      const have = roster.filter((p) => group(p.position) === g && toDisplay(overall(p)) >= SC.BANDS[b]).length;
      if (have >= SC.WANT[b][g]) continue;
      for (const imp of [false, true]) {
        if (imp && !importsFree) continue;
        const k = scarcityKey(b, g, imp);
        if (typical[k] && free >= typical[k] * SC.AFFORD) demand[k] = (demand[k] ?? 0) + 1;
      }
    }
  }
  const out: Record<string, { supply: number; demand: number; factor: number }> = {};
  for (const b of BANDS) for (const g of GROUPS) for (const imp of [false, true]) {
    const k = scarcityKey(b, g, imp);
    const s = supply[k] ?? 0, d = demand[k] ?? 0;
    const raw = SC.SENS * ((d + 1) / (s + 1) - 1);
    out[k] = { supply: s, demand: d, factor: Math.round(Math.max(SC.MIN, Math.min(SC.MAX, raw)) * 100) / 100 };
  }
  return out;
}

const GROUP_LABEL: Record<Group, string> = { F: 'Stürmer', D: 'Verteidiger', G: 'Torhüter' };
const BAND_LABEL: Record<Band, string> = { top: 'Spitzen', elite: 'Top' };

/** Zeitungszeile zu einer Zelle (nur für deutliche Ausschläge) */
export function scarcityHeadline(key: string, factor: number): string {
  const [b, g, origin] = key.split(':') as [Band, Group, 'de' | 'imp'];
  const who = `${origin === 'de' ? 'deutsche' : 'ausländische'} ${BAND_LABEL[b]}-${GROUP_LABEL[g]}`;
  const pct = `${Math.round(Math.abs(factor) * 100)} %`;
  if (factor >= 0.4) return `${origin === 'de' ? 'Deutscher' : 'Ausländischer'} Markt für ${b === 'elite' ? 'Top-' : ''}${GROUP_LABEL[g]} leer gefegt – Berater verlangen rund ${pct} mehr Gehalt.`;
  if (factor > 0) return `Gefragt wie lange nicht: ${who} werden knapp, die Gehaltsforderungen steigen um etwa ${pct}.`;
  return `Überangebot: Viele ${who} suchen einen Verein – die Forderungen sinken um etwa ${pct}.`;
}

/** Neues Transferfenster? Dann Knappheit neu berechnen und deutliche Ausschläge als Nachricht melden. */
export function scarcityUpdate(world: World): World {
  const win = scarcityWindowOf(world);
  if (world.market.scarcityWindow === win.id) return world;
  const table = scarcityTable(world, win.forSeason);
  const scarcity: Record<string, number> = {};
  for (const [k, v] of Object.entries(table)) if (v.factor !== 0) scarcity[k] = v.factor;
  let w: World = { ...world, market: { ...world.market, scarcity, scarcityWindow: win.id } };
  if (humanClubIds(w).size) {
    const news: News[] = Object.entries(scarcity)
      .filter(([, f]) => f >= SC.NEWS_FROM || f <= SC.NEWS_DROP_FROM)
      .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
      .slice(0, SC.NEWS_MAX)
      .map(([k, f]) => myNews(w.date, scarcityHeadline(k, f), 'market.scarcity'));
    w = addNews(w, news);
  }
  return w;
}
