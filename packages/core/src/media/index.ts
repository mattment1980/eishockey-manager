/** Bereich `media`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { CATALOG } from './commentary/catalog.ts';
export { type CommentaryContext, commentaryContext, friendlyContext, withTempPlayers } from './commentary/context.ts';
export { Narrator, type SlowBeat } from './commentary/narrator.ts';
export { FEED_IMAGE_POOLS, FEED_POSTS, runFeed, runFeeds } from './feed.ts';
export { avgGrade, fmtAvg, fmtGrade, gradeMatch, gradesBySide, gradesOf } from './grades.ts';
export { columnistOf, finishMagazines, magazineOf, runMagazines } from './magazine/index.ts';
export { stadiumRubric } from './magazine/stadiumRubric.ts';
export { placeholders } from './magazine/text.ts';
export { youthRubric } from './magazine/youthRubric.ts';
export { type MatchPreview, friendlyPreview, matchPreview } from './matchPreview.ts';
export { JERSEYS, answerPress, mediaDefaults, presentJersey, pressQuestions } from './mediaDay.ts';
export { MAGAZINE, type PreviewTeam, seasonPreview, snapshotRosters } from './preview.ts';
export { SUMMER_FEED_EVENTS, summerEcho } from './summerEcho.ts';
export { type Star, threeStars, winningGoalScorer } from './threeStars.ts';
