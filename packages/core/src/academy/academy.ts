/**
 * Jugendarbeit (S-01): Akademie eines Vereins – drei Größen (Zulauf, Talent, Entwicklung), Ruf, Kosten, Bauten,
 * Hochziehen. Blattdatei (nur Konfiguration, Kalender, Bewertungen, Standort): wird von Entwicklung, Wirtschaft,
 * Spieltag und Oberfläche genutzt. Spieler erzeugt `data/academy.ts`; Nachwuchsligen `youthLeague.ts`.
 * Konzept: Projekt `jugendarbeit.md`, Stellschrauben `config/youth.ts`.
 */
import { academyRates, buildRates, revenueOf } from '../base/index.ts';
import type { BasisTeam, LeagueTeam, Club, ClubAcademy, EquipmentLevel, Housing, Player, Staff, TeamStrength, World, YouthBreadth, YouthFocus, YouthTeam } from '@ehm/schema';
import { Rng } from '../base/index.ts';
import { AcademyBuildSchema, EquipmentLevelSchema, HousingSchema, YouthBreadthSchema, YouthFocusSchema } from '@ehm/schema';
import { INPUT_MSG, type Refused, isNum, isOneOf, refuseInput } from '../base/index.ts';
import { ACADEMY as A, BASIS, YOUTH_FOCUS as FOCUS } from '../config/youth.ts';
import { COSTS } from '../config/economy.ts';
import { addDays, daysBetween } from '../base/index.ts';
import { toDisplay, ageOn, overall } from '../base/index.ts';
import { updateClub, updatePlayer, clubOf, contractedTo } from '../base/index.ts';
import { addNews, contractSquadOf, group, isHuman, myNews } from '../base/index.ts';
import { ROSTER_MIN, STAFF_QUALITY } from '../config/market.ts';
import { VENUE } from '../config/venue.ts';
import { book } from '../base/index.ts';
import { monthKey } from '../base/index.ts';
import { cityClassOf } from '../business/index.ts';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const HOUSING = HousingSchema.options;
export const HOUSING_LABEL: Record<Housing, string> = { none: 'kein Wohnraum', families: 'Gastfamilien', smallBoarding: 'kleines Internat', largeBoarding: 'großes Internat' };
export const EQUIPMENT_LABEL: Record<EquipmentLevel, string> = { basic: 'einfach', good: 'gut', top: 'top' };
export const CENTER_LABEL = ['kein Leistungszentrum', 'Leistungszentrum Stufe 1', 'Leistungszentrum Stufe 2', 'Leistungszentrum Stufe 3'];
export const RINK_LABEL: Record<number, string> = { 1: 'nur Haupthalle', 2: 'zweite Eisfläche', 3: 'dritte Eisfläche' };
export const TEAM_LABEL: Record<LeagueTeam, string> = { u9: 'U9', u11: 'U11', u13: 'U13', u15: 'U15', u17: 'U17', u20: 'U20' };

/** Jugendalter in einer Saison (Jahrgangsprinzip): Saison-Startjahr minus Geburtsjahr */
export const youthAge = (p: Pick<Player, 'birthDate'>, season: number) => season - Number(p.birthDate.slice(0, 4));

/** Jugendspieler eines Vereins (Manager-Vereine), optional nur ein Team */
export const youthPlayers = (world: World, clubId: string, team?: YouthTeam | 'cand'): Player[] =>
  world.players.filter((p) => p.youth && p.youthClub === clubId && (!team || p.youth.team === team));

/** Nachwuchstrainer nach Stärke (Entwicklung): [U20, U17, Basis] */
export function youthCoaches(world: World, clubId: string): (Staff | null)[] {
  const list = world.staff.filter((s) => contractedTo(s, clubId) && s.role === 'youthCoach').sort((a, b) => b.ratings.development - a.ratings.development);
  return [list[0] ?? null, list[1] ?? null, list[2] ?? null];
}
export const coachOf = (world: World, clubId: string, team: YouthTeam | 'basis') => youthCoaches(world, clubId)[team === 'u20' ? 0 : team === 'u17' ? 1 : 2];

/** Jugendscouts: Scouts mit Einsatzgebiet „Jugend“ */
export const youthScouts = (world: World, clubId: string): Staff[] =>
  world.staff.filter((s) => contractedTo(s, clubId) && s.role === 'scout' && s.region === 'Jugend').sort((a, b) => b.ratings.scouting - a.ratings.scouting);

// ── Zulauf ─────────────────────────────────────────────────────────────────

/** Kinder je Geburtsjahrgang im Pool (Basis-Teams × Füllgrad × Ruf + Spieler von außerhalb) */
export function poolPerYear(club: Club): number {
  const ac = club.academy;
  const fill = A.FILL[cityClassOf(club)] * (A.REP_FILL_BASE + (ac.reputation / 20) * A.REP_FILL_SPAN);
  let n = 0;
  for (let k = 0; k < ac.rinks; k++) n += A.PER_TEAM_YEAR * fill * (A.TEAM_FILL[k] ?? 0.5);
  return (n + A.HOUSING_EXTRA[ac.housing]) * FOCUS.BREADTH[ac.breadth].pool;
}

