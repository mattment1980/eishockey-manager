# T-14 Schicht 6 – Gegenprüfung der Abdeckungsliste „Wirtschaft“ („Was fehlt?“)

Stand 28.12.2026, Prüf-Chat (hat an Schicht 6 nicht mitgearbeitet). Geprüft: `abdeckung-schicht6.md` (Fassung 1, `main` 8b3f1a0) gegen Code, Oberfläche und die Rohdaten von S5-L8. **Kein Lauf, keine Code-Änderung.**

**Belegt** = am Code gelesen und in den Rohdaten nachgezählt · **Gelesen** = nur am Code. Fallzahlen: 4 Welten × 12 Saisons. Anteile und Mittel ohne die erste Saison, wo nicht anders genannt.

## Fazit

**Bereit für die Auswertung der Rohdaten, sobald die Funde 1 bis 5 in der Liste stehen** – keiner davon braucht einen Lauf oder Code, aber ohne sie kämen bei A12, A17 und A25 falsche Antworten heraus.

**Gute Nachricht zum Messweg:** S5-L8 lief mit `--detail`. Es gibt Monatsbücher je Verein mit Kostenarten, Wochenstände, alle Heimspiele und vier Endwelten. Mehrere F-Zeilen sind deshalb schon ohne neuen Messfühler messbar (Abschnitt 3).

**Eingearbeitet (28.12.2026):** Alle Funde stehen in `abdeckung-schicht6.md`, Fassung 2. Die neuen Zielvorschläge hat Matthias bestätigt (E13).

---

## 1 Funde, schwer (vor Schritt 5 klären)

### 1. Die Kreditgrenze aus E3 lässt fast keine Tribüne zu (A21, A25) – belegt
Die 2 % gelten für **alle** Raten. Aufsteiger in Liga 1 schöpfen sie schon mit den Lizenzauflagen aus: `aiUpgradeFacility` und `aiUpgradeComfort` (`arena/venue/build.ts:279, 297`) nehmen dafür immer Kredit, ohne Grenze.
- *Beispiel:* Aufsteiger im zweiten Jahr, Raten der Halle im Median 2,0 % (gemessen an 6,6 Mio. €, dem Median-Umsatz der Absteiger im ersten Jahr). Ein Block kostet rund 40 T€ im Jahr, also weitere 0,6 %. **Nur 3 von 26 Aufsteigern hätten dafür Platz.**
- *Dazu fehlen die Akademiekredite.* Sie laufen getrennt (`club.academy.loans`, Buchung unter Nachwuchs) und sind im Mittel größer als die der Halle: Liga 1 160 gegen 115 T€, Liga 2 100 gegen 46 T€ je Verein. Mit ihnen hätten nur 2 von 26 Platz.
- *„Umsatz nach einem Abstieg“ ist nicht festgelegt.* Gemessen fällt er im ersten Jahr auf 85 % (Liga 1 → 2). `structuralRisk` (`lead/stress.ts:50`) setzt dagegen das Ligaverhältnis 1 : 2,6 an, also 38 %. Die Grenze wäre mehr als halbiert.
- *Vorschlag:* Entscheidung 1; in A25 Halle, Akademie und Lizenzauflagen getrennt ausweisen.

### 2. „Läuft nach Plan ±1 %“ kann die Frage aus E2 nicht beantworten (A12) – belegt
Die Rohdaten kennen die monatliche Hochrechnung nicht, nur das Konto am Saisonende gegen `planEnd`. Dort liegen **von allen Vereinen** nur 16 / 13 / 15 % innerhalb von ±1 %, weil Ergebnisse stark streuen. In langer Stufe 1 (ab sechs Monaten, nie Stufe 2) sind es 14 / 16 / 12 %.
- *Beispiel:* Liga 3, 168 solche Vereinssaisons. Nach ±1 % laufen 12 % „nach Plan“, der Umbau aus E2 unterbliebe. Einseitig gemessen (höchstens 1 % schlechter als der Plan) sind es **60 %** (alle Vereine der Liga: 59 %).
- *Vorschlag:* einseitig messen, dazu dieselbe Zahl für alle Vereine als Vergleich (Entscheidung 2). `planEnd` vorher um Prämien und Rücklage bereinigen (A10, O-139): Dieser Fehler ist mit 2–3 % größer als die Toleranz.

