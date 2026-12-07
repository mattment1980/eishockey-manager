/**
 * Vereinsbuch (Blattdatei, X-11): Buchungsarten und Buchen einer Einnahme/Ausgabe. Ohne Abhängigkeit zur übrigen Wirtschaft,
 * damit Teilsysteme (Events, Markt, Staff, Dauerkarten) buchen können, ohne `economy.ts` zu importieren.
 */
import type { Club, World } from '@ehm/schema';
import { monthKey } from './calendar.ts';
import { updateClub } from './update.ts';

/**
 * Umsatz eines Vereins (P-06, Grundsatz „Entscheidungen auf realen Daten“): Einnahmen der letzten Abschlussbilanz ohne Zuschüsse.
 * Ohne Vorsaison (neue Welt) die geplanten Einnahmen der laufenden Saison. Maßstab für Kreditlinie, Schuldentiefe,
 * Hallenbau, Mäzen und KI-Schwellen – der Etat ist dafür nicht mehr zuständig.
 */
export function revenueOf(club: Club): number {
  const h = club.finances.history?.at(-1);
  if (h) {
    // Umsatz = selbst erwirtschaftete Einnahmen; Zuschüsse (Mäzen, Konzern, Spenden) zählen nicht dazu
    const r = Object.entries(h.items).reduce((t, [k, v]) => t + (v > 0 && k !== 'subsidy' ? v : 0), 0);
    if (r > 0) return r;
  }
  return Math.max(1, club.finances.incomePlan ?? 0);
}

export type LedgerCategory =
  | 'tickets' | 'catering' | 'merch' | 'sponsors' | 'media' | 'playoffs' | 'subsidy'
  | 'salaries' | 'perks' | 'bonus' | 'staff' | 'social' | 'youth' | 'arena' | 'gameday' | 'matchday' | 'fees' | 'travel' | 'equipment' | 'medical'
  | 'license' | 'office' | 'marketing' | 'admin' | 'interest' | 'venue' | 'build' | 'rental' | 'loges'
  | 'sales' | 'fancare' | 'security' | 'mediaTeam' | 'fines' | 'mediaOwn';

export const CATEGORY_LABEL: Record<LedgerCategory, string> = {
  tickets: 'Ticketing', catering: 'Catering', merch: 'Fanshop & Merchandising', subsidy: 'Zuschüsse der Gesellschafter', sponsors: 'Sponsoring', media: 'Medien', playoffs: 'Playoff-Ticketing',
  salaries: 'Gehälter Spieler', perks: 'Nebenleistungen (Wohnung, Auto, …)', bonus: 'Prämien', staff: 'Gehälter Staff', social: 'Sozialabgaben & Versicherung', youth: 'Nachwuchs', arena: 'Hallenmiete', gameday: 'Spieltagsbetrieb (Ordner, Security, Energie)',
  matchday: 'Catering, Fanshop, Aktionen', fees: 'Ticketing-Gebühren', travel: 'Reisen', equipment: 'Ausrüstung', medical: 'Medizin & Reha', license: 'Lizenz, Verband, Schiedsrichter',
  office: 'Geschäftsstelle: Verwaltung', marketing: 'Geschäftsstelle: Marketing', admin: 'Sonstiges (Ereignisse)', interest: 'Zinsen (Konto im Minus)',
  venue: 'Halle: Unterhalt der Anlagen', build: 'Halle: Bauten (Eigenmittel, Kreditraten)', rental: 'Hallenvermietung (Fremdveranstaltungen)', loges: 'Logen (Saisonmiete)',
  sales: 'Geschäftsstelle: Vertrieb & Ticketing', fancare: 'Geschäftsstelle: Fanbetreuung', security: 'Sicherheitsdienst', mediaTeam: 'Medienteam',
  fines: 'Strafen (Verband, Behörden)', mediaOwn: 'Eigene Medien (Medienteam)',
};
export const INCOME: LedgerCategory[] = ['tickets', 'playoffs', 'catering', 'merch', 'sponsors', 'media', 'subsidy', 'loges', 'rental', 'mediaOwn'];
export const EXPENSE: LedgerCategory[] = ['salaries', 'perks', 'bonus', 'staff', 'social', 'youth', 'arena', 'gameday', 'matchday', 'fees', 'travel', 'equipment', 'medical', 'license', 'sales', 'marketing', 'fancare', 'office', 'mediaTeam', 'security', 'venue', 'build', 'fines', 'admin', 'interest'];

