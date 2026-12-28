# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund an Plätzen, die am 1. September frei sind | Budget 62,7 %; Budget 62,7 % von 1241 | nicht „Budget“ | rot |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 39,4 % von 12548 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,0 / 0,3 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 234 | 74 | 28 |
| Spitze (oberste 15 %) | 507 | 162 | 57 |
| Stamm | 259 | 78 | 28 |
| Ergänzung (untere 30 %) | 56 | 22 | 13 |
| höchstes Gehalt je Verein | 636 | 211 | 74 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 53 / 47 / 0 | 47 / 52 / 1 | 52 / 47 / 0 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 59 / 36 / 4 | 58 / 37 / 5 | 60 / 36 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 25,0 (grün, 784 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 7,95 (grün, 784 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | ohne Ziel | 80 (Info, 15 Fälle) | 68 (Info, 25 Fälle) | 60 (Info, 20 Fälle) | A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | ohne Ziel | 0,24 (Info) | 0,23 (Info) | 0,16 (Info) | A6; ohne Ziel, es zählen die Punkte (A-107) |
| 15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele | mind. 3 | 5,46 (grün) | 5,50 (grün) | 3,92 (grün) | A6, A-107; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,06 (grün, schlechteste Welt 1,10) | 0,97 (grün, schlechteste Welt 0,91) | 1,11 (grün, schlechteste Welt 1,22) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,07 (grün, schlechteste Welt 1,12) | 0,98 (grün, schlechteste Welt 0,96) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,05 (grün, schlechteste Welt 1,13) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,05 (grün, schlechteste Welt 1,19) | 0,96 (grün, schlechteste Welt 0,79) | 1,09 (grün, schlechteste Welt 1,18) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,01 (grün, schlechteste Welt 0,95) | 0,92 (grün, schlechteste Welt 0,89) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,02 (grün, schlechteste Welt 0,91) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,82 (gelb, schlechteste Welt 0,75) | 0,93 (grün, schlechteste Welt 0,80) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | 1,18 (grün, schlechteste Welt 1,27) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,13 (grün, schlechteste Welt 1,24) | 1,03 (grün, schlechteste Welt 1,12) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,11 (grün, schlechteste Welt 1,17) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1 (grün, 13.090 Fälle) | 1 (grün, 12.140 Fälle) | 1 (grün, 20.653 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,04 (Info, 12.455 Fälle) | 1,02 (Info, 11.514 Fälle) | 1,01 (Info, 19.547 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 8,53 (grün, 13.090 Fälle) | 10,1 (grün, 12.140 Fälle) | 15,4 (grün, 20.653 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | 98,2 (grün, 784 Fälle) | 97,7 (grün, 784 Fälle) | 94,4 (gelb, 1.456 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 70 bis 100 | 80,3 (grün, 784 Fälle) | 83,9 (grün, 784 Fälle) | 77,0 (grün, 1.456 Fälle) | K7, A-106; die Vereine warten bewusst auf fallende Forderungen |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1 | 0,88 (grün, 775 Fälle) | 0,93 (grün, 784 Fälle) | 0,28 (grün, 1.456 Fälle) | K10, K32 d; gegen den üblichen Platz desselben Budgetrangs (A-118) |
| Saisons mit abgehängtem Verein (Kader im September mindestens 1,0 unter dem Schnitt der fünf schwächsten anderen) (%) | höchstens 25 | 21,4 (grün, 56 Fälle) | 12,5 (grün, 56 Fälle) | 7,14 (grün, 112 Fälle) | K11, A-128; je Staffel, ohne Saison 1; Ziel gesetzt, kein DEL-Wert |
| Zugeteilte Jugendspieler im Kader am 1. September je Verein | ohne Ziel | 0,10 (Info) | 0,15 (Info) | 0,48 (Info) | A-114 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,00 (grün, 784 Fälle) | 0,99 (grün, 784 Fälle) | 0,99 (grün, 1.456 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,96 (grün, 784 Fälle) | 0,97 (grün, 784 Fälle) | 0,95 (grün, 1.456 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | -3,29 (grün, 116 Fälle) | -4,91 (grün, 153 Fälle) | -8,61 (grün, 123 Fälle) | K18; kleiner ist erlaubt |
| Mäzenvereine: mehr Monate in Eskalationsstufe 2 als andere, auch mit Zuschuss (Pkt) | ohne Ziel | -2,86 (Info) | -4,25 (Info) | -7,76 (Info) | A-125; die Zeile darüber wählt nach Zahlungen aus |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | 55,1 (grün, 227 Fälle) | 77,1 (grün, 166 Fälle) | 58,2 (grün, 91 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | 3,16 (grün, 125 Fälle) | 2,47 (grün, 128 Fälle) | 2,15 (grün, 53 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0,14 (grün, 784 Fälle) | 0,23 (grün, 784 Fälle) | 0,08 (grün, 1.456 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | 100 (grün, 56 Fälle) | 98,2 (grün, 56 Fälle) | K25 a |
| Absteiger: Spieler im Kader am 1. September | mind. 24 | – | 25,1 (grün, 56 Fälle) | 24,0 (grün, 56 Fälle) | K25 b, A-114 |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | 0 (grün) | 0 (grün) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | 12,5 (grün, 56 Fälle) | 25 (gelb, 56 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | 1,00 (grün, 56 Fälle) | 0,98 (grün, 56 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | 0,96 (grün, 56 Fälle) | 0,96 (grün, 56 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,82 (grün, 1.692 Fälle) | 0,80 (grün, 2.028 Fälle) | 0,74 (grün, 3.066 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | 12,8 (grün, 784 Fälle) | 17,9 (grün, 784 Fälle) | 11,8 (grün, 1.344 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | 0,42 (grün, 784 Fälle) | 0,61 (grün, 784 Fälle) | 0,37 (grün, 1.344 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | 1,02 (grün, 784 Fälle) | 2,42 (grün, 784 Fälle) | 0,60 (grün, 1.344 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 36,0 (Info, 11.413 Fälle) | 32,1 (Info, 10.931 Fälle) | 33,3 (Info, 18.941 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 8,61 (grün, 13.090 Fälle) | 7,39 (grün, 12.140 Fälle) | 10,3 (grün, 20.653 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 1,13 (gelb, 13.090 Fälle) | 0,44 (grün, 12.140 Fälle) | 0,43 (grün, 20.653 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | höchstens 1 | 0,06 (grün, 12.102 Fälle) | 0,07 (grün, 11.969 Fälle) | 0,10 (grün, 20.032 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 23,1 (Info, 12.102 Fälle) | 36,9 (Info, 11.969 Fälle) | 32,4 (Info, 20.032 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 2,18 (grün, 784 Fälle) | 3,00 (grün, 784 Fälle) | 2,18 (grün, 1.456 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0,61 (grün) | 0 (grün) | 0,04 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | 4,20 (grün, schlechteste Welt 3,40) | 7,65 (grün, schlechteste Welt 6,60) | – | K37 b; braucht 10 gezählte Saisons |
| Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 49,3 (gelb, 3.585 Fälle) | 55,8 (grün, 274 Fälle) | – (keine Daten, 0 Fälle) | K39 a, A-109; auch ausgestiegene Bieter |
| Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | ohne Ziel | 24,4 (Info, 3.576 Fälle) | 27,0 (Info, 263 Fälle) | – (keine Daten, 0 Fälle) | A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | 4,60 (grün, 784 Fälle) | 3,64 (grün, 784 Fälle) | 3,70 (grün, 1.456 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 0,09 (grün) | 0,20 (grün) | 0,20 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,04 (Info) | 1,79 (Info) | 3,50 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 3,06 (Info, 208 Fälle) | 1,54 (Info, 208 Fälle) | 1,55 (Info, 208 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 7,65 (Info, 784 Fälle) | 14,3 (Info, 784 Fälle) | 21,7 (Info, 1.456 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | -0,08 (Info, 7.823 Fälle) | 0,01 (Info, 7.727 Fälle) | -0,04 (Info, 13.730 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,96 (grün, schlechteste Welt 0,93) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,13 (gelb, schlechteste Welt 1,19) | K4 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,85 (gelb, schlechteste Welt 0,83) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,22 (rot, schlechteste Welt 1,27) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,99 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,96 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,06 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,02 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,86 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,17 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,91 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 0,93 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 0,36 (grün) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 0,26 (grün, 76.706 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 33,8 (Info, 56 Fälle) | L28; kein Platz 0, zu teuer 1891 |
| Stichtage ohne Zusage (%) | höchstens 10 | 2,05 (grün, 46.843 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 0 (grün, 3.024 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0 (Info, 0 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,68 (Info, 3.024 Fälle) | K31 d; Lückenfüller aus der eigenen Akademie (A-100) |
| Davon in der Saison durch einen Stärkeren vom Markt ersetzt (%) | ohne Ziel | 72,1 (Info, 2.059 Fälle) | A-100; 161 blieben am Markt |
| Vereine mit mehr als fünf Lückenfüllern am 1. September (%) | ohne Ziel | 1,19 (Info, 3.024 Fälle) | A-100; insgesamt 900 Lückenfüller |
| Vereinslose am 1. September je Welt | ohne Ziel | 90,2 (Info, 56 Fälle) | A-98 |
| Vereinslose Anfang Dezember je Welt | ohne Ziel | 19,7 (Info, 56 Fälle) | A-98 |
| Neuzugänge Juli: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,96 (Info, 9.259 Fälle) | A-100 |
| Neuzugänge August bis Oktober: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,98 (Info, 4.389 Fälle) | A-100 |
| Neuzugänge November bis Februar: Gehalt ÷ Basispreis (×) | ohne Ziel | 1,02 (Info, 243 Fälle) | A-100 |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 1,29 (Info, 72 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0 (Info, 0 Fälle) | O-120 |
| Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt | ohne Ziel | 1 (Info, 53 Fälle) | O-120; längste Strecke 4 Saisons |
| Unter der Kontountergrenze: Saisons in Folge | höchstens 2 | 2,30 (gelb, 466 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 20 | 23,0 (gelb) | L4; Ausland zählt mit |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 60,9 (Info, 3.409 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 2 | 1,57 (grün) | A21, A-110; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,43 (gelb, schlechteste Welt 1,90) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 3.240 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 22.419 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 320 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 1 (rot, 8.127 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 13.668 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 7.068 Fälle) | K25 f, L29; geprüft: 7068, davon nach der Hauptrunde 1214 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 2.325 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 220 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 157.680 Fälle) | A12 |

### Sparstufen

| Kennzahl | Liga | Anteil (%) | Ziel | Urteil | Zeile |
|---|---|---|---|---|---|
| Vereinsmonate in Sparstufe 1 oder höher | Liga 1 | 18,5 | höchstens 25 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 2 | 24,1 | höchstens 35 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 3 | 39,4 | höchstens 40 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 1 | 2,9 | höchstens 5 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 2 | 3,8 | höchstens 10 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 3 | 7,7 | höchstens 10 | grün | K13; ohne K-22 – |

`k22-aus` setzt alle Stellwerte auf den Stand vor K-22. Ohne Schalter bleiben auch dort neu: Klauseln wirken, sobald Auf- oder Abstieg feststeht, auch auf Vorverträge (L28, L58); vorher erst am 1. August; Verfallene Vorverträge enden mit der Saisonbilanz (L78), Logenmiete in Betreiberhallen halbiert (L80); neu gemischte Spielstile der KI (O-114); nach einem Gehaltsverzicht gilt in Planung und Abfindung das volle Gehalt (B-48, B-49); Abstiegsgefahr gilt auch nach der Hauptrunde bis zur Entscheidung (L29, B-44); Sponsoren der Auf- und Absteiger nach der neuen Liga (L42); Hochrechnung des Kontos (bestimmt die Sparstufe): Prämie der Mannschaft und Sommerlager eingerechnet (L60), Playoff-Heimspiele nach der Chance je Runde (L65); Neue Frist eines Spielers, wenn die alte ohne offenes Angebot verstrichen ist; abgebrochene Gespräche gelten für Ausgelaufene über den Sommer weiter (L26); Startpreise stehen schon vor der ersten Planung der Startwelt.

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 |
|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,19 | 3,08 | 3,21 | 3,00 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,42 | 2,35 | 2,28 | 2,22 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,29 | 2,35 | 2,41 | 2,53 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 3,80 | 3,95 | 3,58 | 3,81 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 2,98 | 3,17 | 2,87 | 2,65 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 4,01 | 3,74 | 3,87 | 4,29 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -0,27 | 12,62 | 6,23 | 6,89 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -12,33 | -2,71 | -11,48 | -7,02 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -15,00 | -5,31 | 4,60 | 0,39 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -17,09 | -1,47 | -4,01 | -0,42 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -16,97 | -12,13 | -21,77 | -20,60 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -21,87 | -4,60 | -5,21 | 4,88 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | -9,17 | 0,51 | 2,88 | -9,17 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | -5,39 | -3,43 | -0,75 | 2,82 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | 0,64 | 0,94 | -5,64 | -2,65 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,10 | 1,04 | 1,03 | 1,08 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 1,07 | 0,93 | 0,91 | 0,98 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,22 | 1,03 | 1,18 | 1,02 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,00 | 1,12 | 1,09 | 1,08 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,97 | 1,01 | 0,96 | 0,98 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,01 | 1,13 | 0,96 | 1,09 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,01 | 1,19 | 0,89 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,98 | 1,08 | 0,79 | 0,99 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,12 | 1,18 | 1,02 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,95 | 1,05 | 1,00 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,92 | 0,95 | 0,89 | 0,94 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,05 | 0,91 | 1,06 | 1,06 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,88 | 0,87 | 0,75 | 0,76 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 1,01 | 0,96 | 0,97 | 0,80 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,20 | 1,11 | 1,27 | 1,13 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 0,99 | 1,10 | 1,16 | 1,24 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 0,97 | 1,00 | 1,03 | 1,12 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,04 | 1,11 | 1,11 | 1,17 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | 4,60 | 4,00 | 3,40 | 4,80 |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | 8,40 | 7,60 | 8,00 | 6,60 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,40 | 1,66 | 1,23 | 1,90 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,96 | 0,98 | 0,95 | 0,93 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,09 | 1,09 | 1,13 | 1,19 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,84 | 0,83 | 0,85 | 0,88 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,25 | 1,22 | 1,27 | 1,15 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,0 / 9,0 / 2,0 | 14,1 / 9,0 / 2,1 | 13,7 / 8,6 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 39 | 34 | 30 |
| A15 Neuzugänge je Verein | 7,9 | 8,7 | 10,4 |
| A23 Ausländer je Verein | 9,5 | 4,9 | 2,5 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,13 | 1,02 | 0,83 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,6 |
| A31 Deutsche bis U23 je Verein | 5,3 | 6,4 | 5,8 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 14,9 | 1,2 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 41 | 97 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 12 · 11,4 · 11,4 | 18 · 8,8 · 8,8 | 20 · 6,4 · 6,5 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 94 | 173 | 17,0 | 13,4 | 13,1 |
| Liga 1 | Mitte | 96 | 95 | 13,1 | 12,5 | 12,4 |
| Liga 1 | vier ärmste | 95 | 17 | 6,6 | 11,5 | 11,5 |
| Liga 2 | vier reichste | 96 | 174 | 2,6 | 10,9 | 10,8 |
| Liga 2 | Mitte | 97 | 85 | 0,9 | 10,4 | 10,3 |
| Liga 2 | vier ärmste | 96 | 27 | 0,2 | 9,6 | 9,6 |
| Liga 3 | vier reichste | 96 | 193 | 0,0 | 9,3 | 9,2 |
| Liga 3 | Mitte | 95 | 77 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 95 | 43 | 0,0 | 7,9 | 7,8 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 12 | 17 | 12 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 3 | 5 | 7 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 3 | 1 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 9 | 18 | 32 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 27 | 46 | 57 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 12 | 6 | 15 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 29,3 · 13 | 40,4 · 6 | 84,9 · 4 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 19 | 24 | 39 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 140 / 94 | 138 / 79 | 245 / 124 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 38 · 1,04 | 34 · 1,00 | 71 · 0,99 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 40 · 1,04 | 37 · 1,02 | 16 · 1,08 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 22 · 1,04 | 29 · 1,04 | 13 · 1,13 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 72 · 0,98 | 72 · 0,98 | 74 · 0,99 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 21 · 1,15 | 22 · 1,09 | 21 · 1,09 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 7 · 1,33 | 6 · 1,17 | 5 · 1,13 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 28 · 43 | 28 · 46 | 26 · 44 |
| ab Stärke 12 | 24 · 37 (7538 Fälle) | 30 · 41 (567 Fälle) | 0 · 0 (1 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | -0,08 (3659) | 0,02 (3550) | -0,03 (6908) |
| 2 | -0,05 (2370) | 0,02 (2434) | -0,02 (4105) |
| 3 und mehr | -0,12 (1794) | -0,03 (1743) | -0,07 (2717) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,98 (12452) | 1,04 (2027) | 1,08 (1814) |
| 9 bis unter 11 | 1,03 (7961) | 1,06 (4179) | 1,07 (3376) |
| 11 bis unter 13 | 1,04 (3486) | 1,04 (3451) | 1,06 (1903) |
| ab 13 | 1,01 (2397) | 1,01 (1371) | 1,03 (734) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,82 | 0,92 | 1,04 | 0,85 | 41,3 | 13,9 |
| 8 | 0,95 | 1,07 | 1,17 | 0,99 | 156,8 | 5,0 |
| 9 | 1,00 | 1,13 | 1,21 | 1,04 | 197,7 | 5,3 |
| 10 | 1,03 | 1,14 | 1,27 | 1,07 | 127,3 | 15,9 |
| 11 | 1,00 | 1,13 | 1,27 | 1,04 | 104,1 | 2,7 |
| 12 | 1,00 | 1,13 | 1,29 | 1,05 | 79,3 | 1,0 |
| 13 | 0,99 | 1,09 | 1,15 | 1,02 | 57,2 | 1,5 |
| 14 | 0,99 | 1,09 | 1,16 | 1,02 | 41,1 | 2,0 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"Stärke 9","values":[1.024989293361885,1.1141885625965997,1.0892502639915522,1.0632250580046425,1.0743902439024413,1.0480363223609548,1.0323936170212762,1.0283276450511947,1.0297885835095122,1.0434395604395599,1.02288503253796,1.0154904051172702,1.0200544069640909,1.0190010976948398,1.021433296582138]},{"name":"Stärke 11","values":[1.047566666666667,1.039611940298507,1.061875,1.025635103926098,1.0489094650205764,1.0526241134751773,1.0511087866108781,1.0366301969365423,1.0269934640522884,1.0516299559471363,1.0414822546972864,1.055488888888888,1.039201680672269,1.0219294605809124,1.0264403292181077]},{"name":"Stärke 13","values":[1.074655172413793,1.0106875,1.0353531598513006,1.0437442922374431,1.0182287822878227,1.0391983122362864,1.0381889763779524,1.0106694560669447,1.0228853754940714,1.012596899224806,1.0259701492537312,1.0164419475655433,1.0196992481203,1.0150191570881233,0.9967578125000003]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 54 | 39 | 24 | 8 |
| 09 | 24 | 20 | 14 | 1 |
| 10 | 350 | 42 | 26 | 3 |
| 11 | 340 | 31 | 21 | 0 |
| 12 | 103 | 82 | 81 | 0 |
| 01 | 93 | 124 | 138 | 0 |
| 02 | 77 | 129 | 107 | 0 |
| 03 | 48 | 31 | 25 | 0 |
| 04 | 43 | 23 | 24 | 0 |
| 05 | 138 | 33 | 33 | 0 |
| 06 | 147 | 56 | 62 | 0 |
| 07 | 185 | 209 | 201 | 9 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 1 / 99 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 55 / 45 / 0 |
| knapp | 41 / 59 / 0 | 46 / 54 / 0 | 48 / 52 / 0 |
| hinten | 54 / 46 / 0 | 59 / 41 / 0 | 58 / 42 / 0 |
| klar hinten | 0 / 0 / 100 | 49 / 51 / 0 | 52 / 48 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 39 |
| Bauchgefühl | 11 |
| Treue | 10 |
| Rolle | 9 |
| Ruhe im Verein | 9 |
| sportliche Aussicht | 7 |
| Klauseln | 5 |
| will höher spielen | 4 |
| Vertragslänge | 3 |
| Liga | 1 |
| Fans | 1 |
| Kabine | 0 |
| Aufstieg | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |

A8, A11 Warum Plätze am 1. September frei sind (je Welt und Saison), mit dem letzten Grund bis dahin. Vergeblich gesucht wurde je Platz 15,8-mal, auch an später besetzten:

| letzter Grund | Plätze |
|---|---|
| Budget | 13,9 |
| nicht gesucht | 3,7 |
| kein Kandidat | 3,2 |
| Spieler: lowball | 0,5 |
| Spieler: insulted | 0,5 |
| Spieler: blocked | 0,2 |
| kein Passender | 0,1 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 145,8 |
| über Einzelvertrag | 92,6 |
| lowball | 84,6 |
| insulted | 63,3 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 42,5 |
| invalid: keine Ausländerlizenz frei | 1,1 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 310,6 |
| Spieler: insulted | 173,8 |
| Spieler: blocked | 161,8 |
| Budget | 145,8 |
| über Einzelvertrag | 92,6 |
| lowball | 84,6 |
| insulted | 63,3 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 42,5 |
| Spieler: invalid | 2,0 |
| invalid: keine Ausländerlizenz frei | 1,1 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 144,5 |
| Karriereende | 96,0 |
| Ausland | 40,9 |
| Jugendspieler ersetzt | 23,6 |
| Regionalliga | 8,3 |
| übrige | 8,2 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 151,4 |
| Neuling | 46,0 |
| eigener Nachwuchs | 42,8 |
| Notfall-Nachwuchs | 36,8 |
| neue Ausländer | 27,9 |
| Rückkehrer | 11,0 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 144,5 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"7–8","values":[497.75,542,541,565.25,566.75,557.25,545.75,533.25,528.25,528.25,521.5,525.25,518.25,525.25,517]},{"name":"9–10","values":[482.25,449,428.75,427.75,441.5,440.25,451.75,464,460.5,463.5,472.5,474.25,480.75,489.25,482.5]},{"name":"11–12","values":[245,255.75,249.5,244.75,239.5,235,229.25,221.25,218,212,212.5,215,209,207.5,212.25]},{"name":"ab 13","values":[94.75,105.25,106.25,104.75,106.25,106.75,107.5,113.75,119.25,119,121.25,127.25,131,127.5,129.75]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"Stürmer","values":[839.75,848.75,801.5,797,792,791.5,790,790,790.75,784.5,788.25,794,786.25,796,793.75]},{"name":"Verteidiger","values":[532.25,536.75,527.5,518.5,507.5,509.5,509,502.25,502,501.75,503.75,507.5,517.25,509.25,503.75]},{"name":"Torhüter","values":[118.25,121,115.75,118,117.5,117.75,117.75,120.5,123,118.75,120.25,123,121.5,117.5,123]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"Deutsche","values":[1198.25,1200.5,1137.75,1125,1109,1115.75,1118.5,1120.25,1124,1120,1133.75,1141,1147,1156.5,1156.75]},{"name":"Ausländer","values":[292,306,307,308.5,308,303,298.25,292.5,291.75,285,278.5,283.5,278,266.25,263.75]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"bis 23","values":[440.75,415.25,377.75,378,368.5,387.5,411.25,422.5,421.75,432.25,438.25,432.75,435.75,439.25,440.25]},{"name":"24–30","values":[666.5,678,646.25,634.25,625.75,608.5,574,548,535.5,517.5,535,543.5,561,580,589.5]},{"name":"ab 31","values":[383,413.25,420.75,421.25,422.75,422.75,431.5,442.25,458.5,455.25,439,448.25,428.25,403.5,390.75]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"ab Stärke 11","values":[25,36.5,26.25,19.25,20.5,20.75,19.75,18.75,23.5,20.5,20.25,26.75,30,28.5,26.75]},{"name":"ab Stärke 9","values":[81.5,84.25,47.25,41,42.75,50.75,40.75,47.5,51,44,48.25,56.25,62.75,63,60.25]},{"name":"freie Cheftrainer","values":[20,22.5,28.75,35.25,41,46.5,53.25,58,63.5,68.25,72,77.25,82,87,91.5]},{"name":"übrige freie Rollen","values":[48,65,189,244.5,294.75,355.5,419.25,472.5,536.25,577,627.5,683.75,738.5,784.25,832]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 20 / 21 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| endgültiges Ziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel im Mai: Titel je Saison | 2,1 | 1,6 | 3,4 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 45 | 52 | 60 |
| Lage Win now | 23 | 21 | 15 |
| Lage Build | 22 | 19 | 18 |
| Lage Win tomorrow | 6 | 8 | 8 |
| Lage Dynastie | 4 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 182 · 11 | 40 · 6 | 6 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 24 · 4 | 10 · 1 | 2 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 29 · 26 | 20 · 17 | 8 · 7 |
| Prestige: ganzer Sommer · davon im August | 87 · 66 | 1 · 1 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 38 | 43 | 13 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,00 | 1,01 | 1,03 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,09 | 0,17 | 0,08 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,70 | 0,43 | 0,42 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 52 | 30 | 9 |
| K34 Absteiger: Budget Mai ÷ September | – | 1,00 | 0,98 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | -2 · 6 | 18 · 2 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"Liga 1","values":[1.3251971306087045,2.4958906745354943,0.9480944497990101,3.437944568920172,4.6034396951830505,4.6334729979753915,3.8337103133465713,2.419039190456234,5.124989043332191,2.5235396339738023,2.6979824505565446,2.2837850533202446,2.1251075925179235,1.617612967003162,3.130190218916375]},{"name":"Liga 2","values":[2.0456650546243633,3.591522669432062,1.1231029138383173,3.5850980792737057,1.961587579215876,1.061601343322114,1.3211308949488796,2.3705678964785286,1.0967363382550652,1.6390177873414393,1.5555365118630586,0.7652518450658283,2.021017129353621,0.8481616969176677,0.7654204303788923]},{"name":"Liga 3","values":[1.997824475303903,2.10433969021611,1.5300834022708696,2.7745955639994406,2.017494347386646,1.5640815937311716,1.272053094955271,1.2096185370434982,1.429338161127902,2.273176160493897,1.228265066642251,1.0534431064353305,1.827958156489308,1.3240543424208,0.6287182095740635]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 60 von 784 · 126 | 112 von 784 · 69 | 316 von 1456 · 30 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,30 · 139 | 0,14 · 139 | 0,11 · 167 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 8 · 0 | 1 · 0 | 3 · 0 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 56 | 0,0 · 10,6 · 56 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 5,3 · 1 · 13 | 6,1 · 1 · 14 |
| K19 a Aufhebungen je Verein und Sommer | 0,16 | 0,16 | 0,04 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,998 · 0,995 | 0,994 · 0,989 | 0,992 · 0,989 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 34 | – · 0 | 0,0 · 2 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"Liga 1","values":[1,1.0004017857142857,0.9997589285714286,0.9971874999999999,0.9973482142857142,0.9987946428571428,0.9971071428571429,0.9975892857142856,0.9963839285714287,0.9968660714285713,0.9955,0.9955803571428572,0.997267857142857,0.9998392857142859,0.9991964285714285]},{"name":"Liga 2","values":[1,0.9971875,0.9957410714285713,0.9928482142857142,0.9918035714285713,0.9901160714285714,0.9921249999999999,0.9946964285714284,0.9949375,0.9934910714285714,0.9949375000000001,0.9973482142857144,0.9947767857142856,0.9899553571428572,0.9926875]},{"name":"Liga 3","values":[1,0.9948076923076923,0.9928173076923077,0.9923846153846154,0.9921249999999999,0.9932067307692307,0.9930336538461537,0.9922980769230769,0.9918221153846154,0.993639423076923,0.9925576923076923,0.9910865384615384,0.9910865384615384,0.991951923076923,0.9897451923076923]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"Liga 1","values":[null,0.15662965102528367,-0.2153448347914691,2.340608744090054,0.05063238179736412,-0.8449686813238705,0.7818496862373867,-0.27121969448090977,0.9231264423333794,-0.38972973449449855,0.8667725305068977,1.1296692203511118,0.3741658336385987,0.4759187511722285,0.6420724535229897]},{"name":"Liga 2","values":[null,1.2297890802359315,1.2409195356627412,0.865753700720688,2.011612680513348,0.20225766389596303,0.6928211155095321,0.9221770589093683,0.19968035270544315,0.7239392341821931,-0.46750279456911736,-0.42776550812332326,0.2989423818700244,0.300455523659103,1.3117902180281114]},{"name":"Liga 3","values":[null,5.058165187507776,3.0488616517917224,3.5820514528223044,2.6489931452742814,3.4757627084534777,3.254325773700522,3.2130193829852804,3.824005478277095,6.573587262970429,2.5979805947442167,1.8836760720637007,4.325194113389724,2.633003426200061,2.3277954016368745]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"Liga 1","values":[1.4126198457812154,1.4941717591540367,1.4925068351817843,1.4844256232356308,1.4014102823170087,1.447502695870285,1.381819856815365,1.3526174882611177,1.3968255354588528,1.4023407989618237,1.36880303508569,1.3606097485077313,1.3396294721607862,1.4127925743092036,1.3948682847668639]},{"name":"Liga 2","values":[1.574199631157722,1.4580573111526254,1.545820587987294,1.456172782404449,1.4634269520392995,1.4613760132874625,1.4634563940048173,1.4436019503135658,1.5257232573574997,1.534251183165661,1.3822740238796003,1.3764942829176376,1.389562584809533,1.4046057868797261,1.4519663598521642]},{"name":"Liga 3","values":[2.1096990543231406,1.8155768919056,1.7330906081648498,1.8215493175908213,1.7909089064399295,1.6876999156431705,1.5452180391882735,1.7483804105738392,1.7565882678617812,1.803259915190602,1.7298809295181476,1.9821984431639703,1.7932680217397143,1.703102145745105,1.8625460596070293]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037","2038","2039","2040"],"series":[{"name":"Liga 1","values":[1.448592890781047,1.4263354967800432,1.4628176529343873,1.4713325361878653,1.4888827597553738,1.4829436511925018,1.500969169600895,1.4989084374415302,1.4931986659820402,1.5114953264271767,1.4862111239737028,1.4723068427399189,1.4805390745667415,1.501334572722162,1.487837869425905]},{"name":"Liga 2","values":[1.4290482527761288,1.4237851242236221,1.4263435267453395,1.4419126553992518,1.367997421804623,1.3701357113607486,1.3490121712194152,1.3356387267993113,1.3103575531598382,1.3329402189609332,1.3492801714582954,1.3635300732299096,1.346465377162913,1.3407616804432618,1.3524652848817507]},{"name":"Liga 3","values":[1.6604220930099016,1.721109117120831,1.690894234006392,1.7155698558052752,1.6832260268259625,1.7031444204213706,1.6448704414326691,1.6452773131254745,1.6359494171293116,1.5838588176453094,1.5886739032618167,1.6445809063490038,1.6687431880012003,1.584638743655583,1.5869469059818737]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,06 | 0,13 | 312 |
| ohne Ausbau | 1,03 | 0,02 | 2376 |

K10, K32 Tabellenplatz minus üblicher Platz desselben Budgetrangs (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | 0,1 (355 Fälle) | 0,0 (362 Fälle) | 0,3 (369 Fälle) |
| Konzern | 0,3 (201 Fälle) | -0,9 (23 Fälle) | – (0 Fälle) |
| Mäzen | -0,4 (156 Fälle) | 0,3 (203 Fälle) | 0,0 (167 Fälle) |
| Ausbildung | -0,9 (63 Fälle) | 0,0 (108 Fälle) | 0,1 (225 Fälle) |
| Aufsteiger | -0,0 (9 Fälle) | -0,5 (88 Fälle) | -0,2 (695 Fälle) |
| Bieter nüchtern | 0,2 | 0,1 | 0,0 |
| Bieter normal | -0,1 | -0,3 | -0,2 |
| Bieter hitzig | -0,1 | 0,3 | 0,2 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 26 · 450 | 25 · 221 | 26 · 92 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 17 · 2,0 · 4 | 0 | 1 · 2,0 · 2 |

