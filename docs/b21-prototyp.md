# B21-Prototyp „Bedrängnis“ – Machbarkeitstest

Stand 14.12.2026 · Zweig `b21-bedraengnis` (nicht gemergt) · Herkunft T-12 Befund B21 · freigegeben als Prototyp von Matthias (14.12.2026)

**Frage:** Kann die Abwehr über eine Bedrängnis in der Torchance mit dem Sturm gleichziehen, und was kostet das?
**Urteil: Ja, der Ansatz trägt.** Mit `PRESS_K` = 0,14 (Exponentialform) und `K08.THR` 0,70 → 0,68 ist der Abnahmetest ausgeglichen (50,0 % statt 40,4 %) bei unverändertem Torniveau (6,59 Tore, 14,8 % Spiele mit 10+ Toren). Einziger Preis: eine steilere Stärkekurve (Favorit +1 68,4 → 71,5 %), offener Trade-off für Matthias.

## 1 Gebaut

- Der Verteidiger, der den Schützen deckt (`ud[K08_COVER[shooter.pos]]`), senkt dessen Torchance; schießt ein Verteidiger, ist das der gegnerische Flügel an der Linie.
- `d = w(Verteidiger, DEF_W) − w(Schütze, ATT_W)`, mit `DEF_W` = defPositioning 0,4 / stickChecking 0,3 / anticipation 0,3 und `ATT_W` = puckHandling 0,5 / agility 0,5.
- Faktor auf die Torchance in `chance()` und `missXg()` (`play.ts`, je eine Zeile; Faktor einmal in `shot()` bestimmt):
  - **exp:** `exp(−K · d / 20)`, nach oben offen;
  - **logistisch:** `2 / (1 + exp(K · d / 20))`, zwischen 0 und 2, bei d = 0 genau 1.
- Neue Dateien `config/pressure.ts` (Schalter `B21_SWITCH.pressure`, Standard aus; `PRESS.FORM`, `PRESS.K`, Gewichte) und `engine/k08/pressure.ts`; Lab-Katalog `PRESS.K`. Nichts in `config/k08.ts`, `util.ts`, `team.ts`, `game.ts`.
- **Schalter aus ⇒ bitgleich:** `pnpm check:full --umbau` – Fingerabdruck gleich `scripts/fingerprint-basis.txt` (zweimal, auch mit logistischer Form). Architekturtest grün.

## 2 Warum `PRESS_K` klein sein muss

Das Duell Schütze gegen Torhüter hat die Stärke `K_G` = 0,07. Die Briefing-Spanne 0,25–2 ist 3- bis 30-mal steiler. Bei der Exponentialform gilt im Mittel über alle Schüsse (d ungefähr normal, Mittel μ, Streuung σ):

`Ø Faktor = exp(−K·μ/20 + K²·σ²/800)`

Der lineare Teil (Verteidiger im Mittel besser, μ ≈ +14) senkt die Chance, der quadratische (große Streuung, σ ≈ 40) hebt sie. Bei großem K überwiegen die seltenen Duelle „starker Schütze gegen schwachen Bewacher“: `PRESS_K` = 1 → 8,6 statt 6,3 Tore (Probe, 400 Spiele). Die logistische Form ist nach oben begrenzt und senkt die Chance mit wachsendem K stetig.

## 3 Messung Runde 1 (Laptop, 33 min, 43 Varianten × 20.000 Spiele, Liga 1, Spieltag 39, 4 Welten, gepaart)

Abnahmetest (Matthias 14.12.2026): Abwehr ×1,25 / Sturm ×0,75 gegen umgekehrt, gleiche Gesamtstärke; Ziel ≈ 50 %. Werte der Profile = Siegchance mit Profil ×1,25 minus ohne, in Punkten. Genauigkeit Abnahmetest ±0,8 Punkte.

| Einstellung | Abwehr-Team gewinnt | Favorit +1 | Tore | 10+-Spiele | Trefferquote | Wert Abwehr-Profil | Wert Torschuss |
|---|---|---|---|---|---|---|---|
| Bezug (Schalter aus) | 40,4 % | 68,4 % | 6,61 | 14,8 % | 10,7 % | +6,4 | +6,9 |
| exp 0,035 | 42,8 % | 69,3 % | 6,53 | 13,9 % | 10,6 % | +7,7 | +6,3 |
| exp 0,07 | 45,2 % | 70,1 % | 6,47 | 13,4 % | 10,5 % | +9,1 | +6,2 |
| exp 0,14 | 49,2 % | 71,7 % | 6,38 | 12,9 % | 10,4 % | +11,5 | +5,9 |
| exp 0,21 | 52,9 % | 73,5 % | 6,34 | 12,8 % | 10,3 % | +14,0 | +5,7 |
| exp 0,28 | 56,1 % | 74,9 % | 6,34 | 13,0 % | 10,3 % | +15,4 | +5,3 |
| logistisch 0,14 | 45,4 % | 70,1 % | 6,44 | 13,1 % | 10,5 % | +9,4 | +6,2 |
| logistisch 0,5 | 55,8 % | 74,1 % | 6,00 | 10,2 % | 9,8 % | +15,9 | +5,2 |
| logistisch 1 | 62,9 % | 76,7 % | 5,60 | 7,9 % | 9,1 % | +20,3 | +4,7 |
| logistisch 2 | 67,5 % | 79,1 % | 5,23 | 6,6 % | 8,5 % | +21,5 | +3,6 |
| logistisch 4 | 69,3 % | 79,6 % | 5,06 | 6,0 % | 8,2 % | +21,5 | +3,3 |

