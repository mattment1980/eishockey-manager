# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 1 Welten × 8 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel 2–4) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 61,7 % | 62,0 % | 65,3 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,17 | 0,05 | 0,05 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 0 / 23 / 77 | 7 / 29 / 56 / 8 | 46 / 35 / 19 / 1 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 5.6 / 8.1 | 3.9 / 8.0 | 3.3 / 5.8 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 48.9 (13.3) | 48.2 (12.6) | 49.0 (11.5) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 31.9 / 1.0 | 18.8 / 1.6 | 13.3 / 1.8 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 63.7 (13.0) | 59.5 (12.4) | 57.3 (12.0) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 5,94 % 🟢 | 2,44 % 🟢 | 0,90 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 29.4 / 21.3 / 14.9 / 5.9 / 2.6 / 0.8 | 14.7 / 9.7 / 6.2 / 2.4 / 0.9 / 0.3 | 14.0 / 8.4 / 4.3 / 0.9 / 0.2 / 0.0 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 63.7 / 48.9 / 72.8 | 59.5 / 48.2 / 68.3 | 57.3 / 49.0 / 66.3 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 8.3 / 8.8 / 7.8 | 2.2 / 5.2 / 2.7 | 0.8 / 5.1 / 2.7 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.95 / 11.80 / 11.73 / 11.85 / 11.84 / 11.67 / 11.83 | 9.69 / 9.71 / 9.92 / 10.11 / 9.97 / 9.88 / 9.84 | 8.33 / 8.45 / 8.64 / 8.66 / 8.96 / 9.26 / 9.40 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 54.8 / 58.2 / 63.7 / 69.5 / 74.8 | 51.3 / 56.0 / 61.0 / 65.1 / 71.7 | 44.9 / 52.9 / 59.5 / 65.9 / 72.1 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 0 / 35 / 65 | 1 / 49 / 50 / 0 | 54 / 46 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 2,29 🟢 | 0,71 🔴 | 0,23 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 1,86 🟢 | 2,14 🟡 | 2,08 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | höchstens 10 | 23,1 % 🔴 | 33,3 % 🔴 | 25,9 % 🔴 | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 46,9 % | 44,9 % | 42,3 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | 70 bis 100 | 13,3 % 🔴 | 6,25 % 🔴 | 11,1 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 3,33 % | 0,00 % | 1,79 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,29 🟢 | 3,00 🟢 | 2,62 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 43,2 % | 47,6 % | 20,6 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 100 / 64 / 36 / 18 / 9 | 62 / 38 / 23 / 15 / 8 | 70 / 55 / 28 / 6 / 6 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 13 / 11 / 79 | 13 / 13 / 66 | 24 / 16 / 73 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 65 / 45 / 33 / 24 / 5 | 82 / 59 / 41 / 13 / 13 | 75 / 38 / 17 / 4 / 0 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 25 / 21 / 68 | 17 / 16 / 184 | 28 / 24 / 59 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 18,2 % 🔴 | 15,4 % 🔴 | 6,25 % 🟢 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 9,09 % 🔴 | 7,69 % 🔴 | 6,25 % 🟡 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 23,8 % 🔴 | 12,5 % 🟡 | 4,17 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 4,76 % 🟢 | 12,5 % 🔴 | 0,00 % 🟢 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 14.0 / 14.4 | 11.7 / 11.0 | 11.3 / 16.6 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,82 | 0,79 | 0,74 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 51,6 🟢 | 47,6 🟢 | 45,2 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,7 🟢 | 49,6 🟢 | 49,5 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 1,85 🟢 | -0,59 🟢 | 2,24 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,32 🟢 | 0,15 🟢 | 0,27 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 56 (von 45) | 64 (von 47) | 51 (von 73) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 28,1 | 20,7 | 22,2 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 1,35 🟢 | 1,38 🟢 | 1,86 🟢 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,34 🟢 | 0,22 🟢 | 0,16 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 24,5 % 🟡 | 11,2 % 🟢 | 12,1 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 6,22 🟢 | 3,15 🟢 | 3,74 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,97 🟢 | 2,05 🟢 | 1,89 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 5,39 | 5,62 | 4,91 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 0,56 🟢 | 0,40 🟢 | 0,36 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 4,00 | 3,00 | 3,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | – | – | – | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 0,00 | 0,00 | 0,00 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 1,29 🟢 | 0,00 🟢 | 0,46 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,00 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 2,02 | 2,36 | 1,52 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 25,0 | 20,0 | 25,0 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,9 🟢 | 68,3 🟢 | 66,2 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 91,3 % 🟢 | 89,1 % 🟢 | 88,3 % 🟢 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 2,34 🟢 | 0,08 🔴 | 0,43 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 1,78 % 🟢 | 4,80 % 🟢 | 6,26 % 🔴 | |
| A19 | P-25 Kondition im März | 72 bis 76 / 68 bis 72 / 65 bis 69 | 77,0 🟡 | 73,8 🟡 | 71,8 🟡 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 19,6 🟢 | 23,7 🟢 | 24,6 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,18 🟢 | 1,59 🟢 | 1,82 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 3,78 % 🟢 | 7,79 % 🟢 | 11,9 % 🟢 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 2,87 🟢 | 4,67 🟢 | 7,03 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,67 % 🟢 | 2,38 % 🟢 | 1,98 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,31 | 2,17 | -0,56 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 80 bis 82 – P-25 F14, E3.31 | 86,8 % 🔴 | 83,7 % 🟡 | 83,2 % 🟡 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,8 % | 83,4 % | 82,4 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 0 % · keine | 0 % · keine | 0 % · keine | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,00 | 0,00 | 0,00 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,51 | 0,66 | 1,34 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,84 | 1,33 | 1,58 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 61.1 / 84.9 | 60.4 / 83.6 | 59.6 / 80.1 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 84.9 / 93.2 / 96.0 | 83.6 / 91.6 / 95.0 | 80.1 / 89.2 / 92.9 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

