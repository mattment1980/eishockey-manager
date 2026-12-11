/** KI-Entscheidung zur Akademie: ausbauen, halten oder zurückfahren (`aiAcademy`, `aiAcademyWants`). */
import { HOUSING, UPGRADES, aiStrength, keepStandard, raiseToStandard, trimToTarget, withAc } from '../academy/index.ts';
import { ACADEMY as A } from '../config/youth.ts';
import type { Club, World } from '@ehm/schema';
import { PROBE, Rng, boardCharacter, clubOf, nextLeagueOf, policyOf, probe, revenueOf } from '../base/index.ts';
import { YOUNG } from '../config/young.ts';
import { academyAtStandard, academyCost, helpersNeeded, nextBuild, orderBuild, trimAcademyToMin, youthTarget } from '../academy/index.ts';
import { academyYield } from '../youth/index.ts';

// ── KI ─────────────────────────────────────────────────────────────────────

/** KI: Ausbau, wenn Geld da ist und die Kosten unter dem bisherigen Jugendbudget liegen; Abbau bei Geldnot; neue Teamstärken */
export function aiAcademy(world: World, club: Club, season: number, rng: Rng): World {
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
  } else if (c.lead ? (c.lead.stage >= 2 && boardCharacter(c).patience <= 4) || cost > target * A.AI_DOWN : c.finances.balance < 0 || cost > target * A.AI_DOWN) {
    // Abbau ohne Bauten: Ausrüstung, Übungsleiter, Gastfamilien – S-02b (Langzeit-Test 03.12.2026): nach einem Abstieg blieb die Akademie
    // der höheren Liga stehen und fraß bis zur Hälfte des Etats; jetzt wird der Betrieb im selben Sommer bis zum Kostenziel zurückgefahren
    if (cost > target * A.AI_DOWN) c = trimToTarget(c, season);
    else if (c.academy.equipment === 'top') c = withAc(c, { equipment: 'good' });
    else if (c.academy.helpers > helpersNeeded(c) - 2) c = withAc(c, { helpers: Math.max(0, c.academy.helpers - 2) });
    else if (c.academy.equipment === 'good') c = withAc(c, { equipment: 'basic' });
  } else if (c.lead ? c.lead.stage === 0 && aiAcademyWants(c) && cost < target * A.AI_UP : c.finances.balance > 0 && cost < target * A.AI_UP) {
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
