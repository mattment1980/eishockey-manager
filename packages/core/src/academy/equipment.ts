/**
 * Ausstattung der Akademie: Ausbaustufen (`UPGRADES`), Halten bzw. Herstellen des Mindeststandards der Liga
 * (`keepStandard`, `raiseToStandard`, `academyAtStandard`, `trimAcademyToMin`) und die Stärke der KI-Nachwuchsteams (`aiStrength`).
 */
import { ACADEMY as A } from '../config/youth.ts';
import { type Club, HousingSchema, type TeamStrength, type World, type YouthTeam } from '@ehm/schema';
import { Rng, clubOf } from '../base/index.ts';
import { YOUNG } from '../config/young.ts';
import { academyCost, academyIndices, helpersNeeded, mothballAcademy, orderBuild, reopenAcademy, setHousing, teamDevFactor, youthTarget } from './academy.ts';

export const HOUSING = HousingSchema.options;

/** KI-Teamstärke aus den Indizes (kein Kader) */
export function aiStrength(world: World, club: Club, team: YouthTeam, rng: Rng): TeamStrength {
  const i = academyIndices(world, club);
  const base = A.AI_TEAM[team] + (i.talent - 10) * A.AI_TALENT + (teamDevFactor(world, club, team) - 1) * A.AI_DEV + (i.inflow - 10) * 0.25;
  const v = () => base + rng.normal(0, A.AI_SD);
  return { off: v(), def: v(), g: v() };
}

/** Ausstattung, die mit dem bisherigen Jugendbudget bezahlbar ist (Startausstattung, KI-Ausbau) */
export const UPGRADES: ((c: Club) => Club | null)[] = [
  (c) => (c.academy.helpers < helpersNeeded(c) - 2 ? withAc(c, { helpers: helpersNeeded(c) - 2 }) : null),
  (c) => (c.academy.equipment === 'basic' ? withAc(c, { equipment: 'good' }) : null),
  (c) => (c.academy.housing === 'none' ? withAc(c, { housing: 'families' }) : null),
  (c) => (c.academy.helpers < helpersNeeded(c) ? withAc(c, { helpers: helpersNeeded(c) }) : null),
  (c) => (c.academy.center < 1 ? withAc(c, { center: 1 }) : null),
  (c) => (c.academy.equipment === 'good' ? withAc(c, { equipment: 'top' }) : null),
  (c) => (c.academy.housing === 'families' ? withAc(c, { housing: 'smallBoarding' }) : null),
  (c) => (c.academy.rinks < 2 ? withAc(c, { rinks: 2, helpers: c.academy.helpers + A.BASIS_AGE_GROUPS }) : null),
  (c) => (c.academy.center < 2 ? withAc(c, { center: 2 }) : null),
  (c) => (c.academy.rinks < 3 ? withAc(c, { rinks: 3, helpers: c.academy.helpers + A.BASIS_AGE_GROUPS }) : null),
  (c) => (c.academy.center < 3 ? withAc(c, { center: 3 }) : null),
  (c) => (c.academy.housing === 'smallBoarding' ? withAc(c, { housing: 'largeBoarding' }) : null),
];

export const withAc = (c: Club, patch: Partial<Club['academy']>): Club => ({ ...c, academy: { ...c.academy, ...patch } });

/** Nach der endgültigen Stufe: Betrieb abspecken, bis die Kosten wieder ins bisherige Jugendbudget passen (höchstens +10 %) */
export function trimToTarget(club: Club, season: number): Club {
  let c = club;
  const steps: ((x: Club) => Club | null)[] = [
    (x) => (x.academy.equipment === 'top' ? withAc(x, { equipment: 'good' }) : null),
    (x) => (x.academy.housing === 'smallBoarding' || x.academy.housing === 'largeBoarding' ? withAc(x, { housing: 'families' }) : null),
    (x) => (x.academy.center > 0 ? withAc(x, { center: x.academy.center - 1 }) : null),
    (x) => (x.academy.helpers > 2 ? withAc(x, { helpers: x.academy.helpers - 2 }) : null),
    (x) => (x.academy.equipment === 'good' ? withAc(x, { equipment: 'basic' }) : null),
    (x) => (x.academy.housing === 'families' ? withAc(x, { housing: 'none' }) : null),
  ];
  for (const step of steps) {
    while (academyCost(c, season).total > youthTarget(c) * 1.1) { const n = step(c); if (!n) break; c = n; }
  }
  return c;
}

/**
 * Im Nachwuchs sparen, bis `gap` € je Saison erreicht sind (K-22 L54): Ausrüstung eine Stufe runter, dann höchstens eine Baustufe stilllegen –
 * Leistungszentrum, Internat, zuletzt Eisfläche –, nie unter den Mindeststandard der Ligaebene `level`. Stillgelegtes bleibt gebaut.
 */
