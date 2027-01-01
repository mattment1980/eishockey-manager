/**
 * T-14 Schicht 5, Block 1 „Geld“: Budgetnutzung, Finanzplan gegen Ergebnis und Herkunft des Überschusses je Verein und Saison
 * (Abdeckungsliste A1, A3–A5, A7, K6, K9, K12–K14, K23, K49, K52). Liest die Welt nur. Beträge in €, Kosten negativ.
 * Zerlegung (K52 c): Überschuss = geplanter Überschuss + Abweichung je Posten – geht je Verein genau auf (`split`, `off`).
 */
import type { Club, World } from '@ehm/schema';
import { CONFIG, CORE_STAFF_ROLES, FIT_ROLES, hasPatron, actionShare, clubOf, estimate, expectedIncome, expectedPostRounds, frameUse, levelOfClub, playerIndex, plannedEnd, postPlan, loanedPay, signedFor, sponsorAnnual, staffOfClub, teamStrength, toDisplay1 } from '@ehm/core';
import type { Run, Season } from './analyse.ts';
import type { Measures } from './verdict.ts';

/** Posten der Zerlegung: erst Einnahmen, dann Kosten; `matchday` = Zuschauer mit Playoffs, Catering und Fanshop abzüglich Wareneinsatz */
export const MONEY_PARTS = {
  matchday: 'Zuschauer, Playoffs, Catering, Fanshop', sponsors: 'Sponsoren mit Boni', media: 'Medien', mediaOwn: 'eigene Medien', youthFund: 'Nachwuchsförderung',
  venue: 'Logen und Vermietung', subsidy: 'Zuschüsse', players: 'Spielergehälter', fees: 'Abfindungen, Beraterhonorare', staff: 'Personal', bonus: 'Prämien', other: 'übrige Kosten',
} as const;
export type MoneyPart = keyof typeof MONEY_PARTS;
export type MoneySplit = Record<MoneyPart, number>;
/** Einnahmen im Einzelnen (K52 b) */
export const MONEY_SOURCES: Record<string, string> = {
  standing: 'Tickets Stehplatz', seated: 'Tickets Sitzplatz', business: 'Tickets VIP', seasonStanding: 'Dauerkarten Stehplatz', seasonSeated: 'Dauerkarten Sitzplatz', seasonBusiness: 'Dauerkarten VIP',
  ticketsRest: 'Tickets übrige', playoffs: 'Playoffs', catering: 'Catering', merch: 'Fanshop', sponsors: 'Sponsoren', sponsorBonus: 'Sponsorenboni', media: 'Medien', mediaOwn: 'eigene Medien',
  youthFund: 'Nachwuchsförderung', subsidy: 'Zuschüsse', loges: 'Logen', rental: 'Vermietung',
};
export type Used = [bound: number, budget: number];
export type MoneyRow = {
  id: string; lv: number;
  /** gebundene Gehälter und Spielerbudget am 31. Juli davor und am 1. September; null = nicht gemessen */
  useJul: Used | null; useSep: Used | null;
  /** Zusatzpersonal der neuen Saison (L17, L69): Gehälter laut Plan am 31. Juli und bezahlt am 1. August; fehlt ohne Plan */
  staffExtra?: [planned: number, paid: number] | null;
  /** Kernrollen und Mäzen am 1. August (L81, L82): ersetzt laut Plan, ganzer Staff geplant und bezahlt, Rollen ohne Besetzung, Ausgleich in €; null = kein Mäzen */
  august?: { fit: 0 | 1; planned: number; paid: number; vacant: number; relief: number | null };
  /** Kaderstärke minus geplante Stärke im September */
  strGap: number | null;
  /** endgültiges Planziel unter dem vom Saisonende */
  lowered: boolean | null;
  /** erwarteter Kontostand zum Saisonende laut Vereinsführung (September), Unter- und Obergrenze */
  planEnd: number | null; lower: number | null; upper: number | null;
  /** Ausgaben für Halle und Gelände (Bau, Kreditraten, Unterhalt des Geländes), positiv; fehlt in Läufen vor A-140 */
  build?: number;
  /** Personal ÷ Gehaltsrahmen am letzten Spieltag */
  frameEnd: number | null;
  plan: MoneySplit | null; ist: MoneySplit; src: Record<string, number>;
  /** Konto zu Beginn und Ende; Umsatz ohne Zuschüsse; Etat; Spielergehälter der Saison */
  start: number; end: number; revenue: number; budget: number; salaries: number;
  /** Kosten ohne eigenen Posten in `ist` (L60) */
  extra?: { camp: number; fines: number; /** Sponsorentermine und -aktionen */ act: number; /** bezahlte Anträge und Kurz-Trainingslager (L68); fehlt ohne Abschlussbilanz */ season?: number };
  /** geplant am 1. September: Tickets nach der Hauptrunde, Sponsorenaktionen (L65, L66) */
  exp?: { po: number; act: number; /** Rücklage für die Saison (L68) */ season?: number } | null;
  /** Geld ohne Buchung (Rundung, sonst Fehler) */
  off: number;
  /** 1 = keine Abschlussbilanz (Abstieg in die Regionalliga, Insolvenz): Stand vom letzten Spieltag */
  open: 0 | 1;
};

