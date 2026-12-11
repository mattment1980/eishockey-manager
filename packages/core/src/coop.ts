/**
 * Kooperation und Förderlizenz (K-18 Stufe 2 „Eigene Jugend“). Entscheidungen: Projekt `k18-stufe2-entscheidungen.md`, Konzept
 * `k18-konzept.md` (2a–2j, 3a, 4b, 4f); Bauvermerke `docs/k18-bauvermerke.md`; Stellschrauben `config/k18.ts` (`COOP_*`), Schalter `K18.COOP`.
 *
 * - Ein Verein hat höchstens einen Partner nach unten (eine oder zwei Ligen tiefer) und höchstens einen nach oben. Gespeichert am
 *   abgebenden Verein (`club.coop`); der Partner findet ihn über `coopUp`.
 * - Abschluss in der Sommerpause vor dem Saisonwechsel (Auf-/Abstieg steht fest), wirksam zur neuen Saison; die Welt startet ohne.
 *   Feste Reihenfolge: Kooperation (Saisonbilanz) → Übernahme aus dem Jahrgang (Saisonwechsel) → übriger Markt.
 * - Verhandelt: Partner, Laufzeit, Eiszeit-Zusage, Spieler (Mindestzahl, Mindeststärke). Fest: Partner zahlt die Hälfte des Gehalts,
 *   kein Beitrag, höchstens 4 Förderspieler (deutsche U23, auch Torhüter).
 * - Förderspieler spielen beim Partner (`player.loan`, Einsatzverein); dort zählen alle für die Pflichtplätze. Beim Stammverein zählen sie
 *   nicht auf die Kadergrenze und nicht zum Bedarf; aus dem Saisonziel sind sie ganz heraus.
 * - Rückruf frei bis zum Beginn der Playoffs (früherer der beiden Ligen), danach nur bei langem Ausfall eines Pflichtspielers;
 *   nicht in den ersten 14 Tagen, 7 Tage Vorlauf. Alle Förderlizenzen enden zum Saisonwechsel.
 */
import type { Club, Coop, CoopOffer, CoopTerms, Player, Position, World } from '@ehm/schema';
import { K18, k18 } from './config/k18.ts';
import { DEV } from './config/development.ts';
import { clubOf, updateClub, updatePlayer, playerIndex, contractSquadOf, squadOf, staffOfClub, contractedTo } from './update.ts';
import { compOf, homeNation, levelOfClub, nextLeagueOf, payFactorOf, rulesOfFor } from './leagues.ts';
import { partnerShare } from './loanStats.ts';
import { seasonAge } from './u23.ts';
import { overall, toDisplay } from './ratings.ts';
import { posGroup } from './positions.ts';
import { addDays, hash01 } from './calendar.ts';
import { isHuman, humanClubIds } from './managers.ts';
import { addNews, myNews } from './news.ts';
import { isAvailable } from './injuries.ts';
import { refreshLineup } from './market/offers.ts';
import { mondayOf } from './week.ts';
import { probe } from './labProbe.ts';
import { groupRoom } from './lead/squad.ts';

const name = (p: Player) => `${p.firstName} ${p.lastName}`;
const disp = (p: Player) => toDisplay(overall(p));
const ICE_LABEL: Record<string, string> = { none: 'keine Zusage', regular: 'Stammspieler', top: 'mindestens zweite Reihe' };

// ── Nachschlagen ─────────────────────────────────────────────────────────

/** Kooperation läuft in dieser Saison */
export const coopActive = (c: Coop | undefined, season: number): c is Coop => !!c && c.fromSeason <= season && season <= c.untilSeason;

/** Kooperation nach unten (abgebender Verein) für eine Saison */
export function coopDown(world: World, clubId: string, season = world.season): Coop | null {
  const c = clubOf(world, clubId)?.coop;
  return k18('COOP') && coopActive(c, season) ? c : null;
}

/** Verein, der an `clubId` abgibt (Partner nach oben), für eine Saison */
export function coopUp(world: World, clubId: string, season = world.season): Club | null {
  if (!k18('COOP')) return null;
  return world.clubs.find((c) => c.coop?.partnerId === clubId && coopActive(c.coop, season)) ?? null;
}

/** Förderspieler, die `clubId` gerade abgegeben hat */
export const loanedOut = (world: World, clubId: string): Player[] => contractSquadOf(world, clubId).filter((p) => !!p.loan);
/** Förderspieler, die gerade bei `clubId` spielen */
export const loanedIn = (world: World, clubId: string): Player[] => squadOf(world, clubId).filter((p) => !!p.loan);

/** Darf für eine Förderlizenz in Frage kommen: deutscher U23 (Saisonalter, auch Torhüter) mit Vertrag für die Saison */
export function loanEligible(world: World, p: Player, clubId: string, season = world.season): boolean {
  return !!p.contract && contractedTo(p, clubId) && p.contract.untilSeason >= season && !p.youth?.upUntil
    && p.nationalities.includes(homeNation(world, clubId)) && seasonAge(p, season) <= K18.AGE_U23;
}

