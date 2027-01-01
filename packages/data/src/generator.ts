import { EXTRA_ROLES, wantedStaff, policyOf, aiMoneyTight, CONFIG, coupleToPsyche, p12On, startCondition, strengthRanking, contractedTo, contractSquadOf, rollPsyche, initialTraits, initBonds, rollEnvironment } from '@ehm/core';
import { ensureAcademy } from './academyYear.ts';
import {
  SCHEMA_VERSION, SKATER_ATTRIBUTES, GOALIE_ATTRIBUTES,
  type World, type Player, type Position, type Staff, type Club, type Trait, type TraitId,
  type SkaterAttribute, type GoalieAttribute, type StaffRole, type Manager, type League,
} from '@ehm/schema';
import { YOUNG, youngNeed, afterSigning, youngClass, lineupOptions, rulesOf, homeNation, overall, initSalaryPrices, askingSalary, ROLE_MAIN, STAFF_POOL, STAFF_QUALITY, FIT_ROLES, staffQualityAt, staffQualityFor, SALARY, salaryOn, strengthPayFactor, beginSeasonFinances, hash01, Rng, clamp, autoMatchplan, beginSeason, seedChemistry, seedFamiliarity, seedDevRef, staffSalary, ensureSponsors, ensureStadium, perkCost, startFanBase, cityClassOf, CATCHMENT, ST, newFace, dedupeFaces, levelOfClub, setNiveau, profileSkater, profileGoalie, ensureJerseyNumbers } from '@ehm/core';
import { DEFAULT_TACTICS, EMPTY_MARKET, makeContract, TrainingSchema, ClubBackerSchema, ClubAcademySchema, ClubEventsSchema, ClubSponsorsSchema, ClubStadiumSchema, ClubVenueSchema, ClubBusinessSchema, ClubMagazineSchema, type Tactics } from '@ehm/schema';
import { NAMES, IMPORT_ORIGINS } from './names.ts';
import { COUNTRY_DE, CLUBS_DEL2_MODEL, BUDGET_BY_PROFILE, type ClubTemplate } from './del2.ts';
import { ALL_LEAGUES, CLUBS_L1, CLUBS_L3N, CLUBS_L3S, LEAGUE_1, LEAGUE_2, LEAGUE_3N, LEAGUE_3S, LEVEL_IMPORTS, LEVEL_QUALITY, REGION_L2 } from './leagueSystem.ts';

type Boost = Partial<Record<SkaterAttribute, number>>;

const POSITION_BASE: Record<'C' | 'W' | 'D', Boost> = {
  C: { faceoffs: 10, shotBlocking: -12 },
  W: { faceoffs: -45, shotBlocking: -12, defPositioning: -6 },
  D: { faceoffs: -65, shotAccuracy: -12, puckHandling: -6, shotBlocking: 12, defPositioning: 10, strength: 6 },
};

const ARCHETYPES: Record<'C' | 'W' | 'D', Boost[]> = {
  C: [
    { passing: 12, hockeyIQ: 10, puckHandling: 8, bodyChecking: -10, strength: -5 }, // Spielmacher
    { defPositioning: 10, faceoffs: 10, anticipation: 6, workRate: 6, shotPower: -5 }, // Zwei-Wege
    { strength: 12, bodyChecking: 10, shotPower: 8, agility: -6, passing: -4 }, // Power-Center
  ],
  W: [
    { shotAccuracy: 14, shotPower: 10, agility: 4, defPositioning: -10, bodyChecking: -6 }, // Sniper
    { strength: 10, bodyChecking: 12, shotPower: 6, workRate: 4, agility: -6 }, // Power Forward
    { workRate: 14, bodyChecking: 10, defPositioning: 8, stickChecking: 4, shotAccuracy: -10, puckHandling: -8 }, // Grinder
    { skating: 14, agility: 10, puckHandling: 4, strength: -8 }, // Flitzer
  ],
  D: [
    { passing: 10, shotPower: 12, skating: 6, puckHandling: 8, defPositioning: -8, bodyChecking: -4 }, // offensiv
    { defPositioning: 10, shotBlocking: 14, strength: 8, bodyChecking: 8, puckHandling: -10, passing: -4 }, // defensiv
    {}, // Zwei-Wege
  ],
};

const PLAYER_TRAITS: TraitId[] = [
  'leader', 'mentor', 'teamplayer', 'freigeist', 'hitzkopf', 'diva', 'egoist', 'stillerArbeiter',
  'kabinenclown', 'perfektionist', 'bigGame', 'nervenbuendel', 'kaempfer', 'schoenwetter', 'heimstark',
];
const STAFF_TRAITS: TraitId[] = ['disziplinfanatiker', 'spielerversteher', 'motivator', 'ausbilder', 'taktikfuchs'];

const r200 = (v: number) => clamp(Math.round(v), 1, 200);

/**
 * Spielstile der KI-Trainer, damit sich die Gegner unterschiedlich anfühlen. Kein Stil gewinnt gegen das gemischte Feld klar, jeder verliert gegen
 * mindestens einen anderen; einer nimmt Tempo heraus, sonst fallen in allen Ligen zu viele Tore (A-102); 2-1-2 presst aus demselben Grund mit normaler Intensität (A-137). Bei Änderungen im Labor Siegchancen und Tore
 * prüfen: `scripts/t12/kette.ts phase4-t14s --neutral` (O-114)
 */
const TACTIC_STYLES: (() => Tactics)[] = [
  () => ({ ...DEFAULT_TACTICS, breakout: 'd2d', entry: 'controlled', offensiveZone: 'netFront' }),
  () => ({ ...DEFAULT_TACTICS, forecheck: '2-1-2', tempo: 'high', entry: 'controlled', breakout: 'carry', offensiveZone: 'point' }),
  () => ({ ...DEFAULT_TACTICS, forecheck: '1-3-1', forecheckIntensity: 'passive', gap: 'loose', breakout: 'carry', defensiveZone: 'swarm' }),
  () => ({ ...DEFAULT_TACTICS, physicality: 'hard', entry: 'dump', offensiveZone: 'netFront', forecheckIntensity: 'aggressive' }),
  () => ({ ...DEFAULT_TACTICS, forecheck: 'leftWingLock', entry: 'dump', offensiveZone: 'slot', defensiveZone: 'swarm', tempo: 'slow' }),
  () => ({ ...DEFAULT_TACTICS, breakout: 'stretch', entry: 'dump', offensiveZone: 'slot', gap: 'tight', tempo: 'high' }),
];

