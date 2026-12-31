# O-151: Unabhängige Prüfung der KI-Höchstgebote (Vorschlag A)

Stand 31.12.2026 · Prüf-Chat · Auftrag `docs/o151-pruefbriefing.md` · Code gelesen auf `t14-runde` (679e98a) · kein Spielcode geändert, kein Simulationslauf.

## Kurzfassung

- **Ursache:** Die Formel fragt nicht „Was kostet ein gleich guter Ersatz?“, sondern „Was kostet der **stärkste** Spieler, den ich bezahlen kann?“. Ein schwacher Spieler bekommt so die Grenze eines Stars. In der verdeckten letzten Runde wird diese Grenze oft wirklich gezahlt.
- **Vorschlag A wirkt**, aber Teil 3 rechnet einen Wert aus, der nie entscheidet, und 53 von 1.895 Grenzen lägen unter dem Marktpreis, fast nur bei jungen Spielern.
- **Empfehlung (Abschnitt 5), im Dialog mit Matthias am 31.12.2026 entwickelt:** Der Verein bietet normal mit, bis sein Spielraum erschöpft ist. Danach geht er nur weiter, solange sein Plan B das schlechtere Geschäft ist. Der Spielraum folgt aus Wissen, Bietertyp und Finanzkraft, ohne feste Punktzahl. Ergebnis an den Falldaten: 101 → 4 Verträge über 2×, 19 → 0 über 4×, reiche Vereine behalten einen Vorteil. **Von Matthias am 31.12.2026 zum Bauen freigegeben** (`docs/o151-b66-baubriefing.md`).

## 1. Datengrundlage und Grenzen

`faelle.csv.gz`: 1.895 Verträge aus zwei Welten, 9 Saisons. Enthalten sind nur Fälle, bei denen Grenze oder Gebot über dem 1,5-Fachen lag. Aussagen wie „x von 1.895“ gelten für diese auffälligen Fälle, nicht für alle Verträge.

„Neues Gehalt“ heißt hier: altes Gehalt, höchstens die neue Grenze desselben Käufers. Folgewirkungen (anderer Käufer, anderer Kader, andere Preise) sind nicht enthalten. Für Ausländer ist `bis_spieler` in den Daten zu niedrig; ich habe dort mindestens das 1,32-Fache ihres Marktpreises angesetzt (typischer Abstand bei Inländern).

## 2. Eigene Ursache

### Der Fehler am Beispiel Nürnberg

Gesucht: ein Ergänzungsverteidiger (Platz DX-3). Spieler: Stärke 9,6, Marktpreis 71.000 €. Es gab 28 mindestens gleich starke Kandidaten, der günstigste für 31.000 €. Der Verein hatte 1,09 Mio. € frei.

1. `valuer` (`planMarket.ts:120`) nimmt als Alternative die zwei stärksten Kandidaten, die ins freie Geld passen.
2. Der Spieler ist schwächer als diese Alternative, sein Zugewinn also null.
3. `maxBid` (`bid.ts:49`) gibt dann den **Preis der Alternative** zurück: 1.053.000 €.

Je mehr Geld frei ist, desto teurer der Star, an dem gemessen wird, und desto höher die Grenze für jeden schwachen Spieler. Der Test `gebotswert.test.ts` schreibt dieses Verhalten sogar fest („nicht besser als die Alternative = nur deren Preis“).

### Verteilung

| Ursache | Alle 1.895 | über 2× (101) | über 4× (19) |
|---|---|---|---|
| **1** Preis eines Stärkeren | 918 | 55 | 11 |
| **2** Preisspanne des Platzes, Spieler schwächer als der Platz | 397 | 23 | 2 |
| **3** „Unendlich“: Geld bringt anderswo keine Stärke, nur das freie Geld begrenzt | 146 | 23 | 6 |
| Grenze durch endlichen Mehrwert (eigentlicher Sinn von L47) | 5 | 0 | 0 |
| Grenze nicht über der Spanne des Spielers | 429 | 0 | 0 |

