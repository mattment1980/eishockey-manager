import { ensureAcademy } from './academyYear.ts';
import { ensureStaff, ensureLeagueSystem } from './generator.ts';
import { WorldSchema, SCHEMA_VERSION, type World } from '@ehm/schema';
import { seedChemistry, seedFamiliarity, seedDevRef, Rng, ensureSponsors, ensureStadium } from '@ehm/core';

/**
 * Während der Entwicklung keine Migrationen (Matthias 04.12.2026): Spielstände und Vorlagen mit anderer Formatversion
 * werden nicht geladen. Die frühere Umrechnungskette (Formate 1–25) ist entfernt (04.12.2026); mit der Freigabe für Tester
 * beginnt die Migration neu beim dann aktuellen Format.
 */
export const OUTDATED_SAVE = 'Veralteter Spielstand, bitte neues Spiel starten';

/** Spielstand bzw. Vorlage hat eine andere Formatversion */
export function isOutdated(raw: unknown): boolean {
  return !!raw && typeof raw === 'object' && (raw as { schemaVersion?: unknown }).schemaVersion !== SCHEMA_VERSION;
}

/** Alte Spielstände: Reihen bekommen eine Anfangschemie (vor v6), Vereine eine Taktik-Eingespieltheit (vor v7) */
export function ensureChemistry(world: World): World {
  // medizinische Abteilung und Staff-Markt (ab v13)
  let w = ensureAcademy(ensureStadium(ensureSponsors(ensureStaff(devRefIfNone(seedFamiliarity(ensureLeagueSystem(world))), false))));
  if (Object.keys(w.chemistry).length > 0) return w;
  const rng = new Rng(w.seed + 606);
  w = seedChemistry(w, () => rng.next());
  return w;
}

/**
 * Entwicklungsbezug (Stand zu Saisonbeginn) nur setzen, wenn er bei allen Spielern fehlt (alte Spielstände, Vorlagen). In einem laufenden
 * Spiel haben Spieler, die in der Saison entstanden sind, ehrlich keinen – Laden darf das nicht ändern (P-27 V8, Rundreise).
 */
const devRefIfNone = (world: World): World => (world.players.some((p) => Object.keys(p.dev.ref).length) ? world : seedDevRef(world));

/** Welt als JSON exportieren (Grundlage für Datenpakete und Spielstände). */
/** Spielstand als Datei: kompakt ohne Einrückung (eingerückt wäre er ≈ 2,4× so groß, Review 3 / X-10) */
export function exportWorldJson(world: World): string {
  return JSON.stringify(world);
}

export type ImportResult =
  | { ok: true; world: World }
  | { ok: false; errors: string[] };

/** Kennung der Feedback-Datei (Hilfe › Feedback senden) */
export const FEEDBACK_FORMAT = 'phm-feedback';

export interface FeedbackInfo {
  description: string;
  category: string;
  /** Reiter bzw. Bildschirm beim Absenden */
  screen: string;
  /** Browser und Fenstergröße */
  device: string;
  /** Zeitpunkt (ISO) */
  created: string;
}

/** Feedback-Datei: Beschreibung oben (lesbar), Spielstand darunter (über „Spiel laden“ direkt ladbar) */
export function feedbackJson(world: World, info: FeedbackInfo): string {
  // Kopf eingerückt (lesbar), Spielstand kompakt (X-10)
  const head = JSON.stringify({ format: FEEDBACK_FORMAT, ...info, schemaVersion: world.schemaVersion, gameDate: world.date }, null, 1);
  return `${head.slice(0, -2)},\n "world": ${JSON.stringify(world)}\n}`;
}

/** Welt aus JSON importieren und gegen das Schema prüfen (auch aus einer Feedback-Datei). */
export function importWorldJson(json: string): ImportResult {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch (e) {
    return { ok: false, errors: [`Ungültiges JSON: ${(e as Error).message}`] };
  }
  // Feedback-Datei der Tester (Beschreibung + Spielstand): den enthaltenen Spielstand laden
  if (raw && typeof raw === 'object' && (raw as { format?: unknown }).format === FEEDBACK_FORMAT) raw = (raw as { world?: unknown }).world;
  if (isOutdated(raw)) return { ok: false, errors: [OUTDATED_SAVE] };
  const parsed = WorldSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.slice(0, 50).map((i) => `${i.path.join('.') || '(Wurzel)'}: ${i.message}`),
    };
  }
  const world = ensureChemistry(parsed.data);
  const errors = checkReferences(world);
  return errors.length ? { ok: false, errors } : { ok: true, world };
}

/** Querverweise prüfen (Vereine, Ligen, Verträge, Aufstellungen). */
export function checkReferences(world: World): string[] {
  const errors: string[] = [];
  const leagueIds = new Set(world.leagues.map((l) => l.id));
  const countryIds = new Set(world.countries.map((c) => c.id));
  const clubIds = new Set(world.clubs.map((c) => c.id));
  const playerIds = new Set<string>();
  for (const p of world.players) {
    if (playerIds.has(p.id)) errors.push(`Spieler-ID doppelt: ${p.id}`);
    playerIds.add(p.id);
    if (p.contract && !clubIds.has(p.contract.clubId)) errors.push(`Spieler ${p.id}: unbekannter Verein ${p.contract.clubId}`);
    if (p.position === 'G' && !p.goalie) errors.push(`Torhüter ${p.id} ohne Torhüterwerte`);
  }
  for (const l of world.leagues) if (!countryIds.has(l.countryId)) errors.push(`Liga ${l.id}: unbekanntes Land ${l.countryId}`);
  for (const c of world.clubs) {
    if (!leagueIds.has(c.leagueId)) errors.push(`Verein ${c.id}: unbekannte Liga ${c.leagueId}`);
    if (c.matchplan) {
      const ids = [...c.matchplan.forwardLines.flat(), ...c.matchplan.defensePairs.flat(), ...c.matchplan.goalies];
      for (const id of ids) if (!playerIds.has(id)) errors.push(`Verein ${c.id}: Aufstellung enthält unbekannten Spieler ${id}`);
    }
  }
  return errors;
}
