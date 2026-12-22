Aus den Rohdaten von `t14-l4` (Code d8cc1adfac, 8 Welten × 8 Saisons) neu erzeugt, kein neuer Lauf. Stand: `p7-fans-vorstand+ruhe-grundlinie+fans-ziel+ki-massnahmen`.

# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand p7-fans-vorstand+ruhe-grundlinie+fans-ziel+ki-massnahmen: 8 Welten × 8 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 63,2 % | 62,5 % | 65,1 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,22 | 0,14 | 0,10 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 1 / 25 / 73 | 7 / 24 / 56 / 13 | 51 / 29 / 17 / 3 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.5 / 7.2 | 5.1 / 6.8 | 4.3 / 5.2 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.5 (13.0) | 49.3 (12.7) | 49.6 (11.7) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 39.3 / 0.4 | 28.0 / 0.6 | 18.5 / 1.0 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 66.6 (12.0) | 63.2 (11.9) | 59.6 (12.0) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 6,83 % 🟢 | 3,56 % 🟢 | 2,97 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 38.1 / 27.5 / 18.4 / 6.8 / 2.3 / 0.6 | 25.4 / 17.1 / 11.0 / 3.6 / 1.2 / 0.3 | 20.8 / 13.9 / 8.7 / 3.0 / 0.9 / 0.2 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 66.6 / 49.5 / 72.6 | 63.2 / 49.3 / 68.3 | 59.6 / 49.6 / 66.1 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 11.9 / 9.8 / 6.9 | 5.0 / 8.5 / 2.7 | 2.5 / 7.4 / 2.8 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 12.09 / 11.93 / 11.82 / 11.86 / 11.77 / 11.81 / 11.76 | 9.74 / 9.70 / 9.90 / 9.96 / 10.01 / 10.03 / 10.16 | 8.17 / 8.40 / 8.67 / 8.76 / 9.02 / 9.09 / 9.19 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 50.9 / 59.4 / 64.9 / 70.7 / 78.4 | 48.6 / 57.3 / 62.5 / 68.0 / 75.0 | 44.4 / 54.4 / 60.4 / 66.3 / 76.5 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 1 / 35 / 64 | 2 / 58 / 40 / 0 | 63 / 37 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 3,27 🟡 | 1,45 🔴 | 0,65 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,73 🟡 | 0,93 🟡 | 1,37 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,52 🟢 | 0,52 🟢 | 0,52 🟢 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 51,2 % | 36,5 % | 28,2 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 58,7 % | 47,8 % | 45,8 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 12,5 % | 11,5 % | 14,3 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 77,1 % 🟢 | 77,3 % 🟢 | 63,8 % 🟡 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 4,50 % | 1,12 % | 2,91 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 6,41 🟢 | 5,07 🟢 | 3,46 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 40,1 % | 39,1 % | 40,6 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 77 / 21 / 6 / 0 / 0 | 48 / 24 / 8 / 0 / 0 | 70 / 32 / 11 / 0 / 0 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 41 / 36 / 36 | 56 / 52 / 36 | 145 / 97 / 34 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 73 / 47 / 28 / 18 / 10 | 72 / 41 / 26 / 15 / 9 | 77 / 44 / 25 / 11 / 5 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 249 / 219 / 150 | 225 / 201 / 160 | 301 / 272 / 145 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 17,6 % 🔴 | 14,7 % 🔴 | 11,4 % 🟡 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 10,0 % 🔴 | 8,82 % 🔴 | 5,42 % 🟡 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.4 / 12.0 | 10.9 / 10.8 | 12.3 / 14.4 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,76 | 0,79 | 0,76 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,4 🟢 | 50,2 🟢 | 47,3 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,7 🟢 | 49,6 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,97 🟢 | 0,73 🟢 | 0,40 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,21 🟢 | 0,23 🟢 | 0,16 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 54 (von 265) | 55 (von 399) | 43 (von 501) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 35,7 | 32,3 | 29,5 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,14 🟢 | 1,34 🟢 | 1,63 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,33 🟢 | 0,26 🟢 | 0,22 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 14,0 % 🟢 | 12,8 % 🟢 | 11,5 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 9,35 🟢 | 7,16 🟢 | 6,30 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,72 🟢 | 1,89 🟢 | 1,95 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,07 | 5,38 | 5,06 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,47 🟢 | 0,44 🟢 | 0,37 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 6,00 | 4,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.91 · gespraech 3.74 · maezenAbend 0.01 · motivationscoach 0.01 · pressekonferenz 0.23 · psyClubs 0.47 · teamEvent 0.04 · teamabendP12 1.78 · unruhestifterAufgeloest 0.01 | familienausflug 0.73 · gespraech 3.70 · maezenAbend 0.01 · motivationscoach 0.01 · pressekonferenz 0.48 · psyClubs 0.27 · teamEvent 0.04 · teamabendP12 1.46 · unruhestifterAufgeloest 0.01 | familienausflug 0.48 · gespraech 3.32 · maezenAbend 0.01 · motivationscoach 0.01 · pressekonferenz 0.68 · psyClubs 0.13 · teamEvent 0.01 · teamabendP12 0.89 · unruhestifterAufgeloest 0.01 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,27 | 1,70 | 1,32 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,18 🟢 | 1,09 🟢 | 0,92 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,16 | 0,16 | 0,12 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,31 | 0,76 | 0,85 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 19,0 | 19,0 | 24,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 56.4 (13.3) | 56.3 (12.7) | 55.2 (11.5) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 65,5 | 61,2 | 57,7 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 6 / 14 / 44 | 10 / 20 / 38 | 10 / 24 / 26 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 9,44 % | 14,0 % | 14,1 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 15,8 % | 28,4 % | 30,8 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,02 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.2 / 1.1 / 0.6 | 0.4 / 1.3 / 1.7 | 0.4 / 1.0 / 1.5 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 22 / 34 | 22 / 34 | 22 / 34 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.4 / 0.4 | 1.3 / 0.6 | 1.5 / 0.7 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.1 / 4.7 | 0.2 / 7.8 | 0.2 / 8.3 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | nicht gemessen | nicht gemessen | nicht gemessen | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,7 🟢 | 68,2 🟢 | 66,0 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,0 % 🟢 | 88,8 % 🟢 | 88,0 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,22 🟢 | 0,18 🔴 | 0,31 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,82 % 🟢 | 5,26 % 🟡 | 6,85 % 🔴 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 77,0 🟢 | 74,0 🟢 | 71,9 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,1 🟢 | 23,7 🟢 | 24,1 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,21 🟢 | 1,63 🟢 | 1,76 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 4,20 % 🟢 | 9,15 % 🟢 | 11,4 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 31,2 🟢 | 32,6 🟢 | 34,4 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,46 % 🟢 | 2,34 % 🟢 | 1,97 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,80 | -0,14 | -0,19 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,5 % 🟢 | 83,2 % 🟢 | 82,6 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,5 % | 83,1 % | 82,0 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 43 % · team 560 | 42 % · team 545 | 43 % · team 1054 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,91 | 1,27 | 1,38 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,77 | 0,89 | 1,21 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,75 | 1,55 | 1,63 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 66.1 / 84.9 | 67.5 / 84.3 | 67.0 / 80.3 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 84.9 / 93.0 / 95.7 | 84.3 / 92.2 / 95.4 | 80.3 / 89.2 / 92.9 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

