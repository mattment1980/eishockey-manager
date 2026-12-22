/**
 * Posts des Social-Media-Feeds (L-07) – Format siehe format.ts.
 * Gruppen je Absender und Anlass; neue Posts ans Ende ihrer Gruppe (die Kennung entsteht aus Gruppe + Position).
 * Bedingungen immer aus Sicht des Manager-Vereins ({verein}); der Ton aus Sicht des Absenders.
 */
import type { FeedOccasion, FeedSender, FeedTone, PostDef } from './format.ts';

type Row = [FeedTone, string, Omit<Partial<PostDef>, 'id' | 'from' | 'on' | 'tone' | 'text'>?];
const E: FeedTone = 'euphoric', P: FeedTone = 'positive', N: FeedTone = 'neutral', C: FeedTone = 'critical', A: FeedTone = 'angry';
const group = (prefix: string, from: FeedSender, on: FeedOccasion, rows: Row[]): PostDef[] =>
  rows.map(([tone, text, x], i) => ({ id: `${prefix}-${i + 1}`, from, on, tone, text, ...x }));

// ---------------------------------------------------------------- Fans: Ergebnis
const FAN_RESULT = group('fan-res', 'fan', 'result', [
  // Siege
  [E, 'WAS FÜR EIN ABEND! {ergebnis} gegen {gegner} – ich hab keine Stimme mehr 🔥', { if: { won: true } }],
  [E, 'Gänsehaut pur in der Halle. {ergebnis}! So muss das!', { if: { won: true, home: true } }],
  [E, 'Auswärtssieg in {gegnerStadt}! {ergebnis} – die Rückfahrt wird laut 🚌', { if: { won: true, home: false } }],
  [E, 'DERBYSIEGER! {ergebnis} gegen {gegner} – {stadt} gehört uns! 🏒', { if: { won: true, derby: true } }],
  [E, 'Derbysieg. Mehr muss man nicht sagen. {ergebnis}. Ich bin durch.', { if: { won: true, derby: true } }],
  [E, '{serie} Siege in Folge! Wer soll die Jungs gerade stoppen?', { if: { won: true, winStreakAtLeast: 4 } }],
  [E, 'Hattrick {spieler}!!! Die Mützen fliegen 🎩🎩🎩', { subject: 'scorer', if: { won: true, goalsAtLeast: 3 } }],
  [E, '{spielerNachname} mit {tore} Buden. Gebt dem Mann einen neuen Vertrag. Sofort.', { subject: 'scorer', if: { goalsAtLeast: 3 } }],
  [E, 'Zu null! {spieler} hält heute einfach alles. Mauer!', { subject: 'goalie', if: { won: true, shutout: true } }],
  [E, '{ergebnis}! Das war eine Machtdemonstration. {gegner} wusste nicht, wie ihnen geschieht.', { if: { won: true, blowout: true } }],
  [E, 'Sieg in der Overtime! Mein Herz hält das nicht mehr lange aus ❤️', { if: { won: true, overtime: true } }],
  [E, 'Penaltyschießen gewonnen! Ich konnte nicht mehr hinschauen und jetzt das 😭', { if: { won: true, shootout: true } }],
  [E, 'Playoff-Eishockey vom Feinsten. {ergebnis}! {serienstand} in der Serie!', { if: { won: true, playoffs: true } }],
  [E, '{zuschauer} Leute in der Halle und alle haben gesungen. Bester Abend der Saison!', { if: { won: true, home: true } }],
  [P, 'Verdienter Sieg gegen {gegner}. {ergebnis} geht völlig in Ordnung.', { if: { won: true } }],
  [P, 'Drei Punkte, alle gesund, Bier schmeckt. Guter Freitag.', { if: { won: true }, }],
  [P, 'Nicht schön, aber gewonnen. {ergebnis}. Nehmen wir mit.', { if: { won: true, close: true } }],
  [P, 'Arbeitssieg. Manchmal reicht das. Weiter geht\'s.', { if: { won: true, close: true } }],
  [P, '{spieler} heute mit {punkte} Punkten. Läuft bei ihm!', { subject: 'star', if: { won: true, pointsAtLeast: 2 } }],
  [P, 'Starke Leistung von {spieler} im Tor. {paraden} Paraden!', { subject: 'goalie', if: { won: true, savePctAtLeast: 92 } }],
  [P, 'Endlich wieder gewonnen. Ich hab schon gezittert.', { if: { won: true } }],
  [P, 'Platz {platz} – wenn das so weitergeht, wird das eine richtig gute Saison.', { if: { won: true, placeAtMost: 6 } }],
  [P, 'Die Moral stimmt. Rückstand gedreht, so kennen wir die Jungs.', { if: { won: true, close: true } }],
  [P, 'Wichtige Punkte gegen unten. Abstand wächst.', { if: { won: true, bottom: true } }],
  [P, 'Auswärts gewinnen ist nie selbstverständlich. Danke für den Einsatz in {gegnerStadt}!', { if: { won: true, home: false } }],
  [N, 'Sieg ist Sieg. Aber die ersten 20 Minuten waren zum Einschlafen.', { if: { won: true } }],
  [N, 'Gewonnen, aber das Powerplay bleibt eine Baustelle.', { if: { won: true } }],
  [C, 'Gewonnen, ja. Aber gegen {gegner} so zu zittern? Da muss mehr kommen.', { if: { won: true, close: true } }],
  // Niederlagen
  [A, 'Was war DAS denn bitte? {ergebnis} gegen {gegner}. Peinlich.', { if: { won: false } }],
  [A, 'Die {serie}. Pleite in Folge. Es reicht – {trainer} raus!', { if: { won: false, losingStreakAtLeast: 4 } }],
  [A, '{ergebnis}. Ich fahr nicht mehr mit. Für so was zahl ich keine Dauerkarte.', { if: { won: false, blowout: true } }],
  [A, 'Derby verloren. Ich trau mich morgen nicht ins Büro.', { if: { won: false, derby: true } }],
  [A, 'Gegen {gegner} so eine Klatsche. Wer stellt diese Mannschaft eigentlich auf?', { if: { won: false, blowout: true } }],
  [A, '{spieler} mit {strafen} Strafen. Disziplinlos. Das kostet uns Spiele.', { subject: 'sinner', if: { won: false, penaltiesAtLeast: 2 } }],
  [A, 'Kein einziges Tor. Kein. Einziges. Tor.', { if: { won: false, shutoutAgainst: true } }],
  [A, 'Ich will Leidenschaft sehen. Heute: null. Ergebnis: {ergebnis}.', { if: { won: false } }],
  [A, 'Platz {platz}. Wenn jetzt nicht jemand aufwacht, spielen wir nächstes Jahr eine Liga tiefer.', { if: { won: false, bottom: true } }],
  [C, '{ergebnis} gegen {gegner}. Zu wenig. Viel zu wenig.', { if: { won: false } }],
  [C, 'Schon wieder verloren. Langsam mach ich mir Sorgen.', { if: { won: false, losingStreakAtLeast: 2 } }],
  [C, 'Zu viele Strafen, zu wenig Zug zum Tor. So gewinnst du gegen niemanden.', { if: { won: false } }],
  [C, 'Derbyniederlage tut doppelt weh. Mund abputzen, Rückspiel gewinnen.', { if: { won: false, derby: true } }],
  [C, '{spieler} heute nicht sein Tag. Fangquote {fangquote}. Passiert, darf aber nicht oft passieren.', { subject: 'goalie', if: { won: false, savePctBelow: 87 } }],
  [C, 'Die Abwehr heute wie ein Schweizer Käse. {ergebnis}.', { if: { won: false, blowout: true } }],
  [C, 'Wer keine Tore schießt, kann nicht gewinnen. Simple Mathematik.', { if: { won: false, shutoutAgainst: true } }],
  [C, 'Platz {platz}. Das ist nicht unser Anspruch.', { if: { won: false } }],
  [C, 'Serie {serienstand}. Jetzt muss eine Reaktion kommen!', { if: { won: false, playoffs: true } }],
  [N, 'Knapp verloren. Ärgerlich, aber die Leistung war okay.', { if: { won: false, close: true } }],
  [N, 'Ein Punkt nach Verlängerung ist besser als keiner.', { if: { won: false, overtime: true } }],
  [N, 'Penaltyschießen ist Lotterie. Heute hatten wir die Niete.', { if: { won: false, shootout: true } }],
  [N, 'Gegen {gegner} kann man verlieren. Die sind einfach gut drauf.', { if: { won: false, top: false } }],
  [P, 'Verloren, aber gekämpft bis zum Schluss. Dafür Applaus. 👏', { if: { won: false, close: true } }],
  [P, 'Kopf hoch Jungs. Am {tag} holen wir uns das zurück.', { if: { won: false } }],
  [P, 'Trotz Niederlage: {spieler} heute stark. Der Junge kommt!', { subject: 'star', if: { won: false, subjectYoung: true } }],
  // ohne Ergebnisbedingung
  [N, 'Puh. Was für ein Spiel. Muss ich erst mal sacken lassen.'],
  [N, '{ergebnis} gegen {gegner}. Meinungen?'],
  [N, 'Wer war heute alles in der Halle? Stimmung war {zuschauer} Leute wert.', { if: { home: true } }],
]);

// ---------------------------------------------------------------- Fans: Vorbericht
const FAN_PREVIEW = group('fan-pre', 'fan', 'preview', [
  [E, 'DERBYTIME! Morgen gegen {gegner}. Ich kann nicht schlafen.', { if: { derby: true } }],
  [E, 'Morgen Playoffs. {runde}. Alle in die Halle, alle laut!', { if: { playoffs: true } }],
  [E, '{serie} Siege am Stück und jetzt {gegner}. Bring it on!', { if: { winStreakAtLeast: 3 } }],
  [P, 'Morgen geht\'s gegen {gegner}. Drei Punkte bleiben hier!', { if: { home: true } }],
  [P, 'Trikot ist gewaschen, Schal liegt bereit. Morgen {gegner}! 🏒'],
  [P, 'Auswärtsfahrt nach {gegnerStadt} steht. Wer ist noch dabei?', { if: { home: false } }],
  [P, '{tag} gegen {gegner}. Wird ein enges Ding, aber wir packen das.'],
  [P, 'Spitzenspiel! Platz {platz} gegen die da oben. Endlich mal wieder Spannung.', { if: { placeAtMost: 4 } }],
  [P, 'Wer hat noch zwei Karten für morgen? Kumpel will unbedingt mit.', { if: { home: true } }],
  [N, 'Morgen {gegner}. Die sind aktuell schwer einzuschätzen.'],
  [N, 'Wieder ein Spiel, wieder eine Chance. Morgen {gegner}.'],
  [N, 'Frage an die Experten: Wer steht morgen im Tor?'],
  [C, 'Wenn wir morgen gegen {gegner} wieder so pennen wie zuletzt, wird\'s bitter.', { if: { losingStreakAtLeast: 2 } }],
  [C, 'Morgen muss ein Sieg her. Alles andere ist inakzeptabel.', { if: { losingStreakAtLeast: 3 } }],
  [C, 'Ehrlich? Ich hab keine große Hoffnung für morgen.', { if: { losingStreakAtLeast: 3 } }],
  [A, 'Wenn morgen gegen {gegner} wieder nichts kommt, bleib ich zu Hause.', { if: { losingStreakAtLeast: 4 } }],
  [E, 'Derbywoche. Die ganze Stadt redet nur noch von morgen 🔥', { if: { derby: true, home: true } }],
  [P, 'Morgen ausverkauft? Wäre mal wieder schön!', { if: { home: true, fansAbove: 60 } }],
]);

