import type { World } from '@ehm/schema';
import { WorldSchema } from '@ehm/schema';
import { beginSeason, initScouting, humanClub } from '@ehm/core';
import { generateWorld, migrateWorld, ensureChemistry } from '@ehm/data';
import type { SaveGame } from './types.ts';

/** Spielstand und Vorlage im Browser (localStorage) */
export const KEY = 'ehm.save.v1';
export const TEMPLATE_KEY = 'ehm.template.v1';

export function withCompetition(world: World): World {
  if (world.competition) return world;
  return beginSeason(world, world.seed);
}

export function withScouting(world: World, clubId: string | null): World {
  if (!clubId || world.scouting[clubId]) return world;
  return initScouting(world, clubId);
}

/** Verein des Managers aus der Welt (für importierte Spielstände) */
export const humanClubId = (world: World) => humanClub(world)?.id ?? null;

export function load(): SaveGame | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const parsed = WorldSchema.safeParse(migrateWorld(data.world));
    if (!parsed.success) return null;
    return { world: withScouting(withCompetition(ensureChemistry(parsed.data)), data.clubId ?? null), clubId: data.clubId ?? null };
  } catch {
    return null;
  }
}

/** Speichern; gibt bei Fehler eine Meldung zurück */
export function persist(save: SaveGame): string | null {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
    return null;
  } catch (e) {
    const quota = e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22);
    return quota
      ? 'Der Browser-Speicher ist voll – der Spielstand konnte nicht gespeichert werden. Bitte unter „Verein“ eine Sicherung herunterladen.'
      : 'Der Spielstand konnte nicht im Browser gespeichert werden (z. B. privates Fenster). Bitte unter „Verein“ eine Sicherung herunterladen.';
  }
}

// ------------------------------------------------------------------ Vorlage (Datensatz aus der Datenwerkstatt)

export function hasStoredTemplate(): boolean {
  try { return !!localStorage.getItem(TEMPLATE_KEY); } catch { return false; }
}

/** Vorlage speichern; gibt bei Fehler eine Meldung zurück */
export function storeTemplate(world: World): string | null {
  try {
    localStorage.setItem(TEMPLATE_KEY, JSON.stringify(world));
    return null;
  } catch {
    return 'Die Vorlage konnte nicht im Browser gespeichert werden (Speicher voll?). Bitte als Datei exportieren.';
  }
}

/** Vorlage als JSON-Text (null = keine gespeichert) */
export function readTemplate(): string | null {
  try { return localStorage.getItem(TEMPLATE_KEY); } catch { return null; }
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
