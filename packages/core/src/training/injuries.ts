import { equipmentInjury } from '../business/index.ts';
import type { World, Player, Injury, InjuryKind, Matchplan, Fixture, News, NewsTopic, Club, Position } from '@ehm/schema';
import { amplified, roomAmp } from '../base/index.ts';
import { conditioningBase, freshOf } from '../base/index.ts';
import { rulesOf } from '../base/index.ts';
import type { MatchResult } from '../base/index.ts';
import { addDays, daysBetween, hash01, formatDate } from '../base/index.ts';
import { overall, ageOn, coachGrid, leagueDemand } from '../base/index.ts';
import { autoMatchplan, sanitizePlan, slotPick, F_SLOTS, D_SLOTS } from '../lineup/index.ts';
import { hasTrait } from '../team/index.ts';
import { isImport } from '../base/index.ts';
import { checkPlan, type CheckContext, type CheckRules } from '../base/index.ts';
import { coverCheck, slotsOption, youngOption } from '../lineup/index.ts';
import { staffLevel } from '../people/index.ts';
import { groupOf, posGroup } from '../base/index.ts';
import { clamp } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { humanClub } from '../base/index.ts';
import { INJ, INJURY } from '../config/injuries.ts';
import { updateClub, clubOf, playClubId, squadOf } from '../base/index.ts';
import { injuryStatus, isAvailable } from '../base/index.ts';

/**
 * Verletzungen und medizinische Abteilung (Meilenstein 9, Konzept „verletzungen-und-medizin“):
 * - Im Spiel (Risiko nach Eiszeit, Anfälligkeit, Fitness, Alter, Härte des Gegners) und durch Überlastung im Training.
 * - Verletzt = nicht einsetzbar; danach „angeschlagen“: einsetzbar, wenn der Manager es erlaubt – mit Abzug und Rückfallrisiko.
 * - Arzt: genauere Prognose, weniger Rückfälle. Physiotherapeut: kürzere Ausfälle. Athletiktrainer: weniger Verletzungen.
 * - Ausfälle werden automatisch ersetzt (Co-Trainer), der Manager bekommt einen Hinweis.
 * Ziel: im Schnitt 1–2 Verletzte je Team, 4 gleichzeitig ist selten.
 */


export { INJ };


export const injuryLabel = (k: InjuryKind) => INJURY[k].label;

/** Medizinische Abteilung eines Vereins (Werte 1–20, 0 = unbesetzt) */
export function medicalStaff(world: World, clubId: string): { doctor: number; physio: number; athletics: number } {
  return { doctor: staffLevel(world, clubId, 'doctor'), physio: staffLevel(world, clubId, 'physio'), athletics: staffLevel(world, clubId, 'athleticsCoach') };
}

/** Faktoren der medizinischen Abteilung (für Berechnung und Anzeige) */
export function medicalFactors(world: World, clubId: string): { risk: number; duration: number; relapse: number; accuracy: number } {
  const m = medicalStaff(world, clubId);
  // S-02a: Räume verstärken den Nutzen des Staffs gegenüber „unbesetzt“ – Medizin → Physio und Arzt, Kraftraum → Athletiktrainer
  const club = clubOf(world, clubId);
  const med = roomAmp(club, 'medical'), gym = roomAmp(club, 'gym');
  return {
    // Athletiktrainer: 10 = neutral, 20 = −25 %, unbesetzt = +30 %
    // Ausrüstung und Zeugwart (S-02b)
    risk: amplified(INJ.MED.ATHLETICS.NONE, m.athletics ? INJ.MED.ATHLETICS.BASE - m.athletics * INJ.MED.ATHLETICS.PER : INJ.MED.ATHLETICS.NONE, gym) * (club ? equipmentInjury(world, club) : 1),
    // Physiotherapeut: 10 = neutral, 20 = −20 %, unbesetzt = +25 %
    duration: amplified(INJ.MED.PHYSIO.NONE, m.physio ? INJ.MED.PHYSIO.BASE - m.physio * INJ.MED.PHYSIO.PER : INJ.MED.PHYSIO.NONE, med),
    // Arzt: Rückfallrisiko und Genauigkeit der Prognose (halbe Spannweite als Anteil der Ausfallzeit)
    relapse: amplified(INJ.MED.RELAPSE.NONE, m.doctor ? INJ.MED.RELAPSE.BASE - m.doctor * INJ.MED.RELAPSE.PER : INJ.MED.RELAPSE.NONE, med),
    accuracy: Math.max(INJ.MED.ACCURACY.MIN, amplified(INJ.MED.ACCURACY.NONE, m.doctor ? INJ.MED.ACCURACY.BASE - m.doctor * INJ.MED.ACCURACY.PER : INJ.MED.ACCURACY.NONE, med)),
  };
}

