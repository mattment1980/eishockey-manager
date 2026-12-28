/**
 * Rohdaten eines Welt-Laufs für freie Auswertungen ohne neuen Lauf (`--detail`): eine Zeile je Spiel, je Verein und Woche, je Spieler
 * (alle vier Wochen und Saisonende), je Verein und Saison (Geld je Monat, Heimspiele). Spaltennamen einmal im Kopf (`DETAIL_COLS`).
 * Liest die Welt nur; abgelegt wird getrennt vom Ergebnis (`sim-ergebnisse/<name>/detail/`), Auswertung `scripts/t14/detail-lesen.ts`.
 */
import type { Fixture, Player, World } from '@ehm/schema';
import {
  cabinMood, calmOf, clubOf, compOfLeague, dayStrength, fitnessOf, frameUse, leagueDemand, levelOfClub, mondayOf, overall, regularTableOf,
  squadOf, staffOfClub, teamStrength, toDisplay1, type simulateMatch,
} from '@ehm/core';

import { extremes, type Extremes } from './extremes.ts';

type Res = ReturnType<typeof simulateMatch>;
type Cell = string | number | null;

export const DETAIL_COLS = {
  /** je Spiel; Stärken in Anzeigepunkten (nom = Kader, tag = mit Zustand), Mannschaftsschnitte der aufgestellten Feldspieler vor dem Spiel; `verlauf` = Tore als „Sekunde h/g“ */
  spiel: ['datum', 'liga', 'phase', 'heim', 'gast', 'tH', 'tG', 'ende', 'nomH', 'nomG', 'tagH', 'tagG', 'moralH', 'moralG', 'formH', 'formG', 'fitH', 'fitG',
    'schussH', 'schussG', 'versuchH', 'versuchG', 'blockH', 'blockG', 'xgH', 'xgG', 'uezH', 'uezG', 'uezTorH', 'uezTorG', 'uzTorH', 'uzTorG', 'bullyH', 'bullyG', 'checkH', 'checkG', 'strafminH', 'strafminG', 'leerH', 'leerG', 'verlauf'],
  /** je Verein und Spielwoche (nach dem ersten Spieltag der Woche) */
  woche: ['woche', 'verein', 'liga', 'platz', 'spiele', 'punkte', 'staerke', 'moral', 'form', 'kondition', 'frische', 'verletzt', 'kader', 'kabine', 'ruhe', 'vertrauen', 'fans', 'sponsoren', 'konto', 'rahmenanteil', 'trainer'],
  /** je Spieler unter Vertrag, alle vier Spielwochen */
  spielerstand: ['woche', 'spieler', 'verein', 'staerke', 'moral', 'form', 'kondition', 'frische', 'verletzt'],
  /** je Spieler und Saison (Hauptrunde, n = Nachsaison) */
  spieler: ['spieler', 'verein', 'liga', 'pos', 'geboren', 'nation', 'staerkeStart', 'staerkeEnde', 'gehalt', 'bis', 'rolle', 'sp', 't', 'a', 'pm', 'pim', 'sog', 'toi', 'gs', 'sa', 'ga', 'note', 'nSp', 'nT', 'nA', 'nToi', 'nSa', 'nGa'],
  /** je Heimspiel */
  heimspiel: ['verein', 'datum', 'gast', 'zuschauer', 'plaetze', 'abgewiesen', 'tickets', 'catering', 'kosten', 'stimmung', 'heimvorteil'],
} as const;

export type DetailSeason = { saison: number } & Record<keyof typeof DETAIL_COLS, Cell[][]> & {
  /** Geld je Verein: Posten der zwölf Monate aus der Abschlussbilanz, Etat, Rahmen, Kontostand */
  geld: Record<string, unknown>;
  /** Verteilung aller Zahlenwerte mit kleinstem und größtem Wert: nach dem letzten Spiel und nach der Sommerpause */
  extrem: { saisonende?: Extremes; sommer?: Extremes };
};

const r1 = (v: number) => Math.round(v * 10) / 10;
const r2 = (v: number) => Math.round(v * 100) / 100;
const dressedOf = (w: World, byId: Map<string, Player>, id: string) => {
  const m = clubOf(w, id)?.matchplan;
  return m ? [...m.forwardLines.flat(), ...m.defensePairs.flat()].map((p) => byId.get(p)).filter((p): p is Player => !!p) : [];
};
const avg = <T>(xs: T[], f: (x: T) => number) => (xs.length ? r1(xs.reduce((t, x) => t + f(x), 0) / xs.length) : null);

