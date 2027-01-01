/**
 * Der Markt führt den Kaderplan aus (K-22 Schritt 2, L7, L8, L11): Gerüst zuerst, dann Breite, dann Ergänzung.
 *  - eigene Spieler für die Breite verlängert der Verein schon, während das Gerüst noch offen ist (L86)
 *  - Angebot ist die Forderung des Spielers, wenn sie in die Spanne des Platzes und ins Budget passt
 *  - alle anderen offenen Plätze behalten immer mindestens ihr „von“
 *  - im Wettbewerb bietet der Verein bis zu seinem Spielraum, darüber nur, solange sein Plan B schlechter ist (`bidLimit.ts`, L85) – die übrigen Plätze schrumpfen dann
 *  - gesucht wird nach Position: Wer auf den Platz passt und dort zu Hause ist, hat Vorrang; sonst zählt die Stärke auf dem Platz mit Abzug (B-66)
 *  - nach jedem Angebot werden Rest und offene Plätze neu gerechnet
 *  - Mehrjahresverträge nur aus dauerhaft tragbarem Geld (ohne `oneYear`)
 */
import type { Club, Offer, PlanSlot, Player, Terms, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';
import { FINAL_ROOM, SLOT_PLAN as SP, type PlanLine } from '../config/k22.ts';
import { SQUAD } from '../config/lead.ts';
import { DECISION, SALARY } from '../config/market.ts';
import { YOUNG } from '../config/young.ts';
import {
  addDays, bidRuleOn, clubOf, contractedTo, finalRoomOn, group, homeNation, isHuman, isImportDE, levelOfClub, nextLeagueOf, nextSeasonContract, overall, ownDepthOn, playerIndex, positionsOn, probe, rulesOfFor, thinnest, updatePlan,
} from '../base/index.ts';
import { countingShare, feeFor, fillsNeed, marketNews, marketPlayers, marketPrice, offerUtility, reservation, slotValue, STAGES, finalOffer, submitOffer, tendency, trails, withdrawOffer, youngNeed } from '../market/index.ts';
import { assignSlots, balanceSlots, cheapStrength, contractYears, emptySlots, fixedPos, leagueBest, marketSupply, markSwaps, seatStrength, seatSupply, slotCost, slotGroup, slotShare, topPrice } from '../lead/index.ts';
import { aiPerceived } from '../people/index.ts';
import { payrollFor } from './restructuring.ts';
import { type Alternative, type Supply, costElsewhere, maxBid } from './bid.ts';
import { type PlanB, bidLimit, roomPay } from './bidLimit.ts';
import { candidateValue } from './candidate.ts';
import { bonusCost, loanedPay, signedFor } from './squadPlan.ts';
import { fillers } from './replaceYouth.ts';
import { settledValue } from './settled.ts';
import { successRoom } from '../finance/index.ts';
import { endContractFee, feesOf } from './endContract.ts';
import { forSuccess, offerable, raiseOffer, standardTerms, startOf } from './terms.ts';

/** Ab Sparstufe 1 oder mit Transfersperre nur bis zur Mindestbesetzung (P-09) */
const onlyMinimum = (club: Club): boolean => club.lead!.stage >= 1 || club.finances.frozen;

/** Offene Plätze über der Mindestbesetzung weglassen, die schwächsten zuerst – ein sparender Verein darf sie nicht besetzen und legt dafür nichts zurück */
function withinMinimum(slots: PlanSlot[]): PlanSlot[] {
  const left = { ...AI_MONEY.CUT_KEEP } as Record<'F' | 'D' | 'G', number>;
  for (const s of slots) if (s.playerId) left[slotGroup(s.line)]--;
  const drop = new Set(slots.filter((s) => !s.playerId).sort((a, b) => b.q - a.q).filter((s) => left[slotGroup(s.line)]-- <= 0).map((s) => s.id));
  return slots.filter((s) => !drop.has(s.id));
}

type Committed = { p: Player; salary: number; long: boolean };
const tierOf = (s: PlanSlot) => SP.TIER[s.line as PlanLine];

/** Stand des Plans: Verträge und offene Angebote auf die Plätze gesetzt, offene Plätze neu bemessen, Restgeld */
function standing(w: World, club: Club, forSeason: number) {
  const plan = club.plan!;
  const byId = playerIndex(w);
  // Verdeckte letzte Gebote binden ihr Geld schon, wer aussteigt, hat es wieder frei (L51)
  const offers = w.market.offers.flatMap((o) => (o.clubId === club.id && o.status === 'open' ? finalOffer(w, o) ?? [] : []));
  // Austausch (L30): Wer ersetzt werden soll, gibt seinen Platz schon frei. Gebote dafür erst nach der Saisonbilanz; bis dahin nur geplant
  const signed = signedFor(w, club.id, forSeason), stays = new Set(signed.map((x) => x.p.id));
  const outs = (plan.phase === 2 && forSeason > w.season ? plan.swaps : plan.slots.flatMap((s) => (s.out ? [{ out: s.out, in: null }] : []))).filter((s) => stays.has(s.out));
  const leaving = new Map(outs.map((s) => [s.out, s.in]));
  const have: Committed[] = [
    ...signed.filter((x) => !leaving.has(x.p.id)).map((x) => ({ ...x, long: (x.p.nextContract && forSeason > w.season ? x.p.nextContract : x.p.contract!).untilSeason > forSeason })),
    ...offers.map((o) => ({ p: byId.get(o.playerId)!, salary: o.terms.salary + bonusCost(w, club.id, o.terms.bonus), long: o.terms.years > 1 })),
  ];
  // Sagt der umworbene Ersatz ab, bleibt der alte Spieler: das höhere der beiden Gehälter ist gebunden
  const payOf = (p: Player) => (forSeason > w.season ? nextSeasonContract(w, p) ?? p.contract : p.contract)!.salary;
  const spent = loanedPay(w, club.id, forSeason) + have.reduce((t, x) => t + x.salary, 0)
    + outs.reduce((t, s) => t + (s.in ? Math.max(0, payOf(byId.get(s.out)!) - (have.find((x) => x.p.id === s.in)?.salary ?? 0)) : 0), 0);
  let left = plan.players - spent;
  // Sanierungsfall: für die neue Saison nur bis zum Sanierungsziel verpflichten
  const rs = club.finances.restructuring;
  if (rs && rs.season === forSeason) left = Math.min(left, rs.target - payrollFor(w, club.id, forSeason) - offers.reduce((t, o) => t + o.terms.salary, 0));
  const mine = new Map(have.map((x) => [x.p.id, x.p])), rating = (id: string, pos: string) => { const p = mine.get(id); return p ? seatStrength(p, pos) : 0; };
  const best = plan.phase > 1 ? (positionsOn() ? seatSupply : marketSupply)(w, forSeason, new Set(have.map((x) => x.p.id)))
    : leagueBest(w, w.clubs.filter((c) => c.matchplan && c.leagueId === club.leagueId).map((c) => c.id));
  // Ab Juli folgt der Platzplan dem Restgeld (A-100): Vorher wartet der Verein auf fallende Forderungen, danach plant er offene Plätze schrittweise schwächer
  const late = forSeason === w.season || w.date >= `${forSeason}-${SP.MUST_FROM}`;
  const toSwap = outs.filter((s) => !s.in).map((s) => byId.get(s.out)!);
  const at = (save: boolean, less = 0) => {
    const placed = assignSlots(emptySlots(w, club, plan.strength - less), have, plan.seats).slots;
    return markSwaps(balanceSlots(w, late && onlyMinimum(club) ? withinMinimum(placed) : placed, plan.strength - less, rating, best, save).slots, toSwap);
  };
  let slots = at(false);
  const openFrom = (xs: PlanSlot[]) => slotCost(xs.filter((s) => !s.playerId), 'from');
  if (openFrom(slots) > left) slots = at(true);
  if (late) for (let less = SP.WEAKER_STEP; less <= SP.WEAKER_MAX && openFrom(slots) > left; less += SP.WEAKER_STEP) slots = at(true, less);
  return { have, offers, left, slots, openFrom: openFrom(slots), longLeft: plan.players - plan.oneYear - have.reduce((t, x) => t + (x.long ? x.salary : 0), 0) };
}

type Stand = ReturnType<typeof standing>;
/** Kandidat am Markt: gesehene Stärke, Anteil davon auf dem gesuchten Platz (`fit`), Stärke dort (`seat`), übliche Bedingungen, Kosten je Saison */
type Candidate = { p: Player; seen: number; fit: number; seat: number; terms: Terms; cost: number };

/** Sicht eines Vereins auf den Markt in einer Runde: Kandidaten, Maßstab für Gebote, Höchstgebot. `now` = die Welt im jeweiligen Augenblick der Runde */
function marketView(start: World, clubId: string, forSeason: number, now: () => World) {
  const club = clubOf(start, clubId)!, plan = club.plan!, gd = club.lead!.guide, inSeason = forSeason === start.season;
  const rules = rulesOfFor(start, clubId, forSeason);
  const maxContract = plan.players * SQUAD.MAX_CONTRACT[gd.hedge];
  const capped = onlyMinimum(club), bidder = capped ? 0 : gd.pay;
  // Wer das letzte Angebot des Vereins ausgeschlagen hat, wird eine Weile nicht wieder gefragt
  const pause = addDays(start.date, -DECISION.AGAIN);
  const failed = new Set(start.market.offers.filter((o) => o.clubId === clubId && o.status === 'withdrawn' && o.date > pause).map((o) => o.playerId));
  // Wer zu haben ist: einmal je Runde geladen, weil sich Angebote anderer Vereine erst danach ändern
  let pool: { p: Player; seen: number }[] | null = null;
  const market = () => (pool ??= marketPlayers(now(), clubId).filter(offerable(now(), club, forSeason)).map((p) => ({ p, seen: aiPerceived(now(), clubId, p) })));
  /** Kandidaten einer Gruppe mit ihren üblichen Bedingungen; Mehrjahresverträge nur aus dauerhaftem Geld */
  const candidates = (s: Stand, slot: PlanSlot): Candidate[] => {
    const g = slotGroup(slot.line);
    const imports = s.have.filter((x) => isImportDE(x.p)).length, taken = new Set(s.have.map((x) => x.p.id));
    return market().filter(({ p }) => group(p.position) === g && !taken.has(p.id) && !failed.has(p.id) && (!isImportDE(p) || imports < rules.importSlotsRoster))
      .map(({ p, seen }) => {
        let terms = standardTerms(now(), p, club, 1, gd, !inSeason);
        if (terms.years > 1 && terms.salary > s.longLeft) terms = { ...terms, years: 1 };
        // Gesehene Stärke auf dem Platz: fremde Position mit Abzug
        const fit = seatStrength(p, slot.pos) / (overall(p) / 10);
        return { p, seen, fit, seat: seen * fit, terms, cost: terms.salary + Math.round(feeFor(now(), p, clubId, forSeason) / Math.max(1, terms.years)) };
      });
  };
  /** Zuschlag für offene Pflichtplätze der U23-Regel, mit dem Kader ohne `without` */
  const youngBonus = (s: Stand, without?: string) => {
    if (!rules.young) return () => 0;
    const w = now(), level = forSeason > w.season ? nextLeagueOf(w, clubId).level : levelOfClub(w, clubId), nation = homeNation(w, clubId);
    const need = youngNeed(s.have.flatMap((x) => (x.p.id === without ? [] : [x.p])), rules.young, level, forSeason, nation);
    const value = need.open > 0 ? slotValue(w, clubOf(w, clubId)!, level, playerIndex(w)) : 0;
    return (p: Player): number => (value > 0 && fillsNeed(p, need, forSeason, nation) ? value * countingShare(p, inSeason ? 1 : contractYears(w, p, clubId, gd), forSeason, nation, rules.young!) : 0);
  };
  /** Höchstes Gehalt für einen Spieler auf dem Platz nach der Bietregel (L85), ohne die Geldgrenze */
  const salaryLimit = (s: Stand, slot: PlanSlot, cands: Candidate[], room: number) => {
    const w = now(), free = Math.max(0, s.left - s.openFrom) / Math.max(1, plan.players);
    const wanted = new Set(w.market.offers.flatMap((o) => (o.status === 'open' && o.clubId !== clubId ? [o.playerId] : [])));
    const old = slot.out ? playerIndex(w).get(slot.out) : undefined;
    return (p: Player, seen: number, years: number): number => {
      const bonus = youngBonus(s, p.id);
      const worth = (x: Player, at: number, fit: number) => candidateValue(w, clubId, x, at, gd.horizon, 0, 0, fit) + settledValue(w, clubId, x) + bonus(x);
      const others: PlanB[] = [
        ...cands.flatMap((x) => (x.p.id !== p.id && x.cost <= room ? [{ worth: worth(x.p, x.seen, x.fit), cost: x.cost, wanted: wanted.has(x.p.id) }] : [])),
      ];
      const always = [
        ...(old ? [{ worth: worth(old, overall(old), seatStrength(old, slot.pos) / (overall(old) / 10)), cost: old.contract!.salary }] : []),
        // Irgendwen zum kleinsten Preis bekommt der Verein immer
        { worth: 10 * cheapStrength(w, slotGroup(slot.line)), cost: SALARY.MIN },
      ];
      return bidLimit(w, clubId, forSeason, p, { fee: Math.round(feeFor(w, p, clubId, forSeason) / Math.max(1, years)), bidder, worth: worth(p, seen, seatStrength(p, slot.pos) / (overall(p) / 10)), room: free, others, always });
    };
  };
  /** Maßstab für Gebote auf einen Platz (L47): Höchstgebot für einen Spieler, und ob Geld auf anderen Plätzen noch Stärke bringt */
  const valuer = (s: Stand, slot: PlanSlot, cands: Candidate[], room: number) => {
    const g = slotGroup(slot.line), taken = new Set(s.have.map((x) => x.p.id));
    const supply: Supply = { F: 0, D: 0, G: 0 };
    for (const x of market()) { const k = group(x.p.position); if (!taken.has(x.p.id) && !failed.has(x.p.id)) supply[k] = Math.max(supply[k], x.seen / 10); }
    const others = s.slots.filter((x) => !x.playerId && x.id !== slot.id);
    // Ohne den Spieler: der Stärkste, der sonst zu haben ist, der alte Spieler bei einem Austausch oder jemand zum kleinsten Preis; die eigenen Spieler rücken
    // auf, die Lücke liegt dann in der letzten Reihe (L63)
    const old = slot.out ? playerIndex(now()).get(slot.out) : undefined;
    const own: Alternative[] = [...(old ? [{ q: overall(old) / 10, cost: old.contract!.salary }] : []), { q: cheapStrength(now(), g), cost: SALARY.MIN }];
    const planned = others.filter((x) => slotGroup(x.line) === g).map((x) => x.q);
    const mates = (without: string) => [...s.have.filter((x) => x.p.id !== without && group(x.p.position) === g).map((x) => overall(x.p) / 10), ...planned];
    const market2 = cands.filter((x) => x.cost <= room).sort((a, b) => b.seen - a.seen).slice(0, 2);
    return {
      idle: costElsewhere(now(), others, supply, SP.LIFT_STEP * slotShare(slot.line)) === Infinity && slotShare(slot.line) > 0,
      bid: (p: Player, seen: number) => {
        const alt = [...own, ...market2.filter((x) => x.p.id !== p.id).map((x) => ({ q: x.seen / 10, cost: x.cost }))].sort((a, b) => b.q - a.q)[0];
        return maxBid(now(), slot, others, supply, seen / 10, alt, bidder, mates(p.id));
      },
    };
  };
  /** Höchstbetrag (Gehalt und anteilige Ablöse) für einen Spieler auf einem offenen Platz: das „bis“ des Platzes oder mehr, wenn er so viel mehr bringt */
  const limitFor = (slot: PlanSlot, room: number, value: ReturnType<typeof valuer>) => (p: Player, seen: number): number => {
    const bis = isImportDE(p) ? Math.max(slot.to, topPrice(now(), slot.q, slotGroup(slot.line), true)) : slot.to;
    return Math.min(room, bis >= room ? bis : Math.max(bis, value.bid(p, seen + settledValue(now(), clubId, p))));
  };
  /** Höchstgebot für ein laufendes Angebot auf seinen Platz (L47): mindestens das „bis“ des Platzes, höchstens das Geld, das dafür frei ist */
  const ceiling = (o: Offer, s: Stand, slot: PlanSlot): number => {
    const w = now(), p = playerIndex(w).get(o.playerId)!, g = group(p.position), q = overall(p) / 10, imp = isImportDE(p);
    const room = Math.min(maxContract, o.terms.salary + s.left - s.openFrom);
    if (bidRuleOn()) {
      const fee = Math.round(feeFor(w, p, clubId, forSeason) / Math.max(1, o.terms.years));
      const rule = salaryLimit(s, slot, candidates(s, slot), room)(p, aiPerceived(w, clubId, p), o.terms.years), top = Math.min(room - fee, rule), price = marketPrice(w, p);
      probe({ kind: 'limit', club: clubId, option: rule < price ? 'Regel' : top < price ? 'Geldgrenze' : 'ab Marktpreis', chosen: top >= price, value: top, cost: price, ref: p.id });
      return top - bonusCost(w, clubId, o.terms.bonus);
    }
    const bis = Math.max(slot.to, topPrice(w, Math.max(q, imp ? slot.q : 0), g, imp));
    // Eine Final- oder Meisterprämie ist Teil des Preises (L62)
    return Math.min(room, bis >= room ? room : Math.max(bis, valuer(s, slot, candidates(s, slot), room).bid(p, aiPerceived(w, clubId, p) + settledValue(w, clubId, p))) - bonusCost(w, clubId, o.terms.bonus));
  };
  return { club, plan, gd, inSeason, rules, maxContract, capped, bidder, failed, candidates, valuer, salaryLimit, limitFor, ceiling };
}

/** Wer beim Ersatzmann aussteigt, sucht für den Austausch sofort neu; sonst hielte er den Platz für frei und hätte am Ende beide (L30) */
const dropSwap = (w: World, clubId: string, playerId: string): World => (clubOf(w, clubId)!.plan!.swaps.some((x) => x.in === playerId)
  ? updatePlan(w, clubId, (pl) => ({ ...pl, swaps: pl.swaps.map((x) => (x.in === playerId ? { ...x, in: null } : x)) })) : w);

/**
 * Letzte Gebote der KI (L51) für die Spieler, deren letzte Runde gerade beginnt: Je nach Stand und Bietertyp legt der Verein einen Anteil der Luft bis zu
 * seinem Höchstgebot drauf oder steigt aus. Alle rechnen gegen denselben Stand, weil die Gebote erst am Stichtag gelten.
 */
export function finalBids(world: World, playerIds: string[]): World {
  let w = world;
  for (const pid of playerIds) for (const clubId of w.market.finals[pid].clubs) {
    const club = clubOf(w, clubId)!, o = w.market.offers.find((x) => x.playerId === pid && x.clubId === clubId && x.status === 'open')!;
    // Angebote außerhalb des Kaderplans (Anträge der laufenden Saison) bleiben, wie sie sind
    if (isHuman(club) || !club.lead || club.plan?.season !== o.forSeason) continue;
    const { bidder, ceiling } = marketView(w, clubId, o.forSeason, () => w);
    const p = playerIndex(w).get(pid)!, { code } = tendency(w, p, clubId), pay = o.terms.salary;
    if (code === 'none') continue;
    const note = (more: number | null) => probe({ kind: 'final', club: clubId, option: ['nüchtern', 'normal', 'hitzig'][bidder], chosen: more !== null, value: more ?? 0, cost: pay, reason: code, ref: pid });
    // Überzeugt das Angebot den Spieler noch nicht, steigt es mindestens so weit, soweit das Höchstgebot reicht (L37 gilt auch in der letzten Runde)
    const sure = (salary: number) => offerUtility(w, p, clubId, { ...o.terms, salary }, o.forSeason) >= reservation(w, p);
    const byRoom = finalRoomOn(), share = (byRoom ? FINAL_ROOM.SHARE : SP.FINAL_RAISE)[bidder][STAGES.indexOf(code)];
    let bid: { salary: number; years: number } | null = null;
    if (share !== null) {
      if (!share && sure(pay)) { note(0); continue; }
      const s = standing(w, club, o.forSeason), slot = s.slots.find((x) => x.playerId === pid), air = slot ? Math.max(0, ceiling(o, s, slot) - pay) : 0;
      // Der Verein kennt die Gebote der anderen nicht, nur seinen Stand: Er legt höchstens seinen Spielraum drauf, nie mehr als bis zum Höchstgebot (L88)
      const raise = byRoom ? Math.min(air, share * roomPay(w, clubId, o.forSeason, p, bidder)) : share * air;
      let more = Math.floor(raise / 500) * 500;
      const step = Math.max(500, Math.round((pay * SP.RAISE) / 500) * 500);
      for (let x = more; !sure(pay + more) && x <= air; x += step) if (sure(pay + x)) more = x;
      if (more <= 0) { note(0); continue; }
      note(more / pay);
      // Einmalgeld trägt nur Einjahresverträge (L13)
      bid = { salary: pay + more, years: o.terms.years > 1 && more > s.longLeft ? 1 : o.terms.years };
    }
    if (!bid) note(null);
    const f = w.market.finals[pid];
    w = { ...w, market: { ...w.market, finals: { ...w.market.finals, [pid]: { ...f, bids: { ...f.bids, [clubId]: bid } } } } };
    if (!bid) w = dropSwap(w, clubId, pid);
  }
  return w;
}

/**
 * Neuer Kaderplan nach der Saisonbilanz (L28): Die KI zieht laufende Gebote zurück, für die sie keinen offenen Platz mehr hat oder die mehr kosten, als sie
 * heute für den Platz bieten würde – sonst kauft ein Absteiger noch für die alte Liga ein. Das teuerste zuerst, damit das Geld für die übrigen reicht; in
 * der letzten Runde steigt sie aus.
 */
export function reviewOffers(world: World, forSeason: number): World {
  let w = world;
  for (const c of world.clubs) {
    if (c.controller.type !== 'ai' || !c.matchplan || c.plan?.season !== forSeason) continue;
    const { maxContract, candidates, valuer, salaryLimit, limitFor } = marketView(w, c.id, forSeason, () => w);
    const open = w.market.offers.flatMap((o) => (o.clubId === c.id && o.status === 'open' && o.forSeason === forSeason ? finalOffer(w, o) ?? [] : [])).sort((a, b) => b.terms.salary - a.terms.salary);
    for (const o of open) {
      const p = playerIndex(w).get(o.playerId)!, g = group(p.position), f = w.market.finals[p.id];
      const out = dropSwap(f ? { ...w, market: { ...w.market, finals: { ...w.market.finals, [p.id]: { ...f, bids: { ...f.bids, [c.id]: null } } } } } : withdrawOffer(w, p.id, c.id), c.id, p.id);
      // Stand ohne dieses Gebot: Welcher Platz wäre frei, und was würde der Verein dafür heute ausgeben?
      const s = standing(out, clubOf(out, c.id)!, forSeason);
      const spots = s.slots.filter((x) => !x.playerId && slotGroup(x.line) === g).sort((a, b) => tierOf(a) - tierOf(b) || b.q - a.q);
      const kept = Object.entries(clubOf(out, c.id)!.plan!.seats ?? {}).find(([, id]) => id === p.id)?.[0];
      const slot = (positionsOn() ? spots.find((x) => x.id === kept) ?? spots.find((x) => x.pos === p.position) ?? spots.find((x) => !fixedPos(x.pos)) : undefined) ?? spots[0];
      let why: string | null = 'kein Platz';
      if (slot) {
        const room = Math.min(maxContract, s.left - (s.openFrom - slot.from)), cands = candidates(s, slot), fee = Math.round(feeFor(w, p, c.id, forSeason) / Math.max(1, o.terms.years));
        const cost = o.terms.salary + fee, seen = aiPerceived(w, c.id, p);
        const limit = bidRuleOn() ? Math.min(room, salaryLimit(s, slot, cands, room)(p, seen, o.terms.years) + fee) : limitFor(slot, room, valuer(s, slot, cands, room))(p, seen);
        // Das „von“ kostet der Platz auf jeden Fall: Ein so günstiges Gebot bleibt auch, wenn der Plan insgesamt nicht aufgeht
        why = cost > Math.max(slot.from, limit) ? 'zu teuer' : null;
      }
      if (!why) continue;
      w = out;
      probe({ kind: 'withdraw', club: c.id, option: 'neuer Plan', chosen: true, cost: o.terms.salary, reason: why, ref: p.id, data: { season: forSeason } });
    }
  }
  return w;
}

export function planRound(world: World, clubId: string, forSeason: number): World {
  let w = world;
  const { club, plan, gd, inSeason, rules, maxContract, capped, failed, candidates, valuer, salaryLimit, limitFor: limits, ceiling } = marketView(w, clubId, forSeason, () => w);
  // Pflichtplätze ab Juli (L38)
  const late = !inSeason && w.date >= `${forSeason}-${SP.MUST_FROM}`;
  const level = forSeason > w.season ? nextLeagueOf(w, clubId).level : levelOfClub(w, clubId);
  const nation = homeNation(w, clubId);
  const needed = new Map((plan.need !== undefined && plan.need < plan.strength ? emptySlots(w, club, plan.need) : []).map((x) => [x.id, x.q]));

  // 1. Nachbessern, wenn ein anderer Verein vorne liegt oder das Angebot den Spieler noch nicht überzeugt (L8, L37): so weit, dass der Verein vorne liegt,
  // höchstens bis zum Höchstgebot nach Mehrwert, mindestens bis zum „bis“ (L47). Geht das nicht, steigt er aus und macht den Platz frei.
  for (const o of w.market.offers.filter((x) => x.clubId === clubId && x.status === 'open' && !w.market.finals[x.playerId])) {
    const p = playerIndex(w).get(o.playerId)!;
    const state = (x: World) => {
      const now = x.market.offers.find((y) => y.id === o.id)!;
      return { code: tendency(x, p, clubId).code, sure: offerUtility(x, p, clubId, now.terms, now.forSeason) >= reservation(x, p) };
    };
    const at = state(w);
    if (!trails(at.code) && at.sure) continue;
    const s = standing(w, clubOf(w, clubId)!, forSeason);
    const slot = s.slots.find((x) => x.playerId === p.id);
    let done: World | null = null;
    if (slot) {
      const pay = o.terms.salary, top = ceiling(o, s, slot);
      const step = Math.max(500, Math.round((pay * SP.RAISE) / 500) * 500);
      for (let next = pay + step; !done && pay < top; next += step) {
        const salary = Math.min(next, Math.floor(top / 500) * 500);
        if (salary <= pay) break;
        // Einmalgeld trägt nur Einjahresverträge, auch beim Nachbessern (L13)
        const x = raiseOffer(w, club, o.id, salary - pay, o.terms.years > 1 && salary - pay > s.longLeft ? 1 : undefined), r = state(x);
        if (r.sure && (r.code === 'leading' || r.code === 'clear' || (salary < next && !trails(r.code)))) done = x;
        if (salary < next) break;
      }
    }
    if (done) w = done;
    else if (slot || !at.sure) { w = dropSwap(withdrawOffer(w, p.id, clubId), clubId, p.id); failed.add(p.id); }
  }

  // Final- und Meisterprämien bieten Vereine, die um den Titel mitspielen, ihren Stars (Plätze des Gerüsts, stärkster zuerst; L62)
  const stars = plan.goal === 'title' || plan.goal === 'semifinal' ? successRoom(w, club, plan.goal) : null;
  /** Schon versprochen: im Finale fällig sind die Finalprämien, beim Titel beide */
  const promised = (k: 'final' | 'title') => [
    ...w.players.flatMap((p) => { const c = inSeason ? p.contract : nextSeasonContract(w, p); return c?.clubId === clubId && c.untilSeason >= forSeason ? [c.bonus] : []; }),
    ...w.market.offers.filter((o) => o.clubId === clubId && o.status === 'open' && o.forSeason === forSeason).map((o) => o.terms.bonus),
  ].reduce((t, b) => t + (b.final ?? 0) + (k === 'title' ? b.title ?? 0 : 0), 0);

  // 2. Offene Plätze füllen
  const tries = new Map<string, number>();
  for (let n = 0; n < SP.OFFERS_WEEK; n++) {
    const s = standing(w, clubOf(w, clubId)!, forSeason);
    const count = (g: string) => s.have.filter((x) => group(x.p.position) === g).length;
    // Abfindungen nur aus dem Betrag, den die Vereinsführung freigegeben hat (L40)
    const cash = plan.severance - feesOf(w, clubOf(w, clubId)!.plan!.swaps, true);
    const swappable = (x: PlanSlot) => plan.phase === 2 && !inSeason && endContractFee(w, playerIndex(w).get(x.out!)!) <= cash;
    const open = s.slots.filter((x) => !x.playerId && (!x.out || swappable(x)) && !(capped && count(slotGroup(x.line)) >= AI_MONEY.CUT_KEEP[slotGroup(x.line)]));
    // Phase I Gerüst, II Breite, III Ergänzung; steht eine Stufe, darf die nächste beginnen
    const reach = Math.max(plan.phase, ...open.length ? [Math.min(...open.map(tierOf))] : [3]);
    // Ist das Gerüst noch offen, gibt es in der Breite nur Angebote an eigene Spieler der richtigen Position, die passen; Neuzugänge warten (L86)
    const early = (x: PlanSlot) => ownDepthOn() && !inSeason && !x.out && tierOf(x) === 2;
    const slot = open.filter((x) => (tierOf(x) <= reach || early(x)) && (tries.get(x.id) ?? 0) < SP.TRIES).sort((a, b) => tierOf(a) - tierOf(b) || b.q - a.q)[0];
    if (!slot || s.have.length >= Math.min(AI_MONEY.ROSTER_CAP, rules.maxRoster)) break;
    const ownOnly = tierOf(slot) > reach;
    const g = slotGroup(slot.line);
    const room = Math.min(maxContract, s.left - (s.openFrom - slot.from));
    const all = candidates(s, slot), value = bidRuleOn() ? null : valuer(s, slot, all, room);
    // Auswahl: wen das freie Geld trägt; Stärke gegen Preis wägt danach der Wert ab. Die Bietgrenze gilt erst beim Verhandeln (L85)
    const affordable = value ? limits(slot, room, value) : () => room;
    const salaryTop = value ? null : salaryLimit(s, slot, all, room);
    const limitFor = (x: Candidate): number => (salaryTop ? Math.min(room, salaryTop(x.p, x.seen, x.terms.years) + x.cost - x.terms.salary) : affordable(x.p, x.seen));
    // Über dem Mindestkader nimmt der Verein das Beste, was der Markt hergibt: Passen muss ein Spieler nur zur Reihe, die das Ziel verlangt (L45)
    const least = Math.min(slot.q, needed.get(slot.id) ?? slot.q);
    const need = youngNeed(s.have.map((x) => x.p), rules.young, level, forSeason, nation);
    const yValue = rules.young && need.open > 0 ? slotValue(w, club, level, playerIndex(w)) : 0;
    const years = (p: Player) => contractYears(w, p, clubId, gd);
    // Ist die Gruppe mit Jugendspielern besetzt, muss der Neue stärker sein als der schwächste von ihnen (A-100)
    const kids = inSeason ? fillers(w, club).filter((p) => group(p.position) === g).map(overall) : [], above = kids.length ? Math.min(...kids) : 0;
    const cands = all.filter((x) => x.seen > above && x.cost <= affordable(x.p, x.seen));
    // Solange noch Zeit ist, wartet der Verein auf einen Spieler, der zum Platz passt; in Phase III und bei Pflichtplätzen ab Juli nimmt er den besten bezahlbaren
    // Ersatz für einen Spieler unter Vertrag muss dazu klar stärker sein als er
    const leaver = slot.out ? playerIndex(w).get(slot.out)! : undefined;
    const old = leaver ? aiPerceived(w, clubId, leaver) * (seatStrength(leaver, slot.pos) / (overall(leaver) / 10)) + AI_MONEY.UPGRADE_MARGIN : 0;
    // Vorrang der richtigen Position (B-66); auf Ergänzungsplätzen die am dünnsten besetzten
    const home = positionsOn() ? (fixedPos(slot.pos) ? [slot.pos] : thinnest(g, s.have.map((x) => x.p))) as string[] : null;
    const isHome = (x: Candidate) => !home || home.includes(x.p.position);
    const suits = (x: Candidate) => x.seat / 10 >= least - SP.RANGE && x.seat >= old;
    const fitting = cands.filter(suits), top = (xs: Candidate[]) => Math.max(0, ...xs.map((x) => x.seat));
    const waits = ownOnly || fitting.length > 0 || !!slot.out || (plan.phase < 3 && !(late && count(g) < AI_MONEY.CUT_KEEP[g]));
    const from = waits ? (ownOnly ? fitting.filter((x) => contractedTo(x.p, clubId) && isHome(x)) : fitting) : cands, own = from.filter(isHome);
    // Passt niemand, gilt der Vorrang, solange der Beste der richtigen Position höchstens RANGE schwächer ist als der Beste überhaupt
    const list = own.length && (waits || top(own) >= top(from) - 10 * SP.RANGE) ? own : from;
    // Bringt Geld anderswo keine Stärke mehr, zählt nur der Spieler, nicht sein Preis (L47)
    const pick = list.map((x) => ({ ...x, value: settledValue(w, clubId, x.p) + candidateValue(w, clubId, x.p, x.seen, gd.horizon, value?.idle ? 0 : x.terms.salary + (x.cost - x.terms.salary) * Math.max(1, x.terms.years) / YOUNG.FEE_SPREAD_YEARS, Math.max(0, s.left - s.openFrom) / Math.max(1, plan.players), x.fit)
      + (rules.young && yValue > 0 && fillsNeed(x.p, need, forSeason, nation) ? yValue * countingShare(x.p, inSeason ? 1 : years(x.p), forSeason, nation, rules.young) : 0) }))
      .sort((a, b) => b.value - a.value)[0];
    if (!pick) {
      // Warum bleibt der Platz offen? Budget = es gäbe einen passenden Spieler, aber keinen bezahlbaren
      if (!ownOnly) probe({ kind: 'slot', club: clubId, option: slot.line, chosen: false, cost: Math.round(slot.to), reason: !all.length ? 'kein Kandidat' : all.some(suits) ? 'Budget' : 'kein Passender', slot: slot.id, data: { season: forSeason } });
      tries.set(slot.id, SP.TRIES);
      continue;
    }
    const swap = stars && tierOf(slot) === 1 ? forSuccess(w, clubId, pick.terms) : null;
    // Prämie für den Erfolg (L62): solange sie aus dem bezahlt werden kann, was der Erfolg einbringt, und der Preis mit ihr noch in den Platz passt
    const price = swap ? swap.salary - pick.terms.salary + bonusCost(w, clubId, swap.bonus) : 0;
    const due = (k: 'final' | 'title') => (swap ? promised(k) + (swap.bonus.final ?? 0) + (k === 'title' ? swap.bonus.title ?? 0 : 0) : 0);
    const fair = !!swap && due('final') <= stars!.final && due('title') <= stars!.title && pick.cost + price <= limitFor(pick);
    const terms = startOf(w, clubId, forSeason, pick.p, fair ? swap! : pick.terms);
    let res = submitOffer(w, pick.p.id, clubId, terms);
    // Der Berater nennt, was fehlt: Passt das in den Platz, geht der Verein darauf ein
    const ask = res.response.demand;
    if (ask !== undefined && ask > terms.salary && pick.cost + (fair ? price : 0) + ask - terms.salary <= limitFor(pick)) res = submitOffer(res.world, pick.p.id, clubId, { ...terms, salary: ask, years: terms.years > 1 && ask > s.longLeft ? 1 : terms.years });
    const ok = res.response.kind === 'interested' || res.response.kind === 'accepted';
    probe({ kind: 'offer', club: clubId, option: contractedTo(pick.p, clubId) ? 'Verlängerung' : 'Neuzugang', chosen: ok, cost: pick.cost, reason: `Plan ${slot.line}: ${res.response.kind}`, ref: pick.p.id, slot: slot.id, data: { season: forSeason } });
    if (!ok) {
      w = { ...w, market: res.world.market };
      tries.set(slot.id, (tries.get(slot.id) ?? 0) + 1); failed.add(pick.p.id);
      continue;
    }
    w = res.world;
    // Gezielt für einen fremden Platz geholt: Er behält ihn, sonst suchte der Verein für denselben Platz noch einmal (B-66)
    if (positionsOn() && fixedPos(slot.pos) && slot.pos !== pick.p.position) w = updatePlan(w, clubId, (pl) => ({ ...pl, seats: { ...pl.seats, [slot.id]: pick.p.id } }));
    if (slot.out) w = updatePlan(w, clubId, (pl) => ({ ...pl, swaps: pl.swaps.map((x) => (x.out === slot.out ? { ...x, in: pick.p.id } : x)) }));
    if (pick.p.contract && res.response.kind === 'interested' && isHuman(clubOf(w, pick.p.contract.clubId))) {
      w = { ...w, market: marketNews(w.market, { date: w.date, text: `${club.name} bietet für euren Spieler ${pick.p.firstName} ${pick.p.lastName}.`, kind: 'offer', mine: true, topic: 'market.bid' }) };
    }
  }
  const end = standing(w, clubOf(w, clubId)!, forSeason);
  return updatePlan(w, clubId, (pl) => ({ ...pl, slots: end.slots, spare: Math.round(end.left - slotCost(end.slots.filter((x) => !x.playerId), 'mid')) }));
}
