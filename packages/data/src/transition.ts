import type { World, Player, News, Position } from '@ehm/schema';
import { makeContract, EMPTY_MARKET } from '@ehm/schema';
import {
  k22Plan, k22Prices, abroadYear, dealSignal, dealValue,
  YOUNG, youthFillStrength, Rng, groupRoom, overall, toDisplay, ageOn, beginSeason, seedChemistry, refreshLineup, standardTerms, expectedFrameNext, contractCost, TARGET, dedupeRosterFaces, regionOf, restructureFailures, DEBT, AI_MONEY, FREE_AGENTS, releasePlayer, releaseFee, fansChange, MARKET_VALUE, recordDeal, CONFIG, marketSalary, archiveSeason, characterYear, summerRelations, extendStaffContracts, fanBaseChange, pruneChemistry, leagueMoves, leagueFor, rulesOfLeague, finalPlaceOf, compOf, licenceCheck, promotionOrderByPoints, ensureStadium, clubOf, YOUTH, payrollOf, payFactorOf, restCost, nextSeasonOutlook, payrollFor, creditLineOf, relegationRelease, forcedReleaseFee, summerSwapRelease, contractedTo, contractSquadOf,
} from '@ehm/core';
import type { Club, League } from '@ehm/schema';
import { NEWCOMER_CITIES, NEWCOMER_COLORS, NEWCOMER_NICKS, REAL_COMBOS, STRONG_IMPORTS, FRESH_LEVELS } from './leagueSystem.ts';
import { namesInUse, WorldGenerator, ensureStaff, fitClubsToMoney } from './generator.ts';
import { IMPORT_ORIGINS } from './names.ts';
import { newcomerAcademy, ensureAcademy } from './academyYear.ts';
import { contractAfterMove, waiverEnded, endsWithSeason, posGroup, youthFundSettlement, chargeFee, MORALE, PROMISE_MORALE, SUMMER } from '@ehm/core';
import { humanClubIds, aiRoomsOnLeagueChange, newcomerLead, inductLegends, p23On, ROSTER_MIN, ensureSponsors, dealsAfterMove } from '@ehm/core';
const P09B3 = () => true;
import { updateClub, updatePlayer, addNews, probe, reviewStages, fitAcademies } from '@ehm/core';

const group = posGroup;

/** Jugendspieler der eigenen Akademie zum Fördervertrag, damit eine Aufstellung möglich bleibt (A-99, A-100) */
function youthFiller(t: Transition, w: World, clubId: string, g: 'F' | 'D' | 'G'): Player {
  const { gen, rng, next, date } = t;
  const position: Position = g === 'G' ? 'G' : g === 'D' ? (rng.chance(0.5) ? 'LD' : 'RD') : rng.pick(['C', 'LW', 'RW'] as Position[]);
  const quality = youthFillStrength(w, clubOf(w, clubId)!, g === 'G', contractSquadOf(w, clubId), date);
  const p = gen.generatePlayer({ position, quality, age: rng.int(18, 20), nationality: 'DE', clubId, role: 'prospect' });
  p.contract = makeContract({ clubId, salary: YOUTH.SALARY, untilSeason: next + CONFIG.YOUTH_FILL.YEARS - 1, role: 'prospect', fromSeason: next, youth: next });
  return p;
}
const isImport = (p: Player) => !p.nationalities.includes('DE');

/**
 * Saisonwechsel für Verträge und Kader:
 * Vorverträge treten in Kraft, auslaufende Verträge enden, Klauseln greifen,
 * neue vereinslose Spieler kommen auf den Markt, KI-Vereine füllen ihre Kader auf.
 * Die Spielerentwicklung selbst passiert vorher im Sommerschritt (Sommerpause, Phase „Sommertraining“).
 */
export function seasonTransition(input: World): World {
  // Die Reihenfolge der Schritte ist Teil des Spielverhaltens (gemeinsamer Zufall `t.rng`, Meldungen in `t.news`) – nicht umstellen.
  const t = openTransition(input);
  const players = addFreeAgents(t, settleContracts(t));
  const fans = fanChanges(t);
  // Meldungen bis hier übernimmt die neue Welt; spätere (Aufsteiger aus der Regionalliga …) werden am Ende nachgetragen (B-01)
  const early = t.news.length;
  let w = newSeasonWorld(t, players);
  // P-23: Legenden in die Ruhmeshalle ihrer Vereine (Regel in core)
  if (p23On()) w = inductLegends(w, t.retired, t.old).world;
  w = applyLeagueMoves(t, w);
  w = enforceImportLimits(t, w);
  w = fillRosters(t, w);
  w = refreshScouting(w);
  w = summerReset(t, w, fans);
  w = startNewSeason(t, w);
  const late = t.news.slice(early);
  return late.length ? { ...w, market: { ...w.market, news: [...late, ...w.market.news].slice(0, 120) } } : w;
}

/** Gemeinsamer Stand aller Schritte des Saisonwechsels */
type Transition = ReturnType<typeof openTransition>;

/** Schritt 1: Saison archivieren, Auf- und Abstieg samt Zwangsabstiegen bestimmen und melden */
function openTransition(input: World) {
  // Abgeschlossene Saison archivieren (Tabelle, Teamstatistik, Spielerkarrieren)
  // P-12 a6: Erlebnisse der Saison verschieben den Charakter, Formbarkeit altert, Züge neu (nur mit P-12)
  // K-1d: normale Erlebnisse zwischen Spielern verblassen über den Sommer, Feindschaften und enge Freundschaften bleiben
  const archived = summerRelations(characterYear(archiveSeason(input)));
  // O-36: Nachwuchsförderung der Liga für die abgelaufene Saison abrechnen (gebucht zum Saisonstart in beginSeasonFinances)
  const fund = youthFundSettlement(input);
  const world = { ...archived, clubs: archived.clubs.map((c) => (fund.has(c.id) ? { ...c, youthFund: fund.get(c.id)! } : c)) };
  const old = world.season;
  const next = old + 1;
  const rng = new Rng(`${world.seed}:wechsel:${old}`);
  const gen = new WorldGenerator({ seed: world.seed + old * 7919, season: next, idPrefix: `s${next}-`, takenNames: namesInUse(world) });
  const human = humanClubIds(world);
  const clubName = new Map(world.clubs.map((c) => [c.id, c.name]));
  const news: News[] = [];
  const date = `${next}-07-15`;
  const say = (text: string, mine: boolean) => news.push({ date, text, kind: 'info', mine, topic: 'summer' });

  // Playoff-Versprechen bewerten
  const place = (id: string) => finalPlaceOf(world, id) ?? 99;

  // Auf- und Abstieg: neue Liga je Verein (Sollgröße der Staffeln über Regionalliga-Aufsteiger bzw. zusätzliche Absteiger)
  // Sanierungsfälle, die ihr Ziel verfehlt haben: Zwangsabstieg bzw. Insolvenz (unterste Profiliga → Regionalliga)
  const failed = restructureFailures(world, next);
  const lg = leagueAssignment(world, failed);
  const bankrupt = new Set(failed.filter((id) => !world.leagues.find((l) => l.id === lg.league.get(id))?.playable));
  for (const id of failed) {
    const name = clubName.get(id) ?? id;
    say(bankrupt.has(id) ? `Insolvenz: ${name} hat das Sanierungsziel verfehlt und meldet den Spielbetrieb ab.` : `Zwangsabstieg: ${name} hat das Sanierungsziel verfehlt und erhält keine Lizenz für die bisherige Liga.`, human.has(id));
  }
  const levelOf = (leagueId: string) => world.leagues.find((l) => l.id === leagueId)?.level ?? 9;
  const oldLevel = new Map(world.clubs.map((c) => [c.id, levelOf(c.leagueId)]));
  const newLevel = (clubId: string) => levelOf(lg.league.get(clubId) ?? '');
  for (const m of lg.moves) {
    const name = clubName.get(m.clubId) ?? m.clubId;
    const to = world.leagues.find((l) => l.id === m.to)?.name ?? m.to;
    say(m.kind === 'up' ? `Aufstieg: ${name} spielt künftig in der ${to}.` : `Abstieg: ${name} muss in die ${to}.`, human.has(m.clubId));
  }
  const toRegional = new Set(lg.moves.filter((m) => !world.leagues.find((l) => l.id === m.to)?.playable).map((m) => m.clubId));
  // P-23: Spieler, die ihre Karriere beenden (für die Ruhmeshalle, vor dem Entfernen festgehalten)
  const retired: Player[] = [];
  return { world, old, next, rng, gen, human, clubName, news, date, say, place, failed, lg, bankrupt, levelOf, oldLevel, newLevel, toRegional, retired, abroad: world.abroad ?? [] };
}

