# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 4 Welten × 12 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,5 % | 64,5 % | 63,5 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,22 | 0,14 | 0,10 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 3 / 27 / 69 | 8 / 22 / 56 / 14 | 54 / 33 / 13 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.1 / 5.4 | 4.7 / 5.9 | 3.9 / 4.1 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.0 (12.1) | 49.5 (12.1) | 49.7 (11.1) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 39.7 / 0.4 | 28.2 / 0.8 | 18.6 / 1.3 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.7 (12.0) | 63.1 (12.2) | 59.4 (12.3) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 6,28 % 🟢 | 3,70 % 🟢 | 2,45 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 37.8 / 27.1 / 18.3 / 6.3 / 1.9 / 0.4 | 26.3 / 18.0 / 11.4 / 3.7 / 1.2 / 0.2 | 21.2 / 13.8 / 8.3 / 2.4 / 0.5 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.7 / 50.0 / 72.2 | 63.1 / 49.5 / 67.6 | 59.4 / 49.7 / 64.9 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 12.0 / 6.4 / 6.2 | 6.0 / 7.0 / 2.9 | 2.4 / 4.7 / 2.8 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.90 / 11.73 / 11.68 / 11.68 / 11.67 / 11.58 / 11.57 / 11.55 / 11.58 / 11.53 / 11.51 | 9.50 / 9.52 / 9.54 / 9.56 / 9.55 / 9.52 / 9.51 / 9.42 / 9.46 / 9.52 / 9.44 | 7.93 / 7.90 / 7.89 / 7.96 / 7.92 / 7.93 / 7.98 / 8.01 / 7.96 / 7.94 / 7.99 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 52.0 / 59.8 / 65.2 / 70.8 / 78.7 | 46.9 / 57.1 / 63.1 / 69.4 / 77.1 | 41.5 / 54.4 / 60.6 / 67.2 / 83.0 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 54 / 44 | 3 / 68 / 29 / 1 | 78 / 22 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 3,18 🟡 | 1,84 🟡 | 0,65 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,73 🟡 | 1,59 🟢 | 2,18 🟡 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,60 🟡 | 0,60 🟡 | 0,60 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 43,8 % | 42,9 % | 36,0 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 58,9 % | 51,5 % | 47,1 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 5,88 % | 12,3 % | 8,40 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | ohne Ziel – Information; Ziel ersetzt durch „keine neue oder höchstens halb so schwere Krise“ (O-117, Matthias 27.12.2026) | 60,0 % | 47,6 % | 41,9 % | |
| A12 (O-117) | Gekippte Vereine, alle Ligen zusammen: danach keine neue oder höchstens halb so schwere Krise | 70 bis 100 – Schwere = Punkte unter −40 × Wochen; ohne die Änderungen aus O-117: S5-L5 72,7 %, S5-L6 63,3 %, zusammen 68 % (244 von 360, je 12 Saisons). Etwa 61 bis 75 % = Wirkung nicht nachweisbar | 58,1 % 🔴 | 58,1 % 🔴 | 58,1 % 🔴 | |
| A12 (O-117) | dasselbe je Liga der Krisensaison, mit Fallzahl | ohne Ziel – Information; S5-L5 80 / 79 / 68 %, S5-L6 58 / 69 / 62 % | 21 von 30 (70 %) | 39 von 63 (62 %) | 66 von 124 (53 %) | |
| A12 (O-117) | Gekippte Vereine, die danach in die Regionalliga absteigen und oben fehlen | ohne Ziel – Information; Liga 3 in S5-L5 35 von 134 (20 schwer), in S5-L6 42 von 132 (19 schwer) | 0 von 30 (0 schwer) | 0 von 63 (0 schwer) | 38 von 162 (19 schwer) | |
| A12 (O-117) | Schwere Krisen, alle Ligen zusammen: im Jahr danach wieder schwer | ohne Ziel – schwer ab 300; S5-L5 29 %, S5-L6 45 % (58 und 60 Fälle, grob) | 40,3 % | 40,3 % | 40,3 % | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 5,49 % | 0,00 % | 1,32 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 7,27 🟢 | 5,48 🟢 | 3,95 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 34,4 % | 36,5 % | 39,9 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 69 / 25 / 3 / 3 / 0 | 71 / 32 / 13 / 6 / 1 | 68 / 27 / 11 / 4 / 3 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 32 / 32 / 46 | 76 / 71 / 64 | 187 / 143 / 96 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 71 / 45 / 34 / 20 / 10 | 68 / 39 / 26 / 14 / 10 | 74 / 45 / 29 / 22 / 11 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 205 / 186 / 121 | 179 / 164 / 152 | 248 / 232 / 228 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 3,13 % 🟢 | 5,63 % 🟢 | 4,17 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 1,41 % 🟢 | 3,47 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 19,9 % 🔴 | 14,5 % 🔴 | 22,1 % 🔴 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 10,1 % 🔴 | 9,64 % 🔴 | 10,7 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.0 / 11.5 | 10.9 / 11.6 | 11.4 / 11.5 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,78 | 0,80 | 0,75 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,5 🟢 | 50,3 🟢 | 47,7 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,8 🟢 | 49,7 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,26 🟢 | 1,22 🟢 | 1,86 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,35 🟢 | -0,02 🟢 | 0,04 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 45 (von 179) | 55 (von 266) | 52 (von 405) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 31,9 | 29,1 | 25,2 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,20 🟢 | 1,40 🟢 | 1,65 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,50 🟢 | 0,35 🟢 | 0,28 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 8,60 % 🟢 | 10,1 % 🟢 | 8,65 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 9,31 🟢 | 8,23 🟢 | 5,82 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,76 🟢 | 2,02 🟢 | 2,09 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,20 | 5,61 | 5,24 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 1,25 🟢 | 1,06 🟢 | 0,75 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 5,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.53 · gespraech 3.82 · maezenAbend 0.02 · pressekonferenz 0.34 · psyClubs 0.48 · teamEvent 0.02 · teamabendP12 1.55 · unruhestifterAufgeloest 0.00 | familienausflug 0.42 · gespraech 4.36 · maezenAbend 0.03 · motivationscoach 0.00 · pressekonferenz 0.62 · psyClubs 0.36 · teamEvent 0.02 · teamabendP12 1.01 · unruhestifterAufgeloest 0.00 | familienausflug 0.24 · gespraech 3.68 · maezenAbend 0.02 · motivationscoach 0.01 · pressekonferenz 0.78 · psyClubs 0.12 · teamEvent 0.01 · teamabendP12 0.56 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,30 | 1,91 | 1,86 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,27 🟢 | 1,45 🟢 | 0,80 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,07 | 0,02 | 0,02 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,43 | 1,16 | 1,38 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 13,0 | 23,0 | 22,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 58.1 (12.7) | 58.4 (13.3) | 56.3 (11.9) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 64,1 | 60,3 | 58,6 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 6 / 15 / 41 | 11 / 22 / 36 | 11 / 24 / 31 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 8,77 % | 15,6 % | 15,7 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 17,5 % | 26,0 % | 29,4 % | |
| A44 (O-117) | Aufträge des Vorstands: erfüllt | ohne Ziel – vor O-117 21 % (Endwelten S5-L5) | 48,1 % | 41,3 % | 42,6 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.3 / 1.0 / 0.8 | 0.6 / 1.3 / 1.0 | 0.5 / 1.3 / 1.2 | |
| A45 (O-117) | Trainerwechsel im Sommer je Welt und Saison / Abfindungen zusammen / davon Vereine im Minus | ohne Ziel – Information; Wechsel S5-L5 0,36 / 0,45 / 0,82, S5-L6 0,25 / 0,52 / 0,80, im Minus dort nicht möglich | 1,05 / 68 T€ / 22 von 46 | 1,25 / 52 T€ / 20 von 55 | 2,64 / 53 T€ / 47 von 116 | |
| A45 (O-117) | je Trainerwechsel im Sommer: Abfindung / Mehrgehalt im Jahr (Ø) | ohne Ziel – Information; minus = der neue verdient weniger | 65 T€ / -6 T€ | 42 T€ / 10 T€ | 20 T€ / 7 T€ | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 20 / 23 | 20 / 23 | 20 / 23 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.4 / 0.5 | 1.4 / 0.8 | 1.7 / 1.2 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.3 / 5.3 | 0.4 / 10.5 | 0.3 / 12.0 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,35 | 0,28 | 0,31 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 67.5 bis 72 / 65 bis 69 | 72,3 🟢 | 67,7 🟢 | 65,0 🟡 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 / 88 bis 93 / 87.5 bis 93 | 90,9 % 🟢 | 88,6 % 🟢 | 87,7 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 3,06 🟢 | 3,71 🟢 | 4,15 🟡 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 / höchstens 5 / höchstens 8 | 1,99 % 🟢 | 5,80 % 🟡 | 7,82 % 🟢 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 76,6 🟢 | 73,5 🟢 | 71,1 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,1 🟢 | 24,3 🟢 | 24,7 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,22 🟢 | 1,68 🟢 | 1,79 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 / höchstens 12 / höchstens 13 | 4,07 % 🟢 | 9,86 % 🟢 | 11,8 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 36,2 🟢 | 32,6 🟢 | 24,5 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,52 % 🟢 | 2,53 % 🟢 | 1,78 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,34 | -0,50 | -0,82 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,3 % 🟢 | 83,3 % 🟢 | 81,5 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,1 % | 82,9 % | 81,3 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 52 % · team 522 | 41 % · team 407 | 29 % · team 522 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,93 | 1,18 | 0,91 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,14 | 1,47 | 1,91 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,85 | 1,65 | 1,56 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 62.9 / 85.3 | 65.7 / 84.7 | 62.7 / 80.6 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.3 / 93.1 / 95.8 | 84.7 / 92.5 / 95.5 | 80.6 / 89.3 / 92.9 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

