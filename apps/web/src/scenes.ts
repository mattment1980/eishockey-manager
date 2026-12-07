/**
 * Szenen im Live-Spiel (Vorschlag Matthias, 29.11.2026): Grundsätzlich zeigt die Eisfläche nur Zone und Scheibe.
 * Bei besonderen Ereignissen (große Chancen, Tore, Strafen) hält die Spieluhr an und eine kurze Szene mit Spielern
 * läuft in Takten ab – jeder Takt eine Zeile Kommentar, das Bild zeigt genau das, was der Text sagt.
 *
 * Die Sätze kommen aus dem Kommentar-Katalog (`@ehm/core`, commentary/catalog.ts) über den Erzähler des Spiels.
 * Fakten kommen aus der Engine (Schütze, Ort, Ergebnis, Vorlagengeber bei Toren, Sünder und Vergehen).
 * Was die Engine nicht kennt (Passgeber bei Chancen ohne Tor, Gefoulter), wird hier mit festem Pseudo-Zufall
 * aus den Spielern auf dem Eis bestimmt – ohne Wirkung auf das Spiel.
 */
import type { MatchEvent, Side, Narrator, SlowBeat } from '@ehm/core';
import type { Club, Player } from '@ehm/schema';
import { bigChances, playFrame, shotSpot, rnd, hashStr, W, BOX, CREASE, GOAL_X, type Pt, type Timeline } from './rinkShow.ts';

export interface SceneActor { id: string; side: Side; goalie?: boolean }
export interface Beat {
  text: string;
  /** Dauer in echten Millisekunden (Tempo Normal) */
  ms: number;
  targets: Map<string, Pt>;
  /** Scheibe am Anfang und Ende des Takts */
  puck: [Pt, Pt];
  carrier: string | null;
  flash?: 'goal';
}
export interface Scene {
  /** Zeitpunkt des Ereignisses (Spielsekunde); die Uhr hält kurz davor an */
  t: number;
  kind: 'chance' | 'goal' | 'penalty';
  side: Side;
  title: string;
  actors: SceneActor[];
  beats: Beat[];
  /** bei Toren: Torschütze (Nachname) und Spielstand danach */
  goal?: { scorer: string; score: string };
}

/** Takt-Längen in Millisekunden bei Tempo Normal */
const MS = { intro: 1900, pass: 1900, shot: 1500, result: 2600, goal: 3800, foul: 2000, whistle: 2200, box: 1600 };

type Name = (id: string) => string;

export type SceneMode = 'all' | 'goals';

/**
 * Alle Szenen eines Spiels in zeitlicher Reihenfolge. Für das Tempo „Schnell“ filtert die Anzeige auf Tore –
 * so bleibt der Kommentar beim Tempowechsel gleich (gleiches Spiel = gleiche Sätze).
 */
export function buildScenes(tl: Timeline, byId: Map<string, Player>, sides: [Club, Club], nar: Narrator): Scene[] {
  const name: Name = (id) => byId.get(id)?.lastName ?? '';
  const scenes: Scene[] = [];
  // Engine K-08 (Szenenprotokoll): Zeitlupe ab xG 0,18 wie im Kommentar vereinbart, sonst wie bisher
  const chanceTimes = new Set(bigChances(tl, nar.hasScenes ? SLOW_XG : undefined).map((c) => c.t));
  const candidates = [
    ...tl.shots.filter((e) => e.type === 'goal' || chanceTimes.has(e.t)),
    ...tl.events.filter((e) => e.type === 'penalty'),
  ].sort((a, b) => a.t - b.t);
  for (const e of candidates) {
    const s = e.type === 'penalty' ? penaltyScene(tl, e, sides, nar) : shotScene(tl, e, byId, sides, name, nar, chanceTimes.has(e.t));
    if (s) scenes.push(s);
  }
  return thinScenes(scenes);
}

/**
 * Nie zwei Szenen fast gleichzeitig (< 2 Spielsekunden) – aber **Tore gehen immer vor**: Folgt ein Tor knapp auf eine
 * Chance oder Strafe, fällt die Szene davor weg; zwei Tore kurz hintereinander laufen beide (nacheinander).
 */
