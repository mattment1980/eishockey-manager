# T-14 Schicht 7 – Abdeckungsliste „Mehrjahres-Welt“ (Fassung 2, 2.1.2027, nach der Gegenprüfung von Paket A2)

Frage der Schicht: **Läuft die Welt über viele Jahre weg, und wenn ja, wo?** Ziele und Schwellen: `schicht7/zielgroessen.md` (Matthias 1.1.2027). Ohne DEL-Werte (Matthias 1.1.2027). Noch nichts gerechnet.

**Lesart**
- **Heute:** Lauf `o151-l3` (8 Welten × 12 Saisons), Liga 1 / 2 / 3; „–“ = bisher nicht gemessen.
- **Ziel:** **E** = entschieden · **S** = beobachten, Zahl ist die Schwelle zum Eingreifen · **V** = Vorschlag von Claude, noch nicht bestätigt · **o. Z.** = ohne Ziel.
- **Messung:** **B** = steht im Bericht · **N** = neu gebaut (Zweig `t14-schicht7`) · **T** = Einzeltabelle unter `details/` · **R** = aus den Rohdaten (`--detail`) · **L** = eigener Labortest · **fehlt** = keine Messung.

## A Mechanismen

### A-I Stärke und Spielerbestand

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A1 | Stärke-Drift der Welt (O-31, O-66) | alle in A-I und A-II | letzte minus erste Saison | E ±0,3 | +0,38 | B |
| A2 | Stärke-Drift je Liga | wie A1 | letzte minus erste Saison | E ±0,3 | −0,03 / +0,31 / +0,21 | B |
| A3 | Plateau oder Dauertrend | wie A1 | Änderung der letzten fünf Saisons, Welt und Ligen | E ±0,1 | – | N |
| A4 | Stars (O-132) | `STRONG_IMPORTS`, `DEV.JUMP_*` | Spieler ab 13, letzte Saison ÷ Saison 3 | E 0,85–1,15 | 1,22 | B |
| A5 | gute Spieler | wie A1 | Spieler 11–12, ebenso | E 0,85–1,15 | 0,90 | B |
| A6 | Mittelbau (O-99) | A-II, `LEAGUE_TOP.SHARE` (Liga 2 und 3; `LEVEL_CAP` nur noch Regionalliga) | Spieler 9–10, ebenso | o. Z. (mögliche Ursache) | 1,26 | B |
| A7 | Nachschub und Schwund (O-106) | `TALENT_EXIT`, `POOL_BUFFER`, `FRESH_*`, `RETIRE_AGE` | Zu- und Abgänge der Welt nach Art, je Saison | o. Z. | – | T |
| A8 | Altern | `DEV.DECLINE_*`, `GROWTH_AGE` | Durchschnittsalter; Bestand nach Altersgruppe | E 26,5–28,5; Gruppen o. Z. | 27,6 / 27,2 / 27,2 | B |
| A9 | lange vereinslos (I-73) | `DEV.PLAY_FREE`, `PLAY_NONE` | Rückkehrer ab Stärke 9 nach einer ganzen Saison, je Saison | E höchstens 25 | 18,8 | B |
| A10 | Spitzentalente gehen für immer (O-136) | `MARKET`-Ausstiegsklausel | Abgänge „Ausstiegsklausel“ | o. Z. | – | T; Zahl der Sterne fehlt |
| A11 | Tempo der Ligen (O-85, O-94) | `DEV.*`, Kaderauswahl | Schnelligkeit der Aufgestellten je Saison | V ±0,5 über den Lauf | – | T (`schicht3`, A9) |