/** Zulauf-Index 1–20 aus der Poolgröße (≈ 7 → 3, ≈ 35 → 20) */
export const inflowIndex = (club: Club) => clamp(1 + ((poolPerYear(club) - 4) / 31) * 19, 1, 20);

// ── Talent ─────────────────────────────────────────────────────────────────

export function talentIndex(world: World, club: Club): number {
  const scouts = youthScouts(world, club.id);
  const ai = !isHuman(club);
  const best = ai ? virtualStaff(world, club) : scouts[0] ? toDisplay(scouts[0].ratings.scouting) : 0;
  const extra = ai ? 0 : Math.max(0, scouts.length - 1) * A.SCOUT_EXTRA;
  return clamp(A.TALENT_BASE + best * A.SCOUT_WEIGHT + extra + club.academy.reputation * A.REP_WEIGHT + A.TALENT_HOUSING[club.academy.housing], 1, 20);
}

/** Chance auf ein Ausnahmetalent je Kandidat */
export const exceptionalChance = (talent: number) => A.EXCEPT_MIN + ((talent - 1) / 19) * (A.EXCEPT_MAX - A.EXCEPT_MIN);

// ── Entwicklung ────────────────────────────────────────────────────────────

/**
 * KI-Vereine führen keine einzelnen Nachwuchstrainer und Jugendscouts (kein Mehraufwand im Staff-Gehalt):
 * stattdessen ein gedachter Trainer/Scout. P-06 (Matthias 07.12.2026, Variante b): seine Qualität folgt dem, was der Verein
 * tatsächlich für die Akademie ausgibt (A.VIRTUAL_REF € ≈ Grundqualität, je Verdopplung wie beim Staff), nicht mehr dem Etat.
 */
export const virtualStaff = (world: World, club: Club) =>
  clamp((STAFF_QUALITY.BASE + STAFF_QUALITY.PER_DOUBLING * Math.log2(Math.max(0.3, academyCost(club, world.season).total / A.VIRTUAL_REF))) / 10, 4, 15);

/** Faktor Nachwuchstrainer eines Teams */
export function coachFactor(world: World, clubId: string, team: YouthTeam | 'basis'): number {
  const club = clubOf(world, clubId);
  if (club && !isHuman(club)) return A.COACH_BASE + (virtualStaff(world, club) / 20) * A.COACH_SPAN;
  const c = coachOf(world, clubId, team);
  return c ? A.COACH_BASE + (toDisplay(c.ratings.development) / 20) * A.COACH_SPAN : A.COACH_NONE;
}

/** Bedarf an Übungsleitern: alle Basis-Teams plus U17 und U20 */
export const helpersNeeded = (club: Club) => club.academy.rinks * A.BASIS_AGE_GROUPS + 2;
/** Abdeckung mit Übungsleitern (0 … 1, darüber Überdeckung) */
export const helperCoverage = (club: Club) => club.academy.helpers / Math.max(1, helpersNeeded(club));
/** Faktor der Übungsleiter auf die Entwicklung: Unterbesetzung bis HELPER_MIN, Überbesetzung kleiner Bonus */
export function helperFactor(club: Club): number {
  const cov = helperCoverage(club);
  if (cov < 1) return A.HELPER_MIN + (1 - A.HELPER_MIN) * cov;
  return 1 + Math.min(A.HELPER_BONUS_MAX, (club.academy.helpers - helpersNeeded(club)) * A.HELPER_BONUS);
}

/** Entwicklungsfaktor eines Teams (Trainer, Übungsleiter, Leistungszentrum, Ausrüstung, Nachwuchsliga, Eiszeit) */
export function teamDevFactor(world: World, club: Club, team: YouthTeam | 'basis'): number {
  const ac = club.academy;
  const tier = team === 'basis' ? 2 : ac.tiers[team];
  return coachFactor(world, club.id, team) * helperFactor(club) * A.CENTER_DEV[ac.center] * A.EQUIPMENT_DEV[ac.equipment] * (A.TIER_DEV[tier] ?? 1) * (A.RINK_DEV[ac.rinks] ?? 1);
}

/** Abbruch-Wahrscheinlichkeit je Jahr für einen Jugendspieler */
export function dropoutChance(world: World, club: Club, p: Player): number {
  const ac = club.academy;
  const cov = Math.min(1, helperCoverage(club));
  const team = p.youth?.team === 'u20' ? 'u20' : 'u17';
  return A.DROPOUT * A.DROPOUT_HOUSING[ac.housing] * (A.HELPER_DROPOUT - (A.HELPER_DROPOUT - 1) * cov)
    * (p.hidden.potential < A.DROPOUT_LOW_POT ? A.DROPOUT_LOW_POT_FACTOR : 1) * (!isHuman(club) || coachOf(world, club.id, team) ? 1 : A.DROPOUT_NO_COACH);
}

