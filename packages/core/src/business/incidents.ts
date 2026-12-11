/**
 * Betrieb (S-02b): Vorfälle bei Heimspielen (Sicherheitsdienst, Fanbetreuung) und Pannen der Verwaltung.
 * Deterministisch über `hash01` (gleiches Spiel → gleicher Ausgang). Strafen werden als „Strafen“ gebucht.
 */
import { clubOf } from '../base/update.ts';
import type { Club, Fixture, News, World } from '@ehm/schema';
import { SECURITY, ADMIN } from '../config/business.ts';
import { hash01, daysBetween } from '../base/calendar.ts';
import { levelOfClub } from '../base/leagues.ts';
import { book } from '../base/ledger.ts';
import { addNews, myNews } from '../base/news.ts';
import { isHuman } from '../base/managers.ts';
import { fmtK } from '../base/format.ts';
import { clamp } from '../base/rng.ts';
import { bizOf, fanRisk, gmAmp } from './effects.ts';

const at = (t: Record<number, number>, lv: number) => t[lv] ?? t[3] ?? 0;

/** Chance auf einen Vorfall bei diesem Heimspiel */
export function incidentChance(club: Club, derby: boolean, playoffs: boolean, awayFans: number): number {
  const b = bizOf(club);
  return SECURITY.CHANCE[b.security] * (derby ? SECURITY.DERBY : 1) * (playoffs ? SECURITY.PLAYOFFS : 1)
    * (1 + SECURITY.AWAY_FANS * Math.min(1, awayFans / SECURITY.AWAY_FANS_REF)) * fanRisk(club);
}

const MINOR = ['Pyrotechnik im Fanblock', 'Bengalos beim Einlaufen', 'Becherwürfe auf das Eis', 'Rangelei am Einlass'];
const SEVERE = ['Schlägerei zwischen Heim- und Gästefans', 'Platzsturm nach Spielende', 'Pyro-Würfe auf das Eis – Spielunterbrechung', 'Ausschreitungen vor der Halle'];

/** Nach einem Heimspiel: Sanktion verbraucht, möglicher Vorfall mit Strafe, Sponsorenstimmung und ggf. neuer Sanktion */
export function securityAfterGame(world: World, fixture: Fixture, fc: { derby: boolean; playoffs: boolean; away: number; total: number }): World {
  const club = clubOf(world, fixture.home);
  if (!club) return world;
  const b = bizOf(club);
  const ghost = b.sanction === 'ghost';
  let c: Club = b.sanction ? { ...club, business: { ...b, sanction: null } } : club;
  const news: News[] = [];
  const roll = hash01(`vorfall:${fixture.id}:${world.season}`);
  if (!ghost && fc.total > 0 && roll < incidentChance(club, fc.derby, fc.playoffs, fc.away)) {
    const severe = hash01(`vorfall-schwer:${fixture.id}`) < SECURITY.SEVERE;
    const lv = levelOfClub(world, club.id);
    const fine = Math.round((at(SECURITY.FINE, lv) * (severe ? SECURITY.FINE_SEVERE : 1) * (0.7 + hash01(`vorfall-hoehe:${fixture.id}`) * 0.6)) / 100) * 100;
    const recent = [...bizOf(c).incidents.filter((i) => daysBetween(i.date, fixture.date) <= 365), { date: fixture.date, fixtureId: fixture.id, severe, fine }];
    const severeN = recent.filter((i) => i.severe).length;
    const sanction = severe && severeN >= SECURITY.GHOST ? 'ghost' : severe && severeN >= SECURITY.BLOCK ? 'block' : null;
    c = book(c, fixture.date.slice(0, 7), 'fines', -fine);
    c = {
      ...c,
      business: { ...bizOf(c), incidents: recent.slice(-12), sanction: sanction ?? bizOf(c).sanction },
      mood: { ...c.mood, sponsors: clamp(c.mood.sponsors + (severe ? SECURITY.SPONSOR_MOOD_SEVERE : SECURITY.SPONSOR_MOOD), 0, 100) },
    };
    if (isHuman(c)) {
      const what = (severe ? SEVERE : MINOR)[Math.floor(hash01(`vorfall-art:${fixture.id}`) * 4)];
      news.push(myNews(fixture.date, `Sicherheit: ${what}. Der Verband verhängt ${fmtK(fine)} Strafe${severe ? ', die Sponsoren sind verärgert' : ''}.`, 'security.incident'));
      if (sanction) news.push(myNews(fixture.date, sanction === 'ghost'
        ? 'Verbandsurteil: Wegen wiederholter schwerer Ausschreitungen findet das nächste Heimspiel ohne Zuschauer statt (Geisterspiel).'
        : 'Verbandsurteil: Wegen wiederholter Ausschreitungen bleibt beim nächsten Heimspiel ein Teil der Stehplätze gesperrt.', 'security.sanction'));
    }
  }
  if (c === club) return world;
  return addNews({ ...world, clubs: world.clubs.map((x) => (x.id === c.id ? c : x)) }, news);
}

const MISHAPS = [
  'Die Meldefrist für die Spielerlizenzen wurde verpasst – Säumnisgebühr beim Verband',
  'Ärger mit dem Ordnungsamt: Auflagen der Hallengenehmigung nicht erfüllt – Bußgeld',
  'Steuerprüfung findet Fehler in der Buchhaltung – Nachzahlung mit Zuschlag',
  'Versicherung zu spät verlängert – Nachversicherung zu teureren Konditionen',
  'Doppelt bezahlte Rechnungen – nur ein Teil kommt zurück',
];

/** Monatsabschluss: Panne der Verwaltung (Chance nach Stufe, ein guter Geschäftsführer fängt mehr ab) */
export function adminMishap(world: World, club: Club, month: string): { club: Club; news: News | null } {
  const chance = ADMIN.MISHAP[bizOf(club).office.admin] / gmAmp(world, club.id);
  if (hash01(`panne:${club.id}:${month}`) >= chance) return { club, news: null };
  const fine = Math.round((at(ADMIN.MISHAP_FINE, levelOfClub(world, club.id)) * (0.5 + hash01(`panne-hoehe:${club.id}:${month}`))) / 100) * 100;
  const c = book(club, month, 'fines', -fine);
  const text = MISHAPS[Math.floor(hash01(`panne-art:${club.id}:${month}`) * MISHAPS.length)];
  return { club: c, news: isHuman(c) ? myNews(world.date, `Verwaltung: ${text} (${fmtK(fine)}).`, 'office.mishap') : null };
}
