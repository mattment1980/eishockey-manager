/**
 * Z-5: Berater-Anrufe (S-03/S-26). Zwei Arten, nur für Manager-Vereine:
 * - **Geheimtipp** (nur im Sommer): ausländischer Spieler, den es vorher nicht gab (erzeugt in `data/agents.ts`). Der Berater preist ihn
 *   an; die echte Qualität (Schnäppchen, solide, Flop) kennt nur das Spiel. Wahl: Vertrag zur Forderung, **Tryout** (2 Monate, teuer,
 *   danach kennt man ihn genau; andere Vereine und das Ausland können ihn in der Zeit verpflichten) oder absagen.
 * - **Vereinsloser** (immer mal wieder, Saison bis zur Wechselfrist): deutscher Spieler ohne Vertrag; Verhandeln öffnet den Markt.
 * Jeder Anruf ist eine Entscheidung mit Frist (`AGENTS.DUE_DAYS`), danach abgesagt. Stellschrauben `config/agents.ts`.
 */
import type { AgentCall, Club, Player, World } from '@ehm/schema';
import { AGENTS } from './config/agents.ts';
import { addDays, daysBetween, hash01, monthKey } from './calendar.ts';
import { updateClub } from './update.ts';
import { book } from './ledger.ts';
import { isHuman } from './managers.ts';
import { addNews, myNews } from './news.ts';
import { fmtK } from './format.ts';
import { overall } from './ratings.ts';
import { compOf, homeNation } from './leagues.ts';
import { mondayOf } from './week.ts';
import { scoutsOf } from './scouting.ts';
import { availability, checkLimits, sign, rosterCount } from './market/offers.ts';
import { standardTerms } from './market/ai.ts';
import { marketSalary } from './market/valuation.ts';

export type GemTier = 'gem' | 'solid' | 'flop';

const FIRST = ['Mikael', 'Jari', 'Tomas', 'Lars', 'Pavel', 'Kevin', 'Marc', 'Andrej', 'Ole', 'Ryan', 'Petr', 'Janne', 'Sergej', 'Dave'];
const LAST = ['Lindqvist', 'Novak', 'Kowalczyk', 'Brennan', 'Halvorsen', 'Kuusela', 'Marchand', 'Dvořák', 'Sørensen', 'Mäkinen', 'O’Neill', 'Rasmussen', 'Varga', 'Holm'];
/** Name eines (erfundenen) Beraters, fest je Anruf */
export const agentName = (seed: string) => `${FIRST[Math.floor(hash01(`${seed}:f`) * FIRST.length)]} ${LAST[Math.floor(hash01(`${seed}:l`) * LAST.length)]}`;

const callsOf = (c: Club): AgentCall[] => c.agents?.calls ?? [];
const setCalls = (world: World, clubId: string, f: (calls: AgentCall[]) => AgentCall[]) =>
  updateClub(world, clubId, (c) => ({ ...c, agents: { ...(c.agents ?? { calls: [] }), calls: f(callsOf(c)).slice(-40) } }));
const patch = (world: World, clubId: string, id: string, x: Partial<AgentCall>) => setCalls(world, clubId, (cs) => cs.map((a) => (a.id === id ? { ...a, ...x } : a)));

/** Durchschnittliche Stärke (intern) der Vertragsspieler in der Liga des Vereins */
export function leagueMean(world: World, clubId: string): number {
  const club = world.clubs.find((c) => c.id === clubId)!;
  const ids = new Set(world.clubs.filter((c) => c.leagueId === club.leagueId).map((c) => c.id));
  const list = world.players.filter((p) => p.contract && ids.has(p.contract.clubId)).map(overall);
  return list.length ? list.reduce((a, b) => a + b, 0) / list.length : 90;
}

