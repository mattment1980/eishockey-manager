/** Datenmodell: Verein, Liga, Land, Manager */
import { z } from 'zod';
import { ClubAcademySchema } from './youth.ts';
import { Percent, PositionSchema } from './basics.ts';
import { ClubEventsSchema, ClubMoodSchema, ClubProfileSchema } from './events.ts';
import { MatchplanSchema } from './matchplan.ts';
import { ClubSponsorsSchema } from './sponsors.ts';
import { ClubStadiumSchema, StandValuesSchema } from './stadium.ts';
import { ClubVenueSchema } from './venue.ts';
import { ClubGroundsSchema, ClubHallSchema } from './grounds.ts';
import { ClubAgentsSchema } from './market.ts';
import { ClubBusinessSchema } from './business.ts';
import { TrainingSchema, RotationSchema, LoadLevelSchema, ShortCampSchema } from './training.ts';
import { ClubSummerSchema } from './offseason.ts';
import { ClubFeedSchema } from './feed.ts';
import { ClubMagazineSchema } from './magazine.ts';

/** Region für zweigleisige Ligen (Oberliga Nord/Süd) */
export const RegionSchema = z.enum(['north', 'south']);
export type ClubRegion = z.infer<typeof RegionSchema>;

/** Annahmen der Saisonkalkulation (je fünf Stufen, Werte in core/config/economy.ts CALC) */
export const SeasonPlanSchema = z.object({
  season: z.number().int(),
  attendance: z.enum(['veryCautious', 'cautious', 'realistic', 'optimistic', 'veryOptimistic']).default('realistic'),
  playoffs: z.enum(['none', 'prePlayoffs', 'quarterfinal', 'semifinal', 'final']).default('none'),
  bonus: z.enum(['veryLow', 'low', 'normal', 'high', 'veryHigh']).default('normal'),
  reserve: z.enum(['none', 'small', 'medium', 'large', 'veryLarge']).default('none'),
  /** festgeschrieben am (ISO-Datum); null = Entwurf, Zahlen werden laufend neu berechnet */
  fixedOn: z.string().nullable().default(null),
  /** Planwerte je Kategorie (Einnahmen positiv, Ausgaben negativ), beim Festschreiben gespeichert */
  lines: z.record(z.number()).default({}),
  /** A-25: Planwerte je Kostenart innerhalb einer Kategorie (beim Festschreiben gespeichert) */
  details: z.record(z.record(z.number())).optional(),
});
/** A-25: Beträge je Kostenart innerhalb einer Kategorie (z. B. staff → Rolle), nur beim Manager-Verein gebucht */
const LedgerDetailsSchema = z.record(z.record(z.number())).optional();
export type SeasonPlan = z.infer<typeof SeasonPlanSchema>;

/** Einwohnerklasse der Stadt: A > 500.000 · B 200.000–500.000 · C 100.000–200.000 · D 40.000–100.000 · E < 40.000 */
export const CityClassSchema = z.enum(['A', 'B', 'C', 'D', 'E']);
export type CityClass = z.infer<typeof CityClassSchema>;

/** Fansegment: Anteil an der Fanbasis und Loyalität 0–100 (50 = neutral) */
export const FanSegmentSchema = z.object({ share: z.number(), loyalty: z.number() });
/** Drei Fansegmente (null = noch nicht angelegt, Startwerte nach Vereinstyp) */
export const ClubFansSchema = z.object({ core: FanSegmentSchema, casual: FanSegmentSchema, business: FanSegmentSchema });
export type ClubFans = z.infer<typeof ClubFansSchema>;
export type FanSegmentKey = keyof ClubFans;

/** Geldgeber je Vereinstyp: Mäzen-Stimmung, genutzte Bitten (Saison), Mäzen ausgestiegen */
export const ClubBackerSchema = z.object({
  mood: z.number().default(60),
  gone: z.boolean().default(false),
  /** fester Zuschuss des Mäzens in der laufenden Saison (€, beim Saisonstart festgelegt, monatlich gebucht) */
  grant: z.number().default(0),
  /** Saison der letzten Bitte an Mäzen bzw. des Konzernzuschusses bzw. des Spendenaufrufs */
  asked: z.number().int().nullable().default(null),
  corp: z.number().int().nullable().default(null),
  donation: z.number().int().nullable().default(null),
  /** Bitten an den Mäzen mit Betrag (P-06): für die Obergrenze je zwölf Monate und höchstens eine Bitte je Monat */
  asks: z.array(z.object({ date: z.string(), amount: z.number() })).default([]),
  /** Der Mäzen hat zum Beginn von `season` das Minus auf dem Konto ausgeglichen: Betrag in € und was es an Stimmung gekostet hat (K-22 L82) */
  relief: z.object({ season: z.number().int(), amount: z.number(), mood: z.number() }).optional(),
});
export type ClubBacker = z.infer<typeof ClubBackerSchema>;

