/** Markt: Verfügbarkeit, Angebote, Verhandlungsstand, Unterschrift */
import { INPUT_MSG, PROBE, fitsSchema, probe } from '../base/index.ts';
import { TermsSchema } from '@ehm/schema';
import { playerIndex, clubOf, firstYearYouth, group, contractSquadOf, nextLeagueOf, optionFor, squadOf, contractedTo } from '../base/index.ts';
import { fmtNum, seasonLabel } from '../base/index.ts';
import { feeDue, bookFee } from './trainingFee.ts';
import { compOf, endsWithSeason, leavesAfter, movesKey, nextSeasonContract, rulesOf, rulesOfFor, talentsOn } from '../base/index.ts';
import { planningStart } from './window.ts';
import { DECISION } from '../config/market.ts';
import { addDays, daysBetween, formatDate, hash01, mondayOf } from '../base/index.ts';
import { autoMatchplan } from '../lineup/index.ts';
import { climbRefusal, climbView, coverPlan, givesOption } from '../training/index.ts';
import { coverCheck, slotsOption, youngOption } from '../lineup/index.ts';
import { isHuman, humanClubIds } from '../base/index.ts';
import { NEWS_MAX, addNews, myNews } from '../base/index.ts';
import { YOUNG } from '../config/young.ts';
import { coachGrid, leagueDemand, overall, toDisplay } from '../base/index.ts';
import { makeContract } from '@ehm/schema';
import type { Market, News, Offer, Player, Terms, World } from '@ehm/schema';
import { isImportDE } from '../base/index.ts';
import { dealValue, recordDeal, recordOffer } from './stats.ts';
import { offerUtility, preferences, strengthRanking, marketPrice, askFrom, utilityParts } from './valuation.ts';
import { updateClub } from '../base/index.ts';
import { fitFace } from '../base/index.ts';
import { SQUAD } from '../config/lead.ts';

export type Availability =
  | { ok: true; forSeason: number; immediate: boolean }
  | { ok: false; reason: string };

/**
 * K-18 3f Erstverhandlungsrecht: Stichtag, bis zu dem (einschließlich) nur der Ausbildungsverein mit dem Spieler verhandeln darf –
 * für ein Eigengewächs, das noch bei seinem Ausbildungsverein unter Vertrag steht, im letzten Vertragsjahr. null = gilt nicht (mehr).
 * Eine Regel, kein Bonus: am Angebot selbst ändert sich nichts.
 */
export function firstTalkUntil(world: World, p: Player): string | null {
  if (!p.contract || p.nextContract || p.youth) return null;
  if (p.youthClub !== p.contract.clubId || p.contract.untilSeason !== world.season) return null;
  const until = `${world.season}-${YOUNG.FIRST_TALK_UNTIL}`;
  return world.date <= until ? until : null;
}

/** `fromNext` (B-12): ein Vereinsloser soll erst ab der nächsten Saison unterschreiben (Vorvertrag) statt sofort */
export function availability(world: World, p: Player, clubId: string, fromNext = false): Availability {
  const season = world.season;
  if (p.youth) return { ok: false, reason: 'Jugendspieler – nicht auf dem Markt' };
  if (p.nextContract && !optionFor(world, p, clubId)) return { ok: false, reason: `hat bereits für ${p.nextContract.fromSeason ?? season + 1}/${String((p.nextContract.fromSeason ?? season + 1) + 1).slice(2)} unterschrieben` };
  // Wer nach dieser Saison geht, unterschreibt für die neue nicht mehr (B-72)
  const leaves = leavesAfter(world, p) ? { ok: false as const, reason: p.leaving?.why === 'abroad' ? 'geht im Sommer in eine stärkere Liga' : 'hört nach dieser Saison auf' } : null;
  if (leaves && p.contract) return leaves;
  if (world.market.blocked.includes(`${p.id}:${clubId}`)) return { ok: false, reason: 'hat die Gespräche mit euch abgebrochen' };
  const final = world.market.finals[p.id];
  if (final && !final.clubs.includes(clubId)) return { ok: false, reason: 'verhandelt vor seiner Entscheidung nur noch mit den besten Angeboten' };
  if (!p.contract) {
    const comp = compOf(world, clubId);
    const immediate = !fromNext && !!comp && !comp.finished && world.date <= comp.transferDeadline;
    return leaves && !immediate ? leaves : { ok: true, forSeason: immediate ? season : season + 1, immediate };
  }
  if (!endsWithSeason(world, p)) return { ok: false, reason: `unter Vertrag bis ${p.contract.untilSeason + 1}` };
  // K-18 3f: Erstverhandlungsrecht – im letzten Vertragsjahr verhandelt bis zum Stichtag nur der Ausbildungsverein mit seinem Eigengewächs
  const first = firstTalkUntil(world, p);
  if (first && !contractedTo(p, clubId)) return { ok: false, reason: `Erstverhandlungsrecht des Ausbildungsvereins bis ${formatDate(first)}` };
  if (world.date < planningStart(season) && !contractedTo(p, clubId)) return { ok: false, reason: 'Verhandlungen für die nächste Saison ab 1. November' };
  return { ok: true, forSeason: season + 1, immediate: false };
}

