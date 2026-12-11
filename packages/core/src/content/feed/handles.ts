/**
 * Bausteine für Handles und Anzeigenamen im Feed (L-07). Reine Daten – Zusammenbau in core/src/media/feed.ts.
 * Muster: Platzhalter {vorname} {kurz} {stadt} {jahr} {zahl} {hockey} {frei} {frei2}. Keine echten Personen, keine realen Vereinsmarken.
 */

/** Vornamen der Fans (Anzeigename „Vorname N.“ oder Spitzname) */
export const FIRST_NAMES = [
  'Tobi', 'Basti', 'Flo', 'Steffi', 'Jana', 'Micha', 'Andi', 'Sandra', 'Kathi', 'Lukas', 'Jonas', 'Leonie', 'Timo', 'Nico', 'Sven',
  'Dani', 'Chrissi', 'Moni', 'Heike', 'Uwe', 'Ralf', 'Jürgen', 'Manu', 'Steffen', 'Marco', 'Kevin', 'Dennis', 'Lisa', 'Laura', 'Tina',
  'Bernd', 'Klaus', 'Gabi', 'Petra', 'Olli', 'Matze', 'Benni', 'Jule', 'Anna', 'Maxi', 'Paul', 'Felix', 'Lena', 'Sophie', 'Hannes',
  'Robert', 'Frank', 'Thorsten', 'Kai', 'Jens', 'Nadine', 'Melli', 'Vanessa', 'Svenja', 'Patrick', 'Fabian', 'Dominik', 'Simon', 'Erik', 'Lars',
  'Heiko', 'Rainer', 'Uli', 'Sabine', 'Birgit', 'Tom', 'Ben', 'Finn', 'Mia', 'Emma', 'Niklas', 'Tim', 'Jan', 'Pia', 'Rico', 'Silke',
  'Gerd', 'Holger', 'Mareike', 'Carina', 'Alex', 'Chris', 'Sascha', 'Mo', 'Deniz', 'Ivo', 'Mirko', 'Janek', 'Ole', 'Wiebke', 'Hendrik',
];

/** Eishockey-Wörter */
export const HOCKEY = [
  'Puck', 'Bully', 'Kurve', 'Blueline', 'Slapshot', 'Icing', 'Hattrick', 'Bande', 'Kelle', 'Schläger', 'Eiszeit', 'Powerplay',
  'Penalty', 'Abseits', 'Torjäger', 'Goalie', 'Checker', 'Eishalle', 'Kufe', 'Overtime', 'Faceoff', 'Breakaway', 'Onetimer', 'Fünferblock',
  'Stehplatz', 'Fankurve', 'Eisfläche', 'Strafbank', 'Pfosten', 'Querlatte', 'Zamboni', 'Schuss', 'Konter', 'Bandencheck',
];