export function setHelpers(world: World, clubId: string, helpers: number): World;
export function setHelpers(world: World, clubId: string, helpers: number): World | Refused {
  if (!isNum(helpers)) return refuseInput(world, INPUT_MSG.number);
  return updateClub(world, clubId, (c) => ({ ...c, academy: { ...c.academy, helpers: Math.max(0, Math.min(20, Math.round(helpers))) } }));
}

/** Entwicklungs-Index 1–20 (Faktor ≈ 0,7 → 1, ≈ 1,4 → 20; Mittel aus U17 und U20) */
export function devIndex(world: World, club: Club): number {
  const f = (teamDevFactor(world, club, 'u17') + teamDevFactor(world, club, 'u20')) / 2;
  return clamp(1 + ((f - 0.7) / 0.7) * 19, 1, 20);
}

export interface AcademyIndices { inflow: number; talent: number; dev: number; reputation: number }
export function academyIndices(world: World, club: Club): AcademyIndices {
  return { inflow: inflowIndex(club), talent: talentIndex(world, club), dev: devIndex(world, club), reputation: club.academy.reputation };
}

/** Bewertung eines Index für die Anzeige */
export const indexLabel = (v: number) => (v >= 16 ? 'sehr gut' : v >= 12 ? 'gut' : v >= 8 ? 'mittel' : v >= 5 ? 'schwach' : 'sehr schwach');

/** Ruf: läuft dem Schnitt der drei Indizes nach (einmal je Saison, im Sommer) */
export function updateReputation(world: World): World {
  return {
    ...world,
    clubs: world.clubs.map((c) => {
      if (!c.matchplan) return c;
      const i = academyIndices(world, c);
      const target = (i.inflow + i.talent + i.dev) / 3;
      return { ...c, academy: { ...c.academy, reputation: clamp(c.academy.reputation + (target - c.academy.reputation) * A.REP_RATE, 1, 20) } };
    }),
  };
}

/** Entwicklungsfaktoren eines Jugendspielers (ersetzt Spielzeit und Trainer der Profis in devFactors) */
export function youthDevFactors(world: World, p: Player): { playtime: number; coach: number } | null {
  if (!p.youth || !p.youthClub || p.youth.team === 'cand' || p.contract) return null;
  const club = clubOf(world, p.youthClub);
  if (!club) return null;
  const team = p.youth.team;
  const mates = youthPlayers(world, club.id, team).filter((x) => x.position === p.position || (x.position !== 'G' && p.position !== 'G'));
  const rank = mates.filter((x) => x.id !== p.id && rate(x) > rate(p)).length;
  const starters = p.position === 'G' ? A.PLAYTIME_STARTERS_G : A.PLAYTIME_STARTERS;
  const playtime = A.PLAYTIME[rank < starters ? 0 : rank < starters + A.PLAYTIME_ROTATION ? 1 : 2];
  return { playtime, coach: teamDevFactor(world, club, team) };
}
const rate = (p: Player) => overall(p);

// ── Kosten ─────────────────────────────────────────────────────────────────

export interface AcademyCost { basis: number; teams: number; helpers: number; rinks: number; housing: number; center: number; equipment: number; loans: number; dormant: number; total: number }

/** Jugendkosten je Saison (ohne Gehälter der Nachwuchstrainer und Jugendscouts – die laufen über den Staff) */
export function academyCost(club: Club, season: number): AcademyCost {
  const ac = club.academy;
  const basis = ac.rinks * A.BASIS_AGE_GROUPS * A.BASIS_TEAM_COST;
  const teams = (A.TEAM_COST[ac.tiers.u17] ?? 0) + (A.TEAM_COST[ac.tiers.u20] ?? 0);
  const rinks = (ac.rinks - 1) * A.RINK_UPKEEP;
  const housing = A.HOUSING_COST[ac.housing];
  const center = A.CENTER_COST[ac.center] ?? 0;
  const equipment = A.EQUIPMENT_COST[ac.equipment];
  const loans = academyRates(club, season);
  const helpers = ac.helpers * A.HELPER_COST;
  // P-09 E21: stillgelegte Stufen kosten MOTHBALL.UPKEEP ihres Betriebs (Eisflächen nur der Unterhalt, ohne Basis-Teams)
  const d = ac.dormant, hBase = Math.max(HOUSING.indexOf(ac.housing), 1);
  const dormant = d ? Math.round(VENUE.MOTHBALL.UPKEEP * (d.rinks * A.RINK_UPKEEP
    + (d.center ? (A.CENTER_COST[ac.center + d.center] ?? 0) - (A.CENTER_COST[ac.center] ?? 0) : 0)
    + (d.housing ? A.HOUSING_COST[HOUSING[hBase + d.housing]] - A.HOUSING_COST[HOUSING[hBase]] : 0))) : 0;
  return { basis, teams, helpers, rinks, housing, center, equipment, loans, dormant, total: basis + teams + helpers + rinks + housing + center + equipment + loans + dormant };
}

/** Kostenziel der Jugend (Anteil am Umsatz der Vorsaison × Vereinstyp, P-06) – Maßstab für die KI und die Startausstattung */
export const youthTarget = (club: Club) => revenueOf(club) * COSTS.YOUTH_SHARE * COSTS.YOUTH_PROFILE[club.profile];

