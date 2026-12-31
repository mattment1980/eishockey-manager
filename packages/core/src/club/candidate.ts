/**
 * Bewertung eines Kandidaten am Markt durch die KI – eine Formel für den Kaderplan (`planMarket.ts`) und die Marktrunde (`marketAi.ts`):
 * sportlicher Wert über den Zeithorizont minus Kosten, dazu etwas eigene Meinung des Vereins (fest je Verein und Spieler).
 * `fit` = Anteil seiner Stärke, den er auf dem gesuchten Platz bringt (fremde Position). `price` = Jahresgehalt samt verteilter Ausbildungsentschädigung; `room` = freier Anteil des Rahmens (Geld zählt dann weniger).
 */
import type { Player, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';
import { hash01, payFactorOf } from '../base/index.ts';
import { horizonValue } from '../lead/index.ts';

export function candidateValue(world: World, clubId: string, p: Player, seen: number, horizon: number, price: number, room = 0, fit = 1): number {
  const perPoint = AI_MONEY.VALUE_EURO * payFactorOf(world, clubId) * (1 + AI_MONEY.ROOM_VALUE * room);
  return horizonValue(world, clubId, p, seen, horizon) * fit - price / perPoint + (hash01(`ki:${clubId}:${p.id}`) - 0.5) * AI_MONEY.VALUE_NOISE;
}
