# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 8 Welten × 4 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,4 % | 64,3 % | 65,2 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,25 | 0,11 | 0,06 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 0 / 26 / 74 | 5 / 22 / 61 / 11 | 48 / 33 / 19 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 2.0 / 0.2 | 1.9 / 0.2 | 1.3 / 0.2 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.8 (7.9) | 50.8 (7.8) | 50.1 (7.5) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 19.8 / 0.1 | 11.9 / 0.2 | 4.9 / 0.4 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 62.1 (9.4) | 59.4 (9.3) | 55.0 (9.1) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 13,9 % 🔴 | 7,05 % 🟢 | 3,92 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 44.1 / 35.2 / 27.5 / 13.9 / 6.9 / 2.7 | 29.0 / 21.3 / 15.7 / 7.0 / 2.9 / 1.0 | 20.6 / 14.5 / 10.0 / 3.9 / 1.3 / 0.4 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 62.1 / 50.8 / 74.6 | 59.4 / 50.8 / 70.3 | 55.0 / 50.1 / 67.8 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 2.1 / 0.7 / 11.5 | 0.8 / 0.5 / 1.1 | 0.1 / 0.2 / 0.1 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 12.13 / 11.94 / 11.78 | 9.79 / 9.85 / 9.86 | 8.13 / 8.28 / 8.60 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 52.6 / 57.0 / 60.4 / 63.8 / 68.3 | 50.6 / 56.3 / 59.4 / 63.0 / 67.4 | 48.5 / 53.3 / 56.6 / 60.0 / 66.1 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 7 / 86 / 7 | 7 / 89 / 5 / 0 | 97 / 3 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 0,67 🔴 | 0,13 🔴 | 0,00 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,08 🔴 | 0,25 🔴 | 0,74 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 0,00 % 🟢 | 33,3 % 🔴 | 24,2 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 48,2 % | 50,0 % | 43,8 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 50,0 % 🔴 | 0,00 % 🔴 | 13,3 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 14,3 % | 9,09 % | 3,95 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 7,00 🟢 | 4,46 🟢 | 2,40 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen | höchstens 20 | 46,4 % 🔴 | 58,9 % 🔴 | 41,1 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.2 / 12.1 | 9.3 / 12.0 | 11.5 / 13.8 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,78 | 0,79 | 0,81 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 48,8 🟢 | 46,5 🟢 | 43,3 🟡 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,9 🟢 | 49,6 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -13,0 🔴 | -15,3 🔴 | -18,7 🔴 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -0,28 🟢 | -0,01 🟢 | -0,32 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 41 (von 132) | 49 (von 145) | 42 (von 250) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 29,8 | 27,8 | 25,9 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,47 🟢 | 1,58 🟢 | 1,79 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,42 🟢 | 0,41 🟢 | 0,26 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 11,0 % 🟢 | 11,0 % 🟢 | 10,4 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 10,1 🟢 | 9,09 🟢 | 8,45 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 3,46 🟡 | 4,28 🔴 | 4,98 🔴 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 7,75 | 8,58 | 8,89 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,79 🟢 | 0,71 🟢 | 0,56 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 6,00 | 4,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.71 · gespraech 3.25 · motivationscoach 0.01 · pressekonferenz 3.12 · psyClubs 0.49 · teamEvent 0.03 · teamabendP12 2.42 | familienausflug 0.52 · gespraech 2.57 · motivationscoach 0.01 · pressekonferenz 5.34 · psyClubs 0.25 · teamEvent 0.03 · teamabendP12 1.74 | familienausflug 0.39 · gespraech 2.38 · maezenAbend 0.01 · motivationscoach 0.03 · pressekonferenz 7.35 · psyClubs 0.12 · teamEvent 0.01 · teamabendP12 1.31 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,38 | 1,88 | 2,29 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,08 🟢 | 0,75 🟢 | 0,27 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,14 | 0,42 | 0,50 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 6,00 | 22,0 | 18,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 74,6 🟢 | 70,2 🟢 | 67,7 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 93,3 % 🟡 | 91,4 % 🟢 | 90,7 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,53 🟢 | 2,53 🟢 | 2,52 🟢 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 0,27 % 🟢 | 1,40 % 🟢 | 1,82 % 🟢 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,3 🟡 | 74,1 🟡 | 71,7 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 18,4 🟢 | 22,1 🟢 | 22,8 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,12 🟢 | 1,49 🟢 | 1,65 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 3,24 % 🟢 | 7,17 % 🟢 | 9,74 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 29,8 🟢 | 32,2 🟢 | 33,8 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,49 % 🟢 | 1,94 % 🟢 | 1,83 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 0,73 | -0,59 | -0,85 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 80 bis 82 – P-25 F14, E3.31 | 89,8 % 🔴 | 87,3 % 🔴 | 86,8 % 🔴 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 89,8 % | 86,9 % | 85,9 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 42 % · team 236 | 42 % · team 234 | 43 % · team 453 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,00 | 0,75 | 1,05 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,04 | 1,07 | 1,18 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,84 | 1,71 | 1,76 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 61.8 / 83.4 | 61.7 / 82.6 | 60.7 / 78.2 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 83.4 / 92.0 / 95.2 | 82.6 / 91.1 / 94.7 | 78.2 / 87.6 / 91.8 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

