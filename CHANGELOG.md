# Änderungsprotokoll

Was wann gebaut wurde – nur bei Bedarf lesen (Einstieg: `docs/uebergabe.md`). Neue Einträge oben im Abschnitt „Laufende Änderungen“ ergänzen; reine Parameteränderungen als eine Zeile (alter → neuer Wert, Anlass, wichtigste Kennzahl).

## Laufende Änderungen

- 01.12.2026 **E-03 + E-05 Info-Fenster** (online 01.12.2026, Zweig `info-fenster`, Entscheidung Matthias):
  - Jede Meldung an den Manager hat eine **Art** (`News.topic`, Standard `other` für alte Spielstände; `myNews(date, text, topic)`); Katalog `NEWS_TOPIC` in `core/config/news.ts` legt Gruppe und Fenster ja/nein fest (Tabelle mit Matthias abgestimmt). Typprüfung erzwingt die Art, `tests/news.test.ts` meldet Manager-Nachrichten ohne Art.
  - **Fenster „Neues aus dem Verein“** nach jedem Zeitschritt (Zum nächsten Spiel, Spiel, Schnell weiter): neue Meldungen mit Fenster = ja, gebündelt nach Gruppen (Verletzungen, Ereignisse, Markt, Finanzen, Sponsoren) mit Bild, Sprung in den Reiter und „Nicht mehr im Fenster zeigen“; An/Aus je Gruppe unter Hauptmenü › Einstellungen. Wartet während eines Live-Spiels.
  - **Entscheidungen als Fenster** (E-05): Zufallsereignisse öffnen ein eigenes Fenster mit Bild und Antworten, „Später entscheiden“ lässt die Karte im Reiter Woche.
  - „Konkurrenz bessert nach“ kommt ins Fenster nur, wenn euer Angebot danach nicht mehr vorne liegt oder es eng wird (Text sagt es dazu). Eigener Spieler unterschreibt woanders → Fenster.
  - **Fehler behoben:** Bei dünnem Kader (kein gesunder Feldspieler frei) hing der Spieltag fest – „KI stellt auf“ konnte nichts ersetzen, die Rückfrage blieb. Jetzt sperren Ausfälle ohne möglichen Ersatz nicht mehr (`lineupStuck`); Hinweis „Kein gesunder Ersatz im Kader: … muss trotz Ausfall ran“.
  - Spielverhalten unverändert (Fingerabdruck ohne Meldungen gleich), neue Basis gespeichert (Meldungen haben ein neues Feld). Tests 133 grün.
- 01.12.2026 **Paket „Bedienung 3“** (online 01.12.2026, Zweig `bedienung-3`, Wunsch Matthias):
  - **T-11** Knopf „Woche starten“ heißt jetzt **„Zum nächsten Spiel“** (mit Tooltip); Texte in Wochenplan, Tour und `docs/training.md` angepasst. „Nächste Woche starten“ nach dem letzten Spiel bleibt.
  - **T-09** Aufstellung neu: links die **vollständige Spielerliste** (Sturm, Verteidigung, Tor; je Spieler aktuelle Position wie „S2 LW“ oder „Tribüne“, Fitness, Stärke, ✚ verletzt), am PC unter der Kopfzeile fest stehend; rechts die Reihen, Über-/Unterzahl, Kapitän und Eiszeit untereinander. Beim Ziehen scrollt die Seite am oberen/unteren Rand mit – jede Position ist per Drag & Drop erreichbar. Am Handy Liste oben (eigener Scrollbereich), Ziehen über den Griff ⠿, Auswahl ▾ bleibt.
  - Reiner Oberflächen-Umbau: Fingerabdruck gleich der Basis.
