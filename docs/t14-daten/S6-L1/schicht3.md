# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 4 Welten × 12 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,7 % | 64,5 % | 64,8 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,22 | 0,13 | 0,11 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 1 / 6 / 22 / 72 | 11 / 28 / 53 / 8 | 54 / 34 / 12 / 0 | |

## Kopplung Erfolg ↔ Zustand – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 4.7 / 5.4 | 5.1 / 5.8 | 4.0 / 4.0 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.7 (12.0) | 49.6 (12.2) | 49.8 (11.1) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 39.5 / 0.5 | 27.7 / 0.8 | 19.8 / 1.1 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.5 (12.1) | 62.9 (12.4) | 60.0 (12.3) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | 2 bis 10 | 6,03 % 🟢 | 4,13 % 🟢 | 2,54 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 37.7 / 27.0 / 17.9 / 6.0 / 1.8 / 0.4 | 26.0 / 17.8 / 11.7 / 4.1 / 1.2 / 0.2 | 22.1 / 14.2 / 8.6 / 2.5 / 0.6 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.5 / 49.7 / 72.3 | 62.9 / 49.6 / 67.6 | 60.0 / 49.8 / 65.0 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 11.2 / 6.3 / 6.7 | 5.9 / 7.4 / 2.8 | 2.9 / 4.7 / 2.9 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.91 / 11.66 / 11.63 / 11.66 / 11.63 / 11.61 / 11.49 / 11.55 / 11.55 / 11.51 / 11.50 | 9.53 / 9.59 / 9.55 / 9.48 / 9.60 / 9.37 / 9.54 / 9.49 / 9.49 / 9.42 / 9.54 | 7.94 / 7.83 / 7.85 / 7.92 / 7.91 / 7.91 / 7.91 / 7.97 / 8.05 / 8.15 / 8.15 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 48.8 / 59.2 / 65.0 / 71.1 / 78.1 | 47.6 / 57.4 / 62.9 / 68.5 / 78.7 | 46.4 / 55.1 / 60.9 / 67.7 / 77.0 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 47 / 51 | 2 / 67 / 28 / 3 | 74 / 26 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 1.5 bis 3.5 | 3,05 🟢 | 1,89 🟢 | 0,80 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 0.5 bis 2.5 | 0,86 🟢 | 1,77 🟢 | 1,63 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | ohne Ziel (Richtwert höchstens 0.55) – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,34 | 0,34 | 0,34 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 26,3 % | 29,5 % | 20,3 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 56,3 % | 47,4 % | 45,2 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 7,69 % | 8,97 % | 9,89 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | ohne Ziel – Information; Ziel ersetzt durch „keine neue oder höchstens halb so schwere Krise“ (O-117, Matthias 27.12.2026) | 64,9 % | 46,7 % | 46,3 % | |
| A12 (O-117) | Gekippte Vereine, alle Ligen zusammen: danach keine neue oder höchstens halb so schwere Krise | 70 bis 100 – Schwere = Punkte unter −40 × Wochen; ohne die Änderungen aus O-117: S5-L5 72,7 %, S5-L6 63,3 %, zusammen 68 % (244 von 360, je 12 Saisons). Etwa 61 bis 75 % = Wirkung nicht nachweisbar | 63,9 % 🟡 | 63,9 % 🟡 | 63,9 % 🟡 | |
| A12 (O-117) | dasselbe je Liga der Krisensaison, mit Fallzahl | ohne Ziel – Information; S5-L5 80 / 79 / 68 %, S5-L6 58 / 69 / 62 % | 27 von 37 (73 %) | 47 von 75 (63 %) | 50 von 82 (61 %) | |
| A12 (O-117) | Gekippte Vereine, die danach in die Regionalliga absteigen und oben fehlen | ohne Ziel – Information; Liga 3 in S5-L5 35 von 134 (20 schwer), in S5-L6 42 von 132 (19 schwer) | 0 von 37 (0 schwer) | 0 von 75 (0 schwer) | 37 von 119 (14 schwer) | |
| A12 (O-117) | Schwere Krisen, alle Ligen zusammen: im Jahr danach wieder schwer | ohne Ziel – schwer ab 300; S5-L5 29 %, S5-L6 45 % (58 und 60 Fälle, grob) | 42,0 % | 42,0 % | 42,0 % | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 3,60 % | 3,02 % | 1,80 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | ohne Ziel (Richtwert mind. 1) | 7,05 | 5,45 | 4,43 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 32,3 % | 39,2 % | 39,2 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 78 / 30 / 13 / 5 / 0 | 65 / 35 / 18 / 5 / 2 | 72 / 39 / 16 / 4 / 3 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 41 / 40 / 47 | 82 / 81 / 65 | 132 / 89 / 107 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 73 / 42 / 28 / 18 / 10 | 74 / 48 / 27 / 15 / 8 | 73 / 44 / 28 / 15 / 8 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 213 / 198 / 113 | 166 / 156 / 190 | 275 / 256 / 344 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 10) | 5,00 % | 4,88 % | 4,44 % | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 2,44 % 🟢 | 3,33 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 10) | 18,3 % | 14,7 % | 14,9 % | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 5) | 9,55 % | 7,69 % | 8,14 % | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.6 / 12.5 | 11.4 / 10.5 | 12.0 / 12.1 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,77 | 0,77 | 0,77 | |
| A31 | Ø Moral zum Saisonstart | ohne Ziel (Richtwert 45 bis 55) | 53,6 | 50,1 | 48,2 | |
| A31 | Ø Form zum Saisonstart | ohne Ziel (Richtwert 45 bis 55) | 49,7 | 49,6 | 49,6 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,98 🟢 | 1,52 🟢 | 1,40 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -1 bis 1 | 0,27 🟢 | 0,08 🟢 | -0,05 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 54 (von 211) | 55 (von 265) | 53 (von 363) | |

