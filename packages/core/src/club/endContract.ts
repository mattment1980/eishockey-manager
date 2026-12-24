/**
 * Aufhebungsvertrag zum Saisonende (K-22 L25, L26): Ein laufender Vertrag endet mit dieser Saison statt später. Gilt für Manager und KI gleich.
 *  - jederzeit möglich, der Spieler bleibt bis zum Saisonende und zählt danach wie einer mit auslaufendem Vertrag (Kaderplan, Budget, Markt)
 *  - die Abfindung wird sofort bezahlt und muss vom Konto gedeckt sein – so steckt sie nie als offene Last im nächsten Plan
 *  - derselbe Verein kann ihn danach nicht neu verpflichten
 * Die KI nutzt das nur zur Saisonbilanz, nur mit Geld über ihrer Reserve und nur, wenn am Markt ein klar stärkerer, bezahlbarer Ersatz steht.
 */
import type { Player, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';
import { UTILITY } from '../config/market.ts';
import { SLOT_PLAN as SP } from '../config/k22.ts';
import { LEAD, SQUAD } from '../config/lead.ts';
import {
  bookExpense, clubOf, contractCost, contractedTo, endsWithSeason, fmtK, group, homeNation, isHuman, isImportDE, k22Market, myNews, addNews, nextLeagueOf, playerIndex, probe, rulesOfFor, updatePlayer,
} from '../base/index.ts';
import { feeFor, marketNews, marketPlayers, youngNeed } from '../market/index.ts';
import { slotGroup } from '../lead/index.ts';
import { aiPerceived } from '../people/index.ts';
import { planClubs, signedFor } from './clubPlan.ts';
import { offerable, standardTerms } from './terms.ts';

/** Abfindung: Anteil der Kosten aller Saisons nach der laufenden */
export function endContractFee(world: World, p: Player): number {
  const years = p.contract ? Math.max(0, p.contract.untilSeason - world.season) : 0;
  return p.contract ? Math.round((contractCost(p.contract) * years * LEAD.RELEASE_FEE_FORCED) / 1000) * 1000 : 0;
}

/** Vertrag zum Saisonende aufheben; Fehlertext, wenn es nicht geht */
export function endContract(world: World, clubId: string, playerId: string): { world: World; error?: string } {
  const club = clubOf(world, clubId), p = world.players.find((x) => x.id === playerId);
  if (!club || !p || p.youth || !contractedTo(p, clubId)) return { world, error: 'Nicht möglich.' };
  if (p.nextContract) return { world, error: 'Er hat schon für die nächste Saison unterschrieben.' };
  if (endsWithSeason(world, p)) return { world, error: 'Sein Vertrag endet ohnehin mit dieser Saison.' };
  const fee = endContractFee(world, p);
  if (club.finances.balance < fee) return { world, error: `Die Abfindung von ${fmtK(fee)} ist sofort fällig – so viel ist nicht auf dem Konto.` };
  let w = bookExpense(world, clubId, 'salaries', fee, 'release');
  w = updatePlayer(w, playerId, (x) => ({ ...x, contract: { ...x.contract!, untilSeason: world.season } }));
  const cred = Math.max(0, (w.market.credibility[clubId] ?? UTILITY.CREDIBILITY_START) - LEAD.CRED_NEGOTIATED);
  w = { ...w, market: { ...w.market, credibility: { ...w.market.credibility, [clubId]: cred }, blocked: [...w.market.blocked, `${playerId}:${clubId}`] } };
  const name = `${p.firstName} ${p.lastName}`;
  w = isHuman(club)
    ? addNews(w, [myNews(world.date, `Aufhebungsvertrag mit ${name}: Er verlässt euch zum Saisonende. Abfindung: ${fmtK(fee)}, sofort bezahlt.`, 'market.league')])
    : { ...w, market: marketNews(w.market, { date: w.date, kind: 'info', mine: false, topic: 'market.league', text: `${club.name} und ${name} trennen sich zum Saisonende.` }) };
  return { world: w };
}

/** Ein KI-Verein: Verträge aufheben, solange Ersatz, freies Budget (`plan.spare`) und Geld über der Reserve reichen; bester Nutzen je Euro zuerst */
function endForUpgrade(w0: World, clubId: string): World {
  let w = w0;
  const club = clubOf(w, clubId)!, plan = club.plan!, gd = club.lead!.guide, season = plan.season;
  let spare = plan.spare;
  const rules = rulesOfFor(w, clubId, season), nation = homeNation(w, clubId), level = nextLeagueOf(w, clubId).level;
  const seen = (p: Player) => aiPerceived(w0, clubId, p) / 10;
  const can = offerable(w, club, season);
  const pool = marketPlayers(w, clubId).filter((p) => can(p) && !contractedTo(p, clubId)).map((p) => {
    const terms = standardTerms(w0, p, club, 1, gd, true);
    return { p, q: seen(p), cost: terms.salary + Math.round(feeFor(w0, p, clubId, season) / Math.max(1, terms.years)) };
  });
  const maxContract = plan.players * SQUAD.MAX_CONTRACT[gd.hedge], gain = AI_MONEY.UPGRADE_MARGIN / 10;
  const used = new Set<string>();
  for (;;) {
    const cash = clubOf(w, clubId)!.finances.balance - Math.max(0, club.lead!.lower);
    const byId = playerIndex(w), squad = signedFor(w, clubId, season).map((x) => x.p);
    const imports = squad.filter(isImportDE).length;
    const young = youngNeed(squad, rules.young, level, season, nation).open;
    let best: { out: Player; in: string; extra: number; value: number } | null = null;
    for (const s of plan.slots) {
      const p = s.playerId ? byId.get(s.playerId) : undefined;
      if (!p || !contractedTo(p, clubId) || p.contract.untilSeason < season || p.nextContract) continue;
      const q = seen(p), fee = endContractFee(w, p);
      if (s.q - q < gain || fee > cash) continue;
      // Pflichtplätze junger Deutscher bleiben besetzt
      if (rules.young && youngNeed(squad.filter((x) => x.id !== p.id), rules.young, level, season, nation).open > young) continue;
      for (const c of pool) {
        const extra = c.cost - s.salary;
        if (used.has(c.p.id) || group(c.p.position) !== slotGroup(s.line) || c.q - q < gain || c.q < s.q - SP.RANGE || c.cost > Math.min(s.to, maxContract) || extra > spare) continue;
        if (isImportDE(c.p) && imports - (isImportDE(p) ? 1 : 0) >= rules.importSlotsRoster) continue;
        const value = (c.q - q) / Math.max(1, fee + Math.max(0, extra));
        if (!best || value > best.value) best = { out: p, in: c.p.id, extra, value };
      }
    }
    if (!best) return w;
    const r = endContract(w, clubId, best.out.id);
    if (r.error) return w;
    probe({ kind: 'release', club: clubId, option: 'Aufhebung', chosen: true, value: best.value, cost: endContractFee(w, best.out), ref: best.out.id });
    w = r.world; used.add(best.in); spare -= Math.max(0, best.extra);
  }
}

/** Saisonbilanz, nach dem Plan der Phase II: KI-Vereine machen Plätze für stärkere Spieler frei und planen danach neu */
export function aiEndContracts(world: World): World {
  if (!k22Market()) return world;
  let w = world;
  const changed = new Set<string>();
  for (const c of world.clubs) {
    if (c.controller.type !== 'ai' || !c.matchplan || !c.plan || c.plan.season <= world.season || !c.lead || c.lead.stage >= 1 || c.finances.frozen || c.finances.restructuring) continue;
    const next = endForUpgrade(w, c.id);
    if (next !== w) { w = next; changed.add(c.id); }
  }
  return changed.size ? planClubs(w, 2, world.season + 1, changed) : w;
}
