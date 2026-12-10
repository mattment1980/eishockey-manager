import type { Club, World, Staff, StaffRole, News } from '@ehm/schema';
import { summerOf, setSummer } from './summerState.ts';
import { makeContract } from '@ehm/schema';
import { toDisplay } from './ratings.ts';
import { staffOfClub, contractedTo } from './update.ts';
import { bookExpense } from './ledger.ts';
import { addNews, myNews } from './news.ts';
import { fmtNum } from './format.ts';
import { ROLE_LIMIT } from './config/market.ts';
import { contractCost } from './market/labels.ts';
import { STAFF_TERM_DISCOUNT, STAFF_QUALITY } from './config/market.ts';
import { loanSalaryShare } from './loanStats.ts';

/**
 * Staff-Markt: vereinslose Trainer, Scouts und die medizinische Abteilung einstellen und entlassen.
 * Gehälter laufen über das Monatsbuch („Gehälter Staff“); bei einer Entlassung wird die Hälfte
 * des Restvertrags als Abfindung fällig.
 */

export const STAFF_ROLE_LABEL: Record<StaffRole, string> = {
  headCoach: 'Cheftrainer', assistantCoach: 'Co-Trainer', goalieCoach: 'Torwarttrainer', scout: 'Scout',
  youthCoach: 'Nachwuchstrainer', manager: 'Geschäftsführer', doctor: 'Mannschaftsarzt', physio: 'Physiotherapeut', athleticsCoach: 'Athletiktrainer', sponsorManager: 'Sponsorenmanager', equipmentManager: 'Zeugwart', sportsDirector: 'Sportdirektor',
};

export { ROLE_LIMIT, STAFF_QUALITY };

/** Wichtigster Wert einer Rolle (für Markt und Gehalt) */
export const ROLE_MAIN: Record<StaffRole, keyof Staff['ratings']> = {
  headCoach: 'tactics', assistantCoach: 'tactics', goalieCoach: 'development', youthCoach: 'development', scout: 'scouting',
  manager: 'business', doctor: 'medical', physio: 'medical', athleticsCoach: 'medical', sponsorManager: 'business', equipmentManager: 'discipline', sportsDirector: 'scouting',
};

const BASE_SALARY: Record<StaffRole, number> = {
  headCoach: 110_000, assistantCoach: 60_000, goalieCoach: 45_000, youthCoach: 40_000, scout: 50_000, manager: 90_000,
  doctor: 55_000, physio: 40_000, athleticsCoach: 45_000, sponsorManager: 60_000, equipmentManager: 32_000, sportsDirector: 80_000,
};

/** Jahresgehalt nach Rolle und Qualität (intern 1–200) */
export function staffSalary(role: StaffRole, q: number): number {
  // steile Kurve: schwacher Staff (Teilzeit, Halbprofi) ist billig, Spitzenleute teuer (STAFF_QUALITY.SALARY_POWER)
  return Math.round((BASE_SALARY[role] * Math.pow(Math.max(35, q) / 100, STAFF_QUALITY.SALARY_POWER)) / 1000) * 1000;
}

/** Gehaltsforderung eines Staff-Mitglieds – nur nach Rolle und Können (Entscheidung Matthias 30.11.2026, nicht nach Liga) */
export const askingSalary = (s: Staff, idx?: Record<string, number>) => Math.round((staffSalary(s.role, s.ratings[ROLE_MAIN[s.role]]) * staffPriceIndex(s.ratings[ROLE_MAIN[s.role]], idx)) / 1000) * 1000;

/**
 * Marktpreis für Staff (wie bei Spielern: Können bestimmt das Gehalt, der Preis je Leistungsklasse folgt Angebot und Nachfrage):
 * Index der Klasse nach Können – bis 70 Oberliga-Niveau, 100 Zweitliga-Niveau, ab 130 Erstliga-Niveau, dazwischen gleitend.
 */
export function staffPriceIndex(q: number, idx?: Record<string, number>): number {
  if (!idx) return 1;
  const i1 = idx['1'] ?? 1, i2 = idx['2'] ?? 1, i3 = idx['3'] ?? 1;
  if (q <= 70) return i3;
  if (q <= 100) return i3 + (i2 - i3) * ((q - 70) / 30);
  if (q <= 130) return i2 + (i1 - i2) * ((q - 100) / 30);
  return i1;
}

/**
 * Staff-Qualität (intern), die sich ein Verein leisten kann (Weltaufbau, nachbesetzte Stellen). P-06: nach dem Gehaltsrahmen
 * (dem Teil der Planung, aus dem Gehälter bezahlt werden), nicht mehr nach dem Etat; das Gehalt folgt dann der Qualität (askingSalary).
 * Ohne Gehaltsrahmen (vor der ersten Saisonplanung) Grundqualität.
 */
