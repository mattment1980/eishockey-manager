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
  /** alt (Wochen); seit Z-2b zählen Start und Tage */
  weeks: z.number().int().default(1),
  /** erster Tag im Trainingslager (frei ab 08.08.) */
  start: z.string().nullable().default(null),
  /** Dauer in Tagen (1–14) */
  days: z.number().int().min(1).max(14).default(7),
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
  /** Sommer-Motivation aus dem Anliegen (Faktor, 1 = neutral) – wirkt auf den Leistungstest am 01.08. */
  drive: z.number().default(1),
  /** Moral-Veränderung zum Saisonstart (Anliegen) */
  startMorale: z.number().default(0),
  /** Antwort hat der Co-Trainer gegeben */
  byCoach: z.boolean().default(false),
  /** Z-3: Rückblick auf die Saisonbewertung – Thema (z. B. „r_up“), Antwort, Ergebnis, Ton, Moral und Sommer-Motivation */
  review: z.string().nullable().default(null),
  reviewAnswer: z.string().nullable().default(null),
  reviewOutcome: z.string().nullable().default(null),
  reviewTone: z.enum(['good', 'mixed', 'bad', 'neutral']).default('neutral'),
  reviewMorale: z.number().default(0),
  reviewDrive: z.number().default(1),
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

/**
 * Entwicklungsbericht für den Verein des Managers (Z-3, zwei Schritte): Saisonbewertung (Eishockey-Werte, aufgedeckt mit den
 * Exit-Gesprächen) bzw. Tag der Leistungstests am 01.08. (Athletik, aufgedeckt mit dem Combine).
 */
export const TestDaySchema = z.object({
  clubId: z.string(),
  /** 'review' = Saisonbewertung, 'athletic' = Leistungstest am 01.08. */
  kind: z.enum(['review', 'athletic']).default('athletic'),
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
    /** Saisonbewertung: Notenschnitt (null = zu wenige Noten) und Zahl der benoteten Spiele */
    grade: z.number().nullable().default(null),
    games: z.number().int().default(0),
    /** Saisonbewertung: Leistung deutlich über bzw. unter dem Ligaschnitt */
    verdict: z.enum(['limit', 'flop']).nullable().default(null),
    /** Gründe als Kürzel (Anzeige: Kommentar des Trainers), z. B. „noten+“, „eiszeit-“, „alter“, „plan:kraft“, „motiviert“ */
    reasons: z.array(z.string()).default([]),
  })),
});
export type TestDay = z.infer<typeof TestDaySchema>;

/** Sommerpause eines Vereins (Z-2b, Zustand je Verein statt auf der Welt): Entscheidungen und Ergebnisse des Managers */
export const ClubSummerSchema = z.object({
  /** Tag der Leistungstests am 01.08. (Athletik, Anzeige mit dem Combine) */
  testDay: TestDaySchema.optional(),
  /** Saisonbewertung (Eishockey-Werte, Anzeige mit den Exit-Gesprächen) – Z-3 */
  review: TestDaySchema.optional(),
  /** Kurzberichte je Phase (Schlüssel = Phasen-ID, z. B. „review“) */
  reports: z.record(PhaseReportSchema).default({}),
  /** Saison-Exit-Gespräche (Spieler-ID → Gespräch) */
  talks: z.record(ExitTalkSchema).default({}),
  /** Testspiele (bleiben bis zum Saisonstart, auch nach dem Ende der Sommerpause) */
  tests: z.array(TestGameSchema).default([]),
  /** Saisonfinale: Fanwahl, Trikotversteigerung, Verabschiedungen */
  show: SummerShowSchema.default({}),
  /** Vorstandssitzung: Paket, Nachverhandlung, Urlaub */
  board: BoardMeetingSchema.default({}),
  /** Medientag: Pressekonferenz, Trikotvorstellung */
  media: MediaDaySchema.default({}),
  /** Trainingslager: Wahl, Start, Tage, Ereignisse */
  camp: CampSchema.default({}),
  /** Z-6: Sommer-Termine, deren Fenster der Manager gesehen hat (Schlüssel „Datum:Termin“) */
  seen: z.array(z.string()).default([]),
  /** Z-6: Termine, die Feed und Meldungen schon kommentiert haben (Schlüssel wie `seen`) */
  echoed: z.array(z.string()).default([]),
  /** Sommerpläne: Spieler-ID → Schwerpunkt (fehlt = ausgewogen) */
  plans: z.record(z.string()).default({}),
  /** Staff-Vertragsgespräche: Staff-IDs, deren auslaufende Verträge nicht verlängert werden */
  staffLeave: z.array(z.string()).default([]),
  /** Kapitänswahl für die neue Saison ist erfolgt */
  captainSet: z.boolean().default(false),
  /** Neue Liga mit weniger Ausländerlizenzen: Spieler-IDs, die abgegeben werden */
  importRelease: z.array(z.string()).default([]),
  /** Urlaubspost: Datum, ab dem die Zusammenfassung gesammelt wird (beim Sprung über ≈ 2 Wochen) */
  away: z.string().optional(),
});
export type ClubSummer = z.infer<typeof ClubSummerSchema>;

/** Zustand der Sommerpause (ligaweit); was ein Manager entscheidet, liegt je Verein in `Club.summer` */
export const OffseasonSchema = z.object({
  phase: z.number().int().min(0),
  /** Kader aller Vereine bei Saisonende (für Zu- und Abgänge in der Saisonvorschau) */
  rosters: z.record(z.array(z.string())).default({}),
});
export type Offseason = z.infer<typeof OffseasonSchema>;
