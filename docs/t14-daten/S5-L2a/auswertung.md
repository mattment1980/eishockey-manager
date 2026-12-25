# S5-L2a – K-22 über zehn Saisons (25.12.2026)

1 Welt (2026) × 10 Saisons, `k22-ki` efcf5521 (L1–L69, B-41 bis B-47), dazu `k22-aus` auf derselben Welt. Laptop, 21:01–21:33, Code 0. Ziel: Schwerpunkte finden, bevor S5-L2 startet. Saison 1 zählt nicht mit. Zahlen als Liga 1 / 2 / 3.
**Eine Welt:** nur grobe Ausreißer sind belastbar. Bänder beurteilt S5-L2.

## Was wirkt

| Kennzahl | ohne K-22 | mit K-22 | Ziel |
|---|---|---|---|
| Konto der vier Reichsten vom Umsatz (%) | 67 / 21 / 30 | 20 / 11 / 7 | 5–20 |
| Zuwachs aller Konten je Saison vom Umsatz (%) | 6,2 / 2,2 / 0,7 | −0,1 / −0,3 / −0,9 | 0–3 |
| Basispreis Stärke 9, 2026 → 2036 (T€) | 28 → 0 | 31 → 36 | stabil |
| Spielerbudget genutzt am 1. September (%) | – | 95 / 97 / 97 | 90–100 |

**Kein Beleg: Spreizung der Spielergehälter** (höchste ÷ niedrigste Gehaltssumme der Liga). Der Vergleich letzte Saison gegen Saison 3 (ohne K-22 +42 / +67 / +15 %, mit −29 / −12 / −19 %) hängt am Ausgangsjahr: In Liga 1 war Saison 3 mit K-22 der höchste Wert (5,5), ohne K-22 fast der niedrigste (2,7). Im Mittel der Saisons 2 bis 10 liegt sie mit K-22 höher: 4,2 / 2,9 / 5,4 gegen 3,4 / 3,0 / 5,2 (Ziel höchstens 4).

Dauerprüfungen ohne Befund, kein Geld ohne Buchung. Finanzplan trifft: Konto gegen Plan +0,9 / −0,4 / −1,5 % vom Umsatz (Median). Gegen S5-L1b (5 Saisons) ist der Überschuss besser: −1,1 / −1,3 / −3,0 → −0,1 / −0,3 / −1,0 %.
Gegen Schicht 4 (S4-L2, Welt 2026, ebenfalls 10 Saisons, 218 Zeilen mit Ampel): 36 schlechter, 29 besser.

## Schwerpunkte

| Nr. | Befund | Zahl | Art |
|---|---|---|---|
| 1 | Zusatzpersonal wird am Saisonwechsel ohne Plan wieder eingestellt (K54, L69) | 83 von 468 Vereinssaisons; je Fall Ø 304 / 134 / 69 T€, höchstens 464 T€; bezahlt ÷ geplant 1,11 / 1,12 / 1,14 | Fehler |
| 2 | Kassen zu dünn, viele Sparstufen (K33 c, K13) | Stufe ≥ 1: 22 / 40 / 49 % der Vereinsmonate (ohne K-22 1 / 9 / 24), Stufe ≥ 2: 3 / 12 / 10 % (0 / 0 / 5); Konto im Minus 17 / 26 / 17 % | Entscheidung |
| 3 | Regelverstöße | 6 Rückkehrer nach Aufhebung (54 geprüft), 1 Kader über den Plätzen nach Austausch (32 geprüft) | Fehler, prüfen |
| 4 | Rücklage für Anträge zu klein (L68) | Rücklage ÷ bezahlt 0,69 / 0,72 / 0,51 | Kalibrierung |
| 5 | Mitte des Marktes dünnt aus (K4) | Stärke 9–10 +25 %, 11–12 −19 %, ab 13 +16 % gegen Saison 3 | beobachten in S5-L2 |
| 6 | Auf- und Absteiger | Aufsteiger halten die Klasse 44 / 56 % (Ziel 60–80 / 80–95), je 9 Fälle; Absteiger in Liga 3 bekommen 4,6 Spieler zugeteilt (Ziel ≤ 1) | wenige Fälle |
| 7 | Liga 2 und 3: engere Spiele, weniger Spitzenscorer | z. B. Torjäger 38,0 / 36,3 → 31,1 / 30,2 Tore gegen Schicht 4 | beobachten in S5-L2 |

### Zu 1: Ursache

Streicht der Plan Stellen (`plan.staffCut`), gehen sie am Saisonwechsel. Im Sommer darauf streicht der Plan nichts mehr, und `ensureStaff` (`data/generator.ts`) besetzt alle Stellen auf einmal neu. Der Plan vom Mai kennt nur das Personal, das da ist; das Geld für die neuen Stellen ist da schon für Spieler verplant. Beispiel `c-lan`, Sommer 2029: 178 T€ geplant, 629 T€ bezahlt. Fast alle Abweichungen gehen nach oben (83 von 90).

Vereine mit ungeplantem Personal verlieren in der Saison 3,8 / 2,5 / 3,2 % vom Umsatz, der Schnitt aller Vereine 0,1 / 0,3 / 1,0 %. Geplant hatten sie 3,0 / 1,2 / 1,2 % (ein Teil des Verlusts ist also gewollt). Über 105 % des Spielerbudgets am 1. September liegen in Liga 2 und 3 16 von 63 dieser Vereine, bei den übrigen 32 von 279. Im Schnitt der Liga sind die Mehrkosten samt Sozialabgaben 0,4 / 0,6 / 0,6 % vom Umsatz je Saison.

### Zu 2: erste Einordnung

Vor K-22 blieben 18–25 % des Gehaltsrahmens liegen, die Konten wuchsen. Jetzt gibt die KI ihr Geld aus; nach einem schlechten Jahr fehlt das Polster. Ein Verein unter der Untergrenze baut ein Drittel je Saison auf und steht so lange in Stufe 1. Die Zahl hängt an Punkt 1, deshalb erst danach entscheiden.

## Nicht geprüft

Manager-Verein, Oberfläche, Laden von Spielständen (B-47), andere Welten, verschiedene Meister in zehn Saisons (braucht zehn gezählte Saisons), Ursachen zu 3 bis 7 noch nicht bis in den Code verfolgt.
