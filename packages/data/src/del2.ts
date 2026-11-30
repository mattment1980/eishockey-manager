import type { Country, League, ClubProfile, CityClass } from '@ehm/schema';
import { LEAGUE_2 } from './leagueSystem.ts';

/**
 * Testliga nach dem Vorbild der DEL2 (Modus Saison 2025/26):
 * 14 Vereine, 52 Hauptrundenspiele, 1–6 Viertelfinale, 7–10 Pre-Playoffs (Best-of-3),
 * 11–14 Playdowns, Playoffs Best-of-7 mit Verlängerung bis zur Entscheidung.
 * Alle Werte sind Konfiguration und können angepasst werden.
 */
export const COUNTRY_DE: Country = {
  id: 'de',
  code: 'DE',
  name: 'Deutschland',
  rules: {
    maxRoster: 28,
    importSlotsRoster: 4, // Platzhalter – konfigurierbar
    importSlotsGame: 4,
    gameRoster: 22,
  },
};

/** 2. Liga (bisherige Testliga) – Definition im Ligensystem */
export const LEAGUE_DEL2_MODEL: League = LEAGUE_2;

export interface ClubTemplate {
  prefix: string;
  city: string;
  nickname: string;
  shortName: string;
  /** Einwohnerklasse der Stadt (A > 500.000 … E < 40.000) – Grundlage des Standort-Faktors */
  cityClass?: CityClass;
  profile: ClubProfile;
  /** Grundqualität des Kaders (interne Skala) */
  base: number;
  capacity: number;
  colors: [string, string];
}

/** 14 Fantasievereine – keine realen Namen oder Logos. */
export const CLUBS_DEL2_MODEL: ClubTemplate[] = [
  { prefix: '', city: 'Kassel', nickname: 'Herkules', shortName: 'KAS', cityClass: 'B', profile: 'tradition', base: 108, capacity: 5800, colors: ['#1f3a68', '#c9d3e0'] },
  { prefix: '', city: 'Ludwigshafen', nickname: 'Greifen', shortName: 'LUD', cityClass: 'C', profile: 'corporate', base: 112, capacity: 4600, colors: ['#b3121c', '#f2f2f2'] },
  { prefix: '', city: 'Rosenheim', nickname: 'Innwölfe', shortName: 'ROS', cityClass: 'D', profile: 'tradition', base: 101, capacity: 5200, colors: ['#0d6b3b', '#f4c430'] },
  { prefix: '', city: 'Heilbronn', nickname: 'Hornissen', shortName: 'HEI', cityClass: 'C', profile: 'development', base: 94, capacity: 3100, colors: ['#111111', '#f2c200'] },
  { prefix: '', city: 'Krefeld', nickname: 'Raben', shortName: 'KRE', cityClass: 'B', profile: 'tradition', base: 104, capacity: 4900, colors: ['#1b1b1b', '#9a1f2b'] },
  { prefix: '', city: 'Lindau', nickname: 'Hafenlöwen', shortName: 'LIN', cityClass: 'E', profile: 'patron', base: 106, capacity: 3800, colors: ['#5a2d82', '#e8e0f0'] },
  { prefix: '', city: 'Erfurt', nickname: 'Bisons', shortName: 'ERF', cityClass: 'B', profile: 'development', base: 95, capacity: 3400, colors: ['#6b3e1f', '#e9d8b4'] },
  { prefix: '', city: 'Kaufbeuren', nickname: 'Eisbrecher', shortName: 'KAU', cityClass: 'D', profile: 'tradition', base: 99, capacity: 4400, colors: ['#0b7fab', '#ffffff'] },
  { prefix: '', city: 'Rostock', nickname: 'Seebären', shortName: 'ROK', cityClass: 'B', profile: 'patron', base: 103, capacity: 4100, colors: ['#0a2342', '#2ca6a4'] },
  { prefix: '', city: 'Bietigheim-Bissingen', nickname: 'Blizzards', shortName: 'BIB', cityClass: 'D', profile: 'promoted', base: 90, capacity: 2900, colors: ['#2b59c3', '#d6e4ff'] },
  { prefix: '', city: 'Weißwasser', nickname: 'Tiger', shortName: 'WEW', cityClass: 'E', profile: 'tradition', base: 100, capacity: 4700, colors: ['#e86a10', '#1a1a1a'] },
  { prefix: '', city: 'Halle', nickname: 'Wildcats', shortName: 'HAL', cityClass: 'B', profile: 'development', base: 93, capacity: 3000, colors: ['#7a0f2e', '#d9d9d9'] },
  { prefix: '', city: 'Bad Nauheim', nickname: 'Mammuts', shortName: 'BNA', cityClass: 'E', profile: 'tradition', base: 97, capacity: 3900, colors: ['#3d5a3a', '#c8b88a'] },
  { prefix: '', city: 'Crimmitschau', nickname: 'Panther', shortName: 'CRI', cityClass: 'E', profile: 'promoted', base: 91, capacity: 2700, colors: ['#c4161c', '#222222'] },
];

export const BUDGET_BY_PROFILE: Record<ClubProfile, number> = {
  corporate: 6_500_000,
  patron: 5_000_000,
  tradition: 4_200_000,
  development: 3_000_000,
  promoted: 2_600_000,
};