export function staffQualityFor(club: Club): number {
  const Q = STAFF_QUALITY;
  const frame = club.finances.salaryBudget;
  if (!frame) return Q.BASE;
  return Math.max(Q.MIN, Math.min(Q.MAX, Q.BASE + Q.PER_DOUBLING * Math.log2(Math.max(0.2, frame / Q.FRAME_REF))));
}

/** Wert (1–20) des besten Mitglieds einer Rolle im Verein; 0 = Stelle unbesetzt */
export function staffLevel(world: World, clubId: string, role: StaffRole): number {
  let best = 0;
  for (const s of staffOfClub(world, clubId)) if (s.role === role) best = Math.max(best, toDisplay(s.ratings[ROLE_MAIN[role]]));
  return best;
}


/** Einstellen: Vertrag über `seasons` Saisons zur Gehaltsforderung */
export function hireStaff(world: World, clubId: string, staffId: string, seasons = 2): { world: World; error?: string } {
  const s = world.staff.find((x) => x.id === staffId);
  if (!s || s.contract) return { world, error: 'nicht mehr verfügbar' };
  const count = world.staff.filter((x) => contractedTo(x, clubId) && x.role === s.role).length;
  if (count >= ROLE_LIMIT[s.role]) return { world, error: `höchstens ${ROLE_LIMIT[s.role]} ${STAFF_ROLE_LABEL[s.role]} – erst jemanden entlassen` };
  const contract = makeContract({ clubId, salary: askingSalary(s, world.market.priceIndex), untilSeason: world.season + seasons - 1, role: 'regular' });
  return {
    world: addNews(
      { ...world, staff: world.staff.map((x) => (x.id === staffId ? { ...x, contract } : x)) },
      myNews(world.date, `${STAFF_ROLE_LABEL[s.role]} ${s.firstName} ${s.lastName} unterschreibt bis ${world.season + seasons}.`, 'staff'),
    ),
  };
}

/** Abfindung bei Entlassung: halbes Restgehalt bis Vertragsende (mindestens ein halbes Jahresgehalt × 0,5) */
export function severance(world: World, s: Staff): number {
  if (!s.contract) return 0;
  const years = Math.max(0.5, s.contract.untilSeason - world.season + 0.5);
  return Math.round((s.contract.salary * years * 0.5) / 1000) * 1000;
}

/** Entlassen: Abfindung wird gebucht, die Person steht wieder auf dem Markt */
export function releaseStaff(world: World, staffId: string): World {
  const s = world.staff.find((x) => x.id === staffId);
  if (!s?.contract) return world;
  const cost = severance(world, s);
  const w = bookExpense(world, s.contract.clubId, 'staff', cost, 'severance');
  return addNews(
    { ...w, staff: w.staff.map((x) => (x.id === staffId ? { ...x, contract: null } : x)) },
    myNews(w.date, `${STAFF_ROLE_LABEL[s.role]} ${s.firstName} ${s.lastName} entlassen – Abfindung ${fmtNum(cost)} €.`, 'staff'),
  );
}

// ---------- Vertragsgespräche mit dem Staff (Sommerpause, Kaderplanung) ----------

export { STAFF_TERM_DISCOUNT };

/** Staff des Vereins, dessen Vertrag mit dieser Saison endet */
export const expiringStaff = (world: World, clubId: string) => world.staff.filter((s) => contractedTo(s, clubId) && s.contract.untilSeason <= world.season);

/** Gehaltsforderung für eine Verlängerung um `years` Saisons: Marktwert, mindestens 3 % mehr als bisher, Rabatt für längere Laufzeit */
export function staffDemand(s: Staff, years = 1, idx?: Record<string, number>): number {
  const base = Math.max(askingSalary(s, idx), Math.round((s.contract?.salary ?? 0) * 1.03));
  return Math.round((base * (1 - STAFF_TERM_DISCOUNT * (Math.min(3, Math.max(1, years)) - 1))) / 1000) * 1000;
}

/** Verlängern um 1–3 Saisons zur Forderung (ab der nächsten Saison) */
export function extendStaff(world: World, staffId: string, years: number): World {
  const s = world.staff.find((x) => x.id === staffId);
  if (!s?.contract || s.contract.untilSeason > world.season) return world;
  const y = Math.min(3, Math.max(1, Math.round(years)));
  const salary = staffDemand(s, y, world.market.priceIndex);
  const base = world.offseason ? setSummer(world, s.contract.clubId, (x) => ({ ...x, staffLeave: x.staffLeave.filter((id) => id !== staffId) })) : world;
  return addNews(
    { ...base, staff: world.staff.map((x) => (x.id === staffId ? { ...x, contract: { ...s.contract!, untilSeason: world.season + y, salary } } : x)) },
    myNews(world.date, `${STAFF_ROLE_LABEL[s.role]} ${s.firstName} ${s.lastName} verlängert bis ${world.season + y + 1} (${fmtNum(salary)} € pro Jahr).`, 'staff'),
  );
}

