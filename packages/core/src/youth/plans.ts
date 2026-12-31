/**
 * Nachwuchspläne: Empfehlung des Nachwuchsleiters (`recommend`), Umsetzen der Pläne zum Saisonwechsel (`applyYouthPlans`),
 * Eigenschaft beim Hochziehen (`youthTrait`), Altern der KI-Spitzentalente (`ageTopTalents`) und die Jahrgangsschwelle (`minusGate`).
 */
import { YOUTH } from '../config/development.ts';
import { YOUTH_FILL } from '../config/k22.ts';
import { ACADEMY as A, YOUTH_TRAITS } from '../config/youth.ts';
import { makeContract } from '@ehm/schema';
import type { Club, News, Player, TraitId, World, YouthTeam } from '@ehm/schema';
import { type PosGroup, Rng, addNews, ageOn, clamp, clubOf, contractSquadOf, isHuman, overall, p12On, posGroup, rosterCount, rulesOf, talentStars, thinnest, updatePlayer } from '../base/index.ts';
import { deriveTraits } from '../people/index.ts';
import { coachOf, expireTempUps, youthAge, youthPlayers } from '../academy/index.ts';
import { signYouth } from './youth.ts';

/** Jahreswechsel der KI-Top-Talente: Team nach Alter; mit 20 in den Jahrgang der Übernahmen (KI entscheidet in aiIntake) */
export function ageTopTalents(world: World, season: number): World {
  return {
    ...world,
    players: world.players.map((p) => {
      if (!p.youth || !p.youthClub || p.contract || p.youth.team === 'cand') return p;
      const club = clubOf(world, p.youthClub);
      if (!club || isHuman(club)) return p;
      const age = youthAge(p, season);
      if (age >= 20) return { ...p, youth: null };
      return { ...p, youth: { ...p.youth, team: age <= 16 ? 'u17' : 'u20', gp: 0, g: 0, a: 0, promise: null } };
    }),
  };
}

// ── Sommer: Jahrgang ───────────────────────────────────────────────────────

/** Empfehlung des Nachwuchsleiters: die Besten (nach geschätzten Sternen und Stärke) für die freien Plätze */
export const promise = (p: Player) => talentStars(p.hidden.potential) * 10 + overall(p) / 4;

/** Kaderplanung vorbelegen: je Team die Besten bis zur Kadergröße; Abgänger aus der U20 bei Perspektive einen Fördervertrag */
export function recommend(world: World, clubId: string, season: number): World {
  const all = youthPlayers(world, clubId);
  const keep = new Map<string, boolean>();
  const nextTeam = (p: Player): YouthTeam | 'pro' => { const a = youthAge(p, season); return a <= 16 ? 'u17' : a <= 19 ? 'u20' : 'pro'; };
  for (const team of ['u17', 'u20'] as const) {
    const list = all.filter((p) => nextTeam(p) === team).sort((a, b) => promise(b) - promise(a));
    // Torhüter: zwei behalten
    const g = list.filter((p) => p.position === 'G').slice(0, 2);
    const rest = list.filter((p) => p.position !== 'G').slice(0, A.ROSTER - g.length);
    const chosen = new Set([...g, ...rest].map((p) => p.id));
    for (const p of list) keep.set(p.id, chosen.has(p.id));
  }
  // Abgänger aus der U20: Fördervertrag bei Perspektive (3 Sterne oder Stärke nahe am Profikader) und freiem Kaderplatz
  const rules = rulesOf(world, clubId);
  let free = rules.maxRoster - rosterCount(world, clubId, season);
  for (const p of all.filter((x) => nextTeam(x) === 'pro').sort((a, b) => promise(b) - promise(a))) {
    const ok = free > 0 && (talentStars(p.hidden.potential) >= 3 || overall(p) >= 85);
    keep.set(p.id, ok);
    if (ok) free--;
  }
  return { ...world, players: world.players.map((p) => (keep.has(p.id) && p.youth ? { ...p, youth: { ...p.youth, keep: keep.get(p.id)! } } : p)) };
}

