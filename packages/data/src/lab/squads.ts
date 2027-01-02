/**
 * T-14 Schicht 5, Block 2 und 3 „Markt, Kader, Verein, Welt“: Messfühler für die übrigen Zeilen der Abdeckungsliste
 * (`docs/t14-daten/abdeckung-schicht5.md`). Liest die Welt und das Entscheidungsprotokoll nur. Auswertung: `squadValues.ts`.
 * Zeitpunkte: Mai (Plan nach der Saisonbilanz), 31. Juli, 1. September, letzter Spieltag; dazu jeder Abschluss einzeln.
 */
import type { Club, Player, World } from '@ehm/schema';
import {
  CONFIG, PROBE, bonusCost, nextSeasonContract, ROLE_MAIN, ROSTER_MIN, aboveLeagueCap, academyDegree, addDays, ageOn, aiPerceived, bidderOf, clubOf, coachSkill, compOf, contractedTo, expectedIncome, finalPlaceOf, isImportDE, leagueStrengths, levelOfClub, marketValue, mondayOf, nextLeagueWorld,
  firstYearYouth, overall, patronGrant, placeOf, planStrength, seatStrength, playerIndex, contractSquadOf, posGroup, rulesOf, seasonAge, loanedPay, signedFor, slotGroup, squadOf, staffOfClub, starters, strengthForGoal, talentStars, teamStrength, toDisplay1, type ProbeEntry,
} from '@ehm/core';
import { talentCollector, type A2Season } from './talents.ts';

const GOALS = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
const st = (p: Player) => toDisplay1(overall(p));
const r2 = (v: number) => Math.round(v * 100) / 100;
export type Tally = Record<string, number>;
const add = (t: Tally, k: string, n = 1) => { t[k] = (t[k] ?? 0) + n; };

/** Ein Abschluss (KI oder automatische Zuteilung); `ratio` = Gehalt ohne Rabatte ÷ Basispreis des Spielers, `over` = Gehalt ÷ „bis“ des Platzes */
export type Deal = {
  date: string; club: string; lv: number; p: string; g: 'F' | 'D' | 'G'; pos?: string; q: number; age: number; imp: 0 | 1; ext: 0 | 1; season: number; now: 0 | 1;
  sal: number; ratio: number; years: number; n: number; final: 0 | 1; type: number; why: string | null; over: number | null;
  /** Mehrjahresvertrag über dem dauerhaften Geld; null = kein Kaderplan oder Einjahresvertrag */
  long: 0 | 1 | null; ask: number; auto: 0 | 1;
  /** Zuteilung am Saisonwechsel, für die der Plan keinen offenen Platz hatte */
  noSlot: 0 | 1;
  /** alle Bieter, auch ausgestiegene (`n` = wer am Ende noch dabei war) */
  all: number;
  /** Blick des Käufers: gesehene minus echte Stärke, nur Neuzugänge */
  seen: number | null;
  /** Potenzial (Anzeige) */
  pot?: number;
};
/** `strength` = Vorgabe für den Einkauf, `real` = Spieler unter Vertrag plus geplante Plätze (L59) */
export type Shot = { goal: number; need: number; strength: number; real: number; players: number; oneYear: number; signed: number; slots: number; swaps: number; items: Tally; rest: number; situation: string | null; announcedNeed: number | null; backer: number; backerMax: number; wish: number };
export type SquadRow = {
  id: string; lv: number; lid: string; style: Club['profile']; bidder: number; dynasty: 0 | 1; patron: 0 | 1;
  /** Ligaebene der Vorsaison (0 = neu) */
  prev: number;
  /** Auftrag des Vorstands: 1 erfüllt, 0 verfehlt; fehlt = keiner */
  task?: 0 | 1;
  /** Trainerwechsel im Sommer nach dieser Saison: Abfindung, Mehrgehalt im Jahr, Konto davor (€) */
  coachSummer?: { fee: number; raise: number; balance: number };
  wish: number | null; goal: number | null; announced: number | null; final: number | null;
  may: Shot | null; sep: Shot | null;
  /** Kader am 1. September; `pos` = Spieler je Feldposition (`FIELD`), `foreign` = Plätze der Reihen und Paare mit einem Spieler fremder Position, alle besetzten (B-66); `lined` = dasselbe in der echten Aufstellung */
  squad: { n: number; F: number; D: number; G: number; imp: number; u23: number; ge12: number; ge13: number; aboveCap: number; top: number; mid: number; low: number; avg: number; max: number; years: [number, number, number]; badLeague: number; leagueClause: number; loaned: number; newcomers: number; pos?: number[]; lined?: [number, number]; foreign?: [number, number]; staffShare: number; staffSkill: number; coach: number } | null;
  strength: number | null;
  /** zugeteilte Jugendspieler im ersten Vertragsjahr am 1. September (A-100) */
  kids?: number;
  /** Verträge mit Final- oder Meisterprämie (L62) */
  success: number;
  /** Gehalt der Ausländer und der Deutschen bei Stärke 10–12: Summe, Zahl */
  pay: { imp: [number, number]; de: [number, number] } | null;
  /** Gerüst (Stufe 1 des Platzplans) belegt am letzten Spieltag: belegt, vorgesehen */
  core: [number, number] | null;
  /** Austausche, bei denen am 31. Juli alter und neuer Spieler beide unter Vertrag stehen */
  tooMany: number | null;
  /** Gehälter für die neue Saison, die am 31. Juli unter Vertrag standen und am 1. August nicht mehr da sind (Karriereende, Klausel, überzählige Ausländer; B-72) */
  lost?: number;
  sponsor: number | null; upside: number | null; academy: number | null; /** Ausbaugrad nach dem Maßstab von Liga 1, 2 und 3: Auf- und Absteiger vergleichen nur so mit sich selbst (A-111) */ academyLv?: number[]; dormant: number; youthCut: number;
  months: { n: number; ge1: number; ge2: number };
  requests: number;
  /** gemessener Vertrauensverlust für ein verfehltes Planziel; null = nicht geprüft */
  trust: number | null;
  /** Stammspieler, die in der Saison gingen: ersetzt binnen 6 Wochen bzw. Grund, warum nicht */
  left: Tally;
  /** lange Ausfälle von Stammspielern und Ersatz binnen 4 Wochen */
  outs: [number, number];
  /** Gebote für die neue Saison ab November und Abschlüsse daraus, ohne eigene Spieler: am Tag des Gebots auf einem der letzten drei Plätze / Rest */
  nov: { low: [number, number]; rest: [number, number] };
  /**
   * Kadergeld, das mangels Spielern nicht im Kader landet (Entscheidung 1), in Gehältern und ohne die nach Lage gewollten Anteile (L44):
   * `out` = in andere Töpfe umgebucht (fehlt danach im Spielerbudget), `kept` = im August übrig, bleibt auf dem Konto
   */
  moved: { out: number; kept: number };
  /** Ausländer, die am 1. August ersatzlos gehen mussten: Zahl und Summe der Stärke */
  importCut: [number, number];
  /** auslaufende Verträge, davon geblieben */
  expiring: [number, number];
  release: { n: number; gain: number; fee: number };
};
export type WorldRow = {
  /** Zu- und Abgänge der Welt nach Art; Spieler je Stärkeband am 1. September; Talente ohne Vertrag nach Ausgang */
  out: Tally; in: Tally; bands: Tally; talents: Tally;
  /** letzte Runde: Beginn je Monat und Art, letzte Gebote je Bietertyp und Stand, Stichtage ohne Zusage */
  finals: Tally; bids: Tally; undecided: number;
  /** Gebotsgrenzen beim Nachbessern und in der letzten Runde je Ligaebene: ab Marktpreis, darunter durch die Regel, darunter durch Geldgrenzen (O-151) */
  limits?: Tally;
  /** neue Gebote für die nächste Saison aus Abstiegsgefahr (L29): alle, davon ohne Ligavertrag, davon nach der Hauptrunde */
  danger?: { n: number; bad: number; post: number };
  /** Gebote und Abschlüsse je Monat; am 1. August verfallene und alle Gebote für die neue Saison; Gründe offener Plätze und abgelehnter Gebote */
  offers: Tally; expired: [number, number]; reasons: Tally; ruleBreaks: Tally;
  freeStaff: Tally; underMin: number;
  /** geprüfte Vereinswochen, geprüfte Aufhebungen */
  clubWeeks: number; releases: number;
  /** Spieler ab Stärke 9, die eine ganze Saison ohne Verein waren und in dieser Saison wieder einen haben */
  paused?: number;
  /** Bestand am 1. September nach Position, Herkunft und Alter */
  stock: Tally;
  /** Lückenfüller aus dem Nachwuchs (A-100): am 1. September noch da, durch einen Stärkeren vom Markt ersetzt, davon am Markt geblieben; Vereine mit mehr als fünf */
  fill?: { sep: number; swapped: number; stay: number; many: number };
  /** Talente der Liga 3 an der Entwicklungsgrenze, deren Vertrag nach der Vorsaison auslief: wo sie am 1. September stehen (O-154) */
  capped?: Tally;
  /** Talente, neue Ausländer, Superstars (Schicht 7, `talents.ts`) */
  a2?: A2Season;
  /** unterstes Zehntel der Spieler unter Vertrag je Ligaebene am 1. September (Stärke) */
  low10?: Tally;
  /** Vereinslose (ohne Nachwuchs) am 1. September und am ersten Tag im Dezember */
  free?: { sep?: number; dec?: number };
  /** Wochen, in denen ein Platz vergeblich gesucht wurde, und Zahl dieser Plätze, auch wenn sie später besetzt wurden (`reasons` zählt nur die am 1. September freien) */
  waits: number; slots: number;
  /** gescheiterte Gebote nach Antwort des Spielers */
  refused: Tally;
  /** Gescheiterte Versuche ohne Platz im Kaderplan: Anträge in der Saison, altes Verfahren */
  asked: Tally;
};
export type SquadSeason = { clubs: SquadRow[]; world: WorldRow; deals: Deal[] };

