/** Datenmodell: Spieler und Staff: Entwicklung, Statistik, Verletzungen */
import { z } from 'zod';
import { PlayerYouthSchema } from './youth.ts';
import { ConditionSchema, ContractSchema, GoalieAttributesSchema, HiddenAttributesSchema, PositionSchema, PsycheSchema, Rating, SkaterAttributesSchema, TraitSchema } from './basics.ts';

/** Entwicklungsverlauf eines Spielers */
export const PlayerDevSchema = z.object({
  /** Attributwerte zu Saisonbeginn (nach dem Sommerschritt) – Grundlage für die Entwicklungspfeile */
  ref: z.record(z.number()).default({}),
  /** Gesamtstärke (intern) je Monat, zuletzt die neuesten */
  history: z.array(z.object({ month: z.string(), ovr: z.number() })).default([]),
});
export type PlayerDev = z.infer<typeof PlayerDevSchema>;

export const StatLineSchema = z.object({
  clubId: z.string(),
  gp: z.number().int(),
  g: z.number().int(),
  a: z.number().int(),
  pim: z.number().int(),
  pm: z.number().int(),
  sog: z.number().int(),
  toi: z.number(),
  // Torhüter
  gs: z.number().int(),
  sa: z.number().int(),
  ga: z.number().int(),
  w: z.number().int(),
  so: z.number().int(),
  /** Spielernoten (L-02): Summe der Noten ×2 und Anzahl benoteter Spiele; fehlt bei älteren Spielständen */
  gr: z.number().int().optional(),
  gn: z.number().int().optional(),
  /** Three Stars (L-03): wie oft 1., 2. und 3. Stern; fehlt bei älteren Spielständen */
  s1: z.number().int().optional(),
  s2: z.number().int().optional(),
  s3: z.number().int().optional(),
});
export type StatLine = z.infer<typeof StatLineSchema>;

/** Statistik einer abgeschlossenen Saison (Karriere eines Spielers) */
export const CareerSeasonSchema = z.object({
  /** Startjahr der Saison (2026 = 2026/27) */
  season: z.number().int(),
  leagueId: z.string(),
  regular: StatLineSchema.nullable(),
  post: StatLineSchema.nullable(),
});
export type CareerSeason = z.infer<typeof CareerSeasonSchema>;

/** Verletzungen (Meilenstein 9) */
export const INJURY_KINDS = ['prellung', 'zerrung', 'leiste', 'ruecken', 'muskelfaser', 'gehirnerschuetterung', 'baender', 'bruch', 'schwer'] as const;
export const InjuryKindSchema = z.enum(INJURY_KINDS);
export type InjuryKind = z.infer<typeof InjuryKindSchema>;
export const InjurySchema = z.object({
  kind: InjuryKindSchema,
  /** Tag der Verletzung */
  date: z.string(),
  /** ab diesem Tag wieder voll fit */
  out: z.string(),
  /** ab diesem Tag angeschlagen einsetzbar (mit Abzug und Rückfallrisiko) */
  knock: z.string(),
  /** Prognose des Arztes in Tagen ab Verletzung (von–bis) */
  est: z.tuple([z.number().int(), z.number().int()]),
  /** Manager erlaubt den Einsatz, sobald der Spieler angeschlagen ist */
  play: z.boolean().default(false),
  /** Anzahl Rückfälle */
  relapses: z.number().int().default(0),
  /** im Spiel oder im Training/durch Überlastung */
  cause: z.enum(['game', 'training']),
  /** Gewählter Weg in der Phase „angeschlagen“ (P-25): einsetzen, warten, Aufbau mit dem Physio, Spezialklinik; fehlt = noch nicht entschieden */
  way: z.enum(['play', 'wait', 'physio', 'clinic']).optional(),
  /** Laufender Aufbau (P-25): Art, Beginn, Rückkehrtag ohne Aufbau und Verlängerung in Tagen (in `out` schon enthalten) */
  rehab: z.object({ kind: z.enum(['physio', 'clinic']), since: z.string(), out0: z.string(), ext: z.number().int() }).optional(),
});
export type Injury = z.infer<typeof InjurySchema>;