- Ursache 1 ist die häufigste, **Ursache 3 die teuerste**: 7,4 Mio. € über dem 1,5-Fachen gegen 5,3 Mio. € bei Ursache 1.
- **Verstärker:** In der verdeckten letzten Runde legen normale und hitzige Bieter, die hinten liegen, die ganze Luft bis zur Grenze drauf (`FINAL_RAISE`). Bei den Verträgen über 2× stieg das Gebot zuletzt auf das 2,9-Fache (Mitte), sonst auf das 1,2-Fache. 31 der 101 landeten genau an der Grenze. Die Runde selbst ist nicht falsch: Stimmt die Grenze, gibt es wenig Luft.
- 60 der 101 Fälle betreffen den letzten offenen Platz, 76 einen Platz in vierter Reihe, drittem Paar oder Ergänzung. Dort liegt viel Restgeld auf unwichtigen Plätzen.

**Frage von Matthias, „Kann der Verein nicht eine Alternative kaufen?“:** Doch. Bei Ursache 1 gab es über 2× in der Mitte 36 gleich starke Kandidaten, 27 davon ohne Gebot. Die Formel fragt nur nicht nach ihnen. Andere Positionen zählen über `costElsewhere` mit, aber nur, solange dort Plätze offen sind.

## 3. Urteil zu Vorschlag A

| Variante | über 1,5× | über 2× | über 4× | höchster | Grenze unter Marktpreis |
|---|---|---|---|---|---|
| heute | 384 | 101 | 19 | 14,8 | 0 |
| nur Teil 1 | 257 | 53 | 9 | 8,4 | 26 |
| Teil 1 + 2 | 188 | 25 | 6 | 8,4 | 50 |
| Teil 1 + 3 | 225 | 36 | 3 | 4,4 | 27 |
| **A (alle drei)** | 145 | 4 | 0 | 3,7 | **53** |
| nur Spanne des Spielers, sonst nichts | 116 | 0 | 0 | 1,95 | 56 |
| Zwischenstand B des Prüf-Chats* | 157 | 3 | 0 | 2,5 | **0** |

\* Teil 1, Spanne am eigenen Marktpreis des Spielers, bei „unendlich“ Ende an dieser Spanne. Abgelöst durch Abschnitt 5.

| Teil | Urteil | Grund |
|---|---|---|
| 1 günstigster gleich Starker | **übernehmen** | behebt den eigentlichen Denkfehler, größte Einzelwirkung |
| 2 Spanne nach Stärke des Spielers | **ändern** | nötig, aber der Maßstab ist falsch: `topPrice` rechnet mit einem Einheimischen im besten Alter, nicht mit dem Spieler selbst |
| 3 Preis des Vorsprungs in der nächsten Saison | **weglassen, durch einfache Regel ersetzen** | Der errechnete Wert liegt in **keinem** der 207 Fälle ohne gleich Starken über der Spanne des Spielers, in 196 sogar unter seinem Marktpreis (Mitte: 43 %). Er wirkt nur, weil er „unendlich“ ausschaltet |

Warum Teil 3 zu niedrig rechnet: Er sucht den billigsten Zugewinn auf einem leeren Platzplan. Unten ist die Preisleiter flach (Mindestgehalt), dort kostet Stärke fast nichts.

## 4. Antworten auf die Fragen

1. **Ursache:** Abschnitt 2.
2. **Verhindert A die Ausreißer?** Ja, 101 → 4 über 2×, 19 → 0 über 4×. Alle drei Lücken müssen geschlossen werden; für die dritte braucht es aber keine eigene Rechnung.
3. **Was geht verloren?**

   | Gruppe | Grenze ÷ Marktpreis (Mitte): heute | A | B | Gehalt sinkt bei A | B |
   |---|---|---|---|---|---|
   | umkämpft (1.209) | 1,72 | 1,37 | 1,43 | – | – |
   | Stars ab 12 (245) | 1,63 | 1,36 | 1,38 | 65 | 56 |
   | bis 21 Jahre (291) | 1,79 | 1,21 | 1,42 | 165 | 113 |

   **Reiche Vereine:** Heute hängt die Grenze stark am freien Geld (Korrelation 0,82). Bei A und B ist der Zusammenhang weg (rund 0). Bei gleicher Grenze entscheidet dann, was der Spieler sonst schätzt (Rolle, Liga, Bindung). Reiche können weiter **mehr** gute Spieler kaufen, aber einen einzelnen kaum noch durch Geld gewinnen. Der endliche Mehrwert aus L47 bestimmt allerdings schon heute nur 5 dieser Grenzen; der Vorteil der Reichen kommt fast ganz aus den Fehlern 1 bis 3. Aus demselben Grund wirkt der Bietertyp über `BID_SHARE` hier fast nie, nur über `FINAL_RAISE`.
