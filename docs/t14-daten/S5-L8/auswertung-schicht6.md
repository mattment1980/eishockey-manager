# T-14 Schicht 6, Schritt 5 – Auswertung der Rohdaten S5-L8 „Wirtschaft“

Stand 28.12.2026. Ausgewertet: alle R-Zeilen aus `abdeckung-schicht6.md` (Fassung 2). **Kein neuer Lauf, kein Code geändert.** 4 Welten (2026–2029) × 12 Saisons; wo nicht anders genannt ohne die erste Saison und ohne Vereine ohne Abschlussbilanz. Werte immer Liga 1 / 2 / 3.

## Das Wichtigste

1. **Sparstufe 1 ist in Liga 3 nicht das „normale Aufbaujahr“.** Nur 21 % der Vereinsmonate in Stufe 1+ kommen von Vereinen, die planmäßig ihr Polster aufbauen (Liga 1 und 2: je 9 %). Die Code-Analyse (0, Punkt 2) hatte mehr erwartet. Der Umbau E2 ist richtig, bringt aber wenig.
2. **Das Problem ist der Start ins Jahr.** Wer im Minus startet, endet zu 64 % wieder im Minus und kippt zu 40 % in eine Krise; sonst sind es 6 %.
3. **Absteiger in Liga 3 (O-131) scheitern nicht an Halle oder Krediten**, sondern am leeren Konto, das sie mitbringen.
4. **Aufsteiger planen zu optimistisch:** In Liga 1 fehlen im ersten Jahr rund 450 T€ gegenüber dem Plan.
5. **Fanbasis und Auslastung steigen jedes Jahr weiter.** Der Mittelwert über den Lauf verdeckt das: In Liga 3 liegt die Auslastung seit Saison 10 über dem Ziel.
6. **Tribünen lohnen sich** (Median 3,6-fach). E3 ist damit bestätigt.
7. **Prestige-Bauten sind als Geldsenke zu schwach:** Viertelfinalisten bauen 0,6 statt 2–5 Mio. €.
8. **Die Pauschale für Unvorhergesehenes reicht nur in Liga 1.** In Liga 3 liegt das an der Medizin, in Liga 2 an Abfindungen und Ereignissen (Abschnitt 6).

## 1 Zeilen mit Ziel

