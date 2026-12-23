/**
 * Texte der Meisterfeier (P-31): Sonderausgabe und Fan-Reaktionen. Reine Darstellung.
 * Platzhalter in {…} = Felder aus `PartyFacts`; `if` = Bedingung, unter der die Zeile passt. Je Liste mindestens eine Zeile ohne Bedingung.
 */
export interface PartyFacts {
  stadt: string; verein: string; kurz: string; jahr: string; liga: string;
  /** Finalgegner (Stadt) und Endstand der Finalserie, z. B. 4:2 */
  gegner: string; serie: string;
  /** Platz nach der Hauptrunde */
  platz: number;
  topscorer: string; held: string; torwart: string;
  /** Finale ohne Niederlage bzw. erst im letzten möglichen Spiel gewonnen */
  sweep: boolean; full: boolean;
  /** kein Titel in den letzten Jahren */
  erster: boolean;
}
export interface Line { text: string; if?: (f: PartyFacts) => boolean }

export const HEADLINES: Line[] = [
  { text: 'MEISTER!' },
  { text: '{stadt} steht kopf' },
  { text: 'Der Pokal gehört {stadt}' },
  { text: 'Für immer {jahr}' },
  { text: 'Das Wunder von Platz {platz}', if: (f) => f.platz >= 6 },
  { text: 'Nicht zu stoppen!', if: (f) => f.platz === 1 && f.sweep },
  { text: 'Was für ein Finale!', if: (f) => f.full },
];
export const SUBLINES: Line[] = [
  { text: '{serie} im Finale gegen {gegner}: {verein} ist Meister ({liga}).' },
  { text: 'Nach dem {serie} gegen {gegner} kennt der Jubel keine Grenzen.' },
  { text: 'Finalserie gegen {gegner} mit {serie} gewonnen – eine Stadt feiert durch.' },
];
/** Drei Absätze: Finale, Weg durch die Saison, Feier */
export const PARAGRAPHS: Line[][] = [
  [
    { text: 'Handschuhe, Helme, Schläger: Alles flog durch die Luft, als die Schlusssirene ertönte. Mit {serie} hat {verein} die Finalserie gegen {gegner} für sich entschieden.' },
    { text: 'Kein Spiel gab {verein} im Finale ab. {gegner} fand gegen diese Mannschaft kein Mittel – am Ende stand ein {serie}, das keine Fragen offenließ.', if: (f) => f.sweep },
    { text: 'Es ging bis ins letzte Spiel, es ging an die Nerven, und es ging gut aus: {verein} ringt {gegner} mit {serie} nieder.', if: (f) => f.full },
  ],
  [
    { text: 'Platz {platz} nach der Hauptrunde, Meister nach den Playoffs. {topscorer} führte das Team als bester Scorer an, {torwart} hielt hinten die Tür zu.' },
    { text: 'Schon die Hauptrunde hatte {stadt} auf Platz eins beendet. {topscorer} war der überragende Scorer einer Mannschaft, die ihrer Favoritenrolle bis zum Schluss gerecht wurde.', if: (f) => f.platz === 1 },
    { text: 'Von Platz {platz} aus hatte sie kaum jemand auf der Rechnung. Doch in den Playoffs wuchs die Mannschaft über sich hinaus, allen voran {held}.', if: (f) => f.platz >= 5 && !!f.held },
  ],
  [
    { text: 'In {stadt} wurde es danach laut und spät. Autokorso, Gesänge, Freudentränen – an Schlaf dachte in dieser Nacht niemand.' },
    { text: 'Die Mannschaft brachte den Pokal noch in der Nacht zu den Fans. Wer dabei war, wird davon noch lange erzählen.' },
    { text: 'Auf diesen Titel hat {stadt} lange gewartet. Entsprechend ausgelassen wurde gefeiert, bis die Sonne aufging.', if: (f) => f.erster },
  ],
];

interface PartyPost { from: 'fan' | 'ultra' | 'club' | 'oppClub'; name: string; handle: string; avatar: string; text: string; if?: (f: PartyFacts) => boolean }
const fan = (name: string, handle: string, avatar: string, text: string, cond?: PartyPost['if']): PartyPost => ({ from: 'fan', name, handle, avatar, text, if: cond });