/**
 * Strategie eines KI-Vereins (Simulationsumgebung, `docs/simlab.md`): legt einzelne Entscheidungen fest; was fehlt, entscheidet die KI wie üblich.
 * Im normalen Spiel hat kein Verein eine Strategie.
 */
export const AiPolicySchema = z.object({
  /** Nachwuchs: `min` = Akademie auf das Nötigste, kein Ausbau, Stufe „sparsam“; `high` = Ausbau ohne Obergrenze, solange Geld da ist */
  /** 'standard' (K-18): Akademie genau auf dem Mindeststandard der Liga */
  youth: z.enum(['min', 'high', 'standard']).optional(),
  /** Halle: `none` = keine Bauwünsche (Lizenzauflagen der Liga werden weiter erfüllt) */
  venue: z.enum(['none']).optional(),
  /** Geschäftsstelle: `min` = Vertrieb, Marketing, Fanbetreuung, Verwaltung sparsam, kein Medienteam, keine Läden */
  office: z.enum(['min']).optional(),
  /** Personal: `min` = nur Cheftrainer und medizinische Abteilung */
  staff: z.enum(['min']).optional(),
  /** Faktor auf den Gehaltsrahmen der Saisonplanung (1 = wie geplant) */
  salary: z.number().min(0.3).max(2).optional(),
  /** Überschuss ganz in einen Topf statt nach Lage (`SURPLUS_SHARE`): Kader, Halle und Geschäftsstelle, Nachwuchs (T-14 S6, E9) */
  surplus: z.enum(['squad', 'invest', 'youth']).optional(),
});
export type AiPolicy = z.infer<typeof AiPolicySchema>;

export const ControllerSchema = z.object({
  type: z.enum(['human', 'ai']),
  managerId: z.string().optional(),
  policy: AiPolicySchema.optional(),
});

/** P-09: Leitlinie mit drei Stufen (E12): 0 = erste, 1 = mittlere, 2 = dritte Stufe */
const Step3 = z.number().int().min(0).max(2);
/** Saisonziele, vom höchsten zum niedrigsten */
const SeasonGoalSchema = z.enum(['title', 'semifinal', 'quarterfinal', 'prePlayoffs', 'survival']);

