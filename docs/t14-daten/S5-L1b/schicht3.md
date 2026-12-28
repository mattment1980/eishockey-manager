# T-14 Schicht 3 – Ergebnistabellen je Kette

Stand Basis: 1 Welten × 5 Saisons, davon die ersten 1 nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.

## Größe

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A1–A4, A30 | Wirkung je Größe und je Zug in Stärkepunkten | ohne Ziel – Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json | M3a | M3a | M3a | |
| A7 | Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14) | ohne Ziel – Abstand mit dem Labor-Wert aus M3a ausrechnen | 62,5 % | 60,5 % | 66,6 % | |
| A7/A28 | Tagesstärke minus Nennstärke je Team-Spiel (Ø) (Pkt) | ohne Ziel – Information | 0,20 | 0,07 | 0,09 | |
| A26 | Würfeltabelle gegen Engine | ohne Ziel – M3f (`simlab eichen`, gepaart) | M3f | M3f | M3f | |
| A35 | Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1) | ohne Ziel – Raster wie P-22 E7; Verteilung ohne Ziel | 0 / 0 / 14 / 86 | 0 / 30 / 54 / 16 | 35 / 46 / 17 / 2 | |

## Kopplung Erfolg ↔ Zustand

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A8 | Form der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 6.5 / 6.2 | 4.8 / 9.6 | 4.2 / 3.5 | |
| A8 | Form der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 49.8 (13.1) | 48.2 (13.6) | 50.0 (10.9) | |
| A9 | Moral der Aufgestellten: über 70 / unter 30 | ohne Ziel – ohne Ziel (E3.6) | 35.5 / 0.4 | 20.5 / 1.0 | 13.2 / 1.5 | |
| A9 | Moral der Aufgestellten: Ø (Streuung) | ohne Ziel – ohne Ziel (E3.6) | 65.5 (11.9) | 60.3 (12.1) | 57.5 (11.4) | |
| A9 (K3.3) | Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16) | höchstens 10 | 8,87 % 🟢 | 3,26 % 🟢 | 1,53 % 🟢 | |
| A9 (E3.34–37) | Team-Spieltage mit Tagesstärke über Nennstärke ≥ 0.3 / 0.4 / 0.5 / 0.6 / 0.8 / 1 | ohne Ziel – Information (Ziel nach dem Punkt „Wirkung“) | 33.1 / 25.7 / 18.7 / 8.9 / 3.3 / 1.0 | 18.4 / 12.3 / 7.6 / 3.3 / 1.4 / 0.1 | 17.2 / 10.3 / 6.0 / 1.5 / 0.3 / 0.1 | |
| A9 (E3.34–37) | Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø) | ohne Ziel – Information | 65.5 / 49.8 / 72.3 | 60.3 / 48.2 / 67.6 | 57.5 / 50.0 / 65.2 | |
| A9 (E3.34–37) | Team-Spieltage mit Mannschaftsschnitt Moral ≥ 75 / Form ≥ 60 / Fitness ≥ 78 | ohne Ziel – Information | 10.7 / 11.7 / 5.3 | 2.5 / 7.0 / 2.8 | 0.8 / 5.7 / 2.9 | |
| A9 (E3.38) | Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs | ohne Ziel – Information: stabil ±0,3 (E3.39) | 11.74 / 11.72 / 11.74 / 11.79 | 9.32 / 9.62 / 9.52 / 9.62 | 8.08 / 7.96 / 7.95 / 8.08 | |
| A9 (E3.35) | Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max | ohne Ziel – Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information) | 54.1 / 58.9 / 64.1 / 69.3 / 78.4 | 51.4 / 56.4 / 60.9 / 65.3 / 72.2 | 45.8 / 53.6 / 58.4 / 64.5 / 68.6 | |
| A9 (E3.41) | Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil) | ohne Ziel – Information (KI baut die Heimkabine zuerst) | 0 / 4 / 79 / 18 | 5 / 71 / 23 / 0 | 89 / 11 / 0 / 0 | |
| A9 (E3.34) | Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams) | 2 bis 3 | 2,75 🟢 | 1,00 🔴 | 0,27 🔴 | |
| A12 (K3.8) | Kippende Vereine je Liga und Saison (14 Teams) | 1 bis 2 | 1,00 🟢 | 2,75 🔴 | 1,88 🟢 | |
| A12 (E3.61) | Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz) | höchstens 0.55 – „höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert | 0,59 🟡 | 0,59 🟡 | 0,59 🟡 | |
| A12 (K3.8) | Gut gebaute unter den Kippern | ohne Ziel – Information; Ziel ersetzt durch das Krisenrisiko (E3.61) | 75,0 % | 36,4 % | 21,4 % | |
| A12 | Anteil „gut gebaut“ an allen Vereinen | ohne Ziel – Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10) | 62,5 % | 53,6 % | 35,6 % | |
| A12 (K3.8) | Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10) | ohne Ziel – Information; Ziel ersetzt durch „keine neue Krise“ (E3.56) | 25,0 % | 0,00 % | 22,2 % | |
| A12 (E3.56) | Gekippte Vereine ohne neue Krise in der Folgesaison | 70 bis 100 | 50,0 % 🔴 | 42,9 % 🔴 | 57,1 % 🔴 | |
| A12 | Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß) | ohne Ziel – Information | 0,00 % | 0,00 % | 0,00 % | |
| A13 (K3.9) | Euphorie-Phasen je Liga und Saison (14 Teams) | mind. 1 | 5,00 🟢 | 2,00 🟢 | 2,69 🟢 | |
| A13 (K3.9) | Euphorie-Phasen mit mindestens 20 Wochen (je Saison gezählt) | ohne Ziel – Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026) | 55,0 % | 62,5 % | 25,0 % | |
| A12 | Krisen-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 75 / 33 / 0 / 0 / 0 | 71 / 9 / 0 / 0 / 0 | 69 / 40 / 40 / 22 / 0 | |
| A12 | Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 4 / 2 / 26 | 14 / 11 / 23 | 13 / 8 / 59 | |
| A13 | Euphorie-Phasen ≥ 10 / 20 / 30 / 40 / 60 Spielwochen (über den Sommer gezählt) | ohne Ziel – Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026) | 88 / 64 / 42 / 25 / 8 | 86 / 67 / 50 / 33 / 17 | 76 / 31 / 20 / 13 / 0 | |
| A13 | Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen) | ohne Ziel – Information; nicht beendet = am Ende der Messung noch offen | 16 / 12 / 72 | 7 / 5 / 66 | 18 / 15 / 52 | |
| A12 | Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 0,00 % 🟢 | 0,00 % 🟢 | 22,2 % 🔴 | |
| A12 | Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A13 | Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt) | höchstens 10 | 25,0 % 🔴 | 33,3 % 🔴 | 13,3 % 🔴 | |
| A13 | Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt) | höchstens 5 | 8,33 % 🔴 | 16,7 % 🔴 | 0,00 % 🟢 | |
| A20 | Längste Sieges- / Niederlagenserie je Liga und Saison (Ø) | ohne Ziel – ohne Ziel (E3.3) | 10.5 / 12.5 | 9.5 / 10.0 | 12.0 / 10.8 | |
| A20 | Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall) | ohne Ziel – ohne Ziel (E3.3) | 0,74 | 0,75 | 0,77 | |
| A31 | Ø Moral zum Saisonstart | 45 bis 55 | 52,4 🟢 | 48,5 🟢 | 45,9 🟢 | |
| A31 | Ø Form zum Saisonstart | 45 bis 55 | 49,7 🟢 | 49,5 🟢 | 49,6 🟢 | |
| A31 | Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,84 🟢 | 0,11 🟢 | 0,42 🟢 | |
| A31 | Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison) (Pkt) | -3 bis 3 | 0,30 🟢 | 0,16 🟢 | 0,04 🟢 | |
| A39 | Playoff-Serien: Außenseiter mit besserem Zustand gewinnt | ohne Ziel – nur Information, Band → Schicht 4 | 38 (von 21) | 54 (von 26) | 45 (von 22) | |

