## 1 Wiederholbarkeit

| Liga | Spiele | gleicher Startwert ×2 | mit/ohne Aufzeichnung | Eingabe kopiert (wie Web-Worker) | 1 Stück gegen 4 Worker | erstes Spiel nach allen anderen |
|---|---|---|---|---|---|---|
| liga1 | 600 | 600/600 | 600/600 | 600/600 | 600/600 | gleich |
| liga2 | 600 | 600/600 | 600/600 | 600/600 | 600/600 | gleich |
| liga3 | 600 | 600/600 | 600/600 | 600/600 | 600/600 | gleich |

Spieltag-Weg (Welt 2026, ab Tag 31, 14 Spieltage, 366 Spiele): gleiche Eingabe wie im Live-Spiel 366/366, gleiches Ergebnis 366/366, Tage mit abweichendem „preplayed“-Ergebnis 0.

## 2 Buchhaltung

30000 Spiele (4 Welten × 3 Ligen × Saisonstart/Spieltag 39, Hauptrunde und Playoff im Wechsel, jedes vierte mit Ereignisliste).

| Regel verletzt | Spiele | Anteil |
|---|---|---|
| Uhr läuft über das Spielende (1–10 s) | 14401 | 48,00 % |
| Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1) | 6115 | 20,38 % |
| Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0) | 4840 | 16,13 % |
| Uhr läuft über das Spielende (mehr als 10 s) | 1039 | 3,46 % |
| Spieler mit mehr Toren als Schüssen (Seite 0) | 772 | 2,57 % |
| Spieler mit mehr Toren als Schüssen (Seite 1) | 743 | 2,48 % |
| mehr Überzahltore als Überzahlspiele (Seite 1) | 27 | 0,09 % |
| mehr Überzahltore als Überzahlspiele (Seite 0) | 22 | 0,07 % |

## 3 Grenzfälle (Mannschaft A gegen ihr Spiegelbild, Liga 1, Spieltag 39)