### A-II Nachwuchs und Talente

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A12 | Potenzial der KI-Akademien | `ACADEMY.POT_*`, `EXCEPT_*`, `TALENT_BASE`, `AI_TALENT`, `AI_DEV`, `AI_SD`; Übernahme in `youth.ts` (feste Zahl 110 in der Logik) | Stärke und Potenzial der übernommenen Jahrgänge gegen die Startwelt | o. Z. | rund 10,5 gegen 9,4 (4 Endwelten) | R |
| A13 | Wachstum | `DEV.YEAR_RATE`, `SEASON_SHARE`, `GRADE_*`, `TALENT_*`, `LEVEL_BOOST`, Raumausbau | Teil von A1; Einzelwirkung nur im Vergleichstest | o. Z. | – | L |
| A14 | Entwicklungsgrenze (O-154) | `LEAGUE_TOP.SHARE`, `CAP_STALL`, `CAP_WISH`, `FIT_L2`, `CLIMB.*`; neue Ziele in A46 bis A48 | Talente Liga 3 mit auslaufendem Vertrag: steigen auf | E ab 60 % | 37 % (eine Welt) | N |
| A15 | wie A14 | `SLOT_PLAN.TIER`, Gebotszeitpunkt | … gehen zu einem anderen Drittligisten | E höchstens 15 % | 41 % (eine Welt) | N |
| A16 | Talente mit laufendem Vertrag | `availability`, `YOUTH.YEARS` | Anteil, der wegen des Vertrags bleibt | o. Z. | 50 % (eine Welt) | R |
| A17 | Eigengewächse (O-150) | `KEEP_*`, `YOUNG.*` | unter den 18 Feldspielern | E 1–3; S Liga 3 unter 1 | 1,51 / 1,90 / 1,06 | B |
| A18 | U23-Pflicht | `YOUNG.SLOTS`, `FILL_*` | Plätze leer oder mit Platzhalter | E höchstens 2 % | 0,1 / 0,3 | B |
| A44 | gute junge Deutsche | A12–A15, `YOUNG.*` | Deutsche bis 23 ab Stärke 10, letzte Saison ÷ Saison 3 | o. Z.; soll keinen Trend haben | – | N |
| A19 | Drei Reihen statt vier (O-33) | `YOUNG.LINE_COST` | Platzhalter in der vierten Reihe; Siege mit drei Reihen | o. Z. | 46,8 / 48,0 / 48,4 % | B; Siege L |
| A20 | Lohnt die Akademie? (I-44) | `ACADEMY.*_COST`, `FEE_TABLE`, `YOUTH_FUND` | Ertrag zu Kosten; „nur Gehälter“ im Strategietest | S: „nur Gehälter“ gewinnt | 0,68 / 0,50 / 0,16 | B; L |
| A21 | Förderspieler (A-46) | `COOP_*`, Abgabegrenze folgt `LEAGUE_TOP` | Kooperationen und Rückrufe je Saison, Liga 2; Statistik des Partners fehlt weiter in der Saisonnote | V o. Z. | Kooperationen 1,7 → 0,6 durch Paket A (Stand ohne 3.5) | B; Note fehlt |

### A-IIa Paket A und A2 (neu, 2.1.2027)

Ziele und Stopp-Grenzen: `schicht7/konzept-paket-a2.md` Abschnitt 6. „Heute“ = S7-L1, Stand Paket A. **baut A2** = Messung entsteht mit dem Paket.

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A46 | Talente Liga 3 zu 2 (mit genug Potenzial, bis 24) | `CLIMB.*`, Aufstiegsoption | Q1 seitwärts; Q2 steigt auf | E höchstens 15 %; ab 55 % | 35; 56 % | baut A2 |
| A47 | Festhängen | wie A46 | Q11 nach vier Jahren nie höher; „nicht mehr im Spiel“ getrennt | E höchstens 25 % | 35 % | baut A2 |
| A48 | Talente Liga 2 zu 1 | wie A46 | wie A46 und A47 | o. Z. (E) | 26; 70; 14 % | baut A2 |
| A49 | Wechselwunsch ab 25 | Bedingung „kann oben mithalten“ | Spieler ab 25 über der Grenze mit Wechselwunsch; ihr nächster Vertrag | o. Z. | – | baut A2 |
| A50 | Abstand der Ligen | `LEAGUE_TOP`, Kurve, `FILLER_UNDER` | Liga 1 zu 2 und Liga 2 zu 3, letzte minus erste Saison | E −0,15 bis +0,2 | −0,10; −0,08 | B |
| A51 | Ausländer und ihr Nachschub | Kurve (Anteile, Abstände, Plätze), Altersgrenze 35 | neue je Sommer und Liga; Q8 finden einen Verein; Ausländer je Verein und Liga | E ab 70 %; Rest o. Z. | –; 8,9 / 4,1 / 2,3 | baut A2 |
| A52 | Aufsteiger in Liga 1 | Kurve, `PROMOTION.PHASE` | Q3 Ausländer; Q4 Rückstand; Q4b abgehängt; Stärke im Jahr davor | E 7 bis 9; höchstens 1,0; höchstens 50 %; o. Z. | 5,0; 1,16; 66 %; 10,4 | baut A2 |
| A53 | Superstars | Anzahl, Stärke, Aufschlag | Q7 mindestens zwei Bieter; Q7b finden einen Verein; Verteilung auf Vereine | E ab 50 %; ab 67 %; o. Z. | – | baut A2 |
| A54 | Lückenfüller | `FILLER_UNDER` | unterstes Zehntel je Liga, Änderung im Lauf | E ±0,3 (Stopp −0,5) | +0,1 / +0,5 / +0,4 | B |
| A55 | Einsätze Deutscher | wie A51 | Q9 bis 23; 24 bis 28 | E höchstens 10 % weniger | – | baut A2 |
| A56 | Entwicklungsgrenze selbst | `LEAGUE_TOP.SHARE` | `niveau.top` je Liga und Saison | o. Z. | rund 10,4 / 8,9 (Liga 2 / 3) | baut A2 |