56 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Tore pro Spiel | Liga 2 | 5,35 | 5.7 bis 6.4 | gelb |
| Tore pro Spiel | Liga 3 | 5,61 | 5.7 bis 6.4 | gelb |
| Spiele mit Verlängerung | Liga 1 | 19,87 | 20 bis 25 | gelb |
| Spiele mit einem Tor Unterschied | Liga 2 | 50,12 | 41 bis 47 | rot |
| Spiele mit einem Tor Unterschied | Liga 3 | 47,71 | 41 bis 47 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 2 | 28,02 | 33 bis 39 | rot |
| Spiele mit 3+ Toren Unterschied | Liga 3 | 30,02 | 33 bis 39 | rot |
| Siegchance bei +1 Stärkepunkt | Liga 1 | 61,74 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 61,98 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 1 | 80,77 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 81,25 | 85 bis 88 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 1 | 81,25 | 74 bis 80 | gelb |
| Top 4 gewinnen gegen Bottom 4 (Hauptrunde) | Liga 2 | 72,46 | 74 bis 80 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 3 | 1,64 | 0.9 bis 1.6 | gelb |
| Schussversuche je Team und Spiel | Liga 2 | 49,24 | 50 bis 54 | gelb |
| Schussversuche je Team und Spiel | Liga 3 | 49,52 | 50 bis 54 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 27,62 | 30 bis 32 | rot |
| Schüsse aufs Tor je Team und Spiel | Liga 3 | 28,26 | 30 bis 32 | rot |
| Anteil aufs Tor an den Schussversuchen | Liga 1 | 57,32 | 53 bis 57 | gelb |
| Anteil aufs Tor an den Schussversuchen | Liga 3 | 57,06 | 53 bis 57 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,81 | 9 bis 10.5 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 3 | 8,29 | 9 bis 10.5 | rot |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,23 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 3,11 | 3.6 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,48 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 3,08 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,44 | 3.1 bis 3.3 | gelb |
| Überzahlquote (Liga) | Liga 2 | 18,16 | 19 bis 22 | gelb |
| Überzahlquote (Liga) | Liga 3 | 18,69 | 19 bis 22 | gelb |
| Anteil Überzahltore an allen Toren | Liga 3 | 23,00 | 20 bis 23 | gelb |
| Vorlagen je Tor | Liga 1 | 1,60 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,60 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,61 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 18,28 | 14 bis 16 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 60,34 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 2 | 52,35 | 57 bis 64 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 54,01 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 14,25 | 3 bis 10 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 2 | 5,75 | 8 bis 19 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 3 | 6,13 | 8 bis 19 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 2 | 16,00 | 28 bis 33 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 18,54 | 28 bis 33 | rot |
| Torjäger, Tore (52 Spiele) | Liga 2 | 31,00 | 35 bis 38 | rot |
| Torjäger, Tore (52 Spiele) | Liga 3 | 34,95 | 35 bis 38 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 19,63 | 12 bis 19 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 2 | 11,13 | 18 bis 22 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 3 | 14,24 | 18 bis 22 | rot |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 3 | 39,05 | 44 bis 56 | rot |
| Spiele mit Penaltyschießen | Liga 2 | 11,71 | 7 bis 10 | rot |
| Spiele mit Penaltyschießen | Liga 3 | 10,67 | 7 bis 10 | gelb |
| Bullys je Spiel | Liga 2 | 54,40 | 57 bis 60 | gelb |
| Bullys je Spiel | Liga 3 | 56,17 | 57 bis 60 | gelb |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 1 | 6,83 | 5 bis 6 | rot |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 2 | 8,00 | 5 bis 7 | rot |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 3 | 7,42 | 5 bis 7 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 23,08 | 20 bis 22 | gelb |

