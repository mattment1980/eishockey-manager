/** Datenmodell: Grundlagen: Version, Attribute, Charakter, Verträge */
import { z } from 'zod';

/** Version des Spielstand-Formats. Bei Änderungen erhöhen und Migration ergänzen. */
export const SCHEMA_VERSION = 45;

/** Interne Attributskala 1–200 (Anzeige 1–20). */
export const Rating = z.number().int().min(1).max(200);
export const Percent = z.number().min(0).max(100);

export const PositionSchema = z.enum(['C', 'LW', 'RW', 'LD', 'RD', 'G']);
export type Position = z.infer<typeof PositionSchema>;

export const SKATER_ATTRIBUTES = [
  // Technik
  'skating', 'agility', 'puckHandling', 'passing', 'shotPower', 'shotAccuracy', 'faceoffs',
  // Defensive & Physis
  'defPositioning', 'stickChecking', 'bodyChecking', 'shotBlocking', 'strength', 'stamina',
  // Mental
  'hockeyIQ', 'anticipation', 'composure', 'discipline', 'workRate', 'leadership',
] as const;
export type SkaterAttribute = (typeof SKATER_ATTRIBUTES)[number];

export const GOALIE_ATTRIBUTES = [
  'reflexes', 'positioning', 'lowShots', 'glove', 'blocker', 'reboundControl',
  'puckPlaying', 'agility', 'concentration', 'composure',
] as const;
export type GoalieAttribute = (typeof GOALIE_ATTRIBUTES)[number];

export const SkaterAttributesSchema = z.object(
  Object.fromEntries(SKATER_ATTRIBUTES.map((k) => [k, Rating])) as Record<SkaterAttribute, typeof Rating>,
);
export type SkaterAttributes = z.infer<typeof SkaterAttributesSchema>;

export const GoalieAttributesSchema = z.object(
  Object.fromEntries(GOALIE_ATTRIBUTES.map((k) => [k, Rating])) as Record<GoalieAttribute, typeof Rating>,
);
export type GoalieAttributes = z.infer<typeof GoalieAttributesSchema>;

export const HiddenAttributesSchema = z.object({
  potential: Rating,
  consistency: Rating,
  injuryProneness: Rating,
});
export type HiddenAttributes = z.infer<typeof HiddenAttributesSchema>;

/**
 * Grundeigenschaften des Charakters (P-12 R5), für Spieler und Staff. Skala 1–200, 100 = Durchschnitt, darunter geringe,
 * darüber große Ausprägung (R24). Sie tragen Reaktionen und Beziehungen; die sichtbaren Züge (`traits`) entstehen daraus (R4).
 */
export const PSYCHE_KEYS = [
  'professionalism', // Professionalität (Gewissenhaftigkeit)
  'adaptability', // Anpassung (Offenheit)
  'sociability', // Geselligkeit (Extraversion)
  'agreeableness', // Verträglichkeit
  'composure', // Nervenstärke (emotionale Stabilität)
  'ambition', // Ehrgeiz (Leistungsmotivation)
  'ego', // Ego (Selbstbezogenheit)
  'dominance', // Führungswille
  'selfControl', // Selbstbeherrschung (Impulskontrolle)
  'malleability', // Formbarkeit: wie schnell Erlebnisse die übrigen neun verändern (R8)
] as const;
export type PsycheKey = (typeof PSYCHE_KEYS)[number];
export const PsycheSchema = z.object(
  Object.fromEntries(PSYCHE_KEYS.map((k) => [k, Rating])) as Record<PsycheKey, typeof Rating>,
);
export type Psyche = z.infer<typeof PsycheSchema>;

export const ConditionSchema = z.object({
  fitness: Percent,
  form: Percent,
  morale: Percent,
  /** Kondition: Höchstniveau, Trainingszustand über Wochen (P-25) */
  conditioning: Percent,
  /** Frische in %: Erholung über Tage (P-25); Fitness der Engine = Kondition × Frische / 100, nicht gespeichert */
  freshness: Percent,
  /** Einsätze der letzten 7 Tage (P-25): Datum und Anteil eines vollen Spiels (0–1); zählen als Training für die Kondition */
  gameLoad: z.array(z.object({ d: z.string(), s: z.number() })).optional(),
  /** Verlauf für die Anzeige (P-25): Stand zu Beginn der letzten Trainingswochen – Montag, Kondition, Frische; höchstens 6 Einträge */
  trail: z.array(z.object({ d: z.string(), k: z.number(), f: z.number() })).optional(),
});
export type Condition = z.infer<typeof ConditionSchema>;

export const TRAIT_IDS = [
  // Spieler – Persönlichkeit
  'leader', 'mentor', 'teamplayer', 'freigeist', 'hitzkopf', 'diva', 'egoist',
  'stillerArbeiter', 'kabinenclown', 'perfektionist',
  // Spieler – situativ
  'bigGame', 'nervenbuendel', 'kaempfer', 'schoenwetter', 'heimstark',
  // Spieler – neu (P-12 Zugkatalog)
  'intrigant', 'seeleDerMannschaft', 'lautsprecher', 'einzelgaenger', 'psycho',
  'eiskalt', 'provokateur', 'opferbereit',
  'trainingsweltmeister', 'schlendrian', 'spaetzuender', 'musterschueler', 'athlet', 'partyloewe', 'karrierist',
  'vereinsmensch', 'soeldner', 'heimweh', 'weltenbummler', 'familienmensch', 'medienliebling',
  // Staff (Anzeige: ausbilder = „Förderer“, taktikfuchs = „Tüftler“)
  'disziplinfanatiker', 'spielerversteher', 'motivator', 'ausbilder', 'taktikfuchs',
  // Staff – neu (P-12 Zugkatalog)
  'schleifer', 'pressefuchs', 'feuerwehrmann', 'alterHaudegen', 'menschenkenner',
] as const;
export const TraitIdSchema = z.enum(TRAIT_IDS);
export type TraitId = z.infer<typeof TraitIdSchema>;