### 3. Wer verschwindet, zählt nicht: A17 sieht grün aus – belegt
Tief im Minus (unter −8 %), drei Jahre später:

| | Liga 1 | Liga 2 | Liga 3 | zusammen |
|---|---|---|---|---|
| wieder heraus | 1 | 9 | 11 | 21 |
| noch drin | 2 | 4 | 4 | 10 |
| Verein ist weg (Regionalliga) | 0 | 0 | 6 | 6 |
| Quote ohne / mit den Verschwundenen | 33 / 33 % | 69 / 69 % | **73 / 52 %** | 68 / 57 % |

- *Beispiel:* Liga 3 ist mit Ziel 60 % grün, wenn sechs abgestiegene Schuldner still herausfallen, und rot, wenn sie zählen.
- „Heraus“ heißt nur „nicht mehr unter −8 %“. Wirklich im Plus sind 10 der 21.
- Liga 1 hat drei Fälle, eine Quote je Liga ist dort wertlos.
- *Vorschlag:* Entscheidung 3.

### 4. Absteiger bauen im Mai noch für die Liga, die sie gerade verlassen – belegt, neuer Bug (B-60)
`aiVenueSummer` läuft in der Saisonbilanz mit der **alten** Liga (`club/venueAi.ts:142`, `levelOfClub`); umgezogen wird erst am 1. August. Der Abstieg steht da schon fest.
- *Beispiel:* 14 Aufsteiger stiegen direkt wieder aus Liga 1 ab. Bei 10 stiegen die Kreditraten danach trotzdem, im Median aller 14 um 75 T€ im Jahr. Drei Vereine sprangen von 11 auf 72, 125 und 127 T€; der mit 127 T€ hatte im Protokoll keinen einzigen eigenen Bauauftrag. Die KI legt Raumstufen über der neuen Auflage am 1. August gleich wieder still (`mothball.ts`, `aiRoomsOnLeagueChange`), die Rate läuft acht Jahre.
- *Grenze:* Das erklärt **nicht** O-131. Von Liga 2 nach 3 sind es im Median nur 9 T€, und keiner der 14 kam im ersten Jahr in Stufe 2.
- *Vorschlag:* neue Zeile: „neue Kreditraten eines Absteigers für Auflagen der alten Liga“, Ziel genau 0. Behebung: Entscheidung 4.

### 5. E2 und O-139 ziehen in entgegengesetzte Richtungen (A10, A12, B24) – gelesen
Das Aufbaujahr prüft `planEnd` (`leadEscalation.ts:66`). Wird `planEnd` um 2–3 % gesenkt (O-139), rutschen **mehr** Vereine in Stufe 1, während E2 sie herausholen soll. Außerdem wird die Finanznote besser, weil sie gegen `planEnd` misst (`board.ts:101`), und die Mannschaftsprämie kleiner (`teamBonus.ts:38`).
- *Vorschlag:* beide Änderungen in **einem** Schritt bauen und A10, A12, A13, B24 sowie Jobgefahr zusammen lesen.

---

## 2 Fehlende Zeilen

### Mechanismen und Geldbewegungen
Alle Aufrufe von `book(` und `bookExpense` durchgesehen. Ohne Zeile sind:

| # | Was fehlt | Fundstelle | Beispiel / Größe heute | Vorschlag |
|---|---|---|---|---|
| 6 | **Akademiekredite** | `academy.ts:184, 250` | bis 11 % vom Umsatz in Liga 2; Halle und Akademie zusammen über 8 %: 5 / 26 / 9 Vereinssaisons, obwohl A25 „genau höchstens 8 %“ sagt | alle Raten vom Umsatz, höchster Wert und Anteil über 8 %; o. Z. |
| 7 | **Mietaufschlag des Betreibers** (`OPERATOR.RENT_SHARE`) | `build.ts`, `finishVenueBuilds` | 11 % jeder Bausumme, **für immer**, vom Betreiber selbst ausgelöst; wer ihn zahlt (213 Vereinssaisons in Liga 1), zahlt im Schnitt rund 570 T€ | Aufschlag vom Umsatz, Median und höchster Wert; o. Z. |
| 8 | **Einnahmen nach der Hauptrunde** | `finance/postseason.ts`, `DEMAND.PLAYOFF_STAGE` | geplant ÷ gebucht 0,99 / 1,08 / 1,03; steht im Bericht, fehlt aber in der Liste | V 0,9–1,1 |
| 9 | **Reicht die Pauschale für Unvorhergesehenes?** (`EVT.PLAN_SHARE` 0,8 %) | `forecast.ts:270` | Die Code-Analyse rechnet nur Strafen und Abfindungen (0,27 / 0,37 / 0,24 %). Mit den Ausgaben aus Ereignissen sind es **1,0 / 1,2 / 0,95 %** | gebucht ÷ Pauschale; V 0,8–1,2 |
| 10 | Medizin gegen Plan (feste 1,2 Verletzte) | `costs.ts:89` | Plan rund 31 T€, gebucht 19 / 34 / 42 T€; in Liga 3 sind das 1,7 % vom Umsatz | in Zeile 9 aufnehmen |
| 11 | **Abgabe je Ausländer** | `YOUTH_FUND.IMPORT_LEVY` | 142 T€ je Verein in Liga 1, rund 1 % vom Umsatz; A50 prüft nur, dass die Summe aufgeht | Saldo je Verein, reichste gegen ärmste vier; o. Z. |
| 12 | Strafe Akademie-Standard, Lizenz und Gästekabine | `costs.ts:98` | werden unter **Lizenz** gebucht, A54 zählt nur `fines` | A54 um diese Beträge ergänzen |
| 13 | **Zuschläge** für Playoffs und Topspiele | `demand.ts:159`, `ACCEPT_*` | Jeder KI-Verein nimmt 25 % in den Playoffs, die Fans akzeptieren 15 %; Topspiel-Zuschlag überall 0 | einträglichster Zuschlag wie A38; o. Z. |
| 14 | Teilsperre, Geisterspiel | `SECURITY.BLOCK`, `GHOST` | Der Einnahmeausfall steht in keiner Zeile | Fälle je Liga und Saison; o. Z. |

**Entscheidungen, die die KI nie trifft** (in allen 310 Vereinen der Endwelten gleich): Dauerkartenrabatt 20 %, Playoff-Zuschlag 25 %, Topspiel-Zuschlag 0, Fanshop „standard“, keine Diagnostik; Eigenbetrieb oder Pacht folgt fest dem Vereinstyp. A40 und A41 messen damit Voreinstellungen, kein Verhalten. Das gehört als Satz in die Liste, damit niemand die Verteilung deutet.

### Einzelne Stellschrauben und feste Zahlen

| # | Wert | Folge, die keine Zeile sieht |
|---|---|---|
| 15 | `venuePayback` (`venueAi.ts:194`): feste 90 % Belegung, 6 % Unterhalt auf Tribünen, die im Spiel keinen haben; Mehrmiete und Catering fehlen | entscheidet, was in E3 „rentabel“ heißt. *Vorschlag:* A24 um „geschätzte ÷ wirkliche Rückzahlzeit“ ergänzen |
| 16 | Baulust = Geduld ÷ 8 (`venueAi.ts:54`) | Auch bei vollem Bedarf ein Würfelwurf je Sommer. Ein ungeduldiger Mäzen (Geduld 2) will nur jeden vierten Sommer. A21 verlangt trotzdem in jeder Lage 50 % |
| 17 | Zuschauerbonus der Sponsoren: Schwelle = Auslastung + 3 Punkte, höchstens 97 % (`offers.ts:57`) | Wächst die Halle (E3), sinkt die Auslastung, der Bonus fällt aus. In A45 mitlesen |
| 18 | Ansehen und Treue: Anteile der Boni 40 / 35 / 60 %, Startzufriedenheit 65 (`offers.ts:56`, `negotiate.ts:28`) | tragen die Schere (Boni der Reichsten in Liga 1: 1.368 gegen 518 T€ in der Mitte), stehen aber nicht in `config/` |
| 19 | Preiserhöhung kostet Fanstimmung (× 40, höchstens 8; `prices.ts:65`) | gehört zu A38, sonst fehlt die Hälfte der Strafe |

