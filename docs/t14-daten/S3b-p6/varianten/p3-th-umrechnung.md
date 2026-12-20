# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand p3-th-umrechnung: 8 Welten × 3 Saisons. Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,1 % | 64,1 % | 66,0 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,14 | 0,03 | -0,03 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 1 / 25 / 75 | 5 / 23 / 61 / 11 | 47 / 34 / 19 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 1.9 / 0.4 | 2.0 / 0.2 | 1.5 / 0.3 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.6 (8.1) | 50.6 (8.0) | 50.1 (7.8) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 19.8 / 0.1 | 12.7 / 0.2 | 5.4 / 0.4 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 62.5 (9.1) | 60.0 (9.0) | 55.8 (9.1) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 1,19 % 🟢 | 0,11 % 🟢 | 0,01 % 🟢 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,17 🔴 | 0,21 🔴 | 0,74 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 50,0 % 🔴 | 20,0 % 🔴 | 24,2 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 55,1 % | 51,2 % | 43,6 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 25,0 % 🔴 | 0,00 % 🔴 | 15,4 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 0,00 % | 5,26 % | 4,44 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,33 🟢 | 4,21 🟢 | 2,83 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen | höchstens 20 | 53,1 % 🔴 | 43,6 % 🔴 | 38,9 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 12.5 / 12.9 | 10.2 / 12.0 | 12.9 / 16.0 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,76 | 0,84 | 0,77 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 52,9 🟢 | 51,4 🟢 | 49,2 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 50,0 🟢 | 49,7 🟢 | 49,7 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -13,4 🔴 | -15,5 🔴 | -19,1 🔴 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -0,22 🟢 | -0,09 🟢 | -0,61 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 47 (von 123) | 51 (von 160) | 43 (von 227) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 30,3 | 26,3 | 24,2 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,66 🟢 | 1,78 🟢 | 1,90 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,37 🟢 | 0,29 🟢 | 0,20 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 14,6 % 🟢 | 9,82 % 🟢 | 11,5 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 9,86 🟢 | 9,53 🟢 | 8,30 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 3,29 🟡 | 3,88 🔴 | 4,13 🔴 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 7,33 | 8,02 | 7,93 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,58 🟢 | 0,51 🟢 | 0,49 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 4,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.58 · gespraech 2.71 · motivationscoach 0.00 · pressekonferenz 2.93 · psyClubs 0.48 · teamEvent 0.03 · teamabendP12 2.58 | familienausflug 0.41 · gespraech 2.05 · motivationscoach 0.01 · pressekonferenz 4.71 · psyClubs 0.24 · teamEvent 0.02 · teamabendP12 1.68 | familienausflug 0.32 · gespraech 2.32 · maezenAbend 0.00 · motivationscoach 0.02 · pressekonferenz 5.32 · psyClubs 0.10 · teamEvent 0.02 · teamabendP12 1.40 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,08 | 1,38 | 1,57 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,50 🟢 | 0,50 🟢 | 0,47 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,20 | 0,30 | 0,40 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 8,00 | 16,0 | 17,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 74,7 🟢 | 70,2 🟢 | 67,7 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 93,3 % 🟡 | 91,4 % 🟢 | 90,7 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,42 🟢 | 2,71 🟢 | 2,34 🟢 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 0,32 % 🟢 | 1,41 % 🟢 | 1,90 % 🟢 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,3 🟡 | 74,0 🟡 | 71,6 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 18,5 🟢 | 22,4 🟢 | 22,9 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,14 🟢 | 1,49 🟢 | 1,62 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 10 | 3,21 % 🟢 | 7,18 % 🟢 | 9,37 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 30,3 🟢 | 33,1 🟢 | 34,2 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,28 % 🟢 | 1,96 % 🟢 | 1,94 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 0,34 | -0,18 | -1,10 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel | 80 bis 82 – P-25 F14 | 89,7 % 🔴 | 86,8 % 🔴 | 85,6 % 🟡 | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 43 % · team 240 | 43 % · team 240 | 43 % · team 450 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,08 | 0,92 | 1,66 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,00 | 1,11 | 1,17 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,92 | 1,67 | 1,78 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 58.1 / 77.9 | 57.6 / 77.2 | 57.3 / 74.1 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 76.6 / 87.0 / 92.3 | 76.0 / 85.8 / 91.7 | 73.2 / 82.8 / 88.8 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

31 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Torhüterwechsel | Liga 1 | 12,42 | 6 bis 12 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 90,01 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 90,04 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,11 | 90.2 bis 91 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 3 | 66,02 | 64 bis 66 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 81,77 | 74 bis 80 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 3 | 80,08 | 74 bis 80 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 1 | 2,50 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 2 | 2,88 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 3 | 3,00 | mind. 4 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,66 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,52 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 29,06 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,98 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,62 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,27 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,10 | 3.6 bis 4 | rot |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,33 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,06 | 3.1 bis 3.3 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,61 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,18 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 75,92 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 62,36 | 47 bis 57 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 15,21 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 35,17 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 27,43 | 28 bis 33 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 23,79 | 12 bis 19 | rot |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,15 | 5 bis 6 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,89 | 20 bis 22 | gelb |

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
