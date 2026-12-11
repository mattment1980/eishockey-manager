/**
 * Leitartikel „Die Lage der Liga“ (Magazin „Eiszeit“) – Format siehe format.ts.
 * Je Geschichte (kind) Schlagzeile (head), Unterzeile (sub), Einstieg (open; next = Einstieg ab dem 2. Absatz),
 * Fakten (fact) und Wendung (twist); dazu Titel (lead.title) und Schluss (lead.close).
 * Geschichten: leader (neuer Tabellenführer), dominance (Spitzenreiter enteilt), tight (enges Rennen oben), streak (Siegesserie),
 * crash (Absturz/Niederlagenserie), surprise (Überraschungsteam), coach (Trainer unter Druck), goalie (Torhüter in Topform),
 * scorer (Punktejäger), derby, crowd (Zuschauerrekord), bottom (Abstiegskampf), month (bestes Team des Monats, Rückfall),
 * champion (Meister, Playoff-Ausgabe), final (Abschluss ohne Playoffs).
 * Platzhalter: {team} {teamVoll} {platz} {punkte} {spiele} {siege} {niederlagen} {liga} {monat} {saison} und je Geschichte (siehe media/magazine/index.ts findStories).
 */
import { group, type MagBlock } from './format.ts';

const TITLE = group('la-titel', 'lead.title', [
  'Die Lage der Liga', 'Der Monat in der {liga}', 'Was der {monat} uns gezeigt hat', 'Bilanz eines langen Monats', 'Zwischen Jubel und Krisensitzung',
  'Die {liga} im Schnelldurchlauf', ['Der Winter zeigt Zähne', { month: [12, 2] }], ['Ein Monat voller Fragezeichen', { early: true }],
  ['Jetzt wird es ernst', { month: [2, 4] }], ['Das Finale einer langen Saison', { playoffs: true }],
]);

const CLOSE = group('la-schluss', 'lead.close', [
  'Der nächste Monat wird zeigen, wer nur einen Lauf hatte und wer wirklich etwas aufbaut.',
  'Abgerechnet wird bekanntlich im Frühjahr – aber der {monat} hat ein paar Pflöcke eingeschlagen.',
  'Die Tabelle lügt selten. Im {monat} hat sie allerdings ein paar ziemlich steile Geschichten erzählt.',
  'Wer jetzt schon rechnet, rechnet zu früh. Wer jetzt nicht hinschaut, verpasst die halbe Saison.',
  'Fortsetzung folgt – und wenn der {monat} ein Maßstab war, wird sie nicht langweilig.',
  ['Die Saison ist noch jung, die Muster sind es nicht: Wer jetzt wackelt, muss schnell reagieren.', { early: true }],
  ['Die Hauptrunde biegt auf die Zielgerade ein. Ab jetzt zählt jeder Punkt doppelt – gefühlt jedenfalls.', { month: [2, 3] }],
  ['Weihnachten steht vor der Tür, aber Geschenke werden in dieser Liga keine verteilt.', { month: 12 }],
  ['Damit schließt sich das Kapitel {saison}. Die Sommerpause wird kurz, die Erinnerungen bleiben lang.', { playoffs: true }],
]);

// ---------------------------------------------------------------- neuer Tabellenführer
const LEADER: MagBlock[] = [
  ...group('la-leader-head', 'head.leader', ['Wachwechsel an der Spitze', '{team} übernimmt', 'Neuer Chef in der {liga}', 'Ganz oben: {team}', ['Endlich oben!', { mine: true }]]),
  ...group('la-leader-sub', 'sub.leader', [
    '{team} stößt {vorgaenger} vom Thron – und sieht dabei nicht aus wie eine Eintagsfliege.',
    'Mit {siege} Siegen aus {spiele} Spielen klettert {team} auf Platz 1.',
    'Der {monat} gehört {team}. Die Frage ist: Wie lange bleibt das so?',
  ]),
  ...group('la-leader-open', 'lead.open.leader', [
    'Es gibt einen neuen Namen ganz oben in der Tabelle, und er lautet {team}.',
    'Wer im {monat} auf die Tabelle geschaut hat, musste zweimal hinsehen: {team} grüßt von Platz 1.',
    'Der Thron hat einen neuen Besitzer.',
    ['Man reibt sich die Augen in der Halle: {team} ist Tabellenführer.', { mine: true }],
  ]),
  ...group('la-leader-next', 'lead.next.leader', [
    'Auch an der Spitze hat sich etwas getan: {team} hat {vorgaenger} abgelöst.',
    'Ganz oben gab es im {monat} einen Wechsel – {team} steht jetzt dort.',
  ]),
  ...group('la-leader-fact', 'lead.fact.leader', [
    '{siege} Siege aus {spiele} Spielen im {monat} reichten, um {vorgaenger} zu überholen; mit {punkte} Punkten liegt {team} jetzt {abstand} Zähler vor {zweiter}.',
    'Die Bilanz des Monats: {spiele} Spiele, {siege} Siege, {punkte} Punkte auf dem Konto – und ein Vorsprung von {abstand} Punkten auf {zweiter}.',
    '{vorgaenger} hat Federn gelassen, {team} hat zugegriffen: {siege} Siege im {monat}, Platz 1 mit {punkte} Punkten.',
  ]),
  ...group('la-leader-twist', 'lead.twist.leader', [
    'Ob das trägt? Die Spitze ist ein unbequemer Ort – jeder Gegner kommt jetzt mit einem Extra-Prozent.',
    'Bemerkenswert ist weniger der Platz als die Art: Das sah selten nach Glück aus.',
    ['Nur {abstand} Punkte Vorsprung – das ist eher ein Fingerzeig als ein Polster.', { gap: [0, 2] }],
    ['Und {vorgaenger}? Wird sich das nicht lange gefallen lassen.', {}],
  ]),
];

