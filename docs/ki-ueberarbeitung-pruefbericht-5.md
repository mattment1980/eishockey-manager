# K-22 KI-Überarbeitung – fünfter Prüfbericht (Test-Check durch Sabotage)

Prüf-Chat 5, 25.12.2026. Geprüft: Zweig `k22-ki`, Stand `435930c0` (Regeln L1–L69). Auftrag: `ki-ueberarbeitung-pruefauftrag-5.md`.
Kein Code auf dem Zweig geändert, keine Simulation gestartet, kein Deploy. Diffs und Testausgaben je Eingriff: `ki-ueberarbeitung-pruefbericht-5-eingriffe.md`.

## 1. Urteil

**Reicht das Netz für den kurzen Lauf S5-L2a? Nein.** Es fehlt aber wenig:

1. Fehler 1 unten beheben (eine Zeile). Er verfälscht Kader und Gehälter im Lauf.
2. Test 1 bis 3 aus Abschnitt 4 nachbauen. Ohne sie ist nicht belegt, dass Regressionsprüfung und Zielzeilen richtig rechnen.

Die übrigen Tests können vor S5-L2 folgen.

**Entscheidung Matthias (25.12.2026, Variante C):** beide Fehler, alle zehn Tests und die zwei Schärfungen vor S5-L2a, dazu ein gemeinsamer Testsommer. Die volle Testsuite läuft dadurch nur einmal.

**Wo das Netz hält:** Finanzplan (L59, L65, L68), Personal (L69), letzte Runde (L49), Abstieg (L28, L29, L58). Dort wurden fast alle Eingriffe aus dem richtigen Grund rot.
**Wo es Löcher hat:** Regressionsprüfung (4 von 4 Eingriffen blind), Regeln für den Manager-Verein (9 von 9 blind), Bieten am Markt, Zustand über den 1. August hinweg.

## 2. Echte Fehler im heutigen Code

### Fehler 1: Ausstieg beim Nachbessern lässt den Austausch hängen (L30, L36, K48) – vor S5-L2a beheben

- **Wo:** `club/planMarket.ts`, `planRound`, Zeile 195 (`withdrawOffer`).
- **Was passiert:** Ein Verein will Spieler A ersetzen und bietet für B. Beim Nachbessern steigt er bei B aus. Im Plan steht weiter „B ersetzt A“. In derselben Runde bietet er für C auf dem frei gewordenen Platz, ohne dass C mit A verknüpft wird. C sagt zu, der Vertrag von A wird nie aufgehoben.
- **Beispiel (Testsommer, eine Liga):** Crimmitschau bietet am 24.05. für `p1i` als Ersatz für Schuster. Am 31.05. steigt der Verein aus und bietet für `p58`. Der sagt am 13.07. zu, Schuster bleibt mit Vertrag bis 2028. Am 31. Juli stehen 26 Spieler auf 25 Plätzen. Krefeld ebenso: 26 Spieler, zwei nicht aufgehobene Verträge (87.000 € und 43.500 €), 15.107 € über dem Budget.
- **Umfang:** 2 von 14 Vereinen im Testsommer. In S5-L1 stand dafür 1 Verstoß bei 19 Fällen, in S5-L1b 0 bei 12.
- **Vorschlag:** beim Rückzug den Austausch auf „kein Ersatz“ zurücksetzen, wie es `finalBids` schon tut (Prüfbericht 2, Fund 6; dort wurde nur die letzte Runde repariert). In der Kopie ausprobiert: 0 statt 2 Vereine.
- **Netz:** Die Kennzahl K48 zeigt den Fehler rot. Ein Test dafür fehlt.

### Fehler 2: Laden eines Spielstands stellt gestrichenes Personal wieder ein (L69) – vor dem Deploy beheben

