import { ensureAcademy } from './academy.ts';
import { ensureStaff, ensureLeagueSystem } from './generator.ts';
import { LEAGUE_2, REGION_L2 } from './leagueSystem.ts';
import { WorldSchema, SCHEMA_VERSION, type World } from '@ehm/schema';
import { defaultRules, seedChemistry, seedFamiliarity, seedDevRef, Rng, ensureSponsors, ensureStadium } from '@ehm/core';

/**
 * Während der Entwicklung keine Migrationen (Matthias 04.12.2026): Spielstände und Vorlagen mit anderer Formatversion
 * werden nicht geladen. Bis zur Freigabe für Tester; danach wieder Migration (`migrateWorld`).
 */
export const OUTDATED_SAVE = 'Veralteter Spielstand, bitte neues Spiel starten';

/** Spielstand bzw. Vorlage hat eine andere Formatversion */
export function isOutdated(raw: unknown): boolean {
  return !!raw && typeof raw === 'object' && (raw as { schemaVersion?: unknown }).schemaVersion !== SCHEMA_VERSION;
}

/** Ältere Spielstände auf das aktuelle Format heben (ruht während der Entwicklung, siehe OUTDATED_SAVE). */
export function migrateWorld(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const w = { ...(raw as Record<string, unknown>) };
  if (w.schemaVersion === 1) {
    w.schemaVersion = 2;
    w.competition = null;
  }
  if (w.schemaVersion === 2) {
    w.schemaVersion = 3;
    w.competition = null; // Saison wird mit Terminen neu angelegt
    w.scouting = {};
    if (Array.isArray(w.clubs)) w.clubs = ((w.clubs as Record<string, unknown>[])).map((c) => ({
      ...c,
      seasonGoal: null,
      finances: { ticketPrice: 20, sponsorIncome: 0, mediaIncome: 0, salaryBudget: 0, ledger: [], attendance: [], ...(c.finances as object) },
    }));
  }
  if (w.schemaVersion === 3) {
    // Vertragsfelder und Markt werden über Standardwerte des Schemas ergänzt
    w.schemaVersion = 4;
  }
  if (w.schemaVersion === 4) {
    // Special Teams und Matchups über Standardwerte; Coaching-Regeln mit Standardvorlagen vorbelegen
    w.schemaVersion = 5;
    if (Array.isArray(w.clubs)) {
      w.clubs = (w.clubs as Record<string, unknown>[]).map((c) => {
        const mp = c.matchplan as Record<string, unknown> | null;
        return mp && !mp.rules ? { ...c, matchplan: { ...mp, rules: defaultRules() } } : c;
      });
    }
  }
  if (w.schemaVersion === 5) {
    // Kapitän über Standardwert; Chemie wird nach dem Parsen gesät
    w.schemaVersion = 6;
  }
  if (w.schemaVersion === 6) {
    // Taktik-Eingespieltheit und Sommerpause über Standardwerte; Startwerte werden nach dem Parsen gesetzt
    w.schemaVersion = 7;
  }
  if (w.schemaVersion === 7) {
    // Entwicklungsverlauf und Nachwuchs-Kennzeichen über Standardwerte
    w.schemaVersion = 8;
  }
  if (w.schemaVersion === 8) {
    // Tag der Leistungstests: optionales Feld in der Sommerpause
    w.schemaVersion = 9;
  }
  if (w.schemaVersion === 9) {
    // Phasenberichte der Sommerpause über Standardwert
    w.schemaVersion = 10;
  }
  if (w.schemaVersion === 10) {
    // Training je Verein über Standardwert (Co-Trainer plant)
    w.schemaVersion = 11;
  }
  if (w.schemaVersion === 11) {
    // Saisonarchiv und Spielerkarriere über Standardwerte
    w.schemaVersion = 12;
  }
  if (w.schemaVersion === 12) {
    // Verletzungen und medizinische Abteilung: Standardwerte; Staff wird beim Laden ergänzt (ensureChemistry)
    w.schemaVersion = 13;
  }
  if (w.schemaVersion === 13) {
    // Events: Fanstimmung, Sponsorenzufriedenheit und Termine über Standardwerte
    w.schemaVersion = 14;
  }
  if (w.schemaVersion === 14) {
    // Sponsoring: Verträge werden beim Laden angelegt (ensureChemistry → ensureSponsors)
    w.schemaVersion = 15;
  }
  if (w.schemaVersion === 15) {
    // Stadionbetrieb: Standardwerte; Platzaufteilung und Rivalen beim Laden (ensureChemistry → ensureStadium)
    w.schemaVersion = 16;
  }
  if (w.schemaVersion === 16) {
    // Sommerpause: Phase „Transfermarkt“ entfällt (Index 3) – spätere Phasen rücken eins nach vorn
    const off = w.offseason as { phase?: number } | null | undefined;
    if (off && typeof off.phase === 'number' && off.phase >= 3) w.offseason = { ...off, phase: off.phase - 1 };
    w.schemaVersion = 17;
  }
  if (w.schemaVersion === 17) {
    // Sommer 2: Saisonfinale, Vorstandssitzung, Medientag, Trainingslager, Dauerkarten (Standardwerte)
    w.schemaVersion = 18;
  }
  if (w.schemaVersion === 18) {
    // Sommer 3: Sommerpläne, Positionsumschulung, Combine (Standardwerte)
    w.schemaVersion = 19;
  }
  if (w.schemaVersion === 19) {
    // Abstimmung 29.11.2026: Standardregel „Torhüter raus“ 2,5 statt 1,5 Minuten vor Schluss (nur unveränderte Vorlagen)
    for (const c of (w.clubs as { matchplan?: { rules?: { id: string; conditions: { type: string; minutes?: number }[] }[] } }[]) ?? []) {
      for (const r of c.matchplan?.rules ?? []) {
        if (r.id !== 'tpl-empty-net') continue;
        for (const cd of r.conditions) if (cd.type === 'lastMinutes' && cd.minutes === 1.5) cd.minutes = 2.5;
      }
    }
    w.schemaVersion = 20;
  }
  if (w.schemaVersion === 20) {
    // Lücken 29.11.2026: Sperren, Staff-Vertragsgespräche, Kapitänswahl in der Kaderplanung (Standardwerte)
    w.schemaVersion = 21;
  }
  if (w.schemaVersion === 21) {
    // Ligensystem (29.11.2026): mehrere Wettbewerbe; die bisherige Liga wird zur 2. Hockey-Bundesliga.
    // Neue Ligen und Vereine ergänzt ensureLeagueSystem nach dem Parsen (Spielbetrieb ab der nächsten Saison).
    const comp = w.competition as Record<string, unknown> | null | undefined;
    w.competitions = comp ? [comp] : [];
    delete w.competition;
    if (Array.isArray(w.leagues)) {
      w.leagues = (w.leagues as Record<string, unknown>[]).map((l) => (l.id === LEAGUE_2.id ? { ...LEAGUE_2, format: { ...LEAGUE_2.format, ...(l.format as object) } } : l));
    }
    if (Array.isArray(w.clubs)) {
      w.clubs = (w.clubs as Record<string, unknown>[]).map((c) => ({ ...c, region: c.region ?? REGION_L2[String(c.shortName)] ?? 'south' }));
    }
    w.schemaVersion = 22;
  }
  if (w.schemaVersion === 22) {
    // S-01 Jugendarbeit: Akademie, Jugendspieler, Nachwuchsligen (Standardwerte; Ausstattung und Kader setzt ensureAcademy nach dem Parsen)
    w.schemaVersion = 23;
  }
  if (w.schemaVersion === 23) {
    // S-02a Halle & Ausbau: Blöcke, Räume und Besitzmodell legt ensureStadium → ensureVenue aus der bisherigen Halle an
    w.schemaVersion = 24;
  }
  if (w.schemaVersion === 24) {
    // S-02b Betrieb & Geschäftsstelle: Standardwerte; die bisherige Marketing-Stufe wird zur Stufe der Abteilung Marketing
    if (Array.isArray(w.clubs)) {
      w.clubs = (w.clubs as Record<string, unknown>[]).map((c) => {
        const mk = (c.investments as { marketing?: string } | undefined)?.marketing;
        return c.business || !mk ? c : { ...c, business: { office: { marketing: mk } } };
      });
    }
    w.schemaVersion = 25;
  }
  void SCHEMA_VERSION;
  return w;
}

/** Alte Spielstände: Reihen bekommen eine Anfangschemie (vor v6), Vereine eine Taktik-Eingespieltheit (vor v7) */
export function ensureChemistry(world: World): World {
  // medizinische Abteilung und Staff-Markt (ab v13)
  let w = ensureAcademy(ensureStadium(ensureSponsors(ensureStaff(seedDevRef(seedFamiliarity(ensureLeagueSystem(world)))))));
  if (Object.keys(w.chemistry).length > 0) return w;
  const rng = new Rng(w.seed + 606);
  w = seedChemistry(w, () => rng.next());
  return w;
}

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
  const parsed = WorldSchema.safeParse(migrateWorld(raw));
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