| Zeile | Kennzahl | Ergebnis | Ziel | Ampel |
|---|---|---|---|---|
| A7 | erreichter ÷ geplanter Aufbau, Median | alle 0,53; 0,10 / 0,16 / 0,75 (26 / 47 / 153 Fälle) | mind. 0,5 | 🔴🔴🟢 |
| A8 | erreichte ÷ geplante Tilgung, Median | 2,5 / 1,2 / 1,0; ohne Ausgleich durch den Mäzen 1,7 / 0,5 / 0,7 | mind. 0,5 | 🟢🟢🟢 |
| A10 | Konto minus `planEnd`, Median vom Umsatz | nur Rücklage abgezogen 0,1 / 0,3 / 0,3 %; ganz bereinigt 0,8 / 1,2 / 0,7 % | ±1 % | 🟢🟡🟢 |
| A14 | Flattern, 5 und mehr Wechsel | 0; auch 3 und mehr nur 0,5 / 1,0 / 0,2 % | höchstens 1 % | 🟢🟢🟢 |
| A17 | nach tiefem Minus wieder heraus | 57 % (21 von 37) | mind. 60 % | 🟡 unsicher |
| A21 | Tribüne binnen drei Jahren bei voller Halle | Klassenerhalt oder Stufe 1+ 11 %, „Win now“ 11 %, Aufbau 47 % | mind. 50 % | 🔴🔴🟡 (je Lage) |
| A24 | Mehreinnahmen ÷ Rate, Tribünen | **3,6** (21 Blöcke, 71 % lohnen sich) | mind. 1,0 | 🟢 |
| A25 | alle Raten höchstens 8 % beim Bestellen | nicht prüfbar, siehe 5 | genau | – |
| A31 | Bausumme Viertelfinalist (mind. 8 von 12 Mal im Viertelfinale, höchstens ein Titel) | **0,6 Mio. €** (17 Vereine, 0–2,6) | 2–5 | 🔴 |
| A31 | Bausumme Dauermeister | 2,6 / 3,6 / 4,1 Mio. € (3 Vereine) | 4–8 | 🔴 unsicher |
| A33 | Vertrauensabzug Gelände je Verein und Saison | 0,64 / 0,02 / 0; Liga 1 ab Saison 8: 1,14 | höchstens 1,5 / 0 / 0 | 🟢🟡🟢 |
| A39 | Fanbasis, Saison 1 bis 12 | **+6,7 / +9,5 / +6,5 Punkte**, steigt weiter | ±5 | 🔴🔴🔴 |
| A47 | Umsatz des Aufsteigers in Liga 1, viertes Jahr | 69 % (13 Fälle, 52–89) | mind. 65 % | 🟢 unsicher |
| A54 | Strafen, mit Lizenz- und Akademiestrafen | 0,15 / 0,18 / 0,12 % | höchstens 0,5 | 🟢🟢🟢 |
| A55 | Abfindungen Trainer und Spieler | 0,18 / 0,36 / 0,25 %; schlechtestes Zehntel ab 0,8 / 1,2 / 0,8 % | höchstens 0,5 | 🟢🟢🟢 |
| A57 | Saldo der Ereignisse, Median | −0,43 / −0,56 / −0,43 % | ±0,5 | 🟢🟡🟢 |
| A59 | Ergebnis des Aufsteigers im ersten Jahr, Median | **−5,8** / −3,2 % | mind. −5 | 🔴🟢 |
| A62 | Neulinge in Stufe 2+, erste drei Jahre | 3 % der Monate, 11 % der Vereinssaisons; keine Insolvenz | höchstens 20 %; keine | 🟢 |
| A63 | Ergebnis der drei ärmsten Vereine in Liga 3, Median | −2,9 % (86); ohne Bilanz −5,2 % (46, Stand letzter Spieltag) | mind. −3 | 🟢 knapp |
| A69 | Pflichtbau des Absteigers | 10 von 14 mit höheren Raten | 0 | 🔴 (B-60) |
| A73 | Einnahmen nach der Hauptrunde, geplant ÷ gebucht | 0,99 / 1,08 / 1,03 | 0,9–1,1 | 🟢🟢🟢 |
| A74 | Unvorhergesehenes ÷ Pauschale | **1,07 / 1,70 / 1,86**; nachgerechnet 1,00 / 1,59 / 1,79 | 0,8–1,2 | 🟢🔴🔴 |
| B24 | gute Finanznote bei Konto im Minus | 0 Fälle | nie | 🟢 |

A7 ist in Liga 1 und 2 kaum steuerbar: Der geplante Aufbau beträgt wenige Prozent vom Umsatz, die Ergebnisse streuen um ±7 %.

## 2 Zeilen ohne Ziel

