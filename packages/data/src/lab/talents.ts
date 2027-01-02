/**
 * T-14 Schicht 7, Paket A2: Messfühler für Talente, neue Ausländer, Superstars und Einsätze nach Alter (Abdeckungsliste A46 bis A56). Liest die Welt nur;
 * schreibt je Saison nach `WorldRow.a2`. Auswertung: `talentValues.ts`.
 */
import type { Player, World } from '@ehm/schema';
import { CONFIG, clubOf, isImportDE, levelOfClub, marketSalary, niveauOf, overall, playerIndex, toDisplay1, wantsUp, ageOn } from '@ehm/core';

const str = (p: Player) => toDisplay1(overall(p));
/** Superstar eines Sommers: Bieter, Ligaebene und Verein am Saisonstart (0 = keiner); `rich` = ohne Verein, obwohl einer der vier Reichsten ihn hätte bezahlen können */
export type StarRow = { q: number; g: string; bids: number; lv: number; club: string | null; rich: 0 | 1 };
export type A2Season = {
  /** Schnitt und Beginn des obersten Viertels je Ligaebene (Anzeige) */
  niveau: Record<number, [number, number]>;
  /** junge Spieler, die in dieser Saison aus der Welt verschwanden */
  gone: string[];
  stars: StarRow[];
  /** neue Ausländer der Saison nach der Liga, deren Niveau sie haben: alle, davon bis Saisonende mit Verein */
  fresh: Record<number, [number, number]>;
  /** Einsätze deutscher Feldspieler je Team und Spiel: bis 23, 24 bis 28 (Hauptrunde) */
  caps: Record<number, [number, number]>;
  /** Spieler ab 25 mit Wechselwunsch nach oben und auslaufendem Vertrag: alle, davon in der nächsten Saison höher */
  wish: Record<number, [number, number]>;
};
const empty = (): A2Season => ({ niveau: {}, gone: [], stars: [], fresh: {}, caps: {}, wish: {} });

export function talentCollector() {
  const rows = new Map<number, A2Season>();
  const at = (season: number): A2Season => { let r = rows.get(season); if (!r) rows.set(season, (r = empty())); return r; };
  /** Neue der laufenden oder kommenden Saison: Ligaebene nach Stärke (0 = Superstar), Bieter, hatte einen Verein */
  const fresh = new Map<string, { season: number; lv: number; q: number; g: string; bids: Set<string>; signed: boolean }>();
  let wishes = new Map<string, number>();
  /** unterste Stärke, mit der ein Neuer noch zu einer Liga zählt: 0,8 unter ihrem Schnitt (untere Kante der Kurve) */
  const levelFor = (w: World, q: number): number => [1, 2].find((lv) => q >= (niveauOf(w, lv)?.avg ?? 999) - 8) ?? 3;
  return {
    step(before: World, w: World): void {
      if (before.players !== w.players) {
        const old = playerIndex(before), now = playerIndex(w);
        for (const p of w.players) {
          if (!old.has(p.id) && p.arrival) fresh.set(p.id, { season: p.arrival.season, lv: p.arrival.star ? 0 : levelFor(w, overall(p)), q: str(p), g: p.position, bids: new Set(), signed: false });
          const f = fresh.get(p.id);
          if (f && !f.signed && (p.contract || p.nextContract)) f.signed = true;
        }
        for (const p of before.players) if (!now.has(p.id) && !p.youth && ageOn(p.birthDate, w.date) <= 28) at(w.season).gone.push(p.id);
      }
      if (fresh.size && before.market.offers !== w.market.offers) for (const o of w.market.offers) fresh.get(o.playerId)?.bids.add(o.clubId);
      if (before.season !== w.season) {
        const was = playerIndex(before), now = playerIndex(w);
        const rich = before.clubs.filter((c) => c.plan?.season === w.season && levelOfClub(w, c.id) === 1).sort((a, b) => b.plan!.players - a.plan!.players).slice(0, 4);
        for (const [id, f] of fresh) if (!f.lv) {
          const c = now.get(id)?.contract, p = was.get(id), ask = p && !c ? marketSalary(before, p) : Infinity;
          at(w.season).stars.push({ q: f.q, g: f.g, bids: f.bids.size, lv: c ? levelOfClub(w, c.clubId) : 0, club: c?.clubId ?? null,
            rich: rich.some((x) => x.plan!.spare >= ask && x.plan!.players * CONFIG.SQUAD.MAX_CONTRACT[x.lead!.guide.hedge] >= ask) ? 1 : 0 });
          fresh.delete(id);
        }
      }
    },
    september(w: World): void {
      const row = at(w.season), now = playerIndex(w);
      for (const lv of [1, 2, 3]) { const n = niveauOf(w, lv); if (n) row.niveau[lv] = [n.avg / 10, n.top / 10]; }
      for (const [id, lv] of wishes) { const t = (row.wish[lv] ??= [0, 0]), c = now.get(id)?.contract; t[0]++; if (c && clubOf(w, c.clubId)?.matchplan && levelOfClub(w, c.clubId) < lv) t[1]++; }
      wishes = new Map();
    },
    /** nach dem letzten Spiel, vor der Sommerpause */
    end(w: World): void {
      const row = at(w.season);
      for (const [id, f] of fresh) if (f.season === w.season) { const t = (row.fresh[f.lv] ??= [0, 0]); t[0]++; if (f.signed) t[1]++; fresh.delete(id); }
      const sum: Record<number, [number, number]> = {}, byId = playerIndex(w), games = new Map<number, number>();
      for (const c of w.competitions) for (const [id, s] of Object.entries(c.stats.regular)) {
        const p = byId.get(id), age = p ? w.season - Number(p.birthDate.slice(0, 4)) : 99;
        if (!p || p.position === 'G' || isImportDE(p) || age > 28) continue;
        (sum[levelOfClub(w, s.clubId)] ??= [0, 0])[age <= 23 ? 0 : 1] += s.gp;
      }
      for (const c of w.competitions) for (const f of c.fixtures) if (f.stage === 'regular' && f.result) games.set(levelOfClub(w, f.home), (games.get(levelOfClub(w, f.home)) ?? 0) + 2);
      for (const [lv, s] of Object.entries(sum)) { const n = games.get(Number(lv)); if (n) row.caps[Number(lv)] = [s[0] / n, s[1] / n]; }
      for (const p of w.players) if (p.contract && !p.youth && p.contract.untilSeason === w.season && ageOn(p.birthDate, w.date) >= 25 && clubOf(w, p.contract.clubId)?.matchplan && wantsUp(w, p)) wishes.set(p.id, levelOfClub(w, p.contract.clubId));
    },
    take(season: number): A2Season { const r = at(season); rows.delete(season); return r; },
  };
}
