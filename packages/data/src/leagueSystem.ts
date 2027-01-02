/**
 * Ligensystem nach deutschem Vorbild (Entscheidungen Matthias 29.11.2026); echte Städte, Fantasie-Spitznamen (30.11.2026):
 * - Stufe 1 „Hockey-Bundesliga“ (DEL-Vorbild): 14 Vereine, 52 Spiele, 1–6 Viertelfinale, 7–10 Pre-Playoffs,
 *   Letzter steigt ab (ohne Lizenzverfahren), 11 Ausländerlizenzen / 9 je Spiel
 * - Stufe 2 „2. Hockey-Bundesliga“ (DEL2-Vorbild): wie bisher, Playdowns 11–14, 6 Lizenzen / 4 je Spiel
 * - Stufe 3 „Oberliga Nord/Süd“: Nord 12 Vereine (44 Spiele), Süd 14 (52), je Staffel 1–6 direkt, 7–10 Pre-Playoffs,
 *   Achtelfinale über Kreuz (Best-of-5), danach Best-of-7; Letzter je Staffel steigt ab, 4 Lizenzen / 3 je Spiel
 * - Stufe 4 „Regionalliga“: kein Spielbetrieb, nur Ablage für Absteiger aus der Oberliga
 * Namen der Ligen sind im Editor änderbar.
 */
import type { CityClass, ClubRegion, League, LeagueFormat } from '@ehm/schema';
import type { ClubTemplate } from './del2.ts';

const BASE_FORMAT: LeagueFormat = {
  teams: 14,
  roundRobins: 4,
  points: { win: 3, otWin: 2, otLoss: 1, loss: 0 },
  regularOvertime: { skaters: 3, minutes: 5, shootout: true },
  playoffOvertime: { skaters: 5, minutes: 20, suddenDeathUntilDecided: true },
  directPlayoffs: [1, 6],
  prePlayoffs: [7, 10],
  prePlayoffBestOf: 3,
  playoffBestOf: 7,
  playdowns: null,
  playdownBestOf: 7,
  lastPlaceDown: false,
  crossFirstBestOf: 5,
};

export const LEAGUE_1: League = {
  id: 'de-1', countryId: 'de', name: 'Hockey-Bundesliga', shortName: 'HBL', level: 1, region: null,
  format: { ...BASE_FORMAT, lastPlaceDown: true },
  rules: { importSlotsRoster: 11, importSlotsGame: 9 }, budgetFactor: 2.6, payFactor: 2.0, playable: true,
};
export const LEAGUE_2: League = {
  id: 'de-2', countryId: 'de', name: '2. Hockey-Bundesliga', shortName: 'HBL2', level: 2, region: null,
  format: { ...BASE_FORMAT, playdowns: [11, 14] },
  rules: { importSlotsRoster: 6, importSlotsGame: 4 }, budgetFactor: 1, payFactor: 1, playable: true,
};
export const LEAGUE_3N: League = {
  id: 'de-3n', countryId: 'de', name: 'Oberliga Nord', shortName: 'OL Nord', level: 3, region: 'north',
  format: { ...BASE_FORMAT, teams: 12, lastPlaceDown: true },
  rules: { importSlotsRoster: 4, importSlotsGame: 3 }, budgetFactor: 0.45, payFactor: 0.5, playable: true,
};
export const LEAGUE_3S: League = {
  id: 'de-3s', countryId: 'de', name: 'Oberliga Süd', shortName: 'OL Süd', level: 3, region: 'south',
  format: { ...BASE_FORMAT, lastPlaceDown: true },
  rules: { importSlotsRoster: 4, importSlotsGame: 3 }, budgetFactor: 0.45, payFactor: 0.5, playable: true,
};
export const LEAGUE_4: League = {
  id: 'de-4', countryId: 'de', name: 'Regionalliga', shortName: 'RL', level: 4, region: null,
  format: { ...BASE_FORMAT, teams: 0 },
  rules: { importSlotsRoster: 2, importSlotsGame: 2 }, budgetFactor: 0.25, payFactor: 0.4, playable: false,
};
export const ALL_LEAGUES: League[] = [LEAGUE_1, LEAGUE_2, LEAGUE_3N, LEAGUE_3S, LEAGUE_4];

/** Kaderstärke je Stufe (interne Punkte gegenüber der 2. Liga) */
export const LEVEL_QUALITY: Record<number, number> = { 1: 24, 2: 0, 3: -17, 4: -28 };
/** Ausländer im Startkader je Stufe */
export const LEVEL_IMPORTS: Record<number, number> = { 1: 9, 2: 4, 3: 3, 4: 1 };

