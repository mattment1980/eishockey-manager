/**
 * T-14 Schicht 6 „Wirtschaft“: Messfühler für die Zeilen der Abdeckungsliste, die `money.ts` und `squads.ts` nicht abdecken
 * (`docs/t14-daten/abdeckung-schicht6.md`, Abschnitt F). Liest die Welt nur. Auswertung: `economyValues.ts`.
 * Eine Zeile je Verein und Saison; Kredite, Strafen und Stufenwechsel zählen von August bis Juli.
 */
import type { Club, VenueLoan, World } from '@ehm/schema';
import {
  CONFIG, SLOT, bizOf, bookRevenue, buildRates, calcSpread, cateringMode, clubOf, contractSquadOf, defaultAssumptions, expectedHomeGame, expectedMedical, leaguesOfLevel, levelOfClub, loanRates, nextLeagueOf, playedLevel, plannedEnd, pricesOf, refPrices, revenueOf, seasonCalc,
  seasonOutlook, seatsOf, venueShortfalls,
} from '@ehm/core';

const STANDS = ['standing', 'seated', 'business'] as const;
export type LoanKind = NonNullable<VenueLoan['kind']> | 'academy';
/** Neuer Kredit: Raten danach vom Umsatz – Halle, Halle und Akademie; Tribünenraten vom Durchschnitt der Liga darunter (ohne Liga darunter vom eigenen Umsatz) */
export type LoanRow = { kind: LoanKind; label: string; perYear: number; hall: number; all: number; down: number; goal: string | null; stage: number; /** Auflage im Mai, die in der kommenden, tieferen Liga nicht gilt (B-60) */ wrong: 0 | 1 };
export type EcoRow = {
  id: string; lv: number;
  /** Ligaebene der Vorsaison; null = neu */
  prev: number | null;
  /** am 1. September: Sparstufe, Saisonziel, Ziel nach Anspruch, Geld und Kader wäre höher gewesen (T-14 S8) */
  sep: {
    stage: number; goal: string | null;
    /** Ticketpreis gegen den üblichen Preis (über alle Plätze) und Änderung gegen die Vorsaison; null = Vorsaison unbekannt */
    price: number; step: -1 | 0 | 1 | null;
    /** Werbeflächen: frei, alle */
    slots: [number, number];
    /** geplant: Tickets und Catering der Hauptrunde, Zuschauer je Heimspiel, Medizin; Aufbau des Polsters; erwarteter Kontostand */
    gate: number; fans: number; medical: number; build: number; planEnd: number | null; lower: number | null;
  } | null;
  /** Hochrechnung Mitte Januar mit der Spanne des Geschäftsführers */
  jan: { mid: number; low: number; high: number } | null;
  /** Sponsorenverträge, die in der Saison vor dem Ende wegfielen */
  quits: number;
  loans: LoanRow[];
  /** Raten am Saisonende: Halle, Halle und Akademie; Restschuld in Raten (€ über alle Jahre) */
  rates: [number, number]; debt: number;
  /** Wechsel zwischen Sparstufe 1 und 2 */
  flap: number;
  sanctions: { block: number; ghost: number };
  waiver: 0 | 1; rescue: 0 | 1;
  /** stillgelegte Stufen am Saisonende */
  dormant: number;
  /** Zuschauer je Heimspiel der Hauptrunde; Catering der Spiele danach (steht im Buch beim übrigen Catering, im Plan der Hauptrunde nicht) */
  came: number | null; postCatering: number;
  /** aus der Abschlussbilanz; null = keine (Abgänger); `gate` = Tickets und Catering der Hauptrunde */
  book: { gate: number; fines: number; release: number; severance: number; admin: number; medical: number; clinic: number; capital: number; playoffs: number; fund: number; fixed: number; grounds: number; revenue: number } | null;
  /** seit der Gegenprüfung (30.12.2026, F11, F17); fehlt in älteren Läufen */
  more?: {
    /** Verträge zum Mindestgehalt am 1. September (A61) */
    minPay: number;
    /** Zuschauerbonus der Sponsoren: geplant am 1. September, erreicht (A45) */
    crowd: [number, number];
    /** Hauptrunde: Catering je Zuschauer (€); Pacht statt Eigenbetrieb (A41) */
    perHead: number | null; lease: 0 | 1;
    /** Anteil der Sitzplätze an Sitz- und Stehplätzen am Saisonende */
    seated: number;
    /** Zuschuss des Konzerns beantragt, Spendenaufruf (A49) */
    corp: 0 | 1; fans: 0 | 1;
  };
};

