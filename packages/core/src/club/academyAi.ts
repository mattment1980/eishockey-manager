/** KI-Entscheidung zur Akademie: ausbauen, halten oder zurückfahren (`aiAcademy`, `aiAcademyWants`). */
import { HOUSING, UPGRADES, aiStrength, fitAcademy, keepStandard, raiseToStandard, saveOnAcademy, trimToTarget, withAc } from '../academy/index.ts';
import { ACADEMY as A } from '../config/youth.ts';
import type { Club, World } from '@ehm/schema';
import { PROBE, Rng, boardCharacter, clubOf, k22Plan, levelOfClub, nextLeagueOf, policyOf, probe, revenueOf } from '../base/index.ts';
import { YOUNG } from '../config/young.ts';
import { academyAtStandard, academyCost, academyCostBuilt, academyDormant, helpersNeeded, nextBuild, orderBuild, reopenAcademy, trimAcademyToMin, youthTarget } from '../academy/index.ts';
import { academyYield } from '../youth/index.ts';
import { accountCover } from '../finance/index.ts';
import { planGap, planGross } from './clubPlan.ts';

/** Jährliche Kosten, bis zu denen sich der Ausbau des Nachwuchses für den Verein lohnt: Kostenziel, mit Überschuss bis AI_SURPLUS_MAX davon */
export const youthCeiling = (club: Club, surplus: boolean) => (policyOf(club).youth === 'high' ? Infinity : youthTarget(club) * (surplus ? A.AI_SURPLUS_MAX : 1));

/** Was ein Ausbau von `from` nach `to` kostet: Jahreskosten, wenn alles fertig ist (Rate, Betrieb, Übungsleiter), plus einmalige Gebühren (L54) */
export const academySpend = (from: Club, to: Club, season: number): number =>
  academyCostBuilt(to, season) - academyCostBuilt(from, season) + from.finances.balance - to.finances.balance;

/**
 * Nächster sinnvoller Ausbauschritt, der höchstens `money` kostet und die Jahreskosten nach Fertigstellung nicht über `ceiling` hebt (Betrieb sofort,
 * Bauten über einen Auftrag mit Rate). Stillgelegte Stufen kommen zuerst: Solange eine nicht wieder geöffnet ist, baut der Verein nichts Neues (L54).
 */
export function academyStep(world: World, club: Club, season: number, money: number, ceiling: number): Club | null {
  const at = { ...world, clubs: world.clubs.map((x) => (x.id === club.id ? club : x)) };
  const fits = (next: Club) => academyCostBuilt(next, season) <= ceiling && academySpend(club, next, season) <= money;
  const closed = (['rink', 'housing', 'center'] as const).filter((k) => academyDormant(club.academy, k) && !club.academy.builds.some((b) => b.kind === k));
  for (const kind of closed) {
    const r = reopenAcademy(at, club.id, kind), next = clubOf(r.world, club.id)!;
    if (!r.error && fits(next)) return next;
  }
  for (const up of UPGRADES) {
    const next = up(club);
    if (!next) continue;
    const build = next.academy.rinks > club.academy.rinks ? 'rink' : next.academy.center > club.academy.center ? 'center' : HOUSING.indexOf(next.academy.housing) >= 2 && next.academy.housing !== club.academy.housing ? 'housing' : null;
    if (!build) { if (fits(next)) return next; continue; }
    if (closed.length || !nextBuild(club, build)) continue;
    const r = orderBuild(at, club.id, build);
    if (r.error) continue;
    const c0 = clubOf(r.world, club.id)!;
    const c = build === 'rink' ? withAc(c0, { helpers: c0.academy.helpers + A.BASIS_AGE_GROUPS }) : c0;
    if (fits(c)) return c;
  }
  return null;
}

/** Alle Ausbauschritte eines Sommers für höchstens `money` (K-22: der Topf Nachwuchs zahlt, bis das Niveau passt oder sein Geld aus ist) */
export function academySteps(world: World, club: Club, season: number, money: number, ceiling: number): Club {
  let c = club;
  const step = () => academyStep(world, c, season, money - academySpend(club, c, season), ceiling);
  for (let next = step(); next && academyCostBuilt(next, season) > academyCostBuilt(c, season); next = step()) c = next;
  return c;
}

/**
 * Nach dem Saisonwechsel (A-149): Die Sparstufe steht erst mit dem neuen Finanzplan fest, der Jahrgang war schon vorher dran. Wer am 1. August in der Krise
 * ist – vor allem Absteiger –, passt den Nachwuchs sofort an; Etat und erwarteter Kontostand ziehen mit, den Kaderplan rechnet der Verein Mitte August neu.
 */
export function fitAcademies(world: World): World {
  let w = world;
  for (const { id } of world.clubs) {
    const c = clubOf(w, id)!;
    if (c.controller.type !== 'ai' || !c.matchplan || !c.lead || c.lead.stage < A.AI_FIT_STAGE || !c.plan || policyOf(c).youth) continue;
    const next = fitAcademy(w, id, w.season, levelOfClub(w, id)), saved = Math.round(academyCost(c, w.season).total - academyCost(next, w.season).total);
    if (saved <= 0) continue;
    const plan = c.plan.season === w.season ? { plan: { ...c.plan, youthCut: (c.plan.youthCut ?? 0) + saved } } : {};
    const done = { ...next, ...plan, finances: { ...next.finances, budget: next.finances.budget - saved }, lead: { ...c.lead, planEnd: c.lead.planEnd + saved } };
    w = { ...w, clubs: w.clubs.map((x) => (x.id === id ? done : x)) };
  }
  return w;
}