/** Anfälligkeit (verstecktes Merkmal, ~90 im Schnitt) als Faktor */
const proneness = (p: Player) => clamp(INJ.PRONE_BASE + p.hidden.injuryProneness / INJ.PRONE_DIV, INJ.PRONE_MIN, INJ.PRONE_MAX);
const ageFactor = (p: Player, date: string) => { const a = ageOn(p.birthDate, date); return a >= INJ.AGE_OLD_FROM ? INJ.AGE_OLD : a >= INJ.AGE_MID_FROM ? INJ.AGE_MID : 1; };
/** Risikofaktor aus dem Zustand eines Spielers: niedrige Frische und Kondition unter dem eigenen Grundniveau (nicht austrainiert) */
export const conditionRisk = (p: Player): number => {
  const f = freshOf(p.condition);
  return (f < INJ.FRESH_LOW_BELOW ? INJ.FRESH_LOW : f < INJ.FRESH_MID_BELOW ? INJ.FRESH_MID : 1) * (p.condition.conditioning < conditioningBase(p) ? INJ.UNTRAINED : 1) * INJ.LOAD_RATE;
};

function pickKind(key: string, cause: 'game' | 'training', goalie: boolean): InjuryKind {
  const kinds = (Object.keys(INJURY) as InjuryKind[]).filter((k) => INJURY[k][cause] > 0 && !(goalie && (k === 'bruch' || k === 'gehirnerschuetterung') && hash01(`${key}:gk`) < INJ.GOALIE_SKIP_HEAD));
  const total = kinds.reduce((s, k) => s + INJURY[k][cause], 0);
  let r = hash01(`${key}:art`) * total;
  for (const k of kinds) { r -= INJURY[k][cause]; if (r <= 0) return k; }
  return kinds[0];
}

/** Neue Verletzung anlegen (Dauer, Prognose, ab wann angeschlagen) */
/** Spieler mit neuer Verletzung: Form sinkt je erwarteter Ausfallwoche (S-15) */
export function withInjury(p: Player, injury: Injury, share = 1): Player {
  const weeks = (injury.est[0] + injury.est[1]) / 2 / 7;
  const hit = clamp(weeks * INJ.FORM_HIT_PER_WEEK, INJ.FORM_HIT_MIN, INJ.FORM_HIT_MAX) * share;
  return { ...p, injury, condition: { ...p.condition, form: Math.round(Math.max(INJ.FORM_FLOOR, p.condition.form - hit) * 10) / 10 } };
}

export function makeInjury(world: World, p: Player, date: string, cause: 'game' | 'training', key: string): Injury {
  const kind = pickKind(key, cause, p.position === 'G');
  const [lo, hi] = INJURY[kind].days;
  const med = medicalFactors(world, playClubId(p) ?? '');
  const days = Math.max(INJ.DAYS_MIN, Math.round((lo + (hi - lo) * Math.pow(hash01(`${key}:dauer`), INJ.DAYS_CURVE)) * med.duration));
  const knockDays = days <= INJ.KNOCK_FULL_UNTIL ? days : Math.round(days * INJ.KNOCK_SHARE);
  const w = med.accuracy, a = hash01(`${key}:prognose`);
  const est: [number, number] = [Math.max(1, Math.round(days * (1 - w * a))), Math.max(2, Math.round(days * (1 + w * (1 - a))))];
  return { kind, date, out: addDays(date, days), knock: addDays(date, knockDays), est, play: false, relapses: 0, cause };
}