const FIXED = ['arena', 'gameday', 'security', 'fees', 'travel', 'equipment', 'license', 'office', 'marketing', 'sales', 'fancare', 'mediaTeam', 'venue'];
const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0);
const mean = (xs: number[]) => (xs.length ? sum(xs) / xs.length : NaN);
const empty = (id: string, lv: number, prev: number | null): EcoRow => ({
  id, lv, prev, sep: null, jan: null, quits: 0, loans: [], rates: [0, 0], debt: 0, flap: 0, sanctions: { block: 0, ghost: 0 }, waiver: 0, rescue: 0, dormant: 0, came: null, postCatering: 0, book: null,
  more: { minPay: 0, crowd: [0, 0], perHead: null, lease: 0, seated: 0, corp: 0, fans: 0 },
});
/** Zuschauerbonus der laufenden Sponsorenverträge bei dieser Auslastung */
const crowdBonus = (w: World, c: Club, fill: number) => sum(c.sponsors.deals.filter((d) => d.untilSeason >= w.season).flatMap((d) => d.bonuses).filter((b) => b.kind === 'attendance' && fill >= (b.threshold ?? 1)).map((b) => b.amount));

/** Ticketpreis gegen den üblichen Preis, gewichtet nach Plätzen */
function priceLevel(w: World, c: Club): number {
  const p = pricesOf(c), ref = refPrices(c, levelOfClub(w, c.id)), seats = seatsOf(c);
  return sum(STANDS.map((s) => seats[s] * p[s])) / Math.max(1, sum(STANDS.map((s) => seats[s] * ref[s])));
}
const averagePrice = (c: Club) => { const p = pricesOf(c), seats = seatsOf(c); return sum(STANDS.map((s) => seats[s] * p[s])) / Math.max(1, sum(STANDS.map((s) => seats[s]))); };

/** Durchschnittsumsatz der Liga unter der kommenden Liga des Vereins; ohne gespielte Liga darunter der eigene (wie `standLoanSafe`) */
function revenueBelow(w: World, c: Club): number {
  const below = new Set(leaguesOfLevel(w, nextLeagueOf(w, c.id).level + 1).map((l) => l.id)), xs = w.clubs.filter((x) => x.matchplan && below.has(x.leagueId)).map(revenueOf);
  return xs.length ? mean(xs) : revenueOf(c);
}

