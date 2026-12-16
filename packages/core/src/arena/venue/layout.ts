/**
 * Halle & Ausbau (S-02a): Bezeichnungen, Anlegen der Blöcke aus einer bestehenden Halle, offene Plätze (Baustellen sperren Plätze),
 * Abgleich mit `Club.arena` (Kapazität und Plätze je Bereich werden aus den Blöcken abgeleitet).
 * Blattnah: nur Schema, Config, Stadion-Preise und Liga-Helfer.
 */
import type { BlockKind, Club, ClubVenue, Facility, Ownership, StandValues, VenueBlock, VenueBuild, VenueSide, VenueTier, World } from '@ehm/schema';
import { FACILITIES } from '@ehm/schema';
import { VENUE as V } from '../../config/venue.ts';
import { ST } from '../../config/stadium.ts';
import { averagePrice, seatsOf } from '../stadium/prices.ts';
import { levelOfClub } from '../../base/index.ts';
import { cityClassOf } from '../../business/index.ts';

export const SIDES: VenueSide[] = ['N', 'S', 'W', 'E'];
export const TIERS: VenueTier[] = ['lower', 'upper'];
export const SIDE_LABEL: Record<VenueSide, string> = { N: 'Haupttribüne', S: 'Gegengerade', W: 'Westkurve', E: 'Ostkurve' };
export const TIER_LABEL: Record<VenueTier, string> = { lower: 'Unterrang', upper: 'Oberrang' };
export const KIND_LABEL: Record<BlockKind, string> = { standing: 'Stehplätze', seated: 'Sitzplätze' };
export const OWNERSHIP_LABEL: Record<Ownership, string> = { city: 'Städtische Halle (Mieter)', operator: 'Betreibergesellschaft (Mieter)', own: 'Eigene Halle' };
export const OWNERSHIP_HINT: Record<Ownership, string> = {
  city: 'Günstige Miete je Platz. Die Stadt trägt einen Teil jedes Ausbaus; mehr Plätze heißt mehr Miete.',
  operator: 'Moderne Arena, Miete je Platz höher. Tribünen, Komfort, VIP, Logen und Kioske entscheidet der Betreiber – ihr baut nur die Mannschaftsräume.',
  own: 'Keine Miete, dafür Unterhalt je Platz. Alle Ausbauten auf eigene Rechnung; Einnahmen aus Fremdveranstaltungen.',
};
export const FACILITY_LABEL: Record<Facility, string> = {
  vip: 'VIP-Bereich', kiosks: 'Gastronomie (Kioske)', press: 'Presseraum', homeLocker: 'Heimkabine', awayLocker: 'Gästekabine', medical: 'Medizinische Einrichtungen', gym: 'Kraft- und Fitnessraum',
};
/** Was jeder Raum später bewirken soll (Wirkungen legt Matthias nach S-02a fest; bis dahin nur Kosten) */
/** Was jeder Raum bewirkt (Entscheidungen Matthias 03.12.2026; Texte ohne Engine-Zahlen) */
export const FACILITY_HINT: Record<Facility, string> = {
  vip: 'Mehr Business-Plätze, Business-Gäste geben mehr aus, Sponsoren fühlen sich wohler, Business-Spieltage wirken stärker.',
  kiosks: 'Weniger Schlangen bei voller Halle (mehr Catering-Umsatz), besseres Catering-Angebot möglich, Pächter zahlen mehr.',
  press: 'Mehr Medieneinnahmen und etwas mehr Ansehen bei Sponsoren.',
  homeLocker: 'Profibedingungen: bessere Laune im Team, und Spieler kommen lieber zu euch.',
  awayLocker: 'Lizenzauflage der Liga. Genau auf dem Pflichtstandard ein kleiner Heimvorteil – darunter Strafe und keine Aufstiegslizenz.',
  medical: 'Verstärkt Physio und Arzt: kürzere Ausfälle, weniger Rückfälle, geringere Behandlungskosten.',
  gym: 'Verstärkt den Athletiktrainer: weniger Verletzungen und bessere Fortschritte bei Eislaufen, Kraft und Ausdauer.',
};
export const LEVEL_LABEL = ['Grundausstattung', 'ausgebaut', 'gut', 'top'];
/** Komfort: zieht Zuschauer an, Fans zahlen etwas mehr, mehr Ansehen bei Sponsoren */
export const COMFORT_HINT = 'Mehr Komfort lockt Zuschauer, die Fans akzeptieren etwas höhere Preise, und das Ansehen bei Sponsoren steigt.';
export const COMFORT_LABEL = ['einfach', 'Videowürfel & Beschallung', 'Komfortsitze & breite Umläufe', 'Premium: LED, Klima, Lichtanlage'];