### A-III Preise und Geld

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A22 | Preise der Breite (O-99) | `BASE_PRICE.*`, Bestand, `ASK_DROP`, `EARLY_EXIT_*` | Preisdrift Stärke 9 / 10 je Jahr | E −0,5 bis +2 % | −1,1 / −1,0 | B |
| A23 | Preise der Spitze | wie A22 | Preisdrift 11–13; Torhüter; Ausländer | E −0,5 bis +2 %; Rest o. Z. | +0,6; −1,1; +0,8 | B |
| A24 | Konto der Reichen (O-152) | Obergrenze, `SURPLUS_SHARE`, Bietregel | vier Reichste, Median; Änderung in fünf Saisons | S über 25 % und sicher steigend | 24,3 / 15,3 / 14,8; +0,6 | B |
| A25 | ungenutztes Budget | Platzplan, Bietregel | vier Reichste am 1. September | S über 12 % | 10,7 / 5,4 / 6,1 | B |
| A26 | **Verteilung: ein Verein, zwei, alle?** | wie A24 | Vereine über 20 % und 35 % je Saison; höchste Zahl über 35 % | o. Z.; V S Liga 1 mehr als 2 | – | N |
| A27 | wie A26 | wie A24 | Anteil des reichsten Vereins am Geld der Liga | o. Z., Schwelle nach dem ersten Lauf | – | N |
| A28 | wie A26 | wie A24 | Saisons in Folge über 50 % beim selben Verein | V S Liga 1 mehr als 5 | 5 (Stuttgart, Welt 2030) | N |
| A29 | Schere der Liga 1 (O-155) | Medien, Sponsoren, `PLAYOFF_*` | Etat / Einnahmen / Gehälter reich zu arm; letzte drei Saisons gegen die drei davor | S steigt im langen Lauf weiter | 3,45 / 2,53 / 4,25; – | B; N |
| A30 | Schere der Kader (O-145) | wie A29 | Abstand reich zu arm; Änderung je Jahr zuletzt | E höchstens +0,2; S Liga 2 sinkt weiter | −0,07 / −0,40 / −0,09; – | B; N |
| A31 | Mehrjahresverträge (A-157) | `oneYear`, Kaderplan | Zusagen über dem dauerhaften Geld | genau 0 | 3 Meldungen, Messfehler | N (berichtigt) |
| A32 | Kredite der Akademie (O-153) | Kreditgrenze 8 % | neue Kredite über der Grenze; höchste Rate | genau 0; o. Z. | 0; 8,2 / 10,1 / 9,5 % | B |

### A-IV Vereine, Fans, Gelände

| # | Mechanismus | Stellschrauben | Kennzahl | Ziel | Heute | Messung |
|---|---|---|---|---|---|---|
| A33 | Dynastien | `dynasty`, Markt | Dynastien zugleich; verschiedene Meister in zehn Saisons | E höchstens 0,7; 3–6 / 5–9 | 0,39 / 0,01 / 0,05; 4,8 / 8,1 | B |
| A34 | Aufsteiger (O-126) | `PROMOTION.PHASE` | hält die Klasse | E 50–80 / 65–95 % | 55,7 / 84,1 | B |
| A35 | Tabellenende (O-126) | wie A34 | Saisons mit Schlusslicht ab 0,7 Punkten | E ab 70 %; S Liga 1 unter 60 % | 68 / 84 / 82 | B |
| A36 | Absteiger (O-149) | Abstiegsrücklage | erstes Jahr in Sparstufe 2 | o. Z. | 18,2 / 30,7 % (Liga 2 / 3) | B |
| A37 | Fanbasis (O-140, O-142) | `FAN_POTENTIAL.PULL` | Zuwachs im Lauf; je Jahr zuletzt | o. Z. | +7 / +12 / +6; – | B; N |
| A38 | Auslastung | Preise, Hallen | Zuschauer ÷ Plätze | E 86–95 / 78–90 / 70–83 % | 91 / 87 / 80 | B |
| A45 | Hallenausbau der KI im Gleichschritt | `AI_VENUE.*`, `SURPLUS_SHARE` | Bauausgaben vom Umsatz; Bauaufträge je Saison | E 1–4 / 0,5–3 / 0,2–2 %; Verlauf o. Z. | 2,6 / 1,0 / 0,5 | B; Verlauf R |
| A39 | Gelände und Legenden (O-63) | `GROUNDS.*` | Bausumme, Unterhalt, Legenden je Verein | nach dem langen Lauf festlegen | Dauermeister 5,75 Mio. € | B; T |
| A40 | Vorstand (O-147) | `BOARD.*` | Jobgefahr; Trainerwechsel | E 10–27 %; 1,5–5 | 13 / 17 / 20; 1,9 / 2,8 / 2,5 | B |
| A41 | Pleiten | Sanierung | Insolvenzen und Zwangsabstiege je zehn Saisons | genau höchstens 1 | 0 und 0 | B |

