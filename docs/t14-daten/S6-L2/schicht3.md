# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 10 Welten × 12 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,6 % | 64,6 % | 65,3 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,22 | 0,14 | 0,11 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 1 / 3 / 21 / 75 | 7 / 27 / 51 / 15 | 55 / 30 / 15 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.0 / 5.6 | 4.4 / 5.7 | 4.0 / 4.1 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.9 (12.2) | 49.4 (11.9) | 49.7 (11.2) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 38.6 / 0.4 | 28.5 / 0.7 | 19.5 / 1.2 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.3 (12.1) | 63.2 (12.1) | 59.8 (12.3) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | 2 bis 10 | 5,78 % 🟢 | 3,24 % 🟢 | 2,58 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 37.4 / 26.4 / 17.3 / 5.8 / 1.7 / 0.4 | 25.7 / 16.9 / 10.5 / 3.2 / 0.8 / 0.1 | 21.0 / 13.5 / 8.3 / 2.6 / 0.6 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.3 / 49.9 / 72.2 | 63.2 / 49.4 / 67.6 | 59.8 / 49.7 / 65.1 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 10.4 / 6.4 / 6.6 | 6.0 / 5.8 / 2.9 | 2.6 / 5.3 / 2.9 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.91 / 11.68 / 11.64 / 11.60 / 11.58 / 11.57 / 11.59 / 11.53 / 11.50 / 11.52 / 11.49 | 9.48 / 9.45 / 9.53 / 9.51 / 9.58 / 9.46 / 9.43 / 9.42 / 9.49 / 9.56 / 9.58 | 7.96 / 7.88 / 7.91 / 7.89 / 7.98 / 8.01 / 8.06 / 8.06 / 8.09 / 8.13 / 8.14 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 49.8 / 58.7 / 64.7 / 70.8 / 80.1 | 44.7 / 57.1 / 63.1 / 69.1 / 78.5 | 44.5 / 54.4 / 60.6 / 67.0 / 76.4 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 48 / 50 | 2 / 67 / 29 / 1 | 70 / 30 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 1.5 bis 3.5 | 2,91 🟢 | 1,77 🟢 | 0,69 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 0.5 bis 2.5 | 0,92 🟢 | 1,22 🟢 | 1,66 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | ohne Ziel (Richtwert höchstens 0.55) – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,38 | 0,38 | 0,38 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 28,7 % | 29,1 % | 23,2 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 54,0 % | 47,2 % | 44,0 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 7,07 % | 12,9 % | 8,97 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | ohne Ziel – Information; Ziel ersetzt durch „keine neue oder höchstens halb so schwere Krise“ (O-117, Matthias 27.12.2026) | 53,3 % | 60,0 % | 45,3 % | |
| A12 (O-117) | Gekippte Vereine, alle Ligen zusammen: danach keine neue oder höchstens halb so schwere Krise | 70 bis 100 – Schwere = Punkte unter −40 × Wochen; ohne die Änderungen aus O-117: S5-L5 72,7 %, S5-L6 63,3 %, zusammen 68 % (244 von 360, je 12 Saisons). Etwa 61 bis 75 % = Wirkung nicht nachweisbar | 64,1 % 🟡 | 64,1 % 🟡 | 64,1 % 🟡 | |
| A12 (O-117) | dasselbe je Liga der Krisensaison, mit Fallzahl | ohne Ziel – Information; S5-L5 80 / 79 / 68 %, S5-L6 58 / 69 / 62 % | 61 von 92 (66 %) | 91 von 125 (73 %) | 123 von 212 (58 %) | |
| A12 (O-117) | Gekippte Vereine, die danach in die Regionalliga absteigen und oben fehlen | ohne Ziel – Information; Liga 3 in S5-L5 35 von 134 (20 schwer), in S5-L6 42 von 132 (19 schwer) | 0 von 92 (0 schwer) | 0 von 125 (0 schwer) | 100 von 312 (44 schwer) | |
| A12 (O-117) | Schwere Krisen, alle Ligen zusammen: im Jahr danach wieder schwer | ohne Ziel – schwer ab 300; S5-L5 29 %, S5-L6 45 % (58 und 60 Fälle, grob) | 39,5 % | 39,5 % | 39,5 % | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 1,57 % | 3,29 % | 1,59 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | ohne Ziel (Richtwert mind. 1) | 6,85 | 5,55 | 4,37 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 34,6 % | 36,5 % | 39,2 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 71 / 26 / 12 / 3 / 0 | 62 / 23 / 12 / 4 / 2 | 75 / 35 / 15 / 6 / 3 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 110 / 106 / 58 | 147 / 140 / 88 | 352 / 247 / 105 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 76 / 43 / 29 / 19 / 11 | 74 / 44 / 26 / 16 / 7 | 74 / 47 / 26 / 16 / 7 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 500 / 462 / 166 | 451 / 425 / 168 | 720 / 667 / 124 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 10) | 2,83 % | 4,29 % | 5,53 % | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 2,14 % 🟢 | 2,79 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 10) | 19,3 % | 15,7 % | 15,6 % | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 5) | 10,9 % | 7,44 % | 6,98 % | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.9 / 11.7 | 10.7 / 11.2 | 11.8 / 12.2 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,77 | 0,79 | 0,76 | |
| A31 | Ø Moral zum Saisonstart | ohne Ziel (Richtwert 45 bis 55) | 53,4 | 50,5 | 48,1 | |
| A31 | Ø Form zum Saisonstart | ohne Ziel (Richtwert 45 bis 55) | 49,7 | 49,6 | 49,6 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,81 🟢 | 0,95 🟢 | 1,33 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -1 bis 1 | 0,25 🟢 | 0,16 🟢 | 0,01 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 50 (von 480) | 52 (von 685) | 51 (von 1009) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 31,4 | 28,7 | 24,6 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,31 🟢 | 1,37 🟢 | 1,65 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | ohne Ziel (Richtwert höchstens 2) | 0,48 | 0,36 | 0,26 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 5 bis 20 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 10,6 % 🟢 | 11,3 % 🟢 | 9,41 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | ohne Ziel (Richtwert höchstens 5) | 0,00 % | 0,00 % | 0,00 % | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | ohne Ziel (Richtwert mind. 0.001) – „meist leicht positiv“ (R21) | 8,19 | 6,88 | 5,43 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | ohne Ziel (Richtwert 1 bis 3) – R21, b3a: ohne die stillen | 1,82 | 1,99 | 2,00 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,26 | 5,61 | 5,16 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | ohne Ziel (Richtwert höchstens 2) | 1,20 | 1,16 | 0,67 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 6,00 | 7,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.46 · gespraech 3.70 · maezenAbend 0.02 · pressekonferenz 0.39 · psyClubs 0.48 · teamEvent 0.03 · teamabendP12 1.36 · unruhestifterAufgeloest 0.01 | familienausflug 0.34 · gespraech 3.64 · maezenAbend 0.02 · motivationscoach 0.00 · pressekonferenz 0.65 · psyClubs 0.31 · teamEvent 0.02 · teamabendP12 0.86 · unruhestifterAufgeloest 0.01 | familienausflug 0.21 · gespraech 3.28 · maezenAbend 0.01 · motivationscoach 0.00 · pressekonferenz 0.64 · psyClubs 0.13 · teamEvent 0.01 · teamabendP12 0.43 · unruhestifterAufgeloest 0.01 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,49 | 1,88 | 1,39 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | ohne Ziel (Richtwert höchstens 2) – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,45 | 1,22 | 0,88 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,13 | 0,10 | 0,08 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,59 | 0,94 | 1,17 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 20,0 | 22,0 | 22,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 58.3 (12.8) | 58.3 (12.7) | 56.6 (11.8) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 64,2 | 60,6 | 60,5 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 7 / 16 / 42 | 10 / 22 / 36 | 9 / 20 / 33 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 10,0 % | 12,4 % | 12,1 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 17,9 % | 29,2 % | 23,9 % | |
| A44 (O-117) | Aufträge des Vorstands: erfüllt | ohne Ziel – vor O-117 21 % (Endwelten S5-L5) | 46,0 % | 49,1 % | 42,9 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,04 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.4 / 1.1 / 0.8 | 0.5 / 1.4 / 1.4 | 0.3 / 1.0 / 1.1 | |
| A45 (O-117) | Trainerwechsel im Sommer je Welt und Saison / Abfindungen zusammen / davon Vereine im Minus | ohne Ziel – Information; Wechsel S5-L5 0,36 / 0,45 / 0,82, S5-L6 0,25 / 0,52 / 0,80, im Minus dort nicht möglich | 1,05 / 77 T€ / 52 von 115 | 1,34 / 48 T€ / 49 von 147 | 2,45 / 49 T€ / 73 von 269 | |
| A45 (O-117) | je Trainerwechsel im Sommer: Abfindung / Mehrgehalt im Jahr (Ø) | ohne Ziel – Information; minus = der neue verdient weniger | 74 T€ / 5 T€ | 36 T€ / 11 T€ | 20 T€ / 6 T€ | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 20 / 23 | 20 / 23 | 20 / 23 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.4 / 0.7 | 1.4 / 0.9 | 1.6 / 1.1 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.2 / 6.9 | 0.3 / 10.2 | 0.1 / 10.8 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,32 | 0,32 | 0,32 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | ohne Ziel (Richtwert 70 bis 75 / 66 bis 71 / 63 bis 68) | 72,3 | 67,6 | 65,1 | |
| A19 | P-25 Frische am Spieltag (Ø) | ohne Ziel (Richtwert 88 bis 93 / 88 bis 93 / 87.5 bis 93) | 91,0 % | 88,6 % | 87,8 % | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | ohne Ziel (Richtwert 2 bis 4) | 3,05 | 3,75 | 4,13 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | ohne Ziel (Richtwert höchstens 8) | 1,97 % | 5,88 % | 7,42 % | |
| A19 | P-25 Kondition im März | ohne Ziel (Richtwert 75 bis 79 / 72 bis 76 / 70 bis 74) | 76,6 | 73,5 | 71,2 | |
| A21 | Verletzungen pro Team und Saison | ohne Ziel (Richtwert 18 bis 30) | 20,3 | 23,9 | 24,5 | |
| A21 | P-25 Verletzte je Team gleichzeitig | ohne Ziel (Richtwert 1 bis 2) | 1,23 | 1,62 | 1,77 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | ohne Ziel (Richtwert höchstens 13) | 4,62 % | 8,88 % | 11,6 % | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | ohne Ziel (Richtwert höchstens 350) | 101,2 | 50,8 | 26,1 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | ohne Ziel (Richtwert höchstens 10) | 2,86 % | 2,64 % | 1,63 % | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -1,04 | -0,03 | -1,01 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | ohne Ziel (Richtwert 85 bis 88 / 82 bis 85 / 81 bis 84) – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,3 % | 83,1 % | 81,8 % | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,2 % | 82,7 % | 81,4 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 50 % · team 1279 | 43 % · team 1054 | 42 % · team 1905 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,17 | 0,97 | 1,32 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | höchstens 2 – selten (E3.9) | 1,13 🟢 | 1,42 🟢 | 1,84 🟢 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,75 | 1,57 | 1,56 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 63.2 / 85.4 | 65.4 / 84.7 | 62.8 / 80.5 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.4 / 93.3 / 96.0 | 84.8 / 92.5 / 95.6 | 80.5 / 89.2 / 92.8 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