// ---------------------------------------------------------------- Spitzenreiter enteilt
const DOMINANCE: MagBlock[] = [
  ...group('la-dom-head', 'head.dominance', ['{team} zieht davon', 'Einsam an der Spitze', 'Wer stoppt {team}?', '{abstand} Punkte Luft']),
  ...group('la-dom-sub', 'sub.dominance', [
    'Der Tabellenführer baut seinen Vorsprung auf {abstand} Punkte aus – die Konkurrenz schaut hinterher.',
    '{team} spielt in einer eigenen Liga. Zumindest fühlt es sich im {monat} so an.',
  ]),
  ...group('la-dom-open', 'lead.open.dominance', [
    'Ganz oben wird die Luft dünn – für alle außer {team}.',
    'Es gibt Tabellenführer, und es gibt {team} in diesem {monat}.',
    'Die Spitze der {liga} ist eine Einbahnstraße geworden.',
  ]),
  ...group('la-dom-next', 'lead.next.dominance', ['An der Spitze bleibt alles beim Alten: {team} marschiert.', 'Oben zieht {team} weiter einsam seine Kreise.']),
  ...group('la-dom-fact', 'lead.fact.dominance', [
    '{punkte} Punkte, {abstand} Zähler Vorsprung auf {zweiter} – dazu {siege} Siege aus {spiele} Spielen im {monat}.',
    'Der Vorsprung auf {zweiter} ist auf {abstand} Punkte angewachsen, im {monat} gab es {siege} Siege bei {niederlagen} Niederlagen.',
  ]),
  ...group('la-dom-twist', 'lead.twist.dominance', [
    'Die Konkurrenz tröstet sich mit der Statistik: Ein Vorsprung ist im Eishockey schneller weg, als man „Bully“ sagen kann.',
    'Die spannendere Frage ist längst, wer sich hinter {team} festsetzt.',
    ['Spätestens in den Playoffs fängt aber jeder wieder bei null an.', { late: true }],
  ]),
];

// ---------------------------------------------------------------- enges Rennen an der Spitze
const TIGHT: MagBlock[] = [
  ...group('la-tight-head', 'head.tight', ['Dreikampf an der Spitze', 'Oben wird es eng', 'Fotofinish im Winter']),
  ...group('la-tight-sub', 'sub.tight', [
    '{team}, {zweiter} und {dritter} trennen nur wenige Punkte – ein Ausrutscher, und alles dreht sich.',
    'An der Spitze liegt kein Blatt Papier zwischen den Teams.',
  ]),
  ...group('la-tight-open', 'lead.open.tight', ['An der Spitze herrscht Gedränge.', 'Wer die Tabellenspitze sucht, findet gleich drei Kandidaten.']),
  ...group('la-tight-next', 'lead.next.tight', ['Ganz oben bleibt es eng.', 'Und an der Spitze? Gedrängel.']),
  ...group('la-tight-fact', 'lead.fact.tight', [
    '{team} führt mit {punkte} Punkten, aber {zweiter} lauert nur {abstand} Zähler dahinter, {dritter} sitzt beiden im Nacken.',
    'Zwischen {team} an der Spitze und {dritter} auf Rang 3 liegen nur ein paar Punkte; {zweiter} fehlen {abstand} Zähler zur Führung.',
  ]),
  ...group('la-tight-twist', 'lead.twist.tight', [
    'Für neutrale Zuschauer ein Fest, für die Trainer ein Albtraum.',
    'Die direkten Duelle werden zu Endspielen – und davon kommen noch einige.',
  ]),
];

