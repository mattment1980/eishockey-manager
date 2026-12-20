# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 8 Welten × 3 Saisons. Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,6 % | 64,5 % | 65,5 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,26 | 0,12 | 0,06 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 1 / 26 / 73 | 6 / 23 / 60 / 11 | 48 / 33 / 19 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 2.1 / 0.3 | 1.8 / 0.2 | 1.4 / 0.2 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.8 (8.1) | 50.7 (7.9) | 50.2 (7.7) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 20.2 / 0.1 | 12.4 / 0.2 | 5.8 / 0.3 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 62.5 (9.2) | 60.0 (9.0) | 56.1 (9.0) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 14,8 % 🔴 | 7,04 % 🟢 | 4,01 % 🟢 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,08 🔴 | 0,21 🔴 | 0,52 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 50,0 % 🔴 | 40,0 % 🔴 | 26,1 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 47,9 % | 50,6 % | 45,2 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 0,00 % 🔴 | 0,00 % 🔴 | 0,00 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 6,67 % | 10,5 % | 3,13 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,79 🟢 | 4,17 🟢 | 2,85 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen | höchstens 20 | 43,9 % 🔴 | 50,0 % 🔴 | 42,5 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 13.2 / 12.7 | 10.0 / 12.1 | 12.0 / 14.4 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,78 | 0,79 | 0,79 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 52,9 🟢 | 51,4 🟢 | 49,3 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 50,0 🟢 | 49,6 🟢 | 49,7 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -13,4 🔴 | -15,8 🔴 | -18,9 🔴 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -0,22 🟢 | -0,20 🟢 | -0,54 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 45 (von 118) | 49 (von 150) | 38 (von 268) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 29,5 | 25,6 | 24,8 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,62 🟢 | 1,75 🟢 | 1,76 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,35 🟢 | 0,32 🟢 | 0,21 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 12,2 % 🟢 | 10,1 % 🟢 | 10,4 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 9,88 🟢 | 8,46 🟢 | 8,38 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 3,17 🟡 | 3,61 🔴 | 4,05 🔴 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 7,19 | 7,72 | 7,84 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,57 🟢 | 0,51 🟢 | 0,47 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 4,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.60 · gespraech 2.84 · motivationscoach 0.00 · pressekonferenz 2.52 · psyClubs 0.49 · teamEvent 0.03 · teamabendP12 2.59 | familienausflug 0.36 · gespraech 1.96 · motivationscoach 0.00 · pressekonferenz 3.87 · psyClubs 0.22 · teamEvent 0.03 · teamabendP12 1.68 | familienausflug 0.30 · gespraech 2.00 · motivationscoach 0.03 · pressekonferenz 5.17 · psyClubs 0.11 · teamEvent 0.01 · teamabendP12 1.32 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,13 | 1,25 | 1,66 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,17 🟢 | 0,63 🟢 | 0,29 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,10 | 0,32 | 0,30 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 5,00 | 22,0 | 14,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 74,7 🟢 | 70,2 🟢 | 67,7 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 93,3 % 🟡 | 91,4 % 🟢 | 90,7 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,56 🟢 | 2,58 🟢 | 2,50 🟢 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 0,27 % 🟢 | 1,47 % 🟢 | 1,86 % 🟢 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,4 🟡 | 74,1 🟡 | 71,6 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 18,6 🟢 | 22,0 🟢 | 22,8 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,14 🟢 | 1,50 🟢 | 1,64 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 10 | 3,50 % 🟢 | 7,25 % 🟢 | 9,41 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 30,2 🟢 | 32,3 🟢 | 34,2 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,25 % 🟢 | 2,14 % 🟢 | 2,11 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 0,20 | 0,08 | -0,76 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel | 80 bis 82 – P-25 F14 | 89,6 % 🔴 | 86,8 % 🔴 | 85,9 % 🟡 | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 43 % · team 240 | 42 % · team 236 | 43 % · team 446 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,92 | 0,88 | 1,48 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,06 | 1,00 | 1,13 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,91 | 1,75 | 1,75 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 57.8 / 77.9 | 57.5 / 77.3 | 57.3 / 74.0 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 76.6 / 87.0 / 92.4 | 76.1 / 85.8 / 91.7 | 73.1 / 82.8 / 88.7 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