## Kabine – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 32,2 | 26,4 | 27,2 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,26 🟢 | 1,47 🟢 | 1,61 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | ohne Ziel (Richtwert höchstens 2) | 0,50 | 0,37 | 0,33 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 5 bis 20 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 9,42 % 🟢 | 10,4 % 🟢 | 8,13 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | ohne Ziel (Richtwert höchstens 5) | 0,00 % | 0,00 % | 0,00 % | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | ohne Ziel (Richtwert mind. 0.001) – „meist leicht positiv“ (R21) | 8,86 | 7,02 | 5,78 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | ohne Ziel (Richtwert 1 bis 3) – R21, b3a: ohne die stillen | 1,80 | 2,13 | 1,99 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,24 | 5,67 | 5,20 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | ohne Ziel (Richtwert höchstens 2) | 1,26 | 1,15 | 0,75 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 6,00 | 5,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.44 · gespraech 3.56 · maezenAbend 0.02 · pressekonferenz 0.34 · psyClubs 0.48 · teamEvent 0.01 · teamabendP12 1.21 · unruhestifterAufgeloest 0.01 | familienausflug 0.35 · gespraech 4.08 · maezenAbend 0.03 · motivationscoach 0.00 · pressekonferenz 0.81 · psyClubs 0.33 · teamEvent 0.01 · teamabendP12 0.88 · unruhestifterAufgeloest 0.00 | familienausflug 0.22 · gespraech 3.31 · maezenAbend 0.02 · motivationscoach 0.00 · pressekonferenz 0.66 · psyClubs 0.15 · teamEvent 0.01 · teamabendP12 0.42 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,23 | 2,09 | 1,48 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | ohne Ziel (Richtwert höchstens 2) – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,70 | 1,32 | 1,08 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,14 | 0,07 | 0,05 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,55 | 1,34 | 1,11 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 19,0 | 20,0 | 21,0 | |

## Fans, Vorstand und KI-Maßnahmen – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 58.2 (12.8) | 58.5 (12.6) | 56.7 (12.1) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 64,1 | 59,0 | 60,1 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 6 / 14 / 41 | 14 / 26 / 34 | 9 / 21 / 32 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 9,25 % | 15,7 % | 11,6 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 16,1 % | 30,2 % | 24,5 % | |
| A44 (O-117) | Aufträge des Vorstands: erfüllt | ohne Ziel – vor O-117 21 % (Endwelten S5-L5) | 50,5 % | 37,6 % | 44,6 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,02 | 0,23 | 0,01 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.3 / 1.0 / 0.8 | 0.7 / 1.4 / 1.5 | 0.3 / 1.1 / 1.1 | |
| A45 (O-117) | Trainerwechsel im Sommer je Welt und Saison / Abfindungen zusammen / davon Vereine im Minus | ohne Ziel – Information; Wechsel S5-L5 0,36 / 0,45 / 0,82, S5-L6 0,25 / 0,52 / 0,80, im Minus dort nicht möglich | 1,09 / 78 T€ / 22 von 48 | 1,55 / 51 T€ / 18 von 68 | 2,41 / 45 T€ / 28 von 106 | |
| A45 (O-117) | je Trainerwechsel im Sommer: Abfindung / Mehrgehalt im Jahr (Ø) | ohne Ziel – Information; minus = der neue verdient weniger | 71 T€ / -2 T€ | 33 T€ / -2 T€ | 18 T€ / 12 T€ | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 20 / 24 | 20 / 24 | 20 / 24 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.4 / 0.5 | 1.5 / 1.0 | 1.6 / 0.8 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.2 / 5.6 | 0.3 / 12.8 | 0.2 / 11.1 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,35 | 0,30 | 0,31 | |

