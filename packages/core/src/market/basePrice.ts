/**
 * Basispreis und Marktabgang (K-22 Schritt 1, Leitfaden `docs/ki-ueberarbeitung-leitfaden.md`).
 *  - Der Basispreis je Segment ist die Forderung des Spielers. Er folgt über 12 Monate langsam den echten Abschlüssen (L5).
 *  - Wer ohne Angebot geht, zählt mit seiner letzten Forderung – sonst zählten nur die Erfolgreichen und der Preis stiege immer.
 *  - Wer auch zur niedrigsten Forderung keinen Verein findet, beendet die Karriere oder geht ins Ausland (L3, L4).
 *  - Zurück kommt nur, wer hier wieder mindestens seinen Basispreis bekäme (S1.6).
 * Stellschrauben: config/k22.ts BASE_PRICE.
 */
import type { Player, World } from '@ehm/schema';
import { BASE_PRICE as BP } from '../config/k22.ts';
import { SALARY, SALARY_MARKET as SM } from '../config/market.ts';
import { endsWithSeason, hash01, leavesAfter, marketAge, overall, settledNext } from '../base/index.ts';
import { developMonths, developSummer } from '../training/index.ts';
import { BANDS, FAMILIES, familyOf, priceAt, priceQ, segKey } from './segments.ts';
import { dealRecord } from './stats.ts';

type Deal = World['market']['recentDeals'][number];

/** Kleinster Basispreis: am Boden der Forderung bleibt genau das Mindestgehalt (L6) */
export const minBasePrice = () => SALARY.MIN / BP.FLOOR;

/** Steigende Preisleiter: Wo ein Stärkerer billiger wäre, bekommen die Nachbarn ihren gemeinsamen Mittelwert */
export function pooled(values: number[]): number[] {
  const blocks: { sum: number; n: number }[] = [];
  for (const v of values) {
    blocks.push({ sum: v, n: 1 });
    while (blocks.length > 1) {
      const b = blocks[blocks.length - 1], a = blocks[blocks.length - 2];
      if (a.sum / a.n <= b.sum / b.n) break;
      blocks.splice(-2, 2, { sum: a.sum + b.sum, n: a.n + b.n });
    }
  }
  return blocks.flatMap((b) => Array<number>(b.n).fill(b.sum / b.n));
}

/** Basispreise nach einem Monat Anpassung an die Abschlüsse der letzten 12 Monate (rein) */
export function adaptBasePrices(world: World): Record<string, number> {
  const prices = { ...world.market.salaryPrices };
  const month = 1 - Math.pow(1 - BP.YEAR_SHARE, 1 / 12);
  const byFam = new Map<string, Deal[]>();
  for (const d of world.market.recentDeals ?? []) if (d.f && d.v !== undefined) { const l = byFam.get(d.f); if (l) l.push(d); else byFam.set(d.f, [d]); }
  for (const fam of FAMILIES) {
    const deals = byFam.get(fam) ?? [];
    const next = BANDS.map((b) => {
      const mid = b + SM.BAND / 2, cur = prices[segKey(b, fam)];
      let near: Deal[] = [];
      for (let w = SM.BAND / 2; w <= BP.WIDEN_MAX + 1e-9; w += SM.BAND / 2) {
        near = deals.filter((d) => Math.abs(d.q - mid) <= w + 1e-9);
        if (near.length >= BP.FULL_DEALS) break;
      }
      if (!near.length) return cur;
      const dev = near.reduce((t, d) => t + d.v! / Math.max(1, priceAt(world.market.salaryPrices, d.q, fam)!) - 1, 0) / near.length;
      return cur * (1 + month * dev * Math.min(1, near.length / BP.FULL_DEALS));
    });
    pooled(next).forEach((v, i) => { prices[segKey(BANDS[i], fam)] = Math.round(Math.max(minBasePrice(), v)); });
  }
  return prices;
}

/**
 * Wie gut wird für Spieler dieser Stärke gezahlt? Mittlere Abweichung der Ergebnisse vom heutigen Basispreis (−0,25 = keiner findet etwas,
 * 0 = Basispreis); ohne vergleichbare Fälle 0. `fam` = nur diese Familie bzw. alle, für die es zutrifft.
 */
export function dealSignal(world: World, q: number, fam?: string | ((f: string) => boolean)): number {
  const fits = (f: string) => (!fam ? true : typeof fam === 'string' ? f === fam : fam(f));
  const near = (world.market.recentDeals ?? []).filter((d) => d.f && d.v !== undefined && fits(d.f) && Math.abs(d.q - q) <= BP.SIGNAL_WIDTH + 1e-9);
  return near.length ? near.reduce((t, d) => t + d.v! / Math.max(1, priceAt(world.market.salaryPrices, d.q, d.f!)!) - 1, 0) / near.length : 0;
}

