# Zustand im Spiel: Moral, Form, Fitness, Chemie (P-22)

Stand: 13.12.2026 · Konzept, entschieden mit Matthias am 12.12.2026 · **gebaut und online 13.12.2026** (Paket P-22, Code-Wegweiser in `docs/engine-k08.md` Abschnitt „Zustand im Spiel“) · Bau: `docs/p22-bauanleitung.md` · Test: `docs/p22-testprotokoll.md`, Ergebnisse `docs/p22-rueckmeldung-lauf3.md` und `-lauf4.md` · Backlog: A-28, A-29, O-44

Dieses Dokument beschreibt, **wie** die vier Werte im Spiel wirken und sich **im Spielverlauf** entwickeln. Wie die Werte zwischen den Spielen **entstehen** (Treiber der Moral, Form gegen Erwartung), ist nicht Teil von P-22 und folgt mit K-01.

Alle Zahlen in diesem Dokument sind die **Startwerte** des Konzepts. Die eingestellten Werte stehen in `packages/core/src/config/playerState.ts` (Übersicht `docs/parameter.md`), die Änderungen aus dem Test im `CHANGELOG.md` (P-22 T-1 bis T-9). Nach dem Test hinzugekommen: Form gegen Erwartung (T-4, T-7 Torhüter, T-8 gegen den Gegner), Überlastung nach dem Spiel (T-3), Spielstand-Effekt (T-5).

## 1 Zielbild

Eine topfitte, eingespielte Mannschaft mit hoher Moral soll klare Überraschungen liefern können, bis hin zur gewonnenen Playoff-Serie als Außenseiter. Vor allem, wenn der Gegner müde ist oder die Stimmung nicht stimmt.

Maßstab: +1 Stärkepunkt ≈ +14 Prozentpunkte Siegchance (64 statt 50 %, gemessen in T-10).

## 2 Entscheidungen

| # | Thema | Entscheidung |
|---|---|---|
| E1 | Gesamtgröße | Top-Zustand gegen normalen Gegner ≈ **1,25 Stärkepunkte**, top gegen schwach ≈ **2,5** |
| E2 | Aufteilung | **Moral führt** (größter Hebel des Managers: die Kabine), dann Form und Chemie, Fitness bleibt etwa wie heute |
| E3 | Mechanik | Je Spieler, in jedem Duell. **Bereitschaft** (Fitness und Moral, schwächstes Glied) × **Gelingen** (Form); **Zusammenspiel** (Chemie, Eingespieltheit) in Szenen mit Mitspielern |
| E4a | Müdigkeit im Spiel | **Tank je Spieler**: leert sich auf dem Eis, füllt sich teilweise auf der Bank, in der Drittelpause und in der Auszeit |
| E4b | Stimmung im Spiel | **Spielmoral je Spieler** aus Momentum und Spielstand. Gegenwind stachelt bei hoher Ausgangsmoral an („Jetzt erst recht“) und drückt bei niedriger |
| E5 | Torhüter | Gleiche Bausteine, eigene Gewichte: **Form führt**, Tank nach Arbeit (Schüsse), etwa 0,25 vom Budget |
| E6 | Eine Quelle | Engine, Aufstellung, Anzeige „aktuell“ und Würfeltabelle nutzen **dieselbe** Berechnung des Zustands zu Spielbeginn |
| E7 | Aufstellung und Anzeige „aktuell“ | Beide zeigen die **Schätzung des Trainers**. Er schätzt die Abweichung vom Nennwert in einem Raster, das an seiner Qualität und der des Co-Trainers hängt (0,5 / 0,3 / 0,2 / 0,1 Stärkepunkte) |
| E8 | Anzeige | Symbole für auffällige Werte bei Form, Moral, Fitness; Tickerzeilen für Duelle, die der Zustand entscheidet |

Bewusst zugelassen (Matthias 11./12.12.2026): Die Stärkewirkung von 64–66 % gilt als Schnitt über die Verteilung der Zustände. In der einzelnen Paarung darf sie abweichen, im Schnitt darf sie etwas sinken.