33 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 10+ Toren | Liga 1 | 10,28 | höchstens 10 | gelb |
| Spiele mit 10+ Toren | Liga 2 | 10,02 | höchstens 10 | gelb |
| Torhüterwechsel | Liga 1 | 12,67 | 6 bis 12 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 89,95 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 89,98 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,07 | 90.2 bis 91 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 83,53 | 74 bis 80 | gelb |
| Top 4 gegen Bottom 4: Anteil Verlängerung | Liga 1 | 14,97 | 15 bis 25 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 1 | 2,50 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 2 | 3,00 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 3 | 2,88 | mind. 4 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,61 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,29 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 29,06 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,97 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,68 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,28 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,07 | 3.6 bis 4 | rot |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,37 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,04 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,33 | 3.1 bis 3.3 | gelb |
| Anteil Überzahltore an allen Toren | Liga 2 | 19,98 | 20 bis 23 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,61 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,19 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 79,79 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 63,75 | 47 bis 57 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 17,25 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 36,33 | 20 bis 30 | rot |
| Torjäger, Tore (52 Spiele) | Liga 1 | 38,17 | 27 bis 37 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 25,42 | 12 bis 19 | rot |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,70 | 20 bis 22 | gelb |

## Variante p3-formnote gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 65,1 | 64,5 → 64,5 | 65,5 → 65,8 |
| Heimsiege (%) | 56,3 → 55,9 | 56,4 → 56,2 | 55,6 → 56,1 |
| Verlängerung (%) | 20,4 → 20,6 | 21,0 → 21,4 | 21,4 → 21,6 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 83,7 | 75,5 → 77,3 | 79,1 → 78,9 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,59 | 1,24 → 1,23 | 1,61 → 1,60 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,16 | 0,12 → 0,03 | 0,06 → -0,01 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,17 | 0,21 → 0,46 | 0,52 → 0,54 |
| Längste Niederlagenserie (Ø) | 12,7 → 12,3 | 12,1 → 11,7 | 14,4 → 13,2 |
| Verletzungen je Team und Saison | 18,6 → 18,5 | 22,0 → 21,9 | 22,8 → 22,7 |
| Kondition im März | 77,4 → 77,4 | 74,1 → 74,0 | 71,6 → 71,7 |

## Variante p3-torhueter gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 64,4 | 64,5 → 64,1 | 65,5 → 65,7 |
| Heimsiege (%) | 56,3 → 56,2 | 56,4 → 56,7 | 55,6 → 55,6 |
| Verlängerung (%) | 20,4 → 21,7 | 21,0 → 21,3 | 21,4 → 21,8 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 83,1 | 75,5 → 75,1 | 79,1 → 80,3 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,49 | 1,24 → 1,23 | 1,61 → 1,62 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,17 | 0,12 → 0,06 | 0,06 → 0,01 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,21 | 0,21 → 0,21 | 0,52 → 0,47 |
| Längste Niederlagenserie (Ø) | 12,7 → 12,4 | 12,1 → 11,5 | 14,4 → 15,4 |
| Verletzungen je Team und Saison | 18,6 → 18,4 | 22,0 → 21,8 | 22,8 → 22,8 |
| Kondition im März | 77,4 → 77,4 | 74,1 → 74,0 | 71,6 → 71,7 |

