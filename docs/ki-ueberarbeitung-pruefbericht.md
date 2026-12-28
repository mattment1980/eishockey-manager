# K-22 KI-Überarbeitung – unabhängiger Prüfbericht

24.12.2026, Prüf-Chat (nicht am Bau beteiligt). Stand `ce3aa5e6` (Zweig `k22-ki`), davor `6bb0a824`. Beträge in Mio. €.
Grundlage: Code gelesen, Tests, Planrechnung für drei Startwelten (2026/7/11, 162 Vereine) und der Sommer der vorhandenen Testwelt (eine Liga, 14 Vereine). Keine eigene Saison simuliert.

## Urteil

**Noch nicht bereit für die Simulation.** Die Grundidee (Ziel → nötige Stärke → Plätze → Gebote) trägt. Der Planer behandelt aber einen schon gebundenen Kader falsch. Das trifft jeden vierten Verein am ersten Tag; ein Lauf würde vor allem diesen Fehler messen.

## Belegte Funde

**1. Das Planziel stürzt ab, wenn nur wenig Geld fehlt** (schwer) – `club/clubPlan.ts`, `planClub`, Schleife `while (!d.reach || !fits(d, 'from'))`
Reicht das Geld nicht, senkt der Verein sein Ziel. Laufende Verträge werden dadurch aber nicht billiger, nur die erwarteten Einnahmen sinken. Also fehlt danach oft noch mehr, bis zum Notplan 4 Punkte unter Klassenerhalt.
- *Beispiel:* Hamburg (Welt 2026) hat den zweitstärksten Kader der Liga 1. Für das Viertelfinale fehlen 0,38 (7,39 gegen 7,77 Verträge). Ergebnis: Planziel Klassenerhalt, Budget nur noch 6,36, Personal bei 119 % des Rahmens. Das offizielle Saisonziel desselben Vereins heißt „Titel“.
- *Umfang:* 39 von 162 Vereinen starten im Notplan, 26 über 105 % des Rahmens. Vor K-22: keiner über 105 %. Über 105 % drückt die Finanznote (`board.ts`).
- *Selbst verursacht:* Kaufbeuren (Testwelt) plant im Mai 0,29 für den Nachwuchs ein. Im August fehlen 0,04 für die laufenden Verträge, der Verein fällt in den Notplan.
- *Vorschlag:* Ziel und Einnahmen mindestens nach der Stärke des gebundenen Kaders ansetzen. Ziel nur senken, wenn das wirklich Geld spart, sonst Fehlbetrag ausweisen.

**2. Ist der Kader voll, bleibt das Geld liegen** (schwer) – `clubPlan.ts` (`reach`), `planMarket.ts` (nur offene Plätze), `marketAi.ts` (`planned`)
Der Verein füllt früh alle 25 Plätze und darf Spieler nehmen, die einen halben Punkt schwächer sind als geplant. Danach kann er sich bis zum nächsten Frühjahr nicht mehr verbessern. „Aufrüsten auch im August“ (Bauplan 2d) gibt es nur für offene Plätze.
- *Beispiel:* Rosenheim (Testwelt) hat 2,55 Budget und 1,35 Verträge. Wunsch ist das Halbfinale. Weil kein Platz frei ist, senkt der Verein das Ziel auf Pre-Playoffs und lässt 1,05 liegen.
- *Umfang:* Personal ÷ Rahmen im September 80 %, bei Ludwigshafen, Rosenheim und Krefeld 63 %. Vor K-22 in derselben Startwelt 91 % (andere gespielte Saison, daher nur Größenordnung).
- *Zu früh voll:* Zum Saisonende sind im Schnitt schon rund 21 von 25 Plätzen vergeben (`planMarket.ts`: Steht eine Stufe, beginnt die nächste). „Gerüst zuerst, Rest später“ (L7) greift kaum.
- *Vorschlag:* Im Sommer schwache Plätze ersetzen dürfen und in Phase I nur das Gerüst binden.

**3. Falscher Geldalarm im Sommer blockiert den Plan** (mittel, alter Fehler mit neuer Wirkung) – `finance/budget.ts`, `seasonOutlook`
Nach Saisonende sind Mai bis Juli schon gebucht, die Hochrechnung zieht sie noch einmal ab. Ab Stufe 1 füllt der Verein nur noch bis zur Mindestbesetzung (23 statt 25) und investiert nicht.
- *Beispiel:* Am 1. Juni stehen 9 von 14 Vereinen in Stufe 1 oder höher, mit dem echten Konto wären es 5. Krefeld plant den Titel, muss aber wie ein Sanierungsfall handeln: Die im Mai geplanten Ausgaben für Nachwuchs und Ausrüstung entfallen.
- *Vorschlag:* bereits gebuchte Monate nicht noch einmal zählen.

**4. Abfindung ohne Ersatz** (mittel, L25) – `club/endContract.ts`, `endForUpgrade`
Die KI bezahlt den alten Spieler, bevor der neue zugesagt hat. Zwei Vereine können auf denselben Ersatz setzen.
- *Beispiel:* 14 Aufhebungen für 1,09, nur 2-mal kam der gewünschte Ersatz. Lindau zahlt 56 T€ für einen Verteidiger mit 9,6 und bekommt als besten neuen einen mit 8,3. Trotzdem wurden etwa 9 von 14 Plätzen besser.
- *Entschieden:* erst Zusage des Neuen, dann Aufhebung (siehe unten).

