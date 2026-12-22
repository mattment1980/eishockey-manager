# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 8 Welten × 8 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 63,4 % | 63,3 % | 65,3 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,17 | 0,10 | 0,07 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 2 / 26 / 72 | 5 / 27 / 57 / 11 | 50 / 29 / 20 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 4.9 / 7.5 | 4.8 / 7.5 | 3.9 / 5.5 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 48.9 (12.9) | 48.7 (12.8) | 49.1 (11.6) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 33.4 / 0.5 | 23.8 / 0.8 | 16.3 / 1.4 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 64.9 (11.8) | 61.7 (11.9) | 58.4 (12.1) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 4,83 % 🟢 | 3,06 % 🟢 | 2,12 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 29.6 / 20.1 / 13.1 / 4.8 / 1.8 / 0.5 | 20.5 / 13.5 / 8.6 / 3.1 / 1.0 / 0.2 | 16.7 / 10.6 / 6.4 / 2.1 / 0.7 / 0.2 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 64.9 / 48.9 / 72.8 | 61.7 / 48.7 / 68.5 | 58.4 / 49.1 / 66.3 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 7.3 / 7.5 / 7.5 | 3.2 / 7.9 / 3.0 | 1.5 / 6.2 / 3.0 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 12.12 / 11.91 / 11.83 / 11.78 / 11.84 / 11.70 / 11.76 | 9.77 / 9.81 / 9.93 / 9.94 / 10.06 / 10.14 / 10.16 | 8.20 / 8.34 / 8.65 / 8.76 / 8.96 / 9.06 / 9.19 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 48.9 / 58.2 / 64.2 / 70.5 / 78.6 | 47.5 / 57.1 / 62.4 / 68.0 / 76.8 | 44.1 / 54.7 / 60.8 / 66.9 / 77.3 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 1 / 39 / 60 | 1 / 57 / 43 / 0 | 58 / 42 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 2,21 🟢 | 1,04 🔴 | 0,43 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 1,02 🟢 | 1,23 🟢 | 1,88 🟢 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 36,8 % 🔴 | 40,6 % 🔴 | 34,9 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 58,7 % | 48,7 % | 47,1 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 23,2 % 🔴 | 11,6 % 🔴 | 12,4 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 1,27 % | 4,02 % | 1,40 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 4,88 🟢 | 3,70 🟢 | 2,63 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 38,1 % | 39,1 % | 28,6 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 77 / 40 / 13 / 5 / 0 | 63 / 25 / 8 / 3 / 1 | 72 / 34 / 12 / 4 / 1 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 65 / 55 / 55 | 75 / 70 / 91 | 201 / 137 / 102 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 78 / 42 / 25 / 13 / 7 | 74 / 45 / 21 / 10 / 4 | 68 / 32 / 14 / 7 / 2 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 203 / 178 / 187 | 180 / 157 / 131 | 244 / 224 / 103 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 5,45 % 🟢 | 2,82 % 🟢 | 4,29 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 1,41 % 🟢 | 1,46 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 13,4 % 🔴 | 9,94 % 🟢 | 6,55 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 6,59 % 🔴 | 3,75 % 🟢 | 2,21 % 🟢 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.0 / 11.6 | 10.4 / 10.8 | 13.2 / 13.8 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,77 | 0,77 | 0,77 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 51,9 🟢 | 48,5 🟢 | 45,8 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,7 🟢 | 49,6 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,84 🟢 | 0,85 🟢 | 1,33 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,12 🟢 | 0,13 🟢 | 0,16 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 52 (von 293) | 48 (von 380) | 52 (von 505) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 32,8 | 29,3 | 30,2 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,33 🟢 | 1,54 🟢 | 1,68 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,31 🟢 | 0,23 🟢 | 0,22 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 11,7 % 🟢 | 12,1 % 🟢 | 10,8 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 8,10 🟢 | 6,67 🟢 | 6,16 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,75 🟢 | 1,85 🟢 | 1,85 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,00 | 5,24 | 4,96 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,46 🟢 | 0,49 🟢 | 0,35 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 6,00 | 5,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | – | – | – | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 0,00 | 0,00 | 0,00 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 0,48 🟢 | 0,39 🟢 | 0,52 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,94 | 1,29 | 1,35 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 23,0 | 22,0 | 23,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,9 🟢 | 68,5 🟢 | 66,2 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,3 % 🟢 | 89,1 % 🟢 | 88,3 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,14 🟢 | 0,05 🔴 | 0,20 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,67 % 🟢 | 4,90 % 🟢 | 6,29 % 🔴 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,0 🟡 | 74,0 🟡 | 71,9 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,1 🟢 | 23,7 🟢 | 24,4 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,20 🟢 | 1,62 🟢 | 1,78 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 4,23 % 🟢 | 9,08 % 🟢 | 11,5 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 2,63 🟢 | 5,67 🟢 | 6,67 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,43 % 🟢 | 2,19 % 🟢 | 1,96 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,59 | -0,46 | -0,64 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 80 bis 82 – P-25 F14, E3.31 | 86,7 % 🔴 | 83,7 % 🟡 | 82,6 % 🟡 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,7 % | 83,4 % | 82,1 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 0 % · keine | 0 % · keine | 0 % · keine | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,00 | 0,00 | 0,00 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,77 | 1,03 | 0,99 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,60 | 1,59 | 1,59 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 60.6 / 84.7 | 60.4 / 84.0 | 59.7 / 80.1 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 84.7 / 92.9 / 95.8 | 84.0 / 92.1 / 95.4 | 80.1 / 89.2 / 92.9 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