/**
 * Mindestbetrag der Jugendarbeit (P-06, Matthias 07.12.2026): YOUTH_MIN × Kostenziel. Wer im Sommer weniger für die Akademie
 * ausgibt (bei der KI: Konto im Minus), bekommt in diesem Jahr keine neuen Talente.
 */
export const youthMinimum = (club: Club) => youthTarget(club) * COSTS.YOUTH_MIN;
export const youthBelowMinimum = (club: Club, season: number) => academyCost(club, season).total < youthMinimum(club);

// ── Bauten ─────────────────────────────────────────────────────────────────

export type BuildKind = 'rink' | 'housing' | 'center';

/** Jährliche Rate für eine Bausumme (Annuität) */
export const loanPerYear = (amount: number) => (amount <= 0 ? 0 : Math.round((amount * A.LOAN_RATE) / (1 - Math.pow(1 + A.LOAN_RATE, -A.LOAN_YEARS))));

/** Nächste Ausbaustufe (null = schon ganz oben oder Bau läuft) mit Bausumme */
export function nextBuild(club: Club, kind: BuildKind): { to: number; cost: number; label: string } | null {
  const ac = club.academy;
  if (ac.builds.some((b) => b.kind === kind)) return null;
  // P-09 E21: erst die stillgelegten Stufen wieder öffnen
  if (academyDormant(ac, kind)) return null;
  if (kind === 'rink') return ac.rinks < 3 ? { to: ac.rinks + 1, cost: A.RINK_BUILD, label: RINK_LABEL[ac.rinks + 1] } : null;
  if (kind === 'center') return ac.center < 3 ? { to: ac.center + 1, cost: A.CENTER_BUILD[ac.center + 1], label: CENTER_LABEL[ac.center + 1] } : null;
  const cur = HOUSING.indexOf(ac.housing);
  if (cur >= 3) return null;
  const to = Math.max(2, cur + 1);
  const already = cur >= 2 ? A.HOUSING_BUILD[HOUSING[cur]] : 0;
  return { to, cost: A.HOUSING_BUILD[HOUSING[to]] - already, label: HOUSING_LABEL[HOUSING[to]] };
}

/** Fertigstellung: nächster 1. September, der mindestens BUILD_MIN_DAYS entfernt ist */
export function buildReady(date: string): string {
  let y = Number(date.slice(0, 4));
  let ready = `${y}-09-01`;
  while (daysBetween(date, ready) < A.BUILD_MIN_DAYS) ready = `${++y}-09-01`;
  return ready;
}

/**
 * Bau in Auftrag geben (Eingabe): Rate ab der Saison der Fertigstellung, LOAN_YEARS Jahre. Alle Raten von Halle und Akademie zusammen höchstens
 * `VENUE.LOAN_MAX_SHARE` vom Umsatz (T-14 W2); `licence` = Auflage der Liga, dafür gilt die Grenze nicht
 */
export function orderBuild(world: World, clubId: string, kind: BuildKind, licence = false): { world: World; error?: string } {
  if (!isOneOf(kind, AcademyBuildSchema.shape.kind.options)) return refuseInput(world);
  const club = clubOf(world, clubId);
  if (!club) return { world, error: 'Verein fehlt' };
  const next = nextBuild(club, kind);
  if (!next) return { world, error: 'Kein weiterer Ausbau möglich' };
  if (club.finances.frozen) return { world, error: 'Transfersperre – erst das Konto sanieren' };
  if (!licence && buildRates(club, world.season) + loanPerYear(next.cost) > revenueOf(club) * VENUE.LOAN_MAX_SHARE)
    return { world, error: `Der Vorstand lehnt ab: Kreditraten von Halle und Akademie über ${Math.round(VENUE.LOAN_MAX_SHARE * 100)} % des Umsatzes` };
  const ready = buildReady(world.date);
  const startSeason = Number(ready.slice(0, 4));
  return {
    world: updateClub(world, clubId, (c) => ({
      ...c,
      academy: {
        ...c.academy,
        builds: [...c.academy.builds, { kind, to: next.to, ready }],
        loans: [...c.academy.loans, { kind, perYear: loanPerYear(next.cost), untilSeason: startSeason + A.LOAN_YEARS - 1 }],
      },
    })),
  };
}

/** Fertige Bauten übernehmen (beim Spieltag/Sommerschritt) */
export function finishBuilds(world: World, date: string): World {
  if (!world.clubs.some((c) => c.academy.builds.some((b) => b.ready <= date))) return world;
  return {
    ...world,
    clubs: world.clubs.map((c) => afterBuilds(c, date)),
  };
}

