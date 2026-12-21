# Lauf 1 ohne Eingriffe – Auswertung (T-14 S3 Punkt 5, 21.12.2026)

Laptop 22:05–22:50, Code `t14-runde` f495fe9. Welt-Lauf 8 × 4 (Basis `p7-fans-vorstand` = mit KI, Variante + `ohne-eingriffe`), Zerlegung Welten 11–14 × 4 (nur ohne Eingriffe); Saison 1 nicht gezählt.

## Teile der Ruhe ohne Eingriffe (Ø Welten 11–14, Beitrag × Umfeld)
| Teil | Liga 1 | Liga 2 | Liga 3 | Ursache |
|---|---|---|---|---|
| Kabine | +7 | +4 | +3 | Anlässe +4…+6 je Saison gegen Sieg/Niederlage −3…−7 |
| Vorstand | −5 | −12 | −16 | Serie −6/−6/−5, Gehalt überzogen −1,5/−6/−8, Platz +1…+2 |
| Fans | +6 | +5 | +3 | Anlässe +7/+6/+3, Lieblinge +6/+5/+5, Heimspiel +0…+2 |
| Finanzen | +5 | +4 | +4 | Stufe 0 = +20 |
| Mäzen | +2 | +1 | +2 | |
| **Ruhe** | **+14** | **+1** | **−6** | Liga 2 nur durch gegenseitigen Ausgleich nahe 0 |

Mit KI (P8, Welten 11/12) gegen ohne (dieselben Welten): Ruhe +25/+15/+6 → +17/+2/−6; Fans-Ereignisse +15…+25 → +1…+11 (O-88: der größere Teil des Überhangs kommt von KI-Aktionen, nicht vom Zufall).

## Mit KI → ohne Eingriffe (8 Welten)
| | L1 | L2 | L3 |
|---|---|---|---|
| Kipper je Liga und Saison | 0,3 → 1,3 | 1,3 → 1,9 | 2,2 → 3,3 |
| zurück (%) | 0 → 23 | 24 → 6 | 16 → 11 |
| Euphorie ≥ 20 Wochen (%) | 48 → 31 | 40 → 31 | 46 → 27 |
| Moral Ø | 67,0 → 64,5 | 63,1 → 60,8 | 59,6 → 57,0 |
| Vereine mit Moral-Hoch | 3,4 → 2,1 | 1,6 → 0,8 | 0,7 → 0,4 |

Kipper zum nächsten Start: Ruhe −9…−24, davon Vorstand −25…−30; Kabine und Fans ≈ 0.

## Gehalt gegen Rahmen (O-86)
Vereine über 100 %: L1 14 %, L2 41 %, L3 52 %, Kipper 74 % (dort 52 von 68 schon zum Saisonstart). Im Sommer sinkt der Rahmen um 4–14 %, die Gehälter nur um 0–6 %; in Liga 3 etwa die Hälfte erst in der Saison durch Verpflichtungen.

## Weitere Zeilen (mit KI, voller Bericht)
Grün geworden: Moral-Drift ±0,6 (ohne Startwelt), Anlässe mit Handlung 1,7/2,2/2,4. Rot: Zuspitzen L2/L3 0,0/0,3 (Ziel 2–4), rote Frische L3 7,9 % (≤ 5; L2 5,9), gut gebaute unter den Kippern 14/36/33 % (≤ 10).
Vollvergleich 344 Zeilen: 7 echt und relevant (Auslastung L2 −2,4, L3 −5,0; rote Frische −0,8/−1,0; Rest klein), Spielbild unverändert.

## Nicht geprüft
Einzelne Anlässe; Zerlegung mit KI auf denselben vier Welten (nur 11/12 aus P8); Sommer-Kaderplanung der KI im Einzelnen.

## Spielstärke gekippter Vereine (`kipp-spielstaerke.ts`, Welten 11–14 × 4, ohne Eingriffe, Laptop 23:07–23:16)
Zustand = Tagesstärke minus Nennstärke der Aufstellung. Nur Wochen mit eigenem Spiel (66 Kipp-Phasen; die Zerlegung zählt auch spielfreie Wochen, 105). „Siege gegen Erwartung“ enthält Auswahl (wer verliert, kippt) und ist keine reine Wirkung.

| Gruppe | Liga | Team-Spiele | Ruhe | Zustand (Pkt) | davon Moral | Form | Ø Moral | Ø Form | Siege gegen Erwartung (Pp) |
|---|---|---|---|---|---|---|---|---|---|
| kipp | alle | 1864 | -56 | -0.24 | -0.10 | -0.14 | 50.3 | 40.8 | -8.4 |
| kipp | 1 | 116 | -53 | -0.15 | -0.03 | -0.12 | 55.9 | 39.7 | -5.3 |
| kipp | 2 | 689 | -58 | -0.23 | -0.08 | -0.14 | 52.4 | 40.8 | -10.3 |
| kipp | 3 | 1059 | -56 | -0.25 | -0.13 | -0.14 | 48.3 | 40.9 | -7.5 |
| davor | alle | 758 | -31 | -0.11 | -0.09 | -0.05 | 52.4 | 45.9 | -12.0 |
| davor | 1 | 80 | -28 | -0.06 | -0.02 | -0.06 | 56.6 | 44.4 | -13.9 |
| davor | 2 | 284 | -31 | -0.12 | -0.08 | -0.07 | 53.9 | 45.0 | -14.1 |
| davor | 3 | 394 | -31 | -0.10 | -0.10 | -0.03 | 50.4 | 46.8 | -10.1 |
| mitte | alle | 14176 | 0 | +0.07 | +0.01 | +0.03 | 59.5 | 48.6 | -0.0 |
| mitte | 1 | 3683 | 3 | +0.11 | +0.07 | -0.00 | 63.5 | 47.4 | -0.5 |
| mitte | 2 | 3798 | -0 | +0.09 | +0.02 | +0.03 | 60.6 | 48.4 | +0.4 |
| mitte | 3 | 6695 | -1 | +0.04 | -0.03 | +0.04 | 56.8 | 49.3 | -0.0 |
| euphorie | alle | 2601 | 54 | +0.39 | +0.17 | +0.20 | 70.5 | 55.7 | +7.8 |
| euphorie | 1 | 1270 | 57 | +0.42 | +0.19 | +0.19 | 71.6 | 55.8 | +6.7 |
| euphorie | 2 | 672 | 52 | +0.36 | +0.14 | +0.20 | 69.1 | 55.8 | +6.9 |
| euphorie | 3 | 659 | 50 | +0.38 | +0.16 | +0.21 | 69.6 | 55.2 | +11.0 |

Kipp gegen Mittelfeld ≈ −0,31 Punkte ≈ −4 Pp Siegchance (14 Pp je Punkt). Vor dem Kippen: 12 Pp unter Erwartung bei fast normalem Zustand – Auslöser sind die Ergebnisse, der Zustand verstärkt danach.
