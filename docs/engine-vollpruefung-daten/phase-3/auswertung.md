# T-12 Phase 3 – Auswertung: Spieler- und Mannschaftswerte

Spielcode `main` 32530aa; Werkzeug Branch `engine-vollpruefung` b4e1841 (`check:full --umbau`: Fingerabdruck gleich). Laptop 14.12.2026 06:48–09:01 (132 min), 335 Varianten (davon 19 Wiederholungen aus Phase 2, nicht ausgewertet), ≈ 3,3 Mio. Spiele, keine Fehler, keine Hänger. Liga 1, Spieltag 39, 4 Welten. **Messung:** In jedem Spiel wird eine Seite verändert (gerade Spiele Heim, ungerade Gast); gepaart gegen dieselben Spiele ohne Änderung. Kennzahl: Siegchance der veränderten Seite (Basis 49,7 %), Messgenauigkeit ≈ ±1 Punkt. **Anzeige-Erwartung:** Änderung der angezeigten Tagesstärke (`dayStrength`, Anzeigepunkte) × 19,3 Punkte Siegchance je Anzeigepunkt (Steigung der Basis). Rohdaten `phase3.jsonl.gz`, Anzeige-Änderungen `anzeige.json`.

## 1 Preis je Spielwert (ganze Mannschaft)

Spalte „Engine“: Punkte Siegchance je +10 % (Mittel aus der feinen Stufe ×0,9/×1,1 und der groben ×0,75/×1,25, umgerechnet auf 10 %). Spalte „Anzeige“: was die angezeigte Stärke für dieselbe Änderung verspricht. Verhältnis > 1,5: in der Anzeige **unterbewertet**, < 0,5: **überbewertet**.

