# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 4 Welten × 12 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,4 % | 64,4 % | 65,4 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,23 | 0,14 | 0,10 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 1 / 3 / 24 / 72 | 7 / 26 / 52 / 16 | 56 / 32 / 11 / 1 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 4.7 / 5.4 | 5.0 / 5.7 | 3.9 / 4.5 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.9 (12.0) | 49.6 (12.3) | 49.4 (11.3) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 41.5 / 0.4 | 28.3 / 1.0 | 17.9 / 1.3 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 67.3 (12.0) | 62.9 (12.5) | 59.3 (12.1) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | 2 bis 10 | 6,26 % 🟢 | 4,01 % 🟢 | 2,43 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 38.5 / 27.3 / 18.3 / 6.3 / 2.0 / 0.4 | 27.3 / 18.5 / 11.9 / 4.0 / 1.3 / 0.3 | 19.4 / 12.3 / 7.7 / 2.4 / 0.6 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 67.3 / 49.9 / 72.2 | 62.9 / 49.6 / 67.6 | 59.3 / 49.4 / 65.1 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 13.9 / 5.3 / 6.3 | 5.5 / 6.7 / 2.9 | 2.0 / 4.7 / 3.0 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.93 / 11.68 / 11.59 / 11.56 / 11.66 / 11.49 / 11.55 / 11.47 / 11.48 / 11.60 / 11.61 | 9.43 / 9.53 / 9.59 / 9.55 / 9.59 / 9.53 / 9.49 / 9.41 / 9.47 / 9.47 / 9.53 | 7.96 / 7.85 / 7.89 / 7.91 / 7.90 / 7.93 / 7.98 / 8.02 / 8.06 / 8.02 / 8.10 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 52.2 / 60.0 / 65.9 / 71.8 / 80.5 | 48.5 / 56.5 / 62.5 / 68.5 / 75.5 | 42.2 / 54.7 / 60.4 / 66.7 / 75.7 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 46 / 52 | 2 / 69 / 28 / 1 | 75 / 25 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 1.5 bis 3.5 | 3,39 🟢 | 1,59 🟢 | 0,55 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 0.5 bis 2.5 | 0,75 🟢 | 1,48 🟢 | 2,07 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | ohne Ziel (Richtwert höchstens 0.55) – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,36 | 0,36 | 0,36 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 39,4 % | 29,2 % | 21,3 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 56,3 % | 48,1 % | 44,8 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 2,70 % | 8,47 % | 10,0 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | ohne Ziel – Information; Ziel ersetzt durch „keine neue oder höchstens halb so schwere Krise“ (O-117, Matthias 27.12.2026) | 68,8 % | 56,1 % | 46,0 % | |
| A12 (O-117) | Gekippte Vereine, alle Ligen zusammen: danach keine neue oder höchstens halb so schwere Krise | 70 bis 100 – Schwere = Punkte unter −40 × Wochen; ohne die Änderungen aus O-117: S5-L5 72,7 %, S5-L6 63,3 %, zusammen 68 % (244 von 360, je 12 Saisons). Etwa 61 bis 75 % = Wirkung nicht nachweisbar | 61,4 % 🔴 | 61,4 % 🔴 | 61,4 % 🔴 | |
| A12 (O-117) | dasselbe je Liga der Krisensaison, mit Fallzahl | ohne Ziel – Information; S5-L5 80 / 79 / 68 %, S5-L6 58 / 69 / 62 % | 25 von 32 (78 %) | 40 von 57 (70 %) | 59 von 113 (52 %) | |
| A12 (O-117) | Gekippte Vereine, die danach in die Regionalliga absteigen und oben fehlen | ohne Ziel – Information; Liga 3 in S5-L5 35 von 134 (20 schwer), in S5-L6 42 von 132 (19 schwer) | 0 von 32 (0 schwer) | 0 von 57 (0 schwer) | 38 von 151 (19 schwer) | |
| A12 (O-117) | Schwere Krisen, alle Ligen zusammen: im Jahr danach wieder schwer | ohne Ziel – schwer ab 300; S5-L5 29 %, S5-L6 45 % (58 und 60 Fälle, grob) | 48,1 % | 48,1 % | 48,1 % | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 4,17 % | 3,35 % | 1,95 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | ohne Ziel (Richtwert mind. 1) | 6,52 | 5,61 | 3,90 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 37,6 % | 41,3 % | 37,9 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 74 / 29 / 3 / 0 / 0 | 67 / 36 / 13 / 8 / 7 | 69 / 33 / 13 / 6 / 5 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 35 / 34 / 31 | 63 / 59 / 101 | 178 / 129 / 101 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 73 / 41 / 28 / 22 / 13 | 78 / 52 / 26 / 16 / 9 | 76 / 44 / 28 / 16 / 10 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 182 / 171 / 249 | 177 / 159 / 121 | 254 / 236 / 140 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 10) | 0,00 % | 8,33 % | 6,02 % | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 6,67 % 🔴 | 5,30 % 🟡 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 10) | 21,7 % | 15,8 % | 16,3 % | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 5) | 12,6 % | 8,70 % | 10,1 % | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.5 / 11.5 | 10.3 / 11.5 | 12.3 / 12.6 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,75 | 0,80 | 0,78 | |
| A31 | Ø Moral zum Saisonstart | ohne Ziel (Richtwert 45 bis 55) | 54,1 | 50,3 | 48,0 | |
| A31 | Ø Form zum Saisonstart | ohne Ziel (Richtwert 45 bis 55) | 49,8 | 49,6 | 49,6 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 2,39 🟢 | 1,37 🟢 | 1,38 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -1 bis 1 | 0,09 🟢 | 0,02 🟢 | 0,03 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 45 (von 193) | 53 (von 277) | 50 (von 388) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 34,6 | 26,8 | 24,1 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,00 🟢 | 1,68 🟢 | 1,71 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | ohne Ziel (Richtwert höchstens 2) | 0,47 | 0,34 | 0,26 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 5 bis 20 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 10,6 % 🟢 | 11,9 % 🟢 | 8,13 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | ohne Ziel (Richtwert höchstens 5) | 0,00 % | 0,00 % | 0,00 % | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | ohne Ziel (Richtwert mind. 0.001) – „meist leicht positiv“ (R21) | 9,76 | 6,91 | 5,70 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | ohne Ziel (Richtwert 1 bis 3) – R21, b3a: ohne die stillen | 1,81 | 2,10 | 2,06 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,33 | 5,63 | 5,25 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | ohne Ziel (Richtwert höchstens 2) | 1,39 | 1,01 | 0,71 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 6,00 | 6,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.50 · gespraech 3.28 · maezenAbend 0.03 · pressekonferenz 0.37 · psyClubs 0.47 · teamEvent 0.03 · teamabendP12 1.50 · unruhestifterAufgeloest 0.00 | familienausflug 0.39 · gespraech 4.44 · maezenAbend 0.03 · motivationscoach 0.00 · pressekonferenz 0.71 · psyClubs 0.31 · teamEvent 0.02 · teamabendP12 0.98 · unruhestifterAufgeloest 0.00 | familienausflug 0.20 · gespraech 3.68 · maezenAbend 0.01 · motivationscoach 0.00 · pressekonferenz 0.74 · psyClubs 0.14 · teamEvent 0.00 · teamabendP12 0.45 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,27 | 2,34 | 1,82 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | ohne Ziel (Richtwert höchstens 2) – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,66 | 1,30 | 1,02 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,05 | 0,02 | 0,04 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,46 | 1,38 | 1,38 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 17,0 | 21,0 | 22,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 58.6 (12.6) | 58.0 (12.3) | 56.6 (12.2) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 63,9 | 59,8 | 59,6 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 7 / 16 / 41 | 12 / 24 / 36 | 10 / 23 / 33 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 10,7 % | 15,4 % | 13,6 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 17,9 % | 28,6 % | 26,0 % | |
| A44 (O-117) | Aufträge des Vorstands: erfüllt | ohne Ziel – vor O-117 21 % (Endwelten S5-L5) | 46,4 % | 42,0 % | 45,8 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,05 | 0,10 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.5 / 0.8 / 0.9 | 0.6 / 1.8 / 1.3 | 0.5 / 1.3 / 1.1 | |
| A45 (O-117) | Trainerwechsel im Sommer je Welt und Saison / Abfindungen zusammen / davon Vereine im Minus | ohne Ziel – Information; Wechsel S5-L5 0,36 / 0,45 / 0,82, S5-L6 0,25 / 0,52 / 0,80, im Minus dort nicht möglich | 1,16 / 72 T€ / 22 von 51 | 1,23 / 59 T€ / 12 von 54 | 2,66 / 56 T€ / 28 von 117 | |
| A45 (O-117) | je Trainerwechsel im Sommer: Abfindung / Mehrgehalt im Jahr (Ø) | ohne Ziel – Information; minus = der neue verdient weniger | 62 T€ / 10 T€ | 48 T€ / 13 T€ | 21 T€ / 3 T€ | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 20 / 23 | 20 / 23 | 20 / 23 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.3 / 0.6 | 1.7 / 1.3 | 1.5 / 1.3 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.4 / 5.8 | 0.3 / 12.9 | 0.1 / 12.6 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,34 | 0,29 | 0,32 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | ohne Ziel (Richtwert 70 bis 75 / 66 bis 71 / 63 bis 68) | 72,3 | 67,7 | 65,1 | |
| A19 | P-25 Frische am Spieltag (Ø) | ohne Ziel (Richtwert 88 bis 93 / 88 bis 93 / 87.5 bis 93) | 91,0 % | 88,6 % | 87,8 % | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | ohne Ziel (Richtwert 2 bis 4) | 3,08 | 3,76 | 4,13 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | ohne Ziel (Richtwert höchstens 8) | 2,04 % | 5,71 % | 7,56 % | |
| A19 | P-25 Kondition im März | ohne Ziel (Richtwert 75 bis 79 / 72 bis 76 / 70 bis 74) | 76,6 | 73,5 | 71,1 | |
| A21 | Verletzungen pro Team und Saison | ohne Ziel (Richtwert 18 bis 30) | 20,3 | 23,8 | 24,4 | |
| A21 | P-25 Verletzte je Team gleichzeitig | ohne Ziel (Richtwert 1 bis 2) | 1,23 | 1,61 | 1,76 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | ohne Ziel (Richtwert höchstens 13) | 4,49 % | 8,87 % | 11,5 % | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | ohne Ziel (Richtwert höchstens 350) | 105,2 | 52,6 | 25,0 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | ohne Ziel (Richtwert höchstens 10) | 2,63 % | 2,47 % | 1,53 % | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 0,11 | -0,49 | -0,63 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | ohne Ziel (Richtwert 85 bis 88 / 82 bis 85 / 81 bis 84) – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,2 % | 83,2 % | 81,5 % | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,0 % | 82,6 % | 81,3 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 52 % · team 538 | 44 % · team 449 | 41 % · team 755 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,91 | 1,25 | 1,32 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | höchstens 2 – selten (E3.9) | 1,03 🟢 | 1,48 🟢 | 1,64 🟢 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,88 | 1,60 | 1,58 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 63.3 / 85.3 | 65.6 / 84.8 | 63.3 / 80.6 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.3 / 93.1 / 95.8 | 84.8 / 92.6 / 95.6 | 80.6 / 89.4 / 93.0 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

