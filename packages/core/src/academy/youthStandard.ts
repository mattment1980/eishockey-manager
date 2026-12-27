/**
 * K-18 1k Mindeststandard der Akademie (Lizenzauflage Liga 1 und 2) und Lizenzschwelle für das Auffüllen (1i).
 * Feste Ausstattung je Liga (`YOUNG.STANDARD_TABLE`) statt Quote am Umsatz: kein Gleichschritt an einer Kante, keine Schwankung
 * mit dem Umsatz. Unter dem Standard: kein Jahrgang, kein Auffüllen der Pflichtplätze, Strafe je Liga (`YOUNG.STANDARD_PENALTY`, Stufe 2: 300 T€ / 100 T€).
 * Aufsteiger haben `YOUNG.STANDARD_GRACE` Saisons Frist – so lange gilt die Schwelle der alten Liga (Muster Hallenlizenz).
 * Liga 3: Schwelle ist der Mindestbetrag der Jugendarbeit (`youthBelowMinimum`).
 */
import type { Club, Player, World } from '@ehm/schema';
import { HousingSchema } from '@ehm/schema';
import { YOUTH_FILL } from '../config/k22.ts';
import { YOUNG } from '../config/young.ts';
import { helpersNeeded, youthCoaches, youthBelowMinimum, HOUSING_LABEL, CENTER_LABEL, youthPlayers } from './academy.ts';
import { ACADEMY } from '../config/youth.ts';
import { leagueOfClub, nextLeagueOf } from '../base/index.ts';
import { isHuman } from '../base/index.ts';
import { ageOn, overall } from '../base/index.ts';

const HOUSING = HousingSchema.options;

export interface StandardItem { key: 'helpers' | 'coaches' | 'center' | 'housing'; label: string; ok: boolean; have: string; need: string }

/** Ligaebene, deren Mindeststandard für den Verein gilt (Frist: die der alten Liga); null = keiner (Liga 3) */
export function standardLevelOf(world: World, club: Club, season = world.season): number | null {
  let level: number;
  if (season > world.season) {
    // Blick auf die nächste Saison (Jahrgang im Sommer vor dem Saisonwechsel): Liga nach Auf-/Abstieg; Aufsteiger in der Frist
    const cur = leagueOfClub(world, club.id).level, next = nextLeagueOf(world, club.id).level;
    level = next < cur && YOUNG.STANDARD_GRACE > 0 ? cur : next;
  } else {
    const g = club.academy.standardGrace;
    level = g && season <= g.until ? g.level : leagueOfClub(world, club.id).level;
  }
  return YOUNG.STANDARD_TABLE[level] ? level : null;
}

/** Frist läuft noch? (Aufsteiger) */
export const standardGraceRunning = (club: Club, season: number) => !!club.academy.standardGrace && season <= club.academy.standardGrace.until;

/** Die Auflagen einer Ligaebene mit Erfüllt/Fehlt (für Prüfung und Anzeige) */
export function standardItems(world: World, club: Club, level: number): StandardItem[] {
  const t = YOUNG.STANDARD_TABLE[level];
  if (!t) return [];
  const ac = club.academy;
  const need = Math.ceil(helpersNeeded(club) * t.helpers);
  const out: StandardItem[] = [{ key: 'helpers', label: 'Übungsleiter nach Bedarf', ok: ac.helpers >= need, have: String(ac.helpers), need: String(need) }];
  // Nachwuchstrainer führen nur Manager-Vereine einzeln; die KI hat einen gedachten Trainer (academy.ts `virtualStaff`)
  if (isHuman(club) && t.coaches > 0) {
    const n = youthCoaches(world, club.id).filter(Boolean).length;
    out.push({ key: 'coaches', label: t.coaches >= 2 ? 'Nachwuchstrainer für U20 und U17' : 'Nachwuchstrainer', ok: n >= t.coaches, have: String(n), need: String(t.coaches) });
  }
  if (t.center > 0) out.push({ key: 'center', label: CENTER_LABEL[t.center], ok: ac.center >= t.center, have: CENTER_LABEL[ac.center], need: CENTER_LABEL[t.center] });
  if (t.housing !== 'none') out.push({ key: 'housing', label: HOUSING_LABEL[t.housing], ok: HOUSING.indexOf(ac.housing) >= HOUSING.indexOf(t.housing), have: HOUSING_LABEL[ac.housing], need: HOUSING_LABEL[t.housing] });
  return out;
}

