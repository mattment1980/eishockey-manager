import { fitFace } from '../base/index.ts';
import type { World, Player, News, Club } from '@ehm/schema';
import { endsWithSeason, leavesAfter, rulesOf, rulesOfFor, nextLeagueOf, homeNation, payFactorOf } from '../base/index.ts';
import { YOUNG } from '../config/young.ts';
import { COSTS } from '../config/economy.ts';
import { youngClass, type YoungSlots } from '../base/index.ts';
import { youngNeed, fillsNeed, afterSigning, slotAlternative, fourthLineLevel } from '../market/index.ts';
import { contractedTo, contractSquadOf, rosterCount } from '../base/index.ts';
import { overall } from '../base/index.ts';
import { makeContract } from '@ehm/schema';
import { toDisplay } from '../base/index.ts';
import { addNews } from '../base/index.ts';
import { humanClubIds } from '../base/index.ts';
import { YOUTH } from '../config/development.ts';
import { estimate, estimateRelSd } from '../base/index.ts';
import { expectedPositive, chancePositive } from '../base/index.ts';
import { seasonAge } from '../base/index.ts';
import { fixturesOfClub } from '../base/index.ts';
import { probe, talentsOn } from '../base/index.ts';
import { posGroup } from '../base/index.ts';
import { groupRoom } from '../lead/index.ts';
import { HORIZON_WEIGHT } from '../config/lead.ts';

/**
 * Nachwuchsjahrgang: Jeder Verein bekommt im Sommer (Phase „Sommertraining“) einige 16- bis 17-Jährige
 * aus dem eigenen Nachwuchs. Sie können einen Fördervertrag bekommen oder werden freigegeben
 * (dann sind sie vereinslos und für alle auf dem Markt). KI-Vereine entscheiden sofort,
 * der Manager bis zum Saisonwechsel – danach werden übrige Talente automatisch freigegeben.
 * Erzeugt werden die Spieler in `packages/data` (Generator), hier stehen nur die Regeln.
 */

export { YOUTH };

/** Talente aus dem Jahrgang eines Vereins, die noch auf eine Entscheidung warten */
export const youthOf = (world: World, clubId: string): Player[] => world.players.filter((p) => p.youthClub === clubId && !p.contract && !p.youth);

/** Qualität des Nachwuchses eines Vereins (Anzeige 1–20): bester Entwicklungstrainer */
export function academyRating(world: World, clubId: string): number {
  const devs = world.staff.filter((s) => contractedTo(s, clubId) && s.role !== 'scout').map((s) => toDisplay(s.ratings.development));
  return devs.length ? Math.max(...devs) : 8;
}

/**
 * Fördervertrag geben; Fehlertext, wenn der Kader voll ist. Der Ausbildungsverein bleibt vermerkt (Eigengewächs, B-10 / P-09).
 * `overCap` (O-40 d, nur KI): über die Kadergrenze, weil das Talent zum Saisonstart per Förderlizenz zum Partner geht (zählt dann nicht).
 */
export function signYouth(world: World, playerId: string, fromSeason = world.season + 1, overCap = false): { world: World; error?: string } {
  const p = world.players.find((x) => x.id === playerId);
  if (!p || !p.youthClub || p.contract) return { world, error: 'Kein offenes Nachwuchstalent.' };
  const clubId = p.youthClub;
  const rules = rulesOf(world, clubId);
  if (!overCap && rosterCount(world, clubId, fromSeason) >= rules.maxRoster) return { world, error: `Kader für die nächste Saison ist voll (${rules.maxRoster} Spieler).` };
  const contract = makeContract({ clubId, salary: YOUTH.SALARY, untilSeason: fromSeason + YOUTH.YEARS - 1, role: 'prospect', fromSeason, youth: fromSeason });
  const pf = fitFace(world, clubId, p);
  return { world: { ...world, players: world.players.map((x) => (x.id === playerId ? { ...pf, contract, youthClub: clubId } : x)) } };
}

/** Talent freigeben: wird vereinslos */
export function releaseYouth(world: World, playerId: string): World {
  return { ...world, players: world.players.map((x) => (x.id === playerId && !x.contract ? { ...x, youthClub: null } : x)) };
}

