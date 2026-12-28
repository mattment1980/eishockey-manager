# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund an Plätzen, die am 1. September frei sind | Budget 51,8 %; Budget 51,8 % von 1329 | ohne Ziel (A-126) | Info |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 40,7 % von 9871 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,1 / 0,5 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 231 | 70 | 28 |
| Spitze (oberste 15 %) | 505 | 155 | 56 |
| Stamm | 256 | 74 | 28 |
| Ergänzung (untere 30 %) | 55 | 20 | 13 |
| höchstes Gehalt je Verein | 627 | 200 | 73 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 52 / 48 / 0 | 47 / 53 / 1 | 53 / 47 / 1 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 59 / 37 / 5 | 58 / 38 / 5 | 59 / 36 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 25,2 (grün, 616 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 7,98 (grün, 616 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | ohne Ziel | 66,7 (Info, 6 Fälle) | 65,2 (Info, 23 Fälle) | 29,4 (Info, 34 Fälle) | A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | ohne Ziel | 0,24 (Info) | 0,23 (Info) | 0,16 (Info) | A6; ohne Ziel, es zählen die Punkte (A-107) |
| 15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele | mind. 3 | 5,33 (grün) | 5,54 (grün) | 3,74 (grün) | A6, A-107; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,03 (grün, schlechteste Welt 1,07) | 1,02 (grün, schlechteste Welt 0,95) | 1,10 (grün, schlechteste Welt 1,17) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,02 (grün, schlechteste Welt 0,96) | 1,01 (grün, schlechteste Welt 0,92) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,06 (grün, schlechteste Welt 1,11) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,02 (grün, schlechteste Welt 1,06) | 1,01 (grün, schlechteste Welt 0,96) | 1,09 (grün, schlechteste Welt 1,13) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,03 (grün, schlechteste Welt 1,06) | 1,02 (grün, schlechteste Welt 0,94) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 0,93 (grün, schlechteste Welt 0,92) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,88 (grün, schlechteste Welt 0,84) | 0,96 (grün, schlechteste Welt 0,92) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | 1,23 (gelb, schlechteste Welt 1,33) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,09 (grün, schlechteste Welt 1,19) | 1,07 (grün, schlechteste Welt 1,11) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,03 (grün, schlechteste Welt 0,92) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1 (grün, 10.216 Fälle) | 1 (grün, 9.410 Fälle) | 1 (grün, 16.057 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,04 (Info, 9.567 Fälle) | 1,02 (Info, 8.739 Fälle) | 1,02 (Info, 14.973 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 9,34 (grün, 10.216 Fälle) | 9,95 (grün, 9.410 Fälle) | 14,7 (grün, 16.057 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | 98,5 (grün, 616 Fälle) | 97,2 (grün, 616 Fälle) | 93,6 (gelb, 1.144 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 70 bis 100 | 81,2 (grün, 616 Fälle) | 85,3 (grün, 616 Fälle) | 77,7 (grün, 1.144 Fälle) | K7, A-106; die Vereine warten bewusst auf fallende Forderungen |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1 | 1,25 (gelb, 616 Fälle) | 0,79 (grün, 616 Fälle) | 0,59 (grün, 1.144 Fälle) | K10, K32 d; gegen den üblichen Platz desselben Budgetrangs (A-118) |
| Saisons mit abgehängtem Verein (Kader im September mindestens 1,0 unter dem Schnitt der fünf schwächsten anderen) (%) | höchstens 25 | 22,7 (grün, 44 Fälle) | 22,7 (grün, 44 Fälle) | 12,5 (grün, 88 Fälle) | K11, A-128; je Staffel, ohne Saison 1; Ziel gesetzt, kein DEL-Wert |
| Zugeteilte Jugendspieler im Kader am 1. September je Verein | ohne Ziel | 0,05 (Info) | 0,28 (Info) | 0,73 (Info) | A-114 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,00 (grün, 616 Fälle) | 0,99 (grün, 616 Fälle) | 0,99 (grün, 1.144 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,93 (grün, 616 Fälle) | 0,97 (grün, 616 Fälle) | 0,96 (grün, 1.144 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | -2,76 (grün, 99 Fälle) | 1,29 (grün, 120 Fälle) | -10,3 (grün, 103 Fälle) | K18; kleiner ist erlaubt |
| Mäzenvereine: mehr Monate in Eskalationsstufe 2 als andere, auch mit Zuschuss (Pkt) | ohne Ziel | -2,27 (Info) | 0,99 (Info) | -9,12 (Info) | A-125; die Zeile darüber wählt nach Zahlungen aus |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | 59,3 (grün, 280 Fälle) | 72,0 (grün, 132 Fälle) | 54,2 (grün, 48 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | 2,99 (grün, 166 Fälle) | 2,56 (grün, 95 Fälle) | 2,31 (grün, 26 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0,26 (grün, 616 Fälle) | 0,22 (grün, 616 Fälle) | 0,05 (grün, 1.144 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | 100 (grün, 44 Fälle) | 86,4 (grün, 44 Fälle) | K25 a |
| Absteiger: Spieler im Kader am 1. September | mind. 24 | – | 25,2 (grün, 44 Fälle) | 23,7 (gelb, 44 Fälle) | K25 b, A-114 |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | 0 (grün) | 0 (grün) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | 20,5 (gelb, 44 Fälle) | 47,7 (rot, 44 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | 0,99 (grün, 44 Fälle) | 1,00 (grün, 44 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | 0,95 (grün, 44 Fälle) | 0,97 (grün, 44 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,79 (grün, 1.220 Fälle) | 0,75 (grün, 1.525 Fälle) | 0,75 (grün, 2.426 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | 11,9 (grün, 616 Fälle) | 14,4 (grün, 616 Fälle) | 11,9 (grün, 1.059 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | 0,38 (grün, 616 Fälle) | 0,48 (grün, 616 Fälle) | 0,40 (grün, 1.059 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | 0,65 (grün, 616 Fälle) | 1,14 (grün, 616 Fälle) | 1,23 (grün, 1.059 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 36,3 (Info, 9.022 Fälle) | 32,6 (Info, 8.462 Fälle) | 34,1 (Info, 14.710 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 9,08 (grün, 10.216 Fälle) | 8,48 (grün, 9.410 Fälle) | 11,5 (grün, 16.057 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 1,06 (gelb, 10.216 Fälle) | 0,60 (grün, 9.410 Fälle) | 0,44 (grün, 16.057 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | höchstens 1 | 0,05 (grün, 9.397 Fälle) | 0,12 (grün, 9.272 Fälle) | 0,16 (grün, 15.372 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 23,8 (Info, 9.397 Fälle) | 30,9 (Info, 9.272 Fälle) | 58,8 (Info, 15.372 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 0,80 (grün, 616 Fälle) | 0,85 (grün, 616 Fälle) | 0,95 (grün, 1.144 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0,20 (grün) | 0,02 (grün) | 0 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | 6 (grün, schlechteste Welt 4,50) | 7,63 (grün, schlechteste Welt 6,50) | – | K37 b; braucht 10 gezählte Saisons |
| Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 49,6 (gelb, 2.789 Fälle) | 53,5 (grün, 202 Fälle) | – (keine Daten, 0 Fälle) | K39 a, A-109; auch ausgestiegene Bieter |
| Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | ohne Ziel | 25,9 (Info, 2.694 Fälle) | 28 (Info, 175 Fälle) | – (keine Daten, 0 Fälle) | A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | 4,59 (grün, 616 Fälle) | 3,35 (grün, 616 Fälle) | 3,90 (grün, 1.144 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 0,07 (grün) | 0,23 (grün) | 0,39 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,17 (Info) | 2,06 (Info) | 3,73 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 2,65 (Info, 160 Fälle) | 1,83 (Info, 160 Fälle) | 1,51 (Info, 160 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 6,98 (Info, 616 Fälle) | 16,2 (Info, 616 Fälle) | 23,8 (Info, 1.144 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | -0,07 (Info, 6.131 Fälle) | -0,01 (Info, 5.818 Fälle) | -0,04 (Info, 10.593 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,97 (grün, schlechteste Welt 0,94) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,10 (gelb, schlechteste Welt 1,14) | K4 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,83 (rot, schlechteste Welt 0,81) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,22 (rot, schlechteste Welt 1,33) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,99 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,02 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,01 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,92 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,12 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,88 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 1,02 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 0,45 (grün) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 0,31 (grün, 59.578 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 32,4 (Info, 44 Fälle) | L28; kein Platz 0, zu teuer 1426 |
| Stichtage ohne Zusage (%) | höchstens 10 | 2,05 (grün, 36.431 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 0 (grün, 2.376 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0 (Info, 0 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,75 (Info, 2.376 Fälle) | K31 d; Lückenfüller aus der eigenen Akademie (A-100) |
| Davon in der Saison durch einen Stärkeren vom Markt ersetzt (%) | ohne Ziel | 63,3 (Info, 1.772 Fälle) | A-100; 86 blieben am Markt |
| Vereine mit mehr als fünf Lückenfüllern am 1. September (%) | ohne Ziel | 2,40 (Info, 2.376 Fälle) | A-100; insgesamt 1039 Lückenfüller |
| Vereinslose am 1. September je Welt | ohne Ziel | 95,6 (Info, 44 Fälle) | A-98 |
| Vereinslose Anfang Dezember je Welt | ohne Ziel | 23 (Info, 44 Fälle) | A-98 |
| Neuzugänge Juli: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,95 (Info, 6.734 Fälle) | A-100 |
| Neuzugänge August bis Oktober: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,98 (Info, 3.418 Fälle) | A-100 |
| Neuzugänge November bis Februar: Gehalt ÷ Basispreis (×) | ohne Ziel | 1,03 (Info, 167 Fälle) | A-100 |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 3 (Info, 132 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0,11 (Info, 5 Fälle) | O-120 |
| Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt | ohne Ziel | 5 (Info, 63 Fälle) | O-120; längste Strecke 7 Saisons |
| Unter der Kontountergrenze: Saisons in Folge | höchstens 2 | 2,49 (gelb, 338 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 20 | 25,3 (rot) | L4; Ausland zählt mit |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 64,6 (Info, 2.844 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 2 | 1,56 (grün) | A21, A-110; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,40 (grün, schlechteste Welt 1,70) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 2.592 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 17.462 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 300 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 6.257 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 10.703 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 5.458 Fälle) | K25 f, L29; geprüft: 5458, davon nach der Hauptrunde 867 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 1.805 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 188 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 123.768 Fälle) | A12 |

### Sparstufen

| Kennzahl | Liga | Anteil (%) | Ziel | Urteil | Zeile |
|---|---|---|---|---|---|
| Vereinsmonate in Sparstufe 1 oder höher | Liga 1 | 15,3 | höchstens 25 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 2 | 24,2 | höchstens 35 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 3 | 40,7 | höchstens 40 | gelb | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 1 | 2,3 | höchstens 5 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 2 | 6,7 | höchstens 10 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 3 | 11,1 | höchstens 10 | rot | K13; ohne K-22 – |

`k22-aus` setzt alle Stellwerte auf den Stand vor K-22. Ohne Schalter bleiben auch dort neu: Klauseln wirken, sobald Auf- oder Abstieg feststeht, auch auf Vorverträge (L28, L58); vorher erst am 1. August; Verfallene Vorverträge enden mit der Saisonbilanz (L78), Logenmiete in Betreiberhallen halbiert (L80); neu gemischte Spielstile der KI (O-114); nach einem Gehaltsverzicht gilt in Planung und Abfindung das volle Gehalt (B-48, B-49); Abstiegsgefahr gilt auch nach der Hauptrunde bis zur Entscheidung (L29, B-44); Sponsoren der Auf- und Absteiger nach der neuen Liga (L42); Hochrechnung des Kontos (bestimmt die Sparstufe): Prämie der Mannschaft und Sommerlager eingerechnet (L60), Playoff-Heimspiele nach der Chance je Runde (L65); Neue Frist eines Spielers, wenn die alte ohne offenes Angebot verstrichen ist; abgebrochene Gespräche gelten für Ausgelaufene über den Sommer weiter (L26); Startpreise stehen schon vor der ersten Planung der Startwelt.

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 |
|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,42 | 2,89 | 3,63 | 2,93 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,42 | 2,69 | 2,53 | 2,14 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,41 | 2,44 | 2,52 | 2,45 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 4,23 | 3,58 | 4,64 | 3,46 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,53 | 3,74 | 3,04 | 2,79 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 3,89 | 3,83 | 4,26 | 4,11 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | 0,20 | 19,19 | 10,22 | 10,48 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | 6,83 | 9,12 | -6,36 | -8,74 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | 5,74 | 2,98 | 1,50 | -0,35 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -10,04 | 13,18 | 5,85 | 0,19 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -1,33 | -1,01 | -24,14 | -17,73 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | 0,36 | -3,38 | -2,65 | -9,97 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | -3,57 | -1,58 | -2,18 | -3,59 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | -3,17 | -4,05 | -12,10 | -8,40 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | -1,55 | 1,73 | -2,31 | -8,44 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,01 | 1,02 | 1,02 | 1,07 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,95 | 1,03 | 1,05 | 1,03 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,11 | 1,04 | 1,09 | 1,17 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,03 | 1,03 | 1,06 | 0,96 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,97 | 1,04 | 1,10 | 0,92 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,10 | 1,00 | 1,11 | 1,05 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,02 | 1,00 | 1,06 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,96 | 1,01 | 1,09 | 0,97 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,12 | 1,03 | 1,13 | 1,10 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,00 | 1,04 | 1,06 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,94 | 1,05 | 1,10 | 1,00 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,92 | 0,96 | 0,92 | 0,92 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,88 | 0,91 | 0,90 | 0,84 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 1,03 | 0,92 | 0,93 | 0,96 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,24 | 1,03 | 1,30 | 1,33 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,19 | 1,06 | 1,04 | 1,05 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,11 | 1,07 | 1,08 | 1,01 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,06 | 1,11 | 0,92 | 1,03 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | 5,50 | 6,00 | 4,50 | 8,00 |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | 8,50 | 6,50 | 9,00 | 6,50 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,70 | 1,44 | 1,30 | 1,30 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,97 | 0,98 | 0,94 | 1,00 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,14 | 1,06 | 1,12 | 1,08 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,82 | 0,81 | 0,88 | 0,82 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,17 | 1,33 | 1,16 | 1,21 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,1 / 9,0 / 2,0 | 14,2 / 9,0 / 2,1 | 13,7 / 8,6 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 38 | 35 | 30 |
| A15 Neuzugänge je Verein | 8,0 | 8,3 | 10,3 |
| A23 Ausländer je Verein | 9,5 | 4,9 | 2,6 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,13 | 1,04 | 0,90 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,6 |
| A31 Deutsche bis U23 je Verein | 5,2 | 6,6 | 5,8 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 14,6 | 0,8 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 41 | 99 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,5 · 11,6 | 19 · 8,7 · 8,7 | 21 · 6,4 · 6,6 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 94 | 177 | 17,2 | 13,4 | 13,1 |
| Liga 1 | Mitte | 96 | 111 | 13,0 | 12,5 | 12,4 |
| Liga 1 | vier ärmste | 95 | 24 | 6,3 | 11,5 | 11,4 |
| Liga 2 | vier reichste | 97 | 150 | 2,6 | 10,8 | 10,7 |
| Liga 2 | Mitte | 97 | 83 | 0,8 | 10,3 | 10,2 |
| Liga 2 | vier ärmste | 96 | 30 | 0,1 | 9,5 | 9,5 |
| Liga 3 | vier reichste | 95 | 191 | 0,0 | 9,2 | 9,2 |
| Liga 3 | Mitte | 95 | 59 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 95 | 52 | 0,0 | 7,8 | 7,8 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 4 | 15 | 10 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 2 | 7 | 18 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 1 | 6 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 4 | 19 | 20 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 33 | 62 | 57 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 8 | 12 | 10 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 27,5 · 10 | 42,2 · 5 | 87,7 · 5 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 15 | 24 | 41 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 139 / 93 | 132 / 82 | 241 / 124 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 38 · 1,03 | 39 · 1,00 | 72 · 1,00 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 40 · 1,03 | 34 · 1,04 | 16 · 1,09 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 22 · 1,06 | 27 · 1,05 | 13 · 1,13 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 72 · 0,98 | 72 · 0,98 | 73 · 0,99 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 21 · 1,15 | 22 · 1,12 | 21 · 1,10 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 7 · 1,33 | 6 · 1,21 | 6 · 1,16 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 28 · 44 | 28 · 45 | 27 · 45 |
| ab Stärke 12 | 25 · 38 (5843 Fälle) | 33 · 43 (406 Fälle) | – · – (0 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | -0,08 (2835) | 0,00 (2637) | -0,04 (5326) |
| 2 | -0,05 (1932) | -0,00 (1885) | -0,01 (3103) |
| 3 und mehr | -0,11 (1364) | -0,05 (1296) | -0,07 (2164) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,98 (9611) | 1,07 (1727) | 1,11 (1514) |
| 9 bis unter 11 | 1,04 (6382) | 1,06 (3071) | 1,08 (2445) |
| 11 bis unter 13 | 1,04 (2747) | 1,04 (2681) | 1,06 (1475) |
| ab 13 | 1,01 (1652) | 1,02 (1163) | 1,04 (519) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,83 | 0,94 | 1,11 | 0,87 | 43,8 | 15,5 |
| 8 | 0,96 | 1,13 | 1,18 | 1,01 | 153,9 | 6,7 |
| 9 | 1,00 | 1,14 | 1,26 | 1,05 | 198,3 | 5,0 |
| 10 | 1,03 | 1,14 | 1,23 | 1,07 | 126,1 | 15,3 |
| 11 | 1,00 | 1,12 | 1,31 | 1,04 | 99,8 | 3,1 |
| 12 | 1,00 | 1,12 | 1,29 | 1,04 | 78,5 | 1,7 |
| 13 | 0,99 | 1,11 | 1,26 | 1,03 | 55,5 | 1,3 |
| 14 | 0,99 | 1,11 | 1,13 | 1,02 | 38,9 | 1,4 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.0490526315789481,1.1403511450381687,1.0979272326350622,1.0413777267508615,1.054236559139785,1.0399555555555546,1.0341505376344098,1.0319636776390473,1.0648487903225803,1.020894396551724,1.0242505353319042,1.0374203821656036]},{"name":"Stärke 11","values":[1.056870967741935,1.0711331444759211,1.042869022869024,1.0377227722772275,1.0373958333333337,1.0509862385321107,1.0223623853211008,1.0493154034229826,1.0340929203539828,1.0445130641330165,1.036951983298539,1.0221495327102799]},{"name":"Stärke 13","values":[1.0619008264462806,1.0463253012048195,1.060449438202247,1.0678378378378377,1.0394618834080716,1.0595454545454541,1.0237272727272724,1.0115537848605574,1.013662551440329,1.0049253731343295,1.0057777777777772,1.017126865671642]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 50 | 37 | 22 | 4 |
| 09 | 28 | 22 | 16 | 1 |
| 10 | 365 | 43 | 30 | 2 |
| 11 | 353 | 31 | 21 | 0 |
| 12 | 103 | 79 | 78 | 0 |
| 01 | 89 | 129 | 140 | 0 |
| 02 | 80 | 132 | 112 | 0 |
| 03 | 49 | 32 | 26 | 0 |
| 04 | 36 | 21 | 22 | 0 |
| 05 | 141 | 32 | 32 | 0 |
| 06 | 134 | 56 | 64 | 0 |
| 07 | 169 | 197 | 189 | 9 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 0 / 100 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 51 / 49 / 0 |
| knapp | 40 / 60 / 0 | 50 / 50 / 0 | 50 / 50 / 0 |
| hinten | 55 / 45 / 0 | 63 / 37 / 0 | 62 / 38 / 0 |
| klar hinten | 0 / 0 / 100 | 52 / 48 / 0 | 67 / 33 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 41 |
| Bauchgefühl | 11 |
| Treue | 10 |
| Rolle | 9 |
| Ruhe im Verein | 9 |
| sportliche Aussicht | 6 |
| Klauseln | 5 |
| will höher spielen | 4 |
| Vertragslänge | 3 |
| Liga | 1 |
| Fans | 1 |
| Kabine | 0 |
| Aufstieg | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |
| Vereinsmensch | 0 |

A8, A11 Warum Plätze am 1. September frei sind (je Welt und Saison), mit dem letzten Grund bis dahin. Vergeblich gesucht wurde je Platz 15,7-mal, auch an später besetzten:

| letzter Grund | Plätze |
|---|---|
| Budget | 15,6 |
| kein Kandidat | 9,8 |
| nicht gesucht | 3,5 |
| Spieler: lowball | 0,4 |
| Spieler: insulted | 0,4 |
| Spieler: blocked | 0,3 |
| kein Passender | 0,3 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 132,0 |
| über Einzelvertrag | 83,1 |
| lowball | 82,9 |
| insulted | 57,9 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 39,0 |
| invalid: keine Ausländerlizenz frei | 1,0 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 299,8 |
| Spieler: insulted | 189,7 |
| Spieler: blocked | 170,1 |
| Budget | 132,0 |
| über Einzelvertrag | 83,1 |
| lowball | 82,9 |
| insulted | 57,9 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 39,0 |
| Spieler: invalid | 3,2 |
| invalid: keine Ausländerlizenz frei | 1,0 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 141,5 |
| Karriereende | 91,6 |
| Ausland | 44,3 |
| Jugendspieler ersetzt | 23,5 |
| Ausstiegsklausel | 9,3 |
| Regionalliga | 7,7 |
| übrige | 1,8 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 146,0 |
| Neuling | 44,4 |
| eigener Nachwuchs | 42,9 |
| Notfall-Nachwuchs | 40,3 |
| neue Ausländer | 26,9 |
| Rückkehrer | 12,3 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 141,5 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[502,540,547.5,563,562,547,547.75,533.75,541.75,537,545.25,533]},{"name":"9–10","values":[481.25,449.25,428.5,426.25,432,436.25,450.75,455.25,460.25,468.75,466.25,471.25]},{"name":"11–12","values":[242.5,248.5,246.25,242.25,235.5,233.5,226.25,220.75,217,211,210.25,205.25]},{"name":"ab 13","values":[94,104.25,103.5,101.5,107,103.25,107.5,111.75,114.5,119.75,121,126]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[840,846.75,813,800.25,795.5,791.75,801.5,798,798.5,791,798.75,796.75]},{"name":"Verteidiger","values":[532.5,528.25,520.75,517.75,505,507.75,504.75,507.25,511,509.5,509,514.5]},{"name":"Torhüter","values":[118.25,121.25,117.5,116.75,118.25,121,121.25,120.25,121.5,122.75,119.75,120]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1198.75,1191,1144.25,1126.5,1110.25,1122.25,1131.25,1132.5,1140,1135.75,1144,1150.25]},{"name":"Ausländer","values":[292,305.25,307,308.25,308.5,298.25,296.25,293,291,287.5,283.5,281]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[441.25,413.25,384.75,390.25,376.25,404.5,417.75,439.5,444.75,441,430,432]},{"name":"24–30","values":[666.5,672,636.25,631.5,636,608.75,581,551,535,529.75,555.75,558.75]},{"name":"ab 31","values":[383,411,430.25,413,406.5,407.25,428.75,435,451.25,452.5,441.75,440.5]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[25,34.5,29.5,20.25,19.75,17.5,26.5,24,26.75,25,24.5,26]},{"name":"ab Stärke 9","values":[81.5,78.5,48.5,44.75,49,40.25,52.75,51.75,51,52.25,59,61]},{"name":"freie Cheftrainer","values":[20,20.25,20.5,21.25,21.75,22,22.75,22.75,23,23.25,23.25,23.25]},{"name":"übrige freie Rollen","values":[48,49.5,122.5,154.25,178.25,210.25,234.25,262.25,294,322,343,363.25]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 21 / 21 / 15 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 21 / 21 / 21 / 21 / 15 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| endgültiges Ziel | 21 / 21 / 21 / 21 / 15 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel im Mai: Titel je Saison | 1,8 | 1,5 | 3,3 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 41 | 50 | 60 |
| Lage Win now | 27 | 22 | 13 |
| Lage Build | 23 | 22 | 19 |
| Lage Win tomorrow | 7 | 7 | 8 |
| Lage Dynastie | 1 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 203 · 8 | 39 · 6 | 5 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 27 · 2 | 11 · 1 | 2 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 31 · 22 | 25 · 19 | 8 · 7 |
| Prestige: ganzer Sommer · davon im August | 77 · 56 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 56 | 58 | 12 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,01 | 1,01 | 1,04 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,13 | 0,20 | 0,09 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,68 | 0,40 | 0,40 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 58 | 36 | 9 |
| K34 Absteiger: Budget Mai ÷ September | – | 0,99 | 1,00 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 26 · 41 | 4 · 0 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.1577416557612987,1.3357036851258506,1.9387544371473484,3.5954846246949423,1.4906475006547657,2.7554819639499706,2.9521726645906474,1.579045030375957,3.779526375612326,1.8978180782844845,2.9153714250777614,3.36733439416261]},{"name":"Liga 2","values":[1.4056194028423445,2.4549688979677815,0.672233282012879,2.7002594351802873,2.889622820912116,3.1666968696854028,1.0403622914487431,1.3803273049128355,1.8059886347097196,1.6284718364218922,1.7221512793573768,1.2697134005900883]},{"name":"Liga 3","values":[1.665362934407046,1.6067925068815243,2.390815992326413,1.6148498069260704,1.618193290611246,2.618154385750965,0.4368619039231908,0.6167641205378329,1.4550427242593678,1.6864235322449264,1.7948905453811603,0.702112404294001]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 43 von 616 · 141 | 100 von 616 · 86 | 272 von 1144 · 34 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,20 · 88 | 0,22 · 129 | 0,09 · 139 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 3 · 41 | 4 · 0 | 1 · 0 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 44 | 0,1 · 8,7 · 44 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 6,6 · 1 · 13 | 6,4 · 1 · 14 |
| K19 a Aufhebungen je Verein und Sommer | 0,27 | 0,15 | 0,02 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,998 · 0,996 | 0,994 · 0,990 | 0,991 · 0,987 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 9 | 0,0 · 1 | – · 0 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,0.9983928571428571,0.9982321428571428,0.9973482142857144,0.9972678571428573,0.9987142857142857,0.9987946428571428,0.9983124999999999,0.9980714285714286,1.0013660714285715,0.9991160714285714,0.9978303571428572]},{"name":"Liga 2","values":[1,0.9967857142857143,0.997267857142857,0.9995982142857143,0.9949375000000001,0.9933303571428571,0.9915625,0.9959017857142858,0.9935714285714287,0.9869821428571428,0.991,0.9953392857142858]},{"name":"Liga 3","values":[1,0.994375,0.9905673076923078,0.9869326923076923,0.9901346153846157,0.9904375000000001,0.9924278846153846,0.9899182692307693,0.9927740384615384,0.9929471153846152,0.9914759615384616,0.9897451923076923]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,-1.3682120907663096,1.07331140731333,1.6007654354535445,0.28118591349012173,0.8504207297290926,0.21139613801740717,0.12873933519032976,0.9219045063146725,0.6729338268622487,0.3702804334364171,0.8457563092971931]},{"name":"Liga 2","values":[null,2.3488968767117995,1.4061487854380044,1.841147722214607,1.394168203758112,0.09228758009106564,0.7162279472771391,1.874084438051946,-0.057288098054754266,2.0816505144457276,0.6687529452538546,1.5340296371204767]},{"name":"Liga 3","values":[null,3.769319983213924,3.1896570555991595,4.397726662505221,1.9124226244814406,8.313009462626884,2.0562531176792747,3.33846337857245,4.370086459628915,4.367378521361397,6.046702970817218,3.283772715827536]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.3989141769452533,1.434096359603684,1.4878207771188299,1.5093940580609053,1.4865215967448477,1.4389964819759193,1.4412313256084595,1.4434442203705222,1.3922901189169874,1.4197473523652289,1.4149405201899334,1.4155810727353684]},{"name":"Liga 2","values":[1.4952509092799207,1.5272624192741047,1.5075794451222309,1.516807053076868,1.4302796461632519,1.394390447267069,1.2828913949508038,1.6370701343096936,1.5166925870189056,1.4834786490420424,1.4790320923413711,1.574201972757078]},{"name":"Liga 3","values":[2.105607407352699,1.6576199117403867,1.6741567988551231,1.6962029849057947,1.7207311609378133,1.6414841629597179,1.6052363679254351,1.6481893638594614,1.8009826687474404,1.647962216190416,1.6271103071119923,1.6967639115572628]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.491908811322423,1.4463079782704351,1.5141015394423234,1.4826929244463587,1.4503613813177716,1.5146968419081142,1.5044421003668846,1.5146752983400487,1.5261963551465443,1.520247439705613,1.490223281827558,1.5112217337916425]},{"name":"Liga 2","values":[1.4117604946296245,1.4149730962096685,1.3691520323782533,1.432271181890304,1.4083041122784794,1.418364672483312,1.3688500617266537,1.4345255227543023,1.3650423386445585,1.324738689461118,1.3857694815705353,1.3635793374409426]},{"name":"Liga 3","values":[1.7197386988951804,1.6575113390294094,1.627328391395373,1.6264374020478813,1.6300792772432429,1.6248611678836886,1.531398428985733,1.5575031098268264,1.587267150320261,1.5558778601708665,1.4827360221682317,1.5628176986057651]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,08 | 0,09 | 263 |
| ohne Ausbau | 1,03 | 0,02 | 1852 |

K10, K32 Tabellenplatz minus üblicher Platz desselben Budgetrangs (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | 0,0 (280 Fälle) | -0,0 (246 Fälle) | 0,5 (325 Fälle) |
| Konzern | 0,3 (147 Fälle) | 0,2 (29 Fälle) | – (0 Fälle) |
| Mäzen | 0,1 (120 Fälle) | 0,3 (163 Fälle) | -0,1 (141 Fälle) |
| Ausbildung | -1,2 (47 Fälle) | 0,1 (109 Fälle) | 0,6 (176 Fälle) |
| Aufsteiger | 0,3 (22 Fälle) | -0,8 (69 Fälle) | -0,5 (502 Fälle) |
| Bieter nüchtern | 0,0 | 0,2 | 0,1 |
| Bieter normal | -0,1 | -0,4 | -0,2 |
| Bieter hitzig | 0,2 | 0,2 | -0,1 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 18 · 367 | 26 · 298 | 27 · 80 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 8 · 1,1 · 2 | 1 · 1,0 · 1 | 0 |