| Zeile | Ergebnis |
|---|---|
| A3 | Rund die Hälfte der Vereine plant einen kleinen Verlust (über 0,5 % vom Umsatz: 50 / 48 / 49 %); von den Vereinen mit Verlust waren es 58 / 55 / 59 % |
| A5 | Untergrenze, Median vom Umsatz: 1,7 / 3,9 / 6,4 %. Konzern 9–10 %, Mäzen 0 %, Tradition 0,2 / 3,5 / 6,1 % |
| A16 | Im Minus gestartet kippen 40 %, übrige 6 % |
| A18 | Vertragsauflösungen je Liga und Saison 3,8 / 2,2 / 0,9; Gehaltsverzicht und Notprogramm nicht gespeichert |
| A20 | Überschuss vom Umsatz: Klassenerhalt oder Stufe 1+ 2,5 %, Aufbau 4,1 %, „Win now“ 4,6 %, „Win tomorrow“ 3,1 %, Dynastie 6,7 %. Bei Klassenerhalt gehen 21 % in den Kader, 0 % in die Halle, 75 % bleiben liegen |
| A40 | Dauerkarten 38 / 40 / 38 % der Tickets |
| A41 | Catering je Zuschauer 8,7 / 6,3 / 5,4 €, Fanshop 1,6 / 2,6 / 3,5 € |
| A49 | Spenden 18 / 32 / 81, Konzernzuschuss 1 Fall |
| A53 | Feste Kosten vom Umsatz 25 / 27 / 32 %; kleinstes gegen größtes Drittel in Liga 3: 37 gegen 27 % |
| A55 | Abfindung Trainer je Verein: Saison 4,1 / 4,2 / 1,6 T€, Sommer 4,9 / 3,7 / 1,6 T€. **O-95 ist damit beantwortet: kein Geldproblem** |
| A61 | Nachwuchsspieler im ersten Vertragsjahr, die Kaderplätze füllen: Ø 0 / 0,2 / 0,4; Absteiger in Liga 3 1,4, höchstens 14 (früher 17,4, aber anders gezählt: Mindestgehalt) |
| A65 | Mit den Abgängern verschwinden je Welt und Saison 95 T€ Guthaben und 119 T€ Schulden |
| A71 | Raten von Halle und Akademie, Median 1,3 / 1,4 / 0 % vom Umsatz, höchstens 8,7 / 11,4 / 10,2 % |
| A72 | Mietaufschlag des Betreibers: 20 Vereine in Liga 1, Median 2,6 % vom Umsatz, höchstens 6,1 %. **Wächst:** 1,8 % am Anfang, 3,0 % am Ende |
| A75 | Nachwuchsförderung nach Abzug der Abgabe, reichste gegen ärmste vier: 224 / 90, 88 / 45, 39 / 13 T€. **Sie hilft den Reichen mehr** |
| A70 | Playoff-Einnahmen Top 4 gegen Bottom 4 in Liga 1: 1.434 gegen 28 T€ (Ausgangswert für E7) |

**Schere in Liga 1** (reichste gegen ärmste vier, Mio. €): Tickets 7,2 gegen 2,7 · Sponsoren 8,6 gegen 4,3 · Catering 3,6 gegen 0,8 · Playoffs 1,4 gegen 0,03.

## 3 Die Hauptfragen im Einzelnen

### 3.1 Sparstufe 1 (E2, A12, O-122)

Woher die Vereinsmonate in Stufe 1+ kommen:

| Verein … | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| war in der Saison auch in Stufe 2+ | 44 % | 48 % | 44 % |
| startet im Minus | 17 % | 15 % | 7 % |
| **baut planmäßig sein Polster auf** | **9 %** | **9 %** | **21 %** |
| plant bis zu 2 % unter der Untergrenze | 3 % | 9 % | 11 % |
| plant darüber, rutscht in der Saison ab | 27 % | 19 % | 16 % |

- **Laufen diese Vereine nach Plan?** Ja. Höchstens 2 % schlechter als der bereinigte Plan: Aufbaujahr **71 %** (184 Fälle), übrige Vereine mit Start im Plus **70 %**. Je Liga 69 / 52 / 75 % (16 / 31 / 137 Fälle); der niedrige Wert in Liga 2 ist bei 31 Fällen nicht gesichert.
- Der frühere Vergleich „lange in Stufe 1“ (49 / 53 / 67 % gegen 70 / 69 / 69 %) führt in die Irre: Dort sind auch Vereine enthalten, die erst durch ein schlechtes Jahr in Stufe 1 gerutscht sind.
- **Aber sie sind gefährdeter:** Im Aufbaujahr erreichen 44 / 48 / 37 % in derselben Saison Stufe 2, sonst 4–6 %. Sie wirtschaften gleich gut, haben aber kein Polster für Pech.
- **Stufe 1 schadet ihnen am Kader kaum:** Das Budget ist zu 97 % genutzt, wie bei allen; die Stärke entspricht dem Plan. Sie haben 23,7 statt 25,1 Spieler.

### 3.2 Erwarteter Kontostand (O-139)

- Es fehlen Spielerprämien (0,7 / 0,5 / 0,2 % vom Umsatz) und die Saisonrücklage (0,4 / 0,5 / 0 %). Zusammen **rund 1 % oder weniger**, nicht 2–3 %.
- Trotz des Fehlers trifft der Plan im Median fast genau, weil sich Abweichungen aufheben:

