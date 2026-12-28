/**
 * Vereinsbuch (Blattdatei, X-11): Buchungsarten und Buchen einer Einnahme/Ausgabe. Ohne Abhängigkeit zur übrigen Wirtschaft,
 * damit Teilsysteme (Events, Markt, Staff, Dauerkarten) buchen können, ohne `economy.ts` zu importieren.
 */
import type { Club, World } from '@ehm/schema';
import { monthKey } from './calendar.ts';
import { updateClub } from './update.ts';
import { EVT } from '../config/events.ts';

/** Einnahmen, die der Verein nicht selbst erwirtschaftet: zählen nicht zum Umsatz */
export const NO_REVENUE: string[] = ['subsidy', 'startCapital'];

/** Umsatz einer Bilanz: selbst erwirtschaftete Einnahmen ohne Zuschüsse und Startkapital */
export const bookRevenue = (items: Record<string, number>): number => Object.entries(items).reduce((t, [k, v]) => t + (v > 0 && !NO_REVENUE.includes(k) ? v : 0), 0);

/**
 * Umsatz eines Vereins (P-06, Grundsatz „Entscheidungen auf realen Daten“): Einnahmen der letzten Abschlussbilanz ohne Zuschüsse.
 * Ohne Vorsaison (neue Welt) die geplanten Einnahmen der laufenden Saison. Maßstab für Kreditlinie, Schuldentiefe,
 * Hallenbau, Mäzen und KI-Schwellen – der Etat ist dafür nicht mehr zuständig.
 */
export function revenueOf(club: Club): number {
  const h = club.finances.history?.at(-1);
  if (h) {
    // Umsatz = selbst erwirtschaftete Einnahmen; Zuschüsse (Mäzen, Konzern, Spenden) zählen nicht dazu
    const r = bookRevenue(h.items);
    if (r > 0) return r;
  }
  return Math.max(1, club.finances.incomePlan ?? 0);
}

export type LedgerCategory =
  | 'tickets' | 'catering' | 'merch' | 'sponsors' | 'media' | 'playoffs' | 'subsidy'
  | 'salaries' | 'perks' | 'bonus' | 'staff' | 'social' | 'youth' | 'arena' | 'gameday' | 'matchday' | 'fees' | 'travel' | 'equipment' | 'medical'
  | 'license' | 'office' | 'marketing' | 'admin' | 'interest' | 'venue' | 'build' | 'rental' | 'loges'
  | 'sales' | 'fancare' | 'security' | 'mediaTeam' | 'fines' | 'mediaOwn' | 'youthFund' | 'grounds' | 'startCapital';

export const CATEGORY_LABEL: Record<LedgerCategory, string> = {
  tickets: 'Ticketing', catering: 'Catering', merch: 'Fanshop & Merchandising', subsidy: 'Zuschüsse der Gesellschafter', sponsors: 'Sponsoring', media: 'Medien', playoffs: 'Playoff-Ticketing',
  salaries: 'Gehälter Spieler', perks: 'Nebenleistungen (Wohnung, Auto, …)', bonus: 'Prämien', staff: 'Gehälter Staff', social: 'Sozialabgaben & Versicherung', youth: 'Nachwuchs', arena: 'Hallenmiete', gameday: 'Spieltagsbetrieb (Ordner, Security, Energie)',
  matchday: 'Catering, Fanshop, Aktionen', fees: 'Ticketing-Gebühren', travel: 'Reisen', equipment: 'Ausrüstung', medical: 'Medizin & Reha', license: 'Lizenz, Verband, Schiedsrichter',
  office: 'Geschäftsstelle: Verwaltung', marketing: 'Geschäftsstelle: Marketing', admin: 'Sonstiges (Ereignisse)', interest: 'Zinsen (Konto im Minus)',
  venue: 'Halle: Unterhalt der Anlagen', build: 'Halle: Bauten (Eigenmittel, Kreditraten)', rental: 'Hallenvermietung (Fremdveranstaltungen)', loges: 'Logen (Saisonmiete)',
  sales: 'Geschäftsstelle: Vertrieb & Ticketing', fancare: 'Geschäftsstelle: Fanbetreuung', security: 'Sicherheitsdienst', mediaTeam: 'Medienteam',
  fines: 'Strafen (Verband, Behörden)', mediaOwn: 'Eigene Medien (Medienteam)', youthFund: 'Nachwuchsförderung der Liga',
  grounds: 'Vereinsgelände: Bauten und Unterhalt', startCapital: 'Startkapital',
};
export const INCOME: LedgerCategory[] = ['tickets', 'playoffs', 'catering', 'merch', 'sponsors', 'media', 'youthFund', 'subsidy', 'loges', 'rental', 'mediaOwn', 'startCapital'];
export const EXPENSE: LedgerCategory[] = ['salaries', 'perks', 'bonus', 'staff', 'social', 'youth', 'arena', 'gameday', 'matchday', 'fees', 'travel', 'equipment', 'medical', 'license', 'sales', 'marketing', 'fancare', 'office', 'mediaTeam', 'security', 'venue', 'build', 'grounds', 'fines', 'admin', 'interest'];