/** Stärkegrenze der Liga (Anzeige) einer Ligaebene; null = keine */
const capOfLevel = (level: number): number | null => (DEV.LEVEL_CAP[level] !== undefined ? toDisplay(DEV.LEVEL_CAP[level]) : null);

/** Rang eines Spielers auf seiner genauen Position unter denen, die für den Verein spielen (Einsatzkader; 1 = bester), nur gesunde und er selbst */
function positionRank(squad: Player[], p: Player, date: string): number {
  const same = squad.filter((x) => x.id !== p.id && x.position === p.position && isAvailable(x, date));
  return same.filter((x) => overall(x) > overall(p)).length + 1;
}
const regularRank = (pos: Position) => K18.COOP_REGULAR_RANK[pos] ?? 3;
/** O-40 (a): Rückruf der KI nur, wenn der Spieler zu Hause klar gebraucht würde (Rang innerhalb `COOP_RECALL_RANK`) */
const recallRank = (pos: Position) => K18.COOP_RECALL_RANK[pos] ?? 2;
/** Wäre im eigenen Kader Stammspieler (Reihe 1–3 bzw. Torhüter 1–2) */
export const wouldBeRegular = (world: World, clubId: string, p: Player, date = world.date): boolean =>
  positionRank(squadOf(world, clubId), p, date) <= regularRank(p.position);

/** Partnerliga: höchstens so stark, dass er sich dort noch entwickelt (Abstand unter der Stärkegrenze) */
const belowCap = (p: Player, level: number) => { const cap = capOfLevel(level); return cap === null || disp(p) < cap - K18.COOP_CAP_MARGIN; };

/**
 * Wen ein Verein abgeben kann (KI-Auswahl): wählbar, kein Stammspieler, unter der Grenze der Partnerliga; der Stammverein behält seinen
 * Mindestkader und genug junge Deutsche für seine Pflichtplätze (plus Puffer). Schwächere zuerst abgegeben? Nein – wer sich beim Partner am
 * meisten entwickelt: jüngere und schwächere zuerst.
 */
export function loanCandidates(world: World, clubId: string, partnerLevel: number, season = world.season): Player[] {
  const roster = contractSquadOf(world, clubId), squad = squadOf(world, clubId);
  const nation = homeNation(world, clubId);
  // Kandidaten aus dem Vertragskader; Stammplatz nach dem Rang im Einsatzkader (auch dort aufgenommene Förderspieler)
  let cand = roster.filter((p) => loanEligible(world, p, clubId, season) && !p.loan && belowCap(p, partnerLevel)
    && positionRank(squad, p, '9999-12-31') > regularRank(p.position));
  cand.sort((a, b) => seasonAge(a, season) - seasonAge(b, season) || overall(a) - overall(b) || (a.id < b.id ? -1 : 1));
  // Mindestkader je Gruppe
  const keep = (g: string) => roster.filter((x) => posGroup(x.position) === g && !x.loan).length;
  const out: Player[] = [];
  const sent: Record<string, number> = {};
  // Pflichtplätze beim Stammverein: junge deutsche Feldspieler, die bleiben, müssen reichen
  const slots = rulesOfFor(world, clubId, season).young;
  const youngSk = roster.filter((x) => !x.loan && x.position !== 'G' && x.nationalities.includes(nation) && seasonAge(x, season) <= K18.AGE_U23);
  const u21 = (x: Player) => seasonAge(x, season) <= K18.AGE_U21;
  let stayYoung = youngSk.length, stayU21 = youngSk.filter(u21).length;
  for (const p of cand) {
    if (out.length >= K18.COOP_MAX) break;
    const g = posGroup(p.position);
    if (keep(g) - (sent[g] ?? 0) - 1 < (K18.COOP_KEEP_SQUAD[g] ?? 0)) continue;
    if (slots && p.position !== 'G') {
      if (stayYoung - 1 < slots.u23 + K18.COOP_KEEP_YOUNG) continue;
      if (u21(p) && stayU21 - 1 < slots.u21) continue;
    }
    out.push(p);
    sent[g] = (sent[g] ?? 0) + 1;
    if (p.position !== 'G') { stayYoung--; if (u21(p)) stayU21--; }
  }
  return out;
}

// ── Bewertung durch den Partner (KI) ─────────────────────────────────────

/** Stärke des letzten Stammplatzes beim Partner (15. bester Feldspieler, Anzeige) – Maßstab „spielt er dort?“ */
function partnerRef(world: World, partnerId: string, rank = 15): number {
  const sk = squadOf(world, partnerId).filter((p) => p.position !== 'G' && !p.loan).map(disp).sort((a, b) => b - a);
  return sk[Math.min(sk.length - 1, rank - 1)] ?? 0;
}
/** Mittleres Gehalt der Spieler, die der abgebende Verein schicken würde (Kosten des Partners) */
function expectedSalary(world: World, upperId: string, partnerLevel: number, season: number): number {
  const c = loanCandidates(world, upperId, partnerLevel, season);
  const pool = c.length ? c : contractSquadOf(world, upperId).filter((p) => loanEligible(world, p, upperId, season));
  return pool.length ? pool.reduce((t, p) => t + p.contract!.salary, 0) / pool.length : 30_000;
}

