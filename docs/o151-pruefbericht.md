# O-151: Unabhängige Prüfung der KI-Höchstgebote (Vorschlag A)

Stand 31.12.2026 · Prüf-Chat · Auftrag `docs/o151-pruefbriefing.md` · Code gelesen auf `t14-runde` (679e98a) · kein Spielcode geändert, kein Simulationslauf.

## Kurzfassung

- **Ursache:** Die Formel fragt nicht „Was kostet ein gleich guter Ersatz?“, sondern „Was kostet der **stärkste** Spieler, den ich bezahlen kann?“. Ein schwacher Spieler bekommt so die Grenze eines Stars. In der verdeckten letzten Runde wird diese Grenze oft wirklich gezahlt.
- **Vorschlag A wirkt**, aber Teil 3 rechnet einen Wert aus, der nie entscheidet, und 53 von 1.895 Grenzen lägen unter dem Marktpreis, fast nur bei jungen Spielern.
- **Plan-B-Regel (Matthias, 31.12.2026):** Der Verein bietet, bis sein nächstbester Kandidat das bessere Geschäft ist. Das beseitigt die Ausreißer. **Allein** angewandt nimmt es aber dem Markt den Wettbewerb: Rund jede zweite Grenze läge am Marktpreis.
- **Empfehlung (Abschnitt 5):** normal mitbieten bis zur Spanne des Spielers, darüber nur so weit, wie Plan B teurer ist. Matthias entscheidet.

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

## 5. Plan-B-Regel und Empfehlung

### Die Regel

Grenze = kleinster Wert über alle Alternativen aus **Preis der Alternative + Vorsprung × Wert je Stärkepunkt**. Gleich starke und stärkere Alternativen zählen mit ihrem Preis. Vorsprung mit Talent, wie der Verein es sieht (`horizonValue`). Den Wert je Punkt nutzt die KI schon bei der Auswahl (`candidateValue`):

| Freier Anteil am Spielerbudget | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 0 % | 80.000 € | 40.000 € | 20.000 € |
| 33 % | 160.000 € | 80.000 € | 40.000 € |
| 100 % (theoretisch) | 320.000 € | 160.000 € | 80.000 € |

In den Falldaten liegt der freie Anteil grob geschätzt meist unter 10 %. Am Markt kostet ein Punkt zwischen Stärke 11 und 12 rund 85.000 €, zwischen 12 und 13 rund 130.000 €.

### Nebenwirkungen aus dem Code

| Nebenwirkung | Folge | Umgang | Gerechnet? |
|---|---|---|---|
| Fast immer gibt es einen billigeren gleich Starken | Vereine steigen beim ersten Gegengebot aus, kaum Wettbewerb | normales Mitbieten bis zur Spanne des Spielers erlauben | ja |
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
| Bietertyp (`BID_SHARE`) | verliert seine Stelle, `costElsewhere` entfällt | Anteil auf den Wert des Vorsprungs anwenden oder nur `FINAL_RAISE` behalten | nein |

### Ergebnis an den Falldaten

1.787 Fälle (108 Fälle von Vereinen ohne Liga in der Startwelt fehlen). Als Untergrenze gilt der Marktpreis, weil der Verein den Spieler zu dieser Forderung ausgesucht hat.

| Variante | über 2× | über 4× | Grenze ÷ Marktpreis (Mitte) | ab Stärke 12 | bis 21 Jahre | Grenze praktisch am Marktpreis | normale Verträge gesenkt (von 1.023) |
|---|---|---|---|---|---|---|---|
| heute | 101 | 19 | 1,73 | 1,63 | 1,82 | 0 % | – |
| A | 4 | 0 | 1,37 | 1,36 | 1,21 | 5 % | 198 |
| Plan B allein, nur Stärke | 3 | 0 | 1,01 | 1,01 | 1,00 | **51 %** | **706** |
| Plan B allein, mit Talent | 15 | 1 | 1,07 | 1,00 | 1,32 | 43 % | 629 |
| **Mitbieten + Plan B, nur Stärke** | 3 | 0 | 1,43 | 1,37 | 1,43 | 0 % | 130 |
| **Mitbieten + Plan B, mit Talent** | 15 | 1 | 1,43 | 1,37 | 1,52 | 0 % | 114 |

