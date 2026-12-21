import { marketAge } from '../base/index.ts';
import { clubOf, contractedTo } from '../base/index.ts';
import { compOf, finalPlaceOf, leagueOfClub, p23On } from '../base/index.ts';
import { regularTableOf } from '../competition/index.ts';
import type { World, Club, PhaseReport, Player } from '@ehm/schema';
import { teamStrength } from '../lineup/index.ts';
import { ovrChange } from '../training/index.ts';
import { fmtK } from '../base/index.ts';
import { BOARD_WEIGHTS, BOARD, BOARD_T14, boardSnapOn } from '../config/board.ts';
import { revenueOf } from '../base/index.ts';
import { DEBT } from '../config/economy.ts';
import { initialClaims, leadReview, prestigeQuote, TASK_LABEL } from '../lead/index.ts';
import { isHuman } from '../base/index.ts';
import { leadLog } from '../lead/index.ts';
import { addNews, fillVars, myNews } from '../base/index.ts';
import { GROUNDS_NEWS } from '../content/grounds/texts.ts';
import { payrollOf, baseFill, GOAL_LABEL } from '../finance/index.ts';

/**
 * Saisonbilanz des Vorstands (Sommerpause, Phase „Saisonbilanz“).
 * Bewertet Sport, Finanzen, Kaderplanung, Entwicklung junger Spieler und Zuschauer
 * mit je −2 … +2 und verändert daraus das Vertrauen in den Manager.
 */

type Tone = PhaseReport['tone'];
export type Grade = -2 | -1 | 0 | 1 | 2;

const GRADE_TEXT: Record<Grade, string> = { 2: 'sehr gut', 1: 'gut', 0: 'okay', [-1]: 'schwach', [-2]: 'mangelhaft' };
const toneOf = (g: number): Tone => (g >= 1 ? 'good' : g <= -1 ? 'bad' : 'mixed');
const clampG = (x: number): Grade => Math.max(-2, Math.min(2, Math.round(x))) as Grade;

export { BOARD_WEIGHTS };

const GOAL_LEVEL: Record<NonNullable<Club['seasonGoal']>, number> = { title: 4, semifinal: 3, quarterfinal: 2, prePlayoffs: 1, survival: 0 };

export interface SeasonReview {
  clubId: string;
  grades: { sport: Grade; finance: Grade; squad: Grade; youth: Grade | null; fans: Grade };
  confidenceBefore: number;
  confidenceAfter: number;
  report: PhaseReport;
  /** P-09 Baustein 4: neuer Zustand der Vereinsführung (Anspruch, Auftrag) */
  lead?: NonNullable<Club['lead']>;
}

/** Erreichte Stufe: 5 Meister, 4 Finale, 3 Halbfinale, 2 Viertelfinale, 1 Pre-Playoffs/Platz ≤ 10, 0 gesichert, −1 Abstieg */
function achieved(world: World, clubId: string): { level: number; text: string } {
  const comp = compOf(world, clubId)!;
  const inRound = (r: string) => comp.series.some((s) => s.roundName === r && (s.high === clubId || s.low === clubId));
  const place = finalPlaceOf(world, clubId) ?? 99;
  if (comp.champion === clubId) return { level: 5, text: 'Meister' };
  if (inRound('Finale')) return { level: 4, text: 'Finale erreicht' };
  if (inRound('Halbfinale')) return { level: 3, text: 'Halbfinale erreicht' };
  if (inRound('Viertelfinale')) return { level: 2, text: 'Viertelfinale erreicht' };
  if (comp.down.includes(clubId) || comp.relegated === clubId) return { level: -1, text: 'abgestiegen' };
  const fmt = leagueOfClub(world, clubId).format;
  const playoffLine = fmt.prePlayoffs?.[1] ?? fmt.directPlayoffs?.[1] ?? 10;
  if (place <= playoffLine) return { level: 1, text: `Platz ${place}, Pre-Playoffs` };
  return { level: 0, text: `Platz ${place}, Klassenerhalt` };
}

