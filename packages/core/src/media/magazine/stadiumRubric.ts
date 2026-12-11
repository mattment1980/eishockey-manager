/**
 * Rubrik „Rund ums Stadion“ im Magazin „Eiszeit“ (S-02a, Idee Matthias 03.12.2026): erscheint, wenn in der Halle im Zeitraum
 * etwas auffällt – Nachfrage größer als das Angebot („platzt aus allen Nähten“, je Bereich), leere Ränge, Schlangen an den
 * Kiosken, Baustellen und fertige Bauten, Lizenzauflage Gästekabine. Rein darstellend, ohne Engine-Zahlen.
 */
import { clubOf } from '../../base/update.ts';
import type { HomeGameReport, MagazineIssue, Stand, World } from '@ehm/schema';
import { STANDS } from '@ehm/schema';
import { hash01, formatDate } from '../../base/calendar.ts';
import { levelOfClub } from '../../base/leagues.ts';
import { awayMin, kioskWait } from '../../base/venueEffects.ts';
import { SIGNALS } from '../../arena/venue/signals.ts';

const STAND_TEXT: Record<Stand, string> = { standing: 'auf den Stehplätzen', seated: 'auf den Sitzplätzen', business: 'im Business-Bereich' };
const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));
const pick = <T,>(list: T[], key: string) => list[Math.floor(hash01(key) * list.length) % list.length];

const FULL_TITLE = ['{stadt}er Halle platzt aus allen Nähten', 'Ausverkauft – und trotzdem zu klein', 'Zu wenig Platz für {stadt}'];
const FULL = [
  'In {n} von {g} Heimspielen standen Fans ohne Karte vor der {halle}. Im Schnitt gingen {weg} Interessierte leer aus – vor allem {bereich}. Wer in {stadt} Eishockey sehen will, muss schnell sein.',
  'Die Nachfrage ist da, die Plätze nicht: {n}-mal ausverkauft, rund {weg} Abgewiesene pro Abend, am knappsten ist es {bereich}. In der Stadt wird schon über einen Ausbau der {halle} gesprochen.',
];
const EMPTY_TITLE = ['Gähnende Leere in der {halle}', 'Wo sind die Fans?'];
const EMPTY = [
  'Nur gut die Hälfte der Plätze war im Schnitt besetzt. Für eine Halle wie die {halle} ist das zu wenig – Preise, Ergebnisse und Erlebnis müssen wieder zusammenpassen.',
  'Die Ränge bleiben lichter als erhofft. Wer die {halle} wieder füllen will, braucht Gründe für den Besuch: Erfolg, faire Preise, Aktionen.',
];
const QUEUE = [
  'Auf der Strecke bleibt die Gastronomie: An den Kiosken bildeten sich bei vollem Haus lange Schlangen, mancher verpasste den Wiederanpfiff. Mehr Verkaufsstellen würden helfen – und mehr Umsatz bringen.',
  'Ärgernis Nummer eins unter den Fans: das Anstehen. Bei voller {halle} kommen die Kioske nicht hinterher.',
];
const BUILD = 'Auf der Baustelle geht es voran: {label} soll am {date} fertig sein. Bis dahin müssen Fans mit Einschränkungen leben.';
const BUILT = ['Neu in der {halle}: {label}. Die ersten Reaktionen sind positiv.', 'Fertig! {label} – die {halle} hat sich wieder ein Stück verändert.'];
const AWAY = 'Hinweis aus der Liga-Zentrale: Die Gästekabine der {halle} liegt unter dem geforderten Standard. Das kostet Strafe – und ohne Nachbesserung gibt es keine Lizenz für die höhere Liga.';
const AWAY_UP = 'Blick nach oben: Für die Lizenz der höheren Liga bräuchte {verein} eine bessere Gästekabine. Wer aufsteigen will, sollte rechtzeitig bauen.';

const total = (g: HomeGameReport) => g.attendance.standing + g.attendance.seated + g.attendance.business;

export function stadiumRubric(world: World, clubId: string, no: number, from: string, to: string): MagazineIssue['stadium'] {
  const club = clubOf(world, clubId);
  if (!club?.venue?.blocks.length) return null;
  const key = `${world.seed}|${clubId}|${no}|stadion`;
  const games = club.stadium.games.filter((g) => g.date > from && g.date <= to);
  const cap = Math.max(1, club.arena.capacity);
  const v = { stadt: club.city, halle: club.arena.name, verein: club.name };
  const paras: string[] = [];
  let title: string | null = null;
  const full = games.filter((g) => g.turnedAway >= Math.max(SIGNALS.TURNED_MIN, cap * SIGNALS.TURNED_SHARE));
  if (games.length >= 2 && full.length / games.length >= 0.5) {
    // Bereich mit dem größten Überhang (Nachfrage über den Plätzen)
    const over = STANDS.map((s) => ({ s, x: full.reduce((t, g) => t + Math.max(0, g.demand[s] - g.attendance[s]), 0) })).sort((a, b) => b.x - a.x)[0];
    const weg = Math.round(full.reduce((t, g) => t + g.turnedAway, 0) / full.length / 10) * 10;
    title = fill(pick(FULL_TITLE, `${key}|ft`), v);
    paras.push(fill(pick(FULL, `${key}|f`), { ...v, n: full.length, g: games.length, weg: weg.toLocaleString('de-DE'), bereich: STAND_TEXT[over.s] }));
  } else if (games.length >= 2 && games.reduce((t, g) => t + total(g), 0) / games.length / cap < 0.6) {
    title = fill(pick(EMPTY_TITLE, `${key}|et`), v);
    paras.push(fill(pick(EMPTY, `${key}|e`), v));
  }
  if (games.length >= 2 && games.filter((g) => total(g) / cap > kioskWait(club)).length / games.length >= 0.5) {
    title ??= 'Schlangestehen an den Kiosken';
    paras.push(fill(pick(QUEUE, `${key}|q`), v));
  }
  const built = world.market.news.filter((n) => n.mine && n.topic === 'stadium.build' && n.date > from && n.date <= to);
  for (const n of built.slice(0, 2)) {
    title ??= 'Neues aus der Halle';
    const label = n.text.replace(/^Halle: /, '').replace(/ – fertig\..*$/, '');
    paras.push(fill(pick(BUILT, `${key}|b|${n.text}`), { ...v, label }));
  }
  const running = club.venue.builds.filter((b) => !b.key.startsWith('facility') && b.key !== 'comfort')[0];
  if (running) {
    title ??= 'Baustelle Halle';
    paras.push(fill(BUILD, { ...v, label: running.label, date: formatDate(running.ready) }));
  }
  const level = levelOfClub(world, clubId);
  const away = club.venue.facilities.awayLocker;
  if (away < awayMin(level)) {
    title ??= 'Mahnung von der Liga';
    paras.push(fill(AWAY, v));
  } else if (level > 1 && away < awayMin(level - 1) && hash01(`${key}|up`) < 0.5 && paras.length) {
    paras.push(fill(AWAY_UP, v));
  }
  if (!title || !paras.length) return null;
  return { title, paras };
}