/** Förderlizenz eines Spielers (K-18 Stufe 2) */
export const LoanSchema = z.object({
  /** Einsatzverein (Kooperationspartner) */
  clubId: z.string(),
  /** Tag der Abgabe (Sperrfrist für den Rückruf zählt ab hier) */
  since: z.string(),
  /** O-40 (b): Gehaltsanteil des Partners (Hälfte, umgerechnet auf sein Gehaltsniveau); fehlt = `YOUNG.COOP_SALARY_SHARE` */
  share: z.number().optional(),
  /** Rückruf angekündigt: an diesem Tag kehrt der Spieler zum Stammverein zurück */
  recallOn: z.string().optional(),
  /** Eiszeit-Zusage, laufender Monat: Spiele des Partners, in denen er verfügbar war; davon gespielt; Eiszeit (Sekunden) */
  avail: z.number().int().optional(),
  gp: z.number().int().optional(),
  toi: z.number().optional(),
});
export type Loan = z.infer<typeof LoanSchema>;

export const PlayerSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  birthDate: z.string(), // ISO yyyy-mm-dd
  nationalities: z.array(z.string().length(2)).min(1), // ISO-Ländercodes
  position: PositionSchema,
  shoots: z.enum(['L', 'R']),
  /** Rückennummer (I-32): eindeutig je Verein, 1–98; fehlt bei vereinslosen Spielern und alten Spielständen (wird beim nächsten Tag vergeben) */
  number: z.number().int().min(1).max(98).optional(),
  /** Verein, für den die Rückennummer vergeben wurde (bei Doppelung nach einem Wechsel behält sie der bisherige Träger) */
  numberClub: z.string().optional(),
  /** Porträt (Nummer des Gesichts, fest ab Erzeugung); fehlt bei Spielern aus Spielständen vor der Erweiterung auf 400 Gesichter */
  face: z.number().int().positive().optional(),
  skater: SkaterAttributesSchema,
  goalie: GoalieAttributesSchema.optional(),
  hidden: HiddenAttributesSchema,
  /** Grundeigenschaften des Charakters (P-12) */
  psyche: PsycheSchema,
  condition: ConditionSchema,
  /** P-12 a7: gleitender Schnitt der Eiszeit in Minuten über die letzten Spiele seines Vereins (Tribüne = 0), null = noch keiner */
  iceAvg: z.number().nullable().default(null),
  /**
   * P-12 a8 Bindung an den aktuellen Verein (R15): langsamer Wert 0–100 und Beginn der Zugehörigkeit (Datum; bei Eigengewächsen
   * ab Eintritt in die Jugend). Wechselt der Verein, beginnt beides neu. null = noch nicht erfasst (Schalter aus)
   */
  bond: z.object({ clubId: z.string(), since: z.string(), value: z.number() }).nullable().default(null),
  /** P-12 a8 Fanliebling beim aktuellen Verein (R16); geht beim Wechsel verloren */
  fanFavorite: z.boolean().default(false),
  /** P-12 a8 Bester Freund (R17): Kennung des anderen Spielers, bleibt auch nach einem Wechsel */
  bestFriend: z.string().nullable().default(null),
  traits: z.array(TraitSchema),
  contract: ContractSchema.nullable(),
  /**
   * Förderlizenz (K-18 Stufe 2): Der Spieler steht beim Stammverein (`contract.clubId`) unter Vertrag und spielt beim Partner
   * (`loan.clubId` = Einsatzverein). Fehlt = spielt beim Vertragsverein. Nachschlagen nur über `playClubId` / `squadOf` (`core/update.ts`).
   */
  loan: LoanSchema.optional(),
  /** Partner, bei dem der Spieler in dieser Saison per Förderlizenz gespielt hat (Entwicklung: Eiszeit über beide Vereine, Saisonbewertung) */
  loanedTo: z.object({ clubId: z.string(), season: z.number().int() }).optional(),
  /** Als neuer Ausländer auf den Markt gekommen (Schicht 7): Saison, für die er kam; `star` = Superstar, der ohne Verein wieder geht */
  arrival: z.object({ season: z.number().int(), star: z.boolean().optional() }).optional(),
  /** Hat zur Saisonbilanz mitgeteilt, dass er nach dieser Saison aufhört bzw. in eine stärkere Liga geht (B-72). Bis zum 31. Juli gehört er noch seinem Verein */
  leaving: z.object({ season: z.number().int(), why: z.enum(['retire', 'abroad']) }).optional(),
  /** Ausbildungsentschädigung (K-18 Stufe 2, 5a), die für diesen Spieler schon gezahlt wurde (€) – sie fällt nur beim ersten Wechsel an */
  feePaid: z.number().optional(),
  /** Vorvertrag für die kommende Saison (bei anderem oder eigenem Verein) */
  nextContract: ContractSchema.nullable().default(null),
  dev: PlayerDevSchema.default({}),
  /** Nachwuchsspieler aus dem Jahrgang dieses Vereins, noch ohne Profivertrag */
  youthClub: z.string().nullable().default(null),
  /** Jugendspieler eines Manager-Vereins (S-01): Team, Kaderplanung, temporär hochgezogen; null = kein Jugendspieler */
  youth: PlayerYouthSchema.nullable().default(null),
  /** Statistik der abgeschlossenen Saisons (neueste zuletzt) */
  career: z.array(CareerSeasonSchema).default([]),
  /** Z-5: Tryout bei einem Verein (vereinslos, trainiert dort mit; andere Vereine können ihn verpflichten) */
  tryout: z.object({ clubId: z.string(), until: z.string() }).nullable().default(null),
  /** aktuelle Verletzung (null = gesund) */
  injury: InjurySchema.nullable().default(null),
  /** Verletzungshistorie (neueste zuletzt, höchstens 20) */
  injuries: z.array(z.object({ kind: InjuryKindSchema, date: z.string(), days: z.number().int() })).default([]),
  /** Sperre: Anzahl Spiele, die der Spieler noch aussetzen muss (z. B. vereinsinterne Sperre aus einem Ereignis) */
  suspended: z.number().int().min(0).default(0),
  /** Positionsumschulung (Fortschritt 0–1; bei 1 wechselt die Position) */
  retrain: z.object({ to: PositionSchema, progress: z.number(), since: z.string() }).nullable().default(null),
  /** Leistungsdaten vom Combine zum Trainingsauftakt (neueste zuletzt, höchstens 3) */
  combine: z.array(z.object({
    season: z.number().int(),
    /** 30-m-Sprint in Sekunden */
    sprint: z.number(),
    /** Wiederholungen Bankdrücken 80 kg */
    bench: z.number(),
    /** Ausdauer-Stufe (Pendellauf) */
    endurance: z.number(),
    /** Schussgeschwindigkeit km/h (Feldspieler) bzw. Reaktionszeit ms (Torhüter) */
    shot: z.number(),
  })).default([]),
});
export type Player = z.infer<typeof PlayerSchema>;

export const StaffRoleSchema = z.enum(['headCoach', 'assistantCoach', 'goalieCoach', 'scout', 'youthCoach', 'manager', 'doctor', 'physio', 'athleticsCoach', 'sponsorManager', 'equipmentManager', 'sportsDirector', 'psychologist']);
export type StaffRole = z.infer<typeof StaffRoleSchema>;

export const StaffSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  birthDate: z.string(),
  nationalities: z.array(z.string().length(2)).min(1),
  role: StaffRoleSchema,
  ratings: z.object({
    tactics: Rating,
    motivation: Rating,
    discipline: Rating,
    development: Rating,
    scouting: Rating,
    /** Medizin (Arzt, Physiotherapeut, Athletiktrainer) */
    medical: Rating.default(60),
    /** Vermarktung und Verhandlung (Geschäftsführer) */
    business: Rating.default(60),
  }),
  /** Grundeigenschaften des Charakters wie bei Spielern (P-12 R6) */
  psyche: PsycheSchema,
  traits: z.array(TraitSchema),
  /** Scouting-Region (nur Scouts) */
  region: z.string().optional(),
  contract: ContractSchema.nullable(),
});
export type Staff = z.infer<typeof StaffSchema>;