/** Akademie eines Vereins, sobald alle Bauten bis `date` fertig sind; ohne Datum alle laufenden */
export function afterBuilds(c: Club, date = '9999-12-31'): Club {
  const done = c.academy.builds.filter((b) => b.ready <= date);
  if (!done.length) return c;
  let ac = { ...c.academy, builds: c.academy.builds.filter((b) => b.ready > date) };
  for (const b of done) {
    if (b.reopen) { ac = reopenNow(ac, b.kind, b.to); continue; }
    if (b.kind === 'rink') ac = { ...ac, rinks: Math.max(ac.rinks, b.to) };
    else if (b.kind === 'center') ac = { ...ac, center: Math.max(ac.center, b.to) };
    else ac = { ...ac, housing: HOUSING[Math.max(HOUSING.indexOf(ac.housing), b.to)] };
  }
  return { ...c, academy: ac };
}

/** Jugendkosten je Saison, sobald die bis `date` fertigen Bauten in Betrieb sind (Unterhalt, Teams; ohne Datum alle laufenden) (K-22 L54) */
export const academyCostBuilt = (club: Club, season: number, date?: string): number => academyCost(afterBuilds(club, date), season).total;

/** Wohnraum ohne Bau ändern (Gastfamilien an/aus; ein Internat kann man schließen, die Rate läuft weiter) */
export function setHousing(world: World, clubId: string, housing: Housing): World;
export function setHousing(world: World, clubId: string, housing: Housing): World | Refused {
  if (!isOneOf(housing, HousingSchema.options)) return refuseInput(world);
  return updateClub(world, clubId, (c) => {
    const cur = HOUSING.indexOf(c.academy.housing);
    const to = HOUSING.indexOf(housing);
    if (to > cur && to >= 2) return c; // Internat nur über Bau
    // P-09 E21: ein Internat schließen heißt stilllegen (bleibt gebaut, kleiner Erhalt, Wiedereröffnen mit Gebühr)
    if (cur >= 2 && to < cur) {
      if (c.academy.builds.some((b) => b.kind === 'housing')) return c;
      const steps = cur - Math.max(to, 1);
      const d = { ...NO_DORMANT, ...c.academy.dormant };
      return { ...c, academy: { ...c.academy, housing, dormant: { ...d, housing: d.housing + steps } } };
    }
    return { ...c, academy: { ...c.academy, housing } };
  });
}

// ── Stilllegen (P-09 E21) ──────────────────────────────────────────────────

const NO_DORMANT = { rinks: 0, center: 0, housing: 0 };
/** Stillgelegte Stufen eines Bereichs der Akademie */
export const academyDormant = (ac: ClubAcademy, kind: BuildKind) => ac.dormant?.[kind === 'rink' ? 'rinks' : kind] ?? 0;
/** Bausumme der Stufen über der aktiven, die wieder geöffnet werden */
function academyLevelsCost(ac: ClubAcademy, kind: BuildKind, n: number): number {
  if (kind === 'rink') return n * A.RINK_BUILD;
  if (kind === 'center') { let t = 0; for (let lv = ac.center + 1; lv <= ac.center + n; lv++) t += A.CENTER_BUILD[lv] ?? 0; return t; }
  const from = Math.max(HOUSING.indexOf(ac.housing), 1);
  return A.HOUSING_BUILD[HOUSING[from + n]] - (from >= 2 ? A.HOUSING_BUILD[HOUSING[from]] : 0);
}
/** Gebühr für das Wiedereröffnen aller stillgelegten Stufen eines Bereichs */
export const academyReopenFee = (club: Club, kind: BuildKind) =>
  Math.round((VENUE.MOTHBALL.FEE * academyLevelsCost(club.academy, kind, academyDormant(club.academy, kind))) / 1000) * 1000;

function reopenNow(ac: ClubAcademy, kind: BuildKind, to: number): ClubAcademy {
  const d = { ...NO_DORMANT, ...ac.dormant };
  if (kind === 'rink') { const n = Math.max(0, to - ac.rinks); return { ...ac, rinks: to, dormant: { ...d, rinks: Math.max(0, d.rinks - n) }, helpers: ac.helpers + n * A.BASIS_AGE_GROUPS }; }
  if (kind === 'center') { const n = Math.max(0, to - ac.center); return { ...ac, center: to, dormant: { ...d, center: Math.max(0, d.center - n) } }; }
  const from = Math.max(HOUSING.indexOf(ac.housing), 1), n = Math.max(0, to - from);
  return { ...ac, housing: HOUSING[to], dormant: { ...d, housing: Math.max(0, d.housing - n) } };
}

/** Eingabe: eine Stufe stilllegen (Eisfläche: mindestens die Haupthalle bleibt; Wohnraum: über `setHousing`) */
export function mothballAcademy(world: World, clubId: string, kind: 'rink' | 'center'): { world: World; error?: string } {
  const club = clubOf(world, clubId);
  if (!club) return { world, error: 'Stilllegen ist nicht möglich.' };
  const ac = club.academy;
  if (ac.builds.some((b) => b.kind === kind)) return { world, error: 'Hier läuft gerade ein Bau.' };
  if (kind === 'rink' ? ac.rinks <= 1 : ac.center <= 0) return { world, error: 'Keine Stufe zum Stilllegen.' };
  const d = { ...NO_DORMANT, ...ac.dormant };
  const next: ClubAcademy = kind === 'rink'
    ? { ...ac, rinks: ac.rinks - 1, dormant: { ...d, rinks: d.rinks + 1 }, helpers: Math.max(0, ac.helpers - A.BASIS_AGE_GROUPS) }
    : { ...ac, center: ac.center - 1, dormant: { ...d, center: d.center + 1 } };
  return { world: updateClub(world, clubId, (c) => ({ ...c, academy: next })) };
}