`SITE` steht in D als „reiner Inhalt“. `site.ts:109` bucht aber Mehrkosten und erhöht die Miete. Betrifft nur Manager-Vereine: nach B17 verschieben.

### Zahlen, die der Spieler sieht

| # | Seite | Fehlt in Teil B | Prüfung |
|---|---|---|---|
| 20 | Sommer (`MediaDay.tsx`) | **Dauerkarten:** Preis, erwartete Käufer, „Erlös ca.“, Kampagne | genau, T: Angebot = Buchung |
| 21 | Zuschauer | Zuschläge mit Hinweistext. **Text falsch:** „Bis 25 % akzeptieren die Fans ohne Nachfrageverlust“, im Spiel sind es 15 % (B-61) | Text gegen `ACCEPT_*` |
| 22 | Finanzen, „Was passiert bei Schulden?“ | in B6 enthalten, Ergebnis schon da: **Text falsch.** Er nennt monatlich −2 und −4 Vertrauen. Ab Stufe 2 gibt es stattdessen einmal −5 (`economy.ts:332`), Ausbildungsvereine und Aufsteiger zahlen die Hälfte (B-61) | Text anpassen |
| 23 | Nachwuchs | Baukosten, Raten, laufende Kosten; Abwerbung und Fördergeld | genau, T |
| 24 | Staff, Training, Verletzte | Abfindung, Lager, Kurz-Lager, Diagnostik, Klinik je Tag, Tryout | genau, T: angezeigter Preis = Buchung |
| 25 | Zuschauer, Sommer | Preis der Spieltagsaktionen, Erlös von Testspiel und Trikotversteigerung | genau, T |

Der Spielbericht zeigt nur Zuschauer, kein Geld. Die Handy-Ansicht nutzt dieselben Seiten, keine eigenen Zahlen.

---

## 3 Messweg

### Kennzeichnung ändern

| Zeile | Liste | Richtig |
|---|---|---|
| A20 | F | überwiegend **R**: Lage und Ausgaben je Topf stehen je Verein in den Rohdaten (`squads.clubs[].may`, `sep`). Nur der endgültige Rest braucht F1 |
| A49 | F | **R**: Konzern 1, Spenden 18 / 32 / 81 Vereinssaisons |
| A55 | F | **R**: Monatsbücher trennen Trainer (nach Monat auch Saison und Sommer), Spieler und Berater. F4 entfällt |
| A65 | F | **R** für das Konto; offen bleiben nur Kredite |
| A12 | R | nur am Saisonende, nicht je Monat (Fund 2) |
| B24 | R | Die Note ist nicht gespeichert, lässt sich aber nachrechnen |
| B13 | R / F | **F**, die Erwartung fehlt |
| A31 | R | nur aus den vier Endwelten; je Saison sind nur die drei Vereine mit der höchsten Erwartung gespeichert |

### Ligazuordnung falsch
Die Protokollzeilen (`t10.raw`: Stufen, Bauten) tragen die Liga **nach** dem Sommer (`probe.ts:38`). Bei 203 von 1.865 Stufenwechseln ist das die falsche. Wer A14 und A21 nach `lv` auswertet, bucht Absteiger in die neue Liga. *Abhilfe:* Liga aus `clubs` derselben Saison nehmen. Neubestellungen vom August stehen nur im Protokoll, nicht in `venueOrders`.

### Nenner falsch (A29)
Die Anteile in `t10.md` teilen durch Vereine **mit** Abschlussbilanz. In Liga 3 ergeben sie zusammen 108 %. *Beispiel:* Fanbetreuung hoch „95 %“ sind in Wahrheit 88 %.