/** Schritt 2: Verträge der Spieler – Versprechen, Klauseln, auslaufende und neue Verträge, Karriereenden */
function settleContracts(t: Transition): Player[] {
  const { world, old, next, rng, human, clubName, say, place, oldLevel, newLevel, toRegional, retired } = t;
  const players: Player[] = [];
  for (const p0 of world.players) {
    let p = p0;
    let contract = p.contract;
    let nextContract = p.nextContract;
    const mine = !!contract && human.has(contract.clubId);
    if (contract?.promises.some((x) => x.type === 'playoffs') && place(contract.clubId) > CONFIG.PROMISE_PLAYOFF_PLACE) {
      p = { ...p, condition: { ...p.condition, morale: Math.max(MORALE.FLOOR, p.condition.morale - PROMISE_MORALE.BROKEN) } };
      contract = { ...contract, promises: contract.promises.map((x) => (x.type === 'playoffs' ? { ...x, status: 'broken' as const } : x)) };
      if (mine) say(`Versprechen gebrochen: Playoffs verpasst – ${p.firstName} ${p.lastName} ist enttäuscht.`, true);
    }
    // P-08: Gehaltsverzicht endet mit der Saison – das volle Gehalt gilt wieder
    if (contract?.waiver && contract.waiver.season <= old) contract = waiverEnded(contract);
    // Auf- und Abstieg: Klauseln und Gehalt laut Vertrag (eine Regel für laufende und schon unterschriebene Verträge)
    const settle = (c: NonNullable<Player['contract']>, other: boolean) => {
      const r = contractAfterMove(c, oldLevel.get(c.clubId) ?? 9, newLevel(c.clubId), !toRegional.has(c.clubId), old);
      const name = `${p.firstName} ${p.lastName}`, own = human.has(c.clubId);
      if (r.ends === null) {
        const k = r.contract.salary / Math.max(1, c.salary);
        if (own && k !== 1) say(`Gehalt von ${name} ${k > 1 ? 'steigt' : 'sinkt'} laut Vertrag um ${Math.round(Math.abs(k - 1) * 100)} %.`, true);
        return r.contract;
      }
      const free = other ? '' : ' Der Spieler ist vereinslos.';
      if (own && r.ends === 'relegation') say(`${name} nutzt die Abstiegsklausel und verlässt den Verein.${free}`, true);
      if (r.ends === 'league') say(`Vertrag von ${name} ist ungültig – er galt nur für die ${world.leagues.find((l) => l.level === c.clauses.league)?.name ?? `Liga ${c.clauses.league}`}.${free}`, own);
      return null;
    };
    if (nextContract) { const kept = settle(nextContract, false); nextContract = kept && !CONFIG.SQUAD.LEVEL_PAY_NEXT ? nextContract : kept; }
    if (contract && (contract.untilSeason > old || toRegional.has(contract.clubId))) contract = settle(contract, !!nextContract);
    // Ausstiegsklausel: Angebot aus einer stärkeren Liga
    if (contract && !nextContract && contract.clauses.exit && contract.untilSeason > old && toDisplay(overall(p)) >= 13 && rng.chance(0.35)) {
      say(`${p.firstName} ${p.lastName} zieht die Ausstiegsklausel und wechselt in eine stärkere Liga (${clubName.get(contract.clubId)}).`, mine);
      continue;
    }
    if (contract && contract.untilSeason <= old) {
      if (!nextContract && mine) say(`Vertrag von ${p.firstName} ${p.lastName} ist ausgelaufen.`, true);
      contract = null;
    }
    if (nextContract) {
      if (p.contract && !contractedTo(p, nextContract.clubId) && human.has(nextContract.clubId)) say(`Neuzugang: ${p.firstName} ${p.lastName} ist jetzt bei euch.`, true);
      contract = nextContract;
      nextContract = null;
    }
    // Karriereende: ältere Vereinslose, mit zunehmendem Alter auch Spieler mit Vertrag
    const age = ageOn(p.birthDate, `${next}-08-01`);
    const retireChance = contract
      ? (age >= 38 ? 1 : age >= 36 ? 0.25 : 0)
      : (age >= 35 ? 1 : age >= 34 ? 0.6 : age >= 33 ? 0.35 : age >= 31 && toDisplay(overall(p)) <= 8 ? 0.7 : 0);
    if (retireChance > 0 && rng.chance(retireChance)) {
      const wasMine = human.has(p0.contract?.clubId ?? '') || (!!contract && human.has(contract.clubId));
      if (wasMine) say(`${p.firstName} ${p.lastName} beendet mit ${age} Jahren seine Karriere.`, true);
      retired.push(p);
      continue;
    }
    players.push({ ...p, contract, nextContract });
  }
  return players;
}

/**
 * Nachschub nur für echte Lücken (K-22, L4): je Ligaebene und Positionsgruppe die offenen Plätze bis zum Soll minus passende Vereinslose. Liegen die
 * Abschlüsse auf diesem Niveau unter dem Basispreis, kommen entsprechend weniger; am Boden der Forderung kommt niemand mehr.
 */
function gapFillers(t: Transition, players: Player[]): Player[] {
  const { world, rng, gen, lg } = t;
  const levelNext = (id: string) => world.leagues.find((l) => l.id === (lg.league.get(id) ?? clubOf(world, id)?.leagueId))?.level ?? 9;
  const count = new Map<string, number>();
  for (const p of players) { const c = p.nextContract?.clubId ?? p.contract?.clubId; if (c) { const k = `${c}:${group(p.position)}`; count.set(k, (count.get(k) ?? 0) + 1); } }
  const free = players.filter((p) => !p.contract && !p.nextContract && !p.youth);
  const out: Player[] = [];
  // Jeder Vereinslose zählt genau einmal: bei der Ebene, deren Niveau seiner Stärke am nächsten liegt (zu Schwache für die unterste Ebene gar nicht)
  const anchors = FRESH_LEVELS.map(([lvl]) => 88 + lvl);
  const nearest = (v: number) => (v < Math.min(...anchors) - CONFIG.SALARY_MARKET.FRESH_BAND ? -1 : anchors.reduce((best, x, i) => (Math.abs(x - v) < Math.abs(anchors[best] - v) ? i : best), 0));
  /** Übrige Vereinslose der Ebene darüber – sie füllen Lücken eine Ebene tiefer */
  const spare: Record<'F' | 'D' | 'G', number> = { F: 0, D: 0, G: 0 };
  FRESH_LEVELS.forEach(([lvl], i) => {
    const willing = Math.max(0, Math.min(1, 1 + dealSignal(world, anchors[i] / 10) / (1 - CONFIG.BASE_PRICE.FLOOR)));
    for (const g of ['F', 'D', 'G'] as const) {
      const open = world.clubs.filter((c) => c.matchplan && levelNext(c.id) === i + 1).reduce((s, c) => s + Math.max(0, TARGET[g] - (count.get(`${c.id}:${g}`) ?? 0)), 0);
      const avail = spare[g] + free.filter((p) => group(p.position) === g && nearest(overall(p)) === i).length;
      spare[g] = Math.max(0, avail - open);
      const n = Math.round(Math.max(0, open - avail) * willing);
      for (let k = 0; k < n; k++) {
        const pos = g === 'G' ? 'G' : g === 'D' ? rng.pick(['LD', 'RD'] as Position[]) : rng.pick(['C', 'LW', 'RW'] as Position[]);
        const imp = rng.chance(0.45);
        const nat = imp ? rng.weighted(IMPORT_ORIGINS.map((o) => o[0]), IMPORT_ORIGINS.map((o) => o[1])) : 'DE';
        out.push(gen.generatePlayer({ position: pos, quality: rng.normal(imp ? 98 : 88, 8) + lvl, age: rng.int(19, 32), nationality: nat, clubId: null }));
      }
    }
  });
  return out;
}

