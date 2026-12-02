/**
 * Geldgeber je Vereinstyp (Wirtschaft D3, Entscheidung Matthias 30.11.2026; Mäzen „spürbar“):
 * - Mäzen-Verein: fester Zuschuss je Saison (Teil der erwarteten Einnahmen, also des Etats), Mäzen-Stimmung,
 *   „Mäzen um Geld bitten“ einmal je Saison (Ja kostet Stimmung, Nein auch etwas); unter Stimmung 20 steigt er aus.
 * - Konzern-Verein: Konzernzuschuss einmal je Saison (kostet Vorstandsvertrauen).
 * - Traditionsverein: Spendenaufruf einmal je Saison, nur bei Konto im Minus (Betrag nach Fanbasis und Treue der Kernfans).
 * - Ausbildungsverein, Aufsteiger: toleranter Vorstand (Schulden kosten weniger Vertrauen, economy.ts).
 * Eingaben als core-Funktionen `(world, clubId) => …`; die KI nutzt sie bei Konto im Minus selbst (`aiBackerMonth`).
 * Stellschrauben: config/economy.ts BACKER.
 */
import type { Club, World } from '@ehm/schema';
import { hash01, monthKey } from './calendar.ts';
import { BACKER } from './config/economy.ts';
import { fansOf } from './fans.ts';
import { fmtK } from './format.ts';
import { leagueOfClub } from './leagues.ts';
import { isHuman } from './managers.ts';
import { addNews, myNews } from './news.ts';
import { clamp } from './rng.ts';
import { updateClub } from './update.ts';

export type BackerAction = 'patron' | 'corporate' | 'donation';

const setClub = (world: World, clubId: string, f: (c: Club) => Club): World => (updateClub(world, clubId, (c) => f(c)));
const k10 = (v: number) => Math.round(v / 10_000) * 10_000;

function bookSubsidy(club: Club, month: string, amount: number): Club {
  const ledger = club.finances.ledger.map((m) => ({ month: m.month, items: { ...m.items } }));
  let entry = ledger.find((m) => m.month === month);
  if (!entry) { entry = { month, items: {} }; ledger.push(entry); ledger.sort((a, b) => a.month.localeCompare(b.month)); }
  entry.items.subsidy = (entry.items.subsidy ?? 0) + amount;
  return { ...club, finances: { ...club.finances, ledger, balance: Math.round(club.finances.balance + amount) } };
}

/** Hat der Verein (noch) einen Mäzen? */
export const hasPatron = (club: Club) => club.profile === 'patron' && !club.backer.gone;

/**
 * Fester Mäzen-Zuschuss je Saison: Anteil am **Durchschnittsetat der Liga** (nicht am eigenen) – so gleicht der Mäzen
 * einen kleinen Standort aus (Entscheidung Matthias) –, je nach Mäzen-Stimmung 0,75–1,25-fach.
 */
export function patronGrant(world: World, club: Club): number {
  if (!hasPatron(club)) return 0;
  const peers = world.clubs.filter((c) => c.leagueId === club.leagueId && c.matchplan);
  const avg = peers.length ? peers.reduce((t, c) => t + c.finances.budget, 0) / peers.length : club.finances.budget;
  return k10(avg * BACKER.PATRON_GRANT * (0.75 + club.backer.mood / 200));
}

/** Qualitative Mäzen-Stimmung */
export function patronMoodLabel(mood: number): string {
  return mood >= 75 ? 'begeistert' : mood >= 55 ? 'zufrieden' : mood >= 40 ? 'abwartend' : mood >= 25 ? 'verstimmt' : 'kurz vor dem Absprung';
}

export interface BackerOption { action: BackerAction; label: string; text: string; amount: number; available: boolean; reason: string | null }

