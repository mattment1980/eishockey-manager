/** Auswertung des Langzeit-Tests – liegt in `packages/data/src/lab/` (gemeinsam mit dem Browser-Labor); hier nur weitergereicht. */
import { LAB } from '@ehm/data';
export type { Lg, Cl, Season, Run, Target, Row } from '../packages/data/src/lab/analyse.ts';
export const { csv, mean, LV, curve, T, stufe1 } = LAB;