/** Auslaufenden Vertrag nicht verlängern (oder die Entscheidung zurücknehmen) */
export function setStaffLeave(world: World, staffId: string, leave: boolean): World {
  const clubId = world.staff.find((x) => x.id === staffId)?.contract?.clubId;
  if (!world.offseason || !clubId) return world;
  const list = summerOf(world, clubId).staffLeave.filter((id) => id !== staffId);
  return setSummer(world, clubId, (x) => ({ ...x, staffLeave: leave ? [...list, staffId] : list }));
}

/** Kernrollen, die jeder KI-Verein behält: Cheftrainer, Torwarttrainer und die medizinische Abteilung (Arzt, Physio, Athletik) */
export const CORE_STAFF_ROLES: StaffRole[] = ['headCoach', 'goalieCoach', 'doctor', 'physio', 'athleticsCoach'];

/**
 * Knappe Kasse (P-08, Matthias 08.12.2026, Ausgabenmanagement): Personal (Spieler mit Nebenleistungen + Staff) über dem Gehaltsrahmen
 * oder Konto im Minus (nicht schon unter der Reserve – sonst verlören viele gesunde Vereine ihren Sportdirektor, Z-4). Dann hält ein KI-Verein nur Kernrollen und eine Person je weiterer Rolle (Co-Trainer, Nachwuchs, Scout);
 * Zusatzstellen (Sportdirektor, Geschäftsführer, Sponsorenmanager, Zeugwart) werden nicht verlängert und nicht neu besetzt.
 */
export function aiMoneyTight(world: World, club: Club): boolean {
  if (club.controller.type !== 'ai') return false;
  // Gehalt mit Anteil (K-18 Stufe 2): abgegebene halb, aufgenommene Förderspieler halb
  const players = world.players.reduce((t, p) => t + (p.loan && p.contract ? Math.round(p.contract.salary * loanSalaryShare(p, club.id)) + (contractedTo(p, club.id) ? contractCost(p.contract) - p.contract.salary : 0) : contractedTo(p, club.id) ? contractCost(p.contract!) : 0), 0);
  const staff = world.staff.reduce((t, s) => t + (contractedTo(s, club.id) ? s.contract.salary : 0), 0);
  return players + staff > club.finances.salaryBudget || club.finances.balance < 0;
}

/**
 * Saisonwechsel: Auslaufende Staff-Verträge.
 * - Manager-Verein: „nicht verlängern“ → die Person geht auf den Staff-Markt; ohne Entscheidung verlängert der Vorstand um ein Jahr zur Forderung.
 * - KI-Vereine: laufen ein Jahr weiter; bei knapper Kasse nur Kernrollen und je weiterer Rolle die erste Person (P-08).
 */
export function extendStaffContracts(world: World, nextSeason: number): World {
  const leave = new Set(world.clubs.flatMap((c) => c.summer?.staffLeave ?? []));
  // P-08: bei knapper Kasse gehen Zusatzstellen und zweite Besetzungen (die günstigere Person je Rolle bleibt)
  const tight = new Set(world.clubs.filter((c) => aiMoneyTight(world, c)).map((c) => c.id));
  const dropAi = new Set<string>();
  for (const id of tight) {
    const mine = world.staff.filter((s) => contractedTo(s, id)).sort((a, b) => a.contract!.salary - b.contract!.salary);
    const seen = new Set<StaffRole>();
    for (const s of mine) {
      const extra = !CORE_STAFF_ROLES.includes(s.role) && (seen.has(s.role) || ['sportsDirector', 'manager', 'sponsorManager', 'equipmentManager'].includes(s.role));
      seen.add(s.role);
      if (extra && s.contract!.untilSeason < nextSeason) dropAi.add(s.id);
    }
  }
  const humanIds = new Set(world.clubs.filter((c) => c.controller.type === 'human').map((c) => c.id));
  let w = world;
  const notes: string[] = [];
  const staff = world.staff.map((s) => {
    if (!s.contract || s.contract.untilSeason >= nextSeason) return s;
    // KI: verlängert zum Marktpreis (Können × Preis der Leistungsklasse) – auch günstiger, wenn der Markt fällt
    if (!humanIds.has(s.contract.clubId)) return dropAi.has(s.id) ? { ...s, contract: null } : { ...s, contract: { ...s.contract, untilSeason: nextSeason, salary: askingSalary(s, world.market.priceIndex) } };
    if (leave.has(s.id)) { notes.push(`${STAFF_ROLE_LABEL[s.role]} ${s.firstName} ${s.lastName} verlässt den Verein (Vertrag nicht verlängert).`); return { ...s, contract: null }; }
    const salary = staffDemand(s, 1, world.market.priceIndex);
    notes.push(`Der Vorstand verlängert mit ${STAFF_ROLE_LABEL[s.role]} ${s.firstName} ${s.lastName} um ein Jahr (${fmtNum(salary)} €).`);
    return { ...s, contract: { ...s.contract, untilSeason: nextSeason, salary } };
  });
  w = { ...w, staff };
  for (const n of notes) w = addNews(w, myNews(w.date, n, 'staff'));
  return w;
}