// ---------------------------------------------------------------- Siegesserie
const STREAK: MagBlock[] = [
  ...group('la-streak-head', 'head.streak', ['{serie} Siege am Stück', 'Die Serie lebt', '{team} kann nicht verlieren', ['Unaufhaltsam?', { streak: 7 }], '{team} im Rausch', 'Lauf, {team}, lauf!']),
  ...group('la-streak-sub', 'sub.streak', [
    '{team} reiht Sieg an Sieg – und wird mit jedem Spiel selbstbewusster.',
    'Seit {serie} Spielen ungeschlagen: {team} ist das Team der Stunde.',
  ]),
  ...group('la-streak-open', 'lead.open.streak', [
    '{serie} Spiele, {serie} Siege. Mehr muss man über den {monat} von {team} eigentlich nicht sagen.',
    'Es gibt Läufe, und es gibt das, was {team} gerade veranstaltet.',
    ['In der eigenen Halle ist das Wort „Serie“ inzwischen ein Gesprächsthema an jedem Bierstand.', { mine: true }],
  ]),
  ...group('la-streak-next', 'lead.next.streak', ['Dazu passt die Serie von {team}: {serie} Siege in Folge.', 'Ein Lauf, der Erwähnung verdient: {team} hat {serie}-mal hintereinander gewonnen.']),
  ...group('la-streak-fact', 'lead.fact.streak', [
    'Die Serie hat {team} auf Platz {platz} gespült, {punkte} Punkte stehen inzwischen zu Buche.',
    '{siege} Siege aus {spiele} Spielen im {monat} – und Platz {platz} in der Tabelle.',
  ]),
  ...group('la-streak-twist', 'lead.twist.streak', [
    'Serien enden irgendwann. Die Frage ist nur, ob {team} danach wieder aufsteht.',
    'Das Selbstvertrauen ist greifbar – man sieht es an der Art, wie knappe Spiele plötzlich gewonnen werden.',
  ]),
];

// ---------------------------------------------------------------- Absturz
const CRASH: MagBlock[] = [
  ...group('la-crash-head', 'head.crash', ['Freier Fall in {team}', 'Krise? Krise!', 'Was ist los in {team}?', ['Der Favorit taumelt', { favorite: true }], '{team} im Sinkflug', 'Alarmstufe Rot in {team}', ['Schwarze Wochen für {team}', { losing: 4 }]]),
  ...group('la-crash-sub', 'sub.crash', [
    '{verloren} Niederlagen im {monat} – bei {team} brennt es lichterloh.',
    'Platz {platz} und kein Ende in Sicht: {team} sucht den Notausgang.',
  ]),
  ...group('la-crash-open', 'lead.open.crash', [
    'Es gibt Monate, die man schnell vergessen möchte. Für {team} war der {monat} so einer.',
    'Wer in diesen Tagen in {team} nach guten Nachrichten sucht, braucht Geduld.',
    ['Die Saisonvorschau hatte {team} ganz oben gesehen. Der {monat} hat davon nicht viel übrig gelassen.', { favorite: true }],
  ]),
  ...group('la-crash-next', 'lead.next.crash', ['Weniger rosig sieht es in {team} aus.', 'Am anderen Ende der Gefühlsskala steht {team}.']),
  ...group('la-crash-fact', 'lead.fact.crash', [
    ['{serie} Niederlagen in Folge, {verloren} Pleiten im ganzen Monat – Platz {platz}.', { losing: 4 }],
    ['Von Platz {vorplatz} ging es auf Rang {platz} hinunter, {verloren} Niederlagen stehen im {monat} zu Buche.', {}],
    '{verloren} Niederlagen aus {spiele} Spielen – {team} steht jetzt auf Platz {platz}.',
  ]),
  ...group('la-crash-twist', 'lead.twist.crash', [
    'Das Gefährliche an solchen Phasen: Irgendwann glaubt man selbst nicht mehr dran.',
    'Noch ist nichts verloren, aber die Ausreden werden knapp.',
    ['In der Kabine wird es jetzt auf die Führungsspieler ankommen.', {}],
  ]),
];

// ---------------------------------------------------------------- Überraschungsteam
const SURPRISE: MagBlock[] = [
  ...group('la-sur-head', 'head.surprise', ['Das Märchen von {team}', 'Keiner hat mit {team} gerechnet', 'Überraschung des Monats: {team}']),
  ...group('la-sur-sub', 'sub.surprise', [
    'In der Saisonvorschau auf Platz {erwartet} – jetzt auf Rang {platz}. Wie macht {team} das?',
    '{team} pfeift auf alle Prognosen.',
  ]),
  ...group('la-sur-open', 'lead.open.surprise', [
    'Auch wir haben uns geirrt: {team} hatten wir vor der Saison auf Platz {erwartet} gesehen.',
    'Prognosen sind schwierig, besonders wenn sie {team} betreffen.',
    ['Selbst eingefleischte Fans hätten das nicht unterschrieben: {team} auf Platz {platz}.', { mine: true }],
  ]),
  ...group('la-sur-next', 'lead.next.surprise', ['Und dann ist da noch {team}.', 'Eine Fußnote, die längst keine mehr ist: {team} steht auf Platz {platz}.']),
  ...group('la-sur-fact', 'lead.fact.surprise', [
    'Platz {platz} mit {punkte} Punkten, {siege} Siege im {monat} – für ein Team, das wir auf Rang {erwartet} geschätzt hatten.',
    '{siege} Siege aus {spiele} Spielen im {monat} – das ist keine Laune mehr, das hat System.',
  ]),
  ...group('la-sur-twist', 'lead.twist.surprise', [
    'Ob die Luft bis zum Frühjahr reicht, ist die eine Frage. Dass sich {team} den Respekt verdient hat, ist keine mehr.',
    'Die Gegner nehmen {team} inzwischen ernst – das ist der Moment, in dem es schwieriger wird.',
  ]),
];

