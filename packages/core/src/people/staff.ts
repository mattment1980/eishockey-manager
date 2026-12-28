import type { Club, World, Staff, StaffRole } from '@ehm/schema';
import { INPUT_MSG, type Refused, isInt, isNum, refuseInput } from '../base/index.ts';
import { summerOf, setSummer } from '../base/index.ts';
import { makeContract } from '@ehm/schema';
import { toDisplay } from '../base/index.ts';
import { clubOf, staffOfClub, contractedTo } from '../base/index.ts';
import { bookExpense } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { fmtNum } from '../base/index.ts';
import { ROLE_LIMIT, COACH_CHANGE } from '../config/market.ts';
import { daysBetween, p12On } from '../base/index.ts';
import { contractCost } from '../base/index.ts';
import { STAFF_TERM_DISCOUNT, STAFF_QUALITY, SALARY_POWER_ROLE } from '../config/market.ts';
import { hash01, k22Plan, levelOfClub, levels, loanSalaryShare, policyOf } from '../base/index.ts';
import { PSYCH_STAFF } from '../config/market.ts';
import { SPONSOR_WORK } from '../config/sponsors.ts';
import { AI_BUSINESS } from '../config/business.ts';
import { DIRECTOR } from '../config/scouting.ts';

/**
 * Staff-Markt: vereinslose Trainer, Scouts und die medizinische Abteilung einstellen und entlassen.
 * Gehälter laufen über das Monatsbuch („Gehälter Staff“); bei einer Entlassung wird die Hälfte
 * des Restvertrags als Abfindung fällig.
 */

export const STAFF_ROLE_LABEL: Record<StaffRole, string> = {
  headCoach: 'Cheftrainer', assistantCoach: 'Co-Trainer', goalieCoach: 'Torwarttrainer', scout: 'Scout',
  youthCoach: 'Nachwuchstrainer', manager: 'Geschäftsführer', doctor: 'Mannschaftsarzt', physio: 'Physiotherapeut', athleticsCoach: 'Athletiktrainer', sponsorManager: 'Sponsorenmanager', equipmentManager: 'Zeugwart', sportsDirector: 'Sportdirektor', psychologist: 'Psychologe',
};

export { ROLE_LIMIT, STAFF_QUALITY };

/** Wichtigster Wert einer Rolle (für Markt und Gehalt) */
export const ROLE_MAIN: Record<StaffRole, keyof Staff['ratings']> = {
  headCoach: 'tactics', assistantCoach: 'tactics', goalieCoach: 'development', youthCoach: 'development', scout: 'scouting',
  manager: 'business', doctor: 'medical', physio: 'medical', athleticsCoach: 'medical', sponsorManager: 'business', equipmentManager: 'discipline', sportsDirector: 'scouting', psychologist: 'motivation',
};

const BASE_SALARY: Record<StaffRole, number> = {
  headCoach: 110_000, assistantCoach: 60_000, goalieCoach: 45_000, youthCoach: 40_000, scout: 50_000, manager: 90_000,
  doctor: 55_000, physio: 40_000, athleticsCoach: 45_000, sponsorManager: 60_000, equipmentManager: 32_000, sportsDirector: 80_000, psychologist: 50_000,
};

/** Jahresgehalt nach Rolle und Qualität (intern 1–200) */
export function staffSalary(role: StaffRole, q: number): number {
  // steile Kurve: schwacher Staff (Teilzeit, Halbprofi) ist billig, Spitzenleute teuer (STAFF_QUALITY.SALARY_POWER)
  return Math.round((BASE_SALARY[role] * Math.pow(Math.max(35, q) / 100, SALARY_POWER_ROLE[role] ?? STAFF_QUALITY.SALARY_POWER)) / 1000) * 1000;
}

/** Gehaltsforderung eines Staff-Mitglieds – nur nach Rolle und Können (Entscheidung Matthias 30.11.2026, nicht nach Liga) */
export const askingSalary = (s: Staff) => staffSalary(s.role, s.ratings[ROLE_MAIN[s.role]]);

/**
 * Staff-Qualität (intern), die sich ein Verein leisten kann (Weltaufbau, nachbesetzte Stellen). P-06: nach dem Gehaltsrahmen
 * (dem Teil der Planung, aus dem Gehälter bezahlt werden), nicht mehr nach dem Etat; das Gehalt folgt dann der Qualität (askingSalary).
 * Ohne Gehaltsrahmen (vor der ersten Saisonplanung) Grundqualität.
 */
export const staffQualityFor = (club: Club): number => staffQualityAt(club.finances.salaryBudget);