4. **Grenze unter Marktpreis?** Ja, 53 Fälle (Mitte 94 %, tiefster 57 %), 45 davon bis 21 Jahre. Der Marktpreis junger Spieler enthält einen Zuschlag für Potenzial, `topPrice` nicht. Der Verein könnte dann nicht einmal die Forderung zahlen.
5. **Über die Zeit** (nur aus dem Code abgeleitet):
   - **Marktpreise fallen.** Sie folgen den Abschlüssen. Auf rund 13.500 Verträge gerechnet sinkt der mittlere Abschluss bei A um etwa 2 % des Marktpreises. Wie weit der Preis am Ende fällt, ist offen, weil die neue Grenze selbst am Marktpreis hängt. Umgekehrt gilt heute: Ein 15-facher Abschluss zieht sein Preissegment bis zu 12 Monate lang mit hoch.
   - **Konten wachsen:** direkt rund 1,1 Mio. € je Welt und Saison über alle Ligen (B 1,0 Mio. €), wenn nichts davon in andere Spieler geht.
   - **Unbesetzte Plätze:** Richtung offen. Niedrigere Grenzen führen öfter zum Ausstieg, frei bleibendes Geld hilft auf anderen Plätzen.
6. **Wer liest die Grenze?**

   | Stelle in `planMarket.ts` | Folge im Spiel | Passt mit A? |
   |---|---|---|
   | `limitFor` → Auswahl der Kandidaten | wer überhaupt in Frage kommt | **Vorsicht:** Spieler, die stärker sind als der Platz, haben hier nur die Spanne des Platzes. Heute hebt der Mehrwert sie darüber; A nähme das weg, Stars fielen aus der Auswahl |
   | `limitFor` → Forderung des Beraters, Erfolgsprämie | Zusage beim ersten Gespräch | ja |
   | `limitFor` → `reviewOffers` | Rückzug „zu teuer“ nach der Saisonbilanz | nur, wenn `limitFor` und `ceiling` dieselbe Spanne nutzen; sonst zieht der Verein eigene Gebote zurück |
   | `ceiling` → Nachbessern | steigt aus, wenn die Grenze erreicht ist | ja, mehr Ausstiege |
   | `ceiling` → `finalBids` | Luft für das letzte Gebot | ja, Hauptwirkung |
   | `idle` | bei „unendlich“ zählt der Preis bei der Auswahl nicht | bleibt; Grenze und Auswahl folgen dann verschiedenen Regeln. Beobachten |
   | `gebotswert.test.ts`, L47 im Leitfaden | schreiben heutiges Verhalten fest | anpassen |
7. **Einfachere Lösung?** Ja: nur die Spanne des Spielers als Grenze, ohne Mehrwert. Null Fälle über 2×, viel weniger Code. Sie schafft L47 aber ganz ab und erlaubt auch dann nicht mehr, wenn jeder gleich starke Ersatz wirklich teurer ist. A liegt schon nah daran: Nur in 180 von 1.895 Fällen ergibt A eine andere Grenze.

**Nebenfund:** `ceiling` zieht die Ausbildungsentschädigung nicht ab, `limitFor` rechnet sie ein. Bei fremden Eigengewächsen bis U23 kann der Verein beim Nachbessern deshalb um die anteilige Entschädigung über seine Grenze gehen (Tabelle: 10.000 bis 130.000 € einmalig in Liga 1).

## 5. Empfohlene Bietregel

### Die Regel

**Schritt 1, normal mitbieten.** Grenze = Marktpreis des Spielers + Aufpreis für den Spielraum × Finanzkraft.
- **Spielraum in Punkten** = Schätzfehler des Vereins (`estimateRelSd`, bester Wert aus Scouts und Sportdirektor) × Stärke × Bietertyp (`BID_SHARE` 0,8 / 1 / 1,2). Der Verein vergleicht zwei Spieler und kennt beide nicht genau, deshalb zählen beide Fehler (× √2). Eigene Spieler kennt er genau, dort zählt nur der Fehler beim Ersatz.
- **Aufpreis:** was ein um den Spielraum stärkerer Spieler mehr kostet, im Verhältnis auf den eigenen Marktpreis des Spielers (Alter, Potenzial, Ausländer).

