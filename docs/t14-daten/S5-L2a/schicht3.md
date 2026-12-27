# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 1 Welten × 10 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 62,4 % | 63,8 % | 65,4 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,18 | 0,08 | 0,07 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 0 / 17 / 83 | 2 / 24 / 51 / 24 | 39 / 45 / 12 / 3 | |

## Kopplung Erfolg ↔ Zustand – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 6.3 / 6.1 | 4.2 / 7.7 | 3.5 / 4.5 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.7 (12.9) | 48.7 (12.7) | 49.3 (11.0) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 33.3 / 0.5 | 22.2 / 1.1 | 13.4 / 1.4 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 64.8 (12.1) | 60.9 (12.1) | 57.9 (11.4) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 6,22 % 🟢 | 2,96 % 🟢 | 2,01 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 31.0 / 21.9 / 15.1 / 6.2 / 2.3 / 0.9 | 19.6 / 12.7 / 7.7 / 3.0 / 1.0 / 0.3 | 15.5 / 10.0 / 6.2 / 2.0 / 0.5 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 64.8 / 49.7 / 72.1 | 60.9 / 48.7 / 67.6 | 57.9 / 49.3 / 65.3 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 8.1 / 10.7 / 6.3 | 2.8 / 7.3 / 2.5 | 0.4 / 5.3 / 2.9 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.83 / 11.62 / 11.80 / 11.78 / 11.63 / 11.31 / 11.22 / 11.13 / 11.34 | 9.53 / 9.62 / 9.49 / 9.67 / 9.65 / 9.59 / 9.53 / 9.46 / 9.41 | 7.98 / 7.91 / 8.19 / 8.26 / 8.31 / 8.16 / 8.36 / 8.26 / 8.46 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 54.4 / 58.4 / 63.8 / 69.7 / 77.3 | 48.7 / 56.3 / 61.5 / 66.9 / 70.2 | 48.1 / 54.3 / 59.3 / 64.8 / 71.5 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 4 / 69 / 27 | 2 / 87 / 10 / 0 | 80 / 20 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 2,11 🟢 | 1,11 🔴 | 0,00 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 1,67 🟢 | 2,44 🟡 | 1,74 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,75 🟡 | 0,75 🟡 | 0,75 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 46,7 % | 27,3 % | 37,9 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 50,8 % | 42,1 % | 39,7 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 28,6 % | 10,0 % | 0,00 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 61,5 % 🔴 | 40,0 % 🔴 | 60,0 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 4,00 % | 0,00 % | 1,10 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,78 🟢 | 5,33 🟢 | 2,69 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 36,5 % | 35,4 % | 22,2 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 81 / 20 / 7 / 0 / 0 | 64 / 36 / 23 / 19 / 14 | 71 / 41 / 20 / 14 / 14 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 16 / 14 / 37 | 22 / 21 / 70 | 24 / 12 / 84 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 78 / 41 / 21 / 15 / 3 | 68 / 39 / 19 / 16 / 6 | 59 / 18 / 11 / 5 / 3 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 36 / 33 / 121 | 38 / 35 / 136 | 40 / 37 / 173 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 0,00 % 🟢 | 19,0 % 🔴 | 14,3 % 🔴 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 14,3 % 🔴 | 14,3 % 🔴 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 14,7 % 🔴 | 16,2 % 🔴 | 5,26 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 2,94 % 🟢 | 5,56 % 🟡 | 2,63 % 🟢 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 10.0 / 10.8 | 12.3 / 9.9 | 12.6 / 11.6 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,77 | 0,76 | 0,74 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 52,4 🟢 | 49,0 🟢 | 46,6 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,7 🟢 | 49,6 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,71 🟢 | 0,02 🟢 | 0,49 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | -0,12 🟢 | 0,13 🟢 | -0,01 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 48 (von 50) | 55 (von 58) | 37 (von 70) | |

