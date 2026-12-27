# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 4 Welten × 15 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,7 % | 65,4 % | 65,7 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,23 | 0,15 | 0,11 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 4 / 24 / 72 | 6 / 22 / 59 / 13 | 58 / 30 / 13 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.5 / 5.3 | 5.5 / 6.2 | 4.7 / 4.2 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.3 (12.3) | 49.7 (12.6) | 50.0 (11.5) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 38.0 / 0.4 | 28.6 / 0.7 | 18.2 / 1.2 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.2 (12.1) | 63.1 (12.1) | 59.3 (12.1) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 7,59 % 🟢 | 3,80 % 🟢 | 2,51 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 38.0 / 28.0 / 19.4 / 7.6 / 2.6 / 0.6 | 27.5 / 19.1 / 12.3 / 3.8 / 1.1 / 0.2 | 21.4 / 13.9 / 8.5 / 2.5 / 0.7 / 0.2 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.2 / 50.3 / 72.2 | 63.1 / 49.7 / 67.7 | 59.3 / 50.0 / 65.0 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 11.6 / 7.7 / 6.6 | 5.2 / 8.1 / 2.9 | 2.0 / 6.2 / 2.8 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.96 / 11.80 / 11.72 / 11.67 / 11.57 / 11.66 / 11.59 / 11.47 / 11.49 / 11.46 / 11.48 / 11.53 / 11.50 / 11.58 | 9.52 / 9.50 / 9.61 / 9.58 / 9.65 / 9.48 / 9.47 / 9.51 / 9.45 / 9.44 / 9.42 / 9.49 / 9.60 / 9.69 | 8.03 / 7.94 / 7.91 / 7.93 / 7.93 / 7.93 / 8.02 / 7.99 / 8.10 / 8.15 / 8.09 / 8.09 / 8.13 / 8.24 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 47.8 / 59.2 / 64.9 / 70.6 / 76.8 | 49.0 / 57.1 / 63.2 / 69.4 / 78.0 | 46.3 / 54.3 / 60.5 / 67.0 / 77.2 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 1 / 52 / 46 | 2 / 66 / 31 / 0 | 77 / 23 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 3,07 🟡 | 1,70 🟡 | 0,54 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 1,07 🟢 | 1,45 🟢 | 1,83 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,57 🟡 | 0,57 🟡 | 0,57 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 41,7 % | 42,0 % | 32,1 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 57,5 % | 49,5 % | 46,2 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 13,6 % | 7,89 % | 7,63 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 53,7 % 🔴 | 59,2 % 🔴 | 46,4 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 1,92 % | 3,65 % | 2,48 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,59 🟢 | 5,63 🟢 | 3,96 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 40,6 % | 36,8 % | 37,6 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 73 / 28 / 13 / 4 / 4 | 58 / 25 / 6 / 3 / 2 | 68 / 25 / 8 / 5 / 3 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 60 / 55 / 89 | 90 / 86 / 70 | 200 / 144 / 85 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 73 / 44 / 26 / 15 / 10 | 79 / 48 / 30 / 19 / 7 | 72 / 43 / 24 / 15 / 8 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 203 / 187 / 198 | 226 / 214 / 127 | 332 / 313 / 121 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 3,64 % 🟢 | 3,45 % 🟢 | 4,83 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 3,64 % 🟢 | 2,33 % 🟢 | 2,76 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 15,2 % 🔴 | 18,5 % 🔴 | 15,0 % 🔴 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 10,5 % 🔴 | 6,98 % 🔴 | 7,99 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.3 / 11.4 | 11.6 / 10.7 | 12.8 / 11.8 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,81 | 0,77 | 0,80 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,2 🟢 | 50,4 🟢 | 47,6 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,8 🟢 | 49,7 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,17 🟢 | 1,04 🟢 | 0,34 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,08 🟢 | 0,07 🟢 | 0,13 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 52 (von 230) | 45 (von 339) | 50 (von 479) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 30,5 | 29,7 | 23,8 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,08 🟢 | 1,35 🟢 | 1,59 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,46 🟢 | 0,33 🟢 | 0,24 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 10,6 % 🟢 | 12,1 % 🟢 | 9,68 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 8,61 🟢 | 7,05 🟢 | 5,10 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,84 🟢 | 1,95 🟢 | 2,01 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,22 | 5,48 | 5,11 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 1,28 🟢 | 1,11 🟢 | 0,68 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 7,00 | 6,00 | 7,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.51 · gespraech 3.74 · maezenAbend 0.03 · pressekonferenz 0.41 · psyClubs 0.48 · teamEvent 0.02 · teamabendP12 1.70 · unruhestifterAufgeloest 0.00 | familienausflug 0.45 · gespraech 3.61 · maezenAbend 0.04 · motivationscoach 0.00 · pressekonferenz 0.60 · psyClubs 0.32 · teamEvent 0.02 · teamabendP12 1.20 · unruhestifterAufgeloest 0.00 | familienausflug 0.24 · gespraech 3.58 · maezenAbend 0.02 · motivationscoach 0.01 · pressekonferenz 0.68 · psyClubs 0.15 · teamEvent 0.01 · teamabendP12 0.59 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,36 | 1,86 | 1,59 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,38 🟢 | 1,02 🟢 | 0,76 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,05 | 0,02 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,61 | 0,93 | 1,14 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 16,0 | 19,0 | 21,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 58.2 (12.7) | 58.1 (12.4) | 56.2 (11.5) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 63,5 | 60,3 | 59,5 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 7 / 16 / 40 | 10 / 22 / 35 | 9 / 22 / 31 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 9,82 % | 12,9 % | 13,5 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 18,5 % | 27,7 % | 26,1 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.5 / 0.9 / 0.2 | 0.5 / 1.3 / 0.6 | 0.4 / 1.2 / 0.5 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 23 / 92 | 23 / 92 | 23 / 92 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.4 / 0.6 | 1.5 / 1.0 | 1.7 / 1.0 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.2 / 6.7 | 0.5 / 8.7 | 0.2 / 10.7 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,33 | 0,32 | 0,31 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 67.5 bis 72 / 65 bis 69 | 72,3 🟢 | 67,8 🟢 | 65,0 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 / 88 bis 93 / 87.5 bis 93 | 90,9 % 🟢 | 88,7 % 🟢 | 87,7 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 3,07 🟢 | 3,75 🟢 | 4,14 🟡 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 / höchstens 5 / höchstens 8 | 1,92 % 🟢 | 5,64 % 🟡 | 7,53 % 🟢 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 76,7 🟢 | 73,6 🟢 | 71,2 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,4 🟢 | 23,9 🟢 | 24,4 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,26 🟢 | 1,67 🟢 | 1,79 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 / höchstens 12 / höchstens 13 | 4,83 % 🟢 | 9,78 % 🟢 | 11,8 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 35,6 🟢 | 33,8 🟢 | 24,3 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,62 % 🟢 | 2,60 % 🟢 | 1,46 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,55 | -0,16 | -1,79 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,3 % 🟢 | 83,1 % 🟢 | 81,9 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,2 % | 82,7 % | 81,4 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 51 % · team 650 | 42 % · team 547 | 30 % · team 682 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,88 | 1,11 | 0,81 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,15 | 1,35 | 1,73 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,75 | 1,59 | 1,56 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 63.0 / 85.5 | 65.4 / 85.0 | 62.1 / 80.8 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.5 / 93.4 / 96.0 | 85.0 / 92.7 / 95.7 | 80.8 / 89.5 / 93.1 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