const euroK = (v: number) => fmtK(v, true);

/** Kaderplanung: Stärke im Vergleich zu den Gehaltskosten (Rang gegen Rang) */
function squadGrade(world: World, club: Club, byId: Map<string, Player>) {
  const league = world.clubs.filter((c) => c.leagueId === club.leagueId && c.matchplan);
  const strengthRank = [...league].sort((x, y) => teamStrength(y.matchplan!, byId) - teamStrength(x.matchplan!, byId)).findIndex((c) => c.id === club.id) + 1;
  const payRank = [...league].sort((x, y) => { const px = payrollOf(world, x.id), py = payrollOf(world, y.id); return py.players + py.perks - px.players - px.perks; }).findIndex((c) => c.id === club.id) + 1;
  const eff = payRank - strengthRank;
  return { squad: clampG(eff >= 3 ? 2 : eff >= 1 ? 1 : eff >= -1 ? 0 : eff >= -3 ? -1 : -2), strengthRank, payRank, league };
}

/** Junge Spieler: Entwicklung der bis 23-Jährigen seit Saisonbeginn (Note erst ab zwei Spielern) */
function youthGrade(world: World, clubId: string) {
  const young = world.players.filter((p) => contractedTo(p, clubId) && marketAge(p.birthDate, world.date) <= 23);
  const changes = young.map((p) => ovrChange(p)).filter((x): x is number => x !== undefined);
  const avg = changes.length ? changes.reduce((s, x) => s + x, 0) / changes.length / 10 : 0;
  const youth: Grade | null = changes.length >= 2 ? clampG(avg >= 0.4 ? 2 : avg >= 0.2 ? 1 : avg >= 0.05 ? 0 : -1) : null;
  return { youth, changes, avg };
}

/** Zuschauer: Auslastung gegenüber der Erwartung */
function fansGrade(club: Club) {
  const att = club.finances.attendance;
  const fill = att.length ? att.reduce((s, x) => s + x, 0) / att.length / club.arena.capacity : baseFill(club);
  const fd = fill - Math.min(1, baseFill(club));
  return { fans: clampG(fd >= 0.06 ? 2 : fd >= 0.02 ? 1 : fd >= -0.03 ? 0 : fd >= -0.08 ? -1 : -2), fill };
}

/**
 * T-14 E3.43: Monatlicher Zwischenstand des Vorstands – die Saisonbilanz so gerechnet, als wäre heute Saisonende:
 * Sport nach aktuellem Platz gegen das Saisonziel, Kaderplanung, junge Spieler, Zuschauer. Finanzen zählen hier nicht,
 * weil Minus und Überziehung schon monatlich wirken. Gibt den neuen Anteil am Vertrauen zurück (SNAP_STEP des Wegs).
 */
export function boardSnapshot(world: World, club: Club, place: number, byId: Map<string, Player>): number {
  const fmt = leagueOfClub(world, club.id).format;
  const playoffLine = fmt.prePlayoffs?.[1] ?? fmt.directPlayoffs?.[1] ?? 10;
  const level = place <= 2 ? 4 : place <= 4 ? 3 : place <= 6 ? 2 : place <= playoffLine ? 1 : 0;
  const diff = level - GOAL_LEVEL[club.seasonGoal ?? 'survival'];
  const sport = clampG(diff >= 2 ? 2 : diff === 1 ? 1 : diff === 0 ? 0 : diff >= -2 ? -1 : -2);
  const base = Math.max(-25, Math.min(25, sport * BOARD_WEIGHTS.sport + squadGrade(world, club, byId).squad * BOARD_WEIGHTS.squad
    + (youthGrade(world, club.id).youth ?? 0) * BOARD_WEIGHTS.youth + fansGrade(club).fans * BOARD_WEIGHTS.fans));
  return club.boardSnap + (base - club.boardSnap) * BOARD_T14.SNAP_STEP;
}

