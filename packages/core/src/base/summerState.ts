/**
 * Sommerpause je Verein (Z-2b): Was ein Manager im Sommer entscheidet (Gespräche, Vorstand, Medientag, Camp,
 * Testspiele …), liegt am Verein (`Club.summer`), nicht mehr auf der Welt. Blattdatei ohne Abhängigkeiten zu großen Modulen.
 */
import { clubOf } from './update.ts';
import { ClubSummerSchema, type ClubSummer, type World } from '@ehm/schema';

export const EMPTY_SUMMER: ClubSummer = ClubSummerSchema.parse({});

/** Sommer-Zustand eines Vereins (leer, wenn nicht vorhanden) */
export function summerOf(world: World, clubId: string | null | undefined): ClubSummer {
  if (!clubId) return EMPTY_SUMMER;
  return clubOf(world, clubId)?.summer ?? EMPTY_SUMMER;
}

/** Sommer-Zustand eines Vereins ändern (legt ihn bei Bedarf an) */
export function setSummer(world: World, clubId: string, f: (s: ClubSummer) => ClubSummer): World {
  return { ...world, clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, summer: f(c.summer ?? EMPTY_SUMMER) } : c)) };
}

/** Verein, dessen Sommer ein Spieler-Eintrag (z. B. Exit-Gespräch) gehört */
export function summerClubOfTalk(world: World, playerId: string): string | null {
  return world.clubs.find((c) => c.summer?.talks[playerId])?.id ?? null;
}

/** Alle Vereine mit Sommer-Zustand (Manager-Vereine) */
export const summerClubs = (world: World) => world.clubs.filter((c) => !!c.summer);
