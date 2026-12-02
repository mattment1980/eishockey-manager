/**
 * Interview (Magazin „Eiszeit“): Fragen nach Lage, Antworten nach Charakterzug – Format siehe format.ts.
 * Gesprächspartner im Wechsel: eigener Trainer (coach), Kapitän (captain), Spieler aus dem Team des Monats (star),
 * Trainer eines Gegners (oppCoach). Plätze:
 *   iv.intro.<art> · iv.q.player.<thema> / iv.q.coach.<thema> / iv.q.any.<thema> · iv.a.<thema>.<stil>
 * Themen: lage_gut · lage_mittel · lage_schlecht · form_gut · form_mittel · form_schlecht (Spieler) · derby · verletzung · vertrag (Spieler)
 *   · schwach (Trainer: Schwachstelle) · gegner (fremder Trainer über den Manager-Verein) · playoffs · ausblick
 * Stile Spieler (Charakterzug): leader · diva · clown · hitzkopf · stiller · neutral (fremde Spieler, ohne Zug)
 * Stile Trainer: streng (Disziplinfanatiker) · motivator · analytiker (Taktikfuchs/Ausbilder) · sachlich
 * Platzhalter: {name} {nachname} {rolle} {team} {platz} {punkte} {serie} {gegner} (nächster Gegner) {mein} (Manager-Verein)
 *   {note} {tore} {vorlagen} {scorer} (Monat) {verletzter} · {monat} {liga}
 */
import { group, type MagBlock } from './format.ts';

const INTRO: MagBlock[] = [
  ...group('iv-intro-coach', 'iv.intro.coach', ['Wir haben {name} nach dem Training abgefangen – mit Kaffee, aber ohne Schonfrist.', 'Der Trainer von {team} im Gespräch über Platz {platz}, Formkurven und das, was kommt.']),
  ...group('iv-intro-captain', 'iv.intro.captain', ['Er trägt das C auf der Brust: {name} über die Lage in {team}.', 'Kapitän {name} nahm sich Zeit für uns – zwischen Eisbad und Videoanalyse.']),
  ...group('iv-intro-star', 'iv.intro.star', ['Im Team des Monats, im Gespräch mit uns: {name} aus {team}.', 'Der Monat seines Lebens? {name} im Interview.']),
  ...group('iv-intro-opp', 'iv.intro.oppCoach', ['Blick über den Tellerrand: {name}, Trainer in {team}, über seine Mannschaft – und über {mein}.', 'Der Gegner hat das Wort: {name} ({team}) im Gespräch.']),
];

