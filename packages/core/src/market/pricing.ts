/**
 * Gehaltsmarkt (P-08, Konzept Matthias 07.12.2026): monatliche Preisbildung je Segment, Forderung der Vereinslosen und Abgang.
 *  - Preis je Segment bewegt sich mit dem Druck aus Angeboten gegen verfügbare Spieler und zieht zu den Abschlüssen –
 *    höchstens STEP_MAX je Monat, nur mit Aktivität (sonst bleibt er); Segmente ohne Aktivität folgen geglättet ihren Nachbarn.
 *  - Stärkere Spieler sind in einer Familie nie billiger als schwächere.
 *  - Vereinslose ohne Angebot senken ihre Forderung monatlich bis zum Bodenwert und gehen dann ins Ausland bzw. in tiefere Ligen.
 *  - Startpreise aus der Tabelle (SALARY), Auslandspreis der Ausländer mit Schnittpunkt bei den obersten 15 % der 1. Liga.
 * Mit K-22 (`k22Prices`) ersetzt der Basispreis aus `basePrice.ts` die Formel aus Druck und Zug.
 * Stellschrauben: config/market.ts SALARY_MARKET.
 */
import { marketAge } from '../base/index.ts';
import { YOUNG } from '../config/young.ts';
import type { Player, World } from '@ehm/schema';
import { SALARY_MARKET as SM } from '../config/market.ts';

export { SM as SALARY_MARKET };
import { k22Market, k22Prices, overall, seasonAge, talentStars } from '../base/index.ts';
import { adaptBasePrices, leaveMarket, leavesNow, keepsAsking, lowersAsking, minBasePrice } from './basePrice.ts';
import { BASE_PRICE, TALENT_EXIT } from '../config/k22.ts';
import { SALARY } from '../config/market.ts';
import { levelOfClub } from '../base/index.ts';
import { humanClubIds } from '../base/index.ts';
import { addDays, monthKey } from '../base/index.ts';
import { abroadPrice, BANDS, FAMILIES, priceAt, priceQ, segKey, segmentOf } from './segments.ts';
import { marketPrice, tablePrice, youngPrice } from './valuation.ts';
import { group, isImportDE } from '../base/index.ts';
import { marketNews } from './offers.ts';
import { transferWindowOf } from './window.ts';

/**
 * Erste Preisbildung (Weltaufbau): Inländer-Segmente aus den tatsächlichen Verträgen (Median ab START_MIN Spielern, sonst Tabelle
 * × mittleres Verhältnis Vertrag/Tabelle), stärkere nie billiger; Auslandspreis mit Schnittpunkt bei den obersten 15 % der
 * 1. Liga; Ausländer-Segmente zum Auslandspreis.
 */
export function initSalaryPrices(world: World): World {
  const half = SM.BAND / 2;
  const contracted = world.players.filter((p) => p.contract && !p.youth);
  // Verhältnis tatsächlicher Verträge zur Tabelle (Startwelt ist in die Gehaltsrahmen eingepasst)
  // B-14: Zuschlag junger Spieler wie im Marktpreis (Vorschuss auf das Potenzial), hier mit der Tabelle als Segmentpreis
  const young = (p: Player) => {
    if (marketAge(p.birthDate, world.date) > YOUNG.AGE_U23) return 1;
    const age = marketAge(p.birthDate, world.date), q = priceQ(overall(p));
    const goalie = p.position === 'G', seg = tablePrice(world, q, false, age, goalie);
    return youngPrice(seg, tablePrice(world, Math.max(q, priceQ(p.hidden.potential)), false, age, goalie)) / seg;
  };
  const ratios = contracted.filter((p) => !isImportDE(p)).map((p) => p.contract!.salary / young(p) / Math.max(1, tablePrice(world, priceQ(overall(p)), false, marketAge(p.birthDate, world.date), p.position === 'G'))).sort((a, b) => a - b);
  const k = ratios.length ? ratios[Math.floor(ratios.length / 2)] : 1;
  const seen: Record<string, number[]> = {};
  for (const p of contracted) if (!isImportDE(p)) (seen[segmentOf(world, p)] ??= []).push(p.contract!.salary / young(p));
  const prices: Record<string, number> = {};
  for (const fam of FAMILIES.filter((f) => f.split(':')[1] === 'i')) {
    const ag = fam.split(':')[2] as 'j' | 'b' | 'a';
    const keys = BANDS.map((b) => segKey(b, fam));
    BANDS.forEach((b, i) => {
      const obs = (seen[keys[i]] ?? []).sort((x, y) => x - y);
      prices[keys[i]] = obs.length >= SM.START_MIN ? obs[Math.floor(obs.length / 2)] : tablePrice(world, b + half, false, SM.START_AGE[ag], fam[0] === 'G') * k;
    });
    for (let i = keys.length - 2; i >= 0; i--) prices[keys[i]] = Math.min(prices[keys[i]], prices[keys[i + 1]]);
    for (const key of keys) prices[key] = Math.round(k22Prices() ? Math.max(minBasePrice(), prices[key]) : prices[key]);
  }
  const l1 = contracted.filter((p) => levelOfClub(world, p.contract!.clubId) === 1).map((p) => priceQ(overall(p))).sort((a, b) => a - b);
  const q = l1.length ? l1[Math.min(l1.length - 1, Math.floor(l1.length * (1 - SM.ABROAD_TOP_SHARE)))] : 12;
  const salary = priceAt(prices, q, 'F:i:b') ?? tablePrice(world, q, false, SM.START_AGE.b) * k;
  const w0: World = { ...world, market: { ...world.market, abroadAnchor: { q: Math.round(q * 100) / 100, salary: Math.round(salary) } } };
  for (const fam of FAMILIES.filter((f) => f.split(':')[1] === 'a')) for (const b of BANDS) prices[segKey(b, fam)] = Math.round(Math.max(1, abroadPrice(w0, b + half) * (fam[0] === 'G' ? SALARY.GOALIE : 1)));
  return { ...w0, market: { ...w0.market, salaryPrices: prices, salaryStats: {}, priceMonth: monthKey(world.date) } };
}

