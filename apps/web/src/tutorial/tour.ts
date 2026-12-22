/**
 * Geführte Tour und Hilfeseite (V1.1 Phase 1) – Inhalte als Daten.
 * Ein Schritt = ein Hinweis in der Oberfläche: `tab` öffnet den Reiter, `target` zeigt auf ein Element mit
 * `data-tour="…"` (fehlt es, steht der Hinweis in der Mitte). Ändert sich die Oberfläche, nur hier anpassen.
 * Bild des Begleiters: `tutorial/begleiter` (images.ts).
 */
import type { Tab } from '../App.tsx';

export interface TourStep {
  id: string;
  /** Reiter, der für diesen Schritt geöffnet wird */
  tab?: Tab;
  /** Ziel in der Oberfläche (`data-tour`); ohne Ziel: Hinweis in der Mitte */
  target?: string;
  title: string;
  text: string;
}

/** Erste Woche als Manager: einmal durch alle Reiter */
export const TOUR: TourStep[] = [
  {
    id: 'welcome',
    title: 'Willkommen an der Bande!',
    text: 'Ich bin dein Co-Trainer und zeige dir in ein paar Schritten, wie der Laden läuft. Du kannst die Tour jederzeit beenden und später über „?“ oben rechts wieder starten.',
  },
  {
    id: 'header',
    target: 'header',
    title: 'Die Anzeigetafel',
    text: 'Oben siehst du immer das Wichtigste: Tabellenplatz, Kontostand, das Vertrauen des Vorstands und das nächste Spiel. Mit „Weiter ▸“ kommst du von überall direkt zur aktuellen Woche.',
  },
  {
    id: 'club',
    tab: 'overview',
    target: 'tab-overview',
    title: 'Verein',
    text: 'Hier stehen die Saisonziele des Vorstands, Finanzen, Zuschauer, Ausbau, Sponsoren und deine Geschäftsstelle. Mach unter „Finanzen“ deine Saisonkalkulation – wer am Saisonende im Minus steht, bekommt den Etat gekürzt, tief im Minus droht der Zwangsabstieg. Unter „Sponsoren“ siehst du, wie Sponsoren deinen Verein sehen, unter „Zuschauer“, wie treu deine Fans sind.',
  },
  {
    id: 'roster',
    tab: 'roster',
    target: 'tab-roster',
    title: 'Kader',
    text: 'Deine Spieler mit Stärken, Form und Verträgen. Ein Klick auf einen Namen öffnet das Spielerprofil. Über die Leiste darüber erreichst du Kabine, Kaderplaner, Transfermarkt und Scouting.',
  },
  {
    id: 'youth',
    tab: 'youth',
    target: 'tab-youth',
    title: 'Nachwuchs',
    text: 'Deine eigene Akademie: U17 und U20 mit echten Spielern, dazu die Basis-Teams. Mit Eisflächen, Internat, Trainern und Scouts baust du über Jahre einen Talentstrom auf – im Sommer entscheidest du, wer übernommen wird.',
  },
  {
    id: 'lineup',
    tab: 'lineup',
    target: 'tab-lineup',
    title: 'Aufstellung: Reihen',
    text: 'Vier Sturmreihen, drei Verteidigerpaare, zwei Torhüter. Links steht die ganze Mannschaft – ziehe Spieler von dort auf eine Position. Wer auf einer fremden Position spielt, verliert an Stärke. Achte auf die Ausländerlizenzen – zu viele Importspieler im Aufgebot sperren den Spieltag.',
  },
  {
    id: 'tactics',
    tab: 'tactics',
    target: 'lineup-switch',
    title: 'Aufstellung: Taktik und Coaching-Regeln',
    text: 'Ins laufende Spiel greifst du nicht ein. Stattdessen legst du vorher fest, wie gespielt wird: System bei 5-gegen-5, Special Teams, Matchups und Regeln wie „Bei Rückstand im letzten Drittel offensiver“.',
  },
  {
    id: 'training',
    tab: 'training',
    target: 'tab-training',
    title: 'Training',
    text: 'Der Wochenplan bestimmt Entwicklung und Frische. Viel Belastung bringt Fortschritt, aber auch müde Beine und Verletzungsrisiko. Wenn du keine Lust auf Planung hast, übernimmt der Co-Trainer.',
  },
  {
    id: 'staff',
    tab: 'staff',
    target: 'tab-staff',
    title: 'Staff',
    text: 'Trainerteam, Scouts und medizinische Abteilung. Gute Leute kosten Geld, verbessern aber Training, Spielerbewertung und die Heilung von Verletzungen.',
  },
  {
    id: 'week',
    tab: 'match',
    target: 'tab-match',
    title: 'Die Woche',
    text: 'Hier läuft die Zeit – Tag für Tag. Plane die Woche (Termine per Klick auf einen Tag) und klicke „Weiter bis zum nächsten Ereignis“: Die Tage laufen durch, bis dein Spiel ansteht oder eine Entscheidung wartet. Taucht eine Entscheidung auf (Termin, Zwischenfall), triffst du sie – oder du lässt den Co-Trainer entscheiden; spätestens am nächsten Spieltag tut er es von selbst.',
  },
  {
    id: 'play',
    tab: 'match',
    target: 'week-actions',
    title: 'Live oder Sofort',
    text: '„Live“ zeigt dir das Spiel mit Vorbericht, Eisfläche und Kommentar, danach die Three Stars. „Sofort“ rechnet das Ergebnis direkt aus. Über „Schnell weiter“ überspringst du mehrere Spieltage am Stück.',
  },
  {
    id: 'league',
    tab: 'league',
    target: 'tab-league',
    title: 'Statistiken',
    text: 'Tabellen, Spielplan, Playoffs und Ranglisten aller Ligen. Die Besten steigen auf, die Schwächsten müssen in die Playdowns – und wer aus der untersten Profiliga absteigt, ist seinen Job los.',
  },
  {
    id: 'pages',
    target: 'page-banner',
    title: 'Jede Seite erklärt sich',
    text: 'Oben rechts im Seitenkopf findest du auf jeder Seite ein „?“. Ein Klick, und ich zeige dir genau diese Seite: was du dort siehst und was du tun kannst.',
  },
  {
    id: 'summer',
    title: 'Die Sommerpause',
    text: 'Nach der Saison geht es weiter: Vorstandssitzung, Gespräche mit Spielern, Talenteabend, Trainingslager und Testspiele. Du wirst Schritt für Schritt durch die Phasen geführt.',
  },
  {
    id: 'help',
    target: 'help',
    title: 'Hilfe und Feedback',
    text: 'Über „?“ oben in der Kopfzeile findest du das Handbuch mit allen Seiten zum Nachlesen und kannst diese Tour neu starten. Ist dir etwas aufgefallen, schick uns dort über „Feedback senden“ eine Datei mit Spielstand und Beschreibung. Viel Erfolg!',
  },
];

