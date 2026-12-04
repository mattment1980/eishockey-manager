/**
 * Seiten-Touren (T-12): je Unterseite eine kurze Erklärung, gestartet über „?“ im Seitenkopf.
 * Dieselben Texte stehen im Handbuch (HelpSheet). Ziele über `data-tour` (fehlt eins, steht der Hinweis in der Mitte);
 * `page-banner` ist der Seitenkopf jeder Seite. Test: tests/tutorial.test.ts prüft, dass jedes Ziel im Code steht.
 * Ton: locker, Du-Form, keine Zahlen aus der Spielberechnung (Entscheidung Matthias 01.12.2026).
 */
import type { Tab } from '../App.tsx';

export interface GuideStep {
  /** Ziel in der Oberfläche (`data-tour`); ohne Ziel: Hinweis in der Mitte */
  target?: string;
  title: string;
  text: string;
}

export interface PageGuide {
  /** Kennung `reiter.unterseite` bzw. `reiter` */
  id: string;
  tab: Tab;
  /** Unterseite des Reiters (wie in useSubPage) */
  sub?: string;
  /** Name im Handbuch */
  title: string;
  /** Gliederung im Handbuch */
  group: string;
  /** Phase der Sommerpause (Seite nur dann zu sehen); sonst nur während der Saison bzw. immer */
  offseason?: boolean;
  steps: GuideStep[];
}