## Kabine

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A10 | Freundschaften je Verein (Saisonende) | ohne Ziel – „einige“ (R21) | 26,4 | 19,3 | 17,1 | |
| A10 (K3.5) | Feindschaften je Verein (Saisonende) | 1 bis 2 | 0,79 🟡 | 1,54 🟢 | 2,34 🟡 | |
| A10 (K3.5) | Beste Freunde (Paare) je Verein | höchstens 2 | 0,38 🟢 | 0,23 🟢 | 0,14 🟢 | |
| A10 (O-54) | Vereins-Saisons mit zwei Lagern | 7 bis 21 – R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte | 7,14 % 🟢 | 3,57 % 🟡 | 10,6 % 🟢 | |
| A11 (K3.4) | Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80) | höchstens 5 | 0,00 % 🟢 | 0,00 % 🟢 | 0,00 % 🟢 | |
| A38 | Median der Kabinenstimmung (Ø der Saisons) | mind. 0.001 – „meist leicht positiv“ (R21) | 7,26 🟢 | 3,52 🟢 | 3,16 🟢 | |
| A14 (K3.5) | Anlässe mit Handlung je Verein und Monat | 1 bis 3 – R21, b3a: ohne die stillen | 1,71 🟢 | 2,19 🟢 | 2,06 🟢 | |
| A14 | Alle Anlässe einschließlich der stillen je Verein und Monat | ohne Ziel – Information | 4,96 | 5,50 | 4,95 | |
| A16 (K3.5) | Fanlieblinge je Verein (Ø) | höchstens 2 | 1,00 🟢 | 0,68 🟢 | 0,51 🟢 | |
| A16 | Fanlieblinge, höchster Verein | ohne Ziel – Information | 4,00 | 3,00 | 4,00 | |
| A17 | Gegenmittel der KI je Verein und Saison | ohne Ziel – ohne Ziel (E3.6) | familienausflug 0.82 · gespraech 4.21 · maezenAbend 0.02 · motivationscoach 0.02 · pressekonferenz 0.30 · psyClubs 0.48 · teamEvent 0.05 · teamabendP12 1.89 · unruhestifterAufgeloest 0.02 | familienausflug 0.39 · gespraech 4.34 · pressekonferenz 0.73 · psyClubs 0.27 · teamEvent 0.02 · teamabendP12 1.25 | familienausflug 0.19 · gespraech 2.96 · motivationscoach 0.01 · pressekonferenz 0.72 · psyClubs 0.12 · teamabendP12 0.48 | |
| A18 | Trainerwechsel je Liga und Saison (14 Teams) | ohne Ziel – ohne Ziel (E3.3) | 1,50 | 1,75 | 1,75 | |
| A36 (O-54) | Unruhestifter (Spieler) je Liga und Saison (14 Teams) | höchstens 2 – heute „nie“ (O-54): 0 über alle Saisons ist ein Befund | 0,75 🟢 | 0,25 🟢 | 0,54 🟢 | |
| A36 | Auflösungen von Unruhestiftern durch die KI je Liga und Saison | ohne Ziel – ohne Ziel (E3.9) | 0,25 | 0,00 | 0,00 | |
| A37 | Wechselwünsche je Verein (Saisonende) | ohne Ziel – Information, Grundlinie für Schicht 5 | 0,61 | 2,38 | 1,47 | |
| A37 (O-65) | Wechselwünsche, höchster Verein | ohne Ziel – Ausreißer über 20 melden (O-65) | 10,0 | 15,0 | 19,0 | |