/** Eingabe: stillgelegte Stufen eines Bereichs wieder öffnen (Gebühr sofort, fertig nach MOTHBALL.MONTHS Monaten) */
export function reopenAcademy(world: World, clubId: string, kind: BuildKind): { world: World; error?: string } {
  const club = clubOf(world, clubId);
  if (!club) return { world, error: 'Wiedereröffnen ist nicht möglich.' };
  const ac = club.academy, n = academyDormant(ac, kind);
  if (!n) return { world, error: 'Hier ist nichts stillgelegt.' };
  if (ac.builds.some((b) => b.kind === kind)) return { world, error: 'Hier läuft gerade ein Bau.' };
  const fee = academyReopenFee(club, kind);
  if (club.finances.balance < fee && isHuman(club)) return { world, error: 'Nicht genug Geld auf dem Konto.' };
  const to = kind === 'rink' ? ac.rinks + n : kind === 'center' ? ac.center + n : Math.max(HOUSING.indexOf(ac.housing), 1) + n;
  const ready = addDays(world.date, Math.round(VENUE.MOTHBALL.MONTHS * 30.4));
  return { world: updateClub(world, clubId, (c) => book({ ...c, academy: { ...c.academy, builds: [...c.academy.builds, { kind, to, ready, reopen: true }] } }, monthKey(world.date), 'build', -fee, 'cash')) };
}

export function setEquipment(world: World, clubId: string, equipment: EquipmentLevel): World;
export function setEquipment(world: World, clubId: string, equipment: EquipmentLevel): World | Refused {
  if (!isOneOf(equipment, EquipmentLevelSchema.options)) return refuseInput(world);
  return updateClub(world, clubId, (c) => ({ ...c, academy: { ...c.academy, equipment } }));
}

// ── Vereinsleben ───────────────────────────────────────────────────────────

/** Meilensteine des Nachwuchs im Vereinsleben (ohne Meldung; der Feed greift sie auf). Kennungen für Feed-Bedingungen: */
export const YOUTH_NOTE_IDS = ['jugendMeister', 'jugendZugang', 'jugendAbgang', 'jugendHoch'] as const;
export type YouthNoteId = (typeof YOUTH_NOTE_IDS)[number];
export function noteYouth(world: World, clubId: string, date: string, defId: YouthNoteId, title: string, text: string, tone: 'good' | 'bad' | 'mixed' | 'neutral'): World {
  const club = clubOf(world, clubId);
  if (!club || !isHuman(club)) return world;
  return updateClub(world, clubId, (c) => ({ ...c, events: { ...c.events, log: [{ date, defId, title, text, tone }, ...c.events.log].slice(0, 40) } }));
}

// ── Hochziehen ─────────────────────────────────────────────────────────────

export const upCount = (world: World, clubId: string) => world.players.filter((p) => p.youthClub === clubId && p.youth?.upUntil).length;

/** Jugendspieler ab 17 temporär zu den Profis (UP_DAYS Tage, außerhalb der Kader- und Ausländerregeln) */
export function tempUp(world: World, playerId: string): { world: World; error?: string } {
  const p = world.players.find((x) => x.id === playerId);
  if (!p?.youth || !p.youthClub || p.youth.team === 'cand') return { world, error: 'Kein Jugendspieler' };
  if (p.youth.upUntil) return { world, error: 'Schon bei den Profis' };
  if (ageOn(p.birthDate, world.date) < 17) return { world, error: 'Hochziehen erst ab 17' };
  if (upCount(world, p.youthClub) >= A.UP_MAX) return { world, error: `Höchstens ${A.UP_MAX} Spieler gleichzeitig hochgezogen` };
  const until = addDays(world.date, A.UP_DAYS);
  const contract = { clubId: p.youthClub, salary: 0, untilSeason: world.season, role: 'prospect' as const, perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 }, bonus: { perPoint: 0, playoffs: 0 }, clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 }, promises: [] };
  const w = { ...world, players: world.players.map((x) => (x.id === playerId ? { ...x, contract, youth: { ...x.youth!, upUntil: until, upAt: world.date } } : x)) };
  return { world: noteYouth(w, p.youthClub, world.date, 'jugendHoch', 'Hochgezogen', `${p.firstName} ${p.lastName} trainiert und spielt ab sofort bei den Profis mit.`, 'good') };
}

/** Temporär hochgezogenen Spieler zurück in die Jugend (vorzeitig oder bei Ablauf) */
export function sendDown(world: World, playerId: string): World {
  return { ...world, players: world.players.map((x) => (x.id === playerId && x.youth?.upUntil ? { ...x, contract: null, youth: { ...x.youth, upUntil: null } } : x)) };
}

