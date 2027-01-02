/** T-14 Schicht 7, Paket A2: Auswertung der Messfühler aus `talents.ts` – Zielzeilen `kt…` je Liga (`talentMeasures`) und `wk…` für die Welt (`talentWorld`). Ältere Läufe liefern NaN */
import { CONFIG } from '@ehm/core';
import type { Run, Season } from './analyse.ts';
import type { Deal } from './squads.ts';
import type { Measures } from './verdict.ts';

const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
const pct = (n: number, of: number) => (of ? (100 * n) / of : NaN);
const a2 = (s: Season) => s.squads?.world.a2;
/** ohne die erste Saison (Startwelt) */
const counted = (r: Run) => r.data.slice(r.data.length > 1 ? 1 : 0);

/** Ein neuer Vertrag eines Talents, das mit seinem Potenzial in der höheren Liga mithalten kann: wohin, und wenn nicht hinauf, wie weiter? */
export interface Step { from: number; age: number; to: 'auf' | 'quer' | 'bleibt'; /** binnen vier Saisons doch noch höher; null = zu kurz beobachtet oder gleich aufgestiegen */ later: boolean | null; gone: boolean;
  /** erste Entscheidung dieses Talents in dieser Ligaebene, und lief der Lauf danach lange genug für ein Urteil? */ first: boolean; watched: boolean }

/** So viele Saisons wird beobachtet, ob ein Talent später noch aufsteigt */
const WATCH = 4;
/**
 * Verträge deutscher Talente bis `CLIMB.AGE_MAX`, ab `CLIMB.NEAR` unter der Entwicklungsgrenze ihrer Liga, mit Potenzial mindestens wie der Schnitt der höheren.
 * Je Spieler und Saison zählt der letzte Vertrag (Verlängerung mit Aufstiegsoption und Wechsel im selben Sommer sind eine Entscheidung); verglichen wird
 * die Liga, in der beide Vereine dann spielen
 */
export function talentSteps(run: Run): Step[] {
  const levels = run.data.map((s) => new Map((s.squads?.clubs ?? []).map((c) => [c.id, c.lv]))), bySeason = new Map(run.data.map((s, i) => [s.season, i]));
  const at = (d: Deal) => levels[bySeason.get(d.season) ?? -1]?.get(d.club) ?? d.lv;
  const chains = new Map<string, { i: number; d: Deal }[]>();
  run.data.forEach((s, i) => { for (const d of s.squads?.deals ?? []) {
    if (d.auto || d.imp) continue;
    const c = chains.get(d.p) ?? [];
    if (c.at(-1)?.d.season === d.season) c[c.length - 1] = { i, d }; else c.push({ i, d });
    chains.set(d.p, c);
  } });
  const out: Step[] = [];
  for (const [id, c] of chains) for (let k = 1, met = new Set<number>(); k < c.length; k++) {
    const { i, d } = c[k], from = levels[i].get(c[k - 1].d.club) ?? c[k - 1].d.lv, n = a2(run.data[i])?.niveau;
    if (!n?.[from] || !n[from - 1] || d.pot === undefined || d.age > CONFIG.CLIMB.AGE_MAX || d.q < n[from][1] - CONFIG.CLIMB.NEAR / 10 || d.pot < n[from - 1][0]) continue;
    const to = at(d) < from ? 'auf' : d.ext ? 'bleibt' : 'quer', watched = i + WATCH < run.data.length, seen = to !== 'auf' && watched, first = !met.has(from);
    met.add(from);
    const later = seen ? c.slice(k + 1).some((x) => x.i - i <= WATCH && at(x.d) < from) : null;
    out.push({ from, age: d.age, to, later, gone: seen && !later && run.data.slice(i, i + WATCH + 1).some((s) => a2(s)?.gone.includes(id)), first, watched });
  }
  return out;
}

/** Rückstand der Aufsteiger auf die fünf Vereine vor dem Letzten und ihre Stärke im Jahr davor */
function newcomers(run: Run, lv: number): { gap: number; before: number | null; imports: number | null }[] {
  return run.data.flatMap((s, i) => {
    const all = (s.squads?.clubs ?? []).filter((c) => c.lv === lv && c.strength !== null);
    return [...new Set(all.map((c) => c.lid))].flatMap((lid) => {
      const cs = all.filter((c) => c.lid === lid).sort((a, b) => a.strength! - b.strength!), ref = mean(cs.slice(1, 6).map((c) => c.strength!));
      return i && cs.length > 5 ? cs.filter((c) => c.prev > lv).map((c) => ({ gap: ref - c.strength!, before: run.data[i - 1].squads?.clubs.find((x) => x.id === c.id)?.strength ?? null, imports: c.squad?.imp ?? null })) : [];
    });
  });
}

