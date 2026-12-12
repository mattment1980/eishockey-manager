/**
 * Magazin „Eiszeit“: Auswahl der Textbausteine mit Bedingungen, Platzhaltern und Sperre gegen Wiederholung.
 */
import type { MagBlock, MagCond } from '../../content/magazine/format.ts';
import { hash01 } from '../../base/index.ts';

export type MagazineVars = Record<string, string | number | undefined | null>;
export type Ctx = Record<string, number | boolean | string | undefined | null>;

const PH = /\{(\w+)\}/g;

/** Platzhalter eines Textes */
export const placeholders = (text: string) => [...text.matchAll(PH)].map((m) => m[1]);

/** Trifft die Bedingung auf den Kontext zu? */
export function condOk(c: MagCond | undefined, ctx: Ctx): boolean {
  if (!c) return true;
  for (const [k, want] of Object.entries(c)) {
    const v = ctx[k];
    if (typeof want === 'boolean') { if (!!v !== want) return false; }
    else if (typeof want === 'number') { if (typeof v !== 'number' || v < want) return false; }
    else if (Array.isArray(want) && want.length === 2 && typeof want[0] === 'number' && typeof want[1] === 'number' && typeof v === 'number' && !want.some((x) => typeof x === 'string')) {
      // [von, bis] – bei Zahlenlisten mit genau zwei Einträgen als Bereich gelesen
      if (v < (want[0] as number) || v > (want[1] as number)) return false;
    } else if (Array.isArray(want)) { if (!(want as (string | number)[]).includes(v as string | number)) return false; }
  }
  return true;
}

/** Einzahl nach „1“: „1 Siege“ → „1 Sieg“ (Bausteine sind in der Mehrzahl geschrieben) */
const SINGULAR: Record<string, string> = {
  Siege: 'Sieg', Niederlagen: 'Niederlage', Pleiten: 'Pleite', Tore: 'Tor', Gegentore: 'Gegentor', Vorlagen: 'Vorlage', Assists: 'Assist',
  Punkte: 'Punkt', Punkten: 'Punkt', Spiele: 'Spiel', Spielen: 'Spiel', Plätze: 'Platz', Ränge: 'Rang', Einsätzen: 'Einsatz', Einsätze: 'Einsatz', Zählern: 'Zähler',
};
const ONE = new RegExp(`(^|[^\\d,.+-])1 (${Object.keys(SINGULAR).join('|')})\\b`, 'g');
export const singular = (text: string) => text.replace(ONE, (_, pre, w) => `${pre}1 ${SINGULAR[w]}`);

/** Text mit Platzhaltern füllen (fehlende bleiben stehen – der Test fängt sie) */
export const fillMagazine = (text: string, vars: MagazineVars) => singular(text.replace(PH, (m, k) => (vars[k] == null || vars[k] === '' ? m : String(vars[k]))));

/**
 * Schreiber einer Ausgabe: wählt je Platz einen passenden Baustein, meidet kürzlich benutzte (recent, älteste zuerst)
 * und innerhalb der Ausgabe bereits benutzte. Deterministisch über den Startwert.
 */
export class Writer {
  readonly picked: string[] = [];
  private bySlot = new Map<string, MagBlock[]>();
  private age = new Map<string, number>();
  constructor(blocks: MagBlock[], recent: string[], private seed: string) {
    for (const b of blocks) {
      const list = this.bySlot.get(b.slot) ?? [];
      list.push(b);
      this.bySlot.set(b.slot, list);
    }
    recent.forEach((id, i) => this.age.set(id, i + 1));
  }

  has(slot: string) { return this.bySlot.has(slot); }

  /** Text für einen Platz oder null, wenn kein Baustein passt */
  pick(slot: string, vars: MagazineVars, ctx: Ctx = {}): string | null {
    const all = (this.bySlot.get(slot) ?? []).filter((b) => condOk(b.if, ctx) && placeholders(b.text).every((k) => vars[k] != null && vars[k] !== ''));
    if (!all.length) return null;
    const fresh = all.filter((b) => !this.age.has(b.id) && !this.picked.includes(b.id));
    let b: MagBlock;
    if (fresh.length) {
      // gezieltere Bausteine (mit Bedingung) etwas bevorzugen
      const weighted = fresh.flatMap((x) => (x.if ? [x, x] : [x]));
      b = weighted[Math.floor(hash01(`${this.seed}|${slot}|${this.picked.length}`) * weighted.length) % weighted.length];
    } else {
      // alle gesperrt: der am längsten nicht benutzte
      b = [...all].filter((x) => !this.picked.includes(x.id)).sort((x, y) => (this.age.get(x.id) ?? 0) - (this.age.get(y.id) ?? 0))[0] ?? all[0];
    }
    this.picked.push(b.id);
    return fillMagazine(b.text, vars);
  }

  /** Mehrere Plätze nacheinander zu einem Absatz verbinden (leere Plätze fallen weg) */
  para(slots: (string | null | undefined)[], vars: MagazineVars, ctx: Ctx = {}): string {
    return slots.filter((s): s is string => !!s).map((s) => this.pick(s, vars, ctx)).filter(Boolean).join(' ');
  }
}

/** Zahlen deutsch: 3.5 → „3,5“ */
export const de = (v: number, digits = 1) => v.toFixed(digits).replace('.', ',');