/** Was der Verein seinen Geldgebern gegenüber tun kann (Anzeige und Prüfung) */
export function backerOptions(world: World, club: Club): BackerOption[] {
  const b = club.backer;
  const budget = club.finances.budget;
  const out: BackerOption[] = [];
  if (club.profile === 'patron') {
    const used = b.asked === world.season;
    out.push({
      action: 'patron', label: 'Mäzen um Geld bitten', amount: k10(budget * BACKER.PATRON_ASK),
      text: 'Einmal je Saison. Sagt er Ja, kostet das Stimmung – sagt er Nein, auch ein wenig. Fällt seine Stimmung unter 20, steigt er aus.',
      available: !b.gone && !used, reason: b.gone ? 'Der Mäzen ist ausgestiegen.' : used ? 'In dieser Saison schon gefragt.' : null,
    });
  }
  if (club.profile === 'corporate') {
    const used = b.corp === world.season;
    out.push({
      action: 'corporate', label: 'Konzernzuschuss beantragen', amount: k10(budget * BACKER.CORP_GRANT),
      text: `Einmal je Saison. Der Konzern zahlt meist – der Vorstand sieht es nicht gern (Vertrauen −${BACKER.CORP_TRUST_COST}).`,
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
export function askBacker(world: World, clubId: string, action: BackerAction): { world: World; ok: boolean; text: string | null } {
  const club = world.clubs.find((c) => c.id === clubId);
  const opt = club && backerOptions(world, club).find((o) => o.action === action);
  if (!club || !opt?.available) return { world, ok: false, text: null };
  const month = monthKey(world.date);
  const roll = hash01(`${world.seed}:geldgeber:${clubId}:${action}:${world.season}`);
  let w = world;
  let ok = false;
  let text: string;
  if (action === 'patron') {
    const chance = clamp(BACKER.PATRON_ASK_CHANCE + (club.backer.mood - 50) / 100 + (club.finances.balance < 0 ? 0.15 : -0.1), 0.05, 0.9);
    ok = roll < chance;
    const mood = club.backer.mood - (ok ? BACKER.PATRON_ASK_COST : BACKER.PATRON_ASK_REFUSE);
    const gone = mood < BACKER.PATRON_QUIT_BELOW;
    w = setClub(w, clubId, (c) => {
      const x = { ...c, backer: { ...c.backer, asked: world.season, mood: Math.max(0, mood), gone, grant: gone ? 0 : c.backer.grant } };
      return ok ? bookSubsidy(x, month, opt.amount) : x;
    });
    text = ok ? `Der Mäzen hilft aus: ${fmtK(opt.amount)} gehen aufs Konto. Begeistert ist er nicht.` : 'Der Mäzen lehnt ab – „Ihr müsst mit dem auskommen, was da ist.“';
    if (gone) text += ' Er hat genug: Der Mäzen zieht sich zurück – sein fester Zuschuss fällt weg.';
  } else if (action === 'corporate') {
    ok = roll < BACKER.CORP_CHANCE * clamp(club.boardConfidence / 60, 0.3, 1);
    w = setClub(w, clubId, (c) => {
      const x = { ...c, backer: { ...c.backer, corp: world.season }, boardConfidence: Math.max(0, c.boardConfidence - (ok ? BACKER.CORP_TRUST_COST : 3)) };
      return ok ? bookSubsidy(x, month, opt.amount) : x;
    });
    text = ok ? `Der Konzern überweist ${fmtK(opt.amount)}. Der Vorstand hat es zur Kenntnis genommen (Vertrauen −${BACKER.CORP_TRUST_COST}).` : 'Der Konzern lehnt ab – erst die eigenen Hausaufgaben machen (Vertrauen −3).';
  } else {
    ok = true;
    w = setClub(w, clubId, (c) => bookSubsidy({ ...c, backer: { ...c.backer, donation: world.season }, mood: { ...c.mood, fans: clamp(c.mood.fans + BACKER.DONATION_MOOD, 0, 100) } }, month, opt.amount));
    text = `Die Fans stehen zu ihrem Verein: Der Spendenaufruf bringt ${fmtK(opt.amount)}.`;
  }
  if (isHuman(club)) w = addNews(w, myNews(world.date, text, 'backer.reply'));
  return { world: w, ok, text };
}

/** KI: bei Konto im Minus die Geldgeber ansprechen (je Saison höchstens einmal je Art) */
export function aiBackerMonth(world: World): World {
  let w = world;
  for (const c of world.clubs) {
    if (c.controller.type !== 'ai' || !c.matchplan || c.finances.balance >= 0) continue;
    for (const o of backerOptions(w, c)) if (o.available) w = askBacker(w, c.id, o.action).world;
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
    const mood = clamp(c.backer.mood + ((c.boardConfidence - 50) / 50) * BACKER.PATRON_MOOD_GOAL + (BACKER.PATRON_START - c.backer.mood) * BACKER.PATRON_MOOD_DRIFT, 0, 100);
    const gone = mood < BACKER.PATRON_QUIT_BELOW;
    if (gone && isHuman(c)) news.push(`Der Mäzen von ${c.name} zieht sich zurück – der feste Zuschuss fällt ab sofort weg.`);
    return { ...c, backer: { ...c.backer, mood: Math.round(mood), gone, grant: gone ? 0 : c.backer.grant } };
  });
  let w: World = { ...world, clubs };
  for (const t of news) w = addNews(w, myNews(world.date, t, 'backer.exit'));
  return w;
}
