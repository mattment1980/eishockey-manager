/**
 * Jugendarbeit (S-01) – Erzeugen und Jahreslauf: Startausstattung der Akademien, Kader U17/U20 der Manager-Vereine,
 * Jahrgang (Kandidaten, Abbrecher, Empfehlungen) im Sommer, Umsetzung der Kaderplanung zum Saisonwechsel,
 * KI-Vereine (Teamstärken, Ausbau, Übernahmen). Regeln in `core/academy.ts`, Ligen `core/youthLeague.ts`.
 */
import { policyOf, clubOf, boardCharacter, academyYield, yieldCarries, yieldTooLow, contractedTo, probe, PROBE } from '@ehm/core';
import type { Club, News, Player, Position, TeamStrength, TraitId, World, YouthTeam } from '@ehm/schema';
import { HousingSchema } from '@ehm/schema';
import {
  nextLeagueOf, K18, k18, belowYouthLicence, standardLevelOf, meetsStandard, standardItems, leagueOfClub, reopenAcademy,
  Rng, CONFIG, ACADEMY as A, YOUTH, isHuman, academyCost, youthTarget, youthMinimum, youthBelowMinimum, revenueOf, fmtK, poolPerYear, talentIndex, exceptionalChance, teamDevFactor, academyIndices,
  youthPlayers, youthAge, dropoutChance, updateReputation, buildYouthLeagues, seedTiers, signYouth, aiYouthDecisions, overall, addNews,
  helpersNeeded, staffQualityFor, POACH, coachOf, YOUTH_TRAITS, levelOfClub, YOUTH_FOCUS as FOCUS, focusBlend, u15Bonus, basisYear, initBasis, ensureBasisLeagues, talentStars, rulesOf, rosterCount, nextBuild, orderBuild, TEAM_LABEL, finishBuilds, expireTempUps,
} from '@ehm/core';
import { WorldGenerator, namesInUse, makeStaffMember } from './generator.ts';

const HOUSING = HousingSchema.options;
const POSITIONS: Position[] = ['C', 'LW', 'RW', 'LD', 'RD', 'G'];
const POS_WEIGHTS = [2.5, 2, 2, 1.6, 1.6, 0.6];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Potenzial eines neuen Kandidaten (Anker für alle gleich, Talent-Index verschiebt, Ausnahmetalent mit eigener Chance) */
export function drawPotential(rng: Rng, talent: number, exceptFactor = 1): number {
  if (rng.next() < exceptionalChance(talent) * exceptFactor) return A.EXCEPT_FROM + rng.float(0, A.EXCEPT_SPAN);
  return clamp(A.POT_MEAN + (talent - 10) * A.POT_PER_INDEX + rng.normal(0, A.POT_SD), 60, A.EXCEPT_FROM + A.EXCEPT_SPAN);
}

