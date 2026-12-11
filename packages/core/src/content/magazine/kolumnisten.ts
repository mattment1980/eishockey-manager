/**
 * Lokalkolumnisten des Magazins „Eiszeit“: je Verein einer, fest über Verein + Startwert der Welt (media/magazine/index.ts columnistOf).
 * Porträts: images/columnists/kolumnist-01 … 16 (Paket 23); PORTRAITS gibt das Geschlecht je Bild an (m/f), damit Name und Foto passen.
 * Alle Namen frei erfunden.
 */
export const PORTRAITS = ['m', 'f', 'm', 'f', 'm', 'm', 'f', 'm', 'f', 'm', 'f', 'm', 'm', 'f', 'm', 'f'] as const;

export const COLUMNISTS = {
  male: ['Bernd', 'Klaus', 'Jürgen', 'Holger', 'Uwe', 'Rainer', 'Torsten', 'Frank', 'Matthias', 'Stefan', 'Jonas', 'Lukas', 'Tobias', 'Wolfgang', 'Dieter', 'Florian', 'Sebastian', 'Markus', 'Ralf', 'Günther'],
  female: ['Petra', 'Sabine', 'Anja', 'Katrin', 'Miriam', 'Julia', 'Lena', 'Hanna', 'Ursula', 'Birgit', 'Nadine', 'Sophie', 'Carla', 'Elke', 'Tanja', 'Verena'],
  last: ['Brandl', 'Kessler', 'Hufnagel', 'Strobl', 'Lindner', 'Wiesinger', 'Kapfer', 'Rademacher', 'Oberhuber', 'Sommerfeld', 'Pfeiffer', 'Hartl', 'Wendland', 'Gruber', 'Schäfer', 'Moosbauer', 'Kuhnert', 'Lechner', 'Brückner', 'Albrecht', 'Thalmann', 'Rieger', 'Feldhaus', 'Zehetner'],
};

/** Namen der Kolumnen (fest je Verein) */
export const COLUMN_NAMES = [
  'Von der Bande', 'Blaue Linie', 'Hinter dem Tor', 'Strafbank-Notizen', 'Die Eiszeit-Glosse', 'Aus der Kurve', 'Drittelpause',
  'Mitteleis', 'Schuss vom Bullykreis', 'Zweite Welle', 'Kabinengeflüster', 'Notizen vom Pressetisch', 'Der Nachschuss', 'Icing', 'Offenes Tor', 'Auf Kufen',
];
