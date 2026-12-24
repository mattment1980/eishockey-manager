/**
 * Offene Entscheidungen eines Vereins (Z-1, Grundsatz „Fristen für alle Entscheidungen“):
 * Jede Entscheidung hat ein Öffnungsdatum, eine Frist und eine Standardantwort (Co-Trainer).
 * Die Welt wartet nie auf einen Manager – nach der Frist gilt die Standardantwort. Im Einzelspieler hält
 * „Weiter bis zum nächsten Ereignis“ an, solange eine Entscheidung offen ist (Haltepunkt); im Multiplayer
 * liegt sie bis zur Frist im Postfach.
 *
 * Bisher: Zufallsereignisse (Frist = nächstes eigenes Spiel). Neue Arten (Berater-Anrufe, Sportdirektor, Baustellen …)
 * kommen hier dazu.
 */
import { clubOf } from '../base/index.ts';
import type { World } from '@ehm/schema';
import { fixturesOfClub } from '../base/index.ts';
import { openReports } from '../club/index.ts';
import { sitePending, openSiteNotices } from '../arena/index.ts';
import { openAgentCalls, tryoutsEnding } from '../club/index.ts';
import { finalWarnings, ownFinals } from '../market/index.ts';
import { pendingCtx } from './eventWeek.ts';

export interface OpenDecision {
  kind: 'event' | 'director' | 'site' | 'agent' | 'tryout' | 'final' | 'finalWarn';
  title: string;
  /** geöffnet am */
  opened: string;
  /** Frist: an diesem Tag entscheidet der Co-Trainer (null = keine Frist absehbar, z. B. Saisonende) */
  due: string | null;
  /** Standardantwort des Co-Trainers */
  fallback: string;
}

/** Datum des nächsten eigenen Spiels nach dem heutigen Tag */
export function nextOwnGameDate(world: World, clubId: string): string | null {
  const f = fixturesOfClub(world, clubId).filter((x) => !x.result && x.date > world.date).sort((a, b) => a.date.localeCompare(b.date))[0];
  return f?.date ?? null;
}

/** Alle offenen Entscheidungen eines Vereins mit Frist */
export function openDecisions(world: World, clubId: string): OpenDecision[] {
  const out: OpenDecision[] = [];
  const pend = pendingCtx(world, clubId);
  if (pend) {
    const club = clubOf(world, clubId)!;
    out.push({
      kind: 'event',
      title: pend.def.title(pend.ctx),
      opened: club.events.pending!.date,
      due: nextOwnGameDate(world, clubId),
      fallback: pend.def.options.find((o) => o.id === pend.def.fallback)?.label ?? '',
    });
  }
  // Z-4: Meldungen des Sportdirektors (keine Frist – der Treffer bleibt beim Suchauftrag stehen)
  const rep = openReports(world, clubId);
  if (rep.length) {
    out.push({ kind: 'director', title: `Meldung des Sportdirektors (${rep.length})`, opened: rep[0].date, due: null, fallback: 'später ansehen' });
  }
  // Z-5: Baustellen-Ereignis (Frist, dann Geschäftsführer)
  const site = sitePending(world, clubId);
  if (site) out.push({ kind: 'site', title: site.def.title, opened: site.date, due: site.due, fallback: site.def.options.find((o) => o.id === site.def.fallback)?.label ?? '' });
  // Z-5: Berater-Anrufe (Angebot gilt wenige Tage) und Ende eines Tryouts
  for (const a of openAgentCalls(world, clubId)) out.push({ kind: 'agent', title: a.kind === 'gem' ? 'Anruf eines Spielerberaters (Geheimtipp)' : 'Anruf eines Spielerberaters', opened: a.date, due: a.due, fallback: 'absagen' });
  for (const a of tryoutsEnding(world, clubId)) out.push({ kind: 'tryout', title: 'Tryout endet', opened: a.tryoutUntil!, due: null, fallback: 'Spieler gehen lassen' });
  // K-22 L56: Die letzte Runde beginnt bald, und vom eigenen Verein liegt kein Angebot vor
  for (const f of finalWarnings(world, clubId)) out.push({ kind: 'finalWarn', title: `Noch kein Angebot für ${f.player.firstName} ${f.player.lastName}`, opened: world.date, due: f.start, fallback: 'kein Angebot' });
  // K-22 L50: letzte Runde um einen eigenen Spieler, um den ein anderer Verein mitbietet
  for (const f of ownFinals(world, clubId)) out.push({ kind: 'final', title: `Letzte Runde um ${f.player.firstName} ${f.player.lastName}`, opened: f.opened, due: f.due, fallback: 'bisheriges Angebot gilt' });
  return out;
}

/**
 * Haltepunkte für „Weiter bis zum nächsten Ereignis“: offene Entscheidungen plus Meilenstein-Fenster der Baustelle (Z-5).
 * Steigt die Zahl während eines Sprungs, hält er an diesem Tag an.
 */
export const haltCount = (world: World, clubId: string) => openDecisions(world, clubId).length + openSiteNotices(world, clubId).length;
