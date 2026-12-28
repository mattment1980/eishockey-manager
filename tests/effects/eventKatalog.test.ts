/**
 * Prüfung aller Event-Einträge (packages/core/src/content/events/) – ohne Saisonsimulation, läuft in Sekunden.
 * Fängt die typischen Fehler beim Anlegen oder Ändern eines Events ab.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import * as core from '@ehm/core';
import { HOOKS, ACTION_HOOKS, type OutcomeSpec, type TextSpec, type Pick } from '@ehm/core';
import { world } from '../helpers.ts';

const { TERMINE_SPEC, ZUFALL_SPEC, KABINE_SPEC, ZUEGE_SPEC, LAGE_SPEC, PRIVAT_SPEC, PRAEMIE_SPEC, PRESSE_SPEC, SCHWERE_SPEC, AKTIONEN_SPEC, CAMP_SPEC, GESPRAECHE_SPEC } = core;
const ALL = [...TERMINE_SPEC, ...ZUFALL_SPEC, ...KABINE_SPEC, ...ZUEGE_SPEC, ...LAGE_SPEC, ...PRIVAT_SPEC, ...PRAEMIE_SPEC, ...PRESSE_SPEC, ...SCHWERE_SPEC];
const FILES = readFileSync(new URL('../../apps/web/src/images.ts', import.meta.url), 'utf8');
const PLACEHOLDERS = ['{subject}', '{subject2}', '{subject3}', '{subjectFirst}', '{captain}', '{coach}', '{losingStreak}', '{praemie}'];
const ACTION_PLACEHOLDERS = ['{stehSitz}', '{business}', '{stimmung}', '{freikarten}', '{spende}'];
const CAMP_PLACEHOLDERS = ['{subject}', '{subject2}', '{subjectFirst}'];
const TALK_PLACEHOLDERS = ['{name}', '{age}', '{gp}', '{points}', '{toi}', '{svp}', '{league}', '{promise}'];
const T = (t: TextSpec) => texts(t).join(' | ');
const texts = (t: TextSpec): string[] => (typeof t === 'string' ? [t] : 'pick' in t ? t.pick.map((v) => (typeof v === 'string' ? v : v.text)) : t.map((v) => v.text));

/** Fehlerliste je Event (leer = in Ordnung) */
function problems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const e of ALL) {
    const at = (m: string) => out.push(`${e.id}: ${m}`);
    if (ids.has(e.id)) at('ID doppelt');
    ids.add(e.id);
    if (e.image) {
      if (!existsSync(new URL(`../../apps/web/public/images/events/${e.image}.webp`, import.meta.url))) at(`Bild fehlt: apps/web/public/images/events/${e.image}.webp`);
      if (!FILES.includes(`events/${e.image}`)) at(`Bild nicht in FILES (apps/web/src/images.ts): events/${e.image}`);
    }
    const isTermin = 'label' in e;
    // ausgelöste Anlässe (P-12) bekommen ihre Beteiligten vom Auslöser
    const subjects = isTermin ? (e.subject ? 1 : 0) : e.trigger ? 3 : (e.subjects?.length ?? 0);
    const lists: OutcomeSpec[][] = isTermin
      ? ('hook' in e.outcomes ? [] : [e.outcomes])
      : e.outcomes ? [e.outcomes] : e.options.map((o) => o.outcomes);
    if (isTermin && 'hook' in e.outcomes && !HOOKS[e.outcomes.hook]) at(`Sonderfunktion „${e.outcomes.hook}“ fehlt in hooks.ts`);
    if (!isTermin) {
      if (!e.outcomes && !e.options.some((o) => o.id === e.fallback)) at(`Standardantwort „${e.fallback}“ ist keine der Antworten`);
      if (new Set(e.options.map((o) => o.id)).size !== e.options.length) at('Antwort-IDs doppelt');
      if (!(e.weight > 0)) at('Häufigkeit (weight) muss > 0 sein');
    }
    const allTexts = isTermin ? [] : [e.title, ...texts(e.text)];
    for (const list of lists) {
      if (!list.length) at('Antwort ohne Ergebnis');
      else if (list[list.length - 1].if) at('letztes Ergebnis braucht kein „if“ (sonst gibt es Fälle ohne Ergebnis)');
      for (const o of list) {
        allTexts.push(...texts(o.text));
        const hasSubject = subjects > 0 || !!o.subject;
        for (const ef of o.effects) {
          if ('target' in ef && (ef.target === 'subject' || ef.target === 'others') && !hasSubject) at(`Wirkung auf „${ef.target}“ ohne betroffenen Spieler`);
          if ('target' in ef && ef.target === 'subject2' && subjects < 2) at('Wirkung auf „subject2“ ohne zweiten Spieler');
          if (ef.kind === 'pairChemistry' && subjects < 2) at('pairChemistry braucht zwei betroffene Spieler');
        }
        if (T(o.text).includes('{subject}') && !hasSubject) at(`Text nutzt {subject} ohne betroffenen Spieler: „${T(o.text).slice(0, 40)}…“`);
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

/** Prüfung der Spieltagsaktionen, Trainingslager-Ereignisse und Exit-Gespräche */
function moreProblems(): string[] {
  const out: string[] = [];
  const unknown = (where: string, t: string, allowed: string[]) => { for (const m of t.match(/\{[^}]*\}/g) ?? []) if (!allowed.includes(m)) out.push(`${where}: unbekannter Platzhalter ${m}`); };
  const lastIf = (where: string, list: { if?: unknown }[]) => { if (!list.length) out.push(`${where}: kein Ergebnis`); else if (list[list.length - 1].if) out.push(`${where}: letztes Ergebnis braucht kein „if“`); };
  const ids = (where: string, xs: { id: string }[]) => { if (new Set(xs.map((x) => x.id)).size !== xs.length) out.push(`${where}: IDs doppelt`); };
  ids('Spieltagsaktionen', AKTIONEN_SPEC); ids('Trainingslager', CAMP_SPEC); ids('Gespräche', GESPRAECHE_SPEC);
  for (const a of AKTIONEN_SPEC) {
    if (a.image && !existsSync(new URL(`../../apps/web/public/images/stadium/${a.image}.webp`, import.meta.url))) out.push(`${a.id}: Bild fehlt: apps/web/public/images/stadium/${a.image}.webp`);
    if (a.image && !FILES.includes(`stadium/${a.image}`)) out.push(`${a.id}: Bild nicht in FILES (apps/web/src/images.ts): stadium/${a.image}`);
    if ('hook' in a.after) { if (!ACTION_HOOKS[a.after.hook]) out.push(`${a.id}: Sonderfunktion „${a.after.hook}“ fehlt in hooks.ts`); continue; }
    lastIf(a.id, a.after);
    for (const o of a.after) {
      unknown(a.id, T(o.text), ACTION_PLACEHOLDERS);
      if (T(o.text).includes('{spende}') && !o.effects.some((e) => e.ticketShare !== undefined)) out.push(`${a.id}: {spende} braucht eine Wirkung mit ticketShare`);
      for (const e of o.effects) if ('target' in e && e.target !== 'team') out.push(`${a.id}: Spieltagsaktionen wirken nur aufs Team`);
    }
  }
  for (const c of CAMP_SPEC) {
    if (!c.answers.some((x) => x.id === c.fallback)) out.push(`${c.id}: Standardantwort „${c.fallback}“ fehlt`);
    const n = c.subjects?.length ?? 0;
    for (const t of texts(c.text)) unknown(c.id, t, CAMP_PLACEHOLDERS);
    for (const a of c.answers) {
      lastIf(`${c.id}/${a.id}`, a.outcomes);
      for (const o of a.outcomes) {
        unknown(`${c.id}/${a.id}`, T(o.text), CAMP_PLACEHOLDERS);
        for (const e of o.effects) {
          if ('target' in e && (e.target === 'subject' || e.target === 'others') && n < 1) out.push(`${c.id}/${a.id}: Wirkung auf „${e.target}“ ohne betroffenen Spieler`);
          if (('target' in e && e.target === 'subject2') || e.kind === 'pairChemistry') if (n < 2) out.push(`${c.id}/${a.id}: braucht zwei betroffene Spieler`);
        }
      }
    }
  }
  for (const t of GESPRAECHE_SPEC) {
    if (!t.answers.some((x) => x.id === t.fallback)) out.push(`${t.id}: Standardantwort „${t.fallback}“ fehlt`);
    if (t.answers.find((x) => x.id === t.fallback)?.hiddenIf) out.push(`${t.id}: Standardantwort darf nicht ausblendbar sein`);
    ids(`Gespräch ${t.id}`, t.answers);
    for (const s of typeof t.say === 'string' ? [t.say] : t.say.map((v) => v.text)) unknown(t.id, s, TALK_PLACEHOLDERS);
    if (typeof t.say !== 'string' && t.say[t.say.length - 1].if) out.push(`${t.id}: letzte Variante von „say“ braucht kein „if“`);
    for (const a of t.answers) { lastIf(`${t.id}/${a.id}`, a.outcomes); for (const o of a.outcomes) unknown(`${t.id}/${a.id}`, o.text, TALK_PLACEHOLDERS); }
  }
  return out;
}

describe('Event-Katalog', () => {
  it('Spieltagsaktionen, Trainingslager und Exit-Gespräche sind vollständig und stimmig', () => {
    expect(moreProblems()).toEqual([]);
  });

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
