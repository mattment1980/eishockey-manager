/** Datenmodell: Social-Media-Feed (L-07) – rein darstellend, ohne Wirkung auf Werte */
import { z } from 'zod';

/** Absender eines Posts */
/** `club` = eigener Verein (Medienteam, S-02b) */
export const FEED_SENDERS = ['fan', 'ultra', 'player', 'sponsor', 'oppFan', 'oppClub', 'club'] as const;
export type FeedSender = (typeof FEED_SENDERS)[number];
/** Ton eines Posts, von begeistert bis wütend */
export const FEED_TONES = ['euphoric', 'positive', 'neutral', 'critical', 'angry'] as const;
export type FeedTone = (typeof FEED_TONES)[number];

export const FeedPostSchema = z.object({
  /** Eintrag im Inhaltskatalog (core/content/feed/posts.ts) */
  def: z.string(),
  date: z.string(),
  from: z.enum(FEED_SENDERS),
  /** Anzeigename und Handle (ohne @) */
  name: z.string(),
  handle: z.string(),
  /** 'img:<bild>' | 'player:<id>' | 'club:<id>' | 'sponsor' */
  avatar: z.string(),
  text: z.string(),
  /** Bild-Schlüssel (images.ts), optional */
  image: z.string().optional(),
  /** Verein, in dessen Farbe ein Graustufenbild eingefärbt wird */
  tint: z.string().optional(),
  tone: z.enum(FEED_TONES),
  likes: z.number().int(),
  comments: z.number().int(),
});
export type FeedPost = z.infer<typeof FeedPostSchema>;

/** Feed eines Manager-Vereins: neueste Posts zuerst, dazu der Kader beim letzten Lauf (für Zu- und Abgänge) */
export const ClubFeedSchema = z.object({
  posts: z.array(FeedPostSchema).default([]),
  roster: z.array(z.string()).default([]),
  /** Datum des letzten Laufs */
  last: z.string().nullable().default(null),
});
export type ClubFeed = z.infer<typeof ClubFeedSchema>;