/** Faktor für die Stärkeunterschiede zwischen den Vereinen (1 = Vorlagenwerte) */
export const LEAGUE_SPREAD = 0.6;

export interface GenerateOptions {
  seed: number;
  season?: number;
  freeAgents?: number;
  /** Präfix für IDs neu erzeugter Personen (z. B. bei späteren Saisons, um Kollisionen zu vermeiden) */
  idPrefix?: string;
  /** nur die 2. Liga (14 Vereine) – für schnelle Tests und Werkzeuge */
  singleLeague?: boolean;
  /** schon vergebene Namen („Vorname Nachname“) – neue Personen bekommen keinen davon (S-21) */
  takenNames?: Iterable<string>;
}

/** Alle Namen von Spielern und Staff einer Welt, für `takenNames` */
export const namesInUse = (world: Pick<World, 'players' | 'staff'>) =>
  [...world.players, ...world.staff].map((x) => `${x.firstName} ${x.lastName}`);

export class WorldGenerator {
  private rng: Rng;
  private season: number;
  private date: string;
  private idCounter = 0;
  private usedNames = new Set<string>();

  constructor(private opts: GenerateOptions) {
    this.rng = new Rng(opts.seed);
    this.season = opts.season ?? 2026;
    this.date = `${this.season}-08-01`;
    for (const n of opts.takenNames ?? []) this.usedNames.add(n);
  }

  private id(prefix: string) {
    return `${prefix}${this.opts.idPrefix ?? ''}${(++this.idCounter).toString(36)}`;
  }

  generate(): World {
    const players: Player[] = [];
    const staff: Staff[] = [];
    const clubs: Club[] = [];
    const managers: Manager[] = [];

    // Ligensystem: 2. Liga zuerst (bisherige Testliga – gleiche Zufallsfolge wie früher für ihre Vereine), dann 1. Liga und Oberliga
    const plan: { tpl: ClubTemplate; league: typeof LEAGUE_1; region: 'north' | 'south' }[] = [
      ...CLUBS_DEL2_MODEL.map((tpl) => ({ tpl, league: LEAGUE_2, region: REGION_L2[tpl.shortName] ?? 'south' as const })),
      ...(this.opts.singleLeague ? [] : [
        ...CLUBS_L1.map((tpl) => ({ tpl, league: LEAGUE_1, region: tpl.region })),
        ...CLUBS_L3N.map((tpl) => ({ tpl, league: LEAGUE_3N, region: tpl.region })),
        ...CLUBS_L3S.map((tpl) => ({ tpl, league: LEAGUE_3S, region: tpl.region })),
      ]),
    ];
    for (const { tpl, league, region } of plan) {
      clubs.push(this.makeClub(tpl, league, region, players, staff, managers));
    }
    // Vereinslose Spieler (Transfermarkt)
    players.push(...this.freeAgents(this.opts.freeAgents ?? (this.opts.singleLeague ? 60 : 150)));

    const base: World = {
      abroad: [],
      schemaVersion: SCHEMA_VERSION,
      id: `world-${this.opts.seed}`,
      name: 'Testwelt',
      seed: this.opts.seed,
      season: this.season,
      date: this.date,
      countries: [COUNTRY_DE],
      leagues: this.opts.singleLeague ? [LEAGUE_2] : structuredClone(ALL_LEAGUES),
      clubs,
      players,
      staff,
      managers,
      competitions: [],
      scouting: {},
      market: structuredClone(EMPTY_MARKET),
      archive: [],
      chemistry: {},
      relations: {},
      closeSince: {},
      offseason: null,
      fired: null,
    prepared: null,
      youth: null,
    };
    return beginSeason(ensureStadium(seedDevRef(seedFamiliarity(seedChemistry(base, () => this.rng.next())))), this.opts.seed);
  }