/** Platz im Kader laut Plan (K-22 L8): Stärke in Anzeige-Punkten, Gehalt von/bis in €, besetzt mit `playerId` (Gehalt `salary`) */
export const PlanSlotSchema = z.object({
  id: z.string(), line: z.string(), pos: z.string(), q: z.number(), from: z.number(), to: z.number(),
  playerId: z.string().nullable(), salary: z.number(),
  /** Hier soll dieser Spieler ersetzt werden (K-22 L30); bis zur Zusage des Neuen bleibt er unter Vertrag */
  out: z.string().optional(),
});
export type PlanSlot = z.infer<typeof PlanSlotSchema>;
/** Lage des Vereins (K-22 L16): bestimmt, in welcher Reihenfolge übriges Geld verwendet wird */
export const SituationSchema = z.enum(['winNow', 'winTomorrow', 'build', 'survive', 'dynasty']);
export type Situation = z.infer<typeof SituationSchema>;
/** Verwendung des Überschusses für die kommende Saison (K-22 L16); Beträge in € */
export const PlanInvestSchema = z.object({
  situation: SituationSchema,
  /** übriges Geld vor den Töpfen und nach den Töpfen */
  money: z.number(), rest: z.number(),
  /** für den Kader zurückgelegt (offene Plätze bis „bis“) */
  squad: z.number(),
  /** Betriebsstufen, die zum Saisonstart steigen; Reisen und Ausrüstung auf der höchsten Stufe */
  office: z.array(z.string()), sport: z.boolean(),
  /** zusätzliche Jahreskosten für den Nachwuchs */
  youth: z.number(),
  /** Was gekauft wurde: Topf, Schlüssel, Kosten, Jahre bis zur Rückzahlung (null = kein Geldertrag); `venue` = Bauauftrag an der Halle */
  items: z.array(z.object({ venue: z.boolean().optional(), /** bar vom Konto bezahlt */ cash: z.boolean().optional(), pot: z.string(), key: z.string(), cost: z.number(), years: z.number().nullable() })),
});
export type PlanInvest = z.infer<typeof PlanInvestSchema>;
/** Finanz- und Kaderplan des Vereins für die Saison `season` (K-22 Schritt 2); Beträge in € je Saison */
export const ClubPlanSchema = z.object({
  season: z.number().int(),
  /** Planungsphase: 1 Oktober, 2 nach der Saison, 3 Mitte August */
  phase: z.number().int().min(1).max(3),
  date: z.string(),
  /** Wunschziel aus Anspruch und letzter Platzierung, Planziel nach Prüfung am Geld (L10) */
  wish: SeasonGoalSchema, goal: SeasonGoalSchema,
  /** nötige Mannschaftsstärke für das Planziel (Anzeige) */
  strength: z.number(),
  /** davon nötig für das Planziel (Mindestkader); fehlt = `strength`. Alles darüber ist Maximum aus dem Geld (K-22 L45) */
  need: z.number().optional(),
  money: z.object({
    safe: z.number(), expected: z.number(), risky: z.number(), bonuses: z.number(), otherCosts: z.number(),
    reserve: z.number(), build: z.number(), withdrawal: z.number(), carry: z.number(),
    staffCore: z.number(), staffExtra: z.number(),
    /** Zuschuss des Mäzens: nur, was bis zum Wunschziel fehlt (K-22 L21) */
    backer: z.number(),
    /** in `otherCosts` enthalten: Rücklage für Anträge und Kurz-Trainingslager in der Saison (K-22 L68) */
    inSeason: z.number().optional(),
  }),
  /** Spielerbudget (Gehälter ohne Nebenleistungen), davon nur für Verträge bis Saisonende (L13, L14) */
  players: z.number(), oneYear: z.number(),
  /** Gehaltsrahmen: Spielerbudget mit Nebenleistungen plus Personal */
  frame: z.number(),
  slots: z.array(PlanSlotSchema),
  /** Gezielt für einen Platz fremder Position geholt (Platz → Spieler): Er behält ihn, bis die Saison des Plans vorbei ist (B-66) */
  seats: z.record(z.string(), z.string()).optional(),
  /** Austausch zum Saisonende (K-22 L30): `out` geht gegen Abfindung, sobald `in` fest zugesagt hat; null = Ersatz wird noch gesucht */
  swaps: z.array(z.object({ out: z.string(), in: z.string().nullable() })).default([]),
  /** Freigabe der Vereinsführung für Abfindungen (K-22 L40): so viel darf die Kaderplanung für Austausche noch ausgeben */
  severance: z.number().default(0),
  /** Planziel vom Saisonende – daran misst der Vorstand Ende August die Kaderplanung (K-22 L35) */
  announced: SeasonGoalSchema.optional(),
  /** nach dem Platzplan übrig (Mitte der Spannen), negativ = nur mit Plätzen unter der Mitte bezahlbar */
  spare: z.number(),
  /** Verwendung des Überschusses; fehlt = noch nicht entschieden */
  invest: PlanInvestSchema.optional(),
  /** am 1. August im Nachwuchs gespart (€ je Saison), weil im Plan Geld fehlte (K-22 L54) */
  youthCut: z.number().optional(),
  /** Gehälter der Zusatzstellen, die der Verein zum Saisonwechsel nicht verlängert, weil sein Geld sonst nicht reicht (K-22 L69); fehlt = er verlängert alle */
  staffCut: z.number().optional(),
  /** Personalbudget (Spieler und Staff), nach dem der Verein zu teure auslaufende Staffverträge ersetzt, weil sein Geld sonst nicht reicht (K-22 L81); fehlt = er verlängert alle */
  staffFit: z.number().optional(),
});
export type ClubPlan = z.infer<typeof ClubPlanSchema>;