- **Wo:** `ensureStaff` (`data/generator.ts`), beim Laden aufgerufen über `ensureChemistry` (`data/io.ts`).
- **Was passiert:** Der Verein streicht am 1. August Stellen und merkt sich das am Plan (`staffCut`). Im Oktober ersetzt der Plan der nächsten Saison den alten, der Vermerk ist weg. Wer danach lädt, füllt die Stellen sofort wieder auf.
- **Beispiel (Startwelt 2026, Spielergehälter ×1,6, damit der Verein sparen muss, im Oktober wieder normal):** Kassel streicht 153.000 € und hat nach dem Laden wieder Sponsorenmanager, Geschäftsführer und Zeugwart für 193.000 €.
- **Umfang:** im gestellten Fall alle 54 Vereine, im Mittel 157.000 € je Verein. Im Spiel jeder Verein, der im Sommer gestrichen hat und im Oktober nicht weiter streicht. Der Messlauf lädt keine Spielstände und ist nicht betroffen.
- **Vorschlag:** beim Laden keine Zusatzstellen besetzen, nur im Sommer.

## 3. Quote

97 Eingriffe, davon einer nur als Beweis, dass die Kopie rot werden kann (24 statt 25 Plätze: rot). 3 weitere ändern im Spiel nichts und zählen nicht. Bleiben **93**:

| Urteil | Zahl | Anteil |
|---|---|---|
| gefangen | 46 | 49 % |
| nur im Lauf | 5 | 5 % |
| **blind** | **42** | **45 %** |

**Einordnung:** Die Quote ist kein Maß für den ganzen Code. Meine eigenen 20 Eingriffe zielen bewusst auf schwache Stellen. 9 der 42 blinden zeigten in beiden Testwelten keine Wirkung auf Kader und Konten (12a, 18b, 18g, 19a, 19c, 19e, E01, E09, E11).

**So geprüft:**
- Ohne Eingriff: volle Suite grün, 908 Tests.
- Jeder Eingriff einzeln gegen die K-22-Tests und die Regressionstests, mit festen Testwelten. Eingriffe am Labor gegen die vier Dateien, die das Labor prüfen.
- Alles, was grün blieb, gebündelt mit neu erzeugten Testwelten. Messung und Manager gegen die volle Suite: 0 rot. Der Rest gegen die Suite ohne 18 Dateien zu Engine, Training, Oberfläche und Architektur: 4 Tests rot. Keiner davon prüft eine der verletzten Regeln; sie brauchen einen bestimmten Fall in der Testwelt, und die Eingriffe hatten sie verschoben. Welcher Eingriff im Bündel sie auslöste, ist nicht aufgelöst.
- Kennzahlen: ein gespielter **Sommer** mit drei Ligen je Eingriff, ohne Saison. Ob sich eine Ampel über zehn Saisons bewegt, ist daraus nur abgeschätzt.

### Alle Eingriffe

Werte „a → b“: heutiger Stand gegen Eingriff im selben Testsommer.

