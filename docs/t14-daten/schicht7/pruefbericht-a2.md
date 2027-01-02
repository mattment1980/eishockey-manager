# Prüfbericht Paket A2 (T-14 Schicht 7)

Stand 2.1.2027 · Prüf-Chat, an Bau und Kalibrierung nicht beteiligt · geprüft: `konzept-paket-a2.md` gegen Code `t14-schicht7` 389f820 und die Rohdaten von S7-L1 (8 Welten × 15 Saisons, Stand `paket-a`).

Kein neuer Lauf, kein Code, keine Werte geändert. Einzelne Funktionen an der Startwelt 2026 nachgerechnet (Hilfstests danach gelöscht).

**Belegt** = am Code gelesen, nachgerechnet oder in S7-L1 gezählt. **Vermutung** ist so gekennzeichnet. Pfade ohne Zusatz liegen unter `packages/core/src/`.

---

## 1 Urteil

**Bauen mit Änderungen:** Die drei Teile setzen an echten Problemen an. In der beschriebenen Form wirkt die Aufstiegsoption bei den stärksten Talenten aber nicht, und die Ausländerkurve erzeugt für Liga 1 nur etwa halb so viele Spieler wie nötig.

---

## 2 Befunde

### Stopp: erst im Konzept lösen

| Nr | Befund | Beleg | Folge im Spiel | Vorschlag |
|---|---|---|---|---|
| 1 | **Die Option scheitert ab der Entwicklungsgrenze.** Wer an oder über der Grenze steht, zieht jedem Verein seiner Liga 0,37 bis 0,39 Nutzen ab, auch dem eigenen, und verliert Treue und Rabatt. Das Konzept ändert nur `climbRefusal`. | `market/valuation.ts` 418–419 (`capWish`), 315 (Rabatt), Treue = 0 bei `stuck`. Nachgerechnet: übliches Angebot des eigenen Vereins im März, für ein Jahr. Unter der Grenze sagen rund 80 bis 90 % zu, darüber 0 bis 4 %. | Die Besten, um die es geht, verlängern trotz Option nicht. | Mit Option entfällt der Abzug beim eigenen Verein: Der Wunsch „höher spielen“ ist durch die Option erfüllt. Keine neue Zahl nötig. |
| 2 | **Die Option macht das Talent für Liga 2 teurer und im Platzplan unsichtbar.** Ein Folgevertrag setzt die gesenkte Forderung auf den vollen Preis zurück, und der Spieler fällt aus dem verfügbaren Bestand. | `market/segments.ts` 60 (`askingOf`), `lead/slotPlan.ts` 112 (`freeFor`). Nachgerechnet, Stärke 8,9 im Juli, Forderung 0,8: 16.500 € ohne, 20.500 € mit Folgevertrag (+24 %). | Die Option kann Aufstiege verhindern, gerade im Juli, wo fast die Hälfte stattfindet. | Beide Stellen in die Bauliste. Forderung läuft bei Option weiter wie ohne Folgevertrag. |
| 3 | **Die Zählung im Mai (E) unterschätzt den Bedarf von Liga 1 um rund die Hälfte.** Alle passenden Ausländer ohne Vertrag werden abgezogen, aber viele landen nicht in dieser Liga. Betroffen ist Entscheidung E, Menge Punkt 2. | Gezählt, 80 Sommer, Liga 1: 22,6 offene Plätze. Neu nach der Regel 5,8, nötig 11,7. Rechnung in Abschnitt 4. | Q3 (7 bis 9 Ausländer je Aufsteiger) wird wahrscheinlich verfehlt. | Spieler ab 33 nicht als Angebot zählen und den Rest zum Saisonwechsel noch einmal abgleichen. **Entscheidung Matthias.** |
| 4 | **Q4 und P3 arbeiten gegeneinander.** Der Aufsteiger ist schwach, weil Liga 2 auf Abstand bleibt. Genau das ist das Ziel P3. | Online: Abstand −0,35, abgehängt 36 %. Paket A: −0,10, abgehängt 66 %. Späterer Aufsteiger im Jahr davor: 10,86 → 10,50; Spieler ab Stärke 12 in seinem Kader 2,4 → 1,0. Die Kurve bringt Liga 2 in der Spitze nur rund 0,1 neue Spieler je Sommer. | „Höchstens 40 %“ ist mit der Kurve allein kaum erreichbar. | Vor dem Lauf festlegen, welches Ziel Vorrang hat. Die schwächere Liga 2 als eigene Ursache führen. |

