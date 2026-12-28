# K-22 – Auftrag: fertigstellen und deployen (Weg B, Matthias 27.12.2026)

Für den Bau-Chat K-22. Ziel: K-22 zügig online bringen, mit sauberem Stand und nach der Regel „Regressionsprüfung“ (`CLAUDE.md`, Wirkungsprüfung 6). Danach nimmt der Runde-Chat T-14 Schicht 5 mit dem Freigabelauf auf `main` wieder auf.

## Ablauf

1. **Sammelbau 3** nur mit dem, was entschieden ist: Schulden (L81, L82, B-51) und, falls bis dahin entschieden, O-124 (Sponsorenboni). Keine neuen Themen aufmachen; alles Weitere geht in Schicht 5.
2. **Wirkungsprüfung** für Sammelbau 3 (Tabelle Wert → Stelle → Folge → Kennzahl).
3. **Ein Bestätigungslauf** auf denselben vier Welten wie S5-L3 (2026–2029 × 12 Saisons), Vergleich mit S5-L3 und Regressionsdatei gegen Schicht 4. Vorher Matthias fragen (Laptop, `laptop-rechnen.md`).
4. **`pnpm check:full`** grün, danach `--save` als neue Basis.
5. **Review-Chat** prüft K-22 (Laufplan `docs/t14-laufplan.md`, Zeile R-K22); Befunde anpassen.
6. **Regression:** Die Verschiebungen gegen Schicht 4 (Tabelle unten, mit den Zahlen aus dem Bestätigungslauf aktualisiert) gehen bewusst offen online; Klärung und Justierung erst nach den fehlenden Schicht-5-Themen (Laufplan Zeile H5-R, Matthias 27.12.2026).
7. **Rücksprungzweig** `release/vX` auf den Stand von `main` davor, dann Merge `k22-ki` → `main` erst auf Matthias’ „Deploy“. CHANGELOG mit Paket-Kennung, Backlog, `uebergabe.md`.
8. **Danach:** Laufplan `docs/t14-laufplan.md` ab Zeile H-K22 (fehlende Schicht-5-Themen, Regression, Abnahme). K22-Schalter erst nach der Freigabe von Schicht 5 abbauen.

## Entscheidungsvorlage: Regression gegen Schicht 4 (Stand S5-L5)

Basis `t14-s4-l2`, Welten 2026–2029, erste 11 Saisons: **146 von 385 Zeilen verschoben, 28 mit schlechterer Ampel** (`docs/t14-daten/S5-L5/regression.md`; S5-L3: 142 und 33). Bei so vielen Zeilen liegt rund jede zwanzigste zufällig außerhalb des Intervalls.

**Muster (Begleit-Chat 27.12.2026, Zahlen aus S5-L3, noch nicht belegt):** Die Engine ist unverändert, aber die Ligen sind schwächer geworden (Durchschnittsstärke Liga 1 −0,13, Liga 2 −0,40, Liga 3 −0,54; Drift jetzt nahe 0 statt +0,8 in Liga 2/3). Dazu mehr Tore, schlechtere Fangquote, mehr Scorer in Liga 1 und ein seltener siegender Hauptrunden-Erster. Vermutung: Die Kaderbildung von K-22 verteilt Stärke anders (Stars, Torhüter). Das ist eine Frage für Schicht 5, nicht für die Engine.

**Lücke:** Basen für Schicht 2 und 3 gibt es noch nicht (A-89); verglichen wird nur gegen Schicht 4, die Schicht 2 und 3 mit enthält.

