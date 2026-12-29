/**
 * Taktische Formationen für die Szenen (I-75, Prototyp): wo steht wer, wenn die Scheibe bei `puck` ist?
 * Nur Darstellung; die Taktik selbst kommt aus dem Matchplan, ihre Wirkung rechnet die Engine.
 * Sicht des Angreifers (Angriff nach rechts, Tor bei x = 189). Plätze: 0 LW, 1 C, 2 RW, 3 LD, 4 RD.
 * Der linke Flügel der verteidigenden Mannschaft steht dabei unten (großes y), der rechte oben.
 */
import type { MatchResult, Side } from '@ehm/core';
import type { Matchplan, SpecialTeams, Tactics } from '@ehm/schema';
import type { Pt } from '../rinkShow.ts';

export interface System {
  forecheck: Tactics['forecheck']; intensity: Tactics['forecheckIntensity']; zone: Tactics['defensiveZone']; attack: Tactics['offensiveZone']; gap: Tactics['gap'];
  pp: SpecialTeams['ppFormation']; pk: SpecialTeams['pkFormation'];
}
type SceneEntry = NonNullable<MatchResult['scenes']>[number];

/** Matchplan einer Mannschaft zum Zeitpunkt `t`: Taktik der Reihe auf dem Eis (`ice` = Spieler-Kennungen), mit den Umstellungen des Trainers aus dem Szenenprotokoll */
export function systemAt(plan: Pick<Matchplan, 'tactics' | 'forwardLines' | 'lineTactics' | 'specialTeams'>, scenes: SceneEntry[], side: Side, t: number, ice: string[] = []): System {
  let intensity = plan.tactics.forecheckIntensity;
  // die Reihe, von der die meisten auf dem Eis stehen
  const on = plan.forwardLines.map((l) => l.filter((id) => ice.includes(id)).length), k = on.indexOf(Math.max(...on)), line = on[k] >= 2 ? k : -1;
  let zone = plan.lineTactics?.[line]?.defensiveZone ?? plan.tactics.defensiveZone;
  for (const s of scenes) {
    if (s.t > t) break;
    if (s.kind !== 'umstellung' || s.side !== side) continue;
    if (s.art === 'forecheck_aggressiv') intensity = 'aggressive';
    if (s.art === 'abwehrform' && line >= 0) zone = (s.neu as System['zone'][] | undefined)?.[line] ?? zone;
    if (s.art === 'forecheck_zurueck') intensity = plan.tactics.forecheckIntensity;
  }
  return { forecheck: plan.tactics.forecheck, intensity, zone, attack: plan.lineTactics?.[line]?.offensiveZone ?? plan.tactics.offensiveZone, gap: plan.tactics.gap, pp: plan.specialTeams?.ppFormation ?? 'umbrella', pk: plan.specialTeams?.pkFormation ?? 'box' };
}

const MID = 42.5;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Abstand der Verteidiger zum Angriff in der neutralen Zone */
const GAP = { tight: 12, medium: 18, loose: 26 };
/** unten (+1) oder oben (−1) zu Hause */
const HOME = [1, 0, -1, 1, -1];

