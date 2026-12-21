# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 8 Welten × 4 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 63,8 % | 62,6 % | 65,3 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,22 | 0,12 | 0,09 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 1 / 24 / 76 | 6 / 24 / 62 / 8 | 47 / 34 / 19 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.2 / 6.8 | 4.9 / 7.1 | 4.0 / 5.2 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.4 (12.7) | 49.1 (12.7) | 49.5 (11.6) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 41.1 / 0.5 | 27.8 / 0.7 | 19.1 / 1.2 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 67.0 (12.3) | 63.1 (12.1) | 59.6 (12.2) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 6,84 % 🟢 | 2,99 % 🟢 | 2,82 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 37.4 / 27.0 / 18.2 / 6.8 / 2.4 / 0.6 | 23.4 / 15.6 / 9.9 / 3.0 / 1.0 / 0.3 | 19.6 / 13.0 / 8.4 / 2.8 / 0.8 / 0.2 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 67.0 / 49.4 / 72.5 | 63.1 / 49.1 / 67.8 | 59.6 / 49.5 / 65.3 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 14.7 / 8.2 / 5.6 | 5.4 / 8.5 / 2.5 | 2.3 / 6.6 / 2.9 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 12.12 / 11.84 / 11.74 | 9.75 / 9.78 / 9.93 | 8.16 / 8.31 / 8.53 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 48.1 / 58.7 / 64.7 / 70.9 / 81.0 | 49.6 / 56.9 / 62.6 / 68.5 / 78.8 | 45.5 / 54.8 / 60.3 / 66.7 / 72.6 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 1 / 51 / 47 | 3 / 65 / 32 / 0 | 64 / 36 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 3,38 🟡 | 1,63 🟡 | 0,70 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,29 🔴 | 1,29 🟢 | 2,18 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 14,3 % 🔴 | 35,5 % 🔴 | 33,0 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 53,6 % | 45,5 % | 48,7 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 0,00 % 🔴 | 23,8 % 🔴 | 16,3 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 0,00 % | 1,14 % | 1,38 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 6,29 🟢 | 3,83 🟢 | 2,24 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen | höchstens 20 | 47,7 % 🔴 | 40,2 % 🔴 | 46,0 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 12.4 / 12.3 | 11.1 / 10.9 | 12.5 / 15.7 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,74 | 0,83 | 0,76 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 53,3 🟢 | 49,8 🟢 | 47,2 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,8 🟢 | 49,6 🟢 | 49,5 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,58 🟢 | -0,61 🟢 | -0,09 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,17 🟢 | 0,12 🟢 | 0,21 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 50 (von 127) | 56 (von 161) | 56 (von 199) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 40,2 | 32,9 | 29,8 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,38 🟢 | 1,39 🟢 | 1,60 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,56 🟢 | 0,43 🟢 | 0,33 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 13,1 % 🟢 | 11,3 % 🟢 | 11,1 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 8,24 🟢 | 6,22 🟢 | 5,26 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,73 🟢 | 2,17 🟢 | 2,40 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,19 | 5,66 | 5,49 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,82 🟢 | 0,63 🟢 | 0,59 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 6,00 | 4,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.67 · gespraech 2.93 · pressekonferenz 0.43 · psyClubs 0.46 · teamEvent 0.04 · teamabendP12 2.59 | familienausflug 0.53 · gespraech 3.60 · motivationscoach 0.00 · pressekonferenz 1.40 · psyClubs 0.28 · teamEvent 0.01 · teamabendP12 2.02 | familienausflug 0.45 · gespraech 3.82 · motivationscoach 0.01 · pressekonferenz 1.84 · psyClubs 0.12 · teamEvent 0.01 · teamabendP12 1.49 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 0,25 | 1,29 | 1,30 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 0,50 🟢 | 0,54 🟢 | 0,29 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,02 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,31 | 0,97 | 1,12 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 20,0 | 13,0 | 21,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,5 🟢 | 67,8 🟡 | 65,3 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 90,9 % 🟢 | 88,5 % 🟢 | 87,7 % 🟡 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,12 🟢 | 0,03 🔴 | 0,26 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,99 % 🟢 | 5,85 % 🟡 | 7,88 % 🔴 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,1 🟡 | 73,9 🟡 | 71,6 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,4 🟢 | 23,6 🟢 | 24,7 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,27 🟢 | 1,65 🟢 | 1,81 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 4,83 % 🟢 | 9,26 % 🟢 | 12,0 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 31,2 🟢 | 32,2 🟢 | 34,0 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,56 % 🟢 | 2,38 % 🟢 | 2,25 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,39 | -0,43 | -0,33 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 80 bis 82 – P-25 F14, E3.31 | 86,1 % 🔴 | 83,1 % 🟡 | 82,2 % 🟡 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,1 % | 82,9 % | 81,4 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 43 % · team 240 | 42 % · team 235 | 43 % · team 444 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,92 | 1,21 | 1,23 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,02 | 1,20 | 1,04 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,63 | 1,48 | 1,55 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 66.5 / 83.7 | 67.7 / 82.8 | 67.9 / 78.6 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 83.7 / 92.2 / 95.3 | 82.8 / 91.2 / 94.8 | 78.6 / 87.9 / 92.0 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