/**
 * Wert einer Kooperation für den Partner (KI, 4f) in € je Saison: Stärkegewinn der zugesagten Spieler gegenüber dem letzten Stammplatz
 * und gedeckte Pflichtplätze, abzüglich Gehaltsanteil und Kosten der Eiszeit-Zusage (Spieler, die er sonst nicht aufstellen würde).
 */
export function coopValueForPartner(world: World, partnerId: string, upperId: string, t: CoopTerms, season: number): number {
  const pay = payFactorOf(world, partnerId);
  const point = K18.KEEP_POINT_EURO * 10 * pay;
  const lvl = season > world.season ? nextLeagueOf(world, partnerId).level : levelOfClub(world, partnerId);
  const ref = partnerRef(world, partnerId);
  const gain = Math.max(0, t.minStrength - ref) * point * 0.5 * t.minCount;
  const slots = rulesOfFor(world, partnerId, season).young;
  const slotValue = slots ? Math.min(t.minCount, slots.u23) * K18.COOP_SLOT_EURO * pay : 0;
  const cost = t.minCount * partnerShare(payFactorOf(world, upperId), pay) * expectedSalary(world, upperId, lvl, season);
  const need = t.ice === 'none' ? 0 : t.ice === 'top' ? partnerRef(world, partnerId, 8) : ref;
  const ice = Math.max(0, need - t.minStrength) * point * t.minCount;
  return gain + slotValue - cost - ice;
}

// ── Abschluss ────────────────────────────────────────────────────────────

/** Fenster für Abschlüsse: Sommerpause vor dem Saisonwechsel */
export const coopWindowOpen = (world: World): boolean => !!world.offseason && world.offseason.phase < 4;
/** Saison, für die jetzt abgeschlossen wird */
const nextSeason = (world: World) => world.season + 1;

/** Kann `partnerId` Partner von `upperId` für die kommende Saison werden? Grund, falls nicht */
export function partnerProblem(world: World, upperId: string, partnerId: string): string | null {
  const season = nextSeason(world);
  if (upperId === partnerId) return 'Kein Partner';
  const up = nextLeagueOf(world, upperId).level, down = nextLeagueOf(world, partnerId).level;
  if (!(down - up === 1 || down - up === 2)) return 'Der Partner muss in der kommenden Saison eine oder zwei Ligen tiefer spielen';
  if (!world.leagues.some((l) => l.playable && l.level === down)) return 'Diese Liga wird nicht gespielt';
  if (coopActive(clubOf(world, upperId)?.coop, season)) return 'Ihr habt für die kommende Saison schon einen Partner';
  if (coopUp(world, partnerId, season)) return 'Dieser Verein hat schon einen Partner nach oben';
  return null;
}

function form(world: World, upperId: string, partnerId: string, t: CoopTerms): World {
  const fromSeason = nextSeason(world);
  const coop: Coop = { ...t, partnerId, fromSeason, untilSeason: fromSeason + t.years - 1, sentIds: [], strikes: 0 };
  let w = updateClub(world, upperId, (c) => ({ ...c, coop }));
  // offene Angebote an den Partner und Angebote des oberen Vereins an andere verfallen
  w = { ...w, clubs: w.clubs.map((c) => (c.coopOffers?.some((o) => o.fromId === upperId || c.id === partnerId) ? { ...c, coopOffers: c.coopOffers.filter((o) => o.fromId !== upperId && c.id !== partnerId) } : c)) };
  const up = clubOf(w, upperId)!, down = clubOf(w, partnerId)!;
  const text = `Kooperation: ${up.name} und ${down.name} arbeiten ab der kommenden Saison zusammen (${t.years} ${t.years === 1 ? 'Saison' : 'Saisons'}, mindestens ${t.minCount} Förderspieler ab Stärke ${t.minStrength.toFixed(1)}, Eiszeit: ${ICE_LABEL[t.ice]}).`;
  for (const c of [up, down]) if (isHuman(c)) w = addNews(w, myNews(w.date, text, 'youth.big'));
  return w;
}

/**
 * Manager bietet eine Kooperation an (Eingabe). Ein KI-Partner entscheidet sofort, ein Manager-Partner bekommt ein Angebot.
 */
