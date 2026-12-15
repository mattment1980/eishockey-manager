import type { Injury, World } from '@ehm/schema';
import { addDays, addNews, myNews, bookExpense, clamp, clubOf, compOf, daysBetween, injuryStatus, isHuman, playClubId, p25On, squadOf, updateClub } from '../base/index.ts';
import { staffLevel } from '../people/index.ts';
import { INJ } from '../config/injuries.ts';

/**
 * Wege in der Phase „angeschlagen“ (P-25, Konzept F9, F26, F34 a, F36):
 * einsetzen (früh, Rückfallrisiko) · warten (pünktlich zurück, aber nicht austrainiert) · Aufbau mit dem Physio (spielt nicht, baut
 * Kondition auf, kommt später zurück; Plätze nach Qualität des Physios) · Spezialklinik (Aufbau ohne Verspätung, kostet je Tag).
 * Ohne Eingriff entscheidet die medizinische Abteilung: in der Hauptrunde aufbauen, in den Playoffs einsetzen.
 */

type RehabKind = NonNullable<Injury['rehab']>['kind'];

/** Plätze im Aufbau mit dem Physio: nach seinem Wert (1–20), ohne Physio keine */
export function rehabCapacity(world: World, clubId: string): number {
  const level = staffLevel(world, clubId, 'physio');
  if (!level) return 0;
  return INJ.REHAB_SLOTS_FROM.reduce((n, from) => (level >= from ? n + 1 : n), 1);
}

/** Spieler eines Vereins, die gerade einen Platz beim Physio belegen */
export const rehabUsed = (world: World, clubId: string): number => squadOf(world, clubId).filter((p) => p.injury?.rehab?.kind === 'physio').length;

/** Verlängerung der Ausfallzeit durch den Aufbau mit dem Physio (Tage): Anteil der ganzen Ausfallzeit, begrenzt */
export const rehabExtension = (inj: Injury): number =>
  clamp(Math.round(daysBetween(inj.date, inj.out) * INJ.REHAB_EXTRA), INJ.REHAB_EXTRA_MIN, INJ.REHAB_EXTRA_MAX);

/** Rückkehrtag, wenn der Aufbau am Tag `date` abgebrochen wird: Die Verlängerung zählt anteilig nach den geleisteten Tagen */
export function rehabStopDate(inj: Injury, date: string): string {
  const r = inj.rehab;
  if (!r) return inj.out;
  const planned = Math.max(1, daysBetween(r.since, r.out0) + r.ext);
  const done = clamp(daysBetween(r.since, date), 0, planned);
  return addDays(r.out0, Math.round((r.ext * done) / planned));
}

const setInjury = (world: World, playerId: string, f: (i: Injury) => Injury): World =>
  ({ ...world, players: world.players.map((p) => (p.id === playerId && p.injury ? { ...p, injury: f(p.injury) } : p)) });

const begin = (inj: Injury, kind: RehabKind, date: string): Injury => {
  const ext = kind === 'physio' ? rehabExtension(inj) : 0;
  return { ...inj, play: false, way: kind, out: addDays(inj.out, ext), est: [inj.est[0] + ext, inj.est[1] + ext], rehab: { kind, since: date, out0: inj.out, ext } };
};

const end = (inj: Injury, date: string, way: 'play' | 'wait'): Injury => {
  const { rehab, ...rest } = inj;
  if (!rehab) return { ...inj, way, play: way === 'play' };
  const out = rehabStopDate(inj, date), back = daysBetween(out, inj.out);
  return { ...rest, way, play: way === 'play', out, est: [Math.max(1, inj.est[0] - back), Math.max(2, inj.est[1] - back)] };
};

/** Eingabe: Aufbau für einen angeschlagenen eigenen Spieler beginnen – beim Physio (wenn ein Platz frei ist) oder in der Spezialklinik */
export function startRehab(world: World, clubId: string, playerId: string, kind: RehabKind, date = world.prepared ?? world.date): { world: World; error?: string } {
  if (!p25On()) return { world, error: 'Der Aufbau nach Verletzungen ist noch nicht verfügbar.' };
  const p = world.players.find((x) => x.id === playerId);
  if (!p?.injury || playClubId(p) !== clubId) return { world, error: 'Der Spieler gehört nicht zu deinem Kader oder ist nicht verletzt.' };
  if (kind !== 'physio' && kind !== 'clinic') return { world, error: 'Unbekannter Weg.' };
  if (injuryStatus(p, date) !== 'knock') return { world, error: 'Der Aufbau beginnt erst, wenn der Spieler wieder belastbar ist.' };
  if (p.injury.rehab?.kind === kind) return { world };
  let w = p.injury.rehab ? setInjury(world, playerId, (i) => end(i, date, 'wait')) : world;
  if (kind === 'physio' && rehabUsed(w, clubId) >= rehabCapacity(w, clubId)) return { world, error: 'Beim Physio ist kein Platz frei.' };
  w = setInjury(w, playerId, (i) => begin(i, kind, date));
  return { world: w };
}

