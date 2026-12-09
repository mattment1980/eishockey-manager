/**
 * P-09 Baustein 7 (E29 d, E49): Ereignisse der Vereinsführung im Vereinsleben des Manager-Vereins (`club.events.log`) – daraus
 * entstehen Posts im Social-Feed (`content/feed/posts.ts`, Gruppen `*-lead`, Kennungen `lead.<art>`). Rein darstellend.
 */
import type { World } from '@ehm/schema';
import { P09 } from '../config/p09.ts';
import { isHuman } from '../managers.ts';
import { clubOf, updateClub } from '../update.ts';

export type LeadEvent = 'krise' | 'notlage' | 'entwarnung' | 'aufloesung' | 'auftrag' | 'auftrag-erfuellt' | 'auftrag-verfehlt' | 'meisterpraemie' | 'stilllegung' | 'spitze';

/** Kennungen im Vereinsleben (für Feed-Bedingungen und Test) */
export const LEAD_FEED_EVENTS = ['krise', 'notlage', 'entwarnung', 'aufloesung', 'auftrag', 'auftrag-erfuellt', 'auftrag-verfehlt', 'meisterpraemie', 'stilllegung', 'spitze'].map((x) => `lead.${x}`);

const TONE: Record<LeadEvent, 'good' | 'bad' | 'neutral'> = {
  krise: 'bad', notlage: 'bad', entwarnung: 'good', aufloesung: 'bad', auftrag: 'neutral', 'auftrag-erfuellt': 'good', 'auftrag-verfehlt': 'bad',
  meisterpraemie: 'good', stilllegung: 'bad', spitze: 'neutral',
};

const TEXT: Record<LeadEvent, string> = {
  krise: 'Der Vorstand sieht den Verein in der Krise: Gehaltsverzicht und Notprogramm stehen im Raum.',
  notlage: 'Die Hochrechnung liegt unter der Kreditlinie – Vertragsauflösungen gegen Abfindung sind jetzt möglich.',
  entwarnung: 'Der Vorstand sieht die Finanzen wieder im Plan.',
  aufloesung: 'Vertrag aus finanziellen Gründen aufgelöst.',
  auftrag: 'Daran misst der Vorstand die nächste Saison.',
  'auftrag-erfuellt': 'Der Vorstand ist zufrieden.',
  'auftrag-verfehlt': 'Der Vorstand ist enttäuscht.',
  meisterpraemie: 'Die Erfolgsprämien sind ausgezahlt.',
  stilllegung: 'Bis zur Wiedereröffnung kostet die Anlage nur noch einen kleinen Erhalt.',
  spitze: 'Neue Leute an der Vereinsspitze.',
};

/** Eintrag im Vereinsleben (nur Manager-Verein, nur mit Schalter B7) */
export function leadLog(world: World, clubId: string, kind: LeadEvent, title: string, text = ''): World {
  const club = clubOf(world, clubId);
  if (!P09.B7 || !club || !isHuman(club)) return world;
  const entry = { date: world.date, defId: `lead.${kind}`, title, text: text || TEXT[kind], tone: TONE[kind] };
  return updateClub(world, clubId, (c) => ({ ...c, events: { ...c.events, log: [entry, ...c.events.log].slice(0, 60) } }));
}