/** Spieler, um die gerade geboten werden kann (aus Sicht eines Vereins) */
export function marketPlayers(world: World, clubId: string): Player[] {
  return world.players.filter((p) => !contractedTo(p, clubId) || endsWithSeason(world, p))
    .filter((p) => availability(world, p, clubId).ok);
}

// ---------------------------------------------------------------- Angebote

export interface OfferResponse {
  kind: 'accepted' | 'interested' | 'lowball' | 'insulted' | 'blocked' | 'invalid';
  text: string;
  demand?: number;
}

export function marketNews(m: Market, n: News): Market {
  return { ...m, news: [n, ...m.news].slice(0, NEWS_MAX) };
}

/**
 * Kadergröße und Ausländerzahl aller Vereine für eine Saison in einem Durchgang (gleiche Zählung wie `rosterCount`,
 * Zwischenspeicher je Spielerliste): Die Marktrunde fragt diese Zahlen für jedes offene Angebot ab.
 */
const countCache = new WeakMap<Player[], Map<string, Map<string, [number, number]>>>();
function rosterCounts(world: World, clubId: string, forSeason: number): [number, number] {
  let bySeason = countCache.get(world.players);
  if (!bySeason) { bySeason = new Map(); countCache.set(world.players, bySeason); }
  const key = `${world.season}:${forSeason}:${movesKey(world)}`;
  let m = bySeason.get(key);
  if (!m) {
    m = new Map();
    const add = (id: string, imp: boolean) => { const c = m!.get(id) ?? [0, 0]; c[0]++; if (imp) c[1]++; m!.set(id, c); };
    for (const p of world.players) {
      if (p.youth?.upUntil) continue;
      const imp = isImportDE(p);
      if (forSeason === world.season) { if (p.contract && !p.loan) add(p.contract.clubId, imp); continue; }
      const next = nextSeasonContract(world, p);
      if (next) add(next.clubId, imp);
    }
    bySeason.set(key, m);
  }
  return m.get(clubId) ?? [0, 0];
}

/**
 * B-12 Ersatzlizenz (Matthias 11.12.2026, KI und Manager): Je Spieler, der noch mindestens `SQUAD.REQUEST_OUT_DAYS` Tage ausfällt,
 * darf ein Verein in der laufenden Saison einen Spieler über die Kadergrenze verpflichten – nur mit Vertrag bis Saisonende.
 * Kommt der Verletzte zurück, bleibt der Kader bis Saisonende größer; der Kader der nächsten Saison zählt die Ersatzverträge nicht.
 */
export function longInjured(world: World, clubId: string): number {
  return world.players.filter((p) => contractedTo(p, clubId) && !p.loan && p.injury && daysBetween(world.date, p.injury.out) >= SQUAD.REQUEST_OUT_DAYS).length;
}

/**
 * Geplanter Austausch (L30): Wer für diesen Neuen gehen soll, gibt Kaderplatz und Lizenz schon beim Angebot frei; sein Vertrag endet am Tag der Zusage. Ohne
 * Angebot zählt ein Austausch, für den der Ersatz noch fehlt, danach nur der für genau diesen Spieler
 */
function swapFor(world: World, p: Player, clubId: string, forSeason: number): Player | undefined {
  const plan = talentsOn('STARS') && forSeason > world.season ? clubOf(world, clubId)?.plan : undefined;
  if (!plan?.swaps?.length || plan.season !== forSeason) return undefined;
  const asked = world.market.offers.some((o) => o.playerId === p.id && o.clubId === clubId && o.status === 'open');
  const s = plan.swaps.find((x) => x.in === p.id) ?? (asked ? undefined : plan.swaps.find((x) => !x.in));
  const out = s && playerIndex(world).get(s.out);
  return out && nextSeasonContract(world, out)?.clubId === clubId ? out : undefined;
}