/** Offene Anrufe (Frist läuft) */
export const openAgentCalls = (world: World, clubId: string) => {
  const c = world.clubs.find((x) => x.id === clubId);
  return c ? callsOf(c).filter((a) => a.status === 'open') : [];
};
/** Beendete Tryouts, deren Fenster noch nicht gesehen ist */
export const tryoutsEnding = (world: World, clubId: string) => {
  const c = world.clubs.find((x) => x.id === clubId);
  return c ? callsOf(c).filter((a) => a.status === 'ended' && !a.seen) : [];
};
/** Laufende Tryouts */
export const activeTryouts = (world: World, clubId: string) => {
  const c = world.clubs.find((x) => x.id === clubId);
  return c ? callsOf(c).filter((a) => a.status === 'tryout') : [];
};

/** Kenntnis der eigenen Scouts über einen neuen Geheimtipp (Punkte 0–400 → Stufe 1–2) */
function gemKnowledge(world: World, clubId: string): number {
  const best = Math.max(0, ...scoutsOf(world, clubId).map((s) => s.ratings.scouting / 200));
  return Math.round(AGENTS.GEM_KNOW_BASE + best * AGENTS.GEM_KNOW_SCOUTS);
}
const setKnowledge = (world: World, clubId: string, playerId: string, pts: number): World => {
  const st = world.scouting[clubId];
  if (!st) return world;
  return { ...world, scouting: { ...world.scouting, [clubId]: { ...st, knowledge: { ...st.knowledge, [playerId]: Math.max(st.knowledge[playerId] ?? 0, pts) } } } };
};

/**
 * Anruf eintragen (Spieler ist schon in der Welt – Geheimtipps erzeugt `data/agents.ts`). Forderung: Geheimtipp nach
 * `AGENTS.GEM_ASK` × Marktgehalt (alle gleich angepriesen), Vereinsloser = seine Forderung am Markt.
 */
export function addAgentCall(world: World, clubId: string, p: Player, kind: 'gem' | 'free', tier: GemTier | null, date: string): World {
  const id = `a-${kind}-${p.id}-${date}`;
  const base = marketSalary(world, p);
  const ask = Math.max(15_000, Math.round((base * (kind === 'gem' && tier ? AGENTS.GEM_ASK[tier] : 1)) / 500) * 500);
  const years = kind === 'gem' ? (hash01(`${id}:j`) < 0.5 ? 1 : 2) : 1 + (hash01(`${id}:j`) < 0.4 ? 1 : 0);
  const call: AgentCall = { id, kind, playerId: p.id, agent: agentName(id), date, due: addDays(date, AGENTS.DUE_DAYS), tier, ask, years, status: 'open', tryoutUntil: null, fee: 0, seen: false };
  let w = setCalls(world, clubId, (cs) => [...cs, call]);
  if (kind === 'gem') w = setKnowledge(w, clubId, p.id, gemKnowledge(w, clubId));
  return w;
}

/** Preis des Tryouts: Forderung × Dauer × Faktor (wesentlich teurer als ein normaler Vertrag) */
export const tryoutFee = (a: Pick<AgentCall, 'ask'>) => Math.round((a.ask * AGENTS.TRYOUT_DAYS / 365) * AGENTS.TRYOUT_FACTOR / 500) * 500;

/**
 * Antwort auf einen Anruf: `sign` = Vertrag zur Forderung des Beraters, `tryout` (nur Geheimtipp), `talks` = Verhandeln am Markt
 * (Anruf erledigt), `decline` = absagen. Beim beendeten Tryout: `sign` mit der Forderung, sonst gehen lassen.
 */
