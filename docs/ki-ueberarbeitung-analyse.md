# Übergabe an den Chat „Überarbeitung KI: Kader- und Budgetmanagement“ (23.12.2026)

Aus dem Runde-Chat T-14 Schicht 5. Das ist die Analyse, auf die `docs/ki-ueberarbeitung-startprompt.md` (Schritt 3) wartet.
**Quelle:** Code (`main` 4355d09) und Lauf S4-L2 (8 Welten × 11 Saisons, Code ff203f9, nur KI-Vereine). Kein neuer Lauf. Werte Liga 1 / 2 / 3.
**Kennzeichnung:** **[gemessen]** aus dem Lauf · **[Code]** gelesen · **[Verdacht]** Schluss daraus, Wirkung nicht getrennt gemessen.
**Alle Zahlen und Tabellen je Verein:** `docs/t14-daten/schicht5-geldfluss.md`, `docs/t14-daten/S5-geld/*.csv`. Mechanismen und offene Entscheidungen: `docs/t14-daten/abdeckung-schicht5.md`.

## 1 Das Wichtigste

1. **Liga 1 hortet.** Rahmen 6,7 → 9,7 Mio. € in zehn Jahren, Ausgaben gleichbleibend 6,4–7,1 Mio. €, Nutzung 100 → 72 %. Das reichste Viertel nutzt 62 % und hat 17,6 Mio. € auf dem Konto. Liga 2 und 3 nutzen 84 und 92 %. [gemessen]
2. **Mehr Rahmen kauft kaum Stärke.** Reichstes Viertel der Liga 1: 53 % mehr Rahmen als das nächste, 0,3 stärker. [gemessen]
3. **Der Rahmen steht zu spät fest** (Abschnitt 2).
4. **Fehler in der Preisbildung:** Preise gelten nur für ganze Stärkepunkte (B-39, Abschnitt 4).
5. **Der Markt füllt sich mit Mittelmaß, und der Preis darunter bricht weg** (O-99, Abschnitt 4).
6. **Prämien fehlen im Rahmen:** Final-, Titel- und Mannschaftsprämien kosten die Top 4 der Liga 1 im Schnitt 1,2 Mio. €, der Rahmen zieht sie nicht ab. [gemessen, Code]

## 2 Frage Matthias: Rahmen früher festlegen?

**Heute [Code]:**

| Wann | Was gilt |
|---|---|
| Mitte Oktober bis Anfang Dezember (je Verein gezogen) | Vorplanung beginnt. Vorläufiger Rahmen, jede Woche neu: das **Kleinere** aus laufendem Rahmen und Erwartung für die nächste Saison, davon 85–95 % |
| Saisonwechsel, vor dem 1. August | Auffüllen nur bis zur Mindestbesetzung 13/8/2 |
| 1. August | endgültiger Rahmen (`beginSeasonFinances` → `planLead`) |
| danach | Auffüllen bis 14/9/2, Aufrüsten und Tausch nur gegen Vereinslose |

**Folgen:**
- Ein Verein, der wächst, darf in der Vorplanung nie mehr binden als heute. Das Wachstum kommt erst im August an. [Code]
- Grob gerechnet werden erst im August frei: 1,4 / 0,4 / 0,15 Mio. € je Verein, beim reichsten Viertel der Liga 1 2,3 Mio. € (neuer Rahmen minus 90 % des kleineren aus altem und neuem Rahmen; Vereine ohne Ligawechsel). [gemessen, Näherung]
- Bei rund jedem vierten Verein ist der neue Rahmen mehr als 10 % höher, bei 4 / 12 / 17 % mehr als 10 % niedriger. [gemessen]
- Im September sind je Welt nur rund 15 Vereinslose ab Stärke 10,5 übrig, für 54 Vereine. Wie viele es Anfang August sind, ist nicht gemessen.

**Einschätzung:** Ja, früher ist richtig. Im Herbst sind aber Liga, Playoffs und Teile der Sponsoren noch offen. Naheliegend sind zwei Schritte:
- **Herbst:** verbindlicher Rahmen aus der Erwartung, ohne die Deckelung auf den laufenden Rahmen.
- **Nach Saisonende (April/Mai):** Nachtrag mit bekannter Liga und bekanntem Konto, solange noch auslaufende Spieler zu haben sind.

**Zielkonflikte:** Wer zu optimistisch plant, sitzt nach einem Abstieg auf teuren Verträgen (Rahmen fällt beim Abstieg im Median um 19 / 27 %). O-86 (KI überzog den Rahmen) hat zum heutigen Puffer geführt.
Frühere Bindung hilft den Reichen am meisten, der sportliche Abstand kann wachsen. Der Manager-Verein plant nach derselben Regel, sein Rahmen muss mitziehen.

## 3 Frage Matthias: größerer Kader?

**Heute:** Soll 25, KI-Grenze 27, Ligagrenze 28 (junge Spieler teils darüber). Tatsächlich 27,7 / 27,8 / 26,9 Spieler. Im Schnitt 1,4 / 1,9 / 2,0 Verletzte. Aufgebot je Spiel 22. [gemessen, Code]