| Bereich | Kennzahl | Liga | Basis | Jetzt | Unterschied (Intervall) | Ziel | Grund |
|---|---|---|---|---|---|---|---|
| Spiel | Spiele mit 10+ Toren | Liga 1 | 7,72 (grün) | 12,03 (gelb) | 4,31 (1,56 bis 7,07) | höchstens 10 | Ampel, Wert |
| Spiel | Torhüterwechsel | Liga 1 | 9,07 (grün) | 12,33 (gelb) | 3,26 (0,65 bis 5,86) | 6 bis 12 | Ampel, Wert |
| Spiel | Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 90,51 (grün) | 89,55 (gelb) | -0,97 (-1,52 bis -0,43) | 90.2 bis 91 | Ampel, Wert |
| Spiel | Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,39 (grün) | 90,08 (gelb) | -0,31 (-0,95 bis 0,30) | 90.2 bis 91 | Ampel |
| Ausgeglichenheit | Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 72,50 (grün) | 62,50 (gelb) | -10,00 (-32,50 bis 12,50) | 70 bis 100 | Ampel |
| Ausgeglichenheit | Saisons mit Ausreißer-Serie (über 17 Niederlagen in Liga 1, über 22 in Liga 2 und 3) | Liga 1 | 2,50 (grün) | 15,00 (rot) | 12,50 (-7,52 bis 32,52) | höchstens 10 | Ampel |
| Fitness und Verletzungen | P-25 Fitness am Spieltag (Kondition × Frische) | Liga 2 | 68,34 (grün) | 67,72 (gelb) | -0,62 (-0,82 bis -0,42) | 68 bis 72 | Ampel, Wert |
| Fitness und Verletzungen | P-25 Frische am Spieltag (Ø) | Liga 3 | 88,11 (grün) | 87,77 (gelb) | -0,34 (-0,37 bis -0,31) | 88 bis 93 | Ampel, Wert |
| Fitness und Verletzungen | P-25 Spieltage mit vier und mehr Verletzten | Liga 3 | 10,66 (grün) | 12,37 (gelb) | 1,71 (0,68 bis 2,74) | höchstens 12 | Ampel, Wert |
| Spielstatistik | Schussquote | Liga 1 | 9,91 (grün) | 10,93 (gelb) | 1,02 (0,47 bis 1,57) | 9.5 bis 10.5 | Ampel, Wert |
| Spielstatistik | Schussquote | Liga 2 | 10,35 (grün) | 10,68 (gelb) | 0,33 (-0,14 bis 0,81) | 9 bis 10.5 | Ampel |
| Spielstatistik | Überzahl-Gelegenheiten je Team und Spiel | Liga 1 | 3,00 (grün) | 3,31 (gelb) | 0,32 (0,05 bis 0,58) | 2.8 bis 3.3 | Ampel, Wert |
| Spielstatistik | Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,12 (grün) | 3,41 (gelb) | 0,29 (0,08 bis 0,50) | 3.1 bis 3.3 | Ampel, Wert |
| Spielstatistik | Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,27 (grün) | 3,47 (gelb) | 0,20 (-0,05 bis 0,45) | 3.1 bis 3.3 | Ampel |
| Spielstatistik | Überzahlquote (Liga) | Liga 3 | 19,15 (grün) | 18,58 (gelb) | -0,57 (-1,45 bis 0,31) | 19 bis 22 | Ampel |
| Spielstatistik | Anteil der Tore von Verteidigern | Liga 2 | 15,13 (grün) | 16,52 (gelb) | 1,39 (-2,15 bis 4,94) | 14 bis 16 | Ampel |
| Spielstatistik | Anteil der Tore von Verteidigern | Liga 3 | 15,76 (grün) | 17,11 (rot) | 1,36 (-1,66 bis 4,38) | 14 bis 16 | Ampel |
| Spielstatistik | Topscorer, Punkte (52 Spiele) | Liga 1 | 72,05 (grün) | 76,23 (gelb) | 4,18 (-0,21 bis 8,57) | 55 bis 75 | Ampel |
| Spielstatistik | Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 56,77 (grün) | 62,33 (rot) | 5,57 (3,03 bis 8,11) | 47 bis 57 | Ampel, Wert |
| Spielstatistik | Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 9,75 (grün) | 16,32 (rot) | 6,57 (5,04 bis 8,09) | 3 bis 10 | Ampel, Wert |
| Spielstatistik | Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 25,73 (grün) | 37,55 (rot) | 11,82 (10,04 bis 13,60) | 20 bis 30 | Ampel, Wert |
| Spielstatistik | Torjäger, Tore (52 Spiele) | Liga 3 | 36,00 (grün) | 34,08 (gelb) | -1,92 (-5,67 bis 1,82) | 35 bis 38 | Ampel |
| Spielstatistik | Spieler mit 20+ Toren (14 Teams) | Liga 1 | 17,27 (grün) | 23,52 (rot) | 6,25 (4,26 bis 8,24) | 12 bis 19 | Ampel, Wert |
| Spielstatistik | Bester Verteidiger, Punkte (52 Spiele) | Liga 1 | 48,91 (grün) | 52,39 (gelb) | 3,48 (-4,32 bis 11,27) | 45 bis 50 | Ampel |
| Zuschauer | Auslastung der Heimspiele | Liga 2 | 84,34 (gelb) | 86,78 (rot) | 2,43 (0,18 bis 4,69) | 74 bis 82 | Ampel, Wert |
| Finanzen | Jahresüberschuss in % vom Umsatz | Liga 3 | 1,19 (grün) | -0,43 (gelb) | -1,62 (-2,27 bis -0,97) | 0 bis 2 | Ampel, Wert |
| Finanzen | Vereine mit Verlust in der Saison (Anteil) | Liga 1 | 38,96 (grün) | 55,19 (gelb) | 16,23 (11,24 bis 21,22) | höchstens 50 | Ampel, Wert |
| Finanzen | Vereine mit Verlust in der Saison (Anteil) | Liga 2 | 42,53 (grün) | 50,65 (gelb) | 8,12 (1,78 bis 14,46) | höchstens 50 | Ampel, Wert |

**Entscheidung je Wert (Matthias 27.12.2026): `k22-werte-entscheidungen.md`.** Sie geht der pauschalen Regel „bewusst offen online“ vor: Nicht akzeptierte Werte prüft zuerst der Testchat.

## Vorschlag zur späteren Justierung (Laufplan Zeile H5-R, Matthias entscheidet)

- **Spiel und Spielstatistik** (Tore, 10+-Tore-Spiele, Torhüterwechsel, Fangquote, Scorer, Schussquote, Überzahl): neue Basis für den Deploy, Ursache als erste Frage im Freigabelauf von Schicht 5 (Kaderbildung, Torhüter).
- **Playoffs und Ausgeglichenheit** (Hauptrunden-Erster wird Meister, Überraschungen, Schlusslicht, Top 4 gegen Bottom 4): wie oben; breite Intervalle, Bestätigungslauf abwarten.
- **Finanzen** (Verlust Liga 1/2, Überschuss Liga 3, Mäzen): gehört zur Schulden-Korrektur in Sammelbau 3; S5-L5: Ausstiege der Mäzene 9 → 7 in vier Welten (Kennzahl unvollständig, B-54), der Rest gehört zu O-122.
- **Fitness** (Frische Liga 3, Fitness Liga 2): klein; vermutlich Folge schwächerer Kader mit mehr Einsatz der Ersten; neue Basis.
- **Zuschauer Liga 1** (91,7 %, Ziel 78–86): schon vorher gelb (90,3), gehört zu Schicht 6.