**Schritt 2, Plan B.** Darüber geht der Verein nur, solange gilt: Preis des nächstbesten Kandidaten + Vorsprung × Wert je Stärkepunkt × Finanzkraft liegt höher. Gleich starke und stärkere zählen mit ihrem Preis, Talent nach `horizonValue`. Wert je Punkt wie bei der Auswahl (`candidateValue`): 80.000 / 40.000 / 20.000 € in Liga 1 / 2 / 3, mehr bei freiem Budget.

**Schritt 3, harte Grenze.** Freies Geld und Höchstanteil je Vertrag wie heute. Die Spanne des Platzes dient nur noch Budgetplanung und Auswahl.

**Finanzkraft** = eigenes Spielerbudget ÷ Vergleichsbudget, stufenlos, je Saison neu. Vergleichsbudget = Durchschnitt der eigenen Liga; ist es höher, das Budget des **mittleren** Vereins (Median), bei dem Spieler dieser Stärke (± 0,5) unter Vertrag stehen. In der Startwelt reicht die Finanzkraft in Liga 1 von 0,53 bis 1,48.

Wer vorne liegt, lässt sein Angebot stehen. Umgeschwenkt wird nur, wenn der Verein überboten ist und nicht mehr mitgehen will.

### Nebenwirkungen aus dem Code

| Nebenwirkung | Folge | Umgang | Gerechnet? |
|---|---|---|---|
| Fast immer gibt es einen billigeren gleich Starken | Vereine steigen beim ersten Gegengebot aus, kaum Wettbewerb | normales Mitbieten im Spielraum (Schritt 1) | ja |
| Viel stärkere Alternativen haben „negativen“ Vorsprung | Grenze sinkt bis unter null, Ergänzungsspieler wären nichts wert | stärkere wie gleich starke behandeln | ja |
| Ein Punkt ist bei Stars weniger wert, als er kostet | Stars nur bis etwa Marktpreis umkämpft | wie erste Zeile | ja |
| Eigene Meinung je Verein und Spieler (`VALUE_NOISE`, ± 0,3 Punkte) | Vereine bewerten verschieden, etwas mehr Wettbewerb | dieselbe Zahl wie bei der Auswahl, sonst widersprechen sich beide | ja |
| Laufende Gebote auf die Alternative | Alternative ist teurer als gedacht | Die KI darf fremde Beträge nicht kennen; der Manager sieht nur Zahl der Bieter und Stand. Deshalb zählen zuerst Alternativen **ohne** Gebot | ja, kaum Unterschied |
| Auswahl (`limitFor`) mit derselben Grenze | Nur der eine beste Kandidat bliebe übrig, auch wenn er nicht zum Platz passt | Grenze nur beim Bieten; bei der Auswahl entscheiden Platz, Geld und Wert wie heute | nein |
| `idle`: Preis zählt nicht, wenn Geld anderswo nichts bringt | widerspricht der Regel | muss entfallen | nein |
| U23-Pflichtplätze und eingespielte Reihe (`slotValue`, `settledValue`) | Pflichtspieler und eigene Spieler würden zu niedrig geboten | dieselben Zuschläge wie bei der Auswahl | nein |
| `reviewOffers` | zieht nach der Saisonbilanz gute eigene Gebote zurück | dieselbe Grenze wie beim Bieten | nein |
| Letzte Runde, Wechsel zu spät | Ersatz ist weg, 21 Tage Pause für den alten Kandidaten, Platz bleibt offen | nur Alternativen zählen, die noch zu haben sind | nein |
| Eine Alternative für mehrere eigene Gebote | Verein zählt denselben Plan B doppelt | beobachten | nein |
| Bietertyp (`BID_SHARE`) | verliert seine Stelle, `costElsewhere` entfällt | wirkt künftig auf den Spielraum | nein |
| Finanzkraft verstärkt sich selbst | mehr Budget, bessere Spieler, mehr Erfolg | im Lauf beobachten (Titel und Stärke nach Budget) | nein |
| Reiche Vereine haben besseres Personal (Zusammenhang in jeder Liga über 0,8) | ihr Spielraum in Punkten ist kleiner, das bremst ihren Vorteil | gewollt: Sie zahlen seltener zu viel | ja |
| Simlab-Variante „Starke KI“ setzt Schätzfehler auf 0 | dort kein Spielraum, nur Plan B | in dieser Variante beachten | nein |