| Platz im Kader | Stärke L1 / L2 / L3 | Ø Gehalt T€ | Spiele |
|---|---|---|---|
| 1–12 | 13,2 / 11,3 / 9,7 | 349 / 106 / 32 | 43 / 41 / 39 |
| 21–22 | 10,5 / 9,2 / 8,4 | 64 / 20 / 13 | 28 / 29 / 30 |
| 26–27 | 8,7 / 8,2 / 7,5 | 17 / 13 / 11 | 18 / 22 / 19 |

**Erwartete Wirkung von drei Plätzen mehr (Überschlag, kein Lauf):**

| Bereich | Wirkung |
|---|---|
| Geld | Spieler wie auf Platz 26–27 kosten drei Plätze rund 65 T€ mit Abgaben. Ungenutzt sind bei den Top 4 der Liga 1 2,7 Mio. € Rahmen. **Löst das Horten nicht** |
| Reiche Vereine | Mehr Platz zum Aufrüsten. Füllen sie ihn mit drei Spielern der Stärke 13, sind es höchstens rund 0,9 Mio. €. Dann sitzen gute Spieler draußen, die anderen fehlen |
| Stärke der Mannschaft | kaum, weil nur 22 spielen. Etwas mehr Reserve bei Verletzungen |
| Markt | bis zu 160 Plätze mehr, bei rund 350 Vereinslosen je Welt (davon rund 230 bis 23 Jahre, meist unter Stärke 9). **Weniger arbeitslose Talente**, aber mehr Spieler mit wenig Eiszeit |
| Preise | wenig: Unter Stärke 10,5 liegt der Preis schon am Mindestgehalt |
| Kleine Vereine | Liga 3 nutzt den Rahmen bereits zu 92 %, dort ist kaum Geld für mehr Spieler |

**Einschätzung:** Kein Mittel gegen Horten oder Preisverfall. Sinnvoll nur, wenn mehr Tiefe oder mehr Platz für junge Spieler das Ziel ist. Kleinere Kader würden den Überschuss an Mittelmaß vergrößern.

## 4 Fund: Mittelmaß und Preisverfall

**Bestand unter Vertrag je Welt (auf ganze Stärke gerundet) und Gehalt (Median, T€) [gemessen]:**

| Stärke | Spieler 2026 → 2029 → 2036 | Gehalt 2026/27 | Gehalt 2027/28 → 2036/37 |
|---|---|---|---|
| bis 7 | 264 → 114 → 73 | – | – |
| 8 | 238 → 289 → 120 | 14 | 12,5 → 12 |
| **9** | 271 → 384 → **352** | 28 | 24 → 12 |
| **10** | 238 → 233 → **425** | 59 | 52 → 12,5 |
| 11 | 167 → 173 → 186 | 98 | 88 → 51 |
| 12 | 113 → 128 → 132 | 169 | 150 → 126 |
| 13 | 69 → 81 → 100 | 307 | 269 → 249 |
| 14 | 44 → 48 → 72 | 446 | 422 → 429 |
| 15 | 17 → 23 → 25 | 588 | 614 → 760 |

Die Startsaison trägt noch die Verträge des Weltaufbaus.

**Matthias hat recht: Es gibt zu viel Mittelmaß.** Stärke 9 und 10 zusammen: 509 → 777 Spieler (+53 %). Es sind drei Ursachen, nicht eine:

1. **Der Bestand rutscht nach oben [gemessen].** Je Saison kommen rund 145 Spieler der Stärke 7–9 dazu, im Median 20 Jahre alt. Sie wachsen (bis 20 Jahre +0,42 je Saison, 21–23 +0,21). Verloren gehen vor allem Schwache, ab Stärke 9,5 kaum jemand.
   Dazu füllt der Sommer immer auf: `freshCount` = freie Plätze + Polster 120 − Vereinslose, mindestens 60 (`FREE_AGENTS.POOL_BUFFER`, `addFreeAgents`). [Code]
2. **Die Preisformel drückt fast immer nach unten [Code, Verdacht].** `nextPrices` vergleicht die Angebote **eines Monats** mit **allen** noch offenen Spielern, auch denen mit auslaufendem Vertrag, die am Ende verlängern (rund 70 % der Verträge laufen im selben Jahr aus).
   Solange weniger Angebote als offene Spieler da sind, sinkt der Preis, bis 5 % im Monat. Beleg: Bei Stärke 10 fiel das Gehalt von 2026 bis 2029 um 48 %, obwohl die Zahl der Spieler gleich blieb.
   Dazu zieht die Regel „Stärkere nie billiger“ nur nach unten: Fällt ein Band, fallen alle darunter mit.
3. **Der innere Preis kennt kein Mindestgehalt [gemessen, Code].** Er fällt unter 12 T€ weiter, zum Beispiel auf 222 € bei Stürmern der Stärke 9 (Welt 2026). Gezahlt werden 12 T€. Steigt die Nachfrage wieder, braucht der Preis bei höchstens 5 % im Monat rund sieben Jahre zurück.
   In allen acht Welten liegt er bei deutschen Stürmern und Verteidigern ab 24 bis Stärke 10,5 unter dem Mindestgehalt.