## Fans, Vorstand und KI-Maßnahmen

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A41 | Fanstimmung je Vereinswoche: Ø (Streuung) | ohne Ziel – S3-15, S3-21, S3-23 | 58.1 (12.6) | 56.5 (12.7) | 56.4 (10.5) | |
| A42 | Vertrauen des Vorstands je Vereinswoche (Ø) | ohne Ziel – S3-16, S3-17, S3-19 | 63,1 | 55,7 | 57,9 | |
| A42 | Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 | ohne Ziel – wie oben | 4 / 16 / 32 | 9 / 26 / 21 | 11 / 21 / 28 | |
| A43 | Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum) | ohne Ziel – V3 der Gegenprüfung; vor der Saisonbilanz gemessen | 7,14 % | 14,3 % | 15,4 % | |
| A44 | Vereine mit Auftrag des Vorstands in der Saison | ohne Ziel – Information | 28,6 % | 39,3 % | 30,8 % | |
| A44 | Wechsel an der Vereinsspitze je Liga und Saison (14 Teams) | ohne Ziel – Information | 0,00 | 0,00 | 0,00 | |
| A45 | Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer | ohne Ziel – S3-24 | 0.5 / 1.0 / 0.8 | 0.3 / 1.5 / 1.3 | 0.7 / 1.1 / 0.5 | |
| A46 | Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison | ohne Ziel – S3-25; stabil um 20 wäre erwartet | 22 / 28 | 22 / 28 | 22 / 28 | |
| A47 | Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison | ohne Ziel – S3-27 | 1.6 / 0.3 | 1.9 / 1.3 | 1.4 / 0.9 | |
| A48 | Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison | ohne Ziel – S3-29 | 0.3 / 7.5 | 0.0 / 16.3 | 0.0 / 13.1 | |
| A49 | Schwere Zufallsereignisse je Verein und Saison | ohne Ziel – S3-22; erwartet ≈ 0,33 (E3.49) | 0,45 | 0,29 | 0,19 | |