/** Schritt 3: neue Vereinslose (Rückkehrer, Ausländer); der Markt läuft nicht über */
function addFreeAgents(t: Transition, settled: Player[]): Player[] {
  const { world, rng, gen, lg, next } = t;
  let players = settled;
  if (k22Prices()) {
    // K-22 (L4): zuerst kommen Spieler aus dem Ausland zurück, für die hier wieder gut bezahlt wird
    const r = abroadYear(world, next);
    t.abroad = r.abroad;
    players = [...players, ...r.back];
  }
  // Neue Vereinslose (Rückkehrer, Ausland, Nachwuchs anderer Ligen) – Menge und Niveau nach Anzahl der Ligen
  const positions: Position[] = ['C', 'LW', 'RW', 'LD', 'RD', 'G'];
  const fresh: Player[] = [];
  const multi = world.leagues.filter((l) => l.playable).length > 1;
  // Menge passt sich an: wenige Vereinslose → mehr Rückkehrer/Ausländer (Spielerpool bleibt stabil)
  // Bedarf: freie Kaderplätze (Ziel 25 je spielendem Verein) plus ein Polster für den Markt
  const signed = new Map<string, number>();
  for (const p of players) { const c = p.nextContract?.clubId ?? p.contract?.clubId; if (c) signed.set(c, (signed.get(c) ?? 0) + 1); }
  const openSlots = world.clubs.filter((c) => c.matchplan).reduce((s, c) => s + Math.max(0, 25 - (signed.get(c.id) ?? 0)), 0);
  const freeNow = players.filter((p) => !p.contract && !p.nextContract && !p.youth).length;
  const freshCount = multi ? Math.max(60, Math.min(400, openSlots + FREE_AGENTS.POOL_BUFFER - freeNow)) : 36;
  const strong: Player[] = [];
  // Starke Ausländer für die oberen Ligen, wenn dort Lizenzen frei sind (Balancing der Ligen, Entscheidung Matthias 29.11.2026)
  if (multi) {
    // K-22 (L4): Vereinslose Ausländer und Rückkehrer füllen die Lizenzen zuerst; jeder zählt einmal, bei der höchsten Ebene, für die er stark genug ist
    const tiers = Object.entries(STRONG_IMPORTS).sort((a, b) => b[1].quality - a[1].quality), avail: Record<string, number> = {};
    if (k22Prices()) for (const p of players) {
      if (p.contract || p.nextContract || p.youth || !isImport(p)) continue;
      const tier = tiers.find(([, x]) => overall(p) >= x.quality - x.sd);
      if (tier) avail[tier[0]] = (avail[tier[0]] ?? 0) + 1;
    }
    for (const [level, cfg] of Object.entries(STRONG_IMPORTS)) {
      const freeSlots = world.clubs.filter((c) => c.matchplan).reduce((sum, c) => {
        const leagueId = lg.league.get(c.id) ?? c.leagueId;
        const league = world.leagues.find((l) => l.id === leagueId);
        if (!league || league.level !== Number(level)) return sum;
        const imps = players.filter((p) => (p.nextContract?.clubId ?? p.contract?.clubId) === c.id && isImport(p)).length;
        return sum + Math.max(0, rulesOfLeague(world, leagueId).importSlotsRoster - imps);
      }, 0);
      const rest = freeSlots - (avail[level] ?? 0);
      const n = k22Prices() && rest <= 0 ? 0 : Math.min(cfg.max, Math.round(rest * cfg.perSlot) + cfg.extra);
      for (let i = 0; i < n; i++) {
        const pos = rng.weighted(positions, [3, 3, 3, 3, 3, 1.5]);
        const nat = rng.weighted(IMPORT_ORIGINS.map((o) => o[0]), IMPORT_ORIGINS.map((o) => o[1]));
        strong.push(gen.generatePlayer({ position: pos, quality: rng.normal(cfg.quality, cfg.sd), age: rng.int(cfg.age[0], cfg.age[1]), nationality: nat, clubId: null }));
      }
    }
  }
  fresh.push(...strong);
  if (multi && k22Prices()) return [...players, ...fresh, ...gapFillers(t, [...players, ...fresh])];
  // die starken Ausländer zählen zur Gesamtmenge (sonst wird der Markt insgesamt stärker und die unteren Ligen mit)
  // P-08 Hebel 2b: Nachschub nach Nachfrage – Anteile je Niveau nach offenen Kaderplätzen der Liga minus passende Vereinslose
  let levelWeights = FRESH_LEVELS.map((x) => x[1]);
  if (multi && CONFIG.SALARY_MARKET.FRESH_BY_NEED) {
    const levelOfClubNext = (id: string) => world.leagues.find((l) => l.id === (lg.league.get(id) ?? clubOf(world, id)?.leagueId))?.level ?? 9;
    const need = FRESH_LEVELS.map(([lvl], i) => {
      const level = i + 1;
      const open = world.clubs.filter((c) => c.matchplan && levelOfClubNext(c.id) === level).reduce((s, c) => s + Math.max(0, 25 - (signed.get(c.id) ?? 0)), 0);
      const anchor = 88 + lvl;
      const avail = players.filter((p) => !p.contract && !p.nextContract && !p.youth && Math.abs(overall(p) - anchor) <= CONFIG.SALARY_MARKET.FRESH_BAND).length;
      return Math.max(0, open - avail);
    });
    const sum = need.reduce((t, x) => t + x, 0);
    if (sum > 0) levelWeights = need.map((x) => x / sum);
  }
  for (let i = strong.length; i < freshCount; i++) {
    const pos = rng.weighted(positions, [3, 3, 3, 3, 3, 1.2]);
    const imp = rng.chance(0.45);
    const nat = imp ? rng.weighted(IMPORT_ORIGINS.map((o) => o[0]), IMPORT_ORIGINS.map((o) => o[1])) : 'DE';
    const lvl = multi ? rng.weighted(FRESH_LEVELS.map((x) => x[0]), levelWeights) : 0;
    fresh.push(gen.generatePlayer({ position: pos, quality: rng.normal(imp ? 98 : 88, 8) + lvl, age: rng.int(19, 32), nationality: nat, clubId: null }));
  }
  players = [...players, ...fresh];
  // P-08: kein Aussortieren der Schwächsten mehr – Vereinslose ohne Angebot senken ihre Forderung und gehen am Bodenwert ins Ausland
  // (Gehaltsmarkt, market/pricing.ts); die Menge des Nachschubs richtet sich weiter nach den Vereinslosen (freshCount)
  return players;
}

