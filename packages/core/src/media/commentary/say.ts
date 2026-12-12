/**
 * Kommentator: wählt zu einem Schlüssel aus dem Katalog einen passenden Satz.
 *
 * - Bedingungen: `if` = alle Kennzeichen müssen zutreffen, `not` = keines darf zutreffen.
 * - Auswahl nach Gewicht: Sätze mit Bedingungen wiegen standardmäßig doppelt, wichtige Lagen (Hattrick,
 *   Siegtor …) bekommen im Katalog ein höheres Gewicht. So passt der Satz zur Lage, ohne dass jede Lage gleich klingt.
 * - Wiederholungssperre: die letzten Sätze eines Schlüssels sind gesperrt, `once`-Sätze gibt es nur einmal je Spiel.
 * - Fester Zufall aus dem Startwert: gleiches Spiel = gleicher Kommentar. Keine Wirkung auf das Spiel.
 */
import { Rng } from '../../base/index.ts';
import { CATALOG, type Line } from './catalog.ts';

export type Tags = ReadonlySet<string>;
export type LineVars = Record<string, string | number | undefined>;

interface Entry { t: string; if: string[]; not: string[]; w: number; once: boolean }

const norm = (l: Line): Entry => (typeof l === 'string'
  ? { t: l, if: [], not: [], w: 1, once: false }
  : { t: l.t, if: l.if ?? [], not: l.not ?? [], w: l.w ?? (l.if?.length ? 2 : 1), once: !!l.once });

const CACHE = new Map<string, Entry[]>();
function entries(key: string): Entry[] {
  let e = CACHE.get(key);
  if (!e) { e = (CATALOG[key] ?? []).map(norm); CACHE.set(key, e); }
  return e;
}

/** So viele zuletzt benutzte Sätze je Schlüssel sind gesperrt (höchstens Anzahl − 1) */
const LOCK = 5;

export class Commentator {
  private rng: Rng;
  private recent = new Map<string, string[]>();
  private used = new Set<string>();

  constructor(seed: string) { this.rng = new Rng(`kommentar:${seed}`); }

  /** Zufallszahl 0–1 aus dem Kommentar-Zufall (für Entscheidungen, ob etwas gesagt wird) */
  chance(p: number): boolean { return this.rng.next() < p; }

  /** Satz zu `key` oder `null`, wenn nichts passt */
  try(key: string, tags: Tags, vars: LineVars): string | null {
    const all = entries(key).filter((e) => e.if.every((x) => tags.has(x)) && !e.not.some((x) => tags.has(x)) && !(e.once && this.used.has(e.t)));
    if (!all.length) return null;
    const recent = this.recent.get(key) ?? [];
    const lock = Math.min(LOCK, all.length - 1);
    const open = all.filter((e) => !recent.slice(-lock).includes(e.t));
    const pool = open.length ? open : all;
    const cand = pool;
    const sum = cand.reduce((s, e) => s + e.w, 0);
    let r = this.rng.next() * sum;
    const pick = cand.find((e) => (r -= e.w) <= 0) ?? cand[cand.length - 1];
    recent.push(pick.t);
    if (recent.length > 12) recent.shift();
    this.recent.set(key, recent);
    if (pick.once) this.used.add(pick.t);
    return fillLine(pick.t, vars);
  }

  say(key: string, tags: Tags, vars: LineVars): string {
    return this.try(key, tags, vars) ?? '';
  }
}

/** Platzhalter `{X}` ersetzen; `{^X}` setzt den ersten Buchstaben groß (Satzanfang) */
export function fillLine(text: string, v: LineVars): string {
  const out = text.replace(/\{(\^?)(\w+)\}/g, (_, up: string, k: string) => {
    const s = String(v[k] ?? '');
    return up ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  });
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/** Ordnungszahl als Wort (für „das dritte Tor“) */
export function ordinal(n: number): string {
  return ['nullte', 'erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte', 'achte', 'neunte', 'zehnte'][n] ?? `${n}.`;
}