| Mittel, % vom Umsatz | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Spielergehälter unter Plan | +1,9 | +1,9 | +2,3 |
| Zuschauer, Playoffs, Catering | −0,7 | −1,4 | −1,1 |
| Prämien | −0,3 | −0,1 | −0,3 |
| Sponsoren | −0,6 | −0,2 | +0,1 |
| übrige Kosten | +0,2 | +0,6 | −0,7 |

- **Finanznote:** heute „gut“ in 49 / 51 / 51 % der Fälle, nach einer Bereinigung in 60 / 59 / 58 %. Sie fällt also etwas zu streng aus; das kostet Vertrauen.
- Folge für E2: Mit bereinigtem Plan steigt der Anteil der Vereine mit Aufbaujahr leicht (6 → 7, 15 → 18, 24 → 26 %).

### 3.3 Absteiger in Liga 3 (O-131, A60)

40 Absteiger mit Bilanz, 14 davon in Stufe 2+:

| Start der Saison | Absteiger | in der Liga geblieben |
|---|---|---|
| im Minus | 8 von 10 in Stufe 2+ | 68 % |
| zwischen 0 und Untergrenze | 5 von 9 | 28 % |
| darüber | 1 von 21 | 2 % |

- Fast die Hälfte der Absteiger (19 von 40) startet im Minus oder unter der Untergrenze, bei den übrigen sind es 38 %. Im Minus starten 25 gegen 15 %.
- Im neuen Jahr wirtschaften sie **besser** als die anderen: +1,0 gegen −0,4 % vom Umsatz. Kreditraten 0,8 %, stillgelegte Halle kaum spürbar.
- Ursache ist damit das Abstiegsjahr davor (Median −2,5 % vom Umsatz). Ein eigener Eingriff ist nicht begründet, die Fallzahl zu klein.

### 3.4 Aufsteiger (O-126, A59)

| Erstes Jahr | Liga 1 | Liga 2 |
|---|---|---|
| Zuschauer, Catering, Playoffs gegen Plan | −9 % (−292 T€) | −5 % (−126 T€) |
| Sponsoren gegen Plan | −5 % (−160 T€) | −4 % (−41 T€) |
| Ergebnis vom Umsatz, Mittel: geplant / erreicht | −2,1 / −5,2 % | −1,7 / −2,7 % |

- **Wahrscheinliche Ursache (Code):** Die Zuschauerprognose nimmt die Mitte zwischen Vorjahr und neuer Erwartung (`PLAN_SPORT_SHARE` 0,5, `planning.ts:56`). Das Vorjahr war die Aufstiegssaison mit vielen Siegen. Bei den Sponsoren fehlen vor allem Aktionen (1,2 % vom Umsatz). Der Anteil jeder Ursache ist nicht getrennt gemessen.
- Bei Absteigern ist es umgekehrt: Sie nehmen 2–4 % mehr am Spieltag und 6–9 % mehr von Sponsoren ein als geplant.
- **Nicht gefährlich:** Aufsteiger starten mit rund 15 % Polster, nur 2 von 44 erreichen Stufe 2. Das zweite Jahr endet bei −2,8 %.
- Umsatz gegen den Ligaschnitt in Liga 1: 49 / 55 / 60 / 69 / 72 % in Jahr 1 bis 5 (44 / 26 / 14 / 13 / 11 Vereine).

### 3.5 Tribünen (E3, O-123)

- 21 selbst bezahlte Blöcke mit zwei Folgesaisons in derselben Liga: Tickets und Catering, um den Ligatrend bereinigt, bringen im Median das 3,6-Fache der Rate. 6 von 21 lohnen sich nicht.
- Die Hallen bleiben danach zu 86–100 % voll.
- **Lücke in E3:** „Win now“ baut genauso selten (3 von 27), wird von der neuen Regel aber nicht erfasst.

### 3.6 Fanbasis und Auslastung (A35, A39)