**5. Der Mäzen zahlt fast nie** (mittel, L21 und L24) – `clubPlan.ts`, `grantFor`
In allen drei Startwelten zahlen je zehn Mäzene zusammen 0 von möglichen 7,5. Sinkt das Ziel (Fund 1), sinkt auch sein Zuschuss.
- *Beispiel:* Nürnberg, gerechnet mit 4 Mio. Schulden, plant Klassenerhalt und bekommt 0 von möglichen 2,46. Lindau fehlen im August 10 T€, der Mäzen gibt nichts, der Verein fällt in den Notplan.
- *Entschieden:* Der Mäzen springt ein, wenn das Ziel deutlich sinkt (siehe unten).

**6. Favoriten verlieren im Schnitt Sponsorengeld, auch wenn sie normal spielen** (klein, L22) – `board/board.ts`, `goalDiff`
Titelziel heißt Rang 1 bis 2, erreicht ist es erst im Finale. Mit den Chancen aus `FINE` liegt ein Titelkandidat im Mittel 0,8 Stufen unter Ziel (−3,6 % Sponsoren), ein Halbfinal-Kandidat 0,6 (−2,5 %). Das bremst reiche Vereine verdeckt. *Entschieden:* bleibt so (siehe unten).

**7. Kleinere Punkte**
- Fehlende Stärke landet auf den letzten freien Plätzen: Crimmitschau (Liga 2, Klassenerhalt) sucht für die 4. Reihe Stärke 12,7 ab 186 T€, darf je Spieler aber höchstens 80 T€ zahlen (`balanceSlots`; selten, 24 von 1.358 offenen Plätzen).
- Regelverstoß: feste Zahlen in der Logik, z. B. `4000` und `6` (`planMarket.ts`, Kopie aus `marketAi.ts`), `31` Tage (`lead/squad.ts`), `10_000` (`clubPlan.ts`), Fanbasis `55` (`leadInvest.ts`).
- Doppelter Code: Die Bewertung der Kandidaten (Wert minus Kosten plus Zufall) steht fast gleich in `planMarket.ts` und `marketAi.ts`. Besser ein gemeinsamer Helfer.
- Die Tests zum Planen und Ausführen am Markt laufen nur in einer Welt mit einer Liga. Auf- und Abstieg sind damit nicht abgedeckt. Kein Test prüft Notplan oder liegendes Geld.

**8. Die drei Ebenen verwischen** (mittel, Nachtrag 24.12., Stand `9301f867`, nur am Code gelesen)
Nach K-14 (E1) entscheidet die Vereinsführung über Geld und nie über einzelne Spieler, die Kaderplanung über Personen und nie über die Höhe des Geldes, der Trainer über Aufstellung, Taktik und Training. Der Trainer ist sauber getrennt. Zwischen den beiden anderen nicht:
- **Der Vereinsplan wählt Spieler aus** (`club/clubPlan.ts`, `withSwaps`, L36): Ziel, Budget und die Liste der zu ersetzenden Spieler entstehen in einer Rechnung. *Beispiel:* Der Plan sagt nicht „150 T€ für Abfindungen“, sondern „dieser Verteidiger wird ersetzt“.
- **Die Kaderplanung rechnet selbst mit dem Konto** (`club/planMarket.ts`, `cash` = Kontostand minus Reserve minus laufende Abfindungen). Den Betrag sollte die Vereinsführung vorgeben.
- **Zwei von vier Leitlinien wirken mit Kaderplan kaum noch:** Zahlungsbereitschaft (`pay`) und Kaderbreite (`depth`). Das Vereinsfenster (`ClubSheet.tsx`) beschreibt die Zahlungsbereitschaft aber weiter.
- *Umsetzen, vor dem ersten Lauf:* Die Vereinsführung gibt Ziel, Spielerbudget und einen Betrag für Abfindungen vor. Die Kaderplanung macht daraus den Platzplan, wählt die Spieler (auch die Austausche) und meldet zurück, ob das Ziel erreichbar ist. Die Leitlinie Kaderbreite fällt weg (entschieden 24.12., Platzplan und Sparstufe haben ihre Aufgabe übernommen). Die Zahlungsbereitschaft wirkt wieder, als Bietertyp (Regel siehe Entscheidungen).
- *Prüfen:* Das Verhalten soll weitgehend gleich bleiben; Abweichungen auf denselben Startwelten vorher/nachher zeigen.

**9. Reiche Vereine haben mehr Geld, als ihr Ziel kostet** (schwer, Nachtrag 24.12., Stand `b5cb46f2`)
Messung: eine Welt, eine Liga (Liga 2, Startwert 2026), 10 Saisons, 14 Vereine, Freigabe Matthias. Ohne Auf- und Abstieg, daher nur Richtung und Größenordnung.

| Saison | Spielerbudget | Gehälter | Nutzung | Konto, Anteil am Umsatz |
|---|---|---|---|---|
| Start | 24,0 | 22,7 | 95 % | 14 % |
| 2027 | 26,7 | 21,6 | 81 % | 24 % |
| 2031 | 27,2 | 20,4 | 75 % | 25 % |
| 2036 | 33,0 | 21,1 | 64 % | 43 % |

