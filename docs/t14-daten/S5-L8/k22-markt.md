# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund an Plätzen, die am 1. September frei sind | Budget 56,4 %; Budget 56,4 % von 939 | ohne Ziel (A-126) | Info |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 40,4 % von 9947 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,1 / 0,6 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 230 | 70 | 28 |
| Spitze (oberste 15 %) | 511 | 154 | 57 |
| Stamm | 252 | 75 | 28 |
| Ergänzung (untere 30 %) | 55 | 21 | 13 |
| höchstes Gehalt je Verein | 648 | 201 | 72 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 50 / 49 / 0 | 48 / 52 / 1 | 54 / 46 / 1 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 58 / 37 / 5 | 58 / 37 / 5 | 60 / 35 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 25,2 (grün, 616 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 8,12 (grün, 616 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | ohne Ziel | 64,3 (Info, 14 Fälle) | 40,7 (Info, 27 Fälle) | 54,3 (Info, 35 Fälle) | A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | ohne Ziel | 0,24 (Info) | 0,23 (Info) | 0,16 (Info) | A6; ohne Ziel, es zählen die Punkte (A-107) |
| 15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele | mind. 3 | 5,36 (grün) | 5,06 (grün) | 3,17 (grün) | A6, A-107; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,01 (grün, schlechteste Welt 0,99) | 0,99 (grün, schlechteste Welt 0,95) | 1,10 (grün, schlechteste Welt 1,17) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,02 (grün, schlechteste Welt 0,91) | 1,00 (grün, schlechteste Welt 0,94) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,05 (grün, schlechteste Welt 1,14) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,05 (grün, schlechteste Welt 1,08) | 1,02 (grün, schlechteste Welt 1,08) | 1,14 (grün, schlechteste Welt 1,19) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,00 (grün, schlechteste Welt 0,94) | 0,98 (grün, schlechteste Welt 0,91) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 0,90 (grün, schlechteste Welt 0,81) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,94 (grün, schlechteste Welt 0,84) | 1,05 (grün, schlechteste Welt 1,27) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | 1,22 (grün, schlechteste Welt 1,31) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,10 (grün, schlechteste Welt 1,20) | 1,07 (grün, schlechteste Welt 1,11) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 0,98 (grün, schlechteste Welt 0,89) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1 (grün, 10.150 Fälle) | 1 (grün, 9.446 Fälle) | 1 (grün, 16.465 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,03 (Info, 9.512 Fälle) | 1,01 (Info, 8.772 Fälle) | 1,01 (Info, 15.362 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 9,18 (grün, 10.150 Fälle) | 9,94 (grün, 9.446 Fälle) | 15,2 (grün, 16.465 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | 98,5 (grün, 616 Fälle) | 97,6 (grün, 616 Fälle) | 94,8 (gelb, 1.144 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 70 bis 100 | 80,4 (grün, 616 Fälle) | 85,0 (grün, 616 Fälle) | 77,1 (grün, 1.144 Fälle) | K7, A-106; die Vereine warten bewusst auf fallende Forderungen |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1 | 0,39 (grün, 600 Fälle) | 0,69 (grün, 616 Fälle) | 0,47 (grün, 1.140 Fälle) | K10, K32 d; gegen den üblichen Platz desselben Budgetrangs (A-118) |
| Saisons mit abgehängtem Verein (Kader im September mindestens 1,0 unter dem Schnitt der fünf schwächsten anderen) (%) | höchstens 25 | 29,5 (gelb, 44 Fälle) | 25 (grün, 44 Fälle) | 11,4 (grün, 88 Fälle) | K11, A-128; je Staffel, ohne Saison 1; Ziel gesetzt, kein DEL-Wert |
| Zugeteilte Jugendspieler im Kader am 1. September je Verein | ohne Ziel | 0,04 (Info) | 0,20 (Info) | 0,48 (Info) | A-114 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,00 (grün, 616 Fälle) | 0,99 (grün, 616 Fälle) | 0,99 (grün, 1.144 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,98 (grün, 616 Fälle) | 0,97 (grün, 616 Fälle) | 0,97 (grün, 1.144 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | -1,48 (grün, 90 Fälle) | -1,29 (grün, 120 Fälle) | -6,69 (grün, 109 Fälle) | K18; kleiner ist erlaubt |
| Mäzenvereine: mehr Monate in Eskalationsstufe 2 als andere, auch mit Zuschuss (Pkt) | ohne Ziel | -0,18 (Info) | -1,85 (Info) | -6,55 (Info) | A-125; die Zeile darüber wählt nach Zahlungen aus |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | 59,9 (grün, 279 Fälle) | 67,9 (grün, 140 Fälle) | 63,3 (grün, 60 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | 3,02 (grün, 167 Fälle) | 2,26 (grün, 95 Fälle) | 2,20 (grün, 38 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0,25 (grün, 616 Fälle) | 0,21 (grün, 616 Fälle) | 0,07 (grün, 1.144 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | 100 (grün, 44 Fälle) | 90,9 (grün, 44 Fälle) | K25 a |
| Absteiger: Spieler im Kader am 1. September | mind. 24 | – | 25,4 (grün, 44 Fälle) | 23,8 (gelb, 44 Fälle) | K25 b, A-114 |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | 0 (grün) | 0 (grün) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | 13,6 (grün, 44 Fälle) | 38,6 (rot, 44 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | 0,97 (grün, 44 Fälle) | 0,99 (grün, 44 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | 0,96 (grün, 44 Fälle) | 0,98 (grün, 44 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,84 (grün, 1.249 Fälle) | 0,76 (grün, 1.494 Fälle) | 0,73 (grün, 2.596 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | 13,1 (grün, 616 Fälle) | 16,6 (grün, 616 Fälle) | 12,4 (grün, 1.058 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | 0,42 (grün, 616 Fälle) | 0,56 (grün, 616 Fälle) | 0,41 (grün, 1.058 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | 0,81 (grün, 616 Fälle) | 1,79 (grün, 616 Fälle) | 1,04 (grün, 1.058 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 36,1 (Info, 8.926 Fälle) | 31,3 (Info, 8.547 Fälle) | 33,2 (Info, 15.087 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 8,90 (grün, 10.150 Fälle) | 7,55 (grün, 9.446 Fälle) | 11,0 (grün, 16.465 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 1,18 (gelb, 10.150 Fälle) | 0,46 (grün, 9.446 Fälle) | 0,36 (grün, 16.465 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | höchstens 1 | 0,03 (grün, 9.263 Fälle) | 0,09 (grün, 9.390 Fälle) | 0,08 (grün, 15.634 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 22,8 (Info, 9.263 Fälle) | 27,4 (Info, 9.390 Fälle) | 28,2 (Info, 15.634 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 0,69 (grün, 616 Fälle) | 0,80 (grün, 616 Fälle) | 0,92 (grün, 1.144 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0,39 (grün) | 0,07 (grün) | 0,05 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | 5,13 (grün, schlechteste Welt 3) | 7,38 (grün, schlechteste Welt 6,50) | – | K37 b; braucht 10 gezählte Saisons |
| Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 49,1 (gelb, 2.862 Fälle) | 53,9 (grün, 178 Fälle) | – (keine Daten, 0 Fälle) | K39 a, A-109; auch ausgestiegene Bieter |
| Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | ohne Ziel | 25,2 (Info, 2.549 Fälle) | 16,3 (Info, 172 Fälle) | – (keine Daten, 0 Fälle) | A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | 4,66 (grün, 616 Fälle) | 4,18 (grün, 616 Fälle) | 4,02 (grün, 1.144 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 0,05 (grün) | 0,14 (grün) | 0,36 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,28 (Info) | 2,07 (Info) | 3,51 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 2,83 (Info, 160 Fälle) | 1,80 (Info, 160 Fälle) | 1,47 (Info, 160 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 7,14 (Info, 616 Fälle) | 14,6 (Info, 616 Fälle) | 23,3 (Info, 1.144 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | -0,08 (Info, 6.286 Fälle) | -0,00 (Info, 5.840 Fälle) | -0,03 (Info, 10.980 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,96 (grün, schlechteste Welt 0,93) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,14 (gelb, schlechteste Welt 1,17) | K4 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,83 (rot, schlechteste Welt 0,78) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,19 (rot, schlechteste Welt 1,40) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,97 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,04 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,00 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,91 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,14 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,86 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 1,02 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 0,25 (grün) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 0,33 (grün, 60.087 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 32,4 (Info, 44 Fälle) | L28; kein Platz 0, zu teuer 1426 |
| Stichtage ohne Zusage (%) | höchstens 10 | 1,94 (grün, 36.774 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 0 (grün, 2.376 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0 (Info, 0 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,63 (Info, 2.376 Fälle) | K31 d; Lückenfüller aus der eigenen Akademie (A-100) |
| Davon in der Saison durch einen Stärkeren vom Markt ersetzt (%) | ohne Ziel | 71,6 (Info, 1.506 Fälle) | A-100; 80 blieben am Markt |
| Vereine mit mehr als fünf Lückenfüllern am 1. September (%) | ohne Ziel | 1,09 (Info, 2.376 Fälle) | A-100; insgesamt 697 Lückenfüller |
| Vereinslose am 1. September je Welt | ohne Ziel | 89,2 (Info, 44 Fälle) | A-98 |
| Vereinslose Anfang Dezember je Welt | ohne Ziel | 22,1 (Info, 44 Fälle) | A-98 |
| Neuzugänge Juli: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,95 (Info, 7.269 Fälle) | A-100 |
| Neuzugänge August bis Oktober: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,98 (Info, 3.323 Fälle) | A-100 |
| Neuzugänge November bis Februar: Gehalt ÷ Basispreis (×) | ohne Ziel | 1,07 (Info, 179 Fälle) | A-100 |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 1,80 (Info, 79 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0,09 (Info, 4 Fälle) | O-120 |
| Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt | ohne Ziel | 2 (Info, 47 Fälle) | O-120; längste Strecke 5 Saisons |
| Unter der Kontountergrenze: Saisons in Folge | höchstens 2 | 2,49 (gelb, 333 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 20 | 23,8 (gelb) | L4; Ausland zählt mit |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 59,5 (Info, 2.616 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 2 | 1,52 (grün) | A21, A-110; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,29 (grün, schlechteste Welt 1,41) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 2.592 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 17.539 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 311 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 6.243 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 10.680 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 5.758 Fälle) | K25 f, L29; geprüft: 5758, davon nach der Hauptrunde 1023 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 1.828 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 198 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 123.768 Fälle) | A12 |

### Sparstufen

| Kennzahl | Liga | Anteil (%) | Ziel | Urteil | Zeile |
|---|---|---|---|---|---|
| Vereinsmonate in Sparstufe 1 oder höher | Liga 1 | 15,3 | höchstens 25 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 2 | 25,7 | höchstens 35 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 3 | 37,4 | höchstens 40 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 1 | 2,0 | höchstens 5 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 2 | 5,5 | höchstens 10 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 3 | 8,0 | höchstens 10 | grün | K13; ohne K-22 – |

`k22-aus` setzt alle Stellwerte auf den Stand vor K-22. Ohne Schalter bleiben auch dort neu: Klauseln wirken, sobald Auf- oder Abstieg feststeht, auch auf Vorverträge (L28, L58); vorher erst am 1. August; Verfallene Vorverträge enden mit der Saisonbilanz (L78), Logenmiete in Betreiberhallen halbiert (L80); neu gemischte Spielstile der KI (O-114); nach einem Gehaltsverzicht gilt in Planung und Abfindung das volle Gehalt (B-48, B-49); Abstiegsgefahr gilt auch nach der Hauptrunde bis zur Entscheidung (L29, B-44); Sponsoren der Auf- und Absteiger nach der neuen Liga (L42); Hochrechnung des Kontos (bestimmt die Sparstufe): Prämie der Mannschaft und Sommerlager eingerechnet (L60), Playoff-Heimspiele nach der Chance je Runde (L65); Neue Frist eines Spielers, wenn die alte ohne offenes Angebot verstrichen ist; abgebrochene Gespräche gelten für Ausgelaufene über den Sommer weiter (L26); Startpreise stehen schon vor der ersten Planung der Startwelt.

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 |
|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,11 | 3,09 | 3,41 | 3,50 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,25 | 2,54 | 2,52 | 2,59 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,42 | 2,40 | 2,41 | 2,26 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 3,78 | 4,02 | 3,95 | 4,62 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,07 | 3,21 | 3,34 | 2,85 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 4,20 | 3,65 | 3,80 | 3,47 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -4,32 | 5,78 | 5,89 | 12,25 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -1,42 | -5,06 | -17,71 | -12,27 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | 0,18 | -2,73 | -4,02 | 6,08 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -6,56 | -3,21 | -7,92 | 11,33 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -11,19 | -16,65 | -20,40 | -18,43 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -4,66 | -4,51 | -9,95 | -1,52 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | -3,62 | -4,28 | -1,14 | -10,68 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | 8,73 | -2,43 | 6,38 | -4,34 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | -14,41 | -10,55 | -6,33 | -2,72 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,99 | 0,99 | 1,01 | 1,06 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,95 | 1,02 | 1,01 | 0,98 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,10 | 1,03 | 1,11 | 1,17 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,00 | 0,91 | 1,10 | 1,08 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,96 | 0,94 | 1,09 | 1,00 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,00 | 0,95 | 1,14 | 1,10 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,02 | – | 1,08 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,98 | 1,04 | 1,08 | 1,00 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,13 | 1,05 | 1,19 | 1,19 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,94 | 0,97 | 1,04 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,91 | 1,00 | 1,04 | 0,97 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,81 | 0,93 | 0,93 | 0,94 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,84 | – | 0,94 | 1,07 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 0,98 | 0,91 | 1,04 | 1,27 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,25 | 1,09 | 1,24 | 1,31 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,12 | 1,04 | 1,04 | 1,20 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,08 | 1,08 | 1,04 | 1,11 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,02 | 1,00 | 0,89 | 1,02 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | 6,00 | 6,50 | 5,00 | 3,00 |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | 6,50 | 6,50 | 8,50 | 8,00 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,41 | 1,41 | 1,30 | 1,25 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,93 | 0,94 | 0,98 | 1,01 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,15 | 1,16 | 1,17 | 1,08 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,85 | 0,78 | 0,81 | 0,86 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,10 | 1,40 | 1,06 | 1,20 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,1 / 9,0 / 2,0 | 14,2 / 9,0 / 2,1 | 13,7 / 8,6 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 36 | 35 | 30 |
| A15 Neuzugänge je Verein | 8,1 | 8,6 | 10,4 |
| A23 Ausländer je Verein | 9,6 | 4,8 | 2,7 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,09 | 1,05 | 0,92 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,6 |
| A31 Deutsche bis U23 je Verein | 5,3 | 6,5 | 5,6 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 14,5 | 0,8 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 41 | 99 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,4 · 11,3 | 18 · 8,8 · 8,9 | 20 · 6,4 · 6,4 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 94 | 173 | 16,9 | 13,3 | 13,1 |
| Liga 1 | Mitte | 96 | 102 | 13,4 | 12,5 | 12,4 |
| Liga 1 | vier ärmste | 94 | 27 | 6,2 | 11,4 | 11,4 |
| Liga 2 | vier reichste | 96 | 139 | 2,3 | 10,8 | 10,6 |
| Liga 2 | Mitte | 96 | 100 | 1,1 | 10,3 | 10,3 |
| Liga 2 | vier ärmste | 96 | 34 | 0,1 | 9,6 | 9,5 |
| Liga 3 | vier reichste | 95 | 140 | 0,0 | 9,2 | 9,2 |
| Liga 3 | Mitte | 95 | 64 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 95 | 59 | 0,0 | 7,8 | 7,8 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 9 | 11 | 19 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 3 | 9 | 13 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 2 | 5 | 3 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 2 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 5 | 11 | 23 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 36 | 43 | 66 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 7 | 10 | 13 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 27,9 · 10 | 41,1 · 6 | 87,1 · 5 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 15 | 26 | 37 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 143 / 88 | 133 / 82 | 250 / 125 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 37 · 1,03 | 44 · 1,01 | 72 · 1,00 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 42 · 1,04 | 30 · 1,02 | 15 · 1,07 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 22 · 1,04 | 26 · 1,05 | 13 · 1,11 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 72 · 0,97 | 72 · 0,98 | 73 · 0,99 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 22 · 1,15 | 22 · 1,10 | 21 · 1,09 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 7 · 1,34 | 6 · 1,18 | 6 · 1,15 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 28 · 44 | 28 · 47 | 27 · 45 |
| ab Stärke 12 | 25 · 38 (5775 Fälle) | 29 · 37 (383 Fälle) | – · – (0 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | -0,08 (2920) | -0,00 (2593) | -0,03 (5431) |
| 2 | -0,06 (1976) | 0,01 (1924) | -0,01 (3310) |
| 3 und mehr | -0,11 (1390) | -0,04 (1323) | -0,07 (2239) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,98 (9832) | 1,04 (1652) | 1,09 (1427) |
| 9 bis unter 11 | 1,04 (6827) | 1,07 (2996) | 1,08 (2492) |
| 11 bis unter 13 | 1,03 (2705) | 1,04 (2694) | 1,05 (1524) |
| ab 13 | 1,01 (1517) | 1,01 (1200) | 1,04 (541) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,83 | 0,91 | 1,00 | 0,85 | 44,3 | 14,1 |
| 8 | 0,96 | 1,08 | 1,19 | 1,00 | 156,1 | 5,5 |
| 9 | 1,00 | 1,13 | 1,24 | 1,05 | 200,5 | 4,3 |
| 10 | 1,03 | 1,13 | 1,23 | 1,07 | 128,9 | 14,3 |
| 11 | 1,00 | 1,12 | 1,26 | 1,04 | 103,1 | 3,3 |
| 12 | 0,99 | 1,13 | 1,35 | 1,04 | 78,2 | 1,4 |
| 13 | 0,99 | 1,12 | 1,20 | 1,03 | 55,8 | 1,1 |
| 14 | 0,99 | 1,08 | 1,18 | 1,02 | 36,6 | 1,4 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.0490526315789481,1.1420120120120136,1.0706666666666664,1.062505720823801,1.0630334728033477,1.0328494623655922,1.034179408766565,1.049096109839817,1.0251125401929262,1.0245797413793094,1.0209607438016521,1.0353973168214652]},{"name":"Stärke 11","values":[1.056870967741935,1.0633524355300865,1.0405821205821206,1.0650855745721275,1.0373453093812381,1.0513002364066193,1.0564435146443518,1.0339578947368424,1.0238189845474615,1.0343617021276592,1.0228701594533036,1.0337136465324375]},{"name":"Stärke 13","values":[1.0619008264462806,1.0426470588235297,1.0255123674911661,1.0544495412844037,1.0123104693140799,1.0711061946902658,1.0495785440613032,1.0018932038834945,0.9997211155378488,1.0208000000000002,1.0123529411764707,1.0053164556962024]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 49 | 38 | 21 | 4 |
| 09 | 25 | 20 | 14 | 0 |
| 10 | 357 | 41 | 28 | 2 |
| 11 | 342 | 31 | 20 | 0 |
| 12 | 109 | 77 | 77 | 0 |
| 01 | 97 | 127 | 140 | 0 |
| 02 | 79 | 133 | 111 | 0 |
| 03 | 47 | 30 | 25 | 0 |
| 04 | 38 | 23 | 25 | 0 |
| 05 | 142 | 33 | 32 | 0 |
| 06 | 142 | 58 | 67 | 0 |
| 07 | 187 | 211 | 201 | 10 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 0 / 100 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 57 / 43 / 0 |
| knapp | 40 / 60 / 0 | 49 / 51 / 0 | 48 / 52 / 0 |
| hinten | 56 / 44 / 0 | 58 / 42 / 0 | 62 / 38 / 0 |
| klar hinten | 0 / 0 / 100 | 57 / 43 / 0 | 73 / 27 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 40 |
| Bauchgefühl | 11 |
| Treue | 10 |
| Ruhe im Verein | 9 |
| Rolle | 9 |
| sportliche Aussicht | 7 |
| will höher spielen | 4 |
| Klauseln | 4 |
| Vertragslänge | 2 |
| Liga | 1 |
| Fans | 1 |
| Aufstieg | 0 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |
| Vereinsmensch | 0 |

A8, A11 Warum Plätze am 1. September frei sind (je Welt und Saison), mit dem letzten Grund bis dahin. Vergeblich gesucht wurde je Platz 15,7-mal, auch an später besetzten:

| letzter Grund | Plätze |
|---|---|
| Budget | 12,0 |
| kein Kandidat | 5,2 |
| nicht gesucht | 2,8 |
| Spieler: lowball | 0,5 |
| Spieler: insulted | 0,3 |
| Spieler: blocked | 0,3 |
| kein Passender | 0,2 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 136,3 |
| über Einzelvertrag | 89,8 |
| lowball | 86,7 |
| insulted | 56,9 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 40,1 |
| invalid: keine Ausländerlizenz frei | 1,6 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 316,6 |
| Spieler: insulted | 204,5 |
| Spieler: blocked | 182,2 |
| Budget | 136,3 |
| über Einzelvertrag | 89,8 |
| lowball | 86,7 |
| insulted | 56,9 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 40,1 |
| invalid: keine Ausländerlizenz frei | 1,6 |
| Spieler: invalid | 1,4 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 141,2 |
| Karriereende | 91,2 |
| Ausland | 39,6 |
| Jugendspieler ersetzt | 22,7 |
| Ausstiegsklausel | 8,8 |
| Regionalliga | 8,1 |
| übrige | 1,8 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 147,2 |
| Neuling | 45,0 |
| eigener Nachwuchs | 44,8 |
| Notfall-Nachwuchs | 34,2 |
| neue Ausländer | 26,4 |
| Rückkehrer | 9,6 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 141,2 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[502,540,549,564.5,557,557,543.75,531,526.5,533.5,524.5,527.75]},{"name":"9–10","values":[481.25,448.75,428.75,429,438.25,441.5,457,461.25,477.5,475.5,481.25,490.5]},{"name":"11–12","values":[242.5,248.5,245.5,245.25,239.75,235.5,228.5,226.5,217.25,210,211.5,202.75]},{"name":"ab 13","values":[94,104.25,104.25,100.25,102.75,104.25,105.25,108,113.5,119.75,121.5,124.25]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[840,846.5,813.5,799.25,799.25,792.25,792,786.5,790.5,795,793.75,798]},{"name":"Verteidiger","values":[532.5,527.5,519.5,515.5,510.25,512,506.75,504.25,510.25,505,504.75,505.75]},{"name":"Torhüter","values":[118.25,121,118.5,117.75,117.25,118.25,120.75,119.5,120.5,121,120.25,123]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1198.75,1189.5,1143.25,1122.75,1120.75,1120.25,1121.5,1117.25,1129.5,1133.25,1132.75,1146.25]},{"name":"Ausländer","values":[292,305.5,308.25,309.75,306,302.25,298,293,291.75,287.75,286,280.5]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[441.25,411.75,383,383,383,389,408.75,428.5,426.75,429,430.5,438]},{"name":"24–30","values":[666.5,672,639.25,638.25,642.5,615.25,591.75,548.5,538.5,535.25,540.5,550]},{"name":"ab 31","values":[383,411.25,429.25,411.25,401.25,418.25,419,433.25,456,456.75,447.75,438.75]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[25,34.5,27,19,20.25,20,21.5,22.75,25.25,26.5,25.5,26.5]},{"name":"ab Stärke 9","values":[81.5,78.5,46.75,45.75,46.25,41.75,49.75,45.5,48.75,57.25,51.25,57.25]},{"name":"freie Cheftrainer","values":[20,20.25,20.5,21,21,21,21.5,21.75,22.25,22.75,22.75,23]},{"name":"übrige freie Rollen","values":[48,49.5,128.75,159.75,188.5,215.25,240.25,268.5,302.25,326.5,343.25,367.75]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 21 / 21 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| endgültiges Ziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel im Mai: Titel je Saison | 1,9 | 1,6 | 3,4 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 42 | 52 | 61 |
| Lage Win now | 25 | 19 | 13 |
| Lage Build | 23 | 20 | 18 |
| Lage Win tomorrow | 7 | 8 | 9 |
| Lage Dynastie | 3 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 213 · 8 | 43 · 5 | 6 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 30 · 3 | 10 · 1 | 2 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 35 · 30 | 25 · 19 | 7 · 6 |
| Prestige: ganzer Sommer · davon im August | 86 · 57 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 60 | 53 | 12 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,00 | 1,01 | 1,04 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,11 | 0,18 | 0,04 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,67 | 0,42 | 0,38 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 65 | 35 | 9 |
| K34 Absteiger: Budget Mai ÷ September | – | 0,97 | 0,99 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 75 · 25 | 15 · 2 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.1577416557612987,1.3357036851258506,2.042905822425199,3.230920764694318,3.6784945335028736,2.026333463471412,3.092929994245054,2.809798014383806,2.3998942274504005,4.263373362281184,1.7780022175317092,2.6162344042474475]},{"name":"Liga 2","values":[1.4056194028423445,2.4859125989957263,1.474664934648806,2.392981604239062,3.2837196729483775,1.3370874714724175,0.6390066715891833,1.59817858732886,1.3113106258315967,1.8711360099228176,1.6532455788633094,2.3475977309467817]},{"name":"Liga 3","values":[1.665362934407046,1.5005620817728498,1.7279549160123766,1.4841072309714678,0.9113018903982586,2.874815835380911,1.8219566157439575,1.2524584363208002,0.881487106566369,1.6880515304268804,1.1859671303878399,0.7616014720770994]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 44 von 616 · 111 | 90 von 616 · 68 | 266 von 1144 · 31 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,24 · 97 | 0,17 · 122 | 0,09 · 145 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 6 · 5 | 3 · 0 | 2 · 0 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 44 | 0,0 · 9,8 · 44 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 5,8 · 1 · 14 | 7,3 · 1 · 14 |
| K19 a Aufhebungen je Verein und Sommer | 0,27 | 0,15 | 0,03 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,998 · 0,994 | 0,994 · 0,990 | 0,992 · 0,988 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 17 | 0,0 · 3 | 0,0 · 2 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,0.9983928571428571,0.9977499999999999,0.9937321428571428,0.9987946428571429,1.0000803571428571,0.9965446428571428,0.9977499999999999,0.9996785714285714,1.0005625,0.9966249999999999,0.9984732142857142]},{"name":"Liga 2","values":[1,0.9967857142857143,0.9981517857142856,0.9986339285714285,0.9922053571428571,0.9940535714285715,0.9980714285714285,0.9967053571428571,0.9909196428571427,0.9886696428571429,0.9926071428571428,0.9921249999999999]},{"name":"Liga 3","values":[1,0.994375,0.9910432692307694,0.9926009615384617,0.9928173076923076,0.9896586538461538,0.9897451923076923,0.9881442307692307,0.9920384615384615,0.9927307692307692,0.994375,0.9938125]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,-1.3682120907663096,0.8899742726533088,0.10202948768018738,0.41227189717797885,0.3486897139001761,-0.1491700994147726,1.3514554861459518,0.8774951565713425,0.7795487382448698,0.13698098898783276,0.3130497220426284]},{"name":"Liga 2","values":[null,2.3507899346644194,1.6973474508348447,2.514291010998985,-0.23085107627336665,1.5292026215289543,1.0695271390012284,1.848127395816285,0.7837876162030026,0.2957224463961413,0.6605490212194274,1.5743894589234098]},{"name":"Liga 3","values":[null,3.6724238478413014,3.1223386174898766,3.424058935583731,3.362711253726416,3.4841019411174114,4.085239343339405,7.991354241606859,3.0799291479487203,3.0180615442646763,4.196476204269642,2.7092118593585948]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.3989141769452533,1.434096359603684,1.4779754484971153,1.4495678423723724,1.5121376043415427,1.4880888787555517,1.510504553231324,1.4893536985875784,1.4838449598974506,1.482358686253699,1.441793477274913,1.4371407891892374]},{"name":"Liga 2","values":[1.4952509092799207,1.653986557205139,1.4998949887767898,1.5831559402790105,1.5890105634272293,1.6133990206590396,1.790397680415826,1.7022954205862317,1.5092613701026574,1.4554378517221667,1.3516623081431967,1.5649928755501283]},{"name":"Liga 3","values":[2.105607407352699,1.7565679185042615,1.7640926951905729,1.827340114427479,1.837636237169129,1.9283954004503145,1.9549320805884483,1.7994258689798115,1.8808941753231987,1.7724004375052513,1.9357420112815458,1.7956142981105452]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.491908811322423,1.4414697037959556,1.4801058542231822,1.4781785480565799,1.4677289015804769,1.5376759516734646,1.5097944275873254,1.485024471068708,1.4948630306469088,1.486206560303029,1.4971033166684318,1.4479861040105348]},{"name":"Liga 2","values":[1.4117604946296245,1.4052439450232548,1.4059027446283987,1.3963209794247577,1.3473300827257932,1.3820186358302498,1.3479725525099981,1.3165724467247837,1.3085243326107172,1.2924031494191095,1.3287444311049479,1.3082551445060315]},{"name":"Liga 3","values":[1.7197386988951804,1.65574107855883,1.6639129352998774,1.641251609641646,1.6163087130136784,1.6362680750608616,1.5686090665975256,1.6342889503980405,1.6587718143950345,1.589059202027466,1.5767877443010758,1.5088871986351557]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,08 | 0,12 | 258 |
| ohne Ausbau | 1,04 | 0,02 | 1856 |

K10, K32 Tabellenplatz minus üblicher Platz desselben Budgetrangs (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | -0,2 (283 Fälle) | 0,3 (241 Fälle) | 0,5 (297 Fälle) |
| Konzern | 0,3 (146 Fälle) | -0,3 (26 Fälle) | -0,5 (4 Fälle) |
| Mäzen | 0,1 (121 Fälle) | 0,1 (156 Fälle) | -0,0 (150 Fälle) |
| Ausbildung | -0,4 (50 Fälle) | -0,7 (110 Fälle) | 0,0 (167 Fälle) |
| Aufsteiger | 0,5 (16 Fälle) | -0,2 (83 Fälle) | -0,3 (526 Fälle) |
| Bieter nüchtern | 0,2 | 0,1 | -0,0 |
| Bieter normal | -0,2 | -0,4 | 0,1 |
| Bieter hitzig | 0,1 | 0,2 | -0,1 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 26 · 454 | 23 · 222 | 27 · 102 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 10 · 1,7 · 3 | 1 · 3,0 · 3 | 1 · 2,0 · 2 |