## 3 Bezugswerte und Budget

**Mit P-25 (16.12.2026):** Die Fitness, die die Engine liest, ist Kondition × Frische / 100 (`docs/p25-fitness-belastung.md`). Ihr Bezugsband ist 62 / 72 / 82 statt 55 / 75 / 95 (`STATE.REF_FITNESS_LOAD`, im Messlauf bestätigt); der Tank im Spiel bleibt an der Ausdauer. Die Symbole sind eigene Zeichen im TV-Look (Pakete 40 und 41).

Bezugswerte je Mannschaft (vorläufig):

| Wert | schwach | normal | top |
|---|---|---|---|
| Fitness | 85 | 95 | 99 |
| Form (Schnitt) | 35 | 50 | 65 |
| Moral | 35 | 60 | 85 |
| Chemie / Eingespieltheit | 35 | 65 | 90 |

Budget „top gegen normal“ in Stärkepunkten:

| Teil | Anteil | Bemerkung |
|---|---|---|
| Moral | ≈ 0,36 | führt |
| Form | ≈ 0,24 | heute ≈ 0,15 |
| Chemie / Eingespieltheit | ≈ 0,24 | heute nie gemessen |
| Fitness | ≈ 0,16 | nach unten größer (≈ 0,45), wie heute |
| Torhüter | ≈ 0,25 | Form führt |
| **Summe** | **≈ 1,25** | |

Weil Fitness und Moral über das schwächste Glied verbunden sind, wird das volle Budget nur erreicht, wenn beide oben sind.

## 4 Mechanik je Spieler

Jeder Feldspieler bringt in jedem Duell sein Können mal seinen Zustand aufs Eis.

**Bereitschaft** (kann er, und will er?): aus Fitness und Moral. Zur Hälfte der gewichtete Schnitt der beiden, zur Hälfte der **schwächere** der beiden Werte. Wirkt auf alle Spielwerte.

**Gelingen** (klappt es heute?): aus der Form. Kommt oben drauf, ohne schwächstes Glied. Grund: Form schwankt individuell um die Mitte, in einer Mannschaft ist fast immer jemand außer Form. Sie würde den Bonus sonst dauerhaft deckeln.

**Zusammenspiel**: Chemie der Reihe und Eingespieltheit der Taktik. Wirkt in Szenen mit Mitspielern (Pässe, Laufwege, Zuordnung), nicht im reinen Zweikampf Mann gegen Mann.

Kein eigener Verstärker „alle vier oben“. Die Verstärkung steckt im schwächsten Glied.

Beispiel (Größe, wenn die ganze Mannschaft so wäre):

| Spieler | Bereitschaft |
|---|---|
| topfit und hochmotiviert | voll |
| hochmotiviert, Fitness normal | etwa ein Drittel |
| topfit, Moral im Keller | deutlich negativ |
| hochmotiviert, aber müde | deutlich negativ |

Folge: Ein Wert allein hochzuziehen bringt wenig. Ein vernachlässigter Wert zieht den anderen mit herunter.

## 5 Entwicklung im Spielverlauf

### 5.1 Tank (Fitness im Spiel)

- Jeder Spieler startet mit seiner Fitness vor dem Spiel.
- Auf dem Eis leert sich der Tank, abhängig von der Ausdauer. Auf der Bank und in der Drittelpause füllt er sich teilweise wieder.
- Eine Auszeit füllt den Tank der Spieler auf dem Eis etwas auf.
- Der aktuelle Tankstand ist die Fitness, die in die Bereitschaft eingeht.
- Richtwert: Ein Vielspieler verliert bis Spielende etwa 5–8 Punkte, ein Spieler der vierten Reihe 1–2.
- Der heutige Mannschaftsabzug nach Spieluhr entfällt.
- Torhüter: Der Tank leert sich mit der Arbeit (Schüsse aufs Tor), nicht mit der Eiszeit.

Nicht in P-22: höherer Verbrauch durch Taktik und neue taktische Optionen (I-46, bei K-03).

