/** KI-Entscheidung zur Akademie: ausbauen, halten oder zurückfahren (`aiAcademy`, `aiAcademyWants`). */
import { HOUSING, UPGRADES, aiStrength, keepStandard, raiseToStandard, trimToTarget, withAc } from '../academy/index.ts';
import { ACADEMY as A } from '../config/youth.ts';
import type { Club, World } from '@ehm/schema';
import { PROBE, Rng, boardCharacter, clubOf, k22Plan, nextLeagueOf, policyOf, probe, revenueOf } from '../base/index.ts';
import { YOUNG } from '../config/young.ts';
import { academyAtStandard, academyCost, helpersNeeded, nextBuild, orderBuild, trimAcademyToMin, youthTarget } from '../academy/index.ts';
import { academyYield } from '../youth/index.ts';

/** Jährliche Kosten, bis zu denen sich der Ausbau des Nachwuchses für den Verein lohnt: Kostenziel, mit Überschuss bis AI_SURPLUS_MAX davon */
export const youthCeiling = (club: Club, surplus: boolean) => youthTarget(club) * (surplus ? A.AI_SURPLUS_MAX : 1);

/** Nächster sinnvoller Ausbauschritt, dessen Jahreskosten `limit` nicht übersteigen (Betrieb sofort, Bauten über einen Auftrag mit Rate) */
export function academyStep(world: World, club: Club, season: number, limit: number): Club | null {
  for (const up of UPGRADES) {
    const next = up(club);
    if (!next || academyCost(next, season).total > limit) continue;
    const build = next.academy.rinks > club.academy.rinks ? 'rink' : next.academy.center > club.academy.center ? 'center' : HOUSING.indexOf(next.academy.housing) >= 2 && next.academy.housing !== club.academy.housing ? 'housing' : null;
    if (!build) return next;
    if (!nextBuild(club, build)) continue;
    const r = orderBuild({ ...world, clubs: world.clubs.map((x) => (x.id === club.id ? club : x)) }, club.id, build);
    if (r.error) continue;
    const c0 = clubOf(r.world, club.id)!;
    const c = build === 'rink' ? withAc(c0, { helpers: c0.academy.helpers + A.BASIS_AGE_GROUPS }) : c0;
    // mit der Kreditrate des Baus muss der Schritt noch ins Geld passen
    if (academyCost(c, season).total <= limit) return c;
  }
  return null;
}

/** Alle Ausbauschritte eines Sommers bis `limit` (K-22: der Topf Nachwuchs zahlt, bis das Niveau passt oder sein Geld aus ist) */
export function academySteps(world: World, club: Club, season: number, limit: number): Club {
  let c = club;
  for (let next = academyStep(world, c, season, limit); next && academyCost(next, season).total > academyCost(c, season).total; next = academyStep(world, c, season, limit)) c = next;
  return c;
}

// ── KI ─────────────────────────────────────────────────────────────────────

/** KI: Ausbau, wenn Geld da ist und die Kosten unter dem bisherigen Jugendbudget liegen; Abbau bei Geldnot; neue Teamstärken */
export function aiAcademy(world: World, club: Club, season: number, rng: Rng): World {
  let c = club;
  // Überschuss in die Akademie (S-02b): Kostenziel steigt mit dem Kontostand über der Reserve
  const over = c.finances.balance / revenueOf(c) - A.AI_SURPLUS_FROM;
  // K-22: Den Ausbau bezahlt der Überschuss nach Plan (L16); zurückgefahren wird erst, wenn der Plan nicht aufgeht
  const inv = k22Plan() && c.plan?.season === season ? c.plan.invest : undefined;
  const target = inv ? youthCeiling(c, c.plan!.spare >= 0) : youthTarget(c) * Math.min(A.AI_SURPLUS_MAX, 1 + Math.max(0, over) * A.AI_SURPLUS_PER);
  const cost = academyCost(c, season).total;
  const before = c;
  if (policyOf(c).youth === 'standard') {
    // Strategie „genau auf dem Mindeststandard“ (K-18, Simulationsumgebung): Minimum plus die Auflagen der Liga der kommenden Saison
    c = academyAtStandard(world, c, nextLeagueOf(world, c.id).level);
  } else if (policyOf(c).youth === 'min') {
    // Strategie „Nachwuchs auf dem Minimum“ (Simulationsumgebung): Betrieb auf das Nötigste, kein Ausbau
    c = trimAcademyToMin(c);
  } else if (c.lead ? (c.lead.stage >= 2 && boardCharacter(c).patience <= 4) || cost > target * A.AI_DOWN : c.finances.balance < 0 || cost > target * A.AI_DOWN) {
    // Abbau ohne Bauten: Ausrüstung, Übungsleiter, Gastfamilien – S-02b (Langzeit-Test 03.12.2026): nach einem Abstieg blieb die Akademie
    // der höheren Liga stehen und fraß bis zur Hälfte des Etats; jetzt wird der Betrieb im selben Sommer bis zum Kostenziel zurückgefahren
    if (cost > target * A.AI_DOWN) c = trimToTarget(c, season);
    else if (c.academy.equipment === 'top') c = withAc(c, { equipment: 'good' });
    else if (c.academy.helpers > helpersNeeded(c) - 2) c = withAc(c, { helpers: Math.max(0, c.academy.helpers - 2) });
    else if (c.academy.equipment === 'good') c = withAc(c, { equipment: 'basic' });
  } else if (inv ? inv.youth > 0 && c.lead?.stage === 0 : c.lead ? c.lead.stage === 0 && aiAcademyWants(c) && cost < target * A.AI_UP : c.finances.balance > 0 && cost < target * A.AI_UP) {
    c = inv ? academySteps(world, c, season, cost + inv.youth) : academyStep(world, c, season, target * 1.05) ?? c;
  }
  // K-18 1k: Mindeststandard der Liga als Lizenzauflage – die KI fällt beim Abbau nicht darunter (erst ab Eskalationsstufe
  // STANDARD_AI_BELOW_STAGE) und rüstet fehlende Teile nach (Aufsteiger: schon im Fristjahr, das Leistungszentrum braucht einen Bau)
  const stdLv = nextLeagueOf(world, c.id).level;
  if (YOUNG.STANDARD_TABLE[stdLv] && policyOf(c).youth !== 'min' && policyOf(c).youth !== 'standard' && (c.lead ? c.lead.stage < YOUNG.STANDARD_AI_BELOW_STAGE : c.finances.balance >= 0)) {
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
 * P-09 E18/E20 (Baustein 6): Ausbau der Akademie als wirtschaftliche Investition – Ertrag (gespartes Gehalt der Eigengewächse, Fanwirkung)
 * kommt erst nach Jahren; geduldige Vorstände bauen aus, mittlere nur mit Einmalgeld, ungeduldige nicht. Das Konto bleibt über der Untergrenze.
 */
export function aiAcademyWants(club: Club): boolean {
  const p = boardCharacter(club).patience, L = club.lead!;
  if (club.finances.balance < L.lower) return false;
  return p >= 6 || (p >= 4 && L.oneOff > 0);
}
