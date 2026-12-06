/**
 * Rückennummern (I-32): je Verein eindeutig, 1–98. Ein Spieler behält seine Nummer beim Wechsel, wenn sie im neuen Verein frei ist,
 * sonst bekommt er die nächste freie (Torhüter bevorzugt 1, 29–39, 30er; Verteidiger 2–9, 40er–70er; Stürmer 10–28, 40–98).
 * Vergabe ohne Zufall: Wunschnummer aus der Kennung des Spielers.
 */
import type { Player, World } from '@ehm/schema';

const G_PREF = [1, 30, 31, 35, 33, 29, 32, 34, 39, 40, 37, 36, 38, 60, 70, 80, 90];
const D_PREF = [2, 3, 4, 5, 6, 7, 8, 44, 55, 77, 24, 27, 41, 42, 43, 45, 46, 47, 48, 49, 52, 53, 54, 56, 57, 58, 59];
const F_PREF = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 26, 28, 71, 81, 88, 91, 92, 93, 94, 95, 96, 97, 61, 62, 63, 64, 65, 66, 67, 68, 69, 72, 73, 74, 75, 76, 78, 79, 82, 83, 84, 85, 86, 87, 89];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Wunschnummer eines Spielers (fest aus seiner Kennung, passend zur Position) */
export function jerseyWish(p: Player): number {
  const pref = p.position === 'G' ? G_PREF : p.position === 'LD' || p.position === 'RD' ? D_PREF : F_PREF;
  return pref[hash(p.id) % Math.min(pref.length, p.position === 'G' ? 6 : 18)];
}

function freeNumber(p: Player, taken: Set<number>): number {
  const wish = p.number ?? jerseyWish(p);
  if (!taken.has(wish)) return wish;
  const pref = p.position === 'G' ? G_PREF : p.position === 'LD' || p.position === 'RD' ? D_PREF : F_PREF;
  const start = hash(p.id) % pref.length;
  for (let i = 0; i < pref.length; i++) { const n = pref[(start + i) % pref.length]; if (!taken.has(n)) return n; }
  for (let n = 1; n <= 98; n++) if (!taken.has(n)) return n;
  return wish;
}

/** Alle Spieler mit Verein haben eine Nummer, keine doppelt im Verein. Gibt dieselbe Welt zurück, wenn nichts zu tun ist. */
export function ensureJerseyNumbers(world: World): World {
  const byClub = new Map<string, Player[]>();
  for (const p of world.players) {
    const c = p.contract?.clubId;
    if (!c) continue;
    let l = byClub.get(c);
    if (!l) byClub.set(c, (l = []));
    l.push(p);
  }
  const changed = new Map<string, number>();
  for (const list of byClub.values()) {
    const taken = new Set<number>();
    const need: Player[] = [];
    // wer seine Nummer schon hat, behält sie (bei Gleichstand der Spieler mit mehr Spielen im Verein – hier: der zuerst gelistete)
    for (const p of list) {
      if (p.number && !taken.has(p.number)) taken.add(p.number);
      else need.push(p);
    }
    for (const p of need) {
      const n = freeNumber(p, taken);
      taken.add(n);
      if (n !== p.number) changed.set(p.id, n);
    }
  }
  if (!changed.size) return world;
  return { ...world, players: world.players.map((p) => (changed.has(p.id) ? { ...p, number: changed.get(p.id)! } : p)) };
}