## Belastung – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | ohne Ziel (Richtwert 70 bis 75 / 66 bis 71 / 63 bis 68) | 72,3 | 67,6 | 65,1 | |
| A19 | P-25 Frische am Spieltag (Ø) | ohne Ziel (Richtwert 88 bis 93 / 88 bis 93 / 87.5 bis 93) | 91,0 % | 88,6 % | 87,7 % | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | ohne Ziel (Richtwert 2 bis 4) | 3,03 | 3,77 | 4,15 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | ohne Ziel (Richtwert höchstens 8) | 1,96 % | 5,96 % | 7,61 % | |
| A19 | P-25 Kondition im März | ohne Ziel (Richtwert 75 bis 79 / 72 bis 76 / 70 bis 74) | 76,6 | 73,5 | 71,2 | |
| A21 | Verletzungen pro Team und Saison | ohne Ziel (Richtwert 18 bis 30) | 20,6 | 24,1 | 24,5 | |
| A21 | P-25 Verletzte je Team gleichzeitig | ohne Ziel (Richtwert 1 bis 2) | 1,23 | 1,67 | 1,78 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | ohne Ziel (Richtwert höchstens 13) | 4,61 % | 10,1 % | 12,0 % | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | ohne Ziel (Richtwert höchstens 350) | 101,8 | 53,2 | 24,4 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | ohne Ziel (Richtwert höchstens 10) | 2,79 % | 2,56 % | 1,58 % | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 0,19 | -0,27 | -0,94 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | ohne Ziel (Richtwert 85 bis 88 / 82 bis 85 / 81 bis 84) – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,4 % | 83,3 % | 81,8 % | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,3 % | 82,7 % | 81,3 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 51 % · team 517 | 44 % · team 441 | 41 % · team 744 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,98 | 1,14 | 1,20 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | höchstens 2 – selten (E3.9) | 1,06 🟢 | 1,55 🟢 | 1,84 🟢 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,86 | 1,66 | 1,48 | |

## Sommer – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 62.9 / 85.3 | 65.2 / 84.7 | 63.2 / 80.6 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.3 / 93.2 / 95.9 | 84.7 / 92.4 / 95.5 | 80.6 / 89.4 / 93.0 | |

## Größe – Stand ohne-p23

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,7 % | 64,1 % | 64,3 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,22 | 0,14 | 0,11 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 1 / 3 / 25 / 71 | 9 / 29 / 49 / 13 | 54 / 32 / 14 / 0 | |