export function saveOnAcademy(world: World, clubId: string, season: number, gap: number, level: number): Club {
  const start = clubOf(world, clubId)!, before = academyCost(start, season).total, need = YOUNG.STANDARD_TABLE[level];
  const saved = (c: Club) => before - academyCost(c, season).total;
  const eq = start.academy.equipment;
  const c = eq === 'basic' ? start : withAc(start, { equipment: eq === 'top' ? 'good' : 'basic' });
  if (saved(c) >= gap) return c;
  const w: World = { ...world, clubs: world.clubs.map((x) => (x.id === clubId ? c : x)) };
  const ac = c.academy, home = HOUSING.indexOf(ac.housing), free = (kind: string) => !ac.builds.some((b) => b.kind === kind);
  if (ac.center > (need?.center ?? 0) && free('center')) return clubOf(mothballAcademy(w, clubId, 'center').world, clubId)!;
  if (home >= 2 && home - 1 >= (need ? HOUSING.indexOf(need.housing) : 0) && free('housing')) return clubOf(setHousing(w, clubId, HOUSING[home - 1]), clubId)!;
  if (ac.rinks > 1 && free('rink')) return clubOf(mothballAcademy(w, clubId, 'rink').world, clubId)!;
  return c;
}

/**
 * Betrieb an die Liga anpassen (A-149): in einem Sommer so viele Stufen stilllegen wie nötig, bis die Jahreskosten das Kostenziel des Vereins treffen –
 * Reihenfolge und Mindeststandard wie `saveOnAcademy`. Laufende Raten und stillgelegte Stufen kosten weiter.
 */
export function fitAcademy(world: World, clubId: string, season: number, level: number): Club {
  let w = world;
  for (;;) {
    const c = clubOf(w, clubId)!, cost = academyCost(c, season).total, over = cost - youthTarget(c);
    if (over <= 0) return c;
    const next = saveOnAcademy(w, clubId, season, over, level);
    if (academyCost(next, season).total >= cost) return c;
    w = { ...w, clubs: w.clubs.map((x) => (x.id === clubId ? next : x)) };
  }
}

/** K-18 1k: Untergrenze beim Abbau – was vorher den Mindeststandard erfüllte, fällt nicht darunter */
export function keepStandard(before: Club, after: Club, level: number): Club {
  const t = YOUNG.STANDARD_TABLE[level];
  if (!t) return after;
  const need = Math.ceil(helpersNeeded(after) * t.helpers);
  const hNeed = HOUSING.indexOf(t.housing);
  let c = after;
  if (c.academy.helpers < need && before.academy.helpers > c.academy.helpers) c = withAc(c, { helpers: Math.min(before.academy.helpers, need) });
  if (HOUSING.indexOf(c.academy.housing) < hNeed && HOUSING.indexOf(before.academy.housing) >= hNeed) c = withAc(c, { housing: t.housing });
  if (c.academy.center < t.center && before.academy.center > c.academy.center) c = withAc(c, { center: Math.min(before.academy.center, t.center) });
  return c;
}

/**
 * K-18 1k: fehlende Teile des Mindeststandards nachrüsten – Übungsleiter und Gastfamilien sofort, das Leistungszentrum über
 * Wiedereröffnen (stillgelegt) bzw. einen Bauauftrag mit Rate (fertig zum nächsten 1. September; Transfersperre: kein Bau).
 * `instant` (Startwelt): alles steht sofort, Bauten gelten als abbezahlt.
 */
export function raiseToStandard(world: World, club: Club, level: number, instant = false): Club {
  const t = YOUNG.STANDARD_TABLE[level];
  if (!t) return club;
  let c = club;
  const need = Math.ceil(helpersNeeded(c) * t.helpers);
  if (c.academy.helpers < need) c = withAc(c, { helpers: need });
  if (HOUSING.indexOf(c.academy.housing) < HOUSING.indexOf(t.housing) && HOUSING.indexOf(t.housing) <= 1) c = withAc(c, { housing: t.housing });
  if (c.academy.center < t.center) {
    if (instant) c = withAc(c, { center: t.center });
    else if (!c.academy.builds.some((b) => b.kind === 'center')) {
      const w = { ...world, clubs: world.clubs.map((x) => (x.id === c.id ? c : x)) };
      const r = c.academy.dormant?.center ? reopenAcademy(w, c.id, 'center') : orderBuild(w, c.id, 'center', true);
      if (!r.error) c = clubOf(r.world, c.id)!;
    }
  }
  return c;
}

/** K-18 (Simulationsumgebung): Akademie genau auf dem Mindeststandard einer Ligaebene – Minimum plus Auflagen, sofort */
export function academyAtStandard(world: World, club: Club, level: number): Club {
  return raiseToStandard(world, trimAcademyToMin(club), level, true);
}

/** Akademie auf das Nötigste: einfache Ausrüstung, kein Wohnraum, kein Leistungszentrum, keine Übungsleiter (Eisflächen und laufende Raten bleiben) */
export function trimAcademyToMin(club: Club): Club {
  return withAc(club, { equipment: 'basic', housing: 'none', center: 0, helpers: 0 });
}