export function checkLimits(world: World, p: Player, clubId: string, forSeason: number, terms?: Pick<Terms, 'years'>): string | null {
  const rules = rulesOfFor(world, clubId, forSeason);
  const alreadyMine = forSeason === world.season ? contractedTo(p, clubId) : false;
  const extra = forSeason === world.season && terms?.years === 1 ? longInjured(world, clubId) : 0, out = swapFor(world, p, clubId, forSeason);
  if (!alreadyMine && rosterCounts(world, clubId, forSeason)[0] - (out ? 1 : 0) >= rules.maxRoster + extra) return 'Kader voll';
  // Transfersperre (Konto unter der Kreditlinie): nur eigene Spieler verlängern
  if (!alreadyMine && !contractedTo(p, clubId) && clubOf(world, clubId)?.finances.frozen) return 'Transfersperre – das Konto liegt unter der Kreditlinie';
  if (isImportDE(p) && !alreadyMine && !(contractedTo(p, clubId)) && rosterCounts(world, clubId, forSeason)[1] - (out && isImportDE(out) ? 1 : 0) >= rules.importSlotsRoster) return 'keine Ausländerlizenz frei';
  return null;
}

/** Angebot abgeben (oder ersetzen) und sofortige Reaktion des Spielers erhalten. */
export function submitOffer(world: World, playerId: string, clubId: string, terms: Terms): { world: World; response: OfferResponse; error?: string } {
  const p0 = playerIndex(world).get(playerId);
  if (!p0) return { world, error: INPUT_MSG.unknown, response: { kind: 'invalid', text: INPUT_MSG.unknown } };
  if (!fitsSchema(TermsSchema, terms)) return { world, error: INPUT_MSG.number, response: { kind: 'invalid', text: INPUT_MSG.number } };
  const p = p0;
  const av = availability(world, p, clubId, !!terms.fromNext);
  if (!av.ok) return { world, response: { kind: 'blocked', text: `${p.lastName} ${av.reason}.` } };
  const limit = checkLimits(world, p, clubId, av.forSeason, terms);
  if (limit) return { world, response: { kind: 'invalid', text: `Nicht möglich: ${limit}.` } };

  const climb = climbRefusal(world, p, clubId, terms.years);
  if (climb) return { world, response: { kind: 'blocked', text: `${p.lastName} ${climb}.` } };

  const key = `${p.id}:${clubId}`;
  const wm = world.market;
  let market: Market = { ...wm, offers: [...wm.offers], decideBy: { ...wm.decideBy }, patience: { ...wm.patience }, blocked: [...wm.blocked] };
  const u = offerUtility(world, p, clubId, terms, av.forSeason);
  const patience = market.patience[key] ?? 3;
  // Neue Frist auch, wenn die alte ohne ein offenes Angebot verstrichen ist oder vor der nächsten Marktrunde endet
  if (!wm.offers.some((o) => o.playerId === p.id && o.status === 'open')) {
    const old = market.decideBy[p.id];
    if (!old || old <= world.date) market.decideBy[p.id] = decisionDateFor(world, p);
    else market.decideBy[p.id] = withRound(world, old);
  }

  const pr = preferences(world, p);
  const exp = askFrom(world, p, clubId);
  const demand = Math.round((terms.salary + ((0.05 - u) / Math.max(0.3, pr.money)) * exp) / 500) * 500;

  if (u < -0.35 || u < -0.1) {
    const insult = u < -0.35;
    const left = patience - (insult ? 2 : 1);
    market.patience[key] = left;
    if (left <= 0) {
      market.blocked.push(key);
      market.offers = market.offers.map((o) => (o.playerId === p.id && o.clubId === clubId && o.status === 'open' ? { ...o, status: 'withdrawn' } : o));
      return { world: { ...world, market }, response: { kind: 'blocked', text: `${p.lastName} bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen.` } };
    }
    return {
      world: { ...world, market },
      response: {
        kind: insult ? 'insulted' : 'lowball',
        demand,
        text: insult
          ? `${p.lastName} fühlt sich nicht ernst genommen. Sein Berater nennt ca. ${fmtEuro(demand)} als Gehalt (bei sonst gleichen Bedingungen).`
          : `${p.lastName} ist interessiert, aber das reicht ihm nicht. Sein Berater fordert ca. ${fmtEuro(demand)}.`,
      },
    };
  }

  market.offers = market.offers.map((o) => (o.playerId === p.id && o.clubId === clubId && o.status === 'open' ? { ...o, status: 'withdrawn' } : o));
  const prev = world.market.offers.filter((o) => o.playerId === p.id && o.clubId === clubId).length;
  const offer: Offer = { id: `o${world.market.offers.length + 1}-${p.id}-${clubId}`, playerId: p.id, clubId, terms, forSeason: av.forSeason, date: world.date, status: 'open', raises: prev };
  market.offers.push(offer);
  // P-08: gültiges Angebot zählt als Nachfrage im Segment des Spielers
  let w: World = { ...world, market: recordOffer(world, market, p) };

  // Vereinslose entscheiden bei klar gutem Angebot sofort
  if (av.immediate && !world.market.finals[p.id] && u >= 0.15 && u >= bestOtherUtility(w, p, clubId) + 0.1) {
    w = sign(w, offer);
    return { world: w, response: { kind: 'accepted', text: `${p.firstName} ${p.lastName} sagt zu und unterschreibt sofort!` } };
  }
  const t = tendency(w, p, clubId);
  return {
    world: w,
    response: { kind: 'interested', text: `${p.lastName} prüft das Angebot und will sich bis ${formatDate(market.decideBy[p.id])} entscheiden. ${t.text}` },
  };
}