/** Dieselbe Rechnung für ein beliebiges Personalbudget, z. B. das des neuen Plans (K-22 L81) */
export function staffQualityAt(frame: number): number {
  const Q = STAFF_QUALITY;
  if (!frame) return Q.BASE;
  return Math.max(Q.MIN, Math.min(Q.MAX, Q.BASE + Q.PER_DOUBLING * Math.log2(Math.max(0.2, frame / Q.FRAME_REF))));
}

/** Wert (1–20) des besten Mitglieds einer Rolle im Verein; 0 = Stelle unbesetzt */
export function staffLevel(world: World, clubId: string, role: StaffRole): number {
  let best = 0;
  for (const s of staffOfClub(world, clubId)) if (s.role === role) best = Math.max(best, toDisplay(s.ratings[ROLE_MAIN[role]]));
  return best;
}


/** Können eines Trainers als Schnitt der Trainerwerte, Anzeige 1–20 */
export function coachSkill(s: Staff): number {
  const r = s.ratings;
  return toDisplay((r.tactics + r.motivation + r.discipline + r.development) / 4);
}

/** Schnitt des Könnens der Cheftrainer auf der Ligastufe eines Vereins, ohne ihn selbst (E3.55); ohne Vergleich das Können `own` */
export function leagueCoachSkill(w: World, clubId: string, own: number): number {
  const lv = levelOfClub(w, clubId);
  const level = new Set(w.clubs.filter((c) => c.id !== clubId && c.matchplan && levelOfClub(w, c.id) === lv).map((c) => c.id));
  const xs = w.staff.filter((s) => s.role === 'headCoach' && s.contract && level.has(s.contract.clubId)).map(coachSkill);
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : own;
}

/** Sagt ein freier Cheftrainer dem Verein ab? Ja, wenn er klar besser ist als die Trainer der Liga – unter seiner Klasse arbeitet er nicht; über der obersten Liga gibt es keine stärkere (O-91) */
export const coachRefuses = (world: World, clubId: string, s: Staff): boolean =>
  s.role === 'headCoach' && levelOfClub(world, clubId) > levels(world)[0] && coachSkill(s) > leagueCoachSkill(world, clubId, coachSkill(s)) + COACH_CHANGE.REFUSE_ABOVE;

/** Einstellen: Vertrag über `seasons` Saisons zur Gehaltsforderung */
export function hireStaff(world: World, clubId: string, staffId: string, seasons = 2): { world: World; error?: string } {
  if (!isInt(seasons, 1, 3)) return refuseInput(world, INPUT_MSG.number);
  const s = world.staff.find((x) => x.id === staffId);
  if (!s || s.contract) return { world, error: 'nicht mehr verfügbar' };
  const count = world.staff.filter((x) => contractedTo(x, clubId) && x.role === s.role).length;
  if (count >= ROLE_LIMIT[s.role]) return { world, error: `höchstens ${ROLE_LIMIT[s.role]} ${STAFF_ROLE_LABEL[s.role]} – erst jemanden entlassen` };
  if (coachRefuses(world, clubId, s)) return { world, error: `${s.firstName} ${s.lastName} sagt ab – er will in einer stärkeren Liga arbeiten` };
  // P-12 b5b: Ruf als Trainerschleuder – Gehaltsfaktor nach Zahl der Entlassungen in den letzten COACH_CHANGE.YEARS Jahren
  const club = world.clubs.find((c) => c.id === clubId);
  const head = p12On() && s.role === 'headCoach' && club;
  const fired = head ? recentCoachChanges(club, world.date) : 0;
  const factor = fired ? COACH_CHANGE.SALARY[Math.min(fired, COACH_CHANGE.SALARY.length) - 1] : 1;
  const contract = makeContract({ clubId, salary: Math.round((askingSalary(s) * factor) / 1000) * 1000, untilSeason: world.season + seasons - 1, role: 'regular' });
  const w0 = head ? { ...world, clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, events: { ...c.events, coaching: { ...c.events.coaching, since: world.date } } } : c)) } : world;
  return {
    world: addNews(
      { ...w0, staff: w0.staff.map((x) => (x.id === staffId ? { ...x, contract } : x)) },
      myNews(world.date, `${STAFF_ROLE_LABEL[s.role]} ${s.firstName} ${s.lastName} unterschreibt bis ${world.season + seasons}.`, 'staff'),
    ),
  };
}