28 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 3+ Toren Unterschied | Liga 2 | 32,52 | 33 bis 39 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 3 | 32,86 | 33 bis 39 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 1 | 63,37 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 63,28 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 1 | 83,82 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 83,66 | 85 bis 88 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 80,42 | 74 bis 80 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,62 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,56 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,87 | 30 bis 32 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,40 | 9 bis 10.5 | rot |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,18 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,17 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,38 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,35 | 3.1 bis 3.3 | gelb |
| Vorlagen je Tor | Liga 1 | 1,60 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,60 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,44 | 14 bis 16 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 60,20 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 56,29 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 12,13 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 2 | 26,38 | 28 bis 33 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 22,46 | 28 bis 33 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 19,66 | 12 bis 19 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 16,63 | 18 bis 22 | rot |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,69 | 5 bis 6 | rot |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,78 | 20 bis 22 | gelb |

## Variante p7-fans-vorstand+ruhe-grundlinie+ki-massnahmen gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt nach Nennstärke (%) | 63,4 → – | 63,3 → – | 65,3 → – |
| Siegchance +1 Stärkepunkt nach Tagesstärke (%) | 63,5 → 63,6 | 64,0 → 64,0 | 65,4 → 64,6 |
| Heimsiege (%) | 55,8 → 51,3 | 55,9 → 50,6 | 55,3 → 51,2 |
| Verlängerung (%) | 21,8 → 49,9 | 22,0 → 49,0 | 21,8 → 47,4 |
| Top 4 gegen Bottom 4 (%) | 80,4 → 75,0 | 74,9 → 72,3 | 77,9 → 74,0 |
| Punkte/Spiel Erster minus Letzter | 1,43 → 1,02 | 1,27 → 0,93 | 1,62 → 1,22 |
| Tagesstärke minus Nennstärke (Pkt) | 0,17 → – | 0,10 → – | 0,07 → – |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 0.6 (%) | 4,83 → 3,80 | 3,06 → 2,38 | 2,12 → 1,75 |
| Vereine mit Moral-Phase ≥ 75 (≥ 8 Spiele) je Liga und Saison | 2,21 → 5,16 | 1,04 → 4,11 | 0,43 → 2,99 |
| Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø) | 64,9 → – | 61,7 → – | 58,4 → – |
| Mannschaftsschnitt Form (Ø) | 48,9 → – | 48,7 → – | 49,1 → – |
| Mannschaftsschnitt Fitness (Ø) | 72,8 → – | 68,5 → – | 66,3 → – |
| Tore pro Spiel | 5,91 → 3,80 | 5,98 → 3,89 | 5,84 → 3,94 |
| Spiele mit 10+ Toren (%) | 8,71 → 5,99 | 9,19 → 6,03 | 8,12 → 5,60 |
| Spiele mit einem Tor Unterschied (%) | 45,5 → 60,0 | 46,0 → 58,5 | 45,8 → 58,6 |
| Siegchance +3 Stärkepunkte nach Nennstärke (%) | 83,8 → – | 83,7 → – | 87,0 → – |
| Siegchance +3 Stärkepunkte nach Tagesstärke (%) | 84,1 → 84,2 | 84,9 → 84,9 | 87,1 → 85,9 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%) | 0,50 → 0,41 | 0,25 → 0,20 | 0,15 → 0,13 |
| Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%) | 7,51 → 5,25 | 7,87 → 5,36 | 6,23 → 4,01 |
| Team-Spiele mit Fitness ≥ top am Anspruch (%) | 7,50 → 4,17 | 2,95 → 1,71 | 2,95 → 1,82 |
| Form der Aufgestellten: Streuung | 12,9 → – | 12,8 → – | 11,6 → – |
| Moral-Mitte je Verein Ø (Saisonende) | 64,2 → 67,0 | 62,4 → 64,9 | 60,8 → 62,6 |
| Heimkabine Ø Stufe (Saisonende) | 2,59 → 2,57 | 1,42 → 1,41 | 0,42 → 0,38 |
| Frische der Vielspieler vor dem Spiel (%) | 86,7 → – | 83,4 → – | 82,1 → – |
| Gekippte zurück zum 1. Spieltag der nächsten Saison (%) | 23,2 → 20,0 | 11,6 → 25,0 | 12,4 → 16,0 |
| Euphorie-Phasen ≥ 20 Wochen (%) | 38,1 → 35,6 | 39,1 → 36,8 | 28,6 → 37,3 |
| Kippende Vereine je Liga und Saison | 1,02 → 0,07 | 1,23 → 0,13 | 1,88 → 0,35 |
| Längste Niederlagenserie (Ø) | 11,6 → 18,1 | 10,8 → 16,6 | 13,8 → 21,2 |
| Fanstimmung je Vereinswoche (Ø) | 52,8 → – | 52,7 → – | 50,7 → – |
| Fanstimmung: Streuung über Vereinswochen | 9,69 → – | 9,23 → – | 8,93 → – |
| Sponsorenstimmung je Vereinswoche (Ø) | 63,1 → – | 61,4 → – | 59,2 → – |
| Vertrauen des Vorstands je Vereinswoche (Ø) | 65,0 → 67,2 | 60,0 → 62,9 | 56,5 → 60,6 |
| Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%) | 7 / 15 / 43 → 3 / 9 / 46 | 13 / 25 / 36 → 5 / 15 / 36 | 14 / 27 / 26 → 5 / 18 / 31 |
| Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | 0,00 → 0,00 | 0,00 → 0,00 | 0,00 → 0,00 |
| Vereine mit Auftrag des Vorstands in der Saison (%) | 16,7 → 15,7 | 31,9 → 27,3 | 33,2 → 29,2 |
| Trainerwechsel je Liga und Saison (14 Teams) | 0,00 → 0,54 | 0,00 → 1,05 | 0,00 → 0,91 |
| Anlässe je Verein und Monat (alle, mit stillen) | 5,00 → 4,49 | 5,24 → 4,67 | 4,96 → 4,36 |
| Pressekonferenzen je Verein und Saison | 0,00 → 0,09 | 0,00 → 0,21 | 0,00 → 0,32 |
| Verletzungen je Team und Saison | 20,1 → 18,9 | 23,7 → 22,2 | 24,4 → 23,3 |
| Kondition im März | 77,0 → – | 74,0 → – | 71,9 → – |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 1064 | 10,1 | 102,3 | 6 | 11,0 | 17 | 22 (von 74) | 20,2 | 19 |
| alle | mittel | 1064 | 8,4 | 102,4 | 7 | 10,0 | 17 | 12 (von 74) | 20,6 | 18 |
| alle | schwach | 896 | 6,7 | 101,3 | 8 | 9,8 | 15 | 14 (von 66) | 20,3 | 18 |
| 1 | gut | 280 | 12,9 | 124,6 | 14 | 6,8 | 20 | 36 (von 11) | 25,0 | 20 |
| 1 | mittel | 280 | 11,3 | 124,0 | 15 | 8,2 | 19 | 16 (von 19) | 29,3 | 20 |
| 1 | schwach | 224 | 10,0 | 123,9 | 16 | 6,7 | 15 | 27 (von 15) | 32,6 | 18 |
| 2 | gut | 280 | 10,5 | 104,7 | 7 | 10,0 | 17 | 19 (von 26) | 23,6 | 19 |
| 2 | mittel | 280 | 8,8 | 104,7 | 10 | 6,1 | 17 | 13 (von 16) | 22,1 | 20 |
| 2 | schwach | 224 | 7,1 | 104,4 | 8 | 8,9 | 14 | 6 (von 16) | 17,4 | 19 |
| 3 | gut | 504 | 8,3 | 88,7 | 2 | 13,9 | 16 | 19 (von 37) | 15,7 | 18 |
| 3 | mittel | 504 | 6,6 | 89,0 | 2 | 13,1 | 17 | 10 (von 39) | 14,9 | 15 |
| 3 | schwach | 448 | 4,8 | 88,5 | 3 | 11,8 | 16 | 11 (von 35) | 15,6 | 17 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,0 | 0,0 | 0,0 |
| Trainerwechsel: Saisonziel verfehlt | 0,0 | 0,0 | 0,0 |
| Trainerwechsel: Sommer | 0,0 | 0,0 | 0,0 |
| Abfindungen Trainer in der Saison (T€) | 0 | 0 | 0 |
| Trennungen von Unruhestiftern | 0,0 | 0,0 | 0,0 |
| Abfindungen Unruhestifter (T€) | 0 | 0 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,0 | 0,0 | 0,0 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,9 | 0,3 | 0,6 |
| Ehrungen des Mäzens | 0,0 | 0,0 | 0,0 |
| Benefizspiele / Kindertage in der Krise | 0,0 | 0,0 | 0,0 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,2 | 1,4 | 1,4 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 83 | 100 | 95 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise – · Saisonziel – · Sommer –. Abfindungen im Sommer sind nicht gemessen.