/** Steht der Spieler im laufenden Fenster dem Markt zur Verfügung? (vereinslos oder Vertrag läuft vor `forSeason` aus) */
const onMarket = (p: Player, forSeason: number) => !p.youth && !p.nextContract && (!p.contract || p.contract.untilSeason < forSeason);

/** Neue Preise aus Angebot, Nachfrage und Abschlüssen des abgelaufenen Monats (rein) */
export function nextPrices(world: World): Record<string, number> {
  if (k22Prices()) return adaptBasePrices(world);
  const prices = { ...world.market.salaryPrices };
  const stats = world.market.salaryStats ?? {};
  const { forSeason } = transferWindowOf(world);
  const supply: Record<string, number> = {};
  for (const p of world.players) if (onMarket(p, forSeason)) { const k = segmentOf(world, p); supply[k] = (supply[k] ?? 0) + 1; }
  const change: Record<string, number> = {};
  for (const k of Object.keys(prices)) {
    const st = stats[k];
    const act = st ? st.offers + st.deals : 0;
    if (!act) continue;
    const s = supply[k] ?? 0;
    const pressure = SM.SENS * (st.offers - s) / (st.offers + s + 1);
    const pull = st.deals ? SM.DEAL_PULL * (st.ratio / st.deals - 1) : 0;
    change[k] = Math.max(-SM.STEP_MAX, Math.min(SM.STEP_MAX, (pressure + pull) * Math.min(1, act / SM.ACTIVITY_FULL)));
  }
  for (const fam of FAMILIES) {
    // Glättung: Segmente ohne Aktivität folgen ihren Nachbarn
    const keys = BANDS.map((b) => segKey(b, fam));
    const step = keys.map((k, i) => {
      if (change[k] !== undefined) return change[k];
      const near = [keys[i - 1], keys[i + 1]].filter((x) => x && change[x] !== undefined).map((x) => change[x]);
      return near.length ? SM.SMOOTH * near.reduce((t, x) => t + x, 0) / near.length : 0;
    });
    keys.forEach((k, i) => { prices[k] = prices[k] * (1 + step[i]); });
    // Stärkere nie billiger als Schwächere: von oben nach unten begrenzen
    for (let i = keys.length - 2; i >= 0; i--) prices[keys[i]] = Math.min(prices[keys[i]], prices[keys[i + 1]]);
    for (const k of keys) prices[k] = Math.round(prices[k]);
  }
  return prices;
}

/**
 * Monatsabschluss des Gehaltsmarkts: Preise bilden (beim ersten Mal aus der Tabelle), Forderungen der Vereinslosen senken,
 * wer am Bodenwert ohne Angebot bleibt, verlässt die Welt (Ausland bzw. tiefere Ligen). Zähler des Monats zurücksetzen.
 */
