/**
 * Szenen im Live-Spiel (Vorschlag Matthias, 29.11.2026): Grundsätzlich zeigt die Eisfläche nur Zone und Scheibe.
 * Bei besonderen Ereignissen (große Chancen, Tore, Strafen) hält die Spieluhr an und eine kurze Szene mit Spielern
 * läuft in Takten ab – jeder Takt eine Zeile Kommentar, das Bild zeigt genau das, was der Text sagt.
 *
 * Fakten kommen aus der Engine (Schütze, Ort, Ergebnis, Vorlagengeber bei Toren, Sünder und Vergehen).
 * Was die Engine nicht kennt (Passgeber bei Chancen ohne Tor, Gefoulter), wird hier mit festem Pseudo-Zufall
 * aus den Spielern auf dem Eis bestimmt – ohne Wirkung auf das Spiel.
 */
import type { MatchEvent, Side } from '@ehm/core';
import type { Club, Player } from '@ehm/schema';
import { bigChances, playFrame, shotSpot, rnd, hashStr, lastAt, W, BOX, CREASE, GOAL_X, type Pt, type Timeline } from './rinkShow.ts';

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

function pick<T>(list: T[], seed: number): T {
  return list[Math.floor(rnd(seed, 17) * list.length) % list.length];
}

function fill(text: string, v: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '');
}

const WHERE: Record<string, string> = { slot: 'aus dem Slot', circle: 'vom Bullykreis', point: 'von der blauen Linie', rebound: 'im Nachschuss' };

const TXT = {
  introChance: ['Große Chance für {T}!', 'Jetzt wird es gefährlich – {T} drückt!', '{T} kombiniert sich nach vorn …', '{T} schnürt den Gegner ein …'],
  introGoal: ['{T} setzt sich im Angriffsdrittel fest …', '{T} lässt die Scheibe laufen …', '{T} mit Scheibenbesitz vor dem Tor …'],
  pass: ['{P} spielt quer auf {S} …', '{P} findet {S} …', 'Pass von {P} – {S} ist frei!', '{P} legt ab für {S} …'],
  solo: ['{S} nimmt die Sache selbst in die Hand …', '{S} setzt sich durch …', '{S} tankt sich vor …'],
  rebound: ['Abpraller! {S} steht genau richtig …', 'Die Scheibe springt frei – {S} ist da …'],
  shot: {
    slot: ['{S} zieht aus dem Slot ab …', '{S} schießt aus kurzer Distanz …'],
    circle: ['{S} hämmert vom Bullykreis drauf …', '{S} mit dem Direktschuss vom Kreis …'],
    point: ['{S} mit dem Schlagschuss von der blauen Linie …', '{S} zieht von der Linie ab …'],
    rebound: ['{S} setzt nach …', '{S} stochert nach …'],
  } as Record<string, string[]>,
  goal: ['TOR! {S} trifft zum {SC}!', 'Drin! {S} – {SC}!', 'Und da ist es passiert! {S} zum {SC}!'],
  goalPP: ['TOR in Überzahl! {S} zum {SC}!'],
  goalEN: ['Ins leere Tor! {S} macht den Deckel drauf – {SC}.'],
  saved: ['{G} ist da – stark gehalten!', 'Fanghand! {G} pflückt die Scheibe herunter.', '{G} macht sich breit – kein Durchkommen.', 'Was für eine Parade von {G}!'],
  missed: ['Knapp vorbei!', 'Über das Tor – die Chance ist vertan.', 'Am Pfosten vorbei!'],
  foul: ['{V} zieht in Richtung Tor, {O} hängt an ihm dran …', '{V} will vorbei – {O} geht zu hart rein …', 'Zweikampf an der Bande zwischen {O} und {V} …'],
  whistle: ['Pfiff! {INF} – zwei Minuten für {O}.', 'Das gibt eine Strafe: {INF}, {O} muss raus.'],
  box: ['{T} in Überzahl.', 'Jetzt hat {T} einen Mann mehr.'],
};

export type SceneMode = 'all' | 'goals';

