/**
 * Aufhebungsvertrag zum Saisonende (K-22 L25, L26, L30): Ein laufender Vertrag endet mit dieser Saison statt später. Gilt für Manager und KI gleich.
 *  - jederzeit möglich, der Spieler bleibt bis zum Saisonende und zählt danach wie einer mit auslaufendem Vertrag (Kaderplan, Budget, Markt)
 *  - die Abfindung wird sofort bezahlt und muss vom Konto gedeckt sein – so steckt sie nie als offene Last im nächsten Plan
 *  - derselbe Verein kann ihn danach nicht neu verpflichten
 * Die KI plant Austausche zur Saisonbilanz (`clubPlan.ts`), sucht zuerst den Ersatz (`planMarket.ts`) und hebt erst nach dessen Zusage auf.
 */
import type { ClubPlan, Player, World } from '@ehm/schema';
import { UTILITY } from '../config/market.ts';
import { LEAD } from '../config/lead.ts';
import {
  addNews, bookExpense, clubOf, contractCost, contractedTo, endsWithSeason, fmtK, isHuman, leavesAfter, myNews, overall, playerIndex, probe, updatePlan, updatePlayer, waiverEnded,
} from '../base/index.ts';
import { marketNews } from '../market/index.ts';

/** Abfindung: Anteil der Kosten aller Saisons nach der laufenden, zum vollen Gehalt (ein Gehaltsverzicht endet mit der Saison) */
export function endContractFee(world: World, p: Player): number {
  const years = p.contract ? Math.max(0, p.contract.untilSeason - world.season) : 0;
  return p.contract ? Math.round((contractCost(waiverEnded(p.contract)) * years * LEAD.RELEASE_FEE_FORCED) / 1000) * 1000 : 0;
}

/** Vertrag zum Saisonende aufheben; Fehlertext, wenn es nicht geht */
export function endContract(world: World, clubId: string, playerId: string): { world: World; error?: string } {
  const club = clubOf(world, clubId), p = world.players.find((x) => x.id === playerId);
  if (!club || !p || p.youth || !contractedTo(p, clubId)) return { world, error: 'Nicht möglich.' };
  if (p.nextContract) return { world, error: 'Er hat schon für die nächste Saison unterschrieben.' };
  if (endsWithSeason(world, p) || leavesAfter(world, p)) return { world, error: 'Sein Vertrag endet ohnehin mit dieser Saison.' };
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

/** Abfindungen für geplante Austausche (`pending` = nur mit laufendem Angebot an den Ersatz) */
export function feesOf(world: World, swaps: ClubPlan['swaps'], pending = false): number {
  const byId = playerIndex(world);
  return swaps.reduce((t, s) => { const p = byId.get(s.out); return p && (!pending || s.in) ? t + endContractFee(world, p) : t; }, 0);
}

/** Täglich nach den Entscheidungen der Spieler: Hat der Ersatz fest zugesagt, endet der alte Vertrag; hat er abgesagt, sucht der Verein weiter (L30) */
export function settleSwaps(world: World): World {
  let w = world;
  for (const c of world.clubs) {
    const plan = c.plan;
    if (!plan?.swaps?.some((s) => s.in) || plan.season <= world.season) continue;
    const byId = playerIndex(w), open = new Set(w.market.offers.filter((o) => o.clubId === c.id && o.status === 'open').map((o) => o.playerId));
    const swaps: typeof plan.swaps = [];
    let severance = plan.severance;
    for (const s of plan.swaps) {
      const next = s.in ? byId.get(s.in) : undefined;
      if (s.in && next?.nextContract?.clubId === c.id) {
        const p = byId.get(s.out), fee = p ? endContractFee(w, p) : 0, r = endContract(w, c.id, s.out);
        probe({ kind: 'release', club: c.id, option: 'Aufhebung', chosen: !r.error, value: p ? (overall(next) - overall(p)) / 10 : 0, cost: fee, ref: s.out });
        w = r.world;
        if (!r.error) severance = Math.max(0, severance - fee);
      } else swaps.push(s.in && !open.has(s.in) ? { ...s, in: null } : s);
    }
    w = updatePlan(w, c.id, (pl) => ({ ...pl, swaps, severance }));
  }
  return w;
}
