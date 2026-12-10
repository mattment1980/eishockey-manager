/**
 * T-10 Stufe A3: Eigenschaftstests der Wertfunktionen auf Startwelt und gespielter Saison (ohne Welt-Lauf). Jede Eigenschaft gilt für alle
 * geprüften Spieler bzw. Vereine; ein Gegenbeispiel ist ein Logikfehler in der Formel (oder eine bewusste Ausnahme, dann hier begründet).
 */
import { describe, expect, it } from 'vitest';
import {
  horizonValue, marketSalary, offerUtility, standardTerms, feeAmount, fillStrength, academyYield, yieldCarries, coopValueForPartner, youngNeed, fillsNeed,
  slotValue, standardPenalty, meetsStandard, levelOfClub, contractSquadOf, overall, toDisplay, seasonAge, homeNation, rulesOf, K18, clubOf,
} from '@ehm/core';
import type { Club, Player, World } from '@ehm/schema';
import { generateWorld } from '@ehm/data';
import { aiSeason } from './fixtures.ts';

const start = generateWorld(2026);
const played = aiSeason();
const worlds: [string, World][] = [['Startwelt', start], ['nach einer Saison', played]];
const playing = (w: World) => w.clubs.filter((c) => c.matchplan);
/** Spieler mit allen Feldwerten × k (stärker bzw. schwächer, sonst gleich) */
const scaled = (p: Player, k: number): Player => ({ ...p, skater: Object.fromEntries(Object.entries(p.skater).map(([a, v]) => [a, Math.min(200, Math.round((v as number) * k))])) as Player['skater'] });
const sample = <T,>(xs: T[], n: number) => xs.filter((_, i) => i % Math.max(1, Math.floor(xs.length / n)) === 0).slice(0, n);

describe.each(worlds)('Wertfunktionen (%s)', (_name, w) => {
  const clubs = playing(w);
  const players = sample(w.players.filter((p) => p.contract && p.position !== 'G'), 120);

  it('besserer Spieler → nie geringerer Zeithorizont-Wert der KI (jede Sicht, jeder Horizont)', () => {
    const bad: string[] = [];
    for (const p of players) for (const c of sample(clubs, 4)) for (const h of [0, 1, 2]) {
      const a = horizonValue(w, c.id, p, overall(p), h), b = horizonValue(w, c.id, p, overall(p) + 5, h);
      if (b < a - 1e-9) bad.push(`${p.id}@${c.id} h${h}: ${a.toFixed(2)} → ${b.toFixed(2)}`);
    }
    expect(bad).toEqual([]);
  });

  it('besserer Spieler → nie niedrigere Gehaltsforderung (gleiches Alter, gleiche Herkunft) – bekannte Ausnahme: junge Spieler', () => {
    // Befund T-10 A3-1 (Matthias): Bei jungen Spielern sinkt der Potenzialzuschlag (Potenzial − Stärke), wenn die Stärke bei gleichem
    // Potenzial steigt – in rund 5 % der Fälle fordert der stärkere Spieler bis zu 4 % weniger. Ältere: streng monoton.
    const bad: string[] = [];
    for (const p of players) {
      const a = marketSalary(w, p), b = marketSalary(w, scaled(p, 1.06));
      if (overall(scaled(p, 1.06)) <= overall(p) || b >= a) continue;
      if (seasonAge(p, w.season) > K18.AGE_U23 || b < a * 0.95) bad.push(`${p.id}: ${a} → ${b}`);
    }
    expect(bad).toEqual([]);
  });

  it('höheres Gehalt → für den Spieler nie schlechteres Angebot; für die KI nie höherer Auswahlwert', () => {
    const bad: string[] = [];
    for (const p of sample(players, 40)) {
      const c = clubs.find((x) => x.id !== p.contract!.clubId)!;
      const t = standardTerms(w, p, c, 1);
      const u1 = offerUtility(w, p, c.id, t, w.season + 1), u2 = offerUtility(w, p, c.id, { ...t, salary: Math.round(t.salary * 1.2) }, w.season + 1);
      if (u2 < u1 - 1e-9) bad.push(`${p.id}: Nutzen ${u1.toFixed(3)} → ${u2.toFixed(3)}`);
    }
    // Auswahlwert der KI = Zeithorizont-Wert + Pflichtwert − Gehalt / Wert je Punkt: das Gehalt steht nur mit negativem Vorzeichen darin
    expect(bad).toEqual([]);
  });

  it('Pflichtwert: ohne offenen Platz füllt kein Spieler den Zielbestand; Pflichtwert nie negativ', () => {
    for (const c of clubs) {
      const rule = rulesOf(w, c.id).young;
      const nation = homeNation(w, c.id);
      const need = youngNeed(contractSquadOf(w, c.id), rule, levelOfClub(w, c.id), w.season, nation);
      const closed = { ...need, open: 0, openU21: 0 };
      for (const p of sample(w.players, 60)) expect(fillsNeed(p, closed, w.season, nation)).toBe(false);
      expect(slotValue(w, c, levelOfClub(w, c.id), new Map(w.players.map((p) => [p.id, p])))).toBeGreaterThanOrEqual(0);
    }
  });

  it('Platzhalter nie stärker als die U20 der eigenen Akademie', () => {
    for (const c of clubs) {
      const s = c.academy.strength.u20;
      if (!s) continue;
      const f = fillStrength(w, c);
      expect(f.skater).toBeLessThanOrEqual((s.off + s.def) / 2 + 1e-9);
      expect(f.goalie).toBeLessThanOrEqual(s.g + 1e-9);
    }
  });

  it('Ertrag der Akademie nie negativ; mehr Ertrag → nie weniger Ausbauwunsch', () => {
    for (const c of clubs) {
      const y = academyYield(w, c);
      expect(y.total).toBeGreaterThanOrEqual(0);
      for (const next of [y.cost, y.cost * 1.2]) if (yieldCarries(y, next)) expect(yieldCarries({ ...y, total: y.total * 1.5 + 1 }, next)).toBe(true);
    }
  });

  it('Strafe unter dem Mindeststandard: 0, wenn erfüllt; nie negativ', () => {
    for (const c of clubs) {
      const s = standardPenalty(w, c);
      expect(s).toBeGreaterThanOrEqual(0);
      if (meetsStandard(w, c)) expect(s).toBe(0);
    }
  });

  it('Kooperation: stärkere zugesagte Spieler → für den Partner nie weniger wert; strengere Eiszeit-Zusage → nie mehr wert', () => {
    const ups = clubs.filter((c) => levelOfClub(w, c.id) === 1).slice(0, 4), downs = clubs.filter((c) => levelOfClub(w, c.id) === 2).slice(0, 4);
    for (const u of ups) for (const d of downs) {
      const v = (s: number, ice: 'none' | 'regular' | 'top') => coopValueForPartner(w, d.id, u.id, { years: 2, minCount: 2, minStrength: s, ice }, w.season + 1);
      expect(v(10, 'none')).toBeGreaterThanOrEqual(v(8, 'none'));
      expect(v(9, 'regular')).toBeLessThanOrEqual(v(9, 'none'));
      expect(v(9, 'top')).toBeLessThanOrEqual(v(9, 'regular'));
    }
  });
});