export const ClubLeadSchema = z.object({
  /** Saison der letzten Sommerplanung */
  season: z.number().int(),
  /** Korridor des Kontostands zum Saisonende (E7, E32): Untergrenze, Obergrenze (Ziel-Polster), Boden des schlechten Falls (≤ 0) */
  lower: z.number(), upper: z.number(), floor: z.number(),
  /** schlechter Fall der Saison (Betrag, um den das Ergebnis schlechter ausfallen kann) und Strukturrisiken der 2–3-Jahres-Planung */
  seasonRisk: z.number(), structRisk: z.number(),
  /** E41: Tilgungspfad – Ziel-Kontostand zum Saisonende nach einem Minusjahr (null = kein Pfad) */
  path: z.number().nullable().default(null),
  /** erwarteter Kontostand zum Saisonende laut Plan (inkl. bewilligter Anträge, E37) */
  planEnd: z.number(),
  /** Einmalgeld dieser Saison (Konto über der Obergrenze, verteilt über mehrere Saisons, E8) */
  oneOff: z.number().default(0),
  /** Eskalationsstufe 0–4 (E11, E32), Monat des Eintritts in die aktuelle Stufe */
  stage: z.number().int().min(0).max(4).default(0),
  stageSince: z.string().nullable().default(null),
  /** Finanzkrise: ab dem ersten Eintritt in Stufe 2, bis der Verein wieder in keiner Stufe ist (A-152); fehlt = keine */
  crisis: z.boolean().optional(),
  /** Saisonziel: vorläufig (Sommerplanung, nur für den Rahmen) bzw. endgültig nach dem Deadline Day (E35) */
  goalFinal: z.boolean().default(false),
  /** Zielverschiebung aus der Vorstandssitzung des Managers (E45 c: Angriff = endgültiges Ziel + 1) */
  goalShift: z.number().int().default(0),
  /** Saisonziel ohne die Zielverschiebung – daran messen die Fans (S3-37); fehlt = `seasonGoal` ist nicht verschoben */
  squadGoal: SeasonGoalSchema.optional(),
  /** Leitlinien (E12): Zeithorizont (jetzt · ausgewogen · Zukunft), Bietertyp (nüchtern · normal · hitzig), Absicherung (fest · normal · flexibel) */
  guide: z.object({ horizon: Step3.default(1), pay: Step3.default(0), hedge: Step3.default(1) }).default({}),
  /** Auftrag des Vorstands (E6, E34, E44) für die Saison, Ergebnis nach der Saisonbilanz */
  task: z.object({ id: z.string(), season: z.number().int(), base: z.number().default(0) }).nullable().default(null),
  /** Anspruch (E4): Platz in der Pyramide über alle Ligen (1 = bester Verein), passt sich über etwa zehn Jahre an; Jahre mit Planung darunter */
  claim: z.number().nullable().default(null),
  gapYears: z.number().int().default(0),
  /**
   * P-23: Erwartung an das Vereinsprestige (0–100, rückt je Saison Richtung Saisonwert aus Siegquote und Playoffs), Jahre in Folge
   * über der Toleranz, einmalige Warnung der Vereinsführung schon gegeben. Fehlt = Startwert (`GROUNDS.CLAIM_START`, 0 Jahre, keine Warnung).
   */
  prestigeClaim: z.number().optional(),
  prestigeYears: z.number().int().optional(),
  prestigeWarned: z.boolean().optional(),
  /** Monate in Folge mit Vertrauen unter der Schwelle des Zurücksetzers (E31, E33) */
  lowMonths: z.number().int().default(0),
  /** nächste Planungstermine dieser Saison (E14): Herbst-, Winterprüfung, Vorplanung (ISO-Datum) */
  dates: z.object({ autumn: z.string(), winter: z.string(), pre: z.string() }).nullable().default(null),
  /** bewilligte Anträge dieser Saison (Summe der Kosten bis Saisonende) */
  requests: z.number().default(0),
  /** davon bewilligte Gehälter über dem Rahmen (Jahreswert) – kein Überziehen aus Sicht des Vorstands (E3.45) */
  approved: z.number().default(0),
  /** Verpflichtungen auf Antrag in dieser Saison (K-22 L68): Spieler und Jahreskosten über dem Rahmen; `askedPaid` = davon bisher bezahlt, mit Sozialabgaben */
  asked: z.array(z.object({ p: z.string(), cost: z.number() })).optional(),
  askedPaid: z.number().optional(),
  /** neu gegründeter Verein: Startpolster in Höhe des eigenen Korridors bei der ersten Planung (E30) */
  newcomer: z.boolean().default(false),
  /** Stammspieler, die in dieser Saison mitten in der Spielzeit gegangen sind (K-22 L57): Tag, Gruppe, Stärke, Jahreskosten, Position; neu mit jeder Saison */
  left: z.array(z.object({ date: z.string(), group: z.enum(['F', 'D', 'G']), q: z.number(), cost: z.number(), pos: PositionSchema.optional() })).optional(),
});
export type ClubLead = z.infer<typeof ClubLeadSchema>;