| Fall | Spiele | Siegchance A % | Tore | Verlängerung % | hängt | Absturz | Buchhaltung (Regeln verletzt) |
|---|---|---|---|---|---|---|---|
| alle Feldspielerwerte 1 (unterer Rand) | 300 | 0,0 | 10,88 | 0,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 1 |
| alle Feldspielerwerte 200 (oberer Rand) | 300 | 100,0 | 14,68 | 0,0 | – | – | mehr Überzahltore als Überzahlspiele (Seite 0): 3; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 4; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 1; mehr Überzahltore als Überzahlspiele (Seite 1): 4 |
| alle Torhüterwerte 1 | 300 | 6,3 | 13,66 | 4,7 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 37; Spieler mit mehr Toren als Schüssen (Seite 1): 7; Spieler mit mehr Toren als Schüssen (Seite 0): 5; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 29; mehr Überzahltore als Überzahlspiele (Seite 0): 2 |
| alle Torhüterwerte 200 | 300 | 72,3 | 7,05 | 16,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 66; Spieler mit mehr Toren als Schüssen (Seite 0): 20; Spieler mit mehr Toren als Schüssen (Seite 1): 17; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 56 |
| alle Werte 1 | 300 | 0,0 | 20,05 | 0,0 | – | – | mehr Überzahltore als Überzahlspiele (Seite 0): 7; mehr Überzahltore als Überzahlspiele (Seite 1): 4 |
| alle Werte 200 | 300 | 100,0 | 13,68 | 0,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 2; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 8; mehr Überzahltore als Überzahlspiele (Seite 0): 3 |
| beide Mannschaften alle Werte 1 | 300 | 52,0 | 7,86 | 14,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 66; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 68; Spieler mit mehr Toren als Schüssen (Seite 1): 6; Spieler mit mehr Toren als Schüssen (Seite 0): 5 |
| beide Mannschaften alle Werte 200 | 300 | 48,3 | 9,94 | 13,7 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 81; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 65; Spieler mit mehr Toren als Schüssen (Seite 0): 16; Spieler mit mehr Toren als Schüssen (Seite 1): 19; mehr Überzahltore als Überzahlspiele (Seite 0): 2 |
| A alle Werte × 3, B × 0,33 | 300 | 100,0 | 59,05 | 0,0 | – | – | Eiszeit Feldspieler außerhalb 3 × 60 min bis 6 × Spieldauer (Seite 0): 39; Eiszeit Feldspieler außerhalb 3 × 60 min bis 6 × Spieldauer (Seite 1): 38; mehr Überzahltore als Überzahlspiele (Seite 0): 12; mehr Überzahltore als Überzahlspiele (Seite 1): 17 |
| Fitness 0 | 300 | 15,0 | 8,59 | 12,3 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 49; Tank außerhalb 0–100: 300; Spieler mit mehr Toren als Schüssen (Seite 0): 10; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 56; Spieler mit mehr Toren als Schüssen (Seite 1): 7 |
| Fitness 100 | 300 | 57,3 | 7,97 | 15,3 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 53; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 67; Spieler mit mehr Toren als Schüssen (Seite 0): 19; Spieler mit mehr Toren als Schüssen (Seite 1): 11; mehr Überzahltore als Überzahlspiele (Seite 1): 1 |
| Moral 0 | 300 | 37,0 | 8,26 | 14,3 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 75; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 72; Spieler mit mehr Toren als Schüssen (Seite 0): 16; Spieler mit mehr Toren als Schüssen (Seite 1): 13; mehr Überzahltore als Überzahlspiele (Seite 0): 2 |
| Moral 100 | 300 | 61,0 | 8,07 | 17,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 82; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 64; mehr Überzahltore als Überzahlspiele (Seite 0): 3; Spieler mit mehr Toren als Schüssen (Seite 0): 20; Spieler mit mehr Toren als Schüssen (Seite 1): 15 |
| Form 0 | 300 | 29,3 | 9,08 | 12,7 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 57; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 67; Spieler mit mehr Toren als Schüssen (Seite 1): 15; Spieler mit mehr Toren als Schüssen (Seite 0): 7; mehr Überzahltore als Überzahlspiele (Seite 0): 1 |
| Form 100 | 300 | 74,3 | 7,23 | 15,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 63; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 61; Spieler mit mehr Toren als Schüssen (Seite 0): 14; Spieler mit mehr Toren als Schüssen (Seite 1): 13; mehr Überzahltore als Überzahlspiele (Seite 1): 1 |
| Chemie 0 | 300 | 38,0 | 8,37 | 14,3 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 67; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 71; Spieler mit mehr Toren als Schüssen (Seite 0): 9; Spieler mit mehr Toren als Schüssen (Seite 1): 19; mehr Überzahltore als Überzahlspiele (Seite 0): 1 |
| Chemie 100 | 300 | 57,3 | 8,13 | 18,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 76; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 49; Spieler mit mehr Toren als Schüssen (Seite 0): 19; Spieler mit mehr Toren als Schüssen (Seite 1): 16 |
| Taktik-Eingespieltheit 0 | 300 | 42,7 | 8,21 | 17,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 77; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 51; Spieler mit mehr Toren als Schüssen (Seite 1): 7; Spieler mit mehr Toren als Schüssen (Seite 0): 11; mehr Überzahltore als Überzahlspiele (Seite 1): 1 |
| Taktik-Eingespieltheit 100 | 300 | 48,3 | 8,30 | 17,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 71; Spieler mit mehr Toren als Schüssen (Seite 0): 20; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 72; Spieler mit mehr Toren als Schüssen (Seite 1): 28; mehr Überzahltore als Überzahlspiele (Seite 0): 1 |
| Fitness, Moral, Form, Chemie, Eingespieltheit 0 | 300 | 0,7 | 10,72 | 0,0 | – | – | Tank außerhalb 0–100: 300; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 28; Spieler mit mehr Toren als Schüssen (Seite 0): 1; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 21; mehr Überzahltore als Überzahlspiele (Seite 0): 1; Spieler mit mehr Toren als Schüssen (Seite 1): 2; mehr Überzahltore als Überzahlspiele (Seite 1): 2 |
| Fitness, Moral, Form, Chemie, Eingespieltheit 100 | 300 | 88,7 | 7,71 | 6,3 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 46; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 55; Spieler mit mehr Toren als Schüssen (Seite 1): 6; Spieler mit mehr Toren als Schüssen (Seite 0): 8; mehr Überzahltore als Überzahlspiele (Seite 1): 2; mehr Überzahltore als Überzahlspiele (Seite 0): 1 |
| nur ein Torhüter im Kader des Spiels | 300 | 46,0 | 8,27 | 15,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 77; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 53; Spieler mit mehr Toren als Schüssen (Seite 0): 15; Spieler mit mehr Toren als Schüssen (Seite 1): 16 |
| kein Torhüter aufgestellt | 0 | – | – | – | – | Torhüter undefined fehlt im Kader von Regensburg Drachen (300×) | – |
| nur zwei Sturmreihen (Anteile ebenso gekürzt) | 0 | – | – | – | – | Cannot read properties of undefined (reading 'reduce') (300×) | – |
| 3. und 4. Sturmreihe leer, Anteile unverändert | 0 | – | – | – | – | Cannot read properties of undefined (reading 'traits') (19×); Cannot read properties of undefined (reading 'v') (278×); Cannot read properties of undefined (reading 'pos') (2×); pick: leeres Array (1×) | – |
| erste Sturmreihe aufgestellt, aber nicht im Kader (fehlende Spieler) | 0 | – | – | – | – | Spieler pip nicht im Kader von Regensburg Drachen (300×) | – |
| erste Sturmreihe zusätzlich als vierte aufgestellt | 300 | 57,0 | 8,36 | 11,7 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 60; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 98; Spieler mit mehr Toren als Schüssen (Seite 0): 16; mehr Überzahltore als Überzahlspiele (Seite 0): 1; Spieler mit mehr Toren als Schüssen (Seite 1): 16 |
| Eiszeitanteile 100 % erste Reihe und erstes Paar | 300 | 59,0 | 8,20 | 17,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 63; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 62; Spieler mit mehr Toren als Schüssen (Seite 1): 11; Spieler mit mehr Toren als Schüssen (Seite 0): 5 |
| alle Eiszeitanteile 0 | 300 | 46,3 | 7,73 | 14,7 | – | – | Spieler mit mehr Toren als Schüssen (Seite 0): 12; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 65; mehr Überzahltore als Überzahlspiele (Seite 1): 3; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 58; Spieler mit mehr Toren als Schüssen (Seite 1): 17; mehr Überzahltore als Überzahlspiele (Seite 0): 2 |
| keine Über- und Unterzahlformationen | 300 | 53,0 | 7,98 | 13,3 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 78; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 63; Spieler mit mehr Toren als Schüssen (Seite 1): 18; Spieler mit mehr Toren als Schüssen (Seite 0): 21 |
| keine Penaltyschützen | 300 | 51,7 | 7,90 | 16,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 79; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 57; Spieler mit mehr Toren als Schüssen (Seite 0): 13; Spieler mit mehr Toren als Schüssen (Seite 1): 15 |
| Heimvorteil 1,0 (25-fach) | 300 | 50,0 | 12,58 | 0,0 | – | – | mehr Überzahltore als Überzahlspiele (Seite 0): 4; Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 1): 5 |
| Heimvorteil −1,0 | 300 | 50,0 | 11,92 | 0,0 | – | – | Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite 0): 6; mehr Überzahltore als Überzahlspiele (Seite 1): 2 |