## Variante p3-th-umrechnung gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 64,1 | 64,5 → 64,1 | 65,5 → 66,0 |
| Heimsiege (%) | 56,3 → 55,3 | 56,4 → 57,0 | 55,6 → 55,8 |
| Verlängerung (%) | 20,4 → 20,5 | 21,0 → 21,4 | 21,4 → 21,0 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 81,8 | 75,5 → 77,1 | 79,1 → 80,1 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,47 | 1,24 → 1,24 | 1,61 → 1,66 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,14 | 0,12 → 0,03 | 0,06 → -0,03 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,17 | 0,21 → 0,21 | 0,52 → 0,74 |
| Längste Niederlagenserie (Ø) | 12,7 → 12,9 | 12,1 → 12,0 | 14,4 → 16,0 |
| Verletzungen je Team und Saison | 18,6 → 18,5 | 22,0 → 22,4 | 22,8 → 22,9 |
| Kondition im März | 77,4 → 77,3 | 74,1 → 74,0 | 71,6 → 71,6 |

## Variante p3-fitness-unten gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 64,7 | 64,5 → 64,0 | 65,5 → 65,0 |
| Heimsiege (%) | 56,3 → 56,6 | 56,4 → 56,5 | 55,6 → 55,7 |
| Verlängerung (%) | 20,4 → 19,9 | 21,0 → 22,1 | 21,4 → 21,7 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 82,9 | 75,5 → 76,2 | 79,1 → 79,9 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,54 | 1,24 → 1,31 | 1,61 → 1,64 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,24 | 0,12 → 0,10 | 0,06 → 0,03 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,25 | 0,21 → 0,25 | 0,52 → 0,54 |
| Längste Niederlagenserie (Ø) | 12,7 → 14,0 | 12,1 → 10,7 | 14,4 → 13,9 |
| Verletzungen je Team und Saison | 18,6 → 18,5 | 22,0 → 21,8 | 22,8 → 23,2 |
| Kondition im März | 77,4 → 77,4 | 74,1 → 74,1 | 71,6 → 71,7 |

## Variante p4-rollen gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 64,1 | 64,5 → 64,0 | 65,5 → 65,7 |
| Heimsiege (%) | 56,3 → 55,3 | 56,4 → 56,3 | 55,6 → 55,7 |
| Verlängerung (%) | 20,4 → 21,1 | 21,0 → 21,7 | 21,4 → 21,2 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 82,5 | 75,5 → 77,7 | 79,1 → 79,4 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,48 | 1,24 → 1,23 | 1,61 → 1,74 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,26 | 0,12 → 0,11 | 0,06 → 0,06 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,13 | 0,21 → 0,21 | 0,52 → 0,54 |
| Längste Niederlagenserie (Ø) | 12,7 → 13,0 | 12,1 → 10,7 | 14,4 → 14,4 |
| Verletzungen je Team und Saison | 18,6 → 18,5 | 22,0 → 21,9 | 22,8 → 23,1 |
| Kondition im März | 77,4 → 77,4 | 74,1 → 74,0 | 71,6 → 71,6 |

## Variante p4-kabine gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 64,1 | 64,5 → 64,4 | 65,5 → 65,8 |
| Heimsiege (%) | 56,3 → 57,0 | 56,4 → 55,9 | 55,6 → 56,4 |
| Verlängerung (%) | 20,4 → 21,0 | 21,0 → 21,3 | 21,4 → 20,5 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 81,6 | 75,5 → 77,6 | 79,1 → 80,9 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,44 | 1,24 → 1,27 | 1,61 → 1,70 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,25 | 0,12 → 0,13 | 0,06 → 0,05 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,50 | 0,21 → 0,67 | 0,52 → 1,50 |
| Längste Niederlagenserie (Ø) | 12,7 → 11,6 | 12,1 → 12,1 | 14,4 → 16,5 |
| Verletzungen je Team und Saison | 18,6 → 18,3 | 22,0 → 21,7 | 22,8 → 22,8 |
| Kondition im März | 77,4 → 77,3 | 74,1 → 74,1 | 71,6 → 71,6 |