## Kopplung Erfolg ↔ Zustand – Stand ohne-p23

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 4.8 / 5.5 | 4.8 / 5.6 | 4.1 / 4.3 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.8 (12.1) | 49.6 (12.1) | 49.6 (11.3) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 39.5 / 0.4 | 28.6 / 0.9 | 19.3 / 1.2 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.6 (12.0) | 63.2 (12.4) | 59.8 (12.3) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | 2 bis 10 | 6,47 % 🟢 | 4,16 % 🟢 | 2,82 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 38.1 / 27.3 / 18.1 / 6.5 / 2.2 / 0.5 | 26.9 / 18.5 / 12.1 / 4.2 / 1.3 / 0.3 | 21.6 / 14.5 / 9.0 / 2.8 / 0.7 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.6 / 49.8 / 72.2 | 63.2 / 49.6 / 67.7 | 59.8 / 49.6 / 65.0 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 11.0 / 7.2 / 6.8 | 5.9 / 6.6 / 3.0 | 3.0 / 5.3 / 2.9 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.91 / 11.66 / 11.63 / 11.67 / 11.54 / 11.47 / 11.50 / 11.46 / 11.51 / 11.54 / 11.53 | 9.53 / 9.59 / 9.56 / 9.53 / 9.69 / 9.59 / 9.61 / 9.52 / 9.47 / 9.48 / 9.57 | 7.94 / 7.83 / 7.85 / 7.91 / 7.89 / 7.99 / 7.98 / 7.99 / 8.00 / 8.00 / 7.99 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 51.5 / 59.1 / 65.0 / 70.7 / 77.7 | 47.6 / 57.2 / 63.0 / 69.5 / 79.3 | 42.4 / 54.9 / 60.8 / 67.6 / 77.6 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 46 / 52 | 3 / 58 / 35 / 4 | 74 / 26 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 1.5 bis 3.5 | 2,91 🟢 | 1,70 🟢 | 0,75 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 0.5 bis 2.5 | 0,86 🟢 | 1,50 🟢 | 1,76 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | ohne Ziel (Richtwert höchstens 0.55) – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,48 | 0,48 | 0,48 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 44,7 % | 24,2 % | 28,5 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 54,9 % | 47,1 % | 43,1 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 5,41 % | 14,1 % | 6,12 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | ohne Ziel – Information; Ziel ersetzt durch „keine neue oder höchstens halb so schwere Krise“ (O-117, Matthias 27.12.2026) | 62,9 % | 49,2 % | 51,7 % | |
| A12 (O-117) | Gekippte Vereine, alle Ligen zusammen: danach keine neue oder höchstens halb so schwere Krise | 70 bis 100 – Schwere = Punkte unter −40 × Wochen; ohne die Änderungen aus O-117: S5-L5 72,7 %, S5-L6 63,3 %, zusammen 68 % (244 von 360, je 12 Saisons). Etwa 61 bis 75 % = Wirkung nicht nachweisbar | 67,0 % 🟡 | 67,0 % 🟡 | 67,0 % 🟡 | |
| A12 (O-117) | dasselbe je Liga der Krisensaison, mit Fallzahl | ohne Ziel – Information; S5-L5 80 / 79 / 68 %, S5-L6 58 / 69 / 62 % | 26 von 35 (74 %) | 42 von 61 (69 %) | 56 von 89 (63 %) | |
| A12 (O-117) | Gekippte Vereine, die danach in die Regionalliga absteigen und oben fehlen | ohne Ziel – Information; Liga 3 in S5-L5 35 von 134 (20 schwer), in S5-L6 42 von 132 (19 schwer) | 0 von 35 (0 schwer) | 0 von 61 (0 schwer) | 40 von 129 (20 schwer) | |
| A12 (O-117) | Schwere Krisen, alle Ligen zusammen: im Jahr danach wieder schwer | ohne Ziel – schwer ab 300; S5-L5 29 %, S5-L6 45 % (58 und 60 Fälle, grob) | 39,7 % | 39,7 % | 39,7 % | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 2,78 % | 2,28 % | 1,55 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | ohne Ziel (Richtwert mind. 1) | 6,64 | 5,50 | 4,05 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 36,0 % | 39,7 % | 40,5 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 63 / 19 / 8 / 6 / 0 | 69 / 32 / 11 / 6 / 5 | 71 / 33 / 14 / 6 / 1 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 38 / 35 / 45 | 66 / 62 / 67 | 148 / 100 / 62 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 71 / 44 / 28 / 21 / 15 | 70 / 46 / 31 / 21 / 8 | 76 / 46 / 30 / 18 / 10 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 184 / 170 / 206 | 173 / 158 / 205 | 253 / 232 / 161 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 10) | 5,71 % | 6,45 % | 5,88 % | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 4,84 % 🟢 | 0,99 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 10) | 20,9 % | 20,6 % | 17,9 % | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | ohne Ziel (Richtwert höchstens 5) | 14,5 % | 8,02 % | 9,83 % | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.5 / 11.7 | 11.7 / 10.9 | 12.5 / 12.5 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,74 | 0,76 | 0,78 | |
| A31 | Ø Moral zum Saisonstart | ohne Ziel (Richtwert 45 bis 55) | 53,6 | 50,4 | 48,1 | |
| A31 | Ø Form zum Saisonstart | ohne Ziel (Richtwert 45 bis 55) | 49,8 | 49,6 | 49,6 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,90 🟢 | 1,44 🟢 | 1,16 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -1 bis 1 | 0,23 🟢 | -0,01 🟢 | -0,09 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 52 (von 183) | 51 (von 271) | 49 (von 399) | |

