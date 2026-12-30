# O-151: Unabhängige Prüfung der KI-Höchstgebote (Vorschlag A)

Stand 31.12.2026 · Prüf-Chat · Auftrag `docs/o151-pruefbriefing.md` · Code gelesen auf `t14-runde` (679e98a) · kein Spielcode geändert, kein Simulationslauf.

## Kurzfassung

- **Ursache:** Die Formel fragt nicht „Was kostet ein gleich guter Ersatz?“, sondern „Was kostet der **stärkste** Spieler, den ich bezahlen kann?“. Ein schwacher Spieler bekommt so die Grenze eines Stars. In der verdeckten letzten Runde wird diese Grenze oft wirklich gezahlt.
- **Vorschlag A wirkt**, aber anders als beschrieben: Teil 3 rechnet einen Wert aus, der **nie** entscheidet. Und bei 53 von 1.895 Verträgen läge die Grenze **unter** dem Marktpreis, fast nur bei jungen Spielern.
- **Empfehlung:** Teil 1 übernehmen, Teil 2 ändern (eigener Marktpreis des Spielers als Maßstab), Teil 3 durch eine einfache Regel ersetzen. Gleiche Wirkung gegen Ausreißer, weniger Schaden bei Talenten.
- **Zu entscheiden:** Jede wirksame Lösung nimmt reichen Vereinen den größten Teil des Vorteils aus L47.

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
| **Empfehlung (Abschnitt 5)** | 157 | 3 | 0 | 2,5 | **0** |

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

   | Gruppe | Grenze ÷ Marktpreis (Mitte): heute | A | Empfehlung | Gehalt sinkt bei A | Empfehlung |
   |---|---|---|---|---|---|
   | umkämpft (1.209) | 1,72 | 1,37 | 1,43 | – | – |
   | Stars ab 12 (245) | 1,63 | 1,36 | 1,38 | 65 | 56 |
   | bis 21 Jahre (291) | 1,79 | 1,21 | 1,42 | 165 | 113 |

   **Reiche Vereine:** Heute hängt die Grenze stark am freien Geld (Korrelation 0,82). Bei A und bei der Empfehlung ist der Zusammenhang weg (rund 0). Bei gleicher Grenze entscheidet dann, was der Spieler sonst schätzt (Rolle, Liga, Bindung). Reiche können weiter **mehr** gute Spieler kaufen, aber einen einzelnen kaum noch durch Geld gewinnen. Der endliche Mehrwert aus L47 bestimmt allerdings schon heute nur 5 dieser Grenzen; der Vorteil der Reichen kommt fast ganz aus den Fehlern 1 bis 3. Aus demselben Grund wirkt der Bietertyp über `BID_SHARE` hier fast nie, nur über `FINAL_RAISE`.
4. **Grenze unter Marktpreis?** Ja, 53 Fälle (Mitte 94 %, tiefster 57 %), 45 davon bis 21 Jahre. Der Marktpreis junger Spieler enthält einen Zuschlag für Potenzial, `topPrice` nicht. Der Verein könnte dann nicht einmal die Forderung zahlen.
5. **Über die Zeit** (nur aus dem Code abgeleitet):
   - **Marktpreise fallen.** Sie folgen den Abschlüssen. Auf rund 13.500 Verträge gerechnet sinkt der mittlere Abschluss bei A um etwa 2 % des Marktpreises. Wie weit der Preis am Ende fällt, ist offen, weil die neue Grenze selbst am Marktpreis hängt. Umgekehrt gilt heute: Ein 15-facher Abschluss zieht sein Preissegment bis zu 12 Monate lang mit hoch.
   - **Konten wachsen:** direkt rund 1,1 Mio. € je Welt und Saison über alle Ligen (Empfehlung 1,0 Mio. €), wenn nichts davon in andere Spieler geht.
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

## 5. Empfehlung

**Situation.** Einzelne KI-Vereine zahlen bis zum 15-Fachen des Marktpreises. Die Kennzahl „über dem doppelten Marktpreis“ ist trotzdem grün (S6-L2: 1,11 / 0,61 / 0,54 %, Ziel höchstens 1,5 %).

**Complication.** Es ist kein Zufall, sondern ein Rechenfehler an drei Stellen. Reiche Vereine trifft er am stärksten, und Ausreißer ziehen die Marktpreise mit. A behebt ihn, setzt Talente aber zu niedrig an und enthält eine Rechnung ohne Wirkung.

**Solution.**