export function thinScenes(scenes: Scene[]): Scene[] {
  const out: Scene[] = [];
  for (const s of scenes) {
    const last = out[out.length - 1];
    if (!last || s.t - last.t >= 2) out.push(s);
    else if (s.kind === 'goal' && last.kind === 'goal') out.push(s);
    else if (s.kind === 'goal') out[out.length - 1] = s;
  }
  return out;
}

/** Spieler auf dem Eis und ihre Ausgangspositionen kurz vor dem Ereignis */
function baseOf(tl: Timeline, t: number) {
  const f = playFrame(tl, t - 0.6);
  const targets = new Map<string, Pt>();
  const actors: SceneActor[] = [];
  for (const p of f.players) {
    if (p.box) continue;
    targets.set(p.id, [p.x, p.y]);
    actors.push({ id: p.id, side: p.side, goalie: p.goalie });
  }
  return { targets, actors };
}

const toward = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

function scoreAfter(tl: Timeline, e: MatchEvent): string {
  const sc = [0, 0];
  for (const g of tl.goals) if (g.t <= e.t) sc[g.team]++;
  return `${sc[0]}:${sc[1]}`;
}

const SLOW_XG = 0.18;
/** Ort einer Szene im Angriffsdrittel (Vorlage: Angriff nach rechts) */
const SCENE_SPOT: Record<string, Pt> = { ecke: [187, 9], kreisen: [165, 20], linie: [128, 16], slotpass: [166, 42], quer: [168, 62], torraum: [181, 44] };

/** Zeitlupe aus dem Szenenprotokoll (K-08): jeder Satz ein Takt, die Spieler bewegen sich zu den Orten der Szenen */
function slowScene(tl: Timeline, e: MatchEvent, slow: SlowBeat[], sides: [Club, Club], nar: Narrator, bigChance: boolean): Scene | null {
  const a = e.team, b = (1 - a) as Side;
  const S = e.players?.shooter ?? e.players?.scorer;
  if (!S) return null;
  const { targets, actors } = baseOf(tl, e.t);
  const ensure = (id: string | undefined, side: Side, at: Pt) => {
    if (!id || targets.has(id)) return;
    targets.set(id, at); actors.push({ id, side });
  };
  ensure(S, a, W(a, [150, 42.5]));
  const spot = shotSpot(e);
  const gx = GOAL_X[a];
  const seed = e.t * 7 + hashStr(S);
  const net: Pt = [gx + (a === 0 ? 1.5 : -1.5), 40 + rnd(seed, 4) * 5];
  const goalieAt = CREASE[b];
  const end: Pt = e.type === 'goal' ? net : e.result === 'saved' ? [goalieAt[0] + (a === 0 ? -1.5 : 1.5), goalieAt[1] + (spot[1] - goalieAt[1]) * 0.1] : [gx + (a === 0 ? 5 : -5), rnd(seed, 5) < 0.5 ? 33 : 52];
  const beats: Beat[] = [];
  let cur = new Map(targets);
  let puck: Pt = cur.get(slow[0]?.actor ?? S) ?? spot;
  for (const sb of slow) {
    const t = new Map(cur);
    let from = puck, to = puck, carrier: string | null = null, ms = MS.pass, flash: 'goal' | undefined;
    if (sb.kind === 'gewinn' || sb.kind === 'szene') {
      ensure(sb.actor, a, W(a, [150, 42.5]));
      const where = sb.scene ? W(a, SCENE_SPOT[sb.scene] ?? [160, 42.5]) : toward(t.get(sb.actor!) ?? spot, W(a, [150, 42.5]), 0.4);
      if (sb.actor) t.set(sb.actor, where);
      if (sb.opp && t.has(sb.opp)) t.set(sb.opp, toward(t.get(sb.opp)!, where, 0.6));
      to = where; carrier = sb.actor ?? null; ms = sb.kind === 'gewinn' ? MS.intro : MS.pass;
    } else if (sb.kind === 'pass') {
      if (sb.opp) t.set(sb.opp, spot);
      to = spot; ms = MS.pass;
    } else if (sb.kind === 'schuss' || sb.kind === 'nachschuss') {
      t.set(S, spot);
      if (sb.kind === 'nachschuss') from = CREASE[b];
      else from = spot;
      to = sb.kind === 'nachschuss' ? spot : end; ms = MS.shot;
    } else if (sb.kind === 'ausgang') {
      from = end; to = end; ms = sb.scene === 'tor' ? MS.goal : MS.result;
      if (sb.scene === 'tor') { flash = 'goal'; for (const x of actors) if (x.side === a && !x.goalie && x.id !== S) t.set(x.id, toward(t.get(x.id)!, spot, 0.7)); }
    } else { ms = MS.result; }
    beats.push({ text: sb.text, ms, targets: t, puck: [from, to], carrier, flash });
    cur = t; puck = to;
  }
  const T = sides[a].shortName;
  return {
    t: e.t, kind: e.type === 'goal' ? 'goal' : 'chance', side: a,
    title: e.type === 'goal' && !bigChance ? `ANGRIFF · ${T}` : `GROSSE CHANCE · ${T}`,
    actors, beats,
    goal: e.type === 'goal' ? { scorer: nar.lastName(S), score: scoreAfter(tl, e) } : undefined,
  };
}

