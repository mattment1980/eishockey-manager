import type { World, Player, Club, TraitId, Fixture } from '@ehm/schema';
import { INPUT_MSG, type Refused, refuseInput } from '../base/index.ts';
import { p12On, setSummer } from '../base/index.ts';
import { lockerMorale } from '../base/index.ts';
import type { MatchResult } from '../base/index.ts';
import { toDisplay } from '../base/index.ts';
import { CHEM_START, CHEM, MORALE, MORALE_MIDDLE } from '../config/chemistry.ts';
import { CHEM_TRAITS } from '../config/chemistry.ts';
import { REL } from '../config/relations.ts';
import { hasTrait, pairKey } from '../team/index.ts';
import { relationOf, seesRelation } from '../team/index.ts';
import { cabinMood, cabinPairs } from '../team/index.ts';
import { expectedIce, moraleMiddle, outsidePressure } from '../team/index.ts';
import { CAPTAIN_PICK } from '../config/chemistry.ts';
import { playerIndex, staffOfClub, updateClub, clubOf, playClubId, squadOf } from '../base/index.ts';

/**
 * Chemie & Moral (Light):
 * - Moral je Spieler reagiert auf Ergebnisse, Eiszeit im Vergleich zur Rolle, Tribüne, Traits und Trainer.
 * - Teamklima = gewichtete Moral (Kapitän, Leader und Diva zählen stärker).
 * - Reihenchemie wächst mit gemeinsamen Spielen und hängt von der Trait-Kompatibilität ab.
 */

export { CHEM_START };

/** Trait-Kompatibilität zweier Mitspieler (−15 … +15) */
const COMPAT: [TraitId, TraitId, number][] = [
  ['egoist', 'teamplayer', -12],
  ['egoist', 'egoist', -10],
  ['diva', 'diva', -12],
  ['diva', 'stillerArbeiter', 4],
  ['hitzkopf', 'hitzkopf', -6],
  ['leader', 'teamplayer', 8],
  ['leader', 'diva', -6],
  ['mentor', 'perfektionist', 6],
  ['freigeist', 'freigeist', 6],
  ['teamplayer', 'teamplayer', 6],
  ['kabinenclown', 'perfektionist', -5],
];

export function compatibility(a: Player, b: Player): number {
  let v = 0;
  for (const [x, y, w] of COMPAT) {
    if ((hasTrait(a, x) && hasTrait(b, y)) || (hasTrait(a, y) && hasTrait(b, x))) v += w;
  }
  if (hasTrait(a, 'leader') || hasTrait(b, 'leader')) v += 3;
  if (a.nationalities[0] === b.nationalities[0] && a.nationalities[0] !== 'DE') v += 4; // Landsleute
  return Math.max(-15, Math.min(15, v));
}

/** Chemie einer Einheit (Reihe/Paar), 0–100 */
export function unitChemistry(world: World, ids: string[], byId: Map<string, Player>): number {
  if (ids.length < 2) return 50;
  let sum = 0, n = 0;
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = byId.get(ids[i]), b = byId.get(ids[j]);
      if (!a || !b) continue;
      // P-12: die Beziehung des Paares fließt als Anteil ein (ersetzt die Zugpaar-Tabelle COMPAT)
      sum += (world.chemistry[pairKey(a.id, b.id)] ?? CHEM_START) + (p12On() ? relationOf(world, a, b, playClubId(a) ?? '') * REL.CHEM_SHARE : compatibility(a, b));
      n++;
    }
  }
  return Math.max(0, Math.min(100, n ? sum / n : 50));
}

export function captainOf(world: World, club: Club): Player | null {
  const roster = world.players.filter((p) => playClubId(p) === club.id && p.position !== 'G');
  const chosen = club.matchplan?.captain ? roster.find((p) => p.id === club.matchplan!.captain) : null;
  if (chosen) return chosen;
  return byLeadership(roster)[0] ?? null;
}

/** Kandidaten für die Binde, Führungsstärkste zuerst (Zug „Leader“ zählt mit); Torhüter bleiben außen vor */
export const byLeadership = (roster: Player[]): Player[] => roster.filter((p) => p.position !== 'G')
  .sort((a, b) => b.skater.leadership + hasTrait(b, 'leader') * 40 - (a.skater.leadership + hasTrait(a, 'leader') * 40));

