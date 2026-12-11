/**
 * Ertrag der Akademie: was die eigene Jugend einem Verein je Saison bringt, gegen ihre Kosten. Grundlage der Kennzahl
 * „Gewinnschwelle der Akademie je Liga“ (Simlab). (K-18 E20/B24)
 *
 * Bestandteile (je Saison, €):
 *   1. gespartes Gehalt: je Eigengewächs unter Vertrag Marktgehalt − tatsächliches Gehalt (Fördervertrag, Eigengewächs-Rabatt), nie negativ
 *   2. Förderlizenz: Gehaltsanteil, den der Partner für abgegebene Eigengewächse trägt
 *   3. erwartete Ausbildungsentschädigung: je Eigengewächs bis U23 im letzten Vertragsjahr Tabellenwert (Liga 2) × Wahrscheinlichkeit des Wechsels
 *   4. O-36: Anteil der Nachwuchsförderung der Liga, der nach den Sternen der Jugendarbeit verteilt wurde (letzte Abrechnung)
 *   5. O-36: vermiedene Strafe für den Mindeststandard (K-18 1k), solange die Akademie ihn erfüllt
 * Nicht enthalten (noch): Wert der Pflichtplätze in € und Fanwirkung der Eigengewächse.
 * Unsicher: 1 hängt am Marktpreis junger Deutscher (schwankt mit K-18), 3 an der geschätzten Wechselquote, und der Ertrag eines Ausbaus
 * kommt erst 3–5 Jahre später (Jahrgang → Übernahme → Kader). Die Rechnung nimmt den heutigen Ertrag als Maßstab für den nächsten Schritt.
 */
import type { Club, World } from '@ehm/schema';
import { YOUNG } from '../config/young.ts';
import { levelOfClub } from '../base/leagues.ts';
import { standardPenalty } from '../academy/youthStandard.ts';
import { contractSquadOf } from '../base/update.ts';
import { academyCost } from '../academy/academy.ts';
import { marketSalary } from '../market/valuation.ts';
import { feeAmount } from '../market/trainingFee.ts';
import { seasonAge } from '../base/u23.ts';

export interface AcademyYield { salary: number; loans: number; fees: number; fund: number; penalty: number; total: number; cost: number; ratio: number; homegrown: number }

export function academyYield(world: World, club: Club): AcademyYield {
  const own = contractSquadOf(world, club.id).filter((p) => p.youthClub === club.id && p.contract);
  let salary = 0, loans = 0, fees = 0;
  for (const p of own) {
    salary += Math.max(0, marketSalary(world, p) - p.contract!.salary);
    if (p.loan) loans += p.contract!.salary * YOUNG.COOP_SALARY_SHARE;
    if (!p.feePaid && p.contract!.untilSeason <= world.season && seasonAge(p, world.season + 1) <= YOUNG.AGE_U23) fees += feeAmount(p, world.season + 1, 2) * YOUNG.YIELD_FEE_CHANCE;
  }
  const cost = academyCost(club, world.season).total;
  const fund = club.youthFund?.starPart ?? 0;
  const lv = levelOfClub(world, club.id);
  const penalty = standardPenalty(world, club) === 0 ? YOUNG.STANDARD_PENALTY[lv] ?? 0 : 0;
  const total = Math.round(salary + loans + fees + fund + penalty);
  return { salary: Math.round(salary), loans: Math.round(loans), fees: Math.round(fees), fund: Math.round(fund), penalty, total, cost, ratio: cost > 0 ? total / cost : 0, homegrown: own.length };
}
