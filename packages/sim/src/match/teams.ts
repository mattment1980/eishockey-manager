/**
 * Spiel-Labor (Simulationsumgebung, Lieferung 3): Mannschaften für die Engine ohne Saisonbetrieb.
 * Die Kader kommen aus einer erzeugten Welt (kein zweiter Kader-Generator) – daraus wird je Verein einmal der `TeamInput`
 * gebaut, so wie ihn der Spieltag bauen würde: am Saisonstart (volle Fitness, keine Verletzten) oder nach `day` gespielten
 * Spieltagen (Müdigkeit, Verletzte und Ersatzleute, Form, Moral, Zu- und Abgänge wie mitten in der Saison).
 */
import { Rng, compOf, dayStrength, withFitness, homeGameForecast, levelOfClub, matchInputFor, playDays, teamStrength, toDisplay1, CONFIG, type TeamInput } from '@ehm/core';
import { generateWorld } from '@ehm/data';
import type { LeagueFormat, Matchplan, Player, Tactics, TraitId, World } from '@ehm/schema';

export interface LabTeam {
  clubId: string; name: string; leagueId: string;
  /** Stärke der Aufstellung in Anzeigepunkten (wie in der Auswertung der Saisons) */
  strength: number;
  /** Heimvorteil aus Zuschauern und Stimmung am ersten Heimspiel */
  homeEdge: number;
  input: TeamInput;
}
/**
 * Tagesstärke der Aufstellung in Anzeigepunkten (P-22 Schritt 9): jeder Spieler mit seinem Zustand vor dem Spiel, aus derselben
 * Quelle wie Engine und Anzeige (`dayStrength`). Grundlage des gewürfelten Spiels und der Eichung. NaN, wenn ein Aufgestellter fehlt.
 */
export function dayStrengthOf(t: TeamInput): number {
  const byId = new Map<string, Player>(t.players.map((p) => [p.id, p]));
  const plan = t.plan;
  if (![...plan.forwardLines.flat(), ...plan.defensePairs.flat(), plan.goalies[0]].every((id) => byId.has(id))) return NaN;
  return toDisplay1(dayStrength(plan, byId));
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

/** Zustand einer Spielergruppe (0–100); fehlende Werte bleiben, wie sie sind */
export interface CondMods { fitness?: number; form?: number; morale?: number }

/** Änderungen an einer Mannschaft: im Spiegel-Szenario an Mannschaft A (`$team`) bzw. B (`$teamB`), im Liga-Szenario an allen Mannschaften */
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
  /** Faktor auf die Attribute der Stürmer (C, LW, RW) bzw. Verteidiger (LD, RD) – zusätzlich zu `skaters` (A-45b) */
  forwards?: number;
  defense?: number;
  /** Faktor auf die Feldspieler der 3./4. Sturmreihe und des 3. Verteidigerpaars (Kadertiefe) */
  depth?: number;
  /** Chemie aller Sturmreihen und Verteidigerpaare setzen (0–100) */
  chemistry?: number;
  /** Taktik-Eingespieltheit setzen (0–100, alle Schlüssel des Teams) */
  familiarity?: number;
  /** P-22: Zustand nur der ersten Sturmreihe und des ersten Verteidigerpaars (z. B. „unzufriedener Star“), nach den Werten für alle */
  firstLine?: CondMods;
  /** P-22: Zustand nur des Torhüters, der beginnt (z. B. „Torhüter in Form“), nach den Werten für alle */
  goalieState?: CondMods;
  /** P-22: Eiszeitanteile der vier Sturmreihen (`f`, 4 Werte) bzw. drei Verteidigerpaare (`d`, 3 Werte), z. B. kopflastig gegen vier Reihen */
  shares?: { f?: number[]; d?: number[] };
  /**
   * T-14 Schicht 3 (A30): Charakterzug voll ausgeprägt (Stärke 100) für die ersten `n` Feldspieler der Aufstellung
   * (erste Sturmreihe, dann erstes Verteidigerpaar, dann die nächsten Reihen) – Wirkung eines Zugs im Spiegel messen
   */
  traits?: { id: TraitId; n: number }[];
}

