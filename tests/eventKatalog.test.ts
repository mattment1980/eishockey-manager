/**
 * Prüfung aller Event-Einträge (packages/core/src/content/events/) – ohne Saisonsimulation, läuft in Sekunden.
 * Fängt die typischen Fehler beim Anlegen oder Ändern eines Events ab.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import * as core from '@ehm/core';
import { HOOKS } from '../packages/core/src/content/events/hooks.ts';
import type { OutcomeSpec, TextSpec, Pick } from '../packages/core/src/content/events/format.ts';
import { world } from './helpers.ts';

const { TERMINE_SPEC, ZUFALL_SPEC } = core;
const ALL = [...TERMINE_SPEC, ...ZUFALL_SPEC];
const FILES = readFileSync(new URL('../apps/web/src/images.ts', import.meta.url), 'utf8');
const PLACEHOLDERS = ['{subject}', '{subject2}', '{captain}', '{losingStreak}'];
const texts = (t: TextSpec) => (typeof t === 'string' ? [t] : t.map((v) => v.text));

/** Fehlerliste je Event (leer = in Ordnung) */
function problems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const e of ALL) {
    const at = (m: string) => out.push(`${e.id}: ${m}`);
    if (ids.has(e.id)) at('ID doppelt');
    ids.add(e.id);
    if (e.image) {
      if (!existsSync(new URL(`../apps/web/public/images/events/${e.image}.webp`, import.meta.url))) at(`Bild fehlt: apps/web/public/images/events/${e.image}.webp`);
      if (!FILES.includes(`events/${e.image}`)) at(`Bild nicht in FILES (apps/web/src/images.ts): events/${e.image}`);
    }
    const isTermin = 'label' in e;
    const subjects = isTermin ? (e.subject ? 1 : 0) : (e.subjects?.length ?? 0);
    const lists: OutcomeSpec[][] = isTermin
      ? ('hook' in e.outcomes ? [] : [e.outcomes])
      : e.options.map((o) => o.outcomes);
    if (isTermin && 'hook' in e.outcomes && !HOOKS[e.outcomes.hook]) at(`Sonderfunktion „${e.outcomes.hook}“ fehlt in hooks.ts`);
    if (!isTermin) {
      if (!e.options.some((o) => o.id === e.fallback)) at(`Standardantwort „${e.fallback}“ ist keine der Antworten`);
      if (new Set(e.options.map((o) => o.id)).size !== e.options.length) at('Antwort-IDs doppelt');
      if (!(e.weight > 0)) at('Häufigkeit (weight) muss > 0 sein');
    }
    const allTexts = isTermin ? [] : [e.title, ...texts(e.text)];
    for (const list of lists) {
      if (!list.length) at('Antwort ohne Ergebnis');
      else if (list[list.length - 1].if) at('letztes Ergebnis braucht kein „if“ (sonst gibt es Fälle ohne Ergebnis)');
      for (const o of list) {
        allTexts.push(o.text);
        const hasSubject = subjects > 0 || !!o.subject;
        for (const ef of o.effects) {
          if ('target' in ef && (ef.target === 'subject' || ef.target === 'others') && !hasSubject) at(`Wirkung auf „${ef.target}“ ohne betroffenen Spieler`);
          if ('target' in ef && ef.target === 'subject2' && subjects < 2) at('Wirkung auf „subject2“ ohne zweiten Spieler');
          if (ef.kind === 'pairChemistry' && subjects < 2) at('pairChemistry braucht zwei betroffene Spieler');
        }
        if (o.text.includes('{subject}') && !hasSubject) at(`Text nutzt {subject} ohne betroffenen Spieler: „${o.text.slice(0, 40)}…“`);
      }
    }
    for (const t of allTexts) {
      for (const m of t.match(/\{[^}]*\}/g) ?? []) if (!PLACEHOLDERS.includes(m)) at(`unbekannter Platzhalter ${m}`);
      if (t.includes('{subject2}') && subjects < 2) at('Text nutzt {subject2} ohne zweiten Spieler');
    }
    if (!isTermin && subjects < 1 && allTexts.slice(0, 1 + texts(e.text).length).some((t) => t.includes('{subject}'))) at('Ereignistext nutzt {subject}, aber „subjects“ fehlt');
    const pickKeys = (isTermin ? [] : e.subjects ?? []).concat(lists.flat().map((o) => o.subject).filter((x): x is Pick => !!x));
    for (const p of pickKeys) if (p.notFirst && !(!isTermin && e.subjects && e.subjects.indexOf(p) > 0)) at('notFirst nur beim zweiten Betroffenen sinnvoll');
  }
  return out;
}

describe('Event-Katalog', () => {
  it('alle Einträge sind vollständig und stimmig (Bilder, Platzhalter, Standardantwort, Wirkungen)', () => {
    expect(problems()).toEqual([]);
  });

  it('jedes Ergebnis lässt sich auswerten: Texte ohne offene Platzhalter, Wirkungen mit Zahlen', () => {
    const club = world.clubs[0];
    const ctx0 = core.eventCtx(world, club.id, world.date);
    const [a, b] = ctx0.roster;
    for (const d of core.RANDOM_EVENTS) {
      const ctx = { ...ctx0, subject: a, subject2: b };
      for (const t of [d.title(ctx), d.text(ctx)]) expect(t, d.id).not.toMatch(/\{/);
      for (const o of d.options) {
        const r = o.resolve(ctx);
        expect(r.text, `${d.id}/${o.id}`).not.toMatch(/\{/);
        for (const e of r.effects) for (const v of Object.values(e)) if (typeof v === 'number') expect(Number.isFinite(v), `${d.id}/${o.id}`).toBe(true);
      }
    }
    for (const d of core.TERMINE) {
      for (const option of d.options?.map((o) => o.id) ?? [undefined]) {
        const r = d.resolve({ ...ctx0, option, subject: a });
        expect(r.text, d.id).not.toMatch(/\{/);
      }
    }
  });
});