- **Ursache** (`club/clubPlan.ts`, Schleife „nach oben“; `lead/slotPlan.ts`, `strengthForGoal`): Der Verein plant nur die Stärke, die sein Ziel braucht. Über „Titel“ gibt es kein Ziel, und „Titel“ heißt so stark wie die zwei besten Teams heute. Was das Budget darüber hinaus hat, bekommt keine Aufgabe. Das erklärt fast den ganzen Rest (73 von 75 über zehn Saisons). Offene Plätze sind es nicht mehr (0,0 bis 0,9 je Verein), schwächere Spieler auch nicht.
- **Wer:** 65 % des Rests liegen bei Vereinen mit Titelziel, 69 % bei den vier reichsten. Kleine Vereine nutzen 81 bis 95 %. *Beispiel:* Ludwigshafen plant jedes Jahr den Titel, Budget 5,3, Gehälter 2,1 (40 %).
- **Es verstärkt sich selbst:** Der Rest geht aufs Konto, ein Drittel des Überschusses kommt im nächsten Jahr als Budget zurück. Ludwigshafen: Konto 3,5 → 9,1. Die anderen Töpfe sind gesättigt: 2036 bleiben von 11,4 Überschuss 10,2 ohne Verwendung.
- **Mehr Ehrgeiz allein reicht dort nicht:** 25 Spieler der Stärke 13 kosten zum Basispreis 3,8, weniger als das Budget von Ludwigshafen.
- **Zweite, kleinere Ursache:** In 44 von 140 Fällen sinkt das Ziel zwischen Saisonbilanz und September (15,5 vom Rest).
- **Nebenbefund Preise** (nur Verdacht, in dieser Welt überzeichnet): Stärke 8 31 → 17 T€, Stärke 9 48 → 31, Stärke 10 78 → 63, Stärke 12 121 → 130.
  *Ursache:* Wer ohne Angebot geht, zählt als Abschluss bei −25 % (L5). Im Testsommer (Stand `ce3aa5e6`) waren das bei Stärke 8 bis 10 18 von 50 Abschlüssen, ab 12 keiner; die echten Abschlüsse lagen nur rund 2 % unter dem Basispreis.
  *Warum überzeichnet:* Mit nur einer Liga greift der Nachschub nach Lücken (L4, `gapFillers` nur bei `multi`) nicht. Es kommen jedes Jahr fest 36 Neue mit Stärke um 9 dazu, und Schwächere können in keine tiefere Liga. Preise deshalb erst im Lauf mit drei Ligen beurteilen (A20, K3, K4).
- *Entschieden (Matthias 24.12.):* zuerst holen alle Vereine das Maximum aus ihrem Budget, dann messen, erst danach bei Bedarf die Einnahmen oben senken. Dazu das Ziel „Dynastie“; Regeln siehe Entscheidungen.

**Nachprüfung Fund 8 und Vergleichsmessung** (24.12., Stand `6d52905b`)
- **Fund 8 ist behoben** (L40, L41): `club/squadPlan.ts` wählt die Spieler und sieht kein Konto, `club/clubPlan.ts` gibt Stärke und Abfindungsbetrag vor. Kaderbreite entfernt, Anzeige angepasst. Typprüfung und 47 Tests (Ebenen, Markt, Plan, Abstieg, Architektur) grün.
- **Kleiner Rest:** Anträge in der Saison (Kaderplanung) und ihre Bewilligung (Vereinsführung) stehen weiter zusammen in `marketAi.ts`, `aiRound`. Verhalten richtig, nur die Trennung fehlt; nicht dringend.
- **Bietertypen wirken** (gleiche Welt wie Fund 9, 10 Sommer): Verpflichtungen über „bis“ je Verein und Sommer: Mäzen 0,85, Tradition 0,43, Konzern und Ausbildung 0, Aufsteiger 0,05.
- **Nutzung des Budgets ohne Fund 9 noch niedriger:** nach zehn Saisons 58 % statt 64 %, Konto 53 % statt 43 % vom Umsatz. Der Rest entsteht weiter fast ganz über dem Ziel. Eine Welt, daher kein Beleg für eine Verschlechterung durch Fund 8.
- **Ausgangswerte für den Vergleich nach Fund 9:** Nutzung 80 → 58 %, reichster zu ärmstem Verein bei Gehältern 1,9 : 1 und bei Budgets 3,9 : 1 (Mittel über zehn Saisons), 3 verschiedene Meister in 10 Saisons, Ziel sinkt zwischen Bilanz und September in 49 von 140 Fällen.