/** Schritt 4: Fanbasis und Fansegmente (Stand vor dem Wechsel), mit Meldungen an den Manager */
function fanChanges(t: Transition) {
  const { world, human, say, lg } = t;
  // Fanbasis: volle Hallen, Erfolg, Stimmung und Familienaktionen lassen sie wachsen (Stand vor dem Wechsel)
  const fanBase = new Map(world.clubs.map((c) => [c.id, fanBaseChange(world, c)]));
  for (const c of world.clubs) {
    const fb = fanBase.get(c.id)!;
    if (human.has(c.id) && Math.abs(fb.delta) >= 0.5) say(`Fanbasis ${fb.delta > 0 ? 'wächst' : 'schrumpft'} um ${Math.abs(fb.delta).toFixed(1).replace('.', ',')} Punkte auf ${Math.round(c.fanBase + fb.delta)}${fb.reasons.length ? ` (${fb.reasons.join(', ')})` : ''}.`, true);
  }
  // Fansegmente: Loyalität ändert sich einmal je Saison (Auf-/Abstieg wirkt mit)
  const moveOf = (id: string) => lg.moves.find((m) => m.clubId === id)?.kind ?? null;
  const fansNext = new Map(world.clubs.map((c) => [c.id, fansChange(world, c, moveOf(c.id))]));
  for (const c of world.clubs) {
    const fc = fansNext.get(c.id)!;
    if (human.has(c.id) && fc.notes.length) say(`Fans: ${fc.notes.join(', ')}.`, true);
  }
  return { fanBase, fansNext };
}

/** Schritt 5: Welt der neuen Saison – Datum, Spieler, leerer Markt mit den Meldungen des Wechsels */
function newSeasonWorld(t: Transition, players: Player[]): World {
  const { world, next, news } = t;
  // K-22 L26: Abgebrochene Gespräche mit dem eigenen Verein (auch nach einem Aufhebungsvertrag) gelten für den ausgelaufenen Spieler weiter – sonst käme er nach der Abfindung zurück
  const ended = new Set(world.players.flatMap((p) => (p.contract && endsWithSeason(world, p) ? [`${p.id}:${p.contract.clubId}`] : [])));
  const blocked = world.market.blocked.filter((k) => ended.has(k));
  const w: World = { ...world, abroad: t.abroad, season: next, date: `${next}-08-01`, players, market: { ...structuredClone(EMPTY_MARKET), blocked, news: [...news, ...world.market.news].slice(0, 120), credibility: world.market.credibility, priceIndex: world.market.priceIndex, scarcity: world.market.scarcity, scarcityWindow: world.market.scarcityWindow, salaryPrices: world.market.salaryPrices, salaryStats: world.market.salaryStats, priceMonth: world.market.priceMonth, asking: world.market.asking, abroadAnchor: world.market.abroadAnchor, recentDeals: world.market.recentDeals } };
  return w;
}

/** Schritt 6: Ligen setzen (Etat, Sponsoren, Lizenzfrist), Folgen für den Manager, neue Vereine aus der Regionalliga */
function applyLeagueMoves(t: Transition, w0: World): World {
  const { next, rng, gen, human, clubName, say, failed, lg, bankrupt, levelOf, toRegional } = t;
  let w = w0;
  // Ligaklausel „nur diese Liga“ (P-06): Hinweis an den Manager, welche Verträge mit dem Ligawechsel enden
  for (const c of w.clubs) {
    if (!human.has(c.id) || lg.league.get(c.id) === c.leagueId || toRegional.has(c.id)) continue;
    const ending = c.sponsors.deals.filter((d) => d.leagueClause === 'leagueOnly' && (d.from ?? 0) < next).map((d) => d.name);
    if (ending.length) say(`Ligawechsel: Die Verträge mit ${ending.join(', ')} galten nur für die bisherige Liga und enden jetzt.`, true);
  }
  // Ligen setzen, Regionalliga-Absteiger ohne Personal, neue Vereine aus der Regionalliga
  w = {
    ...w,
    clubs: w.clubs.map((c) => (lg.league.get(c.id) !== c.leagueId ? { ...c, leagueId: lg.league.get(c.id) ?? c.leagueId, rivals: [],
      // Lizenzauflagen der Halle (S-02b): nach einem Aufstieg Zeit bis zum Ende der ersten Saison in der neuen Liga
      venue: levelOf(lg.league.get(c.id) ?? c.leagueId) < levelOf(c.leagueId) ? { ...c.venue, licenceUntil: next } : c.venue,
      // K-18 1k: Mindeststandard der Akademie – Aufsteiger haben STANDARD_GRACE Saisons Frist (so lange gilt die Schwelle der alten Liga), Absteiger sofort den niedrigeren
      academy: standardGraceAfterMove(c.academy, levelOf(c.leagueId), levelOf(lg.league.get(c.id) ?? c.leagueId), next),
      // Etat: keine pauschale Umrechnung mehr (P-06) – die Saisonplanung zum Saisonstart rechnet ihn aus den Einnahmen der neuen Liga
      matchplan: toRegional.has(c.id) ? null : c.matchplan, controller: toRegional.has(c.id) ? { type: 'ai' as const } : c.controller,
      // Ligaklausel je Vertrag (P-06): Anpassung ans Liganiveau, Ende mit dem Ligawechsel oder fester Betrag
      sponsors: toRegional.has(c.id) ? { ...c.sponsors, deals: [], offers: [] } : { ...c.sponsors, deals: dealsAfterMove(w, c.sponsors.deals, c.leagueId, lg.league.get(c.id) ?? c.leagueId, next), offers: [] } } : c)),
    // Der Staff geht mit in die Regionalliga; Neulinge bringen ihren eigenen mit (O-93)
    staff: w.staff.filter((s) => !(s.contract && toRegional.has(s.contract.clubId))),
  };
  // P-09 E21: KI legt nach einem Abstieg Räume über der Lizenzauflage still, nach einem Aufstieg öffnet sie sie wieder
  for (const m of lg.moves) if (!toRegional.has(m.clubId)) w = aiRoomsOnLeagueChange(w, m.clubId, levelOf(m.to), m.kind === 'down');
  // Folgen für den Manager: Zwangsabstieg kostet Vertrauen, Insolvenz beendet das Spiel
  for (const id of failed) {
    if (!human.has(id)) continue;
    const name = clubName.get(id) ?? id;
    if (bankrupt.has(id)) w = { ...w, fired: { clubId: id, season: next, final: true, text: `${name} ist insolvent und meldet den Profi-Spielbetrieb ab. Das Sanierungsziel wurde verfehlt – damit endet auch deine Zeit als Manager.` } };
    else w = updateClub(w, id, (c) => ({ ...c, boardConfidence: Math.min(c.boardConfidence, DEBT.TRUST_FORCED_DOWN) }));
  }
  for (const n of lg.newcomers) {
    const made = newcomerClub(w, gen, rng, n.league, n.region);
    w = made.world;
    // P-09 E30: Startpolster in Höhe des eigenen Korridors bei der ersten Saisonplanung
    w = { ...w, clubs: w.clubs.map((c) => (c.id === made.club.id ? { ...c, lead: newcomerLead(next) } : c)) };
    say(`Neu dabei: ${made.club.name} steigt aus der Regionalliga in die ${n.league.name} auf.`, false);
  }
  // Neulinge vollständig wie ein Startverein (P-27 V8, Befund 3): Sponsoren-Startverträge und Basis-Teams des Nachwuchses –
  // dieselben Regeln, die sonst erst das Laden eines Spielstands anwenden würde
  if (lg.newcomers.length) {
    const fresh = new Set(w.clubs.filter((c) => !t.world.clubs.some((x) => x.id === c.id)).map((c) => c.id));
    const signed = ensureSponsors(w);
    w = { ...w, clubs: w.clubs.map((c) => (fresh.has(c.id) ? { ...c, sponsors: clubOf(signed, c.id)!.sponsors } : c)) };
    w = ensureAcademy(w);
  }
  if (lg.newcomers.length || lg.moves.length) w = ensureStadium(w);
  return w;
}

