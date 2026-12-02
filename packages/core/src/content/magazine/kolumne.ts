/**
 * Kolumne des Lokalkolumnisten zum eigenen Verein (Magazin „Eiszeit“) – Format siehe format.ts.
 * Ton (tone) aus den letzten vier Wochen: t1 bissig-zynisch · t2 kritisch · t3 nüchtern · t4 zufrieden · t5 euphorisch.
 * Aufbau: Titel → Absatz 1 Einstieg (col.open.tN) + Lage (col.fact) + Trend (col.trend.up/down)
 *        → Absatz 2 Leistungsträger (col.star.tN) + Enttäuschung (col.flop, nur bei Schnitt ≥ 3,8)
 *        → Absatz 3 Schwachstelle (col.weak.pp|pk|goalie|finish|defense|none) + Ausblick (col.next) + Schluss (col.close.tN).
 * Platzhalter: {team} {teamVoll} {platz} {punkte} {spiele4} {siege4} {niederlagen4} {star} {starNach} {starNote} {flop} {flopNach} {flopNote}
 *   {gegner} {gegner2} (nächste Gegner) {quote} (Wert der Schwachstelle) {liga} {monat}
 */
import { group, type MagBlock } from './format.ts';

const TITLE: MagBlock[] = [
  ...group('ko-titel-1', 'col.title.t1', ['Applaus für nichts', 'Bitte nicht nachmachen', 'Eine Mannschaft auf Abwegen', 'Mehr Bus als Eishockey']),
  ...group('ko-titel-2', 'col.title.t2', ['Da fehlt noch was', 'Luft nach oben – viel Luft', 'Zeit für ehrliche Worte']),
  ...group('ko-titel-3', 'col.title.t3', ['Zwischenstand', 'Ein Monat in Zahlen', 'Weder Fisch noch Fleisch']),
  ...group('ko-titel-4', 'col.title.t4', ['Es wird', 'Daran kann man sich gewöhnen', 'Die Richtung stimmt']),
  ...group('ko-titel-5', 'col.title.t5', ['Kneift mich mal!', 'Was für eine Zeit', 'Dieses Team!']),
];

const OPEN: MagBlock[] = [
  ...group('ko-open-1', 'col.open.t1', [
    'Liebe Leserinnen und Leser, ich habe lange überlegt, ob ich diese Kolumne schreibe oder einfach eine leere Seite abgebe. Die leere Seite hätte besser verteidigt.',
    'Man soll ja immer das Positive sehen. Ich habe es gesucht, ehrlich. Gefunden habe ich vor allem den Parkplatz.',
    'Es gibt Wochen, in denen Eishockey Freude macht. Die letzten vier gehörten nicht dazu.',
  ]),
  ...group('ko-open-2', 'col.open.t2', [
    'Ich will nicht schwarzmalen, aber grau ist auch keine schöne Farbe.',
    'Die letzten Wochen in {team} lassen sich mit einem Wort beschreiben: ausbaufähig.',
    'Wer sich die letzten vier Wochen schöngeredet hat, braucht jetzt einen Moment Ruhe.',
  ]),
  ...group('ko-open-3', 'col.open.t3', [
    'Nüchtern betrachtet war das ein Monat, wie ihn ein Trainer im Herbst unterschreibt und im Frühjahr bereut.',
    'Es war nicht alles schlecht, es war nicht alles gut – es war Eishockey.',
    'Ein Monat ohne große Ausschläge. Das kann man langweilig nennen oder solide.',
  ]),
  ...group('ko-open-4', 'col.open.t4', [
    'Man darf sich ruhig einmal freuen, auch wenn das in {team} manchem schwerfällt.',
    'Die letzten Wochen haben Spaß gemacht. Das sagt man in dieser Kolumne nicht oft.',
    'Es läuft. Nicht perfekt, aber es läuft – und das spürt man in der Halle.',
  ]),
  ...group('ko-open-5', 'col.open.t5', [
    'Ich gebe es zu: Ich habe nach dem letzten Heimspiel auf dem Parkplatz gesungen. Laut.',
    'Wer in diesen Wochen nicht in der Halle war, hat etwas verpasst, das man nicht im Fernsehen nachholen kann.',
    'Seit ich über diese Mannschaft schreibe, war es selten so leicht, gute Laune zu haben.',
  ]),
];

