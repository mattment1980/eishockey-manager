# K-22 – Auftrag: fertigstellen und deployen (Weg B, Matthias 27.12.2026)

Für den Bau-Chat K-22. Ziel: K-22 zügig online bringen, mit sauberem Stand und nach der Regel „Regressionsprüfung“ (`CLAUDE.md`, Wirkungsprüfung 6). Danach nimmt der Runde-Chat T-14 Schicht 5 mit dem Freigabelauf auf `main` wieder auf.

## Ablauf

1. **Sammelbau 3** nur mit dem, was entschieden ist: Schulden (L81, L82, B-51) und, falls bis dahin entschieden, O-124 (Sponsorenboni). Keine neuen Themen aufmachen; alles Weitere geht in Schicht 5.
2. **Wirkungsprüfung** für Sammelbau 3 (Tabelle Wert → Stelle → Folge → Kennzahl).
3. **Ein Bestätigungslauf** auf denselben vier Welten wie S5-L3 (2026–2029 × 12 Saisons), Vergleich mit S5-L3 und Regressionsdatei gegen Schicht 4. Vorher Matthias fragen (Laptop, `laptop-rechnen.md`).
4. **`pnpm check:full`** grün, danach `--save` als neue Basis.
5. **Review-Chat** prüft K-22 (Fahrplan in `docs/t14-laufplan.md`, Schritt 2); Befunde anpassen.
6. **Regression:** Die Verschiebungen gegen Schicht 4 (Tabelle unten, mit den Zahlen aus dem Bestätigungslauf aktualisiert) gehen bewusst offen online; Klärung und Justierung erst nach den fehlenden Schicht-5-Themen (Fahrplan Schritt 6, Matthias 27.12.2026).
7. **Rücksprungzweig** `release/vX` auf den Stand von `main` davor, dann Merge `k22-ki` → `main` erst auf Matthias’ „Deploy“. CHANGELOG mit Paket-Kennung, Backlog, `uebergabe.md`.
8. **Danach:** Fahrplan in `docs/t14-laufplan.md` ab Schritt 4 (fehlende Schicht-5-Themen, Regression, Abnahme). K22-Schalter erst nach der Freigabe von Schicht 5 abbauen.

## Entscheidungsvorlage: Regression gegen Schicht 4 (Stand S5-L3)

Basis `t14-s4-l2`, Welten 2026–2029, erste 11 Saisons: **142 von 385 Zeilen verschoben, 33 mit schlechterer Ampel** (`docs/t14-daten/S5-L3/regression.md`). Bei so vielen Zeilen liegt rund jede zwanzigste zufällig außerhalb des Intervalls.

**Muster (Begleit-Chat 27.12.2026, noch nicht belegt):** Die Engine ist unverändert, aber die Ligen sind schwächer geworden (Durchschnittsstärke Liga 1 −0,13, Liga 2 −0,40, Liga 3 −0,54; Drift jetzt nahe 0 statt +0,8 in Liga 2/3). Dazu mehr Tore, schlechtere Fangquote, mehr Scorer in Liga 1 und ein seltener siegender Hauptrunden-Erster. Vermutung: Die Kaderbildung von K-22 verteilt Stärke anders (Stars, Torhüter). Das ist eine Frage für Schicht 5, nicht für die Engine.

**Lücke:** Basen für Schicht 2 und 3 gibt es noch nicht (A-89); verglichen wird nur gegen Schicht 4, die Schicht 2 und 3 mit enthält.