function shotScene(tl: Timeline, e: MatchEvent, byId: Map<string, Player>, sides: [Club, Club], name: Name, nar: Narrator, bigChance: boolean): Scene | null {
  const a = e.team, b = (1 - a) as Side;
  const S = e.players?.shooter ?? e.players?.scorer;
  if (!S) return null;
  const slow = nar.slowMo(e);
  if (slow?.length) return slowScene(tl, e, slow, sides, nar, bigChance);
  const { targets, actors } = baseOf(tl, e.t);
  if (!targets.has(S)) {
    // Torschütze gerade erst aufs Eis gekommen (Wechsel): bei Toren trotzdem zeigen, sonst keine Szene
    if (e.type !== 'goal') return null;
    targets.set(S, W(a, [150, 42.5]));
    actors.push({ id: S, side: a });
  }
  const seed = e.t * 7 + hashStr(S);
  const mates = actors.filter((x) => x.side === a && !x.goalie && x.id !== S).map((x) => x.id);
  // Passgeber: bei Toren der erste Vorlagengeber, sonst nach Passspiel gewichtet
  let P: string | null = e.type === 'goal' ? (e.players?.assist1 || null) : null;
  if (P && !targets.has(P)) P = null;
  if (e.type !== 'goal' && e.location !== 'rebound' && mates.length) {
    const w = mates.map((id) => (byId.get(id)?.skater.passing ?? 10) ** 2);
    let r = rnd(seed, 3) * w.reduce((x, y) => x + y, 0);
    P = mates[w.findIndex((x) => (r -= x) <= 0)] ?? mates[0];
  }
  const T = sides[a].shortName;
  const v = { S: name(S), P: P ? name(P) : '', SC: scoreAfter(tl, e) };
  const say = (key: string) => nar.say(key, e, v);
  const spot = shotSpot(e);
  const gx = GOAL_X[a];
  const net: Pt = [gx + (a === 0 ? 1.5 : -1.5), 40 + rnd(seed, 4) * 5];
  // Schütze startet etwas weiter draußen und fährt in seine Position
  const sStart = toward(spot, W(a, [130, 42.5]), 0.35);
  const defenders = actors.filter((x) => x.side === b && !x.goalie).map((x) => x.id);

  const t1 = new Map(targets);
  t1.set(S, sStart);
  const pStart = P ? targets.get(P)! : sStart;
  const t2 = new Map(t1);
  t2.set(S, spot);
  // Verteidiger schieben zum Schützen
  for (const d of defenders) t2.set(d, toward(t1.get(d)!, spot, 0.22));
  const t3 = new Map(t2);
  const beats: Beat[] = [];
  beats.push({ text: say(bigChance ? 'sc.introChance' : 'sc.introGoal'), ms: MS.intro, targets: t1, puck: [pStart, pStart], carrier: P ?? S });
  if (e.location === 'rebound') beats.push({ text: say('sc.rebound'), ms: MS.pass, targets: t2, puck: [CREASE[b], spot], carrier: null });
  else if (P) beats.push({ text: say('sc.pass'), ms: MS.pass, targets: t2, puck: [pStart, spot], carrier: null });
  else beats.push({ text: say('sc.solo'), ms: MS.pass, targets: t2, puck: [sStart, spot], carrier: S });
  const shotText = say(`sc.shot.${e.location ?? 'slot'}`) || say('sc.shot.slot');
  const goalieAt = CREASE[b];
  const end: Pt = e.type === 'goal' ? net : e.result === 'saved' ? [goalieAt[0] + (a === 0 ? -1.5 : 1.5), goalieAt[1] + (spot[1] - goalieAt[1]) * 0.1] : [gx + (a === 0 ? 5 : -5), rnd(seed, 5) < 0.5 ? 33 : 52];
  beats.push({ text: shotText, ms: MS.shot, targets: t3, puck: [spot, end], carrier: null });
  // Ergebnis
  let result: string;
  const t4 = new Map(t3);
  if (e.type === 'goal') {
    result = say('sc.goal');
    for (const m of mates) t4.set(m, toward(t3.get(m)!, spot, 0.7));
  } else if (e.result === 'saved') result = say('sc.saved');
  else result = say('sc.missed');
  beats.push({ text: result, ms: e.type === 'goal' ? MS.goal : MS.result, targets: t4, puck: [end, end], carrier: null, flash: e.type === 'goal' ? 'goal' : undefined });
  return {
    t: e.t, kind: e.type === 'goal' ? 'goal' : 'chance', side: a,
    title: e.type === 'goal' && !bigChance ? `ANGRIFF · ${T}` : `GROSSE CHANCE · ${T}`,
    actors, beats,
    goal: e.type === 'goal' ? { scorer: v.S, score: v.SC } : undefined,
  };
}