// ---------------------------------------------------------------- Fans: Alltag und Tabelle
const FAN_DAILY = group('fan-day', 'fan', 'daily', [
  [P, 'Montag. Noch {tag}-Abend bis zum nächsten Spiel. Die längsten Tage der Woche.'],
  [P, 'Hab mir gerade das neue Trikot geholt. Sitzt!'],
  [P, 'Beim Training zugeschaut. Die Jungs ziehen gut mit.'],
  [N, 'Kaffee, Arbeit, Eishockey-Highlights. So startet die Woche.'],
  [N, 'Weiß jemand, ob es noch Parkplätze an der Halle gibt? Letztes Mal war Chaos.'],
  [N, 'Diskussion beim Bäcker heute: Wer ist der beste Verteidiger im Team? Meinungen gehen auseinander.'],
  [N, 'Bratwurst in der Halle ist teurer geworden. Muss ich das hinnehmen?'],
  [N, 'Wer fährt mit zum nächsten Auswärtsspiel? Bus wird voll, schnell sein.'],
  [P, 'Kind hat heute zum ersten Mal Schlittschuhe an. Zukünftiger {kurz}-Stürmer 😍'],
  [P, '{kapitaen} als Kapitän – beste Entscheidung der letzten Jahre.'],
  [E, 'Ich liebe diesen Verein. Einfach so. Ohne Grund.', { if: { fansAbove: 65 } }],
  [C, 'Mal ehrlich: Die Kaderplanung diese Saison war ein Witz.', { if: { fansBelow: 40 } }],
  [C, 'Ich vermisse die Zeiten, in denen wir vorne mitgespielt haben.', { if: { bottom: true } }],
  [A, 'Wann zieht der Vorstand endlich die Reißleine?', { if: { fansBelow: 30 } }],
  [N, 'Schnee ohne Ende draußen. Perfektes Eishockeywetter ❄️', { if: { months: [12, 1, 2] } }],
  [N, 'Frühling draußen, Eishockey drinnen. Passt schon.', { if: { months: [3, 4] } }],
  [P, 'Herbst, Eishalle, Glühwein. Die beste Zeit des Jahres.', { if: { months: [9, 10, 11] } }],
  [P, 'Die Stimmung bei den letzten Heimspielen war richtig gut. Weiter so, Kurve!', { if: { fansAbove: 55 } }],
  [N, 'Bin ich der Einzige, der {sponsor} nur wegen dem Trikot kennt?'],
  [P, '{trainer} macht das schon. Gebt dem Mann Zeit.', { if: { fansBelow: 55 } }],
]);
const FAN_TABLE = group('fan-tab', 'fan', 'table', [
  [E, 'Platz {platz}! Ich mach jetzt jeden Tag einen Screenshot von der Tabelle.', { if: { placeAtMost: 1 } }],
  [E, 'Tabellenführer. Ich wiederhole: TABELLENFÜHRER. 🥇', { if: { placeAtMost: 1 } }],
  [P, 'Platz {platz} mit {punkteTabelle} Punkten. Playoffs, wir kommen!', { if: { placeAtMost: 6 } }],
  [P, 'Oben dranbleiben. Platz {platz} ist eine gute Ausgangslage.', { if: { top: true } }],
  [N, 'Platz {platz}. Mittelmaß. Geht noch was nach oben?'],
  [N, 'Tabelle ist eng wie nie. Zwei Siege und wir sind ganz woanders.'],
  [C, 'Platz {platz}. Wo soll das hinführen?', { if: { bottom: true } }],
  [C, 'Wenn man auf die Tabelle schaut, wird einem schlecht. Platz {platz}.', { if: { bottom: true } }],
  [A, 'Platz {platz}. Abstiegskampf. Danke für nichts.', { if: { bottom: true, fansBelow: 45 } }],
  [P, 'Platz {platz} – mehr als ich vor der Saison erwartet hätte.', { if: { top: true } }],
]);

// ---------------------------------------------------------------- Fans: Zu- und Abgänge, Verletzungen, Ereignisse
const FAN_TRANSFER = group('fan-trf', 'fan', 'transfer', [
  [E, '{spieler} kommt zu uns?! Was für ein Transfer!', { subject: 'news', if: { transfer: 'in' } }],
  [P, 'Willkommen in {stadt}, {spielerVorname}! Zeig uns, was du kannst.', { subject: 'news', if: { transfer: 'in' } }],
  [P, 'Endlich Verstärkung. {spieler} sollte uns gut tun.', { subject: 'news', if: { transfer: 'in' } }],
  [P, 'Ein Torhüter mehr kann nie schaden. Willkommen, {spielerNachname}!', { subject: 'news', if: { transfer: 'in', subjectPos: 'G' } }],
  [P, 'Junger Spieler, große Zukunft? Willkommen, {spieler}!', { subject: 'news', if: { transfer: 'in', subjectYoung: true } }],
  [N, '{spieler} als Neuzugang. Kenn ich nicht, lass mich überraschen.', { subject: 'news', if: { transfer: 'in' } }],
  [N, 'Noch ein Ausländer? Mal sehen, ob {spielerNachname} hilft.', { subject: 'news', if: { transfer: 'in', subjectImport: true } }],
  [C, '{spieler}? Ernsthaft? Das soll uns helfen?', { subject: 'news', if: { transfer: 'in', fansBelow: 45 } }],
  [C, '{spieler} geht. Das tut weh.', { subject: 'news', if: { transfer: 'out' } }],
  [N, 'Danke für alles, {spielerVorname}. Alles Gute auf dem weiteren Weg.', { subject: 'news', if: { transfer: 'out' } }],
  [A, 'Wie kann man {spieler} ziehen lassen?! Unfassbar.', { subject: 'news', if: { transfer: 'out', fansBelow: 50 } }],
  [P, '{spieler} ist weg – vielleicht ist das sogar ganz gut so.', { subject: 'news', if: { transfer: 'out' } }],
  [C, 'Eine Legende verlässt den Verein. {spieler}, du wirst fehlen.', { subject: 'news', if: { transfer: 'out', subjectVeteran: true } }],
]);
const FAN_INJURY = group('fan-inj', 'fan', 'injury', [
  [C, '{spieler} fällt {ausfall} aus. Das ist bitter.', { subject: 'news' }],
  [C, 'Schon wieder ein Verletzter. Langsam wird\'s eng im Kader.', { subject: 'news' }],
  [N, 'Gute Besserung, {spielerVorname}! Komm stark zurück.', { subject: 'news' }],
  [P, 'Gute Besserung {spielerNachname} – die Kurve wartet auf dich! 💪', { subject: 'news' }],
  [A, 'Ohne {spielerNachname} sehe ich schwarz für die nächsten Wochen.', { subject: 'news', if: { fansBelow: 50 } }],
  [N, '{spieler} verletzt. Jetzt müssen die Jungen ran.', { subject: 'news' }],
  [C, 'Ausgerechnet der Torhüter. {spieler} fällt {ausfall} aus.', { subject: 'news', if: { subjectPos: 'G' } }],
]);
const FAN_EVENT = group('fan-evt', 'fan', 'event', [
  [P, 'Autogrammstunde war super! Alle Jungs total nett.', { if: { event: ['autogrammstunde'] } }],
  [E, 'Mein Sohn hat ein Autogramm von {kapitaen}. Er schläft heute mit dem Puck.', { if: { event: ['autogrammstunde', 'kindertag'] } }],
  [P, 'So viele junge Leute in der Halle heute. Coole Aktion vom Verein!', { if: { event: ['studententag', 'freikarten'] } }],
  [P, 'Die Spieler beim Fanclub zu Besuch. So geht Nähe!', { if: { event: ['fanclubbesuch'] } }],
  [P, 'Kindertag in der Halle. Selten so viele strahlende Gesichter gesehen.', { if: { event: ['kindertag', 'familientag'] } }],
  [N, 'Wieder so eine Marketingaktion. Gewinnt mal lieber Spiele.', { if: { eventGood: true, fansBelow: 45 } }],
  [C, 'Was da wieder los war… Muss das sein?', { if: { eventGood: false } }],
  [P, 'Sondertrikot gesehen? Ich brauch das!', { if: { event: ['sondertrikot'] } }],
  [P, 'Die Choreo heute: Gänsehaut. Danke an alle, die das möglich gemacht haben!', { if: { event: ['choreo', 'fantag'] } }],
  [N, 'Das mit der Pyro war unnötig. Am Ende zahlt der Verein.', { if: { event: ['pyro'] } }],
  [N, '„{termin}“ – hat jemand mehr mitbekommen?'],
  [P, '„{termin}“ – solche Sachen machen diesen Verein aus.', { if: { eventGood: true } }],
  // Nachwuchs (S-01b Teil 2)
  [E, 'Unsere Jugend ist Meister! 🏆 {termin} – die Zukunft sieht gut aus.', { if: { event: ['jugendMeister'] }, image: ['jugend-meister'] }],
  [P, 'Glückwunsch an den Nachwuchs! Ich war bei fast jedem Heimspiel der Jungs – verdient!', { if: { event: ['jugendMeister'] }, image: ['jugend-meister'] }],
  [E, 'Ein Eigengewächs bei den Profis! Genau so muss das laufen. 💙', { if: { event: ['jugendHoch'] } }],
  [P, 'Endlich bekommt mal einer aus der eigenen Jugend eine Chance. Weiter so!', { if: { event: ['jugendHoch'] } }],
  [P, 'Neues Talent im Nachwuchs. Hab gehört, der Junge kann richtig was.', { if: { event: ['jugendZugang'] }, image: ['jugend-talent'] }],
  [C, 'Schon wieder schnappt uns ein Großer ein Talent weg. Wie sollen wir so je oben ankommen?', { if: { event: ['jugendAbgang'] } }],
  [N, 'Talent weg, Ausbildungsentschädigung da. So ist das Geschäft wohl.', { if: { event: ['jugendAbgang'] } }],
  [E, 'Was für ein Turnier in unserer Halle! Die Kleinen haben alles gegeben 🏒', { if: { event: ['jugendTurnier'], eventGood: true }, image: ['jugend-training'] }],
  [P, 'Mein Neffe war beim Sichtungstag. Er will jetzt nur noch Eishockey spielen 😄', { if: { event: ['jugendSichtung'], eventGood: true }, image: ['jugend-training'] }],
  [P, 'Schöner Artikel über unser Nachwuchstalent heute. Den Namen merk ich mir!', { if: { event: ['jugendPresse'] }, image: ['jugend-talent'] }],
  [P, 'Ein Ex-Profi als Übungsleiter für die Kids – stark vom Verein!', { if: { event: ['jugendExProfi'], eventGood: true } }],
]);

