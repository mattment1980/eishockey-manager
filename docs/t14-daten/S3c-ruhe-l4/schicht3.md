# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 8 Welten × 8 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 63,6 % | 63,5 % | 65,4 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,17 | 0,09 | 0,07 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 1 / 27 / 72 | 6 / 24 / 59 / 11 | 47 / 33 / 19 / 0 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.3 / 7.6 | 5.2 / 7.5 | 4.0 / 5.4 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.0 (13.1) | 48.9 (13.0) | 49.2 (11.7) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 32.7 / 0.8 | 22.9 / 1.5 | 16.1 / 1.8 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 64.4 (12.3) | 60.9 (12.7) | 58.0 (12.5) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 5,12 % 🟢 | 3,76 % 🟢 | 2,18 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 30.4 / 21.1 / 14.0 / 5.1 / 1.7 / 0.4 | 20.9 / 14.4 / 9.7 / 3.8 / 1.5 / 0.4 | 17.5 / 11.5 / 7.0 / 2.2 / 0.6 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 64.4 / 49.0 / 72.9 | 60.9 / 48.9 / 68.5 | 58.0 / 49.2 / 66.3 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 7.4 / 8.9 / 7.1 | 3.9 / 9.0 / 3.0 | 1.8 / 6.6 / 2.9 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 12.08 / 11.93 / 11.90 / 11.89 / 11.89 / 11.87 / 11.81 | 9.73 / 9.82 / 9.93 / 9.99 / 10.02 / 10.10 / 10.06 | 8.20 / 8.41 / 8.63 / 8.75 / 8.98 / 9.11 / 9.20 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 51.9 / 58.6 / 64.2 / 70.1 / 80.5 | 43.1 / 56.6 / 62.5 / 68.2 / 78.0 | 44.9 / 54.3 / 60.5 / 66.8 / 76.7 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 1 / 35 / 64 | 1 / 57 / 42 / 0 | 57 / 43 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 2,16 🟢 | 1,23 🔴 | 0,49 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 1,66 🟢 | 2,45 🟡 | 2,47 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 44,1 % 🔴 | 38,7 % 🔴 | 36,6 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 53,2 % | 49,6 % | 44,5 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 13,1 % 🔴 | 10,8 % 🔴 | 9,34 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 1,97 % | 1,98 % | 1,16 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 6,04 🟢 | 4,79 🟢 | 3,40 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 37,6 % | 39,6 % | 36,4 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 81 / 42 / 14 / 6 / 2 | 71 / 36 / 16 / 6 / 3 | 76 / 39 / 19 / 9 / 5 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 95 / 85 / 79 | 138 / 126 / 102 | 252 / 171 / 73 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 74 / 45 / 27 / 19 / 7 | 78 / 43 / 25 / 17 / 10 | 76 / 41 / 20 / 10 / 4 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 242 / 220 / 115 | 202 / 182 / 184 | 310 / 274 / 165 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 5,88 % 🟢 | 6,35 % 🟢 | 8,67 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 2,35 % 🟢 | 3,17 % 🟢 | 5,23 % 🟡 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 18,8 % 🔴 | 17,1 % 🔴 | 9,75 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 7,21 % 🔴 | 10,2 % 🔴 | 4,33 % 🟢 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 11.8 / 12.1 | 12.0 / 11.4 | 12.7 / 14.6 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,79 | 0,80 | 0,76 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 52,0 🟢 | 48,6 🟢 | 45,7 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,7 🟢 | 49,6 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,96 🟢 | 0,23 🟢 | 1,29 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,10 🟢 | 0,18 🟢 | 0,17 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 48 (von 293) | 49 (von 367) | 52 (von 518) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 31,1 | 30,9 | 28,8 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,25 🟢 | 1,62 🟢 | 1,77 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,28 🟢 | 0,29 🟢 | 0,24 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 13,5 % 🟢 | 12,8 % 🟢 | 11,1 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 7,57 🟢 | 6,90 🟢 | 5,82 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,83 🟢 | 2,04 🟢 | 1,93 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,13 | 5,61 | 5,09 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,46 🟢 | 0,45 🟢 | 0,38 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 4,00 | 5,00 | 5,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | – | – | – | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 0,00 | 0,00 | 0,00 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 0,59 🟢 | 0,23 🟢 | 0,74 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 1,26 | 2,07 | 1,71 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 25,0 | 23,0 | 25,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,9 🟢 | 68,5 🟢 | 66,2 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,3 % 🟢 | 89,1 % 🟢 | 88,4 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,07 🟢 | 0,16 🔴 | 0,20 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,70 % 🟢 | 4,72 % 🟢 | 6,22 % 🟡 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,0 🟡 | 74,0 🟡 | 71,9 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 19,8 🟢 | 23,5 🟢 | 24,2 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,20 🟢 | 1,61 🟢 | 1,77 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 4,19 % 🟢 | 8,60 % 🟢 | 11,2 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 2,73 🟢 | 5,62 🟢 | 6,61 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,34 % 🟢 | 2,05 % 🟢 | 1,80 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,70 | 0,55 | -1,09 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 80 bis 82 – P-25 F14, E3.31 | 86,9 % 🔴 | 83,7 % 🟡 | 83,1 % 🟡 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,9 % | 83,4 % | 82,2 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 0 % · keine | 0 % · keine | 0 % · keine | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,00 | 0,00 | 0,00 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,78 | 0,99 | 1,18 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,75 | 1,49 | 1,57 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 60.6 / 84.7 | 60.4 / 84.0 | 59.6 / 80.0 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 84.7 / 93.0 / 95.8 | 84.0 / 92.1 / 95.3 | 80.0 / 89.1 / 92.8 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

