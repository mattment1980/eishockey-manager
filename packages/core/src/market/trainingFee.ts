/**
 * Ausbildungsentschädigung für Vertragsspieler (K-18 Stufe 2, Entscheidungen 5a/5b, Befund B5). Blattdatei des Markts.
 * Fällig, wenn ein anderer Verein ein Eigengewächs verpflichtet – einmalig beim ersten Wechsel weg vom Ausbildungsverein, bis U23
 * (Saisonalter in der ersten Saison des neuen Vertrags). O-38 (E2, Matthias 11.12.2026): auch für vereinslose Eigengewächse, deren
 * letzter Verein der Ausbildungsverein war (wie die Ausbildungsentschädigung im Fußball); wen der Verein schon beim Jahrgang nicht
 * übernommen hat, der trägt keinen Ausbildungsverein mehr (`releaseYouth`) und kostet nichts. Jugendspieler ohne Vertrag laufen
 * weiter über `youthPoach.ts` (`trainingFee`).
 * Stellschrauben `config/young.ts` (`FEE_*`).
 */
import type { Player, World } from '@ehm/schema';
import { YOUNG } from '../config/young.ts';
import { seasonAge } from '../base/u23.ts';
import { overall, toDisplay } from '../base/ratings.ts';
import { levelOfClub, nextLeagueOf } from '../base/leagues.ts';
import { bookExpense } from '../base/ledger.ts';
import { contractedTo } from '../base/update.ts';

/** Betrag der Tabelle für Alter, Stärke und Ligaebene des neuen Vereins (auf 500 € gerundet) */
export function feeAmount(p: Player, forSeason: number, level: number): number {
  const age = seasonAge(p, forSeason), ovr = toDisplay(overall(p));
  const row = YOUNG.FEE_TABLE[age <= 19 ? 0 : age <= 21 ? 1 : 2];
  const col = YOUNG.FEE_STRENGTH.filter((x) => ovr >= x).length;
  return Math.round((row[col] * YOUNG.FEE_SCALE * (YOUNG.FEE_LEVEL[level] ?? 0)) / 500) * 500;
}

/** Entschädigung, die `clubId` für einen Vertrag ab `forSeason` zahlen müsste: Betrag und Empfänger – oder null, wenn keine anfällt */
export function feeDue(world: World, p: Player, clubId: string, forSeason: number = world.season): { amount: number; to: string } | null {
  if (p.youth || p.feePaid) return null;
  const home = p.youthClub;
  if (!home || clubId === home) return null;
  // unter Vertrag: nur beim Ausbildungsverein; vereinslos: nur, wenn der letzte Verein der Ausbildungsverein war (erster Wechsel)
  if (p.contract ? !contractedTo(p, home) : (lastClubOf(p) ?? home) !== home) return null;
  if (seasonAge(p, forSeason) > YOUNG.AGE_U23) return null;
  const level = forSeason > world.season ? nextLeagueOf(world, clubId).level : levelOfClub(world, clubId);
  const amount = feeAmount(p, forSeason, level);
  return amount > 0 ? { amount, to: home } : null;
}

/** Letzter Verein laut Karriere (Hauptrunde bzw. Playoffs der jüngsten Saison); null, wenn der Spieler noch nie gespielt hat */
function lastClubOf(p: Player): string | null {
  const c = [...(p.career ?? [])].sort((a, b) => b.season - a.season)[0];
  return c ? (c.post?.clubId ?? c.regular?.clubId ?? null) : null;
}

/** Betrag allein (0 = keine Entschädigung) – für Anzeige und Bewertung */
export const feeFor = (world: World, p: Player, clubId: string, forSeason: number = world.season): number => feeDue(world, p, clubId, forSeason)?.amount ?? 0;

/** O-38: Entschädigung bei einer direkten Verpflichtung außerhalb der Angebote (Auffüllen im Sommer) buchen und vermerken */
export function chargeFee(world: World, playerId: string, clubId: string, forSeason: number): World {
  const p = world.players.find((x) => x.id === playerId);
  const due = p ? feeDue(world, p, clubId, forSeason) : null;
  if (!due) return world;
  const w = bookFee(world, clubId, due);
  return { ...w, players: w.players.map((x) => (x.id === playerId ? { ...x, feePaid: due.amount } : x)) };
}

/** Entschädigung beim Abschluss buchen (zahlender Verein und Ausbildungsverein, Posten Nachwuchs) */
export function bookFee(world: World, clubId: string, due: { amount: number; to: string }): World {
  return bookExpense(bookExpense(world, due.to, 'youth', -due.amount, 'trainFee'), clubId, 'youth', due.amount, 'trainFee');
}
