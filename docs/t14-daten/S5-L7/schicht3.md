# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 4 Welten × 12 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,2 % | 65,5 % | 65,0 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,23 | 0,12 | 0,10 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 2 / 25 / 73 | 7 / 26 / 57 / 10 | 53 / 33 / 14 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.0 / 5.2 | 4.5 / 5.8 | 3.9 / 4.1 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.0 (12.0) | 49.3 (12.0) | 49.6 (11.1) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 40.9 / 0.4 | 26.8 / 1.1 | 18.1 / 1.4 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 67.0 (12.0) | 62.5 (12.4) | 59.2 (12.3) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 6,76 % 🟢 | 2,77 % 🟢 | 2,39 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 40.0 / 28.7 / 19.4 / 6.8 / 2.1 / 0.5 | 25.2 / 16.6 / 9.9 / 2.8 / 0.6 / 0.1 | 19.5 / 12.4 / 7.7 / 2.4 / 0.7 / 0.2 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 67.0 / 50.0 / 72.2 | 62.5 / 49.3 / 67.5 | 59.2 / 49.6 / 64.9 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 12.8 / 6.3 / 6.5 | 4.8 / 6.0 / 3.0 | 2.2 / 4.5 / 3.0 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.89 / 11.67 / 11.62 / 11.60 / 11.69 / 11.53 / 11.64 / 11.59 / 11.57 / 11.43 / 11.35 | 9.50 / 9.55 / 9.57 / 9.62 / 9.45 / 9.41 / 9.46 / 9.44 / 9.40 / 9.37 / 9.50 | 7.93 / 7.92 / 7.93 / 7.88 / 8.00 / 7.94 / 7.93 / 7.90 / 8.03 / 8.07 / 8.02 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 51.8 / 59.7 / 65.5 / 71.9 / 79.2 | 46.9 / 56.8 / 62.4 / 68.3 / 77.1 | 44.0 / 54.6 / 60.5 / 66.7 / 74.7 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 50 / 48 | 3 / 72 / 24 / 1 | 78 / 22 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 3,27 🟡 | 1,43 🔴 | 0,60 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,82 🟡 | 1,75 🟢 | 2,15 🟡 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,50 🟢 | 0,50 🟢 | 0,50 🟢 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 44,4 % | 31,2 % | 35,8 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 60,2 % | 47,9 % | 51,0 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 10,8 % | 5,56 % | 3,85 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | ohne Ziel – Information; Ziel ersetzt durch „keine neue oder höchstens halb so schwere Krise“ (O-117, Matthias 27.12.2026) | 66,7 % | 47,1 % | 38,2 % | |
| A12 (O-117) | Gekippte Vereine, alle Ligen zusammen: danach keine neue oder höchstens halb so schwere Krise | 70 bis 100 – Schwere = Punkte unter −40 × Wochen; ohne die Änderungen aus O-117: S5-L5 72,7 %, S5-L6 63,3 %, zusammen 68 % (244 von 360, je 12 Saisons). Etwa 61 bis 75 % = Wirkung nicht nachweisbar | 56,2 % 🔴 | 56,2 % 🔴 | 56,2 % 🔴 | |
| A12 (O-117) | dasselbe je Liga der Krisensaison, mit Fallzahl | ohne Ziel – Information; S5-L5 80 / 79 / 68 %, S5-L6 58 / 69 / 62 % | 23 von 33 (70 %) | 42 von 70 (60 %) | 62 von 123 (50 %) | |
| A12 (O-117) | Gekippte Vereine, die danach in die Regionalliga absteigen und oben fehlen | ohne Ziel – Information; Liga 3 in S5-L5 35 von 134 (20 schwer), in S5-L6 42 von 132 (19 schwer) | 0 von 33 (0 schwer) | 0 von 70 (0 schwer) | 34 von 157 (20 schwer) | |
| A12 (O-117) | Schwere Krisen, alle Ligen zusammen: im Jahr danach wieder schwer | ohne Ziel – schwer ab 300; S5-L5 29 %, S5-L6 45 % (58 und 60 Fälle, grob) | 56,2 % | 56,2 % | 56,2 % | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 1,05 % | 0,97 % | 1,53 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,89 🟢 | 5,55 🟢 | 4,31 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 39,0 % | 40,6 % | 38,9 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 69 / 20 / 11 / 3 / 3 | 68 / 37 / 14 / 8 / 4 | 76 / 38 / 18 / 6 / 3 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 35 / 34 / 60 | 76 / 68 / 94 | 184 / 141 / 69 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 76 / 45 / 33 / 23 / 17 | 82 / 51 / 34 / 22 / 7 | 78 / 49 / 29 / 17 / 7 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 162 / 148 / 170 | 173 / 163 / 93 | 269 / 254 / 124 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 2,94 % 🟢 | 8,45 % 🟢 | 5,59 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 2,94 % 🟢 | 4,29 % 🟢 | 2,82 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 23,4 % 🔴 | 22,3 % 🔴 | 17,0 % 🔴 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 17,0 % 🔴 | 7,32 % 🔴 | 7,39 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 10.4 / 11.1 | 10.7 / 12.9 | 12.4 / 12.6 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,78 | 0,79 | 0,74 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,8 🟢 | 50,0 🟢 | 47,6 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,8 🟢 | 49,7 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,35 🟢 | 0,49 🟢 | 1,27 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,26 🟢 | -0,04 🟢 | 0,10 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 47 (von 178) | 52 (von 259) | 51 (von 382) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 32,7 | 26,3 | 24,4 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,22 🟢 | 1,56 🟢 | 1,71 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,50 🟢 | 0,38 🟢 | 0,26 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 9,25 % 🟢 | 12,3 % 🟢 | 8,04 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 9,54 🟢 | 7,43 🟢 | 5,25 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,76 🟢 | 2,06 🟢 | 2,16 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,24 | 5,58 | 5,32 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 1,37 🟢 | 1,12 🟢 | 0,72 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 5,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.49 · gespraech 3.52 · maezenAbend 0.02 · motivationscoach 0.00 · pressekonferenz 0.34 · psyClubs 0.48 · teamEvent 0.03 · teamabendP12 1.37 · unruhestifterAufgeloest 0.01 | familienausflug 0.33 · gespraech 3.84 · maezenAbend 0.05 · motivationscoach 0.01 · pressekonferenz 0.71 · psyClubs 0.29 · teamEvent 0.01 · teamabendP12 0.92 · unruhestifterAufgeloest 0.01 | familienausflug 0.22 · gespraech 3.78 · maezenAbend 0.02 · motivationscoach 0.01 · pressekonferenz 0.89 · psyClubs 0.16 · teamEvent 0.00 · teamabendP12 0.57 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,14 | 2,25 | 1,82 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,75 🟢 | 1,34 🟢 | 1,38 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,09 | 0,09 | 0,01 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,38 | 1,23 | 1,46 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 18,0 | 23,0 | 23,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 58.3 (13.1) | 58.3 (12.6) | 56.4 (11.9) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 64,2 | 60,5 | 58,1 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 6 / 13 / 41 | 12 / 23 / 38 | 13 / 25 / 31 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 9,74 % | 15,6 % | 18,3 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 16,7 % | 28,6 % | 30,2 % | |
| A44 (O-117) | Aufträge des Vorstands: erfüllt | ohne Ziel – vor O-117 21 % (Endwelten S5-L5) | 40,8 % | 38,6 % | 42,0 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.2 / 1.0 / 1.0 | 0.8 / 1.5 / 1.6 | 0.6 / 1.3 / 1.7 | |
| A45 (O-117) | Trainerwechsel im Sommer je Welt und Saison / Abfindungen zusammen / davon Vereine im Minus | ohne Ziel – Information; Wechsel S5-L5 0,36 / 0,45 / 0,82, S5-L6 0,25 / 0,52 / 0,80, im Minus dort nicht möglich | 1,45 / 134 T€ / 40 von 64 | 1,61 / 138 T€ / 38 von 71 | 3,57 / 110 T€ / 89 von 157 | |
| A45 (O-117) | je Trainerwechsel im Sommer: Abfindung / Mehrgehalt im Jahr (Ø) | ohne Ziel – Information; minus = der neue verdient weniger | 92 T€ / 40 T€ | 85 T€ / 31 T€ | 31 T€ / 12 T€ | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 20 / 23 | 20 / 23 | 20 / 23 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.4 / 0.5 | 1.4 / 1.2 | 1.7 / 1.2 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.2 / 4.6 | 0.6 / 11.0 | 0.2 / 12.1 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,35 | 0,27 | 0,31 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 67.5 bis 72 / 65 bis 69 | 72,3 🟢 | 67,6 🟢 | 65,0 🟡 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 / 88 bis 93 / 87.5 bis 93 | 91,0 % 🟢 | 88,6 % 🟢 | 87,7 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 3,06 🟢 | 3,74 🟢 | 4,14 🟡 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 / höchstens 5 / höchstens 8 | 1,96 % 🟢 | 5,98 % 🟡 | 7,90 % 🟢 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 76,6 🟢 | 73,4 🟢 | 71,1 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,0 🟢 | 24,5 🟢 | 24,6 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,20 🟢 | 1,71 🟢 | 1,80 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 / höchstens 12 / höchstens 13 | 3,93 % 🟢 | 10,5 % 🟢 | 12,2 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 36,4 🟢 | 34,6 🟢 | 24,8 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,56 % 🟢 | 2,63 % 🟢 | 1,71 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -1,34 | 0,05 | -1,00 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,3 % 🟢 | 83,1 % 🟢 | 82,3 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,2 % | 82,7 % | 81,1 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 52 % · team 525 | 43 % · team 435 | 31 % · team 536 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,75 | 1,11 | 0,80 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,96 | 1,40 | 1,87 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,73 | 1,69 | 1,56 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 63.2 / 85.2 | 65.7 / 84.9 | 62.8 / 80.7 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.2 / 93.0 / 95.8 | 84.9 / 92.7 / 95.7 | 80.7 / 89.4 / 93.0 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

