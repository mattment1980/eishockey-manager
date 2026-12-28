/** Magazin „Eiszeit“ (L-02): statischer Katalog-Test der Bausteine und Prüfung der Ausgaben einer gespielten Saison */
import { describe, it, expect } from 'vitest';
import { MAGAZINE_BLOCKS, MAGAZINE_PARTS, COND_FIELDS, placeholders, magazineOf, humanComp } from '@ehm/core';
import type { MagazineIssue } from '@ehm/schema';
import { humanSeason } from '../fixtures.ts';

const COMMON = ['liga', 'monat', 'saison'];
/** Platzhalter, die ein Teil der Ausgabe belegen kann */
const ALLOWED: Record<string, string[]> = {
  leitartikel: ['team', 'teamVoll', 'platz', 'punkte', 'spiele', 'siege', 'niederlagen', 'vorgaenger', 'abstand', 'zweiter', 'dritter', 'serie', 'vorplatz', 'verloren',
    'erwartet', 'trainer', 'trainerNach', 'spieler', 'spielerNach', 'fq', 'gsax', 'zunull', 'einsaetze', 'scorer', 'tore', 'vorlagen', 'gegner', 'ergebnis', 'zusatz',
    'zuschauer', 'vorletzter', 'punkteMonat', 'tordiff', 'serienstand'],
  kolumne: ['team', 'teamVoll', 'platz', 'punkte', 'spiele4', 'siege4', 'niederlagen4', 'star', 'starNach', 'starNote', 'flop', 'flopNach', 'flopNote', 'gegner', 'gegner2', 'autor', 'quote'],
  teamDesMonats: ['spieler', 'spielerNach', 'team', 'tore', 'vorlagen', 'scorer', 'note', 'einsaetze', 'pm', 'fq', 'gsax', 'zunull'],
  powerRanking: ['team', 'teamVoll', 'platz', 'rang', 'vorrang', 'schritte', 'siege', 'niederlagen', 'spiele', 'tordiff', 'tore', 'gegentore', 'serie', 'spieler', 'spielerNach', 'scorer', 'torwart', 'fq'],
  interview: ['name', 'nachname', 'rolle', 'team', 'platz', 'punkte', 'serie', 'gegner', 'mein', 'note', 'tore', 'vorlagen', 'scorer', 'verletzter'],
};

describe('Magazin-Katalog', () => {
  it('etwa 900 Bausteine, Kennungen eindeutig', () => {
    expect(MAGAZINE_BLOCKS.length).toBeGreaterThanOrEqual(880);
    const ids = MAGAZINE_BLOCKS.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    const n = Object.fromEntries(Object.entries(MAGAZINE_PARTS).map(([k, v]) => [k, v.length]));
    expect(n.leitartikel).toBeGreaterThanOrEqual(280);
    expect(n.kolumne).toBeGreaterThanOrEqual(180);
    expect(n.teamDesMonats).toBeGreaterThanOrEqual(55);
    expect(n.powerRanking).toBeGreaterThanOrEqual(140);
    expect(n.interview).toBeGreaterThanOrEqual(190);
  });
  it('nur bekannte Platzhalter und Bedingungen, keine verdeckten Werte', () => {
    const bad: string[] = [];
    for (const [part, blocks] of Object.entries(MAGAZINE_PARTS)) {
      for (const b of blocks) {
        for (const p of placeholders(b.text)) if (![...COMMON, ...ALLOWED[part]].includes(p)) bad.push(`${b.id}: {${p}}`);
        for (const k of Object.keys(b.if ?? {})) if (!(COND_FIELDS as readonly string[]).includes(k)) bad.push(`${b.id}: Bedingung ${k}`);
        if (/potenzial|schmerzgrenze|talent/i.test(b.text)) bad.push(`${b.id}: verdeckter Wert`);
        if (!b.text.trim() || /\s{2,}/.test(b.text)) bad.push(`${b.id}: leer/Leerzeichen`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('jeder Platz der Kolumne hat für jeden Ton Bausteine', () => {
    for (const t of [1, 2, 3, 4, 5]) for (const s of ['col.title', 'col.open', 'col.star', 'col.close']) {
      expect(MAGAZINE_BLOCKS.some((b) => b.slot === `${s}.t${t}`), `${s}.t${t}`).toBe(true);
    }
  });
});

describe('Ausgaben einer Saison', () => {
  const w = humanSeason();
  const club = w.clubs.find((c) => c.controller.type === 'human')!;
  const issues: MagazineIssue[] = magazineOf(club).issues;
  const ids = new Set([...w.players.map((p) => p.id), ...w.clubs.map((c) => c.id), ...w.staff.map((s) => s.id)]);
  const texts = (i: MagazineIssue) => [i.headline, i.sub, i.lead.title, ...i.lead.paras, i.column.title, ...i.column.paras, ...i.team.map((x) => x.text), ...i.ranking.map((r) => r.text), ...(i.interview ? i.interview.qa.flatMap((x) => [x.q, x.a]) : [])];

  it('monatlich September bis April plus Playoff-/Abschlussausgabe', () => {
    expect(issues.length).toBeGreaterThanOrEqual(8);
    expect(issues.filter((i) => i.kind !== 'month').length).toBe(1);
    expect(issues.at(-1)!.kind).not.toBe('month');
    expect(issues.map((i) => i.no)).toEqual(issues.map((_, k) => k + 1));
    const months = issues.filter((i) => i.kind === 'month').map((i) => Number(i.month.slice(5)));
    for (const m of months) expect([9, 10, 11, 12, 1, 2, 3, 4]).toContain(m);
  });
  it('alle Teile vorhanden, Titel mit Liga', () => {
    const comp = humanComp(w)!;
    for (const i of issues) {
      expect(i.league).toBe(w.leagues.find((l) => l.id === comp.leagueId)!.name);
      expect(i.headline.length).toBeGreaterThan(3);
      expect(i.lead.paras.length).toBeGreaterThanOrEqual(2);
      expect(i.column.paras.length).toBeGreaterThanOrEqual(2);
      expect(i.column.tone).toBeGreaterThanOrEqual(1); expect(i.column.tone).toBeLessThanOrEqual(5);
      expect(i.ranking.length).toBe(w.clubs.filter((c) => c.leagueId === comp.leagueId).length);
      expect(i.interview?.qa.length ?? 0).toBeGreaterThanOrEqual(2);
      if (i.kind === 'month') {
        expect(i.team.filter((x) => x.pos === 'G').length).toBe(1);
        expect(i.team.filter((x) => x.pos === 'D').length).toBe(2);
        expect(i.team.filter((x) => x.pos === 'F').length).toBe(3);
      }
    }
  });
  it('alle genannten Spieler/Vereine existieren, keine offenen Platzhalter', () => {
    for (const i of issues) {
      for (const id of i.ids) expect(ids.has(id), id).toBe(true);
      for (const t of texts(i)) expect(t, t).not.toMatch(/\{\w+\}/);
    }
  });
  it('wenig Wiederholung innerhalb der Saison', () => {
    const count = new Map<string, number>();
    let total = 0;
    for (const i of issues) for (const t of texts(i)) for (const s of t.split(/(?<=[.!?])\s+/)) if (s.length > 25) { total++; count.set(s, (count.get(s) ?? 0) + 1); }
    const rep = [...count.values()].reduce((a, n) => a + n - 1, 0);
    expect(rep / total).toBeLessThan(0.2);
  });
});