33 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Spiele mit 3+ Toren Unterschied | Liga 3 | 32,85 | 33 bis 39 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 2 | 90,18 | 90.2 bis 91 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 1 | 63,58 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 63,45 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 1 | 84,18 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 83,96 | 85 bis 88 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 80,98 | 74 bis 80 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,66 | 0.9 bis 1.6 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 29,57 | 30 bis 32 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,94 | 30 bis 32 | gelb |
| Anteil aufs Tor an den Schussversuchen | Liga 3 | 57,09 | 53 bis 57 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,39 | 9 bis 10.5 | rot |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,18 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,10 | 3.6 bis 4 | rot |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,34 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,07 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,31 | 3.1 bis 3.3 | gelb |
| Vorlagen je Tor | Liga 1 | 1,60 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,60 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,51 | 14 bis 16 | gelb |
| Topscorer, Punkte (52 Spiele) | Liga 1 | 75,45 | 55 bis 75 | gelb |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 60,61 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 56,48 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 13,23 | 3 bis 10 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 1 | 30,63 | 20 bis 30 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 2 | 27,98 | 28 bis 33 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 22,38 | 28 bis 33 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 20,55 | 12 bis 19 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 16,72 | 18 bis 22 | rot |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 3 | 43,42 | 44 bis 56 | gelb |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,52 | 5 bis 6 | rot |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,75 | 20 bis 22 | gelb |