28 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 3+ Toren Unterschied | Liga 1 | 32,98 | 33 bis 39 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 2 | 31,92 | 33 bis 39 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 90,17 | 90.2 bis 91 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 1 | 63,18 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 62,51 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 1 | 83,48 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 82,26 | 85 bis 88 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,62 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,13 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,95 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 2 | 8,91 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,50 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,16 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,17 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,33 | 3.6 bis 4 | gelb |
| Vorlagen je Tor | Liga 1 | 1,60 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,60 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 75,13 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 59,47 | 47 bis 57 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 55,94 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 12,11 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 2 | 26,98 | 28 bis 33 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 22,51 | 28 bis 33 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 19,42 | 12 bis 19 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 16,03 | 18 bis 22 | rot |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,51 | 5 bis 6 | rot |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,82 | 20 bis 22 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand p7-fans-vorstand+ruhe-grundlinie+fans-ziel+ki-massnahmen

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 1064 | 10,0 | 102,4 | 12 | 8,6 | 16 | 8 (von 61) | 28,8 | 20 |
| alle | mittel | 1064 | 8,4 | 102,6 | 13 | 7,3 | 14 | 17 (von 52) | 27,4 | 21 |
| alle | schwach | 896 | 6,8 | 101,6 | 14 | 6,6 | 14 | 10 (von 40) | 27,0 | 19 |
| 1 | gut | 280 | 12,7 | 124,5 | 20 | 5,4 | 12 | 9 (von 11) | 38,2 | 21 |
| 1 | mittel | 280 | 11,4 | 124,2 | 21 | 5,7 | 17 | 14 (von 14) | 37,5 | 21 |
| 1 | schwach | 224 | 10,2 | 124,4 | 23 | 3,6 | 15 | 13 (von 8) | 35,7 | 19 |
| 2 | gut | 280 | 10,4 | 104,4 | 13 | 10,0 | 16 | 4 (von 23) | 30,4 | 20 |
| 2 | mittel | 280 | 9,0 | 104,8 | 15 | 3,9 | 9 | 10 (von 10) | 28,9 | 20 |
| 2 | schwach | 224 | 7,4 | 104,5 | 16 | 4,9 | 14 | 0 (von 9) | 32,1 | 19 |
| 3 | gut | 504 | 8,2 | 88,9 | 7 | 9,5 | 18 | 11 (von 27) | 22,6 | 19 |
| 3 | mittel | 504 | 6,5 | 89,4 | 7 | 10,1 | 14 | 21 (von 28) | 21,0 | 21 |
| 3 | schwach | 448 | 4,8 | 88,7 | 9 | 8,9 | 13 | 13 (von 23) | 20,1 | 18 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,2 | 0,4 | 0,4 |
| Trainerwechsel: Saisonziel verfehlt | 1,1 | 1,3 | 1,0 |
| Trainerwechsel: Sommer | 0,6 | 1,7 | 1,5 |
| Abfindungen Trainer in der Saison (T€) | 66 | 53 | 20 |
| Wechsel in der Saison: passende Nachfolger Ø | 7,3 | 9,7 | 9,8 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,3 | 0,2 | 0,3 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | 0,1 | -0,0 | -0,1 |
| Vereinswochen, in denen der Vorstand wechseln will | 0,8 | 1,2 | 1,1 |
| davon ohne passenden Nachfolger | 0,0 | 0,0 | 0,2 |
| Freie Cheftrainer am Saisonende (Welt) | 28 | 28 | 28 |
| Trennungen von Unruhestiftern | 0,2 | 0,2 | 0,1 |
| Abfindungen Unruhestifter (T€) | 9 | 2 | 1 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,2 | 0,0 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,0 | 0,1 | 0,0 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,1 | 0,2 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,3 | 0,6 | 0,5 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,1 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,4 | 0,6 | 0,7 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,4 | 0,6 | 0,7 |
| Ehrungen des Mäzens | 0,1 | 0,2 | 0,2 |
| Benefizspiele / Kindertage in der Krise | 4,7 | 7,8 | 8,3 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,3 | 1,5 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 0 | 4 | 7 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 58 % (von 71) · Saisonziel 41 % (von 232) · Sommer 24 % (von 289). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
