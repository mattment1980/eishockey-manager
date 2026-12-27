/**
 * P-09 Baustein 6 (E8, E18, E26, E27, E40b, E47): Investitionswahl der Vereinsführung zur Sommerplanung (KI).
 *
 * Zwei Währungen (E18): Sportliches (Reisen, Ausrüstung) nach Stärke je Euro, Wirtschaftliches in Jahren bis zur Amortisation.
 * Drei Arten von Betriebsstufen (E47): Ertrag – die nächste Stufe, wenn ihr Mehrertrag die Mehrkosten innerhalb der Geduld einspielt;
 * Versicherung – nach Risikofreude; Sport – mit Einmalgeld bzw. freiem Rahmen eine Stufe höher, sonst normal.
 * Trägheit (E27): je Bereich und Saison höchstens eine Stufe nach oben, Kürzen sofort. Ab Eskalationsstufe 1 keine neuen Ausgaben,
 * ab Stufe 2 das Notprogramm ohne Einnahmeverlust (E11). Einmalgeld fließt zuerst in Investitionen (E40b) – die Kosten der Stufen
 * stehen in den übrigen Kosten der Saisonplanung, der Rest bleibt im Rahmen für Kurzverträge.
 * Schätzungen der Erträge macht der Geschäftsführer (E16, unscharf).
 */