| Option | Vorteil | Nachteil |
|---|---|---|
| 0 lassen | kein Aufwand, Kennzahl grün | sichtbarer Unsinn, Reiche verbrennen Geld |
| A wie vorgeschlagen | Ausreißer weg | 53 Grenzen unter Marktpreis, Teil 3 ohne Nutzen, Stars könnten aus der Auswahl fallen |
| **B Empfehlung** | Ausreißer weg, keine Grenze unter Marktpreis, Mehrwert bleibt, wo er endlich ist | Vorteil der Reichen im Bieten fast weg (wie A) |
| C nur Spanne des Spielers | am einfachsten | L47 entfällt ganz |

**Recommendation: B**, drei Regeln:

1. **Gibt es gleich starke Spieler, zählt der günstigste davon** (Teil 1). Bei einem Austausch zählt auch der alte Spieler mit seinem Gehalt.
2. **Die Preisspanne gehört zum Spieler:** sein eigener Marktpreis (Alter, Potenzial, Ausländer) mit demselben Aufschlag „0,5 Punkte stärker“ wie bisher. Die Spanne des Platzes gilt nicht mehr für schwächere Spieler. Eine gemeinsame Funktion für `limitFor` und `ceiling`; die Sonderregel für Ausländer sollte darin aufgehen.
3. **Bringt Geld anderswo keine Stärke, endet das Gebot an dieser Spanne** statt beim freien Geld. Der endliche Mehrwert (L47, L63) bleibt unverändert.

Beispiel Nürnberg: Grenze rund 90.000 € statt 1.053.000 €. Keine neue Balancing-Zahl, kein fester Deckel: Die Grenze folgt dem Markt und dem Spieler.

**Entscheidungen für Matthias**
- Regel 3 ändert L47 („begrenzt nur das freie Geld“). Ist es gewollt, dass Reiche einzelne Spieler kaum noch durch Geld gewinnen?
- Nebenfund Ausbildungsentschädigung gleich mit beheben? Empfehlung: ja, dieselbe Funktion.

## 6. Vergleich mit dem Bau-Chat (erst danach gelesen)

| Punkt | Bau-Chat | Prüf-Chat |
|---|---|---|
| Ursachen über 2× | 50 / 20 / 22 von 92 (Inländer mit Gebotsgrenze) | 55 / 23 / 23 von 101 (mit Ausländern) – **gleiches Bild** |
| Wirkung von A | 92 → 3 | 101 → 4 – **gleich** |
| Teil 3 | „wirkt kaum“, 156 von 160 darunter | wirkt als Wert **nie**; Ersatz durch einfache Regel |
| Unter Marktpreis | als Möglichkeit genannt, ein Beispiel (500 €) | **53 Fälle, bis 43 % darunter**, Grund ist der fehlende Potenzialzuschlag |
| Talente | „vergleicht nur die heutige Stärke“ | stimmt; der größere Teil ist mit Regel 2 behebbar, 113 statt 165 Kürzungen. Regel 1 vergleicht weiter nur die heutige Stärke |
| Neu | – | L47 bestimmt nur 5 Grenzen; Risiko für Stars in `limitFor`; Entschädigung fehlt in `ceiling`; Verstärker letzte Runde |

## 7. Nicht geprüft

| Was | Grund |
|---|---|
| Auswahl der Kandidaten (`limitFor`) | Die Daten enthalten nur Grenzen laufender Gebote |
| Endstand von Marktpreisen, Konten, unbesetzten Plätzen | braucht einen Lauf über mehrere Saisons |
| Wer den Spieler stattdessen bekommt, Abstand Reich zu Arm, Meisterverteilung | Folgewirkung, nur im Lauf sichtbar |
| Ob mehrere Vereine sich auf denselben günstigsten Ersatz stürzen | ebenso; mit den laufenden Geboten der Konkurrenz gerechnet bleibt das Ergebnis für A gleich |
| Genaue Höhe des Aufschlags in Regel 2 | aus den Daten je Stärkeband geschätzt (Mitte der 23- bis 29-Jährigen), nicht mit dem Spielcode gerechnet |
| Verträge unter dem 1,5-Fachen | nicht in den Daten |
| Wechselwirkung mit B-66 (Positionen) | nicht Teil des Auftrags; B-66 macht passende Alternativen knapper, deshalb gemeinsam messen |

**Vor der Freigabe messen** (ein gemeinsamer Lauf mit B-66, nach Rückfrage): Anteil über 2× und über 4×, höchster Faktor, Grenze unter Marktpreis (Soll 0), unbesetzte Plätze am 1. September, Kontostand und Marktpreise je Liga im Verlauf, Kaderstärke und Titel nach Budget, Gehälter bis 21 Jahre und ab Stärke 12.