// ---------------------------------------------------------------- Ultras / Fanclubs
const ULTRA = [
  ...group('ultra-res', 'ultra', 'result', [
    [E, 'Wir haben gesungen, ihr habt gekämpft. {ergebnis}! So gehört sich das. 💪', { if: { won: true } }],
    [E, 'Auswärtssieg! Der Gästeblock in {gegnerStadt} war heute unser Wohnzimmer.', { if: { won: true, home: false } }],
    [E, 'DERBYSIEG! Diese Stadt gehört uns! Danke an alle, die laut waren!', { if: { won: true, derby: true } }],
    [P, 'Starker Auftritt. Starke Kurve. Weiter so!', { if: { won: true } }],
    [N, 'Ergebnis: {ergebnis}. Wir stehen hinter dem Team. Immer.'],
    [C, 'So eine Leistung akzeptieren wir nicht. Wir erwarten mehr Einsatz!', { if: { won: false } }],
    [A, 'Nach dem Spiel wollen wir mit der Mannschaft reden. So geht es nicht weiter.', { if: { won: false, losingStreakAtLeast: 3 } }],
    [A, 'Derby verloren. Das ist inakzeptabel. Wir erwarten eine Reaktion.', { if: { won: false, derby: true } }],
    [P, 'Niederlage, aber Kampf gesehen. Kopf hoch – wir sind da!', { if: { won: false, close: true } }],
    [C, 'Die Kurve brennt, das Team schläft. Wacht auf!', { if: { won: false } }],
  ]),
  ...group('ultra-pre', 'ultra', 'preview', [
    [E, 'Derby! Treffpunkt zwei Stunden vor dem Spiel. Alle in Vereinsfarben!', { if: { derby: true } }],
    [E, 'Playoffs! Wir rufen alle auf: Kommt in die Halle, macht sie zum Hexenkessel!', { if: { playoffs: true } }],
    [P, 'Auswärtsfahrt nach {gegnerStadt}: Bus fährt pünktlich. Wer zu spät kommt, steht.', { if: { home: false } }],
    [P, 'Morgen Choreo! Kommt früh, sonst verpasst ihr was.', { if: { home: true } }],
    [N, 'Morgen {gegner}. Lautstärke entscheidet mit. Ihr wisst Bescheid.'],
    [C, 'Morgen erwarten wir eine Reaktion auf dem Eis. Wir sind da – seid ihr es auch?', { if: { losingStreakAtLeast: 2 } }],
  ]),
  ...group('ultra-day', 'ultra', 'daily', [
    [N, 'Fanclub-Treffen am Mittwoch, wie immer im Vereinsheim. Neue Gesichter willkommen!'],
    [P, 'Neue Fahnen sind fertig. Ihr werdet sie am nächsten Heimspiel sehen.'],
    [C, 'Wir beobachten die Lage im Verein genau. Es braucht Klarheit.', { if: { fansBelow: 40 } }],
    [P, 'Danke für die Spenden für die nächste Choreo! Ihr seid großartig.'],
  ]),
  ...group('ultra-tab', 'ultra', 'table', [
    [P, 'Platz {platz}. Wir bleiben laut – egal, wo wir stehen.'],
    [A, 'Platz {platz}. Wir fordern Konsequenzen.', { if: { bottom: true, fansBelow: 40 } }],
  ]),
  ...group('ultra-trf', 'ultra', 'transfer', [
    [N, 'Willkommen, {spieler}. Gib alles für dieses Trikot.', { subject: 'news', if: { transfer: 'in' } }],
    [C, 'Wieder ein Abgang. Wo ist die Linie in der Kaderplanung?', { subject: 'news', if: { transfer: 'out' } }],
  ]),
  ...group('ultra-inj', 'ultra', 'injury', [
    [P, 'Gute Besserung, {spielerVorname}! Wir singen für dich.', { subject: 'news' }],
  ]),
  ...group('ultra-evt', 'ultra', 'event', [
    [E, 'Die Choreo hat gesessen. Danke an alle Helfer – das war unser Abend!', { if: { event: ['choreo'] } }],
    [N, 'Stellungnahme folgt. Wir lassen uns nicht vorschreiben, wie wir unseren Verein unterstützen.', { if: { event: ['pyro', 'protest'] } }],
    [P, 'Toll, dass die Mannschaft beim Fanclub vorbeigeschaut hat. Das verbindet!', { if: { event: ['fanclubbesuch'] } }],
    [N, '„{termin}“ – wir haben unsere Meinung dazu.'],
  ]),
];

// ---------------------------------------------------------------- Eigene Spieler
const PLAYER = [
  ...group('pl-res', 'player', 'result', [
    [E, 'Drei Dinger heute 🎩 Danke an die Jungs und an euch in der Halle!', { subject: 'scorer', if: { goalsAtLeast: 3 } }],
    [E, 'Zu null! Die Jungs vor mir haben heute alles geblockt. Teamleistung! 🧱', { subject: 'goalie', if: { shutout: true } }],
    [E, 'DERBYSIEG!!! Was für eine Stimmung heute. Danke {stadt}!', { subject: 'star', if: { won: true, derby: true } }],
    [P, 'Wichtiger Sieg. Danke für den Support! 💪', { subject: 'star', if: { won: true } }],
    [P, 'Zwei Tore, drei Punkte – so darf es weitergehen.', { subject: 'scorer', if: { won: true, goalsAtLeast: 2 } }],
    [P, 'Gutes Gefühl, wieder zu treffen. Aber am wichtigsten: der Sieg.', { subject: 'scorer', if: { won: true } }],
    [P, 'Was für ein Gästeblock heute in {gegnerStadt}. Danke, dass ihr den weiten Weg gemacht habt!', { subject: 'star', if: { won: true, home: false } }],
    [P, '{paraden} Schüsse gehalten, Sieg geholt. Guter Abend. 🥅', { subject: 'goalie', if: { won: true } }],
    [P, 'Overtime-Krimi, aber wir haben ihn geholt. Herzschlagfinale!', { subject: 'star', if: { won: true, overtime: true } }],
    [N, 'Ein Schritt nach vorne. Jetzt regenerieren, dann geht\'s weiter.', { subject: 'star', if: { won: true } }],
    [N, 'Bitterer Abend. Wir schauen uns das Video an und lernen daraus.', { subject: 'star', if: { won: false } }],
    [N, 'Auf mich geht heute einiges. Ich nehme das auf meine Kappe.', { subject: 'goalie', if: { won: false, savePctBelow: 87 } }],
    [C, 'Das war nicht gut genug von uns. Wir wissen das. Wir werden es besser machen.', { subject: 'star', if: { won: false } }],
    [C, 'Sorry an alle, die heute in der Halle waren. Das war nicht unser Anspruch.', { subject: 'star', if: { won: false, blowout: true } }],
    [P, 'Knapp verloren, aber die Leistung stimmt. Am {tag} holen wir die Punkte.', { subject: 'star', if: { won: false, close: true } }],
    [N, 'Zu viele Strafen heute, auch von mir. Daran arbeite ich.', { subject: 'sinner', if: { penaltiesAtLeast: 2 } }],
    [P, 'Serie {serienstand}. Wir geben nicht auf! 🔥', { subject: 'star', if: { playoffs: true } }],
  ]),
  ...group('pl-pre', 'player', 'preview', [
    [P, 'Bereit für morgen. Wir sehen uns in der Halle! 🏒', { subject: 'any', if: { home: true } }],
    [P, 'Auf nach {gegnerStadt}. Wir holen die Punkte!', { subject: 'any', if: { home: false } }],
    [E, 'Derby morgen. Mehr muss man nicht sagen. 🔥', { subject: 'any', if: { derby: true } }],
    [E, 'Playoff-Hockey. Darauf arbeitet man das ganze Jahr hin.', { subject: 'any', if: { playoffs: true } }],
    [N, 'Letzte Einheit vor dem Spiel morgen. Fokus.', { subject: 'any' }],
    [C, 'Wir wissen, was morgen auf dem Spiel steht. Wir sind bereit, das zu ändern.', { subject: 'any', if: { losingStreakAtLeast: 3 } }],
  ]),
  ...group('pl-day', 'player', 'daily', [
    [N, 'Kraftraum erledigt. Der Rücken meldet sich. 😅', { subject: 'any' }],
    [N, 'Schlittschuhe frisch geschliffen. Kann losgehen.', { subject: 'any' }],
    [P, 'Teamessen heute. Gute Truppe, gute Stimmung.', { subject: 'any' }],
    [P, 'Danke für die Nachrichten nach dem letzten Spiel. Ihr seid die Besten!', { subject: 'any' }],
    [N, 'Eisbad nach dem Training. Wer das freiwillig macht, ist verrückt. Also wir alle.', { subject: 'any' }],
    [P, 'Tolle Atmosphäre in der Kabine gerade. Wir ziehen alle an einem Strang.', { subject: 'any', if: { fansAbove: 50 } }],
    [N, 'Freier Tag. Netflix und Couch. Morgen wieder Vollgas.', { subject: 'any' }],
    [P, 'Mein erster Monat in {stadt} – fühlt sich schon wie Zuhause an.', { subject: 'any', if: { subjectImport: true } }],
    [N, 'Video-Session mit {trainer}. Wir arbeiten an den Details.', { subject: 'any' }],
    [P, 'Wieder ein Kind mit {kurz}-Trikot im Supermarkt gesehen. Bester Job der Welt.', { subject: 'any' }],
  ]),
  ...group('pl-tab', 'player', 'table', [
    [P, 'Platz {platz}. Wir bleiben fokussiert – Spiel für Spiel.', { subject: 'any' }],
  ]),
  ...group('pl-trf', 'player', 'transfer', [
    [E, 'Unterschrieben! Freue mich riesig auf {stadt} und auf euch. 🏒', { subject: 'news', if: { transfer: 'in' } }],
    [P, 'Neues Kapitel: {verein}. Lasst uns zusammen was erreichen!', { subject: 'news', if: { transfer: 'in' } }],
    [P, 'Danke {stadt} für die tolle Zeit. Ihr bleibt in meinem Herzen. ❤️', { subject: 'news', if: { transfer: 'out' } }],
    [N, 'Es ist Zeit für etwas Neues. Danke an alle in {stadt}.', { subject: 'news', if: { transfer: 'out' } }],
  ]),
  ...group('pl-inj', 'player', 'injury', [
    [N, 'Leider ein paar Wochen raus. Ich arbeite hart, um schnell zurück zu sein. 💪', { subject: 'news' }],
    [P, 'Danke für die vielen Genesungswünsche! Reha läuft, ich bin bald zurück.', { subject: 'news' }],
    [C, 'Frustrierend. Gerade jetzt. Aber ich komme zurück.', { subject: 'news' }],
  ]),
  ...group('pl-evt', 'player', 'event', [
    [P, 'Autogrammstunde heute – danke, dass so viele gekommen sind!', { subject: 'any', if: { event: ['autogrammstunde'] } }],
    [P, 'Die Kids heute waren der Wahnsinn. Mehr Energie als wir alle zusammen!', { subject: 'any', if: { event: ['kindertag', 'familientag'] } }],
    [P, 'Teamabend gestern. Solche Abende schweißen zusammen.', { subject: 'any', if: { event: ['teamabend'] } }],
    [N, 'Dreh für {sponsor} heute. Schauspielern ist nicht mein Ding. 😂', { subject: 'any', if: { event: ['werbedreh'] } }],
    [N, '„{termin}“ heute. Gute Sache.', { subject: 'any', if: { eventGood: true } }],
  ]),
];

// ---------------------------------------------------------------- Sponsoren
const SPONSOR = [
  ...group('sp-res', 'sponsor', 'result', [
    [P, 'Glückwunsch an {verein} zum Sieg gegen {gegner}! Stolz, Partner zu sein. 🏒', { if: { won: true } }],
    [E, 'Was für ein Derby! Glückwunsch zum Sieg – heute gibt\'s eine Runde aufs Haus.', { if: { won: true, derby: true } }],
    [P, 'Starke Leistung, {verein}! Wir freuen uns auf das nächste Heimspiel.', { if: { won: true } }],
    [N, 'Kopf hoch, {verein}. Wir stehen weiter an eurer Seite.', { if: { won: false } }],
    [P, '{zuschauer} Zuschauer, tolle Stimmung – danke an alle Gäste in unserer Lounge!', { if: { home: true } }],
  ]),
  ...group('sp-pre', 'sponsor', 'preview', [
    [P, 'Morgen Heimspiel! Wir sind mit dabei – ihr auch?', { if: { home: true } }],
    [P, 'Derbyfieber! Wir drücken die Daumen, {verein}!', { if: { derby: true } }],
  ]),
  ...group('sp-day', 'sponsor', 'daily', [
    [P, 'Stolzer Partner von {verein}. Eishockey verbindet. 🏒'],
    [N, 'Unser Team hat heute beim Training vorbeigeschaut. Beeindruckend, was die Jungs leisten.'],
    [P, 'Gewinnspiel: Wir verlosen zwei Karten für das nächste Heimspiel! Einfach kommentieren.'],
    [P, 'Region stärken, Sport fördern – deshalb sind wir bei {verein} dabei.'],
    [N, 'Neue Saison, neue Ideen: Bald gibt\'s eine Aktion in der Halle. Seid gespannt!'],
  ]),
  ...group('sp-evt', 'sponsor', 'event', [
    [P, 'Business-Spieltag mit {verein}: tolle Gespräche, tolles Spiel!', { if: { event: ['sponsorenabend'] } }],
    [P, 'Werbedreh mit den Spielern von {verein}. Bald zu sehen!', { if: { event: ['werbedreh'] } }],
    [P, 'Danke für den gelungenen Abend, {verein}! Partnerschaft lebt vom Miteinander.', { if: { event: ['sponsorenabend'] } }],
    [N, 'Schöne Aktion von {verein}: „{termin}“. Wir waren gern dabei.', { if: { eventGood: true, event: ['autogrammstunde', 'kindertag', 'familientag', 'fantag', 'benefiz', 'lichtshow', 'legende', 'retrospiel', 'studententag', 'freikarten', 'sondertrikot'] } }],
  ]),
];

