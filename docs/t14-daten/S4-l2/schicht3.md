# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 8 Welten × 11 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 62,6 % | 63,1 % | 66,2 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,21 | 0,14 | 0,10 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 1 / 4 / 26 / 70 | 7 / 25 / 52 / 17 | 43 / 36 / 17 / 3 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.2 / 7.2 | 5.2 / 6.4 | 4.2 / 4.9 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.3 (12.9) | 49.6 (12.6) | 49.7 (11.6) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 39.5 / 0.4 | 27.9 / 0.7 | 18.8 / 1.1 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.6 (11.9) | 63.1 (12.0) | 59.7 (12.1) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 5,15 % 🟢 | 3,92 % 🟢 | 3,00 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 35.3 / 24.4 / 15.9 / 5.2 / 1.6 / 0.3 | 26.2 / 17.7 / 11.5 / 3.9 / 1.3 / 0.3 | 21.1 / 14.1 / 8.9 / 3.0 / 0.9 / 0.2 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.6 / 49.3 / 72.6 | 63.1 / 49.6 / 68.4 | 59.7 / 49.7 / 66.4 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 11.2 / 8.5 / 6.3 | 5.1 / 8.3 / 2.6 | 2.6 / 7.0 / 2.7 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 12.07 / 11.86 / 11.81 / 11.84 / 11.84 / 11.85 / 11.84 / 11.87 / 11.90 / 11.94 | 9.74 / 9.79 / 9.98 / 10.01 / 10.03 / 10.01 / 10.11 / 10.13 / 10.13 / 10.27 | 8.32 / 8.43 / 8.64 / 8.79 / 8.97 / 9.12 / 9.24 / 9.36 / 9.47 / 9.55 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 51.4 / 59.2 / 64.9 / 70.8 / 78.0 | 49.4 / 57.5 / 62.9 / 68.4 / 77.3 | 46.1 / 54.7 / 60.6 / 66.8 / 77.9 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 1 / 35 / 65 | 2 / 58 / 40 / 0 | 71 / 29 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 3,06 🟡 | 1,66 🟡 | 0,64 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,71 🟡 | 1,02 🟢 | 1,62 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,51 🟢 | 0,51 🟢 | 0,51 🟢 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 33,3 % | 37,8 % | 32,5 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 54,0 % | 50,3 % | 47,5 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 5,56 % | 5,00 % | 9,76 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 68,6 % 🟡 | 76,0 % 🟢 | 51,3 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 1,26 % | 4,80 % | 2,06 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 6,01 🟢 | 4,53 🟢 | 3,65 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 39,9 % | 39,5 % | 37,1 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 69 / 24 / 7 / 4 / 4 | 71 / 31 / 9 / 1 / 1 | 67 / 27 / 9 / 2 / 1 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 57 / 53 / 63 | 82 / 78 / 73 | 256 / 181 / 62 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 79 / 51 / 34 / 22 / 10 | 77 / 44 / 28 / 14 / 5 | 71 / 42 / 23 / 13 / 7 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 331 / 299 / 129 | 275 / 252 / 247 | 448 / 418 / 237 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 3,70 % 🟢 | 1,28 % 🟢 | 2,19 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 3,70 % 🟢 | 1,28 % 🟢 | 1,09 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 22,2 % 🔴 | 13,8 % 🔴 | 12,9 % 🔴 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 10,2 % 🔴 | 4,76 % 🟢 | 7,08 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.3 / 12.2 | 10.9 / 10.6 | 13.0 / 12.5 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,77 | 0,79 | 0,74 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,3 🟢 | 50,1 🟢 | 47,2 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,7 🟢 | 49,7 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,33 🟢 | 0,93 🟢 | 0,84 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,08 🟢 | 0,23 🟢 | 0,12 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 56 (von 429) | 55 (von 551) | 50 (von 660) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 35,6 | 32,9 | 31,2 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,18 🟢 | 1,34 🟢 | 1,48 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,31 🟢 | 0,22 🟢 | 0,22 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 13,3 % 🟢 | 11,6 % 🟢 | 10,9 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 8,90 🟢 | 8,26 🟢 | 7,26 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,76 🟢 | 1,98 🟢 | 2,02 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,11 | 5,45 | 5,16 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,38 🟢 | 0,38 🟢 | 0,29 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 4,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.90 · gespraech 3.82 · maezenAbend 0.01 · motivationscoach 0.00 · pressekonferenz 0.28 · psyClubs 0.48 · teamEvent 0.05 · teamabendP12 1.92 · unruhestifterAufgeloest 0.01 | familienausflug 0.86 · gespraech 4.27 · maezenAbend 0.02 · motivationscoach 0.01 · pressekonferenz 0.59 · psyClubs 0.30 · teamEvent 0.04 · teamabendP12 1.56 · unruhestifterAufgeloest 0.01 | familienausflug 0.52 · gespraech 3.67 · maezenAbend 0.01 · motivationscoach 0.01 · pressekonferenz 0.75 · psyClubs 0.14 · teamEvent 0.02 · teamabendP12 0.87 · unruhestifterAufgeloest 0.01 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,27 | 2,29 | 1,77 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,07 🟢 | 0,85 🟢 | 0,81 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,20 | 0,14 | 0,11 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,40 | 0,87 | 0,93 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 22,0 | 23,0 | 22,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 55.9 (13.4) | 55.7 (12.7) | 54.6 (11.4) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 64,2 | 58,4 | 56,9 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 7 / 15 / 42 | 13 / 25 / 32 | 12 / 27 / 26 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 9,91 % | 17,1 % | 15,1 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 18,1 % | 35,2 % | 34,4 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.3 / 1.0 / 0.9 | 0.6 / 1.7 / 2.1 | 0.6 / 1.2 / 1.2 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 22 / 40 | 22 / 40 | 22 / 40 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.3 / 0.4 | 1.3 / 0.6 | 1.4 / 0.8 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.2 / 5.0 | 0.3 / 8.5 | 0.2 / 9.5 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,32 | 0,32 | 0,32 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,6 🟢 | 68,3 🟢 | 66,3 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,0 % 🟢 | 88,8 % 🟢 | 88,1 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,16 🟢 | 0,27 🔴 | 0,28 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,85 % 🟢 | 5,15 % 🟡 | 6,50 % 🔴 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 77,0 🟢 | 74,1 🟢 | 72,2 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,1 🟢 | 23,7 🟢 | 24,1 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,22 🟢 | 1,62 🟢 | 1,75 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 4,51 % 🟢 | 9,05 % 🟢 | 11,2 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 40,0 🟢 | 41,6 🟢 | 39,9 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,44 % 🟢 | 2,31 % 🟢 | 1,91 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 0,04 | -0,78 | -0,69 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,4 % 🟢 | 83,5 % 🟢 | 82,6 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,4 % | 83,3 % | 82,0 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 57 % · team 1037 | 56 % · team 1015 | 52 % · team 1789 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,04 | 1,60 | 1,78 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,69 | 0,71 | 1,16 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,67 | 1,52 | 1,47 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 66.5 / 85.4 | 67.8 / 84.6 | 66.2 / 80.7 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 85.4 / 93.3 / 95.9 | 84.6 / 92.5 / 95.5 | 80.7 / 89.6 / 93.1 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