/** Eiszeit-Zusage einer Kooperation (K-18 Stufe 2, 2i): keine · Stammspieler · mindestens zweite Reihe */
export const CoopIceSchema = z.enum(['none', 'regular', 'top']);
export type CoopIce = z.infer<typeof CoopIceSchema>;
/** Bedingungen einer Kooperation (verhandelt: Partner, Laufzeit, Eiszeit-Zusage, Spieler) */
export const CoopTermsSchema = z.object({
  /** Laufzeit in Saisons (1–3) */
  years: z.number().int().min(1).max(3),
  /** Mindestzahl der Förderspieler je Saison (1–4) */
  minCount: z.number().int().min(1).max(4),
  /** Mindeststärke der Förderspieler (Anzeige, z. B. 8,5) */
  minStrength: z.number(),
  ice: CoopIceSchema,
});
export type CoopTerms = z.infer<typeof CoopTermsSchema>;
/** Kooperation nach unten (am abgebenden Verein gespeichert; der Partner findet sie über `coopUp`) */
export const CoopSchema = CoopTermsSchema.extend({
  partnerId: z.string(),
  /** gilt ab dieser Saison (Startjahr) bis einschließlich `untilSeason` */
  fromSeason: z.number().int(),
  untilSeason: z.number().int(),
  /** in der laufenden Saison abgegebene Spieler (Mindestzahl) */
  sentIds: z.array(z.string()).default([]),
  /** gebrochene Eiszeit-Zusagen in der laufenden Saison */
  strikes: z.number().int().default(0),
  /** angekündigte Rückrufe der laufenden Saison (Datum je Rückruf; Kennzahl „Rückrufe im September“) */
  recalls: z.array(z.string()).optional(),
});
export type Coop = z.infer<typeof CoopSchema>;
/** Angebot einer Kooperation an einen Manager-Verein (der Partner wählt) */
export const CoopOfferSchema = CoopTermsSchema.extend({ id: z.string(), fromId: z.string(), date: z.string(), until: z.string() });
export type CoopOffer = z.infer<typeof CoopOfferSchema>;