/** Jugendspieler erzeugen: Jugendalter `age` in Saison `season`, Stärke aus Basis-Entwicklung und Potenzial */
function makeYouth(gen: WorldGenerator, rng: Rng, club: Club, world: World, season: number, age: number, team: 'cand' | 'u17' | 'u20'): Player {
  const talent = talentIndex(world, club);
  // Ausbildungsphilosophie (S-01b): Positionen, Torhüter-Schmiede, Breite/Spitze – Wechsel wirkt über zwei Jahre
  const pw = focusBlend(club, season, FOCUS.POS);
  const pos = rng.weighted(POSITIONS, POS_WEIGHTS.map((w, i) => w * (pw.now[i] * pw.share + pw.prev[i] * (1 - pw.share))));
  const goalieShare = (club.academy.focus === 'goalies' ? pw.share : 0) + (club.academy.focusPrev === 'goalies' ? 1 - pw.share : 0);
  let pot = drawPotential(rng, talent, FOCUS.BREADTH[club.academy.breadth].except);
  if (pos === 'G') pot += FOCUS.GOALIE_POT * goalieShare;
  // Stärke mit 15 aus der eigenen U15 (S-01b) und dem Potenzial; ältere Jahrgänge haben schon Entwicklung hinter sich
  let q = A.START_Q + (pot - A.POT_MEAN) * A.START_POT_SHARE + u15Bonus(club) + rng.normal(0, A.START_SD);
  for (let y = 15; y < age; y++) q += (pot - q) * 0.17 * teamDevFactor(world, club, y < 17 ? 'u17' : 'u20');
  q = Math.min(q, pot - 4);
  const p = shapeByFocus(club, season, gen.generatePlayer({ position: pos, quality: q, age, nationality: 'DE', clubId: null, role: 'prospect' }), goalieShare);
  const m = rng.int(1, 12), d = rng.int(1, 28);
  return {
    ...p,
    birthDate: `${season - age}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    hidden: { ...p.hidden, potential: Math.round(Math.max(pot, overall(p) + 4)) },
    youthClub: club.id,
    youth: { team, keep: null, upUntil: null, gp: 0, g: 0, a: 0, boundUntil: null, promise: null, upAt: null, boarding: false },
  };
}

/** Attribute nach dem Schwerpunkt der Akademie verschieben (Mischung aus altem und neuem Schwerpunkt) */
function shapeByFocus(club: Club, season: number, p: Player, goalieShare: number): Player {
  const { now, prev, share } = focusBlend(club, season, FOCUS.ATTR);
  const skater = { ...p.skater } as Record<string, number>;
  if (p.position !== 'G') {
    for (const k of new Set([...Object.keys(now), ...Object.keys(prev)])) {
      const d = (now[k] ?? 0) * share + (prev[k] ?? 0) * (1 - share);
      if (k in skater) skater[k] = clamp(Math.round(skater[k] + d), 1, 200);
    }
  }
  const goalie = p.goalie && goalieShare > 0
    ? Object.fromEntries(Object.entries(p.goalie).map(([k, v]) => [k, clamp(Math.round(v + FOCUS.GOALIE_ATTR * goalieShare), 1, 200)])) as Player['goalie']
    : p.goalie;
  return { ...p, skater: skater as Player['skater'], goalie };
}

const genFor = (world: World, tag: string) =>
  new WorldGenerator({ seed: world.seed + [...tag].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7), season: world.season, idPrefix: `j${tag}-`, takenNames: namesInUse(world) });

/** U17- und U20-Kader eines Manager-Vereins anlegen (neues Spiel, alter Spielstand) */
export function ensureHumanYouth(world: World, clubId: string): World {
  const club = clubOf(world, clubId);
  if (!club) return world;
  if (youthPlayers(world, clubId).length) return ensureTopTalents(world, world.season);
  const rng = new Rng(`${world.seed}:jugendkader:${clubId}:${world.season}`);
  const gen = genFor(world, `k${clubId.slice(2)}${world.season}`);
  const pool = poolPerYear(club);
  const fresh: Player[] = [];
  // Je Jahrgang so viele, wie Pool und Kaderplätze hergeben (U17: 2 Jahrgänge, U20: 3 Jahrgänge)
  for (const [team, ages] of [['u17', [15, 16]], ['u20', [17, 18, 19]]] as const) {
    const per = Math.floor(A.ROSTER / ages.length);
    for (const age of ages) {
      const n = Math.min(per + (age === ages[0] ? A.ROSTER - per * ages.length : 0), Math.round(pool * (1 - A.DROPOUT * (age - 15))));
      for (let i = 0; i < n; i++) fresh.push(makeYouth(gen, rng, club, world, world.season, age, team));
    }
  }
  // Startausstattung Staff: ein Nachwuchstrainer (U20), wenn noch keiner da ist – weitere und Jugendscouts stellt der Manager selbst ein
  let staff = world.staff;
  if (!staff.some((s) => contractedTo(s, clubId) && s.role === 'youthCoach')) {
    staff = [...staff, makeStaffMember(gen, 'youthCoach', clubId, staffQualityFor(club), world.season + 1)];
  }
  // K-18 6b: Der Start erfüllt den Mindeststandard der Liga – in Liga 1/2 so viele Nachwuchstrainer, wie die Auflage verlangt (U20 und U17)
  const stdCoaches = k18('STANDARD') ? K18.STANDARD_TABLE[leagueOfClub(world, clubId).level]?.coaches ?? 0 : 0;
  for (let n = staff.filter((s) => contractedTo(s, clubId) && s.role === 'youthCoach').length; n < stdCoaches; n++) {
    staff = [...staff, makeStaffMember(gen, 'youthCoach', clubId, staffQualityFor(club), world.season + 1)];
  }
  return ensureTopTalents({ ...world, players: [...world.players, ...fresh], staff }, world.season);
}

// ── Top-Talente der KI-Vereine (S-01b Teil 2) ──────────────────────────────

/**
 * KI-Vereine aller Ligen (sobald es einen Manager-Verein gibt): je Verein POACH.TOP_PER_CLUB echte Top-Talente (15–19 Jahre) als Jugendspieler,
 * jeweils der Beste aus POACH.TOP_DRAW gezogenen Kandidaten der eigenen Akademie. Sie gehören zum kleinen Jahrgang des Vereins
 * (Teamstärken der KI unverändert) und werden mit 20 übernommen oder freigegeben – der Markt wird nicht geflutet.
 * Erster Aufbau mit Altern 15–19, danach rückt jährlich ein 15-Jähriger nach.
 */
export function ensureTopTalents(world: World, season: number): World {
  if (!world.clubs.some((c) => isHuman(c) && c.matchplan)) return world;
  let w = world;
  const fresh: Player[] = [];
  for (const club of world.clubs) {
    // P-06: Konto im Minus bzw. Jugendarbeit unter dem Mindestbetrag – keine neuen Talente
    if (!club.matchplan || isHuman(club) || (CONFIG.COSTS.YOUTH_GATE && (minusGate(club) || belowYouthLicence(world, club, season)))) continue;
    const have = youthPlayers(world, club.id).filter((p) => p.youth!.team !== 'cand').length;
    if (have >= POACH.TOP_PER_CLUB) continue;
    const rng = new Rng(`${world.seed}:toptalent:${club.id}:${season}`);
    const gen = genFor(world, `t${club.id.slice(2)}${season}`);
    for (let k = have; k < POACH.TOP_PER_CLUB; k++) {
      const age = have === 0 ? rng.int(15, 19) : 15;
      const team: YouthTeam = age <= 16 ? 'u17' : 'u20';
      const draws = Array.from({ length: POACH.TOP_DRAW }, () => makeYouth(gen, rng, club, w, season, age, team));
      fresh.push(draws.sort((a, b) => b.hidden.potential - a.hidden.potential)[0]);
    }
  }
  return fresh.length ? { ...w, players: [...w.players, ...fresh] } : w;
}

/** Jahreswechsel der KI-Top-Talente: Team nach Alter; mit 20 in den Jahrgang der Übernahmen (KI entscheidet in aiIntake) */
function ageTopTalents(world: World, season: number): World {
  return {
    ...world,
    players: world.players.map((p) => {
      if (!p.youth || !p.youthClub || p.contract || p.youth.team === 'cand') return p;
      const club = clubOf(world, p.youthClub);
      if (!club || isHuman(club)) return p;
      const age = youthAge(p, season);
      if (age >= 20) return { ...p, youth: null };
      return { ...p, youth: { ...p.youth, team: age <= 16 ? 'u17' : 'u20', gp: 0, g: 0, a: 0, promise: null } };
    }),
  };
}

/** KI-Teamstärke aus den Indizes (kein Kader) */
function aiStrength(world: World, club: Club, team: YouthTeam, rng: Rng): TeamStrength {
  const i = academyIndices(world, club);
  const base = A.AI_TEAM[team] + (i.talent - 10) * A.AI_TALENT + (teamDevFactor(world, club, team) - 1) * A.AI_DEV + (i.inflow - 10) * 0.25;
  const v = () => base + rng.normal(0, A.AI_SD);
  return { off: v(), def: v(), g: v() };
}

/** Ausstattung, die mit dem bisherigen Jugendbudget bezahlbar ist (Startausstattung, KI-Ausbau) */
const UPGRADES: ((c: Club) => Club | null)[] = [
  (c) => (c.academy.helpers < helpersNeeded(c) - 2 ? withAc(c, { helpers: helpersNeeded(c) - 2 }) : null),
  (c) => (c.academy.equipment === 'basic' ? withAc(c, { equipment: 'good' }) : null),
  (c) => (c.academy.housing === 'none' ? withAc(c, { housing: 'families' }) : null),
  (c) => (c.academy.helpers < helpersNeeded(c) ? withAc(c, { helpers: helpersNeeded(c) }) : null),
  (c) => (c.academy.center < 1 ? withAc(c, { center: 1 }) : null),
  (c) => (c.academy.equipment === 'good' ? withAc(c, { equipment: 'top' }) : null),
  (c) => (c.academy.housing === 'families' ? withAc(c, { housing: 'smallBoarding' }) : null),
  (c) => (c.academy.rinks < 2 ? withAc(c, { rinks: 2, helpers: c.academy.helpers + A.BASIS_AGE_GROUPS }) : null),
  (c) => (c.academy.center < 2 ? withAc(c, { center: 2 }) : null),
  (c) => (c.academy.rinks < 3 ? withAc(c, { rinks: 3, helpers: c.academy.helpers + A.BASIS_AGE_GROUPS }) : null),
  (c) => (c.academy.center < 3 ? withAc(c, { center: 3 }) : null),
  (c) => (c.academy.housing === 'smallBoarding' ? withAc(c, { housing: 'largeBoarding' }) : null),
];
const withAc = (c: Club, patch: Partial<Club['academy']>): Club => ({ ...c, academy: { ...c.academy, ...patch } });

/** Startausstattung: von der kleinsten Ausstattung aus ausbauen, solange die Kosten im bisherigen Jugendbudget bleiben (Bauten gelten als abbezahlt) */
function startAcademy(world: World, club: Club): Club {
  // Stufen der Nachwuchsligen vorläufig nach Ligaebene (endgültig nach Stärke in seedTiers, danach trimToTarget)
  const lv = Math.min(3, Math.max(1, levelOfClub(world, club.id)));
  let c = withAc(club, { rinks: 1, housing: 'none', center: 0, equipment: 'basic', helpers: 2, builds: [], loans: [], tiers: { u17: lv, u20: lv } });
  const target = youthTarget(club);
  for (const up of UPGRADES) {
    const next = up(c);
    if (next && academyCost(next, world.season).total <= target) c = next;
  }
  return c;
}

/** Nach der endgültigen Stufe: Betrieb abspecken, bis die Kosten wieder ins bisherige Jugendbudget passen (höchstens +10 %) */
function trimToTarget(club: Club, season: number): Club {
  let c = club;
  const steps: ((x: Club) => Club | null)[] = [
    (x) => (x.academy.equipment === 'top' ? withAc(x, { equipment: 'good' }) : null),
    (x) => (x.academy.housing === 'smallBoarding' || x.academy.housing === 'largeBoarding' ? withAc(x, { housing: 'families' }) : null),
    (x) => (x.academy.center > 0 ? withAc(x, { center: x.academy.center - 1 }) : null),
    (x) => (x.academy.helpers > 2 ? withAc(x, { helpers: x.academy.helpers - 2 }) : null),
    (x) => (x.academy.equipment === 'good' ? withAc(x, { equipment: 'basic' }) : null),
    (x) => (x.academy.housing === 'families' ? withAc(x, { housing: 'none' }) : null),
  ];
  for (const step of steps) {
    while (academyCost(c, season).total > youthTarget(c) * 1.1) { const n = step(c); if (!n) break; c = n; }
  }
  return c;
}

/** K-18 1k: Untergrenze beim Abbau – was vorher den Mindeststandard erfüllte, fällt nicht darunter */
function keepStandard(before: Club, after: Club, level: number): Club {
  const t = K18.STANDARD_TABLE[level];
  if (!t) return after;
  const need = Math.ceil(helpersNeeded(after) * t.helpers);
  const hNeed = HOUSING.indexOf(t.housing);
  let c = after;
  if (c.academy.helpers < need && before.academy.helpers > c.academy.helpers) c = withAc(c, { helpers: Math.min(before.academy.helpers, need) });
  if (HOUSING.indexOf(c.academy.housing) < hNeed && HOUSING.indexOf(before.academy.housing) >= hNeed) c = withAc(c, { housing: t.housing });
  if (c.academy.center < t.center && before.academy.center > c.academy.center) c = withAc(c, { center: Math.min(before.academy.center, t.center) });
  return c;
}

/**
 * K-18 1k: fehlende Teile des Mindeststandards nachrüsten – Übungsleiter und Gastfamilien sofort, das Leistungszentrum über
 * Wiedereröffnen (stillgelegt) bzw. einen Bauauftrag mit Rate (fertig zum nächsten 1. September; Transfersperre: kein Bau).
 * `instant` (Startwelt): alles steht sofort, Bauten gelten als abbezahlt.
 */
function raiseToStandard(world: World, club: Club, level: number, instant = false): Club {
  const t = K18.STANDARD_TABLE[level];
  if (!t) return club;
  let c = club;
  const need = Math.ceil(helpersNeeded(c) * t.helpers);
  if (c.academy.helpers < need) c = withAc(c, { helpers: need });
  if (HOUSING.indexOf(c.academy.housing) < HOUSING.indexOf(t.housing) && HOUSING.indexOf(t.housing) <= 1) c = withAc(c, { housing: t.housing });
  if (c.academy.center < t.center) {
    if (instant) c = withAc(c, { center: t.center });
    else if (!c.academy.builds.some((b) => b.kind === 'center')) {
      const w = { ...world, clubs: world.clubs.map((x) => (x.id === c.id ? c : x)) };
      const r = c.academy.dormant?.center ? reopenAcademy(w, c.id, 'center') : orderBuild(w, c.id, 'center');
      if (!r.error) c = clubOf(r.world, c.id)!;
    }
  }
  return c;
}

/** K-18 (Simulationsumgebung): Akademie genau auf dem Mindeststandard einer Ligaebene – Minimum plus Auflagen, sofort */
export function academyAtStandard(world: World, club: Club, level: number): Club {
  return raiseToStandard(world, trimAcademyToMin(club), level, true);
}

/** K-13 1f: Aufsteiger aus der Regionalliga bekommen dieselbe Grundausstattung wie die Vereine der Startwelt (vorher Standardwerte, 178 T€ je Saison) */
export const newcomerAcademy = (world: World, club: Club): Club => trimToTarget(startAcademy(world, club), world.season);

/** Akademie auf das Nötigste: einfache Ausrüstung, kein Wohnraum, kein Leistungszentrum, keine Übungsleiter (Eisflächen und laufende Raten bleiben) */
export function trimAcademyToMin(club: Club): Club {
  return withAc(club, { equipment: 'basic', housing: 'none', center: 0, helpers: 0 });
}

/** Erstmaliger Aufbau (neue Welt, alter Spielstand): Ausstattung, Ruf, KI-Stärken, Stufen, Ligen; danach Kader der Manager-Vereine */
export function ensureAcademy(world: World): World {
  let w = world;
  if (!w.youth) {
    w = { ...w, clubs: w.clubs.map((c) => (c.matchplan ? startAcademy(w, c) : c)) };
    // Ruf: Startwert = Schnitt der Indizes (zweimal, weil der Ruf selbst Zulauf und Talent beeinflusst)
    for (let k = 0; k < 2; k++) {
      const cur = w;
      w = { ...w, clubs: w.clubs.map((c) => { if (!c.matchplan) return c; const i = academyIndices(cur, c); return withAc(c, { reputation: clamp((i.inflow + i.talent + i.dev) / 3, 1, 20) }); }) };
    }
    const rng = new Rng(`${w.seed}:jugendstart`);
    w = { ...w, clubs: w.clubs.map((c) => (c.matchplan ? withAc(c, { strength: { u17: aiStrength(w, c, 'u17', rng), u20: aiStrength(w, c, 'u20', rng) }, intake: w.season }) : c)) };
    for (const c of w.clubs) if (isHuman(c)) w = ensureHumanYouth(w, c.id);
    w = seedTiers(w);
    w = { ...w, clubs: w.clubs.map((c) => (c.matchplan ? trimToTarget(c, w.season) : c)) };
    // K-18 6b: Startakademien erfüllen den Mindeststandard ihrer Liga
    if (k18('STANDARD')) { const cur = w; w = { ...w, clubs: w.clubs.map((c) => (c.matchplan ? raiseToStandard(cur, c, leagueOfClub(cur, c.id).level, true) : c)) }; }
    w = buildYouthLeagues(w, w.season);
  }
  // S-01b: Basis-Teams und ihre Ligen nachrüsten (neue Welt und Spielstände aus S-01a)
  if (w.clubs.some((c) => c.matchplan && !c.academy.basis.u9)) {
    const rng = new Rng(`${w.seed}:basis:${w.season}`);
    const cur = w;
    w = { ...w, clubs: w.clubs.map((c) => (c.matchplan && !c.academy.basis.u9 ? withAc(c, { basis: initBasis(cur, c, cur.season, rng.fork(c.id)) }) : c)) };
  }
  w = ensureBasisLeagues(w);
  for (const c of w.clubs) if (isHuman(c) && c.matchplan) w = ensureHumanYouth(w, c.id);
  return w;
}

// ── Sommer: Jahrgang ───────────────────────────────────────────────────────

/** Empfehlung des Nachwuchsleiters: die Besten (nach geschätzten Sternen und Stärke) für die freien Plätze */
const promise = (p: Player) => talentStars(p.hidden.potential) * 10 + overall(p) / 4;

/**
 * Jahrgang im Sommer (Phase „Sommertraining“) für die Saison `season`:
 * alle Vereine – Ruf, fertige Bauten; KI – Ausbau/Abbau, neue Teamstärken, Übernahmen in den Profikader;
 * Manager – Abbrecher, Kandidaten aus dem Pool, vorbelegte Kaderplanung.
 */
export function youthYear(world: World, season: number): World {
  // Z-3: Jahrgang am 01.08. (Tag der Leistungstests), Kadereinteilung mit Frist bis 10.08.
  let w = updateReputation(finishBuilds(world, `${season}-08-01`));
  const date = `${season}-08-01`;
  const news: News[] = [];
  const rng = new Rng(`${w.seed}:jahrgang:${season}`);
  for (const club0 of w.clubs) {
    const club = clubOf(w, club0.id)!;
    if (!club.matchplan || club.academy.intake === season) continue;
    if (isHuman(club)) {
      w = humanYear(w, club, season, rng.fork(club.id), news, date);
    } else {
      w = aiAcademy(w, club, season, rng.fork(club.id));
    }
    // Basis rückt auf (nach dem Jahrgang: die Kandidaten kommen aus der bisherigen U15)
    const cur = w;
    w = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? withAc(basisYear(cur, c, season, rng.fork(`basis:${c.id}`)), { intake: season }) : c)) };
  }
  // KI: Top-Talente altern (mit 20 in den Übernahme-Jahrgang), Übernahmen in den Profikader, neue Top-Talente
  w = aiIntake(ageTopTalents(w, season), season);
  w = ensureTopTalents(w, season);
  // Das Sommerfenster der Abwerbung (S-01b) öffnet seit Z-3 schon beim Abflug in den Urlaub (`data/offseason.ts`)
  return addNews(w, news);
}

function humanYear(world: World, club: Club, season: number, rng: Rng, news: News[], date: string): World {
  let w = world;
  // Abbrecher (alle Jugendspieler, nicht die gerade hochgezogenen)
  const leave = youthPlayers(w, club.id).filter((p) => p.youth!.team !== 'cand' && !p.youth!.upUntil && rng.next() < dropoutChance(w, club, p));
  if (leave.length) {
    news.push({ date, kind: 'info', mine: true, topic: 'youth', text: `Abbrecher: ${leave.map((p) => `${p.firstName} ${p.lastName}`).join(', ')} ${leave.length === 1 ? 'hört' : 'hören'} mit dem Leistungssport auf.` });
    const gone = new Set(leave.map((p) => p.id));
    w = { ...w, players: w.players.filter((p) => !gone.has(p.id)) };
  }
  // P-06: Jugendarbeit unter dem Mindestbetrag – in diesem Jahr kein Jahrgang
  // K-18 1k: in Liga 1/2 ist die Schwelle der Mindeststandard der Akademie (feste Ausstattung) statt des Mindestbetrags
  const stdLevel = standardLevelOf(w, club, season);
  if (CONFIG.COSTS.YOUTH_GATE && stdLevel !== null && !meetsStandard(w, club, season)) {
    const miss = standardItems(w, club, stdLevel).filter((x) => !x.ok).map((x) => x.label).join(', ');
    news.push({ date, kind: 'info', mine: true, topic: 'youth', text: `Kein neuer Jahrgang: Die Akademie erfüllt den Mindeststandard der Liga nicht (es fehlt: ${miss}). Ohne den Standard kommen keine Talente nach, und offene Pflichtplätze für junge Deutsche werden am Spieltag nicht aus dem Nachwuchs aufgefüllt.` });
    return w;
  }
  if (CONFIG.COSTS.YOUTH_GATE && stdLevel === null && youthBelowMinimum(club, season)) {
    news.push({ date, kind: 'info', mine: true, topic: 'youth', text: `Kein neuer Jahrgang: Die Ausgaben für den Nachwuchs (${fmtK(academyCost(club, season).total)}) liegen unter dem Mindestbetrag von ${fmtK(youthMinimum(club))}. Ohne Jugendarbeit kommen keine Talente.` });
    return w;
  }
  // Kandidaten aus dem Pool (Jahrgang 15)
  const gen = genFor(w, `${season}${club.shortName.toLowerCase()}`);
  const n = Math.max(1, Math.round(poolPerYear(club) * (0.85 + rng.next() * 0.3)));
  const cands = Array.from({ length: n }, () => makeYouth(gen, rng, club, w, season, 15, 'cand'));
  w = { ...w, players: [...w.players, ...cands] };
  w = recommend(w, club.id, season);
  news.push({ date, kind: 'info', mine: true, topic: 'youth', text: `Kaderplanung Nachwuchs: ${n} Kandidaten aus dem Jahrgang ${season - 15} – der Nachwuchsleiter hat eine Empfehlung vorbereitet (Nachwuchs › Talente).` });
  return w;
}

/** Kaderplanung vorbelegen: je Team die Besten bis zur Kadergröße; Abgänger aus der U20 bei Perspektive einen Fördervertrag */
export function recommend(world: World, clubId: string, season: number): World {
  const all = youthPlayers(world, clubId);
  const keep = new Map<string, boolean>();
  const nextTeam = (p: Player): YouthTeam | 'pro' => { const a = youthAge(p, season); return a <= 16 ? 'u17' : a <= 19 ? 'u20' : 'pro'; };
  for (const team of ['u17', 'u20'] as const) {
    const list = all.filter((p) => nextTeam(p) === team).sort((a, b) => promise(b) - promise(a));
    // Torhüter: zwei behalten
    const g = list.filter((p) => p.position === 'G').slice(0, 2);
    const rest = list.filter((p) => p.position !== 'G').slice(0, A.ROSTER - g.length);
    const chosen = new Set([...g, ...rest].map((p) => p.id));
    for (const p of list) keep.set(p.id, chosen.has(p.id));
  }
  // Abgänger aus der U20: Fördervertrag bei Perspektive (3 Sterne oder Stärke nahe am Profikader) und freiem Kaderplatz
  const rules = rulesOf(world, clubId);
  let free = rules.maxRoster - rosterCount(world, clubId, season);
  for (const p of all.filter((x) => nextTeam(x) === 'pro').sort((a, b) => promise(b) - promise(a))) {
    const ok = free > 0 && (talentStars(p.hidden.potential) >= 3 || overall(p) >= 85);
    keep.set(p.id, ok);
    if (ok) free--;
  }
  return { ...world, players: world.players.map((p) => (keep.has(p.id) && p.youth ? { ...p, youth: { ...p.youth, keep: keep.get(p.id)! } } : p)) };
}

/** Kaderplanung umsetzen (Frist 10.08., nach dem Saisonwechsel): Kandidaten → U17, U17 → U20, U20-Abgänger → Fördervertrag oder vereinslos */
export function applyYouthPlans(world: World, season: number, date: string): World {
  // temporär Hochgezogene kommen zum Saisonwechsel zurück (ihr Vertrag läuft mit der Saison aus)
  let w = expireTempUps(world, '9999-12-31');
  const news: News[] = [];
  for (const club of w.clubs.filter((c) => isHuman(c))) {
    const all = youthPlayers(w, club.id);
    if (!all.length) continue;
    const remove = new Set<string>();
    const update = new Map<string, Player>();
    const traitRng = new Rng(`${w.seed}:jugendzug:${season}:${club.id}`);
    const toPro: string[] = [];
    const released: Player[] = [];
    for (const p of all) {
      if (p.youth!.upUntil) continue; // bleibt, bis die Zeit bei den Profis endet; Planung im nächsten Sommer
      const age = youthAge(p, season);
      const keep = p.youth!.keep ?? true;
      if (age >= 20) { if (keep) toPro.push(p.id); else released.push(p); continue; }
      const team: YouthTeam = age <= 16 ? 'u17' : 'u20';
      if (!keep) { if (p.youth!.team === 'cand' || age < 17) remove.add(p.id); else released.push(p); continue; }
      const moved = { ...p, youth: { ...p.youth!, team, keep: null, gp: 0, g: 0, a: 0 } };
      // Charakterzug beim Wechsel U17 → U20 (S-01b)
      update.set(p.id, p.youth!.team === 'u17' && team === 'u20' ? youthTrait(w, club, moved, 'u17', traitRng) : moved);
    }
    // Kadergrenze je Team: Überzählige (schwächste Perspektive) gehen
    for (const team of ['u17', 'u20'] as const) {
      const list = [...update.values()].filter((p) => p.youth!.team === team).sort((a, b) => promise(b) - promise(a));
      for (const p of list.slice(A.ROSTER)) { update.delete(p.id); if (youthAge(p, season) >= 17) released.push(p); else remove.add(p.id); }
    }
    const rel = new Set(released.map((p) => p.id));
    w = { ...w, players: w.players.filter((p) => !remove.has(p.id)).map((p) => update.get(p.id) ?? (rel.has(p.id) ? { ...p, youth: null, youthClub: null } : p)) };
    for (const id of toPro) {
      // Charakterzug beim Wechsel zu den Profis (S-01b)
      w = { ...w, players: w.players.map((p) => (p.id === id ? youthTrait(w, club, p, 'u20', traitRng) : p)) };
      const p0 = w.players.find((p) => p.id === id)!;
      const tmp = { ...w, players: w.players.map((p) => (p.id === id ? { ...p, youth: null } : p)) };
      const r = signYouth(tmp, id, season);
      if (r.error) { w = { ...w, players: w.players.map((p) => (p.id === id ? { ...p, youth: null, youthClub: null } : p)) }; released.push(p0); continue; }
      // Eigengewächs bleibt als Ausbildungsverein vermerkt
      w = { ...r.world, players: r.world.players.map((p) => (p.id === id ? { ...p, youthClub: club.id } : p)) };
      news.push({ date, kind: 'info', mine: true, topic: 'youth', text: `Aus der eigenen Jugend: ${p0.firstName} ${p0.lastName} bekommt einen Fördervertrag bei den Profis.` });
    }
    if (released.length) news.push({ date, kind: 'info', mine: true, topic: 'youth', text: `Nicht übernommen und vereinslos: ${released.map((p) => `${p.firstName} ${p.lastName}`).join(', ')}.` });
  }
  return addNews(w, news);
}

/**
 * Charakterzug in der Jugend (S-01b): beim Übergang mit Chance YOUTH_TRAITS.CHANCE ein neuer Zug (höchstens MAX_TRAITS).
 * Motivierende Nachwuchstrainer bringen eher Leader und Teamplayer, disziplinierte weniger Hitzköpfe; das Internat macht professioneller.
 */
function youthTrait(world: World, club: Club, p: Player, team: YouthTeam, rng: Rng): Player {
  const ac = club.academy;
  const pro = ac.housing === 'smallBoarding' || ac.housing === 'largeBoarding' ? YOUTH_TRAITS.PRO_BOARDING : ac.housing === 'families' ? YOUTH_TRAITS.PRO_FAMILIES : 0;
  let out: Player = pro ? { ...p, hidden: { ...p.hidden, professionalism: clamp(p.hidden.professionalism + pro, 1, 200) } } : p;
  if (out.traits.length >= YOUTH_TRAITS.MAX_TRAITS || rng.next() >= YOUTH_TRAITS.CHANCE) return out;
  const coach = coachOf(world, club.id, team);
  const mot = coach ? coach.ratings.motivation / 200 : 0.4, disc = coach ? coach.ratings.discipline / 200 : 0.4;
  const boarding = pro >= YOUTH_TRAITS.PRO_BOARDING ? 1 : 0;
  const options: [TraitId, number][] = [
    ['leader', 0.5 + mot], ['teamplayer', 0.6 + mot], ['kaempfer', 0.6 + mot * 0.5], ['stillerArbeiter', 0.6 + disc * 0.5],
    ['perfektionist', 0.3 + boarding * 0.5 + disc * 0.3], ['freigeist', 0.4], ['kabinenclown', 0.4],
    ['hitzkopf', Math.max(0.05, 0.6 - disc)], ['egoist', Math.max(0.05, 0.4 - mot * 0.5)],
  ];
  const free = options.filter(([id]) => !out.traits.some((t) => t.id === id));
  const id = rng.weighted(free.map(([x]) => x), free.map(([, w]) => w));
  out = { ...out, traits: [...out.traits, { id, strength: Math.round(rng.float(50, 85)) }] };
  return out;
}

// ── KI ─────────────────────────────────────────────────────────────────────

/** KI: Ausbau, wenn Geld da ist und die Kosten unter dem bisherigen Jugendbudget liegen; Abbau bei Geldnot; neue Teamstärken */
function aiAcademy(world: World, club: Club, season: number, rng: Rng): World {
  let c = club;
  // Überschuss in die Akademie (S-02b): Kostenziel steigt mit dem Kontostand über der Reserve
  const over = c.finances.balance / revenueOf(c) - A.AI_SURPLUS_FROM;
  const target = youthTarget(c) * Math.min(A.AI_SURPLUS_MAX, 1 + Math.max(0, over) * A.AI_SURPLUS_PER);
  const cost = academyCost(c, season).total;
  const before = c;
  if (policyOf(c).youth === 'standard') {
    // Strategie „genau auf dem Mindeststandard“ (K-18, Simulationsumgebung): Minimum plus die Auflagen der Liga der kommenden Saison
    c = academyAtStandard(world, c, nextLeagueOf(world, c.id).level);
  } else if (policyOf(c).youth === 'min') {
    // Strategie „Nachwuchs auf dem Minimum“ (Simulationsumgebung): Betrieb auf das Nötigste, kein Ausbau
    c = trimAcademyToMin(c);
  } else if (c.lead ? (c.lead.stage >= 2 && boardCharacter(c).patience <= 4) || cost > target * A.AI_DOWN || (k18('YIELD_DOWN') && yieldTooLow(academyYield(world, c))) : c.finances.balance < 0 || cost > target * A.AI_DOWN) {
    // Abbau ohne Bauten: Ausrüstung, Übungsleiter, Gastfamilien – S-02b (Langzeit-Test 03.12.2026): nach einem Abstieg blieb die Akademie
    // der höheren Liga stehen und fraß bis zur Hälfte des Etats; jetzt wird der Betrieb im selben Sommer bis zum Kostenziel zurückgefahren
    if (cost > target * A.AI_DOWN) c = trimToTarget(c, season);
    else if (c.academy.equipment === 'top') c = withAc(c, { equipment: 'good' });
    else if (c.academy.helpers > helpersNeeded(c) - 2) c = withAc(c, { helpers: Math.max(0, c.academy.helpers - 2) });
    else if (c.academy.equipment === 'good') c = withAc(c, { equipment: 'basic' });
  } else if (c.lead ? c.lead.stage === 0 && (aiAcademyWants(c) || yieldWants(world, c, season)) && cost < target * A.AI_UP : c.finances.balance > 0 && cost < target * A.AI_UP) {
    // erster sinnvoller Ausbauschritt (Betrieb sofort, Bauten über einen Auftrag mit Rate)
    for (const up of UPGRADES) {
      const next = up(c);
      if (!next || academyCost(next, season).total > target * 1.05) continue;
      const build = next.academy.rinks > c.academy.rinks ? 'rink' : next.academy.center > c.academy.center ? 'center' : HOUSING.indexOf(next.academy.housing) >= 2 && next.academy.housing !== c.academy.housing ? 'housing' : null;
      if (build && nextBuild(c, build)) {
        const r = orderBuild({ ...world, clubs: world.clubs.map((x) => (x.id === c.id ? c : x)) }, c.id, build);
        if (!r.error) c = clubOf(r.world, c.id)!;
        if (build === 'rink') c = withAc(c, { helpers: c.academy.helpers + A.BASIS_AGE_GROUPS });
      } else if (!build) c = next;
      break;
    }
  }
  // K-18 1k: Mindeststandard der Liga als Lizenzauflage – die KI fällt beim Abbau nicht darunter (erst ab Eskalationsstufe
  // STANDARD_AI_BELOW_STAGE) und rüstet fehlende Teile nach (Aufsteiger: schon im Fristjahr, das Leistungszentrum braucht einen Bau)
  const stdLv = nextLeagueOf(world, c.id).level;
  if (k18('STANDARD') && K18.STANDARD_TABLE[stdLv] && policyOf(c).youth !== 'min' && policyOf(c).youth !== 'standard' && (c.lead ? c.lead.stage < K18.STANDARD_AI_BELOW_STAGE : c.finances.balance >= 0)) {
    c = raiseToStandard(world, keepStandard(before, c, stdLv), stdLv);
  }
  if (PROBE.on) {
    const after = academyCost(c, season).total;
    const step = after > cost + 1 ? 'ausbau' : after < cost - 1 ? 'abbau' : 'gleich';
    const why = policyOf(club).youth === 'standard' || policyOf(club).youth === 'min' ? `Strategie ${policyOf(club).youth}`
      : step === 'gleich' ? (cost >= target * A.AI_UP ? 'Kostenziel erreicht' : c.lead && c.lead.stage > 0 ? 'Eskalation' : !aiAcademyWants(club) ? 'Vorstand will nicht (Geduld/Geld)' : 'kein passender Schritt') : 'Kostenziel/Lage';
    const y = academyYield(world, club);
    probe({ kind: 'academy', club: club.id, option: step, chosen: step !== 'gleich', value: y.total, cost: after - cost, reason: why, ref: `kosten:${cost}` });
  }
  const w = { ...world, clubs: world.clubs.map((x) => (x.id === c.id ? c : x)) };
  const fresh = clubOf(w, c.id)!;
  return { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? withAc(x, { strength: { u17: aiStrength(w, fresh, 'u17', rng), u20: aiStrength(w, fresh, 'u20', rng) } }) : x)) };
}

/**
 * KI-Vereine: Übernahmen in den Profikader wie bisher (Jahrgang im Alter 17, KI entscheidet sofort, Rest vereinslos),
 * Größe aus dem Zulauf, Qualität aus Talent und Entwicklung – ohne Ligabonus (Entscheidung 10).
 */
function aiIntake(world: World, year: number): World {
  const rng = new Rng(`${world.seed}:nachwuchs:${year}`);
  const gen = new WorldGenerator({ seed: world.seed + year * 104729, season: year, idPrefix: `y${year}-`, takenNames: namesInUse(world) });
  const players = [...world.players];
  for (const club of world.clubs) {
    // P-06: Konto im Minus bzw. Jugendarbeit unter dem Mindestbetrag – kein Jahrgang
    if (!club.matchplan || isHuman(club) || (CONFIG.COSTS.YOUTH_GATE && (minusGate(club) || belowYouthLicence(world, club, year)))) continue;
    const i = academyIndices(world, club);
    const size = Math.max(1, Math.round(YOUTH.SIZE * (0.6 + i.inflow / 25)));
    const dev = (teamDevFactor(world, club, 'u17') + teamDevFactor(world, club, 'u20')) / 2;
    for (let k = 0; k < size; k++) {
      const pos = rng.weighted<Position>(POSITIONS, POS_WEIGHTS);
      const pot = drawPotential(rng, i.talent, FOCUS.BREADTH[club.academy.breadth].except);
      const q = Math.min(pot - 5, 72 + (dev - 1) * 20 + u15Bonus(club) * 0.5 + (pot - A.POT_MEAN) * 0.15 + rng.normal(0, 6));
      const p = gen.generatePlayer({ position: pos, quality: q, age: 17, nationality: 'DE', clubId: null, role: 'prospect' });
      players.push({ ...p, hidden: { ...p.hidden, potential: Math.round(Math.max(pot, overall(p) + 5)) }, youthClub: club.id });
    }
  }
  let w: World = { ...world, players };
  for (const c of w.clubs) if (c.controller.type !== 'human') w = aiYouthDecisions(w, c.id);
  return w;
}

/**
 * P-09 E18/E20 (Baustein 6): Ausbau der Akademie als wirtschaftliche Investition – Ertrag (gespartes Gehalt der Eigengewächse, Fanwirkung)
 * kommt erst nach Jahren; geduldige Vorstände bauen aus, mittlere nur mit Einmalgeld, ungeduldige nicht. Das Konto bleibt über der Untergrenze.
 */
function aiAcademyWants(club: Club): boolean {
  const p = boardCharacter(club).patience, L = club.lead!;
  if (club.finances.balance < L.lower) return false;
  return p >= 6 || (p >= 4 && L.oneOff > 0);
}

/**
 * K-18 Stufe 2 (E20, Schalter `YIELD_UP`, Standard aus): zusätzlich zum Vorstand baut die KI aus, wenn der Ertrag der Akademie den ersten
 * möglichen Ausbauschritt trägt (Ertrag ≥ Kosten nach dem Schritt). Konto über der Untergrenze. Ergänzt, ersetzt nicht.
 */
function yieldWants(world: World, club: Club, season: number): boolean {
  if (!k18('YIELD_UP') || !club.lead || club.finances.balance < club.lead.lower) return false;
  const next = UPGRADES.map((up) => up(club)).find((x) => !!x);
  return !!next && yieldCarries(academyYield(world, club), academyCost(next, season).total);
}

/** P-09 E41: Jahrgang fällt erst ab Eskalationsstufe 3 aus (alt: bei Konto im Minus) */
const minusGate = (club: Club) => (club.lead ? club.lead.stage >= 3 : club.finances.balance < 0);

export { TEAM_LABEL };
