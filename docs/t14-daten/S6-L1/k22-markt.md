# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund an Plätzen, die am 1. September frei sind | Budget 57,6 %; Budget 57,6 % von 975 | ohne Ziel (A-126) | Info |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 40,1 % von 9924 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,0 / 0,4 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 225 | 70 | 26 |
| Spitze (oberste 15 %) | 493 | 153 | 54 |
| Stamm | 248 | 74 | 26 |
| Ergänzung (untere 30 %) | 54 | 21 | 13 |
| höchstes Gehalt je Verein | 620 | 198 | 71 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 51 / 49 / 0 | 49 / 51 / 0 | 52 / 48 / 1 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 58 / 37 / 5 | 58 / 37 / 5 | 59 / 36 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | ohne Ziel (Richtwert 24 bis 28) | 25,3 (Info, 616 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | ohne Ziel (Richtwert 6 bis 10) | 8,28 (Info, 616 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | ohne Ziel | 50 (Info, 14 Fälle) | 80 (Info, 20 Fälle) | 60,6 (Info, 33 Fälle) | A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | ohne Ziel | 0,24 (Info) | 0,23 (Info) | 0,17 (Info) | A6; ohne Ziel, es zählen die Punkte (A-107) |
| 15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele | 3 bis 8 | 5,27 (grün) | 5,34 (grün) | 3,75 (grün) | A6, A-107; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.85 bis 1.2 | 0,98 (grün, schlechteste Welt 0,94) | 0,97 (grün, schlechteste Welt 0,91) | 0,98 (grün, schlechteste Welt 0,92) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,97 (Info, schlechteste Welt 0,84) | 0,96 (Info, schlechteste Welt 0,92) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,10 (Info, schlechteste Welt 1,30) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,99 (Info, schlechteste Welt 0,95) | 0,98 (Info, schlechteste Welt 0,88) | 0,99 (Info, schlechteste Welt 0,95) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,01 (Info, schlechteste Welt 0,98) | 1,00 (Info, schlechteste Welt 1,10) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,93 (Info, schlechteste Welt 0,86) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | 0,87 (Info, schlechteste Welt 0,76) | 0,87 (Info, schlechteste Welt 0,80) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | 1,06 (Info, schlechteste Welt 1,23) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,03 (Info, schlechteste Welt 0,89) | 1,02 (Info, schlechteste Welt 1,07) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,02 (Info, schlechteste Welt 0,98) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | ohne Ziel (Richtwert 0.9 bis 1.1) | 1 (Info, 10.202 Fälle) | 1 (Info, 9.627 Fälle) | 1 (Info, 16.298 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,04 (Info, 9.548 Fälle) | 1,02 (Info, 8.975 Fälle) | 1,01 (Info, 15.215 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | ohne Ziel (Richtwert höchstens 25) | 8,85 (Info, 10.202 Fälle) | 10,8 (Info, 9.627 Fälle) | 16,0 (Info, 16.298 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 94 bis 100 | 98,9 (grün, 616 Fälle) | 98,0 (grün, 616 Fälle) | 96,0 (grün, 1.144 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | ohne Ziel (Richtwert 70 bis 100) | 81,3 (Info, 616 Fälle) | 80,2 (Info, 616 Fälle) | 76,0 (Info, 1.144 Fälle) | K7, A-106; die Vereine warten bewusst auf fallende Forderungen |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | ohne Ziel (Richtwert höchstens 1) | 0,65 (Info, 616 Fälle) | 0,63 (Info, 616 Fälle) | 0,34 (Info, 1.144 Fälle) | K10, K32 d; gegen den üblichen Platz desselben Budgetrangs (A-118) |
| Saisons mit abgehängtem Verein (Kader im September mindestens 1,0 unter dem Schnitt der fünf schwächsten anderen) (%) | höchstens 25 | 31,8 (rot, 44 Fälle) | 20,5 (grün, 44 Fälle) | 14,8 (grün, 88 Fälle) | K11, A-128; je Staffel, ohne Saison 1; Ziel gesetzt, kein DEL-Wert |
| Zugeteilte Jugendspieler im Kader am 1. September je Verein | ohne Ziel | 0,07 (Info) | 0,18 (Info) | 0,40 (Info) | A-114 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | ohne Ziel (Richtwert 0.97 bis 1.03) | 1,00 (Info, 616 Fälle) | 0,99 (Info, 616 Fälle) | 0,99 (Info, 1.144 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,96 (grün, 616 Fälle) | 0,95 (grün, 616 Fälle) | 0,95 (grün, 1.144 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | ohne Ziel (Richtwert höchstens 5) | -3,19 (Info, 98 Fälle) | -5,93 (Info, 117 Fälle) | -4,03 (Info, 144 Fälle) | K18; kleiner ist erlaubt |
| Mäzenvereine: mehr Monate in Eskalationsstufe 2 als andere, auch mit Zuschuss (Pkt) | ohne Ziel | -3,19 (Info) | -6,42 (Info) | -4,13 (Info) | A-125; die Zeile darüber wählt nach Zahlungen aus |
| Geplante Austausche, die vollzogen werden (%) | ohne Ziel (Richtwert 50 bis 100) | 51,6 (Info, 353 Fälle) | 78,2 (Info, 174 Fälle) | 63,5 (Info, 137 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | ohne Ziel (Richtwert mind. 1) | 3,07 (Info, 182 Fälle) | 2,54 (Info, 136 Fälle) | 1,92 (Info, 87 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | ohne Ziel (Richtwert höchstens 2) | 0,30 (Info, 616 Fälle) | 0,28 (Info, 616 Fälle) | 0,20 (Info, 1.144 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | ohne Ziel (Richtwert 80 bis 100) | – | 100 (Info, 44 Fälle) | 100 (Info, 44 Fälle) | K25 a |
| Absteiger: Spieler im Kader am 1. September | ohne Ziel (Richtwert mind. 24) | – | 25,2 (Info, 44 Fälle) | 24,0 (Info, 44 Fälle) | K25 b, A-114 |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | ohne Ziel (Richtwert höchstens 1) | – | 0 (Info) | 0 (Info) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 25 | – | 25 (grün, 44 Fälle) | 40,9 (rot, 44 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | ohne Ziel (Richtwert 0.7 bis 1.1) | – | 1,00 (Info, 44 Fälle) | 1,01 (Info, 44 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | ohne Ziel (Richtwert 0.7 bis 1.1) | 0,96 (Info, 44 Fälle) | 0,96 (Info, 44 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | ohne Ziel (Richtwert mind. 0.5) | 0,81 (Info, 1.253 Fälle) | 0,76 (Info, 1.364 Fälle) | 0,74 (Info, 2.300 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | ohne Ziel (Richtwert höchstens 30) | 14,8 (Info, 616 Fälle) | 20,3 (Info, 616 Fälle) | 15,9 (Info, 1.056 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | ohne Ziel (Richtwert höchstens 1.5) | 0,39 (Info, 616 Fälle) | 0,41 (Info, 616 Fälle) | 0,29 (Info, 1.056 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | ohne Ziel (Richtwert höchstens 10) | 0,81 (Info, 616 Fälle) | 0,97 (Info, 616 Fälle) | 0,28 (Info, 1.056 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 34,4 (Info, 8.947 Fälle) | 34,4 (Info, 8.774 Fälle) | 32,5 (Info, 14.933 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | ohne Ziel (Richtwert höchstens 15) | 8,55 (Info, 10.202 Fälle) | 7,94 (Info, 9.627 Fälle) | 9,58 (Info, 16.298 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1.5 | 1,14 (grün, 10.202 Fälle) | 0,75 (grün, 9.627 Fälle) | 0,42 (grün, 16.298 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | ohne Ziel (Richtwert höchstens 1) | 0,03 (Info, 9.281 Fälle) | 0,03 (Info, 9.484 Fälle) | 0,04 (Info, 15.810 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 22,4 (Info, 9.281 Fälle) | 24,6 (Info, 9.484 Fälle) | 34,2 (Info, 15.810 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | ohne Ziel (Richtwert höchstens 3) | 1,16 (Info, 616 Fälle) | 1,12 (Info, 616 Fälle) | 0,93 (Info, 1.144 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 0.7 | 0,27 (grün) | 0 (grün) | 0 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons | 3 bis 6 / 5 bis 9 | 5,75 (grün, schlechteste Welt 7) | 8,38 (grün, schlechteste Welt 9) | – | K37 b; braucht 10 gezählte Saisons |
| Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 48,8 (gelb, 2.769 Fälle) | 51,8 (grün, 193 Fälle) | – (keine Daten, 0 Fälle) | K39 a, A-109; auch ausgestiegene Bieter |
| Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | ohne Ziel | 24,3 (Info, 2.581 Fälle) | 25,8 (Info, 159 Fälle) | – (keine Daten, 0 Fälle) | A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | ohne Ziel (Richtwert höchstens 5) | 4,64 (Info, 616 Fälle) | 3,24 (Info, 616 Fälle) | 3,25 (Info, 1.144 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 0.5 | 0,11 (grün) | 0,05 (grün) | 0,07 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,15 (Info) | 1,94 (Info) | 3,77 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 3,02 (Info, 160 Fälle) | 2,03 (Info, 160 Fälle) | 2,36 (Info, 160 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 11,0 (Info, 616 Fälle) | 19,5 (Info, 616 Fälle) | 26,0 (Info, 1.144 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | -0,07 (Info, 6.285 Fälle) | 0,00 (Info, 6.098 Fälle) | -0,03 (Info, 10.906 Fälle) | N1 |
| Eigengewächse unter den 18 Feldspielern (Saisonstart) | 1 bis 3 | 1,44 (grün) | 1,93 (grün) | 1,19 (grün) |  |
| U23-Pflichtplätze leer oder mit Platzhalter (%) | höchstens 2 | 0,03 (grün) | 0,40 (grün) | – |  |
| Vereinsmonate in Sparstufe 1 oder höher (%) | ohne Ziel (Richtwert höchstens 25) / ohne Ziel (Richtwert höchstens 35) / ohne Ziel (Richtwert höchstens 40) | 16,5 (Info) | 29,6 (Info) | 33,2 (Info) | K33 c |
| Vereinsmonate in Sparstufe 2 oder höher (%) | höchstens 5 / höchstens 8 / höchstens 10 | 2,57 (grün) | 7,87 (grün) | 8,85 (grün) |  |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,37 (grün, schlechteste Welt 1,58) | A18 c |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 25 | 23,5 (grün) | L4; Ausland zählt mit |
| Höchstes Gehalt eines Cheftrainers (T€) | höchstens 600 | 351 (grün) | größter Einzelfall des Laufs |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.85 bis 1.15 | 0,87 (grün, schlechteste Welt 0,84) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.85 bis 1.15 | 1,20 (gelb, schlechteste Welt 1,26) | K4 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | ohne Ziel (Richtwert 0.9 bis 1.1) | 0,96 (Info, schlechteste Welt 0,90) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | ohne Ziel (Richtwert 0.9 bis 1.1) | 1,19 (Info, schlechteste Welt 1,27) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,99 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,03 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,01 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,91 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,19 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,86 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 1,02 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | ohne Ziel (Richtwert höchstens 1) | 0,32 (Info) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | ohne Ziel (Richtwert höchstens 5) | 0,32 (Info, 59.365 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 22,5 (Info, 44 Fälle) | L28; kein Platz 0, zu teuer 990 |
| Stichtage ohne Zusage (%) | ohne Ziel (Richtwert höchstens 10) | 1,94 (Info, 36.843 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | ohne Ziel (Richtwert höchstens 1) | 0 (Info, 2.376 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0 (Info, 0 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,59 (Info, 2.376 Fälle) | K31 d; Lückenfüller aus der eigenen Akademie (A-100) |
| Davon in der Saison durch einen Stärkeren vom Markt ersetzt (%) | ohne Ziel | 75,4 (Info, 1.405 Fälle) | A-100; 100 blieben am Markt |
| Vereine mit mehr als fünf Lückenfüllern am 1. September (%) | ohne Ziel | 1,09 (Info, 2.376 Fälle) | A-100; insgesamt 606 Lückenfüller |
| Vereinslose am 1. September je Welt | ohne Ziel | 88,3 (Info, 44 Fälle) | A-98 |
| Vereinslose Anfang Dezember je Welt | ohne Ziel | 23,7 (Info, 44 Fälle) | A-98 |
| Neuzugänge Juli: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,96 (Info, 7.845 Fälle) | A-100 |
| Neuzugänge August bis Oktober: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,99 (Info, 3.449 Fälle) | A-100 |
| Neuzugänge November bis Februar: Gehalt ÷ Basispreis (×) | ohne Ziel | 1,03 (Info, 177 Fälle) | A-100 |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 1,39 (Info, 61 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0 (Info, 0 Fälle) | O-120 |
| Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt | ohne Ziel | 1,25 (Info, 35 Fälle) | O-120; längste Strecke 10 Saisons |
| Unter der Kontountergrenze: Saisons in Folge | ohne Ziel (Richtwert höchstens 2) | 2,12 (Info, 310 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 60,6 (Info, 2.665 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | ohne Ziel (Richtwert höchstens 2) | 1,58 (Info) | A21, A-110; nicht das bezahlte Gehalt |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 2.592 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 17.789 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 419 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 6.197 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 10.448 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 5.223 Fälle) | K25 f, L29; geprüft: 5223, davon nach der Hauptrunde 933 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 1 (rot, 1.851 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 276 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 123.768 Fälle) | A12 |

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 |
|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,33 | 3,16 | 3,46 | 3,43 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,66 | 2,70 | 2,41 | 2,07 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,63 | 2,40 | 2,26 | 2,13 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 4,14 | 3,88 | 4,19 | 4,49 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,89 | 3,47 | 3,02 | 2,50 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 163270,85 | 41342,70 | 101313,82 | 3,59 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -10,56 | 4,84 | 7,05 | 8,69 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | 2,39 | 0,75 | -9,71 | -12,18 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -3,17 | 4,92 | -4,18 | -3,43 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -18,15 | -10,95 | 9,96 | 1,73 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -8,22 | 2,84 | -16,15 | -14,71 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -2,46 | 1,31 | -14,04 | -15,91 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | -5,38 | -1,60 | -7,61 | -4,20 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | -1,13 | -3,27 | -11,52 | -5,94 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | -1,97 | -5,11 | 2,62 | 6,63 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,99 | 0,94 | 1,01 | 0,98 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 1,01 | 1,04 | 0,94 | 0,91 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 0,96 | 0,92 | 1,03 | 1,01 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,93 | 0,84 | 1,13 | 0,98 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,95 | 0,93 | 1,05 | 0,92 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,06 | 0,88 | 1,15 | 1,30 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,99 | 0,97 | 1,04 | 0,95 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 1,01 | 1,07 | 0,96 | 0,88 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 0,96 | 0,95 | 1,06 | 0,97 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,98 | 0,99 | 1,04 | 1,03 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 1,00 | 1,10 | 0,97 | 0,96 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,90 | 0,86 | 1,01 | 0,94 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,88 | 0,90 | 0,93 | 0,76 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 0,83 | 0,80 | 1,03 | 0,83 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,09 | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,03 | 0,95 | 1,23 | 1,01 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,00 | 0,89 | 1,16 | 1,08 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,02 | 0,99 | 1,07 | 1,01 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,01 | 0,98 | 1,03 | 1,05 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Verschiedene Meister in 10 Saisons | Liga 1 | 7,00 | 4,50 | 5,50 | 6,00 |
| Verschiedene Meister in 10 Saisons | Liga 2 | 8,50 | 9,00 | 7,50 | 8,50 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,37 | 1,47 | 1,36 | 1,58 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,90 | 0,98 | 1,02 | 0,95 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,27 | 1,13 | 1,16 | 1,19 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,84 | 0,88 | 0,88 | 0,87 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,19 | 1,26 | 1,12 | 1,21 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,2 / 9,1 / 2,0 | 14,2 / 9,1 / 2,0 | 13,8 / 8,8 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 37 | 34 | 30 |
| A15 Neuzugänge je Verein | 8,3 | 8,9 | 10,5 |
| A23 Ausländer je Verein | 9,6 | 4,9 | 2,6 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,15 | 1,02 | 0,89 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,7 |
| A31 Deutsche bis U23 je Verein | 5,5 | 6,2 | 5,8 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 14,5 | 1,0 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 42 | 99 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,4 · 11,5 | 18 · 8,7 · 8,6 | 21 · 6,4 · 6,5 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 94 | 173 | 16,9 | 13,3 | 13,1 |
| Liga 1 | Mitte | 96 | 118 | 12,9 | 12,5 | 12,4 |
| Liga 1 | vier ärmste | 96 | 38 | 6,3 | 11,5 | 11,4 |
| Liga 2 | vier reichste | 96 | 175 | 2,4 | 10,9 | 10,7 |
| Liga 2 | Mitte | 96 | 107 | 0,8 | 10,4 | 10,3 |
| Liga 2 | vier ärmste | 96 | 52 | 0,1 | 9,6 | 9,5 |
| Liga 3 | vier reichste | 95 | 208 | 0,0 | 9,3 | 9,2 |
| Liga 3 | Mitte | 95 | 111 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 96 | 76 | 0,0 | 7,8 | 7,8 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 7 | 16 | 20 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 5 | 1 | 12 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 2 | 2 | 1 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 1 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 1 | 7 | 16 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 27 | 43 | 69 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 9 | 28 | 18 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 29,2 · 9 | 41,0 · 5 | 86,8 · 4 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 16 | 30 | 33 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 143 / 89 | 139 / 80 | 248 / 123 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 38 · 1,04 | 39 · 1,01 | 69 · 0,99 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 42 · 1,03 | 36 · 1,03 | 16 · 1,03 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 21 · 1,04 | 26 · 1,04 | 15 · 1,11 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 71 · 0,98 | 72 · 0,98 | 73 · 0,98 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 22 · 1,14 | 22 · 1,11 | 21 · 1,07 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 7 · 1,27 | 6 · 1,20 | 5 · 1,15 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 29 · 44 | 28 · 45 | 27 · 43 |
| ab Stärke 12 | 25 · 37 (5714 Fälle) | 28 · 39 (376 Fälle) | – · – (0 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | -0,08 (2931) | 0,01 (2844) | -0,03 (5744) |
| 2 | -0,05 (1948) | 0,02 (1959) | -0,02 (3137) |
| 3 und mehr | -0,10 (1406) | -0,03 (1295) | -0,06 (2025) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,98 (9598) | 1,03 (1708) | 1,08 (1523) |
| 9 bis unter 11 | 1,04 (6832) | 1,03 (3064) | 1,07 (2541) |
| 11 bis unter 13 | 1,04 (2893) | 1,04 (2755) | 1,04 (1308) |
| ab 13 | 1,01 (1733) | 1,01 (1098) | 1,03 (442) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,83 | 0,96 | 1,06 | 0,87 | 43,4 | 15,4 |
| 8 | 0,95 | 1,09 | 1,17 | 0,99 | 152,3 | 5,8 |
| 9 | 0,99 | 1,12 | 1,21 | 1,03 | 202,2 | 4,5 |
| 10 | 1,02 | 1,13 | 1,24 | 1,06 | 131,0 | 13,2 |
| 11 | 1,00 | 1,10 | 1,27 | 1,04 | 106,0 | 2,3 |
| 12 | 1,00 | 1,13 | 1,28 | 1,04 | 80,3 | 1,6 |
| 13 | 0,99 | 1,10 | 1,21 | 1,03 | 53,8 | 1,2 |
| 14 | 0,99 | 1,08 | 1,11 | 1,02 | 37,6 | 1,3 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.033858585858586,1.0674374999999987,1.0633297297297295,1.0314055299539169,1.0326919032597255,1.026104589114194,1.020266524520256,1.058352098259979,1.0381906614785976,1.021153846153845,1.0317809621289646,1.0231236673773985]},{"name":"Stärke 11","values":[1.0596583850931671,1.0463925729442973,1.0584867075664626,1.0426326963906565,1.0400638297872349,1.043496801705757,1.0276826722338201,1.0438646288209605,1.0309865470852018,1.0240702479338843,1.0185064935064931,1.0247368421052634]},{"name":"Stärke 13","values":[1.0409909909909911,1.0257803468208089,1.055905511811024,1.0820754716981134,1.0141224489795924,1.0346575342465758,1.0178656126482213,1.0344782608695655,1.009612068965517,1.0079116465863454,1.0132031250000002,0.997153846153846]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 63 | 46 | 26 | 4 |
| 09 | 17 | 15 | 11 | 1 |
| 10 | 335 | 40 | 28 | 2 |
| 11 | 316 | 30 | 21 | 1 |
| 12 | 100 | 76 | 77 | 0 |
| 01 | 90 | 123 | 133 | 0 |
| 02 | 69 | 124 | 103 | 0 |
| 03 | 39 | 28 | 25 | 0 |
| 04 | 35 | 22 | 22 | 0 |
| 05 | 146 | 30 | 28 | 0 |
| 06 | 169 | 60 | 69 | 0 |
| 07 | 202 | 228 | 219 | 9 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 0 / 100 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 52 / 48 / 0 |
| knapp | 41 / 59 / 0 | 52 / 48 / 0 | 52 / 48 / 0 |
| hinten | 54 / 46 / 0 | 63 / 37 / 0 | 59 / 41 / 0 |
| klar hinten | 0 / 0 / 100 | 49 / 51 / 0 | 62 / 38 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 40 |
| Bauchgefühl | 12 |
| Treue | 10 |
| Rolle | 9 |
| Ruhe im Verein | 9 |
| sportliche Aussicht | 7 |
| will höher spielen | 4 |
| Klauseln | 4 |
| Vertragslänge | 3 |
| Liga | 1 |
| Fans | 1 |
| Aufstieg | 0 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |

A8, A11 Warum Plätze am 1. September frei sind (je Welt und Saison), mit dem letzten Grund bis dahin. Vergeblich gesucht wurde je Platz 16,1-mal, auch an später besetzten:

| letzter Grund | Plätze |
|---|---|
| Budget | 12,8 |
| kein Kandidat | 4,2 |
| nicht gesucht | 3,6 |
| Spieler: lowball | 0,7 |
| Spieler: insulted | 0,3 |
| Spieler: blocked | 0,3 |
| kein Passender | 0,3 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 286,1 |
| lowball | 75,5 |
| insulted | 43,5 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 32,3 |
| über Einzelvertrag | 30,6 |
| invalid: keine Ausländerlizenz frei | 1,0 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 316,7 |
| Budget | 286,1 |
| Spieler: insulted | 181,7 |
| Spieler: blocked | 168,3 |
| lowball | 75,5 |
| insulted | 43,5 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 32,3 |
| über Einzelvertrag | 30,6 |
| Spieler: invalid | 3,6 |
| invalid: keine Ausländerlizenz frei | 1,0 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 140,2 |
| Karriereende | 91,7 |
| Ausland | 41,2 |
| Jugendspieler ersetzt | 21,8 |
| Ausstiegsklausel | 9,7 |
| Regionalliga | 8,4 |
| übrige | 1,8 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 148,2 |
| Neuling | 46,0 |
| eigener Nachwuchs | 44,7 |
| Notfall-Nachwuchs | 31,9 |
| neue Ausländer | 27,1 |
| Rückkehrer | 10,3 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 140,2 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[500.75,533.25,551.25,573.75,560.25,555.75,554.5,545.5,538,533.5,523,528.25]},{"name":"9–10","values":[479.75,450.25,418.5,426.75,434.25,451.25,455,464.75,490.75,491.5,496.5,496.5]},{"name":"11–12","values":[242,249.5,245,243,238.25,235.75,231.25,222,213.5,209.75,210.75,212.75]},{"name":"ab 13","values":[94,101.5,101,98.75,102.25,101.75,105.5,109.75,118.25,120,121.25,120.75]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[840.25,840,808.75,802.5,797.25,796,796.5,790.75,798.75,802.5,795.25,796]},{"name":"Verteidiger","values":[532,533.75,523.25,523.75,511.5,517,517,510.5,517,512,512,518]},{"name":"Torhüter","values":[118.25,119.25,116.25,117,119.25,121.25,120.75,119.5,121.75,119.5,118.5,120]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1199,1190,1143.25,1137.75,1124,1133.5,1136.5,1130,1149.5,1150,1144.75,1155.25]},{"name":"Ausländer","values":[291.5,303,305,305.5,304,300.75,297.75,290.75,288,284,281,278.75]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[441.25,407.25,379.25,384.25,370.75,388.75,411.75,438.75,446.75,448.75,450.75,449.25]},{"name":"24–30","values":[666.5,675.25,641.75,635.5,637,614.5,584.5,542.75,534,534.25,544.5,551]},{"name":"ab 31","values":[382.75,410.5,427.25,423.5,420.25,431,438,439.25,456.75,451,430.5,433.75]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[25,31,24.5,19.5,19.75,19.5,19,22,25,28,27.25,23.75]},{"name":"ab Stärke 9","values":[81.5,72.25,42.5,45.5,44.25,38.5,47.25,40.25,52.25,51.25,48.5,56.75]},{"name":"freie Cheftrainer","values":[20,20,20.25,20.75,21.25,21.75,22.25,22.5,22.75,23,23,23.5]},{"name":"übrige freie Rollen","values":[48,48.75,113.75,147,169.25,200.5,219,243.25,261.5,285.25,301.5,324.75]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 21 / 21 / 15 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 22 / 21 / 21 / 21 / 15 | 22 / 21 / 21 / 22 / 13 | 16 / 23 / 24 / 23 / 14 |
| endgültiges Ziel | 22 / 21 / 21 / 21 / 15 | 22 / 21 / 21 / 22 / 13 | 16 / 23 / 24 / 23 / 14 |
| Planziel im Mai: Titel je Saison | 1,8 | 1,5 | 3,2 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 39 | 52 | 49 |
| Lage Win now | 25 | 19 | 17 |
| Lage Build | 24 | 19 | 24 |
| Lage Win tomorrow | 9 | 9 | 9 |
| Lage Dynastie | 2 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 262 · 10 | 64 · 7 | 13 · 3 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 40 · 3 | 15 · 1 | 3 · 1 |
| Nachwuchs: ganzer Sommer · davon im August | 36 · 29 | 25 · 19 | 11 · 9 |
| Prestige: ganzer Sommer · davon im August | 94 · 65 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 55 | 59 | 20 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,00 | 1,01 | 1,03 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,07 | 0,15 | 0,05 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,68 | 0,44 | 0,45 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 76 | 41 | 14 |
| K34 Absteiger: Budget Mai ÷ September | – | 1,00 | 1,01 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 17 · 32 | 4 · 5 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.054999220257286,1.702520821457249,2.2695354523298286,3.9753784239631997,1.3594006191834298,4.226408969395905,5.550061680880934,2.8207398010306552,2.5895196053572906,2.5176809863956207,1.9583400301676346,2.707220419596828]},{"name":"Liga 2","values":[1.2104525518080484,1.4518110935626358,2.1466229452384598,2.2310195543146922,1.6724648584414168,2.2475818014071507,2.3395007260950114,2.967807690155386,1.3651404180222517,1.2644668926971456,2.341392832645626,1.4310422023263896]},{"name":"Liga 3","values":[1.9772878727835916,4.400745975695871,2.1552426289294573,1.5697310557887798,4.271017115027957,2.2430924955957647,2.0996602642656224,2.2378921394561715,1.4575983304087097,1.6824158404208802,4.0474105034437855,1.6906628232707634]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 68 von 616 · 128 | 120 von 616 · 61 | 297 von 1144 · 24 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,13 · 98 | 0,13 · 100 | 0,12 · 166 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 2 · 0 | 1 · 9 | 4 · 0 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 44 | 0,0 · 9,6 · 44 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 6,2 · 1 · 13 | 5,5 · 1 · 14 |
| K19 a Aufhebungen je Verein und Sommer | 0,30 | 0,22 | 0,08 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 1,000 · 0,995 | 0,994 · 0,990 | 0,994 · 0,990 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 12 | – · 0 | – · 0 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,1.0004017857142857,0.9995178571428571,0.9989553571428571,0.9979910714285715,0.997107142857143,0.9991160714285714,1.002169642857143,1.001607142857143,1.0024910714285715,1.0003214285714286,0.9992767857142857]},{"name":"Liga 2","values":[1,0.9947767857142857,0.9950178571428572,0.993892857142857,0.9963035714285713,0.9943749999999999,0.9929285714285714,0.989232142857143,0.9886696428571429,0.9914017857142856,0.9948571428571428,1.0008035714285715]},{"name":"Liga 3","values":[1,0.9969711538461538,0.9942019230769231,0.9926009615384614,0.9925576923076922,0.9926009615384616,0.9937692307692307,0.9931201923076923,0.9934230769230769,0.9919086538461538,0.994375,0.99325]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,-2.055705439707874,-2.455783799159822,2.721266549309895,-0.8718658786629557,0.09555901708360526,0.1883917378347324,-0.6296689820128438,1.325936638261137,0.5658443952193318,0.3842391092384835,0.8698198268906949]},{"name":"Liga 2","values":[null,0.5972629269136751,-0.7508107557248596,1.285223478537446,1.5482535629798444,-0.6016563921069384,-0.862359023647698,1.2218245932852982,1.175810437733221,0.2931716522520241,0.6514691372801149,2.0806739638666576]},{"name":"Liga 3","values":[null,2.438270159445291,1.7053035588950083,3.3446492078899093,2.101704457397757,3.7818784725239225,3.211822740841621,2.7875802456390772,2.689910415566878,2.463584921238784,2.344124944125308,1.246285333599472]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.375885421830511,1.4551644087779714,1.4967247690603065,1.5266765615591202,1.4945334399580144,1.4048823659077807,1.429941101293193,1.417668629082967,1.4336134248453822,1.4036213105331479,1.3341605549806705,1.354057276167115]},{"name":"Liga 2","values":[1.434621575518161,1.4329734830165561,1.6281688033884287,1.3460859088663462,1.6702241498136523,1.1113881696433323,1.3772372981520566,1.4129832058876446,1.5456603923394083,1.4358238298434558,1.4369817932055169,1.6262694925208314]},{"name":"Liga 3","values":[2.2224962889013646,1.772976852380467,1.6339660748524816,1.531604342989122,1.857318469955147,1.556440481067865,1.529322390226222,1.6008678672253815,1.6138898882610975,1.516429125275999,1.5994245351497292,1.4671926466158374]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.4820974371835647,1.4485804499292225,1.4823268330166202,1.4981358995510794,1.5093465656268878,1.507395478422306,1.473566534488238,1.4959127651269384,1.503272676924662,1.5097615452373507,1.471871106081073,1.4863172865657412]},{"name":"Liga 2","values":[1.425950302701997,1.3678419038809606,1.35039524656831,1.3487241038666153,1.3621399895368038,1.3740128406537662,1.3552344735914619,1.380960875458526,1.3445656023298072,1.3145018913329698,1.282843741720574,1.3405703548045989]},{"name":"Liga 3","values":[1.6910341649439637,1.6626534890954128,1.641408552492611,1.6185868499418337,1.6596800762958321,1.541659463102268,1.5573631407060433,1.5923218726784572,1.5307878579887504,1.4944773005863645,1.563246181448793,1.647860145662928]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,05 | 0,06 | 313 |
| ohne Ausbau | 1,04 | 0,03 | 1799 |

K10, K32 Tabellenplatz minus üblicher Platz desselben Budgetrangs (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | -0,1 (280 Fälle) | 0,1 (282 Fälle) | 0,3 (281 Fälle) |
| Konzern | 0,1 (139 Fälle) | 0,6 (37 Fälle) | – (0 Fälle) |
| Mäzen | 0,3 (120 Fälle) | 0,2 (142 Fälle) | -0,0 (173 Fälle) |
| Ausbildung | -0,6 (53 Fälle) | -0,5 (82 Fälle) | 0,2 (220 Fälle) |
| Aufsteiger | -0,1 (24 Fälle) | -0,6 (73 Fälle) | -0,3 (470 Fälle) |
| Bieter nüchtern | 0,1 | 0,2 | 0,1 |
| Bieter normal | -0,3 | -0,5 | -0,4 |
| Bieter hitzig | 0,3 | 0,4 | -0,1 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 18 · 460 | 18 · 180 | 17 · 97 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 11 · 1,1 · 2 | 0 | 0 |

## ohne-p23

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund an Plätzen, die am 1. September frei sind | Budget 64,2 %; Budget 64,2 % von 979 | ohne Ziel (A-126) | Info |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 40,3 % von 9701 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,0 / 0,3 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 226 | 70 | 26 |
| Spitze (oberste 15 %) | 496 | 154 | 54 |
| Stamm | 249 | 75 | 26 |
| Ergänzung (untere 30 %) | 54 | 21 | 13 |
| höchstes Gehalt je Verein | 624 | 201 | 70 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 51 / 49 / 0 | 47 / 53 / 0 | 53 / 47 / 1 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 58 / 37 / 5 | 58 / 37 / 5 | 59 / 36 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | ohne Ziel (Richtwert 24 bis 28) | 25,3 (Info, 616 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | ohne Ziel (Richtwert 6 bis 10) | 8,08 (Info, 616 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | ohne Ziel | 70,6 (Info, 17 Fälle) | 71,4 (Info, 21 Fälle) | 60 (Info, 25 Fälle) | A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | ohne Ziel | 0,23 (Info) | 0,23 (Info) | 0,16 (Info) | A6; ohne Ziel, es zählen die Punkte (A-107) |
| 15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele | 3 bis 8 | 5,28 (grün) | 5,17 (grün) | 3,58 (grün) | A6, A-107; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.85 bis 1.2 | 0,92 (grün, schlechteste Welt 0,86) | 0,96 (grün, schlechteste Welt 0,88) | 1,00 (grün, schlechteste Welt 0,94) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,98 (Info, schlechteste Welt 0,95) | 1,02 (Info, schlechteste Welt 0,91) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,06 (Info, schlechteste Welt 1,18) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,89 (Info, schlechteste Welt 0,83) | 0,93 (Info, schlechteste Welt 0,87) | 0,97 (Info, schlechteste Welt 0,91) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,93 (Info, schlechteste Welt 0,85) | 0,97 (Info, schlechteste Welt 0,87) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,93 (Info, schlechteste Welt 0,80) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | 0,89 (Info, schlechteste Welt 0,83) | 0,92 (Info, schlechteste Welt 0,87) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | 1,13 (Info, schlechteste Welt 1,17) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,98 (Info, schlechteste Welt 0,94) | 1,02 (Info, schlechteste Welt 1,10) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,96 (Info, schlechteste Welt 0,93) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | ohne Ziel (Richtwert 0.9 bis 1.1) | 1 (Info, 10.131 Fälle) | 1 (Info, 9.557 Fälle) | 1 (Info, 16.302 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,04 (Info, 9.477 Fälle) | 1,01 (Info, 8.905 Fälle) | 1,01 (Info, 15.219 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | ohne Ziel (Richtwert höchstens 25) | 8,79 (Info, 10.131 Fälle) | 11,3 (Info, 9.557 Fälle) | 17,1 (Info, 16.302 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 94 bis 100 | 98,9 (grün, 616 Fälle) | 98,4 (grün, 616 Fälle) | 95,8 (grün, 1.144 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | ohne Ziel (Richtwert 70 bis 100) | 81,3 (Info, 616 Fälle) | 81,3 (Info, 616 Fälle) | 75,9 (Info, 1.144 Fälle) | K7, A-106; die Vereine warten bewusst auf fallende Forderungen |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | ohne Ziel (Richtwert höchstens 1) | 0,59 (Info, 598 Fälle) | 0,87 (Info, 616 Fälle) | 0,39 (Info, 1.141 Fälle) | K10, K32 d; gegen den üblichen Platz desselben Budgetrangs (A-118) |
| Saisons mit abgehängtem Verein (Kader im September mindestens 1,0 unter dem Schnitt der fünf schwächsten anderen) (%) | höchstens 25 | 34,1 (rot, 44 Fälle) | 29,5 (gelb, 44 Fälle) | 7,95 (grün, 88 Fälle) | K11, A-128; je Staffel, ohne Saison 1; Ziel gesetzt, kein DEL-Wert |
| Zugeteilte Jugendspieler im Kader am 1. September je Verein | ohne Ziel | 0,05 (Info) | 0,11 (Info) | 0,43 (Info) | A-114 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | ohne Ziel (Richtwert 0.97 bis 1.03) | 1,00 (Info, 616 Fälle) | 0,99 (Info, 616 Fälle) | 0,99 (Info, 1.144 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,96 (grün, 616 Fälle) | 0,97 (grün, 616 Fälle) | 0,96 (grün, 1.144 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | ohne Ziel (Richtwert höchstens 5) | -3,31 (Info, 86 Fälle) | -6,46 (Info, 118 Fälle) | -9,07 (Info, 143 Fälle) | K18; kleiner ist erlaubt |
| Mäzenvereine: mehr Monate in Eskalationsstufe 2 als andere, auch mit Zuschuss (Pkt) | ohne Ziel | -3,23 (Info) | -6,46 (Info) | -8,84 (Info) | A-125; die Zeile darüber wählt nach Zahlungen aus |
| Geplante Austausche, die vollzogen werden (%) | ohne Ziel (Richtwert 50 bis 100) | 55,2 (Info, 344 Fälle) | 80,6 (Info, 160 Fälle) | 69,4 (Info, 108 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | ohne Ziel (Richtwert mind. 1) | 3,12 (Info, 190 Fälle) | 2,40 (Info, 129 Fälle) | 2,07 (Info, 75 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | ohne Ziel (Richtwert höchstens 2) | 0,31 (Info, 616 Fälle) | 0,29 (Info, 616 Fälle) | 0,14 (Info, 1.144 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | ohne Ziel (Richtwert 80 bis 100) | – | 100 (Info, 44 Fälle) | 95,5 (Info, 44 Fälle) | K25 a |
| Absteiger: Spieler im Kader am 1. September | ohne Ziel (Richtwert mind. 24) | – | 25,2 (Info, 44 Fälle) | 24,4 (Info, 44 Fälle) | K25 b, A-114 |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | ohne Ziel (Richtwert höchstens 1) | – | 0 (Info) | 0 (Info) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 25 | – | 31,8 (rot, 44 Fälle) | 31,8 (rot, 44 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | ohne Ziel (Richtwert 0.7 bis 1.1) | – | 1,02 (Info, 44 Fälle) | 1,00 (Info, 44 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | ohne Ziel (Richtwert 0.7 bis 1.1) | 0,97 (Info, 44 Fälle) | 0,96 (Info, 44 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | ohne Ziel (Richtwert mind. 0.5) | 0,82 (Info, 1.219 Fälle) | 0,76 (Info, 1.292 Fälle) | 0,72 (Info, 2.117 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | ohne Ziel (Richtwert höchstens 30) | 16,2 (Info, 616 Fälle) | 19,5 (Info, 616 Fälle) | 13,9 (Info, 1.056 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | ohne Ziel (Richtwert höchstens 1.5) | 0,38 (Info, 616 Fälle) | 0,40 (Info, 616 Fälle) | 0,26 (Info, 1.056 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | ohne Ziel (Richtwert höchstens 10) | 0,65 (Info, 616 Fälle) | 1,30 (Info, 616 Fälle) | 0,09 (Info, 1.056 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 34,4 (Info, 8.956 Fälle) | 31,4 (Info, 8.704 Fälle) | 31,5 (Info, 14.976 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | ohne Ziel (Richtwert höchstens 15) | 8,33 (Info, 10.131 Fälle) | 6,57 (Info, 9.557 Fälle) | 9,82 (Info, 16.302 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1.5 | 1,30 (grün, 10.131 Fälle) | 0,52 (grün, 9.557 Fälle) | 0,55 (grün, 16.302 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | ohne Ziel (Richtwert höchstens 1) | 0,03 (Info, 9.266 Fälle) | 0,05 (Info, 9.387 Fälle) | 0,05 (Info, 15.700 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 21,4 (Info, 9.266 Fälle) | 28,5 (Info, 9.387 Fälle) | 30,5 (Info, 15.700 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | ohne Ziel (Richtwert höchstens 3) | 1,11 (Info, 616 Fälle) | 1,14 (Info, 616 Fälle) | 0,93 (Info, 1.144 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 0.7 | 0,36 (grün) | 0,02 (grün) | 0,07 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons | 3 bis 6 / 5 bis 9 | 4,50 (grün, schlechteste Welt 3) | 8 (grün, schlechteste Welt 8,50) | – | K37 b; braucht 10 gezählte Saisons |
| Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 48,7 (gelb, 2.766 Fälle) | 53,4 (grün, 223 Fälle) | 0 (zu wenige Fälle, 1 Fälle) | K39 a, A-109; auch ausgestiegene Bieter |
| Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | ohne Ziel | 23,9 (Info, 2.601 Fälle) | 26,0 (Info, 169 Fälle) | – (keine Daten, 0 Fälle) | A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | ohne Ziel (Richtwert höchstens 5) | 4,79 (Info, 616 Fälle) | 3,26 (Info, 616 Fälle) | 3,30 (Info, 1.144 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 0.5 | 0,16 (grün) | 0,09 (grün) | 0,09 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,26 (Info) | 2,18 (Info) | 3,81 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 3,44 (Info, 160 Fälle) | 1,94 (Info, 160 Fälle) | 2,11 (Info, 160 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 10,1 (Info, 616 Fälle) | 17,9 (Info, 616 Fälle) | 26,7 (Info, 1.144 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | -0,08 (Info, 6.129 Fälle) | 0,00 (Info, 6.105 Fälle) | -0,03 (Info, 10.889 Fälle) | N1 |
| Eigengewächse unter den 18 Feldspielern (Saisonstart) | 1 bis 3 | 1,50 (grün) | 1,88 (grün) | 1,12 (grün) |  |
| U23-Pflichtplätze leer oder mit Platzhalter (%) | höchstens 2 | 0,04 (grün) | 0,35 (grün) | – |  |
| Vereinsmonate in Sparstufe 1 oder höher (%) | ohne Ziel (Richtwert höchstens 25) / ohne Ziel (Richtwert höchstens 35) / ohne Ziel (Richtwert höchstens 40) | 16,6 (Info) | 25,5 (Info) | 34,4 (Info) | K33 c |
| Vereinsmonate in Sparstufe 2 oder höher (%) | höchstens 5 / höchstens 8 / höchstens 10 | 2,73 (grün) | 7,52 (grün) | 9,99 (grün) |  |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,34 (grün, schlechteste Welt 1,70) | A18 c |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 25 | 22,2 (grün) | L4; Ausland zählt mit |
| Höchstes Gehalt eines Cheftrainers (T€) | höchstens 600 | 351 (grün) | größter Einzelfall des Laufs |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.85 bis 1.15 | 0,88 (grün, schlechteste Welt 0,85) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.85 bis 1.15 | 1,21 (gelb, schlechteste Welt 1,27) | K4 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | ohne Ziel (Richtwert 0.9 bis 1.1) | 0,94 (Info, schlechteste Welt 0,82) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | ohne Ziel (Richtwert 0.9 bis 1.1) | 1,19 (Info, schlechteste Welt 1,29) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,99 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,04 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,01 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,92 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,12 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,88 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 1,04 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | ohne Ziel (Richtwert höchstens 1) | 0,34 (Info) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | ohne Ziel (Richtwert höchstens 5) | 0,32 (Info, 59.001 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 24 (Info, 44 Fälle) | L28; kein Platz 0, zu teuer 1056 |
| Stichtage ohne Zusage (%) | ohne Ziel (Richtwert höchstens 10) | 1,82 (Info, 36.658 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | ohne Ziel (Richtwert höchstens 1) | 0 (Info, 2.376 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0 (Info, 0 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,58 (Info, 2.376 Fälle) | K31 d; Lückenfüller aus der eigenen Akademie (A-100) |
| Davon in der Saison durch einen Stärkeren vom Markt ersetzt (%) | ohne Ziel | 71,6 (Info, 1.368 Fälle) | A-100; 101 blieben am Markt |
| Vereine mit mehr als fünf Lückenfüllern am 1. September (%) | ohne Ziel | 0,80 (Info, 2.376 Fälle) | A-100; insgesamt 590 Lückenfüller |
| Vereinslose am 1. September je Welt | ohne Ziel | 85 (Info, 44 Fälle) | A-98 |
| Vereinslose Anfang Dezember je Welt | ohne Ziel | 21,9 (Info, 44 Fälle) | A-98 |
| Neuzugänge Juli: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,97 (Info, 8.080 Fälle) | A-100 |
| Neuzugänge August bis Oktober: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,99 (Info, 3.298 Fälle) | A-100 |
| Neuzugänge November bis Februar: Gehalt ÷ Basispreis (×) | ohne Ziel | 1,05 (Info, 195 Fälle) | A-100 |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 1,14 (Info, 50 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0 (Info, 0 Fälle) | O-120 |
| Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt | ohne Ziel | 1,25 (Info, 33 Fälle) | O-120; längste Strecke 6 Saisons |
| Unter der Kontountergrenze: Saisons in Folge | ohne Ziel (Richtwert höchstens 2) | 2,14 (Info, 307 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 59,7 (Info, 2.626 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | ohne Ziel (Richtwert höchstens 2) | 1,57 (Info) | A21, A-110; nicht das bezahlte Gehalt |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 2.592 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 17.699 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 434 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 6.342 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 10.442 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 5.037 Fälle) | K25 f, L29; geprüft: 5037, davon nach der Hauptrunde 817 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 1.824 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 269 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 123.768 Fälle) | A12 |

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 |
|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,29 | 3,54 | 3,13 | 3,33 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,79 | 2,80 | 2,36 | 2,10 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,57 | 2,33 | 2,26 | 2,37 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 3,97 | 4,78 | 3,81 | 4,49 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,96 | 3,74 | 3,01 | 2,65 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 164901,65 | 57461,93 | 216571,32 | 51889,88 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | 4,57 | 16,35 | -0,25 | 5,64 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -2,34 | 3,11 | -5,90 | 3,87 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | 1,45 | 8,19 | -7,56 | 2,85 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -3,61 | 7,54 | -0,97 | 1,59 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -8,68 | 4,54 | -18,62 | 0,09 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | 4,91 | 7,92 | -18,10 | -8,98 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | 2,28 | -1,61 | 3,16 | -2,44 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | -1,84 | -0,74 | 1,97 | -5,66 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | -0,60 | 14,56 | 2,58 | -10,04 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,86 | 0,95 | 0,93 | 0,93 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,89 | 1,04 | 1,00 | 0,88 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 0,94 | 0,98 | 1,02 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,00 | 0,95 | 1,00 | 0,97 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 1,04 | 1,05 | 1,08 | 0,91 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,02 | 0,99 | 1,18 | 1,05 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,84 | 0,95 | 0,83 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,87 | 1,05 | 0,90 | 0,89 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 0,92 | 0,99 | 0,91 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,97 | 0,99 | 0,85 | 0,92 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 1,01 | 1,09 | 0,92 | 0,87 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,98 | 0,80 | 0,94 | 1,00 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,83 | – | 0,86 | 0,84 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 0,88 | 0,96 | 0,87 | 0,99 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | 0,79 | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,02 | – | 1,08 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,08 | 1,17 | 1,10 | 1,17 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 0,95 | 0,94 | 1,02 | 1,02 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 0,99 | 1,03 | 1,10 | 0,96 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 0,96 | 0,96 | 0,93 | 1,00 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Verschiedene Meister in 10 Saisons | Liga 1 | 3,00 | 5,00 | 4,00 | 6,00 |
| Verschiedene Meister in 10 Saisons | Liga 2 | 8,00 | 8,00 | 7,50 | 8,50 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,26 | 1,70 | 1,33 | 1,40 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,82 | 1,00 | 0,99 | 0,94 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,29 | 1,18 | 1,17 | 1,12 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,86 | 0,88 | 0,85 | 0,92 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,27 | 1,23 | 1,12 | 1,22 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,2 / 9,1 / 2,0 | 14,2 / 9,1 / 2,1 | 13,8 / 8,7 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 38 | 33 | 30 |
| A15 Neuzugänge je Verein | 8,1 | 8,8 | 10,5 |
| A23 Ausländer je Verein | 9,7 | 5,0 | 2,6 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,13 | 1,02 | 0,91 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,6 |
| A31 Deutsche bis U23 je Verein | 5,3 | 6,3 | 5,7 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 14,6 | 1,0 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 42 | 100 | 100 |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,4 · 11,6 | 18 · 8,7 · 8,6 | 21 · 6,4 · 6,5 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 93 | 201 | 16,9 | 13,4 | 13,1 |
| Liga 1 | Mitte | 96 | 134 | 13,2 | 12,5 | 12,4 |
| Liga 1 | vier ärmste | 96 | 22 | 6,2 | 11,5 | 11,4 |
| Liga 2 | vier reichste | 96 | 175 | 2,3 | 10,9 | 10,8 |
| Liga 2 | Mitte | 96 | 127 | 1,0 | 10,4 | 10,3 |
| Liga 2 | vier ärmste | 96 | 47 | 0,1 | 9,6 | 9,5 |
| Liga 3 | vier reichste | 95 | 234 | 0,1 | 9,3 | 9,2 |
| Liga 3 | Mitte | 95 | 108 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 96 | 75 | 0,0 | 7,8 | 7,8 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 12 | 15 | 15 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 4 | 3 | 8 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 1 | 3 | 1 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 0 | 1 |
| A13 nicht in der Quote: kein Passender (Fälle) | 4 | 6 | 10 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 27 | 44 | 68 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 4 | 27 | 16 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 29,0 · 9 | 40,5 · 5 | 87,3 · 4 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 17 | 25 | 34 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 139 / 91 | 139 / 78 | 247 / 123 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 37 · 1,03 | 34 · 1,00 | 71 · 0,98 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 44 · 1,05 | 40 · 1,01 | 13 · 1,02 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 19 · 1,04 | 25 · 1,02 | 16 · 1,14 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 72 · 0,98 | 73 · 0,98 | 74 · 0,98 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 21 · 1,15 | 21 · 1,09 | 21 · 1,09 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 7 · 1,35 | 6 · 1,15 | 5 · 1,14 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 28 · 43 | 27 · 45 | 26 · 43 |
| ab Stärke 12 | 24 · 37 (5731 Fälle) | 28 · 41 (416 Fälle) | 0 · 0 (1 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | -0,08 (2889) | 0,01 (2856) | -0,03 (5652) |
| 2 | -0,05 (1879) | 0,02 (1962) | -0,02 (3160) |
| 3 und mehr | -0,11 (1361) | -0,05 (1287) | -0,07 (2077) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,97 (9588) | 1,04 (1613) | 1,11 (1523) |
| 9 bis unter 11 | 1,03 (6640) | 1,03 (3017) | 1,07 (2556) |
| 11 bis unter 13 | 1,04 (2835) | 1,03 (2979) | 1,04 (1275) |
| ab 13 | 1,01 (1701) | 1,02 (1093) | 1,03 (440) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,82 | 0,98 | 1,14 | 0,87 | 46,4 | 14,7 |
| 8 | 0,94 | 1,10 | 1,15 | 0,99 | 152,7 | 6,9 |
| 9 | 0,99 | 1,13 | 1,17 | 1,03 | 195,4 | 5,0 |
| 10 | 1,01 | 1,13 | 1,32 | 1,06 | 129,8 | 13,2 |
| 11 | 1,00 | 1,09 | 1,28 | 1,03 | 106,1 | 2,3 |
| 12 | 1,00 | 1,13 | 1,26 | 1,04 | 80,5 | 1,2 |
| 13 | 0,99 | 1,11 | 1,21 | 1,03 | 54,2 | 1,1 |
| 14 | 0,99 | 1,09 | 1,16 | 1,02 | 38,2 | 1,3 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.033858585858586,1.0674374999999987,1.0633297297297295,1.0334207525655643,1.0245649838882926,1.0348704103671704,1.0575197294250283,1.0371035242290743,1.0071739130434776,1.0098400852878453,1.0124309978768562,1.0307335490830638]},{"name":"Stärke 11","values":[1.0596583850931671,1.0463925729442973,1.0584867075664626,1.0444827586206893,1.0129375000000007,1.0235,1.0465573770491796,1.0408390022675746,1.0260905349794238,1.026773455377575,1.01491902834008,1.022309368191721]},{"name":"Stärke 13","values":[1.0409909909909911,1.0257803468208089,1.055905511811024,1.0448584905660379,1.0278750000000005,1.0399526066350704,1.0250627615062764,1.0265402843601896,1.0194202898550724,1.0155510204081635,1.028525179856115,1.0091199999999994]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 63 | 45 | 25 | 4 |
| 09 | 14 | 14 | 10 | 0 |
| 10 | 328 | 38 | 27 | 2 |
| 11 | 308 | 28 | 20 | 0 |
| 12 | 94 | 76 | 78 | 0 |
| 01 | 86 | 122 | 134 | 0 |
| 02 | 65 | 121 | 100 | 0 |
| 03 | 37 | 28 | 24 | 0 |
| 04 | 34 | 19 | 20 | 0 |
| 05 | 169 | 29 | 28 | 0 |
| 06 | 168 | 61 | 70 | 0 |
| 07 | 201 | 236 | 225 | 9 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 1 / 99 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 55 / 45 / 0 |
| knapp | 41 / 59 / 0 | 49 / 51 / 0 | 51 / 49 / 0 |
| hinten | 56 / 44 / 0 | 62 / 38 / 0 | 58 / 42 / 0 |
| klar hinten | 0 / 0 / 100 | 47 / 53 / 0 | 58 / 42 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 40 |
| Bauchgefühl | 12 |
| Ruhe im Verein | 10 |
| Rolle | 9 |
| Treue | 9 |
| sportliche Aussicht | 6 |
| Klauseln | 5 |
| will höher spielen | 4 |
| Vertragslänge | 2 |
| Liga | 1 |
| Fans | 1 |
| Aufstieg | 0 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |
| Vereinsmensch | 0 |

A8, A11 Warum Plätze am 1. September frei sind (je Welt und Saison), mit dem letzten Grund bis dahin. Vergeblich gesucht wurde je Platz 16,3-mal, auch an später besetzten:

| letzter Grund | Plätze |
|---|---|
| Budget | 14,3 |
| nicht gesucht | 3,7 |
| kein Kandidat | 2,6 |
| Spieler: insulted | 0,5 |
| Spieler: lowball | 0,5 |
| Spieler: blocked | 0,4 |
| kein Passender | 0,3 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 291,9 |
| lowball | 71,7 |
| insulted | 37,3 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 26,6 |
| über Einzelvertrag | 26,4 |
| invalid: keine Ausländerlizenz frei | 1,1 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 316,9 |
| Budget | 291,9 |
| Spieler: insulted | 176,5 |
| Spieler: blocked | 167,1 |
| lowball | 71,7 |
| insulted | 37,3 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 26,6 |
| über Einzelvertrag | 26,4 |
| Spieler: invalid | 4,4 |
| invalid: keine Ausländerlizenz frei | 1,1 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 143,5 |
| Karriereende | 91,3 |
| Ausland | 40,5 |
| Jugendspieler ersetzt | 20,0 |
| Ausstiegsklausel | 9,0 |
| Regionalliga | 8,0 |
| übrige | 2,0 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 149,6 |
| Neuling | 46,0 |
| eigener Nachwuchs | 44,8 |
| Notfall-Nachwuchs | 31,1 |
| neue Ausländer | 26,1 |
| Rückkehrer | 9,9 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 143,5 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[500.75,533.25,551.25,573.75,568,557.75,548.25,536.25,536,512.75,520,516.5]},{"name":"9–10","values":[479.75,450.25,418.5,426.75,429.25,440.5,453.5,462,471,479.25,487.25,497.25]},{"name":"11–12","values":[242,249.5,245,243,242,237.5,228.75,228,226.75,226.5,223,214.75]},{"name":"ab 13","values":[94,101.5,101,98.75,102,104.25,104.75,107.5,109.75,114.25,119.25,122.25]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[840.25,840,808.75,802.5,802.25,794.5,793,793.75,796,788.5,799,791.5]},{"name":"Verteidiger","values":[532,533.75,523.25,523.75,507.25,512,511.5,508.25,516.25,504.75,509,519]},{"name":"Torhüter","values":[118.25,119.25,116.25,117,119.5,119.5,119.75,121,117.5,121.25,120.75,121]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1199,1190,1143.25,1137.75,1124.25,1125,1129.75,1133,1138.75,1126.5,1145,1149.75]},{"name":"Ausländer","values":[291.5,303,305,305.5,304.75,301,294.5,290,291,288,283.75,281.75]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[441.25,407.25,379.25,384.25,372.75,385.5,408.5,429,443,432.5,428,425.5]},{"name":"24–30","values":[666.5,675.25,641.75,635.5,633,607.5,585.75,551,532.5,526.75,551.75,561.5]},{"name":"ab 31","values":[382.75,410.5,427.25,423.5,423.25,433,430,443,454.25,455.25,449,444.5]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[25,31,24.5,19.5,19.5,19.25,19.25,22.25,23.25,20.5,23,21.5]},{"name":"ab Stärke 9","values":[81.5,72.25,42.5,45.5,42,39.75,40.75,46.5,46.25,39.75,43,51.5]},{"name":"freie Cheftrainer","values":[20,20,20.25,20.75,21.75,22.5,22.75,23.5,23.75,23.75,23.75,23.75]},{"name":"übrige freie Rollen","values":[48,48.75,113.75,147,170.5,197.5,232.75,255,272.25,298.75,317,337.75]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 20 / 21 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 22 / 22 / 20 / 20 / 15 | 22 / 21 / 22 / 21 / 14 | 16 / 23 / 24 / 23 / 14 |
| endgültiges Ziel | 22 / 22 / 20 / 20 / 15 | 22 / 21 / 22 / 21 / 14 | 16 / 23 / 24 / 23 / 14 |
| Planziel im Mai: Titel je Saison | 1,9 | 1,6 | 3,2 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 40 | 49 | 51 |
| Lage Win now | 26 | 21 | 18 |
| Lage Build | 22 | 22 | 20 |
| Lage Win tomorrow | 9 | 8 | 11 |
| Lage Dynastie | 3 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 281 · 10 | 66 · 7 | 13 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 45 · 3 | 17 · 1 | 3 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 36 · 29 | 28 · 22 | 10 · 9 |
| Prestige: ganzer Sommer · davon im August | 0 · 0 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 54 | 64 | 19 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,00 | 1,01 | 1,03 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,13 | 0,12 | 0,03 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,69 | 0,43 | 0,44 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 81 | 44 | 13 |
| K34 Absteiger: Budget Mai ÷ September | – | 1,02 | 1,00 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | -25 · 63 | 7 · 10 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.054999220257286,1.702520821457249,2.2695354523298286,3.8133964698339238,2.668712728617328,3.76937203418251,3.9565731343747252,3.3151071314274003,3.540565419420191,2.2585182358857314,5.4468313685744985,2.8571907873449254]},{"name":"Liga 2","values":[1.2104525518080484,1.4518110935626358,2.1466229452384598,1.9328282433900839,1.9104302374541455,1.2320908263876802,1.7544147662722724,3.1139797971899124,2.5992233708282986,1.373625796486759,2.273452430677236,1.1438328926074997]},{"name":"Liga 3","values":[1.9772878727835916,4.400745975695871,2.1552426289294573,1.6714874993290256,4.651827893531916,1.36019605446654,2.4373357848058768,2.516680746478058,1.8630357850340462,0.9239669846844456,1.267711127104129,2.3506178764906958]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 62 von 616 · 100 | 110 von 616 · 53 | 305 von 1144 · 25 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,20 · 99 | 0,17 · 100 | 0,13 · 172 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 4 · 0 | 2 · 5 | 3 · 0 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 44 | 0,1 · 10,4 · 44 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 6,1 · 1 · 13 | 5,5 · 1 · 13 |
| K19 a Aufhebungen je Verein und Sommer | 0,31 | 0,21 | 0,07 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 1,000 · 0,996 | 0,994 · 0,990 | 0,994 · 0,990 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 16 | 0,0 · 1 | 0,0 · 3 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,1.0004017857142857,0.9995178571428571,0.9989553571428571,0.9987142857142857,0.9986339285714285,0.9990357142857142,0.9981517857142858,1.0014464285714284,0.9991160714285714,0.9997589285714286,1.0009642857142858]},{"name":"Liga 2","values":[1,0.9947767857142857,0.9950178571428572,0.993892857142857,0.9931696428571428,0.9952589285714286,0.9970267857142856,0.994375,0.9925267857142857,0.9946964285714284,0.9914017857142856,0.9927678571428571]},{"name":"Liga 3","values":[1,0.9969711538461538,0.9942019230769231,0.9926009615384614,0.993639423076923,0.9922115384615384,0.9924278846153844,0.9938990384615385,0.9932500000000001,0.9929903846153846,0.9945048076923078,0.9921682692307692]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,-2.055705439707874,-2.455783799159822,2.839384344751057,-1.3003675094030729,0.3519327947153349,0.6591564759029575,0.7810840073744352,2.177772819470278,0.47778601985941344,0.24466919172638932,0.7611822182483915]},{"name":"Liga 2","values":[null,0.5972629269136751,-0.7508107557248596,1.285223478537446,0.7346582504950365,1.7845905758248124,0.44736375392939787,1.4415276375717188,0.2848325834831733,1.010571749104722,1.0406654551622019,0.7217140993054294]},{"name":"Liga 3","values":[null,2.438270159445291,1.7053035588950083,3.3446492078899093,2.002530405875641,1.7590152048808871,2.4794668412885943,3.5167612296231403,2.264749924231155,3.5079822249145147,2.613261366603402,2.619029488656948]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.375885421830511,1.4551644087779714,1.4967247690603065,1.5266765615591202,1.5093884006949654,1.4230182894367167,1.421023428523847,1.4002276811341965,1.3844339066325004,1.3764137162104366,1.3739289499527423,1.4022187456666042]},{"name":"Liga 2","values":[1.434621575518161,1.4329734830165561,1.6281688033884287,1.4448023622899417,1.52192478687677,1.247226384318236,1.4861709674905679,1.424772324694758,1.3746238758594966,1.5432723357266038,1.4978473873867237,1.5594532636072562]},{"name":"Liga 3","values":[2.2224962889013646,1.772976852380467,1.6339660748524816,1.5759677597475898,1.7254111050286354,1.6974566856116082,1.7524783952867793,1.6820993515431653,1.6758067979216995,1.6267548476077849,1.7054899675657542,1.5722498179389737]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.4820974371835647,1.4485804499292225,1.4823268330166202,1.4934865499817078,1.4891490026478154,1.4814921864832273,1.5057454606253997,1.4772745174441742,1.5069505706427757,1.495410467116432,1.5206720383515486,1.525683411300141]},{"name":"Liga 2","values":[1.425950302701997,1.3678419038809606,1.35039524656831,1.3663214166856417,1.342165909610641,1.3327445367780169,1.3285347105247838,1.3327757023733073,1.3507806928397776,1.3861643708928497,1.3740147968254892,1.384428381946904]},{"name":"Liga 3","values":[1.6910341649439637,1.6626534890954128,1.641408552492611,1.5824761052472551,1.601236950383096,1.6105296439583157,1.5832972663467455,1.5581970673734653,1.5825805419250187,1.5912694859418481,1.6012452724731046,1.544648037668276]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,05 | 0,08 | 301 |
| ohne Ausbau | 1,04 | 0,02 | 1811 |

K10, K32 Tabellenplatz minus üblicher Platz desselben Budgetrangs (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | -0,1 (292 Fälle) | 0,1 (290 Fälle) | 0,4 (256 Fälle) |
| Konzern | 0,1 (139 Fälle) | -0,9 (34 Fälle) | -0,7 (3 Fälle) |
| Mäzen | 0,3 (110 Fälle) | -0,0 (141 Fälle) | -0,2 (176 Fälle) |
| Ausbildung | -0,6 (57 Fälle) | -0,1 (75 Fälle) | 0,3 (219 Fälle) |
| Aufsteiger | 0,8 (18 Fälle) | 0,1 (76 Fälle) | -0,3 (490 Fälle) |
| Bieter nüchtern | 0,0 | 0,2 | 0,1 |
| Bieter normal | -0,2 | -0,1 | -0,3 |
| Bieter hitzig | 0,5 | -0,1 | -0,2 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 22 · 476 | 16 · 202 | 19 · 99 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 12 · 1,3 · 2 | 1 · 1,0 · 1 | 1 · 3,0 · 3 |