Der Bezug trifft die T-12-Werte genau (40,4 %, 68,4 %, 6,61, 14,8 %). Schüsse je Spiel bleiben bei 61,4–61,6.

- **Abnahmetest:** steigt in beiden Formen stetig mit K. 50 % bei exp ≈ 0,15, logistisch ≈ 0,33.
- **Gewicht verschiebt sich wie gewollt:** Abwehr-Profil +6 → +12, Torschuss allein +6,9 → +5,8 (spielt jetzt gegen die Bedrängnis).
- **Torniveau:** am 50-%-Punkt exp −0,25 Tore, logistisch etwa −0,45; Spiele mit 10+ Toren 14,8 → 12,9 %.
- **Stärkekurve:** Favorit +1 steigt auf ≈ 72 % – mit den Abwehrwerten zählt mehr von der Stärke. `THR` ändert das kaum; verlässlicher Hebel wäre `K_G` (T-12 Phase 2).

## 4 Runde 2 – Ausgleich über `THR`

Laptop 14.12.2026, 10 min, 12 Varianten × 20.000 Spiele, je Abnahmetest und Kurve. `THR` heute 0,70.

| Einstellung | Abwehr-Team gewinnt | Favorit +1 | Tore | 10+-Spiele | Schüsse | Trefferquote |
|---|---|---|---|---|---|---|
| Bezug (Schalter aus) | 40,4 % | 68,4 % | 6,61 | 14,8 % | 61,5 | 10,7 % |
| exp 0,14 · THR 0,69 | 49,7 % | 71,9 % | 6,48 | 13,8 % | 61,6 | 10,5 % |
| **exp 0,14 · THR 0,68** | **50,0 %** | **71,5 %** | **6,59** | **14,8 %** | 62,1 | 10,6 % |
| exp 0,14 · THR 0,67 | 49,5 % | 71,5 % | 6,70 | 16,1 % | 62,4 | 10,7 % |
| exp 0,16 · THR 0,69 | 50,9 % | 72,3 % | 6,47 | 13,8 % | 61,7 | 10,5 % |
| exp 0,16 · THR 0,68 | 50,9 % | 71,7 % | 6,57 | 14,7 % | 62,1 | 10,6 % |
| exp 0,16 · THR 0,67 | 50,7 % | 71,7 % | 6,69 | 16,0 % | 62,5 | 10,7 % |

- `THR` −1 % (0,01) bringt etwa +0,11 Tore und +1 Punkt bei den 10+-Spielen; der Abnahmetest bleibt (im Rauschen von ±0,8).
- **Das Paar `PRESS_K` 0,14 / `THR` 0,68 trifft Abnahmetest und Torniveau zugleich** (50,0 %, 6,59 Tore, 14,8 %). Favorit +1 bleibt bei 71,5 % – `THR` holt die Stärkekurve nicht zurück.

## 5 Empfehlung und Trade-offs

- **Empfehlung:** Exponentialform, `PRESS_K` = 0,14, `K08.THR` 0,70 → 0,68. Kleinster Eingriff ins Torniveau; die logistische Form erreicht 50 % erst bei K ≈ 0,33 mit −0,45 Toren, bringt im nützlichen Bereich keinen Vorteil.
- **Trade-off 1 – Stärkekurve:** Favorit +1 68,4 → 71,5 %. Folgt aus Ursache und Wirkung (die Abwehrwerte zählen jetzt mit, Stärke entscheidet etwas mehr). Zurück auf 68 % ginge nur über `K08.K_G` (flacheres Torhüterduell; hilft nach T-12 zusätzlich dem Abnahmetest) – eigene Messung nötig, Entscheidung Matthias.
- **Trade-off 2 – `THR` ist heikel (B15):** −3 % ist ein kleiner Schritt; die 10+-Spiele bleiben bei 14,8 %. Kalibrierung über alle Ligen (Liga 2/3, Saisonstart, `simlab eichen`) gehört ins spätere Paket.
- **Trade-off 3 – Anzeige:** `defPositioning`, `anticipation`, `stickChecking` wirken jetzt stärker; die Gewichte der Anzeige (`overall`, B19/B20) müssen im Paket mit angepasst werden.
- **Nicht geprüft:** Liga 2/3, Saisonstart, Wirkung auf KI-Kader und Markt, Statistik (xG der Fehlschüsse folgt dem Faktor).
- **Weiter:** echte Umsetzung als eigenes Paket nach P-12, zusammen mit B19/B20; Schalter dann nach dem Deploy abbauen.

## 6 Werkzeug

- `scripts/t12/` vom Zweig `engine-vollpruefung` übernommen (nur Labor); `kette.ts` kennt die Phase `b21`.
- Varianten `scripts/t12/varianten-b21.ts` (`--k`, `--kl`, `--thr`, `--logistisch`), Auswertung `scripts/t12/auswertung-b21.py`.
- Laptop-Ordner `hm-b21-267c995`, Start `_b21.bat`, Protokoll `b21.log`, Ergebnisse `t12-ergebnisse/b21/b21.jsonl`.
