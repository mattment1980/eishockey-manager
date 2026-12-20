# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 8 Welten × 6 Saisons. Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,7 % | 65,0 % | 65,8 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,15 | 0,06 | -0,00 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 0 / 25 / 74 | 4 / 23 / 62 / 11 | 48 / 33 / 19 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 1.7 / 0.3 | 2.0 / 0.2 | 1.5 / 0.2 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.6 (7.8) | 50.9 (7.9) | 50.3 (7.7) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 14.8 / 2.8 | 8.5 / 3.6 | 3.9 / 6.0 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 57.8 (12.4) | 55.0 (12.1) | 50.8 (12.1) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Ø Fitness und Ø Moral ≥ Bezugswert top) | höchstens 10 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A9 (K3.3) | Top-Zustand, Variante halbe Strecke (Ø Fitness ≥ 77 und Ø Moral ≥ 72,5) | höchstens 10 – Definition offen | 0,39 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A9 (K3.3) | Top-Zustand, Variante Wirkung (Tagesstärke ≥ Nennstärke + 0.6) | höchstens 10 – Definition offen | 10,2 % 🟡 | 5,88 % 🟢 | 3,18 % 🟢 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,23 🔴 | 0,21 🔴 | 1,09 🟢 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 54,5 % 🔴 | 20,0 % 🔴 | 30,9 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 54,9 % | 47,8 % | 44,3 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 0,00 % 🔴 | 25,0 % 🔴 | 12,0 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 8,57 % | 11,4 % | 3,33 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,58 🟢 | 4,27 🟢 | 2,50 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen | höchstens 20 | 54,9 % 🔴 | 43,4 % 🔴 | 38,6 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.7 / 12.2 | 11.5 / 12.0 | 12.0 / 16.6 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,80 | 0,84 | 0,78 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 29,1 🔴 | 28,4 🔴 | 27,9 🔴 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,9 🟢 | 49,8 🟢 | 49,7 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -38,4 🔴 | -39,3 🔴 | -40,7 🔴 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -0,16 🟢 | 0,09 🟢 | -0,40 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 44 (von 239) | 46 (von 329) | 41 (von 491) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 32,1 | 28,7 | 26,5 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,32 🟢 | 1,47 🟢 | 1,87 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,27 🟢 | 0,25 🟢 | 0,20 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 15,9 % 🟢 | 14,9 % 🟢 | 8,89 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 11,6 🟢 | 10,7 🟢 | 10,2 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 3,55 🔴 | 4,34 🔴 | 4,87 🔴 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 7,71 | 8,60 | 8,80 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,47 🟢 | 0,49 🟢 | 0,36 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 5,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.58 · gespraech 2.98 · maezenAbend 0.00 · motivationscoach 0.16 · pressekonferenz 3.46 · psyClubs 0.49 · teamEvent 0.02 · teamabendP12 4.74 | familienausflug 0.37 · gespraech 2.17 · maezenAbend 0.01 · motivationscoach 0.13 · pressekonferenz 5.64 · psyClubs 0.26 · teamEvent 0.01 · teamabendP12 4.24 | familienausflug 0.26 · gespraech 2.49 · maezenAbend 0.02 · motivationscoach 0.10 · pressekonferenz 7.09 · psyClubs 0.12 · teamEvent 0.01 · teamabendP12 4.00 · unruhestifterAufgeloest 0.00 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 0,98 | 1,90 | 2,08 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 0,79 🟢 | 0,44 🟢 | 0,43 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,01 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,21 | 0,41 | 0,72 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 18,0 | 16,0 | 20,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 74,5 🟢 | 70,2 🟢 | 67,8 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 93,2 % 🟡 | 91,3 % 🟢 | 90,6 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,55 🟢 | 2,76 🟢 | 2,75 🟢 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 0,31 % 🟢 | 1,33 % 🟢 | 1,70 % 🟢 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,1 🟡 | 74,0 🟡 | 71,7 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 18,3 🟢 | 21,9 🟢 | 22,7 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,09 🟢 | 1,49 🟢 | 1,65 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 10 | 3,06 % 🟢 | 7,05 % 🟢 | 9,55 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 30,0 🟢 | 30,1 🟢 | 31,0 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,25 % 🟢 | 1,82 % 🟢 | 1,64 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,81 | 0,01 | -1,59 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel | 80 bis 82 – P-25 F14 | 89,7 % 🔴 | 86,9 % 🔴 | 85,7 % 🟡 | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 42 % · team 475 | 42 % · team 463 | 42 % · team 882 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,04 | 0,96 | 1,18 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,91 | 1,19 | 1,32 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,92 | 1,59 | 1,82 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 59.5 / 81.9 | 59.4 / 81.3 | 58.7 / 77.6 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 81.0 / 90.2 / 94.1 | 80.5 / 89.3 / 93.7 | 77.0 / 86.3 / 90.9 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