const sum = (o: Record<string, number>) => Object.values(o).reduce((t, v) => t + v, 0);
const PLAYER_GROUPS = ['G', 'D', 'F'];
const GOALS = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
type Closed = Club['finances']['history'][number];

/** Summen eines Monatsbuchs wie in der Abschlussbilanz */
export function ledgerSums(ledger: Club['finances']['ledger']): Pick<Closed, 'items'> & { details: NonNullable<Closed['details']> } {
  const items: Record<string, number> = {}, details: NonNullable<Closed['details']> = {};
  for (const m of ledger) {
    for (const [k, v] of Object.entries(m.items)) items[k] = (items[k] ?? 0) + v;
    for (const [cat, parts] of Object.entries(m.details ?? {})) for (const [k, v] of Object.entries(parts)) (details[cat] ??= {})[k] = (details[cat][k] ?? 0) + v;
  }
  return { items, details };
}

/** Gebuchte Posten einer Saison; jede Buchung landet genau einmal */
export function split(h: Pick<Closed, 'items' | 'details'>): MoneySplit {
  const i = (k: string) => h.items[k] ?? 0, d = (cat: string, k: string) => h.details?.[cat]?.[k] ?? 0;
  const base = PLAYER_GROUPS.reduce((t, k) => t + d('salaries', k), 0), fees = h.details?.salaries ? i('salaries') - base : 0;
  const wages = i('salaries') - fees, social = h.details?.social ? d('social', 'players') : (i('social') * wages) / Math.min(-1, wages + i('staff'));
  const out: MoneySplit = {
    matchday: i('tickets') + i('playoffs') + i('catering') + i('merch') + i('matchday'), sponsors: i('sponsors'), media: i('media'), mediaOwn: i('mediaOwn'),
    youthFund: i('youthFund') + d('license', 'importLevy'), venue: i('loges') + i('rental'), subsidy: i('subsidy'),
    players: wages + i('perks') + social, fees, staff: i('staff') + i('social') - social, bonus: i('bonus'), other: 0,
  };
  out.other = sum(h.items) - sum(out);
  return out;
}

/** Einnahmen nach Quelle; Tickets nach Platzkategorie */
export function sources(h: Pick<Closed, 'items' | 'details'>): Record<string, number> {
  const t = h.details?.tickets ?? {}, seats = ['standing', 'seated', 'business', 'seasonStanding', 'seasonSeated', 'seasonBusiness'];
  const i = (k: string) => h.items[k] ?? 0, bonus = h.details?.sponsors?.bonus ?? 0;
  const out: Record<string, number> = Object.fromEntries(seats.map((k) => [k, t[k] ?? 0]));
  return { ...out, ticketsRest: i('tickets') - sum(out), playoffs: i('playoffs'), catering: i('catering'), merch: i('merch'), sponsors: i('sponsors') - bonus, sponsorBonus: bonus,
    media: i('media'), mediaOwn: i('mediaOwn'), youthFund: i('youthFund'), subsidy: i('subsidy'), loges: i('loges'), rental: i('rental') };
}