/** KI-Verein: die vielversprechendsten Talente übernehmen, den Rest freigeben */
export function aiYouthDecisions(world: World, clubId: string): World {
  let w = world;
  const club = world.clubs.find((c) => c.id === clubId);
  // P-09 E20 (Baustein 5): Potenzial der eigenen Talente schätzt der Nachwuchstrainer; E12 (Baustein 3): der Zeithorizont bestimmt die Zahl
  const pot = (p: Player) => (estimate(world, clubId, 'youth', `talent:${p.id}`, p.hidden.potential));
  const keepN = club?.lead ? YOUTH.AI_KEEP + (club.lead.guide.horizon === 2 ? 1 : 0) : YOUTH.AI_KEEP;
  // K-18 4d: in Ligen mit Pflichtplätzen Übernahme nach Wert über die Laufzeit statt fester Zahl (Liga 3 unverändert)
  // 4h: nach den Regeln der Liga der kommenden Saison (der Jahrgang fällt im Sommer vor dem Saisonwechsel)
  const rule = club ? rulesOfFor(world, clubId, world.season + 1).young : undefined;
  // Ohne Pflichtplätze (Liga 3) gilt dieselbe Rechnung, nur ohne deren Wert
  if (club && (rule || talentsOn('KEEP'))) return aiKeepByValue(world, club, rule ?? { u23: 0, u21: 0, u24: 0 }, pot);
  const list = youthOf(w, clubId).map((p) => ({ p, v: pot(p) })).sort((a, b) => b.v - a.v);
  list.forEach(({ p, v }, i) => {
    const keep = i < keepN && v >= 110;
    if (keep) {
      const r = signYouth(w, p.id);
      w = r.error ? releaseYouth(w, p.id) : r.world;
    } else w = releaseYouth(w, p.id);
  });
  return w;
}

/**
 * K-18 4d Übernahme nach Wert: Ein Talent bekommt den Fördervertrag, wenn sein Wert die Kosten des Fördervertrags trägt.
 * Wert je Jahr = erwartete Stärke über der Alternative des Platzes, in Euro wie in der Marktbewertung der KI (`YOUNG.KEEP_POINT_EURO` ×
 * Gehaltsniveau der Liga je Punkt), gewichtet mit dem Eiszeit-Anteil der vierten Reihe. Alternative: solange der Zielbestand (4a) nicht
 * voll ist, die des Pflichtplatzes (Platzhalter der eigenen Akademie bzw. drei Reihen, 4e nur in Jahren, in denen er zählt) – sonst der
 * Spieler, der heute in der vierten Reihe steht. Torhüter: gegen den Ersatztorhüter. Grenzen: Kadergröße und `YOUNG.KEEP_MAX`.
 * O-37 (Matthias 11.12.2026):
 *   A – Erwartungswert statt Kante: Die Stärke eines Jahres ist unsicher, so weit das Potenzial nur geschätzt ist (Streuung der Schätzung
 *       des Nachwuchstrainers, wachsend mit der Entwicklung) – gezählt wird E[max(0, Stärke − Alternative)], nicht max(0, Schätzung − Alternative).
 *   B – Horizont bis U23: nach dem Fördervertrag zählen die Jahre bis zum Saisonalter U23 mit der Chance, dass der Spieler bleibt
 *       (1 − `YOUNG.YIELD_FEE_CHANCE`) und dem Zukunftsgewicht des Zeithorizonts (`HORIZON_WEIGHT`; „jetzt“ zählt nur den Vertrag).
 *   C – Nachwuchsförderung: erwartete Eiszeit × Euro je Sekunde aus der letzten Abrechnung (`youthFund.toiRate`).
 */