export const TraitSchema = z.object({
  id: TraitIdSchema,
  /** Ausprägung 0–100; über einer Schwelle aktiv. */
  strength: Percent,
});
export type Trait = z.infer<typeof TraitSchema>;

export const PlayerRoleSchema = z.enum(['star', 'top', 'regular', 'depth', 'prospect']);

export const PerksSchema = z.object({
  /** 0 = keine, 1 = Wohnung, 2 = größere Wohnung, 3 = Haus */
  housing: z.number().int().min(0).max(3),
  /** 0 = kein, 1 = Kleinwagen, 2 = Mittelklasse, 3 = Oberklasse */
  car: z.number().int().min(0).max(3),
  /** Heimflüge pro Jahr (0–3) */
  flights: z.number().int().min(0).max(3),
  /** 0 = nichts, 1 = Schule/Kita, 2 = zusätzlich Jobunterstützung Partner */
  family: z.number().int().min(0).max(2),
  /** 0 = nichts, 1 = Ausbildung/Studium, 2 = zusätzlich Personal Trainer */
  extras: z.number().int().min(0).max(2),
});
export type Perks = z.infer<typeof PerksSchema>;
export const NO_PERKS: Perks = { housing: 0, car: 0, flights: 0, family: 0, extras: 0 };

export const BonusSchema = z.object({
  /** Prämie je Scorerpunkt in Euro */
  perPoint: z.number().int().nonnegative(),
  /** Prämie bei Erreichen des Viertelfinales */
  playoffs: z.number().int().nonnegative(),
  /** P-09 F5: Prämie bei Erreichen des Finales bzw. bei der Meisterschaft (optional, fehlt = keine) */
  final: z.number().int().nonnegative().optional(),
  title: z.number().int().nonnegative().optional(),
});
export type Bonus = z.infer<typeof BonusSchema>;

export const ClausesSchema = z.object({
  /** Ausstiegsklausel: Spieler darf im Sommer für ein Angebot aus einer stärkeren Liga gehen */
  exit: z.boolean(),
  /** Abstiegsklausel: Spieler darf bei Abstieg gehen (Vertrag endet) */
  relegation: z.boolean(),
  /** Ligavertrag: gilt nur, wenn der Verein in dieser Ligastufe spielt (1 = höchste); sonst ungültig */
  league: z.number().int().nullable().default(null),
  /** Gehalt bei Aufstieg um diesen Anteil höher (0,2 = +20 %) */
  promotionRaise: z.number().min(0).max(1).default(0),
  /** Gehalt bei Abstieg um diesen Anteil niedriger (0,2 = −20 %) */
  relegationCut: z.number().min(0).max(1).default(0),
});
export type Clauses = z.infer<typeof ClausesSchema>;

export const PromiseTypeSchema = z.enum(['top6F', 'top4D', 'pp1', 'starter', 'playoffs']);
export type PromiseType = z.infer<typeof PromiseTypeSchema>;

export const PromiseSchema = z.object({
  type: PromiseTypeSchema,
  status: z.enum(['ok', 'risk', 'broken']),
  /** Monate in Folge nicht eingehalten */
  strikes: z.number().int(),
});
export type PlayerPromise = z.infer<typeof PromiseSchema>;

export const ContractSchema = z.object({
  clubId: z.string(),
  /** Jahresgehalt brutto in Euro */
  salary: z.number().int().nonnegative(),
  /** Vertrag läuft bis Ende dieser Saison (Startjahr, z. B. 2027 = Saison 2027/28) */
  untilSeason: z.number().int(),
  role: PlayerRoleSchema,
  perks: PerksSchema.default(NO_PERKS),
  bonus: BonusSchema.default({ perPoint: 0, playoffs: 0 }),
  clauses: ClausesSchema.default({ exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 }),
  promises: z.array(PromiseSchema).default([]),
  /** Saison (Startjahr), ab der dieser Vertrag gilt */
  fromSeason: z.number().int().optional(),
  /** Saison, deren Auf- oder Abstieg bei der Unterschrift schon feststand: Er löst Abstiegs- und Gehaltsklauseln dieses Vertrags nicht mehr aus (L58) */
  moveKnown: z.number().int().optional(),
  /** Fördervertrag: Saison, in der er beginnt. In dieser Saison darf der Verein den Spieler kostenlos ersetzen (A-100) */
  youth: z.number().int().optional(),
  /** Vom Markt gekommen, als ein Jugendspieler im ersten Vertragsjahr seinen Platz hatte: Der Verein darf für ihn einen schwächeren kostenlos gehen lassen (A-100) */
  frees: z.boolean().optional(),
  /** Aufstiegsoption (Schicht 7): unterschrieben für die neue Saison, im Sommer aber noch frei für einen Verein aus einer höheren Liga. Nur am `nextContract` */
  option: z.boolean().optional(),
  /** Gehaltsverzicht (P-08): bis zum Ende dieser Saison um `amount` gekürzt, danach wieder voll */
  waiver: z.object({ season: z.number().int(), amount: z.number().int() }).optional(),
});
export type Contract = z.infer<typeof ContractSchema>;

/** Vertrag mit Standardwerten für alle optionalen Bestandteile */
export function makeContract(base: Pick<Contract, 'clubId' | 'salary' | 'untilSeason' | 'role'> & Partial<Contract>): Contract {
  return {
    perks: { ...NO_PERKS },
    bonus: { perPoint: 0, playoffs: 0 },
    clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 },
    promises: [],
    ...base,
  };
}