### A-V Extremstrategien (O-144)

| # | Mechanismus | Kennzahl | Ziel | Messung |
|---|---|---|---|---|
| A42 | vorhanden: nur Gehälter, eisern sparen (× 0,7), Gehälter × 1,3 | Punkte gegen normales Spiel, gleiche Welt | E höchstens +10 % | L |
| A43 | fehlen: Gehälter auf Kredit, Halle weit über Bedarf, Akademie auf Maximum | wie A42 | E höchstens +10 % | fehlt (vor Schritt 5 bauen) |

## B Zahlen, die der Spieler sieht

| # | Zahl | Zeile |
|---|---|---|
| B1 | Stärke der Spieler und Kader, Durchschnitt der Liga | A1–A6 |
| B2 | Gehaltsforderungen und Marktpreise | A22, A23 |
| B3 | Alter, Talente, Sterne in Akademie und Markt | A8, A12, A17 |
| B4 | ewige Tabellen, Titel, Ruhmeshalle, Legenden, Statuen | A33, A39 |
| B5 | Konten, Etats und Umsatz anderer Vereine | A24–A29 |
| B6 | Zuschauer und Fanbasis | A37, A38 |
| B7 | Statistik von Förderspielern | A21, heute unvollständig |
| B8 | Torniveau, Topscorer, Ergebnisse über die Jahre | C |

## C Regression

Alle Größen mit Ampel aus den Schichten 2 bis 6 (`monitor.md`) laufen im selben Lauf mit und werden gegen `basen/schicht4.csv` bis `schicht6.csv` verglichen. Achtung: Diese Basen haben zwölf Saisons. Bei Summen über den Lauf (Drift, Fanbasis, Bausumme) deshalb zusätzlich den Stand nach Saison 12 lesen.

## D Einordnung der Backlog-Punkte

| Umgang | Punkte |
|---|---|
| **Bearbeiten** | O-99 (Preise, Mittelbau), O-132 (Stars), O-154 (Talente), O-144 (Extremstrategien), O-31 (Drift), A-157 (gebaut) |
| **Mitlesen**, nur an der Schwelle eingreifen | O-63, O-85, O-94, O-106, O-126, O-140, O-142, O-145, O-147, O-149, O-150, O-152, O-153, O-155, O-33, I-44 |
| **Schließen**, weil in einem anderen Punkt enthalten (Vorschlag) | O-66 → O-31 |
| **Matthias fragen** | A-46 (Saisonnote der Förderspieler ändert die Entwicklung: in Schritt 4 mitbauen?), I-73 (Spielpraxis im Ausland macht noch mehr starke Spieler: zurückstellen), O-136 (Abgänge mit fünf Sternen nur zählen) |

## E Nicht geprüft

- **Herkunft und Potenzial der Jahrgänge (A12, A16)** stehen nicht im Standardbericht, nur als Auswertung der Endwelten.
- **Einzelursachen der Drift (A13):** Der lange Lauf zeigt, ob etwas wegläuft, nicht warum. Dafür braucht es den Vergleich mit einer einzelnen Änderung.
- **A14/A15 messen am letzten Spieltag.** Wer die Grenze erst nach der Unterschrift im Winter überschritten hat, zählt mit, obwohl er beim Verhandeln noch nicht „zu gut“ war. Aufstieg mit dem eigenen Verein zählt nicht.
- **A31 vergleicht Gehälter ohne Prämien.** Die Prüfung im Spiel rechnet die erwartete Prämie ein und läuft vor dem Tausch Gehalt gegen Prämie (rund 3 % des Gehalts).
- **Spielertypen und Vielfalt** (Positionen, Charakterzüge über viele Jahre): keine Messung, kein Ziel.
- **Ein Manager-Verein:** Der Lauf enthält nur KI-Vereine. Im echten Spiel bekommt jeder KI-Verein zusätzlich einige Top-Talente zum Abwerben (`academyYear.ts`, nur wenn ein Manager mitspielt). Ob das Stars und Drift verstärkt, zeigt der Lauf **nicht**.
- **Spielzeit über 20 Saisons** hinaus.

## F Vollständigkeit

Abgeglichen gegen die Gruppen in `config/development.ts`, `youth.ts`, `young.ts`, `youthFund.ts`, `grounds.ts` und die Bestands- und Preisgruppen in `market.ts`, gegen die 26 Backlog-Punkte mit „Schicht 7“ und gegen den Abschnitt Schicht 7 im Testkonzept. Geprüft ist die Gruppe, nicht jeder einzelne Schlüssel. Ohne Zeile: die Akademie des Managers mit Abwerben und Jugendliga (`POACH`, `YOUTH_LEAGUE`); sie kommt im KI-Lauf nicht vor.
