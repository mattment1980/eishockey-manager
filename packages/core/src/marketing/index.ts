/** Bereich `marketing`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { FAN_SEGMENTS, FAN_SEGMENT_LABEL, FAN_SEGMENT_TEXT, fanCushion, fanLoyalty, fansOf, loyaltyLabel, startFans } from './fans.ts';
export { CITY_CLASS_TEXT, locationFactor, marketRating, marketValue } from './marketValue.ts';
export { BONUS_LABEL, SLOT, SLOT_ORDER, TYPE } from './sponsors/catalog.ts';
export { acceptOffer, autoDecide, negotiateOffer, rejectOffer } from './sponsors/negotiate.ts';
export { activeDeals, dealOf, dealPerSlot, makeOffer, offerValue, sponsorAnnual } from './sponsors/offers.ts';
export {
  creditSponsorTermin, dealsAfterMove, ensureSponsors, loyaltyAfterSeason, loyaltyText, openSponsorTermine, openTerminDeals, renewalFactor,
  sponsorKickoff, sponsorMonth, sponsorRelegation, sponsorSeasonEnd, sponsorSummer,
} from './sponsors/season.ts';