## Variante p4-ki-lager gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 63,9 | 64,5 → 63,4 | 65,5 → 65,0 |
| Heimsiege (%) | 56,3 → 55,9 | 56,4 → 56,4 | 55,6 → 56,1 |
| Verlängerung (%) | 20,4 → 21,5 | 21,0 → 22,0 | 21,4 → 21,2 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 83,5 | 75,5 → 75,0 | 79,1 → 78,2 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,43 | 1,24 → 1,17 | 1,61 → 1,64 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,25 | 0,12 → 0,14 | 0,06 → 0,07 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,08 | 0,21 → 0,21 | 0,52 → 0,52 |
| Längste Niederlagenserie (Ø) | 12,7 → 11,5 | 12,1 → 10,9 | 14,4 → 14,5 |
| Verletzungen je Team und Saison | 18,6 → 18,7 | 22,0 → 22,3 | 22,8 → 22,9 |
| Kondition im März | 77,4 → 77,4 | 74,1 → 74,0 | 71,6 → 71,7 |

## Variante p4-anlaesse gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 65,5 | 64,5 → 63,3 | 65,5 → 65,0 |
| Heimsiege (%) | 56,3 → 55,8 | 56,4 → 56,3 | 55,6 → 55,7 |
| Verlängerung (%) | 20,4 → 21,1 | 21,0 → 22,0 | 21,4 → 21,1 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 84,8 | 75,5 → 74,7 | 79,1 → 79,4 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,55 | 1,24 → 1,18 | 1,61 → 1,64 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,26 | 0,12 → 0,13 | 0,06 → 0,06 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,21 | 0,21 → 0,29 | 0,52 → 0,56 |
| Längste Niederlagenserie (Ø) | 12,7 → 13,4 | 12,1 → 10,6 | 14,4 → 16,8 |
| Verletzungen je Team und Saison | 18,6 → 18,2 | 22,0 → 21,9 | 22,8 → 22,7 |
| Kondition im März | 77,4 → 77,4 | 74,1 → 74,0 | 71,6 → 71,7 |

## Variante p5-belastung gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 63,6 | 64,5 → 64,1 | 65,5 → 65,9 |
| Heimsiege (%) | 56,3 → 56,4 | 56,4 → 56,3 | 55,6 → 56,6 |
| Verlängerung (%) | 20,4 → 20,7 | 21,0 → 21,8 | 21,4 → 21,3 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 81,6 | 75,5 → 77,7 | 79,1 → 80,6 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,50 | 1,24 → 1,23 | 1,61 → 1,60 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,22 | 0,12 → 0,08 | 0,06 → 0,03 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,29 | 0,21 → 0,21 | 0,52 → 0,49 |
| Längste Niederlagenserie (Ø) | 12,7 → 12,9 | 12,1 → 11,1 | 14,4 → 14,8 |
| Verletzungen je Team und Saison | 18,6 → 20,4 | 22,0 → 23,5 | 22,8 → 24,6 |
| Kondition im März | 77,4 → 77,3 | 74,1 → 74,0 | 71,6 → 71,5 |

## Variante p3p5-alle gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,6 → 64,5 | 64,5 → 64,1 | 65,5 → 65,7 |
| Heimsiege (%) | 56,3 → 56,0 | 56,4 → 56,0 | 55,6 → 55,9 |
| Verlängerung (%) | 20,4 → 20,1 | 21,0 → 20,5 | 21,4 → 21,3 |
| Top 4 gegen Bottom 4 (%) | 83,5 → 82,4 | 75,5 → 75,6 | 79,1 → 79,3 |
| Punkte/Spiel Erster minus Letzter | 1,53 → 1,42 | 1,24 → 1,29 | 1,61 → 1,63 |
| Tagesstärke minus Nennstärke (Pkt) | 0,26 → 0,03 | 0,12 → -0,09 | 0,06 → -0,14 |
| Kippende Vereine je Liga und Saison | 0,08 → 0,54 | 0,21 → 0,71 | 0,52 → 1,19 |
| Längste Niederlagenserie (Ø) | 12,7 → 11,8 | 12,1 → 11,3 | 14,4 → 13,7 |
| Verletzungen je Team und Saison | 18,6 → 19,9 | 22,0 → 23,5 | 22,8 → 24,6 |
| Kondition im März | 77,4 → 77,3 | 74,1 → 74,0 | 71,6 → 71,5 |

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
