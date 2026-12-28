/** Bereich `arena`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { ACTIONS, ACTION_HOOKS, actionDef } from './stadium/actions.ts';
export { baseDemand, baseDemandOf, fanBaseline, startFanBase } from './stadium/catchment.ts';
export { cateringOf, cateringSwitchNow, setCateringMode, shopMonth } from './stadium/catering.ts';
export { ST, STAND_LABEL, map } from './stadium/constants.ts';
export { ATMOSPHERE_LABEL, type GameForecast, actionBlocked, actionFor, aiAction, aiCrisisActions, attendanceOutlook, homeGameForecast, isDerby, placeOf } from './stadium/demand.ts';
export {
  beginSeasonStadium, ensureStadium, expectedHomeGame, expectedPostGame, expectedShopSeason, expectedSport, fanBaseChange, fansChange, learnPlanUplift,
  withStartPrices,
} from './stadium/planning.ts';
export { averagePrice, cateringMode, changePrices, priceDemandFactor, pricesOf, refPrices, roundPrice, seatsOf } from './stadium/prices.ts';
export { seasonTicketOffer, sellSeasonTickets, setSeasonTicketTerms } from './stadium/seasonTickets.ts';
export { settleHomeGame } from './stadium/settle.ts';
export { attendanceStats } from './stadium/stats.ts';
export {
  type Funding, type VenueOption, aiUpgradeComfort, aiUpgradeFacility, annuity, finishVenueBuilds, operatorAnswer,
  orderVenueBuild, venueAfter, venueOptions,
} from './venue/build.ts';
export {
  COMFORT_HINT, COMFORT_LABEL, FACILITY_HINT, FACILITY_LABEL, KIND_LABEL, LEVEL_LABEL, OWNERSHIP_HINT, OWNERSHIP_LABEL,
  SIDES, SIDE_LABEL, TIERS, blockLabel, buildAt, closedShare, ensureVenue, layoutBlocks, openSeats, totalSeats,
} from './venue/layout.ts';
export { logeIncome } from './venue/loges.ts';
export { loanRates, venueRental, venueUpkeep } from './venue/money.ts';
export {
  type MothballKey, activeLevel, aiRoomsOnLeagueChange, dormantLevels, mothballKeys, mothballVenue, reopenFee, reopenVenue,
} from './venue/mothball.ts';
export { licenceCount, licenceFine, licenceGrace, venueShortfalls } from './venue/requirements.ts';
export { SIGNALS, stadiumSignals } from './venue/signals.ts';
export {
  SITE_EVENTS, groundbreakingDate, hasGroundbreaking, markSiteNotice, openSiteNotices, resolveSite, siteDay, sitePending,
  siteProgress,
} from './venue/site.ts';
export { GROUNDS_PLOTS, type GroundsPlotDef, type GroundsStep, STATUE_ALLEY } from './grounds/catalog.ts';
export { plotDef, plotValue, statuePrice, stepMonths, stepPrice } from './grounds/prices.ts';
export { type GroundsOption, applyGroundsBuild, finishGroundsBuilds, groundsOptions, orderGroundsBuild, setGroundsUpkeep } from './grounds/build.ts';
export { groundsMonth, renovateCost } from './grounds/decay.ts';
export { decayNews } from './grounds/news.ts';
export { CONDITION_LABEL, conditionLabel } from './grounds/layout.ts';
export { groundsUpkeep, groundsValues } from './grounds/money.ts';
export { decayFactor, decayStage, emptyGrounds, groundsPrestige, plotPoints } from './grounds/prestige.ts';
export { GROUNDS_DECAY_IMAGE, type GroundsPlotView, type GroundsStatueView, type GroundsStepView, groundsTotals, groundsView } from './grounds/view.ts';