**10. Nach dem Bau von Fund 9: Die Reichen planen groß, der Markt gibt es nicht her** (24.12., Stand `bd3eaa62`, gleiche Welt wie Fund 9: eine Liga, 10 Saisons)
- **Ergebnis:** Nutzung 85 % im ersten, 64 % im zehnten Sommer (vorher 80 / 58 %). Krefeld und Ludwigshafen im Mittel 52 %, kleine Vereine 84 bis 92 %. Meister: 4 verschiedene in 10 Saisons.
- **Der Plan greift, der Einkauf nicht:** Zur Saisonbilanz planen die drei Reichsten im Mittel Stärke 12,7, im September sind es 11,1 bis 11,4. Der Plan kennt den stärksten Spieler der Liga (`leagueBest`), nicht, wer zu haben ist. Am Saisonende sind alle Spieler ab 12 vergeben, die besten freien Feldspieler haben rund 10,3 bis 10,7.
- **Die Topspieler sind schon da, wo das Geld ist:** Von 21 bis 34 Spielern ab Stärke 12 spielen 71 bis 83 % bei den vier Reichsten.
- **Sie sind zu billig für das viele Geld:** Die 25 besten Spieler der ganzen Liga kosten zusammen 3,4 bis 4,2. Das reichste Budget wächst von 2,6 auf 5,3. Selbst mit allen Topspielern der Liga bliebe Geld übrig. Trotz Überfluss steigt der Preis für Stärke 13 nur von 141 auf 148 T€, weil Gebote am „bis“ (plus höchstens 1,0 Punkte) enden, egal wie viel Geld frei ist.
- **Das Budget wächst durch Erspartes, kaum durch Umsatz:** Ohne die Entnahme aus dem Konto (L14) hätte Krefeld meist 2,6 bis 3,7 statt 3,0 bis 5,2.
- **Einschränkung:** In der Startwelt mit drei Ligen kosten die 25 Besten das 1,5- bis 2-Fache des reichsten Budgets. Am Anfang passt es also. Ob es dort ebenso kippt, zeigt erst ein Lauf mit drei Ligen. In der Ein-Liga-Welt sinkt die Zahl der Spieler ab 12 von 34 auf 23, vermutlich auch, weil starke Neue nur mit mehreren Ligen kommen.
- **Entscheidung Matthias (24.12.):** Freies Geld darf die Gebote höher treiben. Maßstab ist der zusätzliche Nutzen des Spielers für die Mannschaft, keine feste Grenze und keine feste Zahl von Plätzen.
- **Bauauftrag Gebote nach Mehrwert (Matthias 24.12.):**
  1. Höchstgebot = Preis der besten verfügbaren Alternative + was derselbe Zugewinn an Mannschaftsstärke auf anderen Plätzen kosten würde. Zugewinn = Anteil des Platzes an der Mannschaftsstärke (`lineWeights` in `lead/slotPlan.ts`) × Abstand zur Alternative. Gibt es anderswo nichts zu verbessern, begrenzt nur das freie Geld. Alle übrigen Plätze behalten ihr „von“.
  2. Bietertypen (L41) werden ein Anteil am Mehrwert, z. B. nüchtern 80 %, normal 100 %, hitzig 120 %. `BID_OVER`, `BID_COUNT` und die Bindung an `TIER` 1 beim Überbieten entfallen.
  3. Obergrenze je Einzelvertrag steigt von 10–15 % auf 15–20 % des Spielerbudgets (`SQUAD.MAX_CONTRACT`, je nach Absicherung 20 / 17,5 / 15 %). `AI_MONEY.MAX_CONTRACT_SHARE` (12 %, `data/transition.ts`) mitprüfen.
- **Gegenprüfung: Löst das den Geldstau?** Zum größeren Teil, aber nur mit den drei Ergänzungen unten, die fest zum Bauauftrag gehören (abgeleitet aus Code und vorhandenem Lauf, nicht neu gerechnet).
  - *Bedarf:* Die vier Reichsten zahlen ihren Spielern ab Stärke 12 zusammen 2,5 bis 3,9 Mio. Damit ihr freies Geld ohne die Entnahme aus dem Konto aufgeht, müssten diese Gehälter auf das 1,4- bis 2,5-Fache steigen, mit Entnahme auf das 1,5- bis 4,5-Fache.
  - *Obergrenze:* 15 bis 20 % lassen dafür genug Platz (rund 6 bis 13 Mio.), 10 % nicht in allen Jahren (3 bis 5 Mio. gegen 2 bis 9 Mio. frei).
  - **Ergänzung 1, Bietschritt (Teil des Bauauftrags, Matthias 24.12.):** Heute steigt ein Gebot um 7 % je Woche (`SLOT_PLAN.RAISE`). Ein Spieler ab 13 entscheidet nach 20 bis 60 Tagen, also nach 3 bis 8 Schritten: höchstens das 1,2- bis 1,7-Fache. Der Mehrwert würde oft nie erreicht. Besser: gleich so weit erhöhen, dass der Verein vorne liegt, höchstens bis zum Höchstgebot.
  - **Ergänzung 2, Einmalgeld (Teil des Bauauftrags, Matthias 24.12.):** Beim ersten Angebot gilt „Mehrjahresvertrag nur aus dauerhaftem Geld“ (`longLeft`), beim Nachbessern nicht. Mit hohen Geboten entstünden mehrjährige Verpflichtungen aus einmaligem Geld. Die Prüfung muss auch beim Nachbessern gelten, sonst Einjahresvertrag.
  - **Ergänzung 3, Auswahl (Teil des Bauauftrags, Matthias 24.12.):** `limitFor` in `planMarket.ts` lässt Kandidaten über „bis“ gar nicht erst zu. Auch dort muss das neue Höchstgebot gelten, nicht nur beim Nachbessern.
  - *Was bleibt:* Der Preis steigt nur so weit, wie der zweite Bieter mitgeht. Laufende Verträge behalten ihr altes Gehalt, die Wirkung kommt also über zwei bis drei Sommer.
  - *Nebenwirkungen:* Es gibt nicht mehr Stars, sie werden nur teurer; die Reichen werden dadurch kaum stärker. Bei weniger als 8 vergleichbaren Abschlüssen zählt `adaptBasePrices` Spieler bis 1,5 Punkte daneben mit, teure Stars verteuern so auch 11er und 12er. Starke Torhüter werden am teuersten. Auch der Manager muss für Stars mehr zahlen.
- **Prüfung danach (ein Lauf mit drei Ligen, nach Rückfrage):** Nutzung der vier Reichsten je Liga, Kontostand gegen Obergrenze, Gehalt gegen Basispreis je Stärke, Anteil der Spieler ab 12 bei den vier Reichsten, Nutzung und Stärke der mittleren und kleinen Vereine, höchstes Einzelgehalt, verschiedene Meister. Bleibt die Nutzung der Reichen niedrig, folgt Schritt 2 (Einnahmen oben).