## Variante p7-fans-vorstand+ruhe-grundlinie+fans-ziel+ki-massnahmen gegen Basis

| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |
|---|---|---|---|
| Siegchance +1 Stärkepunkt nach Nennstärke (%) | 61,7 → 61,6 | 62,0 → 63,6 | 65,3 → 64,9 |
| Siegchance +1 Stärkepunkt nach Tagesstärke (%) | 63,8 → 62,8 | 63,3 → 64,1 | 66,0 → 64,4 |
| Heimsiege (%) | 56,3 → 55,8 | 55,5 → 54,8 | 56,3 → 55,6 |
| Verlängerung (%) | 19,9 → 21,5 | 24,7 → 24,0 | 23,5 → 23,3 |
| Top 4 gegen Bottom 4 (%) | 81,3 → 79,5 | 72,5 → 77,1 | 79,1 → 79,6 |
| Punkte/Spiel Erster minus Letzter | 1,58 → 1,37 | 1,11 → 1,14 | 1,64 → 1,68 |
| Tagesstärke minus Nennstärke (Pkt) | 0,17 → 0,22 | 0,05 → 0,10 | 0,05 → 0,07 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 0.6 (%) | 5,94 → 8,91 | 2,44 → 2,06 | 0,90 → 1,91 |
| Vereine mit Moral-Phase ≥ 75 (≥ 8 Spiele) je Liga und Saison | 2,29 → 3,71 | 0,71 → 1,14 | 0,23 → 0,92 |
| Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø) | 63,7 → 66,5 | 59,5 → 62,2 | 57,3 → 59,0 |
| Mannschaftsschnitt Form (Ø) | 48,9 → 49,4 | 48,2 → 48,3 | 49,0 → 49,1 |
| Mannschaftsschnitt Fitness (Ø) | 72,8 → 72,5 | 68,3 → 68,4 | 66,3 → 66,0 |
| Tore pro Spiel | 5,96 → 6,10 | 5,35 → 5,30 | 5,61 → 5,68 |
| Spiele mit 10+ Toren (%) | 8,91 → 10,2 | 5,33 → 4,73 | 6,65 → 6,92 |
| Spiele mit einem Tor Unterschied (%) | 45,6 → 44,6 | 50,1 → 49,9 | 47,7 → 47,6 |
| Siegchance +3 Stärkepunkte nach Nennstärke (%) | 80,8 → 80,4 | 81,2 → 84,3 | 87,0 → 86,3 |
| Siegchance +3 Stärkepunkte nach Tagesstärke (%) | 84,5 → 82,7 | 83,7 → 85,0 | 87,9 → 85,5 |
| Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%) | 0,79 → 0,98 | 0,25 → 0,15 | 0,04 → 0,11 |
| Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%) | 8,82 → 11,9 | 5,23 → 6,95 | 5,14 → 6,48 |
| Team-Spiele mit Fitness ≥ top am Anspruch (%) | 7,81 → 7,45 | 2,69 → 2,60 | 2,67 → 2,87 |
| Form der Aufgestellten: Streuung | 13,3 → 13,1 | 12,6 → 13,1 | 11,5 → 11,5 |
| Moral-Mitte je Verein Ø (Saisonende) | 63,7 → 64,8 | 61,0 → 61,1 | 59,5 → 59,7 |
| Heimkabine Ø Stufe (Saisonende) | 2,65 → 2,69 | 1,49 → 1,43 | 0,46 → 0,34 |
| Frische der Vielspieler vor dem Spiel (%) | 86,8 → 86,3 | 83,4 → 83,4 | 82,4 → 81,5 |
| Gekippte zurück zum 1. Spieltag der nächsten Saison (%) | 13,3 → 16,7 | 6,25 → 9,09 | 11,1 → 20,0 |
| Euphorie-Phasen ≥ 20 Wochen (%) | 43,2 → 58,7 | 47,6 → 29,7 | 20,6 → 31,4 |
| Kippende Vereine je Liga und Saison | 1,86 → 0,71 | 2,14 → 1,43 | 2,08 → 1,23 |
| Längste Niederlagenserie (Ø) | 14,4 → 11,4 | 11,0 → 10,1 | 16,6 → 15,4 |
| Fanstimmung je Vereinswoche (Ø) | 52,1 → 56,8 | 52,8 → 56,6 | 51,7 → 55,1 |
| Fanstimmung: Streuung über Vereinswochen | 16,7 → 13,6 | 14,4 → 11,4 | 12,8 → 10,6 |
| Sponsorenstimmung je Vereinswoche (Ø) | 63,2 → 66,1 | 60,8 → 63,6 | 60,1 → 61,7 |
| Vertrauen des Vorstands je Vereinswoche (Ø) | 62,8 → 65,5 | 58,0 → 61,5 | 57,0 → 56,7 |
| Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%) | 9 / 18 / 38 → 4 / 15 / 44 | 14 / 25 / 28 → 9 / 20 / 38 | 14 / 25 / 30 → 10 / 27 / 25 |
| Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | 0,00 → 0,00 | 0,00 → 0,00 | 0,00 → 0,00 |
| Vereine mit Auftrag des Vorstands in der Saison (%) | 20,4 → 18,4 | 29,6 → 31,6 | 31,3 → 33,0 |
| Trainerwechsel je Liga und Saison (14 Teams) | 0,00 → 1,57 | 0,00 → 1,29 | 0,00 → 1,54 |
| Anlässe je Verein und Monat (alle, mit stillen) | 5,39 → 4,96 | 5,62 → 5,28 | 4,91 → 4,97 |
| Pressekonferenzen je Verein und Saison | 0,00 → 0,22 | 0,00 → 0,39 | 0,00 → 0,72 |
| Verletzungen je Team und Saison | 19,6 → 20,0 | 23,7 → 23,3 | 24,6 → 24,8 |
| Kondition im März | 77,0 → 76,9 | 73,8 → 74,0 | 71,8 → 71,8 |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 133 | 10,2 | 101,7 | -1 | 19,5 | 21 | 5 (von 21) | 19,5 | 18 |
| alle | mittel | 133 | 8,2 | 101,2 | 8 | 13,5 | 19 | 13 (von 15) | 21,8 | 19 |
| alle | schwach | 112 | 6,8 | 102,4 | 7 | 8,0 | 21 | 0 (von 5) | 21,4 | 20 |
| 1 | gut | 35 | 12,4 | 122,8 | 7 | 17,1 | 26 | 0 (von 6) | 31,4 | 19 |
| 1 | mittel | 35 | 11,0 | 123,2 | 13 | 11,4 | 21 | 33 (von 3) | 28,6 | 20 |
| 1 | schwach | 28 | 10,2 | 125,6 | 13 | 10,7 | 19 | 0 (von 2) | 32,1 | 23 |
| 2 | gut | 35 | 10,9 | 104,0 | 6 | 14,3 | 22 | 0 (von 5) | 22,9 | 22 |
| 2 | mittel | 35 | 8,6 | 102,8 | -0 | 22,9 | 16 | 13 (von 8) | 14,3 | 25 |
| 2 | schwach | 28 | 7,1 | 104,2 | 6 | 7,1 | 16 | 0 (von 2) | 21,4 | 21 |
| 3 | gut | 63 | 8,5 | 88,6 | -10 | 23,8 | 18 | 10 (von 10) | 11,1 | 13 |
| 3 | mittel | 63 | 6,4 | 88,1 | 9 | 9,5 | 21 | 0 (von 4) | 22,2 | 16 |
| 3 | schwach | 56 | 5,0 | 89,9 | 5 | 7,1 | 25 | 0 (von 1) | 16,1 | 18 |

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
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,4 | 1,4 | 0,5 |
| Ehrungen des Mäzens | 0,0 | 0,0 | 0,0 |
| Benefizspiele / Kindertage in der Krise | 0,0 | 0,0 | 0,0 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,5 | 1,0 | 1,5 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 0 | 100 | 100 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise – · Saisonziel – · Sommer –. Abfindungen im Sommer sind nicht gemessen.

