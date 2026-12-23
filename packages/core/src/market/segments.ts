/**
 * Gehaltsmarkt (P-08): Segmente und Preisabfrage (Blattdatei – ohne Bewertung und KI, damit valuation.ts sie nutzen kann).
 * Segment = Stärkeband (Anzeige, 0,5er Schritte) × Positionsgruppe × Inland/Ausland × Altersgruppe.
 */
import { marketAge } from '../base/index.ts';
import { YOUNG } from '../config/young.ts';
import type { Player, World } from '@ehm/schema';
import { SALARY_MARKET as SM } from '../config/market.ts';
import { k22Prices, overall, toDisplay, toDisplay1 } from '../base/index.ts';
import { group, isImportDE } from '../base/index.ts';

export type AgeGroup = 'j' | 'b' | 'a';
export type SegGroup = 'F' | 'D' | 'G';
export const AGE_GROUPS: AgeGroup[] = ['j', 'b', 'a'];
export const POS_GROUPS: SegGroup[] = ['F', 'D', 'G'];

export const ageGroupOf = (age: number): AgeGroup => (age <= YOUNG.AGE_U23 ? 'j' : age <= SM.PRIME_MAX ? 'b' : 'a');

/** Untergrenzen aller Stärkebänder */
export const BANDS: number[] = (() => { const out: number[] = []; for (let b = SM.MIN; b <= SM.MAX + 1e-9; b += SM.BAND) out.push(Math.round(b * 10) / 10); return out; })();
export const bandOf = (q: number) => Math.min(SM.MAX, Math.max(SM.MIN, Math.floor((q + 1e-9) / SM.BAND) * SM.BAND));

/** Familie = alles außer der Stärke („gruppe:i|a:alter“) */
export const familyKey = (g: SegGroup, imp: boolean, ag: AgeGroup) => `${g}:${imp ? 'a' : 'i'}:${ag}`;
export const segKey = (band: number, fam: string) => `${band.toFixed(1)}:${fam}`;
export const FAMILIES: string[] = POS_GROUPS.flatMap((g) => [false, true].flatMap((imp) => AGE_GROUPS.map((ag) => familyKey(g, imp, ag))));

export function familyOf(world: Pick<World, 'date'>, p: Player): string {
  return familyKey(group(p.position) as SegGroup, isImportDE(p), ageGroupOf(marketAge(p.birthDate, world.date)));
}
/** Stärke für den Preis (Anzeige): mit einer Nachkommastelle, damit der Preis nicht an ganzen Punkten springt (B-39) */
export const priceQ = (internal: number): number => (k22Prices() ? toDisplay1(internal) : toDisplay(internal));

/** Segment eines Spielers (für Angebote, Abschlüsse und Angebot am Markt) */
export const segmentOf = (world: Pick<World, 'date'>, p: Player) => segKey(bandOf(priceQ(overall(p))), familyOf(world, p));

/**
 * Marktpreis bei Stärke `q` (Anzeige) in einer Familie: lineare Interpolation zwischen den Bandmitten. null, wenn noch keine Preise.
 */
export function priceAt(prices: Record<string, number>, q: number, fam: string): number | null {
  if (!Object.keys(prices).length) return null;
  const half = SM.BAND / 2;
  const x = Math.min(SM.MAX + half, Math.max(SM.MIN + half, q));
  const b0 = bandOf(x - half);
  const b1 = Math.min(SM.MAX, b0 + SM.BAND);
  const p0 = prices[segKey(b0, fam)], p1 = prices[segKey(b1, fam)];
  if (p0 === undefined && p1 === undefined) return null;
  if (p0 === undefined || b1 === b0) return p1 ?? p0;
  if (p1 === undefined) return p0;
  const t = Math.min(1, Math.max(0, (x - (b0 + half)) / SM.BAND));
  return p0 + (p1 - p0) * t;
}

/** Auslandspreis (Außenoption der Ausländer) bei Stärke `q` (Anzeige) */
export function abroadPrice(world: Pick<World, 'market'>, q: number): number {
  const a = world.market.abroadAnchor;
  return a ? a.salary * Math.exp(SM.ABROAD_SLOPE * (q - a.q)) : 0;
}

/** Forderungsfaktor ohne Angebot (1 = voller Marktpreis): Vereinslose, seit K-22 auch Spieler mit auslaufendem Vertrag */
export const askingOf = (world: Pick<World, 'market'>, p: Player) => (p.nextContract || (p.contract && !k22Prices()) ? 1 : world.market.asking?.[p.id] ?? 1);