| Nr. | Eingriff | Test rot | Kennzahl, Folge | Urteil |
|---|---|---|---|---|
| 01 | Sozialabgaben beim Umrechnen in Gehälter weggelassen | `k22-abgang`; `k22-saisonkosten` |  | gefangen |
| 02a | Rücklage L68 doppelt abgezogen | `k22-saisonkosten` |  | gefangen |
| 02b | Rücklage L68 gar nicht abgezogen | `k22-saisonkosten` |  | gefangen |
| 03 | Untergrenze ignoriert, wenn das Konto die Lücke deckt | `k22-plan` | nur über die Sammelgrenze 22 % (21 statt 11 Vereine), der Test zur Untergrenze selbst blieb grün | gefangen |
| 04a | Playoffs eine Runde zu hoch (Chance je Runde) | `k22-kosten`; `k22-playoffplan` |  | gefangen |
| 04b | Halbfinal-Heimspiele mit der Chance des Viertelfinals | `k22-playoffplan` |  | gefangen |
| 05 | Mäzen zahlt immer den Höchstbetrag | `k22-einnahmen` |  | gefangen |
| 06a | Augustverteilung verteilt das Mai-Geld noch einmal | `k22-ablauf` |  | gefangen |
| 06b | ausgegebenes Geld bleibt im Plan als übrig stehen | keiner | `planRound` rechnet `spare` danach neu; der Eingriff ändert nichts | ohne Wirkung |
| 07a | Co-Trainer nur im Plan streichbar | `k22-personal` |  | gefangen |
| 07b | Co-Trainer nur beim Saisonwechsel streichbar | `k22-personal` |  | gefangen |
| 07c | Co-Trainer an beiden Stellen streichbar | keiner | `kmStaff` vergleicht Plan mit bezahlt, beide irren gleich | **blind** |
| 08 | Lücke gegen die Mitte der Spannen | `k22-nachwuchs` |  | gefangen |
| 09a | verkündetes Ziel eine Stufe über dem Planziel | `k22-planziel` |  | gefangen |
| 09b | Planziel bei fehlendem Geld eine Stufe zu hoch | `k22-planziel` |  | gefangen |
| 10a | ein verfügbarer Spieler zählt für mehrere offene Plätze | `k22-ablauf` |  | gefangen |
| 10b | Vorrat zählt Spieler, die schon anderswo unterschrieben haben | keiner | `ksSwapDone` 57 → 32 % (Ziel ab 50), eine Liga, ein Sommer | nur im Lauf |
| 10c | ein Spieler besetzt zwei Plätze | `k22-plan` | nur die Plan-, Ziel- und Messtests gelaufen | gefangen |
| 11a | Höchstgebot beim Nachbessern ignoriert | keiner | `ksOver25` L1 7,9 → 5,8 %, `ksTopShare` bleibt 0 | **blind** |
| 11b | Höchstgebot beim ersten Gebot ignoriert | keiner | `ksOver25` L1 7,9 → 6,9 %, `ksOver100` bleibt 0 | **blind** |
| 11c | hitzige Bieter ohne Grenze | `k22-gebote` |  | gefangen |
| 11d | keine Grenze je Einzelvertrag | keiner | `ksTopShare` bleibt 0 in allen Ligen | **blind** |
| 12a | Zusage vor der ersten gemeinsamen Marktrunde | keiner | keine; für KI-Vereine ohne Wirkung, betrifft Gebote des Managers am 1. bis 7. November | **blind** |
| 12b | neuer Verein in der letzten Runde zugelassen | `k22-ablauf` |  | gefangen |
| 13 | Vertrag endet, obwohl der Ersatz absagt | `k22-markt` |  | gefangen |
| 14a | Abgänge ohne Angebot senken den Basispreis nicht | `k22-preise` |  | gefangen |
| 14b | Rabatte zählen als Unterbieten (dealValue) | `k22-preise` |  | gefangen |
| 14c | Rabatte zählen als Unterbieten (Aufruf bei der Unterschrift) | keiner | `ksRatio` rechnet selbst mit `dealValue`, sieht es nicht; Preisverlauf A20 erst über Jahre, nicht abschätzbar | **blind** |
| 15a | Nachschub rechnet Vereinslose nicht gegen | `k22-preise` |  | gefangen |
| 15b | Nachschub auch bei schlechten Abschlüssen voll | `k22-preise` | hängt an 4 Spielern (273 gegen 269); mit anderen Startwelten ist der Test auch ohne Eingriff rot | gefangen |
| 16a | verfallene Vorverträge zählen: rosterCount | `k22-abstieg` |  | gefangen |
| 16b | verfallene Vorverträge zählen: Kadergrenze (rosterCounts) | `k22-abstieg` |  | gefangen |
| 16c | verfallene Vorverträge zählen: Rolle (rosterOverall) | `k22-abstieg` |  | gefangen |
| 16d | verfallene Vorverträge zählen: Kaderfilter der KI-Runde | keiner | Zweig wird mit Kaderplan nie erreicht | ohne Wirkung |
| 17a | Abstiegsgefahr endet mit der Hauptrunde | `k22-abstieg`; `k22-messung` |  | gefangen |
| 17b | Klausel wirkt trotz moveKnown | `k22-abstieg` |  | gefangen |
| 18a | Zwischenspeicher Kadergrenze ohne movesKey | `k22-abstieg` |  | gefangen |
| 18b | Zwischenspeicher Rolle ohne movesKey | keiner | keine; in beiden Testwelten ohne Wirkung | **blind** |
| 18c | Stärkerang merkt sich Spieler nicht als Schlüssel | `k22-tempo` |  | gefangen |
| 18d | Abstiegsgefahr bleibt über den Tag hinaus gemerkt (Schlüssel Monat statt Tag) | keiner | der Speicher hängt schon an der Tabelle (`competitions`) und verfällt mit ihr | ohne Wirkung |
| 18e | Abstiegsgefahr: Schlüssel ohne Tabelle (competitions) | `k22-abstieg` |  | gefangen |
| 18f | jede Vereinsänderung gilt als reine Planänderung (clubsKey) | `k22-tempo` |  | gefangen |
| 18g | Vorrat am Markt: Schlüssel ohne Saisonende (seasonClosed) | keiner | keine; in beiden Testwelten ohne Wirkung | **blind** |
| 19a | lead.asked wird zum 1. August nicht geleert | keiner | `kmSeasonPlan` bleibt bei 1: geplant und gezählt steigen gemeinsam; am 1. August behalten 10 von 14 Vereinen die alte Liste | **blind** |
| 19b | lead.askedPaid wird zum 1. August nicht geleert | `k22-saisonkosten` |  | gefangen |
| 19c | staffCut geht am 1. August verloren | keiner | keine; wirkt erst beim Laden eines Spielstands (echter Fehler 2) | **blind** |
| 19d | moveKnown wird bei der Unterschrift nicht gesetzt | `k22-abstieg` |  | gefangen |
| 19e | finals bleibt nach der Unterschrift stehen | keiner | keine; in beiden Testwelten ohne Wirkung | **blind** |
| 19f | Planziel (announced) geht beim Plan am 1. August verloren | keiner | L35 ist komplett tot: `kmLowered`, `ksGoalDown`, `ksTrust`, `ksTrustBig` zeigen „keine Daten“ statt rot | **blind** |
| 19g | youthCut geht mit dem Augustplan verloren | keiner | `ksRest` 4,4 → 3,4 %, bleibt grün; `ksFlip` erst über Jahre | **blind** |
| 20a | Aufhebungsvertrag nur für die KI | keiner | keine: Im Labor gibt es keinen Manager-Verein | **blind** |
| 20b | Abfindung kostet den Manager nichts | keiner | keine: Im Labor gibt es keinen Manager-Verein | **blind** |
| 20c | Talente aus der Akademie des Managers hören nicht auf | keiner | keine: Im Labor gibt es keinen Manager-Verein | **blind** |
| 20d | verfehltes Planziel kostet nur die KI Vertrauen | keiner | keine: Im Labor gibt es keinen Manager-Verein | **blind** |
| 20e | Klausel nach dem Abstieg (moveKnown) nur bei der KI geschützt | keiner | keine: Im Labor gibt es keinen Manager-Verein | **blind** |
| 20f | Augustplan ändert den Gehaltsrahmen des Managers | keiner | keine: Im Labor gibt es keinen Manager-Verein | **blind** |
| 20g | Final- und Meisterprämien fehlen im Budget des Managers | keiner | keine: Im Labor gibt es keinen Manager-Verein | **blind** |
| 20h | Mannschaftsprämie fehlt im Budget des Managers | keiner | keine: Im Labor gibt es keinen Manager-Verein | **blind** |
| 21a | kmUseSep rechnet mit dem 31. Juli (falscher Stichtag) | `k22-messung` |  | gefangen |
| 21b | kmOverSep: Gehälter und Budget vertauscht | `k22-messung` |  | gefangen |
| 21c | kmPlanMed: Vorzeichen (Plan minus Konto) | keiner | Band −3 bis +3 ist symmetrisch | **blind** |
| 21d | kmPlanMed/kmPlanLow: erwartetes Konto ohne die Rücklage L68 | keiner | verschiebt `kmPlanMed` um die Rücklage (Ziel höchstens 3 % vom Umsatz) | **blind** |
| 21e | kmLower misst gegen die Obergrenze | keiner | `kmLower` läge weit über 40 %, weil die Obergrenze höher liegt (abgeschätzt) | nur im Lauf |
| 21f | ksBonus: Zähler und Nenner vertauscht | keiner | Band 0,9 bis 1,1 ist fast symmetrisch: aus 0,95 wird 1,05 | **blind** |
| 21g | Absteigerzeilen zählen die Aufsteiger (falsche Liga) | `k22-messung` |  | gefangen |
| 21h | ksRest geteilt durch das Falsche (Zähler/Nenner vertauscht) | `k22-messung` |  | gefangen |
| 21i | ksGoalDown gegen das Planziel im August statt im Mai | `k22-messung` |  | gefangen |
| 21j | kmSurplus mit Zuschüssen im Umsatz (falscher Nenner) | keiner | Zuschüsse sind klein, der Überschuss sinkt nur um Bruchteile | **blind** |
| 21k | kmMinus zählt Vereine im Plus | `k22-messung` |  | gefangen |
| 21l | ksSlots zählt die geplanten statt der belegten Plätze | `k22-messung` |  | gefangen |
| 22a | k22-aus ohne SALARY.GOALIE | `k22-messung` |  | gefangen |
| 22b | k22-aus ohne MARKET_VALUE.SPREAD | `k22-messung` |  | gefangen |
| 22c | Regression: Saisons um eins verschoben | keiner | die Prüfung selbst ist kaputt | **blind** |
| 22d | Regression: Welten vertauscht zugeordnet | keiner | die Prüfung selbst ist kaputt | **blind** |
| 22e | Regression: verschobene Zeilen nie gemeldet | keiner | meldet nie eine Verschiebung | **blind** |
| 22f | Regression: schlechtere Ampel nie gemeldet | keiner | meldet nie eine schlechtere Ampel | **blind** |
| E01 | Abfindung nach vollzogenem Austausch nicht vom freigegebenen Betrag abgezogen | keiner | keine; in beiden Testwelten ohne Wirkung (kaum zwei Austausche je Verein) | **blind** |
| E02 | Mehrjahresvertrag aus Einjahresgeld (erstes Gebot) | keiner | feste Regel „Mehrjahresverträge über dem dauerhaften Geld“; in beiden Testwelten kam der Fall nicht vor | nur im Lauf |
| E03 | Mehrjahresvertrag aus Einjahresgeld (letztes Gebot) | keiner | wie E02 | nur im Lauf |
| E04 | Vereine planen mit Gewichten des endgültigen Ziels (Kader 60 %) | keiner | `kmLowered` L3 0 → 19 % (Ziel bis 20) | **blind** |
| E05 | Absteiger planen im Mai mit den Stärken der alten Liga | keiner | `ksDownAuto` wird sogar besser: 8 → 1 | **blind** |
| E06 | Mäzenzuschuss: Buchung folgt nicht dem Plan | keiner | Zuschüsse 540 → 700 T€, kein Band dafür | **blind** |
| E07 | Mannschaftsprämie und Lager fehlen im erwarteten Kontostand | keiner | erwartetes Konto +3,2 Mio. € über 54 Vereine; `kmPlanMed` verschiebt sich, bleibt nach Überschlag im Band | **blind** |
| E08 | offene Plätze geben ihr „von“ frei (Gerüst darf alles ausgeben) | keiner | `kmUseJul` L1 95 → 99 %, `ksOver25` L1 7,9 → 4,6 %, alles grün | **blind** |
| E09 | jüngste Saison zählt beim Sponsorenerfolg am wenigsten | keiner | `ksSponsor` misst nur den Schnitt aller Vereine | **blind** |
| E10 | Sparstufe 1: Verein füllt über die Mindestbesetzung | keiner | `kmLowered` steigt leicht | **blind** |
| E11 | Karriereende erst mit 32 (Grenze um eins) | keiner | keine Zeile für das Alter beim Karriereende | **blind** |
| E12 | Umplanung im August: Abzug für Halle und Nachwuchs fehlt im Gehaltsrahmen | `k22-ablauf` |  | gefangen |
| E13 | Antrag zählt als bezahlt, solange der Spieler irgendwo unter Vertrag steht | `k22-saisonkosten` |  | gefangen |
| E14 | Sponsoren der Absteiger: Angebote nach der alten Liga (L42) | keiner | `ksRest` L2 4,4 → 8,8 % (Ziel bis 5) | nur im Lauf |
| E15 | Eskalierter Verein plant nicht neu | keiner | `ksShort` hat kein Ziel | **blind** |
| E16 | Pflichtplätze ab Juli werden nicht gefüllt (L38) | keiner | Zuteilungen je Verein 0,54 → 1,06: nur gelb; `ksDownAuto` L2 8 → 16, war schon vorher rot | **blind** |
| E17 | Dynastie: Vertrauensverlust nur bei der KI | keiner | keine: Im Labor gibt es keinen Manager-Verein | **blind** |
| E18 | Austausch bricht die U23-Regel (Prüfung entfällt) | keiner | `ksOver100` wird besser, sonst kaum Wirkung | **blind** |
| E19 | Rücklage auch in der Sparstufe | `k22-saisonkosten` |  | gefangen |
| E20 | Ersatz für Abgänge: auch deutlich schwächere (Vorzeichen) | `k22-abgang` |  | gefangen |