## Kabine – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 27,9 | 21,3 | 18,6 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 0,94 🟡 | 1,55 🟢 | 1,97 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,29 🟢 | 0,17 🟢 | 0,16 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 12,7 % 🟢 | 9,52 % 🟢 | 8,55 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 7,66 🟢 | 4,61 🟢 | 1,65 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 2,05 🟢 | 2,27 🟢 | 2,05 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,29 | 5,66 | 4,95 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,89 🟢 | 0,65 🟢 | 0,40 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 3,00 | 3,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.67 · gespraech 4.42 · maezenAbend 0.01 · pressekonferenz 0.85 · psyClubs 0.40 · teamEvent 0.02 · teamabendP12 1.46 | familienausflug 0.42 · gespraech 4.16 · maezenAbend 0.01 · pressekonferenz 0.99 · psyClubs 0.51 · teamEvent 0.01 · teamabendP12 1.08 | familienausflug 0.26 · gespraech 3.16 · maezenAbend 0.01 · motivationscoach 0.01 · pressekonferenz 0.71 · psyClubs 0.11 · teamEvent 0.01 · teamabendP12 0.58 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 2,11 | 2,44 | 1,50 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 0,44 🟢 | 1,33 🟢 | 0,96 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,81 | 2,23 | 1,38 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 17,0 | 21,0 | 20,0 | |

## Fans, Vorstand und KI-Maßnahmen – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 56.9 (13.7) | 57.2 (11.4) | 55.3 (10.9) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 61,5 | 59,0 | 57,4 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 15 / 23 / 42 | 15 / 28 / 40 | 9 / 21 / 25 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 20,6 % | 19,8 % | 13,7 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 24,6 % | 33,3 % | 29,1 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 1.2 / 0.9 / 0.7 | 0.8 / 1.7 / 0.4 | 0.3 / 1.2 / 0.3 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 22 / 38 | 22 / 38 | 22 / 38 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.2 / 0.8 | 1.7 / 1.3 | 2.0 / 1.1 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.1 / 11.3 | 0.1 / 15.7 | 0.2 / 11.2 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,38 | 0,29 | 0,26 | |

## Belastung – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,2 🟢 | 67,6 🟡 | 65,3 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 90,8 % 🟢 | 88,6 % 🟢 | 87,9 % 🟡 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,43 🟢 | 0,00 🔴 | 0,26 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,95 % 🟢 | 5,96 % 🟡 | 7,07 % 🔴 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 76,6 🟢 | 73,5 🟢 | 71,3 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 19,9 🟢 | 24,0 🟢 | 24,5 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,23 🟢 | 1,70 🟢 | 1,82 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 4,69 % 🟢 | 10,6 % 🟢 | 11,9 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 35,7 🟢 | 26,6 🟢 | 22,2 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,28 % 🟢 | 2,77 % 🟢 | 1,42 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 0,75 | 0,59 | -2,33 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,1 % 🟢 | 83,3 % 🟢 | 82,1 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,1 % | 82,8 % | 81,7 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 52 % · team 106 | 33 % · team 68 | 28 % · team 103 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,56 | 0,67 | 0,96 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,10 | 1,78 | 1,47 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,47 | 1,25 | 1,38 | |

## Sommer – Stand Basis

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 65.2 / 85.3 | 65.5 / 84.4 | 65.7 / 80.2 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.3 / 93.2 / 96.0 | 84.4 / 92.2 / 95.3 | 80.2 / 89.0 / 92.6 | |

## Größe – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 62,1 % | 61,0 % | 64,7 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,22 | 0,12 | 0,10 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 0 / 21 / 79 | 2 / 28 / 44 / 27 | 46 / 35 / 18 / 2 | |

