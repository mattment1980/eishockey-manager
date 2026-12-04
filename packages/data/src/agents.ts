/**
 * Z-5: Geheimtipps der Berater (S-26) – erzeugt neue ausländische Spieler (Regel: was neue Spieler erzeugt, liegt in `data`),
 * die Anruf-Logik selbst steht in `core/agents.ts`. Je Sommer `AGENTS.GEM_PER_SUMMER` Anrufe, verteilt vom Tag nach den
 * Exit-Gesprächen bis `AGENTS.GEM_UNTIL`; echte Qualität nach `AGENTS.GEM_TIER` relativ zur eigenen Liga.
 */
import type { Position, World } from '@ehm/schema';
import { AGENTS, addAgentCall, addDays, daysBetween, hash01, isHuman, leagueMean, overall, type GemTier } from '@ehm/core';
import { WorldGenerator, namesInUse } from './generator.ts';
import { IMPORT_ORIGINS } from './names.ts';

/** Tage der Geheimtipp-Anrufe eines Vereins in diesem Sommer (fest aus Startwert, Verein und Jahr) */
export function gemDates(world: World, clubId: string, talks: string | undefined): string[] {
  if (!talks) return [];
  const year = talks.slice(0, 4);
  const from = addDays(talks, 1);
  const to = `${year}-${AGENTS.GEM_UNTIL}`;
  const span = daysBetween(from, to);
  if (span <= 0) return [];
  const [lo, hi] = AGENTS.GEM_PER_SUMMER;
  const n = lo + Math.floor(hash01(`gems:${world.seed}:${clubId}:${year}`) * (hi - lo + 1));
  // gleichmäßig verteilt mit etwas Zufall je Abschnitt
  return Array.from({ length: n }, (_, i) => addDays(from, Math.floor(((i + hash01(`gem-tag:${clubId}:${year}:${i}`)) / n) * span)));
}

const TIERS: GemTier[] = ['gem', 'solid', 'flop'];
const POS: Position[] = ['C', 'LW', 'RW', 'LD', 'RD', 'G'];

/** Einen Geheimtipp erzeugen und den Anruf eintragen */
function makeGem(world: World, clubId: string, date: string, i: number): World {
  const key = `${clubId}:${date}:${i}`;
  const r = hash01(`gem-art:${key}`);
  const tier: GemTier = r < AGENTS.GEM_TIER.gem ? 'gem' : r < AGENTS.GEM_TIER.gem + AGENTS.GEM_TIER.solid ? 'solid' : 'flop';
  const [a, b] = AGENTS.GEM_QUALITY[tier];
  const target = leagueMean(world, clubId) + a + (b - a) * hash01(`gem-st:${key}`);
  const gen = new WorldGenerator({ seed: world.seed + [...key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 11), season: world.season, idPrefix: `g${date.replace(/-/g, '')}${i}-`, takenNames: namesInUse(world) });
  const pos = POS[Math.floor(hash01(`gem-pos:${key}`) * 5.6) % POS.length];
  const nat = IMPORT_ORIGINS[Math.floor(hash01(`gem-nat:${key}`) * IMPORT_ORIGINS.length)][0];
  const age = AGENTS.GEM_AGE[0] + Math.floor(hash01(`gem-alter:${key}`) * (AGENTS.GEM_AGE[1] - AGENTS.GEM_AGE[0] + 1));
  // Stärke treffen: einmal erzeugen, Abweichung ausgleichen, neu erzeugen (gleicher Name dank gleichem Startwert nicht nötig)
  let p = gen.generatePlayer({ position: pos, quality: target, age, nationality: nat, clubId: null });
  p = new WorldGenerator({ seed: world.seed + 17 + [...key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 11), season: world.season, idPrefix: `g${date.replace(/-/g, '')}${i}-`, takenNames: namesInUse(world) })
    .generatePlayer({ position: pos, quality: target + (target - overall(p)), age, nationality: nat, clubId: null });
  const w: World = { ...world, players: [...world.players, { ...p, contract: null }] };
  return addAgentCall(w, clubId, p, 'gem', tier, date);
}

/** Täglich im Sommer: Geheimtipp-Anrufe an ihren Tagen */
export function gemDay(world: World, date: string, talksOf: (clubId: string) => string | undefined): World {
  let w = world;
  for (const c of world.clubs) {
    if (!isHuman(c)) continue;
    gemDates(w, c.id, talksOf(c.id)).forEach((d, i) => { if (d === date) w = makeGem(w, c.id, date, i); });
  }
  return w;
}

export { TIERS as GEM_TIERS };
