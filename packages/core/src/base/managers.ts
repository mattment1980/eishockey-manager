import type { Club, World } from '@ehm/schema';

/** Wird der Verein von einem Menschen (Manager) geführt? */
export const isHuman = (club: Club | undefined | null): boolean => club?.controller.type === 'human';

/** Verein des Managers (Einzelspieler: der erste menschlich geführte) */
export const humanClub = (world: World): Club | undefined => world.clubs.find(isHuman);

/** IDs aller menschlich geführten Vereine */
export const humanClubIds = (world: World): Set<string> => new Set(world.clubs.filter(isHuman).map((c) => c.id));

/** Mäzen-Verein mit (noch) vorhandenem Mäzen */
export const hasPatron = (club: Club): boolean => club.profile === 'patron' && !club.backer.gone;
