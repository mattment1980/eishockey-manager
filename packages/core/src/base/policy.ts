/**
 * Strategie eines KI-Vereins (Simulationsumgebung, Lieferung 4): feste Vorgaben für einzelne Entscheidungen der KI
 * (`club.controller.policy`). Blattdatei – die Entscheidungsstellen der KI fragen hier nach. Im normalen Spiel leer.
 */
import type { AiPolicy, Club, StaffRole } from '@ehm/schema';

const NONE: AiPolicy = {};

export const policyOf = (club: Club | undefined | null): AiPolicy => (club?.controller.type === 'ai' ? club.controller.policy ?? NONE : NONE);

/** Rollen, die ein Verein mit `staff: 'min'` behält (Cheftrainer und medizinische Abteilung) */
export const MIN_STAFF_ROLES: StaffRole[] = ['headCoach', 'doctor', 'physio', 'athleticsCoach'];