37 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 3+ Toren Unterschied | Liga 2 | 32,84 | 33 bis 39 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 1 | 63,80 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 62,61 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 1 | 84,55 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 82,44 | 85 bis 88 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 81,88 | 74 bis 80 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 1 | 2,88 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 2 | 3,88 | mind. 4 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,66 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,27 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 29,10 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,95 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,57 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,25 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,08 | 3.6 bis 4 | rot |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,38 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,05 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,35 | 3.1 bis 3.3 | gelb |
| Anteil Überzahltore an allen Toren | Liga 2 | 19,93 | 20 bis 23 | gelb |
| Vorlagen je Tor | Liga 1 | 1,60 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,61 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,66 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 75,38 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 60,67 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 56,54 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 13,25 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 31,50 | 20 bis 30 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 2 | 26,41 | 28 bis 33 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 23,65 | 28 bis 33 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 20,91 | 12 bis 19 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 2 | 17,78 | 18 bis 22 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 16,96 | 18 bis 22 | gelb |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 3 | 43,94 | 44 bis 56 | gelb |
| Spiele mit Penaltyschießen | Liga 2 | 10,33 | 7 bis 10 | gelb |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,44 | 5 bis 6 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,93 | 20 bis 22 | gelb |

## Variante p7-fans-vorstand+ohne-eingriffe gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt nach Nennstärke (%) | 63,8 → 64,2 | 62,6 → 62,8 | 65,3 → 65,8 |
| Siegchance +1 Stärkepunkt nach Tagesstärke (%) | 63,6 → 64,6 | 63,6 → 63,0 | 65,3 → 65,4 |
| Heimsiege (%) | 55,8 → 55,2 | 56,3 → 56,8 | 56,3 → 55,8 |
| Verlängerung (%) | 20,9 → 21,2 | 22,3 → 21,3 | 21,7 → 21,4 |
| Top 4 gegen Bottom 4 (%) | 81,9 → 82,2 | 75,5 → 75,4 | 79,5 → 80,8 |
| Punkte/Spiel Erster minus Letzter | 1,46 → 1,51 | 1,21 → 1,20 | 1,66 → 1,69 |
| Tagesstärke minus Nennstärke (Pkt) | 0,22 → 0,17 | 0,12 → 0,08 | 0,09 → 0,06 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 0.6 (%) | 6,84 → 4,73 | 2,99 → 2,08 | 2,82 → 1,96 |
| Vereine mit Moral-Phase ≥ 75 (≥ 8 Spiele) je Liga und Saison | 3,38 → 2,13 | 1,63 → 0,83 | 0,70 → 0,36 |
| Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø) | 67,0 → 64,5 | 63,1 → 60,8 | 59,6 → 57,0 |
| Mannschaftsschnitt Form (Ø) | 49,4 → 48,8 | 49,1 → 48,6 | 49,5 → 49,0 |
| Mannschaftsschnitt Fitness (Ø) | 72,5 → 72,8 | 67,8 → 68,3 | 65,3 → 65,7 |
| Tore pro Spiel | 5,99 → 5,96 | 5,93 → 5,96 | 5,81 → 5,86 |
| Spiele mit 10+ Toren (%) | 8,93 → 8,93 | 8,98 → 8,89 | 7,74 → 8,00 |
| Spiele mit einem Tor Unterschied (%) | 44,7 → 44,4 | 45,3 → 45,2 | 45,4 → 44,9 |
| Siegchance +3 Stärkepunkte nach Nennstärke (%) | 84,6 → 85,2 | 82,4 → 82,8 | 87,0 → 87,6 |
| Siegchance +3 Stärkepunkte nach Tagesstärke (%) | 84,2 → 85,8 | 84,3 → 83,1 | 87,0 → 87,0 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%) | 0,63 → 0,58 | 0,28 → 0,09 | 0,17 → 0,10 |
| Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%) | 8,23 → 7,14 | 8,49 → 7,05 | 6,56 → 6,19 |
| Team-Spiele mit Fitness ≥ top am Anspruch (%) | 5,60 → 6,63 | 2,52 → 2,99 | 2,88 → 3,27 |
| Form der Aufgestellten: Streuung | 12,7 → 12,6 | 12,7 → 12,7 | 11,6 → 11,6 |
| Moral-Mitte je Verein Ø (Saisonende) | 64,7 → 64,1 | 62,6 → 62,0 | 60,3 → 59,9 |
| Heimkabine Ø Stufe (Saisonende) | 2,46 → 2,46 | 1,29 → 1,33 | 0,36 → 0,39 |
| Frische der Vielspieler vor dem Spiel (%) | 86,1 → 86,5 | 82,9 → 83,4 | 81,4 → 82,1 |
| Gekippte zurück zum 1. Spieltag der nächsten Saison (%) | 0,00 → 22,6 | 23,8 → 6,25 | 16,3 → 11,3 |
| Euphorie-Phasen ≥ 20 Wochen (%) | 47,7 → 31,2 | 40,2 → 31,3 | 46,0 → 27,4 |
| Kippende Vereine je Liga und Saison | 0,29 → 1,29 | 1,29 → 1,88 | 2,18 → 3,25 |
| Längste Niederlagenserie (Ø) | 12,3 → 12,6 | 10,9 → 11,4 | 15,7 → 15,5 |
| Fanstimmung je Vereinswoche (Ø) | 64,1 → 55,8 | 63,0 → 55,1 | 61,1 → 52,6 |
| Fanstimmung: Streuung über Vereinswochen | 11,3 → 11,1 | 11,3 → 10,5 | 10,8 → 10,3 |
| Sponsorenstimmung je Vereinswoche (Ø) | 69,3 → 64,8 | 67,0 → 62,8 | 64,7 → 60,2 |
| Vertrauen des Vorstands je Vereinswoche (Ø) | 55,2 → 54,2 | 46,3 → 45,1 | 42,3 → 40,5 |
| Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%) | 9 / 25 / 18 → 13 / 27 / 18 | 26 / 42 / 11 → 31 / 45 / 10 | 31 / 54 / 6 → 36 / 53 / 4 |
| Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | 0,00 → 0,00 | 0,00 → 0,00 | 0,00 → 0,00 |
| Vereine mit Auftrag des Vorstands in der Saison (%) | 25,3 → 29,8 | 45,8 → 50,0 | 55,8 → 56,3 |
| Trainerwechsel je Liga und Saison (14 Teams) | 0,25 → 0,00 | 1,29 → 0,00 | 1,30 → 0,00 |
| Anlässe je Verein und Monat (alle, mit stillen) | 5,19 → 5,20 | 5,66 → 5,23 | 5,49 → 4,94 |
| Pressekonferenzen je Verein und Saison | 0,43 → 0,00 | 1,40 → 0,00 | 1,84 → 0,00 |
| Verletzungen je Team und Saison | 20,4 → 20,6 | 23,6 → 24,0 | 24,7 → 24,6 |
| Kondition im März | 77,1 → 77,1 | 73,9 → 73,9 | 71,6 → 71,5 |

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
