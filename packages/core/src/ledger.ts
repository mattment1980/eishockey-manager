/**
 * Vereinsbuch (Blattdatei, X-11): Buchungsarten und Buchen einer Einnahme/Ausgabe. Ohne Abhängigkeit zur übrigen Wirtschaft,
 * damit Teilsysteme (Events, Markt, Staff, Dauerkarten) buchen können, ohne `economy.ts` zu importieren.
 */
import type { Club, World } from '@ehm/schema';
import { monthKey } from './calendar.ts';
import { updateClub } from './update.ts';

export type LedgerCategory =
  | 'tickets' | 'catering' | 'merch' | 'sponsors' | 'media' | 'playoffs' | 'subsidy'
  | 'salaries' | 'perks' | 'bonus' | 'staff' | 'social' | 'youth' | 'arena' | 'gameday' | 'matchday' | 'fees' | 'travel' | 'equipment' | 'medical'
  | 'license' | 'office' | 'marketing' | 'admin' | 'interest' | 'venue' | 'build' | 'rental' | 'loges';

export const CATEGORY_LABEL: Record<LedgerCategory, string> = {
  tickets: 'Ticketing', catering: 'Catering', merch: 'Fanshop & Merchandising', subsidy: 'Zuschüsse der Gesellschafter', sponsors: 'Sponsoring', media: 'Medien', playoffs: 'Playoff-Ticketing',
  salaries: 'Gehälter Spieler', perks: 'Nebenleistungen (Wohnung, Auto, …)', bonus: 'Prämien', staff: 'Gehälter Staff', social: 'Sozialabgaben & Versicherung', youth: 'Nachwuchs', arena: 'Hallenmiete', gameday: 'Spieltagsbetrieb (Ordner, Security, Energie)',
  matchday: 'Catering, Fanshop, Aktionen', fees: 'Ticketing-Gebühren', travel: 'Reisen', equipment: 'Ausrüstung', medical: 'Medizin & Reha', license: 'Lizenz, Verband, Schiedsrichter',
  office: 'Geschäftsstelle', marketing: 'Marketing & Werbung', admin: 'Sonstiges (Ereignisse)', interest: 'Zinsen (Konto im Minus)',
  venue: 'Halle: Unterhalt der Anlagen', build: 'Halle: Bauten (Eigenmittel, Kreditraten)', rental: 'Hallenvermietung (Fremdveranstaltungen)', loges: 'Logen (Saisonmiete)',
};
export const INCOME: LedgerCategory[] = ['tickets', 'playoffs', 'catering', 'merch', 'sponsors', 'media', 'subsidy', 'loges', 'rental'];
export const EXPENSE: LedgerCategory[] = ['salaries', 'perks', 'bonus', 'staff', 'social', 'youth', 'arena', 'gameday', 'matchday', 'fees', 'travel', 'equipment', 'medical', 'license', 'office', 'marketing', 'venue', 'build', 'admin', 'interest'];

/** Erklärung je Kostenposten (Anzeige: wovon er abhängt) */
export const CATEGORY_HINT: Partial<Record<LedgerCategory, string>> = {
  social: 'Anteil auf alle Gehälter von Spielern und Staff – teure Kader kosten mehr als ihr Gehalt',
  youth: 'Größe des Nachwuchsbereichs: Fanbasis und Vereinstyp',
  arena: 'Plätze der Halle je Heimspiel (städtische Halle oder Betreiber; eigene Halle: keine Miete)',
  venue: 'Wert der Räume, des Komforts und der Logen; eigene Halle zusätzlich je Platz (Verein › Halle)',
  build: 'Bauten aus Eigenmitteln (sofort) und Kreditraten (je Saison)',
  rental: 'nur eigene Halle: Konzerte und Messen, je Platz und Komfort',
  loges: 'Logen an Firmen vermietet – Miete nach Liga und Ansehen, Anzahl nach Ansehen und Treue der Business-Fans',
  gameday: 'je Heimspiel und Zuschauer; Derbys und Playoffs brauchen mehr Security',
  fees: 'Anteil an den Ticketeinnahmen',
  travel: 'je Auswärtsspiel, nach Entfernung der Liga',
  equipment: 'je Kaderspieler; ein Ausrüster-Sponsor übernimmt einen Teil',
  medical: 'je verletztem Spieler und Monat; ein guter Physio spart',
  license: 'Liga-Lizenz und Schiedsrichter je Heimspiel – nach Liga',
  office: 'Grundbetrag und Anteil am Etat',
  marketing: 'Anteil am Etat',
};

export function bookExpense(world: World, clubId: string, cat: LedgerCategory, amount: number): World {
  return updateClub(world, clubId, (c) => book(c, monthKey(world.date), cat, -amount));
}

export function book(club: Club, month: string, cat: LedgerCategory, amount: number): Club {
  const ledger = club.finances.ledger.map((m) => ({ month: m.month, items: { ...m.items } }));
  let entry = ledger.find((m) => m.month === month);
  if (!entry) { entry = { month, items: {} }; ledger.push(entry); ledger.sort((a, b) => a.month.localeCompare(b.month)); }
  entry.items[cat] = (entry.items[cat] ?? 0) + amount;
  return { ...club, finances: { ...club.finances, ledger, balance: Math.round(club.finances.balance + amount) } };
}