### 5.2 Spielmoral (Moral im Spiel)

- Jeder Spieler startet mit seiner Moral.
- Das **Momentum** wirkt nur noch über die Spielmoral. Sein direkter Zuschlag im Duell entfällt.
- **Rückenwind** (eigenes Momentum) hebt die Spielmoral bei allen.
- **Gegenwind** ist Rückstand (bis 3 Tore), ein klar stärkerer Gegner, Unterzahl und Momentum des Gegners. Die Reaktion hängt an der Ausgangsmoral:

| Ausgangsmoral | Reaktion auf Gegenwind |
|---|---|
| hoch (ab etwa 70) | Spielmoral steigt: „Jetzt erst recht“ |
| mittel | bleibt etwa gleich |
| niedrig (unter etwa 50) | Spielmoral fällt: Einbruch |

- Ab 4 Toren Rückstand sinkt die Spielmoral bei allen.
- Charakterzüge verschieben die Schwelle (Kämpfer, nervenstark). Ein Leader in der Reihe und der Kapitän stützen die Mitspieler. Der Motivator-Trainer wirkt ebenfalls über die Spielmoral.
- Drittelpause und Auszeit dämpfen das Momentum wie heute und damit auch den Gegenwind.
- Es entfallen: der pauschale Aufhol-Zuschlag für alle, der pauschale Außenseiter-Bonus, der pauschale Leader-Zuschlag, die Wirkung der Moral als Mannschaftsschnitt.
- Die Spielmoral endet mit dem Spiel. Ob sie auf die Moral des Spielers zurückwirkt, entscheidet das nächste Paket.

### 5.3 Form und Chemie

Bleiben im Spiel fest. Die zufällige Tagesform der Mannschaft bleibt vorerst, ihre Größe wird im Test mit eingestellt.

## 6 Torhüter

- Form, Fitness und Moral wirken künftig auch beim Torhüter (heute gar nicht).
- Die Form führt. Der Zufallsanteil seiner Tagesform wird kleiner, weil die echte Form ihn teilweise ersetzt.
- Spielmoral wie bei den Feldspielern: Gegentore drücken, große Paraden bauen auf.
- Natürliche Bremse: der vorhandene automatische Torhüterwechsel.
- Offen aus T-10: Ob der Torhüter insgesamt zu schwach gewichtet ist, wird im Test gemessen und getrennt entschieden.

## 7 Aufstellung, Anzeige, Würfeltabelle

- **Eine Quelle:** Der Zustand zu Spielbeginn wird an einer Stelle berechnet. Die alte Formel mit festem Deckel entfällt.
- **Schätzung des Trainers:** Die nominelle Stärke eines Spielers bleibt genau. Der Trainer schätzt, wie weit der Zustand den Spieler davon wegzieht, und rundet diese **Abweichung** auf ein Raster. Das Raster hängt an der Qualität des Trainerteams: Schnitt aus **Taktik** und **Motivation**, Cheftrainer zwei Drittel, Co-Trainer ein Drittel, ohne Trainer die gröbste Stufe. Vier Stufen: 0,5 / 0,3 / 0,2 / 0,1 Stärkepunkte.
  - Beispiel: nominell 13,4, echter Zustand −0,3. Guter Trainer (Raster 0,1) zeigt 13,1. Schwacher Trainer (Raster 0,5) zeigt 12,9. Bei −0,2 zeigt der schwache Trainer 13,4, er bemerkt die kleine Delle nicht.
  - Gerundet wird die Abweichung, nicht die Gesamtzahl. Sonst könnte ein schlechter Zustand wie eine Verbesserung aussehen.
  - Kein Zufall: Die Schätzung flackert nicht und muss nicht gespeichert werden.
