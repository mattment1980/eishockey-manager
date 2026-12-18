# T-14 Schicht 2c/2d – Ausgangslage und Hebel fürs Torniveau (18.12.2026)

Stand `t14-runde` c673c54 (Code wie fb59c69). Cloud, Spiel-Labor Liga 1, Spieltag 39, neutral, 4 Welten × 2.000 Spiele gepaart.

| Kennzahl | Ausgang | THR 0,68 → 0,74 | TSCALE 0,9 → 1,0 | SHOT_BASE 0,06 → 0,053 | SHOT_DANGER 0,022 → 0,018 | Ziel |
|---|---|---|---|---|---|---|
| Tore je Spiel | 6,76 | 6,10 | **5,96** | 6,24 | 6,28 | 5,6–6 |
| Schüsse je Team | 31,4 | 27,6 | 28,3 | 31,4 | 31,4 | – |
| Verlängerung | 16,3 % | 19,0 | **19,6** | 18,1 | 18,1 | 20–25 |
| 1 Tor Unterschied | 37,3 % | 41,1 | 40,9 | 39,6 | 38,6 | 41–47 |
| 3+ Tore Unterschied | 40,2 % | 36,3 | 37,6 | 39,5 | 41,3 | 33–39 |
| 10+ Tore | 15,9 % | 9,4 | 9,2 | 10,8 | 12,8 | ≤ 7 |
| +1 Stärkepunkt | 67,3 % | 67,5 | 66,5 | 66,6 | **65,8** | 64–66 |
| +3 Stärkepunkte | 89,7 % | 90,0 | 88,7 | 88,8 | **87,7** | 85–88 |

- `THR` = Punkte, die ein Angriff sammeln muss, bevor geschossen wird (höher = später, weniger Schüsse). `TSCALE` = Spielzeit je Spielzug (höher = weniger Spielzüge je 60 Minuten). `SHOT_BASE` = Grund-Torchance je Schuss. `SHOT_DANGER` = Zuschlag für gefährliche Chancen.
- Bester Einzelhebel: `TSCALE` 1,0 – alle Torniveau-Kennzahlen bewegen sich ins Ziel oder nahe dran, Schüsse realistisch 28. 10+-Spiele bleiben bei 9 %. Die Stärkekurve flacht am meisten über `SHOT_DANGER` ab.
- Hinweis aus `config/k08.ts`: `THR` und `TSCALE` wirken schief – nur in kleinen Schritten und über alle drei Ligen prüfen.

## Nach E2.23 (`TSCALE` 1,0, `t14-runde` 627636c): alle drei Ligen

Cloud, Spiel-Labor, Spieltag 39, neutral, 1.500 Spiele je Liga.

| Kennzahl | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tore je Spiel | 5,92 (Ziel 5,6–6) | 5,54 (5,7–6,1) | 5,65 (5,8–6,8) |
| Schüsse je Team | 28,3 | 26,8 | 27,0 |
| Verlängerung | 19,9 % | 21,7 % | 20,9 % |
| 1 Tor Unterschied | 41,7 % | 46,3 % | 45,1 % |
| 3+ Tore Unterschied | 36,9 % | 32,1 % | 33,1 % |
| 10+ Tore | 8,5 % (≤ 7) | 6,5 % (≤ 8) | 8,6 % (≤ 8) |
| +1 Stärkepunkt | 67,1 % | 63,4 % | 67,4 % |
| +3 Stärkepunkte | 89,5 % | 83,8 % | 89,8 % |

Liga 1 im Ziel bis auf 10+ (8,5 %) und Stärkekurve (+1 Punkt zu steil). Liga 2 und 3 jetzt knapp unter dem Torziel; Liga 2 mit flacherer Stärkekurve.

## Ligen-Unterschied: Ursache (18.12.2026, 20:15)