1 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 10+ Toren | Liga 2 | 10,46 | höchstens 10 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 836 | 9,9 | 99,7 | 4 | 16,0 | 18 | 9 (von 100) | 22,2 | 20 |
| alle | mittel | 836 | 8,3 | 99,6 | 14 | 9,3 | 17 | 9 (von 64) | 29,9 | 21 |
| alle | schwach | 704 | 6,9 | 99,2 | 19 | 6,8 | 14 | 3 (von 32) | 35,7 | 21 |
| 1 | gut | 220 | 12,6 | 122,6 | 17 | 7,7 | 18 | 0 (von 16) | 34,1 | 18 |
| 1 | mittel | 220 | 11,4 | 123,3 | 22 | 4,1 | 14 | 0 (von 9) | 34,5 | 21 |
| 1 | schwach | 176 | 10,0 | 122,9 | 28 | 2,8 | 14 | 0 (von 5) | 43,2 | 23 |
| 2 | gut | 220 | 10,6 | 101,9 | 2 | 15,9 | 18 | 10 (von 30) | 20,5 | 23 |
| 2 | mittel | 220 | 8,6 | 101,0 | 16 | 9,1 | 19 | 11 (von 18) | 35,9 | 22 |
| 2 | schwach | 176 | 7,0 | 101,6 | 19 | 4,5 | 14 | 0 (von 7) | 42,0 | 18 |
| 3 | gut | 396 | 7,9 | 85,7 | -2 | 20,7 | 18 | 11 (von 54) | 16,7 | 19 |
| 3 | mittel | 396 | 6,3 | 85,6 | 9 | 12,4 | 17 | 11 (von 37) | 24,0 | 19 |
| 3 | schwach | 352 | 5,2 | 86,1 | 15 | 9,9 | 14 | 5 (von 20) | 28,7 | 21 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,5 | 0,6 | 0,5 |
| Trainerwechsel: Saisonziel verfehlt | 0,8 | 1,8 | 1,3 |
| Trainerwechsel: Sommer | 0,9 | 1,3 | 1,1 |
| Abfindungen Trainer in der Saison (T€) | 49 | 65 | 25 |
| Wechsel in der Saison: passende Nachfolger Ø | 8,0 | 7,7 | 6,2 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,1 | 0,1 | 0,2 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -0,6 | 0,4 | 0,2 |
| Vereinswochen, in denen der Vorstand wechseln will | 0,8 | 1,5 | 1,1 |
| davon ohne passenden Nachfolger | 0,0 | 0,0 | 0,0 |
| Freie Cheftrainer am Saisonende (Welt) | 22 | 22 | 22 |
| Trennungen von Unruhestiftern | 0,0 | 0,0 | 0,0 |
| Abfindungen Unruhestifter (T€) | 8 | 2 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,2 | 0,1 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,1 | 0,0 | 0,1 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,1 | 0,7 | 1,8 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 1,4 | 0,1 | 1,3 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,6 | 1,3 | 1,3 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,5 | 0,4 | 0,7 |
| Ehrungen des Mäzens | 0,4 | 0,3 | 0,1 |
| Benefizspiele / Kindertage in der Krise | 5,8 | 12,9 | 12,6 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,3 | 1,7 | 1,5 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 53 | 73 | 40 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 67 % (von 87) · Saisonziel 64 % (von 221) · Sommer 37 % (von 190). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