## 4. Tests zum Nachbauen

Größter Schaden zuerst. Test 1 bis 3 vor S5-L2a.

| Nr. | Aufbau | Prüft | Fängt |
|---|---|---|---|
| 1 | Testsommer Tag für Tag | Kein Austausch zeigt auf einen Spieler, für den der Verein kein Gebot mehr hat; nach einem Austausch nie mehr als 25 Spieler | Fehler 1 |
| 2 | Vier gestellte Läufe mit ungleichen Werten je Welt und Saison, daraus eine Basis | Gleicher Lauf: 0 Verschiebungen; ein Wert in allen Welten erhöht: genau diese Zeile; Ampel schlechter: gemeldet; eine Saison mehr ändert nichts | 22c–f |
| 3 | Gestellte Geldzeilen mit **ungleichen** Zahlen (Konto weit unter Plan, Boni 60 geplant und 100 gebucht, Zuschuss 30 %, Rücklage) | genauer Wert und Vorzeichen von `kmPlanMed`, `kmLower`, `ksBonus`, `kmSurplus` | 21c–f, 21j |
| 4 | Welt mit Manager-Verein, Planziel Titel, dazu Abstieg und Unterschrift danach | Vertrauen −3 je Stufe; Aufhebung geht und kostet; Klausel ist geschützt; Dynastie kostet Vertrauen | 20a, b, d, e, E17 |
| 5 | Manager-Verein mit Finalprämie im Vertrag, 14. auf 15. August | Prämien senken sein Budget; der Augustplan lässt seinen Gehaltsrahmen stehen; Talente aus seiner Akademie hören auf | 20c, f, g, h |
| 6 | Verein mit Vermerken im Plan vom Mai, Saisonwechsel, dann 15. August | `announced`, `staffCut`, `youthCut` überleben beide Termine; `lead.asked` ist leer | 19a, c, f, g |
| 7 | Ein Star, ein Verein, ein Mitbieter, kein dauerhaftes Geld frei | Gebot höchstens Höchstgebot und Vertragsgrenze; übrige Plätze behalten ihr „von“; nur ein Einjahresvertrag | 11a, b, d, E02, E03, E08 |
| 8 | Startwelt im Mai mit Absteiger und Mäzen | Plan mit `GOAL_WEIGHTS.PLAN` und den Stärken der neuen Liga; gebuchter Zuschuss = Plan; erwartetes Konto enthält Prämie und Lager | E04–E07 |
| 9 | Verein in Sparstufe 1 und einer mit Lücke am 1. Juli | Neuer Plan beim Eintritt in die Stufe; Füllen nur bis zur Mindestbesetzung; Pflichtplätze ab Juli besetzt | E10, E15, E16 |
| 10 | Eigengewächs unterschreibt mit Rabatt; Spieler mit Vorvertrag anderswo; Vereinsloser mit genau 31 | Abschluss zählt ohne Rabatt; Vorrat ohne den Vergebenen, von Hand gezählt; 31 = Karriereende | 14c, 10b, E11 |