export function offerCoop(world: World, clubId: string, partnerId: string, t: CoopTerms): { world: World; error?: string; reply?: string } {
  if (!k18('COOP')) return { world, error: 'Kooperationen sind abgeschaltet' };
  if (!coopWindowOpen(world)) return { world, error: 'Kooperationen werden in der Sommerpause vor dem Saisonwechsel abgeschlossen' };
  const bad = partnerProblem(world, clubId, partnerId);
  if (bad) return { world, error: bad };
  const terms: CoopTerms = { years: Math.max(1, Math.min(3, Math.round(t.years))), minCount: Math.max(1, Math.min(K18.COOP_MAX, Math.round(t.minCount))), minStrength: Math.round(t.minStrength * 10) / 10, ice: t.ice };
  const partner = clubOf(world, partnerId)!;
  if (isHuman(partner)) {
    const o: CoopOffer = { ...terms, id: `coop:${clubId}:${world.date}`, fromId: clubId, date: world.date, until: addDays(world.date, K18.COOP_OFFER_DAYS) };
    const w = updateClub(world, partnerId, (c) => ({ ...c, coopOffers: [...(c.coopOffers ?? []).filter((x) => x.fromId !== clubId), o] }));
    return { world: addNews(w, myNews(w.date, `Kooperationsangebot von ${clubOf(w, clubId)!.name}: ${terms.minCount} Förderspieler ab Stärke ${terms.minStrength.toFixed(1)}, ${terms.years} ${terms.years === 1 ? 'Saison' : 'Saisons'}, Eiszeit: ${ICE_LABEL[terms.ice]}.`, 'youth.big')), reply: 'Angebot verschickt' };
  }
  const v = coopValueForPartner(world, partnerId, clubId, terms, nextSeason(world));
  if (v < 0) { const reply = `${partner.name} lehnt ab – die Bedingungen lohnen sich für den Verein nicht.`; return { world: addNews(world, myNews(world.date, `Kooperation: ${reply}`, 'youth')), reply }; }
  return { world: form(world, clubId, partnerId, terms), reply: `${partner.name} sagt zu.` };
}

/** Manager-Partner beantwortet ein Angebot (Eingabe) */
export function answerCoop(world: World, clubId: string, offerId: string, accept: boolean): { world: World; error?: string; reply?: string } {
  const o = clubOf(world, clubId)?.coopOffers?.find((x) => x.id === offerId);
  if (!o) return { world, error: 'Angebot nicht gefunden' };
  const rest = updateClub(world, clubId, (c) => ({ ...c, coopOffers: (c.coopOffers ?? []).filter((x) => x.id !== offerId) }));
  if (!accept) return { world: rest, reply: 'Angebot abgelehnt' };
  if (!coopWindowOpen(world)) return { world, error: 'Das Fenster für Kooperationen ist geschlossen' };
  const bad = partnerProblem(rest, o.fromId, clubId);
  if (bad) return { world: rest, error: bad };
  const { id: _i, fromId, date: _d, until: _u, ...terms } = o;
  return { world: form(rest, fromId, clubId, terms), reply: 'Kooperation vereinbart' };
}

/**
 * KI-Runde der Kooperationen (4f) für die kommende Saison: abgebende KI-Vereine (reichere zuerst) suchen den Partner, bei dem ihre
 * Kandidaten am meisten lernen; ein KI-Partner sagt zu, wenn sich die Kooperation für ihn lohnt. Manager-Partner bekommen ein Angebot.
 */