export { CAPTAIN_PICK };
export function chooseCaptain(world: World, clubId: string, playerId: string | null): World;
export function chooseCaptain(world: World, clubId: string, playerId: string | null): World | Refused {
  if (playerId !== null && !squadOf(world, clubId).some((p) => p.id === playerId)) return refuseInput(world, INPUT_MSG.unknown);
  const club = clubOf(world, clubId);
  if (!club?.matchplan) return world;
  const before = captainOf(world, club);
  const plan = { ...club.matchplan, captain: playerId };
  let w: World = updateClub(world, clubId, (c) => ({ ...c, matchplan: plan }));
  const after = captainOf(w, clubOf(w, clubId)!);
  if (before && after && before.id !== after.id) {
    w = {
      ...w,
      players: w.players.map((p) => {
        const d = p.id === after.id ? CAPTAIN_PICK.NEW : p.id === before.id ? (hasTrait(p, 'teamplayer') ? CAPTAIN_PICK.DEPOSED_TEAMPLAYER : CAPTAIN_PICK.DEPOSED) : 0;
        return d ? { ...p, condition: { ...p.condition, morale: Math.max(0, Math.min(100, p.condition.morale + d)) } } : p;
      }),
    };
  }
  if (w.offseason) w = setSummer(w, clubId, (s) => ({ ...s, captainSet: true }));
  return w;
}

function staffOf(world: World, clubId: string) {
  return staffOfClub(world, clubId);
}

/** Teamklima 0–100 für die heutige Kabinen-Ansicht; mit P-12 die Kabinenstimmung (−100 … +100) auf diese Skala gebracht, bis 12c die Anzeige ersetzt */
export function teamClimate(world: World, clubId: string): number {
  if (p12On()) return Math.round(50 + cabinMood(world, clubId) / 2);
  const club = clubOf(world, clubId)!;
  const roster = squadOf(world, clubId);
  if (!roster.length) return 60;
  const captain = captainOf(world, club);
  let sum = 0, tot = 0;
  for (const p of roster) {
    const w = 1 + (captain?.id === p.id ? 1 : 0) + hasTrait(p, 'leader') * 0.5 + hasTrait(p, 'diva') * 0.3;
    sum += p.condition.morale * w;
    tot += w;
  }
  let climate = sum / tot;
  const staff = staffOf(world, clubId);
  const head = staff.find((s) => s.role === 'headCoach');
  if (head) climate += (toDisplay(head.ratings.motivation) - 10) * 0.6;
  if (staff.some((s) => s.traits.some((t) => t.id === 'motivator'))) climate += 3;
  return Math.max(0, Math.min(100, Math.round(climate)));
}

export interface ClimateIssue { level: 'warn' | 'bad'; text: string }

/** Hinweise für die Kabinen-Ansicht */
export function climateIssues(world: World, clubId: string): ClimateIssue[] {
  const club = clubOf(world, clubId)!;
  const plan = club.matchplan;
  const roster = squadOf(world, clubId);
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const out: ClimateIssue[] = [];
  const staff = staffOf(world, clubId);
  const fanatic = staff.find((s) => s.traits.some((t) => t.id === 'disziplinfanatiker'));
  if (fanatic) {
    for (const p of roster.filter((x) => hasTrait(x, 'freigeist'))) out.push({ level: 'warn', text: `${p.firstName} ${p.lastName} (Freigeist) kommt mit ${fanatic.firstName} ${fanatic.lastName} (Disziplinfanatiker) nicht gut klar.` });
  }
  if (plan) {
    const dressed = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
    for (const p of roster.filter((x) => hasTrait(x, 'diva') && !dressed.has(x.id))) out.push({ level: 'bad', text: `${p.firstName} ${p.lastName} (Diva) sitzt auf der Tribüne – die Stimmung leidet.` });
    for (const line of [...plan.forwardLines, ...plan.defensePairs]) {
      const ps = line.map((id) => byId.get(id)!).filter(Boolean);
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        // P-12: Abneigung aus der Beziehung statt der Zugpaar-Tabelle, nur wenn der Trainer sie mitbekommt (R9)
        const bad = p12On() ? relationOf(world, ps[i], ps[j], clubId) <= REL.DISLIKE && seesRelation(world, clubId, ps[i], ps[j]) : compatibility(ps[i], ps[j]) <= -10;
        if (bad) out.push({ level: 'warn', text: `${ps[i].lastName} und ${ps[j].lastName} passen charakterlich schlecht zusammen.` });
      }
    }
  }
  // P-12 b1: Feindschaften im Kader, soweit der Trainer sie mitbekommt (R13, R20)
  if (p12On()) for (const { a, b } of cabinPairs(world, clubId).filter((x) => x.value <= REL.ENEMY && seesRelation(world, clubId, x.a, x.b))) {
    out.push({ level: 'bad', text: `${a.firstName} ${a.lastName} und ${b.firstName} ${b.lastName} sind verfeindet.` });
  }
  for (const p of roster.filter((x) => x.condition.morale < 35)) out.push({ level: 'bad', text: `${p.firstName} ${p.lastName} ist unzufrieden (Moral ${Math.round(p.condition.morale)}).` });
  return out;
}