const FACT = group('ko-fakt', 'col.fact', [
  ['{siege4} Siege, {niederlagen4} Niederlagen aus {spiele4} Spielen – das ist die Bilanz der letzten vier Wochen, Platz {platz} das Ergebnis.', {}],
  ['Platz {platz}, {punkte} Punkte. In den letzten vier Wochen kamen {siege4} Siege aus {spiele4} Spielen dazu.', {}],
  ['Die Zahlen sprechen eine deutliche Sprache: {niederlagen4} Niederlagen in {spiele4} Spielen, Platz {platz}.', { tone: [1, 2] }],
  ['Die Zahlen sind auf unserer Seite: {siege4} Siege in {spiele4} Spielen, Platz {platz} mit {punkte} Punkten.', { tone: [4, 5] }],
]);

const TREND: MagBlock[] = [
  ...group('ko-trend-up', 'col.trend.up', ['Und der Trend zeigt klar nach oben.', 'Vor allem: Es wird von Woche zu Woche besser.']),
  ...group('ko-trend-down', 'col.trend.down', ['Bedenklicher als der Platz ist die Richtung: Es geht abwärts.', 'Und was mir mehr Sorgen macht: Vorher lief es besser.']),
];

const STAR: MagBlock[] = [
  ...group('ko-star-1', 'col.star.t1', ['Einer immerhin hat sich nicht angesteckt: {star}, Notenschnitt {starNote}. Man möchte ihm ein Schild umhängen: „Ich war’s nicht.“', 'Lichtblick, falls jemand einen braucht: {star} mit einem Schnitt von {starNote}.']),
  ...group('ko-star-2', 'col.star.t2', ['Positiv fällt {star} auf, im Schnitt Note {starNote}. Mehr solche Leistungen, bitte.', 'Wenigstens {starNach} hält dagegen – Note {starNote} im Schnitt.']),
  ...group('ko-star-3', 'col.star.t3', ['Bester Mann der letzten Wochen war {star} mit einem Notenschnitt von {starNote}.', 'Konstant gut: {star}, Schnitt {starNote}.']),
  ...group('ko-star-4', 'col.star.t4', ['Ein Sonderlob verdient {star}: Notenschnitt {starNote}, und man hat das Gefühl, er hat noch Luft.', 'Herausragend war {star} mit Note {starNote} im Schnitt.']),
  ...group('ko-star-5', 'col.star.t5', ['Und dann ist da {star}. Notenschnitt {starNote}. Ich würde ihm ein Denkmal bauen, wenn die Stadt das genehmigt.', '{star} spielt gerade das Eishockey seines Lebens – Note {starNote} im Schnitt.']),
];

const FLOP = group('ko-flop', 'col.flop', [
  'Weniger glücklich: {flop}, im Schnitt Note {flopNote}. Da ist mehr drin, und das weiß er selbst.',
  '{flopNach} dagegen sucht noch seine Form – Notenschnitt {flopNote}.',
  ['Und {flop}? Note {flopNote} im Schnitt. Ich sage nichts, die Zahl sagt genug.', { tone: [1, 2] }],
]);

const WEAK: MagBlock[] = [
  ...group('ko-weak-pp', 'col.weak.pp', ['Die größte Baustelle bleibt das Powerplay: {quote} Erfolgsquote – das ist zu wenig für eine Mannschaft mit diesen Ansprüchen.', 'Überzahl? {quote}. Manchmal wäre Gleichzahl die gefährlichere Waffe.']),
  ...group('ko-weak-pk', 'col.weak.pk', ['Sorgen macht das Unterzahlspiel: nur {quote} überstandene Strafen.', 'Jede Strafe tut weh – {quote} Erfolgsquote in Unterzahl sind zu wenig.']),
  ...group('ko-weak-goalie', 'col.weak.goalie', ['Und hinten? Eine Fangquote von {quote} reicht in dieser Liga nicht für die obere Hälfte.', 'Die Torhüterposition bleibt ein Thema: {quote} gehaltene Schüsse.']),
  ...group('ko-weak-finish', 'col.weak.finish', ['Woran es hapert, ist die Chancenverwertung: {quote} – da bleiben Tore liegen.', 'Die Chancen sind da, die Tore nicht: {quote}.']),
  ...group('ko-weak-defense', 'col.weak.defense', ['Defensiv lässt die Mannschaft zu viel zu – {quote}, das ist Ligaspitze in der falschen Richtung.', 'Zu viele gute Chancen für den Gegner: {quote}.']),
  ...group('ko-weak-none', 'col.weak.none', ['Eine echte Schwachstelle sehe ich im Moment nicht – das ist mehr, als man über die meisten Teams sagen kann.', 'Die Statistik zeigt keine große Lücke. Jetzt muss es nur noch in den engen Spielen passen.']),
];