/** Schritt 7: Ausländer über dem Limit der neuen Liga verlieren ihre Lizenz */
function enforceImportLimits(t: Transition, w0: World): World {
  const { human, date } = t;
  let w = w0;
  // Ausländer über dem Limit der neuen Liga: KI gibt die schwächsten frei (der Manager wählt vorher in der Kaderplanung)
  for (const club of w.clubs) {
    const lim = rulesOfLeague(w, club.leagueId).importSlotsRoster;
    // Vom Manager gewählte Abgänge zuerst (ans Ende sortiert), dann die schwächsten
    const chosen = new Set(human.has(club.id) ? club.summer?.importRelease ?? [] : []);
    const imps = w.players.filter((p) => contractedTo(p, club.id) && isImport(p))
      .sort((a, b) => Number(chosen.has(a.id)) - Number(chosen.has(b.id)) || overall(b) - overall(a));
    if (imps.length <= lim) continue;
    const out = new Set(imps.slice(lim).map((p) => p.id));
    for (const p of imps.slice(lim)) probe({ kind: 'importCut', club: club.id, option: group(p.position), chosen: true, value: overall(p), ref: p.id });
    if (human.has(club.id)) for (const p of imps.slice(lim)) w.market.news.unshift({ date, text: `${p.firstName} ${p.lastName} verliert seine Ausländerlizenz (neue Liga: ${lim} Lizenzen) und ist vereinslos.`, kind: 'info', mine: true, topic: 'summer' });
    w = { ...w, players: w.players.map((p) => (out.has(p.id) ? { ...p, contract: null } : p)) };
  }
  return w;
}

/** Schritt 8: Kader auffüllen (Markt oder Nachwuchs), Restgeld der KI einsetzen, Aufstellungen erneuern */
/**
 * Kader auffüllen in zwei Schritten (P-08, Matthias 08.12.2026): `pre` vor dem Saisonstart – Manager-Verein wie bisher, KI nur bis zur
 * Mindestbesetzung (CUT_KEEP); `post` nach dem Saisonstart – KI füllt mit dem Gehaltsrahmen der neuen Saison bis TARGET auf und setzt Restgeld ein.
 * Vorher füllte die KI mit dem Rahmen der alten Saison – Absteiger und schrumpfende Vereine lagen danach über dem neuen Rahmen.
 */
function fillRosters(t: Transition, w0: World, stage: 'pre' | 'post' = 'pre'): World {
  const { next, rng, human, date } = t;
  let w = w0;
  // Kader auffüllen (nur Vereine mit Spielbetrieb)
  const playableLeague = new Set(w.leagues.filter((l) => l.playable).map((l) => l.id));
  for (const club of w.clubs) {
    if (!playableLeague.has(club.leagueId)) continue;
    const rules = rulesOfLeague(w, club.leagueId);
    const roster = () => contractSquadOf(w, club.id);
    const isHuman = human.has(club.id);
    if (stage === 'post' && (isHuman || club.controller.type !== 'ai')) continue;
    // K-22: Den Kader füllt im August der Markt nach dem Kaderplan (Phase III); hier nur die Mindestbesetzung
    if (stage === 'post' && k22Plan()) continue;
    const target = isHuman ? ROSTER_MIN : stage === 'pre' ? AI_MONEY.CUT_KEEP : TARGET;
    // im Schritt `post` steht schon der Rahmen der neuen Saison
    // E3.50: im Schritt `pre` gilt der erwartete Rahmen in der neuen Liga (mit Puffer nach der Absicherung), nicht mehr der alte
    const now = clubOf(w, club.id)!;
    // K-22: Spieler nur aus dem Spielerbudget des Plans, Personal zählt dort nicht mit
    const byPlan = stage === 'pre' && !isHuman && k22Plan() && now.plan?.season === next;
    const bound = () => roster().reduce((t, p) => t + (p.contract ? (byPlan ? p.contract.salary : contractCost(p.contract)) : 0), 0)
      + (byPlan ? 0 : w.staff.filter((s) => contractedTo(s, club.id)).reduce((t, s) => t + (s.contract?.salary ?? 0), 0));
    const frame = byPlan ? now.plan!.players : stage === 'pre' && !isHuman && now.lead && CONFIG.SQUAD.FRAME_FOR_MIN
      ? expectedFrameNext(w, now, now.finances.balance, next) * CONFIG.SQUAD.PRE_SHARE[now.lead.guide.hedge] : now.finances.salaryBudget;
    for (const g of ['G', 'D', 'F'] as const) {
      let missing = target[g] - roster().filter((p) => group(p.position) === g).length;
      while (missing > 0) {
        const imports = roster().filter(isImport).length;
        // P-08: Ist der Rahmen ausgeschöpft, füllt die KI nur noch bis zur Mindestbesetzung auf (Rest über Nachwuchs im Spielbetrieb)
        if (!isHuman && roster().filter((p) => group(p.position) === g).length >= AI_MONEY.CUT_KEEP[g]) {
          if (bound() >= frame) break;
        }
        // Was sich der Verein noch leisten kann (Gehaltsrahmen − Gehälter, verteilt auf die offenen Plätze) – Marktpreise gelten für alle
        const open = (['G', 'D', 'F'] as const).reduce((t, x) => t + Math.max(0, target[x] - roster().filter((p) => group(p.position) === x).length), 0);
        // P-08: Nebenleistungen (Wohnung, Auto, Flüge) zählen mit – sie stehen im Gehaltsrahmen und kosten bei Ausländern in Liga 3 mehr als das Gehalt
        const paid = bound();
        // P-08 (Matthias 07.12.2026, Ausgabenmanagement): genau im Rahmen, kein Aufschlag mehr (vorher × 1,1)
        const perSlot = Math.max(0, (frame - paid) / Math.max(1, open));
        const pool = isHuman ? [] : w.players
          .filter((p) => !p.contract && !p.nextContract && !p.youth && group(p.position) === g && (!isImport(p) || imports < rules.importSlotsRoster) && !w.market.blocked.includes(`${p.id}:${club.id}`));
        // K-22 L38: nur Notfälle und nie teurer als die offenen Plätze des Kaderplans
        const tops = byPlan ? now.plan!.slots.filter((s) => !s.playerId && s.line[0] === g).map((s) => s.to) : [];
        const limit = tops.length ? Math.min(perSlot, Math.max(...tops)) : perSlot;
        const affordable = pool.filter((p) => marketSalary(w, p) <= limit).sort((a, b) => overall(b) - overall(a))
          // mit Nebenleistungen nach den Standardbedingungen
          .filter((p) => { const t = standardTerms(w, p, club, 1); return (byPlan ? t.salary : contractCost(t)) <= perSlot; });
        // Nichts Bezahlbares auf dem Markt → eigenen Nachwuchs hochziehen (unten), statt sich zu übernehmen
        // A-100: Lücken füllt nur noch der eigene Nachwuchs; Spieler vom Markt sucht der Verein selbst
        const free = k22Plan() ? [] : affordable;
        if (stage === 'post' && !free.length) break; // Mindestbesetzung steht schon – ohne Bezahlbares bleibt der Platz frei
        if (isHuman || !free.length) {
          const p = youthFiller(t, w, club.id, g);
          w = { ...w, players: [...w.players, p] };
          if (isHuman) w.market.news.unshift({ date, text: `${p.firstName} ${p.lastName} (${p.position}) wird aus dem Nachwuchs hochgezogen, um den Kader aufzufüllen.`, kind: 'info', mine: true, topic: 'summer' });
        } else {
          const pick = free[Math.min(free.length - 1, rng.int(0, 2))];
          const terms = standardTerms(w, pick, club, 1);
          const contract = makeContract({ clubId: club.id, salary: terms.salary, untilSeason: next + terms.years - 1, role: terms.role, perks: terms.perks, clauses: terms.clauses, fromSeason: next });
          probe({ kind: 'assign', club: club.id, option: g, chosen: true, cost: terms.salary, value: tops.length ? terms.salary / Math.max(...tops) : 0, ref: pick.id, data: { years: terms.years, season: next, slot: tops.length ? 1 : 0 } });
          w = chargeFee(w, pick.id, club.id, next);
          w = updatePlayer(w, pick.id, (p) => ({ ...p, contract }));
          w = { ...w, market: recordDeal(w, w.market, pick, terms.salary, dealValue(w, pick, club.id, terms)) };
        }
        missing--;
      }
    }
    // Restgeld einsetzen (30.11.2026): KI-Vereine mit freiem Gehaltsrahmen holen bessere Vereinslose, statt das Geld liegen zu lassen
    if (!isHuman && stage === 'post') w = summerUpgrades(w, clubOf(w, club.id)!, rules, rng);
    w = refreshLineup(w, club.id);
    if (isHuman) {
      const plan = clubOf(w, club.id)!.matchplan;
      const ids = new Set(roster().map((p) => p.id));
      if (plan && ![...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies].every((id) => ids.has(id))) {
        w = forceLineup(w, club.id);
        w.market.news.unshift({ date, text: 'Die Aufstellung wurde an den neuen Kader angepasst – bitte prüfen.', kind: 'info', mine: true, topic: 'summer' });
      }
    }
  }
  return w;
}