/** Moral und Chemie nach den Spielen eines Spieltags aktualisieren; `outside` = Druck von außen je Verein (P-12 b2, aus `flow`) */
/** Anteil, um den die Moral je Spiel zur Mitte zurückrückt: MORALE.DRIFT + Motivation des Cheftrainers ÷ 400 (ohne Cheftrainer DRIFT_NO_COACH) */
export function moraleDrift(world: World, clubId: string): number {
  const head = staffOfClub(world, clubId).find((s) => s.role === 'headCoach');
  return MORALE.DRIFT + (head ? toDisplay(head.ratings.motivation) / 400 : MORALE.DRIFT_NO_COACH);
}

/**
 * Woche ohne Pflichtspiel (P-12, O-84): Moral `m` rückt so weit zur persönlichen Mitte wie nach `MORALE.IDLE_WEEK_GAMES` Spielen
 * (gleiches Tempo wie nach dem Spiel, ohne Kabinenclown-Zuschlag), Untergrenze `MORALE.FLOOR`
 */
export function idleWeekMorale(world: World, clubId: string, p: Player, m: number): number {
  const club = clubOf(world, clubId);
  if (!club) return m;
  const mid = moraleMiddle(world, p, clubId, outsidePressure(club));
  const k = 1 - (1 - moraleDrift(world, clubId)) ** MORALE.IDLE_WEEK_GAMES;
  return Math.max(MORALE.FLOOR, Math.min(100, m + (mid - m) * k));
}