function fmtEuro(v: number) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v);
}

function bestOtherUtility(world: World, p: Player, exceptClub: string): number {
  const others = world.market.offers.filter((o) => o.playerId === p.id && o.status === 'open' && o.clubId !== exceptClub);
  return others.length ? Math.max(...others.map((o) => offerUtility(world, p, o.clubId, o.terms, o.forSeason))) : -Infinity;
}

export function withdrawOffer(world: World, playerId: string, clubId: string): World {
  const market = { ...world.market, offers: world.market.offers.map((o) => (o.playerId === playerId && o.clubId === clubId && o.status === 'open' ? { ...o, status: 'withdrawn' as const } : o)) };
  return { ...world, market };
}

/** Marktlage zu einem Spieler aus Sicht eines Vereins */
export interface MarketInfo {
  interested: number;
  topClub: boolean;
  myOffer: Offer | null;
  decideBy: string | null;
  /** letzte Runde läuft: neue Vereine kommen nicht mehr dazu */
  final: boolean;
  tendency: Tendency;
}
/** Stand eines Angebots im Vergleich zum besten anderen (K-22 L50), vom besten zum schlechtesten */
export const STAGES = ['clear', 'leading', 'close', 'behind', 'far'] as const;
export type Stage = (typeof STAGES)[number];
export interface Tendency { code: 'none' | Stage; text: string }

const STAGE_TEXT: Record<Stage, string> = {
  clear: 'Euer Angebot liegt klar vorne.', leading: 'Euer Angebot liegt vorne.', close: 'Es ist knapp – ein anderer Verein ist dicht dran.',
  behind: 'Ein anderer Verein liegt vorne. Nachbessern?', far: 'Ein anderer Verein liegt klar vorne. Nachbessern?',
};
export const stageText = (code: Tendency['code']): string => (code === 'none' ? '' : STAGE_TEXT[code]);
/** Liegt das Angebot hinten? */
export const trails = (code: Tendency['code']): boolean => code === 'behind' || code === 'far';

export function tendency(world: World, p: Player, clubId: string): Tendency {
  const mine = world.market.offers.find((o) => o.playerId === p.id && o.clubId === clubId && o.status === 'open');
  if (!mine) return { code: 'none', text: '' };
  const u = offerUtility(world, p, clubId, mine.terms, mine.forSeason);
  const other = bestOtherUtility(world, p, clubId);
  if (other === -Infinity) return { code: 'clear', text: 'Bisher liegt nur euer Angebot vor.' };
  const lead = u - other, D = DECISION;
  const code: Stage = lead >= D.CLEAR_LEAD ? 'clear' : lead >= D.AHEAD ? 'leading' : lead >= -D.AHEAD ? 'close' : lead >= -D.CLEAR_LEAD ? 'behind' : 'far';
  return { code, text: stageText(code) };
}

