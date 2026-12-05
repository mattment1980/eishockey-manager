/**
 * Spielstil der KI nach Kader (K-06): Die KI wählt die Taktik, deren Duelle ihre Spieler am besten tragen
 * (Stürmer- und Verteidigerprofil gegenüber dem eigenen Schnitt), Außenseiter neigen zur Zerstörer-Taktik.
 * Stile und Gewichte: config/aiStyle.ts.
 */
import { DEFAULT_TACTICS, SKATER_ATTRIBUTES, type Player, type Tactics, type World } from '@ehm/schema';
import { AI_STYLE, type AiStyleId } from './config/aiStyle.ts';
import { isForwardPos } from './positions.ts';
import { overall } from './ratings.ts';
import { rosterOf, updateClub } from './update.ts';
import { isHuman } from './managers.ts';
import { leagueOfClub, levelOfClub } from './leagues.ts';

export type { AiStyleId };
const STYLE_IDS = Object.keys(AI_STYLE.STYLES) as AiStyleId[];

export const styleTactics = (id: AiStyleId): Tactics => ({ ...DEFAULT_TACTICS, ...AI_STYLE.STYLES[id] });

/** Welcher Stil steckt in einer Taktik (genau gleich), sonst null */
export function styleOf(t: Tactics): AiStyleId | null {
  return STYLE_IDS.find((id) => Object.entries(styleTactics(id)).every(([k, v]) => t[k as keyof Tactics] === v)) ?? null;
}

/** Mittlere Abweichung der Stil-Fähigkeiten vom eigenen Schnitt aller Fähigkeiten (beste Stürmer bzw. Verteidiger) */
function profile(players: Player[], w: Partial<Record<string, number>> | undefined): number {
  if (!w || !players.length) return 0;
  const ws = Object.entries(w).map(([k, x]) => [k as keyof Player['skater'], x ?? 0] as const);
  const tot = ws.reduce((s: number, [, x]) => s + x, 0) || 1;
  let sum = 0;
  for (const p of players) {
    const all = SKATER_ATTRIBUTES.reduce((s: number, k) => s + p.skater[k], 0) / SKATER_ATTRIBUTES.length;
    const fit = ws.reduce((s: number, [k, x]) => s + p.skater[k] * x, 0) / tot;
    sum += fit - all;
  }
  return sum / players.length;
}

/** Passung je Stil (interne Punkte) für einen Kader, gemessen am Schnitt aller Vereine (`norm`); `underdog` gibt der Zerstörer-Taktik den Zuschlag */
export function styleFit(roster: Player[], underdog = false, norm?: Partial<Record<AiStyleId, number>>): Record<AiStyleId, number> {
  const top = (pred: (p: Player) => boolean, n: number) => roster.filter((p) => p.position !== 'G' && pred(p)).sort((a, b) => overall(b) - overall(a)).slice(0, n);
  const F = top((p) => isForwardPos(p.position), 12), D = top((p) => !isForwardPos(p.position), 6);
  const out = {} as Record<AiStyleId, number>;
  for (const id of STYLE_IDS) {
    const f = AI_STYLE.FIT[id];
    out[id] = id === 'standard' ? AI_STYLE.MIN_FIT : profile(F, f.F) + profile(D, f.D) - (norm?.[id] ?? 0) + (id === 'zerstoerer' && underdog ? AI_STYLE.UNDERDOG_BONUS : 0);
  }
  return out;
}

/** Bester Stil; `pick` lost unter fast gleich guten (Weltaufbau), `current` bleibt, solange kein Stil klar besser passt */
export function chooseStyle(fit: Record<AiStyleId, number>, opts: { current?: AiStyleId | null; pick?: (ids: AiStyleId[]) => AiStyleId } = {}): AiStyleId {
  const best = STYLE_IDS.reduce((b, id) => (fit[id] > fit[b] ? id : b), 'standard' as AiStyleId);
  if (opts.current && fit[best] - fit[opts.current] < AI_STYLE.SWITCH_MARGIN) return opts.current;
  if (opts.pick) return opts.pick(STYLE_IDS.filter((id) => fit[best] - fit[id] <= AI_STYLE.TIE_RANGE));
  return best;
}

/** Schnitt der rohen Passung je Stil über alle Vereine einer Ligaebene (Bezug, damit in jeder Liga alle Stile vorkommen) */
export function styleNorms(world: World): Map<number, Record<AiStyleId, number>> {
  const sum = new Map<number, Record<AiStyleId, number>>(), n = new Map<number, number>();
  for (const c of world.clubs) {
    if (!c.matchplan) continue;
    const lv = levelOfClub(world, c.id);
    const f = styleFit(rosterOf(world, c.id));
    const s = sum.get(lv) ?? ({} as Record<AiStyleId, number>);
    for (const id of STYLE_IDS) s[id] = (s[id] ?? 0) + f[id];
    sum.set(lv, s); n.set(lv, (n.get(lv) ?? 0) + 1);
  }
  for (const [lv, s] of sum) for (const id of STYLE_IDS) s[id] = id === 'standard' ? 0 : s[id] / (n.get(lv) ?? 1);
  return sum;
}

/**
 * KI-Vereine wählen ihren Stil am Kader (Weltaufbau mit `pick` zum Losen unter fast gleich guten Stilen, Saisonstart mit
 * Beharrung auf dem bisherigen Stil). Außenseiter nach Kaderstärke im Ligavergleich.
 */
export function refreshAiStyles(world: World, pick?: (ids: AiStyleId[]) => AiStyleId): World {
  const norm = styleNorms(world);
  const strengthOf = (clubId: string) => {
    const r = rosterOf(world, clubId).filter((p) => p.position !== 'G').map(overall).sort((a, b) => b - a).slice(0, 18);
    return r.length ? r.reduce((s, x) => s + x, 0) / r.length : 0;
  };
  const byLeague = new Map<string, number[]>();
  const str = new Map<string, number>();
  for (const c of world.clubs) {
    if (!c.matchplan) continue;
    const s = strengthOf(c.id); str.set(c.id, s);
    const lid = leagueOfClub(world, c.id).id;
    byLeague.set(lid, [...(byLeague.get(lid) ?? []), s]);
  }
  let w = world;
  for (const c of world.clubs) {
    if (isHuman(c) || !c.matchplan) continue;
    const arr = byLeague.get(leagueOfClub(world, c.id).id) ?? [];
    const avg = arr.reduce((s, x) => s + x, 0) / Math.max(1, arr.length);
    const underdog = (str.get(c.id) ?? avg) < avg - AI_STYLE.UNDERDOG_GAP * 10;
    const current = pick ? null : styleOf(c.matchplan.tactics);
    const id = chooseStyle(styleFit(rosterOf(world, c.id), underdog, norm.get(levelOfClub(world, c.id))), { current, pick });
    if (id === current) continue;
    w = updateClub(w, c.id, (x) => ({ ...x, matchplan: x.matchplan ? { ...x.matchplan, tactics: styleTactics(id) } : x.matchplan }));
  }
  return w;
}