/** Kaderplanung umsetzen (Frist 10.08., nach dem Saisonwechsel): Kandidaten → U17, U17 → U20, U20-Abgänger → Fördervertrag oder vereinslos */
export function applyYouthPlans(world: World, season: number, date: string): World {
  // temporär Hochgezogene kommen zum Saisonwechsel zurück (ihr Vertrag läuft mit der Saison aus)
  let w = expireTempUps(world, '9999-12-31');
  const news: News[] = [];
  for (const club of w.clubs.filter((c) => isHuman(c))) {
    const all = youthPlayers(w, club.id);
    if (!all.length) continue;
    const remove = new Set<string>();
    const update = new Map<string, Player>();
    const traitRng = new Rng(`${w.seed}:jugendzug:${season}:${club.id}`);
    const toPro: string[] = [];
    const released: Player[] = [];
    for (const p of all) {
      if (p.youth!.upUntil) continue; // bleibt, bis die Zeit bei den Profis endet; Planung im nächsten Sommer
      const age = youthAge(p, season);
      const keep = p.youth!.keep ?? true;
      if (age >= 20) { if (keep) toPro.push(p.id); else released.push(p); continue; }
      const team: YouthTeam = age <= 16 ? 'u17' : 'u20';
      if (!keep) { if (p.youth!.team === 'cand' || age < 17) remove.add(p.id); else released.push(p); continue; }
      const moved = { ...p, youth: { ...p.youth!, team, keep: null, gp: 0, g: 0, a: 0 } };
      // Charakterzug beim Wechsel U17 → U20 (S-01b)
      update.set(p.id, p.youth!.team === 'u17' && team === 'u20' ? youthTrait(w, club, moved, 'u17', traitRng) : moved);
    }
    // Kadergrenze je Team: Überzählige (schwächste Perspektive) gehen
    for (const team of ['u17', 'u20'] as const) {
      const list = [...update.values()].filter((p) => p.youth!.team === team).sort((a, b) => promise(b) - promise(a));
      for (const p of list.slice(A.ROSTER)) { update.delete(p.id); if (youthAge(p, season) >= 17) released.push(p); else remove.add(p.id); }
    }
    const rel = new Set(released.map((p) => p.id));
    w = { ...w, players: w.players.filter((p) => !remove.has(p.id)).map((p) => update.get(p.id) ?? (rel.has(p.id) ? { ...p, youth: null, youthClub: null } : p)) };
    for (const id of toPro) {
      // Charakterzug beim Wechsel zu den Profis (S-01b)
      w = { ...w, players: w.players.map((p) => (p.id === id ? youthTrait(w, club, p, 'u20', traitRng) : p)) };
      const p0 = w.players.find((p) => p.id === id)!;
      const tmp = { ...w, players: w.players.map((p) => (p.id === id ? { ...p, youth: null } : p)) };
      const r = signYouth(tmp, id, season);
      if (r.error) { w = { ...w, players: w.players.map((p) => (p.id === id ? { ...p, youth: null, youthClub: null } : p)) }; released.push(p0); continue; }
      // Eigengewächs bleibt als Ausbildungsverein vermerkt
      w = { ...r.world, players: r.world.players.map((p) => (p.id === id ? { ...p, youthClub: club.id } : p)) };
      news.push({ date, kind: 'info', mine: true, topic: 'youth', text: `Aus der eigenen Jugend: ${p0.firstName} ${p0.lastName} bekommt einen Fördervertrag bei den Profis.` });
    }
    if (released.length) news.push({ date, kind: 'info', mine: true, topic: 'youth', text: `Nicht übernommen und vereinslos: ${released.map((p) => `${p.firstName} ${p.lastName}`).join(', ')}.` });
  }
  return addNews(w, news);
}

