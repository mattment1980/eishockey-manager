/**
 * Der Markt führt den Kaderplan aus (K-22 Schritt 2, L7, L8, L11): Gerüst zuerst, dann Breite, dann Ergänzung.
 *  - Angebot ist die Forderung des Spielers, wenn sie in die Spanne des Platzes und ins Budget passt
 *  - alle anderen offenen Plätze behalten immer mindestens ihr „von“
 *  - im Wettbewerb bessert der Verein bis „bis“ nach, für Gerüstplätze auch darüber – die übrigen Plätze schrumpfen dann
 *  - nach jedem Angebot werden Rest und offene Plätze neu gerechnet
 *  - Mehrjahresverträge nur aus dauerhaft tragbarem Geld (ohne `oneYear`)
 */
import type { Club, PlanSlot, Player, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';
import { SLOT_PLAN as SP, type PlanLine } from '../config/k22.ts';
import { SQUAD } from '../config/lead.ts';
import { DECISION } from '../config/market.ts';
import { YOUNG } from '../config/young.ts';
import {
  addDays, clubOf, contractedTo, group, homeNation, isHuman, isImportDE, levelOfClub, nextLeagueOf, overall, playerIndex, probe, rulesOfFor, updateClub,
} from '../base/index.ts';
import { countingShare, feeFor, fillsNeed, marketNews, marketPlayers, offerUtility, reservation, slotValue, submitOffer, tendency, withdrawOffer, youngNeed } from '../market/index.ts';
import { assignSlots, balanceSlots, contractYears, emptySlots, leagueBest, markSwaps, slotCost, slotGroup, topPrice } from '../lead/index.ts';
import { aiPerceived } from '../people/index.ts';
import { payrollFor } from './restructuring.ts';
import { candidateValue } from './candidate.ts';
import { signedFor } from './squadPlan.ts';
import { endContractFee, feesOf } from './endContract.ts';
import { offerable, raiseOffer, standardTerms, startOf } from './terms.ts';

type Committed = { p: Player; salary: number; long: boolean };
const tierOf = (s: PlanSlot) => SP.TIER[s.line as PlanLine];

/** Stand des Plans: Verträge und offene Angebote auf die Plätze gesetzt, offene Plätze neu bemessen, Restgeld */
function standing(w: World, club: Club, forSeason: number) {
  const plan = club.plan!;
  const byId = playerIndex(w);
  const offers = w.market.offers.filter((o) => o.clubId === club.id && o.status === 'open');
  // Austausch (L30): Wer ersetzt werden soll, gibt seinen Platz schon frei. Gebote dafür erst nach der Saisonbilanz; bis dahin nur geplant
  const signed = signedFor(w, club.id, forSeason), stays = new Set(signed.map((x) => x.p.id));
  const outs = (plan.phase === 2 && forSeason > w.season ? plan.swaps : plan.slots.flatMap((s) => (s.out ? [{ out: s.out, in: null }] : []))).filter((s) => stays.has(s.out));
  const leaving = new Map(outs.map((s) => [s.out, s.in]));
  const have: Committed[] = [
    ...signed.filter((x) => !leaving.has(x.p.id)).map((x) => ({ ...x, long: (x.p.nextContract && forSeason > w.season ? x.p.nextContract : x.p.contract!).untilSeason > forSeason })),
    ...offers.map((o) => ({ p: byId.get(o.playerId)!, salary: o.terms.salary, long: o.terms.years > 1 })),
  ];
  // Sagt der umworbene Ersatz ab, bleibt der alte Spieler: das höhere der beiden Gehälter ist gebunden
  const spent = have.reduce((t, x) => t + x.salary, 0)
    + outs.reduce((t, s) => t + (s.in ? Math.max(0, byId.get(s.out)!.contract!.salary - (have.find((x) => x.p.id === s.in)?.salary ?? 0)) : 0), 0);
  let left = plan.players - spent;
  // Sanierungsfall: für die neue Saison nur bis zum Sanierungsziel verpflichten
  const rs = club.finances.restructuring;
  if (rs && rs.season === forSeason) left = Math.min(left, rs.target - payrollFor(w, club.id, forSeason) - offers.reduce((t, o) => t + o.terms.salary, 0));
  const rating = new Map(have.map((x) => [x.p.id, overall(x.p) / 10]));
  const best = leagueBest(w, w.clubs.filter((c) => c.matchplan && c.leagueId === club.leagueId).map((c) => c.id));
  const placed = assignSlots(emptySlots(w, club, plan.strength), have).slots;
  const toSwap = outs.filter((s) => !s.in).map((s) => byId.get(s.out)!);
  const at = (save: boolean) => markSwaps(balanceSlots(w, placed, plan.strength, (id) => rating.get(id) ?? 0, best, save).slots, toSwap);
  let slots = at(false);
  const openFrom = (xs: PlanSlot[]) => slotCost(xs.filter((s) => !s.playerId), 'from');
  if (openFrom(slots) > left) slots = at(true);
  return { have, offers, left, slots, openFrom: openFrom(slots), longLeft: plan.players - plan.oneYear - have.reduce((t, x) => t + (x.long ? x.salary : 0), 0) };
}

export function planRound(world: World, clubId: string, forSeason: number): World {
  let w = world;
  const club = clubOf(w, clubId)!;
  const plan = club.plan!, gd = club.lead!.guide, inSeason = forSeason === w.season;
  const rules = rulesOfFor(w, clubId, forSeason);
  const maxContract = plan.players * SQUAD.MAX_CONTRACT[gd.hedge];
  // Eskalation (P-09): ab Stufe 1 nur bis zur Mindestbesetzung
  const capped = club.lead!.stage >= 1 || club.finances.frozen, bidder = capped ? 0 : gd.pay;
  // Pflichtplätze ab Juli (L38)
  const late = !inSeason && w.date >= `${forSeason}-${SP.MUST_FROM}`;

  // 1. Nachbessern, wenn ein anderer Verein vorne liegt oder das Angebot den Spieler noch nicht überzeugt (L8): bis zum „bis“ des Platzes, bei einem
  // stärkeren Spieler bis zum „bis“ seiner Stärke; darüber nur nach Bietertyp (L41). Geht nicht mehr, zieht der Verein zurück
  // und sucht einen anderen, statt den Platz zu blockieren (L37)
  for (const o of w.market.offers.filter((x) => x.clubId === clubId && x.status === 'open')) {
    const p = playerIndex(w).get(o.playerId)!;
    const behind = tendency(w, p, clubId).code === 'behind', unsure = offerUtility(w, p, clubId, o.terms, o.forSeason) < reservation(w, p);
    if (!behind && !unsure) continue;
    const s = standing(w, clubOf(w, clubId)!, forSeason);
    const slot = s.slots.find((x) => x.playerId === p.id);
    const raise = Math.max(500, Math.round((o.terms.salary * SP.RAISE) / 500) * 500), next = o.terms.salary + raise;
    const g = group(p.position), q = overall(p) / 10, imp = isImportDE(p);
    const bis = slot ? Math.max(slot.to, topPrice(w, Math.max(q, imp ? slot.q : 0), g, imp)) : 0;
    // Bietertyp (L41): im Wettbewerb um einen Gerüstspieler darf der Verein für wenige Spieler über „bis“ gehen
    const over = clubOf(w, clubId)!.plan!.over.filter((id) => id !== p.id && s.have.some((x) => x.p.id === id));
    const star = slot && behind && tierOf(slot) === 1 && over.length < SP.BID_COUNT[bidder];
    const top = star ? Math.max(bis, topPrice(w, Math.max(slot.q, q) + SP.BID_OVER[bidder], g, imp)) : bis;
    if (slot && next <= maxContract && raise <= s.left - s.openFrom && next <= top) {
      w = raiseOffer(w, club, o.id, raise);
      if (next > bis) w = updateClub(w, clubId, (c) => ({ ...c, plan: { ...c.plan!, over: [...over, p.id] } }));
    }
    else if (unsure) w = withdrawOffer(w, p.id, clubId);
  }

  // 2. Offene Plätze füllen
  const can = offerable(w, club, forSeason);
  const level = forSeason > w.season ? nextLeagueOf(w, clubId).level : levelOfClub(w, clubId);
  const nation = homeNation(w, clubId);
  let pool: { p: Player; seen: number }[] | null = null;
  // Wer das letzte Angebot des Vereins ausgeschlagen hat, wird eine Weile nicht wieder gefragt
  const pause = addDays(w.date, -DECISION.AGAIN);
  const needed = new Map((plan.need !== undefined && plan.need < plan.strength ? emptySlots(w, club, plan.need) : []).map((x) => [x.id, x.q]));
  const tries = new Map<string, number>(), failed = new Set(w.market.offers.filter((o) => o.clubId === clubId && o.status === 'withdrawn' && o.date > pause).map((o) => o.playerId));
  for (let n = 0; n < SP.OFFERS_WEEK; n++) {
    const s = standing(w, clubOf(w, clubId)!, forSeason);
    const count = (g: string) => s.have.filter((x) => group(x.p.position) === g).length;
    // Abfindungen nur aus dem Betrag, den die Vereinsführung freigegeben hat (L40)
    const cash = plan.severance - feesOf(w, clubOf(w, clubId)!.plan!.swaps, true);
    const swappable = (x: PlanSlot) => plan.phase === 2 && !inSeason && endContractFee(w, playerIndex(w).get(x.out!)!) <= cash;
    const open = s.slots.filter((x) => !x.playerId && (!x.out || swappable(x)) && !(capped && count(slotGroup(x.line)) >= AI_MONEY.CUT_KEEP[slotGroup(x.line)]));
    // Phase I Gerüst, II Breite, III Ergänzung; steht eine Stufe, darf die nächste beginnen
    const reach = Math.max(plan.phase, ...open.length ? [Math.min(...open.map(tierOf))] : [3]);
    const slot = open.filter((x) => tierOf(x) <= reach && (tries.get(x.id) ?? 0) < SP.TRIES).sort((a, b) => tierOf(a) - tierOf(b) || b.q - a.q)[0];
    if (!slot || s.have.length >= Math.min(AI_MONEY.ROSTER_CAP, rules.maxRoster)) break;
    pool ??= marketPlayers(w, clubId).filter(can).map((p) => ({ p, seen: aiPerceived(w, clubId, p) }));
    const g = slotGroup(slot.line);
    const room = Math.min(maxContract, s.left - (s.openFrom - slot.from));
    const limitFor = (p: Player) => Math.min(room, isImportDE(p) ? Math.max(slot.to, topPrice(w, slot.q, g, true)) : slot.to);
    // Über dem Mindestkader nimmt der Verein das Beste, was der Markt hergibt: Passen muss ein Spieler nur zur Reihe, die das Ziel verlangt (L45)
    const least = Math.min(slot.q, needed.get(slot.id) ?? slot.q);
    const imports = s.have.filter((x) => isImportDE(x.p)).length;
    const need = youngNeed(s.have.map((x) => x.p), rules.young, level, forSeason, nation);
    const yValue = rules.young && need.open > 0 ? slotValue(w, club, level, playerIndex(w)) : 0;
    const years = (p: Player) => contractYears(w, p, clubId, gd);
    const taken = new Set(s.have.map((x) => x.p.id));
    const cands = pool.filter(({ p }) => group(p.position) === g && !taken.has(p.id) && !failed.has(p.id) && (!isImportDE(p) || imports < rules.importSlotsRoster))
      .map(({ p, seen }) => {
        let terms = standardTerms(w, p, club, 1, gd, !inSeason);
        if (terms.years > 1 && terms.salary > s.longLeft) terms = { ...terms, years: 1 };
        const cost = terms.salary + Math.round(feeFor(w, p, clubId, forSeason) / Math.max(1, terms.years));
        return { p, seen, terms, cost };
      }).filter((x) => x.cost <= limitFor(x.p));
    // Solange noch Zeit ist, wartet der Verein auf einen Spieler, der zum Platz passt; in Phase III und bei Pflichtplätzen ab Juli nimmt er den besten bezahlbaren
    // Ersatz für einen Spieler unter Vertrag muss dazu klar stärker sein als er
    const old = slot.out ? aiPerceived(w, clubId, playerIndex(w).get(slot.out)!) + AI_MONEY.UPGRADE_MARGIN : 0;
    const fitting = cands.filter((x) => x.seen / 10 >= least - SP.RANGE && x.seen >= old);
    const list = fitting.length || slot.out || (plan.phase < 3 && !(late && count(g) < AI_MONEY.CUT_KEEP[g])) ? fitting : cands;
    const pick = list.map((x) => ({ ...x, value: candidateValue(w, clubId, x.p, x.seen, gd.horizon, x.terms.salary + (x.cost - x.terms.salary) * Math.max(1, x.terms.years) / YOUNG.FEE_SPREAD_YEARS, Math.max(0, s.left - s.openFrom) / Math.max(1, plan.players))
      + (rules.young && yValue > 0 && fillsNeed(x.p, need, forSeason, nation) ? yValue * countingShare(x.p, inSeason ? 1 : years(x.p), forSeason, nation, rules.young) : 0) }))
      .sort((a, b) => b.value - a.value)[0];
    if (!pick) { tries.set(slot.id, SP.TRIES); continue; }
    const terms = startOf(w, clubId, forSeason, pick.p, pick.terms);
    let res = submitOffer(w, pick.p.id, clubId, terms);
    // Der Berater nennt, was fehlt: Passt das in den Platz, geht der Verein darauf ein
    const ask = res.response.demand;
    if (ask !== undefined && ask > terms.salary && pick.cost + ask - terms.salary <= limitFor(pick.p)) res = submitOffer(res.world, pick.p.id, clubId, { ...terms, salary: ask });
    const ok = res.response.kind === 'interested' || res.response.kind === 'accepted';
    probe({ kind: 'offer', club: clubId, option: contractedTo(pick.p, clubId) ? 'Verlängerung' : 'Neuzugang', chosen: ok, cost: pick.cost, reason: `Plan ${slot.line}: ${res.response.kind}`, ref: pick.p.id });
    if (!ok) {
      w = { ...w, market: res.world.market };
      tries.set(slot.id, (tries.get(slot.id) ?? 0) + 1); failed.add(pick.p.id);
      continue;
    }
    w = res.world;
    if (slot.out) w = updateClub(w, clubId, (c) => ({ ...c, plan: { ...c.plan!, swaps: c.plan!.swaps.map((x) => (x.out === slot.out ? { ...x, in: pick.p.id } : x)) } }));
    if (pick.p.contract && res.response.kind === 'interested' && isHuman(clubOf(w, pick.p.contract.clubId))) {
      w = { ...w, market: marketNews(w.market, { date: w.date, text: `${club.name} bietet für euren Spieler ${pick.p.firstName} ${pick.p.lastName}.`, kind: 'offer', mine: true, topic: 'market.bid' }) };
    }
  }
  const end = standing(w, clubOf(w, clubId)!, forSeason);
  return updateClub(w, clubId, (c) => ({ ...c, plan: { ...c.plan!, slots: end.slots, spare: Math.round(end.left - slotCost(end.slots.filter((x) => !x.playerId), 'mid')) } }));
}