// ---------------------------------------------------------------- Gegner-Fans (Ton aus ihrer Sicht)
const OPP_FAN = [
  ...group('of-res', 'oppFan', 'result', [
    [E, '{ergebnisGegner}! {verein} nach Hause geschickt. Schöne Heimreise! 👋', { if: { won: false } }],
    [E, 'Derbysieg für uns! Grüße nach {stadt} 😘', { if: { won: false, derby: true } }],
    [P, 'Verdient gewonnen gegen {verein}. Weiter geht\'s.', { if: { won: false } }],
    [P, 'Penalty gewonnen, Punkte bleiben bei uns. Danke {verein} für das spannende Spiel.', { if: { won: false, shootout: true } }],
    [N, 'Glück gehabt heute gegen {verein}. Ehrlich gesagt.', { if: { won: false, close: true } }],
    [N, 'Respekt an {verein}. Heute einfach besser. {ergebnisGegner}.', { if: { won: true } }],
    [C, 'Gegen {verein} so zu verlieren… {ergebnisGegner}. Bitter.', { if: { won: true } }],
    [C, '{spielerNachname} hat uns heute alleine abgeschossen. Wer deckt den eigentlich?', { subject: 'scorer', if: { won: true, goalsAtLeast: 2 } }],
    [A, 'Derby verloren. Gegen {verein}. Ich geh jetzt schlafen und will nichts mehr hören.', { if: { won: true, derby: true } }],
    [A, '{ergebnisGegner} gegen {verein}. Was war das für ein Auftritt?! Unfassbar.', { if: { won: true, blowout: true } }],
    [C, 'Die Schiris haben heute {verein} geholfen. Sorry, ist so.', { if: { won: true, close: true } }],
    [N, 'Gutes Spiel beider Teams. {ergebnisGegner}.'],
    [P, 'Wieder ein Sieg gegen {verein}. Wird langsam Gewohnheit 😏', { if: { won: false, losingStreakAtLeast: 2 } }],
  ]),
  ...group('of-pre', 'oppFan', 'preview', [
    [P, 'Morgen kommt {verein}. Drei Punkte sind fest eingeplant.', { if: { home: false } }],
    [E, 'Derby! {stadt}, macht euch auf was gefasst! 🔥', { if: { derby: true } }],
    [N, 'Morgen geht\'s nach {stadt}. Wer fährt mit?', { if: { home: true } }],
    [P, '{verein} in der Krise? Morgen machen wir den Deckel drauf.', { if: { losingStreakAtLeast: 3 } }],
    [N, 'Morgen gegen {verein}. Die sind gefährlicher, als die Tabelle sagt.'],
    [C, 'Gegen {verein} tun wir uns immer schwer. Hoffentlich nicht morgen.', { if: { winStreakAtLeast: 2 } }],
  ]),
  ...group('of-tab', 'oppFan', 'table', [
    [P, '{verein} auf Platz {platz}? Läuft ja super bei euch 😂', { if: { bottom: true } }],
  ]),
  ...group('of-inj', 'oppFan', 'injury', [
    [N, 'Gute Besserung an {spieler}. Auch wenn er bei {verein} spielt.', { subject: 'news' }],
  ]),
];

// ---------------------------------------------------------------- Offizieller Account des Gegners
const OPP_CLUB = group('oc-res', 'oppClub', 'result', [
  [E, 'SIEG! {ergebnisGegner} gegen {verein}! Danke an alle Fans für die Unterstützung! 🏒', { if: { won: false } }],
  [P, 'Endstand: {ergebnisGegner} gegen {verein}. Drei Punkte! 💪', { if: { won: false } }],
  [P, 'Spannend bis zum Schluss: Sieg gegen {verein}!', { if: { won: false, close: true } }],
  [N, 'Endstand: {ergebnisGegner}. Glückwunsch an {verein}. Wir schauen nach vorne.', { if: { won: true } }],
  [C, 'Heute hat es gegen {verein} nicht gereicht. {ergebnisGegner}. Mund abputzen, weiter.', { if: { won: true } }],
  [N, 'Spielbericht {gegner} gegen {verein} ist online.'],
]).concat(group('oc-pre', 'oppClub', 'preview', [
  [P, 'Morgen kommt {verein}! Tickets gibt es noch an der Abendkasse.', { if: { home: false } }],
  [N, 'Auswärtsspiel morgen bei {verein}. Wir sind bereit.', { if: { home: true } }],
  [E, 'DERBY! Morgen gegen {verein}. Seid dabei!', { if: { derby: true } }],
]));


// ---------------------------------------------------------------- Zweite Lieferung (neue Gruppen statt Einschub, damit Kennungen bleiben)
const MORE = [
  ...group('fan-res2', 'fan', 'result', [
    [E, 'Ich hab {spielerNachname} heute ein Bier versprochen, falls er trifft. Jetzt schulde ich ihm {tore}. 🍺', { subject: 'scorer', if: { won: true, goalsAtLeast: 2 } }],
    [E, 'Die Halle hat gebebt. {ergebnis}. Mehr gibt\'s nicht zu sagen.', { if: { won: true, home: true, fansAbove: 55 } }],
    [P, 'Torhüter des Abends: {spieler}. Fangquote {fangquote}. Danke!', { subject: 'goalie', if: { won: true, savePctAtLeast: 93 } }],
    [P, 'Sieg in {gegnerStadt}. Das sind die Punkte, die am Ende zählen.', { if: { won: true, home: false } }],
    [P, 'Die Kurve war heute der sechste Mann. {ergebnis}!', { if: { won: true, home: true } }],
    [P, 'Erster Sieg nach einer langen Durststrecke. Uff. Endlich.', { if: { won: true, fansBelow: 45 } }],
    [N, '{ergebnis}. Gewonnen, aber ich hab mehr erwartet gegen {gegner}.', { if: { won: true, close: true } }],
    [C, 'Wenn {spielerNachname} nicht wäre, hätten wir heute wieder verloren. Der Rest? Naja.', { subject: 'star', if: { won: true, close: true, pointsAtLeast: 2 } }],
    [A, 'Wieder kein Sieg. Wieder dieselben Fehler. Wieder dieselben Ausreden.', { if: { won: false, losingStreakAtLeast: 3 } }],
    [A, 'Zum {serie}. Mal in Folge verloren. Ich fordere Konsequenzen. Jetzt.', { if: { won: false, losingStreakAtLeast: 5 } }],
    [C, 'Auswärts geht bei uns einfach gar nichts. {ergebnis} in {gegnerStadt}.', { if: { won: false, home: false } }],
    [C, 'Zuhause verlieren tut am meisten weh. {ergebnis} vor eigenem Publikum.', { if: { won: false, home: true } }],
    [N, 'Verloren, aber Platz {platz} ist noch okay. Durchatmen.', { if: { won: false, top: true } }],
    [P, 'Eine knappe Niederlage ist kein Weltuntergang. Weiter!', { if: { won: false, close: true } }],
    [E, 'Weiter in den Playoffs! {serienstand}! Diese Mannschaft!!!', { if: { won: true, playoffs: true } }],
    [A, 'Playoffs und so ein Auftritt? {ergebnis}. Wo ist der Wille?', { if: { won: false, playoffs: true, blowout: true } }],
  ]),
  ...group('fan-pre2', 'fan', 'preview', [
    [P, 'Morgen wieder Eishockey! Bester Tag der Woche.'],
    [N, 'Prognosen für morgen gegen {gegner}? Ich sag 4:2.'],
    [P, 'Morgen nehme ich zum ersten Mal meine Freundin mit. Hoffentlich gewinnen wir 😅', { if: { home: true } }],
    [C, 'Ohne Siegeswillen brauchen wir morgen gar nicht erst antreten.', { if: { losingStreakAtLeast: 2, fansBelow: 50 } }],
    [E, 'Spiel {serienstand} in der Serie. Morgen machen wir den Sack zu!', { if: { playoffs: true, winStreakAtLeast: 1 } }],
  ]),
  ...group('fan-day2', 'fan', 'daily', [
    [N, 'Hat jemand die Pressekonferenz gesehen? {trainer} wirkte ziemlich ernst.'],
    [P, 'Mein Hund trägt jetzt auch einen {kurz}-Schal. Kein Witz. 🐶'],
    [N, 'Mittwoch ohne Eishockey ist wie Montag mit Regen.'],
    [P, 'Zum Geburtstag gab\'s Dauerkarte. Beste Familie!'],
    [C, 'Ich sag\'s jetzt einmal: Wir brauchen dringend einen zweiten Torhüter.', { if: { bottom: true } }],
    [N, 'Pucks auf Ebay für 20 Euro? Leute…'],
    [P, 'Nachwuchsspiel am Wochenende angeschaut. Da kommen ein paar richtig Gute nach.'],
    [E, 'Die Tabelle sieht so gut aus, ich hab sie als Hintergrundbild.', { if: { placeAtMost: 3 } }],
  ]),
  ...group('pl-res2', 'player', 'result', [
    [P, 'Erstes Tor für diesen Verein. Dieses Gefühl vergesse ich nie! 🏒', { subject: 'scorer', if: { won: true, subjectYoung: true } }],
    [E, 'Was für eine Stimmung in {stadt}! Danke an jeden einzelnen in der Halle! 🙌', { subject: 'star', if: { won: true, home: true } }],
    [N, 'Wir haben noch viel Arbeit vor uns. Aber die Richtung stimmt.', { subject: 'star', if: { won: true, close: true } }],
    [C, 'Keine Ausreden. Wir müssen besser werden. Punkt.', { subject: 'any', if: { won: false, losingStreakAtLeast: 2 } }],
  ]),
  ...group('of-res2', 'oppFan', 'result', [
    [E, 'In {stadt} gewonnen! Die Heimfahrt wird legendär 🎉', { if: { won: false, home: true } }],
    [N, 'Unentschieden nach 60 Minuten, am Ende reicht\'s für uns. Okay.', { if: { won: false, overtime: true } }],
    [C, 'Wieder ein Auswärtsspiel in {stadt} verloren. Diese Halle liegt uns nicht.', { if: { won: true, home: true } }],
    [A, 'Zu Hause gegen {verein} verloren. Das ist peinlich.', { if: { won: true, home: false } }],
    [P, 'Ehrlich: {verein} hat eine starke Kurve. Respekt von hier.', { if: { home: true } }],
  ]),
  ...group('oc-day', 'oppClub', 'preview', [
    [P, 'Tickets für das Spiel gegen {verein} sind fast weg. Schnell sein!', { if: { home: false } }],
  ]),
  ...group('sp-day2', 'sponsor', 'daily', [
    [P, 'Mittagspause mit Blick aufs Eis – so lässt sich arbeiten. 🏒'],
    [N, 'Wir suchen Auszubildende! Wer Teamgeist hat, passt zu uns – wie {verein}.'],
  ]),
];

/** Alle Posts */

