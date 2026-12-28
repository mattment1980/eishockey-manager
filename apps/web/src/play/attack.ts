/**
 * Spielzug aus einem Guss (I-75, Prototyp): liest aus dem Szenenprotokoll der Engine den ganzen Angriff vor einem Schuss –
 * vom Scheibengewinn oder Aufbau über den Eintritt ins Drittel bis zum Abschluss. Reine Auswertung, erfindet nichts.
 */
import type { MatchResult, Side } from '@ehm/core';

type SceneEntry = NonNullable<MatchResult['scenes']>[number];

export type StartKind = 'aufbau' | 'forecheck' | 'frei' | 'bully' | 'konter' | 'mitte' | 'drittel';
export interface Act {
  k: 'aufbau' | 'stretch' | 'eintritt' | 'einwurf' | 'szene' | 'schuss';
  actor?: string;
  opp?: string;
  /** Aufbau-Art, Einstieg (tragen/pass) oder Szene (ecke, kreisen, linie, slotpass, quer, torraum) */
  art?: string;
  clear?: boolean;
  /** Schuss: Ergebnis (tor, gehalten, vorbei, geblockt), Schussort, Nachschuss */
  result?: string;
  passer?: string;
  blocker?: string;
  rebound?: boolean;
  high?: boolean;
  entry: SceneEntry;
}
export interface Attack { start: StartKind; where?: string; starter?: string; loser?: string; acts: Act[] }

const won = (s: SceneEntry) => s.ausgang === 'gewonnen' || s.ausgang === 'klar_gewonnen';
const id = (x: unknown) => (typeof x === 'string' ? x : undefined);
/** Einträge ohne Einfluss auf den Besitz */
const NEUTRAL = new Set(['check', 'momentum', 'konterduell', 'umstellung', 'spielstand', 'icingrennen', 'ot3v3']);
/** so viele Szenen im Angriffsdrittel werden vor dem Abschluss gezeigt */
export const MAX_ZONE_SCENES = 3;
/** … bei langer Vorgeschichte (Aufbau und Eintritt) eine weniger, damit die Szene nicht zu lang wird */
const LONG_START = 2;

/** Angriff, der mit dem Schuss-Eintrag `i` endet */
export function attackOf(sc: SceneEntry[], i: number): Attack {
  const a = sc[i].side as Side;
  const acts: Act[] = [];
  let start: StartKind = 'drittel', where: string | undefined, starter: string | undefined, loser: string | undefined;
  let fast: SceneEntry | undefined;
  const add = (x: Act) => acts.unshift(x);
  let rebound = false;
  for (let j = i; j >= 0 && sc[i].t - sc[j].t < 60; j--) {
    const s = sc[j];
    if (s.kind === 'konterduell' && s.side === a) fast = s;
    if (NEUTRAL.has(s.kind)) continue;
    if (s.kind === 'schuss' && s.side === a) {
      // nur der letzte Schuss und die Schüsse, deren Abpraller er verwertet
      if (j === i || rebound) add({ k: 'schuss', actor: id(s.shooter), passer: id(s.passer), blocker: id(s.blocker), result: s.ergebnis as string, rebound: !!s.nachschuss, high: s.hoehe === 'hoch', entry: s });
      rebound = !!s.nachschuss && (j === i || rebound);
      continue;
    }
    if (s.side !== a) {
      // Gegner verliert die Scheibe im eigenen Aufbau: Forecheck, unser Gegenspieler hat sie
      if (s.kind === 'aufbau' && !won(s)) { start = 'forecheck'; starter = id(s.opp); loser = id(s.actor); }
      break;
    }
    if (s.kind === 'szene') { if (won(s) || s.mismatch) add({ k: 'szene', actor: id(s.actor), opp: id(s.opp), art: s.scene as string, clear: s.ausgang === 'klar_gewonnen', entry: s }); continue; }
    if (s.kind === 'einwurf') { if (!won(s)) break; add({ k: 'einwurf', actor: id(s.actor), opp: id(s.opp), clear: s.ausgang === 'klar_gewonnen', entry: s }); continue; }
    if (s.kind === 'einstieg') { if (won(s)) add({ k: 'eintritt', actor: id(s.actor), opp: id(s.opp), art: s.art as string, clear: s.ausgang === 'klar_gewonnen', entry: s }); continue; }
    if (s.kind === 'konter') {
      if (s.art === 'aufbau_ueberspielt') { add({ k: 'stretch', actor: id(fast?.actor), opp: id(fast?.opp), entry: s }); continue; }
      start = 'konter'; where = s.art as string; starter = id(s.starter);
      add({ k: 'stretch', actor: id(fast?.actor), opp: id(fast?.opp), entry: s });
      break;
    }
    if (s.kind === 'aufbau') {
      if (won(s)) { start = 'aufbau'; add({ k: 'aufbau', actor: id(s.actor), opp: id(s.opp), art: s.art as string, clear: s.ausgang === 'klar_gewonnen', entry: s }); }
      break;
    }
    if (s.kind === 'frei') { start = 'frei'; starter = id(s.actor); loser = id(s.opp); break; }
    if (s.kind === 'bully') { start = 'bully'; where = s.zone as string; starter = id(s.actor); loser = id(s.opp); break; }
    break;
  }
  // lange Belagerungen: Anfang des Angriffs und die letzten Szenen, der Rest entfällt
  const zone = acts.filter((x) => x.k === 'szene');
  const drop = new Set(zone.slice(0, Math.max(0, zone.length - (acts.filter((x) => x.k !== 'szene' && x.k !== 'schuss').length >= LONG_START ? MAX_ZONE_SCENES - 1 : MAX_ZONE_SCENES))));
  // Vorgeschichte unbekannt, aber der Angriff kommt erst noch ins Drittel: Anfang in der neutralen Zone
  if (start === 'drittel' && (acts[0]?.k === 'einwurf' || acts[0]?.k === 'eintritt')) start = 'mitte';
  return { start, where, starter, loser, acts: acts.filter((x) => !drop.has(x)) };
}