### Vor dem Bau klären

| Nr | Befund | Beleg | Folge im Spiel | Vorschlag |
|---|---|---|---|---|
| 5 | **„Der eigene Verein hat den Platz schon besetzt“ ist weitgehend widerlegt.** | Am 1. Juni war die Positionsgruppe beim eigenen Verein nur bei 7 % der späteren Seitwärtswechsler voll. Im Schnitt waren 4,3 Plätze offen (2.078 Fälle; übernommene Jugendspieler nicht mitgezählt). | Die Begründung der Option trägt nicht. Naheliegender: Im Juli bieten viele Drittligisten, und der eigene hat bei diesen Spielern keinen Treuevorteil mehr (Befund 1). | Begründung ändern. Die Option bleibt sinnvoll, weil sie das Verhandeln vor Juni erlaubt. |
| 6 | **Das Festhängen hängt stark am Alter, nicht nur an der Stärke.** Mit 22 endet der Nutzen für die U23-Plätze. | Abschnitt 3 | Eine mildere Bremse allein löst es nicht. | Abschnitt 3, Option 5 |
| 7 | **Option 3 berührt eine Entscheidung (E).** Das Konzept sagt, nur die Grenze sei entschieden. In Paket A steht unter 3.1 als E auch: „lernt dort kaum noch dazu (wie heute noch 10 %)“. | `konzept-talente-markt.md` 3.1 | 50 % statt 10 % ändert den Sinn der Regel. | Matthias ausdrücklich fragen, nicht als reine Zahl behandeln. |
| 8 | **Steigt der eigene Verein auf, gilt er als „höhere Liga“.** Verglichen wird die neue Liga des Bieters mit der **heutigen** Liga des Spielers. | `training/development.ts` 62–65 (`climbView`) | Ein anderer Zweitligist kann dem Aufsteiger das Talent mit Option und 20 % Nachlass nehmen, obwohl beide gleich hoch spielen. | Option nur, wenn der Bieter höher spielt als der eigene Verein in der **neuen** Saison. |
| 9 | **Der eigene Verein kann im Juli nicht mitbieten.** Mit Folgevertrag ist er gesperrt, und der bestehende Vertrag zählt beim Vergleich nicht. | `market/offers.ts` 47 (`availability`), `club/marketAi.ts` (`decide`) | Das Talent nimmt jedes Angebot von oben, das gerade reicht. Ein Zweitliga-Manager kann gezielt bis Juli warten. | Festlegen: Ist das gewollt? Wenn ja, ins Verhandlungsfenster und in die Meldung. |
| 10 | **Superstars: Die Bauprobleme aus Paket A 3.7 fehlen in A2.** Die KI sucht Ausländer nur mit freier Lizenz und offenem Platz. | `club/planMarket.ts` 107. Bei den vier Reichsten sind 52 % der Kader mit 11 Ausländern voll. | Ungefähr die Hälfte der Zielgruppe kann nicht bieten. „Keine Sonderregel“ reicht nicht. | Tausch gegen einen schwächeren Ausländer als Teil von C beschreiben, mit Test „Kader und Lizenzen voll“. |
| 11 | **Der Aufschlag von 25 % verschwindet beim ersten Angebot.** Werte über 1 bleiben am Monatswechsel nur ohne offenes Angebot erhalten. | `market/pricing.ts` 107. Nachgerechnet: ohne Angebot 1,25 → 1,20, mit Angebot gelöscht, also 1,00. | Nach dem ersten Gebot kostet der Star wieder den normalen Preis. | Zeile in die Bauliste, Test dafür. |
| 12 | **Unverkaufte Stars können den Preis heben.** Wer ohne Verein geht, zählt mit seiner letzten Forderung als Abschluss. Bei Superstars läge sie über dem Marktpreis. | `market/pricing.ts` 117, `market/basePrice.ts` (`leaveMarket`) | Niemand kauft, und der Preis starker Ausländer steigt trotzdem. Die Größe ist nicht gemessen. | Superstars ohne Verein nicht als Abschluss werten. |
| 13 | **Q7 (ab 50 % mit zwei Bietern) hat keinen Ausgangswert.** | Ausländer ab Stärke 14,5 in S7-L1: 238 Abschlüsse, nur 38 % mit mindestens zwei Bietern am Ende. | Das Ziel liegt deutlich über dem heutigen Markt. | 38 % als Ausgangswert eintragen. |
| 14 | **Überlappende Stufen zwischen den Ligen.** 11 bis 12 ist „Breite“ in Liga 1 und „Spitze“ in Liga 2; 9 bis 10 liegt in Liga 2 und 3. | Konzept Teil B; im Mittel 9,7 von 43,5 freien Ausländern liegen in diesen Bereichen. | Ohne Regel zählt ein Spieler doppelt, es kommen noch weniger. | Festlegen: Jeder zählt einmal, zuerst bei der höheren Liga. |
| 15 | **Liga 3 bekommt die meisten neuen Ausländer.** | Nach der Regel je Sommer: Liga 1 5,8, Liga 2 3,9, Liga 3 18,6. | Liga 3 wird stärker, Liga 1 kaum. Der Abstand Liga 2 zu 3 schrumpft. Deutsche verlieren vor allem dort Plätze. | `wGap23` mit Stopp-Grenze in den Messplan. |
| 16 | **Die Preisbremse (E, Punkt 3) greift bei Ausländern kaum.** Ihre Forderung fällt nicht unter den Auslandspreis. Die vorhandene Regel mittelt außerdem über alle Spielergruppen, wenn keine angegeben ist. | `market/pricing.ts` (Untergrenze `floor`), `market/basePrice.ts` (`dealSignal`) | Die Menge folgt den Preisen der Deutschen oder gar nicht. | Nur Ausländer vergleichen; prüfen, ob die Regel dann noch etwas bewirkt. |