/** Finanzplan der Saison in denselben Posten; Playoffs plant der Verein abzüglich ihrer Kosten – hier stehen sie wie im Buch bei den übrigen Kosten */
export function planSplit(w: World, c: Club): MoneySplit | null {
  const p = c.plan;
  if (!p || p.season !== w.season) return null;
  const inc = expectedIncome(w, c, p.goal), est = (k: string, v: number) => estimate(w, c.id, 'income', k, v), soc = 1 + CONFIG.COSTS.SOCIAL;
  const staff = p.money.staffCore + p.money.staffExtra;
  return {
    matchday: est('matchday', inc.matchday) + inc.playoffs + inc.playoffCosts, sponsors: inc.sponsors - inc.freeSlots + est('freeSlots', inc.freeSlots), media: inc.media, mediaOwn: inc.mediaOwn,
    youthFund: inc.youthFund, venue: inc.rental, subsidy: p.money.backer + (c.backer.relief?.season === w.season ? c.backer.relief.amount : 0), players: -(p.frame - staff) * soc, fees: 0, staff: -staff * soc, bonus: -p.money.bonuses, other: -p.money.otherCosts - inc.playoffCosts,
  };
}

const use = (w: World, c: Club): Used | null => (c.plan && c.plan.players > 0 ? [signedFor(w, c.id, c.plan.season).reduce((t, x) => t + x.salary, loanedPay(w, c.id, c.plan.season)), c.plan.players] : null);

/** Kernrollen, die der Verein vor dem Saisonwechsel besetzt hatte und danach nicht */
const vacated = (before: World, w: World, id: string): number => { const now = new Set(staffOfClub(w, id).map((s) => s.role)); return FIT_ROLES.filter((r) => !now.has(r) && staffOfClub(before, id).some((s) => s.role === r)).length; };
const extraStaff = (w: World, id: string): number => staffOfClub(w, id).filter((s) => !CORE_STAFF_ROLES.includes(s.role)).reduce((t, s) => t + s.contract!.salary, 0);

export function moneyCollector() {
  const jul = new Map<string, Used | null>(), staff = new Map<string, [number, number]>();
  type Sep = Pick<MoneyRow, 'useSep' | 'strGap' | 'lowered' | 'planEnd' | 'lower' | 'upper' | 'plan' | 'exp'>;
  const sep = new Map<string, Sep>(), end = new Map<string, Pick<MoneyRow, 'lv' | 'frameEnd'>>(), stand = new Map<string, { h: Closed; prev: Closed | undefined }>();
  const august = new Map<string, NonNullable<MoneyRow['august']>>();
  const done = new Set<string>();
  const key = (season: number, id: string) => `${season}|${id}`;
  const clubs = (w: World) => w.clubs.filter((c) => c.matchplan);
  return {
    /** nach jedem Schritt (Spieltag oder Sommertag); `before` = Welt davor */
    step(before: World, w: World): void {
      // Saisonwechsel: letzter Stand mit den Verträgen der alten Saison = 31. Juli
      if (w.season !== before.season) for (const c of clubs(before)) if (c.plan?.season === w.season) {
        jul.set(key(w.season, c.id), use(before, c));
        if (clubOf(w, c.id)?.matchplan) staff.set(key(w.season, c.id), [c.plan.money.staffExtra, extraStaff(w, c.id)]);
        const now = clubOf(w, c.id);
        if (now?.matchplan) august.set(key(w.season, c.id), { fit: c.plan.staffFit ? 1 : 0, planned: c.plan.money.staffCore + c.plan.money.staffExtra, paid: staffOfClub(w, c.id).reduce((t, s) => t + s.contract!.salary, 0), vacant: vacated(before, w, c.id), relief: hasPatron(now) ? now.backer.relief?.season === w.season ? now.backer.relief.amount : 0 : null });
      }
      const tag = `${w.season}-09-01`;
      if (w.date < tag || done.has(tag)) return;
      done.add(tag);
      const byId = playerIndex(w);
      for (const c of clubs(w)) {
        const p = c.plan?.season === w.season ? c.plan : null;
        sep.set(key(w.season, c.id), {
          useSep: p ? use(w, c) : null, strGap: p ? toDisplay1(teamStrength(c.matchplan!, byId)) - p.strength : null,
          lowered: p?.announced ? GOALS.indexOf(p.goal) < GOALS.indexOf(p.announced) : null,
          // Die Rücklage für die Saison (L68) wird noch ausgegeben: erwartet wird das Konto danach
          planEnd: c.lead ? plannedEnd(c) : null, lower: c.lead?.lower ?? null, upper: c.lead?.upper ?? null, plan: planSplit(w, c),
          exp: p ? { po: postPlan(w, c, expectedPostRounds(w, c, p.goal)).tickets, act: sponsorAnnual(c, w.season) * actionShare(c), season: p.money.inSeason ?? 0 } : null,
        });
      }
    },
    /** nach dem letzten Spiel, vor der Sommerpause */
    end(w: World): void {
      for (const c of clubs(w)) {
        end.set(key(w.season, c.id), { lv: levelOfClub(w, c.id), frameEnd: frameUse(w, c) });
        // Wer danach die drei Ligen verlässt, bekommt keine Abschlussbilanz: Stand des Monatsbuchs festhalten
        const f = c.finances;
        stand.set(key(w.season, c.id), { h: { season: w.season, budget: f.budget, salaryBudget: f.salaryBudget, balance: f.balance, ...ledgerSums(f.ledger) }, prev: f.history.find((x) => x.season === w.season - 1) });
      }
    },
    /** nach der Sommerpause: Abschlussbilanz der Saison steht */
    closed(w: World, season: number): MoneyRow[] {
      const out: MoneyRow[] = [];
      for (const [k, e] of end) {
        const [s, id] = k.split('|');
        if (Number(s) !== season) continue;
        end.delete(k);
        const hist = clubOf(w, id)?.finances.history ?? [], i = hist.findIndex((h) => h.season === season), last = stand.get(k)!;
        const open = i < 0, h0 = open ? last.h : hist[i];
        // Startkapital eines neuen Vereins (B-59) zählt zum Konto am Anfang, nicht zu Umsatz oder Ergebnis
        const { startCapital: capital = 0, ...items } = h0.items, h = { ...h0, items };
        stand.delete(k);
        const total = sum(h.items), prev = open ? last.prev : hist[i - 1], x = sep.get(k);
        out.push({
          id, ...e, useJul: jul.get(k) ?? null, staffExtra: staff.get(k) ?? null, ...(august.has(k) ? { august: august.get(k)! } : {}), ...(x ?? { useSep: null, strGap: null, lowered: null, planEnd: null, lower: null, upper: null, plan: null }),
          ist: split(h), src: sources(h), extra: { camp: h.details?.travel?.camp ?? 0, fines: h.items.fines ?? 0, act: h.details?.sponsors?.event ?? 0, season: h.inSeason }, start: prev?.season === season - 1 ? prev.balance + capital : h.balance - total, end: h.balance,
          revenue: Object.entries(h.items).reduce((t, [c, v]) => t + (v > 0 && c !== 'subsidy' ? v : 0), 0), budget: h.budget, salaries: -(h.items.salaries ?? 0), build: -(h.items.build ?? 0) - (h.items.grounds ?? 0),
          off: prev?.season === season - 1 ? h.balance - prev.balance - capital - total : 0, open: open ? 1 : 0,
        });
        jul.delete(k); sep.delete(k); staff.delete(k); august.delete(k);
      }
      return out;
    },
  };
}

