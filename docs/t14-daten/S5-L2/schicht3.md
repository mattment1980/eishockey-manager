# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 8 Welten × 12 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 65,3 % | 64,9 % | 65,2 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,23 | 0,14 | 0,11 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 2 / 23 / 75 | 5 / 23 / 49 / 23 | 44 / 32 / 23 / 1 | |

## Kopplung Erfolg ↔ Zustand – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 6.1 / 5.2 | 5.1 / 5.2 | 4.7 / 3.9 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.6 (12.5) | 50.0 (12.1) | 50.2 (11.4) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 37.6 / 0.4 | 26.1 / 0.8 | 17.5 / 1.2 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.0 (12.1) | 62.4 (12.1) | 59.0 (12.1) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 7,39 % 🟢 | 3,45 % 🟢 | 2,71 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 38.5 / 28.4 / 19.7 / 7.4 / 2.3 / 0.6 | 25.7 / 17.3 / 11.1 / 3.4 / 0.9 / 0.2 | 21.7 / 14.4 / 9.0 / 2.7 / 0.6 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.0 / 50.6 / 72.1 | 62.4 / 50.0 / 67.7 | 59.0 / 50.2 / 65.3 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 11.2 / 8.6 / 7.4 | 4.0 / 6.6 / 3.0 | 1.9 / 6.8 / 3.1 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.89 / 11.73 / 11.64 / 11.61 / 11.44 / 11.39 / 11.38 / 11.32 / 11.32 / 11.34 / 11.28 | 9.47 / 9.47 / 9.50 / 9.49 / 9.55 / 9.53 / 9.45 / 9.41 / 9.43 / 9.47 / 9.54 | 7.97 / 7.93 / 8.00 / 8.03 / 8.01 / 8.08 / 8.04 / 8.14 / 8.12 / 8.11 / 8.16 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 49.1 / 58.4 / 64.6 / 70.9 / 78.9 | 45.8 / 57.3 / 62.5 / 68.3 / 77.4 | 44.3 / 54.3 / 60.2 / 66.5 / 80.0 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 56 / 42 | 3 / 72 / 25 / 0 | 78 / 22 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 2,91 🟢 | 1,22 🔴 | 0,53 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 1,05 🟢 | 1,41 🟢 | 1,98 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,70 🟡 | 0,70 🟡 | 0,70 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 53,3 % | 37,1 % | 40,4 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 56,3 % | 49,8 % | 48,5 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 7,14 % | 16,1 % | 13,7 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 66,3 % 🟡 | 66,7 % 🟡 | 55,5 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 1,60 % | 2,37 % | 1,48 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 6,08 🟢 | 4,30 🟢 | 3,54 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 38,7 % | 38,9 % | 36,4 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 68 / 25 / 8 / 5 / 2 | 64 / 26 / 9 / 2 / 0 | 66 / 30 / 9 / 3 / 1 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 94 / 86 / 72 | 129 / 120 / 53 | 344 / 244 / 79 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 75 / 43 / 29 / 20 / 11 | 73 / 44 / 27 / 15 / 7 | 73 / 43 / 22 / 12 / 7 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 379 / 345 / 253 | 291 / 263 / 140 | 488 / 460 / 141 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 4,60 % 🟢 | 1,67 % 🟢 | 3,20 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 2,30 % 🟢 | 0,00 % 🟢 | 1,21 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 19,7 % 🔴 | 14,6 % 🔴 | 11,9 % 🟡 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 10,7 % 🔴 | 7,17 % 🔴 | 7,36 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 12.2 / 12.1 | 10.5 / 10.7 | 11.8 / 11.9 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,76 | 0,77 | 0,77 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,1 🟢 | 49,9 🟢 | 47,3 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,8 🟢 | 49,7 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,45 🟢 | 1,31 🟢 | 0,56 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,20 🟢 | 0,12 🟢 | 0,08 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 47 (von 407) | 50 (von 559) | 56 (von 758) | |