export const isLong = (side: VenueSide) => side === 'N' || side === 'S';
export const blockId = (b: Pick<VenueBlock, 'side' | 'tier' | 'slot'>) => `${b.side}:${b.tier}:${b.slot}`;
export const blockLabel = (b: Pick<VenueBlock, 'side' | 'tier' | 'slot'>) => `${SIDE_LABEL[b.side]} ${TIER_LABEL[b.tier]} ${String.fromCharCode(65 + b.slot)}`;
/** Plätze eines neuen Blocks */
export const newBlockSeats = (side: VenueSide, tier: VenueTier, kind: BlockKind) =>
  Math.round(V.BLOCK_SEATS[tier][isLong(side) ? 'long' : 'end'] * (kind === 'seated' ? V.SEATED_FACTOR : 1));

const byLevel = (t: Record<number, number>, level: number) => t[level] ?? t[Math.max(...Object.keys(t).map(Number).filter((k) => k <= level))] ?? 1;

// ── Anlegen aus einer bestehenden Halle ─────────────────────────────────────

/** Reihenfolge der Steckplätze beim Anlegen: erst der ganze Unterrang, dann der Oberrang; je Rang von der Mitte der
 *  Längsseiten nach außen, abwechselnd Nord/Süd, danach die Kurven */
function slotOrder(): Pick<VenueBlock, 'side' | 'tier' | 'slot'>[] {
  const out: Pick<VenueBlock, 'side' | 'tier' | 'slot'>[] = [];
  const mid = (n: number) => Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2) || a - b);
  for (const tier of TIERS) {
    for (const slot of mid(V.SLOTS.N)) for (const side of ['N', 'S'] as VenueSide[]) out.push({ side, tier, slot });
    for (const slot of mid(V.SLOTS.W)) for (const side of ['W', 'E'] as VenueSide[]) out.push({ side, tier, slot });
  }
  return out;
}
/** Stehplätze zuerst in die Kurven, dann auf die Gegengerade, die Haupttribüne zuletzt */
const STANDING_PREF: Record<VenueSide, number> = { W: 0, E: 1, S: 2, N: 3 };

/**
 * Blöcke so anlegen, dass Steh- und Sitzplätze genau der bisherigen Halle entsprechen (keine Geldflüsse ändern sich):
 * Unterrang zuerst mit Standardgrößen, Rest in den Oberrang; sehr große Hallen strecken alle Blöcke.
 */
