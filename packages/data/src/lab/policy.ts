/**
 * Vereinsstrategien im Welt-Lauf (Simulationsumgebung, Lieferung 4): setzt die Strategie eines KI-Vereins und zieht sie sofort
 * durch (Betrieb, Akademie, Personal, Gehaltsrahmen), damit sie schon in der ersten Saison wirkt. Ab dem ersten Sommer greifen
 * die Entscheidungsstellen der KI selbst (`policyOf` in `core/policy.ts`).
 */
import { aiBusinessChoice, expectedOtherCosts, CONFIG, MIN_STAFF_ROLES, policyOf, updateClub, clubOf, levelOfClub, contractedTo } from '@ehm/core';
import type { AiPolicy, Club, World } from '@ehm/schema';
import { trimAcademyToMin, academyAtStandard } from '../academy.ts';

export function applyPolicies(world: World, policies: Record<string, AiPolicy>): World {
  let w = world;
  for (const [clubId, policy] of Object.entries(policies)) {
    if (!w.clubs.some((c) => c.id === clubId && c.controller.type === 'ai')) continue;
    const before = clubOf(w, clubId)!;
    const otherBefore = expectedOtherCosts(w, before);
    w = updateClub(w, clubId, (c0) => {
      let c: Club = { ...c0, controller: { ...c0.controller, policy } };
      if (policy.office === 'min') c = { ...c, business: aiBusinessChoice(c, 'normal') };
      if (policy.youth === 'min') c = { ...trimAcademyToMin(c), investments: { ...c.investments, youth: 'low' as const } };
      // K-18: genau auf dem Mindeststandard der Liga (Minimum plus Auflagen)
      if (policy.youth === 'standard') c = { ...academyAtStandard(w, c, levelOfClub(w, c.id)), investments: { ...c.investments, youth: 'low' as const } };
      return c;
    });
    // Personal: Zusatzstellen fallen weg (ohne Abfindung – die Strategie gilt von Anfang an)
    if (policy.staff === 'min') w = { ...w, staff: w.staff.map((s) => (contractedTo(s, clubId) && !MIN_STAFF_ROLES.includes(s.role) ? { ...s, contract: null } : s)) };
    // Gehaltsrahmen: was die übrigen Kosten jetzt weniger erwarten lassen, wird frei für Gehälter (wie in der Saisonplanung)
    const saved = otherBefore - expectedOtherCosts(w, clubOf(w, clubId)!);
    if (saved !== 0 || policy.salary !== undefined) {
      w = updateClub(w, clubId, (c) => ({ ...c, finances: { ...c.finances, salaryBudget: Math.round((c.finances.salaryBudget + saved / (1 + CONFIG.COSTS.SOCIAL)) * (policy.salary ?? 1)) } }));
    }
  }
  return w;
}

/** Nach jedem Schritt der Sommerpause: Zusatzstellen, die ein Verein mit `staff: 'min'` doch bekommen hat, wieder streichen */
export function enforcePolicies(world: World): World {
  const lean = new Set(world.clubs.filter((c) => policyOf(c).staff === 'min').map((c) => c.id));
  if (!lean.size || !world.staff.some((s) => s.contract && lean.has(s.contract.clubId) && !MIN_STAFF_ROLES.includes(s.role))) return world;
  return { ...world, staff: world.staff.map((s) => (s.contract && lean.has(s.contract.clubId) && !MIN_STAFF_ROLES.includes(s.role) ? { ...s, contract: null } : s)) };
}