| Saison | 1 | 3 | 6 | 9 | 12 |
|---|---|---|---|---|---|
| Fanbasis Liga 1 | 64,7 | 66,2 | 68,6 | 69,5 | 71,4 |
| Fanbasis Liga 2 | 52,5 | 54,7 | 58,7 | 62,2 | 62,0 |
| Fanbasis Liga 3 | 47,0 | 48,1 | 49,5 | 50,6 | 53,5 |
| Auslastung Liga 1 (Ziel 86–95) | 84 | 92 | 92 | 94 | 94 |
| Auslastung Liga 2 (78–90) | 80 | 85 | 88 | 88 | 90 |
| Auslastung Liga 3 (70–83) | 71 | 76 | 81 | 83 | **85** |

Die Fanbasis steigt in allen vier Welten und allen drei Ligen. Der Mittelwert ist grün, das Ende des Laufs nicht mehr. Bei 20 Saisons wäre die Zeile voraussichtlich in mehreren Ligen rot.

## 4 Entscheidungen (S1–S8 alle getroffen, Matthias 28.12.2026)

| # | Frage | Empfehlung |
|---|---|---|
| S1 | **E2 – Sparstufe 1 umbauen?** Bedingung erfüllt, Wirkung klein, Risiko erhöht | schmal bauen: planmäßiger Aufbau gilt nicht als Stufe 1, Ausgaben über den Plan hinaus bleiben gesperrt |
|  | **Entschieden (Matthias 28.12.2026): nein, Stufe 1 bleibt wie heute.** Wer ein kleines Polster hat, soll erst sparen und dann angreifen; eine kleine Fehlkalkulation reicht sonst für den Absturz. Weiter beobachten (A12, A16). Beispiel Herne 2031: Mit vollem Spielerbudget und denselben Einnahmen rund −170 statt +122 T€ | – |
| S2 | **O-139 – erwarteten Kontostand bereinigen?** | ja, zusammen mit S1; die Finanznote wird dadurch etwas besser |
|  | **Entschieden (Matthias 28.12.2026):** überall bereinigen (Spielerprämien und Saisonrücklage aus `planEnd`). Folge: etwas mehr Vereine im Aufbaujahr und damit in Stufe 1 (6 → 7, 15 → 18, 24 → 26 %); A12 in Liga 3 im nächsten Lauf eng prüfen (heute 37, Ziel höchstens 40 %) | – |
| S3 | **Medizin** ist mit festen 30,6 T€ geplant und passt nicht (Ist ÷ Plan 0,62 / 1,10 / 1,37); **Pauschale** (0,8 %) reicht in Liga 2 nicht (Abschnitt 6) | Medizin realistisch planen; Pauschale S3b: 0,8 → 1,0 % (Matthias 28.12.2026) |
|  | **Entschieden (Matthias 28.12.2026):** Medizin im Etat nach dem eigenen Verein planen (gleiche Formel wie die Buchung: eigener Physio, eigene Medizinräume, dazu ein kleiner Betrag für die Reha-Klinik); Pauschale bleibt 0,8 %; die 2.500 € je Verletztem bleiben in allen Ligen gleich | – |
| S4 | **Tribünen:** Regel aus E3 auch für „Win now“? | ja |
|  | **Entschieden (Matthias 28.12.2026):** Die Tribünen-Regel aus E3 gilt auch für „Win now“ (oft ausverkauft + Rückzahlung innerhalb der Geduld → vor dem zusätzlichen Kadergeld; nicht in Sparstufe; alle Baukredite höchstens 8 % vom Umsatz). Im nächsten Lauf die Schere Arm/Reich mitprüfen | – |
| S5 | **Aufsteiger planen zu hoch** | nach einem Ligawechsel allein mit der neuen Erwartung rechnen |
|  | **Entschieden (Matthias 28.12.2026):** nach einem Ligawechsel zählt für die Zuschauerplanung nur der erwartete Platz in der neuen Liga (Auf- und Absteiger). **Die Aufstiegseuphorie gehört in den Plan:** Die Nachfrage steigt nach dem Aufstieg um 8 % (Liga 1) bzw. 16 % (Liga 2), die Hauptrunde bringt 4.193 → 4.348 bzw. 2.832 → 3.068 Zuschauer je Spiel; der Rückgang der Einnahmen kommt von den fehlenden Playoffs. Prüfgröße beim Umbau: Plan trifft die Hauptrunden-Einnahmen der Aufsteiger auf ±3 %. Fehlende Sponsorenaktionen getrennt klären | – |
| S6 | **Prestige-Bauten** bleiben weit unter dem Ziel | erst Ursache klären: Erwartung, Toleranz oder Geld |
|  | **Entschieden (Matthias 28.12.2026):** nichts umbauen, Ziele anpassen: Bausumme nach zwölf Saisons Viertelfinalist 0,5–2, Dauermeister 2,5–8 Mio. € (vorher 2–5 / 4–8), Referenzrechnung 8–16 bleibt, T-15 bleibt. Grund: Das Konto der vier Reichsten wächst nicht mehr (3,5 → 3,7 Mio. €, seit 2031 leicht fallend). Im nächsten Lauf Abstand Top 4 gegen Bottom 4 in Liga 1 gezielt mitmessen (Stärke 1,71 → 1,81; Siege 80 %; Etat rund 2,2–2,5 : 1); wächst er, Hebel vorlegen, zuerst die Nachwuchsförderung (A75) | – |
| S7 | **Fanbasis steigt immer weiter** | in Schicht 6 die Ursache klären, Langzeit in Schicht 7 prüfen |
|  | **Entschieden (Matthias 28.12.2026):** jetzt nichts ändern; im nächsten Lauf nach Tribünen (E3, S4) und Preisregel (E7) messen. Liegt die Auslastung dann in einer Liga weiter über dem Ziel, wird der Rückzug zum Grundniveau gestärkt (`FAN_POTENTIAL.PULL`). Schicht 7 prüft 20 Saisons. Ursache: Die Vereine starten unter ihrem Gleichgewicht; das Wachstum endet in Liga 1 bei rund 95 %, in Liga 2 bei rund 70 % des Spielraums über dem Grundniveau | – |
| S8 | **Hohes Ziel trotz Sparstufe 1** (neu, aus S1; Liga 3: 57 von 118 sparenden Vereinen mit Ziel Halbfinale oder Titel, Stärke 0,37 unter dem Bedarf, Ziel erreicht 46 statt 60 %) | Ziel folgt dem echten Kader |
|  | **Entschieden (Matthias 28.12.2026):** In Stufe 1 gilt im August das höchste Ziel, das zur tatsächlichen Stärke passt (vorhandene Regel für `tight` in `clubPlan.ts` nutzen); keine feste Grenze | – |