export const ClubSchema = z.object({
  id: z.string(),
  name: z.string(),
  shortName: z.string().max(4),
  city: z.string(),
  nickname: z.string(),
  colors: z.object({ primary: z.string(), secondary: z.string() }),
  profile: ClubProfileSchema,
  /** Umfeldfaktor (P-12 b2, I-28): fester Charakter des Standorts, verstärkt (> 1) oder dämpft (< 1) Krisen und Euphorie */
  environment: z.number().default(1),
  arena: z.object({
    name: z.string(),
    capacity: z.number().int().positive(),
    /** Plätze je Bereich (Summe = capacity; fehlt = Aufteilung nach Vereinsprofil) */
    seats: StandValuesSchema.optional(),
  }),
  finances: z.object({
    /** Saisonetat in Euro (geplante Gesamtausgaben) – nur Planungsgrundlage (Ausgabenrahmen, daraus Gehaltsrahmen), kein Maßstab für andere Regeln (P-06) */
    budget: z.number().int(),
    /** Geplante Einnahmen der laufenden Saison (Grundlage des Etats); Umsatz-Ersatz, solange es keine Vorsaison gibt */
    incomePlan: z.number().int().default(0),
    /** Kontostand in Euro */
    balance: z.number().int(),
    /** Durchschnittlicher Ticketpreis in Euro (aus den Preisen je Bereich) */
    ticketPrice: z.number(),
    /** Sponsoreneinnahmen der laufenden Saison (gesamt) */
    sponsorIncome: z.number().int(),
    /** Medieneinnahmen der laufenden Saison (gesamt) */
    mediaIncome: z.number().int(),
    /** Gehaltsetat (Spieler + Staff) der laufenden Saison */
    salaryBudget: z.number().int(),
    /** davon Personalbudget (Staff) nach dem Finanzplan; der Rest ist das Spielerbudget mit Nebenleistungen (K-22 L17) */
    staffBudget: z.number().int().default(0),
    /** Monatsbuch der laufenden Saison */
    ledger: z.array(z.object({ month: z.string(), items: z.record(z.number()), details: LedgerDetailsSchema })),
    /** Abschlussbilanzen früherer Saisons (W-09, ab Saison 2026/27): Summen je Posten und Monatsbuch */
    history: z.array(z.object({
      season: z.number().int(),
      budget: z.number().int(),
      salaryBudget: z.number().int(),
      /** Kontostand zum Saisonende */
      balance: z.number().int(),
      items: z.record(z.number()),
      /** A-25: Summen je Kostenart (Vergleich mit dem Vorjahr) */
      details: LedgerDetailsSchema,
      /** davon in der Saison dazugekommen: bezahlte Anträge und Kurz-Trainingslager (K-22 L68) */
      inSeason: z.number().optional(),
      months: z.array(z.object({ month: z.string(), items: z.record(z.number()), details: LedgerDetailsSchema })).optional(),
    })).default([]),
    /** Zuschauer der Heimspiele der laufenden Saison */
    attendance: z.array(z.number().int()),
    /** Saisonkalkulation des Managers (Annahmen, festgeschriebene Planwerte je Kategorie) */
    plan: SeasonPlanSchema.nullable().default(null),
    /** Transfersperre: Konto unter der Kreditlinie (wird monatlich geprüft) */
    frozen: z.boolean().default(false),
    /** Etatkürzung dieser Saison aus dem Fehlbetrag der Vorsaison (Sanierung, positiv) bzw. Reinvestition eines Überschusses (negativ) */
    carry: z.number().int().default(0),
    /** Sanierungsauflage für die genannte (neue) Saison: Gehälter müssen bis zum Saisonwechsel unter `target`;
     *  `asked` = Spieler, denen eine kostenlose Vertragsauflösung angeboten wurde */
    /** Sanierung während der Saison (P-08): Notprogramm und Gehaltsverzicht in dieser Saison schon angestoßen */
    rescue: z.object({ season: z.number().int(), waiverShare: z.number() }).nullable().default(null),
    restructuring: z.object({ season: z.number().int(), target: z.number().int(), asked: z.array(z.string()).default([]) }).nullable().default(null),
  }),
  seasonGoal: SeasonGoalSchema.nullable(),
  fanBase: Percent,
  /** Fansegmente (Loyalität langfristig, getrennt von der kurzfristigen Fanstimmung `mood.fans`) */
  fans: ClubFansSchema.nullable().default(null),
  /** Investitionen: Nachwuchs und Marketing (Stufe; Kosten und Wirkung in core/config/economy.ts INVEST) */
  /** Nachwuchsakademie (S-01): Eisflächen, Wohnraum, Leistungszentrum, Ausrüstung, Ruf, Nachwuchsligen */
  academy: ClubAcademySchema.default({}),
  /**
   * O-36: Abrechnung der Nachwuchsförderung der Liga für die Saison `season` (berechnet beim Saisonwechsel, gebucht zum Saisonstart):
   * Sterne der Jugendarbeit, Anteil an der Eiszeit junger Deutscher der Liga, Auszahlung und Abgabe je Ausländer; `booked` nach der Buchung.
   */
  /**
   * O-36 / T-11: Monatsmittel der Saison `season` für die Nachwuchsförderung – Summe des Ausbaugrads der Akademie und der Ausländer im
   * Kader über `months` Monatsabschlüsse (eine kurzfristige Aufrüstung vor dem Stichtag bringt so keine Sterne bzw. spart keine Abgabe)
   */
  youthWork: z.object({ season: z.number().int(), degree: z.number(), imports: z.number(), months: z.number().int() }).nullable().default(null),
  youthFund: z.object({ season: z.number().int(), stars: z.number().int(), toiShare: z.number(), payout: z.number(), starPart: z.number().default(0), toiRate: z.number().default(0), levy: z.number(), imports: z.number().int(), booked: z.boolean().default(false) }).nullable().default(null),
  /** Geldgeber (Mäzen, Konzern, Spenden) */
  backer: ClubBackerSchema.default({}),
  boardConfidence: Percent,
  controller: ControllerSchema,
  leagueId: z.string(),
  /** Standort: Einwohnerklasse (null = aus der Hallengröße geschätzt, alte Spielstände) und optionaler fester Standort-Faktor (Editor) */
  location: z.object({ cityClass: CityClassSchema.nullable().default(null), factor: z.number().min(0.3).max(3).nullable().default(null) }).default({}),
  /** Region für die Einteilung zweigleisiger Ligen (Oberliga Nord/Süd) */
  region: RegionSchema.default('south'),
  matchplan: MatchplanSchema.nullable(),
  /** Eingespieltheit mit Taktik-Optionen (Schlüssel "taktik:wert", z. B. "forecheck:1-2-2" oder "pp:umbrella"), 0–100 */
  familiarity: z.record(z.number()).default({}),
  /** Training: Wochenplan, Einzeltraining, letzte Woche */
  training: TrainingSchema.default({}),
  /** Rotationsregel des Vereins (P-25); fehlt = Vorgabe */
  rotation: RotationSchema.optional(),
  /** Belastungsstufe je Spieler (P-25), übersteuert die Regel; fehlt ein Spieler, gilt „voll“ */
  loadLevels: z.record(LoadLevelSchema).optional(),
  /** Leistungsdiagnostik (P-25): Stufe 0–3; fehlt = keine */
  diagnostics: z.number().int().min(0).max(3).optional(),
  /** Kurz-Trainingslager in der Saison (P-25) */
  shortCamps: z.array(ShortCampSchema).optional(),
  /** Geld für Belastungssteuerung in dieser Saison (P-25): geplante Kurz-Trainingslager (KI, aus dem Etat) und Ausgaben für die Spezialklinik */
  loadMoney: z.object({ season: z.number().int(), camps: z.number().int(), clinic: z.number(), planned: z.boolean().optional() }).optional(),
  /** Fanstimmung und Sponsorenzufriedenheit */
  mood: ClubMoodSchema.default({}),
  /** Termine und Zufallsereignisse */
  events: ClubEventsSchema.default({}),
  /** Sponsoren: Verträge, Angebote, Geschäftsführer-Leitlinie */
  sponsors: ClubSponsorsSchema.default({}),
  /** Stadionbetrieb: Preise, Catering, Fanshop, Spieltagsaktionen */
  stadium: ClubStadiumSchema.default({}),
  /** Halle & Ausbau (S-02a): Besitzmodell, Blöcke, Logen, VIP, Komfort, Räume, Baustellen, Kredite; Plätze in `arena` werden daraus abgeleitet */
  venue: ClubVenueSchema.default({}),
  /** Betrieb & Geschäftsstelle (S-02b): Abteilungen, Medienteam, Fanshops, Sicherheit, Reisen, Ausrüstung, Vorfälle */
  business: ClubBusinessSchema.default({}),
  /** Social-Media-Feed (nur Manager-Vereine; rein darstellend) */
  feed: ClubFeedSchema.default({}),
  /** Magazin „Eiszeit“ (L-02, nur Manager-Vereine; rein darstellend) */
  magazine: ClubMagazineSchema.default({}),
  /** Ergebnis gegen das Saisonziel nach Kaderstärke, neueste Saison zuerst: Stufen darüber (+) oder darunter (−), Meister mindestens +1 (K-22 L22) */
  goalRecord: z.array(z.object({ season: z.number().int(), diff: z.number().int() })).default([]),
  /** Dynastie (K-22 L46): seit dieser Saison, so viele Titel; null = keine */
  dynasty: z.object({ since: z.number().int(), titles: z.number().int() }).nullable().optional(),
  /** Für eine neue Dynastie zählen nur Titel ab dieser Saison */
  titlesFrom: z.number().int().optional(),
  /** Rivalen (Derbys) */
  rivals: z.array(z.string()).default([]),
  /** Ultimatum des Vorstands: Saisonziel der genannten Saison muss erreicht werden */
  ultimatum: z.object({ season: z.number().int() }).nullable().default(null),
  /** öffentlich ausgegebenes Ziel (Pressekonferenz): −1 tiefgestapelt, 0 Ziel des Vorstands, +1 Kampfansage */
  ambition: z.number().int().default(0),
  /** Sommerpause des Vereins (Z-2b): Entscheidungen und Ergebnisse des Managers, null außerhalb */
  summer: ClubSummerSchema.nullable().default(null),
  /** Z-5: Berater-Anrufe (Geheimtipps, Vereinslose, Tryouts) */
  agents: ClubAgentsSchema.default({}),
  /**
   * P-09 (K-14): Zustand der Vereinsführung – Korridor aus dem Stresstest, Eskalationsstufe, Leitlinien, Auftrag, Planwerte.
   * Optional (fehlt = alte Logik bzw. noch nicht geplant), damit alte Spielstände gültig bleiben.
   */
  lead: ClubLeadSchema.optional(),
  /** K-22: Finanz- und Kaderplan; fehlt = noch keiner */
  plan: ClubPlanSchema.optional(),
  /** P-23: Vereinsgelände (Prestigebauten, Bauaufträge); fehlt = nichts gebaut */
  grounds: ClubGroundsSchema.optional(),
  /** P-23: Ruhmeshalle (Legenden, Bestenlisten); fehlt = noch keine Geschichte */
  hall: ClubHallSchema.optional(),
  /** K-18 Stufe 2: Kooperation nach unten (Förderlizenz); fehlt = keine */
  coop: CoopSchema.optional(),
  /** K-18 Stufe 2: offene Kooperationsangebote an diesen Verein (nur Manager-Vereine) */
  coopOffers: z.array(CoopOfferSchema).optional(),
});
export type Club = z.infer<typeof ClubSchema>;

