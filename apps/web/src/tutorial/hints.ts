/**
 * Hinweise beim ersten Auftreten (T-12, Paket 3): Der Co-Trainer meldet sich einmal, wenn etwas zum ersten Mal passiert.
 * Bedingung `when` liest nur den Spielstand; „schon gesehen“ steht in den Ansichts-Einstellungen (persistence.ts).
 * `page` startet auf Wunsch die passende Seiten-Tour (Kennung aus pages.ts; tests/web/tutorial.test.ts prüft sie).
 * Ton locker, keine Engine-Zahlen.
 */
import type { Club, World } from '@ehm/schema';
import { endsWithSeason, leavesAfter, planningStart, injuryStatus, payrollOf, youthPlayers, levelOfClub, compOf, regularTable, rosterOf, offseasonPhase } from '@ehm/core';

export interface FirstHint {
  id: string;
  title: string;
  text: string;
  /** Seiten-Tour zum Weiterlesen; bei Funktionen abhängig vom Spielstand */
  page?: string | ((w: World, c: Club) => string | undefined);
  when: (w: World, c: Club, offseasonPhase: number | null) => boolean;
}

const mine = (w: World, c: Club) => rosterOf(w, c.id);

export const FIRST_HINTS: FirstHint[] = [
  // P-09 Baustein 7: Vereinsführung
  {
    id: 'lead-crisis', title: 'Der Vorstand schlägt Alarm',
    text: 'Die Finanzen laufen aus dem Ruder: Der Vorstand sieht den Verein in der Krise. Unter Finanzen kannst du die Mannschaft um Gehaltsverzicht bitten oder ein Notprogramm starten. Wird es noch enger, öffnet sich der Notausgang.',
    page: 'overview.finances',
    when: (_w, c) => (c.lead?.stage ?? 0) >= 2,
  },
  {
    id: 'lead-task', title: 'Ein Auftrag vom Vorstand',
    text: 'Das Vertrauen des Vorstands hat gelitten – jetzt gibt er dir für die nächste Saison einen konkreten Auftrag. Erfüllst du ihn, gewinnst du deutlich Vertrauen zurück. Du findest ihn unter Finanzen beim Vorstand.',
    page: 'overview.finances',
    when: (w, c) => !!c.lead?.task && c.lead.task.season > w.season - 1,
  },
  {
    id: 'offseason', title: 'Willkommen in der Sommerpause',
    text: 'Jetzt wird der Kader für die neue Saison gebaut. Der Sommer läuft im normalen Kalender weiter: Jeder Termin – Vorstandssitzung, Exit-Gespräche, Leistungstest, Talenteabend … – öffnet an seinem Tag ein Fenster. „Weiter“ springt bis zum nächsten Termin.',
    page: (w) => (offseasonPhase(w) === null ? undefined : 'match.summer'),
    when: (_w, _c, ph) => ph !== null,
  },
  {
    id: 'injury', title: 'Der erste Verletzte',
    text: 'Einer deiner Spieler ist verletzt und fällt aus. Wie lange, siehst du in der Kabine und im Spielerprofil. Angeschlagene Spieler kannst du spielen lassen – mit Risiko. Gute Ärzte und Physios bringen Verletzte schneller zurück.',
    page: 'match',
    when: (w, c, ph) => ph === null && mine(w, c).some((p) => injuryStatus(p, w.date) === 'injured'),
  },
  {
    id: 'shortage', title: 'Personalnot',
    text: 'Zu viele Ausfälle: Im letzten Spiel mussten Nachwuchsspieler aushelfen. Die zählen nicht zum Kader und sind deutlich schwächer. Hol Verstärkung – Vereinslose kannst du jederzeit verpflichten.',
    page: 'roster.market',
    when: (w, c) => (compOf(w, c.id)?.fixtures ?? []).some((f) => (f.home === c.id || f.away === c.id) && f.result?.nw?.some((x) => x.id.includes(`:${c.id}:`))),
  },
  {
    id: 'offer', title: 'Dein erstes Angebot',
    text: 'Der Spieler überlegt jetzt. Er vergleicht dein Angebot mit denen anderer Vereine – nicht nur das Geld, auch Rolle, Liga und Perspektive. Im Profil siehst du, bis wann er sich entscheidet und ob dein Angebot vorne liegt. Nachbessern geht.',
    page: 'roster.market',
    when: (w, c) => w.market.offers.some((o) => o.clubId === c.id && o.status === 'open'),
  },
  {
    id: 'expiring', title: 'Verträge laufen aus',
    text: 'Ab jetzt dürfen alle Vereine mit Spielern verhandeln, deren Vertrag im Sommer endet – auch mit deinen. Wen du halten willst, verlängerst du am besten bald im Kader-Planer.',
    page: 'roster.planner',
    when: (w, c, ph) => ph === null && w.date >= planningStart(w.season) && mine(w, c).some((p) => endsWithSeason(w, p) && !p.nextContract && !leavesAfter(w, p)),
  },
  {
    id: 'sponsorOffer', title: 'Ein Sponsor klopft an',
    text: 'Du hast ein Angebot für eine Werbefläche. Schau nicht nur auf die Summe: Boni, Laufzeit und Pflichttermine gehören dazu. Und Termine, die du zusagst, solltest du auch einhalten.',
    page: 'overview.sponsors',
    when: (_w, c) => c.sponsors.offers.length > 0,
  },
  {
    id: 'youth', title: 'Kaderplanung Nachwuchs',
    text: 'Der Nachwuchsleiter stellt den neuen Jahrgang vor und hat die Kader von U17 und U20 vorgeschlagen. Schau drüber und ändere, was du anders willst – Eigengewächse sind günstig und machen die Fans treuer.',
    page: 'youth.talents',
    when: (w, c) => youthPlayers(w, c.id, 'cand').length > 0,
  },
  {
    id: 'overspend', title: 'Gehaltsrahmen überzogen',
    text: 'Deine Gehälter liegen über dem Rahmen. Das kostet jeden Monat etwas Vertrauen beim Vorstand – und wer aufsteigen will, darf den Rahmen höchstens um 5 % überziehen.',
    page: 'overview.finances',
    when: (w, c) => { const p = payrollOf(w, c.id); return c.finances.salaryBudget > 0 && p.players + p.perks + p.staff > c.finances.salaryBudget * 1.01; },
  },
  {
    id: 'minus', title: 'Konto im Minus',
    text: 'Dein Konto ist ins Minus gerutscht. Das kostet Zinsen und Vertrauen; unter der Kreditlinie gibt es eine Transfersperre. Steht am Saisonende ein Minus, wird der nächste Etat gekürzt. Schau in die Hochrechnung und steuer früh gegen.',
    page: 'overview.finances',
    when: (_w, c) => c.finances.balance < 0,
  },
  {
    id: 'promotion', title: 'Aufstieg in Sicht',
    text: 'Du spielst oben mit. Denk an die Aufstiegslizenz: Aufsteigen darf nur, wer die Saison im Plus beendet und den Gehaltsrahmen höchstens um 5 % überzieht. Sonst rückt der Nächste nach.',
    page: 'league.table',
    when: (w, c, ph) => {
      if (ph !== null || levelOfClub(w, c.id) <= 1 || w.date < `${w.season + 1}-01-01`) return false;
      const t = regularTable(w, c.leagueId);
      const place = t.findIndex((r) => r.clubId === c.id) + 1;
      return place > 0 && place <= 3;
    },
  },
];

export const hintPage = (h: FirstHint, w: World, c: Club) => (typeof h.page === 'function' ? h.page(w, c) : h.page);
