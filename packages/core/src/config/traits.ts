/**
 * Charakterzüge aus Grundeigenschaften (P-12 R4, R8, R10, R24; Zugkatalog `docs/p12-zugkatalog.md`).
 * Je Zug: Gewichte auf die Grundeigenschaften (↑↑ = 2, ↑ = 1, ↓ = −1, ↓↓ = −2), Zielhäufigkeit, Bedingungen.
 * Wert eines Zugs = gewichtetes Mittel der Abweichung von der Mitte 100: Σ w × (Grundeigenschaft − 100) / Σ |w| (Skalenpunkte).
 * Der Zug entsteht ab `TRAIT_THRESHOLD` und verschwindet erst unter Schwelle − `TRAITS.BUFFER` (kein Flackern).
 * Ein neuer Zug: Kennung in `TRAIT_IDS` (schema), Zeile hier, Name/Text in `web/labels.ts`, dann `npx tsx scripts/p12-eichung-zuege.ts`.
 */
import type { PsycheKey, StaffRole, TraitId } from '@ehm/schema';

export interface TraitRule {
  /** Spieler- oder Staff-Zug */
  kind: 'player' | 'staff';
  /** Gewichte auf die Grundeigenschaften */
  w: Partial<Record<PsycheKey, number>>;
  /** Zielhäufigkeit: Anteil aller Spieler bzw. aller Staff-Mitglieder der passenden Rollen (0–1) */
  target: number;
  /** entsteht erst ab bzw. nur bis zu diesem Alter (bleibt danach erhalten) */
  minAge?: number;
  maxAge?: number;
  /** nur in diesen Staff-Rollen */
  roles?: StaffRole[];
}

const COACHES: StaffRole[] = ['headCoach', 'assistantCoach', 'goalieCoach', 'youthCoach', 'athleticsCoach'];