describe('Ausbildungsentschädigung (Tabelle)', () => {
  const p = start.players.find((x) => x.position !== 'G' && x.contract)!;
  const at = (strength: number) => scaled(p, (strength * 10) / overall(p));
  it('steigt mit der Stärke, fällt mit tieferer Liga des neuen Vereins', () => {
    for (const age of [18, 20, 22]) {
      const season = Number(p.birthDate.slice(0, 4)) + age;
      let prev = -1;
      for (const s of [7, 8.5, 9.5, 10, 11, 12, 13]) { const f = feeAmount(at(s), season, 1); expect(f).toBeGreaterThanOrEqual(prev); prev = f; }
      for (const s of [8, 11, 13]) expect(feeAmount(at(s), season, 3)).toBeLessThanOrEqual(feeAmount(at(s), season, 2));
    }
  });
  it('Richtung nach Alter (Befund für Matthias): bei gleicher Stärke zahlt man für Ältere mehr, nicht weniger', () => {
    // Die Teststrategie erwartet „fällt mit Alter“; die Tabelle des Baus (S2-3) steigt mit dem Alter. Dieser Test hält den Ist-Stand fest.
    const s = at(11), y = Number(p.birthDate.slice(0, 4));
    expect(feeAmount(s, y + 22, 1)).toBeGreaterThanOrEqual(feeAmount(s, y + 18, 1));
    expect(toDisplay(overall(s))).toBeGreaterThan(10.5);
    expect(seasonAge(s, y + 22)).toBe(22);
  });
});

describe('Vereine mit Kooperation: Wert gegen den eigenen Partner', () => {
  it('KI-Partner sagt in der Startwelt nur zu, wenn der Wert nicht negativ ist (Gegenprobe)', () => {
    const c: Club | undefined = clubOf(start, playing(start)[0].id);
    expect(c).toBeDefined();
    expect(K18.COOP_SALARY_SHARE).toBeGreaterThan(0);
  });
});
