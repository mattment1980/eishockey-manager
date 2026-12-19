# T-14 Schicht 2a – Warum wirken manche Werte kaum? (Code-Befund, 17.12.2026)

Ohne Simulation, aus `engine/k08` und `config/k08.ts`, `config/pressure.ts`. Hebel = Verschiebung bei +20 Wertpunkten (≈ 1 Streuung) in Einheiten der Zufallsstreuung des Duells bzw. als Faktor auf die Torchance.

## Zwei Arten von Kanälen

1. **Hauptduell** (Szenen im Drittel, Aufbau, Forecheck, Scheibe frei): `K × (gewichteter Wert A − B) / 20` gegen Zufall N(0,1). `K = 0,028` → ein Wert mit Gewicht 0,5 verschiebt bei +20 Punkten nur um **0,014**.
2. **Eigene Aufgaben** mit eigenem Faktor, je +20 Punkte:
   - Einsatz: `WR_DUEL` 0,1 (Scheibe frei, Forecheck) und `WR_BACK` 0,5/10 im Konter (**≈ 1,0**), dazu Gewichte in FC, CHASE, LOOSE, ecke, torraum.
   - Schussgenauigkeit: Fehlschüsse −10 % (`MISS`), Torchance über `K_G` 0,049 × Gewicht, Zielen.
   - Laufen: `SK_RUSH` 0,5/10 im Konter (**≈ 1,0**), dazu in fast allen Duellen.
   - Puckspiel (Torhüter): `GPUCK` 0,8/40 (**≈ 0,4**) bei Einwürfen, `GPP_BO` im Aufbau.
   - Bedrängnis (Abwehr): `PRESS.K` 0,12 auf die Torchance – nur der Deckende des Schützen, nur bei Schüssen aufs Tor.
   - Spielintelligenz/Stockcheck in Passszenen: `IQ_K`/`STK_K` 0,2/100 (≈ 0,04).
   - Bully: `FO_K` 0,1/20 (≈ 0,1) zusätzlich zum Duell; ein gewonnenes Bully ist aber wenig wert.

## Folge

- Werte, die **nur im Hauptduell** stehen (Passen, Spielintelligenz, Antizipation, Stellungsspiel/Stockcheck/Körpercheck der Abwehr, Kraft), wirken fast nicht.
- Werte mit **eigener Aufgabe und eigenem Faktor** (Einsatz, Laufen, Schussgenauigkeit, Puckspiel) wirken stark – unabhängig vom Soll.
- Torhüter: `positioning` hat in den meisten Schüssen Gewicht 0,4, `reflexes` 0,3; Reflexe kommen zusätzlich bei Abprallern und Pässen in den Slot (0,35–0,5) vor – daher Reflexe vor Stellungsspiel. Beide wirken nur über `K_G`; Puckspiel hat den 8-fach stärkeren eigenen Kanal.
- Passszenen (`slotpass`, `quer`, `linie`) kommen je nach Angriffstaktik selten vor; im Labor zählt die Mischung der Standardtaktik.

## Richtung für die Umverteilung (E2.7)

Die Hebel der eigenen Aufgaben auf die gleiche Größenordnung bringen wie das Hauptduell bzw. die Werte mit Soll „groß“ in eigene, gleich starke Aufgaben bringen; `K` danach so, dass die Stärkekurve gleich bleibt. Vorschlag folgt mit Matthias.