const NEXT = group('ko-next', 'col.next', [
  'Als Nächstes kommt {gegner}, danach {gegner2}. Da wird sich zeigen, was die letzten Wochen wert waren.',
  'Der Blick geht nach vorn: {gegner} wartet.',
  ['Und dann: Derby gegen {gegner}. Mehr Motivation braucht kein Mensch.', { derbyNext: true }],
  ['Als Nächstes geht es zu Hause gegen {gegner} – die Halle muss da ein Faktor sein.', { home: true }],
  ['Als Nächstes geht es nach {gegner}. Auswärts war zuletzt nicht immer Verlass.', { home: false }],
]);

const CLOSE: MagBlock[] = [
  ...group('ko-close-1', 'col.close.t1', ['Ich gehe jetzt spazieren. Ohne Schläger.', 'Bis nächsten Monat. Vielleicht schreibe ich dann über Handball.']),
  ...group('ko-close-2', 'col.close.t2', ['Es ist noch Zeit. Aber nicht mehr unendlich viel.', 'Ich bleibe dran. Ihr hoffentlich auch.']),
  ...group('ko-close-3', 'col.close.t3', ['Weiter geht’s. Wir sehen uns an der Bande.', 'Mehr dazu im nächsten Monat.']),
  ...group('ko-close-4', 'col.close.t4', ['So darf es weitergehen.', 'Ich freue mich auf die nächsten Wochen – und das meine ich ernst.']),
  ...group('ko-close-5', 'col.close.t5', ['Wer jetzt keine Dauerkarte hat, ist selbst schuld.', 'Wir sehen uns in der Halle. Ich bin die heisere Stimme in Block C.']),
];

