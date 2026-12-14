/**
 * Charakter am Saisonende (P-12 a6, R8): Erlebnisse der Saison verschieben die Grundeigenschaften ein wenig, die Formbarkeit
 * sinkt mit dem Alter, danach werden die Züge neu abgeleitet (Puffer gegen Flackern, Altersbedingungen). Nur mit P-12.
 */
import type { Player, Psyche, Staff, World } from '@ehm/schema';
import { PSYCHE, PSYCHE_SHIFT as S } from '../config/psyche.ts';
import { ageOn, clamp, daysBetween, hash01, p12On, playClubId, staffOfClub, toDisplay } from '../base/index.ts';
import { deriveTraits, newImport } from '../people/index.ts';
import { hasTrait } from '../lineup/index.ts';
import { yearsAtClub } from '../market/index.ts';
import { FAN_FAV } from '../config/market.ts';

type Shift = Partial<Record<keyof Psyche, number>>;

function applyShift(psyche: Psyche, shifts: Shift[]): Psyche {
  const out = { ...psyche };
  const f = psyche.malleability / 100;
  for (const sh of shifts) for (const [k, v] of Object.entries(sh) as [keyof Psyche, number][]) {
    out[k] = Math.round(clamp(out[k] + v * f * (S.MOBILITY[k] ?? 0.5), 1, 200)); // ganze Punkte (Skala wie im Schema)
  }
  return out;
}

/** Formbarkeit altert wie bei der Erzeugung (je Jahr MALL_PER_YEAR weniger, nicht unter MALL_MIN) */
const older = (p: Psyche): Psyche => ({ ...p, malleability: Math.max(PSYCHE.MALL_MIN, Math.round(p.malleability - PSYCHE.MALL_PER_YEAR)) });

/** Erlebnisse eines Spielers in der abgelaufenen Saison (Laufbahn ist schon fortgeschrieben, Wettbewerbe stehen noch) */
function experiences(world: World, p: Player, champions: Set<string>, maxGp: Map<string, number>): Shift[] {
  const clubId = playClubId(p);
  if (!clubId) return [];
  const out: Shift[] = [];
  const young = ageOn(p.birthDate, world.date) <= S.YOUNG_UNTIL;
  const club = world.clubs.find((c) => c.id === clubId);
  if (club?.matchplan?.captain === p.id) out.push(S.CAPTAIN);
  // b3b Nr. 8: zählt nur, wenn sich der Mentor wirklich gekümmert hat (Anlass „Mentor kümmert sich“ in dieser Saison)
  if (young && club?.events.done.some((d) => d.id === 'kabineMentor' && d.subjects?.[1] === p.id && daysBetween(d.date, world.date) < 365)) out.push(S.MENTOR);
  if (young && staffOfClub(world, clubId).some((s) => (s.role === 'headCoach' || s.role === 'assistantCoach')
    && s.traits.some((t) => (t.id === 'spielerversteher' || t.id === 'ausbilder') && t.strength >= 50))) out.push(S.COACH);
  // b5a: Psychologe im Verein – wer nervenschwach ist, wird etwas stabiler (nach seiner Qualität)
  const psy = staffOfClub(world, clubId).find((s) => s.role === 'psychologist');
  if (psy && p.psyche.composure < 100) out.push({ composure: S.PSYCHOLOGIST.composure * toDisplay(psy.ratings.motivation) / 20 });
  const line = p.career.find((c) => c.season === world.season);
  if ((line?.post?.gp ?? 0) >= S.PLAYOFF_GP) out.push(S.PLAYOFFS);
  if (champions.has(clubId) && line?.post) out.push(S.TITLE);
  const max = maxGp.get(clubId) ?? 0;
  if (max > 0 && !p.injury && (line?.regular?.gp ?? 0) < S.BENCH_SHARE * max) out.push(S.BENCH);
  if (newImport(world, p, clubId)) out.push(S.ABROAD);
  return out;
}

/** a8 Fanliebling (R16): frühestens nach MIN_SEASONS im Verein, Chance nach Leistung, Eigengewächs, Kämpfer/Leader (fester Zufall je Saison) */
function fanFavorites(world: World): Set<string> {
  const F = FAN_FAV;
  const best = new Map<string, number>();
  const pts = (p: Player) => { const l = p.career.find((c) => c.season === world.season)?.regular; return l ? l.g + l.a : 0; };
  for (const p of world.players) { const c = playClubId(p); if (c) best.set(c, Math.max(best.get(c) ?? 0, pts(p))); }
  const out = new Set<string>();
  for (const p of world.players) {
    const c = playClubId(p);
    if (!c || p.fanFavorite || !p.bond || p.bond.clubId !== c || yearsAtClub(world, p) < F.MIN_SEASONS) continue;
    const chance = F.BASE + F.PERF * (pts(p) / Math.max(1, best.get(c) ?? 1)) + (p.youthClub === c ? F.HOMEGROWN : 0)
      + (hasTrait(p, 'kaempfer') || hasTrait(p, 'leader') ? F.FIGHTER : 0);
    if (hash01(`fanliebling:${world.season}:${p.id}`) < chance) out.add(p.id);
  }
  return out;
}

export function characterYear(world: World): World {
  if (!p12On()) return world;
  const favs = fanFavorites(world);
  const champions = new Set(world.competitions.map((c) => c.champion).filter((x): x is string => !!x));
  const maxGp = new Map<string, number>();
  for (const p of world.players) {
    const line = p.career.find((c) => c.season === world.season)?.regular;
    if (line) maxGp.set(line.clubId, Math.max(maxGp.get(line.clubId) ?? 0, line.gp));
  }
  const players = world.players.map((p) => {
    const psyche = older(applyShift(p.psyche, experiences(world, p, champions, maxGp)));
    return { ...p, psyche, traits: deriveTraits(psyche, ageOn(p.birthDate, world.date), { kind: 'player' }, p.traits), fanFavorite: p.fanFavorite || favs.has(p.id) };
  });
  const staff = world.staff.map((s: Staff) => {
    const psyche = older(s.psyche);
    return { ...s, psyche, traits: deriveTraits(psyche, ageOn(s.birthDate, world.date), { kind: 'staff', role: s.role }, s.traits) };
  });
  return { ...world, players, staff };
}
