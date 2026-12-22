/**
 * Aufstiegslizenz (S-18, Entscheidung Matthias 01.12.2026): Aufsteigen darf nur, wer zum Saisonende im Plus steht
 * und seinen Gehaltsrahmen höchstens um LICENCE.MAX_OVERRUN überzogen hat. Geprüft, sobald ein Wettbewerb entschieden ist;
 * das Ergebnis steht am Wettbewerb (`promoted`, `licenceDenied`) und gilt bis zum Saisonwechsel.
 */
import { clubOf } from '../base/index.ts';
import type { Competition, News, World } from '@ehm/schema';
import { LEAGUE_T14, LICENCE } from '../config/season.ts';
import { regularTableOf } from '../competition/index.ts';
import { groupsOf } from '../base/index.ts';
import { seasonCalc, defaultAssumptions } from '../finance/index.ts';
import { isHuman } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { leagueById, leagueFor, levelOfClub } from '../base/index.ts';
import { awayMin } from '../base/index.ts';
import { aiUpgradeFacility } from '../arena/index.ts';
import { fmtK } from '../base/index.ts';
import { frameUse } from '../finance/index.ts';

export interface LicenceCheck { ok: boolean; balance: number; payRatio: number; /** Gästekabine erfüllt die Mindeststufe der höheren Liga (S-02a) */ away: boolean; awayNeed: number }

/**
 * Lizenz für die höhere Liga: hochgerechneter Kontostand zum Saisonende und Auslastung des Gehaltsrahmens
 * (Gehälter, Nebenleistungen, Staff ÷ Gehaltsrahmen – wie beim Vorstandsvertrauen).
 */
export function licenceCheck(world: World, clubId: string): LicenceCheck {
  const club = clubOf(world, clubId)!;
  const rest = seasonCalc(world, clubId, { ...defaultAssumptions(club), playoffs: 'none' }, 'rest');
  const balance = club.finances.balance + rest.result;
  const payRatio = frameUse(world, club);
  // Erste Saison einer Welt: Kader vom Generator (liegt oft über dem Rahmen) – nur der Kontostand zählt
  const firstSeason = !club.finances.history.length;
  // Gästekabine (S-02a): Mindeststufe der höheren Liga – fertig oder bis zum Saisonstart im Bau
  const awayNeed = awayMin(Math.max(1, levelOfClub(world, clubId) - 1));
  const building = club.venue.builds.find((b) => b.key === 'facility:awayLocker' && b.to >= awayNeed && b.ready <= `${world.season + 1}-09-01`);
  const away = !club.venue.blocks.length || club.venue.facilities.awayLocker >= awayNeed || !!building;
  return { ok: balance >= LICENCE.MIN_BALANCE && (firstSeason || payRatio <= 1 + LICENCE.MAX_OVERRUN) && away, balance, payRatio, away, awayNeed };
}

/** Reihenfolge für den Aufstieg: tiefste erreichte Playoff-Runde (Meister zuerst), dann Platz nach der Hauptrunde */
export function promotionOrder(comp: Competition): string[] {
  const depth = new Map<string, number>();
  for (const s of comp.series.filter((x) => x.stage === 'playoffs')) {
    for (const id of [s.high, s.low]) depth.set(id, Math.max(depth.get(id) ?? 0, s.roundNo + (s.winner === id ? 1 : 0)));
  }
  const base = comp.finalStandings ?? [];
  const order = [...base].sort((a, b) => (depth.get(b) ?? 0) - (depth.get(a) ?? 0) || base.indexOf(a) - base.indexOf(b));
  return comp.champion ? [comp.champion, ...order.filter((x) => x !== comp.champion)] : order;
}

/** Reihenfolge nach E4.16: Meister, zweiter Finalist, dann Punkte je Spiel der Hauptrunde (Staffeln sind verschieden lang); ohne sportliche Absteiger */
export function promotionOrderByPoints(world: World, comp: Competition): string[] {
  const final = comp.series.filter((s) => s.stage === 'playoffs').sort((a, b) => b.roundNo - a.roundNo)[0];
  const second = final && (final.winner === final.high ? final.low : final.high);
  const rows = groupsOf(comp).flatMap((g) => regularTableOf(world, comp, g)).sort((a, b) => b.pts / Math.max(1, b.gp) - a.pts / Math.max(1, a.gp));
  return [...new Set([comp.champion, second, ...rows.map((r) => r.clubId)])].filter((id): id is string => !!id && !comp.down.includes(id));
}

/** Nach dem letzten Spiel eines Wettbewerbs: Lizenz der Aufstiegskandidaten prüfen, Aufsteiger festhalten ('' = niemand erhält eine Lizenz) */
export function reviewLicences(world: World, leagueIds: string[] = world.competitions.filter((c) => c.finished && c.promoted === null).map((c) => c.leagueId)): World {
  if (!leagueIds.length) return world;
  let w = world;
  const news: News[] = [];
  for (const id of leagueIds) {
    const comp = w.competitions.find((c) => c.leagueId === id);
    if (!comp?.finished || !comp.champion || comp.promoted !== null) continue;
    const level = leagueById(w, comp.leagueId)?.level ?? 0;
    const champ = clubOf(w, comp.champion);
    if (level <= 1 || !champ || !leagueFor(w, level - 1, champ.region)?.playable) continue;
    const denied: string[] = [];
    let promoted: string | null = null;
    for (const cid of LEAGUE_T14.PROMO_BY_POINTS ? promotionOrderByPoints(w, comp) : promotionOrder(comp)) {
      let chk = licenceCheck(w, cid);
      let club = clubOf(w, cid)!;
      // KI-Vereine rüsten die Gästekabine nach, wenn nur sie fehlt (S-02a)
      if (!chk.away && !isHuman(club)) {
        w = aiUpgradeFacility(w, cid, 'awayLocker', chk.awayNeed);
        chk = licenceCheck(w, cid);
        club = clubOf(w, cid)!;
      }
      if (chk.ok) { promoted = cid; break; }
      denied.push(cid);
      const why = chk.balance < LICENCE.MIN_BALANCE ? `Kontostand zum Saisonende ${fmtK(chk.balance, true)}` : !chk.away ? `Gästekabine unter der Mindeststufe ${chk.awayNeed} der höheren Liga` : `Gehaltsrahmen um ${Math.round((chk.payRatio - 1) * 100)} % überzogen`;
      news.push(isHuman(club)
        ? myNews(w.date, `Keine Lizenz für die höhere Liga: ${club.name} darf nicht aufsteigen (${why}). Erlaubt sind ein Plus zum Saisonende und höchstens ${Math.round(LICENCE.MAX_OVERRUN * 100)} % Überschreitung des Gehaltsrahmens.`, 'finance.licence')
        : { date: w.date, kind: 'info', mine: false, topic: 'other', text: `${club.name} erhält keine Lizenz für die höhere Liga (${why}).` });
    }
    if (promoted && promoted !== comp.champion) {
      const club = clubOf(w, promoted)!;
      news.push(isHuman(club)
        ? myNews(w.date, `Aufstieg als Nachrücker: ${club.name} übernimmt den Platz in der höheren Liga, weil ${denied.length === 1 ? 'der Meister keine Lizenz erhält' : 'die Vereine davor keine Lizenz erhalten'}.`, 'finance.licence')
        : { date: w.date, kind: 'info', mine: false, topic: 'other', text: `${club.name} steigt als Nachrücker auf.` });
    }
    w = { ...w, competitions: w.competitions.map((c) => (c.leagueId === id ? { ...c, promoted: promoted ?? '', licenceDenied: denied } : c)) };
  }
  return addNews(w, news);
}