| Spielwert | Engine je +10 % | Anzeige je +10 % | Verhältnis | ×0,75 | ×1,25 | ×2 | ÷2 | Rand 1 | Rand 200 | Urteil |
|---|---|---|---|---|---|---|---|---|---|---|
| `Feldspieler alle Werte` | +15,32 | +17,72 | 0,9 | – | – | – | – | – | – | Summe |
| `Torhüter alle Werte` | +4,42 | +6,01 | 0,7 | – | – | – | – | – | – | Summe |
| `skater.shotAccuracy` | +2,67 | +1,39 | 1,9 | −6,7 | +6,5 | +16,4 | −12,4 | −23,5 | +17,0 | **unterbewertet** |
| `skater.workRate` | +2,00 | +0,81 | 2,5 | −6,0 | +4,6 | +10,0 | −12,3 | −18,6 | +10,2 | **unterbewertet** |
| `skater.skating` | +1,89 | +2,12 | 0,9 | −4,7 | +4,5 | +8,2 | −8,6 | −11,8 | +9,4 | passt |
| `goalie.puckPlaying` | +1,44 | +0,00 | – | −3,4 | +3,8 | +9,7 | −5,9 | −9,6 | +11,2 | **unsichtbar** (Anzeige 0) |
| `goalie.reboundControl` | +1,28 | +0,00 | – | −3,4 | +1,6 | +3,3 | −5,5 | −13,1 | +3,5 | **unsichtbar** (Anzeige 0) |
| `skater.shotBlocking` | +0,97 | +0,61 | 1,6 | −2,2 | +2,5 | +5,3 | −3,0 | −4,9 | +5,3 | **unterbewertet** |
| `skater.hockeyIQ` | +0,81 | +1,78 | 0,5 | −2,3 | +2,1 | +5,6 | −5,2 | −8,3 | +5,9 | **überbewertet** |
| `skater.agility` | +0,73 | +0,00 | – | −2,2 | +1,7 | +4,2 | −4,2 | −7,4 | +4,3 | **unsichtbar** (Anzeige 0) |
| `skater.composure` | +0,73 | +0,48 | 1,5 | −2,4 | +1,8 | +5,4 | −4,9 | −10,9 | +5,5 | **unterbewertet** |
| `skater.stickChecking` | +0,71 | +0,67 | 1,1 | −2,7 | +2,4 | +5,1 | −4,4 | −8,2 | +5,3 | passt |
| `goalie.reflexes` | +0,57 | +1,82 | 0,3 | −1,7 | +1,5 | +3,5 | −3,5 | −5,9 | +3,6 | **überbewertet** |
| `skater.discipline` | +0,51 | +0,00 | – | −1,6 | +1,0 | +3,5 | −2,8 | −5,0 | +3,8 | **unsichtbar** (Anzeige 0) |
| `skater.puckHandling` | +0,50 | +1,57 | 0,3 | −1,2 | +1,9 | +3,3 | −1,5 | −4,0 | +3,4 | **überbewertet** |
| `skater.bodyChecking` | +0,49 | +0,43 | 1,1 | −1,5 | +1,3 | +3,0 | −2,5 | −5,0 | +3,1 | passt |
| `skater.defPositioning` | +0,42 | +1,81 | 0,2 | −0,8 | +0,3 | +1,7 | −1,3 | −1,5 | +2,0 | **überbewertet** |
| `skater.shotPower` | +0,39 | +1,16 | 0,3 | −1,8 | +1,2 | +2,8 | −3,0 | −4,7 | +2,7 | **überbewertet** |
| `skater.anticipation` | +0,38 | +1,38 | 0,3 | −1,1 | +0,7 | +1,4 | −1,2 | −1,9 | +1,6 | **überbewertet** |
| `goalie.agility` | +0,38 | +0,00 | – | −1,1 | +0,9 | +2,2 | −2,1 | −4,0 | +2,4 | **unsichtbar** (Anzeige 0) |
| `goalie.positioning` | +0,36 | +1,84 | 0,2 | −1,1 | +0,3 | +0,8 | −1,6 | −2,1 | +0,8 | **überbewertet** |
| `skater.passing` | +0,36 | +1,91 | 0,2 | −1,3 | +1,3 | +2,2 | −1,5 | −2,5 | +1,9 | **überbewertet** |
| `skater.faceoffs` | +0,35 | +0,33 | 1,1 | −0,6 | +0,3 | +1,1 | −1,6 | −3,2 | +1,7 | passt |
| `skater.strength` | +0,34 | +1,28 | 0,3 | −0,4 | +1,0 | +2,0 | −1,4 | −2,9 | +2,0 | **überbewertet** |
| `goalie.lowShots` | +0,24 | +0,61 | 0,4 | −1,0 | +0,2 | +0,5 | −1,4 | −2,0 | +0,8 | **überbewertet** |
| `skater.stamina` | +0,21 | +0,00 | – | −0,6 | +0,4 | +0,8 | −1,0 | −1,3 | +0,8 | Anzeige 0, wirkt kaum |
| `goalie.composure` | +0,20 | +0,00 | – | −0,5 | +0,5 | +1,2 | −1,2 | −2,3 | +1,2 | Anzeige 0, wirkt kaum |
| `goalie.blocker` | +0,12 | +0,53 | 0,2 | −0,6 | +0,1 | +0,1 | −0,8 | −1,4 | +0,2 | **überbewertet** |
| `goalie.glove` | +0,06 | +0,60 | 0,1 | −0,4 | −0,1 | +0,1 | −0,7 | −1,2 | +0,2 | **überbewertet** |
| `goalie.concentration` | +0,04 | +0,60 | 0,1 | −0,2 | −0,1 | +0,1 | −0,2 | −0,8 | +0,1 | **überbewertet** |
| `skater.leadership` | +0,00 | +0,00 | – | +0,0 | +0,0 | +0,0 | +0,0 | +0,0 | +0,0 | Anzeige 0, wirkt kaum |

Messgenauigkeit je Zelle ±0,5–1,1 Punkte; ×0,75/×1,25 bestätigen die Reihenfolge. `leadership` wirkt im Spiel nicht (nur Kabine/Moral, Phase 7).

**Lesart:** Die Summe passt (Feldspieler +10 %: Engine 15,3, Anzeige 17,7 Punkte). Innerhalb der Summe verteilt die Anzeige das Gewicht anders als die Engine: Angriff und Einsatz (`shotAccuracy`, `workRate`, `skating`) tragen das Spiel; Spielübersicht und Abwehr (`passing`, `defPositioning`, `anticipation`, `puckHandling`, `strength`) zählen in der Anzeige viel und im Spiel wenig. Beim Torhüter tragen `reboundControl` und `puckPlaying` (Anzeige 0) mehr als `positioning`, `reflexes` und alle übrigen zusammen.

