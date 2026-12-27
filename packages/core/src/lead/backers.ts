/**
 * Geldgeber je Vereinstyp (Wirtschaft D3, Entscheidung Matthias 30.11.2026; Mäzen „spürbar“):
 * - Mäzen-Verein (P-06, Matthias 07.12.2026): Der Mäzen hat ein eigenes Vermögen (Millionär, Multimillionär, Milliardär). Daraus folgen
 *   sein fester Zuschuss je Saison (geplant in den Einnahmen) und die Obergrenze aller Bitten in zwölf Monaten. Bitten mit freiem Betrag,
 *   höchstens einmal im Monat: bis zu einer Schwelle zahlt er (kostet etwas Stimmung, je mehr, desto mehr), darüber oder über der
 *   Obergrenze wird er sauer und gibt nichts. Unter Stimmung 20 steigt er aus. Ein Minus zu Saisonbeginn gleicht er aus, das kostet ebenfalls Stimmung (`payRelief`).
 * - Konzern-Verein: Konzernzuschuss einmal je Saison, Betrag am Umsatz der Vorsaison (kostet Vorstandsvertrauen).
 * - Traditionsverein: Spendenaufruf einmal je Saison, nur bei Konto im Minus (Betrag nach Fanbasis und Treue der Kernfans).
 * - Ausbildungsverein, Aufsteiger: toleranter Vorstand (Schulden kosten weniger Vertrauen, economy.ts).
 * Eingaben als core-Funktionen `(world, clubId) => …`; die KI nutzt sie bei Konto im Minus selbst (`aiBackerMonth`).
 * Stellschrauben: config/economy.ts BACKER.
 */
import { INPUT_MSG, isNum } from '../base/index.ts';
import type { Club, World } from '@ehm/schema';
import { hash01, monthKey } from '../base/index.ts';
import { BACKER } from '../config/economy.ts';
import { fansOf } from '../marketing/index.ts';
import { fmtK } from '../base/index.ts';
import { leagueOfClub } from '../base/index.ts';
import { hasPatron, isHuman, k22Income } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { clamp } from '../base/index.ts';
import { updateClub, clubOf } from '../base/index.ts';
import { book, revenueOf } from '../base/index.ts';
import { addDays } from '../base/index.ts';

export type BackerAction = 'patron' | 'corporate' | 'donation';

const setClub = (world: World, clubId: string, f: (c: Club) => Club): World => (updateClub(world, clubId, (c) => f(c)));
const k10 = (v: number) => Math.round(v / 10_000) * 10_000;

function bookSubsidy(club: Club, month: string, amount: number, sub: string): Club {
  return book(club, month, 'subsidy', amount, sub);
}

/** Hat der Verein (noch) einen Mäzen? */

export type Wealth = keyof typeof BACKER.WEALTH;

/** Vermögen des Mäzens: je Verein fest (aus der Vereinskennung), Verteilung nach BACKER.WEALTH[*].share */
export function patronWealth(club: Club): Wealth {
  const r = hash01(`mäzen-vermögen:${club.id}`);
  let acc = 0;
  for (const [k, v] of Object.entries(BACKER.WEALTH) as [Wealth, (typeof BACKER.WEALTH)[Wealth]][]) { acc += v.share; if (r < acc) return k; }
  return 'multimillionaire';
}
export const patronWealthLabel = (club: Club) => BACKER.WEALTH[patronWealth(club)].label;

/** Etatfaktor der Liga als Größenordnung des Engagements (ein Milliardär gibt in Liga 1 mehr als in der Oberliga) */
const scale = (world: World, club: Club) => leagueOfClub(world, club.id).budgetFactor;

/** Höchster Mäzen-Zuschuss je Saison (K-22 L21: gezahlt wird nur, was laut Finanzplan bis zum Wunschziel fehlt): aus seinem Vermögen und der Liga, je nach Stimmung 0,75–1,25-fach */
export function patronGrant(world: World, club: Club): number {
  if (!hasPatron(club)) return 0;
  return k10(BACKER.WEALTH[patronWealth(club)].GRANT * scale(world, club) * (0.75 + club.backer.mood / 200));
}

/**
 * Ausgleich eines Minus durch den Mäzen zu Saisonbeginn (K-22 L82): was bis 0 fehlt, zusammen mit `used` (Zuschuss für das Ziel) höchstens `patronGrant`.
 * `season` = Saison, für die gerechnet wird; ist ihr Ausgleich schon gezahlt, kommt nichts mehr.
 */