/** Eingabe: Aufbau abbrechen – die Verlängerung zählt anteilig, die gewonnene Kondition bleibt; danach wartet der Spieler */
export function stopRehab(world: World, clubId: string, playerId: string, date = world.prepared ?? world.date): { world: World; error?: string } {
  const p = world.players.find((x) => x.id === playerId);
  if (!p?.injury?.rehab || playClubId(p) !== clubId) return { world, error: 'Der Spieler ist nicht im Aufbau.' };
  return { world: setInjury(world, playerId, (i) => end(i, date, 'wait')) };
}

/** Angeschlagenen Spieler einsetzen oder schonen; ein laufender Aufbau endet beim Einsetzen (anteilige Verlängerung) */
export function chooseInjuryPlay(world: World, playerId: string, play: boolean, date = world.prepared ?? world.date): World {
  return setInjury(world, playerId, (i) => (play ? end(i, date, 'play') : i.rehab ? i : { ...i, play: false, way: 'wait' }));
}

/**
 * Tagesrunde der medizinischen Abteilung (alle Vereine): Für Spieler, die angeschlagen sind und noch keinen Weg haben, entscheidet
 * sie wie die KI – Hauptrunde: Aufbau mit dem Physio, wenn ein Platz frei ist, sonst warten; Playoffs: einsetzen. KI-Vereine setzen
 * in den Playoffs auch Spieler aus dem Aufbau ein. Die Spezialklinik wird je Tag gebucht.
 */
export function medicalRound(world: World, date: string): World {
  let w = world;
  for (const p of world.players) {
    const inj = p.injury;
    if (!inj || injuryStatus(p, date) !== 'knock') continue;
    const clubId = playClubId(p);
    const club = clubId ? clubOf(w, clubId) : undefined;
    if (!club) continue;
    const playoffs = !!compOf(w, club.id)?.finalStandings;
    const ai = !isHuman(club);
    if (!inj.way) {
      if (playoffs) w = setInjury(w, p.id, (i) => end(i, date, 'play'));
      else if (rehabUsed(w, club.id) < rehabCapacity(w, club.id)) w = setInjury(w, p.id, (i) => begin(i, 'physio', date));
      else {
        w = setInjury(w, p.id, (i) => ({ ...i, way: 'wait' }));
        // Manager: eigenes Fenster mit der Wahl Spezialklinik / warten / einsetzen
        if (!ai) w = addNews(w, myNews(date, `${rehabCapacity(w, club.id) ? 'Beim Physio ist kein Platz frei' : 'Der Verein hat keinen Physio'}: ${p.firstName} ${p.lastName} ist wieder belastbar, bekommt aber keinen Aufbau.`, 'load.physio'));
      }
    } else if (ai && playoffs && inj.way !== 'play') {
      w = setInjury(w, p.id, (i) => end(i, date, 'play'));
    }
    const now = w.players.find((x) => x.id === p.id)?.injury;
    if (now?.rehab?.kind === 'clinic' && date < now.out) {
      w = bookExpense(w, club.id, 'medical', INJ.CLINIC_PER_DAY, 'clinic');
      w = updateClub(w, club.id, (c) => { const m = c.loadMoney?.season === world.season ? c.loadMoney : { season: world.season, camps: 0, clinic: 0 }; return { ...c, loadMoney: { ...m, clinic: m.clinic + INJ.CLINIC_PER_DAY } }; });
    }
  }
  return w;
}

/** Wege eines verletzten oder angeschlagenen Spielers für die Anzeige: Stand, gewählter Weg, Plätze beim Physio, Verlängerung, Abbruch, Preis */
export function rehabView(world: World, clubId: string, playerId: string, date = world.prepared ?? world.date) {
  const p = world.players.find((x) => x.id === playerId);
  const inj = p?.injury;
  if (!p || !inj) return null;
  const status = injuryStatus(p, date);
  if (status === 'fit') return null;
  const way: 'play' | 'wait' | 'physio' | 'clinic' = inj.rehab?.kind ?? (inj.play ? 'play' : 'wait');
  return {
    status, way,
    /** Wahl möglich: erst in der Phase „angeschlagen“ */
    open: status === 'knock',
    slots: { used: rehabUsed(world, clubId), total: rehabCapacity(world, clubId) },
    /** Tage, die der Aufbau mit dem Physio später zurückbringt */
    extraDays: inj.rehab?.kind === 'physio' ? inj.rehab.ext : rehabExtension(inj),
    /** Rückkehr, wenn der laufende Aufbau heute endet */
    stopDate: inj.rehab ? rehabStopDate(inj, date) : null,
    clinicPerDay: INJ.CLINIC_PER_DAY,
    back: inj.out,
  };
}
