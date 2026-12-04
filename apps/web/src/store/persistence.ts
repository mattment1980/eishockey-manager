import type { World } from '@ehm/schema';
import { WorldSchema } from '@ehm/schema';
import { beginSeason, initScouting, humanClub } from '@ehm/core';
import { generateWorld, migrateWorld, ensureChemistry, isOutdated } from '@ehm/data';
import type { SaveGame } from './types.ts';
import type { MatchResult, CommentaryContext, MatchPreview } from '@ehm/core';

/**
 * Spielstand und Vorlage im Browser: IndexedDB (größer als localStorage, das nur ca. 5 MB fasst –
 * mit mehreren Ligen ist der Spielstand deutlich größer). Alte Stände aus localStorage werden beim ersten Laden übernommen.
 * Nur diese Datei greift auf den Speicher zu (Leitplanke für eine spätere App-Version).
 */
export const KEY = 'ehm.save.v1';
export const TEMPLATE_KEY = 'ehm.template.v1';
const DB_NAME = 'ehm';
const STORE = 'kv';

let dbPromise: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') { reject(new Error('Kein IndexedDB')); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    dbPromise.catch(() => { dbPromise = null; });
  }
  return dbPromise;
}

function idbGet<T>(key: string): Promise<T | undefined> {
  return db().then((d) => new Promise<T | undefined>((resolve, reject) => {
    const r = d.transaction(STORE, 'readonly').objectStore(STORE).get(key);
    r.onsuccess = () => resolve(r.result as T | undefined);
    r.onerror = () => reject(r.error);
  }));
}

function idbSet(key: string, value: unknown): Promise<void> {
  return db().then((d) => new Promise<void>((resolve, reject) => {
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  }));
}

/**
 * Alter Stand aus localStorage übernehmen. Er bleibt dort bewusst liegen: So kann eine ältere Version
 * des Spiels (Haltepunkt V0.99) ihren letzten Stand weiter öffnen.
 */
function legacy(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function withCompetition(world: World): World {
  if (world.competitions.length) return world;
  return beginSeason(world, world.seed);
}

export function withScouting(world: World, clubId: string | null): World {
  if (!clubId || world.scouting[clubId]) return world;
  return initScouting(world, clubId);
}

/** Verein des Managers aus der Welt (für importierte Spielstände) */
export const humanClubId = (world: World) => humanClub(world)?.id ?? null;

/** Beim Start gefunden, aber nicht geladen: Spielstand mit anderer Formatversion (Entwicklung: keine Migration) */
export let outdatedOnLoad = false;

function revive(data: { world: unknown; clubId?: string | null }): SaveGame | null {
  if (isOutdated(data.world)) { outdatedOnLoad = true; return null; }
  const parsed = WorldSchema.safeParse(migrateWorld(data.world));
  if (!parsed.success) return null;
  const clubId = data.clubId ?? null;
  return { world: withScouting(withCompetition(ensureChemistry(parsed.data)), clubId), clubId };
}

/** Spielstand laden (IndexedDB, sonst Übernahme aus localStorage) */
export async function load(): Promise<SaveGame | null> {
  try {
    const stored = await idbGet<string>(KEY);
    if (stored) return revive(JSON.parse(stored));
  } catch { /* weiter mit localStorage */ }
  try {
    const raw = legacy(KEY);
    if (!raw) return null;
    const save = revive(JSON.parse(raw));
    if (save) {
      await idbSet(KEY, raw).catch(() => undefined);
    }
    return save;
  } catch {
    return null;
  }
}

/** Speichern; gibt bei Fehler eine Meldung zurück. Text statt Objekt: schneller als der strukturierte Klon bei großen Welten. */
export async function persist(save: SaveGame): Promise<string | null> {
  try {
    await idbSet(KEY, JSON.stringify(save));
    return null;
  } catch (e) {
    const quota = e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22);
    return quota
      ? 'Der Browser-Speicher ist voll – der Spielstand konnte nicht gespeichert werden. Bitte im Hauptmenü unter „Spiel laden“ eine Sicherung herunterladen.'
      : 'Der Spielstand konnte nicht im Browser gespeichert werden (z. B. privates Fenster). Bitte im Hauptmenü unter „Spiel laden“ eine Sicherung herunterladen.';
  }
}