### Zu wenige Fälle bei 4 × 12

| Zeile | Fälle | Folge |
|---|---|---|
| A14 Flattern | **0** Vereinssaisons mit fünf und mehr Wechseln (von 2.376) | O-48 ist in S5-L8 weg; Ziel 3 % warnt zu spät, V höchstens 1 % |
| A17 | 3 / 13 / 21 | nur alle Ligen zusammen |
| A19 | je 1 | nur Regelprüfung, wie vorgesehen |
| A21 | Klassenerhalt oder Stufe 1+ 98, Aufbau 64, „Win now“ 27; „Win tomorrow“ 6, Dynastie 2 | die letzten beiden ohne Ampel. Betreiberhallen (8) getrennt: Dort baut der Betreiber immer |
| A22 | 9 Aufsteiger nach sechs Saisons | Einzelfälle zeigen, kein Mittel |
| A24 | 27 selbst bezahlte Blöcke mit zwei Folgesaisons | reicht nur für einen Median über alle Ligen |
| A31 | 0 bis 2 Vereine mit vier und mehr Titeln je Welt | Entscheidung 5 |
| A47 | **13** im vierten Jahr (von 44 im ersten) | unter 20: Median und Spanne zeigen |
| A60 | 44 je Liga | Liga 3: 39 %, Intervall 14 bis 63 %. Ob 25 % erreicht sind, lässt sich so nicht entscheiden; 8 Welten oder alle Läufe zusammen |
| A62 | 86 / 55 / 36 im 1. / 2. / 3. Jahr | siehe Abschnitt 4 |

---

## 4 Wo ein Fehler grün aussehen kann

| Zeile | Warum | Vorschlag |
|---|---|---|
| **A62** Neulinge | Von 86 sind im zweiten Jahr 23 schon wieder weg. „Keine Insolvenz“ ist dann leicht erfüllt | „Verein nach drei Jahren noch da“ daneben zeigen, o. Z. |
| **A47** | Nach vier Jahren sind nur die Erfolgreichen übrig. Nach heutigen Rohdaten 69 % (Median von 13), schon ohne Umbau über dem Ziel von 65 % | dazu Jahr 1 aller Aufsteiger: 49 % (44 Fälle) |
| **A66** Geldmenge | Sie zählt nur Bewegungen innerhalb der Vereine. Mit den 94 Abgängern verschwanden 5,1 Mio. € Guthaben und 5,2 Mio. € Schulden, in der Summe fast 0 | beides getrennt ausweisen (A65) |
| **A15** Konto im Minus | Abgänger 35 %, übrige Liga 3 16 %. Ihr Stand stammt vom letzten Spieltag, Mai bis Juli fehlen | Abgänger getrennt |
| **A63** | Von den drei Ärmsten hat jeder dritte keine Bilanz (46 von 132) | ebenso |
| **A1, A54, A57** | Summe der Liga: Reiche überdecken Arme. *Beispiel A57:* Median −0,4 bis −0,6 %, aber nur rund die Hälfte der Vereine liegt innerhalb ±0,5 % | Median und schwächstes Zehntel |
| **A21** | Auch „Win now“ baut kaum: 3 von 27 mit zwei ausverkauften Saisons bestellten in drei Sommern einen Block (Aufbau 30 von 64). E3 ändert nur den Klassenerhalt | je Lage zeigen, wie vorgesehen; „Win now“ ausdrücklich mitlesen |
| **B24** | „Note 1–2 nie unter der Untergrenze“ widerspricht E2: Ein Aufbaujahr nach Plan bekommt richtig „gut“ (10 / 27 / 68 Vereinssaisons). Note 2 gibt es mit Vereinsführung gar nicht | „nie bei Konto im Minus“ |

---

## 5 Regression (Teil C)

**Gehört aus C4 nach C3, weil es doch am Geld hängt:**