/** T-14 E3.43: Neubewertung zum Start der neuen Saison – das Vertrauen geht SUMMER_PULL des Wegs zur Mitte */
export function boardNewSeason(world: World): World {
  if (!boardSnapOn()) return world;
  return { ...world, clubs: world.clubs.map((c) => ({ ...c, boardSnap: 0, boardConfidence: Math.round(c.boardConfidence + (BOARD_T14.SUMMER_MID - c.boardConfidence) * BOARD_T14.SUMMER_PULL) })) };
}

export function seasonReview(world: World, clubId: string, claims?: Map<string, number>): SeasonReview {
  const club = clubOf(world, clubId)!;
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const lines: PhaseReport['lines'] = [];

  // Sport: erreichte Stufe gegen Saisonziel
  const a = achieved(world, clubId);
  const goal = club.seasonGoal ?? 'survival';
  const diff = a.level - GOAL_LEVEL[goal] + (a.level === 5 ? 1 : 0);
  const sport = clampG(diff >= 2 ? 2 : diff === 1 ? 1 : diff === 0 ? 0 : diff >= -2 ? -1 : -2);
  lines.push({ label: 'Sportlich', value: GRADE_TEXT[sport], tone: toneOf(sport), note: `Ziel: ${GOAL_LABEL[goal]} – ${a.text}` });

  // Finanzen (P-06, Matthias 07.12.2026): Saisonergebnis gegen den Plan – Etat eingehalten = gut, übertroffen = sehr gut;
  // die Abweichung wird am Umsatz gemessen (reale Daten), nicht am Etat
  const result = club.finances.ledger.reduce((s, m) => s + Object.values(m.items).reduce((x, y) => x + y, 0), 0);
  const planResult = (club.finances.incomePlan ?? 0) - club.finances.budget;
  const income = club.finances.ledger.reduce((s, m) => s + Object.values(m.items).reduce((x, y) => x + (y > 0 ? y : 0), 0), 0);
  const r = (result - planResult) / Math.max(1, income || revenueOf(club));
  const F = BOARD.FINANCE;
  const pay = payrollOf(world, clubId);
  const payRatio = (pay.players + pay.perks + pay.staff) / Math.max(1, club.finances.salaryBudget);
  // P-09 E37/E45b: Maßstab ist der erwartete Fall der Vereinsführung einschließlich bewilligter Anträge; Einhalten ist das Beste
  const leadPlan = club.lead && club.lead.season === world.season;
  const rl = leadPlan ? (club.finances.balance - club.lead!.planEnd) / Math.max(1, income || revenueOf(club)) : r;
  let finance = clampG((leadPlan ? (rl >= F.KEPT ? 1 : rl >= F.OK ? 0 : rl >= F.POOR ? -1 : -2) : r >= F.GREAT ? 2 : r >= F.KEPT ? 1 : r >= F.OK ? 0 : r >= F.POOR ? -1 : -2) - (payRatio > 1.05 ? 1 : 0));
  // Konto im Minus: die Finanznote ist gedeckelt (DEBT, Stufen 3/4); tief im Minus = mehr als FINANCE.DEEP des Umsatzes
  const bal = club.finances.balance;
  if (bal < -revenueOf(club) * F.DEEP) finance = Math.min(finance, DEBT.GRADE_CAP_RESTRUCTURE) as Grade;
  else if (bal < 0) finance = Math.min(finance, DEBT.GRADE_CAP_NEGATIVE) as Grade;
  lines.push({ label: 'Finanzen', value: GRADE_TEXT[finance], tone: toneOf(finance), note: `Saisonergebnis ${euroK(result)}, Kontostand ${euroK(bal)}, Gehälter ${Math.round(payRatio * 100)} % des Rahmens` });

  // Kaderplanung: Stärke im Vergleich zu den Gehaltskosten (Rang gegen Rang)
  const { squad, strengthRank, payRank, league } = squadGrade(world, club, byId);
  lines.push({ label: 'Kaderplanung', value: GRADE_TEXT[squad], tone: toneOf(squad), note: `Kaderstärke Rang ${strengthRank}, Gehaltskosten Rang ${payRank} von ${league.length}` });

  // Junge Spieler: Entwicklung der bis 23-Jährigen seit Saisonbeginn
  const { youth, changes, avg } = youthGrade(world, clubId);
  if (youth !== null) {
    lines.push({ label: 'Junge Spieler', value: GRADE_TEXT[youth], tone: toneOf(youth), note: `${changes.length} Spieler bis 23 Jahre, im Schnitt ${avg >= 0 ? '+' : ''}${avg.toFixed(2).replace('.', ',')} seit Saisonbeginn` });
  }

  // Zuschauer: Auslastung gegenüber der Erwartung
  const { fans, fill } = fansGrade(club);
  lines.push({ label: 'Zuschauer', value: GRADE_TEXT[fans], tone: toneOf(fans), note: `Auslastung ${Math.round(fill * 100)} % (Ø ${Math.round(fill * club.arena.capacity).toLocaleString('de-DE')})` });

  const base = Math.max(-25, Math.min(25,
    sport * BOARD_WEIGHTS.sport + finance * BOARD_WEIGHTS.finance + squad * BOARD_WEIGHTS.squad + (youth ?? 0) * BOARD_WEIGHTS.youth + fans * BOARD_WEIGHTS.fans));
  // P-09 Baustein 4: Planungsnote gegen den Anspruch, Auftrag des Vorstands (E4, E6, E34, E44)
  // P-23 B4: Siegquote der Hauptrunde (Siege + Siege nach Verlängerung) ÷ Spiele
  const row = p23On() ? regularTableOf(world, compOf(world, clubId)!, club.leagueId).find((x) => x.clubId === clubId) : undefined;
  const winShare = row ? (row.w + row.otw) / Math.max(1, row.gp) : undefined;
  // T-14 E3.43: die Saisonbilanz ersetzt den monatlichen Zwischenstand (kein doppeltes Zählen)
  const snap = boardSnapOn() ? club.boardSnap : 0;
  const lr = club.lead && claims ? leadReview(world, club, a.level, finalPlaceOf(world, clubId) ?? 99, claims, club.boardConfidence - snap + base, winShare) : null;
  for (const l of lr?.lines ?? []) lines.push({ label: l.label, value: l.tone === 'good' ? 'gut' : l.tone === 'bad' ? 'schlecht' : 'neu', tone: l.tone, note: l.text });
  const delta = base + (lr?.delta ?? 0) - snap;
  const before = club.boardConfidence;
  const after = Math.max(0, Math.min(100, Math.round(before + delta)));

  // Gesamturteil in einem Satz
  const headline =
    sport >= 1 && finance >= 1 ? 'Eine rundum gelungene Saison.'
    : sport >= 1 && finance <= -1 ? 'Sportlich stark – aber finanziell zu teuer erkauft.'
    : sport <= -1 && finance >= 1 ? 'Finanziell solide, sportlich enttäuschend.'
    : sport <= -1 && finance <= -1 ? 'Eine Saison zum Vergessen – sportlich wie finanziell.'
    : sport >= 1 ? 'Sportlich mehr erreicht als erwartet.'
    : sport <= -1 ? 'Sportlich hinter den Erwartungen geblieben.'
    : finance >= 1 ? 'Pflicht erfüllt, Kasse stimmt.'
    : finance <= -1 ? 'Sportlich im Soll, aber die Zahlen bereiten Sorgen.'
    : 'Eine Saison im Rahmen der Erwartungen.';
  const position =
    after >= 80 ? 'Ihre Position ist unangefochten – der Vorstand spricht von einer langfristigen Zusammenarbeit.'
    : after >= 60 ? 'Der Vorstand stärkt Ihnen den Rücken.'
    : after >= 40 ? 'Der Vorstand wird die nächste Saison genau beobachten.'
    : after >= 20 ? 'Sie sind angezählt: Ohne klare Verbesserung wird es eng.'
    : 'Der Vorstand denkt laut über Konsequenzen nach.';
  const notes = [
    `Vertrauen des Vorstands: ${before} % → ${after} % (${delta >= 0 ? '+' : ''}${Math.round(delta)}).`,
    position,
  ];
  if (bal < 0) notes.push('Das Konto steht im Minus – der Fehlbetrag wird vom Etat der neuen Saison abgezogen. Bringt auch die neue Saison mit den bestehenden Verträgen keine Erholung, wird der Verein zum Sanierungsfall.');
  if (payRatio > 1.05) notes.push('Der Gehaltsrahmen wurde überzogen – der Vorstand erwartet in der neuen Saison mehr Disziplin.');
  const tone: Tone = delta >= 6 ? 'good' : delta <= -6 ? 'bad' : 'mixed';
  return {
    clubId,
    grades: { sport, finance, squad, youth, fans },
    confidenceBefore: before,
    confidenceAfter: after,
    report: { headline, tone, lines, notes },
    ...(lr ? { lead: lr.lead } : {}),
  };
}

