/**
 * G-08: Gesicht eines neuen Spielers im Kader eindeutig machen (Blattdatei: nur Gesichter und Schema-Typen).
 * Wer neu dazukommt, bekommt ein anderes Gesicht, wenn ein Mitspieler es schon trägt; die bisherigen Spieler behalten ihres.
 */
import { contractedTo, contractSquadOf } from './update.ts';
import type { Player, World } from '@ehm/schema';
import { faceOf, freeFace, dedupeFaces } from './faces.ts';

/** Spieler `p` kommt zum Verein `clubId`: Gesicht prüfen (Kader = Vertrag oder nächster Vertrag beim Verein) */
export function fitFace(world: World, clubId: string, p: Player): Player {
  const taken = new Set(world.players.filter((x) => x.id !== p.id && (contractedTo(x, clubId) || x.nextContract?.clubId === clubId)).map(faceOf));
  return taken.has(faceOf(p)) ? { ...p, face: freeFace(p.id, p.nationalities[0], taken) } : p;
}

/** Ganze Welt: je Kader doppelte Gesichter auflösen, Dienstälteste zuerst (Saisonwechsel) */
export function dedupeRosterFaces(world: World): World {
  const changed = new Map<string, Player>();
  for (const c of world.clubs) {
    const roster = contractSquadOf(world, c.id).sort((a, b) => (a.contract!.fromSeason ?? 0) - (b.contract!.fromSeason ?? 0) || (a.id < b.id ? -1 : 1));
    for (const p of dedupeFaces(roster)) if (p.face !== roster.find((x) => x.id === p.id)!.face) changed.set(p.id, p);
  }
  return changed.size ? { ...world, players: world.players.map((p) => changed.get(p.id) ?? p) } : world;
}