/** Forecheck und Rückzug, solange die Scheibe nicht im Drittel ist. `s` = Seite der Scheibe (−1 oben … 1 unten) */
export function forecheckSpot(sys: System, slot: number, [px]: Pt, s: number): Pt {
  const q = HOME[slot], deep = px < 62, gap = GAP[sys.gap], push = sys.intensity === 'aggressive' ? -8 : sys.intensity === 'passive' ? 12 : 0;
  const back = clamp(px + (px > 98 ? gap : gap + 9), 90, 168);
  switch (sys.forecheck) {
    case '2-1-2':
      // zwei jagen tief, einer sichert hoch, die Verteidiger rücken an die Banden
      if (deep) {
        if (slot === 1) return [px + 8, MID + s * 14];
        if (slot === 2 || slot === 0) return q * s > 0 ? [px + 11, MID + q * 27] : [px + 34, MID + q * 6];
        return [84 + push * 0.5, MID + q * 29];
      }
      if (slot === 1) return [px + 5, MID + s * 6];
      if (slot < 3) return q * s > 0 ? [px + 2, MID + q * 24] : [px + 10, MID + q * 12];
      return [back - 3, MID + q * 17];
    case 'leftWingLock':
      // linker Flügel bleibt hinten: drei auf einer Linie
      if (slot === 0) return [deep ? 94 : back, MID + 27];
      if (slot === 3) return [deep ? 97 : back + 2, MID + 1];
      if (slot === 4) return [deep ? 94 : back, MID - 26];
      if (slot === 1) return deep ? [px + 18 + push, MID + s * 8] : [px + 9, MID + s * 8];
      return deep ? [px + 27 + push, MID - 20] : [px + 6, MID - 18];
    case '1-3-1': {
      // Trap: einer lenkt, drei machen die Mittelzone dicht, einer sichert
      const wall = clamp(px + 16, 88, 121);
      if (slot === 1) return deep ? [px + 30 + push, MID + s * 9] : [px + 8, MID + s * 11];
      if (slot === 0) return [wall, MID + 27];
      if (slot === 3) return [wall + 2, MID + s * 7];
      if (slot === 2) return [wall, MID - 27];
      return [clamp(px + 42, 124, 170), MID + s * 5];
    }
    default:
      // 1-2-2: einer stört, zwei in der zweiten Welle, zwei Verteidiger
      if (slot === 1) return deep ? [px + 17 + push, MID + s * 9] : [px + 8, MID + s * 8];
      if (slot < 3) return deep ? [px + 38 + push, MID + q * 20] : [px + 15, MID + q * 21];
      return [deep ? 97 : back, MID + q * 15];
  }
}

/** Defensivzone fünf gegen fünf als Zone oder Swarm (Mann gegen Mann regelt `ice.ts` über die Gegenspieler) */
export function zoneSpot(sys: System, slot: number, [px, py]: Pt, s: number): Pt {
  const q = HOME[slot], strong = clamp(q * s, 0, 1), low = clamp((px - 148) / 22, 0, 1);
  let p: Pt;
  if (slot >= 3) p = [mix(177, mix(180, Math.min(px - 1, 183), strong), low), mix(MID + q * 8, mix(MID + q * 4, MID + (py - MID) * 0.72, strong), low)];
  else if (slot === 1) p = [mix(163, 171, low), MID + s * mix(4, 11, low)];
  else p = [mix(148, 151, low), MID + q * mix(9, 21, strong)];
  if (sys.zone !== 'swarm') return p;
  // Swarm: alle ziehen sich um die Scheibe zusammen, die Blaue bleibt offen
  const to: Pt = [mix(Math.min(px, 180), 176, 0.35), mix(py, MID, 0.4)];
  const k = slot >= 3 ? 0.35 : 0.62;
  return [mix(p[0], to[0], k) + (slot < 3 ? 3 : 0), mix(p[1], to[1], k) + q * 3];
}

/** Unterzahl mit vier (oder drei) Feldspielern; `n` = Reihenfolge: 0 hoch, 1 hoch, 2 tief, 3 tief */
export function killSpot(sys: System, n: number, men: number, [px, py]: Pt, s: number): Pt {
  if (men <= 3) return n === 0 ? [152, MID + s * 8] : [177, MID + (n === 1 ? -7 : 7) + s * 5];
  if (sys.pk === 'diamond') return [[146, MID + s * 9], [163, MID - 17 + s * 4], [163, MID + 17 + s * 4], [180, MID + s * 5]][n] as Pt;
  const q = n % 2 ? 1 : -1, high = n < 2;
  if (sys.pk === 'aggressive') {
    // rückt geschlossen auf die Scheibe heraus
    const near = clamp(q * s, 0, 1);
    return high ? [mix(152, clamp(px + 7, 138, 166), near * 0.9), mix(MID + q * 10 + s * 8, py, near * 0.55)] : [mix(177, clamp(px + 5, 168, 183), near * 0.6), mix(MID + q * 7 + s * 6, py, near * 0.45)];
  }
  return high ? [clamp(150 + (px - 150) * 0.12, 147, 158), MID + q * 12 + s * 5] : [177, MID + q * 9 + s * 4];
}