  /** Verein mit Kader, Staff und Manager erzeugen (Stärke und Etat nach Ligastufe) */
  makeClub(tpl: ClubTemplate, league: League, region: 'north' | 'south', players: Player[], staff: Staff[], managers: Manager[]): Club {
    const clubId = `c-${tpl.shortName.toLowerCase()}`;
    // Leistungsdichte der Liga: Abstände zwischen den Vereinen gestaucht (realistische Ausgeglichenheit), Stufe verschiebt das Niveau
    const base = 100 + (tpl.base - 100) * LEAGUE_SPREAD + (LEVEL_QUALITY[league.level] ?? 0);
    const imports = Math.max(1, (LEVEL_IMPORTS[league.level] ?? 4) - (tpl.profile === 'promoted' ? 1 : 0));
    // Gehälter nach Gehaltsniveau der Liga; in Ligen mit Abstieg haben viele Verträge eine Gehaltsanpassung bei Auf-/Abstieg
    const pay = league.payFactor ?? 1;
    const withPay = <T extends { contract: Player['contract'] }>(x: T, round: number): T =>
      (x.contract ? { ...x, contract: { ...x.contract, salary: Math.round((x.contract.salary * pay) / round) * round } } : x);
    // Startgehälter nach Stärke (dieselbe Formel wie die Forderung am Markt, Entscheidung Matthias 30.11.2026)
    const pays = this.opts.singleLeague ? [pay] : ALL_LEAGUES.filter((l) => l.playable).map((l) => l.payFactor ?? 1);
    // G-08: keine doppelten Gesichter im selben Kader
    const roster = dedupeFaces(this.generateRoster(clubId, base, imports)).map((p) => {
      const q = p.contract ? { ...p, contract: { ...p.contract, salary: Math.round((salaryOn(this.date, p, strengthPayFactor(pays, p)) * (1 + (hash01(`${p.id}:startgehalt`) * 2 - 1) * SALARY.START_SPREAD)) / 500) * 500 } } : p;
      this.rng.chance(0.6); // Zufallsfolge unverändert halten
      // Ligavertrag (Entscheidung Matthias 30.11.2026): Liga-1-Spieler über Zweitliga-Niveau gelten nur in Liga 1
      if (!q.contract || league.level !== 1 || strengthPayFactor(pays, q) < SALARY.LEAGUE_CLAUSE_FROM) return q;
      return { ...q, contract: { ...q.contract, clauses: { ...q.contract.clauses, league: 1 } } };
    });
    players.push(...roster);
    staff.push(...this.generateStaff(clubId, base).map((x) => withPay(x, 1000)));
    const budget = Math.round((BUDGET_BY_PROFILE[tpl.profile] * league.budgetFactor * this.rng.float(0.9, 1.1)) / 10_000) * 10_000;
    const managerId = this.id('m');
    managers.push({ id: managerId, name: this.personName('DE').join(' '), type: 'ai', reputation: clamp(Math.round(tpl.base / 2 + this.rng.normal(0, 8) + (2 - league.level) * 8), 10, 95), clubId });
    const club: Club = {
      id: clubId,
      name: [tpl.prefix, tpl.city, tpl.nickname].filter(Boolean).join(' '),
      shortName: tpl.shortName,
      city: tpl.city,
      nickname: tpl.nickname,
      colors: { primary: tpl.colors[0], secondary: tpl.colors[1] },
      profile: tpl.profile,
      goalRecord: [],
      environment: rollEnvironment(tpl.profile, clubId),
      arena: { name: `Eisarena ${tpl.city}`, capacity: tpl.capacity },
      location: { cityClass: tpl.cityClass ?? null, factor: null },
      finances: { budget, balance: Math.round(budget * this.rng.float(0.08, 0.22)), ticketPrice: 20, sponsorIncome: 0, mediaIncome: 0, salaryBudget: 0, staffBudget: 0, incomePlan: 0, ledger: [], history: [], attendance: [], plan: null, frozen: false, carry: 0, restructuring: null, rescue: null },
      seasonGoal: null,
      // W-14: Fanbasis aus Stadtgröße (Einzugsgebiet), Hallengröße und Liga – so, dass die Halle zu Beginn passend gefüllt ist
      fanBase: clamp(Math.round(startFanBase(tpl.capacity, tpl.cityClass ?? cityClassOf({ location: { cityClass: null, factor: null }, arena: { capacity: tpl.capacity } } as never), league.level, ST.PLAN_UPLIFT) + this.rng.normal(0, CATCHMENT.START_SD)), 10, 100),
      fans: null,
      academy: ClubAcademySchema.parse({}),
      youthFund: null,
      youthWork: null,
      backer: ClubBackerSchema.parse({}),
      boardConfidence: 60,
      controller: { type: 'ai', managerId },
      leagueId: league.id,
      region,
      matchplan: null,
      familiarity: {},
      training: TrainingSchema.parse({}),
      mood: { fans: 50, sponsors: 50 },
      events: ClubEventsSchema.parse({}),
      sponsors: ClubSponsorsSchema.parse({}),
      stadium: ClubStadiumSchema.parse({}),
      venue: ClubVenueSchema.parse({}),
      business: ClubBusinessSchema.parse({}),
      feed: { posts: [], roster: [], last: null },
      magazine: ClubMagazineSchema.parse({}),
      rivals: [],
      ultimatum: null,
      ambition: 0,
      summer: null,
      agents: { calls: [] },
    };
    const slots = league.rules?.importSlotsGame ?? COUNTRY_DE.rules.importSlotsGame;
    // Startaufstellung nach der gemeinsamen Prüfung (Pflichtplätze der Ligaebene) (K-18 1l)
    const young = league.rules?.young ?? YOUNG.SLOTS[league.level];
    club.matchplan = autoMatchplan(roster, { countryCode: COUNTRY_DE.code, importSlotsGame: slots, tactics: this.rng.pick(TACTIC_STYLES)(), slots: young ? { young, season: this.season } : undefined });
    return club;
  }

  /** Vereinslose Spieler, Niveau über alle Ligen gestreut */
  freeAgents(n: number): Player[] {
    const out: Player[] = [];
    const faPositions: Position[] = ['C', 'LW', 'RW', 'LD', 'RD', 'G'];
    for (let i = 0; i < n; i++) {
      const pos = this.rng.weighted(faPositions, [3, 3, 3, 3, 3, 1.2]);
      const imp = this.rng.chance(0.35);
      const nat = imp ? this.rng.weighted(IMPORT_ORIGINS.map((o) => o[0]), IMPORT_ORIGINS.map((o) => o[1])) : 'DE';
      const lvl = this.opts.singleLeague ? 0 : this.rng.weighted([20, 0, -16], [0.25, 0.4, 0.35]);
      out.push(this.generatePlayer({ position: pos, quality: this.rng.normal(imp ? 96 : 86, 8) + lvl, age: this.rng.int(19, 34), nationality: nat, clubId: null }));
    }
    return out;
  }

  private generateRoster(clubId: string, base: number, imports: number): Player[] {
    // Kaderplätze mit Qualitäts-Offset je Tiefe
    const slots: { pos: Position; off: number }[] = [];
    const add = (pos: Position, offs: number[]) => offs.forEach((off) => slots.push({ pos, off }));
    add('C', [14, 6, 0, -8, -14]);
    add('LW', [14, 5, -3, -12]);
    add('RW', [14, 5, -3, -12]);
    add('LD', [12, 4, -4, -12]);
    add('RD', [12, 4, -4, -12]);
    add('G', [8, -10]);

    // Ausländer bevorzugt auf den Topplätzen
    const topSlots = slots.map((s, i) => ({ ...s, i })).filter((s) => s.off >= 4).map((s) => s.i);
    this.rng.shuffle(topSlots);
    const importSlots = new Set(topSlots.slice(0, imports));

    const players = slots.map((s, i) => {
      const imp = importSlots.has(i);
      const nat = imp ? this.rng.weighted(IMPORT_ORIGINS.map((o) => o[0]), IMPORT_ORIGINS.map((o) => o[1])) : 'DE';
      const age = s.off >= 10 ? this.rng.int(23, 33) : s.off <= -10 ? this.rng.int(18, 34) : this.rng.int(20, 34);
      return this.generatePlayer({
        position: s.pos,
        quality: base + s.off + (imp ? 6 : 0) + this.rng.normal(0, 4),
        age,
        nationality: nat,
        clubId,
        role: s.off >= 12 ? 'star' : s.off >= 4 ? 'top' : s.off >= -4 ? 'regular' : 'depth',
      });
    });
    // Zwei Nachwuchsspieler
    for (let k = 0; k < 2; k++) {
      const pos = this.rng.pick<Position>(['C', 'LW', 'RW', 'LD', 'RD']);
      players.push(this.generatePlayer({ position: pos, quality: base - 22 + this.rng.normal(0, 5), age: this.rng.int(17, 19), nationality: 'DE', clubId, role: 'prospect' }));
    }
    return players;
  }

