# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 4 Welten × 12 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,8 % | 65,1 % | 65,0 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,24 | 0,14 | 0,11 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 2 / 25 / 73 | 5 / 27 / 58 / 10 | 55 / 35 / 9 / 1 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.5 / 5.1 | 5.3 / 5.5 | 4.7 / 4.5 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.3 (12.2) | 49.9 (12.3) | 49.8 (11.6) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 39.8 / 0.4 | 26.9 / 0.7 | 17.9 / 1.2 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.8 (11.9) | 62.7 (11.9) | 59.4 (12.1) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 6,97 % 🟢 | 3,49 % 🟢 | 2,95 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 39.6 / 28.7 / 19.5 / 7.0 / 2.2 / 0.4 | 26.1 / 17.5 / 11.0 / 3.5 / 1.0 / 0.2 | 21.2 / 14.0 / 8.9 / 3.0 / 0.8 / 0.2 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.8 / 50.3 / 72.3 | 62.7 / 49.9 / 67.7 | 59.4 / 49.8 / 65.0 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 12.1 / 7.1 / 6.3 | 4.3 / 7.8 / 2.8 | 2.1 / 6.8 / 2.9 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.97 / 11.76 / 11.69 / 11.59 / 11.72 / 11.63 / 11.66 / 11.58 / 11.55 / 11.54 / 11.53 | 9.51 / 9.52 / 9.67 / 9.69 / 9.64 / 9.60 / 9.59 / 9.57 / 9.48 / 9.50 / 9.45 | 8.02 / 7.96 / 7.99 / 7.94 / 7.97 / 7.96 / 7.92 / 7.99 / 7.97 / 8.03 / 7.99 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 51.0 / 59.6 / 65.3 / 70.8 / 78.6 | 49.2 / 56.9 / 62.7 / 68.5 / 78.1 | 44.9 / 54.5 / 60.6 / 67.0 / 77.5 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 54 / 44 | 1 / 73 / 26 / 0 | 75 / 25 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 3,45 🟡 | 1,30 🔴 | 0,55 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,77 🟡 | 1,09 🟢 | 1,84 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,64 🟡 | 0,64 🟡 | 0,64 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 41,2 % | 33,3 % | 39,3 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 56,0 % | 46,1 % | 47,0 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 8,57 % | 9,30 % | 4,76 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 73,3 % 🟢 | 62,8 % 🟡 | 54,5 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 2,52 % | 1,97 % | 1,37 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 6,36 🟢 | 5,43 🟢 | 3,95 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 36,4 % | 32,6 % | 32,8 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 70 / 23 / 7 / 3 / 0 | 68 / 29 / 8 / 0 / 0 | 69 / 28 / 13 / 3 / 0 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 33 / 29 / 52 | 53 / 50 / 35 | 160 / 116 / 59 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 72 / 43 / 28 / 22 / 13 | 76 / 40 / 22 / 15 / 7 | 76 / 39 / 21 / 12 / 7 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 182 / 166 / 168 | 178 / 162 / 129 | 262 / 248 / 170 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 3,33 % 🟢 | 0,00 % 🟢 | 3,42 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 21,6 % 🔴 | 14,6 % 🔴 | 11,5 % 🟡 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 12,9 % 🔴 | 6,79 % 🔴 | 6,80 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.9 / 12.0 | 11.0 / 11.1 | 11.9 / 11.8 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,77 | 0,82 | 0,78 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,5 🟢 | 50,0 🟢 | 47,7 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,7 🟢 | 49,7 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,88 🟢 | 1,02 🟢 | 1,15 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,33 🟢 | -0,19 🟢 | 0,01 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 53 (von 204) | 52 (von 281) | 49 (von 362) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 31,7 | 27,4 | 24,5 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,10 🟢 | 1,36 🟢 | 1,62 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,50 🟢 | 0,36 🟢 | 0,29 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 9,58 % 🟢 | 11,4 % 🟢 | 6,56 % 🟡 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 9,87 🟢 | 6,38 🟢 | 5,09 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,76 🟢 | 1,99 🟢 | 2,00 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,24 | 5,51 | 5,12 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 1,31 🟢 | 1,09 🟢 | 0,76 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 5,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.47 · gespraech 3.75 · maezenAbend 0.04 · pressekonferenz 0.38 · psyClubs 0.50 · teamEvent 0.03 · teamabendP12 1.47 · unruhestifterAufgeloest 0.01 | familienausflug 0.41 · gespraech 3.81 · maezenAbend 0.04 · motivationscoach 0.01 · pressekonferenz 0.63 · psyClubs 0.28 · teamEvent 0.01 · teamabendP12 1.04 · unruhestifterAufgeloest 0.00 | familienausflug 0.21 · gespraech 3.50 · maezenAbend 0.02 · motivationscoach 0.01 · pressekonferenz 0.63 · psyClubs 0.14 · teamEvent 0.00 · teamabendP12 0.50 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,34 | 1,75 | 1,52 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,20 🟢 | 1,57 🟢 | 0,81 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,11 | 0,05 | 0,02 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,43 | 0,91 | 1,19 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 16,0 | 18,0 | 21,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 58.3 (12.6) | 58.1 (12.2) | 56.4 (11.6) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 63,7 | 60,3 | 59,6 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 6 / 15 / 40 | 10 / 22 / 35 | 9 / 22 / 30 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 9,74 % | 13,3 % | 13,7 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 18,2 % | 28,1 % | 26,0 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.5 / 0.8 / 0.4 | 0.6 / 1.2 / 0.5 | 0.4 / 1.1 / 0.4 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 23 / 75 | 23 / 75 | 23 / 75 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.4 / 0.4 | 1.5 / 0.9 | 1.7 / 1.1 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.3 / 5.5 | 0.5 / 8.9 | 0.2 / 10.6 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,35 | 0,30 | 0,29 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,4 🟢 | 67,7 🟡 | 65,0 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,0 % 🟢 | 88,6 % 🟢 | 87,8 % 🟡 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 3,06 🟢 | 3,78 🟢 | 4,12 🟡 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,83 % 🟢 | 5,83 % 🟡 | 7,56 % 🔴 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 76,7 🟢 | 73,5 🟢 | 71,1 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,0 🟢 | 23,9 🟢 | 24,8 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,21 🟢 | 1,65 🟢 | 1,81 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 3,99 % 🟢 | 9,46 % 🟢 | 12,4 % 🟡 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 34,7 🟢 | 33,6 🟢 | 24,1 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,24 % 🟢 | 2,41 % 🟢 | 1,63 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,67 | -0,53 | -1,12 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,4 % 🟢 | 83,3 % 🟢 | 82,0 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,4 % | 83,0 % | 81,6 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 50 % · team 506 | 42 % · team 424 | 30 % · team 531 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,39 | 1,18 | 0,67 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,00 | 1,53 | 1,79 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,73 | 1,57 | 1,57 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 62.9 / 85.5 | 65.6 / 84.7 | 62.3 / 80.6 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.5 / 93.4 / 96.0 | 84.7 / 92.5 / 95.5 | 80.6 / 89.4 / 93.0 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