- Die Engine hat keine Liga-Parameter; Unterschiede kommen aus den Kadern. Kaderwerte (3 Welten, Saisonstart): Stärke 12,6 / 10,1 / 8,4, Streuung zwischen den Teams 1,09 / **0,73** / 1,05; Kopfwerte im Schnitt ≈ 120 / 94 / 78.
- **Stärkekurve Liga 2 flacher:** wahrscheinlich Messeffekt der engen Liga (kleine Streuung) → Schicht 4.
- **Weniger Tore in Liga 2/3:** Modifikatoren zählen gegen den festen Bezugspunkt `DUELS.MOD_REF` 140. In tiefen Ligen liegen die Kopfwerte weit darunter; wo die Seiten ungleiche m haben (Schütze Nervenstärke 0,2 gegen Torhüter Konzentration 0,07), verliert die Seite mit größerem m. Gegentest Liga 3 mit `MOD_REF` 80 (nur Diagnose): Tore 5,65 → 5,99, Schüsse 27,0 → 28,2 – praktisch Liga-1-Niveau. Ursache bestätigt.

## Nach E2.24 (Modifikatoren gegen das eigene Niveau, `t14-runde` 281fb7f): alle drei Ligen

| Kennzahl | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tore je Spiel | 6,09 | 5,97 | 5,89 |
| Schüsse je Team | 28,6 | 28,1 | 28,2 |
| Verlängerung | 19,4 % | 22,6 % | 21,6 % |
| 1 Tor Unterschied | 41,5 % | 45,3 % | 45,1 % |
| 10+ Tore | 10,0 % | 10,5 % | 9,5 % |
| +1 Stärkepunkt | 63,8 % | 63,6 % | 63,1 % |
| +3 Stärkepunkte | 84,5 % | 84,2 % | 83,3 % |

Die Ligen verhalten sich jetzt gleich (Schüsse überall ≈ 28, Tore 5,9–6,1, Stärkekurve 63–64 %). Offen: Stärkekurve knapp unter 64 %, 10+-Spiele 9,5–10,5 %.

## Ableitung 10+-Spiele (aus den drei Läufen nach E2.24, ohne neuen Lauf)

- Tore je Spiel streuen fast wie reiner Zufall um den Mittelwert (Varianz/Mittel 1,09–1,16; reiner Zufall = 1,0).
- Reiner Zufall allein ergibt bei 6,1 Toren schon 9 % 10+-Spiele, bei 5,8 Toren 7 %, bei 5,6 Toren 6 %.
- 10+-Spiele sind meist knapp (Ø 3 Tore Abstand) und treten bei gleich starken Teams ebenso auf (L1: 8,8 % bei Stärkeabstand < 1).
- Folgerung: kein eigener Torflut-Mechanismus; die 10+-Quote folgt dem Torniveau. Ziel ≤ 7 % in Liga 1 verlangt rund 5,6–5,7 Tore je Spiel.
- Stärkekurve: durch E2.24 in Liga 1 von 67,1 auf 63,8 %, Liga 3 von 67,4 auf 63,1 %. Grund: Kopfwerte zählen in der Engine jetzt gegen das eigene Niveau, die Stärkeanzeige (`slotRating`) zählt sie weiter absolut.

## Spielstand-Effekt (Liga 1, 1.500 Spiele je Stand, neutral, Spieltag 39; `t14-runde` 488eeeb + PEN 0,0145)

| Kennzahl | heute | Effekt ganz aus | Führung → langsam (Einsatz raus wie heute) | Führung → langsam, Einsatz nur im Angriff raus |
|---|---|---|---|---|
| Tore je Spiel | 6,12 | 5,88 | 6,09 | 6,05 |
| 10+ Tore | 10,9 % | **7,1 %** | 10,0 % | **8,9 %** |
| Verlängerung | 18,5 % | 15,6 % | 19,5 % | 20,1 % |
| 1 Tor Unterschied | 42,6 % | 37,3 % | 42,4 % | 43,9 % |
| 3+ Tore Unterschied | 35,2 % | 40,5 % | 36,1 % | 35,2 % |
| Siege nach 2+ Toren Rückstand | 11,5 % | 9,3 % | 10,9 % | 12,1 % |
| Schlussdrittel des Zurückliegenden | −0,22 | −0,44 | −0,18 | −0,12 |
| +1 Stärkepunkt | 61,7 % | 61,9 % | 61,8 % | 61,6 % |

Strafminuten nach PEN 0,0145: 6,9 je Team (vorher 5,8). Signifikant gegen heute: „aus“ bei allen ★-Werten; „nur Angriff“ bei 10+ (−2,1). Rohdaten `sim-ergebnisse/t14-2d-spielstand` (Cloud).