const emptyWorld = (): WorldRow => ({ out: {}, in: {}, bands: {}, talents: {}, finals: {}, bids: {}, undecided: 0, offers: {}, expired: [0, 0], reasons: {}, asked: {}, ruleBreaks: {}, freeStaff: {}, underMin: 0, clubWeeks: 0, releases: 0, stock: {}, waits: 0, slots: 0, refused: {} });
type Acc = Omit<SquadRow, 'id'>;
const emptyAcc = (): Acc => ({
  lv: 0, lid: '', style: 'tradition', bidder: 0, dynasty: 0, patron: 0, prev: 0, wish: null, goal: null, announced: null, final: null, may: null, sep: null, squad: null, strength: null, success: 0, pay: null, core: null, tooMany: null,
  sponsor: null, upside: null, academy: null, dormant: 0, youthCut: 0, months: { n: 0, ge1: 0, ge2: 0 }, requests: 0, trust: null, left: {}, outs: [0, 0], nov: { low: [0, 0], rest: [0, 0] }, moved: { out: 0, kept: 0 }, importCut: [0, 0], expiring: [0, 0], release: { n: 0, gain: 0, fee: 0 },
});
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** Kennung eines Abgangs wie im Protokoll (`club/leavers.ts`) */
const leaverKey = (x: { date: string; group: string; q: number }) => `${x.date}|${x.group}|${x.q}`;
/** Feldpositionen in der Reihenfolge von `squad.pos` */
export const FIELD = ['C', 'LW', 'RW', 'LD', 'RD'];
/** Besetzte Plätze der Reihen und Paare im Kaderplan der Saison: davon mit einem Spieler fremder Position, alle */
function foreignSeats(c: Club, season: number, byId: Map<string, { position: string }>): [number, number] {
  const seats = c.plan?.season === season ? c.plan.slots.filter((s) => s.playerId && FIELD.includes(s.pos)) : [];
  return [seats.filter((s) => { const p = byId.get(s.playerId!); return p && p.position !== s.pos; }).length, seats.length];
}
/** Feldspieler der Aufstellung in Reihen und Paaren: davon auf fremder Position, alle */
export function foreignLined(c: Club, byId: Map<string, { position: string }>): [number, number] {
  const spots = [...c.matchplan!.forwardLines.flatMap((l) => l.map((id, i) => [id, ['LW', 'C', 'RW'][i]])), ...c.matchplan!.defensePairs.flatMap((l) => l.map((id, i) => [id, ['LD', 'RD'][i]]))].filter(([id]) => byId.has(id));
  return [spots.filter(([id, pos]) => byId.get(id)!.position !== pos).length, spots.length];
}
const coreSlots = (c: Club) => (c.plan?.slots ?? []).filter((s) => CONFIG.SLOT_PLAN.TIER[s.line as keyof typeof CONFIG.SLOT_PLAN.TIER] === 1);

