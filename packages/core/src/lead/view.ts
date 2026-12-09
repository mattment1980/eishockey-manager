/**
 * P-09 Baustein 7 (K-12 „Oberfläche Wissen“, E17, E49): Was der Manager sieht, wenn eine Größe niemand genau wissen kann.
 * Dieselben Schätzungen wie bei der KI (`knowledge.ts`, Streuung nach zuständigem Staff), dargestellt als Spanne oder in Worten.
 * Exakt bleibt, was aus bekannten Daten gerechnet wird (eigene Verträge, abgeschlossene Sponsoren, feste Kosten).
 * Reine Anzeige: ändert keine Rechnung der Spielwelt (Fingerabdruck bleibt gleich).
 */
import type { Player, World } from '@ehm/schema';
import { P09 } from '../config/p09.ts';
import { hash01 } from '../calendar.ts';
import { estimate, knowledgeSd } from './knowledge.ts';
import { marketSalary } from '../market/valuation.ts';
import { nextPrices } from '../market/pricing.ts';
import type { CalcResult } from '../budget.ts';

/** Halbe Breite einer Spanne aus der Streuung (wie im Schätzfehler: bis 1,7 × Streuung) */
const SPREAD = 1.7;

export interface Range { mid: number; low: number; high: number; sure: boolean }

const range = (mid: number, sd: number): Range => ({ mid, low: mid * (1 - sd * SPREAD), high: mid * (1 + sd * SPREAD), sure: !P09.B5 || sd <= 0.0001 });

/**
 * Gehaltsvorstellung eines Spielers, wie sie der Verein kennt: eigene Spieler genau (Verhandlungen laufen seit Jahren),
 * fremde unscharf nach Scouts und Sportdirektor.
 */
export function perceivedDemand(world: World, clubId: string, p: Player): Range {
  const truth = marketSalary(world, p);
  const own = p.contract?.clubId === clubId || p.youthClub === clubId;
  if (!P09.B5 || own) return { mid: truth, low: truth, high: truth, sure: true };
  const sd = knowledgeSd(world, clubId, 'player');
  return range(estimate(world, clubId, 'player', `forderung:${p.id}`, truth), sd);
}

/**
 * Markttrend in Worten (Sportdirektor): Richtung der Gehälter im nächsten Monat aus dem Druck am Markt. Unscharf – mit schwachem
 * Sportdirektor kann die Einschätzung danebenliegen; ehrlicher Zusatz „vermutlich“ bzw. „schwer zu sagen“.
 */
export function marketTrendWords(world: World, clubId: string): string {
  const cur = world.market.salaryPrices ?? {};
  const next = nextPrices(world);
  const keys = Object.keys(cur).filter((k) => cur[k] > 0 && next[k] > 0);
  if (!keys.length) return 'Zum Gehaltsmarkt gibt es noch keine Einschätzung.';
  const change = keys.reduce((t, k) => t + next[k] / cur[k] - 1, 0) / keys.length;
  const sd = P09.B5 ? knowledgeSd(world, clubId, 'player') : 0;
  const noise = (hash01(`markttrend:${world.seed}:${clubId}:${world.date.slice(0, 7)}`) * 2 - 1) * sd * 0.4;
  const seen = change + noise;
  const verb = seen > 0.015 ? ['steigen', ''] : seen > 0.004 ? ['steigen', 'leicht'] : seen < -0.015 ? ['fallen', ''] : seen < -0.004 ? ['fallen', 'leicht'] : ['bleiben', 'etwa gleich'];
  const rest = [verb[1]].filter(Boolean).join(' ');
  if (sd >= 0.06) return `Schwer zu sagen – die Gehälter am Markt ${verb[0]} vielleicht${rest ? ` ${rest}` : ''}.`;
  return `Die Gehälter am Markt ${verb[0]}${sd >= 0.035 ? ' vermutlich' : ''}${rest ? ` ${rest}` : ''}.`;
}

/**
 * Spanne des Jahresergebnisses einer Saisonkalkulation: unsicher sind Zuschauer (Tickets, Catering; Geschäftsführer) und
 * die Playoffs (zwischen keinem Heimspiel und etwa dem Doppelten der Annahme). Alles andere ist vertraglich bekannt.
 */
export function calcSpread(world: World, clubId: string, calc: CalcResult): Range {
  const l = calc.lines as Record<string, number>;
  const gate = (l.tickets ?? 0) + (l.catering ?? 0);
  const sd = P09.B5 ? knowledgeSd(world, clubId, 'income') : 0.06;
  const result = Object.values(l).reduce((t, v) => t + v, 0);
  const po = Math.max(0, l.playoffs ?? 0);
  return { mid: result, low: result - gate * sd * SPREAD - po, high: result + gate * sd * SPREAD + po, sure: false };
}
