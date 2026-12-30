/**
 * P-09 Baustein 2 (E10, E11, E32, E40h/j, E41, E45d): Eskalation in festen Stufen, monatlich geprüft, gleiche Zahlen wie der Korridor.
 *
 * Stufe 1: erwarteter Fall endet unter der Untergrenze, oder schon der Saisonplan erreicht die Untergrenze nicht („Aufbaujahr“: Polster
 *          wird in Raten aufgebaut oder Schulden werden getilgt; B-13, ändert E41 – Matthias 11.12.2026) – Umkehrbares: keine Investitionen,
 *          keine Anträge, Ausfälle aus Kader und Talenten ersetzen (Bausteine 3 und 6 lesen die Stufe).
 * Stufe 2: schlechter Fall (Rest der Saison) reißt den Boden, den dieser Vorstand zulässt – Schmerzhaftes: Geldgeber bitten,
 *          Gehaltsverzicht, Notprogramm ohne Einnahmeverlust; nervöse Vorstände legen zuerst Anlagen still, geduldige schützen Jugend und Bauten.
 * Stufe 3: erwarteter Fall reißt die Kreditlinie und das Konto ist im Minus – Notausgang: Verträge auflösen, erst verhandelt, dann erzwungen,
 *          mit Verlust an Glaubwürdigkeit. Gilt mit derselben Bedingung für den Manager (Eingabe `emergencyRelease`).
 * Stufe 4: Sommer-Sanierung wie gebaut (Sanierungsfall).
 * Ein- und Ausstieg haben Abstand (`LEAD.HYSTERESIS`), damit Vereine an der Grenze nicht monatlich umschalten.
 */