/** Restdauer-Prognose als Text, z. B. „noch 1–2 Wochen“ */
export function prognosisText(inj: Injury, date: string): string {
  const passed = daysBetween(inj.date, date);
  const lo = Math.max(0, inj.est[0] - passed), hi = Math.max(1, inj.est[1] - passed);
  if (hi <= 3) return 'noch wenige Tage';
  if (inj.kind === 'schwer' && hi > 80) return 'Saisonaus droht';
  const wk = (d: number) => Math.max(1, Math.round(d / 7));
  if (hi <= 10) return `noch ${Math.max(1, lo)}–${hi} Tage`;
  return wk(lo) === wk(hi) ? `noch ca. ${wk(hi)} ${wk(hi) === 1 ? 'Woche' : 'Wochen'}` : `noch ${wk(lo)}–${wk(hi)} Wochen`;
}

const say = (date: string, text: string, topic: NewsTopic = 'injury') => myNews(date, text, topic);
/** gesammelte Meldungen (älteste zuerst) in den Ticker */
const pushNews = (world: World, items: News[]): World => addNews(world, [...items].reverse());
const humanClubId = (world: World) => humanClub(world)?.id;

/** Verletzungen nach den Spielen eines Spieltags (und Rückfälle angeschlagener Spieler) */
export function gameInjuries(world: World, games: { fixture: Fixture; result: MatchResult }[], date: string): World {
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const clubs = new Map(world.clubs.map((c) => [c.id, c]));
  const changed = new Map<string, Player>();
  const news: News[] = [];
  const me = humanClubId(world);
  for (const { fixture, result } of games) {
    for (const s of result.playerStats) {
      if (s.toi <= 0) continue;
      const p = byId.get(s.playerId);
      if (!p?.contract) continue;
      const clubId = playClubId(p)!;
      const opp = clubs.get(clubId === fixture.home ? fixture.away : fixture.home);
      const key = `${fixture.id}:${p.id}`;
      // angeschlagen gespielt → Rückfallrisiko
      if (p.injury && injuryStatus(p, date) === 'knock') {
        const med = medicalFactors(world, clubId);
        if (hash01(`${key}:rueckfall`) < INJURY[p.injury.kind].relapse * INJ.RELAPSE_PLAYED * med.relapse) {
          const total = daysBetween(p.injury.date, p.injury.out);
          const extra = Math.max(INJ.RELAPSE_MIN_DAYS, Math.round(total * INJ.RELAPSE_EXTRA));
          const out = addDays(date, extra);
          changed.set(p.id, withInjury(p, { ...p.injury, out, knock: out, play: false, relapses: p.injury.relapses + 1, est: [daysBetween(p.injury.date, out) - 2, daysBetween(p.injury.date, out) + 4] }, INJ.RELAPSE_FORM));
          if (clubId === me) news.push(say(date, `Rückfall: ${p.firstName} ${p.lastName} (${INJURY[p.injury.kind].label}) fällt weitere ${Math.round(extra / 7) || 1} Woche(n) aus.`));
        }
        continue;
      }
      if (p.injury) continue;
      const phys = opp?.matchplan?.tactics.physicality === 'hard' ? INJ.PHYS_HARD : opp?.matchplan?.tactics.physicality === 'fair' ? INJ.PHYS_FAIR : 1;
      const exposure = p.position === 'G' ? INJ.GOALIE : clamp(s.toi / INJ.EXPOSURE_REF, INJ.EXPOSURE_MIN, INJ.EXPOSURE_MAX);
      const opfer = hasTrait(p, 'opferbereit') ? 1 + INJ.OPFER_PER_BLOCK * s.blocks : 1; // P-12: wer sich in Schüsse wirft, verletzt sich öfter
      const risk = INJ.GAME_BASE * exposure * proneness(p) * conditionRisk(p) * ageFactor(p, date) * phys * medicalFactors(world, clubId).risk * opfer;
      if (hash01(`${key}:verletzt`) >= risk) continue;
      const injury = makeInjury(world, p, date, 'game', key);
      changed.set(p.id, withInjury(p, injury));
      if (clubId === me) news.push(say(date, `Verletzt: ${p.firstName} ${p.lastName} – ${INJURY[injury.kind].label} im Spiel gegen ${opp?.shortName ?? ''} (Prognose ${injury.est[0]}–${injury.est[1]} Tage).`));
    }
  }
  if (!changed.size) return world;
  return pushNews({ ...world, players: world.players.map((p) => changed.get(p.id) ?? p) }, news);
}

