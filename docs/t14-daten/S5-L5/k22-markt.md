# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund, warum ein Platz offen blieb (je Platz einmal) | Budget 72,8 %; Budget 72,8 % von 16777 | nicht „Budget“ | rot |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 40,4 % von 9815 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,1 / 0,6 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 231 | 72 | 27 |
| Spitze (oberste 15 %) | 504 | 158 | 56 |
| Stamm | 254 | 77 | 27 |
| Ergänzung (untere 30 %) | 56 | 22 | 13 |
| höchstes Gehalt je Verein | 634 | 208 | 73 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 51 / 48 / 0 | 46 / 54 / 0 | 52 / 48 / 0 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 58 / 37 / 5 | 58 / 38 / 5 | 59 / 36 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 25,0 (grün, 616 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 7,90 (grün, 616 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | ohne Ziel | 87,5 (Info, 8 Fälle) | 77,8 (Info, 18 Fälle) | 37,5 (Info, 16 Fälle) | A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | ohne Ziel | 0,24 (Info) | 0,23 (Info) | 0,16 (Info) | A6; ohne Ziel, es zählen die Punkte (A-107) |
| 15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele | mind. 3 | 5,48 (grün) | 5,68 (grün) | 3,48 (grün) | A6, A-107; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,06 (grün, schlechteste Welt 1,17) | 0,96 (grün, schlechteste Welt 0,86) | 1,17 (grün, schlechteste Welt 1,25) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,05 (grün, schlechteste Welt 1,13) | 0,96 (grün, schlechteste Welt 0,86) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,06 (grün, schlechteste Welt 1,12) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,00 (grün, schlechteste Welt 0,95) | 0,91 (grün, schlechteste Welt 0,83) | 1,11 (grün, schlechteste Welt 1,20) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 0,99 (grün, schlechteste Welt 0,95) | 0,90 (grün, schlechteste Welt 0,82) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,02 (grün, schlechteste Welt 0,95) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,85 (grün, schlechteste Welt 0,81) | 1,03 (grün, schlechteste Welt 1,14) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | 1,17 (grün, schlechteste Welt 1,20) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,12 (grün, schlechteste Welt 1,20) | 1,02 (grün, schlechteste Welt 0,99) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,10 (grün, schlechteste Welt 1,14) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1 (grün, 10.097 Fälle) | 1 (grün, 9.473 Fälle) | 1 (grün, 16.127 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,04 (Info, 9.452 Fälle) | 1,02 (Info, 8.848 Fälle) | 1,01 (Info, 15.004 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 8,39 (grün, 10.097 Fälle) | 8,93 (grün, 9.473 Fälle) | 15,9 (grün, 16.127 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | 98,4 (grün, 616 Fälle) | 97,7 (grün, 616 Fälle) | 94,7 (gelb, 1.144 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 70 bis 100 | 80,8 (grün, 616 Fälle) | 85,5 (grün, 616 Fälle) | 77,4 (grün, 1.144 Fälle) | K7, A-106; die Vereine warten bewusst auf fallende Forderungen |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1 | 0,51 (grün, 616 Fälle) | 0,81 (grün, 616 Fälle) | 0,45 (grün, 1.144 Fälle) | K10, K32 d; gegen den üblichen Platz desselben Budgetrangs (A-118) |
| Vereine, deren Kader im September schwächer ist, als der Klassenerhalt verlangt, je 14 Vereine | höchstens 1 | 1,16 (gelb, 616 Fälle) | 1,30 (rot, 616 Fälle) | 0,55 (grün, 1.144 Fälle) | K11; echte Kaderstärke statt Plan (A-114) |
| Zugeteilte Jugendspieler im Kader am 1. September je Verein | ohne Ziel | 0,06 (Info) | 0,13 (Info) | 0,46 (Info) | A-114 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,00 (grün, 616 Fälle) | 0,99 (grün, 616 Fälle) | 0,99 (grün, 1.144 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,96 (grün, 616 Fälle) | 0,93 (grün, 616 Fälle) | 0,95 (grün, 1.144 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | -2,61 (grün, 86 Fälle) | -2,64 (grün, 93 Fälle) | -4,85 (grün, 120 Fälle) | K18; kleiner ist erlaubt |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | 52,2 (grün, 249 Fälle) | 74,6 (grün, 142 Fälle) | 62,8 (grün, 86 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | 3,01 (grün, 130 Fälle) | 2,59 (grün, 106 Fälle) | 2,23 (grün, 54 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0,17 (grün, 616 Fälle) | 0,24 (grün, 616 Fälle) | 0,11 (grün, 1.144 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | 100 (grün, 44 Fälle) | 95,5 (grün, 44 Fälle) | K25 a |
| Absteiger: Spieler im Kader am 1. September | mind. 24 | – | 24,6 (grün, 44 Fälle) | 24,0 (grün, 44 Fälle) | K25 b, A-114 |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | 0 (grün) | 0 (grün) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | 13,6 (grün, 44 Fälle) | 13,6 (grün, 44 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | 0,99 (grün, 44 Fälle) | 0,96 (grün, 44 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | 0,95 (grün, 44 Fälle) | 0,96 (grün, 44 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,84 (grün, 1.225 Fälle) | 0,76 (grün, 1.558 Fälle) | 0,73 (grün, 2.448 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | 13,5 (grün, 616 Fälle) | 16,7 (grün, 616 Fälle) | 12,1 (grün, 1.056 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | 0,44 (grün, 616 Fälle) | 0,60 (grün, 616 Fälle) | 0,39 (grün, 1.056 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | 1,14 (grün, 616 Fälle) | 3,08 (grün, 616 Fälle) | 0,66 (grün, 1.056 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 36,0 (Info, 8.844 Fälle) | 32,7 (Info, 8.601 Fälle) | 32,2 (Info, 14.745 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 9,35 (grün, 10.097 Fälle) | 8,16 (grün, 9.473 Fälle) | 10,3 (grün, 16.127 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 1,23 (gelb, 10.097 Fälle) | 0,53 (grün, 9.473 Fälle) | 0,43 (grün, 16.127 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | höchstens 1 | 0 (grün, 9.323 Fälle) | 0,13 (grün, 9.236 Fälle) | 0,06 (grün, 15.496 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 18,9 (Info, 9.323 Fälle) | 36,9 (Info, 9.236 Fälle) | 30,5 (Info, 15.496 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 2,03 (grün, 616 Fälle) | 2,37 (grün, 616 Fälle) | 2,32 (grün, 1.144 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0,59 (grün) | 0 (grün) | 0,02 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | 5 (grün, schlechteste Welt 3,50) | 8,25 (grün, schlechteste Welt 6) | – | K37 b; braucht 10 gezählte Saisons |
| Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 49,5 (gelb, 2.784 Fälle) | 51,4 (grün, 222 Fälle) | 33,3 (zu wenige Fälle, 3 Fälle) | K39 a, A-109; auch ausgestiegene Bieter |
| Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | ohne Ziel | 25,8 (Info, 2.660 Fälle) | 21,4 (Info, 187 Fälle) | – (keine Daten, 0 Fälle) | A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | 5,17 (gelb, 616 Fälle) | 3,68 (grün, 616 Fälle) | 3,65 (grün, 1.144 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 0,16 (grün) | 0,02 (grün) | 0,34 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,02 (Info) | 2,24 (Info) | 3,51 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 3,69 (Info, 160 Fälle) | 2,01 (Info, 160 Fälle) | 1,41 (Info, 160 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 6,66 (Info, 616 Fälle) | 12,7 (Info, 616 Fälle) | 22,9 (Info, 1.144 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | -0,07 (Info, 6.124 Fälle) | -0,00 (Info, 5.882 Fälle) | -0,04 (Info, 10.674 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,97 (grün, schlechteste Welt 0,90) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,11 (gelb, schlechteste Welt 1,12) | K4 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,86 (gelb, schlechteste Welt 0,82) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,13 (gelb, schlechteste Welt 1,22) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,97 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,05 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,00 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,92 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,17 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,82 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 1,06 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 0,30 (grün) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 0,27 (grün, 59.314 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 34,0 (Info, 44 Fälle) | L28; kein Platz 0, zu teuer 1497 |
| Stichtage ohne Zusage (%) | höchstens 10 | 1,86 (grün, 36.374 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 0 (grün, 2.376 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0 (Info, 0 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,64 (Info, 2.376 Fälle) | K31 d; Lückenfüller aus der eigenen Akademie (A-100) |
| Davon in der Saison durch einen Stärkeren vom Markt ersetzt (%) | ohne Ziel | 74,1 (Info, 1.512 Fälle) | A-100; 126 blieben am Markt |
| Vereine mit mehr als fünf Lückenfüllern am 1. September (%) | ohne Ziel | 1,05 (Info, 2.376 Fälle) | A-100; insgesamt 640 Lückenfüller |
| Vereinslose am 1. September je Welt | ohne Ziel | 88,7 (Info, 44 Fälle) | A-98 |
| Vereinslose Anfang Dezember je Welt | ohne Ziel | 19,5 (Info, 44 Fälle) | A-98 |
| Neuzugänge Juli: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,96 (Info, 7.153 Fälle) | A-100 |
| Neuzugänge August bis Oktober: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,98 (Info, 3.370 Fälle) | A-100 |
| Neuzugänge November bis Februar: Gehalt ÷ Basispreis (×) | ohne Ziel | 1,04 (Info, 155 Fälle) | A-100 |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 1,43 (Info, 63 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0,02 (Info, 1 Fälle) | O-120 |
| Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt | ohne Ziel | 1,50 (Info, 41 Fälle) | O-120; längste Strecke 6 Saisons |
| Unter der Kontountergrenze: Saisons in Folge | höchstens 2 | 2,20 (gelb, 387 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 20 | 21,8 (gelb) | L4; Ausland zählt mit |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 60,7 (Info, 2.670 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 2 | 1,54 (grün) | A21, A-110; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,48 (gelb, schlechteste Welt 1,62) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 2.592 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 17.727 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 315 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 6.361 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 10.655 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 5.693 Fälle) | K25 f, L29; geprüft: 5693, davon nach der Hauptrunde 972 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 1.824 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 209 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 123.768 Fälle) | A12 |

### Sparstufen

| Kennzahl | Liga | Anteil (%) | Ziel | Urteil | Zeile |
|---|---|---|---|---|---|
| Vereinsmonate in Sparstufe 1 oder höher | Liga 1 | 17,3 | höchstens 25 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 2 | 25,1 | höchstens 35 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 3 | 39,2 | höchstens 40 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 1 | 2,5 | höchstens 5 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 2 | 3,8 | höchstens 10 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 3 | 6,8 | höchstens 10 | grün | K13; ohne K-22 – |

`k22-aus` setzt alle Stellwerte auf den Stand vor K-22. Ohne Schalter bleiben auch dort neu: Klauseln wirken, sobald Auf- oder Abstieg feststeht, auch auf Vorverträge (L28, L58); vorher erst am 1. August; Verfallene Vorverträge enden mit der Saisonbilanz (L78), Logenmiete in Betreiberhallen halbiert (L80); neu gemischte Spielstile der KI (O-114); nach einem Gehaltsverzicht gilt in Planung und Abfindung das volle Gehalt (B-48, B-49); Abstiegsgefahr gilt auch nach der Hauptrunde bis zur Entscheidung (L29, B-44); Sponsoren der Auf- und Absteiger nach der neuen Liga (L42); Hochrechnung des Kontos (bestimmt die Sparstufe): Prämie der Mannschaft und Sommerlager eingerechnet (L60), Playoff-Heimspiele nach der Chance je Runde (L65); Neue Frist eines Spielers, wenn die alte ohne offenes Angebot verstrichen ist; abgebrochene Gespräche gelten für Ausgelaufene über den Sommer weiter (L26); Startpreise stehen schon vor der ersten Planung der Startwelt.

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 |
|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,14 | 3,10 | 3,12 | 3,13 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,25 | 2,61 | 2,39 | 2,28 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,45 | 2,40 | 2,68 | 2,20 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 3,76 | 3,65 | 3,91 | 4,02 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 2,69 | 3,60 | 3,28 | 2,85 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 4,15 | 3,92 | 4,20 | 3,57 |
| Spreizung der Etats ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | 10,97 | 27,10 | 27,04 | 18,73 |
| Spreizung der Etats ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -11,27 | -0,28 | -11,80 | -11,97 |
| Spreizung der Etats ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -11,52 | 10,30 | 6,07 | 9,31 |
| Spreizung der Spielergehälter ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -7,51 | 17,68 | 45,34 | 5,05 |
| Spreizung der Spielergehälter ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -25,71 | 2,14 | -9,97 | -20,19 |
| Spreizung der Spielergehälter ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -13,33 | -5,12 | -5,53 | 8,02 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | -0,95 | -0,42 | -7,20 | -7,82 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | -3,09 | -6,65 | -1,64 | -6,01 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | -5,65 | 1,19 | 2,65 | -4,81 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,98 | 1,00 | 1,09 | 1,17 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 1,04 | 0,86 | 0,95 | 1,00 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,21 | 1,13 | 1,08 | 1,25 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,04 | 1,03 | 1,13 | 1,01 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 1,10 | 0,89 | 0,98 | 0,86 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,08 | 1,12 | 1,04 | 1,01 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,98 | 0,95 | 1,05 | 1,03 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 1,03 | 0,83 | 0,92 | 0,88 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,20 | 1,08 | 1,05 | 1,09 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,95 | 0,97 | 1,08 | 0,97 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 1,00 | 0,84 | 0,94 | 0,82 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,95 | 1,02 | 1,08 | 1,03 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,85 | 0,81 | 0,81 | 0,91 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 0,99 | 1,07 | 0,93 | 1,14 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,15 | 1,12 | 1,20 | 1,20 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,00 | 1,15 | 1,15 | 1,20 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,05 | 0,99 | 1,00 | 1,02 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,01 | 1,12 | 1,13 | 1,14 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | 6,50 | 6,50 | 3,50 | 3,50 |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | 6,00 | 8,00 | 9,50 | 9,50 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,54 | 1,55 | 1,32 | 1,62 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,90 | 1,00 | 1,01 | 0,97 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,12 | 1,11 | 1,12 | 1,08 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,82 | 0,87 | 0,87 | 0,88 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,22 | 1,15 | 1,06 | 1,10 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,0 / 9,0 / 2,0 | 14,1 / 9,0 / 2,1 | 13,7 / 8,6 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 38 | 35 | 30 |
| A15 Neuzugänge je Verein | 7,9 | 8,4 | 10,2 |
| A23 Ausländer je Verein | 9,6 | 5,0 | 2,6 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,14 | 1,02 | 0,86 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,7 |
| A31 Deutsche bis U23 je Verein | 5,4 | 6,2 | 5,7 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 14,7 | 0,9 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 41 | 98 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,6 · 11,6 | 18 · 8,8 · 8,6 | 21 · 6,4 · 6,5 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 94 | 176 | 16,9 | 13,3 | 13,1 |
| Liga 1 | Mitte | 95 | 114 | 13,3 | 12,6 | 12,4 |
| Liga 1 | vier ärmste | 95 | 17 | 6,7 | 11,6 | 11,5 |
| Liga 2 | vier reichste | 96 | 158 | 2,6 | 10,9 | 10,8 |
| Liga 2 | Mitte | 97 | 89 | 0,9 | 10,3 | 10,2 |
| Liga 2 | vier ärmste | 94 | 43 | 0,1 | 9,6 | 9,6 |
| Liga 3 | vier reichste | 97 | 166 | 0,0 | 9,3 | 9,3 |
| Liga 3 | Mitte | 96 | 70 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 95 | 45 | 0,0 | 7,8 | 7,8 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 7 | 14 | 6 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 1 | 3 | 4 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 1 | 6 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 6 | 13 | 11 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 39 | 44 | 59 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 5 | 4 | 20 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 28,1 · 12 | 40,3 · 5 | 88,2 · 4 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 17 | 25 | 39 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 139 / 90 | 134 / 82 | 243 / 124 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 36 · 1,05 | 35 · 1,01 | 71 · 0,98 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 43 · 1,04 | 42 · 1,04 | 16 · 1,09 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 21 · 1,06 | 22 · 1,04 | 13 · 1,13 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 71 · 0,98 | 71 · 0,99 | 74 · 0,98 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 22 · 1,17 | 23 · 1,11 | 21 · 1,09 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 7 · 1,32 | 6 · 1,18 | 5 · 1,15 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 29 · 45 | 29 · 47 | 26 · 43 |
| ab Stärke 12 | 24 · 38 (5825 Fälle) | 25 · 37 (438 Fälle) | 0 · 33 (3 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | -0,07 (2764) | -0,00 (2642) | -0,04 (5491) |
| 2 | -0,05 (1911) | 0,03 (1923) | -0,02 (3147) |
| 3 und mehr | -0,09 (1449) | -0,04 (1317) | -0,05 (2036) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,98 (9717) | 1,08 (1699) | 1,08 (1348) |
| 9 bis unter 11 | 1,03 (6159) | 1,05 (3574) | 1,09 (2281) |
| 11 bis unter 13 | 1,05 (2630) | 1,04 (3024) | 1,06 (1307) |
| ab 13 | 1,02 (1650) | 1,01 (1192) | 1,05 (538) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,82 | 0,92 | 0,96 | 0,84 | 42,1 | 15,6 |
| 8 | 0,95 | 1,10 | 1,15 | 1,00 | 153,5 | 6,0 |
| 9 | 1,00 | 1,14 | 1,27 | 1,05 | 198,0 | 5,2 |
| 10 | 1,03 | 1,14 | 1,22 | 1,06 | 127,2 | 13,6 |
| 11 | 1,00 | 1,12 | 1,25 | 1,05 | 101,9 | 2,7 |
| 12 | 1,00 | 1,14 | 1,30 | 1,05 | 79,3 | 1,1 |
| 13 | 0,99 | 1,11 | 1,25 | 1,03 | 55,5 | 1,5 |
| 14 | 0,99 | 1,09 | 1,16 | 1,02 | 39,5 | 1,4 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.020190274841438,1.0966718266253865,1.105333333333335,1.0822195985832372,1.037588726513571,1.0347444444444451,1.0426333333333329,1.0284682713347923,1.0416170212765954,1.0214967462039044,1.0256095041322322,1.0400542299349231]},{"name":"Stärke 11","values":[1.0484280936454853,1.0546820809248552,1.0518823529411765,1.0767076167076168,1.0340159045725659,1.0592067307692312,1.0403640256959317,1.042087155963303,1.0420250521920669,1.037444168734492,1.0243128964059194,1.043797169811321]},{"name":"Stärke 13","values":[1.07301724137931,1.0079754601226991,1.043141762452108,1.0791774891774888,1.0497058823529413,1.051283185840708,1.0438823529411765,1.0133613445378151,1.0208214285714285,1.0331249999999996,0.9964044943820222,1.0175308641975307]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 51 | 38 | 22 | 4 |
| 09 | 25 | 20 | 14 | 1 |
| 10 | 344 | 40 | 26 | 3 |
| 11 | 339 | 30 | 20 | 0 |
| 12 | 102 | 78 | 79 | 0 |
| 01 | 95 | 123 | 135 | 0 |
| 02 | 78 | 131 | 109 | 0 |
| 03 | 47 | 31 | 26 | 0 |
| 04 | 42 | 22 | 23 | 0 |
| 05 | 142 | 32 | 32 | 0 |
| 06 | 143 | 58 | 66 | 1 |
| 07 | 180 | 208 | 198 | 9 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 1 / 99 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 51 / 49 / 0 |
| knapp | 41 / 59 / 0 | 48 / 52 / 0 | 50 / 50 / 0 |
| hinten | 55 / 45 / 0 | 61 / 39 / 0 | 61 / 39 / 0 |
| klar hinten | 0 / 0 / 100 | 67 / 33 / 0 | 60 / 40 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 40 |
| Bauchgefühl | 12 |
| Treue | 10 |
| Rolle | 9 |
| Ruhe im Verein | 8 |
| sportliche Aussicht | 6 |
| Klauseln | 5 |
| will höher spielen | 5 |
| Vertragslänge | 2 |
| Liga | 1 |
| Fans | 1 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |
| Aufstieg | 0 |
| bester Freund | 0 |

A8, A11 Warum Plätze offen blieben (je Welt und Saison). Jeder Platz zählt je geplanter Saison einmal, mit dem letzten Grund; vergeblich gesucht wurde je Platz 15,7-mal:

| letzter Grund | Plätze |
|---|---|
| Budget | 277,5 |
| Spieler: lowball | 47,2 |
| kein Passender | 23,9 |
| Spieler: insulted | 17,8 |
| Spieler: blocked | 10,8 |
| kein Kandidat | 3,8 |
| Spieler: invalid | 0,2 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 119,4 |
| lowball | 82,6 |
| über Einzelvertrag | 75,3 |
| insulted | 50,3 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 36,6 |
| invalid: keine Ausländerlizenz frei | 0,9 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 327,9 |
| Spieler: insulted | 190,7 |
| Spieler: blocked | 178,2 |
| Budget | 119,4 |
| lowball | 82,6 |
| über Einzelvertrag | 75,3 |
| insulted | 50,3 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 36,6 |
| Spieler: invalid | 3,9 |
| invalid: keine Ausländerlizenz frei | 0,9 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 143,8 |
| Karriereende | 94,8 |
| Ausland | 41,1 |
| Jugendspieler ersetzt | 22,6 |
| übrige | 7,9 |
| Regionalliga | 7,7 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 149,3 |
| Neuling | 46,0 |
| eigener Nachwuchs | 44,2 |
| Notfall-Nachwuchs | 34,4 |
| neue Ausländer | 26,3 |
| Rückkehrer | 10,2 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 143,8 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[497.75,540.25,547.75,559.5,556,550.25,547,535,526.75,527.75,522,530.75]},{"name":"9–10","values":[482.25,449.75,422.5,427,438,444.75,449.75,464.75,471.25,481.25,476.75,468.5]},{"name":"11–12","values":[245,254,249.75,241,241.75,234.25,231.75,226,221,210,214,215.25]},{"name":"ab 13","values":[94.75,106.25,105.75,104.5,103.75,107.5,109.5,109.5,111,117.5,120.25,119.75]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[839.75,847.75,808.5,800.5,790.5,791.75,791,789,789.5,794,791,782.5]},{"name":"Verteidiger","values":[532.25,536.25,520.75,512.5,503.25,506.25,500.25,500.25,500.5,509,506,511.5]},{"name":"Torhüter","values":[118.25,120.75,116.5,115.25,119.5,118,121.5,119.25,122.5,122.25,121,121.75]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1198.25,1198.25,1137.75,1119.5,1106.5,1112.75,1113.75,1113.75,1121.5,1135.75,1132.25,1133.5]},{"name":"Ausländer","values":[292,306.5,308,308.75,306.75,303.25,299,294.75,291,289.5,285.75,282.25]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[440.75,417.25,376.75,387.75,369.75,384.5,404.25,406.25,422.75,429.75,437,439]},{"name":"24–30","values":[666.5,677,648.75,629.5,635.5,609.25,581.75,552.25,529.25,532.5,526.5,533.5]},{"name":"ab 31","values":[383,410.5,420.25,411,408,422.25,426.75,450,460.5,463,454.5,443.25]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[25,36.25,24.5,15.25,20.25,17.75,20.75,19.75,20,22.75,25.75,25.75]},{"name":"ab Stärke 9","values":[81.5,82,44.5,34.75,45,40,44,43.75,39.25,57.25,55,49.75]},{"name":"freie Cheftrainer","values":[20,22.5,28,34.25,42.25,47.5,53.25,59,62.75,65.75,71.25,74.75]},{"name":"übrige freie Rollen","values":[48,65,190.25,247.5,314.5,369,440.5,487,529.5,579.75,630.75,677]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 20 / 21 / 17 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| endgültiges Ziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel im Mai: Titel je Saison | 2,0 | 1,5 | 3,4 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 45 | 54 | 59 |
| Lage Win now | 24 | 19 | 15 |
| Lage Build | 20 | 19 | 20 |
| Lage Win tomorrow | 8 | 8 | 7 |
| Lage Dynastie | 4 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 218 · 12 | 46 · 5 | 8 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 26 · 2 | 12 · 1 | 2 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 30 · 25 | 28 · 22 | 8 · 8 |
| Prestige: ganzer Sommer · davon im August | 90 · 62 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 52 | 63 | 15 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,00 | 1,01 | 1,04 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,08 | 0,12 | 0,04 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,70 | 0,43 | 0,40 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 57 | 40 | 11 |
| K34 Absteiger: Budget Mai ÷ September | – | 0,99 | 0,96 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 22 · 15 | 23 · 8 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.3251971306087045,2.470070828744857,1.7086843667676814,4.933020858547359,3.6476544532777675,4.433763805510191,5.087732265675522,3.702313218610218,1.9092385761083803,5.609281097805235,2.468343715866879,2.8456661400365775]},{"name":"Liga 2","values":[2.0456650546243633,3.9119226216016223,1.055467397145955,2.575472358401824,1.2449719101730947,2.5109378647160963,2.4041288449396543,2.677745383217407,1.16900062388146,2.387579936238133,2.984343483859751,0.966443248693662]},{"name":"Liga 3","values":[1.997824475303903,2.499993868034468,1.8022913823389446,1.4649870058146546,1.350683089169571,1.3619095768546348,2.349274248708911,0.8748363985395862,0.4948237319016315,1.7954493222797812,0.8801908161682637,1.3556484729368168]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 41 von 616 · 100 | 78 von 616 · 61 | 262 von 1144 · 31 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,24 · 118 | 0,20 · 92 | 0,07 · 138 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 5 · 6 | 1 · 1 | 2 · 0 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 44 | 0,1 · 9,0 · 44 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 5,7 · 1 · 13 | 6,0 · 1 · 13 |
| K19 a Aufhebungen je Verein und Sommer | 0,21 | 0,17 | 0,05 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,997 · 0,994 | 0,993 · 0,989 | 0,994 · 0,989 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 26 | – · 0 | 0,0 · 1 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,1.0004017857142857,0.9994375,0.9943749999999999,0.9947767857142856,0.9943749999999999,0.9949374999999999,0.9961428571428571,0.9994375,0.9996785714285714,1.0002410714285714,0.9981517857142858]},{"name":"Liga 2","values":[1,0.9971875,0.9946160714285714,0.9955803571428572,0.9928482142857142,0.9955803571428571,0.991642857142857,0.9927678571428572,0.9899553571428572,0.9900357142857144,0.9914017857142857,0.9905982142857143]},{"name":"Liga 3","values":[1,0.9948076923076923,0.9927740384615384,0.9940721153846153,0.9933798076923077,0.9916923076923077,0.9931634615384617,0.9938557692307693,0.9936394230769232,0.9944615384615385,0.9942019230769231,0.9938990384615383]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,0.257444599644172,-0.487393928632575,1.3240160269602677,0.01457028695401516,0.8955243947775031,0.2589224817853871,-0.7759450610971621,0.48001843296551244,1.1795217005173044,0.2175904385084811,1.4308606398816819]},{"name":"Liga 2","values":[null,1.2976646981179245,1.1123703969192533,1.421634124027352,1.4266652788222145,0.18327310619869794,0.25284144564537764,1.6577989588369084,1.1846318623775887,0.6775280173616449,0.31598822375210206,1.2101652153970277]},{"name":"Liga 3","values":[null,4.991068541398742,2.609458066157838,3.2154710930385106,2.303753422547566,4.7100770300345225,4.211669875942255,3.6002820569053586,3.450093458148384,4.033340044396677,3.1279530939783178,3.6495730324793922]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.4126198457812154,1.4941717591540367,1.4927530480125817,1.475037931560434,1.4571647781345645,1.443853234154783,1.410391733126732,1.4153374280219075,1.388559417010137,1.3779037346488516,1.350032096150786,1.2957024016430496]},{"name":"Liga 2","values":[1.574199631157722,1.4476763343026275,1.5414914617196716,1.5307451906937146,1.4354506336700226,1.3911227302039537,1.2773089207900288,1.4312461208300777,1.348445685864097,1.3965036143215033,1.3824342886030798,1.4496798440587233]},{"name":"Liga 3","values":[2.1096990543231406,1.820380179905793,1.7669153217625004,1.719350300327276,1.7391062134458857,1.6167988016851336,1.7769956468847297,1.7658600146632368,1.7926714236386596,1.8784443452576076,1.844012626791846,1.8325310249677051]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.448592890781047,1.4358454170288313,1.4429509346229055,1.4414273854765756,1.4777795404972056,1.469223722602015,1.5047077280954675,1.4966426609882888,1.5064397287445876,1.494576839827106,1.4928393782089016,1.4684441248308615]},{"name":"Liga 2","values":[1.4290482527761288,1.4267003895383412,1.4119378129094606,1.4016735844119848,1.4241941562007059,1.3789261412607399,1.3720478342006888,1.3247806056030647,1.3280094286600785,1.3250590767046226,1.3541289624005646,1.3078820239938773]},{"name":"Liga 3","values":[1.6604220930099016,1.7077078500881644,1.6908967385589113,1.6908985522125877,1.6711440520356418,1.7070475032318624,1.753060166370609,1.6935668336514966,1.6844897141152253,1.673998099825428,1.601067235233816,1.598887114534081]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,06 | 0,11 | 262 |
| ohne Ausbau | 1,04 | 0,05 | 1850 |

K10, K32 Tabellenplatz minus üblicher Platz desselben Budgetrangs (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | -0,2 (271 Fälle) | -0,2 (309 Fälle) | 0,3 (290 Fälle) |
| Konzern | 0,5 (142 Fälle) | -0,1 (34 Fälle) | – (0 Fälle) |
| Mäzen | -0,0 (125 Fälle) | 0,8 (125 Fälle) | 0,1 (150 Fälle) |
| Ausbildung | -0,2 (53 Fälle) | -0,1 (98 Fälle) | -0,4 (196 Fälle) |
| Aufsteiger | 0,3 (25 Fälle) | -0,4 (50 Fälle) | -0,0 (508 Fälle) |
| Bieter nüchtern | 0,3 | 0,1 | 0,1 |
| Bieter normal | -0,3 | -0,4 | -0,1 |
| Bieter hitzig | 0,0 | 0,7 | -0,2 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 31 · 567 | 26 · 250 | 20 · 84 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 11 · 2,4 · 5 | 0 | 1 · 1,0 · 1 |