30 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 3+ Toren Unterschied | Liga 1 | 31,69 | 33 bis 39 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 2 | 32,48 | 33 bis 39 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 3 | 32,07 | 33 bis 39 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 90,18 | 90.2 bis 91 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 1 | 62,57 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 63,12 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 3 | 66,18 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 1 | 82,37 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 83,37 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 3 | 88,23 | 85 bis 88 | gelb |
| Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 60,00 | 70 bis 100 | rot |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,73 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,90 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,40 | 9 bis 10.5 | rot |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,15 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,13 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,32 | 3.6 bis 4 | gelb |
| Vorlagen je Tor | Liga 1 | 1,60 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,60 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 58,41 | 47 bis 57 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 55,90 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 11,26 | 3 bis 10 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 3 | 7,78 | 8 bis 19 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 2 | 27,66 | 28 bis 33 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 20,85 | 28 bis 33 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 15,12 | 18 bis 22 | rot |
| Spiele mit Penaltyschießen | Liga 3 | 10,02 | 7 bis 10 | gelb |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,45 | 5 bis 6 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,72 | 20 bis 22 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 1520 | 10,3 | 103,7 | 8 | 11,0 | 16 | 6 (von 120) | 23,8 | 20 |
| alle | mittel | 1520 | 8,5 | 103,5 | 13 | 7,1 | 15 | 5 (von 74) | 27,7 | 19 |
| alle | schwach | 1280 | 6,8 | 102,9 | 14 | 7,0 | 13 | 11 (von 74) | 28,4 | 20 |
| 1 | gut | 400 | 12,7 | 124,3 | 13 | 7,5 | 16 | 0 (von 26) | 27,5 | 21 |
| 1 | mittel | 400 | 11,3 | 124,7 | 23 | 4,0 | 14 | 13 (von 15) | 38,0 | 21 |
| 1 | schwach | 320 | 9,8 | 124,3 | 23 | 2,8 | 14 | 0 (von 8) | 39,7 | 21 |
| 2 | gut | 400 | 10,8 | 105,7 | 10 | 9,0 | 16 | 6 (von 33) | 26,5 | 19 |
| 2 | mittel | 400 | 9,0 | 105,6 | 14 | 5,0 | 14 | 0 (von 18) | 29,3 | 19 |
| 2 | schwach | 320 | 7,2 | 105,3 | 13 | 6,3 | 15 | 6 (von 18) | 26,9 | 21 |
| 3 | gut | 720 | 8,6 | 91,2 | 5 | 14,0 | 16 | 8 (von 61) | 20,3 | 21 |
| 3 | mittel | 720 | 6,7 | 90,5 | 7 | 10,0 | 15 | 5 (von 41) | 21,1 | 18 |
| 3 | schwach | 640 | 5,1 | 91,1 | 11 | 9,5 | 12 | 15 (von 48) | 23,6 | 19 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,3 | 0,6 | 0,6 |
| Trainerwechsel: Saisonziel verfehlt | 1,0 | 1,7 | 1,2 |
| Trainerwechsel: Sommer | 0,9 | 2,1 | 1,2 |
| Abfindungen Trainer in der Saison (T€) | 72 | 83 | 31 |
| Wechsel in der Saison: passende Nachfolger Ø | 7,8 | 11,2 | 12,0 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,2 | 0,1 | 0,1 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | 0,4 | -0,3 | 0,2 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,0 | 2,0 | 1,5 |
| davon ohne passenden Nachfolger | 0,1 | 0,1 | 0,2 |
| Freie Cheftrainer am Saisonende (Welt) | 31 | 31 | 31 |
| Trennungen von Unruhestiftern | 0,2 | 0,1 | 0,1 |
| Abfindungen Unruhestifter (T€) | 13 | 3 | 1 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,1 | 0,1 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,0 | 0,0 | 0,4 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,1 | 0,2 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,1 | 0,2 | 0,5 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,1 | 0,1 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,4 | 0,6 | 0,8 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,4 | 0,5 | 0,5 |
| Ehrungen des Mäzens | 0,2 | 0,3 | 0,2 |
| Benefizspiele / Kindertage in der Krise | 5,0 | 8,5 | 9,5 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,3 | 1,3 | 1,4 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 24 | 22 | 37 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 58 % (von 150) · Saisonziel 46 % (von 398) · Sommer 28 % (von 422). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