// ---------------------------------------------------------------- Auswertung

const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
/** Stelle `q` (0–1) der sortierten Werte */
export const quantile = (xs: number[], q: number) => { if (!xs.length) return NaN; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
const share = <X>(xs: X[], f: (x: X) => boolean) => (xs.length ? (100 * xs.filter(f).length) / xs.length : NaN);
const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null && Number.isFinite(x));
/** Nutzung einer Gruppe in %: Summe der gebundenen Gehälter ÷ Summe der Budgets */
export function usedShare(rows: MoneyRow[], k: 'useJul' | 'useSep'): number {
  const xs = rows.map((r) => r[k]).filter((x): x is Used => !!x);
  return xs.length ? (100 * xs.reduce((t, x) => t + x[0], 0)) / xs.reduce((t, x) => t + x[1], 0) : NaN;
}

export const total = (s: MoneySplit) => sum(s);
export const rowsOf = (s: Season, lv: number): MoneyRow[] => (s.money ?? []).filter((r) => r.lv === lv);
/** Vereine nach Umsatz, höchster zuerst */
export const byRevenue = (rows: MoneyRow[]) => [...rows].sort((a, b) => b.revenue - a.revenue);
/** vier Reichste und die Mitte der Liga (alle zwischen den vier Reichsten und den vier Ärmsten) */
export function richAndMiddle(rows: MoneyRow[]): { rich: MoneyRow[]; middle: MoneyRow[]; poor: MoneyRow[] } {
  const s = byRevenue(rows);
  return { rich: s.slice(0, 4), middle: s.slice(4, -4), poor: s.slice(-4) };
}
/** Zusatzpersonal gilt als getroffen, wenn es höchstens um diesen Anteil am Umsatz vom Plan abweicht: Neue verdienen je nach Können etwas mehr oder weniger als das übliche Gehalt im Plan (A-121) */
const STAFF_OFF = 0.01;
/** gezählte Saisons (ohne die erste, wie in den anderen Schichten) */
const counted = (r: Run) => r.data.slice(r.data.length > 1 ? 1 : 0);