// ---------------------------------------------------------------- Halle (S-02a): Rückmeldungen nach Heimspielen, Thema über `if.stadium`
/** Bild je Thema (Paket 31, Lieferung Matthias 04.12.2026) */
const STD_IMG: Record<string, string[]> = {
  queue: ['std-schlange'], noQueue: ['std-keine-schlange'], soldOut: ['std-ausverkauft'], empty: ['std-leer'],
  comfortLow: ['std-holzbank'], comfortHigh: ['std-videowuerfel'], building: ['std-baustelle'], built: ['std-neu'],
  lockerBad: ['std-kabine-alt'], lockerGood: ['std-kabine-neu'], roomsTop: ['spieler-kraftraum', 'spieler-eisbad'],
  vipGood: ['std-vip-abend'], vipBad: ['sponsor-lounge'], awayLocker: ['std-kabine-alt'],
};
const st = (t: string) => ({ if: { stadium: [t] }, ...(STD_IMG[t] ? { image: STD_IMG[t] } : {}) });
const STADIUM_FAN = group('fan-std', 'fan', 'stadium', [
  [A, '45 Minuten für eine Bratwurst. Das zweite Drittel hab ich in der Schlange verbracht. Danke, {halle}. 🌭', st('queue')],
  [C, 'Volle Halle, schön und gut – aber die Kioske sind völlig überfordert. Da muss {verein} nachbessern.', st('queue')],
  [A, 'Pause vorbei, Bier immer noch nicht. Wer plant eigentlich die Gastro in der {halle}?', st('queue')],
  [C, '{zuschauer} Leute und gefühlt zwei Kassen. Die Schlangen reichen bis zum Eingang.', st('queue')],
  [P, 'Halle voll und trotzdem in zwei Minuten Bier und Brezel. Die neuen Kioske sind Gold wert! 🍺', st('noQueue')],
  [P, 'Respekt an die Gastro: {zuschauer} Leute und kein Anstehen. So macht das Spaß.', st('noQueue')],
  [A, 'Wieder keine Karte bekommen. Ausverkauft, ausverkauft, ausverkauft. Baut endlich an! 😤', st('soldOut')],
  [C, '{stadt} will Eishockey sehen, aber die {halle} ist zu klein. Hunderte standen vor der Tür.', st('soldOut')],
  [C, 'Stehplätze weg in Minuten. Liebe {kurz}-Verantwortliche: Die Nachfrage ist da – die Plätze nicht.', st('soldOut')],
  [A, 'Mein Sohn wollte zum ersten Mal mit. Keine Tickets mehr. Erklär das mal einem Achtjährigen.', st('soldOut')],
  [C, 'Gähnende Leere in der {halle}. {zuschauer} Zuschauer – das tut weh.', st('empty')],
  [A, 'Halbleere Halle, keine Stimmung. Kein Wunder bei den Preisen und dem Gekicke.', st('empty')],
  [C, 'Wo sind die alle hin? Früher war die {halle} voll. Heute hört man jeden Schlittschuh.', st('empty')],
  [C, 'Drei Drittel auf der Holzbank, kein Videowürfel, keine Wiederholung. Die {halle} ist ein Museum.', st('comfortLow')],
  [C, 'Mein Rücken nach diesem Spiel: 😵 Irgendwann könnte man in bequemere Sitze investieren.', st('comfortLow')],
  [E, 'Neuer Videowürfel, LED-Show, bequeme Sitze – die {halle} ist echt eine Klasse für sich! ✨', st('comfortHigh')],
  [P, 'Man kann über vieles meckern, aber der Komfort in der {halle} ist top. Fühlt sich an wie in der großen Liga.', st('comfortHigh')],
  [C, 'Baustelle, Bauzaun, halber Block gesperrt. Hoffentlich lohnt sich das am Ende. 🚧', st('building')],
  [N, 'Kräne über der {halle}. Ich bin gespannt, wie es aussieht, wenn alles fertig ist.', st('building')],
  [C, 'Wegen der Baustelle sitze ich diese Saison woanders. Ungewohnt, aber für die Zukunft – okay.', st('building')],
  [E, 'Endlich fertig! Erster Abend im neuen Bereich der {halle} – Gänsehaut! 🏟️', st('built')],
  [P, 'Der Umbau hat sich gelohnt. {verein} macht was aus der {halle}.', st('built')],
  [E, 'Neu, schick, unsere Halle. Danke an alle, die das möglich gemacht haben! 💙', st('built')],
]);
const STADIUM_ULTRA = group('ultra-std', 'ultra', 'stadium', [
  [A, 'KURVE VOLL, KASSEN LEER! 90 Minuten Schlange, aber Hauptsache die Logen kriegen ihr Buffet. #{kurz}', st('queue')],
  [A, 'Wieder hunderte Treue vor der Tür. Mehr Stehplätze für die Kurve – jetzt! ✊', st('soldOut')],
  [C, 'Leere Ränge sind keine Kulisse. Kommt in die Kurve, {stadt}!', st('empty')],
]);
const STADIUM_PLAYER = group('player-std', 'player', 'stadium', [
  [C, 'Kabine wieder zu eng, Dusche wieder kalt. Wir geben alles – die Bedingungen sind ehrlich gesagt nicht erstklassig.', { subject: 'any', ...st('lockerBad') }],
  [C, 'Wenn die Massagebank im Flur steht, weißt du, dass die Kabine zu klein ist. 😅 #Profialltag', { subject: 'any', ...st('lockerBad') }],
  [P, 'Neue Kabine, Entmüdungsbecken, Videoraum – hier fühlt man sich als Profi wertgeschätzt. 🙏', { subject: 'any', ...st('lockerGood') }],
  [P, 'Ehrlich: So eine Kabine hatte ich noch bei keinem Verein. Danke {verein}!', { subject: 'any', ...st('lockerGood') }],
  [P, 'Morgens Kraftraum, mittags Reha-Bereich, abends Eis – die Bedingungen hier sind top. 💪', { subject: 'any', ...st('roomsTop') }],
  [P, 'Mit der Ausstattung hier kommst du schneller zurück. Großes Lob an unser Medical Team. 🏥', { subject: 'any', ...st('roomsTop') }],
]);
const STADIUM_SPONSOR = group('sponsor-std', 'sponsor', 'stadium', [
  [P, 'Toller Abend mit unseren Gästen im Business-Club der {halle}. Eishockey verbindet! 🥂', st('vipGood')],
  [P, 'Gute Gespräche, gutes Essen, gutes Spiel. Danke {verein} für die Gastfreundschaft im VIP-Bereich.', st('vipGood')],
  [N, 'Business-Bereich wieder ausgebucht – für unsere Kunden wird es eng. Wir freuen uns auf mehr Platz.', st('vipBad')],
  [P, 'Stolz, Partner von {verein} zu sein – die neue {halle} ist ein echtes Aushängeschild für {stadt}.', st('built')],
]);
const STADIUM_OPP = [
  ...group('oppfan-std', 'oppFan', 'stadium', [
    [A, 'Gästekabine in {stadt} = Abstellkammer mit Heizung aus. So gewinnt man also Heimspiele. 🙄', st('awayLocker')],
    [C, 'Unsere Jungs mussten sich im Flur umziehen. Willkommen in der {halle}. Fairplay sieht anders aus.', st('awayLocker')],
  ]),
  ...group('oppclub-std', 'oppClub', 'stadium', [
    [C, 'Kurzer Hinweis an die Liga: Die Gästekabine in der {halle} entspricht gerade so dem Minimum. Wir nehmen es sportlich.', st('awayLocker')],
  ]),
];

// ---------------------------------------------------------------- Eigener Verein (Medienteam, S-02b): offizieller Account, meist positiv
const OWN_CLUB = [
  ...group('club-res', 'club', 'result', [
    [E, 'SIEG! {ergebnis} gegen {gegner}! Danke an {zuschauer} Fans in der {halle}! 🏒', { if: { won: true, home: true } }],
    [E, 'Auswärtssieg in {gegnerStadt}! {ergebnis} – danke an alle, die mitgefahren sind! 🚌', { if: { won: true, home: false } }],
    [E, 'DERBYSIEG! {ergebnis} gegen {gegner}! Das ist {stadt}! 🔥', { if: { won: true, derby: true } }],
    [P, 'Drei Punkte! {ergebnis} gegen {gegner}. Spielbericht und Stimmen jetzt auf unserer Seite.', { if: { won: true } }],
    [P, 'Spieler des Abends: {spieler} mit {punkte} Punkten! 👏', { subject: 'star', if: { won: true, pointsAtLeast: 2 } }],
    [P, 'Zu null! {spieler} hält den Kasten sauber. 🧤', { subject: 'goalie', if: { won: true, shutout: true } }],
    [E, 'Playoff-Sieg! {ergebnis} – Serienstand {serienstand}. Weiter so! 🏆', { if: { won: true, playoffs: true } }],
    [N, 'Endstand: {ergebnis} gegen {gegner}. Kopf hoch – am {tag} geht es weiter.', { if: { won: false } }],
    [N, 'Heute hat es nicht gereicht. {ergebnis}. Danke für eure Unterstützung – wir kommen zurück.', { if: { won: false } }],
    [P, 'Punkt nach Verlängerung geholt. {ergebnis}. Wir bleiben dran!', { if: { won: false, overtime: true } }],
    [N, 'Spielbericht {verein} gegen {gegner} ist online. Die Highlights gibt es heute Abend.'],
  ]),
  ...group('club-day', 'club', 'daily', [
    [P, 'Trainingseinblicke: Die Jungs geben Gas für das nächste Spiel. 🎥', { image: ['verein-training'] }],
    [P, 'Neues Video: Ein Tag mit {kapitaen} – vom Frühstück bis aufs Eis.', { image: ['verein-training', 'verein-kabine'] }],
    [P, 'Autogrammstunde im Fanshop! Kommt vorbei, die Jungs freuen sich auf euch.', { image: ['verein-autogramm'] }],
    [P, 'Hinter den Kulissen: So wird die {halle} vor einem Heimspiel vorbereitet.', { image: ['verein-kulissen'] }],
    [P, 'Danke an unseren Partner {sponsor} für die Unterstützung! 🤝', { image: ['sponsor-handschlag'] }],
    [N, 'Tickets für das nächste Heimspiel gibt es online und an der Abendkasse.', { image: ['verein-einlaufen'] }],
    [E, 'Platz {platz}! Danke für euren Support – gemeinsam geht da noch mehr! 💪', { if: { top: true }, image: ['verein-sieg'] }],
    [P, 'Unser Nachwuchs war am Wochenende stark unterwegs – die Zukunft kann kommen. 🏒', { image: ['jugend-training'] }],
    [P, 'Trikot der Woche: jetzt im Fanshop und online! 🛍️', { image: ['verein-trikot'] }],
    [N, 'Interview mit Trainer {trainer} vor dem nächsten Spiel – jetzt auf unseren Kanälen.'],
    [P, 'Besuch im Kinderkrankenhaus: Die Mannschaft hat heute Geschenke verteilt. ❤️', { image: ['verein-kinderklinik'] }],
    [P, 'Fanfragen an {kapitaen}: Ihr fragt, er antwortet. Neue Folge ist online!', { image: ['verein-kabine'] }],
  ]),
];