/** Niveau der übrigen neuen Vereinslosen beim Saisonwechsel: [Aufschlag intern gegenüber der 2. Liga, Gewicht] */
export const FRESH_LEVELS: [number, number][] = [[26, 0.35], [4, 0.35], [-14, 0.3]];

/** So weit liegen erzeugte Lückenfüller unter dem Schnitt ihrer Liga (intern, 10 = 1,0): in der Startwelt das unterste Zehntel. Spanne 10–30 */
export const FILLER_UNDER = 20;

/**
 * Starke Ausländer, die beim Saisonwechsel zusätzlich auf den Markt kommen (je Stufe):
 * Anzahl = freie Ausländerlizenzen der Stufe × `perSlot` + `extra` (höchstens `max`), Stärke intern (130 = Anzeige 13).
 * Damit finden die Vereine der 1. Liga genug Verstärkung für ihren Etat (Balancing der Ligen, 29.11.2026).
 * S-17 (01.12.2026): Stufe 1 perSlot 1,5 → 1, extra 8 → 4, max 40 → 30 – ein Großteil blieb ohne Verein liegen.
 * M-06 (02.12.2026): Stufe 1 perSlot 1 → 0,8, extra 4 → 0 – Aufsteiger kauften sich mit frischen starken Ausländern in Liga 1 ein.
 */
export const STRONG_IMPORTS: Record<number, { quality: number; /** Abstand über dem Ligaschnitt (Schicht 7); ergibt in der Startwelt `quality` */ over: number; sd: number; age: [number, number]; perSlot: number; extra: number; max: number }> = {
  1: { quality: 136, over: 18, sd: 7, age: [23, 30], perSlot: 0.8, extra: 0, max: 30 },
  2: { quality: 112, over: 16, sd: 6, age: [22, 31], perSlot: 0.5, extra: 2, max: 12 },
};

/**
 * Neue Ausländer je Liga (Schicht 7, Matthias 01.01.2027), stärkster Teil zuerst: Spitze, Stammspieler, Breite. `share` = Anteil an den offenen
 * Ausländerplätzen, `from`/`to` = Stärke als Abstand zum Ligaschnitt (intern, 10 = 1,0). Liga 1 mit viel Spitze, weil jedes Jahr vor allem
 * Starke gehen (Klausel, Karriereende); mit 25 % fiel der Bestand ab 13 von 92 auf 67 (S7-L2). In der Startwelt Liga 1 11–14,5, Liga 2 9–12, Liga 3 7,5–10.
 * Zahl der Plätze je Verein: `importSlotsGame` der Liga (9 / 4 / 3). Spanne der Anteile 0,1–0,5, Summe 1
 */
export const IMPORT_CURVE: Record<number, { age: [number, number]; parts: { share: number; from: number; to: number }[] }> = {
  1: { age: [23, 30], parts: [{ share: 0.5, from: 12, to: 27 }, { share: 0.25, from: 2, to: 12 }, { share: 0.25, from: -8, to: 2 }] },
  2: { age: [22, 31], parts: [{ share: 0.2, from: 14, to: 24 }, { share: 0.45, from: 4, to: 14 }, { share: 0.35, from: -6, to: 4 }] },
  3: { age: [22, 31], parts: [{ share: 0.15, from: 15, to: 20 }, { share: 0.45, from: 5, to: 15 }, { share: 0.4, from: -5, to: 5 }] },
};
/** Freie Ausländer ab diesem Alter zählen nicht als Angebot: Ohne Vertrag hören sie zum Saisonwechsel auf (`transition.ts`). Spanne 33–36 */
export const IMPORT_LAST_AGE = 35;

/** Regionen der bisherigen 14 Vereine der 2. Liga (für den Abstieg in die Oberliga) */
export const REGION_L2: Record<string, ClubRegion> = {
  KAS: 'north', KRE: 'north', ERF: 'north', ROK: 'north', WEW: 'north', HAL: 'north', BNA: 'north', CRI: 'north',
  LUD: 'south', ROS: 'south', HEI: 'south', LIN: 'south', KAU: 'south', BIB: 'south',
};

type Tpl = ClubTemplate & { region: ClubRegion };