/** Zielwerte der Zeilen `km…` einer Ligaebene; ohne Messfühler NaN */
export const moneyValues = (runs: Run[], lv: number): Record<string, number> => moneyMeasures(runs, lv).v;
/** dazu die Fallzahl jeder Quote */
export function moneyMeasures(runs: Run[], lv: number): Measures {
  const seasons = runs.flatMap((r) => counted(r).map((s) => rowsOf(s, lv))).filter((x) => x.length);
  const rows = seasons.flat();
  if (!rows.length) return { v: {}, n: {} };
  // ab Saison 3 (E1, E3)
  const later = runs.flatMap((r) => r.data.slice(2).map((s) => rowsOf(s, lv))).filter((x) => x.length);
  const rich = later.flatMap((x) => richAndMiddle(x).rich);
  const planGap = rows.filter((r) => r.planEnd !== null).map((r) => (100 * (r.end - r.planEnd!)) / Math.max(1, r.revenue));
  const ratio = (x: MoneyRow[], f: (r: MoneyRow) => number) => Math.max(...x.map(f)) / Math.max(1, Math.min(...x.map(f)));
  const settled = (r: Run, i: number) => { const was = new Set(rowsOf(r.data[i - 1], lv).map((m) => m.id)); return rowsOf(r.data[i], lv).filter((m) => was.has(m.id)); };
  /** Vereine je Staffel und Saison: In Liga 3 spielen Nord und Süd getrennt (A-119); `old` = ohne Neulinge der Ligaebene */
  const groups = (old = false) => runs.flatMap((r) => r.data.flatMap((s, i) => {
    if (i === 0 && r.data.length > 1) return [];
    const lid = new Map(s.clubs.map((c) => [c.id, (c as { lid?: string }).lid ?? '']));
    const xs = old && i ? settled(r, i) : rowsOf(s, lv), ids = [...new Set(xs.map((m) => lid.get(m.id) ?? ''))];
    return ids.map((k) => xs.filter((m) => (lid.get(m.id) ?? '') === k));
  }));
  // Trend der Spreizung je Welt: Mittel der letzten drei Saisons gegen Saison 2 bis 4, je Staffel. Platz 2–5 gegen die letzten fünf vor dem Letzten –
  // der Reichste und der Ärmste sind Einzelfälle, über sie wacht `kmBudgetGap` (A-127)
  const midRatio = (x: MoneyRow[], f: (r: MoneyRow) => number) => { const s = x.map(f).sort((a, b) => b - a); return s.length < 11 ? NaN : mean(s.slice(1, 5)) / Math.max(1, mean(s.slice(-6, -1))); };
  const trend = (f: (r: MoneyRow) => number, late = false) => mean(runs.flatMap((r) => {
    const n = r.data.length;
    if (n < (late ? 8 : 7)) return [];
    const lidOf = (i: number) => new Map(r.data[i].clubs.map((c) => [c.id, (c as { lid?: string }).lid ?? '']));
    const groupsAt = (i: number) => { const lid = lidOf(i), g = new Map<string, MoneyRow[]>(); for (const m of rowsOf(r.data[i], lv)) { const k = lid.get(m.id) ?? ''; g.set(k, [...(g.get(k) ?? []), m]); } return g; };
    const spread = (at: number[], k: string) => mean(at.map((i) => midRatio(groupsAt(i).get(k) ?? [], f)).filter(Number.isFinite));
    const ch = mean([...groupsAt(1).keys()].map((k) => 100 * (spread([n - 3, n - 2, n - 1], k) / spread(late ? [n - 6, n - 5, n - 4] : [1, 2, 3], k) - 1)).filter(Number.isFinite));
    return Number.isFinite(ch) ? [ch] : [];
  }));
  // Liga 3 baut bis Saison 6 zu volle Startkonten ab, das ist gewollt: gewertet wird ab Saison 7 (A-129)
  const part = (from: number, to?: number) => runs.flatMap((r) => r.data.slice(from, to).flatMap((s) => rowsOf(s, lv)));
  const surplus = (xs: MoneyRow[]) => (xs.length ? (100 * xs.reduce((t, r) => t + total(r.ist), 0)) / Math.max(1, xs.reduce((t, r) => t + r.revenue, 0)) : NaN);
  const settledRows = lv === 3 ? part(6) : rows;
  // Mäzenvereine und ihre Bauaufträge im Sommer nach der Saison (A-124)
  const patronBuilds = runs.flatMap((r) => counted(r).flatMap((s) => { const o = (s as { venueOrders?: { id: string }[] }).venueOrders; return o ? rowsOf(s, lv).filter((m) => m.august && m.august.relief !== null).map((m) => o.some((x) => x.id === m.id)) : []; }));
  // gemeinsames Wachstum (Entscheidung 2): Summe der Liga, letzte Saison gegen Saison 3, je Welt
  const grown = (f: (r: MoneyRow) => number) => mean(runs.flatMap((r) => { const a = growth(r, lv, f), x = a[2], y = a.at(-1); return a.length > 3 && x && y ? [100 * (y / x - 1)] : []; }));
  // Konto der vier Reichsten (K35 d): letzte Saison gegen fünf Saisons davor, frühestens Saison 3
  const richTrend = mean(runs.flatMap((r) => { const at = (i: number) => { const x = r.data[i] ? richAndMiddle(rowsOf(r.data[i], lv)).rich : []; return x.length ? (100 * x.reduce((t, m) => t + m.end, 0)) / Math.max(1, x.reduce((t, m) => t + m.revenue, 0)) : NaN; }, d = at(r.data.length - 1) - at(r.data.length - 6); return r.data.length >= 8 && Number.isFinite(d) ? [d] : []; }));
  // dasselbe über den ganzen Lauf: Mittel der letzten drei Saisons gegen Saison 2 bis 4 (A-140)
  const richLong = mean(runs.flatMap((r) => {
    const n = r.data.length, at = (i: number) => { const s = richAndMiddle(rowsOf(r.data[i], lv)).rich.map((m) => (100 * m.end) / Math.max(1, m.revenue)).sort((a, b) => a - b); return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2; };
    const d = n < 7 ? NaN : mean([n - 3, n - 2, n - 1].map(at)) - mean([1, 2, 3].map(at));
    return Number.isFinite(d) ? [d] : [];
  }));
  // Verteilung des Reichtums (Schicht 7): ein Verein, zwei oder alle?
  const over = (x: MoneyRow[], part: number) => x.filter((r) => r.end > part * Math.max(1, r.revenue)).length;
  const held = later.map((x) => { const all = x.reduce((t, r) => t + Math.max(0, r.end), 0); return all ? (100 * Math.max(0, ...x.map((r) => r.end))) / all : NaN; }).filter(Number.isFinite);
  const built = rows.filter((r) => r.build !== undefined);
  // reich und erfolglos: Konto über 30 % vom Umsatz, zwei Saisons in Folge ohne Playoffs
  const idle: boolean[] = [];
  for (const r of runs) counted(r).forEach((s, i, all) => { if (!i) return; for (const m of rowsOf(s, lv)) { const at = (x: Season) => x.clubs.find((c) => c.id === m.id) as { post?: number } | undefined, a = at(all[i - 1]), b = at(s); if (a?.post !== undefined && b?.post !== undefined) idle.push(m.end > 0.3 * m.revenue && !a.post && !b.post); } });
  const aug = rows.flatMap((r) => (r.august ? [r.august] : []));
  const staffed = rows.filter((r) => r.staffExtra), sumOf = (xs: MoneyRow[], i: 0 | 1) => xs.reduce((t, r) => t + r.staffExtra![i], 0), pctOf = (a: number, b: number) => (b ? a / b : NaN);
  const have = (f: (r: MoneyRow) => unknown, xs = rows) => xs.filter((r) => f(r) !== null).length;
  /** Kosten der Liga vom Umsatz (positiv = Ausgabe) */
  const cost = (f: (r: MoneyRow) => number) => (-100 * rows.reduce((t, r) => t + f(r), 0)) / Math.max(1, rows.reduce((t, r) => t + r.revenue, 0));
  /** Summe geplant ÷ Summe gebucht, nur Vereine mit Plan */
  const planned = (a: (r: MoneyRow) => number | undefined, b: (r: MoneyRow) => number | undefined) => { const x = rows.filter((r) => a(r) !== undefined); return x.reduce((t, r) => t + a(r)!, 0) / (x.reduce((t, r) => t + (b(r) ?? 0), 0) || NaN); };
  const v = {
    kmUseJul: usedShare(rows, 'useJul'), kmUseSep: usedShare(rows, 'useSep'), kmRichUse: usedShare(rich, 'useSep'),
    kmOverSep: share(rows.map((r) => r.useSep).filter((x): x is Used => !!x), ([a, b]) => a > 1.05 * b), kmOverEnd: share(nums(rows.map((r) => r.frameEnd)), (x) => x > 1.05),
    kmLowered: share(rows.filter((r) => r.lowered !== null), (r) => r.lowered!),
    kmStrGap: mean(nums(rows.map((r) => r.strGap))), kmStrLow: quantile(nums(rows.map((r) => r.strGap)), 0.1),
    kmPlanMed: quantile(planGap, 0.5), kmPlanLow: quantile(planGap, 0.1),
    kmSurplus: surplus(settledRows), kmSurplusEarly: lv === 3 ? surplus(part(1, 6)) : NaN,
    kmBonus: cost((r) => r.ist.bonus), kmFees: cost((r) => r.ist.fees), kmCamp: cost((r) => r.extra?.camp ?? 0), kmFines: cost((r) => r.extra?.fines ?? 0),
    kmPoPlan: planned((r) => r.exp?.po, (r) => r.src.playoffs), kmActPlan: planned((r) => r.exp?.act, (r) => r.extra?.act),
    kmStaff: share(staffed, (r) => Math.abs(r.staffExtra![1] - r.staffExtra![0]) > STAFF_OFF * r.revenue), kmStaffSum: pctOf(sumOf(staffed, 1), sumOf(staffed, 0)),
    kmSeasonPlan: planned((r) => (r.extra?.season === undefined ? undefined : r.exp?.season || undefined), (r) => r.extra?.season), kmSeason: cost((r) => -(r.extra?.season ?? 0)),
    kmBalance: quantile(rows.map((r) => (100 * r.end) / Math.max(1, r.revenue)), 0.5),
    kmRichSurplus: (100 * rich.reduce((t, r) => t + total(r.ist), 0)) / Math.max(1, rich.reduce((t, r) => t + r.revenue, 0)),
    kmRichBalance: quantile(rich.map((r) => (100 * r.end) / Math.max(1, r.revenue)), 0.5),
    kmLiga: mean(seasons.map((x) => (100 * x.reduce((t, r) => t + r.end - r.start, 0)) / Math.max(1, x.reduce((t, r) => t + r.revenue, 0)))),
    kmLower: share(rows.filter((r) => r.lower !== null), (r) => r.end < r.lower!),
    kmMinus: share(rows, (r) => r.end < 0), kmIdle: share(idle, (x) => x),
    kmBudgetGap: mean(groups().map((x) => ratio(x, (r) => r.budget))), kmSalaryGap: mean(groups().map((x) => ratio(x, (r) => r.salaries))), kmSalaryGapOld: mean(groups(true).filter((x) => x.length > 1).map((x) => ratio(x, (r) => r.salaries))),
    kmFit: share(aug, (a) => !!a.fit), kmFitSum: pctOf(aug.reduce((t, a) => t + (a.fit ? a.paid : 0), 0), aug.reduce((t, a) => t + (a.fit ? a.planned : 0), 0)), kmVacant: aug.length ? aug.reduce((t, a) => t + a.vacant, 0) : NaN,
    kmRelief: share(aug.filter((a) => a.relief !== null), (a) => a.relief! > 0), kmPatronDeep: share(rows.filter((r) => r.august && r.august.relief !== null), (r) => r.end < -0.08 * r.revenue),
    kmPatronBuild: share(patronBuilds, (x) => x),
    kmBudgetTrend: trend((r) => r.budget), kmSalaryTrend: trend((r) => r.salaries),
    kmScissors: mean(groups().map((x) => { const { rich: a, poor: b } = richAndMiddle(x); return a.reduce((t, r) => t + r.revenue, 0) / Math.max(1, b.reduce((t, r) => t + r.revenue, 0)); })),
    kmTop: mean(seasons.map((x) => Math.max(...x.map((r) => r.revenue)) / 1e6)),
    kmIncomeGrow: grown((r) => r.revenue), kmPlayersGrow: grown((r) => r.useSep?.[1] ?? 0), kmRichTrend: richTrend, kmRichLong: richLong,
    kmRich20: mean(later.map((x) => over(x, 0.2))), kmRich35: mean(later.map((x) => over(x, 0.35))), kmRich35Max: later.length ? Math.max(...later.map((x) => over(x, 0.35))) : NaN, kmTopHeld: mean(held),
    kmRichYears: Math.max(0, ...lowerSpells(runs, (m) => m.lv === lv && m.end > 0.5 * m.revenue)),
    kmBudgetLate: trend((r) => r.budget, true), kmIncomeLate: trend((r) => r.revenue, true), kmSalaryLate: trend((r) => r.salaries, true),
    kmBuild: built.length ? (100 * built.reduce((t, r) => t + r.build!, 0)) / Math.max(1, built.reduce((t, r) => t + r.revenue, 0)) : NaN,
  };
  const n = {
    kmUseJul: have((r) => r.useJul), kmUseSep: have((r) => r.useSep), kmRichUse: have((r) => r.useSep, rich), kmOverSep: have((r) => r.useSep), kmOverEnd: have((r) => r.frameEnd), kmLowered: have((r) => r.lowered),
    kmStrGap: have((r) => r.strGap), kmStrLow: have((r) => r.strGap), kmPlanMed: planGap.length, kmPlanLow: planGap.length, kmSurplus: settledRows.length, kmPatronBuild: patronBuilds.length, kmBalance: rows.length, kmRichSurplus: rich.length, kmRichBalance: rich.length,
    kmSeasonPlan: rows.filter((r) => r.extra?.season !== undefined && r.exp?.season).length, kmStaff: staffed.length, kmLower: have((r) => r.lower), kmIdle: idle.length, kmMinus: rows.length,
  };
  return { v, n };
}