export function marketInfo(world: World, p: Player, clubId: string): MarketInfo {
  const open = world.market.offers.filter((o) => o.playerId === p.id && o.status === 'open');
  const strong = strengthRanking(world).slice(0, 4);
  return {
    interested: new Set(open.map((o) => o.clubId)).size,
    topClub: open.some((o) => o.clubId !== clubId && strong.includes(o.clubId)),
    myOffer: open.find((o) => o.clubId === clubId) ?? null,
    decideBy: world.market.decideBy[p.id] ?? null,
    final: !!world.market.finals[p.id],
    tendency: tendency(world, p, clubId),
  };
}

/** Letzter Tag vor dem Saisonwechsel, an dem offene Angebote verfallen */
const lastDay = (world: World): string => addDays(`${world.season + 1}-08-01`, -1);

/**
 * Frist so, dass nach dem ersten Angebot noch mindestens eine Marktrunde kommt (K-22 L49, Prüfbericht 2 Fund 3): Sonst begänne die letzte Runde im selben
 * Augenblick, und kein anderer Verein käme zum Zug. Nur in der letzten Woche vor dem Saisonwechsel reicht die Zeit dafür nicht.
 */
function withRound(world: World, by: string): string {
  const first = addDays(mondayOf(world.date), 8), end = lastDay(world);
  return by >= first ? by : first <= end ? first : end > world.date ? end : by;
}

/** Neue Frist, wenn am Stichtag kein Angebot überzeugt: `DECISION.AGAIN` Tage später, aber immer noch vor dem Saisonwechsel (L33) */
export function nextDecision(world: World): string {
  const by = addDays(world.date, DECISION.AGAIN), latest = `${world.season + 1}-${DECISION.LATEST}`, end = lastDay(world);
  return by <= latest || world.date >= end ? by : world.date < latest ? latest : end;
}

/** Bis wann sich der Spieler entscheidet – immer vor dem Saisonwechsel, an dem offene Angebote verfallen (L33) */
export function decisionDateFor(world: World, p: Player): string {
  const D = DECISION, h = hash01(`frist:${p.id}:${world.season}`);
  const latest = `${world.season + 1}-${D.LATEST}`;
  const strength = toDisplay(overall(p));
  const start = !p.contract || world.date > planningStart(world.season) ? world.date : planningStart(world.season);
  const base = p.contract ? D.DAYS[strength >= 13 ? 0 : strength >= 11 ? 1 : 2] : D.FREE, spread = p.contract ? D.SPREAD : D.FREE_SPREAD;
  const days = base + Math.round(h * spread);
  const room = Math.max(1, daysBetween(start, latest)), longest = p.contract ? Math.max(...D.DAYS) + D.SPREAD : D.FREE + D.FREE_SPREAD;
  const by = addDays(start, room >= longest ? days : Math.max(1, Math.round((days * room) / longest)));
  return withRound(world, by);
}

const withoutLoan = (p: Player): Player => { if (!p.loan) return p; const { loan: _l, ...rest } = p; return rest as Player; };

/** Mess-Code (T-14 S5): Abschluss mit Zahl der Bieter, Preis gegen Basispreis und dem Grund, der gegen das zweitbeste Angebot den Ausschlag gab */
function probeDeal(world: World, p: Player, offer: Offer): void {
  const t = offer.terms, base = Math.max(1, marketPrice(world, p));
  const rivals = world.market.offers.filter((o) => o.playerId === p.id && o.status === 'open' && o.clubId !== offer.clubId);
  const second = rivals.map((o) => ({ o, u: offerUtility(world, p, o.clubId, o.terms, o.forSeason) })).sort((a, b) => b.u - a.u)[0]?.o;
  let reason: string | undefined;
  if (second) {
    const mine = utilityParts(world, p, offer.clubId, t, offer.forSeason), other = utilityParts(world, p, second.clubId, second.terms, second.forSeason);
    reason = (Object.keys(mine) as (keyof typeof mine)[]).sort((a, b) => mine[b] - other[b] - (mine[a] - other[a]))[0];
  }
  probe({ kind: 'deal', club: offer.clubId, option: contractedTo(p, offer.clubId) ? 'Verlängerung' : 'Neuzugang', chosen: true, value: dealValue(world, p, offer.clubId, t) / base, cost: t.salary, reason, ref: p.id,
    data: { bidders: 1 + new Set(rivals.map((o) => o.clubId)).size, all: new Set([offer.clubId, ...world.market.offers.filter((o) => o.playerId === p.id && o.forSeason === offer.forSeason).map((o) => o.clubId)]).size, years: t.years, season: offer.forSeason, final: world.market.finals[p.id] ? 1 : 0, ask: world.market.asking[p.id] ?? 1 } });
}