## Kopplung Erfolg ↔ Zustand – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 6.3 / 6.8 | 4.2 / 8.3 | 3.8 / 5.0 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.6 (13.1) | 48.6 (12.9) | 49.5 (11.5) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 39.0 / 0.3 | 27.0 / 0.6 | 18.7 / 0.9 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.7 (11.6) | 63.1 (11.6) | 59.9 (11.7) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 7,92 % 🟢 | 2,82 % 🟢 | 2,36 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 35.0 / 25.3 / 17.3 / 7.9 / 3.8 / 1.5 | 24.0 / 16.0 / 9.6 / 2.8 / 0.5 / 0.1 | 21.0 / 13.4 / 7.9 / 2.4 / 0.6 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.7 / 49.6 / 72.7 | 63.1 / 48.6 / 68.2 | 59.9 / 49.5 / 66.4 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 12.6 / 11.0 / 6.0 | 4.2 / 8.2 / 2.2 | 1.9 / 7.1 / 2.7 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.89 / 11.72 / 11.59 / 11.87 / 12.01 / 11.95 / 11.79 / 11.88 / 11.99 | 9.83 / 10.00 / 10.06 / 9.80 / 9.75 / 9.99 / 10.02 / 10.16 / 10.29 | 8.33 / 8.37 / 8.71 / 8.96 / 9.02 / 9.12 / 9.27 / 9.40 / 9.59 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 45.8 / 60.6 / 65.4 / 71.2 / 74.2 | 51.3 / 57.2 / 62.0 / 67.0 / 74.8 | 47.2 / 54.7 / 60.2 / 65.9 / 72.5 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 2 / 30 / 68 | 1 / 63 / 36 / 0 | 59 / 41 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 3,56 🔴 | 1,78 🟡 | 0,48 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,56 🟡 | 1,22 🟢 | 1,68 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,33 🟢 | 0,33 🟢 | 0,33 🟢 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 0,00 % | 45,5 % | 14,3 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 54,8 % | 46,8 % | 35,9 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 0,00 % | 10,0 % | 15,0 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 75,0 % 🟢 | 30,0 % 🔴 | 58,8 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 7,69 % | 0,00 % | 1,32 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 6,56 🟢 | 5,67 🟢 | 3,23 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 35,6 % | 39,2 % | 35,2 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 60 / 20 / 0 / 0 / 0 | 36 / 18 / 9 / 0 / 0 | 65 / 33 / 21 / 6 / 0 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 5 / 5 / 22 | 11 / 11 / 31 | 28 / 18 / 55 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 68 / 44 / 27 / 12 / 5 | 74 / 51 / 28 / 15 / 3 | 81 / 37 / 23 / 12 / 5 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 44 / 40 / 171 | 43 / 38 / 72 | 48 / 42 / 73 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 0,00 % 🟢 | 0,00 % 🟢 | 5,56 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 12,2 % 🟡 | 15,4 % 🔴 | 11,9 % 🟡 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 4,88 % 🟢 | 2,63 % 🟢 | 4,76 % 🟢 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.6 / 13.4 | 11.4 / 9.2 | 12.3 / 12.2 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,77 | 0,81 | 0,73 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,7 🟢 | 50,0 🟢 | 47,3 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,7 🟢 | 49,5 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,82 🟢 | 2,02 🟢 | 1,66 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,22 🟢 | -0,20 🟢 | 0,15 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 60 (von 35) | 45 (von 60) | 40 (von 84) | |

## Kabine – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 35,3 | 23,4 | 23,7 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 0,99 🟡 | 1,17 🟢 | 1,62 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,27 🟢 | 0,15 🟢 | 0,16 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 11,1 % 🟢 | 13,5 % 🟢 | 12,4 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 10,1 🟢 | 6,60 🟢 | 4,72 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,71 🟢 | 1,94 🟢 | 1,95 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,01 | 5,35 | 4,99 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,47 🟢 | 0,40 🟢 | 0,39 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 3,00 | 4,00 | 3,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.97 · gespraech 4.01 · maezenAbend 0.02 · pressekonferenz 0.28 · psyClubs 0.45 · teamEvent 0.06 · teamabendP12 1.93 · unruhestifterAufgeloest 0.02 | familienausflug 0.78 · gespraech 3.47 · maezenAbend 0.02 · pressekonferenz 0.58 · psyClubs 0.36 · teamEvent 0.03 · teamabendP12 1.56 · unruhestifterAufgeloest 0.01 | familienausflug 0.43 · gespraech 3.28 · maezenAbend 0.01 · motivationscoach 0.01 · pressekonferenz 0.67 · psyClubs 0.17 · teamEvent 0.01 · teamabendP12 0.74 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,33 | 1,67 | 1,44 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,33 🟢 | 1,00 🟢 | 0,72 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,33 | 0,11 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,25 | 1,05 | 0,96 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 16,0 | 20,0 | 17,0 | |