## KI-Maßnahmen (E3.52/E3.53): Stand p7-fans-vorstand+ruhe-grundlinie+fans-ziel+ki-massnahmen

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 133 | 10,0 | 101,2 | 11 | 6,8 | 19 | 0 (von 6) | 27,1 | 20 |
| alle | mittel | 133 | 8,8 | 103,6 | 11 | 8,3 | 13 | 13 (von 8) | 27,1 | 20 |
| alle | schwach | 112 | 6,6 | 100,1 | 10 | 8,0 | 14 | 14 (von 7) | 25,9 | 18 |
| 1 | gut | 35 | 12,3 | 122,7 | 24 | 2,9 | 6 | 0 (von 1) | 45,7 | 23 |
| 1 | mittel | 35 | 11,4 | 125,7 | 21 | 5,7 | 21 | 0 (von 2) | 37,1 | 27 |
| 1 | schwach | 28 | 9,6 | 122,6 | 15 | 3,6 | 13 | 0 (von 1) | 35,7 | 23 |
| 2 | gut | 35 | 10,8 | 103,7 | 10 | 11,4 | 18 | 0 (von 3) | 28,6 | 21 |
| 2 | mittel | 35 | 10,2 | 106,2 | 7 | 11,4 | 12 | 0 (von 4) | 22,9 | 14 |
| 2 | schwach | 28 | 7,4 | 103,4 | 22 | 3,6 | 6 | 0 (von 1) | 42,9 | 17 |
| 3 | gut | 63 | 8,3 | 88,0 | 5 | 6,3 | 24 | 0 (von 2) | 15,9 | 14 |
| 3 | mittel | 63 | 6,6 | 89,9 | 7 | 7,9 | 11 | 50 (von 2) | 23,8 | 19 |
| 3 | schwach | 56 | 4,7 | 87,3 | 2 | 12,5 | 16 | 20 (von 5) | 12,5 | 14 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,0 | 0,3 | 0,3 |
| Trainerwechsel: Saisonziel verfehlt | 1,6 | 1,0 | 1,2 |
| Trainerwechsel: Sommer | 0,1 | 2,0 | 1,5 |
| Abfindungen Trainer in der Saison (T€) | 60 | 48 | 23 |
| Wechsel in der Saison: passende Nachfolger Ø | 9,1 | 10,1 | 11,3 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | 0,3 | -0,2 | 0,7 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -1,3 | -0,9 | -0,5 |
| Vereinswochen, in denen der Vorstand wechseln will | 0,7 | 0,7 | 1,2 |
| davon ohne passenden Nachfolger | 0,0 | 0,0 | 0,3 |
| Freie Cheftrainer am Saisonende (Welt) | 28 | 28 | 28 |
| Trennungen von Unruhestiftern | 0,7 | 0,3 | 0,1 |
| Abfindungen Unruhestifter (T€) | 50 | 2 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 1,7 | 0,0 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,0 | 0,2 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,7 | 0,6 | 1,8 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,1 | 0,6 | 0,3 |
| Kapitänswechsel mit Wirkung | 1,1 | 0,6 | 1,0 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,4 | 0,9 | 0,5 |
| Ehrungen des Mäzens | 0,0 | 0,0 | 0,2 |
| Benefizspiele / Kindertage in der Krise | 7,0 | 10,9 | 8,1 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,4 | 1,3 | 1,5 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 0 | – | 50 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 67 % (von 6) · Saisonziel 38 % (von 34) · Sommer 17 % (von 35). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