## 5 Rauschgrenze (Basis gegen Basis, 5 Salze, Spieltag 39, Zustand gestreut)

**Spiegel (Mannschaft A gegen ihr Spiegelbild)**, je Lauf 10000 Spiele

| Szenario | Kennzahl | Mittel | Streuung zwischen Läufen | größter Abstand | Rauschgrenze (2 × Streuung) |
|---|---|---|---|---|---|
| spiegel1 | Siegchance A % | 50,23 | 0,89 | 1,99 | 1,78 |
| spiegel1 | Heimsiege % | 55,73 | 0,32 | 0,78 | 0,64 |
| spiegel1 | Tore | 5,565 | 0,003 | 0,008 | 0,007 |
| spiegel1 | Verlängerung % | 24,31 | 0,40 | 0,97 | 0,81 |
| spiegel1 | Ein-Tor-Spiele % | 49,04 | 0,34 | 0,84 | 0,68 |
| spiegel1 | 3+ Tore Unterschied % | 27,72 | 0,42 | 1,11 | 0,85 |
| spiegel1 | 10+ Tore % | 8,52 | 0,18 | 0,46 | 0,36 |
| spiegel1 | Schüsse aufs Tor | 51,09 | 0,06 | 0,15 | 0,13 |
| spiegel1 | Fangquote % | 90,01 | 0,02 | 0,04 | 0,03 |
| spiegel1 | Überzahlquote % | 16,26 | 0,24 | 0,57 | 0,48 |
| spiegel1 | Strafminuten | 11,64 | 0,02 | 0,06 | 0,05 |
| spiegel1 | Checks | 29,51 | 0,06 | 0,16 | 0,13 |
| spiegel1 | Tankverlust Top-3 | 5,10 | 0,00 | 0,00 | 0,00 |
| spiegel1 | Exposition (Feldspieler-Min.) | 298,0 | 0,1 | 0,2 | 0,2 |
| spiegel2 | Siegchance A % | 49,73 | 0,39 | 1,09 | 0,79 |
| spiegel2 | Heimsiege % | 55,51 | 0,49 | 1,25 | 0,97 |
| spiegel2 | Tore | 7,138 | 0,044 | 0,117 | 0,088 |
| spiegel2 | Verlängerung % | 21,34 | 0,50 | 1,08 | 1,00 |
| spiegel2 | Ein-Tor-Spiele % | 43,85 | 0,47 | 1,05 | 0,94 |
| spiegel2 | 3+ Tore Unterschied % | 32,32 | 0,39 | 0,94 | 0,79 |
| spiegel2 | 10+ Tore % | 26,24 | 0,52 | 1,25 | 1,05 |
| spiegel2 | Schüsse aufs Tor | 59,52 | 0,15 | 0,38 | 0,29 |
| spiegel2 | Fangquote % | 88,88 | 0,05 | 0,11 | 0,09 |
| spiegel2 | Überzahlquote % | 20,25 | 0,26 | 0,64 | 0,52 |
| spiegel2 | Strafminuten | 11,41 | 0,09 | 0,23 | 0,17 |
| spiegel2 | Checks | 26,34 | 0,03 | 0,08 | 0,07 |
| spiegel2 | Tankverlust Top-3 | 6,12 | 0,01 | 0,01 | 0,01 |
| spiegel2 | Exposition (Feldspieler-Min.) | 297,9 | 0,1 | 0,2 | 0,1 |
| spiegel3 | Siegchance A % | 50,01 | 0,24 | 0,63 | 0,48 |
| spiegel3 | Heimsiege % | 55,93 | 0,51 | 1,32 | 1,02 |
| spiegel3 | Tore | 6,642 | 0,012 | 0,031 | 0,024 |
| spiegel3 | Verlängerung % | 18,40 | 0,28 | 0,69 | 0,56 |
| spiegel3 | Ein-Tor-Spiele % | 42,83 | 0,59 | 1,49 | 1,18 |
| spiegel3 | 3+ Tore Unterschied % | 33,05 | 0,57 | 1,46 | 1,13 |
| spiegel3 | 10+ Tore % | 15,08 | 0,29 | 0,61 | 0,59 |
| spiegel3 | Schüsse aufs Tor | 68,78 | 0,10 | 0,25 | 0,20 |
| spiegel3 | Fangquote % | 91,01 | 0,02 | 0,05 | 0,04 |
| spiegel3 | Überzahlquote % | 16,12 | 0,11 | 0,25 | 0,22 |
| spiegel3 | Strafminuten | 18,64 | 0,06 | 0,17 | 0,13 |
| spiegel3 | Checks | 49,31 | 0,02 | 0,05 | 0,04 |
| spiegel3 | Tankverlust Top-3 | 7,02 | 0,00 | 0,01 | 0,01 |
| spiegel3 | Exposition (Feldspieler-Min.) | 295,1 | 0,0 | 0,1 | 0,1 |