/**
 * Eigener Jugendspieler mit Fördervertrag zurück in den Nachwuchs: Vertrag endet, Team nach Alter; `null`, wenn er dafür zu alt ist.
 * Internatsplatz, Bindung und Versprechen sind mit dem Schritt zu den Profis erledigt und kommen nicht wieder
 */
export function backToYouth(world: World, p: Player): { world: World; team: YouthTeam } | null {
  const team = nextYouthTeam(p, world.season);
  if (team === 'pro') return null;
  const youth = { team, keep: null, upUntil: null, gp: 0, g: 0, a: 0, boundUntil: null, promise: null, upAt: null, boarding: false };
  return { world: updatePlayer(world, p.id, (x) => ({ ...x, contract: null, youth })), team };
}

/** Verlängern um weitere UP_DAYS */
export const extendUp = (world: World, playerId: string): World =>
  ({ ...world, players: world.players.map((x) => (x.id === playerId && x.youth?.upUntil ? { ...x, youth: { ...x.youth, upUntil: addDays(world.date, A.UP_DAYS) } } : x)) });

/**
 * Manager: Vorwarnung `A.UP_WARN_DAYS` Tage vor Ende des Hochziehens, wenn die Positionsgruppe danach unter der Mindestbesetzung
 * `ROSTER_MIN` liegt (verliehene zählen nicht, wie `keepsMinimum`) (O-68)
 */
export function warnTempUpEnd(world: World, date: string): World {
  const day = addDays(date, A.UP_WARN_DAYS);
  const due = world.players.filter((p) => p.youth?.upUntil === day && p.youthClub && isHuman(clubOf(world, p.youthClub)));
  let w = world;
  for (const p of due) {
    const g = group(p.position) as 'F' | 'D' | 'G';
    const squad = contractSquadOf(w, p.youthClub).filter((x) => group(x.position) === g && !x.loan);
    const after = squad.filter((x) => !(x.youth?.upUntil && x.youth.upUntil <= day)).length;
    if (after >= ROSTER_MIN[g]) continue;
    w = addNews(w, myNews(date, `In ${A.UP_WARN_DAYS} Tagen endet das Hochziehen von ${p.firstName} ${p.lastName}. Danach ist der Kader unter der Mindestbesetzung (mindestens ${ROSTER_MIN.F} Stürmer, ${ROSTER_MIN.D} Verteidiger, ${ROSTER_MIN.G} Torhüter) – verlängern oder Ersatz holen.`, 'lineup.cover'));
  }
  return w;
}

/** Abgelaufene temporäre Hochzieh-Phasen beenden */
export function expireTempUps(world: World, date: string): World {
  const due = world.players.filter((p) => p.youth?.upUntil && p.youth.upUntil <= date);
  return due.reduce((w, p) => sendDown(w, p.id), world);
}

// ── Kaderplanung und Anzeige ───────────────────────────────────────────────

/** Kaderplanung: Spieler übernehmen (true) oder nicht (false) */
export function setYouthKeep(world: World, clubId: string, playerId: string, keep: boolean): World;
export function setYouthKeep(world: World, clubId: string, playerId: string, keep: boolean): World | Refused {
  if (typeof keep !== 'boolean') return refuseInput(world);
  return ({ ...world, players: world.players.map((p) => (p.id === playerId && p.youth && p.youthClub === clubId ? { ...p, youth: { ...p.youth, keep } } : p)) });
}

/**
 * Sterne-Einschätzung des eigenen Nachwuchsleiters: gute Jugendscouts schätzen genau, schwache liegen bis zu
 * ±1 Stern daneben (fest je Spieler und Saison, damit die Anzeige nicht springt).
 */
export function youthStars(world: World, club: Club, p: Player): number {
  const real = Math.max(0.5, Math.min(5, Math.round(((p.hidden.potential - 70) / 12) * 2) / 2));
  const err = (1 - talentIndex(world, club) / 20) * A.STARS_ERROR * (hashKey(`${p.id}:${world.season}`) - 0.5) * 2;
  return Math.max(0.5, Math.min(5, Math.round((real + err) * 2) / 2));
}
const hashKey = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967296;
};

/** Team in der kommenden Saison nach Jugendalter (für die Kaderplanung): U17, U20 oder Profis */
export const nextYouthTeam = (p: Player, season: number): YouthTeam | 'pro' => { const a = youthAge(p, season); return a <= 16 ? 'u17' : a <= 19 ? 'u20' : 'pro'; };

// ── Ausbildungsphilosophie (S-01b) ─────────────────────────────────────────

export const FOCUS_LABEL: Record<YouthFocus, string> = { balanced: 'Ausgewogen', offense: 'Offensive', defense: 'Defensive', goalies: 'Torhüter-Schmiede', athletics: 'Athletik' };
export const BREADTH_LABEL: Record<YouthBreadth, string> = { wide: 'Breite', mixed: 'Mitte', top: 'Spitze' };