export function updateAfterGames(world: World, games: { fixture: Fixture; result: MatchResult }[], outside?: ReadonlyMap<string, number>): World {
  const morale = new Map<string, number>();
  const p12 = p12On();
  const ice = new Map<string, number>();
  const iceAlpha = 2 / (MORALE_MIDDLE.ICE_WINDOW + 1);
  const chem = { ...world.chemistry };
  const byId = playerIndex(world);
  const together = new Set<string>();
  const playing = new Set<string>();
  for (const { fixture, result } of games) {
    for (const side of [0, 1] as const) {
      const clubId = side === 0 ? fixture.home : fixture.away;
      const club = clubOf(world, clubId);
      if (!club?.matchplan) continue;
      playing.add(clubId);
      const plan = club.matchplan;
      const staff = staffOf(world, clubId);
      const drift = moraleDrift(world, clubId);
      const softener = staff.some((s) => s.traits.some((t) => t.id === 'spielerversteher')) ? 0.7 : 1;
      const fanatic = staff.some((s) => s.traits.some((t) => t.id === 'disziplinfanatiker'));
      const won = result.score[side] > result.score[1 - side];
      const roster = squadOf(world, clubId);
      const clown = roster.some((p) => hasTrait(p, 'kabinenclown'));
      const stats = new Map(result.playerStats.filter((s) => s.team === side).map((s) => [s.playerId, s]));
      const dressed = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
      for (const p of roster) {
        if (p12) {
          // P-12 a7: gleitender Schnitt der Eiszeit (Tribüne = 0, verletzt = keine Wertung), dann Zurücklaufen zur persönlichen Mitte
          const st = stats.get(p.id);
          let avg = p.iceAvg;
          if (!p.injury) { const prev = avg ?? expectedIce(p); avg = prev + iceAlpha * ((st ? st.toi / 60 : 0) - prev); ice.set(p.id, Math.round(avg * 100) / 100); }
          const mid = moraleMiddle(world, { ...p, iceAvg: avg }, clubId, outside?.get(clubId) ?? 0);
          const m0 = p.condition.morale;
          morale.set(p.id, Math.max(MORALE.FLOOR, Math.min(100, m0 + (mid - m0) * drift * (clown && m0 < mid ? MORALE_MIDDLE.CLOWN : 1))));
          continue;
        }
        let d = won ? 2 : result.decidedIn !== 'REG' ? -1 : -2;
        if (!won && clown) d += 0.5;
        const role = p.contract!.role;
        const diva = 1 + hasTrait(p, 'diva');
        const team = 1 - hasTrait(p, 'teamplayer') * 0.7;
        const st = stats.get(p.id);
        if (p.position === 'G') {
          const started = !!st && st.toi > 0;
          if (!started && (role === 'star' || role === 'top')) d -= 2 * diva * team;
          if (started && st!.shotsAgainst >= 15) d += (st!.saves / st!.shotsAgainst - 0.9) * 40;
        } else if (dressed.has(p.id) && st) {
          const minutes = st.toi / 60;
          // Weniger Eiszeit als die Rolle verspricht: je fehlender Minute mehr Frust (Stars in tiefen Reihen)
          const short = MORALE.EXPECTED_TOI[role] - MORALE.TOI_GRACE - minutes;
          if (short > 0) d -= Math.min(MORALE.TOI_MAX, short * MORALE.TOI_PER_MIN) * diva * team;
          if (st.goals + st.assists >= 2) d += 1.5;
          if (hasTrait(p, 'perfektionist') && st.plusMinus <= -2) d -= 1;
        } else {
          d -= (role === 'star' || role === 'top' ? 3 : role === 'regular' ? 1.5 : 0.5) * diva * team;
        }
        if (fanatic && hasTrait(p, 'freigeist')) d -= 1;
        if (d < 0) d *= softener;
        const m = p.condition.morale + d;
        morale.set(p.id, Math.max(MORALE.FLOOR, Math.min(100, m + (60 + lockerMorale(club) - m) * drift)));
      }
      // Chemie: gemeinsame Einheiten wachsen
      const soulHere = roster.some((p) => hasTrait(p, 'seeleDerMannschaft'));
      for (const unit of [...plan.forwardLines, ...plan.defensePairs]) {
        for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) {
          const k = pairKey(unit[i], unit[j]);
          together.add(k);
          const p1 = byId.get(unit[i]), p2 = byId.get(unit[j]);
          const bonus = p1 && p2 ? (hasTrait(p1, 'teamplayer') + hasTrait(p2, 'teamplayer')) * CHEM.TEAMPLAYER_BONUS : 0;
          const c0 = chem[k] ?? CHEM_START;
          // P-12 Musterschüler: seine Paare spielen sich schneller ein
          const pupil = p1 && p2 && (hasTrait(p1, 'musterschueler') || hasTrait(p2, 'musterschueler')) ? CHEM_TRAITS.musterschueler.CHEM : 1;
          // P-12 Seele der Mannschaft im Kader: neue Paare finden schneller zueinander; Einzelgänger spielen sich langsamer ein
          const soul = soulHere && c0 < CHEM_TRAITS.seeleDerMannschaft.NEW_BELOW ? CHEM_TRAITS.seeleDerMannschaft.CHEM : 1;
          const loner = p1 && p2 && (hasTrait(p1, 'einzelgaenger') || hasTrait(p2, 'einzelgaenger')) ? CHEM_TRAITS.einzelgaenger.CHEM : 1;
          chem[k] = Math.min(100, c0 + Math.max(0, CHEM.TARGET - c0) * CHEM.GROWTH * pupil * soul * loner + bonus);
        }
      }
    }
  }
  // Chemie verblasst, wenn Spieler nicht mehr zusammen spielen
  const clubIdOf = new Map(world.players.map((p) => [p.id, playClubId(p)]));
  for (const k of Object.keys(chem)) {
    if (together.has(k)) continue;
    const [a, b] = k.split('|');
    const ca = clubIdOf.get(a), cb = clubIdOf.get(b);
    if (!ca || ca !== cb) { delete chem[k]; continue; }
    if (!playing.has(ca)) continue;
    chem[k] -= CHEM.DECAY;
    if (chem[k] <= CHEM_START - CHEM.FORGET_BELOW_START) delete chem[k];
  }
  const players = world.players.map((p) => (morale.has(p.id)
    ? { ...p, condition: { ...p.condition, morale: Math.round(morale.get(p.id)! * 10) / 10 }, ...(ice.has(p.id) ? { iceAvg: ice.get(p.id)! } : {}) } : p));
  return { ...world, players, chemistry: chem };
}

/** Anfangschemie für bestehende Reihen (Spieler kennen sich aus der Vorbereitung) */
export function seedChemistry(world: World, rnd: () => number): World {
  const chem = { ...world.chemistry };
  for (const c of world.clubs) {
    const plan = c.matchplan;
    if (!plan) continue;
    for (const unit of [...plan.forwardLines, ...plan.defensePairs]) {
      for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) {
        const k = pairKey(unit[i], unit[j]);
        if (chem[k] === undefined) chem[k] = Math.round(35 + rnd() * 30);
      }
    }
  }
  return { ...world, chemistry: chem };
}

/** Saisonwechsel: Chemie nur für Paare behalten, die noch gemeinsam in einem Verein spielen (hält die Tabelle klein) */
export function pruneChemistry(world: World): World {
  const club = new Map(world.players.map((p) => [p.id, playClubId(p) ?? null]));
  const chem: Record<string, number> = {};
  for (const [k, v] of Object.entries(world.chemistry)) {
    const [a, b] = k.split('|');
    const ca = club.get(a);
    if (ca && ca === club.get(b)) chem[k] = v;
  }
  return { ...world, chemistry: chem };
}