export const TRAIT_RULES: Record<TraitId, TraitRule> = {
  // Persönlichkeit und Kabine
  leader: { kind: 'player', w: { dominance: 2, composure: 1, agreeableness: 1 }, target: 0.05 },
  mentor: { kind: 'player', w: { agreeableness: 1, professionalism: 1, sociability: 1 }, target: 0.04, minAge: 27 },
  teamplayer: { kind: 'player', w: { agreeableness: 2, ego: -2 }, target: 0.05 },
  egoist: { kind: 'player', w: { ego: 2, agreeableness: -1 }, target: 0.04 },
  diva: { kind: 'player', w: { ego: 2, sociability: 1, composure: -1 }, target: 0.04 },
  hitzkopf: { kind: 'player', w: { selfControl: -2, composure: -1 }, target: 0.03 },
  kabinenclown: { kind: 'player', w: { sociability: 2, professionalism: -1 }, target: 0.02 },
  freigeist: { kind: 'player', w: { adaptability: 2, professionalism: -1, selfControl: -1 }, target: 0.03 },
  stillerArbeiter: { kind: 'player', w: { professionalism: 1, sociability: -1, ego: -1 }, target: 0.03 },
  perfektionist: { kind: 'player', w: { professionalism: 2, ambition: 1, selfControl: 1 }, target: 0.03 },
  intrigant: { kind: 'player', w: { ego: 1, agreeableness: -2, sociability: 1, dominance: 1 }, target: 0.02 },
  seeleDerMannschaft: { kind: 'player', w: { sociability: 2, agreeableness: 1 }, target: 0.02 },
  lautsprecher: { kind: 'player', w: { dominance: 1, sociability: 1, selfControl: -1 }, target: 0.02 },
  einzelgaenger: { kind: 'player', w: { sociability: -2, agreeableness: -1 }, target: 0.02 },
  psycho: { kind: 'player', w: { ambition: 2, composure: -2, selfControl: -2, agreeableness: -2 }, target: 0.01 },
  // Druck und Situation
  bigGame: { kind: 'player', w: { composure: 2, ambition: 1 }, target: 0.04 },
  nervenbuendel: { kind: 'player', w: { composure: -2 }, target: 0.04 },
  kaempfer: { kind: 'player', w: { ambition: 1, composure: 1, selfControl: 1 }, target: 0.03 },
  schoenwetter: { kind: 'player', w: { composure: -1, ambition: -1 }, target: 0.02 },
  heimstark: { kind: 'player', w: { adaptability: -1, sociability: 1 }, target: 0.02 },
  eiskalt: { kind: 'player', w: { composure: 2, selfControl: 1 }, target: 0.02 },
  provokateur: { kind: 'player', w: { selfControl: 1, ego: 1, agreeableness: -1 }, target: 0.02 },
  opferbereit: { kind: 'player', w: { agreeableness: 1, ambition: 1, ego: -1 }, target: 0.02 },
  // Arbeit und Entwicklung
  trainingsweltmeister: { kind: 'player', w: { professionalism: 1, composure: -1 }, target: 0.02 },
  schlendrian: { kind: 'player', w: { professionalism: -2, ambition: -1 }, target: 0.03 },
  spaetzuender: { kind: 'player', w: { malleability: 1, ambition: 1 }, target: 0.02, maxAge: 23 },
  musterschueler: { kind: 'player', w: { adaptability: 1, malleability: 1, professionalism: 1 }, target: 0.02 },
  athlet: { kind: 'player', w: { professionalism: 2, selfControl: 1 }, target: 0.03 },
  partyloewe: { kind: 'player', w: { sociability: 2, selfControl: -1, professionalism: -1 }, target: 0.03 },
  karrierist: { kind: 'player', w: { ambition: 2, ego: 1 }, target: 0.03 },
  // Karriere und Verein
  vereinsmensch: { kind: 'player', w: { agreeableness: 1, sociability: 1, ego: -1, adaptability: -1 }, target: 0.03 },
  soeldner: { kind: 'player', w: { ego: 1, agreeableness: -1, ambition: 1 }, target: 0.03 },
  heimweh: { kind: 'player', w: { adaptability: -2 }, target: 0.03 },
  weltenbummler: { kind: 'player', w: { adaptability: 2 }, target: 0.02 },
  familienmensch: { kind: 'player', w: { agreeableness: 1, sociability: 1, ego: -1 }, target: 0.03, minAge: 26 },
  medienliebling: { kind: 'player', w: { sociability: 2, composure: 1, ego: 1 }, target: 0.02 },
  // Staff (Anzeige: ausbilder = „Förderer“, taktikfuchs = „Tüftler“)
  disziplinfanatiker: { kind: 'staff', w: { selfControl: 2, professionalism: 1, agreeableness: -1 }, target: 0.1, roles: ['headCoach', 'assistantCoach'] },
  spielerversteher: { kind: 'staff', w: { agreeableness: 2, sociability: 1 }, target: 0.1, roles: [...COACHES, 'psychologist'] },
  motivator: { kind: 'staff', w: { dominance: 1, sociability: 1, composure: 1 }, target: 0.1, roles: COACHES },
  ausbilder: { kind: 'staff', w: { agreeableness: 1, selfControl: 1, ego: -1 }, target: 0.1, roles: ['headCoach', 'assistantCoach', 'goalieCoach', 'youthCoach'] },
  taktikfuchs: { kind: 'staff', w: { adaptability: 2, professionalism: 1, ambition: 1 }, target: 0.1, roles: ['headCoach', 'assistantCoach'] },
  schleifer: { kind: 'staff', w: { selfControl: 1, dominance: 1, agreeableness: -1 }, target: 0.08, roles: ['headCoach', 'assistantCoach', 'athleticsCoach'] },
  pressefuchs: { kind: 'staff', w: { sociability: 1, selfControl: 1, composure: 1 }, target: 0.08, roles: ['headCoach'] },
  feuerwehrmann: { kind: 'staff', w: { composure: 2, dominance: 1 }, target: 0.06, roles: ['headCoach'] },
  alterHaudegen: { kind: 'staff', w: { composure: 1, selfControl: 1 }, target: 0.06, minAge: 50, roles: ['headCoach'] },
  menschenkenner: { kind: 'staff', w: { agreeableness: 1, adaptability: 1 }, target: 0.08, roles: ['headCoach', 'assistantCoach', 'psychologist'] },
};

/** Feste Ausschlüsse (Katalog Abschnitt 6): passen beide, bleibt der mit dem größeren Abstand über der Schwelle; `keep` gewinnt immer */
export const TRAIT_EXCLUDE: { a: TraitId; b: TraitId; keep?: TraitId }[] = [
  { a: 'psycho', b: 'hitzkopf', keep: 'psycho' },
  { a: 'teamplayer', b: 'egoist' }, { a: 'bigGame', b: 'nervenbuendel' }, { a: 'kaempfer', b: 'schoenwetter' },
  { a: 'vereinsmensch', b: 'soeldner' }, { a: 'heimweh', b: 'weltenbummler' }, { a: 'athlet', b: 'partyloewe' },
  { a: 'perfektionist', b: 'schlendrian' }, { a: 'seeleDerMannschaft', b: 'einzelgaenger' },
];