/** Senkt der Spieler ohne Angebot seine Forderung? Vereinslose immer, mit auslaufendem Vertrag ab EXPIRING_FROM_MONTH */
export function lowersAsking(world: World, p: Player): boolean {
  if (settledNext(world, p) || p.youth || p.tryout) return false;
  if (!p.contract) return true;
  if (leavesAfter(world, p)) return false;
  const m = Number(world.date.slice(5, 7));
  return endsWithSeason(world, p) && m >= BP.EXPIRING_FROM_MONTH && m < 8;
}

/**
 * Behält der Spieler seine gesenkte Forderung? Der Monatsschritt am 1. August läuft vor dem Saisonwechsel, der alte Vertrag gilt da noch: Wer keinen neuen
 * hat, ist gleich danach vereinslos und verlangt nicht plötzlich wieder den vollen Preis.
 */
export function keepsAsking(world: World, p: Player): boolean {
  return !p.nextContract && !p.youth && !p.tryout && !!p.contract && endsWithSeason(world, p) && world.date >= `${world.season + 1}-08-01`;
}

/** Verlässt ein Vereinsloser am Boden seiner Forderung jetzt den Markt? Von August bis zu seinem gezogenen Monat wartet er noch; wer erst für die neue Saison kam, bis dahin sowieso */
export function leavesNow(world: World, p: Player): boolean {
  if ((p.arrival?.season ?? 0) > world.season) return false;
  const m = Number(world.date.slice(5, 7)), since = (x: number) => (x + 4) % 12; // Monate seit August
  const own = BP.LEAVE_MONTHS[Math.floor(hash01(`abgang:${p.id}:${world.season}`) * BP.LEAVE_MONTHS.length)];
  return since(m) >= since(own);
}

/** Spieler gehen: Ergebnis der Verhandlung festhalten, Jüngere ins Ausland, Ältere hören auf */
export function leaveMarket(world: World, gone: Player[], askOf: (p: Player) => number): Pick<World, 'abroad'> & { deals: Deal[] } {
  const deals = gone.map((p) => dealRecord(world, p, askOf(p), true));
  const young = gone.filter((p) => marketAge(p.birthDate, world.date) < BP.RETIRE_AGE);
  return {
    deals,
    abroad: [...(world.abroad ?? []), ...young.map((p) => ({ player: { ...p, injury: null }, since: world.date, years: 1 + Math.floor(hash01(`ausland:${p.id}:${world.season}`) * BP.ABROAD_MAX_YEARS) }))],
  };
}

/**
 * Ein Jahr im Ausland (Saisonwechsel, `year` = Startjahr der neuen Saison): normale Entwicklung wie ein Vereinsloser; zurück kommt, wessen Zeit um ist
 * und für wen hier mindestens der Basispreis gezahlt wird. Wer nach ABROAD_MAX_YEARS nicht zurück ist oder das Rückkehralter überschreitet, bleibt weg.
 */
export function abroadYear(world: World, year: number): { back: Player[]; abroad: World['abroad'] } {
  const list = world.abroad ?? [];
  if (!list.length) return { back: [], abroad: [] };
  const from = `${year - 1}-08-01`;
  const develop = (xs: typeof list, start: string): Player[] => {
    const w0: World = { ...world, players: xs.map((x) => x.player) };
    return developSummer(developMonths(w0, start, `${year}-05-01`), year).world.players;
  };
  // gleiches Startdatum gemeinsam rechnen; wer im Lauf der Saison ging, hat die Monate davor schon in der Welt entwickelt
  const starts = [...new Set(list.map((x) => (x.since > from ? x.since : from)))];
  const grown = new Map<string, Player>();
  for (const s of starts) for (const p of develop(list.filter((x) => (x.since > from ? x.since : from) === s), s)) grown.set(p.id, p);
  const back: Player[] = [], abroad: World['abroad'] = [];
  for (const x of list) {
    const p = grown.get(x.player.id)!;
    const away = year - Number(x.since.slice(0, 4)) + (Number(x.since.slice(5, 7)) >= 8 ? 0 : 1);
    if (marketAge(p.birthDate, `${year}-08-01`) >= BP.RETIRE_AGE) continue;
    if (away >= x.years && dealSignal(world, priceQ(overall(p)), familyOf({ date: `${year}-08-01` }, p)) >= 0) back.push(p);
    else if (away < BP.ABROAD_MAX_YEARS) abroad.push({ ...x, player: p });
  }
  return { back, abroad };
}
