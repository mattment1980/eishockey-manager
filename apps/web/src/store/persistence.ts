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

export function fresh(): SaveGame {
  return { world: generateWorld(Math.floor(Math.random() * 1e9)), clubId: null };
}