## Kabine – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 31,3 | 27,1 | 24,3 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,21 🟢 | 1,57 🟢 | 1,67 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,34 🟢 | 0,24 🟢 | 0,17 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 11,2 % 🟢 | 11,4 % 🟢 | 9,18 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 8,70 🟢 | 6,15 🟢 | 5,19 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,84 🟢 | 2,04 🟢 | 2,05 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,11 | 5,41 | 5,00 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,87 🟢 | 0,61 🟢 | 0,43 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 4,00 | 4,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.67 · gespraech 3.43 · maezenAbend 0.00 · motivationscoach 0.00 · pressekonferenz 0.43 · psyClubs 0.47 · teamEvent 0.03 · teamabendP12 1.57 · unruhestifterAufgeloest 0.01 | familienausflug 0.58 · gespraech 3.72 · maezenAbend 0.01 · motivationscoach 0.00 · pressekonferenz 0.68 · psyClubs 0.32 · teamEvent 0.02 · teamabendP12 1.20 · unruhestifterAufgeloest 0.00 | familienausflug 0.30 · gespraech 3.35 · maezenAbend 0.01 · motivationscoach 0.00 · pressekonferenz 0.72 · psyClubs 0.14 · teamEvent 0.01 · teamabendP12 0.53 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,47 | 2,23 | 1,57 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 0,98 🟢 | 0,99 🟢 | 1,11 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,10 | 0,07 | 0,02 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,57 | 1,17 | 1,28 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 20,0 | 22,0 | 23,0 | |

## Fans, Vorstand und KI-Maßnahmen – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 56.7 (12.2) | 56.4 (11.9) | 55.1 (11.3) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 63,4 | 59,8 | 59,0 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 7 / 18 / 40 | 10 / 23 / 32 | 9 / 23 / 31 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 10,1 % | 13,5 % | 14,2 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 20,9 % | 29,0 % | 28,5 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.4 / 1.1 / 0.3 | 0.6 / 1.6 / 0.7 | 0.4 / 1.1 / 0.5 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 22 / 42 | 22 / 42 | 22 / 42 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.4 / 0.8 | 1.5 / 0.9 | 1.6 / 1.1 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.1 / 6.6 | 0.1 / 10.9 | 0.1 / 11.6 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,31 | 0,31 | 0,32 | |

## Belastung – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,2 🟢 | 67,7 🟡 | 65,3 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,0 % 🟢 | 88,7 % 🟢 | 87,9 % 🟡 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,38 🟢 | 0,30 🔴 | 0,20 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,92 % 🟢 | 5,60 % 🟡 | 7,14 % 🔴 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 76,5 🟢 | 73,6 🟢 | 71,3 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,2 🟢 | 23,7 🟢 | 24,4 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,21 🟢 | 1,62 🟢 | 1,78 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 4,45 % 🟢 | 8,94 % 🟢 | 11,8 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 36,5 🟢 | 33,7 🟢 | 23,8 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,39 % 🟢 | 2,37 % 🟢 | 1,65 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,93 | 0,08 | -0,61 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,3 % 🟢 | 83,0 % 🟢 | 82,3 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,3 % | 82,8 % | 81,4 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 52 % · team 1061 | 44 % · team 886 | 30 % · team 1105 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,08 | 0,93 | 0,96 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,89 | 1,42 | 1,56 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,78 | 1,49 | 1,52 | |

## Sommer – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 64.4 / 85.5 | 65.9 / 84.7 | 64.5 / 80.6 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.5 / 93.4 / 96.0 | 84.8 / 92.6 / 95.6 | 80.6 / 89.4 / 93.0 | |

## Größe – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,5 % | 65,0 % | 66,6 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,24 | 0,15 | 0,13 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 1 / 25 / 74 | 4 / 25 / 55 / 16 | 48 / 32 / 18 / 2 | |