## Belastung

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A19 | P-25 Fitness am Spieltag (Kondition × Frische) | 72 bis 76 / 68 bis 72 / 65 bis 69 | 72,3 🟢 | 67,6 🟡 | 65,2 🟢 | |
| A19 | P-25 Frische am Spieltag (Ø) | 88 bis 93 | 90,8 % 🟢 | 88,6 % 🟢 | 87,9 % 🟡 | |
| A19 | P-25 Zuspitzen: Frische über dem Saisonschnitt (Pkt) | 2 bis 4 | 1,48 🔴 | -0,20 🔴 | 0,28 🔴 | |
| A19 | P-25 Aufgestellte mit Frische im roten Bereich | höchstens 5 | 2,08 % 🟢 | 5,84 % 🟡 | 7,30 % 🔴 | |
| A19 | P-25 Kondition im März | 75 bis 79 / 72 bis 76 / 70 bis 74 | 76,9 🟢 | 73,7 🟢 | 71,3 🟢 | |
| A21 | Verletzungen pro Team und Saison | 12 bis 30 | 20,7 🟢 | 24,1 🟢 | 24,8 🟢 | |
| A21 | P-25 Verletzte je Team gleichzeitig | 1 bis 2 | 1,21 🟢 | 1,63 🟢 | 1,86 🟢 | |
| A21 | P-25 Spieltage mit vier und mehr Verletzten | höchstens 12 | 5,01 % 🟢 | 8,50 % 🟢 | 12,5 % 🟡 | |
| A25 | P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein (T€) | höchstens 350 | 28,3 🟢 | 26,1 🟢 | 16,6 🟢 | |
| A22 (K3.14) | Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten | höchstens 10 | 2,18 % 🟢 | 2,76 % 🟢 | 1,50 % 🟢 | |
| A22 | Vielspieler: Zuwachs letzte minus erste gezählte Saison (Pp) | ohne Ziel – „wächst nicht“ (O-59) | -0,72 | 1,08 | 0,02 | |
| A22 (F12) | Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14) | 85 bis 88 / 82 bis 85 / 81 bis 84 – E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31 | 86,1 % 🟢 | 83,0 % 🟢 | 81,1 % 🟢 | |
| A22 | Frische der Vielspieler vor dem Spiel, alle Vereine | ohne Ziel – Information: besseres Personal hält frischer (E3.31) | 86,1 % | 82,9 % | 81,2 % | |
| A32 | Vereine mit Kurzlager je Saison; Lager je Art | ohne Ziel – ohne Ziel (E3.9) | 46 % · team 40 | 34 % · team 31 | 22 % · team 38 | |
| A32 | Verletzungen während eines Kurzlagers je Liga und Saison | ohne Ziel – selten | 0,75 | 0,25 | 0,67 | |
| A34 | Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele) | ohne Ziel – selten (E3.9) | 0,95 | 1,74 | 1,80 | |
| A3 | Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung) (Pp) | ohne Ziel – ohne Ziel (E3.11, L4) | 1,44 | 1,51 | 1,45 | |