29 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 10+ Toren | Liga 2 | 10,70 | höchstens 10 | gelb |
| Torhüterwechsel | Liga 1 | 12,24 | 6 bis 12 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 90,05 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 89,97 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,03 | 90.2 bis 91 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 81,12 | 74 bis 80 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 1 | 3,63 | mind. 4 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,64 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,58 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 29,09 | 30 bis 32 | gelb |
| Anteil aufs Tor an den Schussversuchen | Liga 3 | 57,01 | 53 bis 57 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,56 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,14 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,19 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,34 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,31 | 3.1 bis 3.3 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,60 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,05 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 76,48 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 62,38 | 47 bis 57 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 15,21 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 33,52 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 26,13 | 28 bis 33 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 22,69 | 12 bis 19 | rot |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 1 | 50,06 | 45 bis 50 | gelb |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,09 | 5 bis 6 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,68 | 20 bis 22 | gelb |

## Variante zustand-0 gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,7 → 65,1 | 65,0 → 64,8 | 65,8 → 66,1 |
| Heimsiege (%) | 56,0 → 56,5 | 55,8 → 56,4 | 56,1 → 55,8 |
| Verlängerung (%) | 20,7 → 19,9 | 21,4 → 20,9 | 21,0 → 21,3 |
| Top 4 gegen Bottom 4 (%) | 81,1 → 79,9 | 75,8 → 74,5 | 77,9 → 78,0 |
| Punkte/Spiel Erster minus Letzter | 1,43 → 1,41 | 1,25 → 1,12 | 1,64 → 1,58 |
| Tagesstärke minus Nennstärke (Pkt) | 0,15 → 0,00 | 0,06 → 0,00 | -0,00 → 0,00 |
| Kippende Vereine je Liga und Saison | 0,23 → 0,13 | 0,21 → 0,21 | 1,09 → 0,91 |
| Längste Niederlagenserie (Ø) | 12,2 → 11,2 | 12,0 → 10,9 | 16,6 → 15,3 |
| Verletzungen je Team und Saison | 18,3 → 18,5 | 21,9 → 21,8 | 22,7 → 22,9 |
| Kondition im März | 77,1 → 77,1 | 74,0 → 74,1 | 71,7 → 71,7 |

## Variante p12-aus gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,7 → 65,2 | 65,0 → 64,8 | 65,8 → 65,7 |
| Heimsiege (%) | 56,0 → 55,5 | 55,8 → 56,3 | 56,1 → 55,5 |
| Verlängerung (%) | 20,7 → 20,4 | 21,4 → 20,9 | 21,0 → 21,0 |
| Top 4 gegen Bottom 4 (%) | 81,1 → 83,5 | 75,8 → 77,9 | 77,9 → 77,7 |
| Punkte/Spiel Erster minus Letzter | 1,43 → 1,53 | 1,25 → 1,29 | 1,64 → 1,70 |
| Tagesstärke minus Nennstärke (Pkt) | 0,15 → 0,19 | 0,06 → 0,11 | -0,00 → 0,08 |
| Kippende Vereine je Liga und Saison | 0,23 → 0,00 | 0,21 → 0,00 | 1,09 → 0,01 |
| Längste Niederlagenserie (Ø) | 12,2 → 12,6 | 12,0 → 11,8 | 16,6 → 16,5 |
| Verletzungen je Team und Saison | 18,3 → 18,2 | 21,9 → 21,8 | 22,7 → 23,0 |
| Kondition im März | 77,1 → 77,3 | 74,0 → 74,1 | 71,7 → 71,7 |

## Variante ki-ohne-steuerung gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt (%) | 64,7 → 64,0 | 65,0 → 63,7 | 65,8 → 66,0 |
| Heimsiege (%) | 56,0 → 56,0 | 55,8 → 56,3 | 56,1 → 55,3 |
| Verlängerung (%) | 20,7 → 20,7 | 21,4 → 20,9 | 21,0 → 21,3 |
| Top 4 gegen Bottom 4 (%) | 81,1 → 80,9 | 75,8 → 76,7 | 77,9 → 78,8 |
| Punkte/Spiel Erster minus Letzter | 1,43 → 1,39 | 1,25 → 1,25 | 1,64 → 1,65 |
| Tagesstärke minus Nennstärke (Pkt) | 0,15 → 0,16 | 0,06 → 0,05 | -0,00 → 0,01 |
| Kippende Vereine je Liga und Saison | 0,23 → 0,23 | 0,21 → 0,29 | 1,09 → 0,83 |
| Längste Niederlagenserie (Ø) | 12,2 → 11,4 | 12,0 → 11,4 | 16,6 → 15,3 |
| Verletzungen je Team und Saison | 18,3 → 18,2 | 21,9 → 22,1 | 22,7 → 22,8 |
| Kondition im März | 77,1 → 77,1 | 74,0 → 74,0 | 71,7 → 71,7 |

**A23 (K3.13) Wert der Steuerung** (Tagesstärke minus Nennstärke, Basis minus ohne Steuerung; Soll 0,3–0,5): Liga 1 -0,00 🟡 · Liga 2 0,01 🟡 · Liga 3 -0,01 🟡

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