export function aiCoopRound(world: World): World {
  if (!k18('COOP')) return world;
  let w = world;
  // abgelaufene Angebote an Manager verfallen
  w = { ...w, clubs: w.clubs.map((c) => (c.coopOffers?.some((o) => o.until < w.date) ? { ...c, coopOffers: c.coopOffers.filter((o) => o.until >= w.date) } : c)) };
  const season = nextSeason(w);
  const uppers = w.clubs.filter((c) => c.matchplan && !isHuman(c) && !coopActive(c.coop, season))
    .sort((a, b) => (b.finances.incomePlan ?? 0) - (a.finances.incomePlan ?? 0) || (a.id < b.id ? -1 : 1));
  for (const up0 of uppers) {
    const up = clubOf(w, up0.id)!;
    // schon ein offenes Angebot an einen Manager
    if (w.clubs.some((c) => c.coopOffers?.some((o) => o.fromId === up.id))) continue;
    const myLevel = nextLeagueOf(w, up.id).level;
    const partners = w.clubs.filter((c) => c.matchplan && !partnerProblem(w, up.id, c.id));
    if (!partners.length) continue;
    const scored = partners.map((c) => {
      const lvl = nextLeagueOf(w, c.id).level;
      const cand = loanCandidates(w, up.id, lvl, season);
      if (!cand.length) return { c, cand, score: -Infinity, lvl };
      const ref = partnerRef(w, c.id);
      const coach = Math.max(8, ...staffOfClub(w, c.id).filter((s) => s.role === 'headCoach' || s.role === 'assistantCoach').map((s) => toDisplay(s.ratings.development)));
      const plays = cand.filter((p) => disp(p) >= ref).length / cand.length;
      return { c, cand, lvl, score: coach + 3 * plays + (lvl - myLevel === 1 ? 0.5 : 0) + hash01(`coop:${w.season}:${up.id}:${c.id}`) };
    }).filter((x) => x.score > -Infinity).sort((a, b) => b.score - a.score);
    for (const { c, cand } of scored) {
      // Zusage mit Puffer: Bis zum Saisonwechsel ändern sich Kader und Jahrgänge (Neuzugänge, Saisonalter) – die KI sagt einen
      // Spieler weniger und eine halbe Stärkestufe weniger zu, als sie im Frühjahr plant
      const n = Math.min(K18.COOP_MAX, cand.length);
      const strengths = cand.slice(0, n).map(disp).sort((a, b) => a - b);
      const promised = Math.max(1, n - K18.COOP_AI_SPARE);
      const minStrength = Math.floor(strengths[0] * 2) / 2 - 0.5;
      const ref = partnerRef(w, c.id);
      // O-40 (c): so stark wie die ersten beiden Reihen des Partners → Zusage „top“, sonst Stammspieler oder keine
      const ice: CoopTerms['ice'] = strengths[0] >= partnerRef(w, c.id, 8) ? 'top' : strengths[0] >= ref ? 'regular' : 'none';
      const terms: CoopTerms = { years: 1 + Math.floor(hash01(`coopjahre:${w.season}:${up.id}`) * 3), minCount: promised, minStrength, ice };
      if (isHuman(c)) {
        const o: CoopOffer = { ...terms, id: `coop:${up.id}:${w.date}`, fromId: up.id, date: w.date, until: addDays(w.date, K18.COOP_OFFER_DAYS) };
        w = updateClub(w, c.id, (x) => ({ ...x, coopOffers: [...(x.coopOffers ?? []), o] }));
        w = addNews(w, myNews(w.date, `Kooperationsangebot von ${up.name}: ${terms.minCount} Förderspieler ab Stärke ${terms.minStrength.toFixed(1)}, ${terms.years} ${terms.years === 1 ? 'Saison' : 'Saisons'}, Eiszeit: ${ICE_LABEL[terms.ice]}.`, 'youth.big'));
        break;
      }
      const v = coopValueForPartner(w, c.id, up.id, terms, season);
      probe({ kind: 'coop', club: up.id, option: `Liga ${myLevel}→${nextLeagueOf(w, c.id).level}`, chosen: v >= 0, value: v, reason: v >= 0 ? `${terms.minCount} ab ${terms.minStrength} ${terms.ice} ${terms.years}J` : 'Partner lehnt ab', ref: c.id });
      if (v >= 0) { w = form(w, up.id, c.id, terms); break; }
    }
  }
  return w;
}

// ── Abgabe und Rückruf ───────────────────────────────────────────────────

/** Letzter Tag der Hauptrunde eines Vereins (danach beginnen die Playoffs) */
function lastRegular(world: World, clubId: string): string {
  const fx = compOf(world, clubId)?.fixtures.filter((f) => f.stage === 'regular') ?? [];
  return fx.reduce((m, f) => (f.date > m ? f.date : m), '');
}
/** Rückruf frei bis zu diesem Tag (früherer Playoff-Beginn von Stammverein und Partnerliga) */
export const recallFreeUntil = (world: World, homeId: string, partnerId: string): string => {
  const a = lastRegular(world, homeId), b = lastRegular(world, partnerId);
  return a && b ? (a < b ? a : b) : a || b;
};
/** Ein Pflichtspieler (junger deutscher Feldspieler) des Stammvereins fällt lange aus */
export function longOutYoung(world: World, homeId: string, date = world.date): boolean {
  const nation = homeNation(world, homeId), until = addDays(date, K18.COOP_LONG_OUT_DAYS);
  return !!rulesOfFor(world, homeId, world.season).young && squadOf(world, homeId).some((p) => p.position !== 'G' && p.nationalities.includes(nation)
    && seasonAge(p, world.season) <= K18.AGE_U23 && !!p.injury && p.injury.out >= until);
}

/** Warum ein Rückruf jetzt nicht geht (null = möglich) */
export function recallProblem(world: World, p: Player, date = world.date): string | null {
  if (!p.loan || !p.contract) return 'Kein Förderspieler';
  if (p.loan.recallOn) return 'Rückruf läuft schon';
  if (addDays(p.loan.since, K18.COOP_RECALL_LOCK) > date) return `Rückruf frühestens ${K18.COOP_RECALL_LOCK} Tage nach der Abgabe`;
  if (date > recallFreeUntil(world, p.contract.clubId, p.loan.clubId) && !longOutYoung(world, p.contract.clubId, date)) return 'Nach Beginn der Playoffs nur, wenn ein Pflichtspieler lange ausfällt';
  return null;
}