/** Stufe 1: 14 Fantasievereine (große Hallen, hohe Etats) */
export const CLUBS_L1: Tpl[] = [
  { prefix: '', city: 'Stuttgart', nickname: 'Hengste', shortName: 'STR', cityClass: 'A', profile: 'corporate', base: 112, capacity: 11500, colors: ['#0b2a5b', '#e30613'], region: 'south' },
  { prefix: '', city: 'Hamburg', nickname: 'Freibeuter', shortName: 'HAM', cityClass: 'A', profile: 'tradition', base: 110, capacity: 12400, colors: ['#123c69', '#e8eef5'], region: 'north' },
  { prefix: '', city: 'Nürnberg', nickname: 'Raubritter', shortName: 'NUE', cityClass: 'A', profile: 'patron', base: 108, capacity: 9800, colors: ['#5b1a1a', '#f2c14e'], region: 'south' },
  { prefix: '', city: 'Leverkusen', nickname: 'Rheinkraft', shortName: 'LEV', cityClass: 'C', profile: 'corporate', base: 106, capacity: 10400, colors: ['#1d1d1b', '#7fb2e5'], region: 'north' },
  { prefix: '', city: 'Landshut', nickname: 'Stiere', shortName: 'LAN', cityClass: 'D', profile: 'tradition', base: 104, capacity: 8600, colors: ['#8c1c13', '#ffffff'], region: 'south' },
  { prefix: '', city: 'Kiel', nickname: 'Seewölfe', shortName: 'KIE', cityClass: 'B', profile: 'patron', base: 103, capacity: 7600, colors: ['#006a71', '#f6f6f6'], region: 'north' },
  { prefix: '', city: 'Augsburg', nickname: 'Legionäre', shortName: 'AUG', cityClass: 'B', profile: 'tradition', base: 101, capacity: 6900, colors: ['#2e5e2b', '#e9c46a'], region: 'south' },
  { prefix: '', city: 'Duisburg', nickname: 'Stahlwerker', shortName: 'DUI', cityClass: 'B', profile: 'corporate', base: 100, capacity: 8200, colors: ['#4a4e69', '#f2a541'], region: 'north' },
  { prefix: '', city: 'Bielefeld', nickname: 'Teutonen', shortName: 'BIE', cityClass: 'B', profile: 'development', base: 98, capacity: 6200, colors: ['#3a3a3a', '#57cc99'], region: 'north' },
  { prefix: '', city: 'Regensburg', nickname: 'Drachen', shortName: 'REG', cityClass: 'C', profile: 'tradition', base: 97, capacity: 7300, colors: ['#b5179e', '#f8f9fa'], region: 'south' },
  { prefix: '', city: 'Hannover', nickname: 'Welfen', shortName: 'HAN', cityClass: 'A', profile: 'development', base: 96, capacity: 6200, colors: ['#4cc9f0', '#14213d'], region: 'north' },
  { prefix: '', city: 'Garmisch-Partenkirchen', nickname: 'Lawinen', shortName: 'GAP', cityClass: 'E', profile: 'patron', base: 95, capacity: 6100, colors: ['#9c6644', '#ede0d4'], region: 'south' },
  { prefix: '', city: 'Bonn', nickname: 'Rheinpiraten', shortName: 'BON', cityClass: 'B', profile: 'tradition', base: 93, capacity: 6600, colors: ['#023e8a', '#ffd60a'], region: 'north' },
  { prefix: '', city: 'Tübingen', nickname: 'Neckarfüchse', shortName: 'TUE', cityClass: 'D', profile: 'promoted', base: 90, capacity: 5900, colors: ['#f77f00', '#003049'], region: 'south' },
];

