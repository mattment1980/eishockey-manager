/** Datenmodell: Sommerpause */
import { z } from 'zod';

/** Kurzbericht zu einer Phase der Sommerpause (für den Verein des Managers) */
export const PhaseReportSchema = z.object({
  headline: z.string(),
  tone: z.enum(['good', 'mixed', 'bad', 'neutral']),
  /** Bewertungszeilen, z. B. „Sportlich – gut – Ziel Halbfinale erreicht“ */
  lines: z.array(z.object({ label: z.string(), value: z.string(), tone: z.enum(['good', 'mixed', 'bad', 'neutral']), note: z.string().optional(), players: z.array(z.string()).optional(), tags: z.array(z.string()).optional() })),
  notes: z.array(z.string()),
});
export type PhaseReport = z.infer<typeof PhaseReportSchema>;

/** Ergebnis einer Antwort (Gespräch, Pressekonferenz, Camp-Ereignis) */
export const ChoiceResultSchema = z.object({ answer: z.string(), outcome: z.string(), tone: z.enum(['good', 'mixed', 'bad', 'neutral']).default('neutral') });

export const SummerShowSchema = z.object({
  /** Fanwahl „Spieler der Saison“ (ausgezählt) */
  fanVote: z.string().nullable().default(null),
  auction: z.object({
    purpose: z.enum(['club', 'charity']),
    results: z.array(z.object({ playerId: z.string(), amount: z.number() })),
  }).nullable().default(null),
  /** verabschiedete Spieler (Ehrenrunde) */
  farewells: z.array(z.string()).default([]),
});

export const BoardMeetingSchema = z.object({
  /** gewähltes Paket (null = offen) */
  pkg: z.string().nullable().default(null),
  /** Faktor auf den Gehaltsrahmen der neuen Saison */
  salaryFactor: z.number().default(1),
  /** Verschiebung des Saisonziels (Stufen) */
  goalShift: z.number().int().default(0),
  /** Zuschuss der Gesellschafter (€) zum Saisonstart */
  grant: z.number().default(0),
  negotiated: z.enum(['no', 'won', 'lost']).default('no'),
  /** Urlaub: Ruhe oder Sommerpläne */
  vacation: z.enum(['rest', 'plans']).nullable().default(null),
  /** Ultimatum gestellt */
  ultimatum: z.boolean().default(false),
  outcome: z.string().nullable().default(null),
});

export const MediaDaySchema = z.object({
  /** Pressekonferenz: Frage-ID → Antwort */
  press: z.record(ChoiceResultSchema).default({}),
  jersey: ChoiceResultSchema.nullable().default(null),
});

export const CampSchema = z.object({
  choice: z.string().nullable().default(null),
  weeks: z.number().int().default(1),
  /** Ereignisse im Camp */
  events: z.array(z.object({ id: z.string(), subject: z.string().nullable().default(null), result: ChoiceResultSchema.nullable().default(null) })).default([]),
});

/** Saison-Exit-Gespräch mit einem Spieler (Sommerpause, Phase Kaderplanung) */
export const ExitTalkSchema = z.object({
  playerId: z.string(),
  /** Anliegen des Spielers */
  topic: z.string(),
  /** gewählte Antwort (null = offen) */
  answer: z.string().nullable().default(null),
  /** Ergebnis als Meldung */
  outcome: z.string().nullable().default(null),
  tone: z.enum(['good', 'mixed', 'bad', 'neutral']).default('neutral'),
  /** Faktor auf den Sommer-Entwicklungsschritt (1 = neutral) */
  dev: z.number().default(1),
  /** Moral-Veränderung zum Saisonstart */
  startMorale: z.number().default(0),
  /** Antwort hat der Co-Trainer gegeben */
  byCoach: z.boolean().default(false),
});
export type ExitTalk = z.infer<typeof ExitTalkSchema>;

/** Testspiel in der Vorbereitung */
export const TestGameSchema = z.object({
  id: z.string(),
  date: z.string(),
  opponent: z.string(),
  home: z.boolean(),
  result: z.object({ score: z.tuple([z.number().int(), z.number().int()]), decidedIn: z.enum(['REG', 'OT', 'SO']) }).nullable().default(null),
  /** Zuschauer (nur Heimspiel) */
  attendance: z.number().int().default(0),
});
export type TestGame = z.infer<typeof TestGameSchema>;

/** Tag der Leistungstests: Ergebnis des Sommerschritts für den Verein des Managers */
export const TestDaySchema = z.object({
  clubId: z.string(),
  /** schon angesehen? */
  seen: z.boolean(),
  lines: z.array(z.object({
    playerId: z.string(),
    /** Gesamtstärke vorher/nachher (intern) */
    before: z.number(),
    after: z.number(),
    jump: z.boolean(),
    /** Veränderung je Attribut (intern), Torhüterwerte mit Präfix „g.“ */
    attrs: z.record(z.number()),
  })),
});
export type TestDay = z.infer<typeof TestDaySchema>;

/** Zustand der Sommerpause */
export const OffseasonSchema = z.object({
  phase: z.number().int().min(0),
  testDay: TestDaySchema.optional(),
  /** Kurzberichte je Phase (Schlüssel = Phasen-ID, z. B. „review“) */
  reports: z.record(PhaseReportSchema).default({}),
  /** Saison-Exit-Gespräche des Managers (Spieler-ID → Gespräch) */
  talks: z.record(ExitTalkSchema).default({}),
  /** Testspiele des Managers */
  tests: z.array(TestGameSchema).default([]),
  /** Saisonfinale: Fanwahl, Trikotversteigerung, Verabschiedungen */
  show: SummerShowSchema.default({}),
  /** Vorstandssitzung: Paket, Nachverhandlung, Urlaub */
  board: BoardMeetingSchema.default({}),
  /** Medientag: Pressekonferenz, Trikotvorstellung */
  media: MediaDaySchema.default({}),
  /** Trainingslager: Wahl, Dauer, Ereignisse */
  camp: CampSchema.default({}),
  /** Sommerpläne: Spieler-ID → Schwerpunkt (fehlt = ausgewogen) */
  plans: z.record(z.string()).default({}),
  /** Staff-Vertragsgespräche: Staff-IDs, deren auslaufende Verträge der Manager nicht verlängert */
  staffLeave: z.array(z.string()).default([]),
  /** Kapitänswahl für die neue Saison ist erfolgt (Kaderplanung) */
  captainSet: z.boolean().default(false),
  /** Neue Liga mit weniger Ausländerlizenzen: Spieler-IDs, die der Manager abgibt (Kaderplanung) */
  importRelease: z.array(z.string()).default([]),
  /** Kader aller Vereine bei Saisonende (für Zu- und Abgänge in der Saisonvorschau) */
  rosters: z.record(z.array(z.string())).default({}),
});
export type Offseason = z.infer<typeof OffseasonSchema>;