29 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 10+ Toren | Liga 1 | 11,10 | höchstens 10 | gelb |
| Spiele mit 10+ Toren | Liga 2 | 10,75 | höchstens 10 | gelb |
| Spiele mit 10+ Toren | Liga 3 | 10,18 | höchstens 10 | gelb |
| Torhüterwechsel | Liga 1 | 12,37 | 6 bis 12 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 89,64 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 89,66 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 89,96 | 90 bis 91 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 80,30 | 70 bis 80 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,07 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 29,39 | 30 bis 32 | gelb |
| Schussquote | Liga 1 | 10,82 | 9.5 bis 10.5 | gelb |
| Schussquote | Liga 2 | 10,78 | 9 bis 10.5 | gelb |
| Schussquote | Liga 3 | 10,51 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,37 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,39 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 1 | 3,51 | 2.8 bis 3.5 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,61 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,62 | 1.65 bis 1.75 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 77,17 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 62,73 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 55,48 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 15,57 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 35,12 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 27,26 | 28 bis 33 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 24,07 | 12 bis 19 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 17,83 | 18 bis 22 | gelb |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 1 | 54,92 | 45 bis 50 | rot |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,94 | 20 bis 22 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 1064 | 9,9 | 100,1 | 8 | 14,2 | 15 | 7 (von 121) | 23,1 | 20 |
| alle | mittel | 1064 | 8,3 | 99,8 | 14 | 9,3 | 15 | 12 (von 74) | 28,6 | 20 |
| alle | schwach | 896 | 6,9 | 99,3 | 16 | 8,7 | 15 | 9 (von 58) | 32,5 | 20 |
| 1 | gut | 280 | 12,7 | 123,0 | 16 | 6,8 | 16 | 6 (von 16) | 28,2 | 20 |
| 1 | mittel | 280 | 11,4 | 123,9 | 21 | 7,1 | 16 | 11 (von 18) | 36,4 | 22 |
| 1 | schwach | 224 | 10,1 | 122,9 | 17 | 8,5 | 17 | 22 (von 18) | 33,9 | 20 |
| 2 | gut | 280 | 10,6 | 102,8 | 7 | 17,1 | 14 | 7 (von 46) | 24,6 | 21 |
| 2 | mittel | 280 | 8,9 | 101,5 | 15 | 7,9 | 15 | 16 (von 19) | 31,8 | 18 |
| 2 | schwach | 224 | 7,3 | 102,4 | 23 | 4,9 | 16 | 0 (von 11) | 42,0 | 20 |
| 3 | gut | 504 | 7,9 | 85,8 | 3 | 16,7 | 15 | 7 (von 59) | 19,4 | 19 |
| 3 | mittel | 504 | 6,3 | 85,4 | 9 | 11,3 | 15 | 11 (von 37) | 22,4 | 19 |
| 3 | schwach | 448 | 5,1 | 86,0 | 11 | 10,7 | 14 | 3 (von 29) | 27,0 | 20 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,5 | 0,5 | 0,4 |
| Trainerwechsel: Saisonziel verfehlt | 0,9 | 1,3 | 1,2 |
| Trainerwechsel: Sommer | 0,2 | 0,6 | 0,5 |
| Abfindungen Trainer in der Saison (T€) | 58 | 56 | 22 |
| Wechsel in der Saison: passende Nachfolger Ø | 19,6 | 22,0 | 22,2 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | -0,1 | 0,1 | 0,2 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -1,0 | 0,6 | 0,2 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,1 | 1,5 | 1,1 |
| davon ohne passenden Nachfolger | 0,2 | 0,2 | 0,2 |
| Freie Cheftrainer am Saisonende (Welt) | 59 | 59 | 59 |
| Trennungen von Unruhestiftern | 0,1 | 0,0 | 0,0 |
| Abfindungen Unruhestifter (T€) | 4 | 1 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,6 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,2 | 0,4 | 0,3 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,3 | 0,2 | 0,9 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,4 | 0,3 | 1,0 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,6 | 1,0 | 1,0 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,3 | 0,5 | 0,4 |
| Ehrungen des Mäzens | 0,2 | 0,5 | 0,2 |
| Benefizspiele / Kindertage in der Krise | 6,7 | 8,7 | 10,7 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,5 | 1,7 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 61 | 43 | 16 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 58 % (von 93) · Saisonziel 58 % (von 252) · Sommer 29 % (von 91). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