### Ergebnis an den Falldaten

1.787 Fälle (108 Fälle von Vereinen ohne Liga in der Startwelt fehlen). Budget, Schätzfehler und Bietertyp stammen aus der Startwelt. Untergrenze ist der Marktpreis, weil der Verein den Spieler zu dieser Forderung ausgesucht hat. „Reich“ = Budget ab dem 1,2-Fachen des Ligaschnitts, „arm“ = bis zum 0,8-Fachen; nur für die Auswertung, die Regel kennt keine Stufen.

| Variante | über 2× | über 4× | Grenze ÷ Marktpreis (Mitte) | reich | arm | praktisch am Marktpreis | normale Verträge gesenkt (von 1.023) |
|---|---|---|---|---|---|---|---|
| heute | 101 | 19 | 1,73 | 1,81 | 1,66 | 0 % | – |
| A | 4 | 0 | 1,37 | – | – | 5 % | 198 |
| Plan B allein | 3 | 0 | 1,01 | – | – | 51 % | 706 |
| feste 0,5 + Plan B, ohne Finanzkraft | 3 | 0 | 1,43 | 1,43 | 1,39 | 0 % | 130 |
| feste 0,5, Finanzkraft gegen eigene Liga | 9 | 0 | 1,43 | 1,57 | 1,25 | 0 % | 135 |
| feste 0,5, Finanzkraft mit Vergleichsvereinen | 6 | 0 | 1,35 | 1,46 | 1,22 | 0 % | 232 |
| Wissen (ein Fehler) × Typ | 4 | 0 | 1,20 | 1,25 | 1,10 | 3 % | 453 |
| **Empfehlung: Wissen (beide Fehler) × Typ** | **4** | **0** | **1,29** | **1,36** | **1,15** | **1 %** | **317** |
| Empfehlung mit Talent (grob, eher zu hoch) | 16 | 1 | 1,31 | 1,37 | 1,17 | 1 % | 280 |

- **Spielraum:** im Mittel 0,39 Punkte (0,21 bis 0,71). Er ersetzt die festen 0,5 und liegt etwas darunter.
- **Bietertyp:** Grenze ÷ Marktpreis nüchtern 1,19, normal 1,32, hitzig 1,38.
- **Sportdirektor:** wirkt innerhalb einer Liga kaum, weil sich die KI-Vereine beim Personal wenig unterscheiden (Schätzfehler Liga 1: 2,3 bis 2,8 %). Der Unterschied liegt zwischen den Ligen.
- **Ligagrenzen** (ab Stärke 11,5): armer Erstligist 1,27, reicher Zweitligist 1,23. Nur gegen die eigene Liga gemessen läge der Zweitligist vorn (1,32 gegen 1,62, mit festen 0,5 gerechnet).
- **Warum Median:** Der Durchschnitt wird von wenigen reichen Vereinen gezogen und senkt die Grenzen in Liga 2 und 3 zu stark (383 statt 317 normale Verträge).
- **Plan B** entscheidet in 277 Fällen über die Grenze, sonst Schritt 1 oder das freie Geld.
- **Marktpreise und Konten:** mittlerer Abschluss rund 2,4 % des Marktpreises niedriger, direkt rund 1,3 Mio. € je Welt und Saison mehr auf den Konten.

| Beispiel | bezahlt | Grenze neu | Finanzkraft | Spielraum |
|---|---|---|---|---|
| Nürnberg, 9,6 | 1.053.000 € | 93.000 € | 1,46 | 0,41 |
| Hamburg, 12,2 | 1.816.000 € | 300.000 € | 1,24 | 0,42 |
| Regensburg, 10,3 | 629.500 € | 99.000 € | 0,99 | 0,38 |

### Empfehlung

**Situation.** Einzelne KI-Vereine zahlen bis zum 15-Fachen des Marktpreises. Die Kennzahl „über dem doppelten Marktpreis“ ist trotzdem grün (S6-L2: 1,11 / 0,61 / 0,54 %, Ziel höchstens 1,5 %).