- **Auto-Aufstellung** (KI und Manager gleich) stellt mit dieser Schätzung auf. Ein herausragender Trainer kommt damit nahe an das Optimum zum Zeitpunkt der Aufstellung, ein schwacher übersieht kleine Dellen und erkennt nur große. Den Spielverlauf muss er nicht vorhersehen. Ersetzt das feste Gewicht von 0,5.
- **Anzeige „aktuell“** (angepasste Stärke in Kaderliste, Aufstellung, Spielerkarte) zeigt dieselbe Schätzung. Was der Manager sieht, ist genau das, womit sein Trainer aufstellt. Fitness, Form und Moral bleiben als Werte und Symbole genau sichtbar; unscharf ist nur die Übersetzung in Stärke.
- **Würfeltabelle:** kennt den Zustand vor dem Spiel. Tank und Spielmoral bildet sie nur im Mittel ab, über die neue Eichung (O-45).

### Symbole (vorläufig Emojis, im TV-Look später eigene Zeichen)

| Wert | hoch | niedrig | Schwellen |
|---|---|---|---|
| Form | 🔥 | 🧊 | ab 68 / unter 32 |
| Moral | 😀 grün | ☹️ rot | ab 70 / unter 50 (Schwellen aus 5.2) |
| Fitness | 💪 | 🛏️ | ab 97 / unter 88 |

Ohne auffälligen Wert bleibt die Stelle leer. Orte: Kaderliste, Aufstellung, Spielerkarte, jeweils mit Tooltip ohne Wirkungszahlen.

### Texte

Die Engine markiert eine Szene, wenn der Zustand ein Duell entscheidet (Grund: Moral, Müdigkeit, Trotz, Einbruch). In P-22 kommen wenige Tickerzeilen für die großen Momente dazu. Mehr Texte und der Social-Media-Feed folgen später.

## 8 Trade-offs (offengelegt und angenommen)

- **Kader und Geld zählen etwas weniger**, der Zustand mehr. Berührt P-23.
- **Der Topzustand ist selten**, weil Fitness und Moral gleichzeitig oben sein müssen. Wirkt es im Test zu zahm, werden die Größen angehoben.
- **Abwärtsspiralen werden steiler.** Müde Teams mit schlechter Stimmung brechen stärker ein. Das trifft auch KI-Vereine.
- **Lawinen im Spiel:** Ein kippendes Team verliert höher. Spiele mit 10+ Toren sind heute schon zu häufig (O-42). Die Bremse „Jetzt erst recht“ gilt nur für Teams mit hoher Moral. Wird im Test beobachtet.
- **Führungen werden unsicherer** gegen Teams mit intakter Kabine. Erwartet: mehr Verlängerungen.
- **Kaderbreite wird wertvoll** (Tank), ebenso gute Trainer (Aufstellung und genauere Anzeige) und der Ersatztorhüter.
- **Wer genau hinschaut, ersetzt einen schwachen Trainer teilweise**, weil die einzelnen Werte genau sichtbar bleiben. Gewollt: Es belohnt Aufmerksamkeit.
- **Spirale über die Eiszeit:** Ein sehr guter Trainer setzt den unzufriedenen Spieler auf die Bank, das drückt dessen Moral weiter. Der Umgang damit kommt mit K-01.
- **Form verstärkt sich selbst** stärker als heute. Die Bremse (Messung gegen Erwartung) kommt im nächsten Paket. Bis dahin bleibt das Formgewicht vorsichtig.
- **Solange K-01 fehlt**, pendelt die Moral der meisten Teams um 60. Die neue Wirkung ist eingebaut, aber selten sichtbar.

## 9 Abgrenzung

| Thema | Wo |
|---|---|
| Treiber der Moral, Basismoral je Verein, Gründe am Spieler | K-01 |
| Form gegen Erwartung, Rückwirkung der Spielmoral | nächstes Paket (Entstehung) |
| Fitnesssteuerung (Einzeltraining Fitness, Aufbautraining nach Verletzungen) | I-48 (P-12) |
| Taktische Optionen zur Müdigkeit, Verbrauch durch Taktik | I-46 (K-03, P-11) |
| KI verteilt Eiszeit nach Tankstand | I-47 (K-16, P-11) |
| Torflut, Verlängerungen, Liga 3 | O-42, nach dem Zustand |
| Würfeltabelle neu eichen | O-45, am Ende von P-22 |