// ---------------------------------------------------------------- Sommer-Termine (Z-6): Anlass event, Kennung termin.<id>
const T = (...ids: string[]) => ids.map((x) => `termin.${x}`);
/** Bilder je Termin (Paket 36, images/feed/sommer-*); ohne Eintrag kein Bild – die allgemeinen Pools passen im Sommer nicht */
const SOM_IMG: Record<string, string[]> = {
  'termin.finale': ['sommer-feier-vereinsheim', 'sommer-feier-abschied'], 'termin.gala': ['sommer-gala-buehne'],
  'termin.departure': ['sommer-koffer-flughafen', 'sommer-urlaub-strand'], 'termin.return': ['sommer-laufband', 'sommer-erstes-eis'],
  'termin.youth': ['sommer-talente'], 'termin.camp': ['sommer-trainingslager-bus'], 'termin.press': ['sommer-pk-mikrofone'],
  'termin.jersey': ['sommer-trikot-neu', 'sommer-trikot-shooting'], 'termin.tickets': ['sommer-dauerkarte'], 'termin.magazine': ['sommer-magazin'],
};
const som = (defs: PostDef[]): PostDef[] => defs.map((d) => ({ ...d, image: d.image ?? SOM_IMG[d.if?.event?.[0] ?? ''] ?? [] }));
const TERMIN_FAN = som(group('fan-som', 'fan', 'event', [
  [E, 'Was für eine Saisonabschlussfeier! Mannschaft zum Anfassen, Stimmung wie im Playoff. Danke für diese Saison! 💙', { if: { event: T('finale'), eventGood: true } }],
  [P, 'Schöner Abend bei der Saisonabschlussfeier. Jetzt erst mal Pause – und dann greifen wir wieder an.', { if: { event: T('finale') } }],
  [C, 'Saisonabschlussfeier… viel zu feiern gab es ja nicht. Hoffentlich lernt man daraus.', { if: { event: T('finale'), eventGood: false } }],
  [N, 'Bei der Feier haben sich ein paar Jungs verabschiedet. Wird ein anderes Team nächste Saison.', { if: { event: T('finale') } }],
  [P, 'Ligagala heute. Egal wer was gewinnt – {verein} war diese Saison eine Reise wert.', { if: { event: T('gala') } }],
  [N, 'Die Ligagala im Stream geschaut. Ein paar Entscheidungen kann ich nicht nachvollziehen 🤷', { if: { event: T('gala') } }],
  [P, 'Vorstandssitzung bei {verein}. Hört sich an, als hätte man einen Plan für nächstes Jahr.', { if: { event: T('board'), eventGood: true } }],
  [C, 'Heute tagt der Vorstand. Ich hoffe, da wird mal Klartext geredet.', { if: { event: T('board'), eventGood: false } }],
  [N, 'Jetzt laufen die Abschlussgespräche. Wer bleibt, wer geht? Die spannendste Zeit des Jahres.', { if: { event: T('talks') } }],
  [N, 'Kapitänsfrage für die neue Saison? Für mich gibt es nur eine Antwort.', { if: { event: T('staff') } }],
  [N, 'Die Jungs sind im Urlaub. Und ich? Schaue mir alte Highlights an. 🙈', { if: { event: T('departure') } }],
  [P, 'Schönen Urlaub, Jungs! Erholt euch – ab August wird wieder gearbeitet.', { if: { event: T('departure') } }],
  [E, 'Die Jungs sind zurück! Endlich wieder Eis in {stadt}! 🏒', { if: { event: T('return') } }],
  [P, 'Leistungstest heute. Hab gehört, ein paar sind topfit aus dem Urlaub gekommen.', { if: { event: T('return') } }],
  [N, 'Leistungstest bei {verein}. Mal sehen, wer im Sommer die Hausaufgaben gemacht hat.', { if: { event: T('return') } }],
  [P, 'Talenteabend im Vereinsheim. Da waren ein paar richtig gute Jungs dabei!', { if: { event: T('youth') } }],
  [N, 'Der neue Nachwuchsjahrgang ist vorgestellt. Hoffentlich bekommt mal einer eine echte Chance.', { if: { event: T('youth') } }],
  [P, 'Trainingslager steht. Hoffentlich schweißt das die Truppe zusammen.', { if: { event: T('camp') } }],
  [N, 'Testspiele sind raus. Wer fährt mit?', { if: { event: T('camp') } }],
  [P, 'Pressekonferenz geschaut. {trainer} klingt hungrig. Gefällt mir.', { if: { event: T('press') } }],
  [N, 'PK zum Saisonstart. Die üblichen Sätze, aber man merkt: Da ist Ehrgeiz.', { if: { event: T('press') } }],
  [E, 'DAS NEUE TRIKOT 😍 Ich bestelle sofort zwei.', { if: { event: T('jersey') } }],
  [P, 'Neues Trikot ist schick. Der Kragen hätte nicht sein müssen, aber gut.', { if: { event: T('jersey') } }],
  [C, 'Das neue Trikot… sagen wir: Geschmäcker sind verschieden.', { if: { event: T('jersey') } }],
  [P, 'Dauerkarte verlängert ✅ Mein Platz bleibt mein Platz.', { if: { event: T('tickets') } }],
  [N, 'Dauerkarten sind wieder zu haben. Preise schaue ich mir lieber nicht so genau an.', { if: { event: T('tickets') } }],
  [P, 'Die neue Eiszeit ist da! Erst mal schauen, was die über {verein} schreiben.', { if: { event: T('magazine') } }],
  [N, 'Eiszeit-Vorschau gelesen. Die unterschätzen uns mal wieder. Gut so.', { if: { event: T('magazine') } }],
]));
const TERMIN_ULTRA = som(group('ultra-som', 'ultra', 'event', [
  [E, 'Danke für eine Saison voller Leidenschaft! Wir sehen uns im September – lauter als je zuvor!', { if: { event: T('finale'), eventGood: true } }],
  [C, 'Diese Saison war nicht unser Anspruch. Wir erwarten im Sommer klare Entscheidungen.', { if: { event: T('finale', 'board'), eventGood: false } }],
  [P, 'Die Mannschaft ist zurück. Wir auch. Auf eine heiße Saison, {kurz}!', { if: { event: T('return') } }],
  [E, 'Neues Trikot, alte Liebe. Wir tragen es mit Stolz durch jede Halle!', { if: { event: T('jersey') } }],
  [N, 'Dauerkarte ist Pflicht. Kurve bleibt voll.', { if: { event: T('tickets') } }],
]));
const TERMIN_PLAYER = som(group('player-som', 'player', 'event', [
  [P, 'Danke an die besten Fans der Liga für diese Saison. Bis bald! 🙏', { subject: 'any', if: { event: T('finale') } }],
  [P, 'Ab in den Urlaub ☀️ Aber der Trainingsplan ist im Koffer.', { subject: 'any', if: { event: T('departure') } }],
  [N, 'Leistungstest ✔️ Die Beine brennen. Jetzt geht es richtig los.', { subject: 'any', if: { event: T('return') } }],
  [P, 'Wieder auf dem Eis. Das hat gefehlt. 🏒', { subject: 'any', if: { event: T('return') } }],
  [P, 'Trikotshooting erledigt. Das neue Jersey sitzt 🔥', { subject: 'any', if: { event: T('jersey') } }],
]));
const TERMIN_SPONSOR = som(group('sponsor-som', 'sponsor', 'event', [
  [P, 'Wir sagen Danke für eine tolle Saison mit {verein} – und freuen uns auf die nächste!', { if: { event: T('finale') } }],
  [P, 'Stolz, auf dem neuen Trikot von {verein} zu sein. Auf eine erfolgreiche Saison!', { if: { event: T('jersey') } }],
  [N, 'Gut erholt in die Vorbereitung: Wir wünschen {verein} eine starke Saison.', { if: { event: T('press') } }],
]));
const TERMIN_CLUB = som(group('club-som', 'club', 'event', [
  [E, 'Danke für diese Saison! Ihr wart unglaublich. Bis bald in der {halle}! 💙', { if: { event: T('finale'), eventGood: true } }],
  [N, 'Danke an alle, die heute bei der Saisonabschlussfeier dabei waren. Wir arbeiten an der nächsten Saison.', { if: { event: T('finale') } }],
  [P, 'Unsere Jungs sind zurück! Heute: Leistungstest und Combine. Fotos folgen 📸', { if: { event: T('return') } }],
  [P, 'Herzlich willkommen, ihr Talente! Heute Abend wurde unser neuer Nachwuchsjahrgang vorgestellt.', { if: { event: T('youth') } }],
  [P, 'Die Vorbereitung steht: Trainingslager und Testspiele – alle Termine auf unserer Seite.', { if: { event: T('camp') } }],
  [P, 'Pressekonferenz zum Saisonstart – heute mit {trainer}. Die ganze PK gibt es im Stream.', { if: { event: T('press') } }],
  [E, 'Das ist es: unser neues Trikot! Ab sofort im Fanshop erhältlich 🔥', { if: { event: T('jersey') } }],
  [P, 'Dauerkarten für die neue Saison sind ab sofort erhältlich. Sichert euch euren Platz!', { if: { event: T('tickets') } }],
]));

// ---------------------------------------------------------------- Baustelle (Z-5): Anlass event, Kennung bau.<art>
const BAU = (...ids: string[]) => ids.map((x) => `bau.${x}`);
const BAU_POSTS: PostDef[] = [
  ...group('fan-bau', 'fan', 'event', [
    [E, 'Spatenstich! Endlich wird gebaut. Ich will den Kran jeden Tag sehen 🏗️', { if: { event: BAU('spatenstich') }, image: ['bau-spatenstich'] }],
    [P, 'Bagger an der Halle. Bin gespannt, wie das am Ende aussieht.', { if: { event: BAU('spatenstich') }, image: ['bau-spatenstich'] }],
    [N, 'Baustelle an der Halle… hoffentlich wird das rechtzeitig fertig.', { if: { event: BAU('spatenstich') } }],
    [E, 'Eröffnet! Sieht richtig stark aus. Das hat sich gelohnt 💙', { if: { event: BAU('eroeffnung') }, image: ['bau-eroeffnung'] }],
    [P, 'Der Ausbau ist fertig. Beim nächsten Heimspiel schaue ich mir das genau an.', { if: { event: BAU('eroeffnung') }, image: ['bau-eroeffnung'] }],
  ]),
  ...group('sponsor-bau', 'sponsor', 'event', [
    [P, 'Wir waren beim Spatenstich dabei – {verein} investiert in die Zukunft. Stark!', { if: { event: BAU('spatenstich') }, image: ['bau-spatenstich'] }],
    [P, 'Glückwunsch zur Eröffnung, {verein}! Wir freuen uns auf viele Abende in der {halle}.', { if: { event: BAU('eroeffnung') } }],
  ]),
  ...group('club-bau', 'club', 'event', [
    [P, 'Heute war Spatenstich! Der Ausbau der {halle} hat begonnen. Fotos in der Galerie 📸', { if: { event: BAU('spatenstich') }, image: ['bau-spatenstich'] }],
    [E, 'Band durchschnitten: Der Ausbau ist fertig! Wir sehen uns in der {halle} 🔥', { if: { event: BAU('eroeffnung') }, image: ['bau-eroeffnung'] }],
  ]),
];

// ---------------------------------------------------------------- Vereinsführung (P-09 Baustein 7, Kennungen lead.<art>)
const LEAD = (...ids: string[]) => ids.map((x) => `lead.${x}`);
const LEAD_POSTS: PostDef[] = [
  ...group('fan-lead', 'fan', 'event', [
    [C, 'Krisensitzung im Vorstand? Ich will einfach nur, dass der Verein gesund bleibt. Macht keinen Quatsch.', { if: { event: LEAD('krise') } }],
    [N, 'Man hört, es wird gespart. Lieber jetzt ein Jahr kleiner als in drei Jahren gar nicht mehr.', { if: { event: LEAD('krise') } }],
    [A, 'Finanznot?! Wie kann das passieren? Da muss jemand Verantwortung übernehmen.', { if: { event: LEAD('notlage') } }],
    [C, 'Wieder einer weg, weil kein Geld da ist. Das tut weh.', { if: { event: LEAD('aufloesung') } }],
    [N, 'Vertragsauflösung… verstehe ich wirtschaftlich. Schade um den Jungen trotzdem.', { if: { event: LEAD('aufloesung') } }],
    [P, 'Entwarnung bei den Finanzen! Dann können wir uns jetzt wieder aufs Eis konzentrieren.', { if: { event: LEAD('entwarnung') } }],
    [N, 'Der Vorstand gibt ein klares Ziel vor. Bin gespannt, ob das klappt.', { if: { event: LEAD('auftrag') } }],
    [P, 'Auftrag erfüllt! So muss das laufen – der Vorstand kann zufrieden sein.', { if: { event: LEAD('auftrag-erfuellt') } }],
    [C, 'Ziel verfehlt. Da wird es im Sommer unangenehme Gespräche geben.', { if: { event: LEAD('auftrag-verfehlt') } }],
    [E, 'Meisterprämie für die Jungs – hochverdient! Gönnt euch was 🏆', { if: { event: LEAD('meisterpraemie') } }],
    [C, 'Stilllegen statt ausbauen… das sieht nicht nach Aufbruch aus.', { if: { event: LEAD('stilllegung') } }],
  ]),
  ...group('ultra-lead', 'ultra', 'event', [
    [A, 'Wir stehen hinter der Mannschaft – nicht hinter Leuten, die den Verein in die Krise wirtschaften.', { if: { event: LEAD('krise', 'notlage') } }],
    [N, 'Egal wie viel Geld da ist: Unsere Kurve steht. Immer.', { if: { event: LEAD('krise', 'notlage', 'aufloesung') } }],
  ]),
  ...group('club-lead', 'club', 'event', [
    [N, 'Stellungnahme: Der Vorstand hat beschlossen, die Kosten zu senken. Der Spielbetrieb ist gesichert.', { if: { event: LEAD('krise') } }],
    [P, 'Gute Nachrichten aus der Geschäftsstelle: Die Finanzen sind wieder im Plan. Danke für eure Geduld!', { if: { event: LEAD('entwarnung') } }],
    [E, 'Meister! Und die Mannschaft bekommt ihre Prämie – jeder Cent verdient 🏆', { if: { event: LEAD('meisterpraemie') } }],
  ]),
  ...group('sponsor-lead', 'sponsor', 'event', [
    [N, 'Wir stehen auch in schwierigen Zeiten an der Seite von {verein}.', { if: { event: LEAD('krise', 'notlage') } }],
  ]),
];

