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
  steps: GuideStep[];
}

export const PAGE_GUIDES: PageGuide[] = [
  // ——— Verein ———
  {
    id: 'overview.finances', tab: 'overview', sub: 'finances', group: 'Verein', title: 'Finanzen',
    steps: [
      { target: 'page-banner', title: 'Finanzen', text: 'Hier behältst du das Geld im Blick: was reinkommt, was rausgeht und wo dein Konto am Saisonende landet. Der Vorstand misst dich daran.' },
      { target: 'fin-kpis', title: 'Die vier Kennzahlen', text: 'Kontostand heute, die Hochrechnung bis Saisonende, das Ergebnis bisher und dein Etat. Wichtig ist vor allem die Hochrechnung: Steht da ein Minus, solltest du gegensteuern.' },
      { target: 'season-calc', title: 'Saisonkalkulation', text: 'Am Saisonanfang legst du fest, womit du rechnest – Zuschauer, Playoffs, Prämien, Reserve. Das Spiel rechnet daraus jede Position durch. Einmal festgeschrieben, siehst du die ganze Saison Plan, Ist und Hochrechnung nebeneinander.' },
      { target: 'investments', title: 'Investitionen', text: 'Nachwuchs und Marketing kannst du in drei Stufen fördern. Mehr Nachwuchs bringt bessere Talente beim nächsten Jahrgang, mehr Marketing treuere Fans. Beides kostet laufend Geld – lohnt sich eher langfristig.' },
      { target: 'fin-liquidity', title: 'Liquidität', text: 'Der Verlauf deines Kontos über die Saison, gestrichelt die Prognose. So siehst du früh, ob es in einem Monat eng wird – etwa im Sommer, wenn keine Heimspiele Geld bringen.' },
      { target: 'fin-payroll', title: 'Gehaltsetat', text: 'Gehälter, Nebenleistungen und Staff gegen deinen Gehaltsrahmen. Überziehst du ihn, verliert der Vorstand jeden Monat Vertrauen – und wer aufsteigen will, darf ihn höchstens um 5 % überziehen und muss die Saison im Plus beenden (Aufstiegslizenz).' },
      { target: 'fin-ledger', title: 'Einnahmen und Ausgaben', text: 'Jede Position einzeln: Tickets, Sponsoren, Medien, Gehälter, Reisen und so weiter. Gut, um herauszufinden, wo das Geld wirklich hingeht.' },
      { title: 'Wenn es eng wird', text: 'Rutscht das Konto ins Minus, kosten Zinsen und Vertrauen. Unter der Kreditlinie gibt es eine Transfersperre, und ein Minus zum Saisonende kürzt den nächsten Etat. Tief im Minus wird es ein Sanierungsfall. Also: lieber früh sparen als spät retten.' },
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
  // ——— Woche ———
  {
    id: 'match', tab: 'match', group: 'Woche und Ligen', title: 'Woche',
    steps: [
      { target: 'page-banner', title: 'Die Woche', text: 'Hier läuft die Zeit. Jede Woche planst du zuerst, dann werden die Spiele gespielt.' },
      { target: 'week-bar', title: 'Ablauf', text: 'Oben siehst du, wo du in der Woche stehst: planen, spielen, abgeschlossen. Daneben stehen offene Pflichttermine deiner Sponsoren.' },
      { target: 'week-actions', title: 'Weiter', text: '„Zum nächsten Spiel“ lässt die Trainingstage laufen. Dann wählst du „Live“ (mit Eisfläche und Kommentar) oder „Sofort“ (Ergebnis direkt). „Schnell weiter“ überspringt mehrere Spieltage. Steht eine Entscheidung an, kommt sie zuerst – oder du lässt den Co-Trainer entscheiden.' },
      { target: 'week-training', title: 'Training der Woche', text: 'Der Trainingsplan dieser Woche in Kurzform, mit der Wirkung auf Fitness und Moral. „Anpassen“ führt zum Training.' },
      { target: 'week-termine', title: 'Termine', text: 'Teamabend, Autogrammstunde, Werbedreh und mehr: für die Mannschaft, die Fans oder die Sponsoren. Manche sind Pflicht aus deinen Sponsorenverträgen, andere bringen Stimmung oder Geld – kosten aber Zeit, Kraft oder Geld.' },
      { target: 'week-next', title: 'Nächstes Spiel', text: 'Gegner, Stärkevergleich und bei Heimspielen die erwarteten Zuschauer.' },
      { target: 'week-locker', title: 'Kabine', text: 'Wie es der Mannschaft geht: Fitness, Moral, Form und wer verletzt oder angeschlagen ist. Angeschlagene kannst du spielen lassen – mit Risiko.' },
      { target: 'week-news', title: 'Nachrichten', text: 'Alles, was im Verein und in der Liga passiert. Wichtiges kommt zusätzlich im Fenster „Neues aus dem Verein“; welche Gruppen dort auftauchen, stellst du im Fenster selbst ein.' },
    ],
  },
];

export const pageGuide = (id: string) => PAGE_GUIDES.find((g) => g.id === id);