/** Schritt 9: Scouting – neue Spieler erfassen, Beobachtungslisten bereinigen */
function refreshScouting(w0: World): World {
  let w = w0;
  // Scouting: neue Spieler erfassen
  const scouting = { ...w.scouting };
  for (const [clubId, st] of Object.entries(scouting)) {
    const knowledge = { ...st.knowledge };
    for (const p of w.players) {
      if (contractedTo(p, clubId)) knowledge[p.id] = 400;
      else if (knowledge[p.id] === undefined) knowledge[p.id] = regionOf(p) === 'DE' ? 120 : 40;
    }
    scouting[clubId] = { ...st, knowledge, watch: st.watch.filter((id) => w.players.some((p) => p.id === id)) };
  }
  w = { ...w, scouting };
  return w;
}

/** Schritt 10: Sommer-Ausgleich – Moral, Chemie, Staff-Verträge, Fanbasis und Stimmung */
function summerReset(t: Transition, w0: World, fans: ReturnType<typeof fanChanges>): World {
  const { next, failed } = t;
  const { fanBase, fansNext } = fans;
  let w = w0;
  // Sommerpause: Moral pendelt sich ein, neue Reihen bekommen Vorbereitungs-Chemie
  w = { ...w, players: w.players.map((p) => ({ ...p, condition: { ...p.condition, morale: Math.round((p.condition.morale * SUMMER.CHANGE_MORALE_WEIGHT + SUMMER.CHANGE_MORALE_TARGET) / (SUMMER.CHANGE_MORALE_WEIGHT + 1)) } })) };
  const seedRng = new Rng(w.seed + next * 7);
  w = seedChemistry(pruneChemistry(w), () => seedRng.next());
  // Staff: Verträge laufen weiter, Staff-Markt wird aufgefüllt
  w = ensureStaff(extendStaffContracts(w, next), true, w.staff);
  // Stimmung im Umfeld pendelt über den Sommer Richtung Mitte; Event-Boni verfallen
  w = { ...w, clubs: w.clubs.map((c) => ({ ...c, fanBase: Math.round(Math.max(1, Math.min(100, c.fanBase + (fanBase.get(c.id)?.delta ?? 0))) * 10) / 10, fans: fansNext.get(c.id)?.fans ?? c.fans,
    // Ruf bei Sponsoren nach Zwangsabstieg/Insolvenz
    sponsors: failed.includes(c.id) ? { ...c.sponsors, stainUntil: next + MARKET_VALUE.STAIN_SEASONS - 1 } : c.sponsors, mood: { fans: Math.round(50 + (c.mood.fans - 50) * 0.6), sponsors: Math.round(50 + (c.mood.sponsors - 50) * 0.6) }, events: { ...c.events, attendance: null, gameOfSeason: null, pending: null, plan: [] } })) };
  return w;
}

/** Schritt 11: Saison beginnen – Spielplan und Finanzen, neue Vereine einpassen, Marktpreise, Knappheit, Gesichter */
function startNewSeason(t: Transition, w: World): World {
  const { world, next, human } = t;
  // Neue Vereine aus der Regionalliga: Startverträge in ihren Gehaltsrahmen einpassen (wie beim Weltaufbau)
  const newClubs = new Set(w.clubs.filter((c) => !world.clubs.some((x) => x.id === c.id)).map((c) => c.id));
  const started = beginSeason(w, w.seed + next);
  // T-08 F8 (O-32): Neulinge wie beim Weltaufbau in zwei Durchgängen (nach dem ersten ändert sich mit der Stärke die Planung) und mit
  // Luft zum Rahmen (`SALARY.NEWCOMER_FIT_SHARE`) – ein einzelner Durchgang landete bei 108–113 % des Rahmens
  const fitted0 = !newClubs.size ? started : fitClubsToMoney(fitClubsToMoney(started, newClubs, CONFIG.SALARY.NEWCOMER_FIT_SHARE), newClubs, CONFIG.SALARY.NEWCOMER_FIT_SHARE);
  // P-08 (Matthias 07.12.2026, Ausgabenmanagement unten): mit dem Rahmen der neuen Saison das Personal anpassen
  // Die Sparstufe gehört zum neuen Finanzplan, nicht zu dem der alten Saison (O-131); wer damit in der Krise ist, passt gleich den Nachwuchs an (A-149)
  const fitted = fillRosters(t, shedToFrame(t, fitAcademies(reviewStages(fitted0))), 'post');
  // P-08: Gehälter entstehen monatlich auf dem Gehaltsmarkt (market/pricing.ts) – kein Preis-Index je Liga, kein Knappheitsfenster mehr
  // G-08: keine doppelten Gesichter im selben Kader (Neue passen sich an)
  void human;
  return dedupeRosterFaces({ ...fitted, offseason: null });
}

/**
 * Abgeben bis der Rahmen passt (P-08, Matthias 07.12.2026): Nach der Planung der neuen Saison prüft jeder KI-Verein, ob seine Gehälter
 * über dem neuen Gehaltsrahmen liegen. Dann löst er Verträge mit dem schlechtesten Preis-Leistungs-Verhältnis auf (Abfindung RELEASE_FEE);
 * liegt die Positionsgruppe schon auf der Mindestbesetzung (CUT_KEEP), rückt ein eigener Nachwuchsspieler zum Fördervertrag nach.
 * Nur wenn das Geld spart (Restkosten − Abfindung > Fördervertrag), nur Spieler aus der Vorsaison. Höchstens SHED_MAX Schritte je Verein.
 */