## Kopplung Erfolg ↔ Zustand – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.7 / 5.6 | 5.1 / 5.0 | 5.1 / 3.6 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.3 (12.5) | 50.0 (12.0) | 50.6 (11.4) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 39.3 / 0.4 | 28.6 / 0.6 | 19.5 / 0.9 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.6 (11.8) | 63.3 (12.0) | 60.1 (12.0) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 7,27 % 🟢 | 3,21 % 🟢 | 3,40 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 39.9 / 28.7 / 19.2 / 7.3 / 2.5 / 0.6 | 26.3 / 17.2 / 10.6 / 3.2 / 0.9 / 0.2 | 23.6 / 15.8 / 10.1 / 3.4 / 1.0 / 0.2 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.6 / 50.3 / 72.8 | 63.3 / 50.0 / 68.4 | 60.1 / 50.6 / 66.6 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 10.4 / 7.2 / 6.9 | 5.1 / 6.1 / 2.6 | 2.5 / 7.7 / 2.7 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 12.10 / 11.95 / 11.88 / 11.89 / 11.89 / 11.88 / 11.83 / 11.78 / 11.77 / 11.82 / 11.85 | 9.71 / 9.80 / 9.95 / 9.98 / 9.99 / 10.07 / 10.16 / 10.24 / 10.21 / 10.31 / 10.33 | 8.31 / 8.51 / 8.72 / 8.88 / 9.04 / 9.17 / 9.30 / 9.46 / 9.58 / 9.63 / 9.65 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 49.6 / 59.3 / 64.8 / 70.2 / 78.4 | 49.0 / 57.6 / 62.9 / 68.6 / 78.6 | 45.9 / 54.8 / 60.5 / 66.6 / 76.0 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 1 / 29 / 70 | 2 / 59 / 39 / 0 | 65 / 35 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 2,81 🟢 | 1,42 🔴 | 0,72 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,42 🔴 | 0,91 🟡 | 1,27 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,54 🟢 | 0,54 🟢 | 0,54 🟢 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 43,2 % | 35,0 % | 33,3 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 53,9 % | 50,5 % | 47,2 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 13,2 % | 16,4 % | 12,3 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 88,2 % 🟢 | 67,6 % 🟡 | 67,5 % 🟡 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 4,96 % | 2,04 % | 1,18 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,57 🟢 | 4,63 🟢 | 3,90 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 40,4 % | 31,0 % | 38,0 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 68 / 19 / 5 / 3 / 0 | 63 / 16 / 1 / 0 / 0 | 72 / 31 / 8 / 1 / 1 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 38 / 37 / 49 | 83 / 78 / 30 | 209 / 143 / 68 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 77 / 45 / 27 / 17 / 10 | 73 / 37 / 20 / 11 / 4 | 78 / 44 / 23 / 12 / 5 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 355 / 329 / 144 | 315 / 286 / 112 | 536 / 502 / 216 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 2,70 % 🟢 | 0,00 % 🟢 | 0,70 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,70 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 17,0 % 🔴 | 11,3 % 🟡 | 11,7 % 🟡 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 10,5 % 🔴 | 3,81 % 🟢 | 5,38 % 🟡 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.6 / 11.3 | 11.2 / 11.1 | 12.2 / 13.1 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,78 | 0,77 | 0,76 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,5 🟢 | 50,4 🟢 | 47,7 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,8 🟢 | 49,7 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,79 🟢 | 1,19 🟢 | 1,36 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,36 🟢 | 0,19 🟢 | 0,06 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 53 (von 372) | 51 (von 573) | 49 (von 733) | |

## Kabine – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 33,9 | 32,6 | 30,0 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,20 🟢 | 1,42 🟢 | 1,49 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,27 🟢 | 0,23 🟢 | 0,19 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 14,5 % 🟢 | 14,9 % 🟢 | 11,3 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 8,25 🟢 | 7,77 🟢 | 7,12 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,70 🟢 | 1,91 🟢 | 1,92 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,01 | 5,36 | 5,04 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,36 🟢 | 0,38 🟢 | 0,28 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 4,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.84 · gespraech 3.39 · maezenAbend 0.01 · motivationscoach 0.00 · pressekonferenz 0.21 · psyClubs 0.48 · teamEvent 0.06 · teamabendP12 1.79 · unruhestifterAufgeloest 0.01 | familienausflug 0.78 · gespraech 3.67 · maezenAbend 0.02 · motivationscoach 0.01 · pressekonferenz 0.52 · psyClubs 0.30 · teamEvent 0.04 · teamabendP12 1.56 · unruhestifterAufgeloest 0.01 | familienausflug 0.46 · gespraech 3.19 · maezenAbend 0.01 · motivationscoach 0.01 · pressekonferenz 0.64 · psyClubs 0.15 · teamEvent 0.01 · teamabendP12 0.79 · unruhestifterAufgeloest 0.01 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,10 | 1,89 | 1,51 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,32 🟢 | 1,10 🟢 | 0,89 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,18 | 0,15 | 0,12 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,32 | 0,72 | 0,80 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 25,0 | 20,0 | 22,0 | |

