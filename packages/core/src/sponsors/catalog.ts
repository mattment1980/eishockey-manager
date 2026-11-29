/** Sponsoring: Flächen, Partner-Typen, Kennzahlen (SPON), Fantasienamen */
import { hash01 } from '../calendar.ts';
import type { Club, SponsorBonus, SponsorSlot, SponsorType } from '@ehm/schema';

export const SLOT: Record<SponsorSlot, { label: string; area: string; share: number; termine: [number, number]; types: Partial<Record<SponsorType, number>> }> = {
  main: { label: 'Hauptsponsor', area: 'Trikotbrust', share: 0.27, termine: [2, 4], types: { konzern: 3, mittelstand: 2, bank: 2, brauerei: 1, autohaus: 1, startup: 1 } },
  sleeve: { label: 'Trikotärmel', area: 'Trikot', share: 0.05, termine: [0, 1], types: { mittelstand: 3, autohaus: 2, startup: 2, bank: 1 } },
  pants: { label: 'Hose', area: 'Trikot', share: 0.045, termine: [0, 1], types: { mittelstand: 3, brauerei: 1, autohaus: 1, startup: 1 } },
  helmet: { label: 'Helm', area: 'Trikot', share: 0.05, termine: [0, 1], types: { mittelstand: 2, konzern: 1, startup: 2, bank: 1 } },
  ice: { label: 'Eisfläche', area: 'Mittelkreis & Bullypunkte', share: 0.09, termine: [1, 2], types: { konzern: 2, bank: 2, brauerei: 2, mittelstand: 1 } },
  boards: { label: 'Bande', area: 'Bandenpool', share: 0.15, termine: [0, 1], types: { mittelstand: 4, brauerei: 1, autohaus: 1 } },
  naming: { label: 'Hallenname', area: 'Namensrecht der Halle', share: 0.12, termine: [1, 3], types: { konzern: 3, bank: 2, brauerei: 1, mittelstand: 1 } },
  outfitter: { label: 'Ausrüster', area: 'Ausrüstung & Teamkleidung', share: 0.05, termine: [0, 1], types: { mittelstand: 2, startup: 1, konzern: 1 } },
  business: { label: 'Business-Club', area: 'Sponsorenpool & Logen', share: 0.175, termine: [1, 2], types: { mittelstand: 5, bank: 1 } },
};
export const SLOT_ORDER: SponsorSlot[] = ['main', 'naming', 'business', 'boards', 'ice', 'sleeve', 'helmet', 'pants', 'outfitter'];

export const TYPE: Record<SponsorType, { label: string; wants: string; pay: number; bonusShare: number; patience: number; flex: [number, number] }> = {
  mittelstand: { label: 'Regionaler Mittelständler', wants: 'Fannähe und Treue – verzeiht Durststrecken', pay: 0.95, bonusShare: 0.1, patience: 0.8, flex: [1.05, 1.18] },
  konzern: { label: 'Konzern', wants: 'Erfolg und Sichtbarkeit – springt bei Misserfolg schnell ab', pay: 1.2, bonusShare: 0.35, patience: 0.45, flex: [1.08, 1.25] },
  brauerei: { label: 'Brauerei', wants: 'volle Halle – Bonus nach Zuschauerschnitt', pay: 1, bonusShare: 0.22, patience: 0.7, flex: [1.05, 1.2] },
  autohaus: { label: 'Autohaus', wants: 'Spieler in der Werbung (Werbedreh)', pay: 0.95, bonusShare: 0.15, patience: 0.7, flex: [1.05, 1.18] },
  bank: { label: 'Bank / Versicherung', wants: 'sauberes Image und Nachwuchsarbeit – reagiert auf Skandale', pay: 1.05, bonusShare: 0.15, patience: 0.6, flex: [1.05, 1.15] },
  startup: { label: 'Start-up', wants: 'Aufmerksamkeit – zahlt gut, kann aber pleitegehen', pay: 1.25, bonusShare: 0.2, patience: 0.55, flex: [1.1, 1.3] },
};