36 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 10+ Toren | Liga 1 | 10,05 | höchstens 10 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 3 | 31,91 | 33 bis 39 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 89,42 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 89,30 | 90.2 bis 91 | gelb |
| Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 61,36 | 70 bis 100 | rot |
| Startwelt: Welten, in denen derselbe Verein Letzter wird | Liga 3 | 75,00 | höchstens 50 | rot |
| Schussversuche je Team und Spiel | Liga 1 | 49,92 | 50 bis 54 | gelb |
| Schussversuche je Team und Spiel | Liga 2 | 49,44 | 50 bis 54 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 1 | 28,00 | 28 bis 30 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 27,53 | 30 bis 32 | rot |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,30 | 30 bis 32 | rot |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,90 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 2 | 8,96 | 9 bis 10.5 | gelb |
| Schussquote | Liga 1 | 11,06 | 9.5 bis 10.5 | rot |
| Schussquote | Liga 2 | 11,15 | 9 bis 10.5 | rot |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,49 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,58 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,55 | 3.1 bis 3.5 | gelb |
| Überzahlquote (Liga) | Liga 2 | 18,77 | 19 bis 22 | gelb |
| Vorlagen je Tor | Liga 1 | 1,62 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,62 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,63 | 1.65 bis 1.75 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 75,71 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 61,54 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 54,18 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 14,19 | 3 bis 10 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 3 | 7,42 | 8 bis 19 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 34,33 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 23,55 | 28 bis 33 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 22,73 | 12 bis 19 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 15,98 | 18 bis 22 | rot |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 3 | 43,83 | 44 bis 56 | gelb |
| Spiele mit Penaltyschießen | Liga 3 | 10,58 | 7 bis 10 | gelb |
| Bullys je Spiel | Liga 1 | 56,77 | 57 bis 60 | gelb |
| Bullys je Spiel | Liga 2 | 55,98 | 57 bis 60 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,82 | 20 bis 22 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 836 | 9,8 | 99,5 | 8 | 15,0 | 20 | 2 (von 95) | 26,4 | 20 |
| alle | mittel | 836 | 8,4 | 99,8 | 13 | 10,4 | 16 | 10 (von 72) | 29,1 | 20 |
| alle | schwach | 704 | 6,9 | 98,7 | 16 | 10,1 | 15 | 8 (von 53) | 34,9 | 20 |
| 1 | gut | 220 | 12,6 | 123,0 | 21 | 6,4 | 20 | 0 (von 13) | 37,7 | 20 |
| 1 | mittel | 220 | 11,5 | 123,6 | 18 | 5,9 | 11 | 25 (von 12) | 31,4 | 20 |
| 1 | schwach | 176 | 10,2 | 123,0 | 25 | 4,5 | 11 | 14 (von 7) | 40,3 | 21 |
| 2 | gut | 220 | 10,2 | 101,2 | 5 | 15,9 | 19 | 3 (von 31) | 23,2 | 19 |
| 2 | mittel | 220 | 8,7 | 101,4 | 18 | 10,5 | 16 | 13 (von 23) | 35,0 | 21 |
| 2 | schwach | 176 | 7,0 | 101,1 | 19 | 9,1 | 16 | 0 (von 13) | 36,9 | 21 |
| 3 | gut | 396 | 8,0 | 85,4 | 2 | 19,2 | 20 | 2 (von 51) | 22,0 | 20 |
| 3 | mittel | 396 | 6,4 | 85,7 | 8 | 12,9 | 17 | 3 (von 37) | 24,5 | 20 |
| 3 | schwach | 352 | 5,1 | 85,2 | 11 | 13,4 | 16 | 9 (von 33) | 31,3 | 19 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,2 | 0,8 | 0,6 |
| Trainerwechsel: Saisonziel verfehlt | 1,0 | 1,5 | 1,3 |
| Trainerwechsel: Sommer | 1,0 | 1,6 | 1,7 |
| Abfindungen Trainer in der Saison (T€) | 51 | 118 | 40 |
| Wechsel in der Saison: passende Nachfolger Ø | 9,0 | 8,1 | 6,7 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,2 | 0,1 | 0,2 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -0,9 | 0,4 | 0,5 |
| Vereinswochen, in denen der Vorstand wechseln will | 0,6 | 1,7 | 1,4 |
| davon ohne passenden Nachfolger | 0,0 | 0,2 | 0,1 |
| Freie Cheftrainer am Saisonende (Welt) | 22 | 22 | 22 |
| Trennungen von Unruhestiftern | 0,1 | 0,1 | 0,0 |
| Abfindungen Unruhestifter (T€) | 2 | 1 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,1 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,2 | 0,5 | 0,2 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,1 | 1,1 | 2,0 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,5 | 1,1 | 1,9 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,5 | 1,2 | 1,2 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,4 | 0,8 | 0,6 |
| Ehrungen des Mäzens | 0,2 | 0,6 | 0,2 |
| Benefizspiele / Kindertage in der Krise | 4,6 | 11,0 | 12,1 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,4 | 1,7 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 83 | 60 | 60 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 71 % (von 87) · Saisonziel 65 % (von 211) · Sommer 44 % (von 252). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