**Zwei vorhandene Tests je um eine Zeile schärfen** (kein eigener Test):
- `k22-personal`: Der Testaufbau gibt jedem Verein einen **zweiten** Co-Trainer mit längerem Vertrag. Wird der erste gestrichen, ist immer noch einer da, und der Test bleibt grün. Zusätzlich einen Verein mit nur einem Co-Trainer prüfen (07c).
- `k22-einnahmen`: `f(2, 2, 2)` merkt keine vertauschten Gewichte. `f(2, 0, 0)` gegen `f(0, 0, 2)` prüfen (E09).

## 5. Schwache und leere Tests

| Test | Urteil | Warum |
|---|---|---|
| `k22-plan` „gibt nie mehr aus als das Spielerbudget“ (L32, L59) | schwach, **gelockert** | Erst kein Verein, dann 5, 10, 15, 20, jetzt 22 %. Heute sind es 11 von 54, die Grenze liegt bei 11,88. Mit Startwert 2027 sind es 12, der Test wird ohne Fehler rot. Acht Startwelten: 9 bis 22 %. Früher prüfte er auch die Höhe der Lücke, das fiel weg; sie reicht heute bis 46 % |
| `k22-gebote` „… kein Verein bindet mehr Mehrjahresgeld als dauerhaft da ist“ (L13) | **leer** | Der Name verspricht es, geprüft wird es nicht |
| `regression` | **leer** für den Vergleich | Prüft nur, dass die Basis lesbar ist und ohne gemeinsame Welt nichts passiert. Kein Fall mit echtem Vergleich |
| `k22-ziel` „für KI und Manager gleich“ (L35) | **leer** für den Manager | In der Testwelt gibt es keinen Manager-Verein |
| `k22-ablauf` „nie vor der ersten gemeinsamen Marktrunde“ (L48) | leer | Prüft den 20. Oktober. Da darf ohnehin kein zweiter Verein bieten; die Regel selbst wird nie gebraucht |
| `k22-ablauf` „kein Verein plant stärker, als Spieler zu haben sind“ (L52) | schwach, Zirkelschluss | Der Sollwert kommt aus `marketSupply`, der Funktion, die geprüft wird |
| `k22-ablauf` „bleibt die neue Frist vor dem 1. August“ (L33) | schwach | Ein `if` überspringt die Prüfung, wenn der Spieler zusagt |
| `k22-ablauf` zweite Verteilung (L53) | scharf | Der neue Aufbau (eigenes Geld) ist in Ordnung: 06a und E12 werden rot |
| `k22-preise` „noch weniger bei schlechten Abschlüssen“ (L4) | schwach, Zufall | 273 gegen 269 Spieler. Mit Startwert 2027, 2031 und 2040 gleich viele, also rot ohne Fehler |
| `k22-abgang` „holt einen passenden Vereinslosen“ (L57) | schwach, Zufall | rot mit Startwert 2027 und 2040 |
| `k22-planziel` „kein Verein verkündet …“ (L55) | Regel scharf, Fall Zufall | Verlangt einen zu schwachen Verein in der Welt; fehlt mit 2027 und 2031 |
| `k22-einnahmen` Mäzen (L21, L24) | Regel scharf, Fall Zufall | Mit 2040 gibt es keinen passenden Mäzenverein, Absturz |
| `k22-ebenen` Zuteilungen (L38) | schwach | „höchstens einer je Verein“ und „Gehalt über 0“; „nie teurer als geplant“ wird nicht geprüft |
| `k22-ebenen` Austausche (L40) | schwach | Prüft den Plan im Mai, nicht den Sommer danach |
| `k22-abstieg` ganzer Sommer (L42) | schwach | „Sponsoren nach der neuen Liga“ bleibt mit den alten Sponsoren grün (E14) |
| `k22-messung` „jede Zielzeile hat einen Wert“ | schwach | Prüft nur, dass es den Namen gibt |