38 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 3+ Toren Unterschied | Liga 2 | 32,39 | 33 bis 39 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 3 | 32,18 | 33 bis 39 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 89,32 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 89,40 | 90.2 bis 91 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 3 | 63,48 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 3 | 84,01 | 85 bis 88 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 80,26 | 70 bis 80 | gelb |
| Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 65,91 | 70 bis 100 | gelb |
| Startwelt: Welten, in denen derselbe Verein Letzter wird | Liga 3 | 75,00 | höchstens 50 | rot |
| Schussversuche je Team und Spiel | Liga 1 | 49,72 | 50 bis 54 | gelb |
| Schussversuche je Team und Spiel | Liga 2 | 49,39 | 50 bis 54 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 1 | 27,80 | 28 bis 30 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 27,53 | 30 bis 32 | rot |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,51 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,96 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 2 | 8,91 | 9 bis 10.5 | gelb |
| Schussquote | Liga 1 | 11,14 | 9.5 bis 10.5 | rot |
| Schussquote | Liga 2 | 11,05 | 9 bis 10.5 | rot |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,51 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,59 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,57 | 3.1 bis 3.5 | gelb |
| Überzahlquote (Liga) | Liga 2 | 18,78 | 19 bis 22 | gelb |
| Vorlagen je Tor | Liga 1 | 1,62 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,63 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,62 | 1.65 bis 1.75 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 78,10 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 62,23 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 54,86 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 15,08 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 33,65 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 24,34 | 28 bis 33 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 22,96 | 12 bis 19 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 16,35 | 18 bis 22 | rot |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 3 | 43,58 | 44 bis 56 | gelb |
| Spiele mit Penaltyschießen | Liga 3 | 10,24 | 7 bis 10 | gelb |
| Bullys je Spiel | Liga 1 | 56,53 | 57 bis 60 | gelb |
| Bullys je Spiel | Liga 2 | 56,03 | 57 bis 60 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,78 | 20 bis 22 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 836 | 9,7 | 99,4 | 6 | 16,5 | 17 | 7 (von 107) | 26,0 | 19 |
| alle | mittel | 836 | 8,3 | 100,3 | 14 | 10,6 | 14 | 14 (von 65) | 32,5 | 20 |
| alle | schwach | 704 | 6,6 | 98,8 | 17 | 6,8 | 16 | 5 (von 41) | 32,2 | 20 |
| 1 | gut | 220 | 12,5 | 122,6 | 16 | 6,4 | 13 | 8 (von 13) | 34,5 | 20 |
| 1 | mittel | 220 | 11,3 | 123,6 | 24 | 4,5 | 15 | 11 (von 9) | 44,1 | 19 |
| 1 | schwach | 176 | 9,7 | 123,1 | 24 | 4,0 | 17 | 0 (von 7) | 42,6 | 20 |
| 2 | gut | 220 | 10,5 | 101,5 | 7 | 18,6 | 18 | 5 (von 38) | 31,8 | 17 |
| 2 | mittel | 220 | 8,8 | 101,7 | 17 | 9,1 | 13 | 29 (von 17) | 35,5 | 21 |
| 2 | schwach | 176 | 7,3 | 101,4 | 16 | 4,5 | 15 | 0 (von 7) | 27,8 | 21 |
| 3 | gut | 396 | 7,7 | 85,4 | 0 | 21,0 | 17 | 9 (von 56) | 17,9 | 21 |
| 3 | mittel | 396 | 6,4 | 86,4 | 7 | 14,9 | 15 | 8 (von 39) | 24,5 | 20 |
| 3 | schwach | 352 | 4,8 | 85,2 | 13 | 9,4 | 16 | 7 (von 27) | 29,3 | 20 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,3 | 0,6 | 0,5 |
| Trainerwechsel: Saisonziel verfehlt | 1,0 | 1,3 | 1,3 |
| Trainerwechsel: Sommer | 0,8 | 1,0 | 1,2 |
| Abfindungen Trainer in der Saison (T€) | 57 | 59 | 29 |
| Wechsel in der Saison: passende Nachfolger Ø | 8,8 | 8,3 | 6,0 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,1 | 0,2 | 0,1 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | 0,0 | 1,1 | 0,3 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,0 | 2,0 | 1,3 |
| davon ohne passenden Nachfolger | 0,0 | 0,5 | 0,1 |
| Freie Cheftrainer am Saisonende (Welt) | 22 | 22 | 22 |
| Trennungen von Unruhestiftern | 0,1 | 0,0 | 0,0 |
| Abfindungen Unruhestifter (T€) | 4 | 0 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,1 | 0,4 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,6 | 0,0 | 0,1 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,3 | 1,4 | 0,9 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,2 | 0,5 | 1,0 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,5 | 0,8 | 1,2 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,5 | 0,6 | 0,6 |
| Ehrungen des Mäzens | 0,3 | 0,4 | 0,3 |
| Benefizspiele / Kindertage in der Krise | 5,3 | 10,5 | 12,0 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,4 | 1,7 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 100 | 65 | 69 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 75 % (von 81) · Saisonziel 56 % (von 212) · Sommer 33 % (von 179). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
