/**
 * Sanierung während der Saison (P-08, Matthias 07.12.2026): Droht ein Verlust (Hochrechnung zum Saisonende unter −RESCUE_FROM × Umsatz),
 * startet ein Verein einmal je Saison
 *  - ein Notprogramm im Betrieb (Geschäftsstelle wie im Minus: Marketing sparsam, keine Läden, kein Medienteam) und
 *  - die Bitte um Gehaltsverzicht: jeder Spieler entscheidet selbst (Moral, Treue zum Verein, Alter); wer zustimmt, verzichtet bis
 *    Saisonende auf WAIVER_SHARE seines Gehalts (`contract.waiver`, wird zum Saisonwechsel zurückgegeben) und verliert etwas Moral.
 * Gilt für KI-Vereine automatisch; für den Manager als Eingabe (`askWaiver`) vorbereitet.
 */
import { marketAge } from '../base/index.ts';
import type { Club, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';
import { MORALE } from '../config/chemistry.ts';
import { seasonOutlook } from '../finance/index.ts';
import { revenueOf } from '../base/index.ts';
import { aiBusinessChoice } from './businessAi.ts';
import { hash01 } from '../base/index.ts';
import { clubOf, contractSquadOf } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { isHuman } from '../base/index.ts';
import { fmtK } from '../base/index.ts';

/** Reserve eines Vereins (Polster) in Euro */
export const reserveOf = (club: Club) => revenueOf(club) * (AI_MONEY.RESERVE[club.profile] ?? 0.1);

/** Chance, dass ein Spieler dem Gehaltsverzicht zustimmt */
function waiverChance(world: World, clubId: string, morale: number, age: number, youthClub: string | null): number {
  const loyal = youthClub === clubId ? 0.15 : 0;
  const older = age >= 30 ? 0.05 : 0;
  return Math.max(0.05, Math.min(0.95, AI_MONEY.WAIVER_BASE + (morale - 55) / 100 + loyal + older));
}

/** Bitte um Gehaltsverzicht (Eingabe des Managers bzw. KI): einmal je Saison; Ergebnis: neue Welt und Text */
export function askWaiver(world: World, clubId: string): { world: World; error?: string; reply: string } {
  const club = clubOf(world, clubId);
  if (!club) return { world, error: 'Verein unbekannt', reply: '' };
  if (club.finances.rescue?.season === world.season && club.finances.rescue.waiverShare > 0) return { world, error: 'In dieser Saison schon um Verzicht gebeten.', reply: '' };
  const share = AI_MONEY.WAIVER_SHARE;
  let saved = 0, yes = 0, no = 0;
  const ids = new Set(contractSquadOf(world, clubId).filter((p) => p.contract && !p.contract.waiver).map((p) => p.id));
  const players = world.players.map((p) => {
    if (!ids.has(p.id)) return p;
    const ok = hash01(`verzicht:${p.id}:${world.season}`) < waiverChance(world, clubId, p.condition.morale, marketAge(p.birthDate, world.date), p.youthClub ?? null);
    if (!ok) { no++; return p; }
    yes++;
    const amount = Math.round((p.contract!.salary * share) / 500) * 500;
    saved += amount;
    return { ...p, condition: { ...p.condition, morale: Math.max(MORALE.FLOOR, p.condition.morale - AI_MONEY.WAIVER_MORALE) }, contract: { ...p.contract!, salary: p.contract!.salary - amount, waiver: { season: world.season, amount } } };
  });
  const rescue = { season: world.season, waiverShare: share };
  let w: World = { ...world, players, clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, finances: { ...c.finances, rescue } } : c)) };
  const reply = `Gehaltsverzicht: ${yes} Spieler verzichten bis Saisonende auf ${Math.round(share * 100)} % (Ersparnis aufs Jahr ${fmtK(saved)}), ${no} lehnen ab.`;
  if (isHuman(club)) w = addNews(w, myNews(w.date, reply, 'finance.restructuring'));
  return { world: w, reply };
}

/**
 * K-12/E11 (Baustein 7): Schritte der Krisenstufe 2 als Eingaben des Managers – Gehaltsverzicht erbitten und Notprogramm im Betrieb.
 * Nur in der Krise (Stufe ab 2): Spieler und Mitarbeiter tragen so etwas nur mit, wenn es dem Verein wirklich schlecht geht.
 */
export function crisisWaiver(world: World, clubId: string): { world: World; error?: string; reply: string } {
  const club = clubOf(world, clubId);
  if ((club?.lead?.stage ?? 0) < 2) return { world, error: 'Um Gehaltsverzicht kann der Verein erst in der Krise bitten.', reply: '' };
  return askWaiver(world, clubId);
}

export function savingsProgram(world: World, clubId: string): { world: World; error?: string; reply: string } {
  const club = clubOf(world, clubId);
  if (!club) return { world, error: 'Verein unbekannt', reply: '' };
  if ((club.lead?.stage ?? 0) < 2) return { world, error: 'Ein Notprogramm gibt es erst in der Krise.', reply: '' };
  const reply = 'Notprogramm: Die Geschäftsstelle fährt Marketing herunter, Läden und Medienteam ruhen – was Einnahmen bringt (Vertrieb, Fanbetreuung), bleibt.';
  const w: World = { ...world, clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, business: aiBusinessChoice(c, 'minus') } : c)) };
  return { world: isHuman(club) ? addNews(w, myNews(w.date, reply, 'finance.restructuring')) : w, reply };
}

/** Monatlich (KI): bei drohendem Verlust Notprogramm im Betrieb und Gehaltsverzicht – einmal je Saison */
export function aiRescueMonth(world: World): World {
  let w = world;
  for (const c of world.clubs) {
    if (c.controller.type !== 'ai' || !c.matchplan || c.finances.rescue?.season === world.season) continue;
    const club = clubOf(w, c.id)!;
    // P-09 E11: Gehaltsverzicht und Notprogramm gehören zu Eskalationsstufe 2
    if (club.lead ? club.lead.stage < 2 : seasonOutlook(w, club) >= -revenueOf(club) * AI_MONEY.RESCUE_FROM) continue;
    w = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, business: aiBusinessChoice(x, 'minus') } : x)) };
    w = askWaiver(w, c.id).world;
  }
  return w;
}
