/** Zugriff auf die Stellschrauben des Labors (`data/lab/params.ts`) für die T-12-Werkzeuge */
import { LAB } from '@ehm/data';
export const DATA_LAB = LAB as unknown as { readParam: (p: string) => unknown; applyParams: (p: Record<string, unknown>) => () => void };