**11. Nach dem Bau von Fund 10: Mehr als die Hälfte der Topspieler verlängert ohne Wettbewerb** (schwer, 24.12., Stand `7500407c`, gleiche Welt: eine Liga, 10 Saisons)
- **Ergebnis:** Der Bauauftrag ist umgesetzt (37 Tests der Bereiche und der Architektur grün). Nutzung im zehnten Sommer 86 % (vorher 64 %), die vier Reichsten 76 % (vorher 49 %). Ihr Konto liegt bei 16 statt 28 Mio. Ludwigshafen nutzt im Mittel nur 65 %, Krefeld 84 %. 4 verschiedene Meister.
- **Ursache 1:** `decide` in `club/marketAi.ts` lässt einen Spieler vorzeitig unterschreiben, wenn sein bestes Angebot klar vor dem zweiten liegt (`DECISION.CLEAR_FROM`, `CLEAR_LEAD`). Gibt es kein zweites, zählt es als minus unendlich: Der Vorsprung ist dann immer „klar“. Von 247 Vertragsangeboten an Spieler ab Stärke 12 hatten 151 nur einen Bieter, davon 141 den eigenen Verein. 136 waren nach der ersten Marktrunde entschieden, oft bevor die Rivalen ihre Planung begonnen hatten (Start je Verein zwischen Anfang Oktober und Anfang November). Preis: praktisch die erste Forderung. Mit 3 Bietern steigt das Gebot im Mittel um 31 %, mit 4 um 50 %.
- **Ursache 2:** Jeder Verein bessert nur montags nach, der Spieler entscheidet aber täglich. Wer nach der eigenen Runde überboten wird, kann oft nicht mehr antworten. Ludwigshafen verlor so rund 30 Bieterkämpfe um Spieler ab 11,5, ohne ausgestiegen zu sein, bei im Mittel rund 0,6 Mio. freiem Geld (aus Kaderzahlen abgeleitet). Im Dezember sind die Stars weg, im Herbst ist der Kader voll und 1,5 bis 2 Mio. bleiben übrig.
- **Nicht die Ursache:** Die Obergrenze je Vertrag greift nie, das höchste Einzelgehalt liegt bei 18 % des Budgets. Aussteiger scheitern in 246 von 333 Fällen am Mehrwert, in 87 am freien Geld.
- **Warnzeichen:** Der Basispreis für Stärke 11 steigt in zehn Jahren von 98 auf 157 T€ (vorher 97 auf 101), der für 13 von 142 auf 188. Vereine mit Eskalationsstufe im September: zuletzt 8 von 14 (vorher 3). Mehr Wettbewerb kann das verstärken.
- **Präzisierung zu Ursache 1 (24.12., nachmittags):** Der gemeinsame Starttermin besteht schon: Fremde Vereine dürfen für Spieler unter Vertrag erst ab 1. November bieten (`availability` in `market/offers.ts`, `TRANSFER_WINDOW.PLANNING_MONTH`), der eigene Verein ab seinem Planungspunkt im Oktober. 136 von 247 Fällen waren im Oktober erledigt, 134 davon nur mit Angeboten des eigenen Vereins. Der Stichtag rechnet zwar erst ab 1. November (`decisionDateFor`), die vorzeitige Zusage hebelt das aus.
- *Idee Matthias (offen):* Vereine planen versetzt im Oktober, danach bieten alle gleichzeitig. Dafür dürften Spieler unter Vertrag vor der ersten gemeinsamen Marktrunde im November nicht zusagen, und ein einziges Angebot dürfte auch danach nicht als „klar vorne“ gelten. Das Erstverhandlungsrecht für Eigengewächse (K-18 3f) ist davon getrennt zu entscheiden.
- **Letzte Runde vor dem Stichtag (Vorgabe Matthias 24.12.):** Kein Recht, am Stichtag nachträglich zu überbieten; das würde „niedrig bieten, dann überbieten“ belohnen und passt schlecht zum Multiplayer. Stattdessen Ankündigung „Spieler entscheidet am …“ mit Abstufung, wie der Verein im Rennen liegt, und eine letzte Gelegenheit für alle Bieter. Das Fenster erscheint nur bei eigenen Spielern, die gehen könnten.
- **Weitere Vorgaben Matthias (24.12.):** Der Spieler vergleicht am Ende nur die drei besten Angebote, das belohnt frühes, hohes Bieten. Fünf Stufen: klar vorne, vorne, knapp, hinten, klar hinten. Wie weit die KI nachlegt, hängt von ihrem Bietertyp ab. Vorkaufsrecht für Eigengewächse bis 31. Dezember bleibt.
- **Bauauftrag Ablauf (gilt, sobald Matthias ihn an den Bau-Chat gibt):**
  1. Spieler unter Vertrag sagen frühestens nach der ersten gemeinsamen Marktrunde zu (erster Montag ab 1. November). Ausnahme: Eigengewächse beim Ausbildungsverein.
  2. Vorzeitige Zusage („klar vorne“) nur mit mindestens zwei Angeboten, Eigengewächse im Erstverhandlungsrecht ausgenommen.
  3. Letzte Runde in der Marktrunde vor dem Stichtag: Nur die drei besten Angebote bleiben, neue kommen nicht mehr dazu. Letzte Gebote verdeckt, alle gegen denselben Stand. Keine Antwort = bisheriges Angebot gilt. Überzeugt am Stichtag keines, öffnet der Markt für ihn wieder.
  4. Stufen aus dem Abstand im Nutzen zum besten Rivalen: ab 0,3 klar vorne, ab 0,08 vorne, bis −0,08 knapp, bis −0,3 hinten, darunter klar hinten.
  5. Die KI legt einen Anteil der Luft bis zu ihrem Höchstgebot drauf (Reihenfolge der Stufen wie oben; vorläufige Werte aus dem Test): nüchtern 0 / 0 / 25 / 50 % / steigt aus, normal 0 / 0 / 50 / 100 / 100 %, hitzig 0 / 25 / 75 / 100 / 100 %.
  6. Manager: Fenster nur bei eigenen Spielern und nur, wenn ein anderer Verein mitbietet. Bei fremden Spielern Stand auf der Marktseite. Multiplayer: Frist statt Warten.
  7. Ab Phase II (Saisonbilanz) begrenzt nicht mehr `leagueBest` die offenen Plätze, sondern das tatsächliche Angebot je Gruppe: Jeder verfügbare Spieler zählt nur für einen Platz (stärkster offener Platz = stärkster Verfügbarer, der nächste = der zweitstärkste usw.). Betrifft `squadPlan.ts` (`maxSquad`, `liftPlan`) und `standing` in `planMarket.ts`. Was der Kader so nicht braucht, verteilt `spendSurplus` sofort nach L44 auf Halle, Nachwuchs, Reisen und Ausrüstung, dann Prestige. Phase I im Herbst bleibt wie bisher. Kennzahlen: geplante gegen erreichte Stärke, Rest im September, Ausgaben je Topf, Einnahmen der vier Reichsten über die Jahre.
