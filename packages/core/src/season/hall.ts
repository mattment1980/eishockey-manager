/**
 * Ruhmeshalle des Vereins (P-23 V15, V25, B8, B9, N5–N7): Bestenlisten und Legenden, am Verein gespeichert, weil Spieler beim
 * Karriereende die Welt verlassen (N6). Nur im Spiel erspielt – keine erfundenen Altlegenden. Geführt für alle Vereine und immer,
 * unabhängig von der Museumsstufe (sichtbar erst ab `GROUNDS.SHOW_*`). Werte für den Verein: Hauptrunde und Playoffs zusammen.
 */
import type { ClubHall, HallLegend, HallRecord, Player, RecordKind, StatLine, World } from '@ehm/schema';
import { RECORD_KINDS } from '@ehm/schema';
import { GROUNDS as G } from '../config/grounds.ts';
import { addNews, faceOf, fillVars, isHuman, myNews } from '../base/index.ts';
import { GROUNDS_NEWS as T } from '../content/grounds/texts.ts';

interface Totals { seasons: number; from: number; to: number; gp: number; g: number; a: number; pim: number; w: number; so: number }

/** Summen eines Spielers je Verein aus seinen Saisonzeilen (verschiedene Saisons gezählt) */
function totalsByClub(p: Player): Map<string, Totals> {
  const out = new Map<string, Totals & { years: Set<number> }>();
  for (const cs of p.career) {
    for (const l of [cs.regular, cs.post] as (StatLine | null)[]) {
      if (!l) continue;
      const t = out.get(l.clubId) ?? { seasons: 0, from: cs.season, to: cs.season, gp: 0, g: 0, a: 0, pim: 0, w: 0, so: 0, years: new Set<number>() };
      t.years.add(cs.season);
      t.from = Math.min(t.from, cs.season); t.to = Math.max(t.to, cs.season);
      t.gp += l.gp; t.g += l.g; t.a += l.a; t.pim += l.pim; t.w += l.w; t.so += l.so;
      out.set(l.clubId, t);
    }
  }
  for (const t of out.values()) t.seasons = t.years.size;
  return out;
}

/** Wert eines Spielers in einer Bestenliste (Torhüter-Listen nur für Torhüter) */
function recordValue(kind: RecordKind, t: Totals, goalie: boolean): number {
  switch (kind) {
    case 'points': return t.g + t.a;
    case 'goals': return t.g;
    case 'games': return t.gp;
    case 'pim': return t.pim;
    case 'gkWins': return goalie ? t.w : 0;
    case 'gkShutouts': return goalie ? t.so : 0;
  }
}

const emptyHall = (): ClubHall => ({ legends: [], records: Object.fromEntries(RECORD_KINDS.map((k) => [k, []])) as ClubHall['records'] });

/**
 * Bestenlisten aller Vereine fortschreiben (nach dem Anhängen der Saisonzeilen): aktuelle Summen der Spieler in der Welt ersetzen
 * ihre gespeicherten Werte, Einträge von Spielern außerhalb der Welt bleiben; behalten werden die ersten `RECORDS_KEEP` je Liste.
 */
export function updateRecords(world: World): World {
  const fresh = new Map<string, Map<RecordKind, HallRecord[]>>();
  for (const p of world.players) {
    for (const [clubId, t] of totalsByClub(p)) {
      const lists = fresh.get(clubId) ?? new Map<RecordKind, HallRecord[]>();
      for (const kind of RECORD_KINDS) {
        const value = recordValue(kind, t, p.position === 'G');
        if (value > 0) lists.set(kind, [...(lists.get(kind) ?? []), { playerId: p.id, name: `${p.firstName} ${p.lastName}`, value }]);
      }
      fresh.set(clubId, lists);
    }
  }
  const clubs = world.clubs.map((c) => {
    const lists = fresh.get(c.id);
    if (!lists && !c.hall) return c;
    const hall = c.hall ?? emptyHall();
    const records = Object.fromEntries(RECORD_KINDS.map((kind) => {
      const now = lists?.get(kind) ?? [];
      const ids = new Set(now.map((r) => r.playerId));
      const merged = [...now, ...(hall.records[kind] ?? []).filter((r) => !ids.has(r.playerId))]
        .sort((a, b) => b.value - a.value || a.playerId.localeCompare(b.playerId))
        .slice(0, G.RECORDS_KEEP);
      return [kind, merged];
    })) as ClubHall['records'];
    return { ...c, hall: { ...hall, records } };
  });
  return { ...world, clubs };
}