export function patronRelief(world: World, club: Club, balance: number, season: number, used = 0): number {
  if (!k22Income() || balance >= 0 || club.backer.relief?.season === season) return 0;
  return Math.min(-balance, Math.max(0, patronGrant(world, club) - used));
}

/** Was der Mäzen in `season` für das Ziel des Vereins noch geben kann: sein Höchstbetrag ohne den Ausgleich. Der Stimmungsabzug des Ausgleichs kürzt die laufende Saison nicht (K-22 L82) */
export function patronRoom(world: World, club: Club, season: number): number {
  const r = club.backer.relief;
  if (r?.season !== season) return patronGrant(world, club);
  return Math.max(0, patronGrant(world, { ...club, backer: { ...club.backer, mood: Math.min(100, club.backer.mood + r.mood) } }) - r.amount);
}

/** Stimmungskosten einer Zahlung außer der Reihe: Grundbetrag und je Anteil an `limit` */
const askCost = (amount: number, limit: number): number => BACKER.PATRON_ASK_BASE + BACKER.PATRON_ASK_COST * (amount / Math.max(1, limit));

/** 1. August: Der Mäzen gleicht das Minus auf einmal aus; das kostet Stimmung wie eine Bitte. Aussteigen kann er erst bei der nächsten Saisonbilanz (K-22 L82) */
export function payRelief(world: World, club: Club): Club {
  const amount = Math.round(patronRelief(world, club, club.finances.balance, world.season));
  if (amount <= 0) return club;
  const mood = Math.max(0, Math.round(club.backer.mood - askCost(amount, patronGrant(world, club))));
  return bookSubsidy({ ...club, backer: { ...club.backer, mood, relief: { season: world.season, amount, mood: club.backer.mood - mood } } }, monthKey(world.date), amount, 'relief');
}

/** Obergrenze aller Bitten in zwölf Monaten, bereits erhaltene Summe und die Schwelle je Bitte ohne großen Ärger */
export function patronLimits(world: World, club: Club): { cap: number; received: number; left: number; free: number } {
  const cap = k10(BACKER.WEALTH[patronWealth(club)].CAP * scale(world, club));
  const since = addDays(world.date, -365);
  const received = (club.backer.asks ?? []).filter((a) => a.date > since).reduce((t, a) => t + a.amount, 0);
  const left = Math.max(0, cap - received);
  const free = Math.min(left, k10(cap * BACKER.PATRON_FREE * (0.5 + club.backer.mood / 100)));
  return { cap, received, left, free };
}

/** Qualitative Mäzen-Stimmung */
export function patronMoodLabel(mood: number): string {
  return mood >= 75 ? 'begeistert' : mood >= 55 ? 'zufrieden' : mood >= 40 ? 'abwartend' : mood >= 25 ? 'verstimmt' : 'kurz vor dem Absprung';
}

export interface BackerOption { action: BackerAction; label: string; text: string; amount: number; available: boolean; reason: string | null }