export const PAGE_GUIDES: PageGuide[] = [
  // ——— Verein ———
  {
    id: 'overview.club', tab: 'overview', sub: 'club', group: 'Verein', title: 'Vereinsübersicht',
    steps: [
      { target: 'page-banner', title: 'Dein Verein', text: 'Die Startseite deines Vereins: wie es sportlich und wirtschaftlich steht und wie die Stimmung ist. Über die Leiste darunter geht es zu Finanzen, Stadion, Sponsoren und Standort.' },
      { target: 'ov-hero', title: 'Auf einen Blick', text: 'Wappen, Vereinstyp und Halle. Der Vereinstyp – Traditionsverein, Mäzen, Konzern, Ausbildungsverein – bestimmt, wer dir in der Not hilft und wie geduldig der Vorstand ist.' },
      { target: 'ov-mood', title: 'Stimmungsbarometer', text: 'Vorstand, Fans und Sponsoren. Das Vertrauen des Vorstands ist dein Job-Barometer: Fällt es zu tief, wirst du entlassen. Fans und Sponsoren wirken auf Zuschauer und Einnahmen.' },
      { target: 'ov-groups', title: 'Sportlich, Wirtschaft, Kader', text: 'Die wichtigsten Zahlen nebeneinander: Tabelle, Kaderstärke und Saisonziel, Etat und Kontostand, Alter und Verletzte. Am Saisonziel misst dich der Vorstand.' },
      { target: 'ov-row', title: 'Schlüsselspieler und letzte Spiele', text: 'Deine stärksten Spieler und die jüngsten Ergebnisse. Ein Klick auf einen Spieler öffnet sein Profil.' },
    ],
  },
  {
    id: 'overview.finances', tab: 'overview', sub: 'finances', group: 'Verein', title: 'Finanzen',
    steps: [
      { target: 'page-banner', title: 'Finanzen', text: 'Hier behältst du das Geld im Blick: was reinkommt, was rausgeht und wo dein Konto am Saisonende landet. Der Vorstand misst dich daran.' },
      { target: 'fin-kpis', title: 'Die vier Kennzahlen', text: 'Kontostand heute, die Hochrechnung bis Saisonende, das Ergebnis bisher und dein Etat. Wichtig ist vor allem die Hochrechnung: Steht da ein Minus, solltest du gegensteuern.' },
      { target: 'season-calc', title: 'Saisonkalkulation', text: 'Am Saisonanfang legst du fest, womit du rechnest – Zuschauer, Playoffs, Prämien, Reserve. Das Spiel rechnet daraus jede Position durch. Einmal festgeschrieben, siehst du die ganze Saison Plan, Ist und Hochrechnung nebeneinander.' },
      { target: 'fin-liquidity', title: 'Liquidität', text: 'Der Verlauf deines Kontos über die Saison, gestrichelt die Prognose. So siehst du früh, ob es in einem Monat eng wird – etwa im Sommer, wenn keine Heimspiele Geld bringen.' },
      { target: 'fin-payroll', title: 'Gehaltsetat', text: 'Gehälter, Nebenleistungen und Staff gegen deinen Gehaltsrahmen. Überziehst du ihn, verliert der Vorstand jeden Monat Vertrauen – und wer aufsteigen will, darf ihn höchstens um 5 % überziehen und muss die Saison im Plus beenden (Aufstiegslizenz).' },
      { target: 'fin-ledger', title: 'Einnahmen und Ausgaben', text: 'Jede Position einzeln: Tickets, Sponsoren, Medien, Gehälter, Reisen und so weiter. Gut, um herauszufinden, wo das Geld wirklich hingeht.' },
      { title: 'Wenn es eng wird', text: 'Rutscht das Konto ins Minus, kosten Zinsen und Vertrauen. Unter der Kreditlinie gibt es eine Transfersperre, und ein Minus zum Saisonende kürzt den nächsten Etat. Tief im Minus wird es ein Sanierungsfall. Also: lieber früh sparen als spät retten.' },
    ],
  },
  // ——— Verein (weitere) ———
  {
    id: 'overview.stadium', tab: 'overview', sub: 'stadium', group: 'Verein', title: 'Stadion',
    steps: [
      { target: 'page-banner', title: 'Stadion', text: 'Alles rund um deine Heimspiele: Preise, Catering, Aktionen am Spieltag und wie voll die Halle ist.' },
      { target: 'st-kpis', title: 'Kennzahlen', text: 'Zuschauerschnitt, ausverkaufte Spiele, mittlerer Ticketpreis, Stimmung und wie sehr dich deine Fans tragen. Eine volle Halle mit guter Stimmung hilft auch auf dem Eis.' },
      { target: 'st-next', title: 'Nächstes Heimspiel', text: 'Wie viele Zuschauer erwartet werden. Gegner, Tabellenplatz, Derby, Wochentag und Stimmung spielen mit – die genaue Zahl gibt es erst am Spieltag.' },
      { target: 'st-prices', title: 'Eintrittspreise', text: 'Deine Ticketpreise, dazu Aufschläge für Playoffs und Topspiele. Zu teuer kostet Zuschauer und Stimmung, zu billig verschenkt Geld. Ein maßvoller Aufschlag in den Playoffs wird gern bezahlt.' },
      { target: 'st-catering', title: 'Catering', text: 'Selbst betreiben bringt mehr bei voller Halle, verpachten ist sicherer. Je nach Zuschauerzahl lohnt sich das eine oder das andere. Den Fanshop findest du unter Standort.' },
      { target: 'st-security', title: 'Sicherheitsdienst', text: 'Wenig Ordner sparen Geld, aber Pyro und Rangeleien werden häufiger – das kostet Strafen, verärgert Sponsoren und kann zu einer Teilsperre oder einem Geisterspiel führen. Viel Security lockt Familien.' },
      { target: 'st-actions', title: 'Spieltagsaktionen', text: 'Familientag, Business-Spieltag, Fan-Tag mit Choreo, Retro-Spiel und mehr: Sie locken Zuschauer, heben die Stimmung oder erfüllen Pflichttermine deiner Sponsoren.' },
      { target: 'st-games', title: 'Heimspiele der Saison', text: 'Alle Heimspiele mit Zuschauern und Einnahmen – gut, um zu sehen, welche Preise und Aktionen funktioniert haben.' },
    ],
  },
  {
    id: 'overview.venue', tab: 'overview', sub: 'venue', group: 'Verein', title: 'Halle & Ausbau',
    steps: [
      { target: 'page-banner', title: 'Halle & Ausbau', text: 'Deine Halle von oben: Blöcke, Logen, VIP-Bereich und Räume. Hier baust du aus – Block für Block, auch während der Saison.' },
      { target: 'vn-kpis', title: 'Kennzahlen', text: 'Wem die Halle gehört, wie viele Plätze nutzbar sind, wie bequem sie ist und was sie laufend kostet: Unterhalt der Anlagen und Kreditraten für Bauten.' },
      { target: 'vn-map', title: 'Draufsicht', text: 'Orange sind Stehplätze, blau Sitzplätze, gold die Logen. Ein Plus zeigt einen freien Platz für einen neuen Block; der Oberrang geht nur über einem Unterrang. Schraffiert heißt Baustelle – dort sind Plätze gesperrt.' },
      { target: 'vn-detail', title: 'Ausbauen', text: 'Klick auf einen Block oder eine Ecke zeigt, was sich bauen lässt: neuer Block, Umbau Steh/Sitz, Logen, Komfort, Räume. Bezahlen kannst du aus Eigenmitteln oder per Kredit – große Bauten dauern länger.' },
      { title: 'Besitz und Neubau', text: 'In der städtischen Halle trägt die Stadt einen Teil jedes Ausbaus, in der Arena eines Betreibers baust du nur die Mannschaftsräume. Mit eigener Halle zahlst du keine Miete, aber Unterhalt – und kannst sie an Konzerte und Messen vermieten. Übernahme und Neubau findest du unter „Besitz und Neubau“.' },
    ],
  },
  {
    id: 'overview.sponsors', tab: 'overview', sub: 'sponsors', group: 'Verein', title: 'Sponsoren',
    steps: [
      { target: 'page-banner', title: 'Sponsoren', text: 'Deine Partner, ihre Flächen und neue Angebote. Sponsoring ist eine der größten Einnahmen – hier lohnt sich Sorgfalt.' },
      { target: 'sp-kpis', title: 'Kennzahlen', text: 'Was fest reinkommt, welche Boni möglich sind, wie viele Pflichttermine anstehen und wie zufrieden die Sponsoren sind.' },
      { target: 'market-value', title: 'Ansehen bei Sponsoren', text: 'Wie interessant dein Verein für Partner ist. Es hängt an Stadt, Vereinstyp, Fans, Erfolg und deiner Sponsorenarbeit – und danach richten sich alle Angebote.' },
      { target: 'sp-partners', title: 'Eure Partner im Blick', text: 'Welche Flächen belegt sind – Hauptsponsor, Ärmel, Helm, Bande, Eisfläche, Hallenname und mehr – und welche noch frei sind.' },
      { target: 'sp-manager', title: 'Geschäftsführer', text: 'Ein guter Geschäftsführer holt mehr aus Verhandlungen heraus. Ohne ihn verhandelst du selbst. Kandidaten findest du im Staff-Markt.' },
      { target: 'sp-slot', title: 'Flächen und Angebote', text: 'Je Fläche siehst du den laufenden Vertrag und neue Angebote. Achte nicht nur auf die Summe: Boni, Laufzeit und Pflichttermine gehören dazu. Halte Termine ein, dann bleiben die Partner treu.' },
    ],
  },
  {
    id: 'overview.location', tab: 'overview', sub: 'location', group: 'Verein', title: 'Standort',
    steps: [
      { target: 'page-banner', title: 'Standort', text: 'Deine Stadt, deine Fans und deine Geschäftsstelle. Hier entscheidest du, wie viel Geld in Vertrieb, Marketing, Fanbetreuung, Verwaltung, Reisen und Ausrüstung fließt.' },
      { target: 'loc-kpis', title: 'Stadt und Fanbasis', text: 'Die Größe der Stadt, deine Fanbasis und wie treu die Fans im Schnitt sind. Größere Städte locken mehr Sponsoren.' },
      { target: 'loc-parts', title: 'Drei Bereiche', text: 'Geschäftsstelle (Abteilungen, Medienteam, Fanshops), Reisen & Ausrüstung der Mannschaft und dein Ansehen bei Sponsoren und Fans. Jede Ausgabe hängt an einer Entscheidung – sparen geht, hat aber Folgen.' },
      { target: 'loc-office', title: 'Geschäftsstelle', text: 'Vier Abteilungen in drei Stufen: Vertrieb bringt Dauer- und Firmenkarten, Marketing Treue und Fanbasis, Fanbetreuung gute Stimmung und weniger Ärger, Verwaltung verhindert teure Pannen. Ein guter Geschäftsführer holt aus allen mehr heraus.' },
      { target: 'loc-media', title: 'Medienteam und Fanshop', text: 'Ein eigenes Medienteam bringt Einnahmen, Ansehen und Beiträge im Feed. Den Fanshop gibt es in der Halle, in der Innenstadt und online – ein großer Laden lohnt sich nur mit vielen Fans.' },
      { target: 'fan-segments', title: 'Fangruppen', text: 'Treue Fans, Gelegenheitsbesucher und Familien, Business-Kunden: Jede Gruppe reagiert anders auf Preise und Erfolg. Die Treue wächst einmal pro Saison – mit Eigengewächsen, guter Stimmung, einem schönen Hallenerlebnis und Erfolg. Ein Abstieg kostet viel.' },
    ],
  },
  // ——— Kader ———
  {
    id: 'roster.roster', tab: 'roster', sub: 'roster', group: 'Kader', title: 'Kader',
    steps: [
      { target: 'page-banner', title: 'Dein Kader', text: 'Alle Spieler mit Vertrag bei dir, aufgeteilt nach Sturm, Verteidigung und Tor. Oben über die Leiste kommst du zu Kabine, Planer, Markt, Scouting und Nachwuchs.' },
      { target: 'roster-views', title: 'Ansichten', text: 'Übersicht, Leistung in dieser Saison, Stärken, Entwicklung und Vertrag – je nachdem, was du gerade wissen willst. Die Liste bleibt dieselbe, nur die Spalten wechseln.' },
      { target: 'roster-sort', title: 'Sortieren', text: 'Nach Stärke, aktueller Stärke (mit Form und Fitness), Punkten, Alter, Gehalt und mehr. Praktisch, um schnell die Wackelkandidaten oder die teuersten Verträge zu finden.' },
      { target: 'roster-list', title: 'Spielerprofil', text: 'Klick auf einen Namen öffnet das Profil: Werte, Entwicklung, Vertrag, Verletzungen. Dort startest du zum Beispiel eine Positionsumschulung. Vertragsverlängerungen planst du im Reiter „Planer“.' },
    ],
  },
  {
    id: 'roster.market', tab: 'roster', sub: 'market', group: 'Kader', title: 'Transfermarkt',
    steps: [
      { target: 'page-banner', title: 'Transfermarkt', text: 'Hier suchst du Verstärkung. Bis 1. November gehen nur Vereinslose, danach beginnt die Verhandlungsphase für die nächste Saison mit allen, deren Vertrag ausläuft.' },
      { target: 'market-tree', title: 'Wo suchen?', text: 'Links wählst du, wo du suchst: alle verhandelbaren Spieler, deine Angebote, deine beobachteten Spieler, einzelne Ligen und Vereine, Vereinslose oder das Ausland.' },
      { target: 'market-filters', title: 'Filter und Sortierung', text: 'Position, Alter, Stärke, Nation und mehr. Stärke und Talent siehst du nur so genau, wie deine Scouts einen Spieler kennen – je mehr Punkte, desto sicherer die Einschätzung.' },
      { target: 'market-list', title: 'Die Liste', text: '„Verhandelbar“ heißt: Du kannst jetzt bieten. Du siehst auch, wie viele andere Vereine schon ein Angebot abgegeben haben und ob deins gerade vorne liegt. Klick auf den Spieler, um ein Angebot zu machen.' },
      { title: 'Was zieht einen Spieler?', text: 'Nicht nur Geld: Rolle und Eiszeit, die Liga, deine Perspektive und wie gut er zu deiner Stadt passt. Junge Spieler gehen ungern eine Liga tiefer. Vereinslose warten nicht ewig – manche wechseln irgendwann ins Ausland.' },
    ],
  },
  // ——— Kader (weitere) ———
  {
    id: 'roster.locker', tab: 'roster', sub: 'locker', group: 'Kader', title: 'Kabine',
    steps: [
      { target: 'page-banner', title: 'Kabine', text: 'Wie es in der Mannschaft aussieht: wer verletzt ist, Klima, Moral, Charaktere und wer mit wem gut kann.' },
      { target: 'lk-injuries', title: 'Lazarett', text: 'Wer verletzt oder angeschlagen ist und wann er zurückkommt. Angeschlagene kannst du spielen lassen – mit Risiko. Fällt ein aufgestellter Spieler aus, fragt die Woche vor dem Spiel nach.' },
      { target: 'lk-climate', title: 'Teamklima', text: 'Die Stimmung im ganzen Team. Ein gutes Klima hält die Moral oben, Grüppchen und Streit ziehen sie runter.' },
      { target: 'lk-hints', title: 'Hinweise', text: 'Worauf du achten solltest: unzufriedene Spieler, Reibung zwischen Charakteren, Wünsche nach mehr Eiszeit.' },
      { target: 'lk-chem', title: 'Reihen-Eingespieltheit', text: 'Reihen, die oft zusammen spielen, werden besser – lass sie also nicht ständig auseinanderreißen. Passen Charaktere nicht zusammen, gibt es Reibung.' },
      { target: 'lk-morale', title: 'Moral', text: 'Moral steigt mit Siegen, Eiszeit und lockerem Training und sinkt bei Niederlagen, harter Belastung und Bankdrücken.' },
      { target: 'lk-chars', title: 'Charaktere', text: 'Leader, Teamplayer, Hitzkopf, Diva, Kabinenclown und mehr: Charakterzüge prägen Kabine und Spiel. Ein guter Kapitän und ein paar Teamplayer halten den Laden zusammen.' },
    ],
  },
  {
    id: 'roster.planner', tab: 'roster', sub: 'planner', group: 'Kader', title: 'Kaderplaner',
    steps: [
      { target: 'page-banner', title: 'Kaderplaner', text: 'Der Blick auf die nächste Saison: Wer bleibt, wer geht, wer kommt, und was das kostet.' },
      { target: 'pl-summary', title: 'Kader nächste Saison', text: 'So viele Spieler hast du für die nächste Saison sicher, wie viele Ausländerlizenzen belegt sind und welche Kosten schon gebunden sind.' },
      { target: 'searches', title: 'Suchaufträge', text: 'Mit einem Sportdirektor (Staff › Markt) gibst du Suchaufträge auf: Position, Herkunft, Höchstalter, Mindeststärke, bis zu zwei Mindestwerte, Höchstgehalt. Er sucht jede Woche, schickt die Scouts los und meldet sich, sobald ein Treffer gut gescoutet ist – auch im Sommer. Im Markt kannst du die aktuelle Filterung als Suchauftrag speichern.' },
      { target: 'pl-expiring', title: 'Vertrag läuft aus', text: 'Hier entscheidest du, wen du verlängern willst. Ab November kann jeder Verein um deine Spieler mit auslaufendem Vertrag werben – rechtzeitig handeln lohnt sich.' },
      { target: 'pl-new', title: 'Neuzugänge und Abgänge', text: 'Wer schon für die nächste Saison unterschrieben hat und wer dich verlässt.' },
      { target: 'pl-contracted', title: 'Unter Vertrag', text: 'Alle mit laufendem Vertrag. Achte auf lange, teure Verträge älterer Spieler – die werden schnell zur Last.' },
    ],
  },
  {
    id: 'roster.scouting', tab: 'roster', sub: 'scouting', group: 'Kader', title: 'Scouting',
    steps: [
      { target: 'page-banner', title: 'Scouting', text: 'Was deine Scouts über Spieler anderer Vereine wissen. Ohne Scouting kaufst du die Katze im Sack.' },
      { target: 'sc-leagues', title: 'Ligen beobachten', text: 'Wähle, welche Ligen deine Scouts im Blick haben. Scouts und ihre Regionen verwaltest du unter Staff.' },
      { target: 'sc-status', title: 'Vereinslos, unter Vertrag, beobachtet', text: 'Filter nach Vertragslage. Spieler auf deiner Beobachtungsliste haben bei den Scouts Vorrang – so lernst du Wunschkandidaten schnell kennen.' },
      { target: 'sc-list', title: 'Wissensstand', text: 'Die Punkte zeigen, wie gut du einen Spieler kennst. Wenig Wissen heißt: Stärke und Talent sind nur grob geschätzt. Erst bei vollem Wissen siehst du die echten Werte.' },
    ],
  },
  // ——— Nachwuchs (S-01) ———
  {
    id: 'youth.overview', tab: 'youth', sub: 'overview', group: 'Nachwuchs', title: 'Nachwuchs: Übersicht',
    steps: [
      { target: 'page-banner', title: 'Deine Akademie', text: 'Hier wächst deine Zukunft heran: U17 und U20 mit echten Spielern, darunter die Basis-Teams. Jugendarbeit ist ein langer Weg – wer dranbleibt, bekommt günstige Eigengewächse, treue Fans und ab und zu ein Ausnahmetalent.' },
      { target: 'yo-kpis', title: 'Die drei Größen', text: 'Zulauf (wie viele kommen), Talent (wie viel Potenzial sie mitbringen) und Entwicklung (wie gut sie wachsen). Dazu der Ruf, der langsam mitwächst und neue Talente anzieht.' },
      { target: 'yo-warn', title: 'Baustellen', text: 'Fehlt ein Trainer, ein Jugendscout oder sind zu wenige Übungsleiter da, steht es hier – mit dem Weg dorthin.' },
      { target: 'yo-teams', title: 'Teams', text: 'Wo U17 und U20 in ihren Nachwuchsligen stehen und wie groß die Basis ist.' },
    ],
  },
  {
    id: 'youth.teams', tab: 'youth', sub: 'teams', group: 'Nachwuchs', title: 'Nachwuchs: Teams und Ligen',
    steps: [
      { target: 'page-banner', title: 'Nachwuchsligen', text: 'U17 und U20 spielen in drei Stufen mit Auf- und Abstieg. Je höher die Liga, desto besser entwickeln sich deine Talente.' },
      { target: 'yo-table', title: 'Tabelle', text: 'Gespielt wird wöchentlich parallel zu den Profis. Meister und Absteiger erfährst du am Saisonende.' },
    ],
  },
  {
    id: 'youth.roster', tab: 'youth', sub: 'roster', group: 'Nachwuchs', title: 'Nachwuchs: Kader U17/U20',
    steps: [
      { target: 'page-banner', title: 'Deine Jugendspieler', text: 'Je Team bis zu 23 Spieler. Die Sterne sind die Einschätzung deines Nachwuchsleiters – mit guten Jugendscouts liegt er seltener daneben.' },
      { target: 'yo-roster', title: 'Hochziehen', text: 'Ab 17 kannst du Spieler für einen Monat zu den Profis holen – bei Personalnot oder damit sie Profiluft schnuppern. Sie zählen nicht für Kader- und Ausländerregeln, höchstens drei gleichzeitig.' },
    ],
  },
  {
    id: 'youth.academy', tab: 'youth', sub: 'academy', group: 'Nachwuchs', title: 'Nachwuchs: Akademie',
    steps: [
      { target: 'page-banner', title: 'Akademie', text: 'Hier stellst du die Hebel ein. Alles kostet laufend Geld und wirkt über Jahre.' },
      { target: 'yo-build', title: 'Bauten', text: 'Weitere Eisflächen bringen mehr Basis-Teams und damit mehr Auswahl, ein Internat holt Talente von außerhalb, das Leistungszentrum hilft der Entwicklung. Gebaut wird bis zum nächsten Saisonstart, bezahlt über eine Rate.' },
      { target: 'yo-ops', title: 'Betrieb', text: 'Wohnraum, Ausrüstung und Übungsleiter. Für jedes Team sollte ein Übungsleiter da sein, sonst leidet die Entwicklung und mehr Jugendliche hören auf.' },
      { target: 'yo-staff', title: 'Trainer und Scouts', text: 'Nachwuchstrainer und Jugendscouts stellst du im Staff ein. Der Beste übernimmt die U20.' },
      { target: 'yo-cost', title: 'Kosten', text: 'Was die Jugend im Jahr kostet. Alles steht auch in den Finanzen unter „Nachwuchs“.' },
    ],
  },
  {
    id: 'youth.talents', tab: 'youth', sub: 'talents', group: 'Nachwuchs', title: 'Nachwuchs: Talente',
    steps: [
      { target: 'page-banner', title: 'Kaderplanung', text: 'Im Sommer stellt der Nachwuchsleiter den neuen Jahrgang vor und schlägt die Kader für die kommende Saison vor.' },
      { target: 'yo-plan', title: 'Übernehmen oder nicht', text: 'Alles ist mit seiner Empfehlung vorbelegt – du änderst nur, wo du anders entscheiden willst. Wer aus der U20 herauswächst, bekommt einen Fördervertrag bei den Profis oder geht.' },
      { target: 'yo-top', title: 'Top-Talente der Liga', text: 'Die besten Nachwuchsspieler der anderen Vereine deiner Liga. Mit einem Angebot – Perspektive, Internatsplatz oder Fördergeld – kannst du einen in deinen Nachwuchs holen; sein Verein bekommt eine feste Ausbildungsentschädigung. Umgekehrt fragen größere Vereine auch bei deinen Besten an.' },
    ],
  },
  // ——— Reihen ———
  {
    id: 'lineup', tab: 'lineup', group: 'Reihen und Taktik', title: 'Reihen',
    steps: [
      { target: 'page-banner', title: 'Aufstellung', text: 'Hier stellst du die Mannschaft für das nächste Spiel auf: vier Sturmreihen, drei Verteidigerpaare, zwei Torhüter, dazu Über- und Unterzahl.' },
      { target: 'lu-pool', title: 'Alle Spieler', text: 'Links steht die ganze Mannschaft mit aktueller Position, Fitness und Stärke. Zieh einen Spieler einfach auf eine Position rechts. Wer auf der Tribüne steht, spielt nicht.' },
      { target: 'lu-lines', title: 'Sturm und Verteidigung', text: 'Die erste Reihe bekommt am meisten Eiszeit. Achte auf die Positionen: Wer nicht auf seiner Stammposition spielt, ist schwächer (↓). Reihen, die oft zusammen spielen, werden besser.' },
      { target: 'lu-goalies', title: 'Torhüter', text: 'Der erste spielt, der zweite sitzt auf der Bank und kommt rein, wenn es gar nicht läuft. Bei vielen Spielen in kurzer Zeit lohnt es sich, den Ersatzmann mal ran zu lassen.' },
      { target: 'lu-special', title: 'Über- und Unterzahl', text: 'Eigene Einheiten für die Special Teams: in Überzahl eher deine kreativen Spieler und Schützen, in Unterzahl eher die defensiv Starken. Wie sie spielen, legst du unter Taktik › Special Teams fest.' },
      { target: 'lu-captain', title: 'Kapitän', text: 'Ein Leader als Kapitän hält die Kabine zusammen und zieht seine Reihe mit.' },
      { target: 'lu-icetime', title: 'Eiszeit', text: 'Wie die Eiszeit auf die Reihen verteilt wird. Viel Eiszeit für die Besten bringt Qualität, kostet aber Kraft – bei dichtem Spielplan besser verteilen.' },
      { target: 'lu-auto', title: 'Automatisch', text: 'Keine Lust auf Puzzle? Ein Klick, und die Aufstellung wird nach Stärke gebaut. Deine Taktik und Regeln bleiben dabei erhalten. Achte nur auf die Ausländerlizenzen: Zu viele Importspieler im Aufgebot sperren den Spieltag.' },
    ],
  },
  // ——— Taktik ———
  {
    id: 'tactics.ev', tab: 'tactics', sub: 'ev', group: 'Reihen und Taktik', title: 'Taktik: 5-gegen-5',
    steps: [
      { target: 'page-banner', title: 'Taktik', text: 'Ins laufende Spiel greifst du nicht ein – du legst vorher fest, wie gespielt wird. Hier die Grundtaktik bei voller Besetzung.' },
      { target: 'tac-fam', title: 'Eingespieltheit', text: 'Neue Systeme müssen erst einstudiert werden. Je besser die Mannschaft sie kennt, desto stärker spielt sie. Häufiges Umstellen kostet also Leistung – Taktiktraining und ein taktisch starker Trainer helfen.' },
      { target: 'tac-system', title: 'Die Systeme', text: 'Forecheck, Spielaufbau, Zoneneintritt, Angriffsspiel und Defensive. Es gibt keine beste Taktik: Sie sollte zu deinen Spielern passen – schnelle Läufer pressen gut, eine starke Defensive kann abwarten.' },
    ],
  },
  {
    id: 'tactics.special', tab: 'tactics', sub: 'special', group: 'Reihen und Taktik', title: 'Taktik: Special Teams',
    steps: [
      { target: 'page-banner', title: 'Special Teams', text: 'Wie deine Mannschaft in Über- und Unterzahl spielt. Hier entscheiden sich viele enge Spiele.' },
      { target: 'tac-pp', title: 'Überzahl', text: 'Umbrella, Overload oder Spread: viele Schüsse von außen, Abschlüsse aus dem Slot oder breites Passspiel. Wähl, was zu deinen Schützen passt.' },
      { target: 'tac-pk', title: 'Unterzahl', text: 'Box, Diamant oder Aggressiv: Slot dicht machen, Druck auf die Blaue Linie oder Jagd auf den Puckführer. Aggressiv bringt Konter, ist aber riskanter.' },
      { target: 'tac-6on5', title: 'Torhüter raus', text: 'Wann dein Torhüter bei Rückstand für einen sechsten Feldspieler rausgeht, steuerst du über die Coaching-Regel „Torhüter raus“. Früh raus bringt Chancen, aber auch Tore ins leere Netz. Die Besetzung von Über- und Unterzahl stellst du unter „Reihen“ ein.' },
    ],
  },
  {
    id: 'tactics.matchups', tab: 'tactics', sub: 'matchups', group: 'Reihen und Taktik', title: 'Taktik: Matchups',
    steps: [
      { target: 'page-banner', title: 'Matchups', text: 'Wer spielt gegen wen? Hier schickst du gezielt eine deiner Einheiten gegen eine bestimmte gegnerische Reihe – etwa deine Defensivreihe gegen deren Topsturm.' },
      { target: 'tac-matchups', title: 'Heim und auswärts', text: 'Daheim klappt das meistens, weil du beim Wechsel das letzte Wort hast, auswärts deutlich seltener. Ein taktisch starker Trainer hilft. Leer lassen ist auch okay – dann läuft alles normal durch.' },
    ],
  },
  {
    id: 'tactics.rules', tab: 'tactics', sub: 'rules', group: 'Reihen und Taktik', title: 'Taktik: Coaching-Regeln',
    steps: [
      { target: 'page-banner', title: 'Coaching-Regeln', text: 'Regeln, nach denen dein Trainer im Spiel reagiert – zum Beispiel „Führung sichern“, „Brechstange“ bei Rückstand oder „Torhüter raus“.' },
      { target: 'rules-slots', title: 'Regelplätze', text: 'Wie viele Regeln greifen, hängt von deinem Trainerteam ab. Geprüft wird bei Unterbrechungen; gelten mehrere gleichzeitig, gewinnt die obere. Passt keine mehr, gilt wieder die Grundtaktik.' },
      { target: 'rules-add', title: 'Regel hinzufügen', text: 'Wähle eine Vorlage und passe sie an, fertig. Weniger ist oft mehr – lieber ein paar klare Regeln als ständiges Umstellen.' },
    ],
  },
  // ——— Training ———
  {
    id: 'training', tab: 'training', group: 'Training und Staff', title: 'Training',
    steps: [
      { target: 'page-banner', title: 'Training', text: 'Der Wochenplan bestimmt, wie sich deine Spieler entwickeln und wie frisch sie in die Spiele gehen. Rechts oben siehst du, wie viele Spiele diese Woche anstehen.' },
      { target: 'tr-state', title: 'Zustand der Mannschaft', text: 'Fitness, Moral, Form und Eingespieltheit im Schnitt. Sinkt die Fitness, lieber mal locker trainieren.' },
      { target: 'tr-plan', title: 'Wochenplan', text: 'Der Co-Trainer schlägt jede Woche einen Plan vor. Mit „Selbst planen“ legst du Schwerpunkt und Härte jeder Einheit fest. Hart bringt Fortschritt, kostet aber Frische und Laune – vor einem Doppelspieltag eher locker.' },
      { target: 'tr-indiv', title: 'Einzeltraining', text: 'Bis zu drei Spieler bekommen Extraschichten – gut für Talente oder Spieler, an denen du gezielt arbeiten willst. Freie Plätze besetzt der Co-Trainer.' },
      { target: 'tr-last', title: 'Letzte Woche', text: 'Was trainiert wurde und wie hoch die Belastung war. So siehst du, ob dein Plan aufgeht.' },
      { target: 'tr-help', title: 'So wirkt das Training', text: 'Die Kurzanleitung zu allen Schwerpunkten und Härtestufen – zum Nachschlagen, wenn du selbst planst.' },
    ],
  },
  // ——— Staff ———
  {
    id: 'staff', tab: 'staff', group: 'Training und Staff', title: 'Staff',
    steps: [
      { target: 'page-banner', title: 'Staff', text: 'Dein Team hinter dem Team: Trainer, Scouts, Ärzte, Physios und der Geschäftsführer. Oben rechts siehst du, was alle zusammen kosten.' },
      { target: 'staff-med', title: 'Medizinische Abteilung', text: 'Ärzte und Physios sorgen dafür, dass Verletzte schneller zurückkommen und seltener rückfällig werden.' },
      { target: 'staff-team', title: 'Deine Leute', text: 'Jede Person mit Stärken und Vertrag. Der Cheftrainer prägt Taktik, Entwicklung und wie viele Coaching-Regeln greifen. Scouts setzt du hier auf Regionen an.' },
      { target: 'staff-market', title: 'Staff-Markt', text: 'Hier findest du neue Leute. Gute Leute kosten mehr Gehalt – rechne nach, ob sich das lohnt. Der Staff zählt mit zum Gehaltsrahmen.' },
    ],
  },
  // ——— Woche ———
  {
    id: 'match', tab: 'match', group: 'Woche und Statistiken', title: 'Woche',
    steps: [
      { target: 'page-banner', title: 'Die Woche', text: 'Hier läuft die Zeit. Oben links siehst du, welche Woche gerade dran ist und wo die Saison steht – mit Schildern für Derby, Playoffs und offene Sponsorentermine.' },
      { target: 'week-bar', title: 'Woche und Saison', text: 'Woche, Datum und Saisonstand auf einen Blick. Jede Woche planst du zuerst, dann werden die Spiele gespielt.' },
      { target: 'week-actions', title: 'Weiter', text: '„Weiter bis zum nächsten Ereignis“ lässt die Tage laufen – Training, Termine und Markt laufen mit –, bis dein nächstes Spiel ansteht oder eine Entscheidung wartet. „1 Tag“ geht genau einen Tag weiter. Am Spieltag wählst du „Live“ (mit Eisfläche und Kommentar) oder „Sofort“ (Ergebnis direkt). „Schnell weiter“ überspringt mehrere Spieltage. Steht eine Entscheidung an, kommt sie zuerst – oder du lässt den Co-Trainer entscheiden.' },
      { target: 'week-termine', title: 'Wochenplan und Termine', text: 'Mo bis So: Training, Termine und Spiele. Klick auf einen spielfreien Tag, um dort einen Termin zu planen – Teamabend, Autogrammstunde, Werbedreh und mehr. An Trainingstagen ersetzt der Termin die Einheit, an trainingsfreien Tagen vor einem Spiel nicht. Läuft die Woche schon, planst du über „Nächste Woche planen“ vor.' },
      { target: 'week-news', title: 'Nachrichten', text: 'Alles, was im Verein und in der Liga passiert. Wichtiges kommt zusätzlich im Fenster „Neues aus dem Verein“; welche Gruppen dort auftauchen, stellst du im Fenster selbst ein.' },
      { target: 'week-next', title: 'Nächstes Spiel', text: 'Gegner, Stärkevergleich, Form und bei Heimspielen die erwarteten Zuschauer.' },
      { target: 'week-games', title: 'Die anderen Spiele', text: 'Vor deinem Spiel die Paarungen des Spieltags, danach die Ergebnisse – ein Klick aufs Ergebnis öffnet den Spielbericht.' },
      { target: 'week-table', title: 'Tabelle', text: 'Die ganze Tabelle deiner Liga, in den Playoffs die Serien. Auf dem Handy über „Tabelle“ am rechten Rand.' },
      { target: 'week-feed', title: 'Im Netz', text: 'Was Fans, Spieler, Sponsoren und die Gegner gerade posten. Reine Stimmung – du siehst, wie deine Arbeit ankommt. Am PC unten auf der Seite, auf dem Handy schiebst du ihn über „Feed“ am linken Rand herein.' },
    ],
  },
  // ——— Statistiken ———
  {
    id: 'league.table', tab: 'league', sub: 'table', group: 'Woche und Statistiken', title: 'Statistiken: Tabelle',
    steps: [
      { target: 'page-banner', title: 'Statistiken', text: 'Tabellen, Spiele, Playoffs und Ranglisten aller Ligen. Deine Liga ist mit ★ markiert.' },
      { target: 'league-pick', title: 'Liga wählen', text: 'Hier wechselst du die Liga – auch, um mal nach oben zu schielen oder Spieler in tieferen Ligen zu entdecken.' },
      { target: 'league-table', title: 'Tabelle', text: 'Die Farben zeigen, wer direkt in die Playoffs kommt, wer in die Pre-Playoffs muss und wer gegen den Abstieg spielt. Wer aufsteigt, braucht außerdem eine Lizenz: Plus zum Saisonende und Gehaltsrahmen höchstens um 5 % überzogen.' },
    ],
  },
  {
    id: 'league.games', tab: 'league', sub: 'games', group: 'Woche und Statistiken', title: 'Statistiken: Spiele',
    steps: [
      { target: 'page-banner', title: 'Spiele', text: 'Der Spielplan der Liga, Spieltag für Spieltag.' },
      { target: 'league-days', title: 'Spieltage', text: 'Blättere durch die Spieltage. Ein Klick auf ein gespieltes Spiel öffnet den Spielbericht mit Torfolge und Strafen.' },
      { target: 'league-mine', title: 'Eure Saison', text: 'Alle deine Spiele als Formstreifen – auch hier öffnet ein Klick den Spielbericht.' },
    ],
  },
  {
    id: 'league.playoffs', tab: 'league', sub: 'playoffs', group: 'Woche und Statistiken', title: 'Statistiken: Playoffs',
    steps: [
      { target: 'page-banner', title: 'Playoffs', text: 'Nach der Hauptrunde geht es in Serien weiter: Pre-Playoffs, Playoffs und Playdowns gegen den Abstieg.' },
      { target: 'league-playoffs', title: 'Serien', text: 'Jede Serie mit Stand und Siegern. Der Meister ist sportlich für den Aufstieg qualifiziert – ohne Lizenz rückt der Nächste nach.' },
    ],
  },
  {
    id: 'league.stats', tab: 'league', sub: 'stats', group: 'Woche und Statistiken', title: 'Statistiken: Spieler',
    steps: [
      { target: 'page-banner', title: 'Spielerstatistik', text: 'Die besten Spieler der Liga: Punkte, Tore, Vorlagen, Torhüter und mehr.' },
      { target: 'league-stats', title: 'Ranglisten', text: 'Wähle oben die Kategorie und Hauptrunde oder Playoffs. Gut, um Spieler für deinen Transfermarkt zu entdecken – ein Klick öffnet das Profil.' },
    ],
  },
  {
    id: 'league.teams', tab: 'league', sub: 'teams', group: 'Woche und Statistiken', title: 'Statistiken: Teams',
    steps: [
      { target: 'page-banner', title: 'Teamstatistik', text: 'Wie die Mannschaften spielen: Tore, Schüsse, Überzahl, Unterzahl und mehr.' },
      { target: 'league-teams', title: 'Vergleich', text: 'Wähle oben die Ansicht und sortiere, um zu sehen, wo du stehst – auch frühere Saisons. Schwache Unterzahl? Dann lohnt sich ein Blick auf Taktik und Training.' },
    ],
  },
  {
    id: 'league.eiszeit', tab: 'league', sub: 'eiszeit', group: 'Woche und Statistiken', title: 'Statistiken: Eiszeit',
    steps: [
      { target: 'page-banner', title: 'Magazin „Eiszeit“', text: 'Am Ende jedes Monats erscheint eine neue Ausgabe des Hockey-Magazins zu deiner Liga – dazu eine Ausgabe nach den Playoffs. Neue Ausgaben öffnen sich in einem eigenen Fenster.' },
      { target: 'eiszeit-archive', title: 'Archiv', text: 'Alle Ausgaben der Saison zum Nachlesen: Leitartikel, die Kolumne deines Lokalreporters, das Team des Monats nach Noten, das Power-Ranking und ein Interview. Das Magazin ist reine Unterhaltung – es wirkt nicht auf deine Spieler.' },
    ],
  },
  // ——— Sommerpause (Phasen, nur in der Sommerpause zu sehen) ———
  {
    id: 'match.end', tab: 'match', sub: 'end', group: 'Sommerpause', title: 'Saisonende', offseason: true,
    steps: [
      { target: 'phase-banner', title: 'Saisonende', text: 'Die Saison ist vorbei. Hier ziehst du Bilanz: Meister, Ehrungen und die Wahl der Fans. Die Karte zeigt, was in dieser Phase zu tun ist.' },
      { target: 'so-bar', title: 'Weiter', text: 'Die Sommerpause läuft Tag für Tag. „Weiter bis zum nächsten Ereignis“ lässt die Tage bis zum nächsten Termin laufen (oder bis zu deinem nächsten Testspiel), „1 Tag“ geht genau einen Tag weiter. Offene Aufgaben siehst du daneben – lässt du sie liegen, übernehmen Co-Trainer, Vorstand oder Pressestelle, sobald der nächste Termin erreicht ist. Das ist okay, aber selbst entscheiden lohnt sich meistens.' },
      { target: 'so-finale', title: 'Saisonfinale', text: 'Ehrungen der Liga, das All-Star-Team und die Fanwahl zum Spieler der Saison. Mit der freiwilligen Trikotversteigerung kannst du noch ein bisschen Geld einsammeln.' },
      { target: 'so-calendar', title: 'Kalender', text: 'Die Phasen der Sommerpause bis zum ersten Spieltag. Abgeschlossene Phasen kannst du anklicken, um ihren Bericht nachzulesen.' },
    ],
  },
  {
    id: 'match.review', tab: 'match', sub: 'review', group: 'Sommerpause', title: 'Saisonbilanz', offseason: true,
    steps: [
      { target: 'phase-banner', title: 'Saisonbilanz', text: 'Der Vorstand bewertet deine Saison, die Spieler gehen in den Urlaub.' },
      { target: 'so-bar', title: 'Weiter', text: 'Die Sommerpause läuft Tag für Tag. „Weiter bis zum nächsten Ereignis“ lässt die Tage bis zum nächsten Termin laufen (oder bis zu deinem nächsten Testspiel), „1 Tag“ geht genau einen Tag weiter. Offene Aufgaben siehst du daneben – lässt du sie liegen, übernehmen Co-Trainer, Vorstand oder Pressestelle, sobald der nächste Termin erreicht ist. Das ist okay, aber selbst entscheiden lohnt sich meistens.' },
      { target: 'so-board', title: 'Vorstandssitzung', text: 'Der Vorstand zieht Bilanz und bietet dir drei Pakete für die neue Saison an: Angriff (mehr Geld, höhere Erwartungen), Kontinuität oder Konsolidierung (weniger Geld, weniger Druck). Dazu legst du fest, wie die Spieler den Urlaub verbringen: abschalten oder mit Sommerplänen weiterarbeiten.' },
      { target: 'restructuring', title: 'Sanierungsfall', text: 'Nur wenn das Konto tief im Minus ist: Dann müssen die Gehälter für die neue Saison deutlich sinken. Spielern kannst du eine kostenlose Vertragsauflösung anbieten. Schaffst du das Ziel nicht, droht der Zwangsabstieg.' },
    ],
  },
  {
    id: 'match.talks', tab: 'match', sub: 'talks', group: 'Sommerpause', title: 'Exit-Gespräche', offseason: true,
    steps: [
      { target: 'phase-banner', title: 'Exit-Gespräche', text: 'Die wichtigste Woche für den Kader: Saisonbewertung, Gespräche mit allen Spielern, Verträge und Pläne für den Sommer. Danach fliegt die Mannschaft in den Urlaub.' },
      { target: 'so-review-teaser', title: 'Saisonbewertung', text: 'Das Trainerteam bewertet jeden Spieler nach der Saison: Technik, Defensive, Spielverständnis. Wer viel gespielt und gute Noten hatte, legt zu – wer seine Leistung nicht gebracht hat, kaum.' },
      { target: 'so-bar', title: 'Weiter', text: 'Die Sommerpause läuft Tag für Tag. „Weiter bis zum nächsten Ereignis“ lässt die Tage bis zum nächsten Termin laufen (oder bis zu deinem nächsten Testspiel), „1 Tag“ geht genau einen Tag weiter. Offene Aufgaben siehst du daneben – lässt du sie liegen, übernehmen Co-Trainer, Vorstand oder Pressestelle, sobald der nächste Termin erreicht ist. Das ist okay, aber selbst entscheiden lohnt sich meistens.' },
      { target: 'so-exit', title: 'Exit-Gespräche', text: 'Mit jedem Spieler ein kurzes Gespräch zum Saisonende: erst der Rückblick auf seine Entwicklung, dann sein Anliegen. Lob, Kritik oder eine klare Ansage wirken auf die Moral – und darauf, wie fleißig er im Sommer trainiert. Divas nehmen Kritik schwer, Profis stecken sie weg. Keine Zeit? Dann führt der Co-Trainer die Gespräche.' },
      { target: 'so-imports', title: 'Ausländerlizenzen', text: 'Erscheint nur, wenn du in der neuen Liga weniger Lizenzen hast als Ausländer unter Vertrag – etwa nach einem Abstieg. Dann wählst du, wer gehen muss.' },
      { target: 'so-staff', title: 'Staff-Verträge', text: 'Auslaufende Verträge deiner Trainer, Scouts und Ärzte. Verlängern oder gehen lassen – entscheidest du nicht, verlängert der Vorstand um ein Jahr.' },
      { target: 'so-plans', title: 'Sommerpläne', text: 'Für jeden Spieler ein athletischer Schwerpunkt für den Sommer: Kraft, Schnelligkeit, Ausdauer, Beweglichkeit – oder Regeneration für die Älteren. Der Co-Trainer macht auf Wunsch Vorschläge.' },
      { title: 'Verträge und Kapitän', text: 'Kläre die auslaufenden Verträge im Kader-Planer und wähle einen Kapitän für die neue Saison. Der Transfermarkt läuft weiter.' },
    ],
  },
  {
    id: 'match.summer', tab: 'match', sub: 'summer', group: 'Sommerpause', title: 'Sommerpause', offseason: true,
    steps: [
      { target: 'phase-banner', title: 'Sommerpause', text: 'Die Mannschaft ist im Urlaub und trainiert nach ihren Sommerplänen. Letzte Chance, den Kader vor dem Saisonwechsel am 01.08. zu ergänzen.' },
      { target: 'so-bar', title: 'Weiter', text: 'Die Sommerpause läuft Tag für Tag. „Weiter bis zum nächsten Ereignis“ lässt die Tage bis zum nächsten Termin laufen (oder bis zu deinem nächsten Testspiel), „1 Tag“ geht genau einen Tag weiter. Offene Aufgaben siehst du daneben – lässt du sie liegen, übernehmen Co-Trainer, Vorstand oder Pressestelle, sobald der nächste Termin erreicht ist. Das ist okay, aber selbst entscheiden lohnt sich meistens.' },
    ],
  },
  {
    id: 'match.kickoff', tab: 'match', sub: 'kickoff', group: 'Sommerpause', title: 'Saisonwechsel und Leistungstest', offseason: true,
    steps: [
      { target: 'phase-banner', title: 'Saisonwechsel und Leistungstest', text: 'Neue Verträge gelten, Neuzugänge sind da, die Mannschaft trifft sich zum ersten Training. Jetzt beginnt die Vorbereitung.' },
      { target: 'so-testday', title: 'Tag der Leistungstests', text: 'Wer hat im Sommer gearbeitet? Eislaufen, Kraft, Ausdauer und Beweglichkeit – je nach Sommerplan, Motivation aus den Exit-Gesprächen und Alter.' },
      { target: 'so-talent', title: 'Nachwuchsjahrgang', text: 'Der neue Jahrgang stellt sich vor. Der Nachwuchsleiter schlägt die Kader von U17 und U20 vor – bis zum 10.08. kannst du die Einteilung ändern.' },
      { target: 'so-bar', title: 'Weiter', text: 'Die Sommerpause läuft Tag für Tag. „Weiter bis zum nächsten Ereignis“ lässt die Tage bis zum nächsten Termin laufen (oder bis zu deinem nächsten Testspiel), „1 Tag“ geht genau einen Tag weiter. Offene Aufgaben siehst du daneben – lässt du sie liegen, übernehmen Co-Trainer, Vorstand oder Pressestelle, sobald der nächste Termin erreicht ist. Das ist okay, aber selbst entscheiden lohnt sich meistens.' },
      { target: 'so-combine', title: 'Combine', text: 'Sprint, Kraftraum, Pendellauf und Schussradar im Vergleich zum Vorjahr – gut, um zu sehen, wer in Form ist und wer noch Arbeit braucht.' },
      { target: 'so-media', title: 'Medientag', text: 'Pressekonferenz, Trikotvorstellung und Dauerkarten. Deine Antworten wirken auf die Stimmung – eine Kampfansage begeistert die Fans, setzt dich aber unter Druck. Bei den Dauerkarten legst du Rabatt und Kampagne fest – sie bringen früh sicheres Geld.' },
      { target: 'so-tests', title: 'Testspiele', text: 'Plane ein paar Testspiele. Sie bringen Eingespieltheit und zeigen dir, wo es noch hakt – Ergebnisse zählen nicht. Ein Trainingslager buchst du ebenfalls in dieser Phase.' },
    ],
  },
  {
    id: 'match.camp', tab: 'match', sub: 'camp', group: 'Sommerpause', title: 'Trainingslager', offseason: true,
    steps: [
      { target: 'phase-banner', title: 'Trainingslager', text: 'Ein paar Tage intensive Arbeit: Dein Wochenplan aus dem Training wirkt hier stärker als sonst.' },
      { target: 'so-bar', title: 'Weiter', text: 'Die Sommerpause läuft Tag für Tag. „Weiter bis zum nächsten Ereignis“ lässt die Tage bis zum nächsten Termin laufen (oder bis zu deinem nächsten Testspiel), „1 Tag“ geht genau einen Tag weiter. Offene Aufgaben siehst du daneben – lässt du sie liegen, übernehmen Co-Trainer, Vorstand oder Pressestelle, sobald der nächste Termin erreicht ist. Das ist okay, aber selbst entscheiden lohnt sich meistens.' },
      { target: 'so-camp', title: 'Ereignisse im Lager', text: 'Im Trainingslager passiert immer etwas – von der Zimmerbelegung bis zur Rookie-Taufe. Deine Entscheidungen wirken auf Moral und Zusammenhalt.' },
      { target: 'so-tests', title: 'Testspiele', text: 'Weiter mit den Testspielen. Probier ruhig Reihen und Systeme aus, solange es nicht zählt.' },
    ],
  },
  {
    id: 'match.preseason', tab: 'match', sub: 'preseason', group: 'Sommerpause', title: 'Vorbereitungsspiele', offseason: true,
    steps: [
      { target: 'phase-banner', title: 'Vorbereitungsspiele', text: 'Letzte Tests und Feinschliff. Bald geht es los.' },
      { target: 'so-bar', title: 'Weiter', text: 'Die Sommerpause läuft Tag für Tag. „Weiter bis zum nächsten Ereignis“ lässt die Tage bis zum nächsten Termin laufen (oder bis zu deinem nächsten Testspiel), „1 Tag“ geht genau einen Tag weiter. Offene Aufgaben siehst du daneben – lässt du sie liegen, übernehmen Co-Trainer, Vorstand oder Pressestelle, sobald der nächste Termin erreicht ist. Das ist okay, aber selbst entscheiden lohnt sich meistens.' },
      { target: 'so-magazine', title: 'Magazin „Eiszeit“', text: 'Das Sonderheft zur neuen Saison: Prognosen, Favoriten und Geheimtipps für alle Ligen. Lohnt sich, um die Gegner kennenzulernen.' },
      { target: 'so-tests', title: 'Feinschliff', text: 'Die letzten Testspiele. Stell Reihen und Taktik so ein, wie du in die Saison gehen willst – eingespielt wird im Lager und in den Tests.' },
    ],
  },
];

export const pageGuide = (id: string) => PAGE_GUIDES.find((g) => g.id === id);