/** Freie Elemente ohne Struktur (Spitznamen, Sprüche, Tiere, regionale Wörter) */
export const FREE = [
  // Spitznamen und Sprüche
  'Kurvenkind', 'Dauerkarte', 'Allesfahrer', 'Blockfahne', 'Trommler', 'Vorsänger', 'Stehplatzheld', 'Eisheiliger', 'Hallenkind', 'Bandenbraut',
  'Pucksammler', 'Torhupe', 'Rasselbande', 'Kaltstarter', 'Frostbeule', 'Eiskalt', 'Mützenträger', 'Schalträger', 'Fanbus', 'Auswärtsfahrer',
  'Seitenwechsel', 'Nachspielzeit', 'Drittelpause', 'Bratwurstkönig', 'Brezelbub', 'Pfandbecher', 'Gänsehaut', 'Herzblut', 'Dauerbrenner', 'Spätzünder',
  'Nordkurve', 'Südkurve', 'Gegengerade', 'Oberrang', 'Unterrang', 'Block7', 'BlockC', 'Reihe12', 'Sitzplatz', 'Stehblock',
  'Nachtschicht', 'Frühschicht', 'Feierabend', 'Wochenende', 'Sonntagskind', 'Freitagabend', 'Heimspiel', 'Derbytag', 'Playoffzeit', 'Endspurt',
  'Kaffeepott', 'Bierdeckel', 'Grillmeister', 'Zuckerbäcker', 'Schrauber', 'Bastler', 'Pendler', 'Gärtner', 'Wanderer', 'Radler',
  'Opa', 'Oma', 'Papa', 'Mama', 'Onkel', 'Tante', 'Bruder', 'Schwester', 'Cousin', 'Nachbar',
  'Kumpel', 'Haudegen', 'Urgestein', 'Altmeister', 'Jungspund', 'Neuling', 'Rentner', 'Azubi', 'Student', 'Lehrer',
  // Tiere
  'Bär', 'Wolf', 'Fuchs', 'Luchs', 'Eule', 'Adler', 'Falke', 'Biber', 'Dachs', 'Igel',
  'Hirsch', 'Steinbock', 'Murmel', 'Eisbär', 'Pinguin', 'Robbe', 'Walross', 'Husky', 'Dackel', 'Kater',
  'Hase', 'Rabe', 'Elch', 'Bison', 'Otter', 'Marder', 'Uhu', 'Specht', 'Möwe', 'Hecht',
  // Regionales und Wetter
  'Servus', 'Moin', 'Grüßgott', 'Tach', 'Ahoi', 'Glückauf', 'Habedere', 'Mahlzeit', 'Prost', 'Gudn',
  'Bergkind', 'Seekind', 'Küstenkind', 'Talkind', 'Waldkind', 'Flusskind', 'Stadtkind', 'Dorfkind', 'Heidekind', 'Moorkind',
  'Nordlicht', 'Südwind', 'Ostwind', 'Westwind', 'Schneeflocke', 'Frost', 'Glatteis', 'Raureif', 'Polarnacht', 'Winterkind',
  'Föhn', 'Nebel', 'Hagel', 'Gewitter', 'Sonnenschein', 'Regenbogen', 'Neuschnee', 'Pulverschnee', 'Firn', 'Eiszapfen',
  // Kurzformen und Fantasie
  'Toni', 'Pauli', 'Bodo', 'Kalle', 'Hotte', 'Atze', 'Ecki', 'Bubi', 'Locke', 'Zottel',
  'Blitz', 'Donner', 'Rakete', 'Turbo', 'Kanone', 'Brecher', 'Mauer', 'Krake', 'Katze', 'Panther',
  'Vollgas', 'Ruhepol', 'Grantler', 'Nörgler', 'Optimist', 'Realist', 'Träumer', 'Kritiker', 'Kenner', 'Experte',
  'Statistiker', 'Taktikfuchs', 'Bankdrücker', 'Edelfan', 'Ultrakurve', 'Klatschpappe', 'Hupe', 'Fanfare', 'Megafon', 'Fahnenträger',
  'Treuer', 'Ewiger', 'Unbeugsam', 'Unverbesserlich', 'Dauerläufer', 'Frühaufsteher', 'Nachteule', 'Schlafmütze', 'Wirbelwind', 'Querkopf',
  'Pommes', 'Currywurst', 'Leberkas', 'Brotzeit', 'Weißwurst', 'Kartoffel', 'Fischbrötchen', 'Kaiserschmarrn', 'Spätzle', 'Maultasche',
  'Glühwein', 'Kakao', 'Teebeutel', 'Kaffeeklatsch', 'Halbzeit', 'Zugabe', 'Ehrenrunde', 'Pokalheld', 'Meisterfeier', 'Aufstieg',
];

/** Handle-Muster der Fans */
export const FAN_PATTERNS = [
  '{vorname}_{kurz}{jahr}', '{stadt}{hockey}{zahl}', 'Kurve{kurz}', '{frei}{zahl}', '{vorname}.{frei}', '{kurz}_seit{jahr}',
  '{frei}_{stadt}', '{hockey}{vorname}', '{vorname}{jahr}', '{frei}{frei2}', '{kurz}{frei}', '{stadt}er{frei}', '{hockey}_{frei}',
  '{vorname}_{hockey}', 'die{frei}', 'der{frei}{zahl}', '{frei}aus{stadt}',
];

/** Handle-Muster der Ultras/Fanclubs */
export const ULTRA_PATTERNS = ['Ultras{stadt}', '{kurz}_Kurve', 'Fanclub{frei}{stadt}', 'Block{zahl}_{kurz}', '{stadt}er{hockey}', 'Supporters{kurz}'];

/** Anzeigenamen der Fanclubs ({stadt}, {frei}) */
export const ULTRA_NAMES = ['Ultras {stadt}', 'Fanclub {frei} {stadt}', 'Kurve {stadt}', 'Supporters {stadt}', '{frei} {stadt} e. V.'];

/** Avatare der Fans (Dateien unter images/feed/, Paket 20) */
export const FAN_AVATARS = [
  'avatar-puck', 'avatar-schal', 'avatar-schlaeger', 'avatar-maske', 'avatar-pokal', 'avatar-bierkrug', 'avatar-brezel', 'avatar-hund', 'avatar-baer',
  'avatar-wolf', 'avatar-fuchs', 'avatar-eule', 'avatar-berge', 'avatar-stern', 'avatar-herz', 'avatar-kaffee', 'avatar-trikot', 'avatar-tor',
];