import type { BizLevel, Club, ClubBusiness, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';
import { bizOf } from '../business/index.ts';
import { aiBusinessChoice } from './businessAi.ts';
import { salesPerSeason, marketingCost, fanCarePerSeason, mediaTeamCost, mediaOwnIncome, outletsMonth } from '../business/index.ts';
import { salesSeasonT, salesSingleT, salesBusinessT, marketingImageT, marketingShopT, marketingFanbaseT, fancareMoodT } from '../business/index.ts';
import { stance } from '../base/index.ts';
import { estimate, knowledgeSd } from '../base/index.ts';
import { holderShare } from '../lead/index.ts';
import { clubOf, k22Plan } from '../base/index.ts';
import { expectedIncome } from '../finance/index.ts';
import { withStartPrices, expectedShopSeason } from '../arena/index.ts';

const UP3: Record<string, string[]> = { office: ['low', 'normal', 'high'], media: ['none', 'small', 'pro'], city: ['none', 'small', 'flagship'], online: ['none', 'basic', 'pro'] };

/** Grundlagen der Ertragsschätzung: Ticketerlöse, Sponsoren, Fanshop, Fanbasis, Dauerkartenanteil */
export interface InvestBase { tickets: number; sponsors: number; shop: number; fanBase: number; holderShare: number }

/** Mehrertrag einer Ertragsstufe gegenüber der Stufe darunter (je Saison, Fanbasis-Wirkung über die Geduld aufsummiert) */
function stepGain(world: World, club: Club, area: 'sales' | 'marketing' | 'fans' | 'media' | 'city' | 'online', from: string, to: string, b: InvestBase, patience: number): number {
  const d = <T extends Record<string, number>>(t: T) => (t[to] ?? 0) - (t[from] ?? 0);
  const perPoint = b.fanBase > 0 ? (b.tickets + b.shop) / b.fanBase : 0;
  switch (area) {
    case 'sales': return b.tickets * (d(salesSeasonT()) * b.holderShare + d(salesSingleT()) * (1 - b.holderShare) + 0.25 * d(salesBusinessT()));
    case 'marketing': return d(marketingImageT()) * b.sponsors + d(marketingShopT()) * b.shop + d(marketingFanbaseT()) * perPoint * Math.min(patience, 8) / 2;
    case 'fans': return b.tickets * 0.05 * d(fancareMoodT()) / 5;
    case 'media': { const x = { ...club, business: { ...bizOf(club), media: to } } as Club, y = { ...club, business: { ...bizOf(club), media: from } } as Club; return mediaOwnIncome(world, x) - mediaOwnIncome(world, y); }
    case 'city': case 'online': {
      const sh = (lv: string) => { const x = { ...club, business: { ...bizOf(club), shops: { ...bizOf(club).shops, [area]: lv } } } as Club; const o = outletsMonth(x, b.shop / 12, 0); return (o.revenue - o.costs) * 12; };
      return sh(to) - sh(from);
    }
  }
}

/** Mehrkosten einer Stufe (je Saison) */
function stepCost(world: World, club: Club, area: string, from: string, to: string): number {
  const at = (lv: string): Club => {
    const bz = bizOf(club);
    if (area === 'media') return { ...club, business: { ...bz, media: lv as ClubBusiness['media'] } };
    if (area === 'city' || area === 'online') return club; // Kosten der Läden stecken im Ertrag (netto)
    return { ...club, business: { ...bz, office: { ...bz.office, [area]: lv as BizLevel } } };
  };
  const cost = (c: Club) => area === 'sales' ? salesPerSeason(world, c) : area === 'marketing' ? marketingCost(world, c) : area === 'fans' ? fanCarePerSeason(world, c) : area === 'media' ? mediaTeamCost(world, c) : 0;
  return cost(at(to)) - cost(at(from));
}

/** Bezahlte Stufen sofort umsetzen (K-22 L53, Verteilung Mitte August): je Bereich eine Stufe nach oben, mit `sport` Reisen und Ausrüstung auf die höchste */
export function raiseOffice(club: Club, areas: string[], sport: boolean): Club {
  const cur = bizOf(club), next: ClubBusiness = { ...cur, office: { ...cur.office }, shops: { ...cur.shops } };
  const up = (ladder: string[], now: string) => ladder[Math.min(ladder.length - 1, Math.max(0, ladder.indexOf(now)) + 1)];
  for (const area of areas as RevenueArea[]) {
    if (area === 'media') next.media = up(UP3.media, cur.media) as ClubBusiness['media'];
    else if (area === 'city') next.shops.city = up(UP3.city, cur.shops.city) as ClubBusiness['shops']['city'];
    else if (area === 'online') next.shops.online = up(UP3.online, cur.shops.online) as ClubBusiness['shops']['online'];
    else next.office[area] = up(UP3.office, cur.office[area]) as BizLevel;
  }
  if (sport) { next.travel = 'high'; next.equipment = 'top'; }
  return { ...club, business: next };
}

/** Betriebsstufen für die neue Saison (KI, Baustein 6) */
export function aiInvest(world: World, club: Club, b: InvestBase): ClubBusiness {
  const L = club.lead!;
  if (L.stage >= 2) return aiBusinessChoice(club, 'minus');
  const cur = bizOf(club);
  const st = stance(club);
  const next: ClubBusiness = { ...cur, office: { ...cur.office }, shops: { ...cur.shops } };
  const freeMoney = L.oneOff > 0;
  // K-22: neue Stufen nur, wenn der Plan sie aus dem Überschuss bezahlt (L16); vor dem ersten Plan gilt die bisherige Regel
  const inv = k22Plan() ? club.plan?.invest : undefined;
  const rich = !club.plan || club.plan.spare >= 0;
  // Ertragsstufen: höchstens eine Stufe nach oben, wenn sich der Schritt innerhalb der Geduld trägt; unrentable Stufen sofort zurück
  const revenueAreas: ('sales' | 'marketing' | 'fans' | 'media' | 'city' | 'online')[] = ['sales', 'marketing', 'fans', 'media', 'city', 'online'];
  for (const area of revenueAreas) {
    const ladder = area === 'media' ? UP3.media : area === 'city' ? UP3.city : area === 'online' ? UP3.online : UP3.office;
    const now = area === 'media' ? cur.media : area === 'city' ? cur.shops.city : area === 'online' ? cur.shops.online : cur.office[area];
    const i = Math.max(0, ladder.indexOf(now));
    const net = (from: number, to: number) => estimate(world, club.id, 'income', `invest:${area}:${ladder[to]}`, stepGain(world, club, area, ladder[from], ladder[to], b, st.patience)) - stepCost(world, club, area, ladder[from], ladder[to]);
    let pick = i;
    if (i > 0 && net(i - 1, i) < 0) pick = i - 1; // trägt sich nicht: sofort eine Stufe zurück
    else if (L.stage === 0 && i < ladder.length - 1 && (inv ? inv.office.includes(area) : net(i, i + 1) > 0)) pick = i + 1; // Trägheit: höchstens eine Stufe nach oben
    const lv = ladder[pick];
    if (area === 'media') next.media = lv as ClubBusiness['media'];
    else if (area === 'city') next.shops.city = (club.fanBase >= AI_MONEY.CITY_SHOP_FANS || lv === 'none' ? lv : 'none') as ClubBusiness['shops']['city'];
    else if (area === 'online') next.shops.online = lv as ClubBusiness['shops']['online'];
    else next.office[area] = lv as BizLevel;
  }
  // Versicherungsstufen nach Risikofreude (E47 b)
  const ins: BizLevel = st.risk === 'careful' ? 'high' : st.risk === 'mid' ? 'normal' : 'low';
  const capUp = (now: BizLevel, want: BizLevel): BizLevel => { const o = ['low', 'normal', 'high']; const a = o.indexOf(now), w = o.indexOf(want); return (w > a && L.stage === 0 ? o[a + 1] : w > a ? now : want) as BizLevel; };
  next.office.admin = capUp(cur.office.admin, ins);
  next.security = capUp(cur.security, ins);
  // Sportstufen (E47 c, E18): mit Einmalgeld eine Stufe höher, sonst normal; nie unter normal (Langzeit-Test 03.12.2026)
  // K-22: Was einmal bezahlt ist, bleibt, solange der Plan aufgeht
  next.travel = inv && !inv.sport && rich ? cur.travel : capUp(cur.travel, (inv ? inv.sport : freeMoney) ? 'high' : 'normal');
  const eq = ['standard', 'good', 'top'] as const;
  const eqWant = inv ? (inv.sport ? 'top' : rich && cur.equipment === 'top' ? 'top' : 'good') : freeMoney ? 'top' : 'good';
  const ei = eq.indexOf(cur.equipment), ew = eq.indexOf(eqWant);
  next.equipment = ew > ei ? (L.stage === 0 ? eq[ei + 1] : cur.equipment) : eq[Math.max(1, ew)];
  return next;
}


export type RevenueArea = 'sales' | 'marketing' | 'fans' | 'media' | 'city' | 'online';
export const REVENUE_AREAS: RevenueArea[] = ['sales', 'marketing', 'fans', 'media', 'city', 'online'];

/**
 * K-12 (Baustein 7): Einschätzung des Geschäftsführers zur nächsten Stufe eines Ertragsbereichs – Mehrertrag (unscharf, E16) gegen
 * Mehrkosten je Saison, als Spanne. Dieselbe Rechnung wie die Investitionswahl der KI (`aiInvest`).
 */
export function investAdvice(world: World, club: Club, b: InvestBase, area: RevenueArea): { to: string; low: number; high: number } | null {
  const cur = bizOf(club);
  const ladder = area === 'media' ? UP3.media : area === 'city' ? UP3.city : area === 'online' ? UP3.online : UP3.office;
  const now = area === 'media' ? cur.media : area === 'city' ? cur.shops.city : area === 'online' ? cur.shops.online : cur.office[area];
  const i = Math.max(0, ladder.indexOf(now));
  if (i >= ladder.length - 1) return null;
  const patience = club.lead ? stance(club).patience : 4;
  const truth = stepGain(world, club, area, ladder[i], ladder[i + 1], b, patience);
  const gain = estimate(world, club.id, 'income', `invest:${area}:${ladder[i + 1]}`, truth);
  const sd = knowledgeSd(world, club.id, 'income');
  const cost = stepCost(world, club, area, ladder[i], ladder[i + 1]);
  const a = gain * (1 - sd * 1.7) - cost, b2 = gain * (1 + sd * 1.7) - cost;
  return { to: ladder[i + 1], low: Math.min(a, b2), high: Math.max(a, b2) };
}

/** K-12 (Baustein 7): Einschätzungen des Geschäftsführers je Ertragsbereich (nächste Stufe), Grundlage wie in der Sommerplanung */
export function investAdviceAll(world: World, clubId: string): { area: RevenueArea; to: string; low: number; high: number }[] {
  const club = clubOf(world, clubId);
  if (!club) return [];
  const base = investBase(world, club);
  return REVENUE_AREAS.flatMap((area) => { const a = investAdvice(world, club, base, area); return a ? [{ area, ...a }] : []; });
}

/** K-22 L16: Betriebsstufen, deren nächster Schritt sich trägt – Mehrkosten je Saison und Jahre, bis der Mehrertrag sie deckt */
export function officeSteps(world: World, club: Club, b: InvestBase): { area: RevenueArea; cost: number; years: number }[] {
  const patience = stance(club).patience, cur = bizOf(club);
  return REVENUE_AREAS.flatMap((area) => {
    const ladder = area === 'media' ? UP3.media : area === 'city' ? UP3.city : area === 'online' ? UP3.online : UP3.office;
    const now = area === 'media' ? cur.media : area === 'city' ? cur.shops.city : area === 'online' ? cur.shops.online : cur.office[area];
    const i = Math.max(0, ladder.indexOf(now));
    if (i >= ladder.length - 1 || (area === 'city' && club.fanBase < AI_MONEY.CITY_SHOP_FANS)) return [];
    const gain = estimate(world, club.id, 'income', `invest:${area}:${ladder[i + 1]}`, stepGain(world, club, area, ladder[i], ladder[i + 1], b, patience));
    const cost = Math.max(0, stepCost(world, club, area, ladder[i], ladder[i + 1]));
    return gain > cost ? [{ area, cost, years: cost / gain }] : [];
  });
}

/** Grundlagen der Ertragsschätzung für die kommende Saison */
export function investBase(world: World, club: Club): InvestBase {
  const inc = expectedIncome(world, withStartPrices(world, club));
  return { tickets: inc.matchday * 0.7, sponsors: inc.sponsors, shop: expectedShopSeason(world, club), fanBase: club.fanBase, holderShare: holderShare(club) };
}