/** Überlastungsverletzungen einer Trainingswoche (Belastung 0–9 je Verein) */
export function trainingInjuries(world: World, start: string, load: Map<string, number>, boost = 1): World {
  const changed = new Map<string, Player>();
  const news: News[] = [];
  const me = humanClubId(world);
  const med = new Map<string, number>();
  for (const p of world.players) {
    const clubId = playClubId(p);
    if (!clubId || p.injury || !load.has(clubId)) continue;
    if (!med.has(clubId)) med.set(clubId, medicalFactors(world, clubId).risk);
    const l = Math.max(INJ.LOAD_MIN, load.get(clubId)! * boost) / INJ.LOAD_REF;
    const risk = INJ.TRAINING_BASE * Math.pow(l, INJ.LOAD_EXP) * proneness(p) * conditionRisk(p) * ageFactor(p, start) * med.get(clubId)! * (p.position === 'G' ? INJ.TRAINING_GOALIE : 1);
    const key = `${start}:${p.id}:training`;
    if (hash01(key) >= risk) continue;
    const injury = makeInjury(world, p, addDays(start, 2), 'training', key);
    changed.set(p.id, withInjury(p, injury));
    if (clubId === me) news.push(say(start, `Verletzt im Training: ${p.firstName} ${p.lastName} – ${INJURY[injury.kind].label} (Prognose ${injury.est[0]}–${injury.est[1]} Tage).`));
  }
  if (!changed.size) return world;
  return pushNews({ ...world, players: world.players.map((p) => changed.get(p.id) ?? p) }, news);
}

/** Genesene Spieler: Verletzung endet, Eintrag in die Historie */
export function healInjuries(world: World, date: string): World {
  const me = humanClubId(world);
  const news: News[] = [];
  let any = false;
  const players = world.players.map((p) => {
    if (!p.injury || date < p.injury.out) return p;
    any = true;
    if (playClubId(p) === me) news.push(say(p.injury.out, `Wieder fit: ${p.firstName} ${p.lastName} (${INJURY[p.injury.kind].label}) steht wieder zur Verfügung.`, 'injury.back'));
    const entry = { kind: p.injury.kind, date: p.injury.date, days: daysBetween(p.injury.date, p.injury.out) };
    return { ...p, injury: null, injuries: [...p.injuries, entry].slice(-20) };
  });
  return any ? pushNews({ ...world, players }, news) : world;
}

/**
 * Aufstellung ohne nicht einsetzbare Spieler: Ausfälle werden durch den besten freien Spieler
 * derselben Gruppe ersetzt (Sturm, Verteidigung, Tor). Gibt den Plan und die Wechsel zurück.
 * Findet sich kein Ersatz, bleibt der Spieler in der Aufstellung.
 */
export function coverPlan(plan: Matchplan, roster: Player[], date: string, rule?: { rules: CheckRules; ctx: CheckContext }, grid?: number, rest?: ReadonlySet<string>): { plan: Matchplan; swaps: { out: string; in: string }[] } {
  const byId = new Map(roster.map((p) => [p.id, p]));
  const dressed = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
  // `rest`: Spieler, die heute pausieren (Rotation, P-25) – sie werden wie Ausfälle ersetzt und kommen nicht als Ersatz in Frage
  const missing = [...dressed].filter((id) => { const p = byId.get(id); return !p || !isAvailable(p, date) || !!rest?.has(id); });
  if (!missing.length) return { plan, swaps: [] };
  const first = coverRound(plan, roster, byId, missing, date, rule, grid, rest, new Set());
  // Bleibt ein Ausfall ohne Ersatz, steht er weiter in der Aufstellung („muss ran“) und zählt für die Ausländergrenze mit.
  // Die erste Runde hat ihn beim Prüfen schon als ersetzt angenommen – dann eine zweite Runde mit ihm als festem Teil (B-29).
  if (!rule || !first.stay.size || checkPlan(first.plan, byId, rule.rules, rule.ctx).importsOver === 0) return { plan: sanitizePlan(first.plan, byId), swaps: first.swaps };
  const second = coverRound(plan, roster, byId, missing, date, rule, grid, rest, first.stay);
  return { plan: sanitizePlan(second.plan, byId), swaps: second.swaps };
}