**Fehler B-39: Preis nur in ganzen Punkten [gemessen, Code].** `marketPrice` und `segmentOf` rechnen mit `toDisplay`, das auf ganze Punkte rundet. Gedacht waren Schritte von 0,5 mit gleitendem Übergang. Deutsche Feldspieler, 24–30 Jahre, ab 2034, Median T€:

| Stärke | 10,4 | 10,7 | 11,4 | 11,6 | 12,4 | 12,6 | 13,4 | 13,6 |
|---|---|---|---|---|---|---|---|---|
| Gehalt | 12,5 | 46 | 56 | 117 | 133 | 236 | 266 | 414 |

- 0,2 Stärke mehr kosten an der Kante doppelt so viel, 0,8 Stärke dazwischen fast nichts.
- Halbe Bänder bekommen nie eigene Angebote oder Abschlüsse, sie folgen nur den Nachbarn.
- Die KI sieht die Stärke genauer als der Preis und sucht sich Spieler knapp unter der Kante. Der Manager kann das ausnutzen.

**Vorschlag zur Reihenfolge:** erst B-39 und die beiden Formelfehler (2, 3) klären, dann messen, dann den Zufluss (1) einstellen. Sonst wird am Nachschub gedreht, um einen Rechenfehler auszugleichen. Drift der Stärke gehört auch zu T-14 Schicht 7.

## 5 Warum reiche Vereine nicht kaufen

- Kader ist fast immer voll (92 % der Vereine der Liga 1 haben 27 oder mehr). Zusätzliche Spieler müssen 1,0 besser sein als der Schwächste der Gruppe. [gemessen, Code]
- Laufende Verträge ersetzt die Vorplanung nie, Ablösen gibt es nicht. Tausch nur im August gegen Vereinslose, mit 80 % Abfindung. [Code]
- Rangfolge der KI = Stärke minus Preis: Ein Stärkepunkt ist in Liga 1 80–200 T€ wert, am Markt kostet er von 14 auf 15 rund 350 T€. Stars verlieren den Vergleich. [Code, Wirkung Verdacht]
- Ein Drittel des Kontos über der Obergrenze kommt jedes Jahr in den Rahmen. Unverbrauchtes Geld vergrößert so den Rahmen, der wieder nicht verbraucht wird. [gemessen, Code]
- „Budget“ ist trotzdem der häufigste Ablehnungsgrund (rund 11.600 je Welt und Saison). Ob das arme oder reiche Vereine sind, ist nicht gemessen.

## 6 Schon entschieden oder schon gescheitert

- **Kein getrennter Topf für Einmalgeld** (E5.2, 23.12.2026): gab es, die Reichen horteten Millionen (Liga 1 2,7 → 14,5 Mio. €, `docs/p09-bauvermerke.md`).
- **Den Rahmen auszuschöpfen darf nicht zu Verlust führen** (E5.1). Heute wären es in Liga 1 bei 100 % rund −1,65 Mio. € je Verein (C1 der Abdeckungsliste, Überschlag).
- Keine Hilfsgrößen, keine Regel nur für eine Liga.
- **Offen vorgeschlagen, nicht entschieden:** Aufrüsthürde 1,0 → 0,5 · laufende Verträge gegen Abfindung ersetzen · Prämien vom Rahmen abziehen.
- **Zielkonflikt über allem:** Geben die Reichen ihr Geld wirksam aus, wächst der sportliche Abstand. Reichster zu ärmstem Rahmen in Liga 1 heute schon 3,2 → rund 7.

## 7 Nicht geprüft

- Gründe je Verein und Woche, warum niemand geholt wird; ob bessere Spieler zu haben waren; Angebot Anfang August.
- Anteil der drei Ursachen am Preisverfall. Dafür braucht es Läufe mit je einer Änderung.
- Plan gegen Ist je Posten; Höhe der Abfindungen; Wirkung größerer Kader (nur Überschlag).
- Verhalten mit Manager-Verein: Der Lauf enthält nur KI-Vereine.

## 8 Bereitliegende Werkzeuge

- **A-87** auf `t14-runde` (Commit b080524, noch nicht online): Monatsbuch mit Kostenarten auch bei KI-Vereinen, Tickets nach Platzkategorie. Das Spielverhalten ist unverändert.
- **Kurzer Messlauf**, vorgeschlagen und nicht freigegeben: 8 Welten × 5 Saisons, rund 22 Minuten auf dem Laptop, Fühler in `schicht5-geldfluss.md` Abschnitt 10.
  Er zeigt das heutige Verhalten. Vor dem Zielbild lohnt er nur, wenn eine Entscheidung an einem der offenen Punkte in Abschnitt 7 hängt.
- C11: Der Laborbericht zählt Nebenleistungen nicht zur Rahmennutzung, vor dem nächsten Lauf korrigieren.
