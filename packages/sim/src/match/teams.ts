/**
 * Spiel-Labor (Simulationsumgebung, Lieferung 3): Mannschaften für die Engine ohne Saisonbetrieb.
 * Die Kader kommen aus einer erzeugten Welt (kein zweiter Kader-Generator) – daraus wird je Verein einmal der `TeamInput`
 * gebaut, so wie ihn der Spieltag bauen würde: am Saisonstart (volle Fitness, keine Verletzten) oder nach `day` gespielten
 * Spieltagen (Müdigkeit, Verletzte und Ersatzleute, Form, Moral, Zu- und Abgänge wie mitten in der Saison).
 */
import { compOf, familiarityKeys, homeGameForecast, isForwardPos, levelOfClub, matchInputFor, playDays, teamStrength, toDisplay1, type TeamInput } from '@ehm/core';
import { generateWorld } from '@ehm/data';
import type { LeagueFormat, Matchplan, SkaterAttribute, Tactics, World } from '@ehm/schema';

export interface LabTeam {
  clubId: string; name: string; leagueId: string;
  /** Stärke der Aufstellung in Anzeigepunkten (wie in der Auswertung der Saisons) */
  strength: number;
  /** Heimvorteil aus Zuschauern und Stimmung am ersten Heimspiel */
  homeEdge: number;
  input: TeamInput;
}
export interface LabLeague { level: number; worldSeed: number; format: LeagueFormat; teams: LabTeam[] }

/** Mannschaften der Ligaebenen 1–3 aus der Welt `worldSeed`, nach `day` gespielten Spieltagen (0 = Saisonstart) */
export function allLeagueTeams(worldSeed: number, day = 0): LabLeague[] {
  let w = generateWorld(worldSeed);
  if (day > 0) w = playDays(w, day);
  return [1, 2, 3].map((level) => teamsOf(w, worldSeed, level));
}

/** Alle Mannschaften einer Ligaebene aus der Startwelt `worldSeed` */
export function leagueTeams(worldSeed: number, level: number): LabLeague {
  return teamsOf(generateWorld(worldSeed), worldSeed, level);
}

function teamsOf(w: World, worldSeed: number, level: number): LabLeague {
  const byId = new Map(w.players.map((p) => [p.id, p]));
  const teams: LabTeam[] = [];
  let format: LeagueFormat | null = null;
  for (const c of w.clubs) {
    if (!c.matchplan || levelOfClub(w, c.id) !== level) continue;
    const comp = compOf(w, c.id);
    // nächstes Heimspiel (sonst irgendeines): der TeamInput hängt am Verein, nicht am Gegner
    const f = comp?.fixtures.find((x) => x.home === c.id && !x.result) ?? comp?.fixtures.find((x) => x.home === c.id);
    if (!comp || !f) continue;
    const edge = homeGameForecast(w, f, { gameDay: true }).homeEdge;
    const input = matchInputFor(w, f, edge);
    format ??= input.format;
    // Die KI stellt in der Hauptrunde jedes vierte Spiel den Ersatztorhüter auf (`planFor`). Im Labor steht immer die Nummer 1
    // im Tor; die Rotation bildet das Liga-Szenario selbst nach (sonst hinge sie am zufälligen Stand des Spielplans).
    let home = input.home;
    const [g1, g2] = c.matchplan.goalies;
    if (g2 && home.plan.goalies[0] === g2 && home.plan.goalies[1] === g1) home = { ...home, plan: { ...home.plan, goalies: [g1, g2, ...home.plan.goalies.slice(2)] } as Matchplan };
    teams.push({ clubId: c.id, name: c.name, leagueId: c.leagueId, strength: toDisplay1(teamStrength(c.matchplan, byId)), homeEdge: edge, input: home });
  }
  if (!teams.length || !format) throw new Error(`Keine Mannschaften auf Ligaebene ${level} in Welt ${worldSeed}`);
  return { level, worldSeed, format, teams };
}

/**
 * Spiegelbild einer Mannschaft mit eigenen Spieler-Kennungen. Nötig, weil die Engine die Spielerstatistik beider
 * Mannschaften in einer gemeinsamen Tabelle nach Kennung führt – zwei Teams mit denselben Kennungen überschreiben sich.
 */
export function mirrorTeam(t: TeamInput, prefix = 'x:'): TeamInput {
  const m = (id: string) => prefix + id;
  const unit = <U extends { forwards: string[]; defense: string[] }>(u: U): U => ({ ...u, forwards: u.forwards.map(m), defense: u.defense.map(m) });
  return {
    ...t,
    clubId: m(t.clubId),
    plan: {
      ...t.plan,
      forwardLines: t.plan.forwardLines.map((l) => l.map(m)),
      defensePairs: t.plan.defensePairs.map((l) => l.map(m)),
      goalies: t.plan.goalies.map(m),
      powerPlay: t.plan.powerPlay.map(unit),
      penaltyKill: t.plan.penaltyKill.map(unit),
      shootout: t.plan.shootout.map(m),
      matchups: [],
    } as unknown as Matchplan,
    players: t.players.map((p) => ({ ...p, id: m(p.id) })),
    captainId: t.captainId ? m(t.captainId) : undefined,
  };
}