**Complication.** Die KI hat keinen brauchbaren Plan B. Zählt aber nur Plan B, bietet kaum jemand gegen. Ohne Finanzkraft hätten reiche Vereine keinen Vorteil.

**Solution.** Varianten in der Tabelle oben.

**Recommendation.** Die empfohlene Regel bauen. Sie ersetzt L47 und L63 und braucht keine neue Balancing-Zahl. Preis dafür: Die Gehälter umkämpfter Spieler sinken spürbar, etwa jeder dritte auffällige „normale“ Vertrag wird billiger.

**Entschieden (Matthias 31.12.2026):** Regel freigegeben, Ausbildungsentschädigung wird mit behoben. Bau mit B-66 auf eigenem Zweig, getrennt getestet, mit längerem Regressionslauf.

## 6. Vergleich mit dem Bau-Chat (erst danach gelesen)

| Punkt | Bau-Chat | Prüf-Chat |
|---|---|---|
| Ursachen über 2× | 50 / 20 / 22 von 92 (Inländer mit Gebotsgrenze) | 55 / 23 / 23 von 101 (mit Ausländern) – **gleiches Bild** |
| Wirkung von A | 92 → 3 | 101 → 4 – **gleich** |
| Teil 3 | „wirkt kaum“, 156 von 160 darunter | wirkt als Wert **nie**; Ersatz durch einfache Regel |
| Unter Marktpreis | als Möglichkeit genannt, ein Beispiel (500 €) | **53 Fälle, bis 43 % darunter**, Grund ist der fehlende Potenzialzuschlag |
| Talente | „vergleicht nur die heutige Stärke“ | stimmt; mit eigenem Marktpreis 113 statt 165 Kürzungen; die Plan-B-Regel zählt Talent mit |
| Neu | – | L47 bestimmt nur 5 Grenzen; Risiko für Stars in `limitFor`; Entschädigung fehlt in `ceiling`; Verstärker letzte Runde |

## 7. Nicht geprüft

| Was | Grund |
|---|---|
| Auswahl der Kandidaten (`limitFor`) | Die Daten enthalten nur Grenzen laufender Gebote |
| Endstand von Marktpreisen, Konten, unbesetzten Plätzen | braucht einen Lauf über mehrere Saisons |
| Wer den Spieler stattdessen bekommt, Abstand Reich zu Arm, Meisterverteilung | Folgewirkung, nur im Lauf sichtbar |
| Ob mehrere Vereine sich auf denselben günstigsten Ersatz stürzen | ebenso; mit den laufenden Geboten der Konkurrenz gerechnet bleibt das Ergebnis für A gleich |
| Potenzial der Kandidaten, freier Anteil am Budget | nicht in den Daten, geschätzt |
| Budget, Liga, Personal und Bietertyp in späteren Jahren (Auf- und Abstieg, Druck auf den Vorstand) | nicht in den Daten, Werte der Startwelt benutzt |
| Eigene Spieler mit nur einem Schätzfehler | Daten zeigen nicht, wer eigener Spieler war; alle wie Fremde gerechnet |
| Weitere Alternativen | Daten enthalten je Fall nur die zwei stärksten und vier günstigsten gleich starken; Plan-B-Grenzen sind deshalb eher zu hoch |
| Zeilen mit „nein“ in der Nebenwirkungstabelle | brauchen Code oder Lauf |
| Genaue Höhe des Aufpreises | aus den Daten je Stärkeband geschätzt (Mitte der 23- bis 29-Jährigen), nicht mit dem Spielcode gerechnet |
| Verträge unter dem 1,5-Fachen | nicht in den Daten |
| Wechselwirkung mit B-66 (Positionen) | nicht Teil des Auftrags; B-66 macht passende Alternativen knapper, deshalb gemeinsam messen |

**Vor der Freigabe messen** (ein gemeinsamer Lauf mit B-66, nach Rückfrage): Anteil über 2× und über 4×, höchster Faktor, Grenze unter Marktpreis (Soll 0), unbesetzte Plätze am 1. September, Kontostand und Marktpreise je Liga im Verlauf, Kaderstärke und Titel nach Budget, Gehälter bis 21 Jahre und ab Stärke 12.
