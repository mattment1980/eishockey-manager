/** Bereich `board`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { achieved } from './board.ts';
export { applySeasonReviews, boardNewSeason, seasonReview } from './board.ts';
export { boardAfterGames } from './streak.ts';
export {
  GOALS, applyBoardMeeting, boardDefaults, boardPackages, checkDropOut, checkUltimatum, choosePackage,
  lastChance, negotiateBoard, openBoardMeeting,
} from './boardMeeting.ts';
