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

export const KOLUMNE: MagBlock[] = [...TITLE, ...OPEN, ...FACT, ...TREND, ...STAR, ...FLOP, ...WEAK, ...NEXT, ...CLOSE];