/** Stufe 3 Nord: 12 Fantasievereine */
export const CLUBS_L3N: Tpl[] = [
  { prefix: '', city: 'Hamm', nickname: 'Elefanten', shortName: 'HMM', cityClass: 'C', profile: 'tradition', base: 108, capacity: 4200, colors: ['#22333b', '#c6ac8f'], region: 'north' },
  { prefix: '', city: 'Bremen', nickname: 'Sturmmöwen', shortName: 'BRE', cityClass: 'A', profile: 'patron', base: 106, capacity: 3200, colors: ['#005f73', '#e9d8a6'], region: 'north' },
  { prefix: '', city: 'Lüneburg', nickname: 'Heidewölfe', shortName: 'LUE', cityClass: 'D', profile: 'tradition', base: 104, capacity: 3300, colors: ['#6a4c93', '#f1faee'], region: 'north' },
  { prefix: '', city: 'Braunschweig', nickname: 'Lindwürmer', shortName: 'BRA', cityClass: 'B', profile: 'development', base: 101, capacity: 2900, colors: ['#2a9d8f', '#264653'], region: 'north' },
  { prefix: '', city: 'Essen', nickname: 'Grubenhunde', shortName: 'ESS', cityClass: 'A', profile: 'patron', base: 100, capacity: 3100, colors: ['#9b2226', '#e9ecef'], region: 'north' },
  { prefix: '', city: 'Schwerin', nickname: 'Wikinger', shortName: 'SCH', cityClass: 'D', profile: 'tradition', base: 99, capacity: 2800, colors: ['#3d405b', '#e07a5f'], region: 'north' },
  { prefix: '', city: 'Salzgitter', nickname: 'Salzhechte', shortName: 'SAL', cityClass: 'C', profile: 'development', base: 97, capacity: 2400, colors: ['#0077b6', '#caf0f8'], region: 'north' },
  { prefix: '', city: 'Herne', nickname: 'Kumpels', shortName: 'HER', cityClass: 'C', profile: 'tradition', base: 96, capacity: 3400, colors: ['#1b1b1e', '#fca311'], region: 'north' },
  { prefix: '', city: 'Lübeck', nickname: 'Kogge', shortName: 'LUB', cityClass: 'B', profile: 'promoted', base: 94, capacity: 2700, colors: ['#ad2831', '#f8f9fa'], region: 'north' },
  { prefix: '', city: 'Wilhelmshaven', nickname: 'Seeteufel', shortName: 'WHV', cityClass: 'D', profile: 'development', base: 93, capacity: 2600, colors: ['#386641', '#f2e8cf'], region: 'north' },
  { prefix: '', city: 'Minden', nickname: 'Keiler', shortName: 'MIN', cityClass: 'D', profile: 'promoted', base: 91, capacity: 2700, colors: ['#5e548e', '#e0b1cb'], region: 'north' },
  { prefix: '', city: 'Emden', nickname: 'Sturmflut', shortName: 'EMD', cityClass: 'D', profile: 'promoted', base: 89, capacity: 2500, colors: ['#7f5539', '#e6ccb2'], region: 'north' },
];

/** Stufe 3 Süd: 14 Fantasievereine */
export const CLUBS_L3S: Tpl[] = [
  { prefix: '', city: 'Füssen', nickname: 'Gämsen', shortName: 'FUE', cityClass: 'E', profile: 'tradition', base: 109, capacity: 4600, colors: ['#283618', '#fefae0'], region: 'south' },
  { prefix: '', city: 'Freising', nickname: 'Bären', shortName: 'FRE', cityClass: 'D', profile: 'patron', base: 107, capacity: 3700, colors: ['#1d3557', '#a8dadc'], region: 'south' },
  { prefix: '', city: 'Landsberg', nickname: 'Lechbären', shortName: 'LLE', cityClass: 'E', profile: 'tradition', base: 105, capacity: 3800, colors: ['#d62828', '#003049'], region: 'south' },
  { prefix: '', city: 'Deggendorf', nickname: 'Waldgeister', shortName: 'DEG', cityClass: 'E', profile: 'development', base: 103, capacity: 3200, colors: ['#344e41', '#a3b18a'], region: 'south' },
  { prefix: '', city: 'Memmingen', nickname: 'Wallensteiner', shortName: 'MEM', cityClass: 'D', profile: 'patron', base: 101, capacity: 3000, colors: ['#5f0f40', '#fb8b24'], region: 'south' },
  { prefix: '', city: 'Peißenberg', nickname: 'Knappen', shortName: 'PEI', cityClass: 'E', profile: 'tradition', base: 100, capacity: 3500, colors: ['#3c096c', '#e0aaff'], region: 'south' },
  { prefix: '', city: 'Erding', nickname: 'Brauer', shortName: 'ERD', cityClass: 'E', profile: 'patron', base: 99, capacity: 2700, colors: ['#bc6c25', '#fefae0'], region: 'south' },
  { prefix: '', city: 'Bad Tölz', nickname: 'Flößer', shortName: 'TOE', cityClass: 'E', profile: 'tradition', base: 98, capacity: 3300, colors: ['#2b2d42', '#8d99ae'], region: 'south' },
  { prefix: '', city: 'Weilheim', nickname: 'Ammer-Elche', shortName: 'WEI', cityClass: 'E', profile: 'development', base: 96, capacity: 2500, colors: ['#335c67', '#fff3b0'], region: 'south' },
  { prefix: '', city: 'Passau', nickname: 'Nibelungen', shortName: 'PAS', cityClass: 'D', profile: 'tradition', base: 95, capacity: 2900, colors: ['#540b0e', '#e09f3e'], region: 'south' },
  { prefix: '', city: 'Ulm', nickname: 'Schwarzbären', shortName: 'ULM', cityClass: 'C', profile: 'promoted', base: 94, capacity: 2500, colors: ['#111111', '#d4d4d4'], region: 'south' },
  { prefix: '', city: 'Ravensburg', nickname: 'Ritter', shortName: 'RAV', cityClass: 'D', profile: 'development', base: 92, capacity: 2600, colors: ['#9d0208', '#ffba08'], region: 'south' },
  { prefix: '', city: 'Pfaffenhofen', nickname: 'Hopfenreiter', shortName: 'PAF', cityClass: 'E', profile: 'promoted', base: 90, capacity: 2500, colors: ['#606c38', '#dda15e'], region: 'south' },
  { prefix: '', city: 'Mittenwald', nickname: 'Gipfelstürmer', shortName: 'MIT', cityClass: 'E', profile: 'promoted', base: 88, capacity: 2400, colors: ['#457b9d', '#f1faee'], region: 'south' },
];

