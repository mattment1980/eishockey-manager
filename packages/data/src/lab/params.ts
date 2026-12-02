/**
 * Stellschrauben für einen Lauf überschreiben (Parameter-Labor, X-12): Pfad = Objekt.Schlüssel… aus `core/config`
 * oder `data/leagueSystem`, z. B. `PROMOTION.PHASE.0` oder `STRONG_IMPORTS.1.extra`. Nur für Testläufe – im Spiel nie aufrufen.
 */
import { CONFIG } from '@ehm/core';
import * as LEAGUES from '../leagueSystem.ts';

export type Params = Record<string, unknown>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Obj = Record<string, any>;
function locate(path: string): { obj: Obj; key: string } {
  const [root, ...keys] = path.split('.');
  let obj: Obj | undefined = (CONFIG as Obj)[root] ?? (LEAGUES as Obj)[root];
  if (!obj || !keys.length) throw new Error(`Unbekannte Stellschraube ${path}`);
  for (const k of keys.slice(0, -1)) { obj = obj?.[k]; if (obj === undefined) throw new Error(`Unbekannte Stellschraube ${path}`); }
  return { obj: obj!, key: keys[keys.length - 1] };
}

/** Aktuellen Wert einer Stellschraube lesen */
export function readParam(path: string): unknown {
  const { obj, key } = locate(path);
  return obj[key];
}

const clone = <T>(v: T): T => (v !== null && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v);

/** Stellschrauben setzen; liefert eine Funktion, die die alten Werte wiederherstellt */
export function applyParams(params: Params): () => void {
  const undo: (() => void)[] = [];
  for (const [path, value] of Object.entries(params)) {
    const { obj, key } = locate(path);
    const old = clone(obj[key]);
    obj[key] = clone(value);
    undo.push(() => { obj[key] = old; });
  }
  return () => { for (const u of undo.reverse()) u(); };
}