## Fans, Vorstand und KI-Maßnahmen – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 56.0 (12.4) | 55.9 (11.9) | 54.6 (11.4) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 65,5 | 59,7 | 59,1 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 4 / 12 / 43 | 10 / 22 / 33 | 9 / 22 / 29 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 6,01 % | 13,6 % | 12,8 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 14,4 % | 29,2 % | 28,1 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.3 / 0.9 / 0.6 | 0.5 / 1.4 / 1.5 | 0.4 / 1.1 / 1.0 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 22 / 42 | 22 / 42 | 22 / 42 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.3 / 0.4 | 1.4 / 0.5 | 1.5 / 0.7 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.1 / 3.9 | 0.3 / 7.2 | 0.1 / 8.0 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,31 | 0,31 | 0,31 | |

## Belastung – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,8 🟢 | 68,3 🟢 | 66,5 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,1 % 🟢 | 88,9 % 🟢 | 88,3 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,33 🟢 | 0,30 🔴 | 0,42 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,75 % 🟢 | 5,31 % 🟡 | 6,29 % 🔴 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 77,0 🟢 | 74,1 🟢 | 72,3 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,0 🟢 | 23,6 🟢 | 24,0 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,19 🟢 | 1,64 🟢 | 1,75 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 4,03 % 🟢 | 9,00 % 🟢 | 11,1 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 39,3 🟢 | 40,6 🟢 | 39,5 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,94 % 🟢 | 2,86 % 🟢 | 2,25 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,60 | -0,68 | 0,03 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,6 % 🟢 | 83,4 % 🟢 | 82,7 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,6 % | 83,2 % | 82,2 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 57 % · team 1140 | 55 % · team 1094 | 52 % · team 1957 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,15 | 1,38 | 1,69 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,75 | 0,83 | 1,16 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,82 | 1,56 | 1,57 | |

## Sommer – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 66.5 / 85.5 | 67.5 / 84.8 | 66.8 / 80.8 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.5 / 93.4 / 96.0 | 84.8 / 92.6 / 95.7 | 80.8 / 89.7 / 93.2 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

39 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Tore pro Spiel | Liga 1 | 6,46 | 5.7 bis 6.4 | gelb |
| Spiele mit 10+ Toren | Liga 1 | 12,51 | höchstens 10 | rot |
| Spiele mit 10+ Toren | Liga 2 | 10,83 | höchstens 10 | gelb |
| Torhüterwechsel | Liga 1 | 13,53 | 6 bis 12 | rot |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 89,54 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 89,78 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,03 | 90.2 bis 91 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 81,09 | 70 bis 80 | gelb |
| Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 57,95 | 70 bis 100 | rot |
| Saisons mit Ausreißer-Serie (über 17 Niederlagen in Liga 1, über 22 in Liga 2 und 3) | Liga 1 | 11,36 | höchstens 10 | gelb |
| Startwelt: Welten, in denen derselbe Verein Letzter wird | Liga 3 | 75,00 | höchstens 50 | rot |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,49 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 29,35 | 30 bis 32 | gelb |
| Schussquote | Liga 1 | 10,91 | 9.5 bis 10.5 | gelb |
| Schussquote | Liga 2 | 10,67 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,47 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,58 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 1 | 3,47 | 2.8 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,45 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,55 | 3.1 bis 3.3 | gelb |
| Überzahlquote (Liga) | Liga 3 | 18,67 | 19 bis 22 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,62 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,62 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,43 | 14 bis 16 | gelb |
| Anteil der Tore von Verteidigern | Liga 3 | 16,51 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 78,56 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 63,79 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 55,37 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 17,48 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 38,58 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 26,00 | 28 bis 33 | rot |
| Torjäger, Tore (52 Spiele) | Liga 1 | 37,95 | 27 bis 37 | gelb |
| Torjäger, Tore (52 Spiele) | Liga 3 | 33,60 | 35 bis 38 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 25,81 | 12 bis 19 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 17,44 | 18 bis 22 | gelb |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 1 | 53,44 | 45 bis 50 | rot |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 4,87 | 5 bis 6 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,83 | 20 bis 22 | gelb |