/**
 * P-22: Zustand normal verteilt ziehen (Testprotokoll Z9a): Moral, Form und Fitness je Spieler, Chemie je Sturmreihe und
 * Verteidigerpaar, je [Mittelwert, Streuung]. Für alle Mannschaften gleich und unabhängig von der Stärke; gezogen je Spiel und
 * Mannschaft mit festem Startwert (`seed`), also reproduzierbar. Werte außerhalb 0–100 werden auf den Wertebereich gesetzt.
 */
export interface Spread { morale?: [number, number]; form?: [number, number]; fitness?: [number, number]; chemistry?: [number, number]; seed?: number }

/** Zustand einer Mannschaft für ein Spiel normal verteilt ziehen (Startwert aus `seed` und `key`, z. B. Spiel und Seite) */
export function drawState(t: TeamInput, s: Spread | undefined, key: string): TeamInput {
  if (!s) return t;
  const rng = new Rng(`spread:${s.seed ?? 1}:${key}`);
  const draw = (ms?: [number, number]) => (ms ? Math.max(0, Math.min(100, rng.normal(ms[0], ms[1]))) : undefined);
  const players = t.players.map((p) => {
    const c = { ...p.condition };
    const m = draw(s.morale), f = draw(s.form), fit = draw(s.fitness);
    if (m !== undefined) c.morale = m;
    if (f !== undefined) c.form = f;
    return { ...p, condition: fit !== undefined ? withFitness(c, fit) : c };
  });
  const chemistry = s.chemistry
    ? { lines: t.plan.forwardLines.map(() => draw(s.chemistry)!), pairs: t.plan.defensePairs.map(() => draw(s.chemistry)!) }
    : t.chemistry;
  return { ...t, players, chemistry };
}