**Liga (alle Paarungen)**, je Lauf 10000 Spiele

| Szenario | Kennzahl | Mittel | Streuung zwischen Läufen | größter Abstand | Rauschgrenze (2 × Streuung) |
|---|---|---|---|---|---|
| liga1 | Heimsiege % | 54,87 | 0,31 | 0,73 | 0,63 |
| liga1 | Tore | 6,616 | 0,028 | 0,075 | 0,056 |
| liga1 | Verlängerung % | 15,91 | 0,44 | 1,11 | 0,89 |
| liga1 | Ein-Tor-Spiele % | 34,88 | 0,39 | 0,96 | 0,79 |
| liga1 | 3+ Tore Unterschied % | 43,86 | 0,47 | 1,14 | 0,94 |
| liga1 | 10+ Tore % | 14,62 | 0,45 | 1,18 | 0,90 |
| liga1 | Schüsse aufs Tor | 61,41 | 0,06 | 0,13 | 0,11 |
| liga1 | Fangquote % | 89,90 | 0,03 | 0,08 | 0,07 |
| liga1 | Überzahlquote % | 19,47 | 0,10 | 0,23 | 0,19 |
| liga1 | Strafminuten | 13,40 | 0,05 | 0,13 | 0,09 |
| liga1 | Checks | 33,99 | 0,04 | 0,12 | 0,09 |
| liga1 | Tankverlust Top-3 | 5,27 | 0,00 | 0,01 | 0,01 |
| liga1 | Exposition (Feldspieler-Min.) | 296,6 | 0,1 | 0,1 | 0,1 |
| liga2 | Heimsiege % | 55,48 | 0,36 | 0,93 | 0,72 |
| liga2 | Tore | 6,084 | 0,019 | 0,043 | 0,037 |
| liga2 | Verlängerung % | 18,15 | 0,13 | 0,35 | 0,27 |
| liga2 | Ein-Tor-Spiele % | 40,99 | 0,34 | 0,91 | 0,68 |
| liga2 | 3+ Tore Unterschied % | 35,73 | 0,41 | 1,04 | 0,81 |
| liga2 | 10+ Tore % | 9,73 | 0,39 | 0,96 | 0,79 |
| liga2 | Schüsse aufs Tor | 61,33 | 0,13 | 0,30 | 0,26 |
| liga2 | Fangquote % | 90,74 | 0,03 | 0,07 | 0,06 |
| liga2 | Überzahlquote % | 17,20 | 0,11 | 0,30 | 0,22 |
| liga2 | Strafminuten | 14,87 | 0,06 | 0,14 | 0,11 |
| liga2 | Checks | 41,68 | 0,05 | 0,13 | 0,10 |
| liga2 | Tankverlust Top-3 | 6,16 | 0,00 | 0,01 | 0,01 |
| liga2 | Exposition (Feldspieler-Min.) | 296,3 | 0,0 | 0,1 | 0,1 |
| liga3 | Heimsiege % | 54,67 | 0,42 | 1,14 | 0,83 |
| liga3 | Tore | 6,205 | 0,039 | 0,096 | 0,078 |
| liga3 | Verlängerung % | 17,59 | 0,28 | 0,68 | 0,57 |
| liga3 | Ein-Tor-Spiele % | 38,44 | 0,35 | 0,81 | 0,71 |
| liga3 | 3+ Tore Unterschied % | 39,04 | 0,58 | 1,39 | 1,17 |
| liga3 | 10+ Tore % | 10,97 | 0,34 | 0,88 | 0,69 |
| liga3 | Schüsse aufs Tor | 61,70 | 0,08 | 0,21 | 0,16 |
| liga3 | Fangquote % | 90,63 | 0,05 | 0,13 | 0,11 |
| liga3 | Überzahlquote % | 17,22 | 0,17 | 0,42 | 0,34 |
| liga3 | Strafminuten | 13,59 | 0,07 | 0,19 | 0,14 |
| liga3 | Checks | 37,72 | 0,03 | 0,08 | 0,07 |
| liga3 | Tankverlust Top-3 | 6,82 | 0,01 | 0,01 | 0,01 |
| liga3 | Exposition (Feldspieler-Min.) | 296,7 | 0,0 | 0,1 | 0,0 |