**Regeln, die in keinem Test genannt sind:** L7, L9 bis L12, L14 bis L20, L36, L42, L43, L50. Teilweise mitgeprüft: L9, L10, L12, L16, L17, L36, L42. Ohne jede Prüfung: Puffer von 0,2 Punkten (L43), Standort zählt halb (L20, nur als Zahl im Vergleichsstand).

## 6. Die neuesten Commits (`38fd1852..435930c0`)

| Punkt | Code | Test |
|---|---|---|
| B-41 Vorverträge des Absteigers | richtig | scharf an drei Stellen; die vierte (KI-Runde) wird mit Kaderplan nie erreicht |
| B-42 Nachwuchs nur bei echter Lücke | richtig | scharf |
| B-43 Personal (L69) | richtig im Sommer, **falsch beim Laden** (Fehler 2) | scharf für Plan gegen Wechsel, blind für die Liste selbst (07c) |
| B-44 Abstiegsgefahr | richtig | scharf |
| B-45 Vergleichsstand | richtig, alle geänderten Stellwerte gegen `dd3b14bd` nachgeprüft | scharf |
| A-94 Kennzahlen | richtig, die Abstiegsgefahr rechnet unabhängig nach | scharf |

## 7. Was S5-L2a gar nicht zeigen kann (1 Welt × 10 Saisons)

