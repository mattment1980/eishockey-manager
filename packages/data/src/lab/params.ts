/**
 * Stellschrauben für einen Lauf überschreiben (Parameter-Labor, X-12): Pfad = Objekt.Schlüssel… aus `core/config`
 * oder `data/leagueSystem` (dazu die Vereinsvorlagen der Liga 2), z. B. `PROMOTION.PHASE.0` oder `STRONG_IMPORTS.1.extra`. Nur für Testläufe – im Spiel nie aufrufen.
 *
 * Geprüft wird streng (Simulationsumgebung, Lieferung 1): Der ganze Pfad muss existieren (auch der letzte Teil – ein Tippfehler
 * legt keinen neuen Schlüssel an), und der neue Wert muss dieselbe Form haben wie der alte (Zahl ↔ Zahl, Liste gleicher Länge,
 * Objekt mit denselben Schlüsseln). Objekte und Listen werden **an Ort und Stelle** geändert, nicht ersetzt – so wirkt die
 * Änderung auch dort, wo Code das Objekt schon in der Hand hält.
 */
import { CONFIG } from '@ehm/core';
import * as LEAGUE_SYSTEM from '../leagueSystem.ts';
import { CLUBS_DEL2_MODEL } from '../del2.ts';

const LEAGUES = { ...LEAGUE_SYSTEM, CLUBS_DEL2_MODEL };

export type Params = Record<string, unknown>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Obj = Record<string, any>;
const has = (o: unknown, k: string) => o !== null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);

function locate(path: string): { obj: Obj; key: string } {
  const [root, ...keys] = path.split('.');
  let obj: Obj | undefined = has(CONFIG, root) ? (CONFIG as Obj)[root] : has(LEAGUES, root) ? (LEAGUES as Obj)[root] : undefined;
  if (obj === undefined || obj === null || typeof obj !== 'object' || !keys.length) throw new Error(`Unbekannte Stellschraube ${path}`);
  for (const k of keys.slice(0, -1)) {
    if (!has(obj, k) || obj![k] === null || typeof obj![k] !== 'object') throw new Error(`Unbekannte Stellschraube ${path}`);
    obj = obj![k];
  }
  const key = keys[keys.length - 1];
  if (!has(obj, key)) throw new Error(`Unbekannte Stellschraube ${path} (letzter Teil „${key}“ fehlt)`);
  return { obj: obj!, key };
}

/** Aktuellen Wert einer Stellschraube lesen */
export function readParam(path: string): unknown {
  const { obj, key } = locate(path);
  return obj[key];
}

const clone = <T>(v: T): T => (v !== null && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v);
const kind = (v: unknown) => (Array.isArray(v) ? 'Liste' : v === null ? 'null' : typeof v === 'object' ? 'Objekt' : typeof v);

/** Form des neuen Werts gegen den alten prüfen (wirft mit dem genauen Pfad) */
function checkShape(path: string, old: unknown, value: unknown): void {
  const a = kind(old), b = kind(value);
  if (a !== b) throw new Error(`Stellschraube ${path}: erwartet ${a}, bekommen ${b}`);
  if (a === 'number' && !Number.isFinite(value as number)) throw new Error(`Stellschraube ${path}: keine gültige Zahl`);
  if (a === 'Liste') {
    const o = old as unknown[], v = value as unknown[];
    if (o.length !== v.length) throw new Error(`Stellschraube ${path}: Liste mit ${o.length} Einträgen erwartet, bekommen ${v.length}`);
    o.forEach((x, i) => checkShape(`${path}.${i}`, x, v[i]));
  }
  if (a === 'Objekt') {
    const o = old as Obj, v = value as Obj;
    const ko = Object.keys(o).sort(), kv = Object.keys(v).sort();
    if (ko.join('|') !== kv.join('|')) throw new Error(`Stellschraube ${path}: Schlüssel ${ko.join(', ')} erwartet, bekommen ${kv.join(', ')}`);
    for (const k of ko) checkShape(`${path}.${k}`, o[k], v[k]);
  }
}

/** Wert setzen; Objekte/Listen blattweise an Ort und Stelle */
function assign(obj: Obj, key: string, value: unknown): void {
  const cur = obj[key];
  if (cur !== null && typeof cur === 'object') {
    for (const k of Object.keys(value as Obj)) assign(cur, k, (value as Obj)[k]);
  } else obj[key] = value;
}

/**
 * Stellschrauben setzen; liefert eine Funktion, die die alten Werte wiederherstellt.
 * Erst wird alles geprüft, dann gesetzt – bei einem Fehler bleibt die Konfiguration unverändert.
 */
export function applyParams(params: Params): () => void {
  const todo = Object.entries(params).map(([path, value]) => {
    const { obj, key } = locate(path);
    checkShape(path, obj[key], value);
    return { obj, key, value: clone(value), old: clone(obj[key]) };
  });
  for (const t of todo) assign(t.obj, t.key, t.value);
  return () => { for (const t of [...todo].reverse()) assign(t.obj, t.key, t.old); };
}