- **Talent:** Das Potenzial steht nicht in den Daten, ich habe es aus dem Preis zurückgerechnet. Das ist sehr ungenau und eher zu hoch. Die 15 Fälle über 2× sind deshalb eine grobe Obergrenze, keine Vorhersage.
- **Reiche Vereine:** kein messbarer Vorteil mehr beim einzelnen Spieler, in keiner Variante (heute 1,80 gegen 1,66; danach rund gleich). Grund: Der Wert je Punkt hängt am freien **Anteil** des Budgets, nicht am Reichtum.
- **Marktpreise:** Der mittlere Abschluss sinkt bei Plan B allein um knapp 4 % des Marktpreises, mit Mitbieten um etwa 2 %. Auf den Konten bleiben direkt rund 2,1 bzw. 1,0 Mio. € je Welt und Saison.
- **Wert je Punkt am Marktpreis statt fest:** gerechnet, macht den Wettbewerb nicht größer (74 % der Grenzen am Marktpreis). Nicht nötig.

### Empfehlung

**Situation.** Einzelne KI-Vereine zahlen bis zum 15-Fachen des Marktpreises. Die Kennzahl „über dem doppelten Marktpreis“ ist trotzdem grün (S6-L2: 1,11 / 0,61 / 0,54 %, Ziel höchstens 1,5 %).

**Complication.** Die KI hat keinen brauchbaren Plan B. Zählt aber nur noch Plan B, bietet kaum jemand gegen, weil es fast immer einen billigeren gleich Starken gibt.

**Solution.**

| Option | Vorteil | Nachteil |
|---|---|---|
| 0 lassen | kein Aufwand, Kennzahl grün | sichtbarer Unsinn |
| A | Ausreißer weg | Talente zu niedrig, Teil 3 ohne Nutzen |
| Plan B allein | am klarsten | Wettbewerb bricht ein, Preise fallen am stärksten |
| **Mitbieten + Plan B** | Ausreißer weg, Wettbewerb bleibt | Vorteil der Reichen beim einzelnen Spieler weg |

**Recommendation: Mitbieten + Plan B.**
1. **Bis zur Spanne des Spielers** (sein eigener Marktpreis, 0,5 Punkte stärker gerechnet) bietet der Verein normal mit. Das ist der Markt.
2. **Darüber fragt er nach Plan B:** Er geht nur weiter, solange der nächstbeste Kandidat, samt Wert des Vorsprungs und Talent, teurer ist.
3. Das freie Geld und die Höchstgrenze je Vertrag gelten weiter. Die Spanne des **Platzes** dient nur noch der Budgetplanung und Auswahl.

Beispiel Nürnberg: rund 90.000 € statt 1.053.000 €. Regensburg (10,3): rund 105.000 € statt 629.500 €. Hamburg (12,2): rund 299.000 € statt 1.816.000 €.

**Entscheidungen für Matthias**
- Mitbieten + Plan B oder Plan B allein?
- Ersetzt die Mehrwert-Rechnung aus L47 und L63. Ist es in Ordnung, dass Reiche einzelne Spieler kaum noch durch Geld gewinnen?
- Nebenfund Ausbildungsentschädigung gleich mit beheben? Empfehlung: ja, dieselbe Funktion.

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
| Potenzial der Kandidaten, freier Anteil am Budget, Vereine nach Auf- und Abstieg | nicht in den Daten; Potenzial und Anteil geschätzt, Liga aus der Startwelt |
| Weitere Alternativen | Daten enthalten je Fall nur die zwei stärksten und vier günstigsten gleich starken; Plan-B-Grenzen sind deshalb eher zu hoch |
| Zeilen mit „nein“ in der Nebenwirkungstabelle | brauchen Code oder Lauf |
| Genaue Höhe der Spanne des Spielers | aus den Daten je Stärkeband geschätzt (Mitte der 23- bis 29-Jährigen), nicht mit dem Spielcode gerechnet |
| Verträge unter dem 1,5-Fachen | nicht in den Daten |
| Wechselwirkung mit B-66 (Positionen) | nicht Teil des Auftrags; B-66 macht passende Alternativen knapper, deshalb gemeinsam messen |

**Vor der Freigabe messen** (ein gemeinsamer Lauf mit B-66, nach Rückfrage): Anteil über 2× und über 4×, höchster Faktor, Grenze unter Marktpreis (Soll 0), unbesetzte Plätze am 1. September, Kontostand und Marktpreise je Liga im Verlauf, Kaderstärke und Titel nach Budget, Gehälter bis 21 Jahre und ab Stärke 12.