/** Anteil des neuen Schwerpunkts für den Jahrgang der Saison `season` (Wechsel wirkt über FOCUS_YEARS) */
export function focusShare(club: Club, season: number): number {
  const since = club.academy.focusSince;
  if (since == null || club.academy.focus === club.academy.focusPrev) return 1;
  return Math.max(0, Math.min(1, (season - since) / FOCUS.FOCUS_YEARS));
}

/** Gewichtete Mischung aus altem und neuem Schwerpunkt */
export function focusBlend<T extends Record<string, number> | number[]>(club: Club, season: number, table: Record<YouthFocus, T>): { now: T; prev: T; share: number } {
  return { now: table[club.academy.focus], prev: table[club.academy.focusPrev], share: focusShare(club, season) };
}

/** Schwerpunkt wechseln (Eingabe): der bisherige wirkt noch, bis die Umstellung durch ist */
export function setFocus(world: World, clubId: string, focus: YouthFocus): World;
export function setFocus(world: World, clubId: string, focus: YouthFocus): World | Refused {
  if (!isOneOf(focus, YouthFocusSchema.options)) return refuseInput(world);
  return updateClub(world, clubId, (c) => {
    if (c.academy.focus === focus) return c;
    // mitten in einer Umstellung: der überwiegende Schwerpunkt gilt als bisheriger
    const prev = focusShare(c, world.season + 1) >= 0.5 ? c.academy.focus : c.academy.focusPrev;
    return { ...c, academy: { ...c.academy, focusPrev: prev === focus ? c.academy.focus : prev, focus, focusSince: world.season } };
  });
}
export function setBreadth(world: World, clubId: string, breadth: YouthBreadth): World;
export function setBreadth(world: World, clubId: string, breadth: YouthBreadth): World | Refused {
  if (!isOneOf(breadth, YouthBreadthSchema.options)) return refuseInput(world);
  return updateClub(world, clubId, (c) => ({ ...c, academy: { ...c.academy, breadth } }));
}

// ── Basis-Teams U9–U15 (S-01b) ─────────────────────────────────────────────

/** Stärke des ersten Basis-Teams (fehlt = Anker) */
export const basisStrength = (club: Club, team: BasisTeam): TeamStrength =>
  club.academy.basis[team] ?? { off: BASIS.START[team], def: BASIS.START[team], g: BASIS.START[team] };

/** Neue U9 aus Zulauf, Talent und Schwerpunkt */
function newU9(world: World, club: Club, season: number, rng: Rng): TeamStrength {
  const i = academyIndices(world, club);
  const base = BASIS.START.u9 + (i.talent - 10) * BASIS.NEW_TALENT + (i.inflow - 10) * BASIS.NEW_INFLOW;
  const { now, prev, share } = focusBlend(club, season, FOCUS.BASIS);
  const f = (k: number) => now[k] * share + prev[k] * (1 - share);
  return { off: base + f(0) + rng.normal(0, BASIS.NEW_SD), def: base + f(1) + rng.normal(0, BASIS.NEW_SD), g: base + f(2) + rng.normal(0, BASIS.NEW_SD) };
}

/** Jahreswechsel der Basis: jede Altersklasse rückt auf und wächst mit der Basis-Entwicklung, die U9 kommt neu */
export function basisYear(world: World, club: Club, season: number, rng: Rng): Club {
  const dev = teamDevFactor(world, club, 'basis');
  const grow = (s: TeamStrength): TeamStrength => {
    const g = () => BASIS.GROWTH * dev + rng.normal(0, BASIS.GROWTH_SD);
    return { off: s.off + g(), def: s.def + g(), g: s.g + g() };
  };
  const b = club.academy.basis;
  const has = !!b.u9;
  const basis = has
    ? { u15: grow(basisStrength(club, 'u13')), u13: grow(basisStrength(club, 'u11')), u11: grow(basisStrength(club, 'u9')), u9: newU9(world, club, season, rng) }
    : initBasis(world, club, season, rng);
  return { ...club, academy: { ...club.academy, basis } };
}

/** Erster Aufbau: alle Altersklassen aus den Indizes (wie eine eingeschwungene Akademie) */
export function initBasis(world: World, club: Club, season: number, rng: Rng): ClubAcademy['basis'] {
  const u9 = newU9(world, club, season, rng);
  const dev = teamDevFactor(world, club, 'basis');
  const shift = (s: TeamStrength, steps: number): TeamStrength => ({ off: s.off + steps * (BASIS.GROWTH * dev), def: s.def + steps * (BASIS.GROWTH * dev), g: s.g + steps * (BASIS.GROWTH * dev) });
  return { u9, u11: shift(newU9(world, club, season, rng), 1), u13: shift(newU9(world, club, season, rng), 2), u15: shift(newU9(world, club, season, rng), 3) };
}

/** Bonus auf die Startstärke der Kandidaten aus der U15 (intern) */
export const u15Bonus = (club: Club) => {
  const s = basisStrength(club, 'u15');
  return ((s.off * BASIS.U15_WEIGHTS.off + s.def * BASIS.U15_WEIGHTS.def + s.g * BASIS.U15_WEIGHTS.g) - BASIS.START.u15) * BASIS.U15_TO_START;
};