export function buildScenes(tl: Timeline, byId: Map<string, Player>, sides: [Club, Club], mode: SceneMode): Scene[] {
  const name: Name = (id) => byId.get(id)?.lastName ?? '';
  const scenes: Scene[] = [];
  const chanceTimes = new Set(bigChances(tl).map((c) => c.t));
  for (const e of tl.shots) {
    const isGoal = e.type === 'goal';
    if (mode === 'goals' && !isGoal) continue;
    if (!isGoal && !chanceTimes.has(e.t)) continue;
    const s = shotScene(tl, e, byId, sides, name, chanceTimes.has(e.t));
    if (s) scenes.push(s);
  }
  if (mode === 'all') {
    for (const e of tl.events) if (e.type === 'penalty') { const s = penaltyScene(tl, e, byId, sides, name); if (s) scenes.push(s); }
  }
  scenes.sort((a, b) => a.t - b.t);
  // nie zwei Szenen fast gleichzeitig
  return scenes.filter((s, i) => i === 0 || s.t - scenes[i - 1].t >= 2);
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

function shotScene(tl: Timeline, e: MatchEvent, byId: Map<string, Player>, sides: [Club, Club], name: Name, bigChance: boolean): Scene | null {
  const a = e.team, b = (1 - a) as Side;
  const S = e.players?.shooter ?? e.players?.scorer;
  if (!S) return null;
  const { targets, actors } = baseOf(tl, e.t);
  if (!targets.has(S)) return null;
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
  const v = { T, S: name(S), P: P ? name(P) : '', G: name(e.players?.goalie ?? ''), SC: scoreAfter(tl, e) };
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
  const intro = bigChance ? pick(TXT.introChance, seed) : pick(TXT.introGoal, seed);
  beats.push({ text: fill(intro, v), ms: MS.intro, targets: t1, puck: [pStart, pStart], carrier: P ?? S });
  if (e.location === 'rebound') beats.push({ text: fill(pick(TXT.rebound, seed + 1), v), ms: MS.pass, targets: t2, puck: [CREASE[b], spot], carrier: null });
  else if (P) beats.push({ text: fill(pick(TXT.pass, seed + 1), v), ms: MS.pass, targets: t2, puck: [pStart, spot], carrier: null });
  else beats.push({ text: fill(pick(TXT.solo, seed + 1), v), ms: MS.pass, targets: t2, puck: [sStart, spot], carrier: S });
  const shotText = pick(TXT.shot[e.location ?? 'slot'] ?? TXT.shot.slot, seed + 2);
  const goalieAt = CREASE[b];
  const end: Pt = e.type === 'goal' ? net : e.result === 'saved' ? [goalieAt[0] + (a === 0 ? -1.5 : 1.5), goalieAt[1] + (spot[1] - goalieAt[1]) * 0.1] : [gx + (a === 0 ? 5 : -5), rnd(seed, 5) < 0.5 ? 33 : 52];
  beats.push({ text: fill(shotText, v), ms: MS.shot, targets: t3, puck: [spot, end], carrier: null });
  // Ergebnis
  let result: string;
  const t4 = new Map(t3);
  if (e.type === 'goal') {
    const list = e.result === 'PP' ? TXT.goalPP : !tl.ice.length || lastAt(tl.ice, e.t)?.goalies[b] ? TXT.goal : TXT.goalEN;
    result = pick(list, seed + 3);
    for (const m of mates) t4.set(m, toward(t3.get(m)!, spot, 0.7));
  } else if (e.result === 'saved') result = pick(TXT.saved, seed + 3);
  else result = pick(TXT.missed, seed + 3);
  beats.push({ text: fill(result, v), ms: e.type === 'goal' ? MS.goal : MS.result, targets: t4, puck: [end, end], carrier: null, flash: e.type === 'goal' ? 'goal' : undefined });
  return {
    t: e.t, kind: e.type === 'goal' ? 'goal' : 'chance', side: a,
    title: e.type === 'goal' && !bigChance ? `ANGRIFF · ${T}` : `GROSSE CHANCE · ${T}`,
    actors, beats,
    goal: e.type === 'goal' ? { scorer: v.S, score: v.SC } : undefined,
  };
}

function penaltyScene(tl: Timeline, e: MatchEvent, _byId: Map<string, Player>, sides: [Club, Club], name: Name): Scene | null {
  const s = e.team, o = (1 - s) as Side;
  const O = e.players?.player;
  if (!O) return null;
  const { targets, actors } = baseOf(tl, e.t);
  if (!targets.has(O)) return null;
  const victims = actors.filter((x) => x.side === o && !x.goalie).map((x) => x.id);
  if (!victims.length) return null;
  const seed = e.t * 13 + hashStr(O);
  const V = victims[Math.floor(rnd(seed, 6) * victims.length)];
  const v = { O: name(O), V: name(V), T: sides[o].shortName, INF: e.result ?? 'Foul' };
  const vp = targets.get(V)!;
  const t1 = new Map(targets);
  t1.set(O, [vp[0] + (o === 0 ? -3 : 3), vp[1] + 2.5]);
  const t2 = new Map(t1);
  const t3 = new Map(t2);
  t3.set(O, BOX[s]);
  return {
    t: e.t, kind: 'penalty', side: s, title: `STRAFE · ${sides[s].shortName}`, actors,
    beats: [
      { text: fill(pick(TXT.foul, seed), v), ms: MS.foul, targets: t1, puck: [vp, vp], carrier: V },
      { text: fill(pick(TXT.whistle, seed + 1), v), ms: MS.whistle, targets: t2, puck: [vp, vp], carrier: null },
      { text: fill(pick(TXT.box, seed + 2), v), ms: MS.box, targets: t3, puck: [vp, vp], carrier: null },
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