/** Saisonbilanz für alle Vereine anwenden; gibt die Bewertungen zurück */
export function applySeasonReviews(world: World): { world: World; reviews: Map<string, SeasonReview> } {
  const inComp = new Set(world.competitions.flatMap((c) => c.finalStandings ?? []));
  const claims = initialClaims(world);
  const reviews = new Map(world.clubs.filter((c) => inComp.has(c.id)).map((c) => [c.id, seasonReview(world, c.id, claims)]));
  const out = { ...world, clubs: world.clubs.map((c) => { const r = reviews.get(c.id); return r ? { ...c, boardConfidence: r.confidenceAfter, boardSnap: 0, ...(r.lead ? { lead: r.lead } : {}) } : c; }) };
  // P-09 E29d: Die Zeitung meldet die Aufträge der Vorstände anderer Vereine
  const news = out.clubs.filter((c) => c.controller.type === 'ai' && c.lead?.task && c.lead.task.season === world.season + 1 && reviews.get(c.id)?.lead)
    .map((c) => ({ date: world.date, kind: 'info' as const, mine: false, topic: 'other' as const, text: `${c.name}: Der ${c.profile === 'patron' ? 'Mäzen' : 'Vorstand'} erwartet in der nächsten Saison, ${TASK_LABEL[c.lead!.task!.id]}.` }));
  // Baustein 7: Aufträge des eigenen Vorstands im Vereinsleben (Feed)
  let w = news.length ? addNews(out, news) : out;
  // P-23 V26: einmalige Warnung der Vereinsführung zum Vereinsgelände (Fenster, mit Zitat)
  if (p23On()) {
    const warn = out.clubs.filter((c) => isHuman(c) && c.lead?.prestigeWarned && !clubOf(world, c.id)?.lead?.prestigeWarned)
      .map((c) => myNews(world.date, fillVars(GROUNDS_NEWS.warn, { quote: prestigeQuote(c.id, world.season) }), 'prestige'));
    if (warn.length) w = addNews(w, warn);
  }
  for (const c of out.clubs.filter(isHuman)) {
    const r = reviews.get(c.id);
    if (!r) continue;
    const done = r.report.lines.find((l) => l.label === 'Auftrag' && /erfüllt|verfehlt/.test((l.note ?? '')));
    if (done) w = leadLog(w, c.id, done.tone === 'good' ? 'auftrag-erfuellt' : 'auftrag-verfehlt', done.tone === 'good' ? 'Auftrag des Vorstands erfüllt' : 'Auftrag des Vorstands verfehlt', done.note ?? '');
    const t = r.lead?.task;
    if (t && t.season === world.season + 1) w = leadLog(w, c.id, 'auftrag', `Neuer Auftrag des Vorstands: ${TASK_LABEL[t.id] ?? t.id}`);
  }
  return { world: w, reviews };
}
