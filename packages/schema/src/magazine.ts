/** Datenmodell: Magazin „Eiszeit“ (L-02) – monatliche Ausgaben je Manager-Verein, rein darstellend */
import { z } from 'zod';

const n = z.number();
const int = z.number().int();

/** Spieler im Team des Monats mit Monatswerten (Torhüter: Fangquote, gehaltene Tore über Erwartung) */
export const MagazineStarSchema = z.object({
  id: z.string(), clubId: z.string(), pos: z.enum(['G', 'D', 'F']),
  gp: int, g: int, a: int, pm: int, avg: n,
  sv: n.nullable().default(null), gsax: n.nullable().default(null), so: int.default(0),
  text: z.string(),
});
export type MagazineStar = z.infer<typeof MagazineStarSchema>;

/** Zeile im Power-Ranking: Platz, Vorplatz (null = neu), Bilanz des Monats (S, SnV, NnV, N), Text */
export const MagazineRankSchema = z.object({
  clubId: z.string(), rank: int, prev: int.nullable(),
  rec: z.tuple([int, int, int, int]), gd: int, text: z.string(),
});
export type MagazineRank = z.infer<typeof MagazineRankSchema>;

export const MagazineIssueSchema = z.object({
  /** Ausgabe (Saisonvorschau = 0, dann fortlaufend) */
  no: int,
  season: int,
  /** Monat der Ausgabe (yyyy-mm); Playoff-/Abschlussausgabe: letzter Monat */
  month: z.string(),
  kind: z.enum(['month', 'playoffs', 'final']),
  /** Erscheinungstag */
  date: z.string(),
  leagueId: z.string(),
  /** Name der Liga beim Erscheinen */
  league: z.string(),
  /** Bild-Schlüssel des Titelbilds (Stimmung der Titelgeschichte), Verein für die Einfärbung */
  cover: z.string(),
  coverClub: z.string().nullable().default(null),
  headline: z.string(),
  sub: z.string(),
  lead: z.object({ title: z.string(), paras: z.array(z.string()) }),
  column: z.object({
    author: z.string(), name: z.string(), portrait: int, tone: int, title: z.string(), paras: z.array(z.string()),
  }),
  team: z.array(MagazineStarSchema),
  teamIntro: z.string().default(''),
  ranking: z.array(MagazineRankSchema),
  interview: z.object({
    kind: z.enum(['coach', 'captain', 'star', 'oppCoach']),
    /** Spieler- oder Staff-ID, Verein, Name und Rolle beim Erscheinen */
    personId: z.string(), clubId: z.string(), name: z.string(), role: z.string(),
    intro: z.string(),
    qa: z.array(z.object({ q: z.string(), a: z.string() })),
  }).nullable(),
  /** Rubrik „Nachwuchs“ (S-01b): gelegentlich – Talent des Monats, Meilensteine, Tabellen der Jugend */
  youth: z.object({ title: z.string(), paras: z.array(z.string()), playerId: z.string().nullable() }).nullable().default(null),
  /** Rubrik „Rund ums Stadion“ (S-02a): wenn in der Halle etwas auffällt (ausverkauft, leer, Schlangen, Baustelle, Lizenz) */
  stadium: z.object({ title: z.string(), paras: z.array(z.string()) }).nullable().default(null),
    /** Alle genannten Spieler, Staff und Vereine (Prüfung, Verlinkung) */
  ids: z.array(z.string()).default([]),
  /** Fenster gezeigt / Ausgabe gelesen */
  seen: z.boolean().default(false),
  read: z.boolean().default(false),
});
export type MagazineIssue = z.infer<typeof MagazineIssueSchema>;

/** Statistik-Schnappschuss je Spieler zur letzten Ausgabe: [Spiele, Tore, Vorlagen, +/−, Notensumme ×2, benotete Spiele, Schüsse gegen, Gegentore] */
export const MagazineSnapSchema = z.record(z.tuple([int, int, int, int, int, int, int, int]));

/** Magazin eines Manager-Vereins: Ausgaben der laufenden Saison, Archiv früherer Saisons (nur Titel), Sperrliste der Textbausteine */
export const ClubMagazineSchema = z.object({
  issues: z.array(MagazineIssueSchema).default([]),
  archive: z.array(z.object({ season: int, no: int, month: z.string(), headline: z.string() })).default([]),
  /** zuletzt benutzte Textbausteine (Sperre gegen Wiederholung), neueste zuletzt */
  used: z.array(z.string()).default([]),
  /** Saison, für die snap/expect/lastMonth gelten */
  season: int.nullable().default(null),
  snap: MagazineSnapSchema.default({}),
  /** Erwartung vor der Saison: Platz im Ranking der Saisonvorschau je Verein */
  expect: z.record(int).default({}),
  /** zuletzt behandelter Monat */
  lastMonth: z.string().nullable().default(null),
});
export type ClubMagazine = z.infer<typeof ClubMagazineSchema>;