export const TRAITS = {
  /** Puffer unter der Schwelle, bis ein vorhandener Zug verschwindet (R8: entsteht ab 60, verschwindet unter 55 auf 0–100); 5–20 Skalenpunkte */
  BUFFER: 10,
  /** Ausprägung (0–100) beim Erreichen der Schwelle und je Skalenpunkt darüber; ab 50 gilt ein Zug als aktiv (`hasTrait`) */
  STRENGTH_AT: 60, STRENGTH_PER_POINT: 1,
  /** Höchstzahl sichtbarer Züge je Person: die am stärksten ausgeprägten bleiben (Matthias 13.12.2026, sonst sammeln extreme Charaktere fünf und mehr); 2–5 */
  MAX_VISIBLE: 3,
};

/**
 * Schwellen je Zug (Skalenpunkte über der Mitte), geeicht auf die Zielhäufigkeit mit `npx tsx scripts/p12-eichung-zuege.ts`
 * (erzeugte Welten, keine Spielsimulation). Nach jeder Änderung an Gewichten, Zielen oder der Erzeugung (`PSYCHE`) neu eichen.
 */
export const TRAIT_THRESHOLD: Record<TraitId, number> = {
  leader: 23.8, mentor: 20, teamplayer: 29, freigeist: 24.5, hitzkopf: 27.3, diva: 21.3, egoist: 32, stillerArbeiter: 26.3,
  kabinenclown: 32.7, perfektionist: 31.3, bigGame: 32.3, nervenbuendel: 36, kaempfer: 27.7, schoenwetter: 32.5, heimstark: 31,
  intrigant: 24.6, seeleDerMannschaft: 32.7, lautsprecher: 24.7, einzelgaenger: 35, psycho: 24.3, eiskalt: 40, provokateur: 30,
  opferbereit: 28.3, trainingsweltmeister: 33, schlendrian: 32.7, spaetzuender: 19.5, musterschueler: 19.3, athlet: 36.7,
  partyloewe: 23.5, karrierist: 31.3, vereinsmensch: 20.8, soeldner: 25, heimweh: 41, weltenbummler: 48, familienmensch: 21.7,
  medienliebling: 28, disziplinfanatiker: 30, spielerversteher: 20.3, motivator: 21.3, ausbilder: 23.7, taktikfuchs: 20.5,
  schleifer: 24.7, pressefuchs: 29, feuerwehrmann: 37, alterHaudegen: 31.5, menschenkenner: 21,
};

/**
 * Feste Wirkungen der Züge außerhalb der Engine (P-12 a4b, Entscheidungen Matthias 13.12.2026 im Zugkatalog).
 * Engine-Wirkungen stehen in `K08`/`MOOD` (dort neutral bis zur Kalibrierung); diese hier wirken mit Startwerten.
 */