// ---------------------------------------------------------------- Trainer unter Druck
const COACH: MagBlock[] = [
  ...group('la-coach-head', 'head.coach', ['Wie lange noch, {trainerNach}?', 'Der Stuhl wackelt', 'Druck auf {trainerNach}']),
  ...group('la-coach-sub', 'sub.coach', [
    'Platz {platz}, kaum Punkte im {monat}: In {team} wird über den Trainer gesprochen.',
    '{trainer} steht mit dem Rücken zur Bande.',
  ]),
  ...group('la-coach-open', 'lead.open.coach', [
    'Trainerdiskussionen beginnen selten laut. In {team} sind sie inzwischen hörbar.',
    'Der Name, der in {team} gerade am häufigsten fällt, ist der des Trainers: {trainer}.',
  ]),
  ...group('la-coach-next', 'lead.next.coach', ['Ungemütlich wird es für {trainer} in {team}.', 'In {team} schaut man inzwischen kritisch hinter die Bande.']),
  ...group('la-coach-fact', 'lead.fact.coach', [
    ['{serie} Niederlagen in Folge, Platz {platz} – und die Saisonvorschau hatte deutlich mehr versprochen.', { losing: 3 }],
    '{niederlagen} Niederlagen aus {spiele} Spielen im {monat}, Platz {platz} mit {punkte} Punkten.',
  ]),
  ...group('la-coach-twist', 'lead.twist.coach', [
    'Ob ein Wechsel hilft, weiß niemand. Dass etwas passieren muss, wissen alle.',
    'Noch stellt sich die Mannschaft hinter {trainerNach}. Noch.',
  ]),
];

// ---------------------------------------------------------------- Torhüter in Topform
const GOALIE: MagBlock[] = [
  ...group('la-gk-head', 'head.goalie', ['Die Mauer von {team}', '{spielerNach} hält alles', 'Der Mann, an dem alle scheitern']),
  ...group('la-gk-sub', 'sub.goalie', [
    'Fangquote {fq} Prozent im {monat}: {spieler} ist der Torhüter der Stunde.',
    'Ohne {spielerNach} stünde {team} woanders – und das ist keine Übertreibung.',
  ]),
  ...group('la-gk-open', 'lead.open.goalie', [
    'Manchmal reicht ein Mann, um einen Monat zu prägen. Im {monat} war das {spieler}.',
    'Stürmer der {liga} sehen in diesen Wochen vor allem eines: {spielerNach}.',
  ]),
  ...group('la-gk-next', 'lead.next.goalie', ['Erwähnung verdient auch {spieler} im Tor von {team}.', 'Ein Name, der im {monat} auffiel: {spieler}.']),
  ...group('la-gk-fact', 'lead.fact.goalie', [
    'In {einsaetze} Einsätzen kam er auf eine Fangquote von {fq} Prozent und hielt rund {gsax} Tore mehr, als die Schüsse hergaben.',
    ['{fq} Prozent gehaltene Schüsse, dazu {zunull}-mal zu null – Werte, die man selten sieht.', { shutouts: 2 }],
    ['{fq} Prozent gehaltene Schüsse und ein Zu-null-Spiel – Werte, die man selten sieht.', { shutouts: [1, 1] }],
  ]),
  ...group('la-gk-twist', 'lead.twist.goalie', [
    'Torhüter-Formkurven sind launisch. Aber im Moment ist {spielerNach} die beste Versicherung der Liga.',
    'Seine Vorderleute dürfen sich bedanken – sie haben ihm einiges zu verdanken.',
  ]),
];

