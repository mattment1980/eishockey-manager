/**
 * P-23 Worte für Vereinsgelände und Ruhmeshalle (V26): Zitate der Vereinsführung und Meldungen. Nur Daten, keine Logik;
 * Platzhalter in geschweiften Klammern, gefüllt mit `fillVars` (base). Keine Engine-Zahlen, keine Prozentwirkungen.
 */

/** Zitat der Vereinsführung, wenn das Gelände erstmals deutlich hinter dem Erfolg zurückbleibt (Variante nach Verein und Saison) */
export const PRESTIGE_QUOTES: string[] = [
  '„Wir gewinnen und gewinnen – und empfangen unsere Partner immer noch in dieser Hütte.“',
  '„Ein Verein mit diesen Erfolgen muss sich auch so zeigen. Davon sehe ich auf unserem Gelände nichts.“',
  '„Die Gäste fragen mich, warum ein Spitzenverein so bescheiden auftritt. Ich habe keine gute Antwort.“',
  '„Auf dem Eis sind wir oben angekommen. Neben dem Eis noch lange nicht.“',
];

export const GROUNDS_NEWS = {
  /** einmalige Warnung (Art `prestige`, Fenster) */
  warn: 'Die Vereinsführung meldet sich zum Vereinsgelände: {quote} Bleibt das Gelände so weit hinter dem Erfolg zurück, kostet das Vertrauen.',
  /** Bauschritt fertig, nicht der letzte (Art `prestige.note`) */
  step: 'Vereinsgelände: {plot} – {step} ist fertig.',
  /** letzte Stufe einer Baufläche fertig (Art `stadium.build`, Fenster) */
  last: 'Vereinsgelände: {plot} ist vollständig ausgebaut – {step} ist fertig.',
  /** Statue fertig (Art `stadium.build`, Fenster) */
  statue: 'Vereinsgelände: Die Statue von {name} steht in der Statuenallee.',
  /** Renovierung fertig (Art `prestige.note`) */
  renovated: 'Vereinsgelände: {plot} ist renoviert und wieder gepflegt.',
  /** Bauwerk baufällig (Art `prestige.note`) */
  ruinous: 'Vereinsgelände: {plot} ist baufällig. Ohne Renovierung wird daraus eine Ruine.',
  /** Aufnahme in die Ruhmeshalle (Art `hall`, Fenster) */
  hall: 'Ruhmeshalle: {name} wird aufgenommen – {seasons} Saisons für den Verein ({years}), {stats}.{jersey}',
  hallJersey: ' Sein Trikot mit der Nummer {number} hängt jetzt unter dem Hallendach.',
};