## Variante k22-aus gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt nach Nennstärke (%) | 65,3 → 64,5 | 64,9 → 65,0 | 65,2 → 66,6 |
| Siegchance +1 Stärkepunkt nach Tagesstärke (%) | 64,6 → 63,8 | 64,7 → 65,1 | 64,8 → 65,7 |
| Heimsiege (%) | 56,4 → 56,2 | 56,5 → 56,3 | 56,5 → 56,1 |
| Verlängerung (%) | 20,1 → 21,1 | 21,0 → 21,3 | 21,2 → 20,5 |
| Top 4 gegen Bottom 4 (%) | 81,1 → 77,9 | 76,6 → 75,5 | 73,9 → 75,9 |
| Punkte/Spiel Erster minus Letzter | 1,48 → 1,33 | 1,23 → 1,19 | 1,19 → 1,31 |
| Tagesstärke minus Nennstärke (Pkt) | 0,23 → 0,24 | 0,14 → 0,15 | 0,11 → 0,13 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 0.6 (%) | 7,39 → 7,27 | 3,45 → 3,21 | 2,71 → 3,40 |
| Vereine mit Moral-Phase ≥ 75 (≥ 8 Spiele) je Liga und Saison | 2,91 → 2,81 | 1,22 → 1,42 | 0,53 → 0,72 |
| Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø) | 66,0 → 66,6 | 62,4 → 63,3 | 59,0 → 60,1 |
| Mannschaftsschnitt Form (Ø) | 50,6 → 50,3 | 50,0 → 50,0 | 50,2 → 50,6 |
| Mannschaftsschnitt Fitness (Ø) | 72,1 → 72,8 | 67,7 → 68,4 | 65,3 → 66,6 |
| Tore pro Spiel | 6,46 → 6,33 | 6,27 → 6,35 | 6,09 → 6,24 |
| Spiele mit 10+ Toren (%) | 12,5 → 11,3 | 10,8 → 11,7 | 9,62 → 10,7 |
| Spiele mit einem Tor Unterschied (%) | 43,3 → 44,8 | 44,6 → 44,9 | 44,9 → 43,8 |
| Siegchance +3 Stärkepunkte nach Nennstärke (%) | 86,9 → 85,6 | 86,3 → 86,5 | 86,8 → 88,9 |
| Siegchance +3 Stärkepunkte nach Tagesstärke (%) | 85,9 → 84,6 | 86,1 → 86,7 | 86,2 → 87,6 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%) | 0,60 → 0,62 | 0,16 → 0,20 | 0,11 → 0,25 |
| Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%) | 8,55 → 7,19 | 6,57 → 6,08 | 6,83 → 7,66 |
| Team-Spiele mit Fitness ≥ top am Anspruch (%) | 7,36 → 6,91 | 2,97 → 2,59 | 3,07 → 2,68 |
| Form der Aufgestellten: Streuung | 12,5 → 12,5 | 12,1 → 12,0 | 11,4 → 11,4 |
| Moral-Mitte je Verein Ø (Saisonende) | 64,6 → 64,8 | 62,5 → 62,9 | 60,2 → 60,5 |
| Heimkabine Ø Stufe (Saisonende) | 2,40 → 2,70 | 1,22 → 1,38 | 0,22 → 0,35 |
| Frische der Vielspieler vor dem Spiel (%) | 86,3 → 86,6 | 82,8 → 83,2 | 81,4 → 82,2 |
| Gekippte zurück zum 1. Spieltag der nächsten Saison (%) | 7,14 → 13,2 | 16,1 → 16,4 | 13,7 → 12,3 |
| Euphorie-Phasen ≥ 20 Wochen (%) | 38,7 → 40,4 | 38,9 → 31,0 | 36,4 → 38,0 |
| Kippende Vereine je Liga und Saison | 1,05 → 0,42 | 1,41 → 0,91 | 1,98 → 1,27 |
| Längste Niederlagenserie (Ø) | 12,1 → 11,3 | 10,7 → 11,1 | 11,9 → 13,1 |
| Fanstimmung je Vereinswoche (Ø) | 56,7 → 56,0 | 56,4 → 55,9 | 55,1 → 54,6 |
| Fanstimmung: Streuung über Vereinswochen | 12,2 → 12,4 | 11,9 → 11,9 | 11,3 → 11,4 |
| Sponsorenstimmung je Vereinswoche (Ø) | 65,7 → 65,3 | 63,6 → 63,3 | 62,0 → 61,8 |
| Vertrauen des Vorstands je Vereinswoche (Ø) | 63,4 → 65,5 | 59,8 → 59,7 | 59,0 → 59,1 |
| Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%) | 7 / 18 / 40 → 4 / 12 / 43 | 10 / 23 / 32 → 10 / 22 / 33 | 9 / 23 / 31 → 9 / 22 / 29 |
| Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | 0,00 → 0,00 | 0,00 → 0,00 | 0,00 → 0,00 |
| Vereine mit Auftrag des Vorstands in der Saison (%) | 20,9 → 14,4 | 29,0 → 29,2 | 28,5 → 28,1 |
| Trainerwechsel je Liga und Saison (14 Teams) | 1,47 → 1,10 | 2,23 → 1,89 | 1,57 → 1,51 |
| Anlässe je Verein und Monat (alle, mit stillen) | 5,11 → 5,01 | 5,41 → 5,36 | 5,00 → 5,04 |
| Pressekonferenzen je Verein und Saison | 0,43 → 0,21 | 0,68 → 0,52 | 0,72 → 0,64 |
| Verletzungen je Team und Saison | 20,2 → 20,0 | 23,7 → 23,6 | 24,4 → 24,0 |
| Kondition im März | 76,5 → 77,0 | 73,6 → 74,1 | 71,3 → 72,3 |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 1672 | 10,3 | 99,3 | 7 | 11,4 | 16 | 10 (von 138) | 22,3 | 19 |
| alle | mittel | 1672 | 8,7 | 99,3 | 10 | 11,2 | 15 | 14 (von 145) | 27,2 | 19 |
| alle | schwach | 1408 | 7,1 | 98,4 | 13 | 10,4 | 15 | 13 (von 105) | 28,6 | 20 |
| 1 | gut | 440 | 12,8 | 121,7 | 13 | 8,4 | 17 | 6 (von 33) | 28,2 | 20 |
| 1 | mittel | 440 | 11,7 | 123,4 | 20 | 6,4 | 15 | 8 (von 25) | 40,9 | 20 |
| 1 | schwach | 352 | 10,3 | 121,8 | 21 | 7,1 | 15 | 10 (von 20) | 37,2 | 21 |
| 2 | gut | 440 | 10,9 | 101,0 | 8 | 9,8 | 15 | 17 (von 36) | 22,5 | 19 |
| 2 | mittel | 440 | 9,2 | 100,4 | 9 | 10,7 | 16 | 18 (von 44) | 26,6 | 19 |
| 2 | schwach | 352 | 7,4 | 100,5 | 14 | 9,1 | 14 | 10 (von 29) | 29,5 | 20 |
| 3 | gut | 792 | 8,7 | 85,9 | 3 | 13,9 | 16 | 9 (von 69) | 18,9 | 19 |
| 3 | mittel | 792 | 6,7 | 85,4 | 5 | 14,1 | 15 | 14 (von 76) | 19,8 | 18 |
| 3 | schwach | 704 | 5,3 | 85,6 | 8 | 12,8 | 16 | 16 (von 56) | 23,9 | 19 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,4 | 0,6 | 0,4 |
| Trainerwechsel: Saisonziel verfehlt | 1,1 | 1,6 | 1,1 |
| Trainerwechsel: Sommer | 0,3 | 0,7 | 0,5 |
| Abfindungen Trainer in der Saison (T€) | 58 | 58 | 24 |
| Wechsel in der Saison: passende Nachfolger Ø | 8,9 | 11,1 | 13,0 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,1 | 0,1 | 0,1 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -0,5 | -0,2 | 0,2 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,1 | 1,5 | 1,3 |
| davon ohne passenden Nachfolger | 0,1 | 0,2 | 0,2 |
| Freie Cheftrainer am Saisonende (Welt) | 32 | 32 | 32 |
| Trennungen von Unruhestiftern | 0,1 | 0,1 | 0,0 |
| Abfindungen Unruhestifter (T€) | 8 | 2 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,6 | 0,3 | 0,2 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,2 | 0,0 | 0,6 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,3 | 0,1 | 1,4 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,3 | 0,5 | 1,1 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,1 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,8 | 0,9 | 1,1 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,6 | 0,5 | 0,6 |
| Ehrungen des Mäzens | 0,1 | 0,1 | 0,1 |
| Benefizspiele / Kindertage in der Krise | 6,6 | 10,9 | 11,6 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,5 | 1,6 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 74 | 76 | 69 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 63 % (von 158) · Saisonziel 55 % (von 424) · Sommer 30 % (von 161). Abfindungen im Sommer sind nicht gemessen.

