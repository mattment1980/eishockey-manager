import { clubOf, playClubId, squadOf } from '../base/index.ts';
import type { World, Player, Club } from '@ehm/schema';
import { PLAN } from '../config/economy.ts';
import { humanComp, rulesOfLeague } from '../base/index.ts';
import { overall, ageOn, toDisplay } from '../base/index.ts';
import { autoMatchplan, teamStrength } from '../lineup/index.ts';
import { slotsOption } from '../lineup/index.ts';
import { ruleStrength } from '../lineup/index.ts';
import { coachGrid, hash01, leagueDemand } from '../base/index.ts';
import { GOAL_TEXT } from '../board/index.ts';
import { groupOf } from '../base/index.ts';

/**
 * Saisonvorschau: die Sonderausgabe des (fiktiven) Fachmagazins „Eiszeit“ zur neuen Saison.
 * Power-Ranking aller Vereine der Liga mit Kurzkommentar, Favoriten, Geheimtipp, Abstiegskandidaten
 * und der große Kadercheck des eigenen Vereins. Alles aus dem aktuellen Kader berechnet (deterministisch).
 * Zu- und Abgänge: Vergleich mit dem Kader bei Saisonende (Schnappschuss in `offseason.rosters`).
 */

export const MAGAZINE = { name: 'Eiszeit', claim: 'Das Hockey-Magazin' } as const;

export interface PreviewTeam {
  club: Club;
  rank: number;
  /** Mannschaftsstärke (Anzeige 1–20, eine Nachkommastelle) */
  strength: number;
  lastPlace: number | null;
  units: { F: number; D: number; G: number };
  /** Rang der Mannschaftsteile in der Liga (1 = bester) */
  unitRanks: { F: number; D: number; G: number };
  arrivals: Player[];
  departures: Player[];
  star: Player | null;
  comment: string;
}

export interface SeasonPreview {
  season: number;
  issue: number;
  headline: string;
  teams: PreviewTeam[];
  favorites: PreviewTeam[];
  sleeper: PreviewTeam | null;
  danger: PreviewTeam[];
  dangerLabel: string;
  own: OwnCheck | null;
}

export interface OwnCheck {
  team: PreviewTeam;
  goal: string;
  verdict: string;
  strengths: string[];
  weaknesses: string[];
  newcomer: Player | null;
  youngster: Player | null;
  grade: string;
}

const UNIT_NAME = { F: 'Sturm', D: 'Abwehr', G: 'Torhüter' } as const;
const UNIT_ART = { F: 'der Sturm', D: 'die Abwehr', G: 'die Torhüterposition' } as const;
const pick = <T,>(key: string, arr: T[]): T => arr[Math.floor(hash01(key) * arr.length) % arr.length];
const name = (p: Player) => `${p.firstName[0]}. ${p.lastName}`;

function unitValues(roster: Player[]): { F: number; D: number; G: number } {
  const top = (g: 'F' | 'D' | 'G', n: number) => {
    const v = roster.filter((p) => groupOf(p) === g).map(overall).sort((a, b) => b - a).slice(0, n);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
  };
  return { F: top('F', 12), D: top('D', 6), G: top('G', 1) };
}

