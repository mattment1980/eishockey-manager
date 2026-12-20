# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand p3p5-alle: 8 Welten × 3 Saisons. Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 64,5 % | 64,1 % | 65,7 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,03 | -0,09 | -0,14 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 1 / 26 / 73 | 6 / 22 / 60 / 12 | 48 / 34 / 18 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 4.3 / 4.9 | 4.1 / 5.4 | 3.3 / 4.2 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 50.2 (11.6) | 49.9 (11.8) | 50.0 (10.9) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 20.9 / 0.1 | 14.9 / 0.2 | 7.3 / 0.4 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 63.0 (9.0) | 60.8 (9.2) | 56.9 (9.2) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 0,06 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 0,54 🟡 | 0,71 🟡 | 1,19 🟢 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 23,1 % 🔴 | 23,5 % 🔴 | 22,6 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 53,3 % | 51,5 % | 44,6 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 22,2 % 🔴 | 0,00 % 🔴 | 0,00 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 6,06 % | 4,35 % | 3,27 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,33 🟢 | 3,13 🟢 | 2,60 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen | höchstens 20 | 45,3 % 🔴 | 41,3 % 🔴 | 36,2 % 🔴 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 13.3 / 11.8 | 11.7 / 11.3 | 12.0 / 13.7 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,81 | 0,86 | 0,76 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 54,1 🟢 | 52,7 🟢 | 50,9 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,9 🟢 | 49,7 🟢 | 49,7 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -11,6 🔴 | -13,8 🔴 | -16,9 🔴 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste Saison) (Pkt) | -3 bis 3 | -0,32 🟢 | -0,10 🟢 | -0,63 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 47 (von 114) | 50 (von 132) | 49 (von 225) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 35,1 | 30,1 | 27,9 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,51 🟢 | 1,78 🟢 | 1,68 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,40 🟢 | 0,32 🟢 | 0,24 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 16,7 % 🟢 | 13,4 % 🟢 | 14,7 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 6,69 🟢 | 5,42 🟢 | 4,22 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,98 🟢 | 2,31 🟢 | 2,30 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,21 | 5,54 | 5,24 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,57 🟢 | 0,51 🟢 | 0,54 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 5,00 | 4,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.60 · gespraech 2.33 · pressekonferenz 1.22 · psyClubs 0.48 · teamEvent 0.04 · teamabendP12 2.94 | familienausflug 0.49 · gespraech 2.32 · pressekonferenz 1.99 · psyClubs 0.25 · teamEvent 0.02 · teamabendP12 2.20 | familienausflug 0.37 · gespraech 2.62 · motivationscoach 0.02 · pressekonferenz 2.02 · psyClubs 0.10 · teamEvent 0.02 · teamabendP12 1.64 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,33 | 1,92 | 1,66 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,08 🟢 | 0,54 🟢 | 0,27 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,27 | 0,62 | 0,60 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 16,0 | 16,0 | 21,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,7 🟢 | 67,9 🟡 | 65,3 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,0 % 🟢 | 88,6 % 🟢 | 87,7 % 🟡 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,40 🟢 | 0,19 🔴 | 0,24 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,80 % 🟢 | 5,73 % 🟡 | 7,85 % 🔴 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,3 🟡 | 74,0 🟡 | 71,5 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 19,9 🟢 | 23,5 🟢 | 24,6 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,19 🟢 | 1,55 🟢 | 1,77 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 10 | 3,70 % 🟢 | 7,92 % 🟢 | 11,4 % 🟡 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 30,1 🟢 | 32,4 🟢 | 34,7 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,55 % 🟢 | 2,63 % 🟢 | 2,41 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | 0,47 | 0,53 | -0,87 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel | 80 bis 82 – P-25 F14 | 86,2 % 🔴 | 82,9 % 🟡 | 81,4 % 🟢 | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 43 % · team 240 | 43 % · team 238 | 43 % · team 448 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 1,13 | 1,08 | 1,39 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 1,09 | 1,30 | 1,00 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,65 | 1,63 | 1,56 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 62.8 / 78.1 | 63.7 / 77.4 | 63.9 / 74.2 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 76.8 / 87.1 / 92.5 | 76.2 / 85.9 / 91.8 | 73.3 / 82.9 / 88.8 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

36 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 10+ Toren | Liga 2 | 10,40 | höchstens 10 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 90,06 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 90,11 | 90.2 bis 91 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 3 | 90,14 | 90.2 bis 91 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 82,36 | 74 bis 80 | gelb |
| Top 4 gegen Bottom 4: Anteil Verlängerung | Liga 1 | 14,91 | 15 bis 25 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 1 | 1,88 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 2 | 3,00 | mind. 4 | gelb |
| Verschiedene Meister in 10 Saisons | Liga 3 | 3,00 | mind. 4 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,63 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,59 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,87 | 30 bis 32 | gelb |
| Anteil aufs Tor an den Schussversuchen | Liga 1 | 57,09 | 53 bis 57 | gelb |
| Anteil aufs Tor an den Schussversuchen | Liga 3 | 57,03 | 53 bis 57 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,87 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,51 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,27 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,06 | 3.6 bis 4 | rot |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,42 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,03 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,39 | 3.1 bis 3.3 | gelb |
| Anteil Überzahltore an allen Toren | Liga 2 | 19,59 | 20 bis 23 | gelb |
| Vorlagen je Tor | Liga 1 | 1,61 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,61 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,22 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 77,67 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 62,05 | 47 bis 57 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 14,33 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 32,63 | 20 bis 30 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 25,04 | 28 bis 33 | rot |
| Torjäger, Tore (52 Spiele) | Liga 3 | 38,08 | 35 bis 38 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 22,38 | 12 bis 19 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 17,94 | 18 bis 22 | gelb |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,06 | 5 bis 6 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,77 | 20 bis 22 | gelb |

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