/** P-12 b5b: Entlassungen des Cheftrainers in den letzten COACH_CHANGE.YEARS Jahren */
export function recentCoachChanges(club: Club, date: string): number {
  return club.events.coaching.changes.filter((d) => daysBetween(d, date) < COACH_CHANGE.YEARS * 365).length;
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
  const clubId = s.contract.clubId;
  let w = bookExpense(world, clubId, 'staff', cost, 'severance');
  // P-12 b5b: Entlassung des Cheftrainers ins Gedächtnis des Vereins (3 Jahre rollierend)
  if (p12On() && s.role === 'headCoach') w = { ...w, clubs: w.clubs.map((c) => (c.id === clubId ? { ...c, events: { ...c.events, coaching: { changes: [...c.events.coaching.changes, world.date], since: null, prev: s.id } } } : c)) };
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
export function staffDemand(s: Staff, years = 1): number {
  const base = Math.max(askingSalary(s), Math.round((s.contract?.salary ?? 0) * 1.03));
  return Math.round((base * (1 - STAFF_TERM_DISCOUNT * (Math.min(3, Math.max(1, years)) - 1))) / 1000) * 1000;
}

/** Verlängern um 1–3 Saisons zur Forderung (ab der nächsten Saison) */
export function extendStaff(world: World, staffId: string, years: number): World;
export function extendStaff(world: World, staffId: string, years: number): World | Refused {
  if (!isNum(years)) return refuseInput(world, INPUT_MSG.number);
  const s = world.staff.find((x) => x.id === staffId);
  if (!s?.contract || s.contract.untilSeason > world.season) return world;
  const y = Math.min(3, Math.max(1, Math.round(years)));
  const salary = staffDemand(s, y);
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
  // K-22 L17: Der Plan der kommenden Saison sagt, ob Geld für zusätzliches Personal da ist
  if (k22Plan() && club.plan) {
    return club.plan.money.staffExtra === 0 || !!club.plan.staffCut || club.finances.balance < 0;
  }
  // Gehalt mit Anteil (K-18 Stufe 2): abgegebene halb, aufgenommene Förderspieler halb
  const players = world.players.reduce((t, p) => t + (p.loan && p.contract ? Math.round(p.contract.salary * loanSalaryShare(p, club.id)) + (contractedTo(p, club.id) ? contractCost(p.contract) - p.contract.salary : 0) : contractedTo(p, club.id) ? contractCost(p.contract!) : 0), 0);
  const staff = world.staff.reduce((t, s) => t + (contractedTo(s, club.id) ? s.contract.salary : 0), 0);
  return players + staff > club.finances.salaryBudget || club.finances.balance < 0;
}

/** Rollen, auf die ein KI-Verein bei knappem Geld ganz verzichtet; Co-Trainer, Scout und Psychologe behält er (L69) */
const SPARE_ROLES: StaffRole[] = ['sportsDirector', 'manager', 'sponsorManager', 'equipmentManager'];

/**
 * Wen ein KI-Verein zum Beginn von `season` nicht verlängert, wenn sein Geld nicht reicht: auslaufende Verträge der `SPARE_ROLES` und zweite Besetzungen
 * (die günstigere Person je Rolle bleibt). Einzige Stelle für Finanzplan und Saisonwechsel (L69). Beim Manager niemand: Dort entscheidet er selbst.
 */
export function droppableStaff(world: World, clubId: string, season: number): Staff[] {
  if (clubOf(world, clubId)?.controller.type !== 'ai') return [];
  const seen = new Set<StaffRole>();
  return [...staffOfClub(world, clubId)].sort((a, b) => a.contract!.salary - b.contract!.salary).filter((s) => {
    const extra = !CORE_STAFF_ROLES.includes(s.role) && (seen.has(s.role) || SPARE_ROLES.includes(s.role));
    seen.add(s.role);
    return extra && s.contract!.untilSeason < season;
  });
}

/** Rollen, die ein KI-Verein immer besetzt hält, aber zum Budget passend neu besetzen kann (L81) */
export const FIT_ROLES: StaffRole[] = [...CORE_STAFF_ROLES, 'assistantCoach', 'scout'];

/**
 * Wessen Vertrag ein KI-Verein zum Beginn von `season` nicht verlängert, weil die Forderung über dem liegt, was zum Personalbudget `frame` passt (L81).
 * Einzige Stelle für Finanzplan und Saisonwechsel; die Stelle wird mit jemandem besetzt, der zum Budget passt. Beim Manager niemand.
 */
export function oversizedStaff(world: World, clubId: string, season: number, frame: number): Staff[] {
  if (clubOf(world, clubId)?.controller.type !== 'ai' || frame <= 0) return [];
  const q = staffQualityAt(frame), gone = new Set(droppableStaff(world, clubId, season));
  return staffOfClub(world, clubId).filter((s) => FIT_ROLES.includes(s.role) && !gone.has(s) && s.contract!.untilSeason < season && askingSalary(s) > staffSalary(s.role, q));
}

/** Zusatzstellen, die der Saisonwechsel bei KI-Vereinen besetzt; die Reihenfolge ist Teil des Spielverhaltens (gemeinsamer Zufall) */
export const EXTRA_ROLES = ['sponsorManager', 'manager', 'equipmentManager', 'sportsDirector', 'psychologist'] as const;

/**
 * Zusatzstellen, die ein KI-Verein haben will, aber nicht besetzt hat: ein fester Teil der Vereine je Rolle (deterministisch je Verein), Sportdirektor und
 * Psychologe nach Ligaebene. Einzige Stelle für Finanzplan und Saisonwechsel (L69): Der Plan bezahlt genau die Stellen, die der Saisonwechsel dann besetzt.
 * `world` = Welt mit den Ligen der geplanten Saison. Ob das Geld reicht, entscheiden Plan und `aiMoneyTight`. Beim Manager keine: Dort entscheidet er selbst.
 */
export function wantedStaff(world: World, clubId: string): StaffRole[] {
  const c = clubOf(world, clubId);
  if (c?.controller.type !== 'ai' || !c.matchplan || policyOf(c).staff === 'min') return [];
  const lv = levelOfClub(world, clubId), has = new Set(staffOfClub(world, clubId).map((s) => s.role));
  const share: Record<(typeof EXTRA_ROLES)[number], [string, number]> = {
    sponsorManager: ['spm', SPONSOR_WORK.AI_SHARE], manager: ['gf', AI_BUSINESS.GM_SHARE], equipmentManager: ['zeugwart', AI_BUSINESS.KEEPER_SHARE],
    sportsDirector: ['sd', DIRECTOR.AI_SHARE[lv] ?? 0], psychologist: ['psy', p12On() ? PSYCH_STAFF.AI_SHARE[lv] ?? 0 : 0],
  };
  return EXTRA_ROLES.filter((r) => !has.has(r) && hash01(`${world.seed}:${share[r][0]}:${clubId}`) < share[r][1]);
}

/**
 * Saisonwechsel: Auslaufende Staff-Verträge.
 * - Manager-Verein: „nicht verlängern“ → die Person geht auf den Staff-Markt; ohne Entscheidung verlängert der Vorstand um ein Jahr zur Forderung.
 * - KI-Vereine: laufen ein Jahr weiter; bei knapper Kasse nur Kernrollen und je weiterer Rolle die erste Person (P-08), zu teure Kernrollen werden ersetzt (L81).
 */
export function extendStaffContracts(world: World, nextSeason: number): World {
  const leave = new Set(world.clubs.flatMap((c) => c.summer?.staffLeave ?? []));
  // P-08: bei knapper Kasse gehen Zusatzstellen und zweite Besetzungen (die günstigere Person je Rolle bleibt)
  const tight = new Set(world.clubs.filter((c) => aiMoneyTight(world, c)).map((c) => c.id));
  const dropAi = new Set([...tight].flatMap((id) => droppableStaff(world, id, nextSeason).map((s) => s.id)));
  // K-22 L81: zu teure Kernrollen, die der Plan passend zum Budget neu besetzt (`ensureStaff`)
  for (const c of world.clubs) if (c.plan?.season === nextSeason && c.plan.staffFit) for (const s of oversizedStaff(world, c.id, nextSeason, c.plan.staffFit)) dropAi.add(s.id);
  const humanIds = new Set(world.clubs.filter((c) => c.controller.type === 'human').map((c) => c.id));
  let w = world;
  const notes: string[] = [];
  const staff = world.staff.map((s) => {
    if (!s.contract || s.contract.untilSeason >= nextSeason) return s;
    // KI: verlängert zum Marktpreis (Können × Preis der Leistungsklasse) – auch günstiger, wenn der Markt fällt
    if (!humanIds.has(s.contract.clubId)) return dropAi.has(s.id) ? { ...s, contract: null } : { ...s, contract: { ...s.contract, untilSeason: nextSeason, salary: askingSalary(s) } };
    if (leave.has(s.id)) { notes.push(`${STAFF_ROLE_LABEL[s.role]} ${s.firstName} ${s.lastName} verlässt den Verein (Vertrag nicht verlängert).`); return { ...s, contract: null }; }
    const salary = staffDemand(s, 1);
    notes.push(`Der Vorstand verlängert mit ${STAFF_ROLE_LABEL[s.role]} ${s.firstName} ${s.lastName} um ein Jahr (${fmtNum(salary)} €).`);
    return { ...s, contract: { ...s.contract, untilSeason: nextSeason, salary } };
  });
  w = { ...w, staff };
  for (const n of notes) w = addNews(w, myNews(w.date, n, 'staff'));
  return w;
}
