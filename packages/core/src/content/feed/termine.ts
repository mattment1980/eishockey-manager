/**
 * Meldungen zu den Sommer-Terminen (Z-6): je Termin eine kurze Notiz für den Verein des Managers (Art `summer`, ohne Fenster –
 * der Termin hat sein eigenes Fenster). Platzhalter: {verein} {stadt}. Bei `finale`/`board` getrennt nach Abschneiden (gut/schlecht).
 * Mehrere Texte = Auswahl nach Zufall mit Startwert.
 */
export const TERMIN_NEWS: Record<string, { good: string[]; bad?: string[] }> = {
  finale: {
    good: ['Saisonabschlussfeier: Fans und Mannschaft feiern gemeinsam eine starke Saison von {verein}.', 'Volles Vereinsheim bei der Saisonabschlussfeier – {verein} verabschiedet sich mit Applaus in den Sommer.'],
    bad: ['Saisonabschlussfeier mit gedämpfter Stimmung: Die Fans erwarten von {verein} im Sommer Antworten.', 'Bei der Saisonabschlussfeier überwiegt die Enttäuschung – der Blick geht schon zur neuen Saison.'],
  },
  gala: { good: ['Die Liga ehrt die Besten der Saison. Die Lokalpresse berichtet ausführlich von der Gala.'] },
  board: {
    good: ['Vorstandssitzung bei {verein}: Die Gesellschafter zeigen sich mit der Saison zufrieden.'],
    bad: ['Vorstandssitzung bei {verein}: Die Gesellschafter fordern eine sportliche Steigerung.'],
  },
  talks: { good: ['Saison-Exit-Gespräche: Jeder Spieler zieht mit dem Trainerteam Bilanz.'] },
  staff: { good: ['Kaderplanung: Staff-Verträge und Kapitänsamt für die neue Saison stehen an.'] },
  departure: { good: ['Die Mannschaft von {verein} verabschiedet sich in den Urlaub. Trainingsbeginn ist am 1. August.'] },
  return: { good: ['Trainingsauftakt in {stadt}: Leistungstest und Combine zeigen, wer den Sommer genutzt hat.'] },
  youth: { good: ['Talenteabend im Vereinsheim: Der neue Nachwuchsjahrgang von {verein} stellt sich vor.'] },
  camp: { good: ['Vorbereitung: Trainingslager und Testspiele für die neue Saison werden geplant.'] },
  press: { good: ['Pressekonferenz zum Saisonstart: {verein} stellt sich den Fragen der Medien.'] },
  jersey: { good: ['Trikotvorstellung: {verein} präsentiert das Trikot für die neue Saison.'] },
  tickets: { good: ['Der Dauerkartenverkauf für die neue Saison hat begonnen.'] },
  magazine: { good: ['Die „Eiszeit“ ist erschienen – mit der großen Saisonvorschau und einem Porträt über {verein}.'] },
};