Ohne eigenen Eingriff: O-131 (beobachten, mit 8 Welten neu messen), O-48, O-95, O-32 (alle drei grün).

## 5 Nicht geprüft

- **A25** (Grenze beim Bestellen, Art des Kredits), **A37, A46, A77, B2, B3, B13, B28:** Messfühler fehlen (F).
- **A38, A76, A68, B16, B20:** brauchen ein Standbild oder `simlab strategie`.
- **A22, A47, A31 Dauermeister:** unter 20 Fälle, daher unsicher.
- **A24** vergleicht mit dem Ligatrend. Die Vereine können auch aus anderen Gründen gewachsen sein; Unterhalt ist nicht abgezogen (Tribünen haben im Spiel keinen).
- **A39:** warum die Fanbasis steigt, ist nicht untersucht.
- **A8, A16, A17** hängen an wenigen Vereinen, die mehrfach vorkommen; die Fälle sind nicht unabhängig.
- **Verein des Managers** kommt im Lauf nicht vor.
- Die Auswertungsskripte sind nicht abgelegt; die Definitionen stehen in den Tabellen und in `abdeckung-schicht6.md`.

## 6 Gegenrechnung (zweiter Chat, 28.12.2026)

Dieselben Rohdaten, eigene Skripte (`werkzeug/schicht6/`, Pfade der Arbeitsumgebung), kein Lauf.

**Bestätigt** (gleich oder kleine Abweichung):