/** Erklärung je Posten (Anzeige: wovon er abhängt; A-18 auch für Einnahmen) */
export const CATEGORY_HINT: Partial<Record<LedgerCategory, string>> = {
  tickets: 'Zuschauer × Preise je Heimspiel (Steh-, Sitzplätze, Dauerkarten anteilig); Auslastung folgt Erfolg, Fanbasis und Preisen',
  playoffs: 'Heimspiele in den Playoffs – Zuschauer × Preise, meist volle Halle',
  catering: 'je Zuschauer und Heimspiel, nach Preisstufe und Komfort der Halle',
  merch: 'Fanbasis und Erfolg, dazu Aktionen im Fanshop',
  sponsors: 'laufende Sponsorverträge, monatlich verbucht (Verein › Sponsoren)',
  media: 'TV-Geld der Liga, nach Liga und Tabellenplatz, monatlich verbucht',
  subsidy: 'Zuschüsse von Mäzen, Konzern oder Spendern – zählen nicht zum Umsatz',
  salaries: 'Grundgehälter aller Spieler unter Vertrag, monatlich',
  perks: 'Wohnung, Auto und weitere Zusagen aus den Spielerverträgen',
  bonus: 'Prämien für Siege, Punkte, Tore und Saisonziele laut Verträgen',
  staff: 'Gehälter von Trainern, Scouts, Physio und weiteren Angestellten',
  matchday: 'Aktionen am Spieltag und Wareneinsatz für Catering und Fanshop',
  admin: 'Ausgaben aus Ereignissen (Zufallsereignisse, Termine, Entscheidungen)',
  interest: 'Zinsen, solange das Konto im Minus ist',
  social: 'Anteil auf alle Gehälter von Spielern und Staff – teure Kader kosten mehr als ihr Gehalt',
  youth: 'Größe des Nachwuchsbereichs: Fanbasis und Vereinstyp',
  arena: 'Plätze der Halle je Heimspiel (städtische Halle oder Betreiber; eigene Halle: keine Miete)',
  venue: 'Wert der Räume, des Komforts und der Logen; eigene Halle zusätzlich je Platz (Verein › Ausbau)',
  build: 'Bauten aus Eigenmitteln (sofort) und Kreditraten (je Saison)',
  rental: 'nur eigene Halle: Konzerte und Messen, je Platz und Komfort',
  loges: 'Logen an Firmen vermietet – Miete nach Liga und Ansehen, Anzahl nach Ansehen und Treue der Business-Fans',
  gameday: 'je Heimspiel und Zuschauer (Eis, Energie, Sanitäter)',
  security: 'je Heimspiel: Zuschauer × Risiko (Derby, Playoffs) × Stufe des Sicherheitsdienstes',
  sales: 'Plätze × Heimspiele × Stufe der Abteilung',
  fancare: 'Fanbasis × Liga × Stufe der Abteilung',
  mediaTeam: 'Stufe des Medienteams × Liga',
  mediaOwn: 'eigene Kanäle des Medienteams: Fanbasis × Liga',
  fines: 'Verbandsstrafen nach Vorfällen, Pannen der Verwaltung',
  fees: 'Anteil an den Ticketeinnahmen',
  travel: 'je Auswärtsspiel: echte Entfernung, Reise-Leitlinie (Übernachtung, Flug)',
  equipment: 'je Kaderspieler × Stufe der Ausrüstung; ein Ausrüster-Sponsor übernimmt einen Teil',
  medical: 'je verletztem Spieler und Monat; ein guter Physio spart',
  license: 'Liga-Lizenz und Schiedsrichter je Heimspiel – nach Liga; dazu Strafen, wenn die Halle die Lizenzauflagen nicht erfüllt',
  office: 'Liga, Verträge (Spieler und Staff) und Umsatz × Stufe der Abteilung',
  marketing: 'Stadtgröße × Liga × Stufe der Abteilung',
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