35 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 10+ Toren | Liga 1 | 11,96 | höchstens 10 | gelb |
| Spiele mit 10+ Toren | Liga 2 | 10,64 | höchstens 10 | gelb |
| Torhüterwechsel | Liga 1 | 12,26 | 6 bis 12 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 89,55 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 89,77 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,05 | 90.2 bis 91 | gelb |
| Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 63,64 | 70 bis 100 | gelb |
| Saisons mit Ausreißer-Serie (über 17 Niederlagen in Liga 1, über 22 in Liga 2 und 3) | Liga 1 | 13,64 | höchstens 10 | rot |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,39 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 29,31 | 30 bis 32 | gelb |
| Schussquote | Liga 1 | 10,92 | 9.5 bis 10.5 | gelb |
| Schussquote | Liga 2 | 10,67 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,36 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,42 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,51 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 1 | 3,32 | 2.8 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,40 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,48 | 3.1 bis 3.3 | gelb |
| Überzahlquote (Liga) | Liga 3 | 18,50 | 19 bis 22 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,61 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,62 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,51 | 14 bis 16 | gelb |
| Anteil der Tore von Verteidigern | Liga 3 | 17,08 | 14 bis 16 | rot |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 75,85 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 62,11 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 55,27 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 16,31 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 37,38 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 26,18 | 28 bis 33 | rot |
| Torjäger, Tore (52 Spiele) | Liga 3 | 34,01 | 35 bis 38 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 23,63 | 12 bis 19 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 17,63 | 18 bis 22 | gelb |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 1 | 52,35 | 45 bis 50 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,75 | 20 bis 22 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 836 | 9,8 | 100,0 | 9 | 11,0 | 15 | 3 (von 69) | 26,2 | 19 |
| alle | mittel | 836 | 8,4 | 100,0 | 13 | 9,3 | 16 | 8 (von 62) | 28,3 | 19 |
| alle | schwach | 704 | 6,9 | 98,9 | 15 | 7,8 | 14 | 6 (von 36) | 32,1 | 19 |
| 1 | gut | 220 | 12,9 | 123,3 | 17 | 4,5 | 13 | 0 (von 9) | 30,5 | 19 |
| 1 | mittel | 220 | 11,6 | 123,2 | 22 | 6,8 | 14 | 14 (von 14) | 37,7 | 20 |
| 1 | schwach | 176 | 10,5 | 123,5 | 24 | 4,0 | 17 | 0 (von 5) | 41,5 | 22 |
| 2 | gut | 220 | 10,3 | 102,4 | 12 | 9,1 | 17 | 5 (von 19) | 31,4 | 18 |
| 2 | mittel | 220 | 8,8 | 102,1 | 12 | 8,6 | 16 | 12 (von 17) | 29,5 | 17 |
| 2 | schwach | 176 | 7,3 | 101,4 | 18 | 4,5 | 14 | 0 (von 6) | 32,4 | 20 |
| 3 | gut | 396 | 7,8 | 85,7 | 4 | 15,7 | 15 | 2 (von 41) | 21,0 | 19 |
| 3 | mittel | 396 | 6,4 | 85,9 | 9 | 11,1 | 16 | 3 (von 31) | 22,5 | 19 |
| 3 | schwach | 352 | 5,0 | 85,3 | 9 | 11,4 | 14 | 8 (von 25) | 27,3 | 17 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,5 | 0,6 | 0,4 |
| Trainerwechsel: Saisonziel verfehlt | 0,8 | 1,2 | 1,1 |
| Trainerwechsel: Sommer | 0,4 | 0,5 | 0,4 |
| Abfindungen Trainer in der Saison (T€) | 52 | 43 | 22 |
| Wechsel in der Saison: passende Nachfolger Ø | 18,7 | 21,6 | 21,0 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,2 | 0,1 | 0,3 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -0,7 | 0,2 | 0,4 |
| Vereinswochen, in denen der Vorstand wechseln will | 0,9 | 1,3 | 1,1 |
| davon ohne passenden Nachfolger | 0,0 | 0,1 | 0,1 |
| Freie Cheftrainer am Saisonende (Welt) | 51 | 51 | 51 |
| Trennungen von Unruhestiftern | 0,1 | 0,0 | 0,0 |
| Abfindungen Unruhestifter (T€) | 10 | 1 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,0 | 0,1 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,0 | 0,2 | 0,0 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,2 | 0,1 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,1 | 1,2 | 0,8 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,4 | 0,9 | 1,1 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,3 | 0,6 | 0,6 |
| Ehrungen des Mäzens | 0,3 | 0,5 | 0,2 |
| Benefizspiele / Kindertage in der Krise | 5,5 | 8,9 | 10,6 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,5 | 1,7 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 56 | 55 | 92 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 56 % (von 80) · Saisonziel 52 % (von 180) · Sommer 22 % (von 72). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
