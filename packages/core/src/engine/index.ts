/** Bereich `engine`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { simulateMatch } from './match.ts';
export { tankStep } from './k08/tank.ts';
export { gameMorale, traitShift } from './k08/mood.ts';
export { scoreEffect } from './k08/game.ts';
export { drainFactor } from './k08/team.ts';
