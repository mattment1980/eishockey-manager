# Training (Meilenstein 8)

Stand: 27.11.2026 – Entscheidungen von Matthias, umgesetzt im Branch `training`

## Entscheidungen

- **Wochenplan mit drei Schwerpunkten.** Jeder Schwerpunkt hat seine eigene Intensität: hart, mittel, locker oder Regeneration.
- **Harte Einheiten** kosten mehr Frische. Gibt es zu viele davon, kosten sie auch Moral. **Lockere Einheiten** und Regeneration geben Frische und Moral zurück.
- **Co-Trainer plant**, wenn der Manager nichts festlegt.
- **Einzeltraining** für bis zu 3 Spieler. Freie Plätze besetzt der Co-Trainer, entweder zufällig reihum oder nach einer Regel: Formschwache, Talente oder junge Spieler.

## Umsetzung (`packages/core/src/training/training.ts`)

**Schwerpunkte**

| Schwerpunkt | Wirkung |
|---|---|
| Athletik & Eislaufen | Entwicklung: Eislaufen, Beweglichkeit, Kraft, Ausdauer (Torhüter: Reflexe, Beweglichkeit) |
| Angriff & Abschluss | Entwicklung: Scheibenführung, Passspiel, Schuss, Bullys |
| Defensive & Zweikampf | Entwicklung: Stellungsspiel, Stockcheck, Körperspiel, Schüsse blocken |
| Spielverständnis (Video) | Entwicklung: Spielintelligenz, Antizipation, Nervenstärke, Einsatz (Torhüter: Konzentration, Nervenstärke) |
| Taktik & System | Eingespieltheit der gewählten Teamtaktik |
| Über- & Unterzahl | Eingespieltheit der PP- und PK-Formation |
| Reihen-Zusammenspiel | Chemie der aktuellen Reihen und Verteidigerpaare |
| Torhütertraining | Entwicklung der Torhüterwerte |

**Intensität je Einheit**

| Intensität | Belastung | Entwicklung | Fitness | Moral |
|---|---|---|---|---|
| Hart | 3 | 100 % | −2,6 (Ausdauer mildert) | −0,4 |
| Mittel | 2 | 70 % | −1,2 | 0 |
| Locker | 1 | 35 % | +0,3 | +0,7 |
| Regeneration | 0 | – | +3 | +0,4 |

**Zuschläge**

- Bei 2 harten Einheiten in einer Woche sinkt die Moral um 1,2, bei 3 um 3. Professionelle Spieler stecken das besser weg.
- Bei 3 Spielen in der Woche kostet jede harte Einheit zusätzlich Frische und Moral.
- Die Belastung der Woche (0–9) verändert das Erholungstempo zwischen den Spielen: neutral bei 5, ±4 % je Punkt, +5 % je Regenerationseinheit.

**Entwicklung**

- Der Trainingsumfang wirkt als Tempofaktor von 0,82 bis 1,15. Der Faktor wird in Spielerprofil und Kader unter „Tempo“ als „Training“ angezeigt.
- Die Schwerpunkte verschieben, welche Attribute wachsen. Die Gesamtmenge an Wachstum bleibt dabei gleich.
- Für Torhüter zählt das Teamtraining nur zur Hälfte.
- Einzeltraining gibt bis zu +22 % Tempo und ein starkes Gewicht auf den eigenen Schwerpunkt. Dazu kommen +0,5 Moral und etwas Frische-Verlust.

**Ablauf**

- Eine Trainingswoche beginnt am Montag. Der Manager startet sie im Reiter Spieltag mit „Zum nächsten Spiel“ (bis 01.12.2026 „Woche starten“). Danach spielt er die Spieltage der Woche. Beim schnellen Simulieren läuft das Training automatisch vor dem ersten Spiel der Woche (`runTraining` in `playDay`).
- Das Log der Einheiten fließt in den monatlichen Entwicklungsschritt ein und wird danach geleert.

**Co-Trainer**

- Die Intensität richtet er nach dem Spielplan:

  | Spiele in der Woche | Einheiten |
  |---|---|
  | 0 | hart / hart / mittel |
  | 1 | hart / mittel / locker |
  | 2 | hart / mittel / Regeneration |
  | 3 | mittel / locker / Regeneration |

- Liegt die mittlere Fitness unter 84, geht er bei jeder Einheit eine Stufe zurück.
- Die Schwerpunkte richten sich nach den Baustellen: Taktik bei Eingespieltheit < 62, Special Teams < 58, Reihen bei Chemie < 52. Die übrigen Plätze wechseln Woche für Woche.

**Sommerpause**

- Trainingsauftakt: Eine Woche nach dem Wochenplan.
- Trainingslager: Jede Woche zählt anderthalbfach.
- Vorbereitung: Normale Wochen.

## Belastung über die Saison (P-25, 16.12.2026)

Konzept und Entscheidungen: `docs/p25-fitness-belastung.md`; Code `training/conditioning.ts`, `loadPlan.ts`, `outlook.ts`, `rotation.ts`, Stellschrauben `config/load.ts`.

- **Kondition** (0–100) strebt über Wochen zu einem Ziel: Grundniveau aus der Ausdauer (55–75, Torhüter 65) plus Punkte aus Training und vollen Spielen der letzten sieben Tage (höchstens +20; Einzeltraining „Kondition“ bis +8 darin). Der Athletiktrainer bestimmt das Tempo: Ein guter baut schneller auf und hält länger.
- **Frische** (0–100 %) sinkt mit Eiszeit und Training und erholt sich täglich; wer mehr Kondition hat, erholt sich schneller, ein guter Physio hilft.
- **Phasen der Woche:** Aufbau, Halten, Zuspitzen, Erholen. Der Co-Trainer schlägt den Saisonplan aus dem Spielplan vor; der Manager kann ab jeder Woche eine andere Phase setzen. Die Phase bestimmt die Intensitäten, die Schwerpunkte wählt weiter der Wochenplan.
- **Bremse:** Wären die Aufgestellten vor dem nächsten Spiel zu müde, setzt der Co-Trainer die Woche eine Phase sanfter an. Die Leistungsdiagnostik verlängert seine Vorausschau auf ein bis drei Wochen.
- **Rotation:** Vor jedem Spiel schont der Co-Trainer müde Spieler, wenn der Ersatz fast gleich stark ist (dosiert unter 84 %, Pause unter 78 % Frische; nur für dieses Spiel). Der Manager kann es abstellen, die Schwellen ändern und je Spieler eine Stufe setzen: voll, dosiert, Pause, geschützt.
- **Kurz-Trainingslager:** in spielfreien Tagen (ab 4), 2–4 Tage, höchstens 2 je Saison; Höhe, Teambuilding oder Regeneration.
- **Meldungen:** montags eine Sammelmeldung (Rotation der letzten Woche, gebremste Woche) und „Kondition im Keller“, wenn ein Aufgestellter neu deutlich unter den Schnitt fällt.

## Offen / später

- Testspiele in der Vorbereitung
- Trainingslager mit Ort, Kosten und Dauer
- Positionsumschulung im Einzeltraining
- Verletzungsrisiko durch Belastung (Meilenstein 9)
- Eigene Trainingsplätze bzw. zweite Eisfläche (Stadionausbau)