/** Eine Runde der Ersatzsuche; `stay`: Ausfälle, die ohne Ersatz bleiben und beim Prüfen mitzählen */
function coverRound(plan: Matchplan, roster: Player[], byId: Map<string, Player>, missing: string[], date: string, rule: { rules: CheckRules; ctx: CheckContext } | undefined, grid: number | undefined, rest: ReadonlySet<string> | undefined, stay: ReadonlySet<string>): { plan: Matchplan; swaps: { out: string; in: string }[]; stay: Set<string> } {
  const dressed = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
  const group = groupOf;
  const used = new Set(dressed);
  const free = roster.filter((p) => !used.has(p.id) && isAvailable(p, date) && !rest?.has(p.id)).sort((a, b) => overall(b) - overall(a));
  /** Platz des Ausfalls in der Aufstellung – der Ersatz wird für genau diesen Platz gesucht (S-20) */
  const slotOf = (id: string): Position => {
    for (const l of plan.forwardLines) { const k = l.indexOf(id); if (k >= 0) return F_SLOTS[k]; }
    for (const l of plan.defensePairs) { const k = l.indexOf(id); if (k >= 0) return D_SLOTS[k]; }
    return 'G';
  };
  const best = (list: Player[], slot: Position) => list.reduce<Player | undefined>((b, x) => (!b || slotPick(x, slot, grid) > slotPick(b, slot, grid) ? x : b), undefined);
  const next: Matchplan = structuredClone(plan);
  const swaps: { out: string; in: string }[] = [];
  const unfilled = new Set<string>();
  const replace = (outId: string, inId: string) => {
    next.forwardLines = next.forwardLines.map((l) => l.map((x) => (x === outId ? inId : x)) as [string, string, string]);
    next.defensePairs = next.defensePairs.map((l) => l.map((x) => (x === outId ? inId : x)) as [string, string]);
    next.goalies = next.goalies.map((x) => (x === outId ? inId : x)) as [string, string];
  };
  for (const id of missing) {
    const p = byId.get(id);
    const slot = slotOf(id);
    // nicht mehr im Kader (z. B. im Sommer gegangen): Gruppe aus dem Platz in der Aufstellung, sonst stünde ein Feldspieler im Tor (B-15)
    const g = p ? group(p) : posGroup(slot);
    let open = free.filter((x) => !used.has(x.id));
    if (rule) {
      // K-18 1l: gemeinsame Prüfung – kein Ersatz über der Ausländergrenze; unter den übrigen zuerst, wer die Pflichtplätze am besten füllt
      const gone = new Set(missing.filter((m) => !stay.has(m) && !swaps.some((w) => w.out === m)));
      const after = (x: Player) => {
        const ids = (list: string[]) => list.map((q) => (q === id ? x.id : q)).filter((q) => q === x.id || !gone.has(q));
        const trial = { ...next, forwardLines: next.forwardLines.map(ids), defensePairs: next.defensePairs.map(ids), goalies: ids(next.goalies) } as unknown as Matchplan;
        return checkPlan(trial, byId, rule.rules, rule.ctx);
      };
      const rated = open.map((x) => ({ x, c: after(x) })).filter((r) => r.c.importsOver === 0 || !isImport(r.x, rule.ctx.nation));
      const pickFrom = (list: typeof rated) => { const least = Math.min(...list.map((r) => r.c.missing)); return list.filter((r) => r.c.missing === least).map((r) => r.x); };
      const same = rated.filter((r) => group(r.x) === g), other = g !== 'G' ? rated.filter((r) => group(r.x) !== 'G') : [];
      open = same.length ? pickFrom(same) : other.length ? pickFrom(other) : [];
    }
    const sub = best(open.filter((x) => group(x) === g), slot) ?? (g !== 'G' ? best(open.filter((x) => group(x) !== 'G'), slot) : undefined);
    if (!sub) {
      // niemand mehr da – der Spieler muss ran; fehlt der Starttorhüter, rückt wenigstens der Ersatz ins Tor
      if (g === 'G' && next.goalies[0] === id) next.goalies = [next.goalies[1], id];
      unfilled.add(id);
      continue;
    }
    used.add(sub.id);
    replace(id, sub.id);
    swaps.push({ out: id, in: sub.id });
  }
  return { plan: next, swaps, stay: unfilled };
}