// ---------------------------------------------------------------- Ausbau (03.12.2026)
const MORE: MagBlock[] = [
  ...group('ko-titel-1b', 'col.title.t1', ['Ich hab’s ja gesagt', 'Eiszeit? Eher Eiszeitalter', 'Danke für gar nichts']),
  ...group('ko-titel-2b', 'col.title.t2', ['Wach auf, {team}!', 'Zu wenig, zu spät, zu oft', 'Die Geduld wird dünner']),
  ...group('ko-titel-3b', 'col.title.t3', ['Alles im grünen Bereich? Fast.', 'Durchatmen und weiter', 'Die Wahrheit liegt auf dem Eis']),
  ...group('ko-titel-4b', 'col.title.t4', ['Da wächst was', 'Gute Wochen, gute Laune', 'Man darf sich freuen']),
  ...group('ko-titel-5b', 'col.title.t5', ['Ein Rausch in Vereinsfarben', 'Ich will nie wieder nach Hause', 'Halt mich fest!']),
  ...group('ko-open-1b', 'col.open.t1', [
    'Ich habe in den letzten Wochen viel gelernt. Zum Beispiel, wie lang sechzig Minuten sein können.',
    'Wer dachte, schlechter geht es nicht, wurde in den letzten vier Wochen eines Besseren belehrt.',
    'Mein Arzt hat mir geraten, mich weniger aufzuregen. Er hat offenbar keine Dauerkarte.',
    'Ich schreibe diese Zeilen mit einem Tee. Kamille. Hilft nicht.',
    'Ich wollte diese Kolumne eigentlich mit einem Witz beginnen. Dann habe ich mir die Ergebnisse angesehen.',
  ]),
  ...group('ko-open-2b', 'col.open.t2', [
    'Es ist nicht alles schlecht. Aber es ist auch nicht viel gut.',
    'Manchmal muss man unbequeme Dinge schreiben. Das hier ist so ein Moment.',
    'Ich mag diese Mannschaft. Gerade deshalb ärgere ich mich.',
    'Die letzten Wochen waren zäh wie ein Eis, das niemand aufbereitet hat.',
    'Wir müssen reden. Nicht laut, aber deutlich.',
  ]),
  ...group('ko-open-3b', 'col.open.t3', [
    'Bevor wir uns in Euphorie oder Untergangsstimmung stürzen: ein paar Fakten.',
    'Vier Wochen, viele Eindrücke, eine Mannschaft auf der Suche nach Konstanz.',
    'Ich versuche es heute einmal ganz sachlich. Mal sehen, wie lange ich durchhalte.',
    'Der Monat hatte Höhen und Tiefen, aber keine, die einen umhauen.',
    'Kurze Bestandsaufnahme, ohne Schnörkel.',
  ]),
  ...group('ko-open-4b', 'col.open.t4', [
    'Es macht wieder Spaß, in die Halle zu gehen. Das war nicht immer so.',
    'Ich habe ein Lächeln im Gesicht, wenn ich an die letzten Wochen denke. Sie hoffentlich auch.',
    'Wer hätte das gedacht? Ich, ehrlich gesagt, nur halb.',
    'Gute Nachrichten sind selten in diesem Geschäft. Heute habe ich gleich mehrere.',
    'Man spürt es in der Halle, man spürt es in der Stadt: Da passiert gerade etwas.',
  ]),
  ...group('ko-open-5b', 'col.open.t5', [
    'Beim Frühstück werde ich gefragt, warum ich summe. Antwort: Eishockey.',
    'Ich habe mir vorgenommen, sachlich zu bleiben. Das klappt heute nicht.',
    'Es gibt Wochen, für die man diesen Sport erfunden hat. Wir hatten gleich vier davon.',
    'Liebe Leserinnen und Leser, ich bin heiser, müde und überglücklich.',
    'Was diese Mannschaft gerade abliefert, verdient Großbuchstaben. Ich halte mich zurück. Fast.',
  ]),
  ...group('ko-fakt-b', 'col.fact', [
    ['Bilanz der letzten vier Wochen: {siege4} Siege, {niederlagen4} Niederlagen. Das ergibt Platz {platz}.', {}],
    ['{niederlagen4} Niederlagen in {spiele4} Spielen, Platz {platz} – das ist kein Ausrutscher mehr, das ist ein Muster.', { tone: [1, 1] }],
    ['Zu viele Niederlagen: {niederlagen4} aus {spiele4} Spielen. Platz {platz} ist die logische Folge.', { tone: [2, 2] }],
    ['{siege4} Siege, {niederlagen4} Niederlagen – ausgeglichen, Platz {platz}.', { tone: [3, 3] }],
    ['{siege4} Siege in {spiele4} Spielen, das kann sich sehen lassen. Platz {platz}, {punkte} Punkte.', { tone: [4, 4] }],
    ['{siege4} Siege aus {spiele4} Spielen, Platz {platz}. Ich schreibe das extra noch einmal hin, weil es so schön ist.', { tone: [5, 5] }],
    ['Die nackten Zahlen: Platz {platz}, {punkte} Punkte, aus den letzten {spiele4} Spielen {siege4} Siege.', {}],
    ['Platz {platz}. Ich schaue jeden Morgen nach, ob sich jemand verschrieben hat.', { tone: [5, 5], top3: true }],
  ]),
  ...group('ko-trend-b', 'col.trend.up', ['Die Kurve zeigt nach oben, und das nicht zu knapp.', 'Besser als noch vor ein paar Wochen ist es allemal.', 'Es wird besser. Langsam, aber spürbar.']),
  ...group('ko-trend-down-b', 'col.trend.down', ['Die Richtung stimmt nicht mehr – vor ein paar Wochen sah das besser aus.', 'Der Schwung vom Saisonbeginn ist irgendwo liegen geblieben.', 'Wer die letzten Wochen mit den ersten vergleicht, sieht einen deutlichen Knick.']),
  ...group('ko-star-1b', 'col.star.t1', ['Ein Mann spielt, als hätte man ihn nicht informiert, dass die anderen aufgegeben haben: {star}, Note {starNote}.', 'Wer Hoffnung sucht, findet sie bei {starNach}. Schnitt {starNote}. Sonst bei niemandem.']),
  ...group('ko-star-2b', 'col.star.t2', ['Einer zieht den Karren: {star}, Notenschnitt {starNote}. Er kann es aber nicht allein.', '{starNach} ist der Lichtblick – Note {starNote}. Mehr Mitstreiter wären schön.']),
  ...group('ko-star-3b', 'col.star.t3', ['Auf {starNach} ist Verlass: Notenschnitt {starNote} in den letzten Wochen.', 'Die beste Note im Team hat {star} – im Schnitt {starNote}.']),
  ...group('ko-star-4b', 'col.star.t4', ['{star} ist gerade in der Form seines Lebens – Note {starNote} im Schnitt.', 'Wer {starNach} zuschaut, versteht, warum man Eintritt zahlt. Schnitt {starNote}.']),
  ...group('ko-star-5b', 'col.star.t5', ['{starNach}! Notenschnitt {starNote}! Ich setze ein Ausrufezeichen und noch eins!', 'Ich habe {star} in diesem Monat öfter gefeiert als meinen Geburtstag. Note {starNote}.']),
  ...group('ko-flop-b', 'col.flop', [
    'Sorgen macht mir {flop}: Note {flopNote} im Schnitt – da passt gerade wenig zusammen.',
    ['{flopNach} würde ich gern mal wieder lächeln sehen. Schnitt {flopNote} – das drückt aufs Gemüt.', { tone: [3, 5] }],
    'Ein Sorgenkind gibt es auch: {flop} mit Note {flopNote}.',
    ['{flopNach}, Note {flopNote}. Ein Gespräch beim Trainer dürfte fällig sein.', { tone: [1, 3] }],
  ]),
  ...group('ko-weak-pp-b', 'col.weak.pp', ['Das Powerplay ist eine Sammlung von Querpässen ohne Abschluss – {quote} Erfolgsquote.', 'Wenn der Gegner auf die Strafbank geht, wird es bei uns gefährlich – für uns: {quote} im Powerplay.']),
  ...group('ko-weak-pk-b', 'col.weak.pk', ['Strafen tun uns doppelt weh: {quote} der Unterzahlsituationen überstanden.', 'Das Penalty-Killing verdient den Namen derzeit kaum: {quote}.']),
  ...group('ko-weak-goalie-b', 'col.weak.goalie', ['Im Tor fehlt die Sicherheit: {quote} Fangquote ist zu wenig.', 'Ein Torhüter muss auch mal einen Unhaltbaren halten. Mit {quote} passiert das zu selten.']),
  ...group('ko-weak-finish-b', 'col.weak.finish', ['Vor dem Tor fehlt die Kaltschnäuzigkeit: {quote}.', 'Wir erarbeiten uns Chancen, aber verwerten sie nicht: {quote}.']),
  ...group('ko-weak-defense-b', 'col.weak.defense', ['Hinten brennt es zu oft: {quote}.', 'Der Slot vor unserem Tor ist zu oft ein Selbstbedienungsladen: {quote}.']),
  ...group('ko-weak-none-b', 'col.weak.none', ['Keine Schwachstelle zu finden, auch wenn ich es berufsbedingt versucht habe.', 'Ich habe nach einer Baustelle gesucht. Gefunden habe ich nur Kleinigkeiten.']),
  ...group('ko-next-b', 'col.next', [
    'Jetzt geht es gegen {gegner}. Ein guter Gradmesser.',
    ['Nächster Halt: {gegner}, auswärts. Ich fahre mit, ihr hoffentlich auch.', { home: false }],
    ['Zu Hause gegen {gegner} – und die Halle sollte voll sein.', { home: true }],
    ['Das Derby gegen {gegner} steht an. Muss ich mehr sagen?', { derbyNext: true }],
    'Die nächsten Gegner heißen {gegner} und {gegner2}. Schwer, aber machbar.',
    ['Gegen {gegner} wird sich zeigen, ob das ein Zwischentief war oder mehr.', { tone: [1, 2] }],
  ]),
  ...group('ko-close-1b', 'col.close.t1', ['Ich bin dann mal weg. Zum Glück nur bis zum nächsten Heimspiel.', 'Wer Hoffnung hat, möge sie bitte an der Geschäftsstelle abgeben. Dort wird sie gebraucht.', 'Ich hätte gern einen besseren Schluss. Die Mannschaft auch.']),
  ...group('ko-close-2b', 'col.close.t2', ['Mehr Mut, mehr Biss, mehr Punkte. In dieser Reihenfolge.', 'Ich erwarte eine Reaktion. Die Kurve auch.', 'Noch glaube ich an diese Mannschaft. Bitte bestätigt mich.']),
  ...group('ko-close-3b', 'col.close.t3', ['Schauen wir, was der nächste Monat bringt.', 'Ich bleibe gespannt – und Sie hoffentlich auch.', 'Bis zum nächsten Mal, wir sehen uns an der Bande.']),
  ...group('ko-close-4b', 'col.close.t4', ['Bitte genau so weitermachen.', 'Ich gehe jetzt mit einem guten Gefühl ins Bett. Das kommt nicht so oft vor.', 'Die Richtung stimmt – jetzt bloß nicht abheben.']),
  ...group('ko-close-5b', 'col.close.t5', ['Ich gehe jetzt Trikots kaufen. Für die ganze Familie.', 'Sollte ich im nächsten Monat sachlicher klingen, war die Mannschaft schuld. Hoffentlich nicht.', 'Schreibt mir, wenn ihr eine bessere Mannschaft kennt. Ich warte.']),
];

