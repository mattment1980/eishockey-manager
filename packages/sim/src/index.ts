/**
 * Simulationsumgebung (Entwurf 2, Projekt `simulationsumgebung-v2.md`). Lieferung 1: Läufer, Stellschrauben, Zielwerte, Statistik.
 * Dieser Einstieg kommt ohne Node-APIs aus; der Node-Worker liegt in `worker.ts`, der Befehl in `scripts/simlab.ts`.
 */
export * from './overrides.ts';
export * from './stats.ts';
export * from './job.ts';
export * from './compare.ts';
import { LAB } from '@ehm/data';

/** Zielwerte – eine Quelle für alle Auswertungen (liegt bis Lieferung 6 in `data/lab/analyse.ts`) */
export const TARGETS = LAB.T;
export type Target = LAB.Target;