## Fans, Vorstand und KI-Maßnahmen – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 56.0 (13.5) | 56.9 (12.6) | 55.9 (11.6) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 64,2 | 60,7 | 59,6 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 5 / 16 / 40 | 11 / 24 / 37 | 11 / 20 / 32 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 8,73 % | 13,5 % | 13,2 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 19,8 % | 29,4 % | 27,4 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.3 / 1.0 / 0.6 | 0.6 / 1.1 / 2.1 | 0.2 / 1.2 / 1.1 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 22 / 38 | 22 / 38 | 22 / 38 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.3 / 0.6 | 1.2 / 0.2 | 1.4 / 0.7 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.2 / 3.9 | 0.2 / 8.4 | 0.1 / 9.5 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,40 | 0,25 | 0,27 | |

## Belastung – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,6 🟢 | 68,2 🟢 | 66,3 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,1 % 🟢 | 88,8 % 🟢 | 88,2 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,08 🟢 | 0,31 🔴 | 0,19 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,69 % 🟢 | 5,27 % 🟡 | 6,44 % 🔴 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 76,9 🟢 | 73,9 🟢 | 72,1 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 19,7 🟢 | 23,6 🟢 | 24,9 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,19 🟢 | 1,57 🟢 | 1,83 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 3,55 % 🟢 | 8,70 % 🟢 | 12,6 % 🟡 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 38,4 🟢 | 41,4 🟢 | 39,8 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,10 % 🟢 | 2,89 % 🟢 | 2,01 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 1,48 | -1,86 | 0,36 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,5 % 🟢 | 83,1 % 🟢 | 82,8 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,5 % | 83,0 % | 82,1 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 56 % · team 113 | 56 % · team 114 | 53 % · team 198 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,11 | 1,11 | 1,97 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,07 | 0,42 | 0,90 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,47 | 1,41 | 1,30 | |

## Sommer – Stand k22-aus

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 67.1 / 85.4 | 66.6 / 84.3 | 66.1 / 80.4 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.4 / 93.4 / 96.0 | 84.3 / 92.1 / 95.2 | 80.4 / 89.3 / 93.0 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

51 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Tore pro Spiel | Liga 2 | 5,49 | 5.7 bis 6.4 | gelb |
| Tore pro Spiel | Liga 3 | 5,61 | 5.7 bis 6.4 | gelb |
| Spiele mit Verlängerung | Liga 2 | 25,56 | 20 bis 25 | gelb |
| Spiele mit einem Tor Unterschied | Liga 2 | 51,41 | 41 bis 47 | rot |
| Spiele mit einem Tor Unterschied | Liga 3 | 48,15 | 41 bis 47 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 1 | 32,57 | 33 bis 39 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 2 | 28,23 | 33 bis 39 | rot |
| Spiele mit 3+ Toren Unterschied | Liga 3 | 29,76 | 33 bis 39 | rot |
| Siegchance bei +1 Stärkepunkt | Liga 1 | 62,37 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 63,84 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 1 | 81,99 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 84,62 | 85 bis 88 | gelb |
| Schussversuche je Team und Spiel | Liga 2 | 49,76 | 50 bis 54 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 1 | 30,22 | 28 bis 30 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 27,99 | 30 bis 32 | rot |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 29,00 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,57 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,15 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,41 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,38 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,38 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,36 | 3.1 bis 3.3 | gelb |
| Überzahlquote (Liga) | Liga 2 | 17,70 | 19 bis 22 | rot |
| Überzahlquote (Liga) | Liga 3 | 18,09 | 19 bis 22 | gelb |
| Vorlagen je Tor | Liga 1 | 1,60 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,60 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,60 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 17,15 | 14 bis 16 | rot |
| Topscorer, Punkte (52 Spiele) | Liga 3 | 63,64 | 65 bis 80 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 59,15 | 47 bis 57 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 2 | 53,44 | 57 bis 64 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 50,77 | 57 bis 64 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 13,20 | 3 bis 10 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 2 | 7,20 | 8 bis 19 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 3 | 5,33 | 8 bis 19 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 30,60 | 20 bis 30 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 2 | 20,30 | 28 bis 33 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 17,88 | 28 bis 33 | rot |
| Torjäger, Tore (52 Spiele) | Liga 2 | 31,10 | 35 bis 38 | rot |
| Torjäger, Tore (52 Spiele) | Liga 3 | 30,19 | 35 bis 38 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 19,30 | 12 bis 19 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 2 | 13,70 | 18 bis 22 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 12,63 | 18 bis 22 | rot |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 3 | 40,19 | 44 bis 56 | rot |
| Spiele mit Penaltyschießen | Liga 2 | 11,98 | 7 bis 10 | rot |
| Spiele mit Penaltyschießen | Liga 3 | 10,43 | 7 bis 10 | gelb |
| Bullys je Spiel | Liga 1 | 60,02 | 57 bis 60 | gelb |
| Bullys je Spiel | Liga 2 | 55,16 | 57 bis 60 | gelb |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,14 | 5 bis 6 | gelb |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 2 | 7,05 | 5 bis 7 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,68 | 20 bis 22 | gelb |