- **Absteiger- und Aufsteigerzeilen** (`ksDownPay`, `ksDownSlots`, `ksDownStage`, `ksMoveDown`, `ksMoveUp`): rund 9 Fälle je Liga. Unter 20 gibt es keine Ampel.
- **`ksChamps`:** braucht 10 gezählte Saisons, es sind 9.
- **Regressionsprüfung:** Mit einer Welt gibt es kein Intervall, nur eine schlechtere Ampel zählt.
- **Stille Ausfälle:** Fällt eine Regel ganz aus, steht dort „keine Daten“ (19f). Das bitte wie Rot lesen.

## 8. Nicht geprüft

- Wirkung über mehrere Saisons: kein Lauf. Alle Aussagen „bliebe grün“ stammen aus einem Sommer und dem Code.
- Oberfläche des Managers (`apps/web`), nur die Regeln in `core`.
- Testwelten nach gespielter Saison mit anderen Startwerten: hätte ganze Saisons gebraucht.
- Die 4 roten Tests in den Bündeln sind nicht einzeln zugeordnet.
- Ob die Grenzen der Kennzahlen richtig gewählt sind (nicht Teil des Auftrags).
- Hinweis ohne Beleg: `aiAcademy` rechnet das Geld für den **Ausbau** noch gegen die Mitte der Spannen (`money`), das Kürzen seit B-42 nicht mehr. In der Testwelt kam kein Fall vor.