function penaltyScene(tl: Timeline, e: MatchEvent, sides: [Club, Club], nar: Narrator): Scene | null {
  const s = e.team, o = (1 - s) as Side;
  const O = e.players?.player;
  if (!O) return null;
  const { targets, actors } = baseOf(tl, e.t);
  if (!targets.has(O)) return null;
  const victims = actors.filter((x) => x.side === o && !x.goalie).map((x) => x.id);
  if (!victims.length) return null;
  const seed = e.t * 13 + hashStr(O);
  // K-08 kennt den Gefoulten; sonst fester Pseudo-Zufall aus den Spielern auf dem Eis
  const slow = nar.slowMo(e);
  const fouled = slow?.find((x) => x.kind === 'foul')?.opp;
  const V = fouled && targets.has(fouled) ? fouled : victims[Math.floor(rnd(seed, 6) * victims.length)];
  const say = (key: string) => nar.say(key, e, { V: nar.lastName(V) });
  const vp = targets.get(V)!;
  const t1 = new Map(targets);
  t1.set(O, [vp[0] + (o === 0 ? -3 : 3), vp[1] + 2.5]);
  const t2 = new Map(t1);
  const t3 = new Map(t2);
  t3.set(O, BOX[s]);
  return {
    t: e.t, kind: 'penalty', side: s, title: `STRAFE · ${sides[s].shortName}`, actors,
    beats: slow?.length === 3 ? [
      { text: slow[0].text, ms: MS.foul, targets: t1, puck: [vp, vp], carrier: V },
      { text: slow[1].text, ms: MS.whistle, targets: t2, puck: [vp, vp], carrier: null },
      { text: slow[2].text, ms: MS.box, targets: t3, puck: [vp, vp], carrier: null },
    ] : [
      { text: say('sc.foul'), ms: MS.foul, targets: t1, puck: [vp, vp], carrier: V },
      { text: say('sc.whistle'), ms: MS.whistle, targets: t2, puck: [vp, vp], carrier: null },
      { text: say('sc.box'), ms: MS.box, targets: t3, puck: [vp, vp], carrier: null },
    ],
  };
}

/** Gesamtlänge einer Szene in ms */
export const sceneMs = (s: Scene, factor: number) => s.beats.reduce((x, b) => x + b.ms, 0) * factor;

/** Takt und Fortschritt (0–1) nach `elapsed` ms */
export function beatAt(s: Scene, elapsed: number, factor: number): { i: number; p: number } {
  let acc = 0;
  for (let i = 0; i < s.beats.length; i++) {
    const d = s.beats[i].ms * factor;
    if (elapsed < acc + d) return { i, p: (elapsed - acc) / d };
    acc += d;
  }
  return { i: s.beats.length - 1, p: 1 };
}