/** Wie viele Saisons in Folge ein Verein am Saisonende unter seiner Untergrenze bleibt (oder nach `isLow` schlecht steht; auch über einen Ligawechsel); am Laufende offene Fälle zählen mit */
export function lowerSpells(runs: Run[], isLow = (m: MoneyRow): boolean => m.lower !== null && m.end < m.lower): number[] {
  return runs.flatMap((r) => {
    const open = new Map<string, number>(), done: number[] = [];
    for (const s of counted(r)) {
      const low = new Set((s.money ?? []).filter(isLow).map((m) => m.id));
      for (const [id, n] of open) if (!low.has(id)) { done.push(n); open.delete(id); }
      for (const id of low) open.set(id, (open.get(id) ?? 0) + 1);
    }
    return [...done, ...open.values()];
  });
}

/** Summe der Liga je Verein und Saison (Mittel, damit fehlende Vereine nicht zählen); fehlt die Messung, `null` */
export const growth = (r: Run, lv: number, f: (m: MoneyRow) => number): (number | null)[] => r.data.map((s) => { const x = rowsOf(s, lv).map(f).filter((y) => y > 0); return x.length ? mean(x) : null; });

/** Zerlegung für eine Gruppe von Vereinen, Mittel je Verein und Saison in € (K52): geplant, erreicht, Abweichung je Posten */
export function decompose(rows: MoneyRow[]): { n: number; plan: MoneySplit; ist: MoneySplit; dev: MoneySplit; planned: number; reached: number; revenue: number; end: number; src: Record<string, number> } | null {
  const xs = rows.filter((r) => r.plan);
  if (!xs.length) return null;
  const avg = <K extends string>(keys: K[], f: (r: MoneyRow, k: K) => number) => Object.fromEntries(keys.map((k) => [k, mean(xs.map((r) => f(r, k)))])) as Record<K, number>;
  const parts = Object.keys(MONEY_PARTS) as MoneyPart[];
  const plan = avg(parts, (r, k) => r.plan![k]), ist = avg(parts, (r, k) => r.ist[k]), dev = avg(parts, (r, k) => r.ist[k] - r.plan![k]);
  return { n: xs.length, plan, ist, dev, planned: sum(plan), reached: sum(ist), revenue: mean(xs.map((r) => r.revenue)), end: mean(xs.map((r) => r.end)), src: avg(Object.keys(MONEY_SOURCES), (r, k) => r.src[k] ?? 0) };
}