export function layoutBlocks(standing: number, seated: number): VenueBlock[] {
  const total = Math.max(1, standing + seated);
  const order = slotOrder();
  const std = (s: Pick<VenueBlock, 'side' | 'tier'>) => V.BLOCK_SEATS[s.tier][isLong(s.side) ? 'long' : 'end'];
  const full = order.reduce((t, s) => t + std(s), 0);
  const stretch = total > full ? total / full : 1;
  const sizes: { pos: Pick<VenueBlock, 'side' | 'tier' | 'slot'>; seats: number }[] = [];
  let rest = total;
  for (const pos of order) {
    if (rest <= 0) break;
    let n = Math.min(Math.round(std(pos) * stretch), rest);
    if (rest - n > 0 && rest - n < V.MIN_BLOCK) n = rest;
    sizes.push({ pos, seats: n });
    rest -= n;
  }
  if (rest > 0) sizes[sizes.length - 1].seats += rest;
  // Stehplätze verteilen (Kurven zuerst, Unterrang vor Oberrang). Der Block an der Grenze bekommt genau den Rest der
  // Stehplätze (ist der Rest kleiner als MIN_BLOCK, geht er an den vorigen Stehplatz-Block); der Überhang verteilt sich
  // anteilig auf die Sitzplatz-Blöcke – so bleiben Steh- und Sitzplätze exakt wie in der bisherigen Halle.
  const pref = [...sizes].sort((a, b) => STANDING_PREF[a.pos.side] - STANDING_PREF[b.pos.side] || (a.pos.tier === b.pos.tier ? 0 : a.pos.tier === 'lower' ? -1 : 1) || a.pos.slot - b.pos.slot);
  const kind = new Map<string, BlockKind>();
  const seats = new Map(sizes.map((s) => [blockId(s.pos), s.seats]));
  let need = standing, spill = 0, prev: string | null = null;
  for (const s of pref) {
    const id = blockId(s.pos);
    if (need <= 0) { kind.set(id, 'seated'); continue; }
    if (s.seats > need) {
      if (need < V.MIN_BLOCK && prev) { seats.set(prev, seats.get(prev)! + need); spill = -need; kind.set(id, 'seated'); }
      else { kind.set(id, 'standing'); spill = s.seats - need; seats.set(id, need); }
      need = 0;
      continue;
    }
    kind.set(id, 'standing');
    need -= s.seats;
    prev = id;
  }
  if (spill > 0 && !pref.some((s) => kind.get(blockId(s.pos)) === 'seated')) {
    // kleine Halle mit nur einem Block an der Grenze: Sitzplätze bekommen einen eigenen Block im nächsten freien Steckplatz
    const pos = order.find((p) => !seats.has(blockId(p)) && (p.tier === 'lower' || seats.has(blockId({ ...p, tier: 'lower' }))));
    if (pos) { sizes.push({ pos, seats: spill }); pref.push({ pos, seats: spill }); seats.set(blockId(pos), spill); kind.set(blockId(pos), 'seated'); spill = 0; }
  }
  if (spill) {
    // Überhang (positiv) bzw. Fehlbetrag (negativ, Rest wanderte zum Stehplatz-Block) anteilig auf die Sitzplatz-Blöcke
    const sit = pref.filter((s) => kind.get(blockId(s.pos)) === 'seated').map((s) => blockId(s.pos));
    const base = sit.reduce((t, id) => t + seats.get(id)!, 0);
    let left = spill;
    sit.forEach((id, i) => {
      const add = i === sit.length - 1 ? left : Math.round((spill * seats.get(id)!) / Math.max(1, base));
      seats.set(id, seats.get(id)! + add);
      left -= add;
    });
  }
  return sizes
    .map((s) => ({ ...s.pos, kind: kind.get(blockId(s.pos))!, seats: seats.get(blockId(s.pos))!, loges: 0 }))
    .filter((b) => b.seats > 0);
}

/** Startausstattung einer Halle (neue Welt, alte Spielstände, Nachrücker) */
export function startVenue(club: Club, level: number): ClubVenue {
  const seats = seatsOf(club);
  const ownership: Ownership = club.arena.capacity >= V.OPERATOR_FROM ? 'operator' : 'city';
  const lv = byLevel(V.START_FACILITY, level);
  const vip = V.START_VIP.filter((x) => seats.business >= x).length;
  // Kioske mindestens Stufe 1 (sonst fiele die Oberliga zwangsweise auf Basis-Catering zurück)
  const facilities = Object.fromEntries(FACILITIES.map((f) => [f, f === 'vip' ? vip : f === 'kiosks' ? Math.max(1, lv) : lv])) as ClubVenue['facilities'];
  return { ownership, blocks: layoutBlocks(seats.standing, seats.seated), businessSeats: seats.business, comfort: V.START_COMFORT[ownership], facilities, builds: [], loans: [], operatorRent: 0, licenceUntil: null, site: { pending: null, log: [], notices: [] } };
}

// ── Offene Plätze ──────────────────────────────────────────────────────────

/** Gesperrter Anteil eines Blocks durch laufende Baustellen */
export function closedShare(venue: ClubVenue, b: VenueBlock): number {
  let share = 0;
  for (const x of venue.builds) {
    const k = x.key.split(':');
    if (k[0] === 'convert' && `${k[1]}:${k[2]}:${k[3]}` === blockId(b)) share = 1;
    else if (k[0] === 'block' && k[2] === 'upper' && b.tier === 'lower' && k[1] === b.side && Number(k[3]) === b.slot) share = Math.max(share, V.CLOSE_UPPER);
    else if (k[0] === 'loges' && b.tier === 'lower' && k[1] === b.side && Number(k[2]) === b.slot) share = Math.max(share, V.CLOSE_LOGES);
  }
  return share;
}