- **Test in einer Wegwerf-Kopie** (Punkte 1 bis 5, Stand `7500407c`, gleiche Welt, eine Liga, 10 Saisons, nur KI-Vereine):
  - Nutzung der vier Reichsten ab Saison 3 im Mittel 84 % (vorher 75 %), Ludwigshafen über alle Saisons 81 % (vorher 65 %), alle Vereine im zehnten Sommer 92 % (vorher 86 %). Konto der vier Reichsten am Ende 11,7 statt 16,4 Mio.
  - Abschlüsse ab Stärke 12: 131 von 240 mit mindestens zwei Angeboten am Ende. Gehalt gegen Forderung ohne Eigengewächse: ein Angebot 0,98, zwei 1,25, drei 1,43.
  - Kleine und mittlere Vereine: Konto, Stärke und Zahl der Eskalationsstufen über alle Saisons etwa gleich (47 gegen 49 Vereinsjahre). Preis Stärke 13 am Ende 203 statt 188 T€, Stärke 11 160 statt 157 T€.
  - Auffällig: Krefeld wird 6-mal Meister (vorher 4-mal), davon 5-mal in Folge. Ein Lauf, kann Zufall sein.
- **Nicht geprüft:** drei Ligen, weitere Startwelten, Manager und Fenster, Multiplayer, Tests des Pakets mit dem neuen Ablauf. Der Preisanstieg für Stärke 11 (rund 60 % in zehn Jahren) besteht mit und ohne diesen Ablauf und bleibt zu klären.

- **Woher der Rest der vier Reichsten kommt** (Testlauf mit neuem Ablauf, Saisons 3 bis 10, Mittel je Verein: Budget 3,53, übrig 0,55 Mio.):
  - Im Herbst ist fast alles für Gebote und offene Plätze gebunden. Jeder Star geht nur an einen Verein; wer verliert, bekommt das Geld erst zurück, wenn der Markt leer ist. Am Saisonende sind noch 0,86 Mio. frei und rund 6 Plätze offen, die besten freien Feldspieler haben etwa 11. Bis September kommen nur 0,38 Mio. Gehalt dazu.
  - Im Mai plant `liftPlan` weiter mit dem stärksten Spieler der Liga (`leagueBest`, schon Fund 10): Stärke 11,9 geplant, 11,1 erreicht. Das Geld gilt dadurch als für den Kader verplant und fehlt bei der Verteilung nach L44 an Halle, Nachwuchs, Reisen und Ausrüstung.
  - **Entscheidung Matthias (24.12.):** Ab der Saisonbilanz plant die KI nur noch mit Spielern, die wirklich zu haben sind (Punkt 7 im Bauauftrag). Wirkung nicht gerechnet; Risiko: Investitionen der Reichen erhöhen später ihre Einnahmen.

## Entscheidungen von Matthias (24.12.2026) – Übergabe an den Bau-Chat

Bitte als eigene L-Nummern in den Leitfaden übernehmen, soweit noch nicht geschehen (L30 und L31 stehen dort schon).

- **Zu Fund 4 (ergänzt L25):** Die KI hebt einen Vertrag erst auf, wenn der Ersatz fest zugesagt hat.
  *Beim Bau beachten:* Die Abfindung muss schon beim Gebot zurückgelegt sein, sonst hat der Verein am Ende beide Spieler.