export function salaryMarketMonth(world: World): World {
  const month = monthKey(world.date);
  if (world.market.priceMonth === month) return world;
  let w = Object.keys(world.market.salaryPrices ?? {}).length ? world : initSalaryPrices(world);
  if (w !== world) return { ...w, market: { ...w.market, salaryStats: {}, priceMonth: month } };
  const salaryPrices = nextPrices(w);
  w = { ...w, market: { ...w.market, salaryPrices } };
  // Forderung der Vereinslosen ohne offenes Angebot
  const withOffer = new Set(w.market.offers.filter((o) => o.status === 'open').map((o) => o.playerId));
  // Hebel 2a: Abschlüsse der letzten 12 Monate; wer unter den untersten EARLY_EXIT_SHARE liegt, hat keinen Markt
  const since = monthKey(addDays(w.date, -365));
  let recentDeals = (w.market.recentDeals ?? []).filter((d) => d.m >= since);
  const lowEnd: Record<string, number> = {};
  for (const g of ['F', 'D', 'G']) {
    const qs = recentDeals.filter((d) => d.g === g && !d.x).map((d) => d.q).sort((a, b) => a - b);
    if (qs.length >= SM.EARLY_EXIT_MIN) lowEnd[g] = qs[Math.floor(qs.length * SM.EARLY_EXIT_SHARE)];
  }
  const asking: Record<string, number> = {};
  const gone = new Set<string>();
  // K-22 L27: Talente ohne Vertrag hören zum September auf – außer den größten Talenten
  const quit = new Set<string>();
  const prospect = (p: Player) => k22Market() && !p.contract && !isImportDE(p) && seasonAge(p, w.season) <= TALENT_EXIT.MAX_AGE;
  // Wer (z. B. nach einer Vertragsauflösung) noch in einer Aufstellung steht, bleibt bis zur nächsten Aufstellung im Markt
  const lined = new Set<string>();
  const walk = (x: unknown) => { if (typeof x === 'string') lined.add(x); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  for (const c of w.clubs) if (c.matchplan) walk(c.matchplan);
  for (const p of w.players) {
    const cur = w.market.asking?.[p.id] ?? 1;
    if (k22Prices() ? !lowersAsking(w, p) : p.contract || p.nextContract || p.youth || p.tryout) {
      if (k22Prices() && cur < 1 && keepsAsking(w, p)) asking[p.id] = cur;
      continue;
    }
    if (withOffer.has(p.id)) { if (cur < 1) asking[p.id] = cur; continue; }
    if (prospect(p) && month.slice(5) === TALENT_EXIT.MONTH && talentStars(p.hidden.potential) < TALENT_EXIT.KEEP_STARS && !lined.has(p.id)) { quit.add(p.id); continue; }
    const ref = marketPrice(w, p);
    const floor = Math.min(1, Math.max(k22Prices() ? BASE_PRICE.FLOOR : SM.FLOOR, k22Prices() ? SALARY.MIN / Math.max(1, ref) : 0, isImportDE(p) ? abroadPrice(w, priceQ(overall(p))) / Math.max(1, ref) : 0));
    if (cur <= floor + 1e-9 && !p.contract && marketAge(p.birthDate, w.date) >= YOUNG.LEAVE_AGE && !lined.has(p.id) && (!k22Prices() || leavesNow(w, p)) && !(prospect(p) && talentStars(p.hidden.potential) >= TALENT_EXIT.KEEP_STARS)) { gone.add(p.id); continue; }
    const low = lowEnd[group(p.position)];
    const drop = low !== undefined && priceQ(overall(p)) < low ? SM.EARLY_EXIT_DROP : SM.ASK_DROP;
    asking[p.id] = Math.round(Math.max(floor, cur - drop) * 1000) / 1000;
  }
  if (gone.size && k22Prices()) {
    const left = leaveMarket(w, w.players.filter((p) => gone.has(p.id)), (p) => w.market.asking?.[p.id] ?? 1);
    recentDeals = [...recentDeals, ...left.deals];
    w = { ...w, abroad: left.abroad };
  }
  for (const id of quit) gone.add(id);
  let market = { ...w.market, asking, recentDeals, salaryStats: {}, priceMonth: month };
  if (gone.size) {
    for (const clubId of humanClubIds(w)) for (const id of w.scouting[clubId]?.watch ?? []) {
      if (!gone.has(id)) continue;
      const p = w.players.find((x) => x.id === id)!;
      market = marketNews(market, { date: w.date, kind: 'info', mine: true, topic: 'market.league', text: `${p.firstName} ${p.lastName} (Beobachtungsliste) hat keinen Verein gefunden und ${quit.has(id) ? 'hört mit dem Profisport auf' : k22Prices() && marketAge(p.birthDate, w.date) >= BASE_PRICE.RETIRE_AGE ? 'beendet seine Karriere' : 'wechselt ins Ausland'}.` });
    }
    const scouting = Object.fromEntries(Object.entries(w.scouting).map(([id, st]) => [id, st.watch.some((x) => gone.has(x)) ? { ...st, watch: st.watch.filter((x) => !gone.has(x)) } : st]));
    return { ...w, players: w.players.filter((p) => !gone.has(p.id)), market, scouting };
  }
  return { ...w, market };
}