| Thema | Auswertung | nachgerechnet |
|---|---|---|
| Vereinsmonate in Stufe 1+ | 15,3 / 25,7 / 37,4 | 15,3 / 25,7 / 37,4 |
| davon planmäßiger Aufbau | 9 / 9 / 21 % | 8 / 10 / 20 % |
| Aufbaujahr nach Plan gegen übrige | 71 gegen 70 % | 71 gegen 71 % |
| Aufsteiger Liga 1: Zuschauer, Sponsoren; geplant / erreicht | −292, −160 T€; −2,1 / −5,2 % | gleich |
| Absteiger Liga 3 in Stufe 2+ nach Startkonto | 8/10, 5/9, 1/21 | gleich |
| Umsatz der Aufsteiger, Jahr 1–5 | 49 / 55 / 60 / 69 / 72 % | gleich |
| Schuldner nach drei Jahren heraus (A17) | 57 % (21/37) | 56 % (22/39) |
| Finanznote „gut“, bereinigt | 60 / 59 / 58 % | 56 / 58 / 55 % |
| Bausumme Viertelfinalist | 0,6 Mio. € (17) | 0,6 Mio. € (17) |
| Fanbasis und Auslastung je Saison | Tabelle 3.6 | gleich |

**Abweichend:**

- **A74 (Folge für S3), zweimal berichtigt:** Die erste Fassung dieser Gegenrechnung ließ die **Abfindungen** weg und kam auf „reicht in allen Ligen“. Das war falsch. Mit Abfindungen für Spieler und Staff kostet Unvorhergesehenes 0,87 / 1,21 / 0,97 % vom Umsatz (ohne Medizin), geplant sind 0,8 %. Die Medizin steht eigens im Plan, fest mit 30,6 T€ je Verein; gebucht werden 19 / 34 / 42 T€. Mit der neuen Medizinplanung (S3) bleiben rechnerisch **1,02 / 1,45 / 1,22** der Pauschale. **S3b, offen:** `EVT.PLAN_SHARE` 0,8 → 1,0 % ergäbe rund 0,8 / 1,2 / 1,0.
- **Aufbaujahr erreicht Stufe 2:** 54 / 40 / 26 % statt 44 / 48 / 37 % (andere Abgrenzung, 228 statt 184 Fälle). Die Aussage bleibt: deutlich gefährdeter als die übrigen (3–6 %).
- **Tribünen (A21):** Aufbau 15 von 45, Klassenerhalt 14 von 76, „Win now“ 2 von 19. Andere Fallzahlen, gleiches Bild.
- **A7 (Aufbau gegen Plan):** hängt stark an der Definition und schwankt bei kleinen Lücken; nicht belastbar. Vor dem nächsten Lauf eine Mindestlücke festlegen.

**Neu, Ursache zu S6:** Bei 13 von 17 Viertelfinalisten liegt das Prestige höchstens 10 Punkte unter der Erwartung (Toleranz). Die Erwartung selbst liegt nur bei 33–58 und die Grundausstattung zählt schon 25–29. Selbst voll erfüllte Erwartung kostet meist nur 1 bis 2 Mio. €. Bei den übrigen vier (Rückstand 15–29) fehlt freies Geld: Gelände kommt nach Kader, Halle und Nachwuchs und braucht 12 % vom Umsatz auf dem Konto (innerhalb der Toleranz 15 %).

**Neu, Ursache zu S7:** Die Startwelt liegt unter dem Gleichgewicht. Nach zwölf Saisons steht die Fanbasis in Liga 1 bei 71 (Grundniveau 58, Potenzial 78), in Liga 2 bei 61 (50 / 70). Der Zuwachs je Saison lässt in Liga 2 nach (0,77 → 0,26), in Liga 1 kaum (0,61 → 0,49), in Liga 3 nicht (0,72 → 0,85). Volle Hallen wachsen um 1,2–1,9 Punkte je Saison, unter 80 % Auslastung sind es −0,4 bis +0,3.

**Nicht nachgerechnet:** Ertrag der Tribünen (3,6-Fache), Kippen aus dem Minus (40 gegen 6 %), A75, Schere in Liga 1, Tabelle „Abweichungen“ in 3.2.