/** Saisonvorschau der laufenden (neuen) Saison */
export function seasonPreview(world: World, ownClubId?: string): SeasonPreview {
  const leagueId = (ownClubId ? clubOf(world, ownClubId)?.leagueId : undefined) ?? humanComp(world)?.leagueId ?? world.leagues[0].id;
  const league = world.leagues.find((l) => l.id === leagueId);
  const clubs = world.clubs.filter((c) => c.leagueId === leagueId);
  const rules = rulesOfLeague(world, leagueId);
  const last = [...world.archive].reverse().find((a) => a.season === world.season - 1 && a.leagueId === leagueId);
  const lastOrder = last ? (last.finalStandings ?? last.table.map((r) => r.clubId)) : [];
  const snap = world.offseason?.rosters ?? {};
  const byPlayer = new Map(world.players.map((p) => [p.id, p]));

  const raw = clubs.map((club) => {
    const roster = world.players.filter((p) => playClubId(p) === club.id && !p.injury);
    const all = squadOf(world, club.id);
    const units = unitValues(all);
    // Ersatzwert, falls der Kader (noch) keine vollständige Aufstellung hergibt
    let strength = ((units.F * 12 + units.D * 6) / 18) * 0.75 + units.G * 0.25;
    try {
      const plan = autoMatchplan(roster, { countryCode: 'DE', importSlotsGame: rules.importSlotsGame, slots: slotsOption(world, club.id, roster), grid: coachGrid(world, club.id), demand: leagueDemand(world, club.id) });
      const s = rules.young ? ruleStrength(world, club.id, plan, roster) : teamStrength(plan, new Map(roster.map((p) => [p.id, p])));
      if (Number.isFinite(s) && s > 0) strength = s;
    } catch { /* Ersatzwert */ }
    const before = snap[club.id];
    const ids = new Set(all.map((p) => p.id));
    const arrivals = before ? all.filter((p) => !before.includes(p.id) && p.youthClub == null && ageOn(p.birthDate, world.date) > 18).sort((a, b) => overall(b) - overall(a)) : [];
    const departures = before ? before.filter((id) => !ids.has(id)).map((id) => byPlayer.get(id)).filter((p): p is Player => !!p).sort((a, b) => overall(b) - overall(a)) : [];
    const lp = lastOrder.indexOf(club.id);
    return { club, strength, units, arrivals, departures, star: [...all].sort((a, b) => overall(b) - overall(a))[0] ?? null, lastPlace: lp >= 0 ? lp + 1 : null };
  });
  // Ranking: Kaderstärke, bei Gleichstand der Vorjahresplatz
  raw.sort((a, b) => b.strength - a.strength || (a.lastPlace ?? 99) - (b.lastPlace ?? 99));
  const unitRank = (k: 'F' | 'D' | 'G', v: number) => raw.filter((r) => r.units[k] > v).length + 1;
  const n = raw.length;
  const teams: PreviewTeam[] = raw.map((r, i) => {
    const t: PreviewTeam = {
      club: r.club, rank: i + 1, strength: Math.round(r.strength) / 10, lastPlace: r.lastPlace,
      units: r.units, unitRanks: { F: unitRank('F', r.units.F), D: unitRank('D', r.units.D), G: unitRank('G', r.units.G) },
      arrivals: r.arrivals, departures: r.departures, star: r.star, comment: '',
    };
    t.comment = commentFor(t, n, world.season);
    return t;
  });

  const favorites = teams.slice(0, 3);
  // Geheimtipp: im Ranking deutlich besser als im Vorjahr platziert (außerhalb der Favoriten), sonst der beste Aufsteiger im Ranking
  const sleeperPool = teams.filter((t) => t.rank > 3 && t.rank <= Math.ceil(n / 2) + 1);
  const sleeper = [...sleeperPool].sort((a, b) => ((b.lastPlace ?? b.rank) - b.rank) - ((a.lastPlace ?? a.rank) - a.rank) || a.rank - b.rank)[0] ?? null;
  const danger = teams.slice(-2);
  const dangerLabel = league?.format.playdowns ? 'Abstiegskandidaten' : 'Rote Laterne';
  const top = favorites[0];
  const headline = pick(`vorschau:${world.season}:titel`, [
    `Alle jagen ${top.club.name}`,
    `${top.club.shortName} – der Gejagte`,
    `Das Rennen ist eröffnet: Wer stoppt ${top.club.shortName}?`,
  ]);

  let own: OwnCheck | null = null;
  const ot = ownClubId ? teams.find((t) => t.club.id === ownClubId) : undefined;
  if (ot) own = ownCheck(world, ot, n);
  return { season: world.season, issue: world.season - 2000, headline, teams, favorites, sleeper, danger, dangerLabel, own };
}