/** Zielzeilen je Ligaebene */
export function talentMeasures(runs: Run[], lv: number): Measures {
  const steps = runs.flatMap(talentSteps).filter((x) => x.from === lv), part = (xs: Step[], to: Step['to']) => pct(xs.filter((x) => x.to === to).length, xs.length), // je Talent einmal, auch die sofort Aufgestiegenen: Sonst zählte derselbe Spieler bei jedem neuen Vertrag wieder (Matthias 02.01.2027)
    watched = steps.filter((x) => x.first && x.watched), stuck = watched.filter((x) => x.later === false);
  const ups = runs.flatMap((r) => newcomers(r, lv)), seasons = runs.flatMap(counted), rows = seasons.flatMap((s) => a2(s) ?? []), both = (k: 'fresh' | 'wish') => rows.reduce((t, r) => { const x = r[k][lv]; return x ? [t[0] + x[0], t[1] + x[1]] : t; }, [0, 0]);
  const fresh = both('fresh'), wish = both('wish'), caps = (i: 0 | 1) => mean(rows.flatMap((r) => (r.caps[lv] ? [r.caps[lv][i]] : []))), last = runs.flatMap((r) => { const n = r.data.length ? a2(r.data.at(-1)!)?.niveau[lv] : undefined; return n ? [n[1]] : []; });
  const imports = seasons.flatMap((s) => (s.squads?.clubs ?? []).flatMap((c) => (c.lv === lv && c.squad ? [c.squad.imp] : [])));
  const young = steps.filter((x) => x.age <= 21), older = steps.filter((x) => x.age > 21), gone = pct(stuck.filter((x) => x.gone).length, watched.length);
  const v: Record<string, number> = {
    ktSide: part(steps, 'quer'), ktUp: part(steps, 'auf'), ktNever: pct(stuck.length, watched.length), ktGone: gone, ktUp21: part(young, 'auf'), ktUp24: part(older, 'auf'), ktSide24: part(older, 'quer'),
    ktSide2: part(steps, 'quer'), ktUp2: part(steps, 'auf'), ktNever2: pct(stuck.length, watched.length),
    ktPromoImp: mean(ups.flatMap((x) => x.imports ?? [])), ktPromoGap: mean(ups.map((x) => x.gap)), ktPromoBefore: mean(ups.flatMap((x) => x.before ?? [])),
    ktImports: mean(imports), ktFresh: rows.length ? fresh[0] / rows.length : NaN, ktFreshIn: pct(fresh[1], fresh[0]), ktCaps23: caps(0), ktCaps28: caps(1),
    ktWish: rows.length ? wish[0] / rows.length : NaN, ktWishUp: pct(wish[1], wish[0]), ktTop: mean(last),
  };
  return { v, n: { ktSide: steps.length, ktUp: steps.length, ktNever: watched.length, ktPromoImp: ups.length, ktPromoGap: ups.length, ktFreshIn: fresh[0] } };
}

/** Werte für die ganze Welt */
export function talentWorld(runs: Run[]): Record<string, number> {
  const rows = runs.flatMap(counted).flatMap((s) => a2(s) ?? []), stars = rows.flatMap((r) => r.stars);
  const fresh = rows.flatMap((r) => [1, 2, 3].flatMap((lv) => (r.fresh[lv] ? [r.fresh[lv]] : [])));
  // größter Anteil eines Vereins an allen Superstars seiner Welt
  const top = runs.flatMap((r) => { const clubs = counted(r).flatMap((s) => a2(s)?.stars ?? []).flatMap((x) => x.club ?? []), n = new Map<string, number>(); for (const c of clubs) n.set(c, (n.get(c) ?? 0) + 1); return clubs.length ? [pct(Math.max(...n.values()), clubs.length)] : []; });
  return {
    wkStarBid: pct(stars.filter((x) => x.bids >= 2).length, stars.length), wkStarIn: pct(stars.filter((x) => x.club).length, stars.length), wkStarRich: pct(stars.filter((x) => x.rich).length, stars.length), wkStarTop: mean(top),
    wkFreshIn: pct(fresh.reduce((t, x) => t + x[1], 0), fresh.reduce((t, x) => t + x[0], 0)),
  };
}
