/** Datenmodell: Events: Stimmung, Termine, Zufallsereignisse */
import { z } from 'zod';

/** Stimmung im Umfeld des Vereins (0–100, 50 = normal) */
export const ClubMoodSchema = z.object({
  fans: z.number().default(50),
  sponsors: z.number().default(50),
});

export const EventLogSchema = z.object({
  date: z.string(),
  defId: z.string(),
  title: z.string(),
  text: z.string(),
  tone: z.enum(['good', 'mixed', 'bad', 'neutral']),
  /** P-12 b3a: öffentlich mit Schwall im Social-Media-Feed (Darstellung „Feed“ oder durchgesickert) */
  loud: z.boolean().optional(),
  /** P-12 b5c: Kabinen-Anlass ist durchgesickert (für Fragen der Presse) */
  leaked: z.boolean().optional(),
});
export type EventLog = z.infer<typeof EventLogSchema>;

/** Ein geplanter Termin */
export const TerminPlanSchema = z.object({
  id: z.string(),
  option: z.string().optional(),
  subject: z.string().optional(),
  /** Sponsor-Pflichttermin: für diesen Vertrag (ID) */
  sponsor: z.string().optional(),
  /** Tag (ISO-Datum) in der geplanten Woche; ohne Tag verteilt das Spiel selbst (alte Spielstände) */
  day: z.string().optional(),
});
export type TerminPlan = z.infer<typeof TerminPlanSchema>;

export const ClubEventsSchema = z.object({
  /** geplante Termine für die nächste Woche (ersetzen je eine Trainingseinheit, außer an trainingsfreien Tagen) */
  plan: z.array(TerminPlanSchema).default([]),
  /** Woche (Montag), deren Termine und Zufallsereignis bereits ausgewertet sind */
  week: z.string().nullable().default(null),
  /** durchgeführte Termine und Ereignisse (für Abnutzung und Pausen); P-12 b3a: gewählte Antwort, Beteiligte, als Popup gezeigt */
  done: z.array(z.object({
    id: z.string(), date: z.string(),
    option: z.string().optional(), subjects: z.array(z.string()).optional(), popup: z.boolean().optional(),
  })).default([]),
  /** Zufallsereignis, das auf eine Entscheidung wartet */
  pending: z.object({ defId: z.string(), date: z.string(), subjects: z.array(z.string()) }).nullable().default(null),
  /** Ergebnisse (neueste zuerst) */
  log: z.array(EventLogSchema).default([]),
  /** Zuschauerbonus für die nächsten Heimspiele */
  attendance: z.object({ pct: z.number(), games: z.number().int() }).nullable().default(null),
  /** „Spiel der Saison“: dieses Spiel mit Zusatzantrieb, danach eine Delle */
  gameOfSeason: z.string().nullable().default(null),
  /**
   * P-12 b3a: Zusagen mit Prüfung (z. B. Ziele bekräftigt, Gegenleistung, Wunschspieler): Art, Zielwert, Frist; bei Bruch bzw. Erfüllung
   * gilt das Ergebnis `breakOutcome`/`keepOutcome` der Antwort `option` des Events `defId`
   */
  pledges: z.array(z.object({
    defId: z.string(), option: z.string(), kind: z.enum(['wins', 'goals', 'signing']), target: z.number(),
    from: z.string(), until: z.string(), subject: z.string().optional(),
  })).default([]),
  /** P-12 b4: vereinbarte Mannschaftsprämie für die Playoffs dieser Saison (Faktor auf die Anteile je Runde, R14) */
  playoffBonus: z.object({ season: z.number().int(), factor: z.number() }).nullable().default(null),
  /** P-12 b5c: laufende Pressekonferenz – Fragen (Event-Kennung und Beteiligte) und schon beantwortete */
  /** P-12 12c: Ruhe im Verein der letzten Wochen (gerundet, neuester zuletzt) – nur für Trendpfeil und Verlauf in der Anzeige */
  calmLog: z.array(z.number()).default([]),
  press: z.object({ date: z.string(), questions: z.array(z.object({ id: z.string(), subjects: z.array(z.string()) })), answered: z.array(z.string()) }).nullable().default(null),
  /** P-12 b5b: Trainerwechsel – Entlassungen des Cheftrainers (Daten, für 3 Jahre rollierend) und Einstand des aktuellen Cheftrainers */
  coaching: z.object({ changes: z.array(z.string()).default([]), since: z.string().nullable().default(null), prev: z.string().nullable().default(null) }).default({ changes: [], since: null, prev: null }),
  /** P-12 b3a: Kader der Vorwoche (für ausgelöste Anlässe: Abgang, Wiedersehen) */
  squad: z.array(z.string()).default([]),
  /** P-12 b3a: Vereinsregeln dieser Saison (z. B. Strafenkatalog), als Bedingung lesbar */
  rules: z.array(z.object({ id: z.string(), season: z.number().int() })).default([]),
});
export type ClubEvents = z.infer<typeof ClubEventsSchema>;

export const ClubProfileSchema = z.enum(['tradition', 'corporate', 'patron', 'development', 'promoted']);
export type ClubProfile = z.infer<typeof ClubProfileSchema>;