/** Vor einem Spieltag: Ausfälle in allen Aufstellungen ersetzen; KI baut nach Rückkehrern neu auf */
export function coverInjuries(world: World, date: string, opts: { human?: boolean } = {}): World {
  const news: News[] = [];
  let players = world.players;
  const clubs = world.clubs.map((c): Club => {
    if (!c.matchplan) return c;
    let roster = players.filter((p) => playClubId(p) === c.id);
    if (c.controller.type === 'ai') {
      // KI: Ob ein Angeschlagener spielt, entscheidet die Tagesrunde der medizinischen Abteilung (`medicalRound`)
      const dressed = new Set([...c.matchplan.forwardLines.flat(), ...c.matchplan.defensePairs.flat(), ...c.matchplan.goalies]);
      // blockiert: aufgestellt und nicht einsetzbar – oder gar nicht mehr im Kader (zurück in die Akademie, freigegeben)
      const inRoster = new Map(roster.map((p) => [p.id, p]));
      const blocked = [...dressed].some((id) => { const p = inRoster.get(id); return !p || !isAvailable(p, date); });
      const returned = roster.some((p) => !dressed.has(p.id) && isAvailable(p, date) && p.injuries.length > 0 && daysBetween(p.injuries.at(-1)!.date, date) <= p.injuries.at(-1)!.days + 7);
      if (blocked || returned) {
        try {
          const avail = roster.filter((p) => isAvailable(p, date));
          const plan = autoMatchplan(avail, {
            countryCode: 'DE', importSlotsGame: rulesOf(world, c.id).importSlotsGame, tactics: c.matchplan.tactics,
            keep: { specialTeams: c.matchplan.specialTeams, matchups: c.matchplan.matchups, rules: c.matchplan.rules, captain: c.matchplan.captain },
            young: youngOption(world, c), slots: slotsOption(world, c.id, roster), grid: coachGrid(world, c.id), demand: leagueDemand(world, c.id),
          });
          return { ...c, matchplan: plan };
        } catch {
          return { ...c, matchplan: coverPlan(c.matchplan, roster, date, coverCheck(world, c.id, roster), coachGrid(world, c.id)).plan };
        }
      }
      return c;
    }
    // Manager: nur als Rückfall (z. B. Simulation ohne Oberfläche) – sonst fragt die Oberfläche vorher (S-12)
    if (opts.human === false) return c;
    const { plan, swaps } = coverPlan(c.matchplan, roster, date, coverCheck(world, c.id, roster), coachGrid(world, c.id));
    if (!swaps.length) return c;
    const byId = new Map(roster.map((p) => [p.id, p]));
    for (const s of swaps) {
      const o = byId.get(s.out), n = byId.get(s.in);
      if (o && n) news.push(say(date, `Co-Trainer: ${o.lastName} fällt aus${o.suspended > 0 ? ' (gesperrt)' : o.injury ? ` (${INJURY[o.injury.kind].label})` : ''} – ${n.firstName} ${n.lastName} rückt in die Aufstellung (${formatDate(date)}).`));
    }
    return { ...c, matchplan: plan };
  });
  return pushNews({ ...world, clubs, players }, news);
}

/** Spieler für die Simulation: angeschlagene Spieler mit gedeckelter Frische */
export function matchReady(p: Player, date: string): Player {
  if (injuryStatus(p, date) !== 'knock') return p;
  // kein Abzug, sondern ein Deckel der Frische – nur für dieses Spiel
  return p.condition.freshness > INJ.KNOCK_FRESH_MAX ? { ...p, condition: { ...p.condition, freshness: INJ.KNOCK_FRESH_MAX } } : p;
}