/** Warum ein Spieler nicht mehr in der Welt ist bzw. woher ein neuer kommt */
function exitKind(before: World, after: World, p: Player, abroad: ReadonlySet<string>): string {
  if (abroad.has(p.id)) return 'Ausland';
  if (p.youth) return 'Jugend aussortiert';
  if (p.contract?.youth === after.season && after.season === before.season) return 'Jugendspieler ersetzt';
  if (p.contract && !clubOf(after, p.contract.clubId)?.matchplan) return 'Regionalliga';
  // Ausstiegsklausel: wechselt mit laufendem Vertrag in eine stärkere Liga (`transition.ts settleContracts`)
  if (p.leaving?.season === before.season) return p.leaving.why === 'abroad' ? 'Ausstiegsklausel' : 'Karriereende';
  if (p.contract?.clauses.exit && after.season > before.season && p.contract.untilSeason > before.season) return 'Ausstiegsklausel';
  const age = ageOn(p.birthDate, after.date);
  return seasonAge(p, before.season) <= CONFIG.TALENT_EXIT.MAX_AGE ? 'Talent hört auf' : age >= CONFIG.BASE_PRICE.RETIRE_AGE ? 'Karriereende' : 'übrige';
}
function entryKind(before: World, p: Player, abroad: ReadonlySet<string>): string {
  if (abroad.has(p.id)) return 'Rückkehrer';
  if (p.youth) return 'Jugend';
  if (p.contract && !clubOf(before, p.contract.clubId)?.matchplan) return 'Neuling';
  if (p.youthClub && contractedTo(p, p.youthClub)) return 'eigener Nachwuchs';
  return isImportDE(p) ? 'neue Ausländer' : p.contract?.role === 'prospect' ? 'Notfall-Nachwuchs' : 'Nachschub';
}

/** Nötige Stärke für ein Ziel in der Liga, in der der Verein in `w` spielt; Stärken je Liga nur einmal gerechnet */
export function needsIn(w: World) {
  const m = new Map<string, number[]>();
  return (id: string, goal: Parameters<typeof strengthForGoal>[1]): number => {
    const lid = clubOf(w, id)!.leagueId;
    let s = m.get(lid);
    if (!s) { s = leagueStrengths(w, w.clubs.filter((c) => c.matchplan && c.leagueId === lid).map((c) => c.id)); m.set(lid, s); }
    return r2(strengthForGoal(s, goal));
  };
}

const fillOf = (world: WorldRow) => (world.fill ??= { sep: 0, swapped: 0, stay: 0, many: 0 });
/** Talent an der Entwicklungsgrenze (O-154): unter 31 und mindestens so viel Luft nach oben (Zehntelpunkte) */
const CAPPED = { AGE: 31, ROOM: 5 };
/** Mehrjahresverträge eines Vereins mit Gehalt ohne Prämien: Die erwartete Final- und Meisterprämie springt mit dem Stärkerang und sagt nichts über den Vertrag (A-157) */
function lastingPay(w: World, club: string, season: number): { id: string; salary: number }[] {
  return signedFor(w, club, season).flatMap(({ p, salary }) => {
    const now = season === w.season, c = now ? p.contract : nextSeasonContract(w, p);
    return c && c.untilSeason > season ? [{ id: p.id, salary: now && p.loan ? salary : salary - bonusCost(w, club, c.bonus) }] : [];
  });
}
const freeCount = (w: World) => w.players.filter((p) => !p.contract && !p.youth).length;