// ---------------------------------------------------------------- Punktejäger
const SCORER: MagBlock[] = [
  ...group('la-sc-head', 'head.scorer', ['{spielerNach} trifft und trifft', 'Die Punktemaschine', '{scorer} Punkte in einem Monat', 'Niemand stoppt {spielerNach}']),
  ...group('la-sc-sub', 'sub.scorer', [
    '{tore} Tore, {vorlagen} Vorlagen: {spieler} war im {monat} nicht zu halten.',
    '{team} hat einen Mann in Topform – und die Gegner keinen Plan gegen ihn.',
  ]),
  ...group('la-sc-open', 'lead.open.scorer', [
    'Wenn im {monat} in der {liga} ein Tor fiel, war gefühlt {spieler} aus {team} beteiligt.',
    'Es gibt Spieler in Form, und es gibt {spieler} in diesem {monat}. Der Stürmer aus {team} war kaum zu bremsen.',
  ]),
  ...group('la-sc-next', 'lead.next.scorer', ['Bleibt die Personalie {spieler}.', 'Und dann ist da noch {spieler} von {team}.']),
  ...group('la-sc-fact', 'lead.fact.scorer', [
    '{scorer} Punkte in {einsaetze} Spielen – {tore} Tore und {vorlagen} Vorlagen.',
    'Die Ausbeute im {monat}: {tore} Tore, {vorlagen} Vorlagen, {scorer} Punkte aus {einsaetze} Spielen.',
  ]),
  ...group('la-sc-twist', 'lead.twist.scorer', [
    'Die Gegner werden sich etwas einfallen lassen müssen – Manndeckung ist im Eishockey kein Fremdwort.',
    'Bleibt er so heiß, wird er die Scorerliste im Alleingang entscheiden.',
  ]),
];

// ---------------------------------------------------------------- Derby
const DERBY: MagBlock[] = [
  ...group('la-derby-head', 'head.derby', ['Derbysieger {team}', 'Das Derby gehört {team}', ['Derby! Und wir haben gewonnen.', { ownWon: true }]]),
  ...group('la-derby-sub', 'sub.derby', ['{ergebnis} gegen {gegner}: Die Bragging Rights bleiben bei {team}.', 'Volles Haus, volle Emotionen – und am Ende ein {ergebnis} für {team}.']),
  ...group('la-derby-open', 'lead.open.derby', ['Derbys schreiben ihre eigenen Geschichten.', 'Es gibt Spiele, die zählen doppelt. Das Derby zwischen {team} und {gegner} war so eins.']),
  ...group('la-derby-next', 'lead.next.derby', ['Ach ja, das Derby: {team} gegen {gegner}.', 'Und dann war da noch das Derby.']),
  ...group('la-derby-fact', 'lead.fact.derby', [['{team} gewann {ergebnis} {zusatz} gegen {gegner}.', {}], '{team} setzte sich mit {ergebnis} gegen {gegner} durch.']),
  ...group('la-derby-twist', 'lead.twist.derby', ['In {gegner} wird man das Rückspiel rot im Kalender markiert haben.', 'Drei Punkte sind drei Punkte – aber in der Kurve zählen diese mehr.']),
];

// ---------------------------------------------------------------- Zuschauerrekord
const CROWD: MagBlock[] = [
  ...group('la-crowd-head', 'head.crowd', ['Ausverkauft in {team}', '{zuschauer} Fans können nicht irren']),
  ...group('la-crowd-sub', 'sub.crowd', ['Saisonrekord gegen {gegner}: {team} meldet ausverkauft.', 'Die Halle bebt – {zuschauer} Zuschauer gegen {gegner}.']),
  ...group('la-crowd-open', 'lead.open.crowd', ['Eishockey lebt von seinen Hallen, und im {monat} war {team} die lauteste.']),
  ...group('la-crowd-next', 'lead.next.crowd', ['Neben dem Eis gab es auch einen Rekord: {zuschauer} Fans in {team}.', 'Erwähnenswert: die Kulisse in {team}.']),
  ...group('la-crowd-fact', 'lead.fact.crowd', ['Gegen {gegner} waren {zuschauer} Zuschauer in der Halle – Saisonbestwert und ausverkauft.', 'Ausverkauft gegen {gegner}: {zuschauer} Fans, mehr gingen nicht rein.']),
  ...group('la-crowd-twist', 'lead.twist.crowd', ['Wer da nicht dabei war, hat etwas verpasst.', 'Die Kassenwarte werden zufrieden gewesen sein.']),
];

// ---------------------------------------------------------------- Abstiegskampf
const BOTTOM: MagBlock[] = [
  ...group('la-bot-head', 'head.bottom', ['Zittern im Keller', 'Der Kampf ums Überleben', 'Unten wird es eng']),
  ...group('la-bot-sub', 'sub.bottom', ['{team} und {vorletzter} trennen nur {abstand} Punkte – jedes Spiel ist ein Endspiel.', 'Im Tabellenkeller zählt jetzt jeder Punkt.']),
  ...group('la-bot-open', 'lead.open.bottom', ['Am Tabellenende wird nicht schön gespielt, sondern ums Überleben.', 'Die Stimmung im Keller der {liga} ist angespannt.']),
  ...group('la-bot-next', 'lead.next.bottom', ['Unten in der Tabelle kämpfen {team} und {vorletzter} gegeneinander und gegen die Nerven.', 'Und im Keller? Wird es ernst.']),
  ...group('la-bot-fact', 'lead.fact.bottom', ['{team} ist Letzter mit {punkte} Punkten, {vorletzter} hat nur {abstand} Zähler mehr.', 'Nur {abstand} Punkte liegen zwischen {vorletzter} und dem Tabellenende, wo {team} steht.']),
  ...group('la-bot-twist', 'lead.twist.bottom', ['Wer jetzt die Nerven behält, hat schon halb gewonnen.', 'Spiele gegen direkte Konkurrenten werden zu Nervenproben.']),
];

