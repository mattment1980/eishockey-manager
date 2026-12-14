/**
 * P-12 b6 Worte für das Verhandlungsfenster (R25): Prioritäten des Spielers und Gründe zu einem Angebot. Nur Worte, keine Zahlen.
 * Schlüssel = Teile des Nutzens (`utilityParts`) bzw. Vorlieben; fehlt ein Schlüssel, wird der Teil nicht genannt.
 */
export const PRIORITY_WORDS: Record<string, string> = {
  money: 'das Gehalt',
  role: 'seine Rolle in der Mannschaft',
  sport: 'die sportliche Perspektive',
  security: 'Sicherheit und Vertragslaufzeit',
  family: 'seine Familie',
  calm: 'Ruhe im Verein',
  friend: 'die Nähe zu seinem besten Freund',
};

export const REASON_WORDS: Record<string, { like: string; dislike: string }> = {
  money: { like: 'das Gehalt', dislike: 'zu wenig Gehalt' },
  role: { like: 'die Rolle, die er bei euch hätte', dislike: 'die Rolle, die er bei euch hätte' },
  sport: { like: 'die sportliche Perspektive', dislike: 'die sportliche Perspektive' },
  security: { like: 'die Vertragslaufzeit', dislike: 'die Vertragslaufzeit' },
  clauses: { like: 'die Klauseln', dislike: 'die Klauseln' },
  promises: { like: 'eure Zusagen', dislike: 'eure Zusagen' },
  fans: { like: 'die Fans und die Halle', dislike: 'die kleine Kulisse' },
  prestige: { like: 'die Liga', dislike: 'die zu niedrige Liga' },
  stepDown: { like: 'die Liga', dislike: 'den Schritt in eine tiefere Liga' },
  capWish: { like: 'die Liga', dislike: 'dass er hier nicht höher spielen kann' },
  climb: { like: 'den Schritt zu einem größeren Verein', dislike: 'den Schritt zu einem größeren Verein' },
  abroad: { like: 'das Leben hier', dislike: 'die Entfernung von der Heimat' },
  clubMan: { like: 'den Verein', dislike: 'den Verein' },
  loyalty: { like: 'seine Verbundenheit mit dem Verein', dislike: 'dass er sich dem Verein kaum noch verbunden fühlt' },
  homegrown: { like: 'seinen Ausbildungsverein', dislike: 'seinen Ausbildungsverein' },
  locker: { like: 'die Bedingungen in der Kabine', dislike: 'die Bedingungen in der Kabine' },
  calm: { like: 'die Ruhe im Verein', dislike: 'die Unruhe im Verein' },
  friend: { like: 'dass sein bester Freund bei euch spielt', dislike: 'dass sein bester Freund bei euch spielt' },
};