## Kabine – Stand ohne-p23

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 30,1 | 27,1 | 25,7 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,13 🟢 | 1,46 🟢 | 1,64 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | ohne Ziel (Richtwert höchstens 2) | 0,44 | 0,33 | 0,30 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 5 bis 20 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 10,2 % 🟢 | 10,1 % 🟢 | 8,57 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | ohne Ziel (Richtwert höchstens 5) | 0,00 % | 0,00 % | 0,00 % | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | ohne Ziel (Richtwert mind. 0.001) – „meist leicht positiv“ (R21) | 8,38 | 7,28 | 5,63 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | ohne Ziel (Richtwert 1 bis 3) – R21, b3a: ohne die stillen | 1,80 | 2,06 | 2,02 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,18 | 5,62 | 5,21 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | ohne Ziel (Richtwert höchstens 2) | 1,24 | 1,14 | 0,76 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 5,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.46 · gespraech 3.43 · maezenAbend 0.03 · pressekonferenz 0.36 · psyClubs 0.47 · teamEvent 0.02 · teamabendP12 1.29 · unruhestifterAufgeloest 0.01 | familienausflug 0.37 · gespraech 3.73 · maezenAbend 0.02 · motivationscoach 0.01 · pressekonferenz 0.72 · psyClubs 0.32 · teamEvent 0.01 · teamabendP12 0.95 · unruhestifterAufgeloest 0.00 | familienausflug 0.22 · gespraech 3.56 · maezenAbend 0.02 · motivationscoach 0.00 · pressekonferenz 0.74 · psyClubs 0.14 · teamEvent 0.01 · teamabendP12 0.43 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,36 | 2,23 | 1,54 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | ohne Ziel (Richtwert höchstens 2) – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,39 | 0,68 | 1,44 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,09 | 0,05 | 0,06 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,40 | 1,23 | 1,13 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 17,0 | 22,0 | 22,0 | |

## Fans, Vorstand und KI-Maßnahmen – Stand ohne-p23

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 57.9 (12.7) | 58.4 (12.5) | 56.8 (12.4) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 64,3 | 60,6 | 59,6 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 6 / 16 / 43 | 11 / 23 / 37 | 10 / 23 / 32 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 9,25 % | 13,0 % | 14,2 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 17,0 % | 27,6 % | 26,1 % | |
| A44 (O-117) | Aufträge des Vorstands: erfüllt | ohne Ziel – vor O-117 21 % (Endwelten S5-L5) | 44,8 % | 48,8 % | 42,8 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,07 | 0,09 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.3 / 1.0 / 0.8 | 0.6 / 1.7 / 1.2 | 0.3 / 1.3 / 1.2 | |
| A45 (O-117) | Trainerwechsel im Sommer je Welt und Saison / Abfindungen zusammen / davon Vereine im Minus | ohne Ziel – Information; Wechsel S5-L5 0,36 / 0,45 / 0,82, S5-L6 0,25 / 0,52 / 0,80, im Minus dort nicht möglich | 1,11 / 71 T€ / 16 von 49 | 1,20 / 45 T€ / 10 von 53 | 2,68 / 45 T€ / 34 von 118 | |
| A45 (O-117) | je Trainerwechsel im Sommer: Abfindung / Mehrgehalt im Jahr (Ø) | ohne Ziel – Information; minus = der neue verdient weniger | 64 T€ / 4 T€ | 38 T€ / -1 T€ | 17 T€ / 9 T€ | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 20 / 24 | 20 / 24 | 20 / 24 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.4 / 0.4 | 1.6 / 1.0 | 1.7 / 1.0 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.3 / 5.7 | 0.3 / 11.7 | 0.1 / 11.9 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,34 | 0,30 | 0,32 | |

## Belastung – Stand ohne-p23

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | ohne Ziel (Richtwert 70 bis 75 / 66 bis 71 / 63 bis 68) | 72,3 | 67,7 | 65,0 | |
| A19 | P-25 Frische am Spieltag (Ø) | ohne Ziel (Richtwert 88 bis 93 / 88 bis 93 / 87.5 bis 93) | 91,0 % | 88,7 % | 87,7 % | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | ohne Ziel (Richtwert 2 bis 4) | 3,05 | 3,74 | 4,14 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | ohne Ziel (Richtwert höchstens 8) | 1,99 % | 5,76 % | 7,77 % | |
| A19 | P-25 Kondition im März | ohne Ziel (Richtwert 75 bis 79 / 72 bis 76 / 70 bis 74) | 76,6 | 73,6 | 71,1 | |
| A21 | Verletzungen pro Team und Saison | ohne Ziel (Richtwert 18 bis 30) | 20,5 | 23,9 | 24,6 | |
| A21 | P-25 Verletzte je Team gleichzeitig | ohne Ziel (Richtwert 1 bis 2) | 1,23 | 1,65 | 1,80 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | ohne Ziel (Richtwert höchstens 13) | 4,62 % | 9,56 % | 12,0 % | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | ohne Ziel (Richtwert höchstens 350) | 102,0 | 55,7 | 24,1 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | ohne Ziel (Richtwert höchstens 10) | 2,46 % | 2,44 % | 1,68 % | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,91 | -0,34 | -1,08 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | ohne Ziel (Richtwert 85 bis 88 / 82 bis 85 / 81 bis 84) – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,5 % | 83,2 % | 81,9 % | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,3 % | 82,7 % | 81,1 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 50 % · team 518 | 48 % · team 470 | 41 % · team 730 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,11 | 1,25 | 1,21 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | höchstens 2 – selten (E3.9) | 1,21 🟢 | 1,50 🟢 | 1,79 🟢 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,81 | 1,67 | 1,62 | |