export function squadCollector(w0: World) {
  const a2 = talentCollector();
  let seen = 0, week = '';
  // alles zur Saison, in der es geschah (Saisonwechsel am 1. August)
  const worlds = new Map<number, WorldRow>(), dealsOf = new Map<number, Deal[]>();
  const worldOf = (s: number): WorldRow => { let x = worlds.get(s); if (!x) { x = emptyWorld(); worlds.set(s, x); } return x; };
  const rows = new Map<string, Acc>();
  const row = (season: number, id: string): Acc => { const k = `${season}|${id}`; let r = rows.get(k); if (!r) { r = emptyAcc(); rows.set(k, r); } return r; };
  const clubs = (w: World) => w.clubs.filter((c) => c.matchplan);
  const done = new Set<string>();
  /** Vereinszugehörigkeit am letzten Spieltag; Ligaebene der Vorsaison; aufgehobene Verträge (Spieler → Verein); Talente ohne Vertrag */
  let member = new Map<string, string>(), level = new Map<string, number>();
  /** Gebote für eine Saison (`Saison|Verein|Spieler`): Saison des Gebots, Gruppe für K26, dauerhaftes Geld laut Plan am Tag des Gebots */
  const bids = new Map<string, { season: number; nov: 'low' | 'rest' | null; lasting: number }>();
  /** offene Plätze je geplanter Saison: letzter Grund, Zahl der vergeblichen Versuche */
  const open = new Map<number, Map<string, { reason: string; n: number }>>();
  /** Ersatz für Abgänge (`Saison|Verein|Abgang`): letztes Ergebnis; Abgänge, für die der Verein nicht suchen durfte */
  const tries = new Map<string, string>(), blocked = new Set<string>();
  /** Suche des Kaderplans in der laufenden Saison (bis zur Vorplanung ersetzt er Abgänge): je Verein und Gruppe Tag und Ergebnis */
  const plans = new Map<string, { date: string; reason: string }[]>();
  /** aufgehobene Verträge: Verein und Saison, für die er den Spieler nicht zurückholen darf (L26) */
  const released = new Map<string, { club: string; season: number }>(), talents = new Map<string, string>(), outs: { club: string; season: number; g: string; date: string }[] = [];
  for (const p of w0.players) if (p.contract && !p.youth) member.set(p.id, p.contract.clubId);

  /** `S` rechnet mit den Ligen der geplanten Saison: Im Mai stehen Auf- und Absteiger noch in der alten Liga */
  function shot(w: World, c: Club, S: ReturnType<typeof needsIn>): Shot {
    const p = c.plan!, items: Tally = {}, signed = signedFor(w, c.id, p.season), ids = new Set(signed.map((x) => x.p.id));
    for (const i of p.invest?.items ?? []) add(items, i.pot, i.cost);
    return { goal: GOALS.indexOf(p.goal), need: p.need ?? p.strength, strength: p.strength, real: r2(planStrength(p.slots, (id, pos) => seatStrength(playerIndex(w).get(id)!, pos))), players: p.players, oneYear: p.oneYear, signed: signed.reduce((t, x) => t + x.salary, loanedPay(w, c.id, p.season)), slots: p.slots.filter((s) => s.playerId && ids.has(s.playerId)).length,
      swaps: p.swaps.length, items, rest: p.spare, situation: p.invest?.situation ?? null, announcedNeed: p.announced ? S(c.id, p.announced) : null,
      backer: p.money.backer, backerMax: c.profile === 'patron' ? patronGrant(w, c) : 0, wish: GOALS.indexOf(p.wish) };
  }
  /** Stärken je Liga nur einmal je Zeitpunkt */
  const strengthsOf = (w: World, next = false) => needsIn(next ? nextLeagueWorld(w) : w);

  /** Spieler ab Stärke 9 ohne Verein (hier oder im Ausland) am 1. September: seit welcher Saison */
  const idle = new Map<string, number>();
  /** Talente an der Grenze mit auslaufendem Vertrag (Spieler → Verein), Stand letzter Spieltag */
  const capped = new Map<string, string>();
  /** Wer wieder einen Verein hat, wartet nicht mehr; gezählt wird nur, wer mindestens eine ganze Saison ausgesetzt hat */
  function backInClub(w: World): void {
    const byId = playerIndex(w), world = worldOf(w.season);
    world.paused ??= 0;
    for (const [id, since] of idle) if (byId.get(id)?.contract) { if (since < w.season) world.paused++; idle.delete(id); }
  }

  function september(w: World): void {
    a2.september(w);
    backInClub(w);
    for (const p of [...w.players.filter((x) => !x.contract && !x.youth), ...(w.abroad ?? []).map((x) => x.player)]) if (st(p) >= 9 && !idle.has(p.id)) idle.set(p.id, w.season);
    const world = worldOf(w.season);
    const byId = playerIndex(w), S = strengthsOf(w);
    for (const p of w.players) if (!p.youth) { const q = st(p); add(world.bands, q >= 13 ? 'ab 13' : q >= 11 ? '11–12' : q >= 9 ? '9–10' : q >= 7 ? '7–8' : 'unter 7'); const age = ageOn(p.birthDate, w.date); add(world.stock, { F: 'Stürmer', D: 'Verteidiger', G: 'Torhüter' }[posGroup(p.position)]); add(world.stock, isImportDE(p) ? 'Ausländer' : 'Deutsche'); add(world.stock, age <= 23 ? 'bis 23' : age <= 30 ? '24–30' : 'ab 31'); if (age <= 23 && q >= 10 && !isImportDE(p)) add(world.stock, 'Deutsche bis 23 ab Stärke 10'); }
    for (const s of w.staff) if (!s.contract) add(world.freeStaff, s.role === 'headCoach' ? 'Cheftrainer' : 'übrige');
    for (const [id, from] of talents) { const p = byId.get(id); if (!p) add(world.talents, 'aufgehört'); else add(world.talents, !p.contract ? 'offen' : contractedTo(p, from) ? 'übernommen' : 'anderer Verein'); }
    talents.clear();
    if (capped.size) {
      const t: Tally = (world.capped ??= {});
      for (const [id, from] of capped) { const c = byId.get(id)?.contract, lv = c && clubOf(w, c.clubId)?.matchplan ? levelOfClub(w, c.clubId) : 0; add(t, !lv ? 'ohne Verein hier' : lv < 3 ? (c!.clubId === from ? 'mit dem Verein aufgestiegen' : 'aufgestiegen') : c!.clubId === from ? 'geblieben' : 'anderer Drittligist'); }
      capped.clear();
    }
    const byLevel = new Map<number, number[]>();
    for (const p of w.players) if (p.contract && !p.youth && clubOf(w, p.contract.clubId)?.matchplan) { const lv = levelOfClub(w, p.contract.clubId), l = byLevel.get(lv); if (l) l.push(st(p)); else byLevel.set(lv, [st(p)]); }
    world.low10 = Object.fromEntries([...byLevel].map(([lv, xs]) => [lv, xs.sort((a, b) => a - b)[Math.floor(xs.length / 10)]]));
    const fill = fillOf(world);
    (world.free ??= {}).sep = freeCount(w);
    for (const c of clubs(w)) {
      const kids = contractSquadOf(w, c.id).filter((p) => firstYearYouth(w, p) && !p.youthClub).length;
      fill.sep += kids; if (kids > 5) fill.many++;
      const r = row(w.season, c.id), lv = levelOfClub(w, c.id), own = w.players.filter((p) => contractedTo(p, c.id) && !p.youth), sal = own.map((p) => p.contract!.salary).sort((a, b) => b - a);
      const g = { F: 0, D: 0, G: 0 };
      // Kadergröße ohne abgegebene Förderspieler: Sie stehen beim Partner im Kader
      const here = own.filter((p) => !p.loan);
      for (const p of here) g[posGroup(p.position)]++;
      const staff = staffOfClub(w, c.id), skill = (x: (typeof staff)[number]) => (x.role === 'headCoach' ? coachSkill(x) : toDisplay1(x.ratings[ROLE_MAIN[x.role]]));
      const staffPay = staff.reduce((t, x) => t + (x.contract?.salary ?? 0), 0), total = sal.reduce((t, x) => t + x, 0);
      const part = (a: number, b: number) => { const xs = sal.slice(Math.floor(a * sal.length), Math.max(1, Math.ceil(b * sal.length))); return xs.length ? Math.round(xs.reduce((t, x) => t + x, 0) / xs.length) : 0; };
      const years: [number, number, number] = [0, 0, 0];
      for (const p of own) years[Math.min(2, Math.max(0, p.contract!.untilSeason - w.season))]++;
      const pay = (imp: boolean): [number, number] => { const xs = own.filter((p) => isImportDE(p) === imp && st(p) >= 10 && st(p) <= 12); return [xs.reduce((t, p) => t + p.contract!.salary, 0), xs.length]; };
      r.prev = level.get(c.id) ?? 0; r.lv = lv; r.lid = c.leagueId; r.style = c.profile;
      r.bidder = bidderOf(c); r.dynasty = c.dynasty ? 1 : 0; r.patron = c.profile === 'patron' ? 1 : 0;
      if (c.plan?.season === w.season) {
        // A11: Plätze, die heute wirklich frei sind, mit dem letzten Grund bis heute (A-126)
        const signed = new Set(signedFor(w, c.id, w.season).map((x) => x.p.id));
        for (const s of c.plan.slots) if (!s.playerId || !signed.has(s.playerId)) add(world.reasons, open.get(w.season)?.get(`${c.id}|${s.id}`)?.reason ?? 'nicht gesucht');
        r.sep = shot(w, c, S); r.wish = GOALS.indexOf(c.plan.wish); r.goal = GOALS.indexOf(c.plan.goal); r.announced = c.plan.announced ? GOALS.indexOf(c.plan.announced) : null; r.youthCut = c.plan.youthCut ?? 0;
        r.upside = Math.round(expectedIncome(w, c, c.plan.goal).sponsorUpside);
      }
      r.strength = r2(toDisplay1(teamStrength(c.matchplan!, byId)));
      r.kids = kids;
      r.success = own.filter((p) => p.contract!.bonus.final || p.contract!.bonus.title).length;
      r.squad = {
        n: here.length, loaned: own.length - here.length, ...g, imp: own.filter(isImportDE).length, u23: own.filter((p) => !isImportDE(p) && seasonAge(p, w.season) <= CONFIG.YOUNG.AGE_U23).length, ge12: own.filter((p) => st(p) >= 12).length, ge13: own.filter((p) => st(p) >= 13).length,
        aboveCap: own.filter((p) => aboveLeagueCap(w, p, c.id)).length, top: part(0, 0.15), mid: part(0.15, 0.7), low: part(0.7, 1), avg: part(0, 1), max: sal[0] ?? 0, years,
        badLeague: own.filter((p) => p.contract!.clauses.league !== null && p.contract!.clauses.league !== lv).length,
        leagueClause: own.filter((p) => p.contract!.clauses.league !== null).length,
        pos: FIELD.map((pos) => here.filter((p) => p.position === pos).length), foreign: foreignSeats(c, w.season, byId), lined: foreignLined(c, byId),
        newcomers: own.filter((p) => member.get(p.id) !== c.id && p.youthClub !== c.id).length,
        staffShare: staffPay / Math.max(1, staffPay + total), staffSkill: staff.length ? r2(staff.reduce((t, x) => t + skill(x), 0) / staff.length) : 0, coach: r2(Math.max(0, ...staff.filter((x) => x.role === 'headCoach').map(skill))),
      };
      if (r.squad.imp > rulesOf(w, c.id).importSlotsRoster) add(world.ruleBreaks, 'Ausländer über dem Limit');
      r.pay = { imp: pay(true), de: pay(false) };
      r.sponsor = marketValue(w, c).success;
      r.academy = r2(academyDegree(w, c)); r.academyLv = [1, 2, 3].map((x) => r2(academyDegree(w, c, x))); r.dormant = Object.values(c.academy.dormant ?? {}).reduce((t: number, v) => t + (typeof v === 'number' ? v : 0), 0);
    }
  }

  function log(before: World, w: World): void {
    if (PROBE.log.length < seen) seen = 0;
    const list: ProbeEntry[] = PROBE.log.slice(seen);
    seen = PROBE.log.length;
    if (!list.length) return;
    const world = worldOf(w.season);
    const byId = playerIndex(before), later = playerIndex(w), month = w.date.slice(5, 7), summer = w.season !== before.season;
    for (const [i, e] of list.entries()) {
      if (e.kind === 'deal' || e.kind === 'assign') {
        const p = byId.get(e.ref!) ?? later.get(e.ref!), c = clubOf(before, e.club) ?? clubOf(w, e.club);
        if (!p || !c) continue;
        const season = e.data!.season, plan = c.plan?.season === season ? c.plan : null, slot = plan?.slots.find((s) => s.playerId === p.id), g = posGroup(p.position), bid = bids.get(`${season}|${e.club}|${p.id}`);
        const ext = e.option === 'Verlängerung', auto = e.kind === 'assign', noSlot = auto && e.data!.slot === 0;
        // Mehrjahresvertrag über dem dauerhaften Geld (L13): Es gilt der Plan vom Gebot, falls er bis zur Unterschrift gesunken ist
        // Spätere Abschlüsse desselben Tages zählen noch nicht mit: Jeder wird an dem Geld gemessen, das vor ihm da war (A-157)
        let long: 0 | 1 | null = null;
        if (plan && e.data!.years > 1) {
          const after = new Set(list.slice(i + 1).filter((x) => (x.kind === 'deal' || x.kind === 'assign') && x.club === e.club && x.data!.season === season).map((x) => x.ref));
          const lasting = lastingPay(w, c.id, season).reduce((t, x) => t + (after.has(x.id) ? 0 : x.salary), 0);
          long = lasting > Math.max(plan.players - plan.oneYear, bid?.lasting ?? 0) + 1000 ? 1 : 0;
        }
        const d: Deal = {
          date: w.date, club: e.club, lv: c.matchplan ? levelOfClub(before, c.id) : 0, p: p.id, g, pos: p.position, q: st(p), age: ageOn(p.birthDate, w.date), imp: isImportDE(p) ? 1 : 0, ext: ext ? 1 : 0, season, now: season === w.season && !summer ? 1 : 0,
          sal: e.cost!, ratio: auto ? 1 : r2(e.value!), years: e.data!.years, n: e.data!.bidders ?? 0, all: e.data!.all ?? 0, final: e.data!.final ? 1 : 0, type: c.lead ? bidderOf(c) : 0, why: e.reason ?? null,
          over: noSlot ? null : auto ? r2(e.value!) : slot && slot.to > 0 ? r2(e.cost! / slot.to) : null, noSlot: noSlot ? 1 : 0, long, ask: r2(e.data!.ask ?? 1), auto: auto ? 1 : 0,
          // vor der Unterschrift: Danach kennt der Verein die wahre Stärke
          seen: ext || auto || !byId.has(p.id) ? null : r2((aiPerceived(before, e.club, p) - overall(p)) / 10), pot: toDisplay1(p.hidden.potential),
        };
        const all = dealsOf.get(w.season); if (all) all.push(d); else dealsOf.set(w.season, [d]);
        if (!d.auto) add(world.offers, `Abschluss ${month}`);
        if (released.get(p.id)?.club === e.club && released.get(p.id)!.season === season && !d.ext) add(world.ruleBreaks, 'Rückkehr nach Aufhebung');
        if (bid?.nov && !auto) { row(bid.season, e.club).nov[bid.nov][1]++; bid.nov = null; }
      } else if (e.kind === 'offer' && e.option === 'Ersatz Abgang') {
        if (e.chosen) add(world.offers, `Gebot ${month}`);
        if (e.slot) tries.set(`${w.season}|${e.club}|${e.slot}`, e.chosen ? 'Gebot' : e.reason!);
      } else if (e.kind === 'offer') {
        const said = (e.reason ?? '').replace(/^Plan \w+: /, 'Spieler: ').replace(/ \(.*\)$/, '');
        if (!e.chosen) { add(world.refused, said); why(world, e, w.season, w.date, said); continue; }
        add(world.offers, `Gebot ${month}`);
        const season = e.data?.season ?? w.market.offers.find((o) => o.playerId === e.ref && o.clubId === e.club)?.forSeason, c = clubOf(before, e.club);
        if (season === undefined || !e.ref || !c) continue;
        const k = `${season}|${e.club}|${e.ref}`, plan = c.plan?.season === season ? c.plan : null, comp = compOf(before, e.club);
        const old = bids.get(k), place = placeNow(before, e.club);
        // Absicherung (K26): nur Gebote für die neue Saison, solange die laufende nicht entschieden ist; Platz am Tag des Gebots
        const counts = !old && !summer && season === w.season + 1 && !e.option.startsWith('Verlängerung') && (month >= '11' || month < '08') && comp && !comp.finished && place;
        const nov = counts ? (place.place > place.of - CONFIG.SALARY.DANGER_PLACES ? 'low' : 'rest') : null;
        if (nov) row(w.season, e.club).nov[nov][0]++;
        if (!old && season === w.season + 1 && endangered(before, e.club) && endangered(w, e.club)) {
          const o = w.market.offers.find((x) => x.playerId === e.ref && x.clubId === e.club && x.forSeason === season), post = !!comp?.finalStandings;
          if (o) { const d = (world.danger ??= { n: 0, bad: 0, post: 0 }); d.n++; if (post) d.post++; if (o.terms.clauses.league === null) d.bad++; }
        }
        bids.set(k, { season: old?.season ?? w.season, nov: old ? old.nov : nov, lasting: Math.max(old?.lasting ?? 0, plan ? plan.players - plan.oneYear : 0) });
      } else if (e.kind === 'youthSwap') { const f = fillOf(world); f.swapped++; if (e.reason === 'bleibt am Markt') f.stay++; }
      else if (e.kind === 'slot') why(world, e, w.season, w.date, e.reason!);
      else if (e.kind === 'finalOpen') add(world.finals, `${e.option} ${e.reason}`);
      else if (e.kind === 'final') add(world.bids, `${e.option}|${e.reason}|${!e.chosen ? 'steigt aus' : e.value! > 0 ? 'legt drauf' : 'bleibt'}`);
      else if (e.kind === 'limit') add(world.limits ??= {}, `${levelOfClub(w, e.club)}|${e.option}`);
      else if (e.kind === 'undecided') world.undecided++;
      else if (e.kind === 'withdraw') add(world.offers, `Rückzug ${e.reason}`);
      else if (e.kind === 'surplus') {
        const x = e.data!, m = row(x.season, e.club).moved, missed = Math.max(0, x.want - e.value!), kept = Math.min(missed, x.rest);
        m.out += (missed - kept) / x.gross;
        // Was im Mai übrig bleibt, sucht im Sommer weiter Spieler und steht im August noch einmal zur Verteilung
        if (e.option === 'August') m.kept += kept / x.gross;
      } else if (e.kind === 'trust') row(w.season, e.club).trust = -e.value!;
      // Auftrag des Vorstands: erfüllt oder verfehlt (O-117)
      else if (e.kind === 'task') row(w.season, e.club).task = e.chosen ? 1 : 0;
      // Trainerwechsel im Sommer: Abfindung, Mehrgehalt, Konto davor (O-117)
      else if (e.kind === 'coachSummer') row(w.season, e.club).coachSummer = { fee: e.cost!, raise: e.value!, balance: e.data!.balance };
      else if (e.kind === 'importCut') { const cut = row(w.season, e.club).importCut; cut[0]++; cut[1] += toDisplay1(e.value!); }
      else if (e.kind === 'release' && e.option === 'Aufhebung' && e.chosen) {
        const r = row(w.season + 1, e.club).release; r.n++; r.gain += e.value!; r.fee += e.cost!; world.releases++;
        released.set(e.ref!, { club: e.club, season: w.season + 1 });
      }
    }
  }
  /** Grund, warum ein Platz offen blieb: je Platz und geplanter Saison zählt nur der letzte bis zum 1. September (A11), die Wochen stehen daneben; ohne Platz (Anträge in der Saison, altes Verfahren) jeder einzeln in `asked` */
  function why(world: WorldRow, e: ProbeEntry, now: number, date: string, reason: string): void {
    if (e.kind === 'slot' || /^Plan /.test(e.reason ?? '')) if (e.data?.season === now) {
      const line = e.kind === 'slot' ? e.option : e.reason!.slice(5), k = `${now}|${e.club}|${slotGroup(line)}`, x = { date, reason: reason === 'Budget' ? 'zu teuer' : reason.startsWith('Spieler') ? 'abgelehnt' : 'kein Passender' };
      const list = plans.get(k); if (list) list.push(x); else plans.set(k, [x]);
    }
    if (e.slot && e.data) { const s = open.get(e.data.season) ?? new Map<string, { reason: string; n: number }>(), k = `${e.club}|${e.slot}`; open.set(e.data.season, s); s.set(k, { reason, n: (s.get(k)?.n ?? 0) + 1 }); }
    else add(world.asked, reason);
  }
  /** Tabellenplatz am Tag, nach der Hauptrunde deren Endstand, mit Größe der Staffel */
  const placeNow = (w: World, id: string) => { const place = placeOf(w, id) ?? finalPlaceOf(w, id), lid = clubOf(w, id)?.leagueId; return place ? { place, of: clubs(w).filter((c) => c.leagueId === lid).length } : null; };
  /**
   * Abstiegsgefahr nach der Regel (L29), bewusst nicht über `relegationDanger` gerechnet: Sonst fiele ein Fehler dort nicht auf. Vor und nach dem Schritt
   * muss sie gelten, weil das Gebot dazwischen entstand
   */
  const endangered = (w: World, id: string): boolean => {
    const comp = compOf(w, id), at = placeNow(w, id), m = CONFIG.SALARY.DANGER_FROM_MONTH, lv = levelOfClub(w, id);
    return !!comp && !comp.finished && !!at && at.place > at.of - CONFIG.SALARY.DANGER_PLACES && w.leagues.some((l) => l.level > lv) && w.date >= `${w.season + (m >= 8 ? 0 : 1)}-${String(m).padStart(2, '0')}-01`;
  };
  /** Darf der Verein Ersatz für einen Abgang holen (L57)? */
  const mayReplace = (c: Club) => !!c.lead && c.lead.stage < 1 && !c.finances.frozen && !c.finances.restructuring;

  return {
    /** nach jedem Schritt (Spieltag oder Sommertag); `before` = Welt davor */
    step(before: World, w: World): void {
      log(before, w);
      a2.step(before, w);
      const world = worldOf(w.season);
      // Zu- und Abgänge der Welt
      if (before.players !== w.players) {
        const a = playerIndex(before), b = playerIndex(w), gone = new Set((w.abroad ?? []).map((x) => x.player.id)), away = new Set((before.abroad ?? []).map((x) => x.player.id));
        for (const p of before.players) {
          const q = b.get(p.id);
          if (!q) {
            const kind = exitKind(before, w, p, gone);
            add(world.out, kind);
            // am Tag des Abgangs zählen: Am 1. September fehlen sie schon, und nicht jedes Talent war vorher im Nachwuchs eines Vereins (K5, S5-L1)
            if (kind === 'Talent hört auf') { talents.delete(p.id); add(world.talents, 'aufgehört'); }
            if (kind === 'Talent hört auf' && talentStars(p.hidden.potential) >= CONFIG.TALENT_EXIT.KEEP_STARS) add(world.ruleBreaks, '5-Sterne-Talent weg');
          } else if (p.youth && !q.youth && !q.contract) talents.set(p.id, p.youthClub ?? '');
          else if (p.youth && !q.youth && q.contract) add(world.talents, 'übernommen');
        }
        for (const p of w.players) if (!a.has(p.id)) add(world.in, entryKind(before, p, away));
      }
      // lange Ausfälle von Stammspielern
      if (before.season === w.season) for (const p of w.players) {
        if (!p.injury || !p.contract || p.youth) continue;
        const old = playerIndex(before).get(p.id);
        if (!old || old.injury?.date === p.injury.date || days(w.date, p.injury.out) < CONFIG.SQUAD.REQUEST_OUT_DAYS) continue;
        const g = posGroup(p.position);
        if (starters(before, p.contract.clubId, g).slice(0, CONFIG.SQUAD.REQUEST_STARTERS[g]).some((x) => x.id === p.id)) { outs.push({ club: p.contract.clubId, season: w.season, g, date: w.date }); row(w.season, p.contract.clubId).outs[0]++; }
      }
      // Mai: Plan nach der Saisonbilanz
      let S: ReturnType<typeof needsIn> | null = null;
      for (const c of clubs(w)) {
        const old = clubOf(before, c.id);
        if (c.plan && c.plan.phase === 2 && c.plan.season === w.season + 1 && old?.plan?.phase !== 2) row(c.plan.season, c.id).may = shot(w, c, S ??= strengthsOf(w, true));
        if (c.lead?.goalFinal && old?.lead && !old.lead.goalFinal) {
          row(w.season, c.id).final = GOALS.indexOf(c.lead.squadGoal ?? c.seasonGoal ?? 'survival');
        }
      }
      if (before.season !== w.season) {
        // Saisonwechsel: 31. Juli mit den Verträgen der alten Saison, dann die neuen
        for (const o of before.market.offers) if (o.forSeason === w.season) { world.expired[1]++; if (o.status === 'open') world.expired[0]++; }
        for (const c of clubs(before)) {
          const r = row(before.season, c.id);
          // Austausch (K48): der alte Spieler steht noch neben seinem Ersatz unter Vertrag. Wer schon drei Torhüter hat, darf 26 Spieler haben
          const kept = new Set(signedFor(before, c.id, w.season).map((x) => x.p.id));
          row(w.season, c.id).tooMany = [...released].filter(([p, x]) => x.club === c.id && x.season === w.season && kept.has(p)).length
            + (c.plan?.swaps ?? []).filter((s) => s.in && kept.has(s.in) && kept.has(s.out)).length;
          const now = playerIndex(w);
          row(w.season, c.id).lost = signedFor(before, c.id, w.season).reduce((t, x) => { const q = now.get(x.p.id); return t + (q && contractedTo(q, c.id) ? 0 : x.salary); }, 0);
          for (const p of before.players) if (contractedTo(p, c.id) && !p.youth && p.contract.untilSeason === before.season) { r.expiring[0]++; const q = playerIndex(w).get(p.id); if (q && contractedTo(q, c.id)) r.expiring[1]++; }
          level.set(c.id, levelOfClub(before, c.id));
        }
      }
      if (w.date.slice(0, 7) !== before.date.slice(0, 7)) for (const c of clubs(w)) { const m = row(w.season, c.id).months; m.n++; if ((c.lead?.stage ?? 0) >= 1) m.ge1++; if ((c.lead?.stage ?? 0) >= 2) m.ge2++; }
      const wk = mondayOf(w.date);
      if (wk !== week) {
        week = wk;
        for (const c of clubs(w)) {
          world.clubWeeks++;
          if (!mayReplace(c)) for (const x of c.lead?.left ?? []) if (days(x.date, w.date) <= 42) blocked.add(`${w.season}|${c.id}|${leaverKey(x)}`);
          const sq = squadOf(w, c.id); if ((['G', 'D', 'F'] as const).some((g) => sq.filter((p) => posGroup(p.position) === g).length < ROSTER_MIN[g])) world.underMin++;
        }
      }
      if (w.date.slice(5, 7) === '12' && world.free && world.free.dec === undefined) world.free.dec = freeCount(w);
      const tag = `${w.season}-09-01`;
      if (w.date >= tag && !done.has(tag)) { done.add(tag); september(w); }
    },
    /** nach dem letzten Spiel, vor der Sommerpause */
    end(w: World): void {
      a2.end(w);
      backInClub(w);
      for (const p of w.players) {
        const c = p.youth ? null : p.contract;
        if (c && c.untilSeason === w.season && clubOf(w, c.clubId)?.matchplan && levelOfClub(w, c.clubId) === 3 && aboveLeagueCap(w, p) && ageOn(p.birthDate, w.date) < CAPPED.AGE && p.hidden.potential - overall(p) >= CAPPED.ROOM) capped.set(p.id, c.clubId);
      }
      member = new Map(w.players.filter((p) => p.contract && !p.youth).map((p) => [p.id, p.contract!.clubId]));
      for (const c of clubs(w)) {
        const r = row(w.season, c.id);
        const core = coreSlots(c);
        // nach der Vorplanung steht hier der Platzplan der nächsten Saison: das Gerüst soll zum Saisonende stehen
        r.core = core.length ? [core.filter((s) => s.playerId).length, core.length] : null;
        r.requests = c.lead?.requests ?? 0;
        const mine = (dealsOf.get(w.season) ?? []).filter((d) => d.club === c.id && d.now), used = new Set<Deal>();
        const covered = (g: string, from: string, within: number) => { const d = mine.find((x) => !used.has(x) && x.g === g && days(from, x.date) >= 0 && days(from, x.date) <= within); if (d) used.add(d); return !!d; };
        const deadline = compOf(w, c.id)?.transferDeadline ?? '9999';
        for (const x of c.lead?.left ?? []) {
          const k = `${w.season}|${c.id}|${leaverKey(x)}`, tried = tries.get(k) ?? plans.get(`${w.season}|${c.id}|${x.group}`)?.filter((y) => days(x.date, y.date) >= 0 && days(x.date, y.date) <= 42).at(-1)?.reason, market = addDays(mondayOf(x.date), 7);
          // Außerhalb der Quote (Entscheidung 4): kein Markttag mehr vor dem Wechselschluss bzw. Sparstufe oder Sanierung verbietet den Ersatz (L57)
          add(r.left, covered(x.group, x.date, 42) ? 'ersetzt' : tried ? (tried === 'Gebot' ? 'abgelehnt' : tried) : market > deadline ? 'nach Wechselschluss' : blocked.has(k) ? 'Sparstufe' : 'kein Versuch');
        }
        for (const x of outs.filter((o) => o.club === c.id && o.season === w.season)) if (covered(x.g, x.date, 28)) r.outs[1]++;
      }
      outs.length = 0; tries.clear(); blocked.clear(); plans.clear();
    },
    /** nach der Sommerpause: alles zur Saison `season` (August bis Juli) */
    take(season: number): SquadSeason {
      const out: SquadRow[] = [];
      for (const [k, r] of [...rows]) {
        const [s, id] = k.split('|');
        if (Number(s) !== season) continue;
        rows.delete(k);
        if (r.squad) out.push({ id, ...r });
      }
      const world = worldOf(season);
      world.a2 = a2.take(season);
      for (const x of open.get(season)?.values() ?? []) { world.slots++; world.waits += x.n; }
      open.delete(season);
      for (const k of bids.keys()) if (Number(k.split('|')[0]) <= season) bids.delete(k);
      const res = { clubs: out, world, deals: dealsOf.get(season) ?? [] };
      worlds.delete(season); dealsOf.delete(season);
      seen = PROBE.log.length;
      return res;
    },
  };
}