/** Überzahl im Drittel; `o` = Überladungsseite (−1 oben, 1 unten) */
export function powerSpot(sys: System, slot: number, s: number, o: number): Pt {
  if (sys.pp === 'overload') return [[157, MID + o * 27], [168, MID + o * 6], [182, MID + o * 19], [134, MID + o * 13], [147, MID - o * 15]][slot] as Pt;
  if (sys.pp === 'spread') return [[155, MID - 28], [161, MID + s * 3], [181, MID - s * 3], [133, MID], [155, MID + 28]][slot] as Pt;
  return [[145, MID - 27], [173, MID - 9], [179, MID + 8], [132, MID + s * 3], [145, MID + 27]][slot] as Pt;
}

/** Aufgaben der Stürmer ohne Scheibe im Angriffsdrittel */
export type Role = 'net' | 'high' | 'weak';

/** Angriffsdrittel fünf gegen fünf: Stürmer nach Aufgabe */
export function attackSpot(sys: System, role: Role, [px, py]: Pt, s: number): Pt {
  const h = py < MID ? -1 : 1, low = clamp((px - 150) / 25, 0, 1);
  switch (sys.attack) {
    case 'cycle':
      // Dreieck auf der Seite der Scheibe: kurzer Pfosten, Bande, Anspielstation oben
      if (role === 'net') return [178, MID + s * 9];
      if (role === 'weak') return px > 166 ? [160, MID + h * 30] : [184, MID + h * 24];
      return [mix(158, 153, low), MID + s * 12];
    case 'point':
      // Scheibe an die Blaue: einer nimmt dem Torhüter die Sicht, einer lauert daneben, einer hält oben die dritte Anspielstation
      if (role === 'net') return [181, MID - s * 2];
      if (role === 'weak') return [172, MID - s * 13];
      return [143, MID + s * 3];
    case 'slot':
      // alle suchen die Mitte: tiefer Slot, hoher Slot, Rückraum am langen Pfosten
      if (role === 'net') return [172, MID + s * 3];
      if (role === 'weak') return [167, MID - s * 15];
      return [158, MID + s * 5];
    default:
      // Verkehr: zwei direkt am Torraum, einer für die Abpraller
      if (role === 'net') return [181, MID + s * 6 + (Math.abs(s) < 0.3 ? 4 : 0)];
      if (role === 'weak') return [180, MID - s * 5 - (Math.abs(s) < 0.3 ? 4 : 0)];
      return [165, MID + s * 7];
  }
}
/** Angriffsdrittel fünf gegen fünf: Verteidiger an der Blauen; `q` = −1 oben, 1 unten */
export function pointSpot(sys: System, q: number, s: number): Pt {
  const strong = clamp(q * s, 0, 1), weak = clamp(-q * s, 0, 1);
  switch (sys.attack) {
    // Bande zumachen, damit die Scheibe tief bleibt
    case 'cycle': return [mix(131, 139, strong), MID + q * mix(14, 31, strong)];
    // weit auseinander, Schussbahn suchen
    case 'point': return [mix(132, 136, weak), MID + q * mix(21, 25, strong)];
    // der scheibenferne Verteidiger rückt in den Rückraum nach
    case 'slot': return [mix(131, 147, weak), MID + q * mix(14, 20, strong)];
    default: return [mix(131, 135, strong), MID + q * mix(12, 22, strong)];
  }
}