export const LeagueFormatSchema = z.object({
  teams: z.number().int(),
  /** Anzahl Runden „jeder gegen jeden“ */
  roundRobins: z.number().int(),
  points: z.object({ win: z.number(), otWin: z.number(), otLoss: z.number(), loss: z.number() }),
  regularOvertime: z.object({ skaters: z.number().int(), minutes: z.number(), shootout: z.boolean() }),
  playoffOvertime: z.object({ skaters: z.number().int(), minutes: z.number(), suddenDeathUntilDecided: z.boolean() }),
  /** Platzierungen (1-basiert) für direkte Playoffs, Pre-Playoffs, Playdowns */
  directPlayoffs: z.tuple([z.number(), z.number()]),
  prePlayoffs: z.tuple([z.number(), z.number()]).nullable(),
  prePlayoffBestOf: z.number().int(),
  playoffBestOf: z.number().int(),
  playdowns: z.tuple([z.number(), z.number()]).nullable(),
  playdownBestOf: z.number().int(),
  /** Letzter der Hauptrunde steigt direkt ab (ohne Playdowns) */
  lastPlaceDown: z.boolean().default(false),
  /** Staffeln: Playoffs über Kreuz, erste Runde (Achtelfinale) mit dieser Serienlänge */
  crossFirstBestOf: z.number().int().default(5),
});
export type LeagueFormat = z.infer<typeof LeagueFormatSchema>;

