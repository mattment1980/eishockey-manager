# Lauf S7-L1: Paket A „Talente und Markt“

Stand: 2.1.2027, 0:50 · Code `t14-schicht7` 98cb8d5 · 8 Welten (2026 bis 2033) × 15 Saisons, reine KI-Welt, dieselben Welten in allen Ständen · Dauerprüfungen ohne Befund

Stände: `vorher` (= online, Basis), `paket-a`, `ohne-lueckenfueller` (Paket A ohne 3.5).

## Ergebnis

Paket A erfüllt seinen Hauptzweck (Drift, Abstand der Ligen, Preise). Drei Stopp-Grenzen sind gerissen: P1, P2 und knapp P8. Dazu ein neuer Nebeneffekt: abgehängte Aufsteiger in Liga 1.

| # | Kennzahl | online | Paket A | ohne 3.5 | erwartet | Urteil |
|---|---|---|---|---|---|---|
| P1 | Talente Liga 3 steigen auf | 38 % | 44 % | 43 % | ab 60 % | **Stopp (unter 50)** |
| P2 | gehen zu einem anderen Drittligisten | 36 % | 32 % | 33 % | höchstens 15 % | **Stopp (über 25)** |
| P3 | Abstand Liga 1 zu 2, Änderung | −0,35 | −0,10 | −0,07 | −0,15 bis +0,2 | erfüllt |
| P4 | Stärke der Welt, Änderung | +0,44 | +0,18 | +0,18 | −0,1 bis +0,4 | erfüllt |
| P5 | Spieler ab 13, letzte ÷ Saison 3 | 1,27 | 1,13 | 1,12 | 0,9 bis 1,15 | erfüllt |
| P6 | typischer Preis zum Budget, Liga 1 / 2 / 3 | 1,01 / 0,94 / 0,96 | 1,01 / 0,99 / 1,04 | 1,04 / 1,00 / 1,05 | ±10 % | erfüllt |
| P7 | Abschlüsse mit ≥ 2 Bietern, Änderung, Punkte | −0,3 / −4,2 / −3,6 | −0,8 / −4,4 / −0,5 | +0,5 / −4,4 / −0,2 | bleibt (Stopp −5) | erfüllt, Liga 2 knapp |
| P8 | Spielerbudget genutzt | 92,0 / 94,6 / 94,2 % | 89,7 / 93,1 / 93,8 % | 90,4 / 93,2 / 94,3 % | ab 92 % | **Liga 1 Stopp (unter 90), knapp** |
| P9 | Eigengewächse Liga 3 | 1,1 | 2,1 | 2,2 | 1 bis 2 | knapp darüber |
| P10 | U23-Plätze leer, Liga 1 / 2 | 0,1 / 0,3 % | 0,1 / 0,3 % | 0,1 / 0,3 % | höchstens 2 % | erfüllt |
| P11 | unterstes Zehntel, Änderung | +0,0 / +0,6 / +0,4 | +0,1 / +0,5 / +0,4 | +0,1 / +0,5 / +0,4 | ±0,3 | Liga 2 und 3 darüber, kein Stopp |
| P12 | Neuzugänge je Verein, Liga 1 | 7,5 | 7,8 | 7,8 | höchstens +15 % | erfüllt |

P1 und P2 messen ab der geltenden Grenze (online 9,5, Paket A rund 9,0) alle unter 31; die Stände sind dort nicht direkt vergleichbar.

## Lückenfüller (3.5)

Kein Unterschied außerhalb der Messungenauigkeit, weder nützlich noch schädlich. Auch nicht die Ursache der abgehängten Aufsteiger (66 % mit, 68 % ohne).

## Abgehängter Letzter in Liga 1