const Q: MagBlock[] = [
  ...group('iv-q-lage-gut', 'iv.q.any.lage_gut', ['Platz {platz}, {punkte} Punkte – was läuft gerade so gut?', 'Ihr gewinnt gerade fast alles. Woran liegt das?', ['{serie} Siege in Folge – wird man da nicht übermütig?', { streak: 3 }]]),
  ...group('iv-q-lage-mittel', 'iv.q.any.lage_mittel', ['Platz {platz} – zufrieden oder unruhig?', 'Mal gut, mal weniger gut: Wie erklären Sie die Schwankungen?']),
  ...group('iv-q-lage-schlecht', 'iv.q.any.lage_schlecht', ['Platz {platz}, die Ergebnisse stimmen nicht. Was ist los?', ['{serie} Niederlagen am Stück – wie ist die Stimmung in der Kabine?', { losing: 3 }], 'Von außen wirkt es, als fehle das Selbstvertrauen. Täuscht das?']),
  ...group('iv-q-form-gut', 'iv.q.player.form_gut', ['Notenschnitt {note} im {monat} – haben Sie das Gefühl, gerade alles richtig zu machen?', '{scorer} Punkte im {monat}. Was ist Ihr Geheimnis?']),
  ...group('iv-q-form-mittel', 'iv.q.player.form_mittel', ['Wie zufrieden sind Sie mit Ihren eigenen Leistungen?', 'Note {note} im Schnitt – solide. Reicht Ihnen das?']),
  ...group('iv-q-form-schlecht', 'iv.q.player.form_schlecht', ['Ihr Notenschnitt liegt bei {note}. Wie gehen Sie mit Kritik um?', 'Es läuft persönlich nicht rund. Was fehlt?']),
  ...group('iv-q-derby', 'iv.q.any.derby', ['Als Nächstes kommt {gegner} – Derby. Ist das ein Spiel wie jedes andere?', 'Derby gegen {gegner}. Wie schläft man in der Nacht davor?']),
  ...group('iv-q-verletzung', 'iv.q.any.verletzung', ['{verletzter} fällt aus. Wie fängt die Mannschaft das auf?', 'Wie sehr fehlt {verletzter}?']),
  ...group('iv-q-vertrag', 'iv.q.player.vertrag', ['Ihr Vertrag läuft aus. Bleiben Sie?', 'Die Frage, die alle stellen: Wie geht es nach der Saison weiter?']),
  ...group('iv-q-schwach', 'iv.q.coach.schwach', ['Wo sehen Sie die größte Baustelle?', 'Was muss sich verbessern, damit es weiter nach oben geht?']),
  ...group('iv-q-gegner', 'iv.q.coach.gegner', ['Als Nächstes geht es gegen {mein}. Was erwarten Sie?', 'Wie schätzen Sie {mein} ein?']),
  ...group('iv-q-playoffs', 'iv.q.any.playoffs', ['Die Playoffs rücken näher. Ist das schon Thema?', 'Wie weit kann es für {team} in diesem Jahr gehen?']),
  ...group('iv-q-ausblick', 'iv.q.any.ausblick', ['Was nehmen Sie sich für die nächsten Wochen vor?', 'Zum Schluss: Wo steht {team} am Saisonende?']),
];