// ---------------------------------------------------------------- bestes Team des Monats (Rückfall)
const MONTH: MagBlock[] = [
  ...group('la-month-head', 'head.month', ['Der Monat von {team}', '{team} gibt den Ton an', 'Ein ruhiger {monat}?']),
  ...group('la-month-sub', 'sub.month', ['Keine großen Erdbeben – aber {team} sammelte die meisten Punkte.', '{punkteMonat} Punkte im {monat}: {team} war das Team der Wochen.']),
  ...group('la-month-open', 'lead.open.month', ['Der {monat} kam ohne große Paukenschläge daher – bei genauerem Hinsehen lohnt er sich trotzdem.', 'Kein Erdbeben, aber ein paar feine Risse: So lässt sich der {monat} zusammenfassen.']),
  ...group('la-month-next', 'lead.next.month', ['Das beste Team des Monats war übrigens {team}.', 'Die meisten Punkte holte im {monat} {team}.']),
  ...group('la-month-fact', 'lead.fact.month', ['{punkteMonat} Punkte aus {spiele} Spielen, Tordifferenz {tordiff} – {team} war das Maß der Dinge.', '{team} holte {punkteMonat} Punkte in {spiele} Spielen und steht auf Platz {platz}.']),
  ...group('la-month-twist', 'lead.twist.month', ['Unauffällig, aber effektiv – so gewinnt man Meisterschaften.', 'Wer so konstant punktet, muss sich vor dem Frühjahr nicht fürchten.']),
];

// ---------------------------------------------------------------- Meister (Playoff-Ausgabe)
const CHAMPION: MagBlock[] = [
  ...group('la-champ-head', 'head.champion', ['{team} ist Meister!', 'Der Titel geht nach {team}', ['Meister! Meister! Meister!', { mine: true }]]),
  ...group('la-champ-sub', 'sub.champion', ['Im Finale gegen {gegner} mit {serienstand} – {team} krönt die Saison {saison}.', 'Die lange Reise endet mit dem Pokal: {team} ist Meister der {liga}.']),
  ...group('la-champ-open', 'lead.open.champion', ['Am Ende einer langen Saison steht ein Sieger, und er heißt {team}.', 'Die Saison {saison} hat ihren Meister.']),
  ...group('la-champ-next', 'lead.next.champion', ['Ganz am Ende stand {team} oben.']),
  ...group('la-champ-fact', 'lead.fact.champion', ['Die Finalserie gegen {gegner} ging mit {serienstand} an {team}.', '{team} setzte sich im Finale mit {serienstand} gegen {gegner} durch.']),
  ...group('la-champ-twist', 'lead.twist.champion', ['Die Feier wird lang. Verdient ist sie allemal.', 'Für {gegner} bleibt die bittere Erkenntnis, wie nah man dran war.']),
];

// ---------------------------------------------------------------- Abschluss ohne Playoffs
const FINAL: MagBlock[] = [
  ...group('la-final-head', 'head.final', ['{team} holt den Titel', 'Die Saison ist entschieden']),
  ...group('la-final-sub', 'sub.final', ['Mit {abstand} Punkten Vorsprung auf {zweiter} beendet {team} die Saison ganz oben.']),
  ...group('la-final-open', 'lead.open.final', ['Die Saison {saison} ist Geschichte.', 'Der letzte Spieltag ist gespielt, die Tabelle steht.']),
  ...group('la-final-next', 'lead.next.final', ['Ganz oben steht am Ende {team}.']),
  ...group('la-final-fact', 'lead.fact.final', ['{team} beendet die Saison mit {punkte} Punkten auf Platz 1, {abstand} vor {zweiter}.']),
  ...group('la-final-twist', 'lead.twist.final', ['Eine Saison, die man in {team} nicht so schnell vergessen wird.']),
];