## 6 Stärkekurve (Siegchance von A bei Δ Stärkepunkten Vorsprung, Spiegel)

| Liga | Zeitpunkt | Δ 0,0 | Δ 0,5 | Δ 1,0 | Δ 1,5 | Δ 2,0 | Δ 3,0 | Δ 4,0 | Logit-Steigung je Punkt |
|---|---|---|---|---|---|---|---|---|---|
| Liga 1 | Saisonstart | 49,5 (49–50) | 59,5 (59–60) | 69,2 (68–70) | 76,8 (76–78) | 84,1 (83–85) | 93,1 (93–94) | 97,6 (97–98) | 0,88 |
| Liga 1 | Spieltag 39 (gestreut) | 49,1 (48–50) | 59,4 (58–60) | 66,5 (66–67) | 75,4 (75–76) | 82,1 (81–83) | 91,6 (91–92) | 96,6 (96–97) | 0,81 |
| Liga 2 | Saisonstart | 49,7 (49–51) | 59,8 (59–61) | 69,7 (69–71) | 77,9 (77–79) | 85,1 (84–86) | 94,0 (94–94) | 98,3 (98–99) | 0,93 |
| Liga 2 | Spieltag 39 (gestreut) | 49,1 (48–50) | 59,0 (58–60) | 68,7 (68–70) | 77,9 (77–79) | 84,6 (84–85) | 93,5 (93–94) | 97,3 (97–98) | 0,90 |
| Liga 3 | Saisonstart | 50,1 (49–51) | 60,5 (60–61) | 70,7 (70–72) | 78,2 (77–79) | 86,1 (85–87) | 95,0 (95–95) | 98,5 (98–99) | 0,96 |
| Liga 3 | Spieltag 39 (gestreut) | 50,1 (49–51) | 62,2 (61–63) | 72,7 (72–74) | 81,6 (81–82) | 88,5 (88–89) | 96,7 (96–97) | 99,3 (99–99) | 1,08 |

