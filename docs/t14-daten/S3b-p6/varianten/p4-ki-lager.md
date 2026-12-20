# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand p4-ki-lager: 8 Welten × 3 Saisons. Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 63,9 % | 63,4 % | 65,0 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,25 | 0,14 | 0,07 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 1 / 26 / 74 | 4 / 23 / 62 / 11 | 49 / 33 / 18 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 2.0 / 0.3 | 1.7 / 0.2 | 1.5 / 0.3 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.7 (8.1) | 50.5 (7.8) | 50.1 (7.8) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 20.4 / 0.1 | 12.9 / 0.2 | 5.8 / 0.4 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 62.7 (9.1) | 60.3 (8.9) | 56.4 (8.9) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 14,0 % 🔴 | 7,21 % 🟢 | 4,15 % 🟢 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,08 🔴 | 0,21 🔴 | 0,52 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 50,0 % 🔴 | 20,0 % 🔴 | 13,0 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 51,2 % | 48,8 % | 45,0 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 0,00 % 🔴 | 0,00 % 🔴 | 0,00 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 20,0 % | 12,5 % | 5,80 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,21 🟢 | 4,17 🟢 | 2,69 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen | höchstens 20 | 51,2 % 🔴 | 44,0 % 🔴 | 44,2 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 13.4 / 11.5 | 10.5 / 10.9 | 13.3 / 14.5 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,80 | 0,83 | 0,75 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 54,0 🟢 | 52,8 🟢 | 50,7 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 50,0 🟢 | 49,7 🟢 | 49,7 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -11,8 🔴 | -13,7 🔴 | -17,2 🔴 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -0,25 🟢 | -0,12 🟢 | -0,60 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 41 (von 111) | 45 (von 157) | 38 (von 259) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 30,5 | 25,2 | 24,3 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,70 🟢 | 1,68 🟢 | 1,92 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,36 🟢 | 0,29 🟢 | 0,20 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 12,8 % 🟢 | 10,7 % 🟢 | 9,46 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 9,98 🟢 | 8,43 🟢 | 8,39 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 3,30 🟡 | 3,67 🔴 | 3,97 🔴 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 7,37 | 7,74 | 7,79 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,59 🟢 | 0,48 🟢 | 0,47 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 4,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.51 · gespraech 2.09 · pressekonferenz 2.95 · psyClubs 0.50 · teamEvent 0.03 · teamabendP12 2.55 | familienausflug 0.33 · gespraech 1.75 · pressekonferenz 4.09 · psyClubs 0.21 · teamEvent 0.03 · teamabendP12 1.49 | familienausflug 0.30 · gespraech 2.07 · motivationscoach 0.01 · pressekonferenz 4.92 · psyClubs 0.11 · teamEvent 0.01 · teamabendP12 1.26 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 0,83 | 1,29 | 1,66 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 0,83 🟢 | 0,46 🟢 | 0,27 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,11 | 0,30 | 0,37 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 10,0 | 11,0 | 13,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 74,7 🟢 | 70,2 🟢 | 67,7 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 93,3 % 🟡 | 91,4 % 🟢 | 90,7 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,49 🟢 | 2,55 🟢 | 2,56 🟢 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 0,30 % 🟢 | 1,48 % 🟢 | 1,83 % 🟢 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,4 🟡 | 74,0 🟡 | 71,7 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 18,7 🟢 | 22,3 🟢 | 22,9 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,13 🟢 | 1,51 🟢 | 1,65 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 10 | 3,38 % 🟢 | 7,12 % 🟢 | 9,21 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 30,8 🟢 | 32,7 🟢 | 33,5 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,33 % 🟢 | 2,18 % 🟢 | 2,13 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,07 | 0,38 | -0,60 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel | 80 bis 82 – P-25 F14 | 89,6 % 🔴 | 86,8 % 🔴 | 86,0 % 🟡 | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 43 % · team 240 | 43 % · team 238 | 42 % · team 438 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,08 | 0,92 | 1,55 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,07 | 0,96 | 1,18 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,79 | 1,64 | 1,69 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 62.7 / 78.1 | 64.0 / 77.4 | 64.0 / 74.1 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 76.8 / 87.1 / 92.4 | 76.2 / 85.8 / 91.7 | 73.2 / 82.8 / 88.8 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

35 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 3+ Toren Unterschied | Liga 2 | 32,99 | 33 bis 39 | gelb |
| Torhüterwechsel | Liga 1 | 12,37 | 6 bis 12 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 89,91 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 90,16 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,16 | 90.2 bis 91 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 1 | 63,95 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 63,42 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 1 | 84,80 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 83,90 | 85 bis 88 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 83,46 | 74 bis 80 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 1 | 2,00 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 2 | 3,00 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 3 | 2,88 | mind. 4 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,64 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,29 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,99 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 2 | 9,00 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,59 | 9 bis 10.5 | gelb |
| Schussquote | Liga 1 | 10,52 | 9.5 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,26 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,09 | 3.6 bis 4 | rot |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,36 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,06 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,32 | 3.1 bis 3.3 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,60 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,09 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 79,58 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 64,55 | 47 bis 57 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 17,00 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 35,17 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 27,09 | 28 bis 33 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 24,04 | 12 bis 19 | rot |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,72 | 20 bis 22 | gelb |

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