function shedToFrame(t: Transition, w0: World): World {
  // P-09 E10: Abgeben zu Saisonbeginn bei Personal über dem Rahmen entfällt – Verträge binden. Ausnahme Notlage (Abschlussprüfung 09.12.):
  // Konto im Minus und Stufe 3 (Notausgang) bzw. Sanierungsfall – dann löst die KI wie beim Notausgang mit Abfindung auf, sonst dreht sich die
  // Spirale aus sinkendem Rahmen (Tilgung) und festen Verträgen bis zur Insolvenz weiter
  const { next, human, date, world } = t;
  // Abstieg (Entscheidung 21): Wer mit den bestehenden Verträgen in der neuen Liga die Kreditlinie reißt, ist in der Notlage, auch wenn das
  // Konto zum Saisonwechsel noch knapp im Plus steht (E40j wörtlich griffe erst, wenn das Geld schon weg ist)
  const lvOf = (x: World, id: string) => x.leagues.find((l) => l.id === clubOf(x, id)?.leagueId)?.level ?? 9;
  const relegatedCrisis = (c: World['clubs'][number]) => lvOf(w0, c.id) > lvOf(world, c.id)
    && nextSeasonOutlook(w0, c, payrollFor(w0, c.id, next), next) < -creditLineOf(c);
  const notlage = (c: World['clubs'][number]) => !P09B3() || (c.finances.balance < 0 && (!!c.finances.restructuring || (c.lead?.stage ?? 0) >= 3)) || relegatedCrisis(c);
  // nur Spieler, die schon in der Vorsaison im Verein waren – Neuzugänge werden nicht gleich wieder abgegeben
  const before = new Map(world.players.map((p) => [p.id, p.contract?.clubId]));
  let w = w0;
  for (const club0 of w0.clubs) {
    if (!club0.matchplan || human.has(club0.id) || club0.controller.type !== 'ai' || !notlage(club0)) continue;
    const frame = club0.finances.salaryBudget;
    // P-09 F1: Notlage nur aus dem Abstieg (Konto noch nicht im Minus) – erzwungen, volle Abfindung, Rufschaden
    const forced = P09B3() && !(club0.finances.balance < 0 && (!!club0.finances.restructuring || (club0.lead?.stage ?? 0) >= 3));
    const total = (x: World) => { const p = payrollOf(x, club0.id); return p.players + p.perks + p.staff; };
    let changed = false;
    for (let k = 0; k < AI_MONEY.SHED_MAX && total(w) > frame; k++) {
      const roster = contractSquadOf(w, club0.id).filter((p) => !p.nextContract && before.get(p.id) === club0.id);
      const count = (g: 'F' | 'D' | 'G') => contractSquadOf(w, club0.id).filter((p) => group(p.position) === g).length;
      const pf = payFactorOf(w, club0.id);
      const pick = roster
        .map((p) => {
          const replace = count(group(p.position)) <= AI_MONEY.CUT_KEEP[group(p.position)];
          const saving = restCost(w, p) - (forced ? forcedReleaseFee(w, p) : releaseFee(w, p)) - (replace ? YOUTH.SALARY : 0);
          return { p, replace, saving, value: overall(p) - p.contract!.salary / (AI_MONEY.VALUE_EURO * pf) };
        })
        .filter((x) => x.saving > 0 && x.p.contract!.salary > YOUTH.SALARY * 1.5)
        .sort((a, b) => a.value - b.value)[0];
      if (!pick) break;
      w = forced ? relegationRelease(w, club0.id, pick.p.id) : releasePlayer(w, club0.id, pick.p.id);
      if (pick.replace) {
        w = { ...w, players: [...w.players, youthFiller(t, w, club0.id, group(pick.p.position))] };
      }
      w = addNews(w, { date, kind: 'info', mine: false, topic: 'market.league', text: `${club0.name} löst aus Kostengründen den Vertrag mit ${pick.p.firstName} ${pick.p.lastName} auf.` });
      changed = true;
    }
    if (changed) w = refreshLineup(w, club0.id);
  }
  return w;
}

/** Platz in der Aufstiegsreihenfolge des eigenen Wettbewerbs (E4.16); ohne gespielte Saison nach Platz */
function promoRank(world: World, club: Club): number {
  const comp = compOf(world, club.id);
  const i = comp?.finished ? promotionOrderByPoints(world, comp).indexOf(club.id) : -1;
  return i >= 0 ? i : 100 + (finalPlaceOf(world, club.id) ?? 50);
}

/**
 * Neue Liga je Verein nach der Saison: Auf- und Abstieg (leagueMoves), danach Sollgröße je Staffel
 * (Entscheidung Matthias: Sollgröße halten). Zu wenige Vereine → Aufsteiger aus der Regionalliga (neue Fantasievereine),
 * zu viele → die Schlechtesten der Vorsaison steigen zusätzlich ab.
 */
export function leagueAssignment(world: World, forced: string[] = []): { league: Map<string, string>; moves: { clubId: string; to: string; kind: 'up' | 'down' }[]; newcomers: { league: League; region: Club['region'] }[] } {
  const league = new Map(world.clubs.map((c) => [c.id, c.leagueId]));
  const moves: { clubId: string; to: string; kind: 'up' | 'down' }[] = [];
  for (const m of leagueMoves(world)) { league.set(m.clubId, m.to); moves.push({ clubId: m.clubId, to: m.to, kind: m.kind }); }
  // Zwangsabstieg (Sanierungsziel verfehlt): eine Stufe unter der bisherigen Liga, ein sportlicher Aufstieg verfällt
  const levelOfId = (id: string | undefined) => world.leagues.find((l) => l.id === id)?.level ?? 99;
  for (const id of forced) {
    const c = clubOf(world, id);
    if (!c) continue;
    const to = leagueFor(world, levelOfId(c.leagueId) + 1, c.region);
    if (!to) continue;
    league.set(id, to.id);
    const i = moves.findIndex((m) => m.clubId === id);
    if (i >= 0) moves.splice(i, 1);
    moves.push({ clubId: id, to: to.id, kind: 'down' });
  }
  const forcedSet = new Set(forced);
  const newcomers: { league: League; region: Club['region'] }[] = [];
  const playable = [...world.leagues].filter((l) => l.playable).sort((a, b) => a.level - b.level);
  for (const l of playable) {
    let members = world.clubs.filter((c) => league.get(c.id) === l.id);
    const target = l.format.teams;
    if (!target) continue;
    // Nachrücker für frei gewordene Plätze (E4.16): Vereine der Stufe darunter in der Aufstiegsreihenfolge, der erste mit Lizenz
    // (kein Aufsteiger von noch weiter unten); bekommt niemand eine, bleibt der sportliche Absteiger. Reicht auch das nicht, füllt der Beste ohne Lizenz auf (Sollgröße geht vor)
    if (forced.length && members.length < target) {
      const lower = world.clubs
        .filter((c) => !forcedSet.has(c.id) && !!world.leagues.find((x) => x.id === league.get(c.id))?.playable && levelOfId(league.get(c.id)) === l.level + 1 && levelOfId(c.leagueId) === l.level + 1 && (!l.region || c.region === l.region) && !moves.some((m) => m.clubId === c.id && m.kind === 'down'))
        .sort((a, b) => promoRank(world, a) - promoRank(world, b));
      const drop = (id: string) => { const i = moves.findIndex((m) => m.clubId === id); if (i >= 0) moves.splice(i, 1); };
      const up = (c: Club) => { league.set(c.id, l.id); drop(c.id); moves.push({ clubId: c.id, to: l.id, kind: 'up' }); };
      const ok = lower.filter((c) => licenceCheck(world, c.id).ok).slice(0, target - members.length);
      ok.forEach(up);
      let free = target - members.length - ok.length;
      for (const c of world.clubs) {
        if (free <= 0) break;
        if (c.leagueId !== l.id || forcedSet.has(c.id) || !moves.some((m) => m.clubId === c.id && m.kind === 'down')) continue;
        league.set(c.id, l.id); drop(c.id); free--;
      }
      lower.filter((c) => !ok.includes(c)).slice(0, Math.max(0, free)).forEach(up);
      members = world.clubs.filter((c) => league.get(c.id) === l.id);
    }
    if (members.length > target) {
      // zusätzliche Absteiger: schlechteste Platzierung der Vorsaison (Neulinge der Liga zuletzt)
      const rank = (c: Club) => (c.leagueId === l.id ? (finalPlaceOf(world, c.id) ?? 50) : 0);
      const extra = [...members].sort((a, b) => rank(b) - rank(a)).slice(0, members.length - target);
      for (const c of extra) {
        const to = leagueFor(world, l.level + 1, c.region);
        if (!to) continue;
        league.set(c.id, to.id);
        moves.push({ clubId: c.id, to: to.id, kind: 'down' });
      }
    } else if (members.length < target) {
      for (let i = members.length; i < target; i++) newcomers.push({ league: l, region: l.region ?? 'south' });
    }
  }
  return { league, moves, newcomers };
}