## KI-Maßnahmen (E3.52/E3.53): Stand p7-fans-vorstand+ruhe-grundlinie+ki-massnahmen

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 1064 | 9,7 | – | – | 1,4 | 12 | 22 (von 9) | 19,3 | 20 |
| alle | mittel | 1064 | 8,6 | – | – | 2,0 | 12 | 12 (von 17) | 16,9 | 20 |
| alle | schwach | 896 | 7,0 | – | – | 1,0 | 15 | 33 (von 6) | 21,2 | 20 |
| 1 | gut | 280 | 12,2 | – | – | 0,4 | 13 | 0 (von 1) | 28,2 | 20 |
| 1 | mittel | 280 | 11,5 | – | – | 0,4 | 13 | 0 (von 1) | 26,1 | 17 |
| 1 | schwach | 224 | 10,4 | – | – | 0,9 | 21 | 50 (von 2) | 26,8 | 20 |
| 2 | gut | 280 | 10,2 | – | – | 1,1 | 11 | 33 (von 3) | 16,8 | 18 |
| 2 | mittel | 280 | 9,1 | – | – | 1,1 | 9 | 0 (von 3) | 15,4 | 22 |
| 2 | schwach | 224 | 7,7 | – | – | 0,4 | 9 | 0 (von 1) | 26,8 | 22 |
| 3 | gut | 504 | 8,0 | – | – | 2,2 | 12 | 20 (von 5) | 15,7 | 21 |
| 3 | mittel | 504 | 6,6 | – | – | 3,4 | 12 | 15 (von 13) | 12,7 | 21 |
| 3 | schwach | 448 | 5,0 | – | – | 1,3 | 14 | 33 (von 3) | 15,6 | 19 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,2 | 0,1 | 0,3 |
| Trainerwechsel: Saisonziel verfehlt | 0,4 | 1,0 | 0,7 |
| Trainerwechsel: Sommer | 0,5 | 1,0 | 1,1 |
| Abfindungen Trainer in der Saison (T€) | 28 | 29 | 13 |
| Trennungen von Unruhestiftern | 0,1 | 0,1 | 0,1 |
| Abfindungen Unruhestifter (T€) | 14 | 2 | 1 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,4 | 0,2 | 0,2 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,0 | 0,0 | 0,3 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,0 | 0,2 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,3 | 0,0 | 0,2 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,1 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,2 | 0,4 | 0,4 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,4 | 0,5 | 0,6 |
| Ehrungen des Mäzens | 0,1 | 0,1 | 0,1 |
| Benefizspiele / Kindertage in der Krise | 31,5 | 32,8 | 30,9 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,2 | 1,2 | 1,3 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 0 | 0 | 10 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 20 % (von 40) · Saisonziel 15 % (von 144) · Sommer 6 % (von 197). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