## Sommer

| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |
|---|---|---|---|---|---|---|
| A31 | Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart | ohne Ziel – ohne Ziel (E3.8) | 64.3 / 84.4 | 65.7 / 82.9 | 65.4 / 79.5 | |
| A33 | Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende | ohne Ziel – ohne Ziel (E3.9) | 84.4 / 92.7 / 95.6 | 82.9 / 91.0 / 94.5 | 79.5 / 88.6 / 92.4 | |

## Spielbild der Welt (A27, Bänder aus Schicht 2)

51 Zeile(n) außerhalb des Ziels:

| Kennzahl | Liga | Wert | Ziel | Ampel |
|---|---|---|---|---|
| Tore pro Spiel | Liga 2 | 5,31 | 5.7 bis 6.4 | gelb |
| Spiele mit 10+ Toren | Liga 1 | 10,06 | höchstens 10 | gelb |
| Spiele mit Verlängerung | Liga 2 | 25,05 | 20 bis 25 | gelb |
| Spiele mit einem Tor Unterschied | Liga 2 | 50,61 | 41 bis 47 | rot |
| Spiele mit 3+ Toren Unterschied | Liga 1 | 32,62 | 33 bis 39 | gelb |
| Spiele mit 3+ Toren Unterschied | Liga 2 | 27,35 | 33 bis 39 | rot |
| Spiele mit 3+ Toren Unterschied | Liga 3 | 32,13 | 33 bis 39 | gelb |
| Torhüterwechsel | Liga 2 | 5,82 | 6 bis 12 | gelb |
| Fangquote der Torhüter (Ligaschnitt) | Liga 1 | 90,10 | 90.2 bis 91 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 1 | 62,51 | 64 bis 66 | gelb |
| Siegchance bei +1 Stärkepunkt | Liga 2 | 60,51 | 64 bis 66 | rot |
| Siegchance bei +1 Stärkepunkt | Liga 3 | 66,59 | 64 bis 66 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 1 | 82,26 | 85 bis 88 | gelb |
| Siegchance bei +3 Stärkepunkten | Liga 2 | 78,25 | 85 bis 88 | rot |
| Siegchance bei +3 Stärkepunkten | Liga 3 | 88,79 | 85 bis 88 | gelb |
| Punkte/Spiel: Erster minus Letzter | Liga 1 | 1,56 | 1 bis 1.5 | gelb |
| Saisons mit Schlusslicht ab 0,7 Punkten je Spiel | Liga 1 | 50,00 | 70 bis 100 | rot |
| Schussversuche je Team und Spiel | Liga 2 | 48,28 | 50 bis 54 | gelb |
| Schüsse aufs Tor je Team und Spiel | Liga 2 | 27,29 | 30 bis 32 | rot |
| Anteil aufs Tor an den Schussversuchen | Liga 1 | 57,66 | 53 bis 57 | gelb |
| Geblockte Schüsse je Team und Spiel | Liga 1 | 8,36 | 9 bis 10.5 | rot |
| Geblockte Schüsse je Team und Spiel | Liga 2 | 8,79 | 9 bis 10.5 | gelb |
| Kleine Strafen je Team und Spiel | Liga 1 | 3,31 | 3.4 bis 4 | gelb |
| Kleine Strafen je Team und Spiel | Liga 2 | 2,89 | 3.6 bis 4 | rot |
| Kleine Strafen je Team und Spiel | Liga 3 | 3,46 | 3.6 bis 4 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 2 | 2,87 | 3.1 bis 3.3 | gelb |
| Überzahl-Gelegenheiten je Team und Spiel | Liga 3 | 3,42 | 3.1 bis 3.3 | gelb |
| Überzahlquote (Liga) | Liga 2 | 17,50 | 19 bis 22 | rot |
| Anteil Überzahltore an allen Toren | Liga 2 | 18,97 | 20 bis 23 | gelb |
| Vorlagen je Tor | Liga 1 | 1,60 | 1.65 bis 1.8 | gelb |
| Vorlagen je Tor | Liga 2 | 1,60 | 1.65 bis 1.75 | gelb |
| Vorlagen je Tor | Liga 3 | 1,60 | 1.65 bis 1.75 | gelb |
| Anteil der Tore von Verteidigern | Liga 1 | 14,87 | 15 bis 19 | gelb |
| Anteil der Tore von Verteidigern | Liga 2 | 16,94 | 14 bis 16 | rot |
| Topscorer, Punkte (52 Spiele) | Liga 2 | 60,60 | 65 bis 80 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 1 | 61,98 | 47 bis 57 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 2 | 51,50 | 57 bis 64 | rot |
| Ø Punkte der Top 10 (52 Spiele) | Liga 3 | 54,04 | 57 bis 64 | gelb |
| Spieler mit 50+ Punkten (14 Teams) | Liga 1 | 14,20 | 3 bis 10 | rot |
| Spieler mit 50+ Punkten (14 Teams) | Liga 2 | 6,20 | 8 bis 19 | gelb |
| Spieler mit 40+ Punkten (14 Teams) | Liga 2 | 17,20 | 28 bis 33 | rot |
| Spieler mit 40+ Punkten (14 Teams) | Liga 3 | 23,32 | 28 bis 33 | rot |
| Torjäger, Tore (52 Spiele) | Liga 2 | 30,20 | 35 bis 38 | rot |
| Torjäger, Tore (52 Spiele) | Liga 3 | 33,71 | 35 bis 38 | gelb |
| Spieler mit 20+ Toren (14 Teams) | Liga 1 | 21,60 | 12 bis 19 | rot |
| Spieler mit 20+ Toren (14 Teams) | Liga 2 | 10,80 | 18 bis 22 | rot |
| Bester Verteidiger, Punkte (52 Spiele) | Liga 3 | 40,15 | 44 bis 56 | rot |
| Spiele mit Penaltyschießen | Liga 2 | 11,15 | 7 bis 10 | rot |
| Bullys je Spiel | Liga 2 | 53,91 | 57 bis 60 | rot |
| Zu-null-Spiele (Anteil Torhüter-Spiele) | Liga 2 | 7,39 | 5 bis 7 | gelb |
| Eiszeit Stürmer, Ø der Top 3 (min) | Liga 1 | 22,84 | 20 bis 22 | gelb |