## Variante k22-aus gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt nach Nennstärke (%) | 62,4 → 62,1 | 63,8 → 61,0 | 65,4 → 64,7 |
| Siegchance +1 Stärkepunkt nach Tagesstärke (%) | 63,4 → 63,3 | 65,4 → 63,1 | 64,7 → 65,3 |
| Heimsiege (%) | 55,2 → 55,3 | 55,4 → 54,9 | 56,0 → 56,1 |
| Verlängerung (%) | 21,5 → 20,9 | 25,6 → 24,9 | 22,6 → 24,0 |
| Top 4 gegen Bottom 4 (%) | 76,4 → 76,2 | 75,9 → 72,0 | 74,3 → 73,2 |
| Punkte/Spiel Erster minus Letzter | 1,26 → 1,29 | 1,12 → 1,12 | 1,19 → 1,16 |
| Tagesstärke minus Nennstärke (Pkt) | 0,18 → 0,22 | 0,08 → 0,12 | 0,07 → 0,10 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 0.6 (%) | 6,22 → 7,92 | 2,96 → 2,82 | 2,01 → 2,36 |
| Vereine mit Moral-Phase ≥ 75 (≥ 8 Spiele) je Liga und Saison | 2,11 → 3,56 | 1,11 → 1,78 | 0,00 → 0,48 |
| Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø) | 64,8 → 66,7 | 60,9 → 63,1 | 57,9 → 59,9 |
| Mannschaftsschnitt Form (Ø) | 49,7 → 49,6 | 48,7 → 48,6 | 49,3 → 49,5 |
| Mannschaftsschnitt Fitness (Ø) | 72,1 → 72,7 | 67,6 → 68,2 | 65,3 → 66,4 |
| Tore pro Spiel | 6,06 → 5,85 | 5,49 → 5,36 | 5,61 → 5,62 |
| Spiele mit 10+ Toren (%) | 9,28 → 7,82 | 5,41 → 5,17 | 6,01 → 6,73 |
| Spiele mit einem Tor Unterschied (%) | 45,7 → 44,5 | 51,4 → 49,7 | 48,1 → 48,8 |
| Siegchance +3 Stärkepunkte nach Nennstärke (%) | 82,0 → 81,6 | 84,6 → 79,3 | 87,1 → 86,0 |
| Siegchance +3 Stärkepunkte nach Tagesstärke (%) | 83,9 → 83,8 | 87,1 → 83,4 | 86,0 → 87,0 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%) | 0,92 → 1,45 | 0,29 → 0,12 | 0,10 → 0,15 |
| Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%) | 10,7 → 11,0 | 7,32 → 8,25 | 5,25 → 7,06 |
| Team-Spiele mit Fitness ≥ top am Anspruch (%) | 6,29 → 5,95 | 2,55 → 2,23 | 2,86 → 2,72 |
| Form der Aufgestellten: Streuung | 12,9 → 13,1 | 12,7 → 12,9 | 11,0 → 11,5 |
| Moral-Mitte je Verein Ø (Saisonende) | 63,8 → 65,4 | 61,5 → 62,0 | 59,3 → 60,2 |
| Heimkabine Ø Stufe (Saisonende) | 2,23 → 2,67 | 1,08 → 1,35 | 0,20 → 0,41 |
| Frische der Vielspieler vor dem Spiel (%) | 86,1 → 86,5 | 82,8 → 83,0 | 81,7 → 82,1 |
| Gekippte zurück zum 1. Spieltag der nächsten Saison (%) | 28,6 → 0,00 | 10,0 → 10,0 | 0,00 → 15,0 |
| Euphorie-Phasen ≥ 20 Wochen (%) | 36,5 → 35,6 | 35,4 → 39,2 | 22,2 → 35,2 |
| Kippende Vereine je Liga und Saison | 1,67 → 0,56 | 2,44 → 1,22 | 1,74 → 1,68 |
| Längste Niederlagenserie (Ø) | 10,8 → 13,4 | 9,89 → 9,22 | 11,6 → 12,2 |
| Fanstimmung je Vereinswoche (Ø) | 56,9 → 56,0 | 57,2 → 56,9 | 55,3 → 55,9 |
| Fanstimmung: Streuung über Vereinswochen | 13,7 → 13,5 | 11,4 → 12,6 | 10,9 → 11,6 |
| Sponsorenstimmung je Vereinswoche (Ø) | 66,5 → 65,2 | 63,8 → 64,0 | 62,3 → 62,5 |
| Vertrauen des Vorstands je Vereinswoche (Ø) | 61,5 → 64,2 | 59,0 → 60,7 | 57,4 → 59,6 |
| Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%) | 15 / 23 / 42 → 5 / 16 / 40 | 15 / 28 / 40 → 11 / 24 / 37 | 9 / 21 / 25 → 11 / 20 / 32 |
| Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | 0,00 → 0,00 | 0,00 → 0,00 | 0,00 → 0,00 |
| Vereine mit Auftrag des Vorstands in der Saison (%) | 24,6 → 19,8 | 33,3 → 29,4 | 29,1 → 27,4 |
| Trainerwechsel je Liga und Saison (14 Teams) | 2,11 → 1,33 | 2,44 → 1,67 | 1,50 → 1,44 |
| Anlässe je Verein und Monat (alle, mit stillen) | 5,29 → 5,01 | 5,66 → 5,35 | 4,95 → 4,99 |
| Pressekonferenzen je Verein und Saison | 0,85 → 0,28 | 0,99 → 0,58 | 0,71 → 0,67 |
| Verletzungen je Team und Saison | 19,9 → 19,7 | 24,0 → 23,6 | 24,5 → 24,9 |
| Kondition im März | 76,6 → 76,9 | 73,5 → 73,9 | 71,3 → 72,1 |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 171 | 10,3 | 98,7 | 3 | 13,5 | 17 | 25 (von 16) | 22,2 | 19 |
| alle | mittel | 171 | 8,7 | 99,0 | 2 | 19,3 | 18 | 0 (von 25) | 21,6 | 19 |
| alle | schwach | 144 | 7,2 | 98,3 | 14 | 6,3 | 15 | 17 (von 6) | 26,4 | 19 |
| 1 | gut | 45 | 12,9 | 121,2 | 11 | 17,8 | 12 | 29 (von 7) | 31,1 | 21 |
| 1 | mittel | 45 | 11,5 | 122,2 | 14 | 8,9 | 23 | 0 (von 3) | 28,9 | 21 |
| 1 | schwach | 36 | 10,3 | 122,2 | 18 | 8,3 | 12 | 33 (von 3) | 33,3 | 19 |
| 2 | gut | 45 | 10,9 | 100,0 | 9 | 11,1 | 12 | 50 (von 4) | 28,9 | 20 |
| 2 | mittel | 45 | 9,3 | 99,8 | -7 | 31,1 | 22 | 0 (von 13) | 20,0 | 15 |
| 2 | schwach | 36 | 7,1 | 98,8 | 24 | 8,3 | 14 | 0 (von 3) | 36,1 | 26 |
| 3 | gut | 81 | 8,5 | 85,5 | -4 | 12,3 | 23 | 0 (von 5) | 13,6 | 14 |
| 3 | mittel | 81 | 6,8 | 85,6 | 0 | 18,5 | 13 | 0 (von 9) | 18,5 | 19 |
| 3 | schwach | 72 | 5,8 | 86,0 | 7 | 4,2 | 19 | – (von 0) | 18,1 | 12 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 1,2 | 0,8 | 0,3 |
| Trainerwechsel: Saisonziel verfehlt | 0,9 | 1,7 | 1,2 |
| Trainerwechsel: Sommer | 0,7 | 0,4 | 0,3 |
| Abfindungen Trainer in der Saison (T€) | 104 | 82 | 24 |
| Wechsel in der Saison: passende Nachfolger Ø | 8,7 | 11,0 | 11,9 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,1 | -0,5 | 0,1 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -0,1 | -0,5 | 0,2 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,4 | 2,1 | 1,3 |
| davon ohne passenden Nachfolger | 0,2 | 0,6 | 0,5 |
| Freie Cheftrainer am Saisonende (Welt) | 30 | 30 | 30 |
| Trennungen von Unruhestiftern | 0,0 | 0,0 | 0,0 |
| Abfindungen Unruhestifter (T€) | 0 | 0 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,1 | 0,4 | 0,5 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,9 | 0,0 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,0 | 0,3 | 1,3 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,8 | 1,3 | 1,1 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,3 | 0,2 | 0,7 |
| Ehrungen des Mäzens | 0,1 | 0,1 | 0,2 |
| Benefizspiele / Kindertage in der Krise | 11,3 | 15,7 | 11,2 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,2 | 1,7 | 2,0 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 41 | 89 | 43 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 78 % (von 23) · Saisonziel 72 % (von 43) · Sommer 60 % (von 15). Abfindungen im Sommer sind nicht gemessen.