// ---------------------------------------------------------------- P-12 Ruhe im Verein (Anlässe aus der Lage, durchgesickerte Kabine, Gegenmittel)
const KRISE = ['lageVorstandDruck', 'lagePresse', 'lagePfiffe', 'lageGeruechte', 'lageShitstorm', 'lageHashtagRaus', 'lageSponsor', 'lageMaezenMitreden', 'lageFauxpas', 'lageGeruecht'];
const AUFWIND = ['lagePresseLob', 'lageVertrauen', 'lageMaezenSpendiert', 'lageEuphorie', 'lageHashtagGlaube', 'lageViral'];
const ZOFF = ['kabineStreit', 'kabineHandgreiflich', 'kabineLager', 'kabineSchuld', 'kabineSticheleien', 'zugPsycho', 'zugAusraster', 'zugDiva', 'zugIntrigant', 'zugNachts', 'zugDerby', 'zugZuSpaet', 'zugAnsage'];
const ZUSAMMEN = ['kabineFest', 'kabineVersoehnung', 'kabineBesteFreunde', 'kabineFreundschaft', 'zugPlayoffHeld', 'zugShootout', 'zugKnoten', 'teamEvent', 'teamabendP12', 'familienausflug', 'motivationscoach'];
const WEG = ['lageFreigabe', 'zugKarrierist', 'zugBerater', 'kabineAbschied'];
const PK = ['pkTrainer', 'pkPleiten', 'pkKabine', 'pkZiel', 'pkFavorit', 'pkStar', 'pkKritik', 'pkMedienliebling', 'pkPraemie', 'pkFinanzen', 'pkFans', 'pkDerby', 'pkTalent', 'pkZufrieden', 'pkKapitaen', 'pressekonferenz'];
const P12_POSTS: PostDef[] = [
  ...group('fan-p12', 'fan', 'event', [
    [C, 'Was ist da eigentlich los bei {verein}? Jede Woche eine neue Baustelle.', { if: { event: KRISE } }],
    [A, 'Ich zahl meine Dauerkarte nicht für dieses Theater. Ruhe reinbringen, sofort!', { if: { event: KRISE } }],
    [C, 'Wenn der Vorstand schon öffentlich Druck macht, brennt es intern lichterloh.', { if: { event: ['lageVorstandDruck', 'lageGeruechte'] } }],
    [A, 'Trainer raus? Ich weiß es auch nicht mehr. Aber so geht es nicht weiter.', { if: { event: ['lageHashtagRaus', 'lageGeruechte', 'lagePfiffe'] } }],
    [N, 'Pfiffe gegen die eigene Mannschaft – verstehe den Frust, aber das hilft keinem.', { if: { event: ['lagePfiffe', 'lageShitstorm'] } }],
    [C, 'Der Shitstorm ist peinlich. Aber ganz unschuldig ist der Verein daran nicht.', { if: { event: ['lageShitstorm', 'lageFauxpas'] } }],
    [N, 'Der Mäzen will mitreden? Wer zahlt, schafft an – so einfach ist das leider.', { if: { event: ['lageMaezenMitreden'] } }],
    [E, 'Die Halle bebt, die Stadt redet über uns. DAS ist {verein}! 🔥', { if: { event: AUFWIND } }],
    [P, 'Endlich mal wieder gute Schlagzeilen. Genau so will ich meinen Verein sehen.', { if: { event: AUFWIND } }],
    [P, 'Rückendeckung vom Vorstand – richtig so. Ruhe bewahren zahlt sich aus.', { if: { event: ['lageVertrauen'] } }],
    [E, '#WirGlaubenAnEuch – und zwar jeden einzelnen Tag! 💪', { if: { event: ['lageHashtagGlaube'] } }],
    [C, 'Man hört ja so einiges aus der Kabine… Das riecht nach Ärger.', { if: { event: ZOFF } }],
    [A, 'Streit in der Kabine?! Hauptsache am Wochenende alle 100 % geben. Sonst raus damit.', { if: { event: ZOFF } }],
    [N, 'Reibung gehört dazu. Solange es auf dem Eis passt, ist mir das egal.', { if: { event: ZOFF } }],
    [C, 'Zwei Lager in einer Mannschaft – das hat noch nie funktioniert.', { if: { event: ['kabineLager', 'zugIntrigant'] } }],
    [E, 'Diese Truppe hält zusammen. Das sieht man auf dem Eis, das sieht man daneben ❤️', { if: { event: ZUSAMMEN } }],
    [P, 'Teamgeist ist nicht alles, aber ohne ist alles nichts. Gute Nachricht!', { if: { event: ZUSAMMEN } }],
    [P, 'Familien in der Halle, Kinder auf dem Eis – genau dafür liebe ich diesen Verein.', { if: { event: ['familienausflug'] } }],
    [C, 'Will er weg? Dann soll er gehen. Der Verein ist größer als jeder Spieler.', { if: { event: WEG } }],
    [N, 'Schade, wenn Spieler gehen wollen. Aber Reisende soll man nicht aufhalten.', { if: { event: WEG } }],
    [A, 'Wieder einer, der nur aufs Geld schaut. Danke für nichts.', { if: { event: ['zugBerater', 'zugKarrierist'] } }],
    [N, 'Die Pressekonferenz heute… mal sehen, ob den Worten auch Taten folgen.', { if: { event: PK } }],
    [P, 'Starke Worte vom Trainer. Endlich sagt mal einer, wie es ist.', { if: { event: PK, eventGood: true } }],
    [C, 'Was war das denn für eine Pressekonferenz? Da hat sich jemand um Kopf und Kragen geredet.', { if: { event: PK, eventGood: false } }],
    [N, 'Suspendiert. Hart, aber vielleicht genau das Signal, das die Kabine gebraucht hat.', { if: { event: ['suspendierung'] } }],
    [C, 'Einen eigenen Spieler suspendieren? Das sagt viel über die Stimmung im Team.', { if: { event: ['suspendierung'] } }],
    [N, 'Neuer Trainer, neues Glück. Ich bin gespannt, was er aus der Truppe macht.', { if: { event: ['neuerBesen'] } }],
    [A, 'Schon wieder ein neuer Trainer. Das ist kein Neuanfang, das ist Chaos.', { if: { event: ['neuerBesen'], eventGood: false } }],
    [N, 'Neuer Kapitän. Ich hoffe, der Alte trägt das mit Fassung.', { if: { event: ['kapitaenWechsel'] } }],
  ]),
  ...group('ultra-p12', 'ultra', 'event', [
    [A, 'Wir erwarten Einsatz, Leidenschaft und Ehrlichkeit. Davon sehen wir gerade wenig.', { if: { event: KRISE } }],
    [N, 'Egal was in der Kabine los ist: Am Spieltag steht die Kurve. Lasst euch nicht hängen.', { if: { event: [...KRISE, ...ZOFF] } }],
    [E, 'Diese Mannschaft hat Herz. Wir sind stolz auf euch!', { if: { event: [...AUFWIND, ...ZUSAMMEN] } }],
    [C, 'Wer nicht für das Wappen spielt, soll gehen. Ohne Wenn und Aber.', { if: { event: WEG } }],
  ]),
  ...group('player-p12', 'player', 'event', [
    [P, 'Starker Tag mit den Jungs. Das schweißt zusammen 🤝', { subject: 'any', if: { event: ZUSAMMEN } }],
    [N, 'Wir regeln das intern. Fokus aufs nächste Spiel.', { subject: 'any', if: { event: ZOFF } }],
    [N, 'Lasst euch von Schlagzeilen nicht verrückt machen. Wir wissen, was wir können.', { subject: 'any', if: { event: KRISE } }],
    [P, 'Danke für eure Unterstützung, gerade jetzt. Das bedeutet uns viel.', { subject: 'any', if: { event: ['lageHashtagGlaube', 'lageEuphorie'] } }],
  ]),
  ...group('club-p12', 'club', 'event', [
    [N, 'Stellungnahme: Wir stehen geschlossen hinter Mannschaft und Trainerteam.', { if: { event: ['lageGeruechte', 'lageHashtagRaus', 'lageVorstandDruck'] } }],
    [N, 'Interne Angelegenheiten werden intern geklärt. Wir bitten um Verständnis.', { if: { event: ZOFF } }],
    [P, 'Was für ein Tag! Teamgeist kann man nicht kaufen – man muss ihn leben.', { if: { event: ['teamEvent', 'teamabendP12', 'kabineFest'] } }],
    [P, 'Danke an alle Familien für einen wunderbaren Tag in der Halle! ❤️', { if: { event: ['familienausflug'] } }],
    [N, 'Personalie: Der Verein und der Spieler gehen getrennte Wege. Wir wünschen alles Gute.', { if: { event: WEG, eventGood: false } }],
    [N, 'Pressekonferenz: Alle Aussagen des Trainers in voller Länge auf unserer Seite.', { if: { event: PK } }],
    [N, 'Willkommen an unserem neuen Cheftrainer! Die Arbeit beginnt sofort.', { if: { event: ['neuerBesen'] } }],
    [N, 'Neuer Kapitän: Wir gratulieren und wünschen viel Erfolg mit dem C auf der Brust.', { if: { event: ['kapitaenWechsel'] } }],
  ]),
  ...group('sponsor-p12', 'sponsor', 'event', [
    [N, 'Wir beobachten die Entwicklung bei {verein} aufmerksam und stehen zu unserem Engagement.', { if: { event: ['lageSponsor', 'lageShitstorm', 'lageVorstandDruck'] } }],
    [P, 'Starke Stimmung, starke Marke – wir sind stolz, Partner von {verein} zu sein.', { if: { event: ['lageEuphorie', 'lageViral'] } }],
  ]),
];