// ---------------------------------------------------------------- Ausbau (03.12.2026)
const MORE: MagBlock[] = [
  ...group('la-titel-b', 'lead.title', ['Notizen aus vier Wochen Eishockey', 'Die {liga} im {monat}', 'Was bleibt vom {monat}', ['Der erste Kassensturz', { first: true }], ['Wintermärchen und Albträume', { month: 1 }]]),
  ...group('la-schluss-b', 'lead.close', [
    'Bleiben Sie dran – wir tun es auch.',
    'Die Liga dreht sich weiter, und wir drehen uns mit.',
    ['Im Februar trennt sich traditionell die Spreu vom Weizen. Der Januar hat schon einmal gesiebt.', { month: 1 }],
    ['Noch ein paar Wochen Hauptrunde – und jeder Fehler wird teurer.', { month: [2, 3] }],
    ['Der Oktober wird zeigen, ob die ersten Eindrücke stimmen. Meistens tun sie es nur halb.', { month: 9 }],
    'Ein Monat ist kein Trend. Zwei Monate schon eher.',
  ]),
  ...group('la-leader-open-b', 'lead.open.leader', ['Die Tabelle hat einen neuen Kopf.', 'Platz 1 hat den Besitzer gewechselt – und {vorgaenger} schaut von unten zu.', ['Rosen gibt es selten in dieser Liga, aber {team} hat sich im {monat} welche verdient.', {}]]),
  ...group('la-leader-fact-b', 'lead.fact.leader', ['{team} steht mit {punkte} Punkten ganz oben, {zweiter} folgt mit {abstand} Zählern Rückstand, {vorgaenger} ist abgerutscht.', 'Möglich wurde das durch {siege} Siege im {monat} – mehr als jeder Konkurrent an der Spitze.']),
  ...group('la-leader-twist-b', 'lead.twist.leader', ['Jetzt kommt der schwierigere Teil: oben bleiben.', ['{abstand} Punkte Vorsprung sind ein Polster, aber kein Federbett.', { gap: 3 }], ['Die eigene Halle wird jetzt noch lauter – und die Erwartungen auch.', { mine: true }]]),
  ...group('la-dom-open-b', 'lead.open.dominance', ['Man muss es so deutlich sagen: {team} spielt derzeit in einer anderen Gewichtsklasse.', ['In der eigenen Halle hat man sich an den Blick auf Platz 1 gewöhnt.', { mine: true }]]),
  ...group('la-dom-fact-b', 'lead.fact.dominance', ['Mit {punkte} Punkten thront {team} über allen, {zweiter} liegt bereits {abstand} Zähler zurück.']),
  ...group('la-dom-twist-b', 'lead.twist.dominance', ['Die einzige Gefahr für {team} heißt Langeweile – und vielleicht Übermut.', 'Für den Rest der Liga bleibt der Kampf um die Plätze dahinter – und der ist offen.']),
  ...group('la-tight-open-b', 'lead.open.tight', ['Oben ist es so eng wie in einer Gästekabine im Oberliga-Stadion.', 'Wer im Moment Tabellenführer ist, sollte es genießen – es kann morgen schon vorbei sein.']),
  ...group('la-tight-fact-b', 'lead.fact.tight', ['Drei Teams, wenige Punkte: {team} vor {zweiter} und {dritter}, keiner kann sich absetzen.']),
  ...group('la-tight-twist-b', 'lead.twist.tight', ['Kleine Dinge werden entscheiden: ein Pfostenschuss, ein Penalty, eine Strafe zu viel.', 'Für die Tabellenrechner beginnt eine schöne Zeit.']),
  ...group('la-streak-open-b', 'lead.open.streak', ['Siegen kann man sich angewöhnen. {team} hat es im {monat} vorgemacht.', 'Wer {team} gerade schlagen will, braucht einen sehr guten Abend.']),
  ...group('la-streak-fact-b', 'lead.fact.streak', ['{serie} Siege in Folge, Platz {platz} – und das Gefühl, dass da noch mehr kommt.', 'Der Lauf hat {team} {punkte} Punkte und Platz {platz} beschert.']),
  ...group('la-streak-twist-b', 'lead.twist.streak', ['Die Gegner wissen inzwischen, was auf sie zukommt. Verhindern konnten sie es bisher nicht.', ['Die Halle in {team} ist längst wieder ausverkauft, wenn es nach der Stimmung geht.', { mine: true }]]),
  ...group('la-crash-open-b', 'lead.open.crash', ['Absturz ist ein großes Wort. Für {team} passt es im {monat} leider.', 'Wenn es läuft, läuft es. Wenn nicht, dann so wie bei {team} im {monat}.', ['Es tut weh, es zu schreiben: Der {monat} war für {team} ein einziger Rückschlag.', { mine: true }]]),
  ...group('la-crash-fact-b', 'lead.fact.crash', [['{serie} Niederlagen am Stück haben {team} auf Platz {platz} gedrückt.', { losing: 4 }], 'Nur {siege} Siege aus {spiele} Spielen im {monat} – Platz {platz}.']),
  ...group('la-crash-twist-b', 'lead.twist.crash', ['Die nächsten Spiele werden zeigen, ob das eine Delle ist oder ein Riss.', 'Spieler, Trainer, Vorstand: Jeder wird sich jetzt Fragen gefallen lassen müssen.']),
  ...group('la-sur-open-b', 'lead.open.surprise', ['Jede Saison braucht ein Märchen. In dieser heißt es {team}.', 'Was macht eigentlich {team}? Antwort: Punkte. Viele Punkte.']),
  ...group('la-sur-twist-b', 'lead.twist.surprise', ['Mit jedem Sieg wächst die Gefahr, dass aus dem Underdog ein Gejagter wird.', ['In der eigenen Halle genießt man jeden Abend – zu Recht.', { mine: true }]]),
  ...group('la-coach-open-b', 'lead.open.coach', ['Im Eishockey ist der Trainer oft der Erste, der die Rechnung bekommt.', 'Platz {platz} – und die Fragen werden lauter.']),
  ...group('la-coach-twist-b', 'lead.twist.coach', ['Der Vorstand hält sich offiziell bedeckt. Inoffiziell wird telefoniert.', 'Eine Trainerentlassung ist keine Strategie. Aber manchmal das letzte Mittel.']),
  ...group('la-gk-open-b', 'lead.open.goalie', ['Torhüter sind entweder Helden oder Sündenböcke. {spielerNach} war im {monat} eindeutig Ersteres.', 'Es gibt Monate, in denen ein Torhüter eine Mannschaft trägt. {spieler} aus {team} hatte so einen.']),
  ...group('la-gk-twist-b', 'lead.twist.goalie', ['Wer gegen {team} spielt, braucht derzeit einen Plan B – und einen Plan C.', 'Die Stürmer der Liga dürften von ihm träumen. Schlecht.']),
  ...group('la-sc-open-b', 'lead.open.scorer', ['{spieler} hat im {monat} ein persönliches Feuerwerk abgebrannt.', 'Manche Spieler treffen, {spieler} aus {team} trifft im Moment alles.']),
  ...group('la-sc-twist-b', 'lead.twist.scorer', ['Die Frage ist nicht, ob er trifft, sondern wie oft.', 'Bei {team} wird man diesen {monat} in guter Erinnerung behalten.']),
  ...group('la-derby-open-b', 'lead.open.derby', ['Derbytage sind Feiertage – zumindest für die Sieger.', ['Das Derby! Und am Ende hatte die eigene Kurve das letzte Wort.', { ownWon: true }]]),
  ...group('la-derby-twist-b', 'lead.twist.derby', ['Das Rückspiel ist schon jetzt das meistdiskutierte Spiel der Region.', ['In {gegner} wird man es nicht gerne lesen, aber: verdient.', { ownWon: true }]]),
  ...group('la-bot-open-b', 'lead.open.bottom', ['Unten in der Tabelle wird es Ernst.', 'Der Keller der {liga} hat zwei Bewohner, und beide wollen raus.']),
  ...group('la-bot-twist-b', 'lead.twist.bottom', ['Jedes Duell der beiden wird zum Kampf auf Biegen und Brechen.', ['Der Nervenkitzel ist echt – auch in der eigenen Halle.', { mine: true }]]),
  ...group('la-month-open-b', 'lead.open.month', ['Kein Paukenschlag, aber viele kleine Töne – so klang der {monat}.', 'Manchmal sind die ruhigen Monate die aufschlussreichsten.']),
  ...group('la-month-twist-b', 'lead.twist.month', ['Die Tabelle wird es irgendwann zeigen.', 'So sieht Formstärke aus, wenn niemand hinschaut.']),
  ...group('la-champ-open-b', 'lead.open.champion', [['Wir haben es! {team} ist Meister – und die Stadt steht kopf.', { mine: true }], 'Der Pokal hat ein neues Zuhause: {team}.']),
  ...group('la-champ-twist-b', 'lead.twist.champion', ['Eine Meisterschaft vergisst man nicht. Diese schon gar nicht.', ['Die Feier wird lang, und sie ist mehr als verdient.', { mine: true }]]),
  ...group('la-final-twist-b', 'lead.twist.final', ['Ein Titel ohne Playoff-Drama – aber mit einer Hauptrunde, die keine Zweifel ließ.']),
  ...group('la-crowd-twist-b', 'lead.twist.crowd', ['Das ist der Stoff, aus dem Eishockey-Abende gemacht sind.']),
];

export const LEITARTIKEL: MagBlock[] = [
  ...TITLE, ...CLOSE, ...LEADER, ...DOMINANCE, ...TIGHT, ...STREAK, ...CRASH, ...SURPRISE, ...COACH, ...GOALIE, ...SCORER, ...DERBY, ...CROWD,
  ...BOTTOM, ...MONTH, ...CHAMPION, ...FINAL, ...MORE,
];