export const POSTS: Record<'fan' | 'ultra' | 'club' | 'rival', PartyPost[]> = {
  fan: [
    fan('Steffi K.', 'steffi_{kurz}', 'avatar-schal', 'Ich heule. Mein Mann heult. Der Hund versteht gar nichts. MEISTER! 🏆'),
    fan('Bernd', 'blockbernd', 'avatar-bierkrug', 'Chef, falls du das liest: Ich komme morgen nicht. Und übermorgen auch nicht. 🍻'),
    fan('Jule M.', 'jule_aufdemeis', 'avatar-herz', 'Mit Opa in der Halle gestanden, als die Sirene kam. Das vergesse ich mein Leben lang nicht. ❤️'),
    fan('Toni', 'toni_puck', 'avatar-puck', 'Stimme weg, Schal weg, ein Schuh weg. Bester Abend meines Lebens.'),
    fan('Kathi', 'kathi_kurve', 'avatar-stern', '{stadt}, wir haben es wirklich geschafft! Kneift mich mal bitte jemand?'),
    fan('Olli R.', 'olli{kurz}', 'avatar-trikot', 'Bei {held} im Trikot schlafen heute Nacht? Ja. Selbstverständlich ja.', (f) => !!f.held),
    fan('Rainer', 'rainer_reihe7', 'avatar-kaffee', 'Seit über dreißig Jahren Dauerkarte. Für genau diesen einen Moment.'),
    fan('Miri', 'miri_macht_laerm', 'avatar-wolf', 'Platz {platz} nach der Hauptrunde und alle haben gelacht. WER LACHT JETZT? 😤🏆', (f) => f.platz >= 5),
    fan('Luca', 'luca_overtime', 'avatar-tor', 'Meine Nerven nach dieser Finalserie: nicht mehr vorhanden. Egal. MEISTER!', (f) => f.full),
    fan('Hannes', 'hannes_im_tor', 'avatar-maske', '{torwart} bitte sofort ein Denkmal bauen. Danke. 🧱', (f) => !!f.torwart),
    fan('Vroni', 'vroni_fanbus', 'avatar-brezel', 'Der Fanbus hupt seit zwei Stunden durch. Der Fahrer ist der Lauteste von allen. 😂'),
    fan('Sven', 'sven_sitzplatz', 'avatar-eule', 'Ich sitze normalerweise. Heute habe ich Leute umarmt, deren Namen ich nicht kenne.'),
  ],
  ultra: [
    { from: 'ultra', name: 'Kurve {stadt}', handle: 'Kurve_{kurz}', avatar: 'avatar-schal', text: 'Jede Auswärtsfahrt, jede Choreo, jede heisere Stimme war es wert. Treffpunkt Marktplatz. Bringt alle mit!' },
    { from: 'ultra', name: 'Supporters {stadt}', handle: 'Supporters{kurz}', avatar: 'avatar-trikot', text: 'Heute Nacht schläft in {stadt} niemand. Meister {jahr}! 🔥' },
    { from: 'ultra', name: 'Fanclub {stadt}', handle: 'Fanclub{kurz}', avatar: 'avatar-pokal', text: 'Wir waren da, als es schlecht lief. Wir sind da, wenn der Pokal kommt. Danke, Jungs!' },
  ],
  club: [
    { from: 'club', name: '', handle: '', avatar: '', text: 'WIR. SIND. MEISTER. 🏆 Danke an jeden Einzelnen von euch. Dieser Pokal gehört {stadt}!' },
    { from: 'club', name: '', handle: '', avatar: '', text: '{jahr}. Für immer. 🏆 Kommt vorbei, der Pokal will euch kennenlernen!' },
  ],
  rival: [
    { from: 'oppClub', name: '', handle: '', avatar: '', text: 'Es tut weh. Trotzdem: Glückwunsch nach {stadt}, ihr wart ein würdiger Gegner. Wir kommen wieder.' },
    { from: 'oppClub', name: '', handle: '', avatar: '', text: 'Gratulation zum Titel, {stadt}. Nächste Saison holen wir ihn uns. 🤝' },
  ],
};
