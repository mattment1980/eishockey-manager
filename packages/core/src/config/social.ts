/**
 * Social-Media-Feed (L-07): Menge, Mischung und Zahlen der Posts. Rein darstellend – nichts hier wirkt auf Werte.
 * Inhalte: core/src/content/feed/, Ablauf: core/src/media/feed.ts, Konzept: Claude-Projekt social-feed.md.
 */
import type { FeedSender } from '@ehm/schema';

export const SOCIAL = {
  /** Grundmenge Posts je Woche bei Fanbasis 0 bzw. 100 (dazwischen gleitend). Spanne 0,5–3 / 8–20 */
  WEEK_MIN: 1.5,
  WEEK_MAX: 12.5,
  /** Anteil der Grundmenge als Alltags-/Tabellenposts über die Woche verteilt (0–1) */
  DAILY_SHARE: 0.4,
  /** je eigenes Spiel: Vorberichte (Anteil der Grundmenge) */
  PREVIEW_SHARE: 0.1,
  /** je eigenes Spiel: Posts zum Ergebnis (Anteil der Grundmenge) */
  RESULT_SHARE: 0.2,
  /** Zuschlag-Faktoren auf Vorbericht und Ergebnis: Derby, Playoffs, laufende Serie ab 3 Spielen (1–2) */
  DERBY: 1.6,
  PLAYOFFS: 1.5,
  STREAK: 1.3,
  /** Posts je Zugang/Abgang, je längere Verletzung (≥ INJURY_DAYS Tage), Wahrscheinlichkeit je Termin/Ereignis */
  PER_TRANSFER: 1,
  PER_INJURY: 1,
  INJURY_DAYS: 7,
  EVENT_CHANCE: 0.6,
  /** P-12 b3a: Schwall je öffentlichem, durchgesickertem oder schwerem Anlass (Posts, zusätzlich zum einen Post oben). Spanne 1–8 */
  LOUD_POSTS: 3,
  /** P-12 b3a: Ruhe im Verein (−100 … +100) verschiebt Menge und Tonlage des Alltags: Menge × (1 + |Ruhe|/100 × CALM_VOLUME), Tonlage + Ruhe/100 × CALM_TONE. Spanne 0–1,5 / 0–1 (rein darstellend) */
  CALM_VOLUME: 0.8, CALM_TONE: 0.6,
  /** Zusatzpost je Zugang/Verletzung bei großen Vereinen ab dieser Grundmenge */
  BIG_CLUB: 6,
  /** Anteil der Posts mit Bild (0–1) */
  IMAGE_SHARE: 0.3,
  /** höchstens so viele Posts bleiben gespeichert (ältere fallen raus) */
  MAX_POSTS: 60,
  /** Ein Post-Text wird erst wieder genutzt, wenn er nicht unter den letzten so vielen Posts ist */
  NO_REPEAT: 40,
  /** Stammposter (Fans) des Vereins: Anzahl bei Fanbasis 0 bzw. 100 */
  REGULARS_MIN: 6,
  REGULARS_MAX: 40,
  /** Likes: Grundwert + Faktor × Fanbasis²; Kommentare als Anteil der Likes (von–bis) */
  LIKES_BASE: 4,
  LIKES_SQ: 0.03,
  COMMENTS: [0.05, 0.25] as [number, number],
  /** Likes-Faktor je Absender */
  LIKES_BY: { fan: 1, ultra: 1.2, player: 2.2, sponsor: 0.6, oppFan: 0.7, oppClub: 1.5, club: 1.8 } as Record<FeedSender, number>,
  /** Streuung des Tons um die Lage (± Stufen) */
  TONE_NOISE: 0.9,
  /** Halle (S-02a): Wahrscheinlichkeit eines Stadion-Posts je Heimspiel mit Signal, zweiter Post bei schlechtem Signal */
  STADIUM_CHANCE: 0.7,
  STADIUM_SECOND: 0.35,
  /** Absender je Thema der Halle (arena/venue/signals.ts) */
  STADIUM_FROM: {
    queue: ['fan', 'fan', 'ultra'], noQueue: ['fan'], soldOut: ['fan', 'fan', 'ultra'], empty: ['fan', 'ultra'], comfortLow: ['fan'], comfortHigh: ['fan'],
    building: ['fan'], built: ['fan', 'fan', 'sponsor'], lockerBad: ['player'], lockerGood: ['player'], roomsTop: ['player'], awayLocker: ['oppFan', 'oppClub'],
    vipGood: ['sponsor'], vipBad: ['sponsor'],
  } as Record<string, FeedSender[]>,
  /** Sommer-Termine (Z-6): Posts je Termin (Erwartungswert; große Vereine ×1,4). Spanne 1–4 */
  SUMMER_POSTS: 2.4,
  /** Sommer-Termine, deren Ton vom Abschneiden abhängt (obere Tabellenhälfte = gut) */
  SUMMER_JUDGED: ['finale', 'board'] as string[],
  /** Absender-Mischung je Anlass (Gewichte; ohne passenden Post fällt die Wahl auf „fan“) */
  MIX: {
    result: { fan: 5, ultra: 1, player: 1.5, sponsor: 0.6, oppFan: 1.5, oppClub: 0.6, club: 0 },
    preview: { fan: 4, ultra: 1.5, player: 1, sponsor: 0.3, oppFan: 1.5, oppClub: 0.5, club: 0 },
    daily: { fan: 5, ultra: 1, player: 2, sponsor: 1, oppFan: 0, oppClub: 0, club: 0 },
    table: { fan: 5, ultra: 1, player: 0.5, sponsor: 0, oppFan: 0.5, oppClub: 0, club: 0 },
    transfer: { fan: 4, ultra: 0.5, player: 1.5, sponsor: 0, oppFan: 0, oppClub: 0, club: 0 },
    injury: { fan: 3, ultra: 0.5, player: 1, sponsor: 0, oppFan: 0.3, oppClub: 0, club: 0 },
    event: { fan: 3, ultra: 1, player: 1, sponsor: 1, oppFan: 0, oppClub: 0, club: 0 },
  } as Record<string, Record<FeedSender, number>>,
};