/** Erfüllt der Verein den Mindeststandard, der für ihn gilt? (ohne Standard: ja) */
export function meetsStandard(world: World, club: Club, season = world.season): boolean {
  const level = standardLevelOf(world, club, season);
  return level === null || standardItems(world, club, level).every((x) => x.ok);
}

/**
 * Unter der Lizenzschwelle (1i)? Dann kein Auffüllen der Pflichtplätze, Hochgezogene zählen nicht für die Pflicht, kein Jahrgang.
 * Liga 1/2: Mindeststandard; sonst (Liga 3, Frist aus Liga 3): Mindestbetrag der Jugendarbeit.
 */
export function belowYouthLicence(world: World, club: Club, season = world.season): boolean {
  const level = standardLevelOf(world, club, season);
  if (level === null) return youthBelowMinimum(club, season);
  return !standardItems(world, club, level).every((x) => x.ok);
}

/** Strafe der Saison für einen Verein unter dem Mindeststandard (€; vorerst 0 – Höhe legt Matthias nach Stufe 1 fest) */
export const standardPenalty = (world: World, club: Club, season = world.season): number => {
  // Akademie noch nicht angelegt (erste Finanzplanung im Weltgenerator, vor den Startakademien – die den Standard erfüllen, 6b): keine Strafe
  if (club.academy.intake === null) return 0;
  const lv = standardLevelOf(world, club, season);
  return lv !== null && !meetsStandard(world, club, season) ? YOUNG.STANDARD_PENALTY[lv] ?? 0 : 0;
};

/** Stärke der U20 der eigenen Akademie (intern): KI aus den Indizes (`academy.strength.u20`), Manager Mittel der 15 besten Feldspieler der echten U20, Torhüter der beste */
function u20Strength(world: World, club: Club): { skater: number; goalie: number } {
  const s = club.academy.strength.u20;
  let skater = s ? (s.off + s.def) / 2 : ACADEMY.AI_TEAM.u20, goalie = s ? s.g : ACADEMY.AI_TEAM.u20;
  if (isHuman(club)) {
    const u20 = youthPlayers(world, club.id, 'u20');
    const sk = u20.filter((p) => p.position !== 'G').map(overall).sort((a, b) => b - a).slice(0, 15);
    const g = u20.filter((p) => p.position === 'G').map(overall).sort((a, b) => b - a)[0];
    if (sk.length) skater = sk.reduce((t, x) => t + x, 0) / sk.length;
    if (g) goalie = g;
  }
  return { skater, goalie };
}

/** Stärke der Nachwuchs-Platzhalter eines Vereins (1i/N2, intern wie Spielerstärke): U20 der eigenen Akademie minus `YOUNG.FILL_GAP` */
export function fillStrength(world: World, club: Club): { skater: number; goalie: number } {
  const u = u20Strength(world, club);
  return { skater: u.skater - YOUNG.FILL_GAP, goalie: u.goalie - YOUNG.FILL_GAP };
}

/**
 * Stärke (intern) des nächsten Jugendspielers, der eine Lücke im Kader füllt (A-99): die U20 der eigenen Akademie, je Rang schwächer. Eigene junge Spieler
 * mit Fördervertrag im Kader `squad` belegen die ersten Ränge.
 */
export function youthFillStrength(world: World, club: Club, goalie: boolean, squad: Player[], date: string): number {
  const rank = squad.filter((p) => p.contract?.youth !== undefined && (p.position === 'G') === goalie && ageOn(p.birthDate, date) <= YOUTH_FILL.MAX_AGE).length;
  const u = u20Strength(world, club), curve = YOUTH_FILL.CURVE;
  return goalie ? u.goalie - 10 * YOUTH_FILL.GOALIE_STEP * rank : u.skater + 10 * curve[Math.min(rank, curve.length - 1)];
}
