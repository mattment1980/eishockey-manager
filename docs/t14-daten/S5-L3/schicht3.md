# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 4 Welten × 12 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 65,0 % | 64,8 % | 66,5 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,24 | 0,15 | 0,11 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 3 / 23 / 74 | 3 / 25 / 51 / 20 | 49 / 32 / 18 / 1 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 6.0 / 5.2 | 5.4 / 5.9 | 4.9 / 4.4 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.5 (12.5) | 49.8 (12.5) | 50.1 (11.7) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 39.9 / 0.4 | 28.1 / 0.8 | 18.0 / 1.4 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.7 (12.0) | 63.0 (12.2) | 59.2 (12.2) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 7,51 % 🟢 | 4,64 % 🟢 | 3,14 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 41.2 / 30.0 / 20.5 / 7.5 / 2.8 / 0.7 | 28.8 / 20.2 / 13.3 / 4.6 / 1.5 / 0.4 | 21.9 / 14.8 / 9.7 / 3.1 / 0.9 / 0.2 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.7 / 50.5 / 72.4 | 63.0 / 49.8 / 67.8 | 59.2 / 50.1 / 65.1 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 11.8 / 7.6 / 7.1 | 5.8 / 8.8 / 3.1 | 2.2 / 7.1 / 3.0 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.90 / 11.72 / 11.65 / 11.68 / 11.70 / 11.63 / 11.61 / 11.59 / 11.57 / 11.53 / 11.39 | 9.45 / 9.44 / 9.57 / 9.51 / 9.52 / 9.40 / 9.38 / 9.29 / 9.36 / 9.42 / 9.48 | 7.99 / 7.93 / 7.89 / 7.88 / 7.84 / 7.87 / 7.97 / 7.94 / 8.02 / 7.96 / 7.97 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 51.5 / 59.4 / 65.0 / 70.9 / 77.6 | 49.3 / 56.5 / 62.8 / 69.5 / 75.2 | 44.0 / 54.1 / 60.4 / 66.3 / 77.8 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 49 / 49 | 2 / 70 / 27 / 1 | 82 / 18 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 2,89 🟢 | 1,75 🟡 | 0,53 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 1,00 🟢 | 1,45 🟢 | 2,06 🟡 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,67 🟡 | 0,67 🟡 | 0,67 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 31,8 % | 42,2 % | 44,6 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 52,1 % | 51,0 % | 52,3 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 16,3 % | 8,20 % | 5,13 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 63,4 % 🟡 | 57,6 % 🔴 | 47,3 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 4,39 % | 1,13 % | 2,00 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 6,27 🟢 | 5,75 🟢 | 3,89 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 34,8 % | 36,0 % | 41,8 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 83 / 29 / 12 / 2 / 2 | 68 / 21 / 7 / 4 / 1 | 71 / 34 / 15 / 6 / 2 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 43 / 41 / 71 | 72 / 69 / 96 | 173 / 122 / 87 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 72 / 40 / 28 / 19 / 10 | 79 / 46 / 28 / 15 / 8 | 76 / 45 / 25 / 15 / 8 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 187 / 176 / 183 | 184 / 167 / 138 | 248 / 232 / 207 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 2,44 % 🟢 | 4,29 % 🟢 | 5,56 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 2,44 % 🟢 | 1,43 % 🟢 | 2,44 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 18,5 % 🔴 | 14,6 % 🔴 | 14,8 % 🔴 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 10,2 % 🔴 | 8,28 % 🔴 | 8,47 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.5 / 12.0 | 10.7 / 10.8 | 12.9 / 13.0 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,81 | 0,77 | 0,73 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,5 🟢 | 50,2 🟢 | 47,5 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,8 🟢 | 49,7 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 2,01 🟢 | 1,85 🟢 | 0,53 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,20 🟢 | 0,13 🟢 | -0,02 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 49 (von 184) | 47 (von 275) | 45 (von 359) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 30,3 | 27,5 | 24,5 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,20 🟢 | 1,43 🟢 | 1,59 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,46 🟢 | 0,37 🟢 | 0,31 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 11,9 % 🟢 | 11,5 % 🟢 | 8,39 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 8,12 🟢 | 6,97 🟢 | 6,22 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,79 🟢 | 2,03 🟢 | 2,08 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,19 | 5,53 | 5,22 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 1,35 🟢 | 1,06 🟢 | 0,67 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 6,00 | 7,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.58 · gespraech 3.75 · maezenAbend 0.00 · pressekonferenz 0.34 · psyClubs 0.50 · teamEvent 0.02 · teamabendP12 1.72 · unruhestifterAufgeloest 0.01 | familienausflug 0.37 · gespraech 3.73 · maezenAbend 0.01 · motivationscoach 0.00 · pressekonferenz 0.64 · psyClubs 0.32 · teamEvent 0.02 · teamabendP12 1.11 · unruhestifterAufgeloest 0.00 | familienausflug 0.24 · gespraech 3.79 · maezenAbend 0.01 · motivationscoach 0.01 · pressekonferenz 0.80 · psyClubs 0.16 · teamEvent 0.00 · teamabendP12 0.53 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,30 | 1,89 | 1,58 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 2,43 🟡 | 1,34 🟢 | 0,71 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,20 | 0,07 | 0,05 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,55 | 1,21 | 1,31 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 21,0 | 18,0 | 23,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 58.5 (12.8) | 58.0 (12.5) | 56.1 (11.6) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 63,4 | 60,6 | 58,0 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 6 / 17 / 39 | 10 / 23 / 37 | 11 / 25 / 29 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 9,58 % | 13,8 % | 16,3 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 19,0 % | 28,4 % | 28,9 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.3 / 1.0 / 0.5 | 0.5 / 1.3 / 0.6 | 0.5 / 1.1 / 0.4 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 22 / 42 | 22 / 42 | 22 / 42 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.5 / 0.5 | 1.4 / 1.0 | 1.6 / 1.2 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.0 / 6.5 | 0.1 / 10.3 | 0.1 / 11.7 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,36 | 0,27 | 0,31 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,4 🟢 | 67,8 🟡 | 65,1 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,0 % 🟢 | 88,8 % 🟢 | 87,8 % 🟡 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,33 🟢 | 0,36 🔴 | 0,26 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,88 % 🟢 | 5,38 % 🟡 | 7,46 % 🔴 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 76,7 🟢 | 73,6 🟢 | 71,1 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,0 🟢 | 23,6 🟢 | 24,5 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,22 🟢 | 1,60 🟢 | 1,78 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 4,38 % 🟢 | 8,49 % 🟢 | 11,9 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 36,6 🟢 | 32,7 🟢 | 23,5 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,29 % 🟢 | 2,36 % 🟢 | 1,70 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,54 | 0,31 | -0,99 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,5 % 🟢 | 83,3 % 🟢 | 82,5 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,5 % | 83,0 % | 81,4 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 53 % · team 536 | 43 % · team 429 | 30 % · team 546 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,05 | 0,73 | 0,81 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,12 | 1,48 | 1,73 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,74 | 1,58 | 1,56 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 63.8 / 85.5 | 66.1 / 84.9 | 62.2 / 80.5 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.5 / 93.4 / 96.1 | 84.9 / 92.6 / 95.7 | 80.5 / 89.2 / 92.8 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