/** Plätze je Bereich, die gerade nutzbar sind (Logen nicht – Saisonmiete, `arena/venue/loges.ts`) */
export function openSeats(venue: ClubVenue): StandValues {
  const out = { standing: 0, seated: 0, business: venue.businessSeats };
  for (const b of venue.blocks) {
    const open = Math.round(b.seats * (1 - closedShare(venue, b)));
    out[b.kind] += open;
  }
  return out;
}

/** Plätze der Halle ohne Sperren (Endausbau der fertigen Blöcke; Logen zählen nicht – sie werden für die Saison vermietet) */
export function totalSeats(venue: ClubVenue): number {
  return venue.blocks.reduce((t, b) => t + b.seats, 0) + venue.businessSeats;
}

/** `arena` aus den Blöcken ableiten (Kapazität, Plätze je Bereich, Durchschnittspreis) */
export function syncArena(club: Club): Club {
  if (!club.venue.blocks.length) return club;
  const seats = openSeats(club.venue);
  const capacity = Math.max(1, seats.standing + seats.seated + seats.business);
  const c = { ...club, arena: { ...club.arena, capacity, seats } };
  return { ...c, finances: { ...c.finances, ticketPrice: averagePrice(c) } };
}

/** Einwohnerklasse festhalten, bevor sich die Halle ändert (alte Spielstände schätzen sie sonst aus der Hallengröße) */
export const pinCity = (club: Club): Club => (club.location?.cityClass ? club : { ...club, location: { ...club.location, cityClass: cityClassOf(club), factor: club.location?.factor ?? null } });

/**
 * Alte Spielstände, neue Welten, Nachrücker und Datenwerkstatt: Blöcke aus der bisherigen Halle anlegen.
 * Ändert die Datenwerkstatt die Hallengröße (keine Baustelle), werden die Blöcke neu aufgeteilt; Räume und Besitz bleiben.
 */
export function ensureVenue(world: World): World {
  let changed = false;
  const clubs = world.clubs.map((c) => {
    if (!c.venue.blocks.length) {
      changed = true;
      let level = 2;
      try { level = levelOfClub(world, c.id); } catch { /* Verein ohne Liga */ }
      // Lizenzauflagen (S-02b): auch die neu angelegte Halle hat die Frist bis zum Ende der laufenden Saison (P-27: vorher `null` = ohne Ende)
      return syncArena({ ...c, venue: { ...startVenue(c, level), licenceUntil: world.season } });
    }
    if (!c.venue.builds.length) {
      const open = openSeats(c.venue);
      const sum = open.standing + open.seated + open.business;
      if (sum !== c.arena.capacity) {
        changed = true;
        const seats = seatsOf(c);
        return syncArena({ ...c, venue: { ...c.venue, blocks: layoutBlocks(seats.standing, seats.seated), businessSeats: seats.business } });
      }
    }
    // Lizenzauflagen (S-02b): Frist bis zum Ende der laufenden Saison (neue Welten, alte Spielstände)
    if (c.venue.licenceUntil == null) { changed = true; return { ...c, venue: { ...c.venue, licenceUntil: world.season } }; }
    return c;
  });
  return changed ? { ...world, clubs } : world;
}

/** Plätze einer neuen Halle nach Vereinstyp (Neubau) */
export function newArenaBlocks(club: Club, capacity: number): { blocks: VenueBlock[]; business: number } {
  const [st, , bu] = ST.SEAT_SPLIT[club.profile];
  const standing = Math.round(capacity * st), business = Math.round(capacity * bu);
  return { blocks: layoutBlocks(standing, capacity - standing - business), business };
}

/** Laufende Baustelle an einem Block bzw. Steckplatz (Schlüssel enthält Seite, Rang, Steckplatz) */
export function buildAt(venue: ClubVenue, side: VenueSide, tier: VenueTier, slot: number): VenueBuild | undefined {
  return venue.builds.find((x) => {
    const k = x.key.split(':');
    if (k[0] === 'block' || k[0] === 'convert') return k[1] === side && k[2] === tier && Number(k[3]) === slot;
    if (k[0] === 'loges') return tier === 'lower' && k[1] === side && Number(k[2]) === slot;
    return false;
  });
}
