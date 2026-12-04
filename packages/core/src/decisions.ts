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
import type { World } from '@ehm/schema';
import { pendingCtx } from './events.ts';
import { fixturesOfClub } from './leagues.ts';

export interface OpenDecision {
  kind: 'event';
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
    const club = world.clubs.find((c) => c.id === clubId)!;
    out.push({
      kind: 'event',
      title: pend.def.title(pend.ctx),
      opened: club.events.pending!.date,
      due: nextOwnGameDate(world, clubId),
      fallback: pend.def.options.find((o) => o.id === pend.def.fallback)?.label ?? '',
    });
  }
  return out;
}