| Größe | Weg |
|---|---|
| **Heimsiege** | Heimvorteil = Auslastung + Stimmung (`demand.ts:239`). Größere Hallen (E3) senken die Auslastung |
| **Tore, Fangquote, Scorer** | Budget → Stärke der Torhüter → Tore (Verdacht aus O-128, noch nicht geprüft) |
| **Kabine**, Drift der Moral | Der Topf für Teamabende (`teamFund.ts:19`) ist ab Stufe 1 leer; E2 öffnet ihn. Dazu Heimkabine |
| **Ø Alter** | Jugendspieler im Kader armer Vereine (A61) |

**Startwelt „genau gleich, solange der Generator nicht angefasst wird“ stimmt nicht.** Der Generator plant die erste Saison mit denselben Regeln (`beginSeasonFinances`, `fitClubsToMoney`). Wer etwa `BUILD_RATE`, Kosten oder Sponsorenwerte ändert, ändert die Startkader. *Vorschlag:* vor dem Lauf je Änderung festhalten, ob sie die Startwelt trifft; nur dann ist ein Unterschied erlaubt.

**C6 passt, mit drei Ergänzungen:**
1. Zu C2-Größen nicht nur die Richtung, auch die **erwartete Größe** notieren. Sonst bleibt ein dreifach zu starker Effekt ohne Befund, solange er im Band liegt.
2. Neben der Basis Schicht 5 immer den **direkten Vorgängerlauf** vergleichen. Sonst ist nach dem zweiten Umbau nicht zu sehen, welcher es war.
3. Eine schlechtere Ampel bei kleiner Fallzahl (A60) als „unsicher“ kennzeichnen.

---

## 6 Wechselwirkungen der Entscheidungen

| Zusammen | Was passiert | Zusammen lesen |
|---|---|---|
| **E2 + O-139** | gegenläufig (Fund 5) | A10, A12, A13, B24, Jobgefahr |
| **E2 breiter als gedacht** | An „Stufe 1“ hängen auch Ersatz für Abgänge, Anträge, Lager, Teamabende, Rücklage, Betriebsstufen, Akademie und Prestige (gut 20 Stellen in `club/`, `lead/`, `finance/`). Alles springt gleichzeitig an | A7, A15, A20, A56, A57, Kabine, Fitness |
| **E2 + E3** | mehr Ausgaben und mehr feste Raten bei Vereinen mit dünnem Polster | A13, A15, A17, A25, A60 |
| **E1 + E3** | Der Plan zielt auf 0, jede Rate kürzt also sofort das Spielerbudget | A59, Aufsteiger hält die Klasse, abgehängter Verein |
| **E3 + E6** | Geld für Tribünen fehlt beim Prestige, denn das kommt zuletzt | A31, A33 |
| **E5 + Umsatz** | `bookRevenue` (`ledger.ts:11`) zählt **jede** positive Buchung außer Zuschüssen. Ohne Ausnahme wird das Startkapital zu Umsatz: höhere Kreditlinie, höhere Kreditgrenze, teurere Ereignisse | A64, A62, A11, A1; Test: Umsatz des Neulings ohne Startkapital |
| **E7 + KI** | Trifft auch KI-Vereine. In den Playoffs verlangt ein gewinnorientierter Verein bis zu 28 % über dem akzeptierten Preis (1,18 × 1,25 ÷ 1,15), dort greift `STEEP`. Beim Sitzplatz stiege die Nachfrage rechnerisch um rund ein Fünftel, wo noch Plätze frei sind | **A42** (Liga 1 schon gelb), A43, Einnahmen nach der Hauptrunde |

---

## 7 Entscheidungen für Matthias