// ---------------------------------------------------------------- Schwere Zufallsereignisse (A-74)
const SCHWER_POSTS: PostDef[] = [
  ...group('fan-schwer', 'fan', 'event', [
    [C, 'Halbe Mannschaft krank. Wer spielt denn am Wochenende überhaupt?', { if: { event: ['schwereGrippe'] } }],
    [N, 'Bleibt im Bett, Jungs, und kommt gesund zurück. Tee hilft. Hühnersuppe auch.', { if: { event: ['schwereGrippe'] } }],
    [A, 'Jedes Jahr dasselbe mit der Grippe. Gibt es bei uns keinen Arzt, der so was kommen sieht?', { if: { event: ['schwereGrippe'] } }],
    [E, 'Alle fit! ALLE! Ich weiß gar nicht mehr, wann es das zuletzt gab 🙌', { if: { event: ['alleMann'] } }],
    [P, 'Lazarett leer, Gesichter entspannt. So kann es in die nächsten Spiele gehen.', { if: { event: ['alleMann'] } }],
    [A, 'Eine zerlegte Bar und ein Polizeiauto. Von einem Profi erwarte ich mehr.', { if: { event: ['alkoholexzess'] } }],
    [C, 'Das Video hat inzwischen jeder in {stadt} gesehen. Einfach nur peinlich.', { if: { event: ['alkoholexzess'] } }],
    [N, 'Jeder baut mal Mist. Entscheidend ist, was er jetzt daraus macht.', { if: { event: ['alkoholexzess'] } }],
    [P, 'War auf der Mitgliederversammlung. So einen Applaus habe ich da noch nie erlebt.', { if: { event: ['rueckhalt'] } }],
    [P, 'Der Vorstand steht zum Weg und sagt es auch laut. Das wünsche ich mir seit Jahren.', { if: { event: ['rueckhalt'] } }],
    [A, 'Der Vorstand prügelt sich? Und WIR sollen uns in der Halle benehmen?', { if: { event: ['vorstandHandgemenge'] } }],
    [C, 'Fliegende Aktenordner in der Chefetage. Wer führt diesen Verein eigentlich?', { if: { event: ['vorstandHandgemenge'] } }],
    [N, 'Erwachsene Menschen, ein Verein, ein Tisch. Kann doch nicht so schwer sein.', { if: { event: ['vorstandHandgemenge'] } }],
    [P, 'Die beiden geben sich wirklich die Hand? Dass ich das noch erleben darf.', { if: { event: ['schulterschluss'] } }],
    [E, 'Endlich ziehen da oben alle an einem Strang! Jetzt kann es was werden 💪', { if: { event: ['schulterschluss'] } }],
    [A, 'Ich war mit meiner Tochter da. Tränengas vor der Halle. Ich bin fassungslos.', { if: { event: ['kurveEskaliert'] } }],
    [C, 'Schuld haben am Ende wieder alle anderen. Setzt euch endlich zusammen!', { if: { event: ['kurveEskaliert'] } }],
    [N, 'Gute Besserung an alle Verletzten. Egal, auf welcher Seite sie standen.', { if: { event: ['kurveEskaliert'] } }],
    [E, 'Ich bin seit dreißig Jahren dabei. So einen Abend gab es noch nie. ❤️', { if: { event: ['gaensehaut'] } }],
    [E, 'Als er aufs Eis kam, hat mein Vater geweint. Ich auch. Danke, {verein}.', { if: { event: ['gaensehaut'] } }],
    [P, 'Licht aus, und trotzdem ist keiner gegangen. Das ist {stadt}.', { if: { event: ['gaensehaut'] } }],
    [A, 'Wer auch immer die Chats rausgegeben hat: Such dir einen neuen Verein.', { if: { event: ['verrat'] } }],
    [C, 'Interne Chats in der Zeitung. Wie soll da noch einer dem anderen vertrauen?', { if: { event: ['verrat'] } }],
    [N, 'Ich hab es gelesen und mich danach geschämt. Das geht uns eigentlich nichts an.', { if: { event: ['verrat'] } }],
    [P, 'Irgendwas ist da in der Kabine passiert. Die schauen sich anders an als vorher.', { if: { event: ['schwur'] } }],
    [E, 'Zwei Stunden Kabine, Türen zu, keiner sagt was. Und dann dieser Blick. Ich hab ein gutes Gefühl!', { if: { event: ['schwur'] } }],
    [P, 'Kein Verletzter, kein Kranker. Klopft bitte alle einmal auf Holz.', { if: { event: ['alleMann'] } }],
  ]),
  ...group('ultra-schwer', 'ultra', 'event', [
    [A, 'Wer das Wappen trägt, trägt es auch nachts um drei. Wir erwarten eine Entschuldigung.', { if: { event: ['alkoholexzess'] } }],
    [A, 'Wenn die da oben nur noch mit sich beschäftigt sind, sollen sie Platz machen.', { if: { event: ['vorstandHandgemenge'] } }],
    [P, 'Einigkeit im Vorstand. Gut so. Jetzt bitte auch mal mit uns reden.', { if: { event: ['schulterschluss'] } }],
    [A, 'Was am Eingang passiert ist, war nicht unsere Entscheidung. Wir fordern Aufklärung.', { if: { event: ['kurveEskaliert'] } }],
    [C, 'Unsere Verletzten sind keine Randnotiz. Der Verein weiß, wo er uns findet.', { if: { event: ['kurveEskaliert'] } }],
    [E, 'Als das Licht ausging und trotzdem alle weitergesungen haben. Dafür machen wir das.', { if: { event: ['gaensehaut'] } }],
    [C, 'Kabine bleibt Kabine. Wer das nicht versteht, hat bei uns nichts verloren.', { if: { event: ['verrat'] } }],
    [P, 'Eine Mannschaft, die zusammensteht, bekommt von uns alles. Immer.', { if: { event: ['schwur'] } }],
    [P, 'Ihr seid alle da. Wir auch. Mehr braucht es nicht.', { if: { event: ['alleMann'] } }],
  ]),
  ...group('player-schwer', 'player', 'event', [
    [N, 'Danke für die vielen Genesungswünsche. Wir kommen wieder. Nur gerade nicht heute 🤒', { subject: 'any', if: { event: ['schwereGrippe'] } }],
    [P, 'Kopf frei, Beine frei. Bereit.', { subject: 'any', if: { event: ['alleMann'] } }],
    [E, 'So einen Abend vergisst man nie. Ihr wart unglaublich.', { subject: 'any', if: { event: ['gaensehaut'] } }],
    [N, 'Mehr als das, was intern gesagt wurde, werdet ihr von mir nicht hören.', { subject: 'any', if: { event: ['verrat'] } }],
    [P, 'Einer für alle. Mehr gibt es dazu nicht zu sagen.', { subject: 'any', if: { event: ['schwur'] } }],
  ]),
  ...group('club-schwer', 'club', 'event', [
    [N, 'Aufgrund mehrerer Krankheitsfälle bleibt das nächste Training nicht öffentlich. Wir bitten um Verständnis.', { if: { event: ['schwereGrippe'] } }],
    [N, 'Uns sind die Bilder aus der Nacht bekannt. Wir haben mit dem Spieler gesprochen.', { if: { event: ['alkoholexzess'] } }],
    [P, 'Danke an alle Mitglieder für einen Abend, der uns lange in Erinnerung bleibt.', { if: { event: ['rueckhalt'] } }],
    [N, 'Zu Vorgängen in internen Sitzungen äußern wir uns nicht.', { if: { event: ['vorstandHandgemenge'] } }],
    [P, 'Ein Verein, ein Weg. Der Vorstand hat sich ausgesprochen und geht geschlossen voran.', { if: { event: ['schulterschluss'] } }],
    [N, 'Wir bedauern die Ereignisse vor der Halle zutiefst und arbeiten sie mit allen Beteiligten auf.', { if: { event: ['kurveEskaliert'] } }],
    [E, 'Einmal Legende, immer Legende. Danke für diesen Abend, {stadt}! ❤️', { if: { event: ['gaensehaut'] } }],
    [P, 'Der Arzt hat heute nichts zu tun: Alle Spieler sind fit und im Training.', { if: { event: ['alleMann'] } }],
  ]),
  ...group('sponsor-schwer', 'sponsor', 'event', [
    [N, 'Wir haben die Berichte gelesen und suchen das Gespräch mit der Vereinsführung.', { if: { event: ['alkoholexzess', 'vorstandHandgemenge', 'kurveEskaliert'] } }],
    [P, 'Ein Verein, der so zusammensteht, ist ein Partner, auf den man baut.', { if: { event: ['rueckhalt', 'schulterschluss', 'gaensehaut'] } }],
  ]),
];

/** P-12 12c: Handyfotos je Thema (Paket 39) – zuerst das spezifischste Thema */
const P12_IMG: [string[], string[]][] = [
  [['verrat'], ['p12-kabine-tuerspalt', 'p12-spieler-ausgang']],
  [['schwur'], ['p12-teamkreis-eis', 'spieler-teamkreis']],
  [['kurveEskaliert'], ['fans-protest-banner', 'p12-fans-stumm']],
  [['gaensehaut'], ['fans-schal-hoch', 'std-ausverkauft']],
  [['vorstandHandgemenge', 'schulterschluss', 'rueckhalt'], ['p12-vorstand-loge']],
  [['alleMann'], ['p12-team-ausflug']],
  [['suspendierung'], ['p12-spieler-tribuene', 'p12-spieler-ausgang']],
  [['neuerBesen'], ['p12-trainer-neu', 'p12-trainerbank-leer']],
  [['kapitaenWechsel'], ['p12-kapitaen']],
  [['lageMaezenMitreden', 'lageMaezenSpendiert'], ['p12-maezen-tribuene']],
  [['lageVorstandDruck', 'lageSponsor'], ['p12-vorstand-loge']],
  [['lageHashtagRaus', 'lageGeruechte'], ['p12-trainer-allein', 'p12-fans-ruecken']],
  [['familienausflug'], ['p12-familien-halle']],
  [PK, ['p12-pk-hinten', 'p12-reporter-bande']],
  [WEG, ['p12-spieler-ausgang']],
  [ZOFF, ['p12-kabine-tuerspalt', 'p12-trainer-allein']],
  [ZUSAMMEN, ['p12-team-ausflug', 'p12-teamkreis-eis', 'p12-kabine-party']],
  [AUFWIND, ['p12-fans-glaube', 'p12-fans-bus-empfang', 'p12-spieler-selfie']],
  [KRISE, ['p12-fans-daumen', 'p12-fans-stumm', 'p12-fans-ruecken', 'p12-fans-bus-warten']],
];
const P12_POSTS_IMG: PostDef[] = [...P12_POSTS, ...SCHWER_POSTS].map((d) => d.image ? d : { ...d, image: P12_IMG.find(([ev]) => (d.if?.event ?? []).some((e) => ev.includes(e)))?.[1] ?? [] });

export const POSTS: PostDef[] = [
  ...FAN_RESULT, ...FAN_PREVIEW, ...FAN_DAILY, ...FAN_TABLE, ...FAN_TRANSFER, ...FAN_INJURY, ...FAN_EVENT,
  ...ULTRA, ...PLAYER, ...SPONSOR, ...OPP_FAN, ...OPP_CLUB, ...MORE,
  ...STADIUM_FAN, ...STADIUM_ULTRA, ...STADIUM_PLAYER, ...STADIUM_SPONSOR, ...STADIUM_OPP, ...OWN_CLUB,
  ...TERMIN_FAN, ...TERMIN_ULTRA, ...TERMIN_PLAYER, ...TERMIN_SPONSOR, ...TERMIN_CLUB, ...BAU_POSTS, ...LEAD_POSTS, ...P12_POSTS_IMG,
];

/** Standard-Bild-Pools (Dateien unter images/feed/, Paket 19), wenn ein Post keinen eigenen Pool hat */
export const IMAGE_POOLS: { from?: FeedSender[]; on?: FeedOccasion[]; good?: boolean; pool: string[] }[] = [
  // Halle (S-02a): Bilder stehen je Thema am Post (Paket 31)
  { on: ['stadium'], pool: [] },
  // Eigener Verein (S-02b, Medienteam, Paket 34): Siege, sonst Einlaufen/Kabine; Alltags-Posts haben eigene Bilder
  { from: ['club'], on: ['result'], good: true, pool: ['verein-sieg', 'verein-einlaufen'] },
  { from: ['club'], pool: ['verein-einlaufen', 'verein-kabine'] },
  { from: ['fan', 'ultra'], on: ['result'], good: true, pool: ['fans-jubel', 'fans-selfie-sieg', 'fans-anstossen', 'fans-schal-hoch', 'fans-heimweg-sieg'] },
  { from: ['fan', 'ultra'], on: ['result'], good: false, pool: ['fans-frust', 'fans-leere-raenge', 'fans-regen-parkplatz', 'fans-protest-banner'] },
  { from: ['fan', 'ultra'], on: ['preview'], pool: ['vorfreude-halle-abend', 'vorfreude-trikot-anziehen', 'vorfreude-tickets', 'vorfreude-kneipe', 'fans-auswaertsfahrt'] },
  { from: ['player'], on: ['result'], good: true, pool: ['spieler-sieg-kabine', 'spieler-teamkreis'] },
  { from: ['player'], on: ['result', 'preview'], pool: ['spieler-kabine', 'spieler-bus-nacht', 'spieler-schlaeger'] },
  { from: ['player'], on: ['injury'], pool: ['spieler-reha', 'anlass-kruecken'] },
  { from: ['player'], on: ['transfer'], pool: ['anlass-unterschrift', 'anlass-trikot-rueckseite'] },
  { from: ['player'], pool: ['spieler-kraftraum', 'spieler-schlittschuhe', 'spieler-eisbad', 'spieler-autogramm', 'spieler-schlaeger'] },
  { from: ['sponsor'], pool: ['sponsor-lounge', 'sponsor-handschlag', 'sponsor-bierglas', 'sponsor-werbedreh'] },
  { from: ['oppFan', 'oppClub'], pool: ['gegner-kurve', 'gegner-jubel'] },
  { on: ['transfer'], pool: ['anlass-unterschrift', 'anlass-trikot-rueckseite'] },
  { on: ['injury'], pool: ['anlass-kruecken'] },
  { pool: ['alltag-eismaschine', 'alltag-leere-halle', 'alltag-bratwurst', 'alltag-pucks', 'alltag-schnee-halle', 'alltag-fanshop'] },
];
