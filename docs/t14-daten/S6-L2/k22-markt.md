# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund an Plätzen, die am 1. September frei sind | Budget 62,1 %; Budget 62,1 % von 2472 | ohne Ziel (A-126) | Info |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 40,8 % von 24741 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,1 / 0,2 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 225 | 69 | 27 |
| Spitze (oberste 15 %) | 491 | 151 | 56 |
| Stamm | 248 | 74 | 27 |
| Ergänzung (untere 30 %) | 55 | 21 | 13 |
| höchstes Gehalt je Verein | 619 | 197 | 73 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 51 / 48 / 1 | 48 / 52 / 0 | 52 / 48 / 1 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 58 / 37 / 5 | 58 / 37 / 5 | 59 / 36 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | ohne Ziel (Richtwert 24 bis 28) | 25,3 (Info, 1.540 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | ohne Ziel (Richtwert 6 bis 10) | 8,17 (Info, 1.540 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | ohne Ziel | 78,4 (Info, 37 Fälle) | 83,7 (Info, 43 Fälle) | 36,4 (Info, 66 Fälle) | A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | ohne Ziel | 0,24 (Info) | 0,22 (Info) | 0,17 (Info) | A6; ohne Ziel, es zählen die Punkte (A-107) |
| 15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele | 3 bis 8 | 5,35 (grün) | 4,82 (grün) | 3,89 (grün) | A6, A-107; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.85 bis 1.2 | 1,01 (grün, schlechteste Welt 0,88) | 0,91 (gelb, schlechteste Welt 0,77) | 1,02 (grün, schlechteste Welt 0,77) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,02 (Info, schlechteste Welt 1,13) | 0,93 (Info, schlechteste Welt 0,80) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,03 (Info, schlechteste Welt 1,26) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,99 (Info, schlechteste Welt 0,92) | 0,90 (Info, schlechteste Welt 0,80) | 1,00 (Info, schlechteste Welt 0,86) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,00 (Info, schlechteste Welt 1,14) | 0,91 (Info, schlechteste Welt 0,78) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,01 (Info, schlechteste Welt 0,85) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | 0,84 (Info, schlechteste Welt 0,76) | 0,94 (Info, schlechteste Welt 0,83) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | 1,10 (Info, schlechteste Welt 1,21) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,12 (Info, schlechteste Welt 1,24) | 1,02 (Info, schlechteste Welt 0,91) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,06 (Info, schlechteste Welt 1,15) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | ohne Ziel (Richtwert 0.9 bis 1.1) | 1 (Info, 25.521 Fälle) | 1 (Info, 23.820 Fälle) | 1 (Info, 40.735 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,04 (Info, 23.864 Fälle) | 1,02 (Info, 22.207 Fälle) | 1,00 (Info, 38.059 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | ohne Ziel (Richtwert höchstens 25) | 8,69 (Info, 25.521 Fälle) | 10,7 (Info, 23.820 Fälle) | 16,7 (Info, 40.735 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 94 bis 100 | 98,8 (grün, 1.540 Fälle) | 98,3 (grün, 1.540 Fälle) | 96,0 (grün, 2.860 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | ohne Ziel (Richtwert 70 bis 100) | 80,7 (Info, 1.540 Fälle) | 82,3 (Info, 1.540 Fälle) | 75,1 (Info, 2.860 Fälle) | K7, A-106; die Vereine warten bewusst auf fallende Forderungen |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | ohne Ziel (Richtwert höchstens 1) | 0,43 (Info, 1.540 Fälle) | 0,65 (Info, 1.540 Fälle) | 0,32 (Info, 2.858 Fälle) | K10, K32 d; gegen den üblichen Platz desselben Budgetrangs (A-118) |
| Saisons mit abgehängtem Verein (Kader im September mindestens 1,0 unter dem Schnitt der fünf schwächsten anderen) (%) | höchstens 25 | 37,3 (rot, 110 Fälle) | 18,2 (grün, 110 Fälle) | 8,18 (grün, 220 Fälle) | K11, A-128; je Staffel, ohne Saison 1; Ziel gesetzt, kein DEL-Wert |
| Zugeteilte Jugendspieler im Kader am 1. September je Verein | ohne Ziel | 0,07 (Info) | 0,12 (Info) | 0,44 (Info) | A-114 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | ohne Ziel (Richtwert 0.97 bis 1.03) | 1,00 (Info, 1.540 Fälle) | 0,99 (Info, 1.540 Fälle) | 0,99 (Info, 2.860 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,95 (grün, 1.540 Fälle) | 0,95 (grün, 1.540 Fälle) | 0,93 (grün, 2.860 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | ohne Ziel (Richtwert höchstens 5) | -3,29 (Info, 257 Fälle) | -3,38 (Info, 306 Fälle) | -8,39 (Info, 340 Fälle) | K18; kleiner ist erlaubt |
| Mäzenvereine: mehr Monate in Eskalationsstufe 2 als andere, auch mit Zuschuss (Pkt) | ohne Ziel | -3,24 (Info) | -3,74 (Info) | -8,04 (Info) | A-125; die Zeile darüber wählt nach Zahlungen aus |
| Geplante Austausche, die vollzogen werden (%) | ohne Ziel (Richtwert 50 bis 100) | 57,0 (Info, 689 Fälle) | 79,2 (Info, 476 Fälle) | 63,6 (Info, 327 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | ohne Ziel (Richtwert mind. 1) | 3,11 (Info, 393 Fälle) | 2,46 (Info, 377 Fälle) | 1,96 (Info, 208 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | ohne Ziel (Richtwert höchstens 2) | 0,23 (Info, 1.540 Fälle) | 0,35 (Info, 1.540 Fälle) | 0,17 (Info, 2.860 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | ohne Ziel (Richtwert 80 bis 100) | – | 100 (Info, 110 Fälle) | 94,5 (Info, 110 Fälle) | K25 a |
| Absteiger: Spieler im Kader am 1. September | ohne Ziel (Richtwert mind. 24) | – | 25,2 (Info, 110 Fälle) | 24,4 (Info, 110 Fälle) | K25 b, A-114 |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | ohne Ziel (Richtwert höchstens 1) | – | 0 (Info) | 0 (Info) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | ohne Ziel | – | 30 (gelb, 110 Fälle) | 34,5 (rot, 110 Fälle) | K25 d; nur beobachten (Matthias 29.12.2026) |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | ohne Ziel (Richtwert 0.7 bis 1.1) | – | 1,00 (Info, 110 Fälle) | 0,99 (Info, 110 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | ohne Ziel (Richtwert 0.7 bis 1.1) | 0,96 (Info, 110 Fälle) | 0,97 (Info, 110 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | ohne Ziel (Richtwert mind. 0.5) | 0,81 (Info, 2.982 Fälle) | 0,77 (Info, 3.414 Fälle) | 0,74 (Info, 4.836 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | ohne Ziel (Richtwert höchstens 30) | 15,5 (Info, 1.540 Fälle) | 19,4 (Info, 1.540 Fälle) | 13,0 (Info, 2.640 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | ohne Ziel (Richtwert höchstens 1.5) | 0,38 (Info, 1.540 Fälle) | 0,38 (Info, 1.540 Fälle) | 0,26 (Info, 2.640 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | ohne Ziel (Richtwert höchstens 10) | 0,58 (Info, 1.540 Fälle) | 1,04 (Info, 1.540 Fälle) | 0,23 (Info, 2.640 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 35,7 (Info, 22.407 Fälle) | 31,8 (Info, 21.746 Fälle) | 32,7 (Info, 37.305 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | ohne Ziel (Richtwert höchstens 15) | 8,65 (Info, 25.521 Fälle) | 7,78 (Info, 23.820 Fälle) | 9,69 (Info, 40.735 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1.5 | 1,11 (grün, 25.521 Fälle) | 0,61 (grün, 23.820 Fälle) | 0,54 (grün, 40.735 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | ohne Ziel (Richtwert höchstens 1) | 0,02 (Info, 23.338 Fälle) | 0,04 (Info, 23.382 Fälle) | 0,05 (Info, 39.460 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 22,4 (Info, 23.338 Fälle) | 30,8 (Info, 23.382 Fälle) | 27,1 (Info, 39.460 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | ohne Ziel (Richtwert höchstens 3) | 1,10 (Info, 1.540 Fälle) | 1,06 (Info, 1.540 Fälle) | 0,98 (Info, 2.860 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 0.7 | 0,45 (grün) | 0,02 (grün) | 0,01 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons | 3 bis 6 / 5 bis 9 | 4,60 (grün, schlechteste Welt 2,50) | 7,75 (grün, schlechteste Welt 9,50) | – | K37 b; braucht 10 gezählte Saisons |
| Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 48,9 (gelb, 6.945 Fälle) | 56,6 (grün, 465 Fälle) | 50 (zu wenige Fälle, 2 Fälle) | K39 a, A-109; auch ausgestiegene Bieter |
| Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | ohne Ziel | 24,4 (Info, 6.649 Fälle) | 23,5 (Info, 366 Fälle) | – (keine Daten, 0 Fälle) | A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | ohne Ziel (Richtwert höchstens 5) | 4,31 (Info, 1.540 Fälle) | 3,31 (Info, 1.540 Fälle) | 3,00 (Info, 2.860 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 0.5 | 0,16 (grün) | 0,09 (grün) | 0,06 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,13 (Info) | 2,12 (Info) | 3,78 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 3,11 (Info, 400 Fälle) | 1,96 (Info, 400 Fälle) | 1,92 (Info, 400 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 9,68 (Info, 1.540 Fälle) | 17,2 (Info, 1.540 Fälle) | 26,5 (Info, 2.860 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | -0,07 (Info, 15.472 Fälle) | 0,00 (Info, 15.032 Fälle) | -0,04 (Info, 27.655 Fälle) | N1 |
| Eigengewächse unter den 18 Feldspielern (Saisonstart) | 1 bis 3 | 1,47 (grün) | 1,94 (grün) | 1,10 (grün) |  |
| U23-Pflichtplätze leer oder mit Platzhalter (%) | höchstens 2 | 0,05 (grün) | 0,33 (grün) | – |  |
| Vereinsmonate in Sparstufe 1 oder höher (%) | ohne Ziel (Richtwert höchstens 25) / ohne Ziel (Richtwert höchstens 35) / ohne Ziel (Richtwert höchstens 40) | 18,1 (Info) | 27,2 (Info) | 32,3 (Info) | K33 c |
| Vereinsmonate in Sparstufe 2 oder höher (%) | ohne Ziel | 2,82 (grün) | 6,88 (grün) | 8,92 (grün) | nur beobachten (Matthias 29.12.2026) |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,40 (gelb, schlechteste Welt 2,16) | A18 c |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 25 | 22,1 (grün) | L4; Ausland zählt mit |
| Höchstes Gehalt eines Cheftrainers (T€) | höchstens 600 | 389 (grün) | größter Einzelfall des Laufs |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.85 bis 1.15 | 0,90 (grün, schlechteste Welt 0,82) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.85 bis 1.15 | 1,13 (gelb, schlechteste Welt 1,27) | K4 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | ohne Ziel (Richtwert 0.9 bis 1.1) | 0,94 (Info, schlechteste Welt 0,84) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | ohne Ziel (Richtwert 0.9 bis 1.1) | 1,18 (Info, schlechteste Welt 1,33) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,99 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,02 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,01 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,91 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,17 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,87 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 1,00 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | ohne Ziel (Richtwert höchstens 1) | 0,42 (Info) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | ohne Ziel (Richtwert höchstens 5) | 0,31 (Info, 148.181 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 23,4 (Info, 110 Fälle) | L28; kein Platz 0, zu teuer 2572 |
| Stichtage ohne Zusage (%) | ohne Ziel (Richtwert höchstens 10) | 1,85 (Info, 91.776 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | ohne Ziel (Richtwert höchstens 1) | 0 (Info, 5.940 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0 (Info, 0 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,61 (Info, 5.940 Fälle) | K31 d; Lückenfüller aus der eigenen Akademie (A-100) |
| Davon in der Saison durch einen Stärkeren vom Markt ersetzt (%) | ohne Ziel | 74,7 (Info, 3.609 Fälle) | A-100; 267 blieben am Markt |
| Vereine mit mehr als fünf Lückenfüllern am 1. September (%) | ohne Ziel | 1,06 (Info, 5.940 Fälle) | A-100; insgesamt 1544 Lückenfüller |
| Vereinslose am 1. September je Welt | ohne Ziel | 84,5 (Info, 110 Fälle) | A-98 |
| Vereinslose Anfang Dezember je Welt | ohne Ziel | 21,6 (Info, 110 Fälle) | A-98 |
| Neuzugänge Juli: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,97 (Info, 19.943 Fälle) | A-100 |
| Neuzugänge August bis Oktober: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,99 (Info, 8.561 Fälle) | A-100 |
| Neuzugänge November bis Februar: Gehalt ÷ Basispreis (×) | ohne Ziel | 1,02 (Info, 478 Fälle) | A-100 |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 1,08 (Info, 119 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0 (Info, 0 Fälle) | O-120 |
| Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt | ohne Ziel | 1,10 (Info, 73 Fälle) | O-120; längste Strecke 6 Saisons |
| Unter der Kontountergrenze: Saisons in Folge | ohne Ziel (Richtwert höchstens 2) | 2,05 (Info, 790 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 60,6 (Info, 6.663 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | ohne Ziel (Richtwert höchstens 2) | 1,52 (Info) | A21, A-110; nicht das bezahlte Gehalt |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 6.480 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 44.495 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 1.044 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 15.655 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 26.218 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 11.971 Fälle) | K25 f, L29; geprüft: 11971, davon nach der Hauptrunde 2065 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 4.591 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 651 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 309.420 Fälle) | A12 |

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 | Welt 5 | Welt 6 | Welt 7 | Welt 8 | Welt 9 | Welt 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,01 | 3,16 | 3,24 | 3,04 | 3,41 | 3,45 | 3,71 | 3,18 | 3,15 | 3,46 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,47 | 2,73 | 2,23 | 2,30 | 2,19 | 2,33 | 2,55 | 2,45 | 2,46 | 2,19 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,42 | 2,31 | 2,78 | 2,30 | 2,49 | 2,49 | 2,54 | 2,40 | 2,46 | 2,77 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 3,67 | 3,87 | 4,25 | 4,10 | 4,40 | 4,19 | 4,48 | 4,15 | 3,75 | 4,59 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,35 | 3,63 | 2,92 | 3,19 | 3,04 | 3,34 | 3,48 | 3,26 | 3,04 | 2,62 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 4,01 | 3,72 | 4,53 | 3,83 | 4,11 | 4,06 | 4,28 | 3,96 | 4,22 | 4,68 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -0,22 | 8,70 | 8,70 | 12,22 | -7,44 | 0,44 | 0,00 | 2,95 | -11,54 | 6,89 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | 14,89 | 8,16 | -16,91 | -5,35 | -14,36 | -4,00 | -9,72 | -5,54 | -4,05 | -5,77 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -1,81 | -1,16 | -2,45 | 1,23 | -6,01 | 0,01 | 0,96 | -2,13 | -6,14 | -0,68 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -2,33 | -2,42 | 15,79 | 7,78 | -16,34 | -6,69 | -5,57 | -2,93 | -20,35 | -1,20 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -2,09 | 4,46 | -25,22 | -20,96 | -27,83 | -13,37 | -17,48 | -14,68 | -10,47 | -10,06 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -7,03 | -4,23 | -16,59 | -4,10 | -10,75 | -7,56 | -5,18 | -1,87 | -14,42 | -11,91 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | 1,22 | 0,87 | -1,54 | -5,17 | -5,09 | 1,86 | 3,45 | -1,62 | -4,43 | -3,47 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | 7,12 | 5,75 | -0,28 | 5,40 | -4,98 | 1,54 | -1,52 | -8,20 | -3,04 | -9,60 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | 2,13 | 2,67 | -7,27 | -0,88 | 0,83 | 0,31 | -5,47 | -8,47 | -0,35 | 2,70 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,93 | 0,99 | 1,07 | 1,08 | 1,00 | 1,04 | 1,07 | 1,03 | 0,96 | 0,88 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,79 | 1,02 | 0,97 | 0,97 | 0,91 | 0,90 | 0,93 | 1,05 | 0,81 | 0,77 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,01 | 0,96 | 1,07 | 1,12 | 1,02 | 1,10 | 1,09 | 1,07 | 1,01 | 0,77 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,09 | 0,96 | 1,13 | 1,04 | 1,04 | 1,00 | 0,92 | 1,00 | 0,95 | 1,09 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,94 | 0,99 | 1,01 | 0,94 | 0,95 | 0,86 | 0,80 | 1,02 | 0,81 | 0,96 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,98 | 0,95 | 1,26 | 1,11 | 1,01 | 0,95 | 1,12 | 0,98 | 0,97 | 1,04 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,96 | 1,02 | 1,10 | 0,96 | 1,05 | 0,92 | 1,02 | 0,92 | 0,97 | 0,97 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,82 | 1,06 | 0,99 | 0,86 | 0,95 | 0,80 | 0,88 | 0,94 | 0,82 | 0,86 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,04 | 1,00 | 1,09 | 0,99 | 1,06 | 0,97 | 1,03 | 0,96 | 1,01 | 0,86 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,91 | 1,01 | 0,94 | 0,98 | 1,02 | 1,05 | 0,97 | 0,96 | 1,14 | 1,02 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,78 | 1,04 | 0,85 | 0,88 | 0,92 | 0,90 | 0,84 | 0,98 | 0,97 | 0,90 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,91 | 0,95 | 0,92 | 1,08 | 1,06 | 1,11 | 1,09 | 0,94 | 1,18 | 0,85 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,80 | – | 0,88 | 0,76 | 0,86 | 0,84 | 0,80 | 0,99 | 0,80 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 1,02 | 0,83 | 0,97 | 0,88 | 0,96 | 1,03 | 0,93 | 1,01 | 0,99 | 0,83 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – | – | – | – | – | 0,73 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 0,90 | – | – | – | – | – | – | 1,02 | 0,84 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,15 | 1,08 | 1,20 | 1,15 | 1,16 | 1,21 | 1,13 | 1,04 | 1,04 | 0,88 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,12 | 1,09 | 1,12 | 1,10 | 1,23 | 1,07 | 1,12 | 1,09 | 1,07 | 1,24 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 0,96 | 1,12 | 1,01 | 0,99 | 1,11 | 0,92 | 0,97 | 1,11 | 0,91 | 1,10 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,10 | 1,08 | 1,13 | 1,01 | 1,06 | 1,06 | 1,03 | 0,97 | 1,03 | 1,15 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – | – | – | – | – | – | – |
| Verschiedene Meister in 10 Saisons | Liga 1 | 5,50 | 2,50 | 3,00 | 6,00 | 5,00 | 4,00 | 3,50 | 6,50 | 6,00 | 4,00 |
| Verschiedene Meister in 10 Saisons | Liga 2 | 6,00 | 8,00 | 9,50 | 7,00 | 8,00 | 8,50 | 8,50 | 8,00 | 6,50 | 7,50 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,59 | 1,60 | 1,27 | 1,44 | 1,43 | 1,29 | 1,49 | 1,41 | 2,16 | 1,53 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,90 | 0,98 | 1,03 | 0,99 | 0,92 | 0,94 | 0,94 | 0,91 | 0,91 | 0,84 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,23 | 1,12 | 1,10 | 1,10 | 1,12 | 1,23 | 1,23 | 1,14 | 1,16 | 1,33 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,88 | 0,94 | 0,87 | 1,00 | 0,90 | 0,82 | 0,88 | 0,82 | 0,97 | 0,87 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,09 | 1,09 | 1,14 | 0,96 | 1,13 | 1,20 | 1,16 | 1,27 | 1,04 | 1,20 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,2 / 9,1 / 2,0 | 14,2 / 9,1 / 2,1 | 13,8 / 8,8 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 38 | 34 | 29 |
| A15 Neuzugänge je Verein | 8,2 | 8,8 | 10,6 |
| A23 Ausländer je Verein | 9,6 | 4,9 | 2,5 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,12 | 1,03 | 0,89 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,8 |
| A31 Deutsche bis U23 je Verein | 5,3 | 6,5 | 5,9 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 15,0 | 1,0 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 41 | 98 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,5 · 11,7 | 19 · 8,8 · 8,9 | 21 · 6,4 · 6,4 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 94 | 172 | 16,7 | 13,3 | 13,1 |
| Liga 1 | Mitte | 96 | 111 | 12,9 | 12,5 | 12,4 |
| Liga 1 | vier ärmste | 96 | 32 | 6,6 | 11,5 | 11,4 |
| Liga 2 | vier reichste | 96 | 169 | 2,3 | 10,8 | 10,7 |
| Liga 2 | Mitte | 96 | 124 | 0,8 | 10,4 | 10,2 |
| Liga 2 | vier ärmste | 96 | 58 | 0,1 | 9,7 | 9,6 |
| Liga 3 | vier reichste | 96 | 200 | 0,0 | 9,3 | 9,3 |
| Liga 3 | Mitte | 96 | 118 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 95 | 66 | 0,0 | 7,8 | 7,8 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 29 | 36 | 24 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 5 | 6 | 35 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 2 | 1 | 7 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 1 | 0 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 18 | 23 | 28 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 74 | 108 | 133 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 27 | 49 | 52 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 28,7 · 11 | 39,1 · 5 | 84,5 · 4 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 18 | 27 | 32 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 141 / 91 | 137 / 80 | 251 / 119 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 38 · 1,03 | 38 · 1,01 | 67 · 0,98 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 41 · 1,04 | 38 · 1,02 | 19 · 1,04 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 21 · 1,04 | 24 · 1,04 | 14 · 1,11 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 72 · 0,98 | 72 · 0,98 | 73 · 0,98 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 21 · 1,15 | 23 · 1,10 | 21 · 1,08 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 7 · 1,32 | 6 · 1,22 | 6 · 1,14 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 28 · 43 | 28 · 46 | 27 · 43 |
| ab Stärke 12 | 24 · 37 (14506 Fälle) | 30 · 41 (897 Fälle) | 0 · 25 (4 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | -0,08 (7203) | 0,02 (6925) | -0,03 (14504) |
| 2 | -0,04 (4799) | 0,02 (4835) | -0,02 (7991) |
| 3 und mehr | -0,10 (3470) | -0,04 (3272) | -0,08 (5160) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,97 (23155) | 1,03 (4980) | 1,09 (3952) |
| 9 bis unter 11 | 1,03 (15877) | 1,05 (8564) | 1,07 (6106) |
| 11 bis unter 13 | 1,04 (7545) | 1,04 (6462) | 1,04 (3492) |
| ab 13 | 1,02 (4480) | 1,01 (2834) | 1,03 (1074) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,83 | 0,99 | 1,13 | 0,87 | 41,6 | 15,5 |
| 8 | 0,94 | 1,08 | 1,17 | 0,99 | 156,2 | 6,0 |
| 9 | 0,99 | 1,12 | 1,23 | 1,03 | 200,7 | 4,9 |
| 10 | 1,02 | 1,14 | 1,29 | 1,06 | 127,5 | 13,3 |
| 11 | 1,00 | 1,12 | 1,24 | 1,04 | 103,2 | 2,4 |
| 12 | 1,00 | 1,13 | 1,27 | 1,04 | 79,9 | 1,3 |
| 13 | 0,99 | 1,10 | 1,19 | 1,02 | 56,0 | 1,3 |
| 14 | 0,99 | 1,08 | 1,18 | 1,02 | 39,3 | 1,9 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.0269218626677195,1.091714104996837,1.0740166320166327,1.0478248453117596,1.0310763454317902,1.039290932531154,1.0368556061232959,1.0284717465753404,1.014153005464481,1.0155935783692447,1.0128492569002143,1.0198258283772326]},{"name":"Stärke 11","values":[1.055652173913043,1.0526896551724139,1.0383451536643025,1.0450733944954118,1.0472911597729124,1.0482175502742237,1.0334855136084296,1.031810883140054,1.0291666666666663,1.0326515151515163,1.0179669852302344,1.031777777777777]},{"name":"Stärke 13","values":[1.0316433566433574,1.0238592233009707,1.0441167883211684,1.0434782608695659,1.035190839694656,1.0282918739635163,1.0166192733017365,1.025777027027027,1.0143396226415093,1.0184786053882717,1.0091717791411048,1.008436090225564]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 64 | 47 | 27 | 5 |
| 09 | 15 | 14 | 10 | 1 |
| 10 | 321 | 38 | 26 | 2 |
| 11 | 320 | 30 | 21 | 0 |
| 12 | 98 | 78 | 78 | 0 |
| 01 | 86 | 119 | 130 | 0 |
| 02 | 65 | 121 | 102 | 0 |
| 03 | 38 | 29 | 25 | 0 |
| 04 | 33 | 20 | 20 | 0 |
| 05 | 166 | 28 | 28 | 0 |
| 06 | 168 | 62 | 72 | 0 |
| 07 | 200 | 233 | 221 | 10 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 0 / 100 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 52 / 48 / 0 |
| knapp | 42 / 58 / 0 | 49 / 51 / 0 | 52 / 48 / 0 |
| hinten | 57 / 43 / 0 | 62 / 38 / 0 | 63 / 37 / 0 |
| klar hinten | 0 / 0 / 100 | 62 / 38 / 0 | 59 / 41 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 41 |
| Bauchgefühl | 11 |
| Treue | 9 |
| Ruhe im Verein | 9 |
| Rolle | 9 |
| sportliche Aussicht | 6 |
| will höher spielen | 4 |
| Klauseln | 4 |
| Vertragslänge | 3 |
| Fans | 1 |
| Liga | 1 |
| Aufstieg | 0 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |
| Vereinsmensch | 0 |

A8, A11 Warum Plätze am 1. September frei sind (je Welt und Saison), mit dem letzten Grund bis dahin. Vergeblich gesucht wurde je Platz 16,3-mal, auch an später besetzten:

| letzter Grund | Plätze |
|---|---|
| Budget | 14,0 |
| nicht gesucht | 3,8 |
| kein Kandidat | 3,3 |
| Spieler: lowball | 0,7 |
| Spieler: insulted | 0,4 |
| Spieler: blocked | 0,2 |
| kein Passender | 0,2 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 291,5 |
| lowball | 71,6 |
| insulted | 39,7 |
| über Einzelvertrag | 32,9 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 29,3 |
| invalid: keine Ausländerlizenz frei | 1,1 |
| invalid: Kader voll | 0,0 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 315,1 |
| Budget | 291,5 |
| Spieler: insulted | 185,2 |
| Spieler: blocked | 167,9 |
| lowball | 71,6 |
| insulted | 39,7 |
| über Einzelvertrag | 32,9 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 29,3 |
| Spieler: invalid | 5,1 |
| invalid: keine Ausländerlizenz frei | 1,1 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 141,7 |
| Karriereende | 92,4 |
| Ausland | 41,3 |
| Jugendspieler ersetzt | 22,1 |
| Ausstiegsklausel | 9,6 |
| Regionalliga | 7,7 |
| übrige | 1,7 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 149,5 |
| Neuling | 46,0 |
| eigener Nachwuchs | 44,5 |
| Notfall-Nachwuchs | 32,8 |
| neue Ausländer | 27,5 |
| Rückkehrer | 9,8 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 141,7 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[493.6,536.6,553.1,568.5,565.6,556.3,549.1,539.5,541.6,531.4,523.7,517.8]},{"name":"9–10","values":[484.2,453.1,427.1,426.8,433,444.3,458.9,464,474.4,481.3,488.9,502]},{"name":"11–12","values":[245.2,248.6,241.1,238.1,233.4,230.8,225.6,225.6,222.6,218.6,216.3,216.1]},{"name":"ab 13","values":[93.4,105.9,106.2,104.6,108.1,107.9,109,110.7,113.3,117.2,120.5,119.4]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[846.3,846.9,818.1,801.9,795,790.8,791.5,791.9,798.3,794.6,799.3,798.1]},{"name":"Verteidiger","values":[527.5,537.1,520.1,513.8,510.4,510.1,510.1,507,515.3,513.1,509.2,515.2]},{"name":"Torhüter","values":[118.1,120.8,116.9,118,117.9,119.7,118.6,120,120.2,118.9,119.1,119.5]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1200.9,1201.6,1148.5,1128.9,1120.2,1121.6,1125.4,1129,1146,1142,1145.9,1154.7]},{"name":"Ausländer","values":[291,303.2,306.6,304.8,303.1,299,294.8,289.9,287.8,284.6,281.7,278.1]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[432.5,407.2,382.2,385.7,377.5,394.7,415.5,437.1,439,440.5,444.2,447.8]},{"name":"24–30","values":[670.7,674.9,638.7,625.6,622.7,605.8,570.3,543,537.7,535.3,545.1,553]},{"name":"ab 31","values":[388.7,422.7,434.2,422.4,423.1,420.1,434.4,438.8,457.1,450.8,438.3,432]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[24.4,35,25.7,18.1,19.2,19,20.3,20.1,24.7,21.2,22.5,23.4]},{"name":"ab Stärke 9","values":[79.1,74.7,48.2,36.2,41.3,34.2,38.4,39.6,47.3,44.6,46,51.7]},{"name":"freie Cheftrainer","values":[20,20.1,20.8,21.1,21.6,21.8,22.3,22.3,22.4,22.5,22.9,23.3]},{"name":"übrige freie Rollen","values":[48,49.1,120.4,141.3,167.1,198.8,219.7,245.8,269,290.5,312.9,335.9]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 22 / 22 / 21 / 20 / 15 | 23 / 21 / 22 / 22 / 13 | 16 / 23 / 23 / 22 / 15 |
| endgültiges Ziel | 22 / 22 / 21 / 20 / 15 | 23 / 21 / 22 / 22 / 13 | 16 / 23 / 23 / 22 / 15 |
| Planziel im Mai: Titel je Saison | 1,9 | 1,6 | 3,5 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 43 | 50 | 48 |
| Lage Win now | 23 | 20 | 19 |
| Lage Build | 24 | 23 | 22 |
| Lage Win tomorrow | 6 | 8 | 11 |
| Lage Dynastie | 3 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 238 · 9 | 65 · 6 | 12 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 40 · 3 | 16 · 2 | 3 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 37 · 30 | 26 · 22 | 10 · 8 |
| Prestige: ganzer Sommer · davon im August | 89 · 54 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 53 | 62 | 17 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,00 | 1,00 | 1,03 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,14 | 0,18 | 0,04 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,70 | 0,42 | 0,44 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 78 | 42 | 13 |
| K34 Absteiger: Budget Mai ÷ September | – | 1,00 | 0,99 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 17 · 38 | 15 · 7 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[0.7836869335500156,2.3600403329169097,2.5181940172564823,4.660046058302778,3.1424855286456506,3.5567263162186613,3.4275481966756067,2.1072178917960995,3.026628328956893,2.8225585605196652,3.201837785126357,2.3514824595894934]},{"name":"Liga 2","values":[1.6014308395395715,1.431352932938648,1.4827196749365332,3.104930990797348,1.8405996291378695,2.099315651234384,1.8571217789096022,2.8982412602528638,1.1893326563044417,1.8769844966912295,1.3459839546652694,1.8640510078343973]},{"name":"Liga 3","values":[1.8167037967689628,4.178955597307764,2.029082793557565,2.181877092697598,1.7977688004999859,1.834449158949497,2.525740075610119,1.692762585532968,2.2165067409587103,2.072811288835962,1.4504666865918563,1.31267510423084]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 149 von 1540 · 136 | 265 von 1540 · 59 | 757 von 2860 · 26 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,21 · 251 | 0,16 · 248 | 0,04 · 383 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 10 · 7 | 8 · 7 | 2 · 0 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 110 | 0,1 · 9,9 · 110 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 5,3 · 1 · 14 | 5,7 · 1 · 14 |
| K19 a Aufhebungen je Verein und Sommer | 0,26 | 0,24 | 0,07 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,999 · 0,996 | 0,994 · 0,990 | 0,994 · 0,990 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 49 | 0,0 · 2 | 0,0 · 1 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,0.9996785714285714,1.0003857142857142,0.9988428571428571,0.9997428571428572,0.9987142857142859,1.001575,0.9982642857142856,0.9981357142857142,0.9992928571428571,1.00045,0.9990357142857142]},{"name":"Liga 2","values":[1,0.9959821428571429,0.993217857142857,0.9917714285714284,0.9927035714285714,0.995242857142857,0.9903571428571428,0.9956928571428569,0.9960785714285715,0.9955964285714284,0.9942464285714285,0.9955642857142857]},{"name":"Liga 3","values":[1,0.9958461538461536,0.9939076923076922,0.9928346153846155,0.9929211538461539,0.9924019230769231,0.9940461538461539,0.9939423076923077,0.9937519230769232,0.9936653846153846,0.9938384615384616,0.9939769230769231]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,-1.9348530486773172,-0.27659148645159837,0.3199030988945987,0.22277515669696765,0.12567971657697802,-0.37441919955372,-1.2050595935904183,0.7493218003224701,-0.24273233605853545,0.3324179992076462,0.03036546736606984]},{"name":"Liga 2","values":[null,0.48735596825251476,-0.6366068904522055,0.5380325903870189,0.8282294959034999,0.8272020214371973,-0.265144861618792,0.555696707770186,0.5444698411845142,0.4043415901420847,0.17494301173239737,0.6398747154529018]},{"name":"Liga 3","values":[null,1.7067559386762237,2.766592868444122,3.5036325835202446,2.176645526769901,2.7570991008420505,2.4505235354068056,2.775657687562456,2.9485226979030874,2.534522971204494,2.9119454004919914,2.0455558352724545]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.393443844981725,1.4849324309723513,1.4938081704483896,1.4812436627131422,1.4610667028521953,1.3772874976992662,1.3733623549971887,1.373455339242174,1.3670234882646315,1.3375221419969727,1.349722245529403,1.355947351073938]},{"name":"Liga 2","values":[1.56863546713504,1.5448037620551347,1.4660889811602207,1.4494845363062865,1.4596300347965925,1.442598981964501,1.377566998214016,1.4751243901159115,1.470411848309332,1.4972036715389305,1.6100834362437293,1.5645916930711883]},{"name":"Liga 3","values":[2.19366625326657,1.8188131293317553,1.5873108249376702,1.7432809965348472,1.671184323969635,1.6145174668960465,1.5721836601188586,1.6694228796428412,1.5965543452318713,1.6643364024334002,1.6618264803814689,1.7089376906184757]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.488135162719995,1.458564071773169,1.4555255975171046,1.4836990697507266,1.485360391985346,1.4727598126249233,1.4833119295906396,1.471433167480501,1.4711771171906074,1.473059409894547,1.4903015978103737,1.496242298719922]},{"name":"Liga 2","values":[1.4486981968112846,1.4158492005337096,1.3920978057982416,1.3880248431510134,1.3576546161537617,1.3427632103927754,1.3456731992415862,1.341442511728669,1.321725465397516,1.3244209957998736,1.3625547382102887,1.3420474154625999]},{"name":"Liga 3","values":[1.6962349962406118,1.6984946591852998,1.6497696580377679,1.670164723814024,1.6339125244480617,1.6386846731496938,1.6016676397381233,1.6135016489906508,1.6039197477859584,1.5997625483168068,1.6236840670434325,1.5986457052890473]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,05 | 0,13 | 768 |
| ohne Ausbau | 1,03 | 0,00 | 4512 |

K10, K32 Tabellenplatz minus üblicher Platz desselben Budgetrangs (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | -0,2 (700 Fälle) | 0,3 (706 Fälle) | 0,3 (725 Fälle) |
| Konzern | 0,2 (380 Fälle) | 0,2 (58 Fälle) | -3,0 (2 Fälle) |
| Mäzen | 0,3 (312 Fälle) | 0,0 (366 Fälle) | 0,0 (394 Fälle) |
| Ausbildung | -0,4 (117 Fälle) | -0,4 (239 Fälle) | 0,1 (525 Fälle) |
| Aufsteiger | -0,3 (31 Fälle) | -0,6 (171 Fälle) | -0,2 (1214 Fälle) |
| Bieter nüchtern | 0,2 | -0,0 | 0,0 |
| Bieter normal | -0,4 | -0,0 | -0,2 |
| Bieter hitzig | 0,4 | 0,1 | 0,0 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 18 · 403 | 16 · 201 | 14 · 88 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 22 · 2,2 · 7 | 2 · 1,0 · 1 | 1 · 1,0 · 1 |

