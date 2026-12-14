/**
 * T-12 Phase 1.3: Grenzfälle der Mannschaften. Jeder Fall verändert Mannschaft A (bzw. beide), gespielt gegen das Spiegelbild.
 * Ohne Node-APIs (läuft im Worker).
 */
import type { TeamInput } from '@ehm/core';
import { modTeam } from '@ehm/sim';

type Tf = (t: TeamInput) => TeamInput;

const setAttrs = (t: TeamInput, sk: number | null, gk: number | null): TeamInput => ({
  ...t,
  players: t.players.map((p) => ({
    ...p,
    skater: sk !== null ? (Object.fromEntries(Object.keys(p.skater).map((k) => [k, sk])) as typeof p.skater) : p.skater,
    goalie: gk !== null && p.goalie ? (Object.fromEntries(Object.keys(p.goalie).map((k) => [k, gk])) as typeof p.goalie) : p.goalie,
  })),
});
/** Grenzfälle verletzen das Datenformat absichtlich (weniger Reihen, kein Torhüter) – daher ohne Typprüfung des Ergebnisses */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const plan = (t: TeamInput, f: (p: any) => unknown): TeamInput => ({ ...t, plan: f(t.plan) as TeamInput['plan'] });

/** Fall: Name → [Änderung an A, Änderung an B (optional)] */
export const EDGE: Record<string, { a: Tf; b?: Tf; note: string }> = {
  'feld-min': { a: (t) => setAttrs(t, 1, null), note: 'alle Feldspielerwerte 1 (unterer Rand)' },
  'feld-max': { a: (t) => setAttrs(t, 200, null), note: 'alle Feldspielerwerte 200 (oberer Rand)' },
  'tor-min': { a: (t) => setAttrs(t, null, 1), note: 'alle Torhüterwerte 1' },
  'tor-max': { a: (t) => setAttrs(t, null, 200), note: 'alle Torhüterwerte 200' },
  'alles-min': { a: (t) => setAttrs(t, 1, 1), note: 'alle Werte 1' },
  'alles-max': { a: (t) => setAttrs(t, 200, 200), note: 'alle Werte 200' },
  'beide-min': { a: (t) => setAttrs(t, 1, 1), b: (t) => setAttrs(t, 1, 1), note: 'beide Mannschaften alle Werte 1' },
  'beide-max': { a: (t) => setAttrs(t, 200, 200), b: (t) => setAttrs(t, 200, 200), note: 'beide Mannschaften alle Werte 200' },
  'riesig-abstand': { a: (t) => modTeam(t, { skaters: 3, goalies: 3 }), b: (t) => modTeam(t, { skaters: 0.33, goalies: 0.33 }), note: 'A alle Werte × 3, B × 0,33' },
  'fitness-0': { a: (t) => modTeam(t, { fitness: 0 }), note: 'Fitness 0' },
  'fitness-100': { a: (t) => modTeam(t, { fitness: 100 }), note: 'Fitness 100' },
  'moral-0': { a: (t) => modTeam(t, { morale: 0 }), note: 'Moral 0' },
  'moral-100': { a: (t) => modTeam(t, { morale: 100 }), note: 'Moral 100' },
  'form-0': { a: (t) => modTeam(t, { form: 0 }), note: 'Form 0' },
  'form-100': { a: (t) => modTeam(t, { form: 100 }), note: 'Form 100' },
  'chemie-0': { a: (t) => modTeam(t, { chemistry: 0 }), note: 'Chemie 0' },
  'chemie-100': { a: (t) => modTeam(t, { chemistry: 100 }), note: 'Chemie 100' },
  'eingespielt-0': { a: (t) => modTeam(t, { familiarity: 0 }), note: 'Taktik-Eingespieltheit 0' },
  'eingespielt-100': { a: (t) => modTeam(t, { familiarity: 100 }), note: 'Taktik-Eingespieltheit 100' },
  'zustand-alles-0': { a: (t) => modTeam(t, { fitness: 0, morale: 0, form: 0, chemistry: 0, familiarity: 0 }), note: 'Fitness, Moral, Form, Chemie, Eingespieltheit 0' },
  'zustand-alles-100': { a: (t) => modTeam(t, { fitness: 100, morale: 100, form: 100, chemistry: 100, familiarity: 100 }), note: 'Fitness, Moral, Form, Chemie, Eingespieltheit 100' },
  'ein-torhueter': { a: (t) => plan(t, (p) => ({ ...p, goalies: p.goalies.slice(0, 1) })), note: 'nur ein Torhüter im Kader des Spiels' },
  'kein-torhueter': { a: (t) => plan(t, (p) => ({ ...p, goalies: [] })), note: 'kein Torhüter aufgestellt' },
  'zwei-reihen': { a: (t) => plan(t, (p) => ({ ...p, forwardLines: p.forwardLines.slice(0, 2), forwardShares: p.forwardShares.slice(0, 2) })), note: 'nur zwei Sturmreihen (Anteile ebenso gekürzt)' },
  'reihen-leer': { a: (t) => plan(t, (p) => ({ ...p, forwardLines: p.forwardLines.map((l: string[], i: number) => (i >= 2 ? [] : l)) })), note: '3. und 4. Sturmreihe leer, Anteile unverändert' },
  'fehlende-spieler': { a: (t) => ({ ...t, players: t.players.filter((p) => !t.plan.forwardLines[0].includes(p.id)) }), note: 'erste Sturmreihe aufgestellt, aber nicht im Kader (fehlende Spieler)' },
  'doppelt': { a: (t) => plan(t, (p) => ({ ...p, forwardLines: p.forwardLines.map((l: string[], i: number) => (i === 3 ? [...p.forwardLines[0]] : l)) })), note: 'erste Sturmreihe zusätzlich als vierte aufgestellt' },
  'anteil-alles-r1': { a: (t) => modTeam(t, { shares: { f: t.plan.forwardShares.map((_, i) => (i === 0 ? 1 : 0)), d: t.plan.defenseShares.map((_, i) => (i === 0 ? 1 : 0)) } }), note: 'Eiszeitanteile 100 % erste Reihe und erstes Paar' },
  'anteil-null': { a: (t) => modTeam(t, { shares: { f: t.plan.forwardShares.map(() => 0), d: t.plan.defenseShares.map(() => 0) } }), note: 'alle Eiszeitanteile 0' },
  'ohne-specialteams': { a: (t) => plan(t, (p) => ({ ...p, powerPlay: [], penaltyKill: [] })), note: 'keine Über- und Unterzahlformationen' },
  'ohne-penaltyschuetzen': { a: (t) => plan(t, (p) => ({ ...p, shootout: [] })), note: 'keine Penaltyschützen' },
  'heimvorteil-plus1': { a: (t) => t, note: 'Heimvorteil 1,0 (25-fach)' },
  'heimvorteil-minus1': { a: (t) => t, note: 'Heimvorteil −1,0' },
};

/** Heimvorteil je Fall (sonst der des Vereins) */
export const EDGE_HOME: Record<string, number> = { 'heimvorteil-plus1': 1, 'heimvorteil-minus1': -1 };