export function economyCollector() {
  const rows = new Map<string, EcoRow>(), prices = new Map<string, { season: number; price: number }>(), done = new Set<string>();
  const row = (w: World, id: string): EcoRow => {
    const k = `${w.season}|${id}`;
    let r = rows.get(k);
    if (!r) rows.set(k, r = empty(id, levelOfClub(w, id), playedLevel(w, id, w.season - 1)));
    return r;
  };
  const september = (w: World) => {
    for (const c of w.clubs) {
      if (!c.matchplan) continue;
      const r = row(w, c.id), x = expectedHomeGame(w, c), homes = w.competitions.flatMap((k) => k.fixtures).filter((f) => f.stage === 'regular' && f.home === c.id).length;
      const price = averagePrice(c), old = prices.get(c.id), taken = new Set(c.sponsors.deals.filter((d) => d.untilSeason >= w.season).map((d) => d.slot));
      prices.set(c.id, { season: w.season, price });
      r.lv = levelOfClub(w, c.id);
      r.sep = {
        stage: c.lead?.stage ?? 0, goal: c.seasonGoal, price: priceLevel(w, c), step: old?.season === w.season - 1 ? (Math.sign(Math.round((price - old.price) * 100)) as -1 | 0 | 1) : null,
        slots: [Object.keys(SLOT).filter((s) => !taken.has(s as never)).length, Object.keys(SLOT).length],
        gate: homes * (x.tickets + x.cateringIncome), fans: x.fans, medical: expectedMedical(w, c), build: c.plan?.season === w.season ? c.plan.money.build : 0, planEnd: c.lead ? plannedEnd(c) : null, lower: c.lead?.lower ?? null,
      };
      r.more!.minPay = contractSquadOf(w, c.id).filter((p) => p.contract && p.contract.salary <= CONFIG.YOUTH.SALARY).length;
      r.more!.crowd[0] = crowdBonus(w, c, x.fans / Math.max(1, c.arena.capacity));
    }
  };
  const january = (w: World) => {
    for (const c of w.clubs) {
      if (!c.matchplan) continue;
      const mid = seasonOutlook(w, c), x = calcSpread(w, c.id, seasonCalc(w, c.id, defaultAssumptions(c), 'rest'));
      row(w, c.id).jan = { mid, low: mid + x.low - x.mid, high: mid + x.high - x.mid };
    }
  };
  return {
    /** nach jedem Schritt (Spieltag oder Sommertag); `before` = Welt davor */
    step(before: World, w: World): void {
      const old = new Map(before.clubs.map((c) => [c.id, c]));
      for (const c of w.clubs) {
        const o = old.get(c.id);
        if (!c.matchplan || !o?.matchplan || o === c) continue;
        // Buchungen des Sommers gehören zur Saison, in der sie entschieden wurden
        const r = row(before, c.id), rev = revenueOf(c), next = nextLeagueOf(w, c.id).level;
        const added = [
          ...(c.venue.loans.length > o.venue.loans.length ? c.venue.loans.filter((l) => !o.venue.loans.includes(l) && !o.venue.loans.some((x) => x.label === l.label && x.fromSeason === l.fromSeason && x.perYear === l.perYear)).map((l) => ({ kind: (l.kind ?? 'hall') as LoanKind, label: l.label, perYear: l.perYear })) : []),
          ...(c.academy.loans.length > o.academy.loans.length ? c.academy.loans.slice(o.academy.loans.length).map((l) => ({ kind: 'academy' as LoanKind, label: l.kind, perYear: l.perYear })) : []),
        ];
        for (const l of added) r.loans.push({
          ...l, hall: loanRates(c.venue, w.season) / rev, all: buildRates(c, w.season) / rev, down: loanRates(c.venue, w.season, 'stand') / revenueBelow(w, c), goal: c.plan?.goal ?? c.seasonGoal, stage: c.lead?.stage ?? 0,
          wrong: l.kind === 'licence' && before.season === w.season && next > levelOfClub(w, c.id) && !venueShortfalls(o, next).length ? 1 : 0,
        });
        const a = o.lead?.stage ?? 0, b = c.lead?.stage ?? 0;
        if ((a === 1 && b >= 2) || (a >= 2 && b === 1)) r.flap++;
        const s = bizOf(c).sanction;
        if (s && s !== bizOf(o).sanction) r.sanctions[s]++;
        if (c.finances.rescue?.season === before.season) { r.rescue = 1; if (c.finances.rescue.waiverShare > 0) r.waiver = 1; }
        if (before.season === w.season) r.quits += o.sponsors.deals.filter((d) => d.untilSeason > w.season && !c.sponsors.deals.some((x) => x.id === d.id)).length;
      }
      const sep = `${w.season}-09-01`, jan = `${w.season + 1}-01-15`;
      if (w.date >= sep && !done.has(sep)) { done.add(sep); september(w); }
      if (w.date >= jan && before.season === w.season && !done.has(jan)) { done.add(jan); january(w); }
    },
    /** nach dem letzten Spiel, vor der Sommerpause */
    end(w: World): void {
      for (const c of w.clubs) {
        if (!c.matchplan) continue;
        const r = row(w, c.id), games = c.stadium.games.filter((g) => !g.playoffs), d = c.venue.dormant;
        r.rates = [loanRates(c.venue, w.season), buildRates(c, w.season)];
        r.debt = sum([...c.venue.loans, ...c.academy.loans].map((l) => l.perYear * Math.max(0, l.untilSeason - w.season)));
        r.dormant = (d ? sum(Object.values(d).filter((x): x is number => typeof x === 'number')) : 0) + (c.academy.dormant ? sum(Object.values(c.academy.dormant).filter((x): x is number => typeof x === 'number')) : 0);
        r.postCatering = sum(c.stadium.games.filter((g) => g.playoffs).map((g) => g.catering));
        r.came = games.length ? mean(games.map((g) => sum(STANDS.map((s) => g.attendance[s])))) : null;
        const seats = seatsOf(c), crowd = c.finances.attendance, more = r.more!;
        more.crowd[1] = crowdBonus(w, c, crowd.length ? mean(crowd) / Math.max(1, c.arena.capacity) : 0);
        more.perHead = r.came ? sum(games.map((g) => g.catering)) / (r.came * games.length) : null;
        more.lease = cateringMode(c) === 'lease' ? 1 : 0;
        more.seated = seats.seated / Math.max(1, seats.seated + seats.standing);
        more.corp = c.backer.corp === w.season ? 1 : 0; more.fans = c.backer.donation === w.season ? 1 : 0;
      }
    },
    /** nach der Sommerpause: Abschlussbilanz der Saison steht */
    closed(w: World, season: number): EcoRow[] {
      const out: EcoRow[] = [];
      for (const [k, r] of rows) {
        const s = Number(k.split('|')[0]);
        if (s > season) continue;
        rows.delete(k);
        if (s !== season || !r.sep) continue;
        const h = clubOf(w, r.id)?.finances.history.find((x) => x.season === season);
        if (h) {
          const i = (c: string) => h.items[c] ?? 0, d = (c: string, x: string) => h.details?.[c]?.[x] ?? 0;
          r.book = {
            gate: i('tickets') + i('catering') - r.postCatering, fines: -i('fines'), release: -d('salaries', 'release'), severance: -d('staff', 'severance'), admin: -i('admin'), medical: -i('medical'), clinic: -d('medical', 'clinic'), capital: i('startCapital'),
            playoffs: i('playoffs'), fund: i('youthFund') + d('license', 'importLevy'), fixed: -sum(FIXED.map(i)), grounds: -d('grounds', 'build'), revenue: bookRevenue(h.items),
          };
        }
        out.push(r);
      }
      return out;
    },
  };
}
