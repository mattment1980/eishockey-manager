/**
 * Ausbildungsentschädigung für Vertragsspieler (K-18 Stufe 2, Entscheidungen 5a/5b, Befund B5). Blattdatei des Markts.
 * Fällig, wenn ein anderer Verein ein Eigengewächs verpflichtet, das beim Ausbildungsverein unter Vertrag steht – einmalig beim
 * ersten Wechsel, bis U23 (Saisonalter in der ersten Saison des neuen Vertrags). Vereinslose kosten nichts: Verlängert der
 * Ausbildungsverein nicht, ist der Spieler ab dem Saisonwechsel frei. Ein Vorvertrag im letzten Vertragsjahr löst die Entschädigung aus
 * (der Spieler steht noch unter Vertrag). Jugendspieler ohne Vertrag laufen weiter über `youthPoach.ts` (`trainingFee`).
 * Stellschrauben `config/k18.ts` (`FEE_*`), Schalter `K18.FEE`.
 */
import type { Player, World } from '@ehm/schema';
import { K18, k18 } from '../config/k18.ts';
import { seasonAge } from '../u23.ts';
import { overall, toDisplay } from '../ratings.ts';
import { levelOfClub, nextLeagueOf } from '../leagues.ts';
import { bookExpense } from '../ledger.ts';
import { contractedTo } from '../update.ts';

/** Betrag der Tabelle für Alter, Stärke und Ligaebene des neuen Vereins (auf 500 € gerundet) */
export function feeAmount(p: Player, forSeason: number, level: number): number {
  const age = seasonAge(p, forSeason), ovr = toDisplay(overall(p));
  const row = K18.FEE_TABLE[age <= 19 ? 0 : age <= 21 ? 1 : 2];
  const col = K18.FEE_STRENGTH.filter((x) => ovr >= x).length;
  return Math.round((row[col] * K18.FEE_SCALE * (K18.FEE_LEVEL[level] ?? 0)) / 500) * 500;
}

/** Entschädigung, die `clubId` für einen Vertrag ab `forSeason` zahlen müsste: Betrag und Empfänger – oder null, wenn keine anfällt */
export function feeDue(world: World, p: Player, clubId: string, forSeason: number = world.season): { amount: number; to: string } | null {
  if (!k18('FEE') || !p.contract || p.youth || p.feePaid) return null;
  const home = p.youthClub;
  if (!home || !contractedTo(p, home) || clubId === home) return null;
  if (seasonAge(p, forSeason) > K18.AGE_U23) return null;
  const level = forSeason > world.season ? nextLeagueOf(world, clubId).level : levelOfClub(world, clubId);
  const amount = feeAmount(p, forSeason, level);
  return amount > 0 ? { amount, to: home } : null;
}

/** Betrag allein (0 = keine Entschädigung) – für Anzeige und Bewertung */
export const feeFor = (world: World, p: Player, clubId: string, forSeason: number = world.season): number => feeDue(world, p, clubId, forSeason)?.amount ?? 0;

/** Entschädigung beim Abschluss buchen (zahlender Verein und Ausbildungsverein, Posten Nachwuchs) */
export function bookFee(world: World, clubId: string, due: { amount: number; to: string }): World {
  return bookExpense(bookExpense(world, due.to, 'youth', -due.amount, 'trainFee'), clubId, 'youth', due.amount, 'trainFee');
}