// ------------------------------------------------------------------ Vorlage (Datensatz aus der Datenwerkstatt)

export async function hasStoredTemplate(): Promise<boolean> {
  try { if (await idbGet<string>(TEMPLATE_KEY)) return true; } catch { /* weiter */ }
  return !!legacy(TEMPLATE_KEY);
}

/** Vorlage speichern; gibt bei Fehler eine Meldung zurück */
export async function storeTemplate(world: World): Promise<string | null> {
  try {
    await idbSet(TEMPLATE_KEY, JSON.stringify(world));
    return null;
  } catch {
    return 'Die Vorlage konnte nicht im Browser gespeichert werden (Speicher voll?). Bitte als Datei exportieren.';
  }
}

/** Vorlage als JSON-Text (null = keine gespeichert) */
export async function readTemplate(): Promise<string | null> {
  try { const v = await idbGet<string>(TEMPLATE_KEY); if (v) return v; } catch { /* weiter */ }
  return legacy(TEMPLATE_KEY);
}

export function fresh(): SaveGame {
  return { world: generateWorld(Math.floor(Math.random() * 1e9)), clubId: null };
}

// ------------------------------------------------------------------ Ton-Einstellungen

export const SOUND_KEY = 'ehm.sound.v1';

/** Ton-Einstellungen lesen (fehlt etwas, gelten die Standardwerte des Aufrufers) */
export function loadSoundSettings(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(SOUND_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSoundSettings(value: unknown): void {
  try { localStorage.setItem(SOUND_KEY, JSON.stringify(value)); } catch { /* Ton-Einstellungen sind entbehrlich */ }
}

// ------------------------------------------------------------------ Ansichts-Merker (Tour gesehen …)

export const UI_FLAGS_KEY = 'ehm.ui.v1';

/** Kleine Ansichts-Einstellungen (z. B. Tour schon gesehen); fehlen sie, gilt „nein“ */
export function loadUiFlag(name: string): boolean {
  try { return !!JSON.parse(localStorage.getItem(UI_FLAGS_KEY) ?? '{}')[name]; } catch { return false; }
}

export function saveUiFlag(name: string, value: boolean): void {
  try {
    const all = JSON.parse(localStorage.getItem(UI_FLAGS_KEY) ?? '{}');
    all[name] = value;
    localStorage.setItem(UI_FLAGS_KEY, JSON.stringify(all));
  } catch { /* entbehrlich */ }
}

// ------------------------------------------------------------------ Tempo des Zeitablaufs (Z-1)

export type DaySpeed = 'off' | 'normal' | 'fast';
export const DAY_SPEED_KEY = 'ehm.day.v1';

/** Tempo der Tages-Animation; „Bewegung reduzieren“ des Systems schaltet sie ab */
export function loadDaySpeed(): DaySpeed {
  try {
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off';
    const v = localStorage.getItem(DAY_SPEED_KEY);
    return v === 'off' || v === 'fast' ? v : 'normal';
  } catch { return 'normal'; }
}

export function saveDaySpeed(v: DaySpeed): void {
  try { localStorage.setItem(DAY_SPEED_KEY, v); } catch { /* entbehrlich */ }
}

// ------------------------------------------------------------------ Laufendes Live-Spiel (Testreife, V1.1)

export const LIVE_KEY = 'ehm.live.v1';

/** Ergebnis eines Live-Spiels steht beim Anpfiff fest; es wird gesichert, bis es gebucht ist (Browser zu, Absturz …) */
export interface PendingLive {
  fixtureId: string;
  /** Spieltag-Datum, zur Kontrolle beim Fortsetzen */
  date: string;
  result: MatchResult;
  context: CommentaryContext;
  preview?: MatchPreview;
  /** Zuschauer (Anzeigetafel) */
  spectators?: number;
}

export async function savePendingLive(p: PendingLive): Promise<void> {
  try { await idbSet(LIVE_KEY, JSON.stringify(p)); } catch { /* ohne Sicherung läuft das Spiel trotzdem */ }
}

export async function loadPendingLive(): Promise<PendingLive | null> {
  try { const v = await idbGet<string>(LIVE_KEY); return v ? JSON.parse(v) as PendingLive : null; } catch { return null; }
}

export async function clearPendingLive(): Promise<void> {
  try { await idbSet(LIVE_KEY, ''); } catch { /* entbehrlich */ }
}