34 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 10+ Toren | Liga 1 | 10,04 | höchstens 10 | gelb |
| Spiele mit 10+ Toren | Liga 2 | 10,39 | höchstens 10 | gelb |
| Torhüterwechsel | Liga 1 | 12,04 | 6 bis 12 | gelb |
| Torhüterwechsel | Liga 2 | 12,14 | 6 bis 12 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 90,01 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 89,97 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,11 | 90.2 bis 91 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 81,74 | 74 bis 80 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 1 | 3,13 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 2 | 3,75 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 3 | 3,88 | mind. 4 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,61 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,41 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,97 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,98 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,67 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,26 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,06 | 3.6 bis 4 | rot |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,38 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,03 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,34 | 3.1 bis 3.3 | gelb |
| Anteil Überzahltore an allen Toren | Liga 2 | 19,96 | 20 bis 23 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,61 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,16 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 79,63 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 63,62 | 47 bis 57 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 16,59 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 35,47 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 26,49 | 28 bis 33 | gelb |
| Torjäger, Tore (52 Spiele) | Liga 1 | 37,97 | 27 bis 37 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 25,13 | 12 bis 19 | rot |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,76 | 20 bis 22 | gelb |

## Variante p6-final gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt nach Nennstärke (%) | 64,4 → 63,5 | 64,3 → 64,0 | 65,2 → 64,8 |
| Siegchance +1 Stärkepunkt nach Tagesstärke (%) | 63,5 → 63,1 | 63,5 → 64,1 | 64,0 → 64,7 |
| Heimsiege (%) | 56,5 → 55,2 | 56,6 → 55,4 | 55,7 → 55,8 |
| Verlängerung (%) | 20,6 → 21,8 | 20,7 → 20,5 | 21,4 → 21,9 |
| Top 4 gegen Bottom 4 (%) | 81,7 → 80,2 | 74,5 → 77,5 | 78,5 → 79,0 |
| Punkte/Spiel Erster minus Letzter | 1,45 → 1,39 | 1,22 → 1,30 | 1,61 → 1,62 |
| Tagesstärke minus Nennstärke (Pkt) | 0,25 → 0,23 | 0,11 → 0,14 | 0,06 → 0,10 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 0.6 (%) | 13,9 → 6,96 | 7,05 → 4,62 | 3,92 → 3,39 |
| Vereine mit Moral-Phase ≥ 75 (≥ 8 Spiele) je Liga und Saison | 0,67 → 4,38 | 0,13 → 1,54 | 0,00 → 0,90 |
| Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø) | 62,1 → 67,0 | 59,4 → 63,4 | 55,0 → 59,5 |
| Mannschaftsschnitt Form (Ø) | 50,8 → 50,0 | 50,8 → 49,7 | 50,1 → 49,6 |
| Mannschaftsschnitt Fitness (Ø) | 74,6 → 72,4 | 70,3 → 67,9 | 67,8 → 65,3 |
| Tore pro Spiel | 6,13 → 6,04 | 6,13 → 6,03 | 5,95 → 5,73 |
| Spiele mit 10+ Toren (%) | 10,0 → 9,37 | 10,4 → 9,49 | 9,03 → 7,22 |
| Spiele mit einem Tor Unterschied (%) | 43,8 → 46,2 | 44,6 → 44,6 | 44,3 → 46,0 |
| Siegchance +3 Stärkepunkte nach Nennstärke (%) | 85,5 → 84,0 | 85,4 → 84,9 | 86,8 → 86,3 |
| Siegchance +3 Stärkepunkte nach Tagesstärke (%) | 84,0 → 83,4 | 84,1 → 85,1 | 84,9 → 86,0 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%) | 2,69 → 0,54 | 0,96 → 0,39 | 0,41 → 0,34 |
| Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%) | 0,73 → 9,00 | 0,55 → 10,6 | 0,19 → 7,22 |
| Team-Spiele mit Fitness ≥ top am Anspruch (%) | 11,5 → 5,47 | 1,08 → 2,50 | 0,07 → 2,88 |
| Form der Aufgestellten: Streuung | 7,88 → 12,5 | 7,84 → 12,9 | 7,53 → 11,7 |
| Moral-Mitte je Verein Ø (Saisonende) | 60,4 → 64,4 | 59,4 → 62,2 | 56,6 → 60,4 |
| Heimkabine Ø Stufe (Saisonende) | 2,00 → 2,46 | 0,98 → 1,37 | 0,03 → 0,39 |
| Frische der Vielspieler vor dem Spiel (%) | 89,8 → 86,0 | 86,9 → 82,8 | 85,9 → 81,6 |
| Gekippte zurück zum 1. Spieltag der nächsten Saison (%) | 50,0 → 5,88 | 0,00 → 5,56 | 13,3 → 14,6 |
| Euphorie-Phasen ≥ 20 Wochen (%) | 46,4 → 49,1 | 58,9 → 58,2 | 41,1 → 40,0 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,71 | 0,25 → 1,00 | 0,74 → 1,93 |
| Längste Niederlagenserie (Ø) | 12,1 → 11,8 | 12,0 → 10,8 | 13,8 → 13,4 |
| Fanstimmung je Vereinswoche (Ø) | 70,2 → 71,5 | 69,6 → 71,1 | 66,8 → 67,5 |
| Fanstimmung: Streuung über Vereinswochen | 10,3 → 11,7 | 10,4 → 11,9 | 9,96 → 11,5 |
| Sponsorenstimmung je Vereinswoche (Ø) | 73,4 → 74,0 | 71,5 → 71,9 | 68,4 → 68,5 |
| Vertrauen des Vorstands je Vereinswoche (Ø) | 46,5 → 47,1 | 39,0 → 39,3 | 34,1 → 33,3 |
| Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%) | 30 / 46 / 20 → 32 / 44 / 21 | 39 / 60 / 12 → 41 / 58 / 14 | 46 / 67 / 6 → 49 / 68 / 6 |
| Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | 1,08 → 1,29 | 2,17 → 2,88 | 3,01 → 3,12 |
| Vereine mit Auftrag des Vorstands in der Saison (%) | 36,6 → 37,2 | 53,0 → 54,5 | 60,7 → 63,8 |
| Trainerwechsel je Liga und Saison (14 Teams) | 1,38 → 1,67 | 1,88 → 2,54 | 2,29 → 3,12 |
| Anlässe je Verein und Monat (alle, mit stillen) | 7,75 → 5,58 | 8,58 → 5,89 | 8,89 → 5,81 |
| Pressekonferenzen je Verein und Saison | 3,12 → 1,32 | 5,34 → 2,21 | 7,35 → 2,84 |
| Verletzungen je Team und Saison | 18,4 → 20,5 | 22,1 → 23,8 | 22,8 → 24,4 |
| Kondition im März | 77,3 → 77,2 | 74,1 → 74,0 | 71,7 → 71,6 |

