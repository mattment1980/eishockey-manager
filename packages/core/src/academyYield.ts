/**
 * Ertrag der Akademie (K-18 Stufe 2, E20 / B24): was die eigene Jugend einem Verein je Saison bringt, gegen ihre Kosten. Grundlage der
 * Ausbauentscheidung der KI nach Ertrag (`K18.YIELD_UP`, Standard aus – Matthias sieht zuerst Rechnung und Unsicherheit) und der Kennzahl
 * „Gewinnschwelle der Akademie je Liga“.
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
import { K18, k18 } from './config/k18.ts';
import { levelOfClub } from './leagues.ts';
import { standardPenalty } from './youthStandard.ts';
import { contractSquadOf } from './update.ts';
import { academyCost } from './academy.ts';
import { marketSalary } from './market/valuation.ts';
import { feeAmount } from './market/trainingFee.ts';
import { seasonAge } from './u23.ts';

export interface AcademyYield { salary: number; loans: number; fees: number; fund: number; penalty: number; total: number; cost: number; ratio: number; homegrown: number }

export function academyYield(world: World, club: Club): AcademyYield {
  const own = contractSquadOf(world, club.id).filter((p) => p.youthClub === club.id && p.contract);
  let salary = 0, loans = 0, fees = 0;
  for (const p of own) {
    salary += Math.max(0, marketSalary(world, p) - p.contract!.salary);
    if (p.loan) loans += p.contract!.salary * K18.COOP_SALARY_SHARE;
    if (!p.feePaid && p.contract!.untilSeason <= world.season && seasonAge(p, world.season + 1) <= K18.AGE_U23) fees += feeAmount(p, world.season + 1, 2) * K18.YIELD_FEE_CHANCE;
  }
  const cost = academyCost(club, world.season).total;
  const fund = club.youthFund?.starPart ?? 0;
  const lv = levelOfClub(world, club.id);
  const penalty = k18('STANDARD') && standardPenalty(world, club) === 0 ? K18.STANDARD_PENALTY[lv] ?? 0 : 0;
  const total = Math.round(salary + loans + fees + fund + penalty);
  return { salary: Math.round(salary), loans: Math.round(loans), fees: Math.round(fees), fund: Math.round(fund), penalty, total, cost, ratio: cost > 0 ? total / cost : 0, homegrown: own.length };
}

/** Trägt der Ertrag einen Ausbau? (Ertrag mindestens die Kosten nach dem Schritt × `YIELD_UP_RATIO`) */
export const yieldCarries = (y: AcademyYield, nextCost: number): boolean => y.total >= nextCost * K18.YIELD_UP_RATIO;
/** Abbau nach Ertrag (Schalter `YIELD_DOWN`, aus): Ertrag unter `YIELD_DOWN_RATIO` der Kosten */
export const yieldTooLow = (y: AcademyYield): boolean => y.total < y.cost * K18.YIELD_DOWN_RATIO;