function aiKeepByValue(world: World, club: Club, rule: YoungSlots, pot: (p: Player) => number): World {
  let w = world;
  const level = nextLeagueOf(world, club.id).level, nation = homeNation(world, club.id), season = world.season;
  const roster = contractSquadOf(world, club.id).filter((p) => !leavesAfter(world, p) && (!endsWithSeason(world, p) || p.nextContract?.clubId === club.id));
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const ref = fourthLineLevel(club, byId) || 0;
  const alt = slotAlternative(world, club, level, ref, byId);
  const goalies = roster.filter((p) => p.position === 'G').map(overall).sort((a, b) => b - a);
  const refG = goalies[1] ?? goalies[0] ?? 0;
  const euro = YOUNG.KEEP_POINT_EURO * payFactorOf(world, club.id);
  const share = (club.matchplan?.forwardShares[3] || 0.14) / 0.25;
  const cost = YOUTH.YEARS * YOUTH.SALARY * (1 + COSTS.SOCIAL);
  let need = youngNeed(roster, rule, level, season + 1, nation);
  const relSd = estimateRelSd(world, club.id, 'youth');
  const later = (HORIZON_WEIGHT[club.lead?.guide.horizon ?? 1]?.[1] ?? 0) / HORIZON_WEIGHT[2][1] * (1 - YOUNG.YIELD_FEE_CHANCE);
  // C: Sekunden Eiszeit je Saison in der vierten Reihe (Hauptrunde) × Euro je Sekunde der Nachwuchsförderung
  const games = fixturesOfClub(world, club.id).filter((f) => f.stage === 'regular').length;
  const fundPerSeason = (club.youthFund?.toiRate ?? 0) * games * 3600 * (club.matchplan?.forwardShares[3] || 0.14);
  const valueOf = (p: Player, open: boolean) => {
    const r0 = overall(p), top = Math.max(r0, pot(p)), sdTop = top * relSd;
    const years = p.position === 'G' ? YOUTH.YEARS : Math.max(YOUTH.YEARS, YOUNG.AGE_U23 - seasonAge(p, season + 1) + 1);
    let v = 0;
    for (let t = 0; t < years; t++) {
      const w = t < YOUTH.YEARS ? 1 : later;
      if (w <= 0) break;
      const frac = 1 - Math.pow(1 - YOUNG.KEEP_YEAR_GAIN, t);
      const r = r0 + (top - r0) * frac, sd = sdTop * frac;
      if (p.position === 'G') { v += w * expectedPositive(r - refG, sd) * euro; continue; }
      const c = youngClass(p, season + 1 + t, nation);
      const counts = open && (c === 'u21' || c === 'u23' || (c === 'u24' && rule.u24 > 0));
      const base = counts ? alt : ref;
      v += w * (expectedPositive(r - base, sd) * share * euro + (c ? chancePositive(r - base, sd) * fundPerSeason : 0));
    }
    return v;
  };
  let kept = 0;
  const keptG: Record<string, number> = {};
  const rest = youthOf(w, club.id);
  // O-40 (d): Kooperation in der kommenden Saison – ein Talent je Jahrgang darf bei vollem Kader übernommen werden, wenn es die
  // zugesagte Stärke erreicht; es geht zum Saisonstart per Förderlizenz zum Partner (zählt dort, nicht beim Stammverein)
  const coop = club.coop && club.coop.fromSeason <= season + 1 && season + 1 <= club.coop.untilSeason ? club.coop : null;
  let viaLoan = coop ? 1 : 0;
  const loanable = (p: Player) => !!coop && p.position !== 'G' && overall(p) / 10 >= coop.minStrength;
  while (rest.length) {
    // den wertvollsten zuerst; der Bedarf im Zielbestand sinkt mit jeder Übernahme
    const ranked = rest.map((p) => ({ p, v: valueOf(p, fillsNeed(p, need, season + 1, nation)) })).sort((a, b) => b.v - a.v || (a.p.id < b.p.id ? -1 : 1));
    const best = ranked[0];
    rest.splice(rest.indexOf(best.p), 1);
    // B-12: Obergrenze der Positionsgruppe im Kader der nächsten Saison (Übernahmen dieser Runde zählen mit)
    const g = posGroup(best.p.position) as 'F' | 'D' | 'G';
    const full = groupRoom(g, roster.filter((x) => posGroup(x.position) === g).length + (keptG[g] ?? 0)) <= 0;
    const overCap = viaLoan > 0 && kept < YOUNG.KEEP_MAX && best.v > cost && loanable(best.p);
    if (full && !overCap) { probe({ kind: 'keep', club: club.id, option: best.p.position === 'G' ? 'G' : 'F/D', chosen: false, value: best.v, cost, reason: 'Gruppe voll', ref: best.p.id }); w = releaseYouth(w, best.p.id); continue; }
    if (kept < YOUNG.KEEP_MAX && best.v > cost) {
      let r = signYouth(w, best.p.id);
      let used = full && !r.error;
      if (r.error && overCap) { r = signYouth(w, best.p.id, season + 1, true); used = !r.error; }
      if (used) viaLoan--;
      probe({ kind: 'keep', club: club.id, option: best.p.position === 'G' ? 'G' : 'F/D', chosen: !r.error, value: best.v, cost, reason: r.error, ref: best.p.id });
      if (!r.error) { w = r.world; kept++; keptG[g] = (keptG[g] ?? 0) + 1; need = afterSigning(best.p, need, season + 1, nation); continue; }
    } else probe({ kind: 'keep', club: club.id, option: best.p.position === 'G' ? 'G' : 'F/D', chosen: false, value: best.v, cost, reason: kept >= YOUNG.KEEP_MAX ? 'Höchstzahl' : 'Wert unter Kosten', ref: best.p.id });
    w = releaseYouth(w, best.p.id);
  }
  return w;
}

/** Beim Saisonwechsel: nicht entschiedene Talente werden freigegeben (mit Nachricht für den Manager) */
export function releaseRemainingYouth(world: World, date: string): World {
  const open = world.players.filter((p) => p.youthClub && !p.contract && !p.youth);
  if (!open.length) return world;
  const human = humanClubIds(world);
  const news: News[] = open.filter((p) => human.has(p.youthClub!)).map((p) => ({ date, kind: 'info', mine: true, topic: 'summer', text: `Ohne Fördervertrag: ${p.firstName} ${p.lastName} verlässt den Nachwuchs und ist vereinslos.` }));
  let w = world;
  for (const p of open) w = releaseYouth(w, p.id);
  return addNews(w, news);
}