### Später

| Nr | Befund | Beleg | Vorschlag |
|---|---|---|---|
| 17 | Rückkehrer aus dem Ausland kommen erst beim Saisonwechsel, also nach der Zählung im Mai. | `data/src/transition.ts` 207 | Beim Abgleich im August mitzählen. |
| 18 | Mit milderer Bremse wird die Grenze teilweise selbsttragend: Talente wachsen, das oberste Viertel steigt, die Grenze steigt mit. Online war sie fest. | `base/niveau.ts` (`measure`) | `niveau.top` je Liga und Saison in den Bericht. |
| 19 | 3 Superstars je Welt passen nicht zu weiteren Ländern. | Konzept Teil C | „3 je oberster Liga“. |

### In Ordnung

- **Frist 31. Juli:** Der Saisonwechsel übernimmt den neuen Vertrag am 1. August. Ich habe keine Lücke gefunden, in der ein Talent verschwindet.
- **Kaderplan und Budget des abgebenden Vereins** rechnen aus den Verträgen und planen nach dem Abgang von selbst neu. Die Mannschaft sucht ab dem nächsten Montag Ersatz.
- **Ausbildungsentschädigung:** Sie wird beim Aufstieg fällig, solange der Spieler beim Ausbildungsverein steht und U23 ist. Die Verlängerung löst sie nicht aus. Ab 23 oder bei fremden Talenten bekommt der Drittligist nichts.
- **Einjährige Verträge ab 31:** Superstars sammeln sich nicht an. Das deckt sich mit dem Konzept.
- **Superstars 15 bis 15,5:** Der Vorschlag ist plausibel. Stärke 15,5 kostet in der Startwelt 1,24 Mio. €, mit Aufschlag 1,55. Je nach Absicherung (15 / 17,5 / 20 % des Budgets) könnten das im Schnitt 1,4 / 2,9 / 4,3 Vereine zahlen. Bei 16 wären es deutlich weniger.

---

## 3 Festhängende Talente (Punkt 2b)

### Was die Daten zeigen

**a) Gleiche Stärke, anderes Alter: stark verschiedene Chancen.** Deutsche bis 24 in Liga 3, Vertrag läuft aus, S7-L1 Paket A, ab 2028. „Alter“ = Saison minus Geburtsjahr.

| Stärke | bis 21 steigt auf | 22 bis 24 steigt auf |
|---|---|---|
| 8,7 bis 8,9 | 52 % (2.114) | **28 %** (1.574) |
| 9,0 bis 9,4 | 62 % (508) | **39 %** (786) |
| ab 9,5 | 85 % (144) | 67 % (356) |

Von Liga 2 zu Liga 1 ist es genauso: Bei Stärke 10,3 bis 10,8 steigen 78 % der Jüngeren auf, aber nur 51 % der 22- bis 24-Jährigen.

