/**
 * T-14 Schicht 4 „Saison und Liga“: Messfühler am Saisonende und Kennzahlen daraus (Abdeckungsliste `docs/t14-daten/abdeckung-schicht4.md`).
 * Liest die Welt nur. Tabelle, Serien und Schlusslicht zählen je Staffel (Liga 3: Nord und Süd getrennt, wie DEL und DEL2 mit 14 Vereinen).
 * Zielwerte stehen in `analyse.ts` (`T`, Schlüssel `lg…`), Bänder und Tabellen baut `leagueReport` dort.
 */
import type { World } from '@ehm/schema';
import { CONFIG, awayMin, clubOf, compOfLeague, levelOfClub, licenceCheck, licenceFine, playerIndex, postseasonReached, regularTableOf, seasonReview, teamStrength } from '@ehm/core';

/** Warum ein Verein keine Aufstiegslizenz bekam (dieselbe Reihenfolge wie in `reviewLicences`) */
export type LicenceReason = 'balance' | 'away' | 'payroll';
export type GroupLg = {
  id: string;
  /** Punkte je Spiel des Ersten und des Letzten der Hauptrunde, dazu die Vereine */
  top: number; bottom: number; first: string; last: string;
  /** längste Niederlagenserie eines Vereins in der Hauptrunde; jede Niederlage zählt, auch nach Verlängerung */
  streak: number; streakClub: string;
};
/** Serie: Phase, Platz des besser und des schlechter Platzierten in der eigenen Staffel, 1 = der schlechter Platzierte gewinnt, 1 = das stärkere Team verliert (fehlt bei gleicher Stärke) */
export type SeriesLg = ['prePlayoffs' | 'playoffs' | 'playdowns', number, number, 0 | 1, (0 | 1)?];
export type LeagueLg = {
  groups: GroupLg[]; series: SeriesLg[];
  /** Meister war Erster der Hauptrunde (seiner Staffel) */
  champFirst: boolean;
  /** Meister steigt auf; null = kein Aufstieg möglich (Liga 1) */
  champUp: boolean | null;
  /** niemand bekam eine Lizenz */
  noneUp: boolean;
  denied: LicenceReason[];
  /** Vereine mit Strafe für fehlende Auflagen der Halle (Räume, Komfort, Gästekabine) */
  venueFine: number;
};
/** Zusatz je Verein und Saison; `post` = 0 nichts, 1 Playoffs, 2 Finale, 3 Meister; `goalOk` = Saisonziel mindestens erreicht */
export type ClubLeague = { lid: string; place: number; post: 0 | 1 | 2 | 3; goalOk: boolean };

/** 1 = das stärkere Team verliert; leer bei gleicher Stärke (A-118) */
export const upset = (high: number, low: number, highWon: boolean): [] | [0 | 1] => (Number.isFinite(high - low) && high !== low ? [(high > low) === highWon ? 0 : 1] : []);

/** Längste Niederlagenserie je Verein in der Hauptrunde einer Staffel */
function longestLosing(games: { home: string; away: string; score: [number, number] }[]): [string, number] {
  const run = new Map<string, number>();
  let best: [string, number] = ['', 0];
  for (const g of games) {
    const [win, lose] = g.score[0] > g.score[1] ? [g.home, g.away] : [g.away, g.home];
    run.set(win, 0);
    const n = (run.get(lose) ?? 0) + 1;
    run.set(lose, n);
    if (n > best[1]) best = [lose, n];
  }
  return best;
}

export function leagueCollector() {
  const reasons = new Map<string, LicenceReason[]>();
  return {
    /** nach jedem Spieltag: Gründe festhalten, sobald die Lizenzen einer Liga geprüft sind (der Kontostand ändert sich danach) */
    day(before: World, after: World): void {
      for (const comp of after.competitions) {
        if (comp.promoted === null || before.competitions.find((c) => c.leagueId === comp.leagueId)?.promoted !== null) continue;
        reasons.set(comp.leagueId, comp.licenceDenied.map((id) => {
          const chk = licenceCheck(after, id);
          return chk.balance < CONFIG.LICENCE.MIN_BALANCE ? 'balance' : !chk.away ? 'away' : 'payroll';
        }));
      }
    },
    /** Saisonende einer Ebene, vor der Sommerpause */
    end(w: World, lv: number): { league: LeagueLg; clubs: Map<string, ClubLeague> } {
      const cs = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
      const lids = [...new Set(cs.map((c) => c.leagueId))].sort();
      const clubs = new Map<string, ClubLeague>();
      const groups: GroupLg[] = [];
      const comp = lids.length ? compOfLeague(w, lids[0]) : null;
      for (const lid of lids) {
        const c = compOfLeague(w, lid);
        if (!c) continue;
        const rows = regularTableOf(w, c, lid);
        const ids = new Set(rows.map((r) => r.clubId));
        const games = c.fixtures.filter((f) => f.stage === 'regular' && f.result && ids.has(f.home)).sort((a, b) => a.day - b.day)
          .map((f) => ({ home: f.home, away: f.away, score: f.result!.score }));
        const ppg = (i: number) => rows[i].pts / Math.max(1, rows[i].gp);
        const [streakClub, streak] = longestLosing(games);
        if (rows.length) groups.push({ id: lid, top: ppg(0), bottom: ppg(rows.length - 1), first: rows[0].clubId, last: rows[rows.length - 1].clubId, streak, streakClub });
        rows.forEach((r, i) => {
          const p = postseasonReached(w, r.clubId);
          clubs.set(r.clubId, { lid, place: i + 1, post: p.champion ? 3 : p.final ? 2 : p.playoffs ? 1 : 0, goalOk: seasonReview(w, r.clubId).grades.sport >= 0 });
        });
      }
      const series: SeriesLg[] = [], byId = playerIndex(w), str = (id: string) => { const m = clubOf(w, id)?.matchplan; return m ? teamStrength(m, byId) : NaN; };
      for (const s of comp?.series ?? []) {
        const h = clubs.get(s.high)?.place, l = clubs.get(s.low)?.place;
        // gleicher Platz in Nord und Süd: niemand ist schlechter platziert
        if (!s.winner || !h || !l || h === l || s.stage === 'regular') continue;
        const under = h > l ? s.high : s.low;
        series.push([s.stage, Math.min(h, l), Math.max(h, l), s.winner === under ? 1 : 0, ...upset(str(s.high), str(s.low), s.winner === s.high)]);
      }
      const champ = comp?.champion ?? '';
      const up = comp && lv > 1 && comp.promoted !== null;
      return {
        clubs,
        league: {
          groups, series, champFirst: clubs.get(champ)?.place === 1,
          champUp: up ? comp.promoted === champ : null, noneUp: !!up && comp.promoted === '',
          denied: comp ? reasons.get(comp.leagueId) ?? [] : [],
          venueFine: cs.filter((c) => licenceFine(c, lv, w.season) > 0 || (c.venue.blocks.length > 0 && c.venue.facilities.awayLocker < awayMin(lv))).length,
        },
      };
    },
  };
}