  private personName(nat: string): [string, string] {
    const pool = NAMES[nat] ?? NAMES.DE;
    for (let i = 0; i < 50; i++) {
      const f = this.rng.pick(pool.first), l = this.rng.pick(pool.last);
      if (!this.usedNames.has(`${f} ${l}`)) {
        this.usedNames.add(`${f} ${l}`);
        return [f, l];
      }
    }
    return [this.rng.pick(pool.first), this.rng.pick(pool.last)];
  }

  private birthDate(age: number): string {
    const year = this.season - age - 1 + (this.rng.chance(0.4) ? 1 : 0);
    const m = this.rng.int(1, 12), d = this.rng.int(1, 28);
    return `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  generatePlayer(o: { position: Position; quality: number; age: number; nationality: string; clubId: string | null; role?: 'star' | 'top' | 'regular' | 'depth' | 'prospect' }): Player {
    const rng = this.rng;
    const q = o.quality;
    const [firstName, lastName] = this.personName(o.nationality);
    const group: 'C' | 'W' | 'D' | 'G' = o.position === 'C' ? 'C' : o.position === 'LW' || o.position === 'RW' ? 'W' : o.position === 'G' ? 'G' : 'D';

    const skater = {} as Record<SkaterAttribute, number>;
    if (group === 'G') {
      for (const k of SKATER_ATTRIBUTES) skater[k] = r200(rng.normal(55, 12));
      skater.discipline = r200(rng.normal(120, 20));
      skater.composure = r200(q + rng.normal(0, 10));
      skater.leadership = r200(rng.normal(80, 25));
    } else {
      const arch = rng.pick(ARCHETYPES[group]);
      const posBase = POSITION_BASE[group];
      const young = o.age <= 21 ? (22 - o.age) : 0;
      const old = o.age >= 31 ? (o.age - 30) : 0;
      for (const k of SKATER_ATTRIBUTES) {
        let v = q + (posBase[k] ?? 0) + (arch[k] ?? 0) + rng.normal(0, 8);
        if (k === 'hockeyIQ' || k === 'anticipation' || k === 'composure') v += -young * 3 + old * 3;
        if (k === 'skating' || k === 'agility' || k === 'stamina') v += young * 1 - old * 5;
        if (k === 'discipline') v = rng.normal(112, 22);
        if (k === 'leadership') v = rng.normal(70 + Math.max(0, o.age - 22) * 4, 22);
        skater[k] = r200(v);
      }
    }

    let goalie: Record<GoalieAttribute, number> | undefined;
    if (group === 'G') {
      goalie = {} as Record<GoalieAttribute, number>;
      for (const k of GOALIE_ATTRIBUTES) goalie[k] = r200(q + rng.normal(0, 9));
      goalie.puckPlaying = r200(rng.normal(q - 10, 15));
    }

    // Luft bis zum Potenzial; bezogen wird sie unten auf die Gesamtstärke des fertigen Spielers (ein Maßstab, O-62)
    const headroom = o.age <= 23 ? rng.float(5, 35) * (24 - o.age) / 6 : rng.float(0, 4);
    const traits: Trait[] = [];
    const nTraits = rng.weighted([0, 1, 2], [0.35, 0.45, 0.2]);
    const pool = [...PLAYER_TRAITS];
    for (let i = 0; i < nTraits; i++) {
      const weights = pool.map((t) => (t === 'leader' ? skater.leadership / 100 : t === 'hitzkopf' ? (200 - skater.discipline) / 100 : 1));
      const t = rng.weighted(pool, weights);
      pool.splice(pool.indexOf(t), 1);
      traits.push({ id: t, strength: Math.round(rng.float(55, 95)) });
    }

    const isImport = o.nationality !== 'DE';
    const nationalities = [o.nationality];
    if (isImport && (o.nationality === 'CA' || o.nationality === 'US') && rng.chance(0.08)) nationalities.push('DE');
    const salary = Math.round(
      clamp(isImport ? 60_000 + (q - 95) * 2_600 : 28_000 + (q - 75) * 1_900, 15_000, 220_000) * rng.float(0.85, 1.15) / 500,
    ) * 500;

    const id = this.id('p');
    // Spielertyp (K-08): drei Stärken, Schnitt bleibt gleich; eigener Zufall je Spieler, damit der übrige Ablauf gleich bleibt
    const typRng = new Rng(`${this.opts.seed}:${this.season}:${id}:typ`);
    let skaterFinal = skater as Player['skater'];
    let goalieFinal = goalie as Player['goalie'];
    if (group === 'G' && goalieFinal) goalieFinal = profileGoalie(goalieFinal, typRng).goalie;
    else if (group !== 'G') skaterFinal = profileSkater(skaterFinal, o.position, typRng).skater;
    const made: Player = {
      id,
      firstName,
      lastName,
      birthDate: this.birthDate(o.age),
      nationalities,
      position: o.position,
      face: newFace(id, nationalities[0]),
      shoots: rng.chance(0.6) ? 'L' : 'R',
      skater: skaterFinal,
      goalie: goalieFinal,
      hidden: {
        potential: 0,
        consistency: r200(rng.normal(100, 25)),
        injuryProneness: r200(rng.normal(90, 25)),
      },
      // Grundeigenschaften (P-12 R10) aus eigenem Zufallsstrom; die drei bisherigen Würfe laufen weiter (Schalter aus = wie vorher)
      psyche: rollPsyche(`${this.opts.seed}:${id}`, o.age, {
        professionalism: r200(rng.normal(105, 25)),
        adaptability: r200(rng.normal(100, 25)),
        malleability: r200(clamp(180 - o.age * 4 + rng.normal(0, 15), 10, 200)),
      }),
      iceAvg: null, bond: null, fanFavorite: false, bestFriend: null,
      // Kondition und Frische (P-25): Frische aus dem Wurf der Fitness, Kondition um das Niveau des Trainingsbetriebs gestreut (eigener Wurf)
      condition: startCondition({ position: o.position, skater: skaterFinal },
        { fitness: Math.round(rng.float(CONFIG.LOAD.START_FRESH_MIN, 100)), form: Math.round(clamp(rng.normal(50, 8), 20, 80)), morale: Math.round(clamp(rng.normal(62, 8), 30, 90)) },
        rng.float(-1, 1)),
      traits,
      contract: o.clubId
        ? makeContract({
          clubId: o.clubId, salary, untilSeason: this.season + rng.int(0, 2), role: o.role ?? 'regular',
          perks: isImport ? { housing: rng.int(1, 2), car: rng.int(1, 2), flights: rng.int(1, 2), family: 0, extras: 0 } : { housing: 0, car: rng.int(0, 1), flights: 0, family: 0, extras: 0 },
        })
        : null,
      nextContract: null,
      dev: { ref: {}, history: [] },
      youthClub: null,
      youth: null,
      career: [],
      injury: null,
      injuries: [],
      retrain: null,
      combine: [],
      suspended: 0,
      tryout: null,
    };
    // P-29 E1b: Nervenstärke, Disziplin und Führung folgen zum Teil dem Charakter (Schalter aus: unverändert)
    const coupled = coupleToPsyche(made);
    coupled.hidden.potential = clamp(Math.ceil(overall(coupled) + headroom), 1, 200); // aufrunden: Potenzial ganzzahlig, nie unter der Stärke
    // Züge aus den Grundeigenschaften (P-12 a4a); Schalter aus: die Zufallszüge von oben
    return { ...coupled, traits: initialTraits(coupled.psyche, o.age, { kind: 'player' }, coupled.traits) };
  }

  /** Staff-Mitglied mit Rolle und Qualität (für Markt und medizinische Abteilung) */
  staffMember(role: StaffRole, clubId: string | null, quality: number, untilSeason: number): Staff {
    const nat = this.rng.chance(0.15) ? this.rng.weighted(IMPORT_ORIGINS.map((o) => o[0]), IMPORT_ORIGINS.map((o) => o[1])) : 'DE';
    const [firstName, lastName] = this.personName(nat);
    const q = quality + this.rng.normal(0, 10);
    const medicalRole = role === 'doctor' || role === 'physio' || role === 'athleticsCoach';
    const rt = (main: boolean) => r200(main ? q + this.rng.normal(0, 8) : 30 + this.rng.normal(0, 10));
    const traits: Trait[] = !medicalRole && this.rng.chance(0.5) ? [{ id: this.rng.pick(STAFF_TRAITS), strength: Math.round(this.rng.float(55, 95)) }] : [];
    const coach = role === 'headCoach' || role === 'assistantCoach';
    const ratings = {
      tactics: rt(coach), motivation: rt(coach || role === 'athleticsCoach' || role === 'psychologist'), discipline: rt(coach || role === 'equipmentManager'),
      development: rt(coach || role === 'goalieCoach' || role === 'youthCoach' || role === 'athleticsCoach'),
      scouting: rt(role === 'scout' || role === 'sportsDirector'), medical: rt(medicalRole), business: rt(role === 'manager' || role === 'sponsorManager'),
    };
    const id = this.id('s');
    const age = this.rng.int(30, 60);
    const made: Staff = {
      id,
      firstName,
      lastName,
      birthDate: this.birthDate(age),
      nationalities: [nat],
      role,
      ratings,
      psyche: rollPsyche(`${this.opts.seed}:${id}`, age),
      traits,
      region: role === 'scout' ? this.rng.pick(['DE', 'Skandinavien', 'Nordamerika', 'Osteuropa']) : undefined,
      contract: clubId ? makeContract({ clubId, salary: staffSalary(role, q), untilSeason, role: 'regular' }) : null,
    };
    return { ...made, traits: initialTraits(made.psyche, age, { kind: 'staff', role }, made.traits) };
  }

  private generateStaff(clubId: string, base: number): Staff[] {
    const roles: StaffRole[] = ['headCoach', 'assistantCoach', 'scout'];
    return roles.map((role) => {
      const nat = this.rng.chance(role === 'headCoach' ? 0.45 : 0.2) ? this.rng.weighted(IMPORT_ORIGINS.map((o) => o[0]), IMPORT_ORIGINS.map((o) => o[1])) : 'DE';
      const [firstName, lastName] = this.personName(nat);
      const q = base + this.rng.normal(0, 12);
      const rt = () => r200(q + this.rng.normal(0, 15));
      const traits: Trait[] = this.rng.chance(0.7)
        ? [{ id: this.rng.pick(STAFF_TRAITS), strength: Math.round(this.rng.float(55, 95)) }]
        : [];
      const id = this.id('s');
      const age = this.rng.int(34, 62);
      const made: Staff = {
        id,
        firstName,
        lastName,
        birthDate: this.birthDate(age),
        nationalities: [nat],
        role,
        ratings: { tactics: rt(), motivation: rt(), discipline: rt(), development: rt(), scouting: rt(), medical: 60, business: 60 },
        psyche: rollPsyche(`${this.opts.seed}:${id}`, age),
        traits,
        region: role === 'scout' ? this.rng.pick(['DE', 'Skandinavien', 'Nordamerika', 'Osteuropa']) : undefined,
        contract: makeContract({ clubId, salary: Math.round((role === 'headCoach' ? 110_000 : 60_000) * this.rng.float(0.8, 1.3) / 1000) * 1000, untilSeason: this.season + this.rng.int(0, 2), role: 'regular' }),
      };
      return { ...made, traits: initialTraits(made.psyche, age, { kind: 'staff', role }, made.traits) };
    });
  }
}

/** Einzelnes Staff-Mitglied (Staff-Markt, medizinische Abteilung); `q` = Qualität intern (≈ 40–170) */
export function makeStaffMember(gen: WorldGenerator, role: StaffRole, clubId: string | null, q: number, untilSeason: number): Staff {
  return gen.staffMember(role, clubId, q, untilSeason);
}

export function generateWorld(seed: number, opts: Omit<GenerateOptions, 'seed'> = {}): World {
  // Etat der ersten Saison neu planen, wenn Staff (Sponsorenmanager) und Sponsorenverträge stehen – sonst plant der Vorstand
  // mit leeren Flächen und ohne Sponsorenarbeit, und die erste Saison endet deutlich im Plus
  // W-12 (01.12.2026): zweimal anpassen – die Neuplanung nach dem ersten Durchgang senkt den Rahmen um 6–13 %
  const once = fitClubsToMoney(beginSeasonFinances(initSalaryPrices(ensureSponsors(ensureAcademy(ensureStaff(new WorldGenerator({ seed, ...opts }).generate()))))));
  // K-22: Jede Planung braucht Startpreise, nach dem Anpassen der Gehälter neu (Kaderplan, Bedarf des Mäzens)
  // P-08: Gehaltsmarkt – Startpreise je Segment aus der Tabelle, Auslandspreis der Ausländer
  // P-12 a8: Bindung und Zugehörigkeit zum Start (nur mit P-12)
  const world = initBonds(startClauses(initSalaryPrices(ensureJerseyNumbers(startYoungTarget(fitClubsToMoney(initSalaryPrices(once)))))));
  return setNiveau(world);
}

/**
 * K-18 6b: Zielbestand junger Deutscher (4a) in der Startwelt – Liga 1 und 2 beginnen mit `YOUNG.TARGET_YOUNG` jungen deutschen
 * Feldspielern je Verein (Liga 2: davon `TARGET_U21` U21). Wo sie fehlen, werden die schwächsten älteren deutschen Feldspieler des
 * Kaders verjüngt (nur Geburtsjahr und etwas Potenzial) – Verträge und Gehälter bleiben, es wird kein Geld verschoben. Danach die
 * Startaufstellung nach der gemeinsamen Prüfung neu. Ohne Zufall aus dem Generator (fest je Spieler).
 */
function startYoungTarget(world: World): World {
  const season = world.season;
  const birth = new Map<string, { year: number; pot: number }>();
  const touched = new Set<string>();
  for (const club of world.clubs) {
    const rule = club.matchplan ? rulesOf(world, club.id).young : undefined;
    if (!rule) continue;
    const level = levelOfClub(world, club.id), nation = homeNation(world, club.id);
    const roster = contractSquadOf(world, club.id);
    let need = youngNeed(roster, rule, level, season, nation);
    // Kandidaten: deutsche Feldspieler ohne Klasse, die schwächsten zuerst
    const pool = roster.filter((p) => p.position !== 'G' && p.nationalities.includes(nation) && !youngClass(p, season, nation)).sort((a, b) => overall(a) - overall(b) || (a.id < b.id ? -1 : 1));
    for (const p of pool) {
      if (need.open <= 0) break;
      const u21 = need.openU21 > 0;
      const span = u21 ? YOUNG.AGE_U21 - 18 : YOUNG.AGE_U23 - YOUNG.AGE_U21 - 1;
      const age = (u21 ? 18 : YOUNG.AGE_U21 + 1) + Math.floor(hash01(`k18:start:${p.id}`) * (span + 1));
      const young = { ...p, birthDate: `${season - age}${p.birthDate.slice(4)}` };
      birth.set(p.id, { year: season - age, pot: Math.max(p.hidden.potential, Math.round(overall(p) + 6 + hash01(`k18:pot:${p.id}`) * 14)) });
      need = afterSigning(young, need, season, nation);
      touched.add(club.id);
    }
  }
  if (!birth.size) return world;
  let w: World = { ...world, players: world.players.map((p) => { const b = birth.get(p.id); return b ? { ...p, birthDate: `${b.year}${p.birthDate.slice(4)}`, hidden: { ...p.hidden, potential: b.pot } } : p; }) };
  w = { ...w, clubs: w.clubs.map((c) => {
    if (!touched.has(c.id) || !c.matchplan) return c;
    const roster = contractSquadOf(w, c.id);
    try { return { ...c, matchplan: autoMatchplan(roster, { ...lineupOptions(w, c.id, roster), tactics: c.matchplan.tactics, keep: { specialTeams: c.matchplan.specialTeams, matchups: c.matchplan.matchups, rules: c.matchplan.rules, captain: c.matchplan.captain } }) }; } catch { return c; }
  }) };
  return w;
}

/**
 * P-09 F2 (Bauvermerk 25): In der Startwelt haben die Verträge noch keine Klauseln aus der Kaderplanung. Die schwächsten Vereine jeder Liga
 * geben ihren teuersten Spielern eine Abstiegsklausel – wie es ein Verein im Abstiegskampf beim Abschluss getan hätte (auch Liga 3,
 * vorsorglich für eine spätere Liga 4).
 */
function startClauses(world: World): World {
  
  const ranked = strengthRanking(world);
  const chosen = new Set<string>();
  for (const league of world.leagues) {
    const ids = ranked.filter((id) => world.clubs.find((c) => c.id === id)?.leagueId === league.id);
    for (const id of ids.slice(-CONFIG.FINE.START_CLAUSE_CLUBS)) {
      contractSquadOf(world, id).filter((p) => p.contract).sort((a, b) => b.contract!.salary - a.contract!.salary).slice(0, CONFIG.FINE.START_CLAUSE_PLAYERS).forEach((p) => chosen.add(p.id));
    }
  }
  if (!chosen.size) return world;
  return { ...world, players: world.players.map((p) => (chosen.has(p.id) && p.contract ? { ...p, contract: { ...p.contract, clauses: { ...p.contract.clauses, relegation: true } } } : p)) };
}

/**
 * Vereine nach Geld aufstellen (Entscheidung Matthias 30.11.2026: kleine Standorte haben von Anfang an schwächere Spieler):
 * Staff-Qualität nach Etat (Gehalt nach Können), dann wird die Kaderstärke je Verein so verschoben, dass der Kader
 * (Gehälter nach Stärke) SALARY.FIT_SHARE des Gehaltsrahmens nach Abzug des Staffs kostet; schwächer nur, solange das Gehälter spart.
 * Danach Etat und Ziele neu planen.
 * `only`: nur diese Vereine (neue Vereine aus der Regionalliga).
 */
export function fitClubsToMoney(world: World, only?: Set<string>, share: number = SALARY.FIT_SHARE): World {
  const pays = world.leagues.filter((l) => l.playable).map((l) => l.payFactor ?? 1);
  const shiftOf = new Map<string, number>();
  let staff = world.staff;
  for (const c of world.clubs) {
    if (!c.matchplan || !c.finances.salaryBudget || (only && !only.has(c.id))) continue;
    // Staff: Qualität, die sich der Verein leisten kann; Gehalt nach Können
    const q = staffQualityFor(c);
    staff = staff.map((s) => {
      if (!contractedTo(s, c.id)) return s;
      const main = ROLE_MAIN[s.role];
      const target = q + (hash01(`${s.id}:qual`) * 2 - 1) * STAFF_QUALITY.SPREAD;
      const d = target - s.ratings[main];
      const ratings = Object.fromEntries(Object.entries(s.ratings).map(([k, v]) => [k, k === main || (s.role === 'headCoach' || s.role === 'assistantCoach') ? clamp(Math.round(v + d), 1, 200) : v])) as Staff['ratings'];
      const x = { ...s, ratings };
      return { ...x, contract: { ...s.contract, salary: askingSalary(x) } };
    });
    const staffCost = staff.filter((s) => contractedTo(s, c.id)).reduce((t, s) => t + s.contract!.salary, 0);
    const target = Math.max(0, (c.finances.salaryBudget - staffCost) * share);
    const roster = contractSquadOf(world, c.id);
    // Nebenleistungen zählen zum Gehaltsrahmen (W-12, 01.12.2026)
    const perks = roster.reduce((t, p) => t + (p.contract ? perkCost(p.contract.perks) : 0), 0);
    const cost = (d: number) => perks + roster.reduce((t, p) => { const x = shiftPlayer(p, d); return t + salaryOn(world.date, x, strengthPayFactor(pays, x)); }, 0);
    let lo = -30, hi = 40;
    // Schwächer machen nur, solange es Geld spart: Tragen die festen Kosten (Nebenleistungen, Mindestgehälter) den Rahmen nicht,
    // gilt als Ziel der Punkt, ab dem die Gehälter nicht mehr sinken – sonst landete die Suche je Durchgang am Anschlag (B-25)
    const goal = Math.max(target, cost(lo));
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (cost(mid) > goal) hi = mid; else lo = mid; }
    shiftOf.set(c.id, Math.round(lo));
  }
  const players = world.players.map((p) => {
    const d = p.contract ? shiftOf.get(p.contract.clubId) : undefined;
    if (d === undefined || !p.contract) return p;
    const x = shiftPlayer(p, d);
    const salary = Math.round((salaryOn(world.date, x, strengthPayFactor(pays, x)) * (1 + (hash01(`${p.id}:startgehalt`) * 2 - 1) * SALARY.START_SPREAD)) / 500) * 500;
    return { ...x, dev: { ...x.dev, ref: {} }, contract: { ...p.contract, salary } };
  });
  const planned = beginSeasonFinances(seedDevRef({ ...world, players, staff }));
  // P-08: nur die angepassten Vereine neu planen – die übrigen behalten ihre Planung (sonst ginge mit dem schon geleerten Monatsbuch
  // der Überschuss der Vorjahre verloren, und der Etat aller Vereine fiele auf die bloßen Einnahmen zurück)
  if (!only) return planned;
  const before = new Map(world.clubs.map((c) => [c.id, c]));
  return { ...planned, clubs: planned.clubs.map((c) => (only.has(c.id) ? c : before.get(c.id) ?? c)) };
}

/** Alle Spielerwerte um `d` verschieben (Kaderstärke nach Geld), Potenzial mit */
function shiftPlayer(p: Player, d: number): Player {
  if (!d) return p;
  const sh = <T extends Record<string, number>>(o: T): T => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, clamp(Math.round(v + d), 1, 200)])) as T;
  return { ...p, skater: sh(p.skater), goalie: p.goalie ? sh(p.goalie) : p.goalie, hidden: { ...p.hidden, potential: clamp(Math.round(p.hidden.potential + d), 1, 200) } };
}

export const MEDICAL_ROLES: StaffRole[] = ['doctor', 'physio', 'athleticsCoach'];
/** Rollen, die es auf dem Staff-Markt gibt */
export const MARKET_ROLES: StaffRole[] = ['headCoach', 'assistantCoach', 'goalieCoach', 'youthCoach', 'scout', 'doctor', 'physio', 'athleticsCoach', 'manager', 'sponsorManager', 'equipmentManager', 'sportsDirector'];

/**
 * Medizinische Abteilung und Staff-Markt sicherstellen:
 * Jeder Verein bekommt (falls nötig) Arzt, Physiotherapeut und Athletiktrainer passend zu seinem Etat,
 * auf dem Markt stehen je Rolle einige vereinslose Kandidaten. Eigener Zufall, damit die übrige Welt unverändert bleibt.
 */
export function ensureStaff(world: World, extras = true, before: Staff[] = []): World {
  const has = (clubId: string, role: StaffRole) => world.staff.some((x) => contractedTo(x, clubId) && x.role === role);
  // Menschlicher Verein: nur auffüllen, wenn die Abteilung ganz fehlt (alte Spielstände) – bewusst freie Stellen bleiben frei
  const missingClubs = world.clubs.filter((c) => (c.controller.type === 'human' ? MEDICAL_ROLES.every((r) => !has(c.id, r)) : MEDICAL_ROLES.some((r) => !has(c.id, r))));
  // Strategie „Personal auf dem Minimum“ (Simulationsumgebung): keine Zusatzstellen
  // P-08: auch bei knapper Kasse keine Zusatzstellen (aiMoneyTight) – nicht beim Weltaufbau, da steht der Rahmen noch nicht
  // `extras` = false beim Laden: Zusatzstellen besetzt ein Verein nur im Sommer, sonst käme gestrichenes Personal zurück (L69)
  const lean = (c: World['clubs'][number]) => !extras || policyOf(c).staff === 'min' || (c.finances.history.length > 0 && aiMoneyTight(world, c));
  // Zusatzstellen (Sponsorenmanager, Geschäftsführer, Zeugwart, Sportdirektor, Psychologe): dieselbe Liste, mit der der Finanzplan rechnet (L69)
  // Kernrollen, deren zu teurer Vertrag zum Saisonwechsel nicht verlängert wurde (`before` = Staff davor): neu besetzt, passend zum Personalbudget des Plans (K-22 L81)
  const held = new Set(before.flatMap((s) => (s.contract ? [`${s.contract.clubId}:${s.role}`] : [])));
  const fitRoles = world.clubs.flatMap((c) => (extras && c.controller.type === 'ai' && c.plan?.season === world.season && c.plan.staffFit ? FIT_ROLES.filter((role) => held.has(`${c.id}:${role}`) && !has(c.id, role)).map((role) => ({ c, role, q: staffQualityAt(c.plan!.staffFit!) })) : []));
  const refit = new Set(fitRoles.map((x) => `${x.c.id}:${x.role}`));
  const extraRoles = world.clubs.flatMap((c) => (lean(c) ? [] : wantedStaff(world, c.id).map((role) => ({ c, role }))));
  const roles = p12On() ? [...MARKET_ROLES, 'psychologist' as StaffRole] : MARKET_ROLES;
  const free = (role: StaffRole) => world.staff.filter((x) => !x.contract && x.role === role).length;
  const poolMissing = roles.some((r) => free(r) < STAFF_POOL.PER_ROLE) || free('headCoach') < STAFF_POOL.HEAD_COACHES;
  if (!missingClubs.length && !poolMissing && !extraRoles.length && !fitRoles.length) return world;
  const gen = new WorldGenerator({ seed: world.seed + world.staff.length * 31 + world.season, season: world.season, idPrefix: `x${world.season}${world.staff.length.toString(36)}-`, takenNames: namesInUse(world) });
  const added: Staff[] = [];
  // Zu teure Kernrollen besetzt der Verein zuerst vom Markt: der Beste, der ins Personalbudget passt und nicht klar schwächer ist (O-93)
  const hired = new Map<string, Staff>();
  // Qualität nach Gehaltsrahmen (was sich der Verein leisten kann, P-06), Gehalt nach Können (staffMember)
  for (const c of missingClubs) {
    const q = staffQualityFor(c);
    for (const r of MEDICAL_ROLES) if (!has(c.id, r) && !refit.has(`${c.id}:${r}`)) added.push(gen.staffMember(r, c.id, q, world.season + 1));
  }
  for (const x of fitRoles) {
    const from = staffSalary(x.role, x.q - STAFF_QUALITY.SPREAD), to = staffSalary(x.role, x.q);
    const s = world.staff.filter((y) => !y.contract && y.role === x.role && !hired.has(y.id) && askingSalary(y) >= from && askingSalary(y) <= to).sort((a, b) => askingSalary(b) - askingSalary(a) || (a.id < b.id ? -1 : 1))[0];
    if (s) hired.set(s.id, { ...s, contract: makeContract({ clubId: x.c.id, salary: askingSalary(s), untilSeason: world.season + 1, role: 'regular' }) });
    else added.push(gen.staffMember(x.role, x.c.id, x.q, world.season + 1));
  }
  for (const role of EXTRA_ROLES) for (const x of extraRoles) if (x.role === role) added.push(gen.staffMember(role, x.c.id, staffQualityFor(x.c), world.season + 1));
  for (const r of roles) {
    const n = STAFF_POOL.PER_ROLE - free(r);
    for (let i = 0; i < n; i++) added.push(gen.staffMember(r, null, STAFF_POOL.BASE + i * STAFF_POOL.STEP, world.season));
  }
  // E3.55: weitere freie Cheftrainer, gleichmäßig über alle Klassen; zuletzt, damit der übrige Staff gleich bleibt
  const more = STAFF_POOL.HEAD_COACHES - Math.max(free('headCoach'), STAFF_POOL.PER_ROLE), [lo, hi] = STAFF_POOL.HEAD_RANGE;
  for (let i = 0; i < more; i++) added.push(gen.staffMember('headCoach', null, lo + ((hi - lo) * (i + 0.5)) / more, world.season));
  // Ein neuer Cheftrainer beginnt seine Amtszeit (wie bei `hireStaff`)
  const coached = new Set(fitRoles.filter((x) => x.role === 'headCoach').map((x) => x.c.id));
  const clubs = !coached.size ? world.clubs : world.clubs.map((c) => (coached.has(c.id) ? { ...c, events: { ...c.events, coaching: { ...c.events.coaching, since: world.date } } } : c));
  return { ...world, clubs, staff: [...world.staff.map((s) => hired.get(s.id) ?? s), ...added] };
}

/**
 * Ältere Spielstände (eine Liga): fehlende Ligen des Ligensystems samt Vereinen und Spielern ergänzen.
 * Die neuen Ligen spielen ab der nächsten Saison (der laufende Wettbewerb bleibt unverändert).
 */
export function ensureLeagueSystem(world: World): World {
  if (world.leagues.length > 1 || world.leagues[0]?.id !== LEAGUE_2.id) return world;
  const gen = new WorldGenerator({ seed: world.seed + 2222, season: world.season, idPrefix: 'L-', takenNames: namesInUse(world) });
  const players: Player[] = [], staff: Staff[] = [], managers: Manager[] = [];
  const taken = new Set(world.clubs.map((c) => c.shortName));
  const clubs = [
    ...CLUBS_L1.map((tpl) => ({ tpl, league: LEAGUE_1 })),
    ...CLUBS_L3N.map((tpl) => ({ tpl, league: LEAGUE_3N })),
    ...CLUBS_L3S.map((tpl) => ({ tpl, league: LEAGUE_3S })),
  ].filter((x) => !taken.has(x.tpl.shortName)).map(({ tpl, league }) => gen.makeClub(tpl, league, tpl.region, players, staff, managers));
  const fa = gen.freeAgents(90);
  const leagues = [...structuredClone(ALL_LEAGUES).filter((l) => l.id !== LEAGUE_2.id), ...world.leagues];
  return ensureStadium({ ...world, leagues, clubs: [...world.clubs, ...clubs], players: [...world.players, ...players, ...fa], staff: [...world.staff, ...staff], managers: [...world.managers, ...managers] });
}
