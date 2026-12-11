/**
 * Rubrik „Nachwuchs“ im Magazin „Eiszeit“ (S-01b Teil 2): erscheint, wenn im Zeitraum etwas im Nachwuchs passiert ist
 * (Meister, hochgezogen, Zu- oder Abgang) oder in jeder zweiten Ausgabe mit einem „Talent des Monats“.
 * Nur Manager-Vereine (nur sie haben echte U17/U20-Kader).
 */
import { clubOf } from '../../base/update.ts';
import type { MagazineIssue, Player, World } from '@ehm/schema';
import { youthPlayers, TEAM_LABEL } from '../../academy/academy.ts';
import { youthLeagueOf, sortRows, youthLeagueName } from '../../academy/youthLeague.ts';
import { hash01 } from '../../base/calendar.ts';
import { ageOn } from '../../base/ratings.ts';

const TITLES = ['Aus der Talentschmiede', 'Nachwuchs im Blick', 'Die Zukunft spielt schon', 'Junge Wilde'];
const TALENT = [
  '{name} ({age}) ist unser Talent des Monats: {pkt} Punkte in {sp} Spielen für die {team}. Rund um die Akademie spricht man schon vom nächsten Eigengewächs für die Profis.',
  'Wer wissen will, wie die Zukunft von {verein} aussieht, sollte sich die {team} anschauen. Allen voran {name}: {age} Jahre jung, {pkt} Scorerpunkte in {sp} Spielen.',
  'Talent des Monats: {name}. Der {age}-Jährige ist in der {team} gesetzt und sammelt fleißig Punkte – {pkt} sind es nach {sp} Spielen.',
];
const GOALIE = [
  '{name} ({age}) hütet das Tor der {team} – {sp} Spiele, und die Trainer schwärmen von seiner Ruhe zwischen den Pfosten.',
  'Talent des Monats ist ein Torhüter: {name}, {age} Jahre, {sp} Spiele für die {team}. Einer, den man sich merken sollte.',
];
const NOTE: Record<string, string> = {
  jugendMeister: 'Titel! {text}', jugendHoch: 'Ein Schritt nach oben: {text}', jugendZugang: 'Neu in der Akademie: {text}', jugendAbgang: 'Ein Verlust für die Akademie: {text}',
};

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));
const pick = <T,>(list: T[], key: string) => list[Math.floor(hash01(key) * list.length) % list.length];

/** `recent` = Talente der letzten Rubriken (nicht gleich wieder) */
export function youthRubric(world: World, clubId: string, no: number, from: string, to: string, recent: string[] = []): MagazineIssue['youth'] {
  const club = clubOf(world, clubId);
  if (!club) return null;
  const notes = club.events.log.filter((e) => e.date > from && e.date <= to && NOTE[e.defId]).slice(0, 3).reverse();
  const players = youthPlayers(world, clubId).filter((p) => p.youth!.team !== 'cand' && p.youth!.gp > 0 && !recent.includes(p.id));
  if (!notes.length && (no % 2 !== 0 || !players.length)) return null;
  const key = `${world.seed}|${clubId}|${no}|nachwuchs`;
  const paras: string[] = [];
  let star: Player | null = null;
  if (players.length) {
    star = [...players].sort((a, b) => (b.youth!.g + b.youth!.a) - (a.youth!.g + a.youth!.a) || b.hidden.potential - a.hidden.potential)[0];
    const y = star.youth!;
    const v = { name: `${star.firstName} ${star.lastName}`, age: ageOn(star.birthDate, to), sp: y.gp, pkt: y.g + y.a, team: TEAM_LABEL[y.team === 'u20' ? 'u20' : 'u17'], verein: club.name };
    paras.push(fill(pick(star.position === 'G' ? GOALIE : TALENT, `${key}|t`), v));
  }
  for (const n of notes) paras.push(fill(NOTE[n.defId], { text: n.text }));
  const table = (['u20', 'u17'] as const).map((t) => {
    const lg = youthLeagueOf(world, clubId, t);
    if (!lg || !lg.played) return null;
    const rows = sortRows(lg.rows);
    return `die ${TEAM_LABEL[t]} steht in der ${youthLeagueName(lg)} auf Platz ${rows.findIndex((r) => r.clubId === clubId) + 1} von ${rows.length}`;
  }).filter(Boolean);
  if (table.length) paras.push(`Ein Blick auf die Tabellen: ${table.join(', ')}.`.replace(': die', ': Die'));
  return { title: pick(TITLES, `${key}|title`), paras, playerId: star?.id ?? null };
}