export interface HelpSection { title: string; items: { q: string; a: string }[] }

/** Hilfeseite zum Nachlesen: die Tour-Texte plus häufige Fragen */
export const HELP: HelpSection[] = [
  {
    title: 'Die Reiter',
    items: TOUR.filter((s) => s.tab && s.id !== 'play').map((s) => ({ q: s.title, a: s.text })),
  },
  {
    title: 'Spieltag',
    items: [
      { q: 'Live oder Sofort?', a: TOUR.find((s) => s.id === 'play')!.text },
      { q: 'Was ist der Vorbericht?', a: 'Vor dem Anpfiff eines Live-Spiels: Tabellenplätze, Form der letzten fünf Spiele, Kaderstärke, Schlüsselduell, Ausfälle und die bisherigen Duelle der Saison. Das Spiel beginnt erst mit „Anpfiff“.' },
      { q: 'Wie entstehen die Three Stars?', a: 'Die drei besten Spieler des Spiels nach Toren, Vorlagen, Siegtor, Plus/Minus, Schüssen, Blocks und Checks; Torhüter nach Paraden, Fangquote und Shutout. Sie stehen nach dem Live-Spiel und nach „Sofort“ in der Woche.' },
      { q: 'Kann ich während des Spiels eingreifen?', a: 'Nein – die Spiele werden vorab komplett berechnet (später auch im Mehrspieler-Modus). Deine Coaching-Regeln unter „Taktik“ greifen automatisch.' },
      { q: 'Was passiert, wenn ich mitten im Live-Spiel den Browser schließe?', a: 'Das Ergebnis steht beim Anpfiff schon fest und wird gesichert. Beim nächsten Start kannst du weiterschauen oder das Ergebnis direkt übernehmen.' },
    ],
  },
  {
    title: 'Geld, Sponsoren und Fans',
    items: [
      { q: 'Woher kommt mein Etat?', a: 'Aus den Einnahmen, mit denen der Vorstand sicher rechnen kann: Sponsorenverträge, Zuschauer der Hauptrunde, Catering und Fanshop, Medien – Playoffs nur, wenn dein Saisonziel weit oben liegt, und dann nur eine Runde. Mehr Etat gibt es also nur über mehr Einnahmen. Was darüber hinaus reinkommt, landet zuerst im Polster.' },
      { q: 'Was ist das Polster des Vorstands?', a: 'So viel Geld will der Vorstand zum Saisonende auf dem Konto sehen, damit auch eine schlechte Saison den Verein nicht umwirft. Ein vorsichtiger Vorstand will mehr, ein mutiger weniger. Liegt das Konto darunter, plant er etwas knapper, bis das Polster wieder steht. Liegt es deutlich darüber, gibt er nach und nach Geld frei – für Ausbau und Verstärkungen auf Zeit.' },
      { q: 'Was sind Final- und Meisterprämien?', a: 'Im Vertragsangebot kannst du Spielern eine Prämie fürs Finale oder für die Meisterschaft versprechen. Gezahlt wird nur, wenn es klappt. Spieler rechnen damit aber nur so weit, wie sie an euren Erfolg glauben – ein Titelkandidat bekommt dafür mehr Entgegenkommen beim Gehalt als ein Außenseiter.' },
      { q: 'Warum kenne ich die Gehaltsvorstellung nur ungefähr?', a: 'Was ein fremder Spieler wirklich verlangt, weiß vorher niemand genau. Deine Scouts und dein Sportdirektor machen die Spanne enger. Bei eigenen Spielern weißt du es genau.' },
      { q: 'Was bedeutet „Ansehen bei Sponsoren“?', a: 'Unter Verein › Sponsoren: wie interessant dein Verein für Partner ist – von „Sehr hoch – die Sponsoren stehen Schlange“ bis „Sehr niedrig – ihr müsst Klinken putzen gehen“. Es hängt an Standort (Stadtgröße), Vereinstyp (Tradition zählt), Fanbasis und Treue der Fans, Erfolg der letzten drei Saisons und deiner Sponsorenarbeit. Danach richten sich alle Angebote.' },
      { q: 'Was bringt ein Sponsorenmanager?', a: 'Eine eigene Stelle im Staff (Staff-Markt). Je besser er vernetzt ist (Wert „Vermarktung“), desto höher dein Ansehen bei Sponsoren und desto mehr Spielraum hast du in Verhandlungen; sehr gute bringen im Sommer zusätzliche Angebote. Ohne ihn bremst die Sponsorenarbeit dein Ansehen. Er kostet ein Gehalt – rechne nach.' },
      { q: 'Warum sind manche Sponsoren treuer?', a: 'Treue wächst über die Jahre aus der Zufriedenheit – Mittelständler bauen sie schnell auf, Konzerne kaum. Treue Partner zahlen bei der Verlängerung mehr, verzeihen Durststrecken eher und bleiben sogar nach einem Abstieg. Halte Pflichttermine ein, dann wächst sie.' },
      { q: 'Was ist der Unterschied zwischen Fanstimmung und Treue?', a: 'Die Stimmung schwankt kurzfristig mit Ergebnissen (gegen die Erwartung), dem Tabellenplatz gegen das Saisonziel, Preisen und Ereignissen. Die Treue (drei Gruppen: treue Fans, Gelegenheit & Familien, Business) ändert sich nur einmal je Saison: Eigengewächse, gute Stimmung über die Saison, Erlebnis in der Halle und Erfolg lassen sie wachsen, ein Abstieg kostet viel. Treue Fans kaufen mehr Dauerkarten, sind weniger preisempfindlich und kommen auch in schwachen Phasen.' },
      { q: 'Wer hilft in der Not?', a: 'Das hängt am Vereinstyp (Verein › Finanzen): Den Mäzen kannst du einmal je Saison um Geld bitten – das kostet seine Laune, unter 20 steigt er aus. Ein Konzern-Verein kann einen Zuschuss beantragen (kostet Vorstandsvertrauen). Ein Traditionsverein kann bei Konto im Minus seine Fans zu Spenden aufrufen. Ausbildungsvereine und Aufsteiger haben einen geduldigen Vorstand.' },
      { q: 'Was passiert nach einem Zwangsabstieg mit den Sponsoren?', a: 'Der Ruf leidet: Zwei Saisons lang fallen neue Angebote deutlich schwächer aus.' },
    ],
  },
  {
    title: 'Spielstand',
    items: [
      { q: 'Wo wird gespeichert?', a: 'Automatisch in diesem Browser. Eine Sicherung als Datei gibt es im Hauptmenü unter „Spiel laden“ – damit kannst du auch auf einem anderen Gerät weiterspielen.' },
      { q: 'Was passiert bei Schulden?', a: 'Konto im Minus: Zinsen. Unter der Kreditlinie: Transfersperre. Saisonende im Minus: Die Schulden werden über etwa drei Saisons abgestottert, der Etat der nächsten Saisons sinkt entsprechend – solange du auf diesem Weg bleibst, ist der Vorstand geduldig. In der Krise sind Gehaltsverzicht und Notprogramm möglich, in der echten Notlage Vertragsauflösungen gegen Abfindung. Schaffst du nicht einmal die Rate (Saisonbilanz im Mai): Sanierungsfall – die Gehälter der neuen Saison müssen deutlich sinken. Gelingt das nicht: Zwangsabstieg, in der untersten Profiliga Insolvenz. Details unter Verein › Finanzen.' },
      { q: 'Wie funktioniert die Saisonkalkulation?', a: 'Unter Verein › Finanzen wählst du Annahmen (Zuschauer, Playoffs, Prämien, Transferreserve). Das Spiel rechnet daraus Einnahmen und Ausgaben je Position. Festgeschrieben siehst du die ganze Saison Plan, Ist und Hochrechnung nebeneinander.' },
      { q: 'Ich habe einen Fehler gefunden.', a: 'Über „?“ › „Feedback senden“ beschreibst du kurz, was passiert ist. Es entsteht eine Datei mit Beschreibung und Spielstand, die du an den Entwickler schickst.' },
    ],
  },
];