/** Was der Verein seinen Geldgebern gegenüber tun kann (Anzeige und Prüfung) */
export function backerOptions(world: World, club: Club): BackerOption[] {
  const b = club.backer;
  const out: BackerOption[] = [];
  if (club.profile === 'patron') {
    const month = world.date.slice(0, 7);
    const used = (b.asks ?? []).some((a) => a.date.slice(0, 7) === month);
    const lim = patronLimits(world, club);
    // K-22 L21: kein Geld auf Vorrat
    const rich = k22Income() && !!club.lead && club.finances.balance > club.lead.upper;
    out.push({
      action: 'patron', label: 'Mäzen um Geld bitten', amount: lim.free,
      text: `Betrag frei wählbar, höchstens einmal im Monat. Bis etwa ${fmtK(lim.free)} gibt er ohne großen Ärger – je mehr, desto mehr kostet es Stimmung. Wer mehr will oder über sein Jahresbudget geht (${fmtK(lim.received)} von ${fmtK(lim.cap)} in zwölf Monaten erhalten), macht ihn sauer: Dann gibt er nichts. Fällt seine Stimmung unter ${BACKER.PATRON_QUIT_BELOW}, steigt er aus.`,
      available: !b.gone && !used && lim.left > 0 && !rich, reason: b.gone ? 'Der Mäzen ist ausgestiegen.' : used ? 'In diesem Monat schon gefragt.' : lim.left <= 0 ? 'Sein Jahresbudget ist ausgeschöpft.' : rich ? 'Er sieht keinen Bedarf: Euer Konto liegt über dem Polster des Vorstands.' : null,
    });
  }
  if (club.profile === 'corporate') {
    const used = b.corp === world.season;
    out.push({
      action: 'corporate', label: 'Konzernzuschuss beantragen', amount: k10(revenueOf(club) * BACKER.CORP_GRANT),
      text: `Einmal je Saison. Der Konzern zahlt meist – der Vorstand sieht es nicht gern (Vertrauen −${corpTrustCost(world, club)}${b.corp === world.season - 1 ? ', doppelt, weil schon in der Vorsaison beantragt' : ''}).`,
      available: !used, reason: used ? 'In dieser Saison schon beantragt.' : null,
    });
  }
  if (club.profile === 'tradition') {
    const used = b.donation === world.season;
    out.push({
      action: 'donation', label: 'Spendenaufruf an die Fans', amount: donationAmount(world, club),
      text: 'Nur in der Not (Konto im Minus), einmal je Saison. Je größer und treuer die Kernfans, desto mehr kommt zusammen.',
      available: !used && club.finances.balance < 0, reason: used ? 'In dieser Saison schon aufgerufen.' : club.finances.balance >= 0 ? 'Nur bei Konto im Minus.' : null,
    });
  }
  return out;
}

/** Erwarteter Ertrag eines Spendenaufrufs */
export function donationAmount(world: World, club: Club): number {
  const core = fansOf(club).core;
  return k10(club.fanBase * BACKER.DONATION_PER_FAN * (core.loyalty / 50) * leagueOfClub(world, club.id).budgetFactor);
}

/** Geldgeber ansprechen. Ergebnis: neue Welt und Text (null = nicht möglich) */
export function askBacker(world: World, clubId: string, action: BackerAction, amount?: number): { world: World; ok: boolean; text: string | null; error?: string } {
  const club = clubOf(world, clubId);
  const opt = club && backerOptions(world, club).find((o) => o.action === action);
  if (club && !opt) return { world, ok: false, text: null, error: INPUT_MSG.choice };
  if (amount !== undefined && !isNum(amount, 0)) return { world, ok: false, text: null, error: INPUT_MSG.number };
  if (!club || !opt?.available) return { world, ok: false, text: null };
  const month = monthKey(world.date);
  const roll = hash01(`${world.seed}:geldgeber:${clubId}:${action}:${world.season}`);
  let w = world;
  let ok = false;
  let text: string;
  if (action === 'patron') {
    const lim = patronLimits(world, club);
    const want = k10(Math.max(10_000, amount ?? opt.amount));
    ok = want <= lim.free && want <= lim.left;
    const mood = club.backer.mood - (ok ? askCost(want, lim.free) : BACKER.PATRON_ASK_REFUSE);
    const gone = mood < BACKER.PATRON_QUIT_BELOW;
    w = setClub(w, clubId, (c) => {
      const x = { ...c, backer: { ...c.backer, asked: world.season, asks: [...(c.backer.asks ?? []), { date: world.date, amount: ok ? want : 0 }], mood: Math.max(0, Math.round(mood)), gone, grant: gone ? 0 : c.backer.grant } };
      return ok ? bookSubsidy(x, month, want, 'patron') : x;
    });
    text = ok
      ? `Der Mäzen hilft aus: ${fmtK(want)} gehen aufs Konto.${want > lim.free * 0.6 ? ' Begeistert ist er nicht.' : ''}`
      : want > lim.left ? `Der Mäzen wird sauer: ${fmtK(want)} – das sprengt, was er in einem Jahr geben will. „Ihr müsst mit dem auskommen, was da ist.“` : `Der Mäzen wird sauer: ${fmtK(want)} sind ihm zu viel auf einmal. Er gibt nichts.`;
    if (gone) text += ' Er hat genug: Der Mäzen zieht sich zurück – sein fester Zuschuss fällt weg.';
  } else if (action === 'corporate') {
    ok = roll < BACKER.CORP_CHANCE * clamp(club.boardConfidence / 60, 0.3, 1);
    w = setClub(w, clubId, (c) => {
      const x = { ...c, backer: { ...c.backer, corp: world.season }, boardConfidence: Math.max(0, c.boardConfidence - (ok ? corpTrustCost(world, club) : 3)) };
      return ok ? bookSubsidy(x, month, opt.amount, 'corporate') : x;
    });
    text = ok ? `Der Konzern überweist ${fmtK(opt.amount)}. Der Vorstand hat es zur Kenntnis genommen (Vertrauen −${corpTrustCost(world, club)}).` : 'Der Konzern lehnt ab – erst die eigenen Hausaufgaben machen (Vertrauen −3).';
  } else {
    ok = true;
    w = setClub(w, clubId, (c) => bookSubsidy({ ...c, backer: { ...c.backer, donation: world.season }, mood: { ...c.mood, fans: clamp(c.mood.fans + BACKER.DONATION_MOOD, 0, 100) } }, month, opt.amount, 'donation'));
    text = `Die Fans stehen zu ihrem Verein: Der Spendenaufruf bringt ${fmtK(opt.amount)}.`;
  }
  if (isHuman(club)) w = addNews(w, myNews(world.date, text, 'backer.reply'));
  return { world: w, ok, text };
}