**b) Wer hängt fest?** Seitwärtswechsler ab 8,7, in den vier Saisons danach nie höher: bis 21 Jahre 24 %, mit 22 bis 24 Jahren 47 %, zusammen 38 %. Das Konzept nennt 47 %; meine Abgrenzung weicht ab, den Unterschied konnte ich nicht klären. In einer Teilauswertung nach Alter war ein Drittel bis zwei Fünftel der „nie Aufgestiegenen“ gar nicht mehr im Spiel. Sie hängen also nicht fest, sondern sind weg.

**c) Die Bremse ist echt, aber kleiner als gedacht.** Bei gleicher Stärke und ähnlichem Potenzial wachsen Talente bis 21 in Liga 3 um 0,06 je Jahr, in Liga 2 um 0,22 (22 und 23 Jahre: 0,04 und 0,14). Die 0,33 im Konzept sind zu hoch gegriffen.

**d) Stärke 9,0 ist keine Schwelle.** Auch mit 9,0 bis 9,4 steigen 38 bis 61 % nicht auf. Erst ab 9,5 wird der Aufstieg zur Regel.

**Deutung (gut gestützt, aber nicht einzeln getestet):** Zweitligisten holen Talente vor allem für die U23-Plätze. Die vorgezogene Suche gilt nur, wenn der Spieler einen offenen U23-Platz füllt (`club/planMarket.ts` 318). Mit 23 zählt er in Liga 2 nicht mehr und konkurriert nur noch mit seiner Stärke. Ein Teil des Altersunterschieds kann auch am größeren Potenzial der Jüngeren liegen.

### Wie schnell wächst ein Talent mit 8,9?

Nachgerechnet mit der Entwicklungsfunktion: 21 Jahre, Potenzial 10,4, Grenze 8,9, ohne Einfluss von Eiszeit und Noten.

| Wachstum über der Grenze | nach 1 Jahr | nach 2 | nach 4 | 9,5 erreicht nach |
|---|---|---|---|---|
| 10 % (heute) | 8,93 | 8,96 | 9,02 | nie vor 25 |
| 30 % | 8,99 | 9,07 | 9,22 | nie vor 25 |
| **50 %** | 9,04 | 9,17 | 9,38 | 5 bis 6 Jahren |
| 75 % | 9,11 | 9,29 | 9,56 | 3 bis 4 Jahren |
| 100 % | 9,17 | 9,39 | 9,70 | 2 bis 3 Jahren |

50 % bringen das Talent in einem Jahr über 9,0. Die 9,5 erreicht es vor dem 25. Geburtstag nur, wenn es sehr jung startet oder viel Potenzial hat (bei 11,5 nach rund zwei bis drei Jahren).

### Vergleich

| Option | Wirkung auf das Festhängen | Nebenwirkung | Urteil |
|---|---|---|---|
| 1 nur Aufstiegsoption | keine; „quer“ wird zu „bleibt“. Mit Befund 1 und 2 sogar schädlich | wenig | nur repariert sinnvoll |
| 2 Grenze höher | wie Option 3, aber ohne Bremse bis zur neuen Grenze | widerspricht E | nein |
| 3 Bremse auf 50 % | **gering bis mittel.** Überschlag mit den Chancen aus Tabelle a: rund ein Sechstel weniger Festhänger, also 47 → etwa 40 %. Das Ziel Q11 (30 %) wird verfehlt | Ligaschnitt höchstens rund +0,015 je Jahr in Liga 3, +0,01 in Liga 2, vor Rückkopplung. Drift ist also kein Hauptgrund dagegen. Berührt E | hilft, reicht nicht |
| 4 = 1 und 3 | wie 3 | wie 3 | besser als 1 oder 3, lässt die Altersklippe stehen |
| **5 = 1 repariert + Nachfrage von oben** | setzt an der Altersklippe an. Obergrenze: Hätten 22- bis 24-Jährige die Chancen der Jüngeren, sänke der Anteil auf rund 25 % | Zweitligisten holen weniger Ältere. Wirkung nicht gemessen | **Empfehlung** |

**Option 5 genau:** Zweit- und Erstligisten dürfen ein Talent, das seiner Liga entwächst, ab November auch für einen normalen Platz der Breite holen, nicht nur für einen offenen U23-Platz. Bedingungen bleiben: Es passt zum Platz, zur Position und ins Budget. Bewertet wird es mit der vorhandenen Rechnung, die Stärke in zwei Jahren schon einrechnet (`lead/value.ts`).

- Keine Hilfsgröße, keine neue Zahl: Nur die U23-Bedingung in `sought` fällt weg.
- Ein Verein, der nur auf „jetzt“ plant, gewichtet die Zukunft weiter mit null. Das begrenzt die Wirkung.
- Das Talent bekommt zwei Chancen: früh durch die Suche, bis 31. Juli durch die Option.