/** Neuer Verein (echte Stadt, Fantasie-Spitzname) als Aufsteiger aus der Regionalliga */
function newcomerClub(world: World, gen: WorldGenerator, rng: Rng, league: League, region: Club['region']): { world: World; club: Club } {
  const used = new Set(world.clubs.map((c) => c.city));
  const shorts = new Set(world.clubs.map((c) => c.shortName));
  const free = NEWCOMER_CITIES[region].filter(([c]) => !used.has(c));
  const [city, cityClass] = free.length ? rng.pick(free) : (() => { const [c, k] = rng.pick(NEWCOMER_CITIES[region]); return [`${c} ${world.season}`, k] as const; })();
  // keine Kombination, die es real gibt
  const nicks = NEWCOMER_NICKS.filter((n) => !(REAL_COMBOS[city] ?? []).includes(n) && !world.clubs.some((c) => c.city === city && c.nickname === n));
  let short = city.replace(/[^A-Za-zÄÖÜäöü]/g, '').slice(0, 3).toUpperCase().replace('Ä', 'A').replace('Ö', 'O').replace('Ü', 'U');
  for (let k = 0; shorts.has(short) && k < 50; k++) short = `${short.slice(0, 2)}${String.fromCharCode(65 + k % 26)}`;
  const colors = rng.pick(NEWCOMER_COLORS);
  const players: Player[] = [], staff: World['staff'] = [], managers: World['managers'] = [];
  const club = gen.makeClub({ prefix: '', city, cityClass, nickname: rng.pick(nicks.length ? nicks : NEWCOMER_NICKS), shortName: short, profile: 'promoted', base: CONFIG.NEWCOMER_BASE.BASE + rng.int(-CONFIG.NEWCOMER_BASE.SPREAD, CONFIG.NEWCOMER_BASE.SPREAD), capacity: CONFIG.NEWCOMER_HALL.MIN + rng.int(0, CONFIG.NEWCOMER_HALL.STEPS) * 100, colors }, league, region, players, staff, managers);
  const id = world.clubs.some((c) => c.id === club.id) ? `${club.id}-${world.season}` : club.id;
  const fixed = newcomerAcademy({ ...world, clubs: [...world.clubs, { ...club, id }] }, { ...club, id });
  const fix = <T extends { contract: { clubId: string } | null }>(x: T): T => (contractedTo(x, club.id) ? { ...x, contract: { ...x.contract, clubId: id } } : x);
  const w: World = { ...world, clubs: [...world.clubs, fixed], players: [...world.players, ...players.map(fix)], staff: [...world.staff, ...staff.map(fix)], managers: [...world.managers, ...managers.map((m) => ({ ...m, clubId: id }))] };
  return { world: newcomerSquadToMoney(w, fixed), club: fixed };
}

/**
 * Kader eines Neulings so, wie ein Regionalliga-Aufsteiger ihn bezahlen kann (B-25): bis zur Mindestbesetzung der KI (die Schwächsten
 * darüber sind vereinslos), Nebenleistungen nach den Standardbedingungen des Markts. Sonst tragen Nebenleistungen und Mindestgehälter
 * den kleinen Rahmen nicht, und die Anpassung ans Geld nimmt dem Kader die Stärke, ohne Geld zu sparen.
 */
function newcomerSquadToMoney(world: World, club: Club): World {
  const out = new Set<string>();
  for (const g of ['F', 'D', 'G'] as const) {
    const squad = contractSquadOf(world, club.id).filter((p) => group(p.position) === g).sort((a, b) => overall(a) - overall(b));
    for (const p of squad.slice(0, Math.max(0, squad.length - AI_MONEY.CUT_KEEP[g]))) out.add(p.id);
  }
  return { ...world, players: world.players.map((p) => (out.has(p.id) ? { ...p, contract: null }
    : contractedTo(p, club.id) ? { ...p, contract: { ...p.contract, perks: standardTerms(world, p, club, 1).perks } } : p)) };
}

/** Kaderplanung beim Saisonwechsel: freien Gehaltsrahmen in Vereinslose stecken, die klar besser sind als der Schwächste ihrer Position */
function summerUpgrades(world: World, club: Club, rules: ReturnType<typeof rulesOfLeague>, rng: Rng): World {
  let w = world;
  const next = w.season;
  if (club.finances.frozen || club.finances.restructuring?.season === next) return w;
  const frame = club.finances.salaryBudget;
  const cap = Math.min(AI_MONEY.ROSTER_CAP, rules.maxRoster);
  for (let k = 0; k < AI_MONEY.UPGRADES_MAX; k++) {
    const roster = contractSquadOf(w, club.id);
    const paid = roster.reduce((t, p) => t + contractCost(p.contract!), 0) + w.staff.filter((s) => contractedTo(s, club.id)).reduce((t, s) => t + (s.contract?.salary ?? 0), 0);
    const room = frame - paid;
    if (room < frame * AI_MONEY.UPGRADE_FROM_ROOM) break;
    // voller Kader: tauschen, wenn viel Rahmen frei ist (W-13) – Schwächster der Gruppe geht gegen Abfindung
    const full = roster.length >= cap;
    if (full && room < frame * AI_MONEY.SWAP_FROM_ROOM) break;
    const imports = roster.filter(isImport).length;
    const weakest = (g: 'F' | 'D' | 'G') => Math.min(...roster.filter((p) => group(p.position) === g).map(overall), 999);
    const limit = Math.min(room, frame * AI_MONEY.MAX_CONTRACT_SHARE);
    const cands = w.players
      .filter((p) => !p.contract && !p.nextContract && !p.youth && (!isImport(p) || imports < rules.importSlotsRoster) && overall(p) >= weakest(group(p.position)) + AI_MONEY.UPGRADE_MARGIN)
      // B-12: Obergrenze der Positionsgruppe (beim Tausch bleibt die Gruppe gleich groß)
      .filter((p) => full || groupRoom(group(p.position), roster.filter((x) => group(x.position) === group(p.position)).length) > 0)
      .map((p) => ({ p, terms: standardTerms(w, p, club, 1) }))
      .filter((x) => contractCost(x.terms) <= limit)
      .sort((a, b) => overall(b.p) - overall(a.p));
    if (!cands.length) break;
    const { p: pick, terms } = cands[Math.min(cands.length - 1, rng.int(0, 1))];
    if (full) {
      // P-09 F4: Neuzugänge der neuen Saison (Vorverträge) werden nicht gleich wieder abgegeben – mit F5 sinkt ihr Gehalt und schafft Rahmen
      const fresh = (p: Player) => (p.contract?.fromSeason ?? 0) >= next;
      const out = roster.filter((p) => group(p.position) === group(pick.position) && !fresh(p)).sort((a, b) => overall(a) - overall(b))[0];
      const fee = (x: Player) => (forcedReleaseFee(w, x));
      if (!out || contractCost(terms) + fee(out) > room) break;
      w = summerSwapRelease(w, club.id, out.id);
    }
    const contract = makeContract({ clubId: club.id, salary: terms.salary, untilSeason: next + terms.years - 1, role: terms.role, perks: terms.perks, clauses: terms.clauses, fromSeason: next });
    w = chargeFee(w, pick.id, club.id, next);
    // K-22: jede Verpflichtung zählt als Abschluss (vorher nur das Auffüllen)
    if (k22Prices()) w = { ...w, market: recordDeal(w, w.market, pick, terms.salary, dealValue(w, pick, club.id, terms)) };
    w = updatePlayer(w, pick.id, (p) => ({ ...p, contract }));
  }
  return w;
}

function forceLineup(world: World, clubId: string): World {
  // menschlicher Verein: Aufstellung neu bauen (refreshLineup lässt gültige Pläne unangetastet)
  const tmp = updateClub(world, clubId, (c) => ({ ...c, controller: { type: 'ai' as const } }));
  const rebuilt = refreshLineup(tmp, clubId);
  return updateClub(rebuilt, clubId, (c) => ({ ...c, controller: clubOf(world, clubId)!.controller }));
}

/** K-18 1k: Frist für den Mindeststandard nach einem Ligawechsel (Aufstieg: Frist mit der alten Ligaebene; Abstieg: keine) */
function standardGraceAfterMove(ac: Club['academy'], from: number, to: number, next: number): Club['academy'] {
  const { standardGrace: _old, ...rest } = ac;
  return to < from && YOUNG.STANDARD_GRACE > 0 ? { ...rest, standardGrace: { until: next + YOUNG.STANDARD_GRACE - 1, level: from } } : rest;
}