- **Zu Fund 5 (ändert L21):** Der Mäzen springt ein, wenn das Saisonziel um zwei oder mehr Stufen sinken oder auf Klassenerhalt fallen würde. Er zahlt dann so viel, dass es nur **eine Stufe unter dem ursprünglichen Ziel** (Wunschziel) liegt.
  *Beispiele:* Wunsch Titel, Geld nur für Pre-Playoffs → er zahlt bis zum Halbfinale. Wunsch Halbfinale, Geld nur für Klassenerhalt → bis zum Viertelfinale. Sinkt das Ziel nur um eine Stufe, etwa von Halbfinale auf Viertelfinale, zahlt er nichts.
  *Beim Bau beachten:* erst nach Fund 1 bauen, sonst löst der Zielabsturz die Zahlung aus. L24 und der Höchstbetrag bleiben.
  *Sonderfälle (entschieden):* a) Wunsch Pre-Playoffs, Geld nur für Klassenerhalt: Er zahlt bis zu den Pre-Playoffs. b) Er zahlt nur, was er kann: Reicht sein Höchstbetrag nicht ganz, zahlt er für so viele Stufen, wie es reicht; reicht es für keine, zahlt er nichts.

- **Zu Fund 6 (bestätigt L22):** Die Regel bleibt, wie sie ist. Dass Favoriten im Schnitt etwas Sponsorengeld verlieren (Titelziel rund −3,6 %, Halbfinale rund −2,5 %), ist gewollt und bremst die Schere oben (L15). Kein Umbau, nur im Leitfaden als bewusste Folge festhalten; im Lauf mit K15 messen.

- **Zu Fund 8 (ergänzt L8, ersetzt die alte Leitlinie Zahlungsbereitschaft): drei Bietertypen.** Sie bestimmen, wann ein KI-Verein aussteigt:

  | Typ | Steigt aus | Charakter (Risikofreude) | Spieler über „bis“ je Sommer |
  |---|---|---|---|
  | nüchtern | bei „bis“ | vorsichtig: Konzern, Ausbildung, Aufsteiger | 0 |
  | normal | etwas über „bis“ | mittel: Tradition | höchstens 1 |
  | hitzig | deutlich über „bis“ | risikofreudig: Mäzen | höchstens 2 |

  *Regeln:* Über „bis“ geht es nur auf den 11 Gerüstplätzen und nur im Wettbewerb. Unter Druck (wenig Vertrauen des Vorstands) rückt ein Verein eine Stufe hoch, das ergibt Panikkäufe. Ab Sparstufe 1 ist jeder nüchtern. Wie bisher gelten die Grenze je Vertrag und das „von“ der anderen Plätze; das Geld fehlt also in der Breite.
  *Ebenen:* Den Typ setzt die Vereinsführung als Leitlinie, die Kaderplanung wählt den Spieler.
  *Startwerte, Vorschlag Prüf-Chat (nach `config/`):* „etwas“ = Basispreis eines 0,5 Punkte stärkeren Spielers als bei „bis“, „deutlich“ = 1,0 Punkte. Druck = Vertrauen unter 45 (`LEAD.TASK_BELOW`).
  *Anzeige:* Das Vereinsfenster nennt den Bietertyp in Worten, ohne Zahlen.
  *Im Lauf messen:* Preise der Topspieler (A20), Zahl der Abschlüsse über „bis“ je Typ, Tabellenplatz gegen Budgetrang je Vereinstyp (K10).

- **Zu Fund 9, Kader aus dem Budget statt nur aus dem Ziel** (Idee Matthias 24.12.; ersetzt das stufenweise Hochplanen aus L19, ändert L16). Gilt für alle Vereine, in drei Schritten:
  1. **Mindestkader für das Ziel, mit kleiner Absicherung:** nötige Stärke wie heute (Schnitt der Vereine auf den Zielplätzen) plus ein kleiner Puffer, weil im Sommer alle aufrüsten.
  2. **Rest nach Lage aufteilen (Vereinsführung).** Anteile statt Reihenfolge:

     | Lage | Kader | Halle/Geschäftsstelle | Nachwuchs |
     |---|---|---|---|
     | Win now | 70 % | 20 % | 10 % |
     | Win tomorrow | 30 % | 20 % | 50 % |
     | Build | 30 % | 50 % | 20 % |
     | Survive | erst Reserve, dann alles | – | – |
     | Dynastie | 100 % | – | – |

     Findet ein Topf nichts Lohnendes (Grenzen wie in L16), geht sein Geld in den Kader.
  3. **Maximum herausholen (Kaderplanung):** Die Zielstärke steigt so weit, wie Kadergeld und Markt es hergeben, auch über den Titel hinaus. Einen festen Vorsprung auf Rivalen gibt es nicht; das Wettrüsten entsteht von selbst.

  *Startwerte (nach `config/`):* Puffer 0,2 Punkte (Vorschlag Prüf-Chat), Anteile wie oben.
  *Beim Bau beachten:* Das offizielle Ziel kommt weiter aus L34; mehr Stärke als nötig hebt es nicht automatisch. Einmalgeld nur in einjährige Verträge (L13). Reicht das Geld nicht für Schritt 1, gelten L31 und L32. Ein voller Kader darf das Maximum nicht verhindern: Austausch (L36) auch für Schritt 3 zulassen, sonst kehrt Fund 2 zurück. Schritt 2 gehört zur Vereinsführung, Schritt 1 und 3 zur Kaderplanung (Fund 8).
  *Bekannter Nachteil:* Die Schere geht auf. Im Testlauf Gehälter reichster zu ärmster Verein rund 2 : 1, bei voller Nutzung der Budgets rund 4 : 1. Die Einnahmen oben zu senken wird danach wahrscheinlich nötig.
