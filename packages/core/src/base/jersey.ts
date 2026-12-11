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
  const changed = new Map<string, [number, string]>();
  for (const [club, list] of byClub) {
    const taken = new Set<number>();
    const need: Player[] = [];
    // wer die Nummer schon für diesen Verein trägt, behält sie; Neuzugänge behalten ihre alte Nummer, wenn sie frei ist
    const order = [...list].sort((a, b) => Number(b.numberClub === club) - Number(a.numberClub === club));
    for (const p of order) {
      if (p.number && !taken.has(p.number)) { taken.add(p.number); if (p.numberClub !== club) changed.set(p.id, [p.number, club]); }
      else need.push(p);
    }
    for (const p of need) {
      const n = freeNumber(p, taken);
      taken.add(n);
      changed.set(p.id, [n, club]);
    }
  }
  if (!changed.size) return world;
  return { ...world, players: world.players.map((p) => { const c = changed.get(p.id); return c ? { ...p, number: c[0], numberClub: c[1] } : p; }) };
}