function commentFor(t: PreviewTeam, n: number, season: number): string {
  const key = `vorschau:${season}:${t.club.id}`;
  const parts: string[] = [];
  const best = (Object.keys(t.unitRanks) as ('F' | 'D' | 'G')[]).sort((a, b) => t.unitRanks[a] - t.unitRanks[b])[0];
  const worst = (Object.keys(t.unitRanks) as ('F' | 'D' | 'G')[]).sort((a, b) => t.unitRanks[b] - t.unitRanks[a])[0];
  if (t.rank === 1) parts.push(pick(key + 'a', ['Auf dem Papier das Maß aller Dinge.', 'Der Topfavorit – alles andere als der Titel wäre eine Enttäuschung.', 'Breiter und besser besetzt als jeder Konkurrent.']));
  else if (t.rank <= 3) parts.push(pick(key + 'a', ['Gehört zum engsten Favoritenkreis.', 'Ein echter Titelanwärter.', 'Hat alles, um ganz oben mitzuspielen.']));
  else if (t.rank > n - 2) parts.push(pick(key + 'a', ['Es droht eine lange, harte Saison.', 'Wird jeden Punkt brauchen.', 'Muss sich vor allem nach unten orientieren.']));
  else parts.push(pick(key + 'a', ['Solides Mittelfeld mit Luft nach oben.', 'Die Playoffs sind das realistische Ziel.', 'Kann an einem guten Abend jeden schlagen.']));
  if (t.lastPlace && t.lastPlace - t.rank >= 3) parts.push(`Im Vorjahr nur ${t.lastPlace}. – der Kader ist spürbar besser geworden.`);
  else if (t.lastPlace && t.rank - t.lastPlace >= 3) parts.push(`Vorjahres-${t.lastPlace}., doch der Kader hat an Qualität verloren.`);
  const arr = t.arrivals[0], dep = t.departures[0];
  if (arr && toDisplay(overall(arr)) >= 12) parts.push(`Mit ${name(arr)} kommt ein echter Unterschiedsspieler.`);
  else if (dep && toDisplay(overall(dep)) >= 12) parts.push(`Der Abgang von ${name(dep)} reißt eine Lücke.`);
  else if (t.unitRanks[best] <= 2) parts.push(`Prunkstück: ${best === 'G' ? 'der Torhüter' : UNIT_ART[best]}${best === 'G' && t.star?.position === 'G' ? ` ${name(t.star)}` : ''}.`);
  else if (t.unitRanks[worst] >= n - 1) parts.push(`Sorgenkind: ${UNIT_ART[worst]}.`);
  else if (t.star) parts.push(`Alles hängt an ${name(t.star)}.`);
  return parts.join(' ');
}

function ownCheck(world: World, t: PreviewTeam, n: number): OwnCheck {
  const goal = t.club.seasonGoal ? GOAL_TEXT[t.club.seasonGoal] : '–';
  const keys = ['F', 'D', 'G'] as const;
  const strengths = keys.filter((k) => t.unitRanks[k] <= Math.ceil(n / 3)).map((k) => `${UNIT_NAME[k]} (Rang ${t.unitRanks[k]} der Liga)`);
  const weaknesses = keys.filter((k) => t.unitRanks[k] > n - Math.ceil(n / 3)).map((k) => `${UNIT_NAME[k]} (Rang ${t.unitRanks[k]} der Liga)`);
  const roster = squadOf(world, t.club.id);
  const youngster = roster.filter((p) => ageOn(p.birthDate, world.date) <= 21 && p.id !== t.arrivals[0]?.id && p.id !== t.star?.id).sort((a, b) => overall(b) - overall(a))[0] ?? null;
  // Platzerwartung des Vorstands grob in Ränge übersetzen
  const expect: Record<string, number> = { ...PLAN.GOAL_RANKS, title: 1, survival: n - 2 };
  const exp = t.club.seasonGoal ? expect[t.club.seasonGoal] : Math.ceil(n / 2);
  const diff = exp - t.rank;
  const verdict = diff >= 3 ? `Das Ziel „${goal}“ wirkt tiefgestapelt – mit diesem Kader ist mehr drin.`
    : diff >= 0 ? `Das Ziel „${goal}“ ist mit diesem Kader realistisch.`
    : diff >= -3 ? `Für „${goal}“ muss vieles zusammenpassen – ambitioniert, aber machbar.`
    : `„${goal}“? Nach unserer Einschätzung ist das mit diesem Kader sehr optimistisch.`;
  const grade = t.rank <= 2 ? 'A' : t.rank <= Math.ceil(n * 0.35) ? 'B' : t.rank <= Math.ceil(n * 0.65) ? 'C' : t.rank <= n - 2 ? 'D' : 'E';
  return {
    team: t, goal, verdict,
    strengths: strengths.length ? strengths : [weaknesses.length ? 'Kein Mannschaftsteil ragt heraus.' : 'Kein herausragender Mannschaftsteil – dafür ausgeglichen.'],
    weaknesses: weaknesses.length ? weaknesses : ['Keine offensichtliche Schwachstelle.'],
    newcomer: t.arrivals[0] ?? null, youngster, grade,
  };
}

/** Schnappschuss der Kader bei Saisonende (für Zu- und Abgänge in der Vorschau) */
export function snapshotRosters(world: World): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const p of world.players) if (p.contract) (out[playClubId(p)!] ??= []).push(p.id);
  return out;
}
