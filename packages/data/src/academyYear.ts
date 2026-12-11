/**
 * Jugendarbeit (S-01) – Erzeugen und Jahreslauf: Startausstattung der Akademien, Kader U17/U20 der Manager-Vereine,
 * Jahrgang (Kandidaten, Abbrecher) im Sommer und Zugänge der KI-Vereine. Liegt in `data`, weil hier Spieler entstehen;
 * die Regeln stehen in `core` (`academy/` Akademie und Ausstattung, `youth/plans.ts` Nachwuchspläne, `club/academyAi.ts` KI-Ausbau).
 */
import { clubOf, contractedTo, withAc, UPGRADES, trimToTarget, raiseToStandard, aiStrength, recommend, ageTopTalents, minusGate, aiAcademy } from '@ehm/core';
import type { Club, News, Player, Position, World, YouthTeam } from '@ehm/schema';
import {
  YOUNG, belowYouthLicence, standardLevelOf, meetsStandard, standardItems, leagueOfClub, Rng, CONFIG, ACADEMY as A, YOUTH, isHuman, academyCost, youthTarget, youthMinimum, youthBelowMinimum, fmtK, poolPerYear, talentIndex, exceptionalChance, teamDevFactor, academyIndices, youthPlayers, dropoutChance, updateReputation, buildYouthLeagues, seedTiers, aiYouthDecisions, overall, addNews, staffQualityFor, POACH, levelOfClub, YOUTH_FOCUS as FOCUS, focusBlend, u15Bonus, basisYear, initBasis, ensureBasisLeagues, TEAM_LABEL, finishBuilds,
} from '@ehm/core';
import { WorldGenerator, namesInUse, makeStaffMember } from './generator.ts';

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
  const stdCoaches = YOUNG.STANDARD_TABLE[leagueOfClub(world, clubId).level]?.coaches ?? 0;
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

/** K-13 1f: Aufsteiger aus der Regionalliga bekommen dieselbe Grundausstattung wie die Vereine der Startwelt (vorher Standardwerte, 178 T€ je Saison) */
export const newcomerAcademy = (world: World, club: Club): Club => trimToTarget(startAcademy(world, club), world.season);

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
    { const cur = w; w = { ...w, clubs: w.clubs.map((c) => (c.matchplan ? raiseToStandard(cur, c, leagueOfClub(cur, c.id).level, true) : c)) }; }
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

export { TEAM_LABEL };