## 2 Wert eines Spielers je Platz (×1,25 / ×0,75 auf alle Werte eines Spielers)

| Platz | Star ×1,25 | Anzeige | Schwachpunkt ×0,75 | Anzeige |
|---|---|---|---|---|
| F1C | +5,9 | +3,1 | −3,1 | −3,2 |
| F1LW | +5,8 | +3,2 | −2,5 | −3,3 |
| F2C | +3,8 | +2,7 | −2,3 | −2,7 |
| F4C | +1,2 | +1,1 | −0,5 | −1,1 |
| F4LW | +1,3 | +1,0 | −0,3 | −1,0 |
| D1LD | +3,5 | +3,7 | −1,5 | −3,9 |
| D3LD | +1,1 | +2,1 | −0,9 | −2,1 |
| G1 | +9,3 | +14,8 | −10,6 | −15,0 |

Sturm Reihe 1: ein Star bringt fast doppelt so viel, wie die Anzeige verspricht, ein Schwachpunkt kostet weniger (+5,9 / −3,1). Reihe 4 und Paar 3 sind wenig wert (±1). Torhüter: wichtigster Einzelplatz (+9,3 / −10,6), aber nur gut 60 % dessen, was die Anzeige verspricht (B20).

## 3 Spezialisten bei gleicher Summe der Spielwerte (Rollenwerte +25 %, übrige entsprechend weniger)

| Rolle (Werte) | Sturm | Anzeige | Abwehr | Anzeige |
|---|---|---|---|---|
| spielmacher (passing, hockeyIQ) | −0,7 | +3,2 | −0,5 | +1,6 |
| kraft (strength, bodyChecking) | −2,0 | −1,6 | −0,7 | +0,8 |
| techniker (puckHandling, agility) | +0,4 | +0,1 | −0,7 | −1,0 |
| schuetze (shotAccuracy, shotPower) | +4,4 | +2,9 | +0,4 | −1,2 |
| tempo (skating, agility) | +2,8 | +0,6 | +0,1 | −0,1 |
| defensiv (defPositioning, stickChecking, anticipation) | −4,0 | −1,4 | +0,4 | +3,8 |

Lohnt ein Spezialist? **Im Sturm ja, wenn er Schütze oder Läufer ist** (+4,4 / +2,8); Defensiv- und Kraftstürmer kosten (−4,0 / −2,0), Spielmacher bringen nichts. **In der Abwehr ist das Profil egal** (alle innerhalb ±0,8). Die Anzeige zeigt fast das Gegenteil (Abwehr-Defensivprofil +3,8 erwartet, 0 gemessen).

## 4 Aufstellung

| Änderung | Siegchance | Anzeige | Bemerkung |
|---|---|---|---|
| Eiszeit Sturm: steil 40/30/20/10 | +0,3 | +1,4 |  |
| Eiszeit Sturm: sehr steil 55/25/15/5 | +1,6 | +4,1 | Müdigkeit +0,75 Tank |
| Eiszeit Sturm: flach 25×4 | −1,8 | −3,0 |  |
| Eiszeit Abwehr: steil 50/35/15 | +0,3 | +1,2 |  |
| Eiszeit Abwehr: flach je 1/3 | +0,1 | −0,8 |  |
| nur drei Sturmreihen: 37/33/30/0 | +0,3 | +2,0 |  |
| Reihen umgedreht: Reihe 4 spielt am meisten | −4,6 | −7,7 |  |
| Beste verteilt: Schlange statt Block | −1,6 | −2,2 |  |
| Torhüter 2 statt 1: Ersatz spielt | −2,0 | −8,5 | Anzeige überschätzt den Torhüter |
| Überzahl zweite Einheit zuerst: getauscht | +0,1 | – |  |
| Überzahl aus Reihe 3/4: Tiefe statt Spitze | −2,8 | – | Überzahltore −0,18 je Spiel |
| Unterzahl mit Reihe 1/2: Angreifer in Unterzahl | −0,0 | – |  |
| Penaltyschützen umgedreht: Schwächste zuerst | −0,4 | – | nur in Penaltyschießen |
| Center ↔ Flügel (Reihe 1): getauscht | −2,3 | −2,1 |  |
| Flügel getauscht (Reihe 1): getauscht | −1,6 | −0,8 |  |
| Verteidiger ↔ Stürmer (Reihe 4 / Paar 3): getauscht | −1,2 | −2,5 |  |