export function modTeam(t: TeamInput, mods: TeamMods | undefined): TeamInput {
  if (!mods || !Object.keys(mods).length) return t;
  const scale = <T extends Record<string, number>>(o: T, f: number): T => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v * f])) as T;
  const deep = new Set([...t.plan.forwardLines.slice(2).flat(), ...t.plan.defensePairs.slice(2).flat()]);
  const fwd = new Set(['C', 'LW', 'RW']), def = new Set(['LD', 'RD']);
  const skaterFactor = (p: Player) => (mods.skaters ?? 1) * (fwd.has(p.position) ? mods.forwards ?? 1 : 1) * (def.has(p.position) ? mods.defense ?? 1 : 1) * (deep.has(p.id) ? mods.depth ?? 1 : 1);
  const anySkater = mods.skaters !== undefined || mods.forwards !== undefined || mods.defense !== undefined || mods.depth !== undefined;
  const first = new Set([...(t.plan.forwardLines[0] ?? []), ...(t.plan.defensePairs[0] ?? [])]);
  const g1 = t.plan.goalies[mods.backupGoalie && t.plan.goalies.length > 1 ? 1 : 0];
  // Fitness = der Wert, den die Engine liest (über `withFitness`, mit P-25 aus Kondition und Frische)
  const cond = (p: Player) => {
    const m: CondMods = {
      ...(mods.fitness !== undefined ? { fitness: mods.fitness } : {}), ...(mods.form !== undefined ? { form: mods.form } : {}), ...(mods.morale !== undefined ? { morale: mods.morale } : {}),
      ...(first.has(p.id) ? mods.firstLine : {}), ...(p.id === g1 ? mods.goalieState : {}),
    };
    const c = { ...p.condition, ...(m.form !== undefined ? { form: m.form } : {}), ...(m.morale !== undefined ? { morale: m.morale } : {}) };
    return m.fitness !== undefined ? withFitness(c, m.fitness) : c;
  };
  // Reihenfolge für `traits`: erste Sturmreihe, erstes Verteidigerpaar, dann die übrigen
  const order: string[] = [];
  for (let i = 0; i < Math.max(t.plan.forwardLines.length, t.plan.defensePairs.length); i++) order.push(...(t.plan.forwardLines[i] ?? []), ...(t.plan.defensePairs[i] ?? []));
  const withTraits = new Map<string, TraitId[]>();
  for (const x of mods.traits ?? []) order.slice(0, x.n).forEach((id) => withTraits.set(id, [...(withTraits.get(id) ?? []), x.id]));
  const traitsOf = (p: Player) => {
    const add = withTraits.get(p.id);
    return add ? [...p.traits.filter((x) => !add.includes(x.id)), ...add.map((id) => ({ id, strength: 100 }))] : p.traits;
  };
  if (mods.shares?.f && mods.shares.f.length !== t.plan.forwardShares.length) throw new Error(`shares.f braucht ${t.plan.forwardShares.length} Werte`);
  if (mods.shares?.d && mods.shares.d.length !== t.plan.defenseShares.length) throw new Error(`shares.d braucht ${t.plan.defenseShares.length} Werte`);
  return {
    ...t,
    chemistry: mods.chemistry !== undefined ? { lines: t.plan.forwardLines.map(() => mods.chemistry!), pairs: t.plan.defensePairs.map(() => mods.chemistry!) } : t.chemistry,
    familiarity: mods.familiarity !== undefined && t.familiarity ? Object.fromEntries(Object.keys(t.familiarity).map((k) => [k, mods.familiarity!])) : t.familiarity,
    plan: {
      ...t.plan,
      tactics: mods.tactics ? { ...t.plan.tactics, ...mods.tactics } : t.plan.tactics,
      goalies: mods.backupGoalie && t.plan.goalies.length > 1 ? [t.plan.goalies[1], t.plan.goalies[0], ...t.plan.goalies.slice(2)] : t.plan.goalies,
      ...(mods.shares?.f ? { forwardShares: [...mods.shares.f] } : {}),
      ...(mods.shares?.d ? { defenseShares: [...mods.shares.d] } : {}),
    } as Matchplan,
    players: t.players.map((p) => ({
      ...p,
      condition: cond(p),
      skater: anySkater && skaterFactor(p) !== 1 ? scale(p.skater, skaterFactor(p)) : p.skater,
      goalie: mods.goalies && p.goalie ? scale(p.goalie, mods.goalies) : p.goalie,
      traits: traitsOf(p),
    })),
  };
}

/**
 * Neutraler Zustand (P-27 V10, Labor-Option `--neutral`): Fitness, Form und Moral aller Spieler auf dem Bezugswert „normal“ (`STATE.REF_*`,
 * dort wirken sie mit 1,0), Chemie aller Reihen und Paare auf `K08.CHEM_REF` (kein Zuschlag), Eingespieltheit auf den Wert der Engine ohne
 * Angabe (`K08.FAM_DEFAULT`; einen Punkt ohne jede Wirkung gibt es dort nicht: Fehlbesetzung bezieht sich auf 50, Mismatch erst über 75).
 * Der Tank im Spiel und die Spielmoral bleiben – sie gehören zur Engine und starten am Neutralpunkt.
 */
export const neutralMods = (): TeamMods => ({
  fitness: CONFIG.STATE.REF_FITNESS.normal, form: CONFIG.STATE.REF_FORM.normal, morale: CONFIG.STATE.REF_MORALE.normal, chemistry: CONFIG.K08.CHEM_REF, familiarity: CONFIG.K08.FAM_DEFAULT,
});
export const neutralLeague = (lg: LabLeague): LabLeague => {
  const m = neutralMods();
  return { ...lg, teams: lg.teams.map((t) => ({ ...t, input: modTeam(t.input, m) })) };
};