/** Vertrag schließen */
export function sign(world: World, offer: Offer): World {
  const p = playerIndex(world).get(offer.playerId)!;
  const t = offer.terms;
  // Ist er seit dem Angebot seiner Liga entwachsen, gilt es nur noch für ein Jahr
  const years = climbView(world, p, offer.clubId) === 'same' ? 1 : t.years;
  const option = givesOption(world, p, offer.clubId);
  const contract = makeContract({
    clubId: offer.clubId, salary: t.salary, untilSeason: offer.forSeason + years - 1, role: t.role,
    perks: t.perks, bonus: t.bonus, clauses: t.clauses,
    promises: t.promises.map((type) => ({ type, status: 'ok' as const, strikes: 0 })),
    fromSeason: offer.forSeason,
    ...(nextLeagueOf(world, offer.clubId).id !== clubOf(world, offer.clubId)?.leagueId ? { moveKnown: world.season } : {}),
    ...(option ? { option } : {}),
  });
  const immediate = offer.forSeason === world.season;
  const fromClub = p.contract?.clubId;
  // Kommt ein Vereinsloser für einen Jugendspieler im ersten Vertragsjahr? Dann darf der Jugendspieler kostenlos gehen (`club/replaceYouth.ts`)
  if (immediate && !fromClub && contractSquadOf(world, offer.clubId).some((x) => firstYearYouth(world, x) && group(x.position) === group(p.position) && overall(x) < overall(p))) contract.frees = true;
  if (PROBE.on) probeDeal(world, p, offer);
  // K-18 Stufe 2 (5a): Ausbildungsentschädigung beim ersten Wechsel weg vom Ausbildungsverein
  const due = feeDue(world, p, offer.clubId, offer.forSeason);
  // G-08: kein doppeltes Gesicht im neuen Kader
  const pf = due ? { ...fitFace(world, offer.clubId, p), feePaid: due.amount } : fitFace(world, offer.clubId, p);
  // K-18 Stufe 2: Wechsel ab sofort beendet eine Förderlizenz
  const players = world.players.map((x) => (x.id !== p.id ? x : immediate ? { ...withoutLoan(pf), contract, nextContract: null } : { ...pf, nextContract: contract }));
  let market: Market = {
    // P-08: Abschluss im Verhältnis zum Marktpreis mitschreiben, Forderung des Vereinslosen zurücksetzen
    ...recordDeal(world, world.market, p, t.salary, dealValue(world, p, offer.clubId, t)),
    offers: world.market.offers.map((o) => (o.playerId !== p.id || o.status !== 'open' ? o : o.id === offer.id ? { ...o, status: 'accepted' as const } : { ...o, status: 'rejected' as const })),
    // Kopie: die Welt davor darf sich nicht ändern (Sprunglänge, Multiplayer)
    decideBy: Object.fromEntries(Object.entries(world.market.decideBy).filter(([k]) => k !== p.id)),
    finals: Object.fromEntries(Object.entries(world.market.finals).filter(([k]) => k !== p.id)),
  };
  const club = clubOf(world, offer.clubId)!;
  const human = [...humanClubIds(world)];
  const mine = human.includes(offer.clubId) || (!!fromClub && human.includes(fromClub)) || world.market.offers.some((o) => o.playerId === p.id && human.includes(o.clubId) && o.status === 'open');
  const extension = fromClub === offer.clubId;
  const seasonTxt = immediate ? 'ab sofort' : `ab ${seasonLabel(offer.forSeason)}`;
  const time = `${years} ${years === 1 ? 'Jahr' : 'Jahre'}`;
  const text = extension
    ? `${p.firstName} ${p.lastName} verlängert bei ${club.name} (${time}${option ? ', mit Aufstiegsoption' : ''}).`
    : `${p.firstName} ${p.lastName} ${p.nextContract?.option ? 'zieht seine Aufstiegsoption und ' : ''}unterschreibt bei ${club.name} ${seasonTxt} (${time}).${due ? ` Ausbildungsentschädigung: ${fmtNum(due.amount)} € an ${clubOf(world, due.to)?.name ?? 'den Ausbildungsverein'}.` : ''}`;
  // Eigener Spieler geht zu einem anderen Verein → Fenster; eigene Zusagen meldet die Entscheidung darunter
  const leaves = !!fromClub && human.includes(fromClub) && !human.includes(offer.clubId);
  market = marketNews(market, { date: world.date, text, kind: 'signing', mine, topic: leaves ? 'market.decision' : 'market.league' });
  // Entscheidung auf ein Angebot des Managers: eigene Meldung mit Zusage oder Absage (S-14)
  for (const o of world.market.offers) {
    if (o.playerId !== p.id || o.status !== 'open' || !human.includes(o.clubId)) continue;
    const yes = o.id === offer.id;
    market = marketNews(market, { date: world.date, kind: 'decision', mine: true, topic: 'market.decision', text: yes
      ? `Zusage: ${p.firstName} ${p.lastName} nimmt euer Angebot an (${seasonTxt}, ${time}${option ? ', mit Aufstiegsoption' : ''}).`
      : `Absage: ${p.firstName} ${p.lastName} hat sich für ${club.name} entschieden – euer Angebot ist damit vom Tisch.` });
  }
  let w: World = { ...world, players, market };
  if (due) w = bookFee(w, offer.clubId, due);
  if (immediate) w = refreshLineup(w, offer.clubId);
  return w;
}