export const TRAIT_FX = {
  /** Trainingsweltmeister: Belastung harter Wochen × TOLERANCE (kleiner = verträgt mehr; 0,6–1), Trainingsanteil der Entwicklung × TRAIN_DEV (1–1,2), Formausschlag nach Spielen × FORM_SWING (1–2) */
  trainingsweltmeister: { TOLERANCE: 0.85, TRAIN_DEV: 1.05, FORM_SWING: 1.5 },
  /** Schlendrian: Entwicklung × DEV (0,7–1), körperlicher Abbau DECLINE_EARLIER Jahre früher (0–4) */
  schlendrian: { DEV: 0.9, DECLINE_EARLIER: 2 },
  /** Spätzünder: Wachstum Technik/Mental GROWTH_LATER Jahre länger (0–4); ab JUMP_FROM Jahren Chance auf Entwicklungssprung × JUMP (1–4) */
  spaetzuender: { GROWTH_LATER: 2, JUMP_FROM: 22, JUMP: 2.5 },
  /** Musterschüler: Taktik-Lerntempo des Vereins + LEARN je Musterschüler im Kader (0–0,01; Grundtempo ≈ 0,02–0,035), Chemie-Wachstum seiner Paare × CHEM (1–1,6) */
  musterschueler: { LEARN: 0.003, CHEM: 1.3 },
  /** Athlet: Fitness-Erholung × RECOVER (1–1,3), körperlicher Abbau DECLINE_LATER Jahre später (0–4) */
  athlet: { RECOVER: 1.15, DECLINE_LATER: 2 },
  /** Partylöwe: am FREE_DAYS-ten spielfreien Tag in Folge einmal Fitness FITNESS und Moral MORALE (Feier); FITNESS −8–0, MORALE 0–5 */
  partyloewe: { FREE_DAYS: 2, FITNESS: -3, MORALE: 2 },
  /** Karrierist: Sommer-Antrieb × DRIVE (1–1,15); Angebot eines größeren Vereins + STEP_UP je Liga höher und + SPORT × Vorsprung der sportlichen Stärke; Treue zum eigenen Verein × LOYALTY (0–1) */
  karrierist: { DRIVE: 1.05, STEP_UP: 0.25, SPORT: 0.15, LOYALTY: 0.5 },
  /** Vereinsmensch: verlängert beim eigenen Verein um DISCOUNT günstiger (wie Eigengewächs-Rabatt; 0–0,2), Treue × LOYALTY (1–3) */
  vereinsmensch: { DISCOUNT: 0.1, LOYALTY: 2 },
  /** Söldner: Treue × LOYALTY (0–0,5), Geldgewicht × MONEY (1–1,6), Rolle × ROLE und Sport × SPORT (0–1) */
  soeldner: { LOYALTY: 0, MONEY: 1.3, ROLE: 0.3, SPORT: 0.5 },
  /**
   * Heimweh (nur Importspieler): im ersten Jahr in Deutschland (keine frühere Saison in der Laufbahn) Ruhewert der Moral − MORALE
   * (0–20); Angebote deutscher Vereine − STAY (0–0,5), Wunsch-Laufzeit WANT_YEARS
   */
  heimweh: { MORALE: 10, STAY: 0.2, WANT_YEARS: 1 },
  /** Weltenbummler (nur Importspieler): Angebote + COME (0–0,4), Treue × LOYALTY (0–1) */
  weltenbummler: { COME: 0.15, LOYALTY: 0.5 },
  /** Familienmensch: hat immer Familie (zusätzlich zum Zufallswurf PREFS.FAMILY_*), Sicherheit + SECURITY (0–0,6), Wunsch-Laufzeit + YEARS (0–2) */
  familienmensch: { SECURITY: 0.3, YEARS: 1 },
  /**
   * Medienliebling: je Medienliebling im Kader Fanstimmung + FANS je Spiel (0–0,6), Fanshop-Umsatz + SHOP (0–0,1),
   * positive Fan-Wirkung von Presseterminen und Trikotverkauf × (1 + MEDIA) (0–0,5). Kehrseite (Tribüne → Presse) mit 12b
   */
  medienliebling: { FANS: 0.3, SHOP: 0.04, MEDIA: 0.25 },
  /** Diva: Starallüren – erwartet beim Vertrag PAY mehr Gehalt (0–0,25); Rampenlicht in der Engine `K08.TB_DIVA` */
  diva: { PAY: 0.1 },
  /** Stiller Arbeiter: Formausschlag nach Spielen × FORM_SWING (0,4–1) */
  stillerArbeiter: { FORM_SWING: 0.6 },
  /** Leader als Kapitän: + TALK auf den Erfolg der Mannschaftsbesprechung (bisher im Code) */
  leader: { TALK: 2 },
  /** Motivator im Trainerteam: + TALK auf den Erfolg der Mannschaftsbesprechung (bisher im Code) */
  motivator: { TALK: 4 },
  /** Tüftler (Kennung taktikfuchs): + SLOTS Plätze für Coaching-Regeln, + LEARN Taktik-Lerntempo (bisher im Code) */
  taktikfuchs: { SLOTS: 1, LEARN: 0.008 },
  /** Seele der Mannschaft im Kader: Paare unter NEW_BELOW Chemie (neu zusammengestellt, Start 30) wachsen × CHEM (1–1,6). In a5: Treiber der Beziehungen um sich herum */
  seeleDerMannschaft: { CHEM: 1.3, NEW_BELOW: 60 },
  /** Einzelgänger: Chemie seiner Paare wächst × CHEM (0,5–1). In a7/12b: Kabinenstreit und -stimmung berühren ihn kaum */
  einzelgaenger: { CHEM: 0.7 },
  /** Lautsprecher im Kader: Moralwirkung der Mannschaftsbesprechung × TALK, in beide Richtungen (1–1,6). In 12b: Presse-Ansagen */
  lautsprecher: { TALK: 1.3 },
  /** Schleifer im Trainerteam: Trainingsanteil der Entwicklung × DEV (1–1,3), Fitnesskosten × FITNESS (1–1,4), in Wochen mit ≥ 2 harten Einheiten Moral − MORALE × (100 − Professionalität)/100 je Spieler (0–3) */
  schleifer: { DEV: 1.1, FITNESS: 1.15, MORALE: 1.5 },
  /** Pressefuchs (Cheftrainer): negative Fan-Folgen von Presseterminen × DAMP (0–1). Lagebild mit 12b */
  pressefuchs: { DAMP: 0.5 },
  /** Feuerwehrmann (Cheftrainer): in der Krise + CRISIS auf die Erfolgschance der Mannschaftsbesprechung (0–0,4) */
  feuerwehrmann: { CRISIS: 0.2 },
  /** Menschenkenner (Trainer, Co, Psychologe): + TALK auf die guten Ausgänge der Exit-Gespräche (Faktor „kenner“ in den Inhalten; 0–0,2). Sichtbarkeit mit a8 */
  menschenkenner: { TALK: 0.1 },
};