## Sommer – Stand ohne-p23

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 63.0 / 85.3 | 65.6 / 84.7 | 63.2 / 80.6 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.3 / 93.1 / 95.8 | 84.7 / 92.5 / 95.6 | 80.6 / 89.4 / 93.0 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

1 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Saisons mit Ausreißer-Serie (über 17 Niederlagen in Liga 1, über 22 in Liga 2 und 3) | Liga 1 | 13,64 | höchstens 10 | rot |

## Variante ohne-p23 gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt nach Nennstärke (%) | 64,7 → 64,7 | 64,5 → 64,1 | 64,8 → 64,3 |
| Siegchance +1 Stärkepunkt nach Tagesstärke (%) | 64,2 → 64,2 | 65,1 → 64,5 | 64,7 → 64,5 |
| Heimsiege (%) | 55,8 → 55,9 | 56,5 → 55,9 | 55,9 → 56,1 |
| Verlängerung (%) | 22,2 → 21,6 | 22,1 → 22,1 | 21,6 → 22,1 |
| Top 4 gegen Bottom 4 (%) | 81,8 → 81,1 | 77,2 → 77,2 | 74,8 → 74,5 |
| Punkte/Spiel Erster minus Letzter | 1,34 → 1,39 | 1,27 → 1,26 | 1,22 → 1,23 |
| Tagesstärke minus Nennstärke (Pkt) | 0,22 → 0,22 | 0,13 → 0,14 | 0,11 → 0,11 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 0.6 (%) | 6,03 → 6,47 | 4,13 → 4,16 | 2,54 → 2,82 |
| Vereine mit Moral-Phase ≥ 75 (≥ 8 Spiele) je Liga und Saison | 3,05 → 2,91 | 1,89 → 1,70 | 0,80 → 0,75 |
| Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø) | 66,5 → 66,6 | 62,9 → 63,2 | 60,0 → 59,8 |
| Mannschaftsschnitt Form (Ø) | 49,7 → 49,8 | 49,6 → 49,6 | 49,8 → 49,6 |
| Mannschaftsschnitt Fitness (Ø) | 72,3 → 72,2 | 67,6 → 67,7 | 65,0 → 65,0 |
| Tore pro Spiel | 6,09 → 6,06 | 6,09 → 6,13 | 5,96 → 5,91 |
| Spiele mit 10+ Toren (%) | 9,52 → 9,38 | 9,83 → 10,2 | 8,70 → 8,18 |
| Spiele mit einem Tor Unterschied (%) | 45,7 → 45,1 | 45,6 → 46,0 | 45,2 → 45,9 |
| Siegchance +3 Stärkepunkte nach Nennstärke (%) | 86,1 → 86,0 | 85,7 → 85,0 | 86,2 → 85,3 |
| Siegchance +3 Stärkepunkte nach Tagesstärke (%) | 85,3 → 85,2 | 86,7 → 85,8 | 86,0 → 85,8 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%) | 0,36 → 0,52 | 0,25 → 0,32 | 0,11 → 0,15 |
| Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%) | 6,26 → 7,18 | 7,40 → 6,64 | 4,74 → 5,34 |
| Team-Spiele mit Fitness ≥ top am Anspruch (%) | 6,67 → 6,84 | 2,82 → 2,95 | 2,92 → 2,94 |
| Form der Aufgestellten: Streuung | 12,0 → 12,1 | 12,2 → 12,1 | 11,1 → 11,3 |
| Moral-Mitte je Verein Ø (Saisonende) | 65,0 → 65,0 | 62,9 → 63,0 | 60,9 → 60,8 |
| Heimkabine Ø Stufe (Saisonende) | 2,48 → 2,50 | 1,32 → 1,41 | 0,26 → 0,26 |
| Frische der Vielspieler vor dem Spiel (%) | 86,3 → 86,3 | 82,7 → 82,7 | 81,3 → 81,1 |
| Gekippte zurück zum 1. Spieltag der nächsten Saison (%) | 7,69 → 5,41 | 8,97 → 14,1 | 9,89 → 6,12 |
| Euphorie-Phasen ≥ 20 Wochen (%) | 32,3 → 36,0 | 39,2 → 39,7 | 39,2 → 40,5 |
| Kippende Vereine je Liga und Saison | 0,86 → 0,86 | 1,77 → 1,50 | 1,63 → 1,76 |
| Längste Niederlagenserie (Ø) | 12,5 → 11,7 | 10,5 → 10,9 | 12,1 → 12,5 |
| Fanstimmung je Vereinswoche (Ø) | 58,2 → 57,9 | 58,5 → 58,4 | 56,7 → 56,8 |
| Fanstimmung: Streuung über Vereinswochen | 12,8 → 12,7 | 12,6 → 12,5 | 12,1 → 12,4 |
| Sponsorenstimmung je Vereinswoche (Ø) | 67,2 → 67,1 | 64,9 → 64,8 | 63,1 → 63,1 |
| Vertrauen des Vorstands je Vereinswoche (Ø) | 64,1 → 64,3 | 59,0 → 60,6 | 60,1 → 59,6 |
| Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%) | 6 / 14 / 41 → 6 / 16 / 43 | 14 / 26 / 34 → 11 / 23 / 37 | 9 / 21 / 32 → 10 / 23 / 32 |
| Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | 0,02 → 0,00 | 0,23 → 0,07 | 0,01 → 0,09 |
| Vereine mit Auftrag des Vorstands in der Saison (%) | 16,1 → 17,0 | 30,2 → 27,6 | 24,5 → 26,1 |
| Trainerwechsel je Liga und Saison (14 Teams) | 1,23 → 1,36 | 2,09 → 2,23 | 1,48 → 1,54 |
| Anlässe je Verein und Monat (alle, mit stillen) | 5,24 → 5,18 | 5,67 → 5,62 | 5,20 → 5,21 |
| Pressekonferenzen je Verein und Saison | 0,34 → 0,36 | 0,81 → 0,72 | 0,66 → 0,74 |
| Verletzungen je Team und Saison | 20,6 → 20,5 | 24,1 → 23,9 | 24,5 → 24,6 |
| Kondition im März | 76,6 → 76,6 | 73,5 → 73,6 | 71,2 → 71,1 |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 836 | 9,7 | 99,8 | 10 | 11,7 | 18 | 9 (von 74) | 28,5 | 18 |
| alle | mittel | 836 | 8,3 | 99,8 | 12 | 10,9 | 16 | 13 (von 71) | 28,1 | 20 |
| alle | schwach | 704 | 6,7 | 99,1 | 18 | 7,8 | 17 | 7 (von 44) | 38,1 | 20 |
| 1 | gut | 220 | 12,6 | 122,7 | 17 | 7,7 | 17 | 6 (von 16) | 38,2 | 16 |
| 1 | mittel | 220 | 11,4 | 122,8 | 19 | 7,3 | 16 | 13 (von 16) | 38,6 | 19 |
| 1 | schwach | 176 | 10,1 | 123,0 | 26 | 2,3 | 15 | 0 (von 4) | 45,5 | 20 |
| 2 | gut | 220 | 10,3 | 102,6 | 10 | 13,6 | 21 | 7 (von 30) | 30,9 | 21 |
| 2 | mittel | 220 | 8,6 | 101,4 | 12 | 10,9 | 15 | 14 (von 21) | 28,6 | 21 |
| 2 | schwach | 176 | 7,0 | 101,9 | 15 | 13,1 | 15 | 9 (von 23) | 37,5 | 19 |
| 3 | gut | 396 | 7,8 | 85,4 | 5 | 12,9 | 16 | 14 (von 28) | 21,7 | 19 |
| 3 | mittel | 396 | 6,5 | 86,1 | 8 | 12,9 | 16 | 12 (von 34) | 22,0 | 21 |
| 3 | schwach | 352 | 4,8 | 85,7 | 15 | 8,0 | 19 | 6 (von 17) | 34,7 | 20 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,3 | 0,7 | 0,3 |
| Trainerwechsel: Saisonziel verfehlt | 1,0 | 1,4 | 1,1 |
| Trainerwechsel: Sommer | 0,8 | 1,5 | 1,1 |
| Abfindungen Trainer in der Saison (T€) | 49 | 47 | 23 |
| Wechsel in der Saison: passende Nachfolger Ø | 8,5 | 7,5 | 6,4 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,2 | 0,2 | 0,1 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -0,5 | -0,0 | 0,3 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,1 | 2,1 | 1,1 |
| davon ohne passenden Nachfolger | 0,1 | 0,0 | 0,0 |
| Freie Cheftrainer am Saisonende (Welt) | 22 | 22 | 22 |
| Trennungen von Unruhestiftern | 0,1 | 0,1 | 0,0 |
| Abfindungen Unruhestifter (T€) | 6 | 1 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,4 | 0,1 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,2 | 0,1 | 0,6 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,4 | 0,8 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,5 | 1,5 | 1,2 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,5 | 1,0 | 0,8 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,6 | 0,6 | 0,4 |
| Ehrungen des Mäzens | 0,2 | 0,3 | 0,2 |
| Benefizspiele / Kindertage in der Krise | 5,6 | 12,8 | 11,1 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,5 | 1,6 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 72 | 61 | 79 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 74 % (von 68) · Saisonziel 61 % (von 199) · Sommer 38 % (von 190). Abfindungen im Sommer sind nicht gemessen.