/** Warum eine Abgabe nicht geht (null = möglich) */
export function loanProblem(world: World, clubId: string, p: Player): string | null {
  const coop = coopDown(world, clubId);
  if (!coop) return 'Keine Kooperation in dieser Saison';
  if (!loanEligible(world, p, clubId)) return 'Förderlizenz nur für deutsche U23 mit Vertrag';
  if (p.loan) return 'Spielt schon beim Partner';
  if (loanedOut(world, clubId).length >= K18.COOP_MAX) return `Höchstens ${K18.COOP_MAX} Förderspieler`;
  if (disp(p) < coop.minStrength) return `Zugesagt sind Spieler ab Stärke ${coop.minStrength.toFixed(1)}`;
  if (world.date > recallFreeUntil(world, clubId, coop.partnerId)) return 'Nach Beginn der Playoffs keine Abgabe mehr';
  return null;
}

/** Spieler zum Partner schicken (Förderlizenz beginnt sofort) */
export function sendOnLoan(world: World, clubId: string, playerId: string): { world: World; error?: string; reply?: string } {
  const p = playerIndex(world).get(playerId);
  if (!p) return { world, error: 'Spieler nicht gefunden' };
  const bad = loanProblem(world, clubId, p);
  if (bad) return { world, error: bad };
  const coop = coopDown(world, clubId)!;
  const share = partnerShare(payFactorOf(world, clubId), payFactorOf(world, coop.partnerId));
  let w = updatePlayer(world, p.id, (x) => ({ ...x, loan: { clubId: coop.partnerId, since: world.date, share }, loanedTo: { clubId: coop.partnerId, season: world.season } }));
  w = updateClub(w, clubId, (c) => ({ ...c, coop: { ...c.coop!, sentIds: c.coop!.sentIds.includes(p.id) ? c.coop!.sentIds : [...c.coop!.sentIds, p.id] } }));
  w = refreshLineup(refreshLineup(w, clubId), coop.partnerId);
  const partner = clubOf(w, coop.partnerId)!;
  if (isHuman(partner)) w = addNews(w, myNews(w.date, `Förderlizenz: ${name(p)} kommt von ${clubOf(w, clubId)!.name} und spielt ab sofort für euch.`, 'youth'));
  return { world: w, reply: `${name(p)} spielt ab sofort für ${partner.name}.` };
}

/** Rückruf ankündigen (Rückkehr nach dem Vorlauf) */
export function recallLoan(world: World, clubId: string, playerId: string): { world: World; error?: string; reply?: string } {
  const p = playerIndex(world).get(playerId);
  if (!p || !contractedTo(p, clubId)) return { world, error: 'Spieler nicht gefunden' };
  const bad = recallProblem(world, p);
  if (bad) return { world, error: bad };
  const on = addDays(world.date, K18.COOP_RECALL_NOTICE);
  let w = updatePlayer(world, p.id, (x) => ({ ...x, loan: { ...x.loan!, recallOn: on } }));
  w = updateClub(w, clubId, (c) => (c.coop ? { ...c, coop: { ...c.coop, recalls: [...(c.coop.recalls ?? []), world.date] } } : c));
  if (isHuman(clubOf(w, p.loan!.clubId))) w = addNews(w, myNews(w.date, `Rückruf: ${name(p)} kehrt in ${K18.COOP_RECALL_NOTICE} Tagen zu ${clubOf(w, clubId)!.name} zurück.`, 'youth'));
  return { world: w, reply: `${name(p)} kommt in ${K18.COOP_RECALL_NOTICE} Tagen zurück.` };
}

function endLoan(world: World, p: Player): World {
  const home = p.contract?.clubId, part = p.loan?.clubId;
  let w = updatePlayer(world, p.id, (x) => { const { loan: _l, ...rest } = x; return rest as Player; });
  if (home && clubOf(w, home)) w = refreshLineup(w, home);
  if (part && clubOf(w, part)) w = refreshLineup(w, part);
  return w;
}

/** Wann die KI zurückruft (4f): Stärkegrenze der Partnerliga erreicht, wäre zu Hause Stammspieler, Pflichtspieler fällt lange aus */
export function aiWantsRecall(world: World, p: Player, date = world.date): boolean {
  const home = p.contract!.clubId;
  if (longOutYoung(world, home, date)) return true;
  if (date > recallFreeUntil(world, home, p.loan!.clubId)) return false;
  if (!belowCap(p, levelOfClub(world, p.loan!.clubId))) return true;
  return positionRank(squadOf(world, home), p, date) <= recallRank(p.position);
}