// ── KI ─────────────────────────────────────────────────────────────────────

/** KI: Ausbau, wenn Geld da ist und die Kosten unter dem bisherigen Jugendbudget liegen; Abbau bei Geldnot; neue Teamstärken */
export function aiAcademy(world: World, club: Club, season: number, rng: Rng): World {
  let c = club;
  // Überschuss in die Akademie (S-02b): Kostenziel steigt mit dem Kontostand über der Reserve
  const over = c.finances.balance / revenueOf(c) - A.AI_SURPLUS_FROM;
  // K-22: Den Ausbau bezahlt der Überschuss nach Plan (L16); zurückgefahren wird erst, wenn der Plan nicht aufgeht
  const plan = k22Plan() && c.plan?.season === season ? c.plan : undefined, inv = plan?.invest;
  const target = inv ? youthCeiling(c, plan!.spare >= 0) : youthTarget(c) * Math.min(A.AI_SURPLUS_MAX, 1 + Math.max(0, over) * A.AI_SURPLUS_PER);
  const cost = academyCost(c, season).total;
  // Was der Plan für den Nachwuchs hergibt: das Geld vom Mai, verrechnet mit dem, was seither frei ist oder fehlt (L54)
  const youth = inv?.youth ?? 0, money = plan ? youth + Math.min(0, plan.spare) * planGross(plan) : 0;
  // Sparen muss er erst bei einer Lücke: wenn das Geld nicht einmal für die „von“-Werte reicht, der Verzicht auf den Ausbau sie nicht schließt und auch
  // das Konto über der Untergrenze nicht
  const short = plan ? planGap(plan) * planGross(plan) - youth - accountCover(c.finances.balance, plan.money) : 0;
  const before = c;
  if (policyOf(c).youth === 'standard') {
    // Strategie „genau auf dem Mindeststandard“ (K-18, Simulationsumgebung): Minimum plus die Auflagen der Liga der kommenden Saison
    c = academyAtStandard(world, c, nextLeagueOf(world, c.id).level);
  } else if (policyOf(c).youth === 'min') {
    // Strategie „Nachwuchs auf dem Minimum“ (Simulationsumgebung): Betrieb auf das Nötigste, kein Ausbau
    c = trimAcademyToMin(c);
  } else if (plan && policyOf(c).youth !== 'high' && (c.lead?.stage ?? 0) >= A.AI_FIT_STAGE) {
    // In der Krise passt der Verein den Nachwuchs im selben Sommer an die Liga an (A-149); fehlt danach noch Geld, spart er weiter
    const level = nextLeagueOf(world, c.id).level, at = { ...world, clubs: world.clubs.map((x) => (x.id === c.id ? c : x)) };
    c = fitAcademy(at, c.id, season, level);
    const rest = short - (cost - academyCost(c, season).total);
    if (rest > A.AI_CUT_FROM) c = saveOnAcademy({ ...at, clubs: at.clubs.map((x) => (x.id === c.id ? c : x)) }, c.id, season, rest, level);
    const youthCut = cost - academyCost(c, season).total;
    if (youthCut > 0) c = { ...c, plan: { ...plan, youthCut: Math.round(youthCut) } };
  } else if (plan && short > A.AI_CUT_FROM) {
    // Im Plan fehlt mehr, als der Verzicht auf den Ausbau bringt (L54): nur so viel sparen, wie fehlt, stilllegen statt streichen
    c = saveOnAcademy(world, c.id, season, short, nextLeagueOf(world, c.id).level);
    const youthCut = cost - academyCost(c, season).total;
    if (youthCut > 0) c = { ...c, plan: { ...plan, youthCut: Math.round(youthCut) } };
  } else if (c.lead ? (c.lead.stage >= 2 && boardCharacter(c).patience <= 4) || (!plan && cost > target * A.AI_DOWN) : c.finances.balance < 0 || cost > target * A.AI_DOWN) {
    // Abbau ohne Bauten: Ausrüstung, Übungsleiter, Gastfamilien – S-02b (Langzeit-Test 03.12.2026): nach einem Abstieg blieb die Akademie
    // der höheren Liga stehen und fraß bis zur Hälfte des Etats; jetzt wird der Betrieb im selben Sommer bis zum Kostenziel zurückgefahren
    if (!plan && cost > target * A.AI_DOWN) c = trimToTarget(c, season);
    else if (c.academy.equipment === 'top') c = withAc(c, { equipment: 'good' });
    else if (c.academy.helpers > helpersNeeded(c) - 2) c = withAc(c, { helpers: Math.max(0, c.academy.helpers - 2) });
    else if (c.academy.equipment === 'good') c = withAc(c, { equipment: 'basic' });
  } else if (inv ? money > 0 && c.lead?.stage === 0 : c.lead ? c.lead.stage === 0 && aiAcademyWants(c) && cost < target * A.AI_UP : c.finances.balance > 0 && cost < target * A.AI_UP) {
    c = inv ? academySteps(world, c, season, money + 1, youthCeiling(c, true)) : academyStep(world, c, season, Infinity, target * 1.05) ?? c;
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
