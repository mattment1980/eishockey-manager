/** Bereich `season`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export {
  allStarTeam, applyAwardsMorale, auctionCandidates, clubHonors, countFanVote, departures, fanVoteNominees, honorFarewell,
  runAuction, seasonAwards, yearbook,
} from './awards.ts';
export {
  TOPICS, answerReview, answerTalk, applyTalkMorale, coachTalks, openExitTalks, reviewView, talkDone,
  talkDrive, talkView, topicDef,
} from './exitTalks.ts';
export { archiveSeason } from './history.ts';
export { clubTitles, inductLegends, updateRecords } from './hall.ts';
export { licenceCheck, promotionOrder, promotionOrderByPoints, reviewLicences } from './licence.ts';
export { OFFSEASON_PHASES, offseasonPhase, phaseDate, trainingCamp, vacation } from './offseason.ts';
export { kickoffReport, summerReport, talksReport, trainingReport, transferReport } from './phaseReports.ts';
export { characterYear } from './character.ts';