## KI-Maßnahmen (E3.52/E3.53): Stand ohne-p23

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 836 | 9,8 | 99,9 | 9 | 11,8 | 17 | 9 (von 74) | 25,2 | 19 |
| alle | mittel | 836 | 8,2 | 99,4 | 13 | 8,9 | 15 | 8 (von 52) | 30,4 | 21 |
| alle | schwach | 704 | 6,8 | 99,3 | 17 | 9,8 | 15 | 8 (von 53) | 36,2 | 20 |
| 1 | gut | 220 | 12,7 | 123,0 | 14 | 6,4 | 16 | 7 (von 14) | 27,7 | 19 |
| 1 | mittel | 220 | 11,3 | 122,3 | 22 | 5,9 | 12 | 9 (von 11) | 42,7 | 21 |
| 1 | schwach | 176 | 10,2 | 123,3 | 25 | 5,1 | 12 | 0 (von 8) | 47,2 | 19 |
| 2 | gut | 220 | 10,4 | 102,5 | 11 | 12,7 | 20 | 12 (von 25) | 30,9 | 22 |
| 2 | mittel | 220 | 8,6 | 102,0 | 14 | 8,2 | 15 | 13 (von 16) | 31,4 | 17 |
| 2 | schwach | 176 | 7,1 | 102,2 | 17 | 9,7 | 13 | 12 (von 17) | 37,5 | 21 |
| 3 | gut | 396 | 8,0 | 85,7 | 4 | 14,4 | 15 | 9 (von 35) | 20,7 | 18 |
| 3 | mittel | 396 | 6,3 | 85,4 | 8 | 10,9 | 16 | 4 (von 25) | 23,0 | 22 |
| 3 | schwach | 352 | 4,9 | 85,8 | 12 | 12,2 | 16 | 7 (von 28) | 30,1 | 19 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,3 | 0,6 | 0,3 |
| Trainerwechsel: Saisonziel verfehlt | 1,0 | 1,7 | 1,3 |
| Trainerwechsel: Sommer | 0,8 | 1,2 | 1,2 |
| Abfindungen Trainer in der Saison (T€) | 49 | 51 | 21 |
| Wechsel in der Saison: passende Nachfolger Ø | 8,8 | 8,0 | 6,1 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,2 | -0,0 | 0,2 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -1,1 | 0,2 | 0,3 |
| Vereinswochen, in denen der Vorstand wechseln will | 0,9 | 2,0 | 1,3 |
| davon ohne passenden Nachfolger | 0,0 | 0,0 | 0,0 |
| Freie Cheftrainer am Saisonende (Welt) | 22 | 22 | 22 |
| Trennungen von Unruhestiftern | 0,1 | 0,0 | 0,1 |
| Abfindungen Unruhestifter (T€) | 5 | 2 | 1 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,2 | 0,1 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,2 | 0,0 | 0,2 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,3 | 0,7 | 1,5 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,2 | 1,2 | 1,8 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,4 | 1,0 | 1,0 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,5 | 0,4 | 0,5 |
| Ehrungen des Mäzens | 0,3 | 0,3 | 0,1 |
| Benefizspiele / Kindertage in der Krise | 5,7 | 11,7 | 11,9 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,6 | 1,7 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 67 | 86 | 96 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 65 % (von 62) · Saisonziel 56 % (von 222) · Sommer 36 % (von 187). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
