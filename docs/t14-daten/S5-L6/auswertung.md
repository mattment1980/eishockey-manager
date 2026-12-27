# S5-L6 – Auswertung (27.12.2026)

Stand `k22-ki` 61f969a8 (A-124 bis A-129), Welten 2026–2029 × 15 Saisons, Laptop, Probe sauber, Ende Code 0, Dauerprüfungen ohne Befund. Vergleich mit dem direkten Vorgänger S5-L5 auf denselben Welten, **erste 12 Saisons, beide Läufe mit den neuen Prüfregeln** (`vergleich-s5-l5.txt`, alle Zeilen). Saison 1 zählt nicht. Vier Welten sind grob.

**Ampeln (gleiche Regeln):** rot 8 → 12, gelb 48 → 49, grün 382 → 378; über alle 15 Saisons rot 9. Keine der Zeilen, die neu rot sind, hebt sich sicher vom Zufall ab.

## Wirkung

| Teil | Wert (Liga 1 / 2 / 3) | S5-L5 | S5-L6 | alle 15 | Urteil |
|---|---|---|---|---|---|
| A-124 | nach dem Ausgleich am Saisonende wieder im Minus | 81 / 71 / 50 % | 64 / 54 / 34 % | 62 / 51 / 38 % | wirkt |
| | Ergebnis ohne Zuschuss im Ausgleichsjahr, vom Umsatz | −3,5 / −2,5 / −0,1 % | −1,0 / −0,2 / +2,0 % | −1,3 / −0,2 / +1,5 % | wirkt, in allen vier Welten besser |
| | Mäzenvereine tief im Minus (über 8 % vom Umsatz) | 5,6 / 6,8 / 9,6 % | 3,1 / 2,8 / 1,4 % | 3,8 / 3,4 / 3,0 % | wirkt; einzeln nur Liga 2 gesichert |
| | Zahlungen des Mäzens | 95, 29,5 Mio. | 88, 21,4 Mio. | 123, 30,0 Mio. | kleiner |
| | längste Strecke mit Ausgleich | 8 Jahre | 5 Jahre | 5 Jahre | besser |
| | Mäzenvereine mit Bau im Sommer | 20 / 16 / 11 % | 17 / 14 / 12 % | 15 / 14 / 10 % | kleine Nebenfolge |
| A-125 | Ausstiege nach einer Bitte | 2 | 0 | 0 | Soll erreicht |
| | Ausstiege insgesamt | 7 | 0 | 0 | siehe unten |
| | Bitten | 16 | 6 | 15 | seltener |
| | Vereinsmonate in Sparstufe 2 | 2,5 / 3,8 / 6,8 % | 2,7 / 4,3 / 7,2 % | 2,9 / 3,8 / 7,7 % | im Ziel (≤ 5 / 10 / 10) |

**Ausstiege 0:** in den Endwelten nachgezählt, kein Mäzen ist weg (tiefste Stimmung 21, eine Welt). Fünf der sieben Ausstiege in S5-L5 fielen auf den Saisonwechsel, dort greift A-125 nicht direkt; sie fehlen, weil weniger und kleinere Zahlungen die Stimmung schonen. Der Ausstieg ist damit selten geworden, die Regel gibt es weiter.

## Nur Messung

- **A-126:** 956 freie Plätze am 1. September (1,6 % aller Plätze), Gründe: Budget 64 %, nicht gesucht 19 %, kein Kandidat 10 %, Absage des Spielers 6 %. Weiter rot, Entscheidung zur Grenze offen.
- **A-127:** Etats +6,2 / −9,0 / −3,0 %, Gehälter −3,1 / −18,5 / −7,8 %, alle grün, auch über 15 Saisons (+6,4 in Liga 1). O-127 damit geschlossen.
- **A-128:** 25,0 / 9,1 / 6,8 %, grün; Liga 1 genau auf der Grenze, über 15 Saisons 21,4 %.
- **A-129:** Liga 3 −0,29 % ab Saison 7, −0,12 % über alle 15; grün.

## Neu rot (erste 12 Saisons)

| Wert | S5-L5 | S5-L6 | alle 15 | Einordnung |
|---|---|---|---|---|
| Absteiger in Liga 3 im ersten Jahr in Sparstufe 2 (≤ 20 %) | 13,6 | 27,3 | 25,0 gelb | 6 → 12 von 44; alle 12 sind Vereine ohne Mäzen, also nicht direkt von A-124/A-125; sehr breites Intervall → O-131 |
| 5-Sterne-Talente verschwunden (0) | 0 | 1 | 1 | ein Fall von 8.127, Welt 2027, Saison 2027; Ursache offen → O-130 |
| Spieler ab Stärke 13, letzte Saison ÷ Saison 3 (0,9–1,1) | 1,13 | 1,20 | 1,22 | war schon gelb, wächst langsam → O-132 |
| Pre-Playoffs, die der schlechter Platzierte gewinnt, Liga 3 (40–60 %) | 41,5 | 34,7 | 38,4 gelb | Zufall möglich |
| Bester Verteidiger, Liga 1 (45–50) | 52,4 | 53,8 | 54,9 | gehört zu O-128, Schicht 5 |
| Zusagen über dem doppelten Marktpreis, Liga 1 (≤ 1 %) | 1,23 | 1,25 | 1,13 gelb | unverändert, Ampelgrenze |

Weiter rot: Punkte und Tore in Liga 1 (O-128), Auslastung Liga 2, Geld der Liga 3 (−0,8 % je Saison, über 15 Saisons −0,6 gelb; vorwiegend Abbau der Startpolster). Nicht mehr rot: Ausreißer-Serie Liga 1 (13,6 → 2,3 %), 40+ Punkte Liga 3.

**Sicher verschoben mit Ziel:** Siegchance bei +1 und +3 Stärke in Liga 3 (66,3 und 88,4 %, knapp über dem Band, über 15 Saisons grün); die Engine ist unverändert. Von 725 Zeilen liegt rund jede zwanzigste zufällig außerhalb.

## Regression gegen Schicht 4

146 von 385 Zeilen verschoben, 18 mit schlechterer Ampel (S5-L5: 146 und 28). Ein Teil des Rückgangs kommt von den angepassten Zielen (A-123), nicht vom Spiel. Die 18: Tore, Torhüter und Scorer in Liga 1 (O-128), Schussquote, Spiele mit 10+ Toren in Liga 3, Finanzen (Verlust Liga 1 und 2, Überschuss Liga 3), Auslastung Liga 2, Pre-Playoffs Liga 1, Siegchance bei +3 in Liga 3.

## Nicht geprüft

- Verein des Managers mit Mäzen und Minus, Meldung und Fenster im Browser.
- Einzelwirkung von A-124 und A-125: Ein gemeinsamer Lauf trennt sie nicht.
- Ursache des verschwundenen 5-Sterne-Talents; dafür müsste Welt 2027 bis 2027 nachgespielt werden.
- `simlab eichen`, neue Fingerabdruck-Basis (`check:full --save`).