*Beispiel:* Ein 22-Jähriger mit 8,9 und Potenzial 10,4. Heute bietet der Zweitligist im November nicht, weil der Spieler nächste Saison kein U23 mehr ist. Mit Option 5 darf er ihn für die vierte Reihe holen. Kommt kein Angebot, verlängert das Talent zu Hause für ein Jahr und darf bis Ende Juli noch weg.

### Empfehlung

1. **Option 5 bauen**, mit den Korrekturen aus Befund 1, 2 und 8.
2. **Die Bremse zunächst bei 10 % lassen** und 50 % als eigenen Stand im selben Lauf mitrechnen. Bleibt Q11 ohne sie über 30 %, liegt die Zahl für die Entscheidung schon vor.
3. **Nicht höher als 50 %**, solange E gilt. Bei 75 % wäre die Grenze kaum noch spürbar.

**Lohnt sich der Aufstieg für das Talent bei 50 % noch?** Ja. Oben wächst es weiter etwa doppelt so schnell, dazu kommen Nachlass und Prestige.

---

## 4 Nachgerechnet: Menge der Ausländerkurve

Mittel aus 8 Welten × 10 Sommern (2030 bis 2039), Stand 15. Mai, Kurve mit den Startwerten des Konzepts.

| Liga 1 | Plätze laut Kurve | im Mai frei | davon nächste Saison wirklich in Liga 1 | neu nach der Regel |
|---|---|---|---|---|
| Spitze 13 bis 14,5 | 5,6 | 5,0 | 4,2 | 1,5 |
| Stammspieler 12 bis 13 | 9,0 | 8,0 | 5,1 | 1,8 |
| Breite 11 bis 12 | 7,9 | 6,0 | 2,2 | 2,5 |
| **Summe** | **22,6** | 18,9 | 11,5 | **5,8** (nötig 11,7) |

| | offene Plätze | neu nach der Regel | nötig |
|---|---|---|---|
| Liga 2 | 12,7 | 3,9 | 8,4 |
| Liga 3 | 34,5 | 18,6 | 26,3 |

- „Neu“ wird je Sommer und Stufe gerechnet und dann gemittelt, deshalb ist es nicht einfach Plätze minus frei.
- „Nötig“ zählt nur ab, wer später wirklich in dieser Liga spielt. Das ist eine Obergrenze: Mit anderem Angebot würden sich auch andere Spieler entscheiden.
- **29 von 43 freien Ausländern sind dann 33 oder älter.** Wer ohne Vertrag bleibt, hört ab 33 zu 35 bis 100 % auf (`data/src/transition.ts` 152 ff.).

*Beispiel:* Liga 1 braucht neun Stammspieler. Acht passende stehen im Mai ohne Vertrag da, also kommt rechnerisch fast niemand Neues. Drei der acht landen aber nicht in Liga 1, und ihre Plätze bleiben leer.

---

## 5 Zusammenspiel

- **Kurve gegen Aufsteiger:** Sie wird je Liga berechnet, nicht je Verein. Der Aufsteiger bekommt nur, was die Reichen übrig lassen.
- **Kurve gegen Abstand der Ligen:** Viel Nachschub in Liga 3, wenig in Liga 1 drückt P3 und `wGap23`.
- **Superstars gegen Kurve:** Holt ein Reicher einen Star im Tausch, wird ein Ausländer um 12 bis 13 frei. Das hilft den Mittleren, senkt aber die nächste Menge der Kurve.
- **Bremse und Aufsteiger:** Beim späteren Aufsteiger stehen im Jahr davor 9,5 Spieler über der Grenze (online 0). Die strenge Grenze in Liga 2 ist ein möglicher Teil seiner Schwäche, nicht getrennt gemessen.

**Grün, obwohl das Spiel schlechter wird:**

| Kennzahl | wird grün, wenn … |
|---|---|
| Q1 Seitwärtswechsel | die Talente nur noch zu Hause sitzen bleiben |
| Q5, Q6 Budget genutzt | ein einziger Verein alle Stars kauft |
| Q8 Ausländer finden Verein | zu wenige erzeugt werden |
| Q11 Festhängen | der Nenner sich ändert, etwa weil mehr Talente das Spiel verlassen |

---

## 6 Was fehlt