2 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 69,09 | 70 bis 100 | gelb |
| Startwelt: Gehaltsrahmen, reichster zu ärmstem Verein | Liga 3 | 3,17 | 1 bis 3 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 2090 | 9,8 | 99,8 | 9 | 13,0 | 18 | 10 (von 199) | 26,9 | 19 |
| alle | mittel | 2090 | 8,4 | 100,1 | 15 | 8,1 | 16 | 11 (von 129) | 32,1 | 19 |
| alle | schwach | 1760 | 6,9 | 99,0 | 16 | 7,0 | 16 | 7 (von 91) | 32,8 | 21 |
| 1 | gut | 550 | 12,7 | 122,9 | 17 | 8,4 | 18 | 5 (von 39) | 37,1 | 19 |
| 1 | mittel | 550 | 11,7 | 124,0 | 21 | 5,3 | 15 | 7 (von 28) | 38,9 | 19 |
| 1 | schwach | 440 | 10,2 | 122,3 | 21 | 5,7 | 15 | 8 (von 24) | 36,6 | 21 |
| 2 | gut | 550 | 10,3 | 102,0 | 7 | 12,7 | 17 | 12 (von 65) | 26,4 | 19 |
| 2 | mittel | 550 | 8,8 | 101,5 | 15 | 7,6 | 15 | 13 (von 38) | 33,3 | 19 |
| 2 | schwach | 440 | 7,3 | 101,8 | 20 | 4,5 | 13 | 10 (von 20) | 38,6 | 20 |
| 3 | gut | 990 | 7,8 | 85,8 | 4 | 15,7 | 17 | 9 (von 95) | 21,5 | 19 |
| 3 | mittel | 990 | 6,5 | 86,0 | 11 | 10,0 | 16 | 11 (von 63) | 27,7 | 19 |
| 3 | schwach | 880 | 5,0 | 85,9 | 12 | 9,0 | 17 | 4 (von 47) | 28,1 | 21 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,4 | 0,5 | 0,3 |
| Trainerwechsel: Saisonziel verfehlt | 1,1 | 1,4 | 1,0 |
| Trainerwechsel: Sommer | 0,8 | 1,4 | 1,1 |
| Abfindungen Trainer in der Saison (T€) | 67 | 50 | 20 |
| Wechsel in der Saison: passende Nachfolger Ø | 8,0 | 8,3 | 6,1 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,1 | 0,3 | 0,2 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -0,3 | 0,5 | 0,3 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,0 | 1,4 | 1,2 |
| davon ohne passenden Nachfolger | 0,0 | 0,1 | 0,1 |
| Freie Cheftrainer am Saisonende (Welt) | 22 | 22 | 22 |
| Trennungen von Unruhestiftern | 0,1 | 0,1 | 0,1 |
| Abfindungen Unruhestifter (T€) | 25 | 2 | 1 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,2 | 0,0 | 0,1 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,2 | 0,0 | 0,1 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,4 | 0,6 | 0,7 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,7 | 0,7 | 0,9 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,1 |
| Kapitänswechsel mit Wirkung | 0,7 | 0,9 | 1,1 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,6 | 0,6 | 0,6 |
| Ehrungen des Mäzens | 0,2 | 0,3 | 0,1 |
| Benefizspiele / Kindertage in der Krise | 6,9 | 10,2 | 10,8 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,4 | 1,6 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 62 | 82 | 77 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 59 % (von 169) · Saisonziel 48 % (von 485) · Sommer 33 % (von 462). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