export function detailCollector(w0: World) {
  const out: DetailSeason = { saison: w0.season, spiel: [], woche: [], spielerstand: [], spieler: [], heimspiel: [], geld: {}, extrem: {} };
  const start = new Map(w0.players.map((p) => [p.id, r1(toDisplay1(overall(p)))]));
  let lastWeek = '', weeks = 0;
  return {
    /** ein Spiel; `pre` = Stand am Morgen des Spieltags */
    game(pre: World, byId: Map<string, Player>, f: Fixture, res: Res): void {
      const side = [f.home, f.away].map((id) => {
        const c = clubOf(pre, id)!, xs = dressedOf(pre, byId, id);
        return { nom: c.matchplan ? r1(toDisplay1(teamStrength(c.matchplan, byId))) : null, day: c.matchplan ? r1(toDisplay1(dayStrength(c.matchplan, byId, leagueDemand(pre, id)))) : null,
          mor: avg(xs, (p) => p.condition.morale), form: avg(xs, (p) => p.condition.form), fit: avg(xs, (p) => fitnessOf(p.condition)) };
      });
      const [h, a] = side, [x, y] = res.teamStats;
      const goals = res.events.filter((e) => e.type === 'goal').sort((p, q) => p.t - q.t).map((e) => `${Math.round(e.t)}${e.team === 0 ? 'h' : 'g'}`).join(' ');
      out.spiel.push([f.date, clubOf(pre, f.home)!.leagueId, f.stage, f.home, f.away, res.score[0], res.score[1], res.decidedIn, h.nom, a.nom, h.day, a.day, h.mor, a.mor, h.form, a.form, h.fit, a.fit,
        x.shotsOnGoal, y.shotsOnGoal, x.shotAttempts, y.shotAttempts, x.blocks, y.blocks, r2(x.xg), r2(y.xg), x.powerPlays, y.powerPlays, x.powerPlayGoals, y.powerPlayGoals, x.shortHandedGoals, y.shortHandedGoals,
        x.faceoffsWon, y.faceoffsWon, x.hits, y.hits, x.pim, y.pim, res.emptyNetGoals[0], res.emptyNetGoals[1], goals]);
    },
    /** nach einem Spieltag: Wochenscheibe am ersten Spieltag der Kalenderwoche */
    day(w: World): void {
      const wk = mondayOf(w.date);
      if (wk === lastWeek) return;
      lastWeek = wk; weeks++;
      const byId = new Map(w.players.map((p) => [p.id, p]));
      for (const l of w.leagues) {
        const comp = l.playable ? compOfLeague(w, l.id) : null;
        if (!comp) continue;
        regularTableOf(w, comp, l.id).forEach((row, i) => {
          const c = clubOf(w, row.clubId)!, sq = squadOf(w, c.id), xs = dressedOf(w, byId, c.id);
          out.woche.push([wk, c.id, l.id, i + 1, row.gp, row.pts, c.matchplan ? r1(toDisplay1(teamStrength(c.matchplan, byId))) : null,
            avg(xs, (p) => p.condition.morale), avg(xs, (p) => p.condition.form), avg(xs, (p) => p.condition.conditioning), avg(xs, (p) => p.condition.freshness),
            sq.filter((p) => p.injury).length, sq.length, r1(cabinMood(w, c.id)), r1(calmOf(w, c.id)), r1(c.boardConfidence), r1(c.mood.fans), r1(c.mood.sponsors),
            Math.round(c.finances.balance / 1000), r2(frameUse(w, c)), staffOfClub(w, c.id).find((s) => s.role === 'headCoach')?.id ?? null]);
        });
      }
      if ((weeks - 1) % 4) return;
      for (const p of w.players) {
        if (!p.contract || p.youth || !clubOf(w, p.contract.clubId)?.matchplan) continue;
        out.spielerstand.push([wk, p.id, p.loan?.clubId ?? p.contract.clubId, r1(toDisplay1(overall(p))), Math.round(p.condition.morale), Math.round(p.condition.form), Math.round(p.condition.conditioning), Math.round(p.condition.freshness), p.injury ? 1 : 0]);
      }
    },
    /** nach dem letzten Spiel, vor der Sommerpause */
    end(w: World): void {
      out.extrem.saisonende = extremes(w);
      const reg = Object.assign({}, ...w.competitions.map((c) => c.stats.regular)), post = Object.assign({}, ...w.competitions.map((c) => c.stats.post));
      for (const p of w.players) {
        const s = reg[p.id], q = post[p.id];
        if (!s && !q && (!p.contract || p.youth)) continue;
        const club = (s ?? q)?.clubId ?? p.contract!.clubId;
        out.spieler.push([p.id, club, levelOfClub(w, club), p.position, p.birthDate, p.nationalities[0] ?? '', start.get(p.id) ?? null, r1(toDisplay1(overall(p))), p.contract?.salary ?? null, p.contract?.untilSeason ?? null, p.contract?.role ?? null,
          s?.gp ?? 0, s?.g ?? 0, s?.a ?? 0, s?.pm ?? 0, s?.pim ?? 0, s?.sog ?? 0, Math.round(s?.toi ?? 0), s?.gs ?? 0, s?.sa ?? 0, s?.ga ?? 0, s?.gn ? r2(s.gr! / s.gn / 2) : null,
          q?.gp ?? 0, q?.g ?? 0, q?.a ?? 0, Math.round(q?.toi ?? 0), q?.sa ?? 0, q?.ga ?? 0]);
      }
      for (const c of w.clubs) for (const g of c.matchplan ? c.stadium.games : [])
        out.heimspiel.push([c.id, g.date, g.opponent, g.attendance.standing + g.attendance.seated + g.attendance.business, c.arena.capacity, g.turnedAway, Math.round(g.tickets), Math.round(g.catering), Math.round(g.costs), r1(g.atmosphere), r2(g.homeEdge)]);
    },
    /** nach der Sommerpause: die Abschlussbilanz der Saison steht */
    closed(w: World): DetailSeason {
      out.extrem.sommer = extremes(w);
      for (const c of w.clubs) {
        const h = c.finances.history.find((x) => x.season === out.saison);
        if (h) out.geld[c.id] = { etat: h.budget, rahmen: h.salaryBudget, konto: h.balance, posten: h.items, monate: h.months?.map((m) => [m.month, m.items, m.details ?? {}]) };
      }
      return out;
    },
  };
}