## KI-Maßnahmen (E3.52/E3.53): Stand k22-aus

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 171 | 10,3 | 103,3 | 9 | 13,5 | 16 | 18 (von 17) | 26,3 | 20 |
| alle | mittel | 171 | 8,7 | 103,5 | 15 | 6,4 | 14 | 0 (von 8) | 30,4 | 19 |
| alle | schwach | 144 | 6,9 | 102,9 | 13 | 5,6 | 14 | 0 (von 5) | 27,1 | 20 |
| 1 | gut | 45 | 12,5 | 122,3 | 23 | 2,2 | 22 | 0 (von 1) | 44,4 | 23 |
| 1 | mittel | 45 | 11,7 | 126,6 | 22 | 2,2 | 18 | 0 (von 1) | 40,0 | 18 |
| 1 | schwach | 36 | 9,8 | 123,9 | 8 | 8,3 | 9 | 0 (von 2) | 22,2 | 18 |
| 2 | gut | 45 | 11,5 | 105,3 | 12 | 13,3 | 12 | 20 (von 5) | 33,3 | 17 |
| 2 | mittel | 45 | 9,6 | 104,2 | 7 | 8,9 | 16 | 0 (von 4) | 22,2 | 23 |
| 2 | schwach | 36 | 7,7 | 105,2 | 28 | 0,0 | – | – (von 0) | 44,4 | 21 |
| 3 | gut | 81 | 8,4 | 91,5 | -1 | 19,8 | 17 | 18 (von 11) | 12,3 | 18 |
| 3 | mittel | 81 | 6,5 | 90,3 | 15 | 7,4 | 12 | 0 (von 3) | 29,6 | 19 |
| 3 | schwach | 72 | 5,0 | 91,3 | 9 | 6,9 | 18 | 0 (von 3) | 20,8 | 19 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,3 | 0,6 | 0,2 |
| Trainerwechsel: Saisonziel verfehlt | 1,0 | 1,1 | 1,2 |
| Trainerwechsel: Sommer | 0,6 | 2,1 | 1,1 |
| Abfindungen Trainer in der Saison (T€) | 66 | 66 | 22 |
| Wechsel in der Saison: passende Nachfolger Ø | 6,6 | 10,1 | 14,8 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,3 | 0,3 | 0,0 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | 0,9 | 0,3 | 0,2 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,0 | 0,7 | 1,4 |
| davon ohne passenden Nachfolger | 0,0 | 0,0 | 0,1 |
| Freie Cheftrainer am Saisonende (Welt) | 30 | 30 | 30 |
| Trennungen von Unruhestiftern | 0,3 | 0,1 | 0,0 |
| Abfindungen Unruhestifter (T€) | 16 | 1 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,0 | 0,5 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,3 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,6 | 0,2 | 0,7 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,2 | 0,9 | 0,7 |
| Ehrungen des Mäzens | 0,2 | 0,2 | 0,1 |
| Benefizspiele / Kindertage in der Krise | 3,9 | 8,4 | 9,5 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,3 | 1,2 | 1,4 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | – | – | – |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 58 % (von 12) · Saisonziel 49 % (von 39) · Sommer 29 % (von 42). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