/**
 * Charakterzug in der Jugend (S-01b): beim Übergang mit Chance YOUTH_TRAITS.CHANCE ein neuer Zug (höchstens MAX_TRAITS).
 * Motivierende Nachwuchstrainer bringen eher Leader und Teamplayer, disziplinierte weniger Hitzköpfe; das Internat macht professioneller.
 */
export function youthTrait(world: World, club: Club, p: Player, team: YouthTeam, rng: Rng): Player {
  const ac = club.academy;
  const pro = ac.housing === 'smallBoarding' || ac.housing === 'largeBoarding' ? YOUTH_TRAITS.PRO_BOARDING : ac.housing === 'families' ? YOUTH_TRAITS.PRO_FAMILIES : 0;
  let out: Player = pro ? { ...p, psyche: { ...p.psyche, professionalism: clamp(p.psyche.professionalism + pro, 1, 200) } } : p;
  // P-12: Züge folgen den Grundeigenschaften (das Internat hat die Professionalität verschoben); kein Zufallszug mehr
  if (p12On()) return { ...out, traits: deriveTraits(out.psyche, ageOn(out.birthDate, world.date), { kind: 'player' }, out.traits) };
  if (out.traits.length >= YOUTH_TRAITS.MAX_TRAITS || rng.next() >= YOUTH_TRAITS.CHANCE) return out;
  const coach = coachOf(world, club.id, team);
  const mot = coach ? coach.ratings.motivation / 200 : 0.4, disc = coach ? coach.ratings.discipline / 200 : 0.4;
  const boarding = pro >= YOUTH_TRAITS.PRO_BOARDING ? 1 : 0;
  const options: [TraitId, number][] = [
    ['leader', 0.5 + mot], ['teamplayer', 0.6 + mot], ['kaempfer', 0.6 + mot * 0.5], ['stillerArbeiter', 0.6 + disc * 0.5],
    ['perfektionist', 0.3 + boarding * 0.5 + disc * 0.3], ['freigeist', 0.4], ['kabinenclown', 0.4],
    ['hitzkopf', Math.max(0.05, 0.6 - disc)], ['egoist', Math.max(0.05, 0.4 - mot * 0.5)],
  ];
  const free = options.filter(([id]) => !out.traits.some((t) => t.id === id));
  const id = rng.weighted(free.map(([x]) => x), free.map(([, w]) => w));
  out = { ...out, traits: [...out.traits, { id, strength: Math.round(rng.float(50, 85)) }] };
  return out;
}

/**
 * Lücke im Kader am 1. August (B-66): der beste U20-Spieler des Vereins auf der am dünnsten besetzten Position, sonst der beste seiner Gruppe. Er bekommt den
 * Fördervertrag eines Lückenfüllers und verlässt die U20; null = dort ist niemand.
 */
export function fillFromU20(world: World, clubId: string, g: PosGroup, season: number): { world: World; p: Player } | null {
  const club = clubOf(world, clubId)!, wants = thinnest(g, contractSquadOf(world, clubId));
  const pool = youthPlayers(world, clubId, 'u20').filter((p) => posGroup(p.position) === g && !p.contract && !p.youth!.upUntil).sort((a, b) => overall(b) - overall(a) || (a.id < b.id ? -1 : 1));
  const pick = pool.find((p) => wants.includes(p.position)) ?? pool[0];
  if (!pick) return null;
  const grown = youthTrait(world, club, { ...pick, youth: null }, 'u20', new Rng(`${world.seed}:luecke:${season}:${pick.id}`));
  const p: Player = { ...grown, contract: makeContract({ clubId, salary: YOUTH.SALARY, untilSeason: season + YOUTH_FILL.YEARS - 1, role: 'prospect', fromSeason: season, youth: season }) };
  return { world: updatePlayer(world, p.id, () => p), p };
}

/** P-09 E41: Jahrgang fällt erst ab Eskalationsstufe 3 aus (alt: bei Konto im Minus) */
export const minusGate = (club: Club) => (club.lead ? club.lead.stage >= 3 : club.finances.balance < 0);