## KI-Maßnahmen (E3.52/E3.53): Stand k22-aus

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 1672 | 10,2 | 104,3 | 12 | 6,8 | 14 | 6 (von 71) | 26,6 | 19 |
| alle | mittel | 1672 | 8,4 | 104,1 | 14 | 6,6 | 13 | 19 (von 86) | 27,9 | 19 |
| alle | schwach | 1408 | 6,9 | 103,6 | 14 | 6,5 | 15 | 13 (von 67) | 27,7 | 20 |
| 1 | gut | 440 | 12,8 | 124,8 | 18 | 2,7 | 16 | 0 (von 10) | 30,5 | 19 |
| 1 | mittel | 440 | 11,5 | 125,1 | 23 | 2,3 | 12 | 40 (von 10) | 40,0 | 21 |
| 1 | schwach | 352 | 10,2 | 124,8 | 20 | 3,7 | 14 | 8 (von 13) | 31,3 | 21 |
| 2 | gut | 440 | 10,7 | 105,9 | 11 | 6,8 | 13 | 11 (von 27) | 24,1 | 17 |
| 2 | mittel | 440 | 8,8 | 105,7 | 14 | 6,4 | 12 | 23 (von 26) | 27,3 | 18 |
| 2 | schwach | 352 | 7,3 | 105,6 | 15 | 5,7 | 13 | 13 (von 16) | 30,1 | 19 |
| 3 | gut | 792 | 8,5 | 92,0 | 10 | 9,1 | 15 | 3 (von 34) | 25,8 | 19 |
| 3 | mittel | 792 | 6,6 | 91,5 | 9 | 9,2 | 14 | 12 (von 50) | 21,5 | 19 |
| 3 | schwach | 704 | 5,0 | 92,0 | 10 | 8,2 | 15 | 16 (von 38) | 24,7 | 19 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,3 | 0,5 | 0,4 |
| Trainerwechsel: Saisonziel verfehlt | 0,9 | 1,4 | 1,1 |
| Trainerwechsel: Sommer | 0,6 | 1,5 | 1,0 |
| Abfindungen Trainer in der Saison (T€) | 44 | 60 | 24 |
| Wechsel in der Saison: passende Nachfolger Ø | 8,8 | 11,6 | 13,0 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,2 | -0,1 | 0,2 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -0,5 | -0,1 | 0,3 |
| Vereinswochen, in denen der Vorstand wechseln will | 0,8 | 1,4 | 1,2 |
| davon ohne passenden Nachfolger | 0,1 | 0,0 | 0,1 |
| Freie Cheftrainer am Saisonende (Welt) | 32 | 32 | 32 |
| Trennungen von Unruhestiftern | 0,2 | 0,1 | 0,1 |
| Abfindungen Unruhestifter (T€) | 6 | 2 | 1 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,1 | 0,1 | 0,2 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,0 | 0,0 | 0,3 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,0 | 0,3 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,2 | 0,3 | 0,4 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,1 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,4 | 0,5 | 0,7 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,5 | 0,4 | 0,5 |
| Ehrungen des Mäzens | 0,1 | 0,3 | 0,1 |
| Benefizspiele / Kindertage in der Krise | 3,9 | 7,2 | 8,0 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,3 | 1,4 | 1,5 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 1 | 17 | 48 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 45 % (von 133) · Saisonziel 38 % (von 377) · Sommer 22 % (von 342). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