const A: MagBlock[] = [
  // Lage gut
  ...group('iv-a-lg-leader', 'iv.a.lage_gut.leader', ['Wir arbeiten füreinander. Jeder blockt Schüsse, jeder fährt zurück. So einfach – und so schwer.', 'Weil keiner sich zu schade ist. Das lebe ich vor, und die Jungs ziehen mit.']),
  ...group('iv-a-lg-diva', 'iv.a.lage_gut.diva', ['Wenn die richtigen Spieler die richtige Eiszeit bekommen, passiert so etwas. Ich sage das nur.', 'Ich fühle mich wohl, also läuft es. Das hängt bei uns enger zusammen, als manche glauben.']),
  ...group('iv-a-lg-clown', 'iv.a.lage_gut.clown', ['Neue Kabinenmusik. Ich bin für die Playlist verantwortlich, also: gern geschehen.', 'Wir haben aufgehört, die Socken zu waschen. Nein, Spaß. Teilweise.']),
  ...group('iv-a-lg-hitzkopf', 'iv.a.lage_gut.hitzkopf', ['Wir gehen dahin, wo es wehtut. Und die anderen merken, dass wir nicht zurückziehen.', 'Weil wir endlich mit Feuer spielen. Ohne Feuer gewinnst du nichts.']),
  ...group('iv-a-lg-stiller', 'iv.a.lage_gut.stiller', ['Wir machen unsere Arbeit. Mehr gibt es dazu eigentlich nicht zu sagen.', 'Training, Spiel, Regeneration. Wiederholen.']),
  ...group('iv-a-lg-neutral', 'iv.a.lage_gut.neutral', ['Wir spielen als Team und halten uns an den Plan. Dann kommen die Ergebnisse.', 'Es macht gerade einfach Spaß. Aber wir wissen, dass es schnell anders aussehen kann.']),
  ...group('iv-a-lg-streng', 'iv.a.lage_gut.streng', ['Disziplin. Wir nehmen kaum dumme Strafen, und die Abläufe sitzen. Das ist kein Zufall.', 'Weil wir hart arbeiten und niemand eine Extrawurst bekommt.']),
  ...group('iv-a-lg-motivator', 'iv.a.lage_gut.motivator', ['Die Jungs glauben an sich. Das ist das Wichtigste, das man in einer Kabine haben kann.', 'Die Stimmung ist großartig – und gute Stimmung gewinnt Spiele.']),
  ...group('iv-a-lg-analytiker', 'iv.a.lage_gut.analytiker', ['Unsere Zoneneintritte sind sauberer geworden, wir verlieren weniger Scheiben an der blauen Linie. Das sieht man in den Zahlen.', 'Wir haben das System nachgeschärft, die Abstände stimmen jetzt. Der Rest folgt daraus.']),
  ...group('iv-a-lg-sachlich', 'iv.a.lage_gut.sachlich', ['Wir sind zufrieden, aber nicht satt. Die Saison ist lang.', 'Die Mannschaft setzt um, was wir besprechen. Mehr kann man sich nicht wünschen.']),
  // Lage mittel
  ...group('iv-a-lm-leader', 'iv.a.lage_mittel.leader', ['Unruhig ist das falsche Wort. Fordernd. Wir können mehr, und ich sage das in der Kabine auch.']),
  ...group('iv-a-lm-diva', 'iv.a.lage_mittel.diva', ['Wenn alle ihre Rolle finden, sind wir deutlich besser. Manche Rollen passen halt noch nicht.']),
  ...group('iv-a-lm-clown', 'iv.a.lage_mittel.clown', ['Platz {platz} ist wie lauwarmer Kaffee: trinkbar, aber man hofft auf mehr.']),
  ...group('iv-a-lm-hitzkopf', 'iv.a.lage_mittel.hitzkopf', ['Zufrieden? Nie. Ich will jedes Spiel gewinnen, und wenn nicht, ärgere ich mich zwei Tage.']),
  ...group('iv-a-lm-stiller', 'iv.a.lage_mittel.stiller', ['Wir arbeiten weiter. Die Tabelle schauen wir im März an.']),
  ...group('iv-a-lm-neutral', 'iv.a.lage_mittel.neutral', ['Es ist okay, aber wir wollen konstanter werden.', 'Wir haben gute und schlechte Tage. Die schlechten müssen weniger werden.']),
  ...group('iv-a-lm-streng', 'iv.a.lage_mittel.streng', ['Unruhig bin ich, wenn wir unkonzentriert sind. Das waren wir zu oft.']),
  ...group('iv-a-lm-motivator', 'iv.a.lage_mittel.motivator', ['Ich sehe eine Mannschaft, die sich gerade findet. Das braucht Geduld, aber es lohnt sich.']),
  ...group('iv-a-lm-analytiker', 'iv.a.lage_mittel.analytiker', ['Die Zahlen sagen, wir sind besser als die Tabelle. Jetzt müssen die Ergebnisse den Zahlen folgen.']),
  ...group('iv-a-lm-sachlich', 'iv.a.lage_mittel.sachlich', ['Wir sind im Soll, mehr nicht. Daran arbeiten wir.']),
  // Lage schlecht
  ...group('iv-a-ls-leader', 'iv.a.lage_schlecht.leader', ['Die Stimmung ist angespannt, natürlich. Aber niemand zeigt mit dem Finger auf andere – das lasse ich nicht zu.', 'Wir kommen da nur gemeinsam raus. Ich gehe voran, jeden Tag.']),
  ...group('iv-a-ls-diva', 'iv.a.lage_schlecht.diva', ['Ich mache meinen Job. Ob alle anderen das tun, müssen Sie andere fragen.', 'Es ist schwer, Leistung zu bringen, wenn das Umfeld nicht stimmt. Mehr sage ich dazu nicht.']),
  ...group('iv-a-ls-clown', 'iv.a.lage_schlecht.clown', ['Ehrlich? Ich versuche, die Stimmung hochzuhalten. Heute Morgen gab es Kuchen. Hat nicht gereicht.', 'Schlechte Phasen gibt es überall. Wir haben gerade eine besonders gründliche.']),
  ...group('iv-a-ls-hitzkopf', 'iv.a.lage_schlecht.hitzkopf', ['Ich bin stinksauer. Auf mich, auf uns. Und das darf man ruhig sehen.', 'Das ist nicht unser Anspruch. Ich hoffe, jeder in der Kabine ist so wütend wie ich.']),
  ...group('iv-a-ls-stiller', 'iv.a.lage_schlecht.stiller', ['Reden hilft jetzt wenig. Wir müssen es auf dem Eis lösen.', 'Wir arbeiten. Mehr kann ich nicht versprechen.']),
  ...group('iv-a-ls-neutral', 'iv.a.lage_schlecht.neutral', ['Es ist eine schwierige Phase. Wir müssen einfacher spielen und Fehler abstellen.']),
  ...group('iv-a-ls-streng', 'iv.a.lage_schlecht.streng', ['Wir sind zu undiszipliniert. Das wird sich ändern – im Training, ab morgen.', 'Ich erwarte von jedem hundert Prozent. Die habe ich zuletzt nicht immer gesehen.']),
  ...group('iv-a-ls-motivator', 'iv.a.lage_schlecht.motivator', ['Ich glaube an diese Jungs. Mehr als je zuvor. Krisen schweißen zusammen.', 'Kopf hoch ist leicht gesagt, aber genau das arbeiten wir gerade ab.']),
  ...group('iv-a-ls-analytiker', 'iv.a.lage_schlecht.analytiker', ['Wir verlieren zu viele Zweikämpfe an den Banden und lassen zu viel aus dem Slot zu. Das sind lösbare Probleme.']),
  ...group('iv-a-ls-sachlich', 'iv.a.lage_schlecht.sachlich', ['Die Ergebnisse sind nicht gut, das ist klar. Wir analysieren und arbeiten.']),
  // Form
  ...group('iv-a-fg-leader', 'iv.a.form_gut.leader', ['Persönliche Statistiken sind nett, aber nur, wenn wir gewinnen.']),
  ...group('iv-a-fg-diva', 'iv.a.form_gut.diva', ['Ich habe nie an mir gezweifelt. Andere vielleicht.', 'Wenn man mich spielen lässt, liefere ich. Das ist der Beweis.']),
  ...group('iv-a-fg-clown', 'iv.a.form_gut.clown', ['Neue Schläger. Und ich habe aufgehört, vor dem Spiel Pommes zu essen. Größtenteils.']),
  ...group('iv-a-fg-hitzkopf', 'iv.a.form_gut.hitzkopf', ['Ich spiele mit Wut im Bauch. Gerade lenke ich sie in die richtige Richtung.']),
  ...group('iv-a-fg-stiller', 'iv.a.form_gut.stiller', ['Ich versuche, jeden Wechsel gleich zu spielen. Manchmal fällt dann eben ein Tor.']),
  ...group('iv-a-fg-neutral', 'iv.a.form_gut.neutral', ['Ich fühle mich gut, und die Mitspieler machen es mir leicht.', 'Selbstvertrauen. Wenn die erste Scheibe reingeht, läuft vieles einfacher.']),
  ...group('iv-a-fm-leader', 'iv.a.form_mittel.leader', ['Es reicht nie. Gerade von mir muss mehr kommen.']),
  ...group('iv-a-fm-diva', 'iv.a.form_mittel.diva', ['Mit mehr Eiszeit wären die Zahlen auch besser. Das ist einfache Mathematik.']),
  ...group('iv-a-fm-clown', 'iv.a.form_mittel.clown', ['Solide ist mein zweiter Vorname. Der erste ist schöner.']),
  ...group('iv-a-fm-hitzkopf', 'iv.a.form_mittel.hitzkopf', ['Mir reicht das nicht. Ich will der sein, über den die Gegner reden.']),
  ...group('iv-a-fm-stiller', 'iv.a.form_mittel.stiller', ['Ich arbeite daran, konstanter zu werden.']),
  ...group('iv-a-fm-neutral', 'iv.a.form_mittel.neutral', ['Es geht in die richtige Richtung, aber es ist noch Luft nach oben.']),
  ...group('iv-a-fs-leader', 'iv.a.form_schlecht.leader', ['Kritik ist berechtigt. Ich stelle mich ihr und arbeite mich da raus.']),
  ...group('iv-a-fs-diva', 'iv.a.form_schlecht.diva', ['Noten sind Meinungen. Ich kenne meinen Wert.', 'Wer mich in der falschen Reihe spielen lässt, darf sich über die Noten nicht wundern.']),
  ...group('iv-a-fs-clown', 'iv.a.form_schlecht.clown', ['Ich lese keine Noten. Meine Mutter schon, und sie hat angerufen.']),
  ...group('iv-a-fs-hitzkopf', 'iv.a.form_schlecht.hitzkopf', ['Die Kritik ärgert mich. Am meisten ärgert mich, dass sie stimmt.']),
  ...group('iv-a-fs-stiller', 'iv.a.form_schlecht.stiller', ['Ich muss mehr Extraschichten machen. Das tue ich.']),
  ...group('iv-a-fs-neutral', 'iv.a.form_schlecht.neutral', ['Jeder hat mal so eine Phase. Wichtig ist, wie man rauskommt.']),
  // Derby
  ...group('iv-a-derby-leader', 'iv.a.derby.leader', ['Kein Spiel ist wie das Derby. Ich werde den Jungs sagen, was es den Leuten bedeutet.']),
  ...group('iv-a-derby-diva', 'iv.a.derby.diva', ['Große Spiele sind meine Spiele. Ich freue mich auf die Bühne.']),
  ...group('iv-a-derby-clown', 'iv.a.derby.clown', ['Ich schlafe wie ein Baby. Also: alle zwei Stunden aufwachen und schreien.']),
  ...group('iv-a-derby-hitzkopf', 'iv.a.derby.hitzkopf', ['Ein Derby verliert man nicht. Punkt. Da wird es knallen.']),
  ...group('iv-a-derby-stiller', 'iv.a.derby.stiller', ['Drei Punkte wie sonst auch. Aber ja, die Halle wird voll sein.']),
  ...group('iv-a-derby-neutral', 'iv.a.derby.neutral', ['Natürlich ist es etwas Besonderes. Die Fans leben dafür.']),
  ...group('iv-a-derby-streng', 'iv.a.derby.streng', ['Emotionen ja, Dummheiten nein. Wer im Derby eine unnötige Strafe nimmt, sitzt danach länger.']),
  ...group('iv-a-derby-motivator', 'iv.a.derby.motivator', ['Für solche Spiele spielt man Eishockey. Ich muss niemanden motivieren.']),
  ...group('iv-a-derby-analytiker', 'iv.a.derby.analytiker', ['Derbys sind emotional, deshalb müssen wir strukturiert bleiben. Wer den Kopf behält, gewinnt.']),
  ...group('iv-a-derby-sachlich', 'iv.a.derby.sachlich', ['Wir bereiten uns vor wie auf jedes Spiel. Die Atmosphäre ist ein Bonus.']),
  // Verletzung
  ...group('iv-a-verl-leader', 'iv.a.verletzung.leader', ['{verletzter} fehlt uns, aber jeder muss jetzt einen Schritt mehr machen. Ich zuerst.']),
  ...group('iv-a-verl-diva', 'iv.a.verletzung.diva', ['Dann müssen andere Verantwortung übernehmen. Ich bin bereit, wenn man mich lässt.']),
  ...group('iv-a-verl-clown', 'iv.a.verletzung.clown', ['Wir vermissen ihn. Vor allem seine schlechten Witze – jetzt muss ich die alle allein erzählen.']),
  ...group('iv-a-verl-hitzkopf', 'iv.a.verletzung.hitzkopf', ['Verletzungen gehören dazu. Ausreden nicht.']),
  ...group('iv-a-verl-stiller', 'iv.a.verletzung.stiller', ['Wir rücken zusammen. Mehr Eiszeit für andere, mehr Verantwortung.']),
  ...group('iv-a-verl-neutral', 'iv.a.verletzung.neutral', ['Er ist ein wichtiger Spieler. Aber wir haben einen breiten Kader.']),
  ...group('iv-a-verl-streng', 'iv.a.verletzung.streng', ['Wer jetzt reinkommt, hat seine Chance. Ich erwarte, dass er sie nutzt.']),
  ...group('iv-a-verl-motivator', 'iv.a.verletzung.motivator', ['Für andere ist das eine Riesenchance. Ich habe ein paar Jungs, die darauf brennen.']),
  ...group('iv-a-verl-analytiker', 'iv.a.verletzung.analytiker', ['Wir stellen die Reihen um und passen das Powerplay an. Kein System hängt an einem Spieler.']),
  ...group('iv-a-verl-sachlich', 'iv.a.verletzung.sachlich', ['Wir hoffen, dass er bald zurückkommt. Bis dahin müssen andere ran.']),
  // Vertrag
  ...group('iv-a-vertrag-leader', 'iv.a.vertrag.leader', ['Ich fühle mich hier zu Hause. Alles andere bespricht mein Berater mit dem Verein – aber ich habe einen Wunsch.']),
  ...group('iv-a-vertrag-diva', 'iv.a.vertrag.diva', ['Es gibt Interesse von anderen Klubs, das ist kein Geheimnis. Ich will spüren, dass man mich hier wirklich will.']),
  ...group('iv-a-vertrag-clown', 'iv.a.vertrag.clown', ['Ich bleibe, solange es hier die gute Bratwurst gibt. Also eventuell für immer.']),
  ...group('iv-a-vertrag-hitzkopf', 'iv.a.vertrag.hitzkopf', ['Ich denke nicht an Verträge, ich denke an das nächste Spiel. Fragen Sie im April noch mal.']),
  ...group('iv-a-vertrag-stiller', 'iv.a.vertrag.stiller', ['Das regeln wir intern. Ich konzentriere mich aufs Eishockey.']),
  ...group('iv-a-vertrag-neutral', 'iv.a.vertrag.neutral', ['Wir sind im Gespräch. Ich fühle mich wohl hier.']),
  // Schwachstelle (Trainer)
  ...group('iv-a-schw-streng', 'iv.a.schwach.streng', ['Strafen. Wir nehmen zu viele, und zu viele davon sind unnötig.']),
  ...group('iv-a-schw-motivator', 'iv.a.schwach.motivator', ['Der Glaube in engen Spielen. Wenn wir zurückliegen, lassen wir manchmal die Köpfe hängen.']),
  ...group('iv-a-schw-analytiker', 'iv.a.schwach.analytiker', ['Unser Spiel ohne Scheibe in der neutralen Zone. Da sind wir zu passiv und zu leicht zu überspielen.']),
  ...group('iv-a-schw-sachlich', 'iv.a.schwach.sachlich', ['Konstanz. Wir spielen zu oft nur 40 gute Minuten.']),
  // Gegner (fremder Trainer)
  ...group('iv-a-gegner-streng', 'iv.a.gegner.streng', ['{mein} spielt unangenehm. Wir müssen unsere Disziplin halten, dann gewinnen wir.']),
  ...group('iv-a-gegner-motivator', 'iv.a.gegner.motivator', ['Großer Respekt vor {mein}. Aber meine Jungs freuen sich auf genau solche Spiele.']),
  ...group('iv-a-gegner-analytiker', 'iv.a.gegner.analytiker', ['{mein} ist gut im Umschaltspiel. Wenn wir unsere Scheibenverluste reduzieren, nehmen wir ihnen die Waffe.']),
  ...group('iv-a-gegner-sachlich', 'iv.a.gegner.sachlich', ['Eine gute Mannschaft. Wir schauen aber vor allem auf uns.', '{mein} ist schwer zu spielen, das wissen wir. Wir sind vorbereitet.']),
  // Playoffs
  ...group('iv-a-po-leader', 'iv.a.playoffs.leader', ['Natürlich ist das Thema. Ich will mit diesen Jungs im Frühjahr noch Eishockey spielen.']),
  ...group('iv-a-po-diva', 'iv.a.playoffs.diva', ['In den Playoffs zeigt sich, wer ein Spieler ist. Ich freue mich darauf.']),
  ...group('iv-a-po-clown', 'iv.a.playoffs.clown', ['Ich lasse mir schon den Playoff-Bart wachsen. Bisher sieht er eher nach Hauptrunde aus.']),
  ...group('iv-a-po-hitzkopf', 'iv.a.playoffs.hitzkopf', ['Playoffs sind Krieg auf Kufen. Ich liebe das.']),
  ...group('iv-a-po-stiller', 'iv.a.playoffs.stiller', ['Spiel für Spiel. Wenn wir unsere Arbeit machen, kommen die Playoffs von allein.']),
  ...group('iv-a-po-neutral', 'iv.a.playoffs.neutral', ['Wir wollen dabei sein, ganz klar. Dann ist alles möglich.']),
  ...group('iv-a-po-streng', 'iv.a.playoffs.streng', ['Erst die Arbeit, dann die Playoffs. Wer jetzt schon träumt, verpasst sie.']),
  ...group('iv-a-po-motivator', 'iv.a.playoffs.motivator', ['Ich spüre, dass da etwas wächst. Im Frühjahr kann diese Mannschaft jeden ärgern.']),
  ...group('iv-a-po-analytiker', 'iv.a.playoffs.analytiker', ['In den Playoffs entscheiden Special Teams. Daran arbeiten wir jetzt schon gezielt.']),
  ...group('iv-a-po-sachlich', 'iv.a.playoffs.sachlich', ['Das Ziel ist klar formuliert. Wir sind auf einem guten Weg.']),
  // Ausblick
  ...group('iv-a-aus-leader', 'iv.a.ausblick.leader', ['Jeden Tag ein bisschen besser werden. Wenn das jeder macht, landen wir weit oben.']),
  ...group('iv-a-aus-diva', 'iv.a.ausblick.diva', ['Ich will meine Zahlen steigern. Wenn ich gut spiele, spielt das Team gut.']),
  ...group('iv-a-aus-clown', 'iv.a.ausblick.clown', ['Am Saisonende? Auf Mallorca, hoffentlich erst sehr spät.']),
  ...group('iv-a-aus-hitzkopf', 'iv.a.ausblick.hitzkopf', ['So weit oben wie möglich. Alles andere interessiert mich nicht.']),
  ...group('iv-a-aus-stiller', 'iv.a.ausblick.stiller', ['Das nächste Training. Dann das nächste Spiel.']),
  ...group('iv-a-aus-neutral', 'iv.a.ausblick.neutral', ['Wir wollen konstant punkten und uns oben festsetzen.']),
  ...group('iv-a-aus-streng', 'iv.a.ausblick.streng', ['Ich prognostiziere nichts. Ich trainiere.']),
  ...group('iv-a-aus-motivator', 'iv.a.ausblick.motivator', ['Da, wo wir hingehören – und ich glaube, das ist weiter oben, als viele denken.']),
  ...group('iv-a-aus-analytiker', 'iv.a.ausblick.analytiker', ['Wenn wir die Gegentore aus dem Slot reduzieren, sind wir ein Playoff-Team. So einfach ist die Rechnung.']),
  ...group('iv-a-aus-sachlich', 'iv.a.ausblick.sachlich', ['Wir schauen von Spiel zu Spiel. Abgerechnet wird am Ende.']),
];

export const INTERVIEW: MagBlock[] = [...INTRO, ...Q, ...A];