const de = (n: number) => n.toLocaleString('de-DE');

/** Text der Aufnahme in die Ruhmeshalle */
function legendText(l: HallLegend): string {
  const stats = l.position === 'G' ? `${de(l.gp)} Spiele, ${de(l.w)} Siege, ${de(l.so)} Shutouts` : `${de(l.gp)} Spiele, ${de(l.g)} Tore, ${de(l.a)} Vorlagen`;
  const jersey = l.number ? fillVars(T.hallJersey, { number: l.number }) : '';
  return fillVars(T.hall, { name: `${l.firstName} ${l.lastName}`, seasons: l.seasons, years: `${l.from}–${l.to + 1}`, stats, jersey });
}

/**
 * Legenden beim Karriereende festhalten: für jeden Verein, für den der Spieler mehr als `LEGEND_SEASONS` Saisons gespielt hat
 * (Rückennummer, wenn er sie dort trug). Liefert die neue Welt und die Aufnahmen (für die Meldung).
 */
export function inductLegends(world: World, retired: Player[], season: number): { world: World; inducted: { clubId: string; legend: HallLegend }[] } {
  const found: { clubId: string; legend: HallLegend }[] = [];
  const ids = new Set(world.clubs.map((c) => c.id));
  for (const p of retired) {
    for (const [clubId, t] of totalsByClub(p)) {
      if (t.seasons <= G.LEGEND_SEASONS || !ids.has(clubId)) continue;
      found.push({
        clubId,
        legend: {
          playerId: p.id, firstName: p.firstName, lastName: p.lastName, position: p.position,
          number: p.numberClub === clubId ? p.number ?? null : null, face: faceOf(p), birthDate: p.birthDate, nationalities: p.nationalities,
          from: t.from, to: t.to, seasons: t.seasons, gp: t.gp, g: t.g, a: t.a, pim: t.pim, w: t.w, so: t.so, inducted: season,
        },
      });
    }
  }
  const byId = new Map(world.clubs.map((c) => [c.id, c]));
  const inducted = found.filter((x) => !byId.get(x.clubId)!.hall?.legends.some((l) => l.playerId === x.legend.playerId));
  if (!inducted.length) return { world, inducted };
  const clubs = world.clubs.map((c) => {
    const mine = inducted.filter((x) => x.clubId === c.id);
    if (!mine.length) return c;
    const hall = c.hall ?? emptyHall();
    return { ...c, hall: { ...hall, legends: [...hall.legends, ...mine.map((x) => x.legend)] } };
  });
  // V26: Aufnahme melden (Fenster), nur an Manager-Vereine
  const news = inducted.filter((x) => isHuman(byId.get(x.clubId)!)).map((x) => myNews(world.date, legendText(x.legend), 'hall'));
  return { world: addNews({ ...world, clubs }, news), inducted };
}

/** Titel des Vereins aus dem Saisonarchiv (Pokalraum, V15; nichts gespeichert), neueste zuletzt */
export function clubTitles(world: World, clubId: string): { season: number; league: string }[] {
  const seen = new Set<number>();
  const out: { season: number; league: string }[] = [];
  for (const a of world.archive) {
    if (a.champion !== clubId || seen.has(a.season)) continue;
    seen.add(a.season);
    out.push({ season: a.season, league: world.leagues.find((l) => l.id === a.leagueId)?.name ?? '' });
  }
  return out.sort((x, y) => x.season - y.season);
}