### Entscheidung 1 – Kreditgrenze für Tribünen (E3)
- **Situation:** Vereine mit Ziel Klassenerhalt dürfen bauen, wenn alle Raten höchstens 2 % vom Umsatz nach einem Abstieg ausmachen.
- **Complication:** Die Pflichtbauten für die Lizenz füllen diese Grenze fast allein. Nur 3 von 26 Aufsteigern könnten im zweiten Jahr einen Block bauen. Die Regel stünde im Code und bewirkte fast nichts.
- **Solution:** (a) so lassen · (b) 2 % nur für **Tribünenkredite**, Pflichtbauten zählen nicht mit; die bestehende Grenze von 8 % für alle Raten bleibt und schließt künftig die Akademie ein · (c) alle Raten, aber höhere Grenze (etwa 4 %).
- **Recommendation: (b).** Pflichtbauten kann der Verein nicht vermeiden, Tribünen schon. „Umsatz nach einem Abstieg“ = Durchschnitt der Liga darunter. *Beispiel:* 5,45 Mio. € → 109 T€ im Jahr, also zwei Blöcke. Trade-off: Mit den Pflichtbauten trägt ein Absteiger dann bis rund 4 % Raten.
- **Entschieden (Matthias 28.12.2026): (b).** Eingetragen in `abdeckung-schicht6.md` (A25, E3).

### Entscheidung 2 – Wann gilt „läuft nach Plan“ (E2)
- **Situation:** Sparstufe 1 wird nur umgebaut, wenn die Rohdaten zeigen, dass viele Vereine dabei nach Plan laufen.
- **Complication:** Mit ±1 % läuft fast niemand nach Plan, auch gesunde Vereine nicht (13–16 %).
- **Solution:** (a) ±1 % behalten · (b) einseitig: höchstens 1 % **schlechter** als der Plan · (c) einseitig mit 2 %, wie der Abstand der Sparstufen im Spiel.
- **Recommendation: (c), immer im Vergleich mit allen Vereinen.** „Läuft nach Plan“ heißt dann: In langer Stufe 1 trifft ein ähnlicher Anteil den Plan wie sonst in der Liga.

| höchstens … schlechter als der Plan | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 %: lange Stufe 1 / alle | 40 / 58 % | 46 / 59 % | 60 / 59 % |
| 2 %: lange Stufe 1 / alle | 49 / 65 % | 51 / 66 % | 65 / 66 % |

Das spricht in Liga 3 klar für den Umbau aus E2, in Liga 1 und 2 nur zum Teil. Trade-off: Ein Verein knapp unter Plan gilt dann noch als gesund; davor schützt Stufe 2. Die Zahlen gelten vor der Bereinigung von `planEnd` (O-139), danach steigen sie.
- **Entschieden (Matthias 28.12.2026): (c).** Eingetragen in `abdeckung-schicht6.md` (A12, E2).

### Entscheidung 3 – Schuldner, die absteigen (E4, A17)
- **Situation:** 60 % der tief verschuldeten Vereine sollen nach drei Jahren wieder heraus sein, in allen Ligen.
- **Complication:** Sechs Schuldner aus Liga 3 verschwanden in die Regionalliga. Ohne sie 73 %, mit ihnen 52 %. In Liga 1 gibt es nur drei Fälle.
- **Solution:** (a) weglassen · (b) als „nicht geschafft“ zählen · (c) getrennt zeigen.
- **Recommendation: (b),** eine Quote über alle Ligen, die Zahl der Abgänger daneben. Heute 57 %, also knapp unter dem Ziel. Trade-off: Auch ein rein sportlicher Abstieg zählt dann als Misserfolg.
- **Entschieden (Matthias 28.12.2026): (b).** Eingetragen in `abdeckung-schicht6.md` (A17, E4).

### Entscheidung 4 – Absteiger bauen für die alte Liga (B-60)
- **Situation:** Im Mai erfüllt die KI die Auflagen ihrer bisherigen Liga auf Kredit.
- **Complication:** Der Abstieg steht da schon fest. 10 von 14 direkten Absteigern aus Liga 1 zahlten danach mehr, im Median 75 T€ im Jahr, acht Jahre lang.
- **Solution:** (a) lassen · (b) Auflagen der **kommenden** Liga prüfen · (c) Pflichtbauten erst im August.
- **Recommendation: (b),** in den Umbauten der Schicht 6. Kleiner Eingriff, klare Ursache. Trade-off: Aufsteiger würden dann schon im Mai bauen, obwohl sie ein Jahr Frist haben. Deshalb gilt: Nur Absteiger wechseln den Maßstab.
- **Entschieden (Matthias 28.12.2026): (b).** Eingetragen in `abdeckung-schicht6.md` (A69, E12).

