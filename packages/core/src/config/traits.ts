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
};

/**
 * Schwellen je Zug (Skalenpunkte über der Mitte), geeicht auf die Zielhäufigkeit mit `npx tsx scripts/p12-eichung-zuege.ts`
 * (erzeugte Welten, keine Spielsimulation). Nach jeder Änderung an Gewichten, Zielen oder der Erzeugung (`PSYCHE`) neu eichen.
 */
export const TRAIT_THRESHOLD: Record<TraitId, number> = {
  leader: 24.8, mentor: 21.3, teamplayer: 30.5, freigeist: 25, hitzkopf: 29.7, diva: 23, egoist: 32.7, stillerArbeiter: 27.3,
  kabinenclown: 35.3, perfektionist: 33, bigGame: 33.7, nervenbuendel: 37, kaempfer: 29, schoenwetter: 33, heimstark: 34,
  intrigant: 27.4, seeleDerMannschaft: 36, lautsprecher: 26.3, einzelgaenger: 35.7, psycho: 25.8, eiskalt: 41, provokateur: 32,
  opferbereit: 30.7, trainingsweltmeister: 34.5, schlendrian: 33, spaetzuender: 20, musterschueler: 20.3, athlet: 38.7,
  partyloewe: 25.3, karrierist: 33, vereinsmensch: 23, soeldner: 27.3, heimweh: 41, weltenbummler: 49, familienmensch: 23.7,
  medienliebling: 30.5, disziplinfanatiker: 30.3, spielerversteher: 20.7, motivator: 22, ausbilder: 24.3, taktikfuchs: 21.5,
  schleifer: 24.3, pressefuchs: 30.3, feuerwehrmann: 37.7, alterHaudegen: 33, menschenkenner: 21.5,
};