- 01.12.2026 **Paket „Bedienung 2“** (online 01.12.2026, Zweig `bedienung-2`, aus Matthias' Test):
  - **L-06 Spielberichte:** Jedes Spiel speichert Drittelergebnisse, Torfolge (Zeit, Schütze, Vorlagen, Über-/Unterzahl), Strafen, Torhüter-Werte und Penaltyschießen (`FixtureResult.periods/goals/pens/gk/so`, gebaut in `reportOf`, `matchday.ts`; ca. 1,3 MB je Saison im Spielstand). Fenster `GameReport` öffnet per Klick auf „Letztes Spiel“ in der Kopfzeile, ein Ergebnis im Ticker, im Spielplan, im Formstreifen und in den Ergebnissen der Woche. Spiele vor dem 01.12.2026 zeigen nur Statistik.
  - **W-09 Finanz-Historie:** Beim Saisonwechsel wird die Abschlussbilanz gesichert (`finances.history`: Etat, Gehaltsrahmen, Kontostand, Summen je Posten; beim Manager zusätzlich die Monate). Reiter Finanzen: Saison wählen. Erste Einträge ab dem nächsten Saisonwechsel.
  - **T-07** Trainingsreiter zeigt Fitness Ø, Moral Ø, Form Ø und Eingespieltheit.
  - **S-15 Verletzung senkt die Form:** einmalig 2,5 Punkte je erwarteter Ausfallwoche (4–14, Rückfall halb; `INJ.FORM_HIT_*`), während der Verletzung strebt die Form zu 42 statt 50 (`INJ.FORM_INJURED_TARGET`).
  - Nebenbei: Test zum Knappheitsmarkt zählte Nachrichten über die (gedeckelte) Listenlänge. Tests 130 grün, alle Kennzahlen im Ziel, neue Basis gespeichert.
- 01.12.2026 **Paket „Bugs & Bedienung“** (online 01.12.2026, Zweig `bugs-bedienung`, aus Matthias' Test):
  - **S-11** Verletzte spielten mit: Ausfälle wurden vor den Ereignissen der Woche ersetzt, und das Live-Spiel rechnete mit dem Stand vor Training/Heilung/Ereignissen. Jetzt läuft alles bis zum Anpfiff einmal (`prepareMatchday`, Marke `World.prepared`), Ausfälle werden danach ersetzt, das Live-Spiel nutzt den vorbereiteten Stand. Gleiche Reihenfolge bei „Woche starten“.
  - **S-12** Eigene Aufstellung wird nicht mehr still geändert: Fällt ein aufgestellter Spieler aus (verletzt, gesperrt, nicht mehr im Kader), fragt die Woche vor dem Anpfiff „KI stellt auf“ (ersetzt nur die Ausfälle) oder „Selbst anpassen“; „Schnell weiter“ hält dort an. Nach einem Transfer ersetzt der Co-Trainer nur Abgänge statt die Aufstellung neu zu bauen.
  - **T-06** Nach dem letzten Spiel bleibt die Woche stehen („3 · Abgeschlossen“), bis „Nächste Woche starten“ geklickt wird. **T-08** Menü „Schnell weiter“ nicht mehr abgeschnitten.
  - **S-13** Spielerprofil zeigt ein offenes Angebot mit Frist („entscheidet sich spätestens am …“). **S-14** Meldung „Zusage“/„Absage“ zu eigenen Angeboten, dazu ein Hinweis, wenn ein Spieler die Frist verlängert. **T-05** Zuschauerzahl klein in der Anzeigetafel des Live-Spiels.
  - Nebenbei: Hinweis „erste Woche der Saison“ erschien jede Woche; Ausländer-Warnung erschien bei jedem Aufstellungsproblem.
  - Tests 127 grün (neu: Aufstellung zum Anpfiff, Zusage/Absage), neue Basis gespeichert (andere Reihenfolge bei Ausfällen).
- 30.11.2026 **W-07 Playoff-Einnahmen** (online 30.11.2026, Zweig `playoff-einnahmen`; Analyse mit neuem `scripts/playoff-check.ts`, Entscheidung Matthias: A + B + C):
  - **B – Playoff-Spiele weniger lukrativ:** Playoff- und Topspiel-Zuschlag nicht mehr multipliziert (nur einer gilt); `DEMAND.PLAYOFFS` 0,15 → 0,1, `PLAYOFF_ROUND` 0,06 → 0,04; Gästefans `ST.AWAY_PLAYOFF` 1,3 (vorher fest 1,6 im Code); `ST.ACCEPT_PLAYOFF` 0,25 → 0,15. Umsatz je Playoff-Heimspiel 1,6–1,9× ein Hauptrundenspiel (vorher netto 2,0–2,5×).
  - **A – Planung realistisch:** Etat und Saisonkalkulation rechnen Playoff-Heimspiele netto mit Tickets und Catering × `CALC.PLAYOFF_GAME` 1,4 (vorher nur Tickets × 1,15, ohne Catering und Zusatzkosten); geplant ≈ tatsächlich (±8 %).
  - **C – Überschuss in den Folge-Etat:** 50 % des Kontostands über 5 % der erwarteten Einnahmen fließen in den Etat der neuen Saison (`BUDGET_PLAN.SURPLUS_*`, ab Saison 2, Nachricht für den Manager) – Gegenstück zur Etatkürzung nach einem Minus.
  - Vorsicht: Der Etat rechnet nur 60 % der erwarteten Playoff-Einnahmen ein (`BUDGET_PLAN.PLAYOFF_CAUTION`); 80 % brachten bis 11 Sanierungsfälle je Sommer.
  - Messung 6 Saisons: Ergebnis Liga 1 −1,4 bis +4,3 % (meist +1 bis +2 %), Liga 2 +0,4 bis +4,3 %, Oberliga +3,5 bis +5,3 % (Überschuss fließt jetzt zur Hälfte zurück in den Etat); Sanierungsfälle 0–2 je Sommer (vorher 0–6), keine Insolvenz. Tests 125 grün, neue Basis gespeichert.
- 30.11.2026 **Paket „Kleinkram“** (online 30.11.2026, Merge `kleinkram` → `main`):
  - **T-03/T-04** Verein › Finanzen ohne Karten „Vorstand“ (steht in der Übersicht) und „Zuschauer“; Stadion zeigt dafür den Ø-Ticketpreis als Kennzahl. Hinweis bei knapper Etatüberziehung „knapp“ statt „um 0 %“.
  - **G-08** Banner über den Reitern auch für Übersicht (Vereinsbild) und Standort (Stadtbild statt Bild unter den Reitern) – die Seite springt beim Durchklicken nicht mehr (Reiter überall auf gleicher Höhe).
  - **W-03** Verhandlung: Hinweis „Abstiegsgefahr – Ligavertrag empfohlen“, solange in Abstiegsgefahr „in jeder Liga“ gewählt ist.
  - **L-01** Testspiele in der Sommerpause: Vorbericht vor dem Anpfiff (`friendlyPreview`, ohne Tabelle/Form) und gesichertes Live-Ergebnis (Browser zu → „Fortsetzen“, „Sofort“ nimmt das gesicherte Ergebnis).
  - **G-01** Rahmenlinie an der abgeschnittenen Ecke (Vereinsblock, Paarung; `--cut-edge`). Sommerpause-Seiten durchgeklickt und fotografiert – ohne Befund.
  - **X-09/X-03** Backlog mit sieben Fächern und Kennungen nach `docs/backlog.md` übertragen (einzige Liste), Tester-Test aus dem Arbeitsplan genommen, V1.1-Liste in `arbeitsplan-v1.md` durch Verweis ersetzt, Übergabe mit Rücksprungpunkt `release/v1.01`.
- 30.11.2026 **Lieferung 2 „Gehälter und Wirtschaft“ online** (Merge `gehaelter` → `main`, Freigabe Matthias) inkl. KI-Ausgaben und Knappheitsmarkt; Oberliga-Stärke 8,2 bleibt vorerst so; offen W-07 Playoff-Einnahmen (`docs/backlog.md`).
- 30.11.2026 **KI gibt den Gehaltsrahmen aus + Knappheitsmarkt** (Zweig `gehaelter`; `docs/wirtschaft.md`):
  - **KI-Ausgaben** (Befund: Sollkader 23 statt 25, Aufrüsten erst ab 10 % frei und nur in der Kaderplanung, Saisonwechsel setzte Restgeld nicht ein): `TARGET` 13/8/2 → 14/9/2; `AI_MONEY.UPGRADE_FROM_ROOM` 0,1 → 0,04, neu `UPGRADE_STEP` 0,05 (vorher fest 0,08) und `ROSTER_CAP` 27; Aufrüsten jetzt auch während der Saison (nur Vereinslose); beim Saisonwechsel steckt die KI freien Rahmen in klar bessere Vereinslose (`summerUpgrades` in `data/transition.ts`); `MARKET_PRICE.TARGET` 0,9 → 0,95 (passend zur neuen Nutzung).
  - **Knappheitsmarkt** (`market/scarcity.ts`, `SCARCITY`): Zuschlag/Abschlag −15 % bis +60 % auf die Gehaltsforderung in der Spitze (Bänder 12,5–14 und 14+ × Stürmer/Verteidiger/Torhüter × Deutsch/Import), aus Angebot (vereinslos + auslaufend) gegen Nachfrage (Vereine mit Bedarf und Geld); einmal je Transferfenster (1. November Kaderplanung, Saisonwechsel); nur Nachrichten („Deutscher Markt für Verteidiger leer gefegt …“, höchstens 3 je Fenster). Neue Felder `market.scarcity`, `market.scarcityWindow` mit Standardwert (alte Spielstände laden ohne Migration).
  - Messung 6 Saisons: Rahmen genutzt 90–100 % (vorher 83–100 %); Ergebnis Liga 1 +1,1 bis +3,5 % (Saison 6: +6,1 %), Liga 2 −0,8 bis +3,1 % (Saison 5: +6,2 %), Liga 3 +2,4 bis +5,0 % (vorher Liga 1/2/3 bis +8,8 / +8,8 / +8,1 %). Oberliga-Überschuss stammt von 4–5 Vereinen mit langen Playoff-Läufen (bis 1,5 M €), die Hälfte der Liga liegt leicht im Minus. Typische Faktoren: Spitzen-Torhüter dauerhaft +60 %, ausländische Stürmer/Verteidiger −15 %, deutsche Verteidiger in der Kaderplanung +40 bis +60 %. Stärke Liga 1/2/3: 11,86 / 9,64 / 8,18 (größere Kader zählen mehr Ergänzungsspieler); Heimsiege 56,1 % (wieder im Ziel). Tests 123 grün, neue Basis gespeichert.
- 30.11.2026 **Oberliga-Stärke: Geld zum Kader statt in Fixkosten** (Zweig `gehaelter`; Befund: Angebot reicht – nach dem Sommer ≈ 95 freie Spieler 8–9 –, aber Oberliga gab nur 25 % des Etats für Spieler aus): Staff `STAFF_QUALITY.BASE` 55 → 50, `SALARY_POWER` 1,8 → 2,5 (Teilzeit-Staff billig); Nachwuchs als Etat-Anteil `COSTS.YOUTH_SHARE` 0,07 statt 6.500 € je Fanbasis-Punkt; `ARENA_PER_SEAT` 2,0 → 1,6, neu `ARENA_LEAGUE` {1, 0,85, 0,6, 0,5} (städtische Eismiete, Helfer `arenaPerGame`); `GAMEDAY_PER_FAN` 3 → 2,5; Liga 1 weniger Geld: `MARKET_VALUE.LEAGUE_BASE[1]` 5,0 → 4,4 M; `MARKET_PRICE.TARGET` 0,97 → 0,9 (Preise stiegen sonst jede Saison). Stärke Liga 1/2/3: 12,20/9,49/7,54 → 12,04/9,75/8,23; Marktpreise über 5 Saisons stabil (0,79–1,08). Offen: KI lässt ≈ 10 % des Gehaltsrahmens liegen → Ergebnisse +4 bis +9 %. Heimsiege 58,2 % (knapp über Ziel 58).
- 30.11.2026 **Gehälter und Wirtschaft (Lieferung 2, Zweig `gehaelter`, noch nicht online)** (`docs/wirtschaft.md` Abschnitt „Gehälter und Kosten“):
  - **Gehalt nach Stärke, nicht nach Liga** (`strengthPayFactor`, `SALARY.ANCHORS` 8,5/10,5/12,5, `MID_CURVE` 2, `TOP_SLOPE` 0,45, `TOP_MAX` 1,5, `LO_FACTOR` 0,75): Elite steiler und teurer, Halbprofis günstig. **Marktpreis je Leistungsklasse** (`market/prices.ts`, `MARKET_PRICE`): passt sich jeden Sommer der Ausnutzung der Gehaltsrahmen an (Nachricht „Gehaltsmarkt“).
  - **Startwelt passt zum Geld** (`fitClubsToMoney`): kleine Standorte bekommen von Anfang an schwächere Kader; Staff nach Können bezahlt (`askingSalary`, `STAFF_QUALITY`, Marktpreis).
  - **Ligavertrag**: Liga-1-Verträge starker Spieler und Verträge bei Abstiegsgefahr (ab Februar, letzte 3) gelten nur für die Liga (`needsLeagueClause`).
  - **Verwaltung ersetzt durch echte Kostenposten** (`core/costs.ts`, `COSTS`, nach realer DEL2-GuV): Sozialabgaben/Versicherungen 25 % der Gehälter, Nachwuchs, Spieltag (Ordner, Sanitäter; Hochrisiko), Ticketgebühren, Reisen nach Ligadistanz, Ausrüstung (Ausrüster deckt Teil), Medizin je Verletztem, Lizenz und Schiedsrichter je Liga, Geschäftsstelle, Marketing. Ligabasis Medien Liga 1 gesenkt (5,0 M).
  - **Investitionen** Nachwuchs/Marketing wählbar (niedrig/normal/hoch, Karte unter Finanzen; KI wählt nach Geldlage): wirkt auf Jahrgangsgröße/-qualität bzw. Fan-Loyalität.
  - **Unzufriedene Stars**: Eiszeit unter Erwartung kostet Moral proportional (`MORALE.TOI_*`); Moral unter 35 → bis 8 Punkte Abbau je Attribut und Saison (`DEV.FRUST_*`).
  - Messung 4 Saisons: Liga 1 +0,6 bis +9,9 %, Liga 2 −0,2 bis +7,1 %, Liga 3 −0,8 bis +3,8 %; 2–9 Sanierungsfälle, 0–2 Insolvenzen je Sommer (Regionalliga-Aufsteiger). Stärke Liga 1/2/3: 12,20 / 9,49 / 7,54 (Ziel Oberliga 8,5–9 noch nicht erreicht). Marktpreis Liga 1 steigt stetig (1,45 nach 4 Saisons) – beobachten. Kennzahlen im Zielbereich, neue Basis gespeichert; Tests 122 grün.
- 30.11.2026 **Stadtbilder für den Reiter „Standort“** (Paket 19a/b): 31 Bilder in `public/images/city/` (alle 28 Städte aus Liga 1 und 2, dazu drei Typ-Bilder nach Stadtgröße, die für die Oberliga greifen), eingetragen in `images.ts` (`FILES`) und `docs/bilder-manifest.csv`. Nur Bilder, keine Spiellogik.
- 30.11.2026 **Live-Spiel: kein Tor mehr ohne Szene** (`web/src/scenes.ts`, `thinScenes`): Szenen knapp hintereinander (< 2 s) – Tore gehen vor (die Chance/Strafe davor fällt weg), zwei Tore laufen nacheinander; Torschütze, der gerade erst aufs Eis kam, wird in die Szene gesetzt. Nur Darstellung, Fingerabdruck gleich. Kommentar: Tore von der blauen Linie öfter „abgefälscht“ (6 Ticker- und 2 Szenen-Varianten statt einer einmaligen). Test: jedes Tor bekommt eine Szene.
- 30.11.2026 Zuschuss Liga 1: `DEMAND.LEVEL[1]` 0,92 → 0,91 (treue Fans kommen stetiger; Auslastung Liga 1 82,5 → 81,9 %, Ziel 72–82).
- 30.11.2026 **Wirtschaft Deployment 3 – Fans, Sponsoren-Loyalität, Geldgeber, Sponsorenmanager, Standort** (`docs/wirtschaft.md`):
  - **Drei Fansegmente** (`core/fans.ts`, `FANS`): treue Fans, Gelegenheit & Familien, Business mit Anteil und Loyalität; Loyalität ändert sich einmal je Saison (Stimmung, Erfolg, Eigengewächse, Erlebnis, Familienaktionen; Abstieg kostet viel), getrennt von der Fanstimmung. Wirkt auf Nachfrage (±6 %), Treue im Misserfolg, Preisempfindlichkeit, Dauerkarten und den Marktwert. Neues Vereinsfeld `fans` (null = Startwerte nach Vereinstyp).
  - **Sponsoren-Loyalität** (`SPON_LOYALTY`): Loyalität und „seit“ je Vertrag; wächst aus Zufriedenheit, je Typ unterschiedlich schnell; Verlängerung mit Aufschlag, treue Partner verzeihen mehr und bleiben ab 60 auch nach einem Abstieg. Ruf nach Zwangsabstieg/Insolvenz: 2 Saisons schwächere Angebote (`stainUntil`).
  - **Sponsorenmanager** (neue Staff-Rolle `sponsorManager`, `SPONSOR_WORK`): Faktor „Sponsorenarbeit“ im Marktwert (ohne 0,93, Wert 20 ≈ 1,12), mehr Spielraum in Verhandlungen, ab Wert 13 ein Angebot mehr je Fläche; auf dem Staff-Markt; 70 % der KI-Vereine haben einen (Gehalt nach Ligaebene).
  - **Geldgeber** (`core/backers.ts`, `BACKER`): Mäzen mit festem Zuschuss (11 % des Durchschnittsetats der Liga, im Etat), Bitte einmal je Saison, Stimmung, Ausstieg unter 20; Konzernzuschuss (kostet Vertrauen); Spendenaufruf des Traditionsvereins (nur im Minus); toleranter Vorstand bei Ausbildungsverein und Aufsteiger. Karte „Geldgeber“, Store-Aktion `askBacker`, KI fragt bei Konto im Minus selbst. Neues Vereinsfeld `backer`.
  - **Reiter „Standort“** unter Verein: Stadtbild (Platzhalter bis zu den Bildern, Projekt `bilder-standort.md`), Kennzahlen, Ansehen bei Sponsoren, Fansegmente, Geldgeber. Treue der Partner an jedem Sponsorenvertrag.
  - **Startetat** wird erst geplant, wenn Staff und Sponsorenverträge stehen (Saison 1 Liga 1: 770 → 459 T€).
  - Hilfeseite: Abschnitt „Geld, Sponsoren und Fans“; Tour-Schritt Verein erwähnt den Standort.
  - Messung 6 Saisons: Liga 1 +0,6 bis +3,7 %, Liga 2 −0,4 bis +5,7 %, Liga 3 +1,7 bis +3,6 % (Saison 2–6); Sanierungsfälle 0–8 je Sommer. Kennzahlen alle im Zielbereich, neue Basis gespeichert; Tests 117 → 121.
- 30.11.2026 **Marktwert nur qualitativ** (Entscheidung Matthias): Karte „Ansehen bei Sponsoren“ unter Verein › Sponsoren zeigt statt Zahlen eine von sechs Stufen (Sehr hoch „Die Sponsoren stehen Schlange.“ … Sehr niedrig „Ihr müsst Klinken putzen gehen.“) und je Faktor (Standort, Vereinstyp, Fanbasis, Erfolg) ▲ stärkt / ● neutral / ▼ bremst mit kurzem Text (`marketRating`, Stellschrauben `MARKET_VALUE.RATING`, `FACTOR_NEUTRAL`). Rechnung unverändert.
- 30.11.2026 **Wirtschaft Deployment 2 – Marktwert, Etat aus Einnahmen, echte Städte** (`docs/wirtschaft.md`, Projekt `staedteliste.md`):
  - **Echte Städte** für alle 54 Vereine und die Regionalliga-Aufsteiger; Spitznamen Fantasie, „hart“ und ohne Präfix; Rosenheim in Liga 2; Sperrliste realer Kombinationen `REAL_COMBOS`. Neues Vereinsfeld `location` (Einwohnerklasse A–E, optional fester Standort-Faktor) in Schema, Editor (vor Spielbeginn) und CSV-Import/-Export. Alte Spielstände behalten ihre Namen; Klasse wird aus der Hallengröße geschätzt.
  - **Marktwert** (`core/marketValue.ts`, `MARKET_VALUE`) = Ligabasis × Standort × Vereinstyp × Fanbasis × Erfolg (3 Saisons) × Image; Anzeige unter Verein › Sponsoren. **Sponsorenangebote nach Marktwert** statt Etat; Attraktivität nur noch kurzfristige Stimmung.
  - **Etat aus erwarteten Einnahmen** (`expectedIncome`, `BUDGET_PLAN`): Ziel +1 %, Gehaltsrahmen = Etat − Verwaltung − Halle − Reisen; Übergangslösungen aus D1 entfernt (Sponsoren-Mehrertrag, Reinvestition, Verwaltungs-Toleranz); erwartete Sponsorenboni 12 → 15 % (`CALC.SPONSOR_EXTRA`).
  - Messung 6 Saisons: Ergebnis Liga 1 +0,5 bis +3 %, Liga 2 −1 bis +5 %, Liga 3 ≈ 0 bis +1,5 %; Standortunterschied Faktor 2,3. Kennzahlen Saison 1: Liga 1 Ergebnis 460 → 770 T€ (keine Erfolgshistorie), Liga 3 361 → 178 T€; Heimsiege 58,2 % (knapp über Ziel 51–58, Zufallsschwankung durch neue Kader).
- 30.11.2026 **Saisonkalkulation und Folgen von Schulden** (vor dem Test, Wunsch Matthias):
  - **Kalkulation** unter Verein › Finanzen (`core/budget.ts`): vier Annahmen mit je fünf Stufen (Zuschauer, Playoffs – Vorschlag nach Saisonziel –, Prämien, Transferreserve), Plan je Position aus Spielplan, Verträgen, Sponsoren und Stadionpreisen; „Kalkulation festschreiben“ speichert die Planwerte (`Club.finances.plan`); danach Plan, Ist und Hochrechnung mit Ampel. Plan liegt im Mittel bei ≈ 0 (Liga 1 −19 T€, Liga 2 +16 T€, Liga 3 +147 T€; Ist 506/424/364 T€).
  - **Schulden** (`DEBT`, Fachdokument `docs/wirtschaft.md`): Zinsen 8 %/Jahr und −2 % Vertrauen je Monat im Minus; unter der Kreditlinie (6–12 % des Etats je Vereinstyp) Transfersperre und −4 %; Saisonende im Minus → Ausgaben der neuen Saison um den Fehlbetrag gekürzt (höchstens 25 %), Finanznote höchstens „schwach“; Saisonbilanz unter −15 % → **Sanierungsfall** (`core/restructuring.ts`): Gehälter der neuen Saison unter ein Ziel senken, Mittel ist die kostenlose Vertragsauflösung wegen drohender Insolvenz (Spieler entscheidet), sonst **Zwangsabstieg** bzw. in der untersten Profiliga **Insolvenz**; Nachrücker aus der Liga darunter (`leagueAssignment`). Karte „Sanierungsfall“ in der Sommerpause. Kein Punktabzug (Entscheidung Matthias).
  - **KI-Vorsicht** (`AI_MONEY`): Hochrechnung unter 0 kürzt den Spielraum, kein Aufrüsten bei schlechter Hochrechnung oder Transfersperre, kein Einzelvertrag über 12 % des Gehaltsrahmens. Im Sanierungsfall verpflichtet die KI für die neue Saison nur bis zum Ziel.
  - **Balancing Gewinne** (Ziel Matthias: nur knapp im Plus): Sponsoren-Planwert um den erwarteten Mehrertrag gekürzt (`PLAN.SPONSOR_UPLIFT` 15/25/35 % je Liga), Gehaltsrahmen mind. 68 % statt 60 % des Etats, Überschuss über 1 % des Etats wird zu 70 % in der nächsten Saison im Betrieb reinvestiert (`BUDGET_FOLLOW`, einmalig, nicht in Gehalt/Sponsorenplanung), Verwaltungs-Toleranz 3 %. Ergebnis über 6 Saisons: Liga 1 ≈ 1–3 %, Liga 2 ≈ 6 %, Liga 3 ≈ 6–8 % der Einnahmen (vorher bis 8–15 %); 3–7 KI-Vereine je Saison unter −15 % (Gehälter über ihren Verhältnissen, meist Auf-/Absteiger). Test Verletzungen: Ausnahme bei weniger als 18 fitten Feldspielern. Messung: `scripts/wirtschaft-check.ts` (6 Saisons: Sanierungsfälle 0–8 je Sommer, 1 Zwangsabstieg, keine Insolvenz).
  - **Zwei Altfehler behoben**, die Aufsteiger in den Ruin trieben (bis −82 % des Etats): Sponsorenverträge folgen beim Liga-Wechsel dem Niveau der neuen Liga (`data/transition.ts`); die Verwaltung gibt höchstens erwartete Einnahmen − Fixkosten + 10 % des Etats aus (`PLAN.ADMIN_GAP_TOLERANCE`). Kennzahlen der ersten Saison ±0; Liga-1-Ergebnis steigt über die Saisons (724 → 1.192 T€) – beobachten.
- 30.11.2026 Bild `tutorial/begleiter` (Co-Trainer der Tour, Ausschnitt aus Matthias' Bild, 600×800) eingebaut.  Das ganze Motiv mit den Kindern zeigt die Hilfeseite (`tutorial/begleiter-team`).
- 30.11.2026 **V1.1 Phase 1 (testreif):**
  - **Vorbericht** vor dem Anpfiff im Live-Spiel (`core/matchPreview.ts`): Schlagzeile, Tabellenplatz, Form, Kaderstärke mit Rolle Favorit/offen/Außenseiter, Schlüsselduell (Top-Scorer gegen Torhüter), Ausfälle, Saisonduelle; das Spiel startet erst mit „Anpfiff“.
  - **Three Stars** (`core/threeStars.ts`, Gewichte `STARS` in `config/season.ts`): nach dem Live-Spiel und nach „Sofort“ in der Woche; für jedes Spiel am Ergebnis gespeichert (`FixtureResult.stars`, optional – kein Schema-Bruch). Reine Anzeige, keine Moral/Wertung. Fingerabdruck neu gespeichert: Abweichung nur durch die gespeicherten Sterne (ohne sie identisch zur alten Basis), alle Kennzahlen ±0.
  - **Geführte Tour** (13 Schritte, startet beim ersten Spiel von selbst, Inhalte als Daten in `web/src/tutorial/tour.ts`, Ziele über `data-tour`) und **Hilfeseite** über „?“ in der Kopfzeile bzw. „Hilfe & Feedback“ im Hauptmenü. Bild des Co-Trainers `tutorial/begleiter` noch Platzhalter (Prompt in `docs/bilder-manifest.csv`).
  - **Feedback senden:** eine Datei `phm-feedback-….json` mit Kategorie, Beschreibung, Bereich, Gerät und Spielstand (`data/io.ts` `feedbackJson`); lässt sich direkt über „Spiel laden“ öffnen.
  - **Live-Spiel sichern:** Ergebnis wird beim Anpfiff gesichert (`persistence.ts` `ehm.live.v1`); nach Schließen des Browsers erscheint in der Woche „Live-Spiel unterbrochen“ mit Weiterschauen/Ergebnis übernehmen. „Live“, „Sofort“ nutzen dann das gesicherte Ergebnis, „Schnell weiter“ ist so lange gesperrt.
- 30.11.2026 **Architektur-Review 2 (Zukunftsfähigkeit):** Befund „gut aufgestellt, kein Umbau nötig“ (Details Projekt `architektur-review.md`). Doku korrigiert (`aufbau.md`: Schema 22, Tests, Oberfläche, Prüfroutinen; README und `stadion.md`: Stellschrauben in `config/`; `parameter.md`: Zahlen in `development.ts`, `valuation.ts`, `training.ts`). Neue Leitplanken in `CLAUDE.md` für Multiplayer (Manager-Zustand je Verein, Eingaben als `core`-Funktion) und weitere Länder (Helfer `homeNation` statt neuem `'DE'`). Saisonbilanz: Pre-Playoff-Grenze aus dem Ligaformat statt fest Platz 10 (Verhalten in allen bestehenden Ligen gleich).
- 30.11.2026 **Inhalte als Daten (Architektur-Stufe C, Teil 2):** Spieltagsaktionen (`aktionen.ts`, 10), Trainingslager-Ereignisse (`camp.ts`, 5) und Exit-Gespräche (`gespraeche.ts`, 9 Themen) als reine Daten in `packages/core/src/content/events/`; Vokabular erweitert (Spielbedingungen, Heimspiel-Platzhalter, gerundete Beträge, Anteil der Ticketeinnahmen, Spielerauswahl im Trainingslager, Zahlen-Baustein für Gesprächsformeln); 1 neuer Sonderfall (Retro-Spiel); Bild der Aktionen am Eintrag; Katalog-Prüfung erweitert; Anleitung mit Vorlagen für alle Inhaltsarten. Reiner Umbau: Vergleich alt ↔ neu für jede Antwort (Events 177.660, Aktionen 120.120, Trainingslager 19.404, Gespräche 512.808 Fälle – 0 Abweichungen), Fingerabdruck gleich.
- 29.11.2026 **Events als Daten (Architektur-Stufe C, Teil 1):** alle 25 Events (10 Termine, 15 Zufallsereignisse) als reine Daten-Einträge in `packages/core/src/content/events/` (Vokabular `format.ts`, Übersetzer `compile.ts`, 2 Sonderfälle in `hooks.ts`: Mannschaftsbesprechung, Sondertrikot); Bild direkt am Eintrag (Zuordnung `EVENT_IMG` in `images.ts` entfällt); statische Katalog-Prüfung `tests/eventKatalog.test.ts`; Bilanz `scripts/event-check.ts [id] [--sim]`; Anleitung inkl. Prompt-Vorlagen `docs/events-anleitung.md`. Reiner Umbau, Fingerabdruck gleich. Nebenbei: Einzelgespräch ohne vorgewählten Spieler wirkt jetzt auf den genannten Spieler (vorher nur Text).
- 29.11.2026 **Tests schneller:** gemeinsame vorgerechnete Testwelten (`tests/fixtures.ts`, `tests/globalSetup.ts`, `scripts/test-fixtures.ts`) statt 12 eigener Saisonsimulationen; Vitest nutzt alle Kerne (vorher auf 2 Kernen nur einer); Fingerabdruck in zwei parallelen Läufen, Kennzahlen parallel dazu. Tests 156 → 55 s, `check:full` 4:42 → 2:08 Min., `check:params` ≈ 50 s. Fingerabdruck unverändert.
- 29.11.2026 Zuschauer Liga 1: neue Stellschraube `DEMAND.LEVEL` (Grundnachfrage je Ligaebene), Liga 1 = 0,92 (vorher implizit 1) → Auslastung Liga 1 86,2 → 82,0 % (Startwert 2026; Startwert 2027: 84 → 80 %), Liga 2/3 unverändert; Saisonergebnis Liga 1 Ø 898 → 506 T€. Test „Ligavertrag bei Abstieg“ robuster (Verlängerung im Sommer erlaubt).
- 29.11.2026 **Stellschrauben zentral (Architektur-Review Stufe B):** neuer Ordner `packages/core/src/config/` mit 14 Bereichsdateien; alle Parameter-Blöcke (`C`, `DEV`, `COND`, `TRAIN`, `INJ`, `ST`, `EVT`, `SPON`, `E`, `BOARD`, `YOUTH`, `TEST` …) umgezogen, alte Fundorte leiten weiter. Neu herausgelöst aus der Logik: Gehaltsforderung `SALARY`, Rollen `ROLE_SHARE`/`ROLE_SLOTS`, Angebotsnutzen `UTILITY` (market), Nachfragefaktoren `DEMAND` (stadium), Moral/Chemie `MORALE`/`CHEM` (chemistry), Scouting `S`, Saisonplanung und Vorstandsvertrauen `PLAN` (economy). Prüfroutinen `pnpm check:params <bereich>` und `pnpm check:full [--umbau]`, Kennzahlen-Skript `pnpm kennzahlen` mit Basis und Zielbereichen. Reiner Umbau – Fingerabdruck unverändert. Befund dabei: Auslastung Liga 1 bei 86 % (Ziel 72–82 %).
- 29.11.2026 Doku verschlankt (Architektur-Review Stufe A): Übergabe als kurzer Einstieg, Historie hierher, Entscheidungen/Backlog/Aufbau/Parameter-Karte in eigenen Dateien
- 29.11.2026 Balancing der Ligen: Entwicklungsgrenze je Liga mit Wechselwunsch und Exit-Gespräch, starke Ausländer für HBL/HBL2 (Details `docs/ligensystem.md`)

## Meilensteine (Übersicht bis 29.11.2026)

| Meilenstein | Inhalt | Status |
|---|---|---|
| 1 | Monorepo, Schemas, Zufallsgenerator, Weltgenerator | ✅ |
| 2 | Match-Engine v0, Kalibrierung | ✅ |
| 3 | Web-Oberfläche: Kader, Reihen, Taktik, Live-Spiel | ✅ |
| 4 | Saison: Spielplan, Tabelle, Pre-Playoffs, Playoffs, Playdowns | ✅ |
| 5a | Kalender, Wirtschaft, Scouting | ✅ |
| 5b | Markt & Verträge, Kaderplaner | ✅ |
| UI-Runde | Staff-Reiter, umschaltbare Kaderansichten, Markt-Filter | ✅ |
| 6a | Taktik je Situation: Special Teams, Torhüter raus, Matchups, Coaching-Regeln | ✅ |
| 6b | Chemie & Moral | ✅ |
| Aufräumrunde | Engine und Wettbewerb in Module, Eingaben während Simulation sicher, Spielstand-Sicherung, Formel an einer Stelle, Oberfläche/CSS/Tests aufgeteilt, Fingerabdruck-Prüfung | ✅ |
| Runde vor M7 | 14 Anpassungen (siehe unten): Spielerprofil überall, Mouseover, Fitness/Form/aktuelle Stärke, Talent, Markt mit Ligenbaum, Vereinskader, Form & Teamstatistik, Tooltips, Drag & Drop, Sommerpause, Taktik-Eingespieltheit | ✅ |
| 7 | Saisonwechsel & Daten: Alterung/Entwicklung, Nachwuchs, CSV-Import/Export, Datenwerkstatt | ✅ |
| 8 | Training: Wochenplan mit 3 Schwerpunkten und Intensität, Co-Trainer, Einzeltraining (siehe `docs/training.md`) | ✅ |
| 8b | Wochenablauf im Reiter Spieltag: Rückblick → „Woche starten“ (Training) → Spieltage der Woche | ✅ |
| 9 | Verletzungen & medizinische Abteilung, Staff-Markt (siehe `docs/verletzungen.md`) | ✅ |
| 10 | Events: Termine (ersetzen Trainingseinheiten) und Zufallsereignisse mit Entscheidung, Fanstimmung, Sponsorenzufriedenheit (siehe `docs/events.md`) | ✅ |
| 11 | Sponsoring: 9 Werbeflächen, 6 Partner-Typen, Verhandlung über 3 Runden mit Pflichtterminen, Geschäftsführer (siehe `docs/sponsoring.md`) | ✅ |
| 12a | Stadionbetrieb & Zuschauer: 3 Platzbereiche mit Preisen, Nachfragemodell, Catering (Eigenbetrieb/Pächter), Fanshop, Spieltagsaktionen, Heimvorteil aus Zuschauern (siehe `docs/stadion.md`) | ✅ |
| UI-Runde | Spieltag-Reiter als Wochencockpit (Kopfleiste mit Aktionen, Wochenstreifen Mo–So, Kacheln) | ✅ |
| Sommer 1 | Sommerpause: Sommerkalender, Aufgabenliste, Saison-Exit-Gespräche (Kaderplanung), echte Testspiele; Phase Transfermarkt entfallen (siehe `docs/sommerpause.md`) | ✅ |
| Sommer 2 | Saisonfinale (Ehrungen, Jahrbuch, Abschiede, Trikotversteigerung), Vorstandssitzung (Pakete, Nachverhandeln, Ultimatum, Entlassung, Urlaub), Medientag (Pressekonferenz, Trikot, Dauerkarten), Trainingslager mit Camp-Wahl und Ereignissen | ✅ |
| Sommer 3 | Sommerpläne, Positionsumschulung, Talenteabend, Combine zum Trainingsauftakt, Saisonvorschau im Magazin „Eiszeit“ | ✅ |
| Aufräumrunde 2 | Positions-Malus, Programmstruktur, Kalibrierung, Falkenstein, Filter, Lücken (Eiszeit-Versprechen, Sperre, KI-Events, Staff-Verträge, Kapitänswahl, Sponsorenzeile) | ✅ |
| Grafik 3 | 120 Stimmungsbilder eingebaut (Kopfbilder, Events, Stadion, Live-Spiel, Sommerpause) | ✅ |
| Grafik 4 | Ecken an den TV-Look angepasst (eckig, Parallelogramme, abgeschnittene Ecke, Tastatur-Fokus) | ✅ |
| Grafik 5 | Bilder Teil 2: Sponsorenlogos und Bildmarken, alle Spieltagsaktionen, Trikot/Bande/Eis mit Sponsoren | ✅ |
| **Spieldarstellung** | **Grundbild mit Zone, Szenen mit Kommentar, Tor-Show, Druckmeter (in `main`, 29.11.2026); Kommentar-Katalog und Soundkulisse Basis (29.11.2026); offen: Sound Paket 2, Vorbericht, Three Stars, Sponsoren (V1.1)** | **in Arbeit** |
| 12b | Stadionausbau (AP 2) | danach |
| Jugend | Jugendarbeit mit Investition (AP 3) | danach |
| nebenbei | offene Kalibrierungspunkte, mehrere Spielstände, Transfermarkt in der Sommerpause, Wirtschaft nach KI-Events beobachten | offen |
| später | Multiplayer (Server, Accounts, private Ligen) – bewusst hinten angestellt (Matthias, 27.11.2026) | später |
| V1.0 | ~~Kommentar-Katalog~~, ~~Soundkulisse (Basis)~~, ~~Hauptmenü~~, ~~Paket „Kleinkram“~~, Ligensystem in `main` (29.11.2026, `docs/ligensystem.md`) – Test durch Matthias; Balancing der Ligen umgesetzt 29.11.2026 (Entwicklungsgrenze je Liga mit Wechselwunsch, starke Ausländer; Oberliga steigt noch leicht – siehe `docs/ligensystem.md`) | ✅ online |
| V1.1 | Vorbericht/Three Stars, Sponsoren im Live-Spiel, Stadionausbau, Jugend, Magazin u. a. – siehe Fahrplan | nach V1.0 |
| später | Trait-Entwicklung, Manager-Karriere u. a. | später |

## Kalibrierung – Stand 29.11.2026

Stand 29.11.2026: Tore 2,97 je Team, Schüsse 30,0, Fangquote 90,5 % (ohne leeres Tor), leeres Tor 0,28 je Spiel, Überzahlquote 17,6 %, Verlängerung 19,7 %, Heimsiege 54,6 %, Ein-Tor-Spiele 19,0 %, Corsi > 2:1 in 7,1 % der Spiele. Taktiken im Gleichgewicht (48–52 %).

Offene Punkte: Ein-Tor-Spiele und Verlängerungen am unteren Rand, Corsi > 2:1 noch über 5 %.

## Live-Spiel (AP 1) – Stand der Umsetzung 29.11.2026

- Engine zeichnet mit `keepEvents` den Ablauf auf (`result.replay`: Spielzustände je Schritt und Spieler auf dem Eis) – ohne Zufall, ohne Wirkung aufs Spiel, Fingerabdruck gleich, Test in `engine.test.ts`.
- `apps/web/src/rinkShow.ts`: Zeitachse aus Ablauf und Ereignissen, Formations-Vorlagen, Schussorte, `bigChances` (xG ab `BIG_CHANCE_XG` 0,10 oder Abpraller, nicht geblockt), `unitsAt` (Reihe/Über-/Unterzahl), `pressureSeries` (Druckkurve).
- `apps/web/src/scenes.ts`: Szenen für große Chancen, alle Tore und Strafen als Takte (Text + Positionen + Scheibe); Textbausteine `TXT` (2–4 Varianten je Takt); Passgeber bei Chancen ohne Tor und Gefoulte mit festem Pseudo-Zufall, bei Toren echte Vorlagengeber.
- `components/LiveRink.tsx` (Grundbild Zone + Puck, Szenen, Tor-Show mit „TOOOR!“, Torlampe, Blitzen, Ringen), `components/PressureMeter.tsx`; Ablauf und Tempo in `LiveMatch.tsx` (Spieluhr hält während Szenen an; Tempo 20/40/120 Spielsekunden je Sekunde, auf Schnell nur Tor-Szenen; „Szene überspringen“). Normal ≈ 4½ Minuten je Spiel (≈ 12 Chancen, 7 Tore, 7 Strafen als Szenen).
- Feinschliff 29.11.2026: Torlinien in der Bande, Kommentar als Bauchbinde, am PC (ab 1100 px) Ticker rechts neben der Eisfläche und Statistik-Reiter darunter – alles ohne Scrollen sichtbar (Layout `.live-layout` in `04-match.css`)

## Was im Spiel steckt – Details je Meilenstein

**Match-Engine:** ereignisbasiert (Bully, Breakout, Zoneneintritt, Angriffszone, Schuss, Rebound, Strafen, Wechsel, Ermüdung), logistische Duelle, Tagesform, Heimvorteil, Spielstandseffekte, Überzahl/Unterzahl, 3-gegen-3-Verlängerung, Penaltyschießen, Playoff-Verlängerung bis zur Entscheidung. Text-Ticker, Live-Statistiken je Spieler, Reihe und Mannschaft, Schusskarte, Reihen-Matrix.

**Taktik & Coaching:** Teamtaktik (Forecheck, Breakout, Eintritt, Angriffszone, Defensivzone, Gap, Tempo, Härte), PP/PK-Formationen und -Einheiten, Torhüter raus, Matchups (Heimteam mit letztem Wechsel), Coaching-Regeln (Bedingung → Aktion) mit 4–10 Regelplätzen je nach Trainerqualität, Coaching-Report.

**Chemie & Moral (6b):**
- Moral je Spieler nach jedem Spiel (Ergebnis, Eiszeit vs. Vertragsrolle, Tribüne, Torhüterleistung, Scorerpunkte, Traits, Trainer)
- Teamklima = gewichtete Moral (Kapitän doppelt) + Trainer-Motivation → verschiebt Tagesform leicht
- Reihenchemie wächst mit gemeinsamen Spielen, verblasst bei Trennung, plus Trait-Kompatibilität (bis ±3 %)
- Situative Traits in der Engine (Leader mit Ticker-Meldung, Big Game, Nervenbündel, Kämpfer, Schönwetter, Heimstark, Freigeist, Egoist, Hitzkopf); Trainer-Disziplin senkt Strafen; Gesamteffekt gedeckelt auf ±8 %
- UI: Kader › Kabine, Kapitänswahl und Chemie-Chips in „Reihen“

**Wirtschaft:** realistische Budgets, Monatsbuch (Ticketing, Catering, Sponsoren, Medien, Playoffs; Gehälter, Perks, Prämien, Staff, Halle, Reisen, Verwaltung), Zuschauer, Gehaltsbudget, Vorstandsziel und -vertrauen, Liquiditätsprognose.

**Scouting:** Kenntnis 0–400 Punkte (4 Stufen), wächst durch Liga-Vertrautheit, Spiele gegeneinander und Scout-Aufträge nach Region; Anzeige grob (sehr stark/stark/…) bis exakt.

**Markt & Verträge:** kaum Ablösen; Wettbieten um auslaufende/ausgelaufene Verträge; Kaderplanung ab November; Vorverträge; Perks (Auto, Wohnung u. a.), Prämien, Klauseln (Ausstieg, Abstieg), Versprechen (Bruch kostet Moral und Glaubwürdigkeit); Etat-Überziehung kostet Vorstandsvertrauen; Wechselfrist 2 Monate vor den Playoffs; KI-Markt wöchentlich; Filter im Markt.

**Runde vor M7 (27.11.2026):**
- Jeder Spielername ist klickbar (Profil) und zeigt beim Überfahren eine Kurzinfo (Position, Alter, Stärke, Talent, aktuelle Stärke, Fitness/Form/Moral, Charakter, Vertrag); alle Fenster haben oben rechts ein ✕ (und Esc)
- Fitness (sinkt mit Eiszeit, erholt sich an freien Tagen, Ausdauer/Assistenztrainer helfen) und Form (folgt den Leistungen, Beständigkeit dämpft) sind jetzt dynamisch; Anzeige der **aktuellen Stärke** mit einer Nachkommastelle in Reihen, Kader und Profil
- Talent = verstecktes Potenzial als 0,5–5 Sterne; je nach Scouting exakt, als Spanne oder unbekannt. (Wirkung auf die Entwicklungsgeschwindigkeit kommt mit M7.)
- Profil fremder Spieler: „Scoute diesen Spieler“ (Scouts reisen auch außerhalb ihrer Region, mit halber Ausbeute) und – falls möglich – Vertragsangebot
- Markt mit Ligenbaum: Schnellzugriff (Verhandelbar, Meine Angebote, Beobachtet), Deutschland › Liga › Vereine, Vereinslos, Ausland nach Region (vorerst nur vereinslose Auslandsspieler – ausländische Ligen folgen); auch gebundene Spieler sichtbar
- Liga: Vereine anklickbar (Kader nach Scouting-Stand), Form-Spalte (letzte 5), Reiter „Teams“ mit Allgemein / Special Teams / Spielkontrolle (sortierbar)
- Tooltips über `data-tip` für Symbole, Tags, Chips und Spaltenköpfe
- Reihen per Drag & Drop (Maus; am Handy über den Griff ⠿), Liste ▾ als Alternative
- Sommerpause in 8 Phasen: Saisonende → Saisonbilanz (Urlaub) → Vertragsgespräche → Transfermarkt → Sommertraining → Saisonwechsel & Trainingsauftakt → Trainingslager → Vorbereitungsspiele → Saisonstart. Trainingsphasen stärken Reihenchemie und Taktik-Eingespieltheit. Platz für Testspiele/Training später.
- Taktik-Eingespieltheit je System („forecheck:1-2-2“, „pp:umbrella“ …): wächst mit Spielen (Tempo abhängig von Trainer-Taktik und „Taktikfuchs“), verblasst ohne Einsatz und im Urlaub; Wirkung ±2,5 % (`FAMILIARITY_EFFECT`), Anzeige als Balken unter jeder Taktik-Option und in der Kabine. Reihen-Eingespieltheit = bisherige Chemie.

**Meilenstein 7 (27.11.2026):**
- **Entwicklung** (`core/development.ts`): monatlich September–April kleine Schritte, im Sommertraining der große Schritt. Wachstum = Lücke zum Potenzial × Jahresrate (`DEV.YEAR_RATE` 0,19) × Faktoren: Talent (0,5★ = 0,6 … 5★ = 1,32), Eiszeit (Tribüne 0,7, viel Eiszeit bis 1,15), Entwicklungstrainer (0,85–1,15, „Ausbilder“ +10 % bis 23), Mentor im Team (+8 % bis 23), Einstellung (Professionalität, „Perfektionist“ +10 %). Physis wächst früh und baut ab 30 ab, Technik ab 32, Mentales ab 36; Torhüter zwei Jahre später. Entwicklungssprünge im Sommer möglich. Ganzzahlige Werte über deterministisches Runden.
- **Anzeige:** Pfeile an den Attributen und an der Gesamtstärke (seit Saisonbeginn), Verlaufslinie, Tempo mit Aufschlüsselung, Kader-Ansicht „Entwicklung“, Sommer-Nachrichten (Sprünge, Abbau).
- **Karriereende:** Vereinslose ab 33 zunehmend, ab 35 sicher; mit Vertrag ab 36 (25 %), ab 38 sicher.
- **Nachwuchsjahrgang** (`core/youth.ts`, `data/youth.ts`): jeder Verein im Sommertraining 4 Talente (16–18 J., +1 bei Entwicklungstrainer ≥ 14), fester Ligamaßstab plus Ausbildungsverein und Trainer. KI übernimmt höchstens 1 (ab Potenzial 11), Manager entscheidet in Kader › Nachwuchs oder in der Sommerpause (Fördervertrag 3 Jahre, 12.000 €). Offene Talente werden beim Saisonwechsel vereinslos.
- **Langzeit-Balance** (`pnpm sim seasons 10`): Ø Spielerstärke 10,2 → 10,4, Top 50 12,2 → 11,9, Ø Alter 26,5–27,3, Vereinsstärke 10–12 über 10 Saisons stabil. Beobachtung: Falkenstein (Profil „corporate“, höchstes Grundniveau) wird in der Simulation fast jedes Jahr Meister – prüfen, ob Etat/Markt die Dominanz zu wenig bremsen.
- **Datenwerkstatt** (Startbildschirm und Verein › Spielstand): Vereine (Name, Kürzel, Farben, Halle, Profil, Etat) und Spieler (alle Werte, Vertrag, Charakter, Potenzial; anlegen/löschen) vor Spielbeginn; im laufenden Spiel nur Namen/Farben. Vorlage im Browser speichern und bei der Vereinswahl laden.
- **Import/Export:** CSV für Spieler und Vereine (Trennzeichen automatisch, Werte 1–20, deutsche/englische Kopfzeilen automatisch erkannt, frei zuordenbar), Prüfung je Zeile, Vorschau, Zusammenführen (über ID oder Name) oder Ersetzen (vor Spielbeginn; Vereine zeilenweise umbenennen). Einfache Listen (Name, Position, Verein, Stärke, Alter) reichen – fehlende Werte werden passend erzeugt. JSON = kompletter Datensatz.

**Sommerpause: Berichte je Phase (27.11.2026):**
- **Saisonbilanz des Vorstands** (`core/board.ts`): Noten von „sehr gut“ bis „mangelhaft“ für Sportlich (erreichte Runde gegen Saisonziel), Finanzen (Saisonergebnis im Verhältnis zum Etat, Gehaltsrahmen), Kaderplanung (Rang Kaderstärke gegen Rang Gehaltskosten), Junge Spieler (Entwicklung bis 23 J.) und Zuschauer (Auslastung gegen Erwartung). Gewichte `BOARD_WEIGHTS` (Sport 7, Finanzen 4, Kader 2, Jugend 1, Zuschauer 1 Punkt je Notenstufe, gedeckelt ±25) ergeben die Veränderung des Vorstandsvertrauens; Gesamturteil in einem Satz („Sportlich stark – aber finanziell zu teuer erkauft.“) und Aussage zur Position des Managers. Ersetzt die frühere pauschale ±12 nach dem letzten Spiel; gilt für alle Vereine der Liga.
- **Kurzberichte** (`core/phaseReports.ts`) für den eigenen Verein: Vertragsgespräche (verlängert / offen / gehen / Neuzugänge), Transfermarkt (Zu- und Abgänge, ohne Anschlussvertrag, Bilanz, größte Wechsel der Liga), Sommertraining (Kaderstärke vorher/nachher, Gewinner/Verlierer, Nachwuchsjahrgang), Saisonwechsel (Kadergröße, Ausländerlizenzen, Gehaltsrahmen, Rang Kaderstärke, neues Ziel, Karriereenden), Trainingslager und Vorbereitung (Reihen-Chemie und Taktik-Eingespieltheit vorher/nachher, Experten-Tipp mit Favoriten).
- Ablage in `world.offseason.reports` (Spieler als IDs, Anzeige über `PlayerName`); Anzeige als Karte unter der Phase, frühere Berichte per Klick auf die Zeitleiste.

**Meilenstein 8 – Training (27.11.2026, Details `docs/training.md`):**
- Reiter **Training**: Wochenplan mit 3 Schwerpunkten (Athletik, Angriff, Defensive, Video, Taktik, Über-/Unterzahl, Reihen, Torhüter), je Schwerpunkt eigene Intensität (hart, mittel, locker, Regeneration); „Co-Trainer plant“ oder „Selbst planen“ (Plan beibehalten oder nur eine Woche); Vorschau Belastung, Fitness, Moral mit Warnungen; Rückblick auf die letzte Woche.
- Wirkung: Entwicklungstempo 0,82–1,15 und Richtung (Schwerpunkte verschieben das Wachstum auf passende Attribute), Eingespieltheit und Reihenchemie, Fitness und Erholungstempo, Moral (zwei/drei harte Einheiten drücken die Stimmung).
- Einzeltraining für bis zu 3 Spieler (bis +22 % Tempo im Schwerpunkt, +Moral); freie Plätze besetzt der Co-Trainer nach Regel (reihum, Formschwache, Talente, junge Spieler).
- KI-Vereine trainieren nach dem Co-Trainer-Plan. Sommerpause: Trainingsauftakt eine Woche, Trainingslager-Wochen zählen anderthalbfach.
- Langzeit-Balance unverändert (`pnpm sim seasons 10`: Ø Spieler 10,2–10,4, Top 50 ≈ 12,0, Ø Alter 26,7–27,9); Kalibrierung unverändert.
- **Wochenablauf** (Wunsch Matthias): Der Reiter Spieltag hat zwei Phasen. Zu Wochenbeginn zeigt er den Rückblick auf die letzte Woche (Ergebnisse, Fitness/Moral/Form Ø vorher → jetzt), die Spiele der neuen Woche und den Trainingsplan (Link „Training anpassen“). „Woche starten“ wertet das Training aller Vereine aus (`startWeek`), danach werden die Spieltage der Woche einzeln gespielt (Live oder sofort). Die Spielknöpfe erscheinen erst nach dem Start, wenn der eigene Verein in der Woche spielt (`weekStatus().needsStart`). „Schnell weiter“ läuft ohne Halt, das Training läuft dabei automatisch mit. Kaderschnitt zu Wochenbeginn steht in `training.week.before`. Der Wochenstart ist der Ort für Verletzungs-Entscheidungen (M9) und Termine unter der Woche (M10).

**Wochenvorschau & Saisonarchiv (27.11.2026):**
- Wochenvorschau im Reiter Spieltag: bei offenen Spielen Tabellenplatz, Kaderstärke (rot/grün im Vergleich zum eigenen Team) und Form der letzten 5 Spiele des Gegners.
- Saisonarchiv (`core/history.ts`, `archiveSeason` am Anfang von `seasonTransition`): Tabelle, Endplatzierung, Meister/Absteiger und Mannschaftsstatistik (Hauptrunde/Nachsaison) je Saison in `world.archive`; Statistik jedes Spielers in `player.career`.
- Spielerprofil: Abschnitt „Statistik“ mit laufender Saison (*), vergangenen Saisons und Gesamt, umschaltbar Hauptrunde/Playoffs (Feldspieler Sp/T/V/P/+−/SM/Sch, Torhüter Sp/S/GT60/Fq/Shutout); auch bei fremden Spielern sichtbar.
- Liga › Teams: Auswahl der Saison (laufend oder archiviert) mit Meister und Absteiger.
- Archiviert wird ab diesem Stand beim nächsten Saisonwechsel; ältere Saisons laufender Spielstände sind nicht nachträglich verfügbar.

**Meilenstein 9 – Verletzungen & medizinische Abteilung (27.11.2026, Details `docs/verletzungen.md`):**
- Entscheidungen Matthias: Ausfälle ersetzt der Co-Trainer automatisch, der Manager bekommt einen Hinweis; Arzt, Physiotherapeut und Athletiktrainer werden eingestellt und bezahlt; im Schnitt 1–2 Verletzte je Team, 4 gleichzeitig ist selten.
- Verletzungen im Spiel (nach der Partie ausgewürfelt: Eiszeit, Anfälligkeit, Fitness, Alter, Härte des Gegners) und durch Überlastung im Training (Wochenbelastung). 9 Arten von Prellung bis schwerer Verletzung. Verletzt → angeschlagen (Manager kann ihn mit Abzug und Rückfallrisiko einsetzen) → fit. KI setzt Angeschlagene nur in den Playoffs ein.
- Medizinische Abteilung: Athletiktrainer senkt das Risiko, Physio verkürzt Ausfälle, Arzt senkt Rückfälle und macht Prognosen genauer. Unbesetzte Stellen kosten deutlich.
- Staff-Markt (Reiter Staff): vereinslose Trainer, Scouts und Mediziner einstellen (1–3 Saisons, Gehaltsforderung nach Qualität), entlassen mit Abfindung (halbes Restgehalt). Höchstzahl je Rolle. Staff-Verträge laufen vorerst automatisch weiter. Alte Spielstände bekommen beim Laden eine medizinische Abteilung.
- Anzeige: rotes/oranges ✚ an jedem Spielernamen, Lazarett-Karte im Wochenablauf (Schonen/Einsetzen, Rückkehrer), Gesundheit und Verletzungshistorie im Profil, Nachrichten bei Verletzung, Ersatz und Rückkehr.
- Langzeit-Balance unverändert (`pnpm sim seasons 10`: Ø Spieler 10,2–10,4, Top 50 ≈ 12,0, Ø Alter 26,6).
- Offen: Verletzung mitten im Spiel mit Ticker-Meldung (derzeit nach dem Spiel ausgewürfelt), Vertragsgespräche mit Staff, Ersatzlizenz bei Langzeitverletzung.

**Meilenstein 10 – Events (27.11.2026, Details `docs/events.md`):**
- Entscheidungen Matthias: Termine ersetzen je eine Trainingseinheit; Zufallsereignisse etwa alle 2–3 Wochen; Bereiche Mannschaft, Wirtschaft, Fans; jedes Event mit Vor- und Nachteilen; leicht erweiterbar.
- Katalog als Daten in `core/eventCatalog.ts` (12 Termine, 15 Zufallsereignisse); Ablauf und Wirkungen (`Effect`) in `core/events.ts`. Neues Event = neuer Eintrag.
- Wochenstart: „Termin planen“ (2 Plätze, bei 3 Spielen 1; Abnutzung bei Wiederholung, Pausen), Zufallsereignis als Karte im Reiter Spieltag mit Antworten; Spielknöpfe erst nach der Entscheidung, „Schnell weiter“ lässt den Co-Trainer entscheiden.
- Neue Werte Fanstimmung (Zuschauer bis ±10 % der Halle) und Sponsorenzufriedenheit (Sponsoreneinnahmen ±8 %), Anzeige im Reiter Verein; „Vereinsleben“ listet die Ergebnisse.
- Langzeit-Balance unverändert (`pnpm sim seasons 10`).

**Meilenstein 11 – Sponsoring (27.11.2026, Details `docs/sponsoring.md`):**
- Entscheidungen Matthias: 7 Bereiche (9 Flächen), Verhandeln über 3 Runden, Geschäftsführer gleich mit, Pflichttermine Teil der Verhandlung.
- Verträge je Fläche mit Grundbetrag, Boni (Playoffs, Halbfinale, Titel, Top 6, Zuschauerschnitt), Pflichtterminen, Laufzeit, Abstiegsklausel; sechs Partner-Typen mit eigenen Wünschen und eigener Zufriedenheit. Daten und Ablauf in `core/sponsors.ts` (`SLOT`, `TYPE`, `SPON`).
- Einnahmen kommen jetzt aus den Verträgen (`sponsorAnnual`) statt aus `finances.sponsorIncome`; Boni in der Saisonbilanz. Pflichttermine über „Sponsorenabend“/„Werbedreh“.
- Sommerpause: Angebote in den Vertragsgesprächen (`sponsorSummer`), Saisonwechsel unterschreibt Offenes (`sponsorKickoff`, Notlösung für leere Flächen). Geschäftsführer (`manager`, `ratings.business`) auf dem Staff-Markt (`MARKET_ROLES`), kann delegiert verhandeln.
- Reiter Verein › Sponsoren. Langzeit-Balance unverändert.

**Meilenstein 12a – Stadionbetrieb & Zuschauer (27.11.2026, Details `docs/stadion.md`):**
- Entscheidungen Matthias: 3 Platzbereiche (Steh, Sitz, Business/VIP); Spieltagsaktionen mit eigenem Platz je Heimspiel, stadionbezogene Termine (Kindertag, Familientag, Business-Spieltag) dorthin verschoben; Catering Eigenbetrieb (Risiko/Ertrag) oder Pächter (sicher); Zuschauer wirken über Menge und Stimmung auf den Heimvorteil; Dauerkarten später mit der Sommerpause.
- Nachfrage je Bereich aus Fanbasis, Tabelle, Form, Gegner, Derby (1 Rivale je Verein), Wettbewerb, Wochentag, Saisonphase, Fanstimmung, Stars/Eigengewächsen, Events, Aktion und Preis (Steh am preisempfindlichsten); Gästeblock; Abgewiesene bei Überhang.
- Heimvorteil der Engine je Spiel (`MatchInput.homeEdge`, `HOME_BASE`/`HOME_CROWD`/`HOME_ATMOS`), Schnitt 0,040 wie bisher; Kalibrierung unverändert.
- Catering je Kopf (Angebot, Preisniveau, Wartezeiten, Sieg/Derby/Playoffs), Fanshop monatlich; neue Buchungskategorien `merch` und `matchday`. Saisonplanung aus den erwarteten Spieltagserlösen.
- 10 Spieltagsaktionen in `core/stadiumActions.ts`; Business-Spieltag zählt als Sponsor-Pflichttermin. Geschäftsführer: Preise nach Leitlinie, Aktionen planen. KI: Preise nach Profil.
- Fanbasis ändert sich beim Saisonwechsel (±3). Reiter Verein › Stadion (Prognose mit Faktoren, Preise mit Vorschau, Catering/Fanshop, Aktionsplan, Heimspiel-Berichte).
- Langzeit-Balance unverändert (`pnpm sim seasons 10`); Wirtschaftsprüfung mit `npx tsx scripts/econ-check.ts 4 2026`.

**Wochencockpit im Reiter Spieltag (28.11.2026, Variante A gewählt von Matthias):**
- Feste Kopfleiste: Woche, Wettbewerbsstand, Ablauf (1 Woche planen → 2 Spiele) und nur die gerade passenden Knöpfe (Woche starten / Live gegen … / Sofort / Spieltag simulieren; bei offenem Zufallsereignis „Entscheidung offen ↓“), „Schnell weiter“ als Ausklappmenü.
- Wochenstreifen Mo–So: Trainingseinheiten und Termine auf den spielfreien Tagen, Spiele mit Gegner und Ergebnis, nächstes Spiel hervorgehoben, Spieltagsaktion direkt am Heimspiel wählbar, Zuschauer nach dem Heimspiel.
- Eine Zeile Rückblick (Vorwoche) bzw. Stand der Woche (Training erledigt, Fitness/Moral/Form vorher → jetzt); Planung (Training | Termine) nebeneinander nur vor dem Wochenstart.
- Kacheln: Nächstes Spiel (Stärke, Form des Gegners, Zuschauerprognose), Tabellenausschnitt bzw. Serien in der Nachsaison, Kabine (Fitness/Moral/Form, Lazarett mit Schonen/Einsetzen). Darunter letzter Spieltag und Nachrichten (6, „alle anzeigen“). Vereinsleben steht in den Nachrichten und unter Verein.
- Code: `views/Matchday.tsx` (Ablauf, Kopfleiste), `views/Week.tsx` (Streifen, Planung, Kacheln), Styles im Block „Spieltag-Cockpit“ in `views.css`. Live-Spiel unverändert.

**Sommer 1 – Sommerpause als Highlight, Kern (28.11.2026, Details `docs/sommerpause.md`):**
- Entscheidungen Matthias: Gespräche mit Geschichte (Antwort → Meldung mit Effekt), selbst entscheiden oder Co-Trainer; Exit-Gespräche wirken auf die Sommerentwicklung und die Moral zum Saisonstart; Transfermarkt als Phase entfällt, Deadline Day vorerst nicht; 4–6 Testspiele.
- Reiter Spieltag in der Sommerpause: Kopfleiste mit „Weiter“ und offenen Aufgaben, Sommerkalender (Phasen als Kacheln mit Testspielen), Aufgabenliste je Phase mit Co-Trainer-Knopf.
- Kaderplanung: Exit-Gespräche mit jedem bleibenden Spieler (8 Themen, je 3–4 Antworten). Vorbereitung: Testspiele planen (Datum, Gegner, Heim/Auswärts), live oder sofort, ohne Statistik.
- Langzeit-Balance unverändert (`pnpm sim seasons 4`).

**Sommer 2 – Show (28.11.2026, Details `docs/sommerpause.md`):**
- Saisonende als Saisonfinale: Ligaehrungen und All-Star-Team (archiviert), Fanwahl, Entdeckung und Spiel der Saison, Jahrbuch mit Tabellenkurve, Abschiede mit Ehrenrunde, Trikotversteigerung (Kasse oder guter Zweck).
- Saisonbilanz mit Vorstandssitzung: Pakete Gehaltsrahmen gegen Ziel (Angriff mit Gesellschafterzuschuss), einmal nachverhandeln, Ultimatum unter 35 % Vertrauen → bei Verfehlen Entlassung (Neues Spiel oder letzte Chance), Urlaub abschalten/Sommerpläne.
- Trainingsauftakt als Medientag: Pressekonferenz (öffentliches Ziel wird nächste Saison abgerechnet), Trikotvorstellung mit Hauptsponsor, Dauerkarten (Rabatt, Kampagne, Erlös vorab, Grundauslastung), Trainingslager buchen (4 Camps, 1–2 Wochen). Im Trainingslager zwei Ereignisse mit Antwortkarten.
- Alles mit Standardentscheidung durch Co-Trainer, Vorstand oder Pressestelle beim Weiterklicken.

**Sommer 3 – Feinschliff (28.11.2026, Details `docs/sommerpause.md`):**
- Kaderplanung: Sommerpläne je Gruppe oder Spieler (Schwerpunkt verteilt das Sommerwachstum um, Regeneration bremst den Abbau), Co-Trainer-Vorschlag; Positionsumschulung (Seitenwechsel ≈ 3, Flügel ↔ Center ≈ 7, Sturm ↔ Abwehr ≈ 11 Monate) auch im Spielerprofil.
- Sommertraining: Talenteabend mit Scouting-Bericht je Talent (Stärken, Baustellen, Bedarf, Zitat, Empfehlung) und „Co-Trainer entscheidet“.
- Trainingsauftakt: Combine mit Sprint, Bankdrücken, Pendellauf, Schusshärte/Reaktionszeit, Bestwerte und Vorjahresvergleich.
- Vorbereitung: Saisonvorschau als Sonderheft des fiktiven Magazins „Eiszeit“ (Power-Ranking, Favoriten, Geheimtipp, Abstiegskandidaten, Kadercheck mit Note). „Eishockey News“ geht wegen der Regel „keine realen Marken“ nicht.
- Wirkt nur auf den Verein des Managers; KI-Entwicklung und Langzeit-Balance unverändert.

**Saisonwechsel (bisher):** Verträge, Klauseln, Karriereende, neue freie Spieler, KI-Kaderauffüllung, Nachwuchs für den menschlichen Verein, neue Aufstellungen, Chemie-Saat, Moral pendelt sich ein. Alterung/Entwicklung siehe Meilenstein 7.

**Grafik Schritt 1 – TV-Look (28.11.2026, Entscheidung Matthias: Sendungslook nach Vorbild TV-Einblendungen):**
- Spielname „Pro Hockey Manager“, Logo von Matthias (`apps/web/src/assets/logo.webp` für die Kopfzeile, `logo-large.webp` für den Startbildschirm). Entwurf im Claude-Design-Canvas „Eishockey-Manager – Kopf- und Fußzeile“.
- Kopfzeile `components/Header.tsx`: Ergebnisleiste (Logo, letzter Spieltag bzw. Vorschau, eigenes Spiel hervorgehoben, „Tabelle ›“), schräger Vereinsblock in Vereinsfarbe mit Wappen, Kennzahlen (Tabelle, Kontostand, Vorstand, nächstes Spiel, Datum; unter 1180 px nur die wichtigsten, unter 880 px als Zeile darunter), „Weiter ▸“ führt zum Spieltag.
- Fußleiste: aktiver Reiter als schräger Balken in Vereinsfarbe, Linie in Vereinsfarbe, neue Symbole.
- Grundstil in `base.css`/`views.css`: Akzent `--ice` = Logo-Türkis #3ee6f2, Schrift „Barlow Condensed“ (`--cond`) und Inter, beide im Paket über `@fontsource` (offline verfügbar, keine Google-Fonts-Verbindung) für Überschriften, Zahlen, Knöpfe, Reiter, Tabellenköpfe; Kartenüberschriften mit schrägem Balken; Kennzahlen mit Kante in Vereinsfarbe; Hauptknöpfe schräg.
- Nächste Grafik-Schritte: wichtigste Seiten einzeln (Vereinsübersicht, Spieltag-Cockpit, Live-Spiel, Tabelle, Spielerprofil), danach Bilder (Texturen, Stadionbild, Wappen-Upload).

**Grafik Schritt 2 – Seiten mit Porträts (29.11.2026, Entwürfe im Design-Canvas, Seite „Paket 2“):**
- **Porträts** (Datenbank von Matthias): 100 Gesichter × 5 Altersstufen (16–20, 21–25, 26–30, 31–35, 36+), 256 × 320 WebP in `apps/web/public/portraits/` (Produktionsübersicht dort als README). Zuordnung in `apps/web/src/portraits.ts`: Gesichter einmal von Hand in Herkunftsgruppen sortiert (`FACES`: nord, eur, asia, black, mixed), Nationalität → gewichtete Gruppe (`BY_NATION`), Gesicht fest über `hash01(Spieler-ID)`; Altersstufe aus dem Alter am Spieldatum. Neue Gesichter (ab face_101) in `FACES` eintragen – mischt die Zuordnung der Gruppe neu.
- **Kurvenbild** `assets/arena.webp` (Fankurve von Matthias, Graustufen), Klasse `.arena` multipliziert es mit der Vereinsfarbe (`background-color`, nie `background:` setzen – das löscht das Bild). Genutzt in Kopfzeile, Vereinsblock, Paarung, Spielerprofil, Spielerkarten.
- **Spielerprofil** (`PlayerSheet`, Fenster jetzt breit): Kopf als Spielervorstellung (Porträt auf Kurve in Vereinsfarbe, Positionsschild, Nachname groß, Gesamt im schrägen Kasten), Zustand als Kacheln mit Balken, Attribute zweispaltig mit schrägen Balken.
- **Vereinsübersicht**: Vereinsblock mit Stimmungsbarometer (Vorstand, Fans, Sponsoren), drei Themenblöcke (Sportlich mit Form, Wirtschaft mit Gehaltsanteil, Kader mit Ausländerplätzen), Schlüsselspieler als Karten mit Porträt, nächstes Spiel, letzte Spiele, Vereinsleben.
- **Spieltag-Cockpit**: Wochenleiste dunkel mit Pfeil-Schritten, Spieltage im Wochenstreifen in Vereinsfarbe, Paarung im TV-Stil (beide Vereine als Farbblöcke, Stärkebalken in Vereinsfarben, Form beider Teams), Kabine mit Balken, Tabelle mit Hervorhebung in Vereinsfarbe. Wochenleiste klebt unter der Kopfzeile (`top: 132px`), am Handy nicht.
- **Übrige Menüs (29.11.2026):** Porträts in Listen über `components/Avatar.tsx` (Kader, Reihen-Slots, Tribüne, Staff mit Porträt der Altersstufe); Positionsschilder schräg, am Handy über dem Porträt. Gewählte Optionen in `.segmented` (Taktik, Filter, Tempo) als schräger Türkis-Balken. Ligatabelle mit Rang/Punkten in Sportschrift, eigener Verein in Vereinsfarbe. Live-Spiel: Anzeigetafel wie eine TV-Bauchbinde (Vereine als Farbblöcke mit Kurvenbild, Spielstand in weißen Kästen, Uhr in Türkis), Ticker mit Schildern (TOR, STRAFE, PARADE, PENALTY, COACH) statt Emojis.
- Offen für später: Markt- und Scoutinglisten mit Porträts, Staff-Markt, Sommerpause-Seiten, Datenwerkstatt.

**Grafik Schritt 3 – Stimmungsbilder (29.11.2026, Liste und ChatGPT-Prompt im Claude-Projekt unter `bilder-liste.md`):**
- 120 Bilder von Matthias (mit ChatGPT erzeugt, 12 Pakete) in `apps/web/public/images/` (ui, events, match, media, stadium, summer, crests, sponsors, jerseys); Übersicht und Verwendung in der README dort, Format/Typ/Prompt je Bild in `docs/bilder-manifest.csv`.
- Zuordnung in `apps/web/src/images.ts` (Liste `FILES`, `*` = Graustufen, wird mit der Vereinsfarbe eingefärbt; Helfer `eventImage`, `actionImage`, `logImage`, `campImage`, `phaseImage`, `arenaImage`). Anzeige über `components/Scene.tsx`: `Scene` (fehlt ein Bild, erscheint ein Platzhalter mit Schraffur in Vereinsfarbe) und `PageBanner` (Kopfbild mit Titel). CSS-Klassen `card-scene` (Bild oben in einer Karte), `thumb`, `pkg-img`, `empty-state`.
- Eingebaut: Kopfbilder in allen Reitern (Kader je Unterreiter, Spieltag mit Derby-Woche und Nachsaison, Stadion nach Hallengröße), Keyvisual auf dem Startbildschirm; Events (Bild im offenen Zufallsereignis, Vorschaubilder in Terminauswahl und Vereinsleben); Stadion (Platzbereiche, Catering/Fanshop, Aktion beim nächsten Heimspiel, Vorschaubild je Aktion); Live-Spiel mit wechselndem Stimmungsbild (Vorbericht bzw. Playoffs, Tor in der Farbe des treffenden Vereins, Verlängerung, Penaltyschießen, Sieg/Niederlage); Sommerpause (Bild je Phase, Trainingslager nach gebuchtem Camp, Meister/Abstieg, Ehrungen, Jahrbuch, Abschiede, Versteigerung, Ultimatum, Urlaub, Exit-Gespräche, Sommerpläne, Talenteabend, Combine, Pressekonferenz, Trikot, Dauerkarten, Camp-Auswahl, Testspiele, Magazin-Cover); Entlassung; leere Zustände (Lazarett, Markt ohne Treffer, Nachrichten).
- Platzhalter für 7 Spieltagsaktionen ohne Bild: Fan-Tag, Studententag, Retro-Spiel, Benefizspiel, Legenden-Ehrung, Lichtshow, Freikarten.
- Noch nicht verwendet: `ui/tab-stadion`, `match/three-stars` (kommt mit den Three Stars), `media/zeitung-hintergrund`, `media/interview-zone`, `stadium/baustelle` (12b), drei Termin-Bilder ohne passenden Termin, Wappen, Sponsorenlogos, Trikots.
- Kein Einfluss auf die Spiellogik; Typecheck, 82 Tests und Build grün, Sichtprüfung per Bildschirmfotos (Desktop und Handy).

**Aufräumrunde 2 (29.11.2026):**
- **Positions-Malus:** Seitenwechsel −3 %, Center → Flügel −4 %, Flügel → Center −8 %, Sturm ↔ Abwehr −15 % (`POS_FIT_*` in `constants.ts`, `positionFit`/`slotRating` in `ratings.ts`); Umschulung baut den Abzug anteilig ab; automatische Aufstellung und `teamStrength` rechnen mit; Reihen-Ansicht zeigt den Abzug. Fällt der Starttorhüter aus und gibt es keinen dritten, rückt der Ersatz ins Tor.
- **Programmstruktur:** gemeinsame Hilfen (Positionen, Manager-Verein, Nachrichten, Formate), Datenmodell in 13 Dateien, `market/`, `sponsors/`, `stadium/` als Ordner, Spielstand-Aktionen gruppiert, Ansichten nach Reitern, CSS in Bereichsdateien, Tests in 12 Dateien. Fingerabdruck auch mit Manager-Verein.
- **Kalibrierung:** Taktiken im Gleichgewicht (48–52 % Siegquote je Spielweise), Torhüter raus 2,5 Min. vor Schluss, Details `docs/kalibrierung.md`.
- **Falkenstein** (Entscheidung Matthias): Etat und Startkader bleiben, ein Lauf darf sich auszahlen; behoben war vor allem die überlegene KI-Taktik; unrealistische Rollenversprechen wirken in Verhandlungen negativ (`market/valuation.ts`). Langzeit: 6 von 8 Titeln statt 7 von 8.
- **Filter in Markt und Scouting** (`components/PlayerFilters.tsx`): Positionsgruppe, Inländer/Import, Positionen, Altersgruppen oder Spanne, Nationalitäten, Stärke, Talent, Vertrag, nur Gesunde, Schusshand, Gehalt, Kenntnisstand, Fähigkeiten; Auswahl je Ansicht gemerkt.
- **Lücken** (Details `docs/events.md`, `docs/sommerpause.md`): Eiszeit-Versprechen wird zum Rollen-Versprechen im Vertrag; „Ein Spiel auf die Tribüne“ sperrt wirklich (`Player.suspended`, Zeichen „S“); KI-Vereine haben Termine, Zufallsereignisse und Spieltagsaktionen (Ausgleich `EVT.FANS_REVERT` 0,05); Staff-Vertragsgespräche und Kapitänswahl in der Kaderplanung; Sponsorenzeile in den Phasenberichten. Freie Stellen der eigenen medizinischen Abteilung werden nicht mehr automatisch besetzt.

**Bugfix „Entscheidung offen“ (29.11.2026):** Der Kopfknopf im Spieltag nennt die offene Entscheidung („Entscheidung: Pyrotechnik im Fanblock ↓“), scrollt zur Karte und lässt sie kurz aufleuchten; daneben „Co-Trainer entscheidet“ als Weg ohne eigene Wahl. Antworten in der Karte sind als Knöpfe erkennbar („Wählen ›“). Ein veraltetes Ereignis (z. B. betroffener Spieler nicht mehr im Verein) blockiert die Woche nicht mehr – Sperre nur noch, wenn `pendingCtx` gültig ist.

**Grafik Schritt 4 – Ecken im TV-Look (29.11.2026, Details `grafik-todo-ecken.md`):** Flächen, Fenster, Knöpfe eckig (`--radius: 0`), Eingabefelder `--radius-sm` (2 px); Schilder/Chips als Parallelogramm; rund nur Wappen, Porträts, Punkte; abgeschnittene Ecke (`--cut-corner`) für Vereinsblock, Paarung, Profilkopf; sichtbarer Tastatur-Fokus.

**Grafik Schritt 5 – Bilder Teil 2 (29.11.2026, Prompt `bilder-paket-2.md`):** alle 10 Spieltagsaktionen mit Bild; Sponsoren mit Logo – Konzerne als fertiges Logo, alle übrigen als Bildmarke je Branche/Namensbaustein mit dem Namen in Sportschrift (`sponsorLogo` in `images.ts`, `components/SponsorLogo.tsx`); Verein › Sponsoren mit „Eure Partner im Blick“ (Trikot in Vereinsfarbe mit Hauptsponsor, Bande, Eis); Trikot-Vorschau bei der Trikotvorstellung.

**Kommentar-Katalog (29.11.2026, AP 1):**
- Neuer Bereich `packages/core/src/commentary/`: `catalog.ts` (rund 400 Sätze als Daten, je Schlüssel viele Varianten mit Bedingungen `if`/`not`, Gewicht `w`, `once`), `say.ts` (`Commentator`: Auswahl nach Gewicht, Wiederholungssperre der letzten 5 Sätze je Schlüssel, eigener Zufall mit Startwert), `context.ts` (`commentaryContext(world, fixture)` bzw. `friendlyContext` für Testspiele: Tabellenplatz, Serie, Derby, Nachsaison/Playdowns, Saisontore/-punkte, Kapitän, Eigengewächs, Alter, Halle, Spitzname), `narrator.ts` (`Narrator`: liest das Ergebnis einmal durch, setzt Kennzeichen und erzeugt den Ticker).
- **Ticker im Live-Spiel** kommt jetzt vom Erzähler statt aus der Engine (Coaching-Zeilen bleiben): Vorbericht-Satz (Derby, Spitzenspiel, Erster gegen Zweiter, Kellerduell, Favorit, Serien von Siegen/Niederlagen, Playoff-Serie mit Stand, Entscheidungsspiel, Matchpuck, Playdowns, Testspiel), Drittelbeginn und -ende (Stand, Schüsse, Druck gegen den Spielstand), Tore (Führung, Ausgleich, Aufholjagd, Anschluss, Vorentscheidung, Überzahl/Unterzahl, leeres Tor, sechster Feldspieler, Siegtor in der Verlängerung, Blitzstart, mit der Sirene, Antwort/Doppelschlag) plus Einordnung (Hattrick, Doppelpack, erstes Saisontor, 10./15./20. Saisontor, Torjäger, Kapitän, Eigengewächs, Rookie, Veteran, drei Tore in Serie) und Vorlagen, Paraden und vergebene Großchancen (Paradenserie, weiße Weste, späte Spielphase), Druckphasen, Strafen (Wiederholungstäter, fünf gegen drei, Strafe im eigenen Powerplay, Kapitän, Vergehen im Genitiv), überstandene Unterzahl, Checks (selten, im Derby öfter), ruhige Phasen, Schlussphase bei engem Spiel, Penaltyschießen Versuch für Versuch (im Ticker nacheinander), Schlusswort (Endstand aus Sicht des Siegers mit n.V./n.P.; knapp, deutlich, Shutout, Aufholjagd, Überraschung, Derby, Serie entschieden/ausgeglichen).
- **Szenen** (`apps/web/src/scenes.ts`) holen ihre Takte aus dem Katalog (`sc.*`); alle Szenen werden einmal gebaut, „Schnell“ filtert auf Tore – gleiches Spiel = gleicher Kommentar, auch beim Tempowechsel. Neue Box-Texte bei Strafe im eigenen Powerplay (vier gegen vier).
- Engine unverändert (`pnpm fingerprint` gleich). Hörprobe: `npx tsx scripts/commentary-check.ts [Spiele] [Startwert]` druckt Ticker und die häufigsten Satzmuster („zu oft gelesen“). Tests in `tests/commentary.test.ts` (deterministisch, jedes Tor kommentiert, keine offenen Platzhalter, genug Varianten).
- Neue Sätze: einfach in `catalog.ts` ergänzen; Fakten nur über Platzhalter. Liste der Kennzeichen und Platzhalter steht oben in der Datei.

**Soundkulisse – Basis (29.11.2026, AP 1, Sounds von Matthias):**
- Dateien in `apps/web/public/sounds/` (ui, match, music; Übersicht in der README dort), beim Einbau auf einheitliche Lautheit gebracht. Gesamt ca. 3,4 MB, davon 2,8 MB Musik.
- `apps/web/src/sound.ts`: zentrale Zuordnung (`SFX`, `AMBIENCE`, `MUSIC`, Pegel `LEVEL`) und `sound`-Objekt über Web Audio. Drei Kanäle Musik, Spiel, Klick mit Schalter und Lautstärke; Ton startet nach dem ersten Klick (`installSoundUnlock` in `main.tsx`).
- **Hintergrundmusik** (Wunsch Matthias): läuft leise, solange das Spiel offen ist; Playlist reihum (weitere Songs nur in `MUSIC` eintragen); im Live-Spiel auf 30 % abgesenkt (`MUSIC_LIVE`).
- **Live-Spiel:** Hallenrauschen als Schleife, Lautstärke folgt dem Druckmeter, bei Pause leise; Heimtor = Torhorn + Jubel, Gästetor = leiser Jubel des Gästeblocks – genau im Moment des Tores in der Szene (auch beim Überspringen); Pfiff bei Strafen (Szene bzw. Ticker), Sirene am Drittelende mit kurzer Drittelpause (Uhr steht bei „Ende“, Normal 3,5 s, Langsam 4,5 s, Schnell 1,5 s – `BREAK_MS` in `LiveMatch.tsx`, Wunsch Matthias); bei „Zum Ergebnis“ still. Knopf „Ton aus/an“ in der Steuerung.
- **Klick** beim Wechsel der Reiter in der Leiste unten.
- **Einstellungen:** Karte „Ton“ im Hauptmenü › Einstellungen (Schalter und Regler je Kanal), gespeichert über `store/persistence.ts` (`loadSoundSettings`/`saveSoundSettings`).
- Offen (Paket 2): Raunen bei Gegentor, Pfiffe/Buhrufe, Fangesänge, Schuss/Pfosten, Check an die Bande, Orgel-Einwürfe, weitere Songs.

**Hauptmenü (29.11.2026, V1.0 Schritt 3, Wunsch Matthias):**
- Erscheint bei jedem Start (Aufruf der Adresse) und im Spiel über das Logo oben links oder den Knopf „Menü“ ganz links in der Reiterleiste. Hintergrund „Im Tunnel zum Eis“ von Matthias (`assets/menu-bg.webp`), Logo groß, Menü links im dunklen Bildteil; am Handy unten über dem Bild.
- Punkte: **Spiel fortsetzen** (nur mit laufendem Spiel; Wappen, Verein, Saison, Wettbewerbsstand bzw. Sommerpause-Phase, Tabellenplatz), **Neues Spiel** (mit Rückfrage, wenn ein Spiel läuft → Vereinswahl), **Spiel laden** (heute Sicherung aus Datei laden/als Datei sichern; Platzhalter für spätere Speicherplätze), **Mehrspieler** (Platzhalter mit Kennzeichen „bald“), **Editor** (Datenwerkstatt; vor Spielbeginn alles, im laufenden Spiel Namen/Farben), **Einstellungen** (Ton: Musik abschaltbar, Spielgeräusche, Klick).
- Code: `views/menu/MainMenu.tsx`, Styles `styles/views/10-menu.css`; `App.tsx` mit Bildschirmen `menu | game | editor`. Vereinswahl hat „‹ Hauptmenü“. Die Karte „Spielstand“ unter Verein und der Reiter-Zugang zur Datenwerkstatt sind entfallen (alles im Menü); `SaveCard.tsx` gelöscht.

**Paket „Kleinkram“ (29.11.2026, Entscheidungen Matthias):**
1. Unterreiter (`.tabs`) ohne sichtbaren Scrollbalken (Windows zeigte Pfeile), wischbar bleibt es.
2. Reiter „Spieltag“ heißt **„Woche“** (Leiste, Kopfbild, Tooltips, „Zur Woche ▸“).
3. Kopfzeile am PC: **Letztes Spiel** mit Ergebnis aus eigener Sicht (grün/rot, n.V./n.P.) und **Trend** der letzten 5 (`FormStrip`); unter 1180 px ausgeblendet.
4. Wochencockpit: Hinweis „Sponsoren: N Pflichttermine offen“ unter dem Titel.
5. **Sponsor wählen** für Werbedreh (Termin) und Business-Spieltag (Spieltagsaktion in Woche und Stadion): `SponsorPick`, Vorschlag vorausgewählt (`openTerminDeals` in `sponsors/season.ts`); `creditSponsorTermin(world, clubId, dealId?)`; neue Felder `events.plan[].sponsor` und `stadium.actionSponsors` (mit Standardwert, ohne neue Schema-Version).
6. **Vorplanen:** Läuft die Woche, zeigt das Cockpit „Vorplanen: Woche ab …“ mit Training (Plan bzw. Co-Trainer) und Terminen für die kommende Woche; greift beim nächsten „Woche starten“.
7. **Liga › Teams › Zuschauer:** Heimspiele, Heim gesamt/Schnitt, Auslastung, Auswärtsspiele, Auswärts gesamt/Schnitt (aus den Heimspiel-Berichten der Gastgeber), sortierbar, Hauptrunde/Nachsaison; `attendanceStats` in `stadium/stats.ts`, im Saisonarchiv als `attendance` (ab dem nächsten Saisonwechsel).
8. Vorlage der Datenwerkstatt über `store/persistence.ts` (`hasStoredTemplate`, `storeTemplate`, `readTemplate`) – kein direkter `localStorage`-Zugriff mehr im Store.
9. **Zuschauer erst am Spieltag:** `homeGameForecast` vorab ohne Tagesschwankung = Erwartung; mit `{ gameDay: true }` (Spiel, Heimvorteil, Abrechnung) kommt die Tagesform des Publikums ±5 % dazu (`ST.DAY_SWING`, ersetzt die frühere feste ±4 %). Anzeige vorab nur als Spanne (Erwartung ±5 %, auf 100 gerundet) und **Vorverkauf** (`attendanceOutlook`: Dauerkarten plus Einzelkarten, 4 Wochen vorher 20 %, am Spieltag 85 %); Stimmung und Heimvorteil erst nach dem Spiel. Ergebnisse ändern sich (Fingerabdruck neu). Prüfung: `econ-check` Auslastung 79,6–80,8 %, Heimvorteil Ø 0,041; `pnpm sim calibrate 10` unverändert.

### Sommerpause – Ausbaustand der Phasen

Festgehalten am 27.11.2026 (Matthias): Die Phasen, die bisher nur Platzhalter sind, werden in der Planung als eigene Aufgabe sauber ausprogrammiert.

| Phase | Was heute passiert | Stand |
|---|---|---|
| Saisonende | Meister, Abstieg, Prämien, Abschluss der Monate | fertig |
| Saisonbilanz | Bewertung durch den Vorstand mit Vertrauen, Urlaub (Fitness, Form, Moral, Eingespieltheit) | fertig |
| Kaderplanung (früher Vertragsgespräche) | Saison-Exit-Gespräche mit Wirkung auf Sommer und Startmoral, Sommerpläne und Umschulungen, Markt läuft weiter, Bericht | fertig (Sommer 1/3) |
| Sommertraining | Entwicklungsschritt nach Sommerplänen, Tag der Leistungstests, Talenteabend | fertig (Sommer 3) |
| Saisonwechsel & Trainingsauftakt | Verträge, Karriereende, Kaderauffüllung, neues Ziel, Combine, Medientag | fertig |
| Trainingslager | Camp-Wahl (Ort, Dauer, Kosten, Risiko) und Ereignisse für den Manager, dazu Wochenplan ×1,5 und pauschaler Zuwachs | fertig (Sommer 2) |
| Vorbereitungsspiele | 4–6 echte Testspiele (ab Trainingsauftakt planbar), Saisonvorschau im Magazin „Eiszeit“, dazu pauschaler Zuwachs | fertig (Sommer 1/3) |