import type { Club, News, Player, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';
import { LEAD } from '../config/lead.ts';
import { UTILITY } from '../config/market.ts';
import { revenueOf, bookExpense, clamp } from '../base/index.ts';
import { clubOf, updateClub, contractedTo, contractSquadOf } from '../base/index.ts';
import { seasonOutlook } from '../finance/index.ts';
import { hash01 } from '../base/index.ts';
import { isHuman } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { overall } from '../base/index.ts';
import { restCost } from './marketRelease.ts';
import { belowMinimumText, keepsMinimum, mayReleaseAuto } from './squadMinimum.ts';
import { refreshLineup } from '../market/index.ts';
import { terminationChance } from './restructuring.ts';
import { creditLineOf } from '../lead/index.ts';
import { boardCharacter } from '../base/index.ts';
import { mothballVenue, activeLevel } from '../arena/index.ts';
import { mothballAcademy } from '../academy/index.ts';
import { YOUNG } from '../config/young.ts';
import { ROOMS } from '../config/venue.ts';
import { levelOfClub, seasonClosed } from '../base/index.ts';
import { trustResetMonth } from '../lead/index.ts';
import { leadLog } from '../lead/index.ts';
import { probe, seasonReserve } from '../base/index.ts';

/** Anteil der Saison, der noch aussteht (August = ganze Saison, Juli = nichts) */
export function seasonLeft(date: string): number {
  const m = Number(date.slice(5, 7));
  const idx = (m + 4) % 12; // August → 0 … Juli → 11
  return Math.max(0, (11 - idx) / 12);
}

/** Stufe aus den Zahlen des Korridors (mit Abstand beim Ausstieg) */
export function stageOf(world: World, club: Club, expectedEnd = seasonOutlook(world, club)): number {
  const L = club.lead;
  if (!L) return 0;
  if (club.finances.restructuring) return 4;
  const hyst = LEAD.HYSTERESIS * revenueOf(club), cur = L.stage;
  const cl = creditLineOf(club);
  const badEnd = expectedEnd - (seasonClosed(world) ? 0 : L.seasonRisk * seasonLeft(world.date));
  const m = (k: number) => (cur >= k ? hyst : 0);
  if (expectedEnd < -cl + m(3) && club.finances.balance < 0) return 3;
  if (badEnd < L.floor + m(2)) return 2;
  if (expectedEnd < L.lower + m(1) || buildYear(club)) return 1;
  return 0;
}

/**
 * B-13: Der Saisonplan (vor Anträgen) endet unter der Untergrenze – der Verein baut sein Polster in Raten auf oder tilgt Schulden.
 * Toleranz wie beim Ausstieg (`LEAD.HYSTERESIS`), damit Rundungen des Etats (10 T€) einen Plan genau auf der Untergrenze nicht kippen.
 */
const buildYear = (club: Club) => !!club.lead && club.lead.planEnd + club.lead.requests - seasonReserve(club) < club.lead.lower - LEAD.HYSTERESIS * revenueOf(club);

/** Notausgang: einen Vertrag auflösen – verhandelt (Spieler stimmt zu oder nicht) bzw. erzwungen; Abfindung und Glaubwürdigkeit */
export function emergencyRelease(world: World, clubId: string, playerId: string, forced = false): { world: World; error?: string; agreed?: boolean } {
  const club = clubOf(world, clubId);
  const p = world.players.find((x) => x.id === playerId);
  if (!club || !p || !contractedTo(p, clubId)) return { world, error: 'Nicht möglich.' };
  if ((club.lead?.stage ?? 0) < 3 || club.finances.balance >= 0) return { world, error: 'Vertragsauflösungen in der Saison gibt es nur in der Notlage: Hochrechnung unter der Kreditlinie und Konto im Minus.' };
  if (!keepsMinimum(world, clubId, p)) return { world, error: belowMinimumText() };
  const agreed = !forced && hash01(`notausgang:${p.id}:${world.date.slice(0, 7)}`) < terminationChance(world, p);
  const name = `${p.firstName} ${p.lastName}`;
  if (!forced && !agreed) {
    const cred = (world.market.credibility[clubId] ?? UTILITY.CREDIBILITY_START) - LEAD.CRED_NEGOTIATED / 2;
    const w0 = { ...world, market: { ...world.market, credibility: { ...world.market.credibility, [clubId]: Math.max(0, cred) } } };
    return { world: isHuman(club) ? addNews(w0, [myNews(world.date, `${name} lehnt eine Auflösung seines Vertrags ab. Bleibt nur der erzwungene Weg – teurer und schlecht für den Ruf.`, 'finance.crisis')]) : w0, agreed: false };
  }
  const fee = Math.round((restCost(world, p) * (forced ? LEAD.RELEASE_FEE_FORCED : LEAD.RELEASE_FEE_NEGOTIATED)) / 1000) * 1000;
  probe({ kind: 'release', club: clubId, option: 'Notlage', chosen: true, value: forced ? 1 : 0, cost: fee, ref: playerId });
  let w = bookExpense(world, clubId, 'salaries', fee, 'release');
  w = { ...w, players: w.players.map((x) => (x.id === playerId ? { ...x, contract: null } : x)) };
  const cred = (w.market.credibility[clubId] ?? UTILITY.CREDIBILITY_START) - (forced ? LEAD.CRED_FORCED : LEAD.CRED_NEGOTIATED);
  w = { ...w, market: { ...w.market, credibility: { ...w.market.credibility, [clubId]: Math.max(0, cred) } } };
  const text = `${forced ? 'Erzwungene' : 'Einvernehmliche'} Vertragsauflösung: ${club.name} trennt sich von ${name} (Abfindung ${Math.round(fee / 1000)} T€).`;
  w = addNews(w, isHuman(club) ? [myNews(world.date, text, 'finance.crisis')] : [{ date: world.date, kind: 'info', mine: false, topic: 'market.league', text }]);
  w = leadLog(w, clubId, 'aufloesung', `Vertrag mit ${name} aufgelöst`, text);
  return { world: refreshLineup(w, clubId), agreed: true };
}

/**
 * P-09 F1 (Bauvermerk 25): Absteiger in der Notlage – erzwungene Auflösung zum Saisonbeginn mit voller Abfindung (`RELEASE_FEE_FORCED`)
 * und Verlust an Glaubwürdigkeit (`CRED_FORCED`). Wer eine Abstiegs- oder Ligaklausel vereinbart hat, ist den Spieler gratis und ohne Rufschaden los.
 */
export function relegationRelease(world: World, clubId: string, playerId: string, credLoss = LEAD.CRED_FORCED): World {
  const p = world.players.find((x) => x.id === playerId);
  const club = clubOf(world, clubId);
  if (!p || !club || !contractedTo(p, clubId)) return world;
  const fee = Math.round((restCost(world, p) * LEAD.RELEASE_FEE_FORCED) / 1000) * 1000;
  let w = bookExpense(world, clubId, 'salaries', fee, 'release');
  w = { ...w, players: w.players.map((x) => (x.id === playerId ? { ...x, contract: null } : x)) };
  const cred = (w.market.credibility[clubId] ?? UTILITY.CREDIBILITY_START) - credLoss;
  w = { ...w, market: { ...w.market, credibility: { ...w.market.credibility, [clubId]: Math.max(0, cred) } } };
  return refreshLineup(w, clubId);
}

/** P-09 F6 (Bauvermerk 28): Tausch im Sommer – Abfindung wie erzwungen (80 %), aber nur kleiner Rufschaden (wie verhandelt) */
export const summerSwapRelease = (world: World, clubId: string, playerId: string) => relegationRelease(world, clubId, playerId, LEAD.CRED_NEGOTIATED);

/** Abfindung einer erzwungenen Auflösung (für die Abwägung der KI) */
export const forcedReleaseFee = (world: World, p: Player) => Math.round((restCost(world, p) * LEAD.RELEASE_FEE_FORCED) / 1000) * 1000;

/** KI in Stufe 3: Verträge mit dem schlechtesten Preis-Leistungs-Verhältnis auflösen, bis die Hochrechnung über der Kreditlinie liegt */
function aiEmergency(world: World, clubId: string): World {
  let w = world;
  for (let k = 0; k < LEAD.RELEASE_MAX_MONTH; k++) {
    const club = clubOf(w, clubId)!;
    if (seasonOutlook(w, club) >= -creditLineOf(club)) break;
    const pick = contractSquadOf(w, clubId)
      .filter((p) => mayReleaseAuto(w, clubId, p) && !p.nextContract && p.contract!.salary > 0)
      .map((p) => ({ p, saving: restCost(w, p) * (1 - LEAD.RELEASE_FEE_NEGOTIATED), value: overall(p) - p.contract!.salary / AI_MONEY.VALUE_EURO }))
      .filter((x) => x.saving > 0)
      .sort((a, b) => a.value - b.value)[0];
    if (!pick) break;
    const r = emergencyRelease(w, clubId, pick.p.id, false);
    w = r.agreed ? r.world : emergencyRelease(r.world, clubId, pick.p.id, true).world;
  }
  return w;
}

/** Nervöser Vorstand in Stufe 2: Raumstufen über der Lizenzauflage und eine Stufe des Leistungszentrums stilllegen (E11, E21) */
function aiMothballCrisis(world: World, club: Club): World {
  let w = world;
  const lv = levelOfClub(world, club.id);
  for (const k of ['press', 'gym', 'medical', 'homeLocker'] as const) {
    const need = ROOMS.LICENCE_ROOMS[lv]?.[k] ?? 0;
    const extra = activeLevel(clubOf(w, club.id)!.venue, k) - need;
    if (extra > 0) w = mothballVenue(w, club.id, k, extra).world;
  }
  // K-18 1k: das Leistungszentrum nur oberhalb des Mindeststandards der Liga stilllegen (darunter erst ab Stufe STANDARD_AI_BELOW_STAGE)
  const floor = (club.lead?.stage ?? 0) < YOUNG.STANDARD_AI_BELOW_STAGE ? YOUNG.STANDARD_TABLE[lv]?.center ?? 0 : 0;
  if (clubOf(w, club.id)!.academy.center > floor) w = mothballAcademy(w, club.id, 'center').world;
  return w;
}

/** Der Finanzplan gehört zur abgelaufenen Saison: am 1. August, bevor der Saisonwechsel den neuen legt */
const planOver = (world: World, club: Club): boolean => world.date >= `${club.lead!.season + 1}-08-01`;

/**
 * Stufe je Verein neu bestimmen, monatlich und am 1. August mit dem neuen Finanzplan (O-131), dazu die KI-Maßnahmen je Stufe. Eine Krise reicht vom
 * ersten Eintritt in Stufe 2, bis der Verein in keiner Stufe mehr ist: Sie kostet einmal Vertrauen und gibt es am Ende zurück, Pendeln zwischen
 * Stufe 1 und 2 zählt nicht (A-152)
 */
export function reviewStages(world: World): World {
  let w = world;
  const news: News[] = [];
  for (const c0 of world.clubs) {
    if (!c0.matchplan || !c0.lead || planOver(w, c0)) continue;
    const club = clubOf(w, c0.id)!;
    const stage = stageOf(w, club);
    const prev = club.lead!.stage;
    if (stage !== prev) {
      probe({ kind: 'stage', club: club.id, option: `${prev}→${stage}`, chosen: true, value: stage });
      const { crisis, ...lead } = club.lead!, starts = stage >= 2 && !crisis, ends = stage === 0 && !!crisis;
      const trust = starts ? -LEAD.TRUST_ENTER_STAGE2 : ends ? LEAD.TRUST_ENTER_STAGE2 : 0;
      w = updateClub(w, club.id, (c) => ({ ...c, lead: { ...lead, stage, stageSince: w.date.slice(0, 7), ...(starts || (crisis && !ends) ? { crisis: true } : {}) },
        boardConfidence: clamp(c.boardConfidence + trust, 0, 100) }));
      if (isHuman(club) && stage >= 1 && stage > prev) news.push(myNews(w.date, STAGE_TEXT[stage] ?? '', 'finance.crisis'));
      if (isHuman(club) && ends) news.push(myNews(w.date, 'Entwarnung: Die Finanzen sind wieder im Plan. Der Vorstand schöpft wieder Vertrauen.', 'finance.crisis'));
      // Baustein 7: Vereinsleben und Feed des Manager-Vereins
      if (stage === 3 && prev < 3) w = leadLog(w, club.id, 'notlage', 'Finanznot: Der Verein prüft Vertragsauflösungen');
      else if (stage === 2 && starts) w = leadLog(w, club.id, 'krise', 'Krisensitzung im Vorstand');
      else if (ends) w = leadLog(w, club.id, 'entwarnung', 'Entwarnung: Die Finanzen sind wieder im Plan');
      // E40f: Die Zeitung meldet eine Eskalation erst ab Stufe 3
      else if (!isHuman(club) && stage === 3 && prev < 3) news.push({ date: w.date, kind: 'info', mine: false, topic: 'other', text: `${club.name} steckt in der Finanznot – der Verein prüft Vertragsauflösungen.` });
    }
    if (club.controller.type === 'ai') {
      if (stage >= 2 && prev < 2 && boardCharacter(club).patience <= 4) w = aiMothballCrisis(w, clubOf(w, club.id)!);
      if (stage >= 3) w = aiEmergency(w, club.id);
    }
  }
  return addNews(w, news);
}

/** Monatlich, vor den Sparmaßnahmen der KI: Vorstandswechsel, Stufen, Glaubwürdigkeit */
export function leadMonth(world: World): World {
  const w = reviewStages(trustResetMonth(world));
  // Glaubwürdigkeit erholt sich über die Jahre (E10)
  const cred = Object.fromEntries(Object.entries(w.market.credibility).map(([k, v]) => [k, v < UTILITY.CREDIBILITY_START ? Math.min(UTILITY.CREDIBILITY_START, v + LEAD.CRED_RECOVER) : v]));
  return { ...w, market: { ...w.market, credibility: cred } };
}

const STAGE_TEXT: Record<number, string> = {
  1: 'Der Vorstand warnt: Das Polster, das er zum Saisonende sehen will, ist nicht erreicht – auch der Saisonplan kommt nicht dorthin oder die Hochrechnung liegt darunter. Bis es wieder steht: keine neuen Investitionen, Ausfälle bitte aus dem eigenen Kader ersetzen.',
  2: 'Krisenstimmung im Vorstand: Geht es schlecht weiter, reicht der Spielraum nicht mehr. Zeit für schmerzhafte Schritte – Geldgeber, Gehaltsverzicht, Sparprogramm.',
  3: `Notlage: Die Hochrechnung liegt unter der Kreditlinie. Der Vorstand erlaubt jetzt Vertragsauflösungen in der Saison (Kader) – verhandelt oder erzwungen, mit Abfindung und Imageschaden.`,
};