## Variante p7-fans-vorstand+ruhe-grundlinie+fans-ziel+ki-massnahmen gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt nach Nennstärke (%) | 63,6 → 63,2 | 63,5 → 62,5 | 65,4 → 65,1 |
| Siegchance +1 Stärkepunkt nach Tagesstärke (%) | 63,7 → 63,7 | 64,9 → 64,1 | 65,4 → 65,0 |
| Heimsiege (%) | 55,8 → 56,1 | 55,9 → 55,8 | 55,8 → 55,7 |
| Verlängerung (%) | 21,0 → 21,8 | 21,5 → 22,1 | 21,7 → 21,3 |
| Top 4 gegen Bottom 4 (%) | 81,0 → 79,7 | 76,8 → 76,0 | 77,6 → 78,4 |
| Punkte/Spiel Erster minus Letzter | 1,46 → 1,43 | 1,30 → 1,20 | 1,66 → 1,62 |
| Tagesstärke minus Nennstärke (Pkt) | 0,17 → 0,22 | 0,09 → 0,14 | 0,07 → 0,10 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 0.6 (%) | 5,12 → 6,83 | 3,76 → 3,56 | 2,18 → 2,97 |
| Vereine mit Moral-Phase ≥ 75 (≥ 8 Spiele) je Liga und Saison | 2,16 → 3,27 | 1,23 → 1,45 | 0,49 → 0,65 |
| Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø) | 64,4 → 66,6 | 60,9 → 63,2 | 58,0 → 59,6 |
| Mannschaftsschnitt Form (Ø) | 49,0 → 49,5 | 48,9 → 49,3 | 49,2 → 49,6 |
| Mannschaftsschnitt Fitness (Ø) | 72,9 → 72,6 | 68,5 → 68,3 | 66,3 → 66,1 |
| Tore pro Spiel | 5,99 → 5,88 | 6,05 → 5,97 | 5,84 → 5,84 |
| Spiele mit 10+ Toren (%) | 9,04 → 8,62 | 9,60 → 9,52 | 8,21 → 8,18 |
| Spiele mit einem Tor Unterschied (%) | 44,8 → 45,6 | 45,3 → 46,5 | 45,5 → 45,1 |
| Siegchance +3 Stärkepunkte nach Nennstärke (%) | 84,2 → 83,5 | 84,0 → 82,3 | 87,1 → 86,7 |
| Siegchance +3 Stärkepunkte nach Tagesstärke (%) | 84,3 → 84,3 | 86,3 → 85,0 | 87,1 → 86,4 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%) | 0,45 → 0,60 | 0,37 → 0,32 | 0,11 → 0,21 |
| Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%) | 8,85 → 9,80 | 8,98 → 8,54 | 6,56 → 7,45 |
| Team-Spiele mit Fitness ≥ top am Anspruch (%) | 7,14 → 6,92 | 2,98 → 2,71 | 2,91 → 2,83 |
| Form der Aufgestellten: Streuung | 13,1 → 13,0 | 13,0 → 12,7 | 11,7 → 11,7 |
| Moral-Mitte je Verein Ø (Saisonende) | 64,2 → 64,9 | 62,5 → 62,5 | 60,5 → 60,4 |
| Heimkabine Ø Stufe (Saisonende) | 2,63 → 2,63 | 1,42 → 1,38 | 0,43 → 0,37 |
| Frische der Vielspieler vor dem Spiel (%) | 86,9 → 86,5 | 83,4 → 83,1 | 82,2 → 82,0 |
| Gekippte zurück zum 1. Spieltag der nächsten Saison (%) | 13,1 → 12,5 | 10,8 → 11,5 | 9,34 → 14,3 |
| Euphorie-Phasen ≥ 20 Wochen (%) | 37,6 → 40,1 | 39,6 → 39,1 | 36,4 → 40,6 |
| Kippende Vereine je Liga und Saison | 1,66 → 0,73 | 2,45 → 0,93 | 2,47 → 1,37 |
| Längste Niederlagenserie (Ø) | 12,1 → 12,0 | 11,4 → 10,8 | 14,6 → 14,4 |
| Fanstimmung je Vereinswoche (Ø) | 52,3 → 56,4 | 52,4 → 56,3 | 51,3 → 55,2 |
| Fanstimmung: Streuung über Vereinswochen | 15,0 → 13,3 | 14,6 → 12,7 | 13,4 → 11,5 |
| Sponsorenstimmung je Vereinswoche (Ø) | 63,1 → 65,7 | 61,1 → 63,6 | 59,8 → 62,0 |
| Vertrauen des Vorstands je Vereinswoche (Ø) | 64,7 → 65,5 | 59,1 → 61,2 | 56,1 → 57,7 |
| Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%) | 8 / 16 / 44 → 6 / 14 / 44 | 16 / 29 / 37 → 10 / 20 / 38 | 16 / 28 / 27 → 10 / 24 / 26 |
| Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | 0,00 → 0,00 | 0,00 → 0,02 | 0,00 → 0,00 |
| Vereine mit Auftrag des Vorstands in der Saison (%) | 17,6 → 15,8 | 32,0 → 28,4 | 33,7 → 30,8 |
| Trainerwechsel je Liga und Saison (14 Teams) | 0,00 → 1,27 | 0,00 → 1,70 | 0,00 → 1,32 |
| Anlässe je Verein und Monat (alle, mit stillen) | 5,13 → 5,07 | 5,61 → 5,38 | 5,09 → 5,06 |
| Pressekonferenzen je Verein und Saison | 0,00 → 0,23 | 0,00 → 0,48 | 0,00 → 0,68 |
| Verletzungen je Team und Saison | 19,8 → 20,1 | 23,5 → 23,7 | 24,2 → 24,1 |
| Kondition im März | 77,0 → 77,0 | 74,0 → 74,0 | 71,9 → 71,9 |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 1064 | 10,1 | 102,2 | 3 | 16,8 | 18 | 13 (von 127) | 24,2 | 18 |
| alle | mittel | 1064 | 8,4 | 102,4 | 8 | 15,5 | 18 | 9 (von 127) | 27,9 | 19 |
| alle | schwach | 896 | 6,7 | 101,5 | 10 | 14,5 | 18 | 7 (von 100) | 29,2 | 21 |
| 1 | gut | 280 | 12,8 | 123,9 | 9 | 14,3 | 19 | 13 (von 32) | 30,7 | 18 |
| 1 | mittel | 280 | 11,4 | 124,8 | 19 | 9,3 | 20 | 17 (von 24) | 40,0 | 20 |
| 1 | schwach | 224 | 9,9 | 124,1 | 16 | 10,7 | 17 | 9 (von 22) | 35,7 | 20 |
| 2 | gut | 280 | 10,7 | 104,6 | 1 | 19,6 | 19 | 13 (von 45) | 24,6 | 19 |
| 2 | mittel | 280 | 8,8 | 104,4 | 8 | 17,9 | 16 | 9 (von 44) | 28,6 | 20 |
| 2 | schwach | 224 | 7,1 | 104,2 | 15 | 12,5 | 18 | 8 (von 25) | 34,4 | 22 |
| 3 | gut | 504 | 8,3 | 88,8 | 1 | 16,7 | 16 | 14 (von 50) | 20,4 | 17 |
| 3 | mittel | 504 | 6,6 | 88,8 | 2 | 17,7 | 19 | 7 (von 59) | 20,8 | 17 |
| 3 | schwach | 448 | 4,9 | 89,0 | 4 | 17,4 | 18 | 6 (von 53) | 23,4 | 20 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,0 | 0,0 | 0,0 |
| Trainerwechsel: Saisonziel verfehlt | 0,0 | 0,0 | 0,0 |
| Trainerwechsel: Sommer | 0,0 | 0,0 | 0,0 |
| Abfindungen Trainer in der Saison (T€) | 0 | 0 | 0 |
| Wechsel in der Saison: passende Nachfolger Ø | – | – | – |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | – | – | – |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | – | – | – |
| Vereinswochen, in denen der Vorstand wechseln will | 0,0 | 0,0 | 0,0 |
| davon ohne passenden Nachfolger | 0,0 | 0,0 | 0,0 |
| Freie Cheftrainer am Saisonende (Welt) | 28 | 28 | 28 |
| Trennungen von Unruhestiftern | 0,0 | 0,0 | 0,0 |
| Abfindungen Unruhestifter (T€) | 0 | 0 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,0 | 0,0 | 0,0 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,6 | 0,7 | 0,7 |
| Ehrungen des Mäzens | 0,0 | 0,0 | 0,0 |
| Benefizspiele / Kindertage in der Krise | 0,0 | 0,0 | 0,0 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,3 | 1,3 | 1,4 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 66 | 88 | 94 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise – · Saisonziel – · Sommer –. Abfindungen im Sommer sind nicht gemessen.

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