| Bereich | Kennzahl | Liga | Basis | Jetzt | Unterschied (Intervall) | Ziel | Grund |
|---|---|---|---|---|---|---|---|
| Spiel | Tore pro Spiel | Liga 1 | 5,77 (grün) | 6,41 (gelb) | 0,63 (0,43 bis 0,83) | 5.7 bis 6.4 | Ampel, Wert |
| Spiel | Spiele mit 10+ Toren | Liga 1 | 7,72 (grün) | 12,10 (gelb) | 4,38 (2,30 bis 6,47) | höchstens 10 | Ampel, Wert |
| Spiel | Torhüterwechsel | Liga 1 | 9,07 (grün) | 13,43 (gelb) | 4,36 (2,61 bis 6,11) | 6 bis 12 | Ampel, Wert |
| Spiel | Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 90,51 (grün) | 89,63 (gelb) | -0,88 (-1,52 bis -0,25) | 90.2 bis 91 | Ampel, Wert |
| Spiel | Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,39 (grün) | 90,19 (gelb) | -0,20 (-0,71 bis 0,30) | 90.2 bis 91 | Ampel |
| Ausgeglichenheit | Siegchance bei +3 Stärkepunkten | Liga 3 | 87,97 (grün) | 88,39 (gelb) | 0,42 (-2,08 bis 3,08) | 85 bis 88 | Ampel |
| Ausgeglichenheit | Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 77,15 (grün) | 81,13 (gelb) | 3,98 (-0,28 bis 8,24) | 70 bis 80 | Ampel |
| Ausgeglichenheit | Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 72,50 (grün) | 60,00 (rot) | -12,50 (-45,30 bis 20,30) | 70 bis 100 | Ampel |
| Playoffs | Playoff-Serien, die der schlechter Platzierte gewinnt | Liga 1 | 31,43 (gelb) | 36,43 (rot) | 5,00 (-5,25 bis 15,25) | 20 bis 30 | Ampel |
| Playoffs | Hauptrunden-Erster wird Meister | Liga 1 | 45,00 (grün) | 20,00 (rot) | -25,00 (-52,56 bis 2,56) | 30 bis 60 | Ampel |
| Playoffs | Hauptrunden-Erster wird Meister | Liga 2 | 35,00 (grün) | 45,00 (gelb) | 10,00 (-40,31 bis 60,31) | 10 bis 40 | Ampel |
| Fitness und Verletzungen | P-25 Fitness am Spieltag (Kondition × Frische) | Liga 2 | 68,34 (grün) | 67,85 (gelb) | -0,49 (-0,63 bis -0,36) | 68 bis 72 | Ampel, Wert |
| Fitness und Verletzungen | P-25 Frische am Spieltag (Ø) | Liga 3 | 88,11 (grün) | 87,80 (gelb) | -0,31 (-0,35 bis -0,27) | 88 bis 93 | Ampel, Wert |
| Spielstatistik | Schussquote | Liga 1 | 9,91 (grün) | 10,82 (gelb) | 0,90 (0,29 bis 1,52) | 9.5 bis 10.5 | Ampel, Wert |
| Spielstatistik | Schussquote | Liga 2 | 10,35 (grün) | 10,90 (gelb) | 0,56 (-0,02 bis 1,13) | 9 bis 10.5 | Ampel |
| Spielstatistik | Überzahl-Gelegenheiten je Team und Spiel | Liga 1 | 3,00 (grün) | 3,38 (gelb) | 0,39 (-0,04 bis 0,82) | 2.8 bis 3.3 | Ampel |
| Spielstatistik | Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,12 (grün) | 3,38 (gelb) | 0,26 (-0,11 bis 0,62) | 3.1 bis 3.3 | Ampel |
| Spielstatistik | Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,27 (grün) | 3,56 (gelb) | 0,29 (-0,12 bis 0,70) | 3.1 bis 3.3 | Ampel |
| Spielstatistik | Überzahlquote (Liga) | Liga 3 | 19,15 (grün) | 18,42 (gelb) | -0,73 (-1,29 bis -0,16) | 19 bis 22 | Ampel, Wert |
| Spielstatistik | Anteil der Tore von Verteidigern | Liga 2 | 15,13 (grün) | 16,06 (gelb) | 0,93 (-2,94 bis 4,80) | 14 bis 16 | Ampel |
| Spielstatistik | Anteil der Tore von Verteidigern | Liga 3 | 15,76 (grün) | 17,68 (rot) | 1,92 (-0,78 bis 4,63) | 14 bis 16 | Ampel |
| Spielstatistik | Topscorer, Punkte (52 Spiele) | Liga 1 | 72,05 (grün) | 78,05 (gelb) | 6,00 (0,53 bis 11,47) | 55 bis 75 | Ampel, Wert |
| Spielstatistik | Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 56,77 (grün) | 63,20 (rot) | 6,44 (1,46 bis 11,41) | 47 bis 57 | Ampel, Wert |
| Spielstatistik | Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 9,75 (grün) | 15,86 (rot) | 6,11 (1,50 bis 10,72) | 3 bis 10 | Ampel, Wert |
| Spielstatistik | Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 25,73 (grün) | 36,95 (rot) | 11,23 (8,18 bis 14,27) | 20 bis 30 | Ampel, Wert |
| Spielstatistik | Torjäger, Tore (52 Spiele) | Liga 3 | 36,00 (grün) | 34,49 (gelb) | -1,51 (-5,55 bis 2,53) | 35 bis 38 | Ampel |
| Spielstatistik | Spieler mit 20+ Toren (14 Teams) | Liga 1 | 17,27 (grün) | 24,41 (rot) | 7,14 (2,88 bis 11,40) | 12 bis 19 | Ampel, Wert |
| Spielstatistik | Bester Verteidiger, Punkte (52 Spiele) | Liga 1 | 48,91 (grün) | 54,30 (rot) | 5,39 (-10,99 bis 21,77) | 45 bis 50 | Ampel |
| Zuschauer | Auslastung der Heimspiele | Liga 1 | 90,27 (gelb) | 91,73 (rot) | 1,46 (1,13 bis 1,80) | 78 bis 86 | Ampel, Wert |
| Finanzen | Jahresüberschuss in % vom Umsatz | Liga 3 | 1,19 (grün) | -0,37 (gelb) | -1,56 (-2,37 bis -0,74) | 0 bis 2 | Ampel, Wert |
| Finanzen | Vereine mit Verlust in der Saison (Anteil) | Liga 1 | 38,96 (grün) | 53,25 (gelb) | 14,29 (5,81 bis 22,76) | höchstens 50 | Ampel, Wert |
| Finanzen | Vereine mit Verlust in der Saison (Anteil) | Liga 2 | 42,53 (grün) | 51,95 (gelb) | 9,42 (5,16 bis 13,68) | höchstens 50 | Ampel, Wert |
| Finanzen | Mäzen steigt aus, pro Welt (je 10 Saisons) | alle Ligen | 0,45 (grün) | 1,59 (gelb) | 1,14 (-1,85 bis 4,12) | höchstens 1 | Ampel |

## Vorschlag zur späteren Justierung (Fahrplan Schritt 6, Matthias entscheidet)

- **Spiel und Spielstatistik** (Tore, 10+-Tore-Spiele, Torhüterwechsel, Fangquote, Scorer, Schussquote, Überzahl): neue Basis für den Deploy, Ursache als erste Frage im Freigabelauf von Schicht 5 (Kaderbildung, Torhüter).
- **Playoffs und Ausgeglichenheit** (Hauptrunden-Erster wird Meister, Überraschungen, Schlusslicht, Top 4 gegen Bottom 4): wie oben; breite Intervalle, Bestätigungslauf abwarten.
- **Finanzen** (Verlust Liga 1/2, Überschuss Liga 3, Mäzen): gehört zur Schulden-Korrektur in Sammelbau 3; nach dem Bestätigungslauf neu ansehen.
- **Fitness** (Frische Liga 3, Fitness Liga 2): klein; vermutlich Folge schwächerer Kader mit mehr Einsatz der Ersten; neue Basis.
- **Zuschauer Liga 1** (91,7 %, Ziel 78–86): schon vorher gelb (90,3), gehört zu Schicht 6.
