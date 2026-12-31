/**
 * Ersatz für Stammspieler, die mitten in der Saison gehen (K-22 L57). Bis zur Vorplanung füllt der Kaderplan freie Plätze; danach plant er schon die nächste
 * Saison. Dann holt der Verein bis zum Wechselschluss einen Vereinslosen mit Vertrag bis Saisonende, höchstens für das frei gewordene Gehalt.
 */
import type { World } from '@ehm/schema';
import { SQUAD } from '../config/lead.ts';
import { clubOf, compOf, contractCost, group, overall, positionsOn, probe } from '../base/index.ts';
import { marketPlayers, submitOffer } from '../market/index.ts';
import { openLeavers, seatStrength, starters } from '../lead/index.ts';
import { aiPerceived } from '../people/index.ts';
import { offerable, standardTerms } from './terms.ts';

/** Montags je KI-Verein: für jeden offenen Abgang den besten passenden Vereinslosen fragen */
export function replaceLeavers(world: World, clubId: string): World {
  let w = world;
  const club = clubOf(w, clubId)!, comp = compOf(w, clubId);
  if (!club.lead || club.lead.stage >= 1 || club.finances.frozen || club.finances.restructuring || !comp || comp.finished || w.date > comp.transferDeadline) return w;
  for (const x of openLeavers(w, club)) {
    const slot = `${x.date}|${x.group}|${x.q}`;
    // Wer jetzt auf dem Platz steht: Ein Neuer muss stärker sein als der Letzte unter den Stammspielern
    const now = starters(w, clubId, x.group), last = now.length < SQUAD.REQUEST_STARTERS[x.group] ? 0 : overall(now[now.length - 1]);
    const fits = marketPlayers(w, clubId).filter((p) => !p.contract && group(p.position) === x.group).filter(offerable(w, club, w.season))
      // Stärke auf der Position des Abgangs; wer dort zu Hause ist, hat Vorrang (B-66)
      .map((p) => ({ p, home: !positionsOn() || !x.pos || p.position === x.pos, seen: aiPerceived(w, clubId, p) * (x.pos ? seatStrength(p, x.pos) / (overall(p) / 10) : 1), terms: { ...standardTerms(w, p, club, 1, club.lead!.guide, false), years: 1 } }))
      .filter((c) => c.seen >= x.q - SQUAD.REPLACE_WITHIN * 10 && c.seen > last).sort((a, b) => Number(b.home) - Number(a.home) || b.seen - a.seen);
    const paid = fits.filter((c) => contractCost(c.terms) <= x.cost);
    let done = false;
    for (const c of paid.slice(0, SQUAD.REPLACE_TRIES)) {
      const r = submitOffer(w, c.p.id, clubId, c.terms), kind = r.response.kind;
      w = { ...w, market: r.world.market };
      if (kind !== 'interested' && kind !== 'accepted') continue;
      w = r.world; done = true;
      probe({ kind: 'offer', club: clubId, option: 'Ersatz Abgang', chosen: true, value: c.seen - x.q, cost: contractCost(c.terms), reason: kind, ref: c.p.id, slot });
      break;
    }
    if (!done) probe({ kind: 'offer', club: clubId, option: 'Ersatz Abgang', chosen: false, cost: x.cost, reason: !fits.length ? 'kein Passender' : !paid.length ? 'zu teuer' : 'abgelehnt', slot });
  }
  return w;
}