**Kennzahlen**
- Talente nach Alter getrennt: bis 21 und 22 bis 24. Der Durchschnitt verdeckt das Problem.
- Q11 als feste Messregel im Labor. „Nicht mehr im Spiel“ getrennt zählen.
- Talente Liga 2 zu Liga 1. Dort hat Paket A die Grenze am stärksten verändert (13,5 → 10,7), gemessen wird nur Liga 3.
- Abstand Liga 2 zu 3, Ausländer je Verein in jeder Liga, Einsätze Deutscher von 24 bis 28 (Q9 endet bei 25).
- Superstars: Verteilung auf Vereine, Tausch oder freier Platz, Zahl der unverkauften.
- Stärke der Liga 2 und des späteren Aufsteigers im Jahr davor.

**Messplan**
- Zwei Stände reichen nicht, weil Talente, Bremse und Kurve alle auf Liga 2 und die Aufsteiger wirken. Vorschlag, drei Stände, zusammen rund vier Stunden:
  1. alles, Bremse 10 %
  2. wie 1, Bremse 50 %
  3. wie 1, ohne Kurve
- Stopp-Grenze Q11 „über 45 %“ liegt fast am heutigen Wert. Vorschlag: über 38 %, nach Festlegung der Messregel neu setzen.
- Ausgangswerte für Q1, Q2, Q7, Q8 und Q9 vor dem Lauf aus S7-L1 eintragen.

**Tests beim Bau**
- Talent **über** der Grenze verlängert mit Option beim eigenen Verein.
- Forderung mit Option ist im Juli nicht höher als ohne.
- Eigener Verein steigt auf; Bieter steigt ab, nachdem er unterschrieben hat.
- Superstar: Forderung mit offenem Angebot am Monatswechsel; alle elf Lizenzen belegt.
- Jeder freie Ausländer zählt über alle Ligen genau einmal.

**Abdeckungsliste Schicht 7**
- Keine Zeile für die neuen Stellschrauben `LEAGUE_TOP.SHARE`, `CLIMB.*`, `TALENTS_ON`, `STRONG_IMPORTS.over`, `FILLER_UNDER`.
- A6 und A14 nennen noch `LEVEL_CAP`; für Liga 2 und 3 gilt jetzt `niveau.top`.
- A14 und A15 messen nur Liga 3.
- Keine Zeile für den Abstand der Ligen, obwohl er im Labor gemessen wird.
- Keine Zeile für Ausländer je Liga und deren Nachschub.
- A21 (Förderspieler) hat keine Kennzahl, obwohl Paket A die Abgabegrenze verschärft hat.

**Regeln**
- Kein Verstoß im Konzept gefunden. Beim Bau beachten: Mengen, Anteile und Aufschlag nach `config` oder `leagueSystem.ts`, kein neues `'DE'`, Superstars am Spieler kennzeichnen statt als Liste an der Welt.

---

## 7 Entscheidungen für Matthias

1. Talente: Option 5 mit repariertem Teil A?
2. Bremse: bei 10 % bleiben und 50 % nur mitmessen?
3. Ausländer ab 33 im Mai nicht als Angebot zählen, im August abgleichen (ändert E, Menge Punkt 2)?
4. Was hat Vorrang: Abstand der Ligen (P3) oder ein starker Aufsteiger (Q4)?
5. Superstars: Tausch gegen einen schwächeren Ausländer erlauben?

---

## 8 Nicht geprüft

- **Wirkung von Option 5 im Lauf.** Die 25 % sind eine Obergrenze aus dem Altersvergleich, keine Vorhersage.
- **Gebote der Zweitligisten im Einzelnen.** Die Rohdaten enthalten Abschlüsse und Zahl der Bieter, nicht wer warum nicht geboten hat.
- **Potenzial** ist nur für Spieler bekannt, die am Ende noch in der Welt waren. Die Fallzahlen in Tabelle a enthalten auch Spieler ohne bekanntes Potenzial, der Wachstumsvergleich nicht.
- **Genauer Anteil** von Grenze, Ausländern und Lückenfüllern an der schwächeren Liga 2: dafür fehlen getrennte Stände.
- **Welt mit Manager**, Zeit nach Saison 15, Extremstrategien.
- **Regression** gegen die Basen der Schichten 4 bis 6.
- **Förderlizenz** als Weg für Talente (Zweitligist verpflichtet und verleiht zurück): nur am Code angesehen. Heute sperrt die Abgabegrenze (0,3 unter der Entwicklungsgrenze) genau diese Spieler.