Saisons mit Abstand ab 1,0 zum Schnitt der fünf Vereine davor: 36 % → 66 % (ohne 3.5: 68 %). 77 von 79 Fällen Aufsteiger. Ihr Kader war schon im Jahr davor in Liga 2 schwächer (10,74 → 10,43) und wächst im Sommer weniger (+0,27 → +0,14). Rund zwei Drittel kommen also aus der schwächeren Liga 2, ein Drittel aus dem Sommermarkt. Klassenerhalt der Aufsteiger 47 → 40 % (nicht unterscheidbar). Lösung: Konzept 3.9.

## Talente der Liga 3 bis 24 Jahre, nächster Vertrag (Paket A)

| Stärke | Fälle | steigt auf | anderer Drittligist | bleibt |
|---|---|---|---|---|
| 8,5 bis 9,0 | 4.221 (online 2.007) | 41 % | 44 % | 16 % |
| 9,0 bis 9,5 | 1.191 | 55 % | 37 % | 8 % |
| 9,5 bis 10,0 | 385 | 75 % | 22 % | 3 % |

- Der Zug nach oben wirkt bei den Starken. Die Masse liegt bei 8,5 bis 9,0: zu schwach für Liga 2 (Schnitt 10,0).
- 75 % der Seitwärtswechsel liegen im Juli (online 48 %): Das Nein vor Juni wirkt, danach greift der Notfall.
- Beim eigenen Verein verlängern nur noch 16 % (online 34 %): Er hat im Winter schon Ersatz verpflichtet.
- Die vorhandene Ausstiegsklausel hilft nicht: Sie gilt erst ab Stärke 13, wird ausgewürfelt, und der Spieler verlässt das Spiel.

## Schlechtere Ampel gegen online, außerhalb der Messungenauigkeit (Paket A)

- Spielerbudget genutzt Liga 1 (P8)
- Preisdrift Stärke 11 bis 13 Liga 1: +0,9 → +2,2 % je Jahr (gelb)
- Preisabstand der Spielergruppen bei Stärke 11: 1,42 → 1,68 (rot), Ausländer und Verteidiger werden teurer

Weitere Ampelwechsel liegen innerhalb der Messungenauigkeit (u. a. Schlusslicht ab 0,7 Punkten 71 → 53 %, Konto der vier Reichsten 22,6 → 27,5 %).

## Regression

`regression.md` vergleicht die Basis des Laufs, also den Stand **online**, mit den Schichten 4 bis 6: Ampel schlechter in 0 / 8 / 7 Zeilen, keine davon durch Paket A. Für Paket A selbst steht der Vergleich gegen die eingefrorenen Basen noch aus; er folgt am endgültigen Stand.

## Nachtrag 2:10: Einzelberichte

- Lauf sauber beendet (Ende Code 0, 2:05). Zustand der Spieler, Stimmung, Vorstand, Verletzungen und Spielbild sind mit Paket A praktisch gleich (`schicht3.md`).
- Der abgehängte Letzte zeigt sich auch in der Tabelle der Liga 1: Erster minus Letzter 1,38 → 1,45 Punkte je Spiel, längste Niederlagenserie 12,0 → 13,4. Liga 2 wird enger (1,19 → 1,11; 11,1 → 10,2).
- Excel (Stand online): 70 grün, 16 gelb, 8 rot, 5 nur beobachtet. Eine Regelprüfung verletzt: ein Verein plante mehr als 0,5 über seiner wirklichen Stärke; der Fall liegt im Online-Stand, nicht an Paket A.
- Der Zustandsbericht brauchte über eine Stunde, weil er alle Zielzeilen je Tabellenzelle neu rechnete. Behoben auf `t14-schicht7` 389f820 (gleiche Ausgabe, rund 14-mal schneller in der Probe).

## Nicht geprüft

- Welt mit Manager; Saisons nach 15.
- Regression von Paket A gegen die Basen der Schichten 4 bis 6.
- Excel, `monitor.md` und `regression.md` zeigen nur die Basis des Laufs (online), nicht Paket A.
- Anteil von Entwicklungsgrenze, starken Ausländern und Übernahme am schwächeren Kader der Aufsteiger (nicht getrennt gerechnet).