/** KI gibt zum Saisonbeginn ab (bis zur Höchstzahl, nur Spieler ab der zugesagten Stärke) */
export function aiAssignLoans(world: World): World {
  if (!k18('COOP')) return world;
  let w = world;
  for (const c of w.clubs) {
    const coop = coopDown(w, c.id);
    if (!coop || isHuman(c)) continue;
    const cand = loanCandidates(w, c.id, levelOfClub(w, coop.partnerId)).filter((p) => disp(p) >= coop.minStrength);
    for (const p of cand.slice(0, K18.COOP_MAX)) {
      // B-12: ein KI-Partner nimmt nicht über die Obergrenze der Positionsgruppe auf (Förderspieler zählen beim Einsatzverein)
      const partner = clubOf(w, coop.partnerId)!;
      if (!isHuman(partner) && groupRoom(posGroup(p.position) as 'F' | 'D' | 'G', squadOf(w, partner.id).filter((x) => posGroup(x.position) === posGroup(p.position)).length) <= 0) { probe({ kind: 'loan', club: c.id, option: `Liga ${levelOfClub(w, c.id)}→${levelOfClub(w, coop.partnerId)}`, chosen: false, reason: 'Gruppe beim Partner voll', ref: p.id }); continue; } const r = sendOnLoan(w, c.id, p.id); probe({ kind: 'loan', club: c.id, option: `Liga ${levelOfClub(w, c.id)}→${levelOfClub(w, coop.partnerId)}`, chosen: !r.error, reason: r.error, ref: p.id }); w = r.world; }
    if (!cand.length) probe({ kind: 'loan', club: c.id, option: 'keine Kandidaten', chosen: false, reason: `zugesagt ${coop.minCount}` });
  }
  return w;
}

// ── Tagesablauf in der Saison ─────────────────────────────────────────────

/** Eiszeit-Zusage nach den Spielen des Tages fortschreiben (verfügbar / gespielt / Eiszeit) */
export function trackLoans(world: World, games: { fixture: { home: string; away: string; date: string }; result: { playerStats: { playerId: string; toi: number }[] } }[]): World {
  if (!k18('COOP') || !games.length) return world;
  const loans = world.players.filter((p) => p.loan);
  if (!loans.length) return world;
  const upd = new Map<string, Player>();
  for (const { fixture: f, result } of games) {
    for (const p0 of loans) {
      const p = upd.get(p0.id) ?? p0;
      if (p.loan!.clubId !== f.home && p.loan!.clubId !== f.away) continue;
      if (!isAvailable(p, f.date)) continue;
      const s = result.playerStats.find((x) => x.playerId === p.id);
      const played = !!s && s.toi > 0;
      upd.set(p.id, { ...p, loan: { ...p.loan!, avail: (p.loan!.avail ?? 0) + 1, gp: (p.loan!.gp ?? 0) + (played ? 1 : 0), toi: (p.loan!.toi ?? 0) + (played ? s!.toi : 0) } });
    }
  }
  return upd.size ? { ...world, players: world.players.map((p) => upd.get(p.id) ?? p) } : world;
}

/** Eiszeit-Zusage zum Monatswechsel prüfen (2i): Bruch → Moral sinkt, Zähler der Kooperation steigt */
function checkIce(world: World): World {
  let w = world;
  for (const p of w.players.filter((x) => x.loan)) {
    const coop = coopDown(w, p.contract?.clubId ?? '');
    const avail = p.loan!.avail ?? 0, gp = p.loan!.gp ?? 0, toi = p.loan!.toi ?? 0;
    w = updatePlayer(w, p.id, (x) => ({ ...x, loan: { ...x.loan!, avail: 0, gp: 0, toi: 0 } }));
    if (!coop || coop.ice === 'none' || avail < K18.COOP_ICE_MIN_GAMES) continue;
    const need = K18.COOP_ICE[coop.ice];
    if (gp / avail >= need.share && (gp ? toi / 60 / gp : 0) >= need.minutes) continue;
    w = updatePlayer(w, p.id, (x) => ({ ...x, condition: { ...x.condition, morale: Math.max(0, x.condition.morale - K18.COOP_BREAK_MORALE) } }));
    w = updateClub(w, p.contract!.clubId, (c) => ({ ...c, coop: { ...c.coop!, strikes: c.coop!.strikes + 1 } }));
    const up = clubOf(w, p.contract!.clubId)!, down = clubOf(w, coop.partnerId)!;
    const strikes = up.coop!.strikes;
    const text = `Eiszeit-Zusage gebrochen: ${name(p)} kam bei ${down.name} im letzten Monat zu selten oder zu kurz zum Einsatz (${gp} von ${avail} Spielen).${strikes >= K18.COOP_BREAK_MAX ? ' Die Kooperation endet zum Saisonwechsel.' : ''}`;
    for (const c of [up, down]) if (isHuman(c)) w = addNews(w, myNews(w.date, text, 'youth'));
  }
  return w;
}

/**
 * Tagesbeginn (Saison): fällige Rückkehr, Aufräumen ungültiger Förderlizenzen, KI-Rückruf (montags), Eiszeit-Zusage (Monatswechsel).
 */