**Liga-Szenario (alle Paarungen, Logit Heimsieg ~ Tagesstärke-Unterschied + Heimvorteil)**

| Liga | Zeitpunkt | Spiele | Steigung je Punkt | +1 Punkt ohne Heimvorteil % | Heimsieg bei gleicher Stärke % | Tore | Verlängerung % | Ein-Tor % | 3+ % | 10+ % | Heimsiege % |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Liga 1 | Saisonstart | 12000 | 0,807 | 69,1 | 57,5 | 6,78 | 15,8 | 35,7 | 42,8 | 16,5 | 56,0 |
| Liga 1 | Spieltag 39 (gestreut) | 50000 | 0,767 | 68,3 | 56,2 | 6,62 | 15,9 | 34,9 | 43,9 | 14,6 | 54,9 |
| Liga 2 | Saisonstart | 12000 | 0,703 | 66,9 | 55,9 | 6,18 | 18,5 | 40,9 | 36,0 | 10,2 | 55,2 |
| Liga 2 | Spieltag 39 (gestreut) | 50000 | 0,635 | 65,4 | 56,2 | 6,08 | 18,2 | 41,0 | 35,7 | 9,7 | 55,5 |
| Liga 3 | Saisonstart | 12000 | 0,701 | 66,8 | 55,4 | 6,25 | 17,7 | 39,5 | 38,6 | 11,4 | 54,6 |
| Liga 3 | Spieltag 39 (gestreut) | 50000 | 0,659 | 65,9 | 55,4 | 6,20 | 17,6 | 38,4 | 39,0 | 11,0 | 54,7 |

## 4 Würfeltabelle


(Welt-Läufe Engine gegen gewürfelt: eigene Tabelle aus den Berichten der Läufe, siehe Phasenbericht.)