export function answerAgent(world: World, clubId: string, callId: string, choice: 'sign' | 'tryout' | 'talks' | 'decline'): { world: World; error?: string } {
  const club = world.clubs.find((c) => c.id === clubId);
  const a = club && callsOf(club).find((x) => x.id === callId);
  if (!club || !a) return { world, error: 'Anruf nicht gefunden' };
  const p = world.players.find((x) => x.id === a.playerId);
  if (choice === 'decline') return { world: patch(world, clubId, callId, { status: a.status === 'ended' ? 'ended' : 'declined', seen: true }) };
  if (choice === 'talks') return { world: patch(world, clubId, callId, { status: 'declined', seen: true }) };
  if (!p || p.contract || p.nextContract) return { world: patch(world, clubId, callId, { status: 'snapped', seen: true }), error: 'Der Spieler ist nicht mehr zu haben.' };
  const av = availability(world, p, clubId);
  if (!av.ok) return { world, error: `Nicht möglich: ${p.lastName} ${av.reason}.` };
  if (choice === 'sign') {
    const limit = checkLimits(world, { ...p, tryout: null }, clubId, av.forSeason);
    if (limit) return { world, error: `Nicht möglich: ${limit}.` };
    const terms = { ...standardTerms(world, p, club, 1), salary: a.ask, years: a.years };
    let w = sign({ ...world, players: world.players.map((x) => (x.id === p.id ? { ...x, tryout: null } : x)) }, { id: `agent-${callId}`, playerId: p.id, clubId, terms, forSeason: av.forSeason, date: world.date, status: 'open', raises: 0 });
    w = patch(w, clubId, callId, { status: 'signed', seen: true });
    return { world: w };
  }
  // Tryout (nur Geheimtipp, nur aus dem offenen Anruf)
  if (a.kind !== 'gem' || a.status !== 'open') return { world, error: 'Kein Tryout möglich' };
  if (club.finances.frozen) return { world, error: 'Transfersperre – erst das Konto sanieren' };
  const fee = tryoutFee(a);
  const until = addDays(world.date, AGENTS.TRYOUT_DAYS);
  let w = updateClub(world, clubId, (c) => book(c, monthKey(world.date), 'salaries', -fee));
  w = { ...w, players: w.players.map((x) => (x.id === p.id ? { ...x, tryout: { clubId, until } } : x)) };
  w = setKnowledge(w, clubId, p.id, AGENTS.TRYOUT_KNOW_START);
  w = patch(w, clubId, callId, { status: 'tryout', tryoutUntil: until, fee });
  w = addNews(w, myNews(world.date, `Tryout: ${p.firstName} ${p.lastName} trainiert zwei Monate bei uns mit (${fmtK(fee)}). Mit jedem Training lernen wir ihn besser kennen – in dieser Zeit können ihn aber auch andere Vereine verpflichten.`, 'market.decision'));
  return { world: w };
}

/** Fenster „Tryout endet“ gesehen */
export const markTryoutSeen = (world: World, clubId: string, callId: string) => patch(world, clubId, callId, { seen: true });

/** Ein deutscher Vereinsloser, den ein Berater anbietet (oder null): passend zu dünn besetzten Positionen, nicht zu schwach */
function freeCandidate(world: World, clubId: string, date: string): Player | null {
  const nation = homeNation(world, clubId);
  const mean = leagueMean(world, clubId);
  const forSeason = availabilitySeason(world, clubId);
  const group = (p: Player) => (p.position === 'G' ? 'G' : p.position === 'LD' || p.position === 'RD' ? 'D' : 'F');
  const need: Record<string, number> = { G: 3, D: 8, F: 13 };
  const have: Record<string, number> = { G: 0, D: 0, F: 0 };
  for (const g of ['G', 'D', 'F']) have[g] = rosterCount(world, clubId, forSeason, (p) => group(p) === g);
  const known = new Set(world.clubs.find((c) => c.id === clubId)!.agents?.calls.map((a) => a.playerId) ?? []);
  const pool = world.players.filter((p) => !p.contract && !p.nextContract && !p.youth && !p.tryout && p.nationalities.includes(nation) && !known.has(p.id) && overall(p) >= mean + AGENTS.FREE_MIN_REL);
  if (!pool.length) return null;
  const score = (p: Player) => overall(p) + (have[group(p)] < need[group(p)] ? 15 : 0) + hash01(`frei:${p.id}:${date}`) * 10;
  return pool.sort((a, b) => score(b) - score(a))[0];
}
const availabilitySeason = (world: World, clubId: string) => {
  const comp = compOf(world, clubId);
  return comp && !comp.finished && world.date <= comp.transferDeadline ? world.season : world.season + 1;
};