// Ausbau 2 (03.12.2026): Saisonphasen und Tabellenlage
const MORE2: MagBlock[] = [
  ...group('ko-open-phase', 'col.open.t3', [['Die ersten Wochen sind gespielt, Zeit für eine erste Einordnung.', { early: true }], ['Die Hauptrunde biegt auf die Zielgerade ein, und ich ziehe Bilanz.', { month: [2, 3] }]]),
  ...group('ko-open-phase-4', 'col.open.t4', [['Weihnachten kam dieses Jahr früher – zumindest in unserer Halle.', { month: 12 }], ['Was für ein Start in die Saison!', { early: true }]]),
  ...group('ko-open-phase-2', 'col.open.t2', [['Der Saisonstart war holprig, und ich hoffe, das bleibt nur ein Start.', { early: true }], ['Die Zeit wird knapp. Und die Mannschaft wirkt nicht so, als hätte sie es gemerkt.', { month: [2, 3] }]]),
  ...group('ko-fakt-lage', 'col.fact', [['Platz {platz} – die Playoffplätze sind in Reichweite, aber noch nicht im Sack.', { tone: [3, 4] }], ['Platz {platz}, und unten wird es eng. Die Rechnung ist einfach: Punkte müssen her.', { bottom3: true }]]),
  ...group('ko-weak-c', 'col.weak.pp', ['Im Powerplay ({quote}) verschenken wir Spiele. So einfach, so ärgerlich.']),
  ...group('ko-weak-pk-c', 'col.weak.pk', ['Das Unterzahlspiel ({quote}) ist die offene Flanke.']),
  ...group('ko-weak-goalie-c', 'col.weak.goalie', ['Im Tor ({quote}) fehlt der Rückhalt, den eine Mannschaft in engen Spielen braucht.']),
  ...group('ko-weak-finish-c', 'col.weak.finish', ['Effizienz bleibt das Stichwort: {quote}.']),
  ...group('ko-weak-defense-c', 'col.weak.defense', ['Hinten fehlt die Ordnung: {quote}.']),
  ...group('ko-star-3c', 'col.star.t3', ['Positiv: {star} hält das Niveau hoch, Note {starNote} im Schnitt.']),
  ...group('ko-star-4c', 'col.star.t4', ['{star} spielt mit einer Leichtigkeit, die ansteckt – Note {starNote}.']),
  ...group('ko-flop-c', 'col.flop', [['Bei {flopNach} (Note {flopNote}) läuft es nicht – die Mannschaft fängt das gerade auf.', { tone: [4, 5] }]]),
  ...group('ko-next-c', 'col.next', [['Es folgen {gegner} und {gegner2} – zwei Spiele, in denen wir punkten müssen.', { bottom3: true }], ['Als Nächstes {gegner}. Ein Sieg, und die Tabelle sieht noch freundlicher aus.', { tone: [4, 5] }]]),
  ...group('ko-close-3c', 'col.close.t3', ['Die Saison ist ein Marathon. Wir sind irgendwo zwischen Kilometer zwanzig und dreißig.']),
];

export const KOLUMNE: MagBlock[] = [...TITLE, ...OPEN, ...FACT, ...TREND, ...STAR, ...FLOP, ...WEAK, ...NEXT, ...CLOSE, ...MORE, ...MORE2];