## Variante p7-fans-vorstand gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt nach Nennstärke (%) | 64,4 → 64,5 | 64,3 → 63,9 | 65,2 → 65,0 |
| Siegchance +1 Stärkepunkt nach Tagesstärke (%) | 63,5 → 64,3 | 63,5 → 64,0 | 64,0 → 65,1 |
| Heimsiege (%) | 56,5 → 56,0 | 56,6 → 56,5 | 55,7 → 55,5 |
| Verlängerung (%) | 20,6 → 21,1 | 20,7 → 21,0 | 21,4 → 21,6 |
| Top 4 gegen Bottom 4 (%) | 81,7 → 82,4 | 74,5 → 77,3 | 78,5 → 79,6 |
| Punkte/Spiel Erster minus Letzter | 1,45 → 1,45 | 1,22 → 1,28 | 1,61 → 1,70 |
| Tagesstärke minus Nennstärke (Pkt) | 0,25 → 0,22 | 0,11 → 0,14 | 0,06 → 0,10 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 0.6 (%) | 13,9 → 6,38 | 7,05 → 4,61 | 3,92 → 3,28 |
| Vereine mit Moral-Phase ≥ 75 (≥ 8 Spiele) je Liga und Saison | 0,67 → 3,29 | 0,13 → 1,88 | 0,00 → 0,81 |
| Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø) | 62,1 → 66,6 | 59,4 → 63,1 | 55,0 → 59,2 |
| Mannschaftsschnitt Form (Ø) | 50,8 → 49,8 | 50,8 → 49,8 | 50,1 → 49,8 |
| Mannschaftsschnitt Fitness (Ø) | 74,6 → 72,4 | 70,3 → 67,8 | 67,8 → 65,3 |
| Tore pro Spiel | 6,13 → 6,02 | 6,13 → 6,01 | 5,95 → 5,77 |
| Spiele mit 10+ Toren (%) | 10,0 → 9,32 | 10,4 → 9,41 | 9,03 → 7,49 |
| Spiele mit einem Tor Unterschied (%) | 43,8 → 44,8 | 44,6 → 44,4 | 44,3 → 45,2 |
| Siegchance +3 Stärkepunkte nach Nennstärke (%) | 85,5 → 85,7 | 85,4 → 84,7 | 86,8 → 86,5 |
| Siegchance +3 Stärkepunkte nach Tagesstärke (%) | 84,0 → 85,4 | 84,1 → 84,8 | 84,9 → 86,7 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%) | 2,69 → 0,57 | 0,96 → 0,49 | 0,41 → 0,13 |
| Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%) | 0,73 → 9,99 | 0,55 → 10,3 | 0,19 → 7,84 |
| Team-Spiele mit Fitness ≥ top am Anspruch (%) | 11,5 → 5,69 | 1,08 → 2,51 | 0,07 → 2,91 |
| Form der Aufgestellten: Streuung | 7,88 → 12,6 | 7,84 → 12,7 | 7,53 → 11,7 |
| Moral-Mitte je Verein Ø (Saisonende) | 60,4 → 64,6 | 59,4 → 62,6 | 56,6 → 60,3 |
| Heimkabine Ø Stufe (Saisonende) | 2,00 → 2,45 | 0,98 → 1,34 | 0,03 → 0,36 |
| Frische der Vielspieler vor dem Spiel (%) | 89,8 → 86,1 | 86,9 → 82,8 | 85,9 → 81,3 |
| Gekippte zurück zum 1. Spieltag der nächsten Saison (%) | 50,0 → 10,5 | 0,00 → 11,8 | 13,3 → 14,3 |
| Euphorie-Phasen ≥ 20 Wochen (%) | 46,4 → 40,7 | 58,9 → 35,9 | 41,1 → 27,5 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,96 | 0,25 → 1,83 | 0,74 → 2,89 |
| Längste Niederlagenserie (Ø) | 12,1 → 12,4 | 12,0 → 10,6 | 13,8 → 15,8 |
| Fanstimmung je Vereinswoche (Ø) | 70,2 → 64,1 | 69,6 → 62,9 | 66,8 → 61,1 |
| Fanstimmung: Streuung über Vereinswochen | 10,3 → 11,5 | 10,4 → 11,5 | 9,96 → 11,2 |
| Sponsorenstimmung je Vereinswoche (Ø) | 73,4 → 69,1 | 71,5 → 66,8 | 68,4 → 64,6 |
| Vertrauen des Vorstands je Vereinswoche (Ø) | 46,5 → 46,2 | 39,0 → 39,0 | 34,1 → 37,0 |
| Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%) | 30 / 46 / 20 → 23 / 39 / 7 | 39 / 60 / 12 → 37 / 57 / 3 | 46 / 67 / 6 → 39 / 61 / 2 |
| Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | 1,08 → 0,00 | 2,17 → 0,00 | 3,01 → 0,00 |
| Vereine mit Auftrag des Vorstands in der Saison (%) | 36,6 → 39,3 | 53,0 → 60,1 | 60,7 → 64,7 |
| Trainerwechsel je Liga und Saison (14 Teams) | 1,38 → 1,46 | 1,88 → 2,50 | 2,29 → 2,67 |
| Anlässe je Verein und Monat (alle, mit stillen) | 7,75 → 5,44 | 8,58 → 5,86 | 8,89 → 5,72 |
| Pressekonferenzen je Verein und Saison | 3,12 → 1,08 | 5,34 → 1,86 | 7,35 → 2,23 |
| Verletzungen je Team und Saison | 18,4 → 20,7 | 22,1 → 23,8 | 22,8 → 24,4 |
| Kondition im März | 77,3 → 77,1 | 74,1 → 73,9 | 71,7 → 71,5 |

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