/**
 * Täglich (Saison und Sommer): Fristen der Anrufe, Ende der Tryouts, Abwerben durch das Ausland (montags) und gelegentlich
 * ein Anruf zu einem deutschen Vereinslosen (montags; Saison bis zur Wechselfrist, im Sommer immer).
 */
export function agentDay(world: World, date: string): World {
  let w = world;
  const monday = mondayOf(date) === date;
  for (const c0 of world.clubs) {
    if (!isHuman(c0)) continue;
    const id = c0.id;
    for (const a of callsOf(c0)) {
      const p = w.players.find((x) => x.id === a.playerId);
      if (a.status === 'open') {
        if (!p || p.contract || p.nextContract) { w = patch(w, id, a.id, { status: 'snapped', seen: true }); continue; }
        if (a.due < date) w = patch(w, id, a.id, { status: 'expired', seen: true });
        continue;
      }
      if (a.status !== 'tryout') continue;
      // im Tryout von einem anderen Verein verpflichtet
      if (!p || p.contract || p.nextContract) {
        const by = p ? w.clubs.find((c) => c.id === (p.contract?.clubId ?? p.nextContract?.clubId)) : null;
        w = patch(w, id, a.id, { status: 'snapped', seen: false });
        w = addNews(w, myNews(date, by && by.id !== id ? `Tryout beendet: ${p!.firstName} ${p!.lastName} unterschreibt bei ${by.name}.` : `Tryout beendet: ${p ? `${p.firstName} ${p.lastName}` : 'Der Spieler'} hat unterschrieben.`, 'market.decision'));
        continue;
      }
      // Ausland schlägt zu (montags)
      if (monday && hash01(`tryout-ausland:${p.id}:${date}`) < AGENTS.TRYOUT_ABROAD[a.tier ?? 'solid']) {
        w = { ...w, players: w.players.filter((x) => x.id !== p.id) };
        w = patch(w, id, a.id, { status: 'snapped', seen: false });
        w = addNews(w, myNews(date, `Tryout beendet: Ein Verein aus dem Ausland hat bei ${p.firstName} ${p.lastName} zugeschlagen.`, 'market.decision'));
        continue;
      }
      // Kenntnis wächst mit jedem Trainingstag bis zum Ende auf „genau“
      if (a.tryoutUntil) {
        const prog = Math.min(1, daysBetween(a.date, date) / Math.max(1, daysBetween(a.date, a.tryoutUntil)));
        w = setKnowledge(w, id, p.id, Math.round(AGENTS.TRYOUT_KNOW_START + (400 - AGENTS.TRYOUT_KNOW_START) * prog));
      }
      // Ende des Tryouts → Fenster (Vertrag oder gehen lassen); er bleibt vereinslos
      if (a.tryoutUntil && a.tryoutUntil <= date) {
        w = { ...w, players: w.players.map((x) => (x.id === p.id ? { ...x, tryout: null } : x)) };
        w = patch(w, id, a.id, { status: 'ended', seen: false });
      }
    }
    // Anruf zu einem deutschen Vereinslosen
    if (!monday) continue;
    const comp = compOf(w, id);
    const inSeason = !w.offseason && !!comp && !comp.finished;
    if (inSeason && date > comp!.transferDeadline) continue;
    const c = w.clubs.find((x) => x.id === id)!;
    const lastFree = callsOf(c).filter((a) => a.kind === 'free').map((a) => a.date).sort().pop();
    if (lastFree && daysBetween(lastFree, date) < AGENTS.FREE_GAP) continue;
    if (openAgentCalls(w, id).length) continue;
    if (hash01(`berater-frei:${id}:${date}`) >= AGENTS.FREE_CHANCE) continue;
    const p = freeCandidate(w, id, date);
    if (p) w = addAgentCall(w, id, p, 'free', null, date);
  }
  return w;
}