/** B-08: Vertrauenskosten des Konzernzuschusses – doppelt, wenn er schon in der Vorsaison beantragt wurde */
export const corpTrustCost = (world: World, club: Club) => BACKER.CORP_TRUST_COST * (club.backer.corp === world.season - 1 ? BACKER.CORP_REPEAT : 1);

/** Höchster Betrag bis `want`, um den ein Verein bitten kann, ohne dass der Mäzen danach aussteigt; 0 = lieber nicht fragen (A-125) */
export function askWithoutExit(world: World, club: Club, want: number): number {
  const { free } = patronLimits(world, club), S = BACKER.STEP;
  for (let a = Math.floor(Math.min(want, free) / S) * S; a > 0; a -= S) if (club.backer.mood - askCost(a, free) >= BACKER.PATRON_QUIT_BELOW) return a;
  return 0;
}

/** KI: bei Konto im Minus die Geldgeber ansprechen (je Saison höchstens einmal je Art) */
export function aiBackerMonth(world: World): World {
  let w = world;
  for (const c of world.clubs) {
    if (c.controller.type !== 'ai' || !c.matchplan || c.finances.balance >= 0) continue;
    // P-09 E11: Geldgeber bitten gehört zu Eskalationsstufe 2
    if (c.lead && c.lead.stage < 2) continue;
    // Mäzen: nur das Nötige, höchstens bis zu seiner Schwelle und nur so viel, dass er bleibt
    for (const o of backerOptions(w, c)) {
      if (!o.available) continue;
      const amount = o.action === 'patron' ? askWithoutExit(w, c, Math.round(-c.finances.balance / 10_000) * 10_000 + 10_000) : undefined;
      if (amount !== 0) w = askBacker(w, c.id, o.action, amount).world;
    }
  }
  return w;
}

/**
 * Saisonwechsel: Mäzen-Stimmung nach dem Vorstandsvertrauen (Ziel erreicht → Vertrauen hoch), Rückkehr zur Mitte; Ausstieg unter der Schwelle.
 * Aufruf vor der neuen Saisonplanung (der Zuschuss wird in `beginSeasonFinances` neu festgelegt).
 */
export function backerSeason(world: World): World {
  const news: string[] = [];
  const clubs = world.clubs.map((c) => {
    if (!hasPatron(c)) return c;
    const mood = clamp(c.backer.mood + ((c.boardConfidence - BACKER.PATRON_TRUST_MID) / 50) * BACKER.PATRON_MOOD_GOAL + (BACKER.PATRON_START - c.backer.mood) * BACKER.PATRON_MOOD_DRIFT, 0, 100);
    const gone = mood < BACKER.PATRON_QUIT_BELOW;
    if (gone && isHuman(c)) news.push(`Der Mäzen von ${c.name} zieht sich zurück – der feste Zuschuss fällt ab sofort weg.`);
    return { ...c, backer: { ...c.backer, mood: Math.round(mood), gone, grant: gone ? 0 : c.backer.grant } };
  });
  let w: World = { ...world, clubs };
  for (const t of news) w = addNews(w, myNews(world.date, t, 'backer.exit'));
  return w;
}