## KI-Maßnahmen (E3.52/E3.53): Stand Basis

Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.

| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |
|---|---|---|---|---|---|---|---|---|---|---|
| alle | gut | 76 | 10,4 | 98,9 | -1 | 22,4 | 17 | 0 (von 10) | 18,4 | 20 |
| alle | mittel | 76 | 8,7 | 99,1 | 7 | 7,9 | 18 | 33 (von 3) | 15,8 | 17 |
| alle | schwach | 64 | 7,2 | 98,8 | 10 | 9,4 | 15 | 0 (von 3) | 26,6 | 23 |
| 1 | gut | 20 | 12,8 | 120,4 | 18 | 5,0 | 26 | – (von 0) | 40,0 | 22 |
| 1 | mittel | 20 | 11,6 | 123,2 | 6 | 10,0 | 14 | 0 (von 1) | 10,0 | 21 |
| 1 | schwach | 16 | 10,3 | 122,4 | 26 | 6,3 | 13 | 0 (von 1) | 43,8 | 24 |
| 2 | gut | 20 | 10,9 | 99,8 | -2 | 30,0 | 13 | 0 (von 5) | 15,0 | 25 |
| 2 | mittel | 20 | 9,4 | 99,8 | 3 | 10,0 | 18 | – (von 0) | 5,0 | 21 |
| 2 | schwach | 16 | 7,9 | 100,4 | 5 | 18,8 | 14 | 0 (von 2) | 25,0 | 23 |
| 3 | gut | 36 | 8,9 | 86,5 | -12 | 27,8 | 19 | 0 (von 5) | 8,3 | 12 |
| 3 | mittel | 36 | 6,6 | 85,3 | 9 | 5,6 | 21 | 50 (von 2) | 25,0 | 15 |
| 3 | schwach | 32 | 5,3 | 86,2 | 6 | 6,3 | 17 | – (von 0) | 18,8 | 21 |

| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Trainerwechsel: Krise | 0,5 | 0,3 | 0,7 |
| Trainerwechsel: Saisonziel verfehlt | 1,0 | 1,5 | 1,1 |
| Trainerwechsel: Sommer | 0,8 | 1,3 | 0,5 |
| Abfindungen Trainer in der Saison (T€) | 75 | 34 | 29 |
| Wechsel in der Saison: passende Nachfolger Ø | 6,7 | 11,1 | 12,2 |
| Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können) | -0,2 | 0,3 | 0,2 |
| Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø | -0,8 | -0,3 | 0,1 |
| Vereinswochen, in denen der Vorstand wechseln will | 1,3 | 2,0 | 0,7 |
| davon ohne passenden Nachfolger | 0,0 | 0,0 | 0,1 |
| Freie Cheftrainer am Saisonende (Welt) | 25 | 25 | 25 |
| Trennungen von Unruhestiftern | 0,3 | 0,0 | 0,0 |
| Abfindungen Unruhestifter (T€) | 43 | 0 | 0 |
| Trennung scheitert an: nur geschützte Spieler (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Geld (Vereinswochen) | 2,5 | 0,0 | 0,7 |
| Trennung scheitert an: Eskalationsstufe (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Trennung scheitert an: Mindestbesetzung (Vereinswochen) | 0,0 | 2,0 | 0,0 |
| Trennung scheitert an: Pause seit der letzten (Vereinswochen) | 0,0 | 0,0 | 0,0 |
| Kapitänswechsel mit Wirkung | 0,3 | 1,3 | 0,9 |
| Kapitäne, die die Kabine um mehr als 1 Punkt drücken | 0,3 | 0,5 | 1,3 |
| Ehrungen des Mäzens | 0,3 | 0,0 | 0,0 |
| Benefizspiele / Kindertage in der Krise | 7,5 | 16,3 | 13,1 |
| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | 1,6 | 1,9 | 1,4 |
| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | 90 | – | 100 |

Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise 88 % (von 8) · Saisonziel 56 % (von 18) · Sommer 17 % (von 12). Abfindungen im Sommer sind nicht gemessen.

## Nicht geprüft

- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.
- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.