/** Erklärung je Posten (Anzeige: wovon er abhängt; A-18 auch für Einnahmen) */
export const CATEGORY_HINT: Partial<Record<LedgerCategory, string>> = {
  tickets: 'Zuschauer × Preise je Heimspiel (Steh-, Sitzplätze, Dauerkarten anteilig); Auslastung folgt Erfolg, Fanbasis und Preisen',
  playoffs: 'Heimspiele in den Playoffs – Zuschauer × Preise, meist volle Halle',
  catering: 'je Zuschauer und Heimspiel, nach Preisstufe und Komfort der Halle',
  merch: 'Fanbasis und Erfolg, dazu Aktionen im Fanshop',
  sponsors: 'laufende Sponsorverträge, monatlich verbucht (Verein › Sponsoren)',
  media: 'TV-Geld der Liga, nach Liga und Tabellenplatz, monatlich verbucht; ein Viertel geht in die Nachwuchsförderung',
  youthFund: 'Topf der Liga für die Vorsaison: 70 % nach den Sternen der Jugendarbeit, 30 % nach der Eiszeit junger Deutscher – einmal zum Saisonstart',
  subsidy: 'Zuschüsse von Mäzen, Konzern oder Spendern – zählen nicht zum Umsatz',
  startCapital: 'einmalig zur Gründung eines neuen Vereins – zählt nicht zum Umsatz',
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
  grounds: 'Prestigebauten auf dem Vereinsgelände: Bausumme sofort, Unterhalt monatlich, Renovierungen (Verein › Stadion & Gelände)',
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

/**
 * Kostenart innerhalb einer Kategorie (A-25, rein darstellend): ein Schlüssel (z. B. 'away') oder Gewichte je Schlüssel,
 * nach denen der Betrag aufgeteilt wird (z. B. Gehälter je Staff-Rolle, Tickets je Platzkategorie). Bei allen Vereinen gespeichert (T-14 S5).
 */
export type LedgerSub = string | Record<string, number>;

export function bookExpense(world: World, clubId: string, cat: LedgerCategory, amount: number, sub?: LedgerSub): World {
  return updateClub(world, clubId, (c) => book(c, monthKey(world.date), cat, -amount, sub));
}

/** Betrag nach Gewichten aufteilen (Rest auf den größten Anteil, damit die Summe stimmt) */
export function splitAmount(amount: number, weights: Record<string, number>): Record<string, number> {
  const keys = Object.keys(weights).filter((k) => weights[k] > 0);
  const total = keys.reduce((t, k) => t + weights[k], 0);
  if (!total) return { other: amount };
  const out: Record<string, number> = {};
  let rest = amount;
  for (const k of keys) { out[k] = Math.round((amount * weights[k]) / total); rest -= out[k]; }
  const big = keys.reduce((a, b) => (weights[b] > weights[a] ? b : a));
  out[big] += rest;
  return out;
}

export function book(club: Club, month: string, cat: LedgerCategory, amount: number, sub?: LedgerSub): Club {
  const ledger = club.finances.ledger.map((m) => ({ ...m, items: { ...m.items } }));
  let entry = ledger.find((m) => m.month === month);
  if (!entry) { entry = { month, items: {} }; ledger.push(entry); ledger.sort((a, b) => a.month.localeCompare(b.month)); }
  entry.items[cat] = (entry.items[cat] ?? 0) + amount;
  if (sub !== undefined && amount) {
    const parts = typeof sub === 'string' ? { [sub]: amount } : splitAmount(amount, sub);
    const d = { ...(entry.details ?? {}) };
    const c = { ...(d[cat] ?? {}) };
    for (const [k, v] of Object.entries(parts)) c[k] = (c[k] ?? 0) + v;
    d[cat] = c;
    entry.details = d;
  }
  return { ...club, finances: { ...club.finances, ledger, balance: Math.round(club.finances.balance + amount) } };
}

/** Summen je Kostenart über mehrere Monate */
export function sumDetails(months: { details?: Record<string, Record<string, number>> }[]): Record<string, Record<string, number>> {
  const out: Record<string, Record<string, number>> = {};
  for (const m of months) for (const [cat, parts] of Object.entries(m.details ?? {})) {
    const c = (out[cat] ??= {});
    for (const [k, v] of Object.entries(parts)) c[k] = (c[k] ?? 0) + v;
  }
  return out;
}

/** Bezeichnung einer Kostenart (Rollen, Sponsoren u. ä. tragen ihren Namen selbst: Schlüssel mit „:“ → Text danach) */
export const SUB_LABEL: Record<string, string> = {
  G: 'Torhüter', D: 'Verteidiger', F: 'Stürmer', players: 'Spieler', staff: 'Staff', other: 'übrige',
  release: 'Abfindungen / Vertragsauflösungen', agent: 'Beraterhonorare', severance: 'Abfindungen Staff', talks: 'Zusagen aus Gesprächen',
  games: 'Heimspiele', season: 'Dauerkarten',
  standing: 'Stehplätze', seated: 'Sitzplätze', business: 'VIP-Plätze', seasonStanding: 'Dauerkarten Stehplatz', seasonSeated: 'Dauerkarten Sitzplatz', seasonBusiness: 'Dauerkarten VIP',
  event: 'Ereignisse und Aktionen', kiosk: 'Kioske', vip: 'VIP-Bereich', lease: 'Grundpacht', test: 'Testspiele', away: 'Auswärtsspiele', camp: 'Trainingslager',
  rent: 'Mietaufschlag Betreiber', referee: 'Schiedsrichter', fee: 'Lizenzgebühr', awayRoom: 'Strafe Gästekabine', licence: 'Strafe Lizenzauflagen',
  grant: 'fester Mäzen-Zuschuss', patron: 'Bitten an den Mäzen', relief: 'Mäzen gleicht Minus aus', corporate: 'Konzernzuschuss', donation: 'Spendenaufruf', board: 'Zuschuss des Vorstands',
  bonus: 'Boni', catering: 'Catering-Wareneinsatz', shop: 'Fanshop-Wareneinsatz und Läden',
  basis: 'Basis-Teams U9–U15', teams: 'U17 / U20', helpers: 'Übungsleiter', rinks: 'weitere Eisflächen', housing: 'Wohnraum', center: 'Leistungszentrum',
  equipment: 'Ausrüstung Nachwuchs', loans: 'Kreditraten', poach: 'Abwerbung / Ausbildungsentschädigung', trainFee: 'Ausbildungsentschädigung (Vertragsspieler bis U23)', importLevy: 'Abgabe je Ausländer (Nachwuchsförderung)', cash: 'Bauten aus Eigenmitteln', site: 'Baustelle',
};
export const subLabel = (key: string) => (key.includes(':') ? key.slice(key.indexOf(':') + 1) : SUB_LABEL[key] ?? key);


/**
 * P-08/K-13 1d (B-09): Geldbeträge von Ereignissen, Spieltagsaktionen und Trainingslager wachsen mit der Größe des Vereins –
 * Umsatz der Vorsaison ÷ EVT.MONEY_REF, begrenzt auf EVT.MONEY_MIN–MONEY_MAX (statt fester Euro-Beträge).
 */
export const moneyScale = (club: Club): number => Math.max(EVT.MONEY_MIN, Math.min(EVT.MONEY_MAX, revenueOf(club) / EVT.MONEY_REF));