/** Anzahl nicht einsetzbarer Spieler je Verein (für Statistik und Kalibrierung) */
export function injuredCount(world: World, clubId: string, date = world.date): number {
  return world.players.filter((p) => playClubId(p) === clubId && injuryStatus(p, date) !== 'fit').length;
}

/** Nach einem Spieltag: Gesperrte Spieler der beteiligten Vereine haben ein Spiel abgesessen */
export function serveSuspensions(world: World, fixtures: Fixture[]): World {
  const played = new Set(fixtures.flatMap((f) => [f.home, f.away]));
  if (!world.players.some((p) => p.suspended > 0 && p.contract && played.has(playClubId(p)!))) return world;
  const back: Player[] = [];
  const players = world.players.map((p) => {
    if (p.suspended <= 0 || !p.contract || !played.has(playClubId(p)!)) return p;
    if (p.suspended === 1) back.push(p);
    return { ...p, suspended: p.suspended - 1 };
  });
  let w = { ...world, players };
  const human = humanClub(w);
  for (const p of back) if (human && playClubId(p) === human.id) w = addNews(w, myNews(w.date, `${p.firstName} ${p.lastName} hat seine Sperre abgesessen und steht wieder zur Verfügung.`, 'injury.back'));
  return w;
}

export interface LineupIssue { playerId: string; reason: 'verletzt' | 'gesperrt' | 'nicht im Kader' }

/**
 * Aufstellungsprobleme eines Vereins zum nächsten Anpfiff (S-12): aufgestellte Spieler, die verletzt, gesperrt
 * oder nicht mehr im Kader sind. Datum = vorbereiteter Spieltag, sonst heute.
 */
export function lineupIssues(world: World, clubId: string, date = world.prepared ?? world.date): LineupIssue[] {
  const club = clubOf(world, clubId);
  if (!club?.matchplan) return [];
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const plan = club.matchplan;
  const dressed = [...new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies])];
  const out: LineupIssue[] = [];
  for (const id of dressed) {
    const p = byId.get(id);
    if (!p || playClubId(p) !== clubId) out.push({ playerId: id, reason: 'nicht im Kader' });
    else if (p.suspended > 0) out.push({ playerId: id, reason: 'gesperrt' });
    else if (!isAvailable(p, date)) out.push({ playerId: id, reason: 'verletzt' });
  }
  return out;
}

/**
 * Ausfälle, für die im ganzen Kader kein gesunder Ersatz da ist (dünner Kader): Der Spieler muss trotzdem ran –
 * wie bei der KI. Sie sperren den Spieltag nicht (sonst hinge der Manager fest, „KI stellt auf“ kann nichts tun).
 */
export function lineupStuck(world: World, clubId: string, date = world.prepared ?? world.date): string[] {
  const club = clubOf(world, clubId);
  if (!club?.matchplan) return [];
  const roster = squadOf(world, clubId);
  const { plan } = coverPlan(club.matchplan, roster, date, coverCheck(world, clubId, roster), coachGrid(world, clubId));
  const byId = new Map(roster.map((p) => [p.id, p]));
  return [...new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies])].filter((id) => { const p = byId.get(id); return !!p && !isAvailable(p, date); });
}

/** „KI stellt auf“: Ausfälle in der Aufstellung des Vereins durch die besten freien Spieler ersetzen (Rest bleibt wie gespeichert) */
export function coverLineup(world: World, clubId: string, date = world.prepared ?? world.date): World {
  const club = clubOf(world, clubId);
  if (!club?.matchplan) return world;
  const roster = squadOf(world, clubId);
  const { plan, swaps } = coverPlan(club.matchplan, roster, date, coverCheck(world, clubId, roster), coachGrid(world, clubId));
  if (!swaps.length) return world;
  const byId = new Map(roster.map((p) => [p.id, p]));
  const news = swaps.map((x) => {
    const o = world.players.find((p) => p.id === x.out), n = byId.get(x.in);
    return say(date, `Co-Trainer: Für ${o?.lastName ?? 'einen Abgang'} rückt ${n ? `${n.firstName} ${n.lastName}` : 'ein Ersatz'} in die Aufstellung.`, 'lineup.cover');
  });
  return pushNews(updateClub(world, clubId, (c) => ({ ...c, matchplan: plan })), news);
}