38 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Tore pro Spiel | Liga 1 | 6,41 | 5.7 bis 6.4 | gelb |
| Spiele mit 10+ Toren | Liga 1 | 12,15 | höchstens 10 | gelb |
| Spiele mit 10+ Toren | Liga 2 | 10,22 | höchstens 10 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 2 | 32,81 | 33 bis 39 | gelb |
| Torhüterwechsel | Liga 1 | 13,54 | 6 bis 12 | rot |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 89,64 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 89,51 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,17 | 90.2 bis 91 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 3 | 66,52 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 3 | 88,69 | 85 bis 88 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 81,04 | 70 bis 80 | gelb |
| Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 56,82 | 70 bis 100 | rot |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 28,42 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 29,90 | 30 bis 32 | gelb |
| Schussquote | Liga 1 | 10,81 | 9.5 bis 10.5 | gelb |
| Schussquote | Liga 2 | 10,93 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,41 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,58 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 1 | 3,38 | 2.8 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,39 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,55 | 3.1 bis 3.3 | gelb |
| Überzahlquote (Liga) | Liga 3 | 18,44 | 19 bis 22 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,62 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 3 | 17,63 | 14 bis 16 | rot |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 78,19 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 63,31 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 55,52 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 16,08 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 37,17 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 26,15 | 28 bis 33 | rot |
| Torjäger, Tore (52 Spiele) | Liga 3 | 34,46 | 35 bis 38 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 24,33 | 12 bis 19 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 17,45 | 18 bis 22 | gelb |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 1 | 54,19 | 45 bis 50 | rot |
| Bullys je Spiel | Liga 2 | 56,95 | 57 bis 60 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,74 | 20 bis 22 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 836 | 10,1 | 99,5 | 8 | 13,8 | 17 | 2 (von 85) | 26,8 | 19 |
| alle | mittel | 836 | 8,5 | 99,4 | 13 | 9,7 | 15 | 11 (von 66) | 29,1 | 19 |
| alle | schwach | 704 | 6,9 | 98,3 | 14 | 10,5 | 14 | 11 (von 53) | 31,3 | 21 |
| 1 | gut | 220 | 12,7 | 122,7 | 17 | 5,5 | 16 | 10 (von 10) | 31,4 | 18 |
| 1 | mittel | 220 | 11,6 | 123,4 | 19 | 9,1 | 18 | 25 (von 20) | 38,2 | 19 |
| 1 | schwach | 176 | 10,3 | 123,3 | 23 | 5,7 | 14 | 11 (von 9) | 39,8 | 22 |
| 2 | gut | 220 | 10,9 | 101,6 | 6 | 16,8 | 17 | 0 (von 34) | 28,6 | 19 |
| 2 | mittel | 220 | 9,1 | 101,3 | 17 | 5,9 | 13 | 8 (von 13) | 31,4 | 20 |
| 2 | schwach | 176 | 7,3 | 101,0 | 18 | 8,0 | 12 | 25 (von 12) | 36,9 | 19 |
| 3 | gut | 396 | 8,2 | 85,4 | 4 | 16,7 | 18 | 2 (von 41) | 23,2 | 20 |
| 3 | mittel | 396 | 6,5 | 85,1 | 7 | 12,1 | 15 | 3 (von 33) | 22,7 | 20 |
| 3 | schwach | 352 | 4,9 | 84,5 | 8 | 14,2 | 15 | 6 (von 32) | 24,1 | 21 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,3 | 0,5 | 0,5 |
| Trainerwechsel: Saisonziel verfehlt | 1,0 | 1,3 | 1,1 |
| Trainerwechsel: Sommer | 0,5 | 0,6 | 0,4 |
| Abfindungen Trainer in der Saison (T€) | 47 | 52 | 23 |
| Wechsel in der Saison: passende Nachfolger Ø | 9,0 | 10,1 | 12,0 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,0 | 0,1 | 0,2 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -1,0 | 0,5 | 0,3 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,2 | 2,0 | 1,5 |
| davon ohne passenden Nachfolger | 0,2 | 0,7 | 0,3 |
| Freie Cheftrainer am Saisonende (Welt) | 32 | 32 | 32 |
| Trennungen von Unruhestiftern | 0,2 | 0,1 | 0,0 |
| Abfindungen Unruhestifter (T€) | 17 | 2 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,3 | 0,1 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,4 | 0,2 | 0,5 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,4 | 0,2 | 0,3 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 1,0 | 1,1 | 2,0 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,5 | 1,0 | 1,2 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,5 | 0,5 | 0,7 |
| Ehrungen des Mäzens | 0,0 | 0,1 | 0,1 |
| Benefizspiele / Kindertage in der Krise | 6,5 | 10,3 | 11,7 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,5 | 1,4 | 1,6 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 77 | 70 | 86 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 57 % (von 75) · Saisonziel 52 % (von 194) · Sommer 27 % (von 79). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