/** Namensbausteine für Aufsteiger aus der Regionalliga (neue Fantasievereine) */
/** Echte Städte für Aufsteiger aus der Regionalliga (Entscheidung Matthias 30.11.2026) mit Einwohnerklasse A–E */
export const NEWCOMER_CITIES: Record<ClubRegion, [string, CityClass][]> = {
  north: [['Neuss', 'C'], ['Ratingen', 'D'], ['Soest', 'D'], ['Celle', 'D'], ['Wolfenbüttel', 'D'], ['Neumünster', 'D'], ['Stralsund', 'D'], ['Greifswald', 'D'], ['Cottbus', 'C'], ['Gotha', 'D'], ['Göttingen', 'C'], ['Oldenburg', 'C'], ['Bocholt', 'D'], ['Flensburg', 'D'], ['Paderborn', 'C'], ['Gütersloh', 'D'],
    ['Koblenz', 'C'], ['Siegen', 'C'], ['Hildesheim', 'C'], ['Jena', 'C'], ['Marburg', 'D'], ['Gießen', 'D'], ['Fulda', 'D'], ['Hameln', 'D'], ['Lüdenscheid', 'D'], ['Weimar', 'D'],
    ['Zwickau', 'D'], ['Plauen', 'D'], ['Görlitz', 'D'], ['Dessau', 'D'], ['Wismar', 'D'], ['Cuxhaven', 'D'], ['Lingen', 'D'], ['Rheine', 'D'], ['Stade', 'D'], ['Bautzen', 'D']],
  south: [['Kempten', 'D'], ['Bayreuth', 'D'], ['Selb', 'E'], ['Schweinfurt', 'D'], ['Bamberg', 'D'], ['Amberg', 'D'], ['Straubing', 'D'], ['Burghausen', 'E'], ['Traunstein', 'E'], ['Sonthofen', 'E'], ['Lindenberg', 'E'], ['Waldkraiburg', 'E'], ['Weiden', 'D'], ['Coburg', 'D'], ['Neu-Ulm', 'D'], ['Dingolfing', 'E'],
    ['Würzburg', 'C'], ['Heidelberg', 'C'], ['Erlangen', 'C'], ['Reutlingen', 'C'], ['Aschaffenburg', 'D'], ['Ansbach', 'D'], ['Hof', 'D'], ['Schwabach', 'D'], ['Dachau', 'D'], ['Fürstenfeldbruck', 'D'],
    ['Friedrichshafen', 'D'], ['Konstanz', 'D'], ['Offenburg', 'D'], ['Göppingen', 'D'], ['Aalen', 'D'], ['Rottweil', 'E'], ['Günzburg', 'E'], ['Aichach', 'E'], ['Altötting', 'E'], ['Mindelheim', 'E']],
};
/**
 * Spitznamen, die es in dieser Stadt real gibt (Stadt → Spitznamen): Neulinge bekommen diese Kombination nie.
 * Gilt für Kombinationen aus dem Spitznamen-Pool; Liste bei neuen Städten ergänzen.
 */
export const REAL_COMBOS: Record<string, string[]> = {
  Selb: ['Wölfe'],
};
export const NEWCOMER_NICKS = ['Eisvögel', 'Grizzlies', 'Wildschweine', 'Falken', 'Biber', 'Elche', 'Dachse', 'Hornissen', 'Kometen', 'Blitze', 'Stiere', 'Wölfe', 'Bären', 'Luchse', 'Sturmvögel', 'Eulen'];
export const NEWCOMER_COLORS: [string, string][] = [
  ['#264653', '#e9c46a'], ['#6d597a', '#eaac8b'], ['#1b4332', '#d8f3dc'], ['#7f4f24', '#ffe8d6'], ['#03045e', '#90e0ef'],
  ['#9a031e', '#fb8b24'], ['#3a0ca3', '#f72585'], ['#2f3e46', '#cad2c5'], ['#bb3e03', '#e9d8a6'], ['#14213d', '#fca311'],
];