- **Zu Fund 9, Ziel „Dynastie“ über dem Titel (Idee Matthias):**

  | Verein | Vorstand ruft Dynastie aus | Stil |
  |---|---|---|
  | Mäzen | nach 1 Titel | Stars, überbietet (hitzig) |
  | Tradition | nach 2 Titeln in 3 Jahren | ausgewogen (normal) |
  | Konzern | nach 2 Titeln in 3 Jahren | stark bis in die 4. Reihe, überbietet nicht (nüchtern) |
  | Ausbildung, Aufsteiger | nie | bleiben beim Titel |

  *Start:* nur, wenn der Verein sich den Mindestkader für den Titel leisten kann. *Forderung:* Der Vorstand verlangt jedes Jahr den Titel und stellt den Kader über alles andere (100 % des freien Geldes). Mit jedem weiteren Titel steigt der Vertrauensverlust beim Scheitern. *Ende:* Verpasst der Verein das Finale, ist die Dynastie vorbei. Das kostet Vertrauen, das Ziel ist wieder „Titel“, und für eine neue zählen nur neue Titel.
  *Gilt für KI und Manager gleich:* Auch beim Manager fordert der Vorstand nach Titeln mehr.
  *Vorschläge Prüf-Chat für den Bau:* Titel zählen nur in der heutigen Liga. Bei den Sponsoren (L22) zählt „Dynastie“ wie „Titel“, sonst wird Erfolg bestraft.
  *Beim Bau beachten:* `Goal` und die Zielstufen werden an vielen Stellen gelesen (`GOAL_RANKS`, `GOAL_PLACE`, `GOAL_LEVEL`, Prämien, Lage „Win now“, Texte). Erst die Tabelle „Wert → Stelle → Folge“ vorlegen. Alternative: „Titel“ bleibt das Ziel, die Dynastie ist ein eigener Zustand am Verein. Neue Meldung: Matthias fragen, ob ein Fenster kommt.
  *Im Lauf messen:* Nutzung des Spielerbudgets (A1, A4), verschiedene Meister in 10 Saisons je Liga, Länge der Dynastien, Preise der Topspieler (A20), Konto der Reichen (A3), Ausgaben der Titelkandidaten für Halle, Geschäftsstelle und Nachwuchs (bleibt dafür noch Geld?).
  *Danach, nur bei Bedarf:* Einnahmen oben senken (Schritt 2 der Entscheidung).

## Verdacht (nicht belegt)

- **Nach fünf bis zehn Saisons:** Reiche Vereine horten wieder Geld. Jedes Jahr bleibt Budget übrig, und der nächste Plan kann es wieder nicht ausgeben (Fund 2). Ludwigshafen: Hochrechnung 4,5 bei Obergrenze 1,2.
- **Gehälter im Mittelfeld fallen weiter:** Basispreis bei Stärke 9 in gut einem Jahr 48 → 44 T€, bei 10 75 → 69 T€, bei 12 stabil. Ursache wohl: Viele Abgänge zählen mit −25 %. Eine Welt, ein Jahr.
- **Auf- und Absteiger** treffen Fund 1 und 2 besonders: Ihr Kader ist im Mai schon weitgehend für die alte Liga gefüllt.
- **Halle und Geschäftsstelle** kommen zu kurz, weil das nächsthöhere Ziel immer zuerst Geld bekommt (L16, L19).
- **Mäzen beim Manager:** Wer vor dem 1. August sein Konto leert, bekommt nach L21 eher Zuschuss. Sparen wird bestraft. Mit der neuen Mäzen-Regel noch einmal prüfen.
- **Überbieten zu großzügig:** Über „bis“ gehen soll ein Verein nur für einen unbedingt gewollten Spieler (L8). Im Code dürfen es alle 11 Gerüstplätze, bis zur Grenze je Vertrag und solange die anderen Plätze ihr „von“ behalten (`planMarket.ts`, Nachbessern). Wirkung auf die Preise nicht gemessen. Wird mit den Bietertypen behoben (Entscheidung zu Fund 8).
- **Kaum Ersatz bei Verletzungen ab Oktober:** Mit Phase I plant die KI nur noch die nächste Saison (`marketAi.ts`, `aiRound`: `continue`). Sofort verpflichtet sie dann nur Vereinslose, wenn sie unter die Mindestbesetzung fällt (`startOf`). Vorher ähnlich, beginnt jetzt aber eher früher (1. bis 31. Oktober statt ab 15. Oktober).

## Was gut ist

Typprüfung und alle Tests sind grün (777 bestanden, 4 übersprungen), der Architekturtest ohne Ausnahme. Geld- und Platzplan sind sauber getrennt, die Preisfehler B-39 und B-40 gut gelöst.

## Nicht geprüft

Ganze Saisons und Langzeitwirkung, Auf- und Abstieg im Ablauf, Oberfläche im Browser, Rechenzeit mit drei Ligen, Rückkehr aus dem Ausland, U23 und Förderlizenz, Kennzahlen aus `check:full`, DEL-Bänder.

## Empfohlene Reihenfolge

1. Fund 1 bis 3 beheben, je ein Test dazu. 2. Fund 4 und 5 wie entschieden bauen, Fund 7 mit erledigen, Fund 8 vor dem ersten Lauf umbauen (von Matthias zugestimmt), danach Fund 9 (Kader aus dem Budget, Anteile nach Lage, Dynastie), auch vor dem ersten Lauf, Fund 6 nur im Leitfaden festhalten. Zu jedem Verdacht entweder am Code klären oder eine Kennzahl im Lauf festlegen. 3. Startwelten neu rechnen: Notplan höchstens 1 von 14 (K11), niemand über 105 %. 4. Dann erst Lauf S5-L1, mit Auf- und Abstieg.