export function loanDay(world: World, date: string): World {
  if (!k18('COOP') || !world.players.some((p) => p.loan)) return world;
  let w = world;
  for (const p of w.players.filter((x) => x.loan)) {
    const coop = coopDown(w, p.contract?.clubId ?? '');
    if (!p.contract || !coop || coop.partnerId !== p.loan!.clubId || !clubOf(w, p.loan!.clubId)) { w = endLoan(w, p); continue; }
    if (p.loan!.recallOn && p.loan!.recallOn <= date) {
      w = endLoan(w, p);
      const home = clubOf(w, p.contract.clubId)!;
      if (isHuman(home)) w = addNews(w, myNews(date, `${name(p)} ist vom Kooperationspartner zurück.`, 'youth'));
    }
  }
  if (mondayOf(date) === date) {
    for (const p of w.players.filter((x) => x.loan && !x.loan.recallOn)) {
      if (isHuman(clubOf(w, p.contract!.clubId)) || recallProblem(w, p, date)) continue;
      if (aiWantsRecall(w, p, date)) { probe({ kind: 'recall', club: p.contract!.clubId, option: date.slice(5, 7), chosen: true, ref: p.id }); w = recallLoan({ ...w, date }, p.contract!.clubId, p.id).world; }
    }
  }
  if (date.slice(8) === '01') w = checkIce(w);
  return w;
}

// ── Saisonwechsel ────────────────────────────────────────────────────────

/**
 * Saisonende (vor dem Saisonwechsel mit Vertragsende, Rücktritten und Kaderauffüllung): alle Förderlizenzen enden, die Spieler stehen wieder
 * im Kader des Stammvereins; Aufstellungen von Stammverein und Partner werden neu gebaut. `loanedTo` bleibt bis `coopSeasonChange`
 * (Saisonstatistik). T-10 Stufe B (Fehler): Endeten die Förderlizenzen erst nach dem Saisonwechsel, zählte der Stammverein beim Auffüllen
 * seine verliehenen Spieler mit, die Aufstellung ließ sich nicht bauen und die alte blieb mit abgewanderten Spielern stehen (Abbruch).
 */
export function endLoansAtSeasonEnd(world: World): World {
  if (!world.players.some((p) => p.loan)) return world;
  const touched = new Set<string>();
  for (const p of world.players) if (p.loan) { touched.add(p.loan.clubId); if (p.contract) touched.add(p.contract.clubId); }
  let w: World = { ...world, players: world.players.map((p) => { if (!p.loan) return p; const { loan: _l, ...rest } = p; return rest as Player; }) };
  for (const id of touched) if (clubOf(w, id)) w = refreshLineup(w, id);
  return w;
}

/**
 * Saisonwechsel (nach Auf-/Abstieg): alle Förderlizenzen enden; eine Kooperation endet, wenn ihre Laufzeit vorbei ist, die Mindestzahl
 * nicht geschickt wurde, die Eiszeit-Zusage zu oft gebrochen wurde, der Partner nicht mehr existiert (Insolvenz) oder der Abstand der
 * Ligen nicht mehr passt. `oldSeason` = abgelaufene Saison.
 */
export function coopSeasonChange(world: World, oldSeason: number): World {
  // Förderlizenzen sind schon vor dem Saisonwechsel beendet (`endLoansAtSeasonEnd`); hier nur noch die Kennzeichnung für die Saisonstatistik
  let w: World = endLoansAtSeasonEnd(world);
  w = { ...w, players: w.players.map((p) => { if (!p.loanedTo) return p; const { loanedTo: _t, ...rest } = p; return rest as Player; }) };
  if (!k18('COOP')) return w;
  const human = humanClubIds(w);
  for (const c of w.clubs) {
    const coop = c.coop;
    if (!coop) continue;
    const partner = clubOf(w, coop.partnerId);
    const gap = partner ? levelOfClub(w, partner.id) - levelOfClub(w, c.id) : 0;
    const ranOld = coopActive(coop, oldSeason);
    const reason = !partner ? 'der Partner hat den Spielbetrieb eingestellt'
      : coop.untilSeason < w.season ? 'die Laufzeit ist vorbei'
      : !(gap === 1 || gap === 2) || !w.leagues.some((l) => l.playable && l.level === levelOfClub(w, partner.id)) ? 'die Ligen passen nach Auf- und Abstieg nicht mehr'
      : ranOld && coop.sentIds.length < coop.minCount ? `es wurden nur ${coop.sentIds.length} von ${coop.minCount} zugesagten Förderspielern geschickt`
      : ranOld && coop.strikes >= K18.COOP_BREAK_MAX ? 'die Eiszeit-Zusage wurde zu oft gebrochen'
      : null;
    if (reason) {
      w = updateClub(w, c.id, (x) => { const { coop: _c, ...rest } = x; return rest as Club; });
      if (human.has(c.id) || (partner && human.has(partner.id))) w = addNews(w, myNews(w.date, `Kooperation ${c.name} – ${partner?.name ?? 'Partner'} beendet: ${reason}.`, 'youth'));
    } else if (ranOld) {
      w = updateClub(w, c.id, (x) => ({ ...x, coop: { ...x.coop!, sentIds: [], strikes: 0, recalls: [] } }));
    }
  }
  return { ...w, clubs: w.clubs.map((c) => (c.coopOffers ? { ...c, coopOffers: [] } : c)) };
}

