# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand p3-fitness-unten: 8 Welten × 3 Saisons. Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,7 % | 64,0 % | 65,0 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,24 | 0,10 | 0,03 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 1 / 26 / 73 | 5 / 25 / 57 / 13 | 48 / 33 / 19 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 1.9 / 0.3 | 2.0 / 0.2 | 1.4 / 0.3 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.7 (8.0) | 50.6 (8.0) | 50.1 (7.7) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 18.5 / 0.1 | 11.8 / 0.2 | 5.7 / 0.3 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 62.4 (8.9) | 59.7 (9.0) | 56.0 (9.0) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 13,2 % 🔴 | 6,75 % 🟢 | 3,90 % 🟢 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,25 🔴 | 0,25 🔴 | 0,54 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 16,7 % 🔴 | 0,00 % 🟢 | 45,8 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 47,9 % | 53,3 % | 43,1 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 0,00 % 🔴 | 0,00 % 🔴 | 0,00 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 11,1 % | 4,55 % | 3,39 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,33 🟢 | 3,79 🟢 | 2,36 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen | höchstens 20 | 54,7 % 🔴 | 39,6 % 🔴 | 44,8 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 12.4 / 14.0 | 11.3 / 10.7 | 13.2 / 13.9 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,74 | 0,86 | 0,78 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 52,9 🟢 | 51,3 🟢 | 49,2 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,9 🟢 | 49,7 🟢 | 49,7 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -13,3 🔴 | -15,8 🔴 | -19,1 🔴 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -0,29 🟢 | -0,09 🟢 | -0,53 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 36 (von 130) | 48 (von 172) | 44 (von 252) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 29,1 | 25,1 | 24,5 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,66 🟢 | 1,71 🟢 | 1,80 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,35 🟢 | 0,29 🟢 | 0,23 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 11,3 % 🟢 | 12,8 % 🟢 | 9,94 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 10,2 🟢 | 8,92 🟢 | 8,43 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 3,22 🟡 | 3,76 🔴 | 4,02 🔴 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 7,22 | 7,91 | 7,83 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,52 🟢 | 0,48 🟢 | 0,49 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 4,00 | 3,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.54 · gespraech 2.40 · motivationscoach 0.01 · pressekonferenz 2.71 · psyClubs 0.47 · teamEvent 0.03 · teamabendP12 2.52 | familienausflug 0.37 · gespraech 2.16 · motivationscoach 0.01 · pressekonferenz 4.35 · psyClubs 0.23 · teamEvent 0.02 · teamabendP12 1.50 | familienausflug 0.29 · gespraech 1.93 · motivationscoach 0.02 · pressekonferenz 5.08 · psyClubs 0.11 · teamEvent 0.01 · teamabendP12 1.36 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,04 | 1,54 | 1,41 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,21 🟢 | 1,00 🟢 | 0,43 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,18 | 0,31 | 0,26 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 12,0 | 7,00 | 12,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 74,7 🟢 | 70,2 🟢 | 67,7 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 93,3 % 🟡 | 91,4 % 🟢 | 90,7 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,56 🟢 | 2,63 🟢 | 2,32 🟢 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 0,27 % 🟢 | 1,33 % 🟢 | 1,83 % 🟢 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,4 🟡 | 74,1 🟡 | 71,7 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 18,5 🟢 | 21,8 🟢 | 23,2 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,12 🟢 | 1,49 🟢 | 1,67 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 10 | 3,31 % 🟢 | 6,71 % 🟢 | 9,55 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 30,2 🟢 | 32,4 🟢 | 34,2 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,61 % 🟢 | 1,86 % 🟢 | 2,00 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 0,00 | -0,21 | -0,31 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel | 80 bis 82 – P-25 F14 | 89,7 % 🔴 | 86,8 % 🔴 | 85,9 % 🟡 | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 43 % · team 240 | 42 % · team 236 | 43 % · team 447 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,96 | 1,21 | 1,35 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,34 | 1,18 | 1,09 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,93 | 1,65 | 1,75 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 57.9 / 77.9 | 57.6 / 77.3 | 57.2 / 74.1 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 76.6 / 87.0 / 92.3 | 76.1 / 85.8 / 91.7 | 73.2 / 82.8 / 88.8 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

40 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 10+ Toren | Liga 1 | 10,41 | höchstens 10 | gelb |
| Spiele mit 10+ Toren | Liga 2 | 10,17 | höchstens 10 | gelb |
| Spiele mit Verlängerung | Liga 1 | 19,89 | 20 bis 25 | gelb |
| Torhüterwechsel | Liga 1 | 12,34 | 6 bis 12 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 89,91 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 90,14 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,20 | 90.2 bis 91 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 63,95 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 84,81 | 85 bis 88 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 82,88 | 74 bis 80 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 1 | 2,25 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 2 | 2,88 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 3 | 3,00 | mind. 4 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,64 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,63 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,98 | 30 bis 32 | gelb |
| Anteil aufs Tor an den Schussversuchen | Liga 1 | 57,12 | 53 bis 57 | gelb |
| Anteil aufs Tor an den Schussversuchen | Liga 3 | 57,00 | 53 bis 57 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,69 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,52 | 9 bis 10.5 | gelb |
| Schussquote | Liga 1 | 10,52 | 9.5 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,33 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,01 | 3.6 bis 4 | rot |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,38 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 2,98 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,34 | 3.1 bis 3.3 | gelb |
| Anteil Überzahltore an allen Toren | Liga 2 | 19,51 | 20 bis 23 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,61 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,61 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 80,13 | 55 bis 75 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 63,77 | 47 bis 57 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 16,79 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 35,04 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 26,46 | 28 bis 33 | gelb |
| Torjäger, Tore (52 Spiele) | Liga 1 | 37,58 | 27 bis 37 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 24,17 | 12 bis 19 | rot |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,20 | 5 bis 6 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,74 | 20 bis 22 | gelb |

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