**Fremde Position:** Die Kosten passen zur Anzeige (Reihe 1 −1,6 bis −2,3). Die Auto-Aufstellung setzt 2,8 % der Plätze fremd (meist Center auf dem Flügel) – B14 ist damit erklärt: der Vorsprung 20 entscheidet nie, weil fremde Plätze nur bei Mangel entstehen.

**Positions-Faktoren** `C.POS_FIT_*` (mit Tausch in Reihe 1 bzw. Reihe 4/Paar 3):

| Faktor (Wert) | ×0,75 | ×1,25 | 0 | ×2 |
|---|---|---|---|---|
| `C.POS_FIT_SIDE` (0,97) | −6,8 | +8,1 | −9,5 | +37,2 |
| `C.POS_FIT_C_TO_W` (0,96) | −4,4 | +2,9 | −5,5 | +22,9 |
| `C.POS_FIT_W_TO_C` (0,92) | −4,9 | +2,5 | −6,7 | +24,1 |
| `C.POS_FIT_CROSS` (0,85) | −1,8 | −0,4 | −1,1 | +7,2 |

Über 1 belohnt der Faktor die fremde Position (×1,25 auf 0,97 = 1,21: +8,1; ×2: +37 Punkte). Es gibt keine Obergrenze – Ergänzung zu B13. Faktor 0 lässt das Spiel laufen (Spieler wirkungslos), kein Absturz.

## 5 Trainer

| Änderung | Siegchance | Strafminuten | Bemerkung |
|---|---|---|---|
| Regelplätze: 0 | −0,8 | +0,01 | |
| Regelplätze: 2 | −0,3 | −0,01 | |
| Regelplätze: 12 | +0,0 | +0,00 | |
| schnelle Reaktion: aus | −0,1 | +0,02 | |
| Trainerzug: keiner | −0,5 | +0,22 | |
| Trainerzug: disziplinfanatiker | −0,1 | −0,76 | |
| Trainerzug: motivator | −0,3 | +0,18 | |
| Trainerzug: taktikfuchs | +1,6 | +0,01 | |
| K08.COACH_REACT: aus | +0,3 | +0,03 | |
| K08.DISZ_COACH: ×0,75 | +1,8 | −2,12 | |
| K08.DISZ_COACH: ×1,25 | −0,3 | +0,61 | |
| K08.DISZ_COACH: 0 | +3,9 | −6,67 | |
| K08.DISZ_COACH: ×2 | −3,5 | +4,34 | |

Im einzelnen Spiel wirkt der Trainer kaum: Regelplätze, Reaktion und Züge liegen im Rauschen; `taktikfuchs` +1,6 (knapp über der Grenze), `disziplinfanatiker` senkt die Strafminuten (−0,8) ohne messbaren Sieg. Der `motivator` wirkt über die Moral im Saisonverlauf (Phase 7). `DISZ_COACH` 0 lässt die Strafen fast verschwinden (−6,7 Minuten).

## 6 Spielart und Grenzen

- **Playoff** statt Hauptrunde (beide Seiten): Siegchance −0,3, Verlängerung +0,1 – kein Unterschied für die Mannschaftsstärke.
- **Grenzen:** Kein Absturz. Feldspieler 200: Siegchance 99 %, Feldspieler 1: 0 %; Torhüter 200: 74 %, Torhüter 1: 15 %. Die Überlegenheit wächst ohne Sprung bis zur Sättigung.

## 7 Befunde

B19 Anzeige und Engine bewerten die Spielwerte verschieden · B20 Torhüter in der Anzeige überbewertet · B21 Abwehrwerte wirken kaum · B13 ergänzt (POS_FIT ohne Obergrenze) · B14 erklärt. Einzelheiten: Befundtabelle `docs/engine-vollpruefung.md`.