/** Ausländerregeln einer Liga */
export const LeagueRulesSchema = z.object({
  /** Ausländerlizenzen im Kader */
  importSlotsRoster: z.number().int(),
  /** Ausländer auf dem Spielberichtsbogen */
  importSlotsGame: z.number().int(),
  /**
   * K-18: Pflichtplätze für deutsche Feldspieler auf dem Spielbericht – `u23` Plätze gesamt, davon mindestens `u21` für U21,
   * höchstens `u24` der Plätze darf ein U24 belegen. Optional (fehlt = keine Regel), damit die Liga ohne K-18 unverändert bleibt.
   */
  young: z.object({ u23: z.number().int(), u21: z.number().int(), u24: z.number().int() }).optional(),
});
export type LeagueRules = z.infer<typeof LeagueRulesSchema>;

export const LeagueSchema = z.object({
  id: z.string(),
  countryId: z.string(),
  name: z.string(),
  /** Kürzel (Anzeige in Listen) */
  shortName: z.string().default(''),
  /** Ligastufe: 1 = höchste */
  level: z.number().int(),
  /** Staffel (nur bei zweigleisigen Ligen, z. B. Oberliga Nord/Süd) */
  region: RegionSchema.nullable().default(null),
  format: LeagueFormatSchema,
  /** Ausländerregeln (fehlt = Regeln des Landes) */
  rules: LeagueRulesSchema.nullable().default(null),
  /** Etat-Faktor der Liga gegenüber der 2. Liga (für Generator und Neulinge) */
  budgetFactor: z.number().default(1),
  /** Gehaltsniveau der Liga gegenüber der 2. Liga (Spieler und Staff verlangen in höheren Ligen mehr) */
  payFactor: z.number().default(1),
  /** Liga wird gespielt (false = Regionalliga: nur Ablage für Absteiger, kein Spielbetrieb) */
  playable: z.boolean().default(true),
  /** Niveau der Liga in dieser Saison (Stärken intern): Schnitt und Beginn des obersten Viertels, festgelegt am 1. August; fehlt = aus dem heutigen Stand */
  niveau: z.object({ season: z.number().int(), avg: z.number(), top: z.number() }).optional(),
});
export type League = z.infer<typeof LeagueSchema>;

export const CountryRulesSchema = z.object({
  maxRoster: z.number().int(),
  /** Ausländerlizenzen im Kader */
  importSlotsRoster: z.number().int(),
  /** Ausländer auf dem Spielberichtsbogen */
  importSlotsGame: z.number().int(),
  /** Spieler im Spieltagskader (Feldspieler + Torhüter) */
  gameRoster: z.number().int(),
});

export const CountrySchema = z.object({
  id: z.string(),
  code: z.string().length(2),
  name: z.string(),
  rules: CountryRulesSchema,
});
export type Country = z.infer<typeof CountrySchema>;

export const ManagerSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['human', 'ai']),
  reputation: Percent,
  clubId: z.string().nullable(),
});
export type Manager = z.infer<typeof ManagerSchema>;