/** Änderungen an einer Mannschaft: im Spiegel-Szenario an Mannschaft A, im Liga-Szenario an allen Mannschaften (Taktik, Situation) */
export interface TeamMods {
  /** Taktik-Einstellungen überschreiben */
  tactics?: Partial<Tactics>;
  /** Fitness aller Spieler (0–100), z. B. 80 für eine müde Mannschaft */
  fitness?: number;
  /** Form bzw. Moral aller Spieler (0–100) */
  form?: number;
  morale?: number;
  /** Faktor auf alle Feldspieler-Attribute, z. B. 1.05 */
  skaters?: number;
  /** Faktor auf alle Torhüter-Attribute */
  goalies?: number;
  /** Ersatztorhüter beginnt (im Saisonbetrieb stellt die KI ihn jedes vierte Spiel auf) */
  backupGoalie?: boolean;
  /** Spielertyp (Block 1b, Matthias 05.12.2026): Faktor je Feldspieler-Attribut, z. B. { skating: 1.12, strength: 0.88 } */
  attrs?: Partial<Record<SkaterAttribute, number>>;
  /** `attrs` nur auf Stürmer bzw. nur auf Verteidiger anwenden (Standard: alle Feldspieler) */
  attrsOn?: 'forwards' | 'defense';
  /** zusätzlich: Faktor je Attribut nur für Verteidiger (z. B. Abwehrtürme neben einem Stürmer-Profil) */
  attrsD?: Partial<Record<SkaterAttribute, number>>;
  /** K-07 Spezialist: ein einzelner Spieler (Reihenplatz) mit Faktor je Attribut, z. B. { pos: 'LW', line: 0, attrs: { skating: 1.2 } } */
  one?: { pos: 'LW' | 'C' | 'RW' | 'LD' | 'RD'; line?: number; attrs: Partial<Record<SkaterAttribute, number>> };
  /** Beherrschung (Eingespieltheit) aller Einstellungen des Plans nach den Änderungen, 0–100 */
  familiarity?: number;
}

/** Spielertyp: einzelne Attribute skalieren (auf 1–200 begrenzt), wahlweise nur Stürmer oder Verteidiger */
function profile<T extends Record<string, number>>(sk: T, pos: string, mods: TeamMods): T {
  if ((!mods.attrs && !mods.attrsD) || pos === 'G') return sk;
  const fwd = isForwardPos(pos as Parameters<typeof isForwardPos>[0]);
  const out: Record<string, number> = { ...sk };
  const apply = (a: Partial<Record<string, number>>) => { for (const [k, f] of Object.entries(a)) if (typeof out[k] === 'number' && typeof f === 'number') out[k] = Math.min(200, Math.max(1, out[k] * f)); };
  if (mods.attrs && !((mods.attrsOn === 'forwards' && !fwd) || (mods.attrsOn === 'defense' && fwd))) apply(mods.attrs);
  if (mods.attrsD && !fwd) apply(mods.attrsD);
  return out as T;
}

export function modTeam(t: TeamInput, mods: TeamMods | undefined): TeamInput {
  if (!mods || !Object.keys(mods).length) return t;
  const out = modTeamCore(t, mods);
  if (mods.familiarity === undefined) return out;
  return { ...out, familiarity: Object.fromEntries(familiarityKeys(out.plan.tactics, out.plan).map((k) => [k, mods.familiarity!])) };
}

function oneId(t: TeamInput, one: NonNullable<TeamMods['one']>): string | undefined {
  const line = one.line ?? 0;
  if (one.pos === 'LD' || one.pos === 'RD') return t.plan.defensePairs[line]?.[one.pos === 'LD' ? 0 : 1];
  return t.plan.forwardLines[line]?.[one.pos === 'LW' ? 0 : one.pos === 'C' ? 1 : 2];
}

function modTeamCore(t: TeamInput, mods: TeamMods): TeamInput {
  const scale = <T extends Record<string, number>>(o: T, f: number): T => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v * f])) as T;
  const star = mods.one ? oneId(t, mods.one) : undefined;
  const boost = <T extends Record<string, number>>(o: T): T => ({ ...o, ...Object.fromEntries(Object.entries(mods.one!.attrs).map(([k, f]) => [k, Math.min(200, (o[k] ?? 0) * (f ?? 1))])) }) as T;
  return {
    ...t,
    plan: {
      ...t.plan,
      tactics: mods.tactics ? { ...t.plan.tactics, ...mods.tactics } : t.plan.tactics,
      goalies: mods.backupGoalie && t.plan.goalies.length > 1 ? [t.plan.goalies[1], t.plan.goalies[0], ...t.plan.goalies.slice(2)] : t.plan.goalies,
    } as Matchplan,
    players: t.players.map((p) => ({
      ...p,
      condition: { ...p.condition, ...(mods.fitness !== undefined ? { fitness: mods.fitness } : {}), ...(mods.form !== undefined ? { form: mods.form } : {}), ...(mods.morale !== undefined ? { morale: mods.morale } : {}) },
      skater: ((sk) => (star === p.id ? boost(sk) : sk))(profile(mods.skaters ? scale(p.skater, mods.skaters) : p.skater, p.position, mods)),
      goalie: mods.goalies && p.goalie ? scale(p.goalie, mods.goalies) : p.goalie,
    })),
  };
}