/**
 * Manager: Abgang ohne Ersatz im Kader – er bleibt in der gespeicherten Aufstellung (die Personalnot-Regel füllt die Lücke am Spieltag),
 * der Manager bekommt einmal eine Meldung mit dem Weg (O-68)
 */
function noteLineupGaps(world: World, plan: NonNullable<World['clubs'][number]['matchplan']>, squadIds: ReadonlySet<string>): World {
  const gone = [...new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies])].filter((id) => !squadIds.has(id));
  const idx = playerIndex(world);
  const news = gone.map((id) => {
    const p = idx.get(id);
    return myNews(world.date, `Kein Ersatz für ${p ? `${p.firstName} ${p.lastName}` : 'einen Abgang'}: Er ist nicht mehr im Kader, sein Platz in der Aufstellung ist frei. Im Kader ist niemand mehr frei – zieh einen Nachwuchsspieler hoch oder verpflichte einen Vereinslosen.`, 'lineup.cover');
  }).filter((n) => !world.market.news.some((x) => x.text === n.text));
  return addNews(world, news);
}

/** Aufstellung eines KI-Vereins nach Kaderänderung neu bauen; beim Menschen nur Abgänge ersetzen, wenn sie ungültig ist. */
export function refreshLineup(world: World, clubId: string): World {
  const club = clubOf(world, clubId)!;
  const roster = squadOf(world, clubId);
  const ids = new Set(roster.map((p) => p.id));
  const plan = club.matchplan;
  const valid = plan && [...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies, ...plan.powerPlay.flatMap((u) => [...u.forwards, ...u.defense]), ...plan.penaltyKill.flatMap((u) => [...u.forwards, ...u.defense])].every((id) => ids.has(id));
  if (isHuman(club) && valid) return world;
  // Manager: gespeicherte Aufstellung behalten, nur Abgänge ersetzen (S-12) – kein stiller Neuaufbau
  if (isHuman(club) && plan) {
    try {
      const next = coverPlan(plan, roster, world.date, coverCheck(world, clubId, roster), coachGrid(world, clubId)).plan;
      return noteLineupGaps(updateClub(world, clubId, (c) => ({ ...c, matchplan: next })), next, ids);
    } catch { /* unten neu aufbauen */ }
  }
  try {
    const next = autoMatchplan(roster, { countryCode: 'DE', importSlotsGame: rulesOf(world, clubId).importSlotsGame, tactics: plan?.tactics, keep: plan ? { specialTeams: plan.specialTeams, matchups: plan.matchups, rules: plan.rules, captain: plan.captain && ids.has(plan.captain) ? plan.captain : null } : undefined, young: youngOption(world, club), slots: slotsOption(world, clubId, roster), grid: coachGrid(world, clubId), demand: leagueDemand(world, clubId) });
    return updateClub(world, clubId, (c) => ({ ...c, matchplan: next }));
  } catch {
    return world;
  }
}