### Entscheidung 5 – Wer ist „Dauermeister“ (E6, A31)
- **Situation:** Ziel ist eine Bausumme von 8–16 Mio. € nach zwölf Saisons.
- **Complication:** Der Begriff ist nicht festgelegt. In S5-L8 holte kein Verein mehr als fünf Titel; die höchste Bausumme aller Vereine liegt bei 5,05 Mio. €.
- **Solution:** (a) ab vier Titeln in zwölf Saisons · (b) gestelltes Standbild mit einem Verein, der jedes Jahr gewinnt · (c) beides.
- **Recommendation: (c).** Das Standbild prüft das Konzept (15 Mio. €) genau, die Welten zeigen, was wirklich vorkommt. Trade-off: ein zusätzliches Standbild, dafür kein zusätzlicher Lauf.

- **Entschieden (Matthias 28.12.2026), eigene Festlegung:** Dauermeister = in 10 Saisons mindestens 3 × Meister und 3 × im Halbfinale; dazu eine Referenzrechnung mit einem gedachten Verein, der 10 × Meister war. Eingetragen in `abdeckung-schicht6.md` (A31, E6).
- **Nachgezählt in S5-L8:** 3 Vereine erfüllen das mit drei *weiteren* Halbfinals (Bausumme 2,55 / 3,55 / 4,05 Mio. €), 6 Vereine, wenn Titel als Halbfinale mitzählen. Referenz, überschlägig aus den Formeln (günstigster Bauweg, 65–85 % Siege): 8–16 Mio. € nach 10 Saisons, je nachdem ob der Verein den freien Rückstand von 10 Punkten ausnutzt.
- **Entschieden (Matthias 28.12.2026), 5b:** 8–16 Mio. € gelten für die Referenz, für den Dauermeister im Lauf 4–8 Mio. €.

### Entscheidung 6 – Neue Preisgrenze und KI-Playoffs (E7)
- **Situation:** Höhere Preise sollen sich bei großem Andrang lohnen (`STEEP` 15 → 4).
- **Complication:** Alle KI-Vereine nehmen 25 % Playoff-Zuschlag, akzeptiert sind 15 %. Gewinnorientierte Vereine verdienen durch die Änderung in den Playoffs mehr. Das kann die Schere in Liga 1 öffnen (heute 2,58, Ziel 2,5).
- **Solution:** (a) hinnehmen und messen · (b) KI-Zuschlag auf 15 % senken · (c) akzeptierten Zuschlag auf 25 % heben, dann stimmt auch der Text im Spiel.
- **Recommendation: (a),** mit eigener Zeile für die Playoff-Einnahmen Top 4 gegen Bottom 4; (b), falls die Schere steigt. Trade-off: Der Effekt zeigt sich erst im Lauf.
- **Entschieden (Matthias 28.12.2026): (a).** Eingetragen in `abdeckung-schicht6.md` (A70, E7).

---

## 8 Nicht geprüft

- **Ziele** nicht neu bewertet. Genannte Werte aus S5-L8 belegen die Funde, sie ersetzen Schritt 5 nicht.
- **Umsatz nach einem Abstieg:** nur das erste Jahr gemessen; danach fällt er vermutlich weiter.
- **Playoff-Effekt aus E7:** nur mit der Preisformel gerechnet (Sitzplatz, durchschnittliche Fantreue). Wie viele Playoff-Spiele freie Plätze haben, ist nicht ausgewertet.
- **Oberfläche** im Code gelesen, nicht im Browser oder am Handy angesehen.
- **Einzelne Schlüssel:** alle neun Dateien durchgesehen. Die Folge jedes der rund 400 Schlüssel ist nicht einzeln nachgerechnet; genannt sind die mit erkennbarer Wirkung ohne Zeile.
- **Feste Zahlen** per Suche in `finance`, `arena`, `marketing`, `business`, `lead` und Teilen von `club`; reine Darstellung und Rundung weggelassen.
- **Labor-Strategien** (A68, F9) nur auf Vorhandensein geprüft.