export const SPON = {
  /** Wert eines Pflichttermins (Anteil am Grundbetrag) beim Verhandeln */
  TERMIN_VALUE: 0.07,
  /** Zufriedenheit: Abzug je fehlendem Pflichttermin am Saisonende */
  MISSED_TERMIN: 12,
  /** Ausstieg bei Zufriedenheit unter */
  QUIT_BELOW: 15,
  /** Insolvenzrisiko eines Start-ups pro Monat */
  STARTUP_BANKRUPT: 0.012,
  /** Chance je Monat und freier Fläche auf ein Angebot während der Saison */
  MIDSEASON_OFFER: 0.35,
  /** Angebote während der Saison sind weniger wert */
  MIDSEASON_VALUE: 0.75,
  MAX_ROUNDS: 3,
};

export const k1 = (v: number) => Math.round(v / 1000) * 1000;

// ---------- Namen (Fantasie) ----------

const SURNAMES = ['Hollerbach', 'Krämer', 'Steinlein', 'Wagenknecht', 'Brandl', 'Oberhuber', 'Lindner', 'Pfeffer', 'Rauscher', 'Ehrenreich', 'Kessler', 'Moosbrugger', 'Albrecht', 'Hagedorn', 'Ziegler', 'Vogl'];
const TRADES = ['Haustechnik', 'Bau', 'Logistik', 'Elektro', 'Holzbau', 'Metallbau', 'Fensterbau', 'Gebäudereinigung', 'Spedition', 'Druckerei'];
const CORPS = ['Nordwerk', 'Valtron', 'Arvena', 'Kordia', 'Helion Industries', 'Talmar', 'Corvinus', 'Brightfeld', 'Sanova', 'Orbis Energie'];
const STARTS = ['Byte', 'Flux', 'Nova', 'Kraft', 'Puls', 'Klar', 'Funke', 'Welle'];
const ENDS = ['ly', 'io', 'werk', 'hub', 'lab', 'bit'];

export function sponsorName(type: SponsorType, club: Club, key: string): string {
  const r = (n: number, i: number) => Math.floor(hash01(`${key}:${i}`) * n);
  const sur = SURNAMES[r(SURNAMES.length, 1)];
  switch (type) {
    case 'mittelstand': return `${sur} ${TRADES[r(TRADES.length, 2)]}`;
    case 'konzern': return CORPS[r(CORPS.length, 3)];
    case 'brauerei': return [`Brauerei ${sur}`, `${sur}bräu`, `${club.city}er Brauhaus`][r(3, 4)];
    case 'autohaus': return `Autohaus ${sur}`;
    case 'bank': return [`Regionalbank ${club.city}`, `${club.city}er Versicherungsverein`, `Bankhaus ${sur}`, `${sur} Privatbank`, `Volkskasse ${club.city}`][r(5, 5)];
    case 'startup': return `${STARTS[r(STARTS.length, 6)]}${ENDS[r(ENDS.length, 7)]}`;
  }
}

/** Name, den der Verein noch nicht als Partner hat */
export function uniqueName(type: SponsorType, club: Club, key: string): string {
  const used = new Set([...club.sponsors.deals.map((d) => d.name), ...club.sponsors.offers.map((o) => o.name)]);
  for (let i = 0; i < 24; i++) { const n = sponsorName(type, club, i ? `${key}:n${i}` : key); if (!used.has(n)) return n; }
  return sponsorName(type, club, key);
}

export const BONUS_LABEL: Record<SponsorBonus['kind'], string> = {
  playoffs: 'Playoffs erreicht', semifinal: 'Halbfinale erreicht', title: 'Meisterschaft', top6: 'Hauptrunde unter den ersten 6', attendance: 'Zuschauerschnitt',
};
