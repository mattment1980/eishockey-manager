# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund, warum ein Platz offen blieb (je Platz einmal) | Budget 74,3 %; Budget 74,3 % von 16998 | nicht „Budget“ | rot |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 40,7 % von 9623 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,1 / 0,6 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 229 | 69 | 27 |
| Spitze (oberste 15 %) | 502 | 151 | 54 |
| Stamm | 253 | 73 | 27 |
| Ergänzung (untere 30 %) | 55 | 21 | 13 |
| höchstes Gehalt je Verein | 631 | 194 | 72 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 52 / 48 / 0 | 45 / 54 / 0 | 52 / 47 / 0 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 59 / 37 / 5 | 58 / 37 / 5 | 59 / 36 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 25,1 (grün, 616 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 8,01 (grün, 616 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | ohne Ziel | 85,7 (Info, 7 Fälle) | 76,5 (Info, 17 Fälle) | 63,6 (Info, 22 Fälle) | A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | ohne Ziel | 0,23 (Info) | 0,23 (Info) | 0,17 (Info) | A6; ohne Ziel, es zählen die Punkte (A-107) |
| 15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele | mind. 3 | 5,41 (grün) | 5,22 (grün) | 4,06 (grün) | A6, A-107; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,00 (grün, schlechteste Welt 1,18) | 1,00 (grün, schlechteste Welt 0,92) | 1,14 (grün, schlechteste Welt 1,21) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 0,97 (grün, schlechteste Welt 0,90) | 0,97 (grün, schlechteste Welt 0,91) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,03 (grün, schlechteste Welt 1,08) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,01 (grün, schlechteste Welt 1,17) | 1,01 (grün, schlechteste Welt 0,94) | 1,16 (grün, schlechteste Welt 1,39) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,03 (grün, schlechteste Welt 0,95) | 1,03 (grün, schlechteste Welt 1,14) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,02 (grün, schlechteste Welt 1,26) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,93 (grün, schlechteste Welt 0,83) | 1,05 (grün, schlechteste Welt 1,09) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | 1,07 (grün, schlechteste Welt 1,13) | 1,22 (grün, schlechteste Welt 1,35) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,08 (grün, schlechteste Welt 1,29) | 1,08 (grün, schlechteste Welt 1,19) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,04 (grün, schlechteste Welt 1,16) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1 (grün, 10.115 Fälle) | 1 (grün, 9.366 Fälle) | 1 (grün, 15.728 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,03 (Info, 9.448 Fälle) | 1,02 (Info, 8.720 Fälle) | 1,00 (Info, 14.678 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 9,55 (grün, 10.115 Fälle) | 10,7 (grün, 9.366 Fälle) | 16,9 (grün, 15.728 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | 98,5 (grün, 616 Fälle) | 98,0 (grün, 616 Fälle) | 93,7 (gelb, 1.144 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 70 bis 100 | 80,2 (grün, 616 Fälle) | 84,2 (grün, 616 Fälle) | 75,9 (grün, 1.144 Fälle) | K7, A-106; die Vereine warten bewusst auf fallende Forderungen |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1.5 | 1,96 (rot, 600 Fälle) | 2,19 (rot, 616 Fälle) | 1,44 (grün, 1.144 Fälle) | K10, K32 d |
| Vereine mit Notplan unter Klassenerhalt je 14 Vereine | höchstens 1 | 1,41 (rot, 616 Fälle) | 1,14 (gelb, 616 Fälle) | 1,38 (rot, 1.144 Fälle) | K11 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,00 (grün, 616 Fälle) | 0,99 (grün, 616 Fälle) | 0,99 (grün, 1.144 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,88 (gelb, 616 Fälle) | 0,85 (gelb, 616 Fälle) | 0,83 (rot, 1.144 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | -1,50 (grün, 103 Fälle) | -1,14 (grün, 150 Fälle) | -4,97 (grün, 134 Fälle) | K18; kleiner ist erlaubt |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | 56,6 (grün, 242 Fälle) | 72,7 (grün, 143 Fälle) | 54,3 (grün, 81 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | 3,18 (grün, 137 Fälle) | 2,43 (grün, 104 Fälle) | 1,98 (grün, 44 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0,17 (grün, 616 Fälle) | 0,24 (grün, 616 Fälle) | 0,09 (grün, 1.144 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | 100 (grün, 44 Fälle) | 88,6 (grün, 44 Fälle) | K25 a |
| Absteiger: belegte Plätze am 1. September | 24 bis 25 | – | 24,4 (grün, 44 Fälle) | 21,9 (rot, 44 Fälle) | K25 b |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | 0 (grün) | 0 (grün) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | 18,2 (grün, 44 Fälle) | 15,9 (grün, 44 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | 0,99 (grün, 44 Fälle) | 1,02 (grün, 44 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | 0,96 (grün, 44 Fälle) | 0,94 (grün, 44 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,85 (grün, 1.208 Fälle) | 0,74 (grün, 1.622 Fälle) | 0,70 (grün, 2.113 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | 13,3 (grün, 616 Fälle) | 15,9 (grün, 616 Fälle) | 10,6 (grün, 1.056 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | 0,43 (grün, 616 Fälle) | 0,51 (grün, 616 Fälle) | 0,33 (grün, 1.056 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | 1,14 (grün, 616 Fälle) | 0,97 (grün, 616 Fälle) | 0,28 (grün, 1.056 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 36,1 (Info, 8.911 Fälle) | 32,8 (Info, 8.548 Fälle) | 32,6 (Info, 14.359 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 9,39 (grün, 10.115 Fälle) | 7,88 (grün, 9.366 Fälle) | 10,3 (grün, 15.728 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 1,09 (gelb, 10.115 Fälle) | 0,56 (grün, 9.366 Fälle) | 0,44 (grün, 15.728 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | höchstens 1 | 0 (grün, 9.350 Fälle) | 0,09 (grün, 9.158 Fälle) | 0,20 (grün, 15.158 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 19,3 (Info, 9.350 Fälle) | 23,2 (Info, 9.158 Fälle) | 41,4 (Info, 15.158 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 2,31 (grün, 616 Fälle) | 2,61 (grün, 616 Fälle) | 2,32 (grün, 1.144 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0,34 (grün) | 0 (grün) | 0,05 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | 5,63 (grün, schlechteste Welt 4,50) | 7,50 (grün, schlechteste Welt 5,50) | – | K37 b; braucht 10 gezählte Saisons |
| Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 50,1 (grün, 2.802 Fälle) | 49,7 (gelb, 167 Fälle) | – (keine Daten, 0 Fälle) | K39 a, A-109; auch ausgestiegene Bieter |
| Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | ohne Ziel | 26,1 (Info, 2.696 Fälle) | 24,5 (Info, 143 Fälle) | – (keine Daten, 0 Fälle) | A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | 4,19 (grün, 616 Fälle) | 3,39 (grün, 616 Fälle) | 3,23 (grün, 1.144 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 0,23 (grün) | 0,32 (grün) | 0,18 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,51 (Info) | 2,22 (Info) | 4,21 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 3,57 (Info, 160 Fälle) | 2,39 (Info, 160 Fälle) | 1,64 (Info, 160 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 8,77 (Info, 616 Fälle) | 14,4 (Info, 616 Fälle) | 31,1 (Info, 1.144 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | -0,08 (Info, 6.145 Fälle) | -0,00 (Info, 5.943 Fälle) | -0,04 (Info, 10.549 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,96 (grün, schlechteste Welt 0,92) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,13 (gelb, schlechteste Welt 1,17) | K4 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,87 (gelb, schlechteste Welt 0,85) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,16 (rot, schlechteste Welt 1,23) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,97 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,99 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,03 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,00 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,91 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,17 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,85 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 1,03 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 0,45 (grün) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 0,30 (grün, 58.599 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 31,0 (Info, 44 Fälle) | L28; kein Platz 0, zu teuer 1362 |
| Stichtage ohne Zusage (%) | höchstens 10 | 1,98 (grün, 35.922 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 0 (grün, 2.376 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0 (Info, 0 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,72 (Info, 2.376 Fälle) | K31 d; Lückenfüller aus der eigenen Akademie (A-100) |
| Davon in der Saison durch einen Stärkeren vom Markt ersetzt (%) | ohne Ziel | 64,0 (Info, 1.712 Fälle) | A-100; 96 blieben am Markt |
| Vereine mit mehr als fünf Lückenfüllern am 1. September (%) | ohne Ziel | 1,68 (Info, 2.376 Fälle) | A-100; insgesamt 812 Lückenfüller |
| Vereinslose am 1. September je Welt | ohne Ziel | 90,1 (Info, 44 Fälle) | A-98 |
| Vereinslose Anfang Dezember je Welt | ohne Ziel | 22,3 (Info, 44 Fälle) | A-98 |
| Neuzugänge Juli: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,95 (Info, 7.248 Fälle) | A-100 |
| Neuzugänge August bis Oktober: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,97 (Info, 3.240 Fälle) | A-100 |
| Neuzugänge November bis Februar: Gehalt ÷ Basispreis (×) | ohne Ziel | 1,04 (Info, 169 Fälle) | A-100 |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 1,75 (Info, 77 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0 (Info, 0 Fälle) | O-120 |
| Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt | ohne Ziel | 2 (Info, 40 Fälle) | O-120; längste Strecke 8 Saisons |
| Unter der Kontountergrenze: Saisons in Folge | höchstens 2 | 2,56 (rot, 333 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 20 | 23,7 (gelb) | L4; Ausland zählt mit |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 63,9 (Info, 2.812 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 2 | 1,52 (grün) | A21, A-110; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,38 (grün, schlechteste Welt 1,62) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 2.592 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 17.463 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 297 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 6.409 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 10.617 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 5.145 Fälle) | K25 f, L29; geprüft: 5145, davon nach der Hauptrunde 821 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 1.807 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 192 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 123.768 Fälle) | A12 |

### Sparstufen

| Kennzahl | Liga | Anteil (%) | Ziel | Urteil | Zeile |
|---|---|---|---|---|---|
| Vereinsmonate in Sparstufe 1 oder höher | Liga 1 | 14,2 | höchstens 25 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 2 | 25,1 | höchstens 35 | grün | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 3 | 40,2 | höchstens 40 | gelb | K33 c, E13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 1 | 2,0 | höchstens 5 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 2 | 3,6 | höchstens 10 | grün | K13; ohne K-22 – |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 3 | 8,0 | höchstens 10 | grün | K13; ohne K-22 – |

`k22-aus` setzt alle Stellwerte auf den Stand vor K-22. Ohne Schalter bleiben auch dort neu: Klauseln wirken, sobald Auf- oder Abstieg feststeht, auch auf Vorverträge (L28, L58); vorher erst am 1. August; Verfallene Vorverträge enden mit der Saisonbilanz (L78), Logenmiete in Betreiberhallen halbiert (L80); neu gemischte Spielstile der KI (O-114); nach einem Gehaltsverzicht gilt in Planung und Abfindung das volle Gehalt (B-48, B-49); Abstiegsgefahr gilt auch nach der Hauptrunde bis zur Entscheidung (L29, B-44); Sponsoren der Auf- und Absteiger nach der neuen Liga (L42); Hochrechnung des Kontos (bestimmt die Sparstufe): Prämie der Mannschaft und Sommerlager eingerechnet (L60), Playoff-Heimspiele nach der Chance je Runde (L65); Neue Frist eines Spielers, wenn die alte ohne offenes Angebot verstrichen ist; abgebrochene Gespräche gelten für Ausgelaufene über den Sommer weiter (L26); Startpreise stehen schon vor der ersten Planung der Startwelt.

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 |
|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,10 | 3,13 | 3,32 | 3,29 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,30 | 2,36 | 2,41 | 2,32 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,80 | 2,79 | 3,14 | 2,71 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 4,05 | 4,32 | 4,20 | 4,08 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,18 | 2,91 | 3,00 | 2,66 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 5,21 | 5,35 | 5,55 | 4,83 |
| Spreizung der Etats ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -22,63 | -2,10 | 20,13 | 1,90 |
| Spreizung der Etats ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | 17,68 | -5,31 | -14,76 | -1,94 |
| Spreizung der Etats ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -1,72 | 1,30 | -10,91 | 3,04 |
| Spreizung der Spielergehälter ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -26,71 | -4,29 | -5,53 | -10,67 |
| Spreizung der Spielergehälter ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | 37,11 | -7,13 | -30,65 | -32,23 |
| Spreizung der Spielergehälter ohne Neulinge, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -7,68 | -10,93 | -28,35 | -12,79 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | -2,97 | -2,25 | -1,64 | -6,30 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | 2,35 | 2,25 | -1,44 | 3,92 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | -3,43 | 0,80 | -1,18 | -8,47 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,96 | 0,88 | 0,99 | 1,18 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,95 | 0,92 | 1,06 | 1,09 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,15 | 1,21 | 1,06 | 1,16 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,93 | 0,90 | 1,00 | 1,06 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,91 | 0,94 | 1,07 | 0,98 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,08 | 1,05 | 0,97 | 1,03 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,96 | 1,02 | 0,88 | 1,17 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,94 | 1,06 | 0,95 | 1,08 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,14 | 1,39 | 0,94 | 1,15 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,00 | 0,95 | 1,06 | 1,10 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,98 | 0,98 | 1,14 | 1,01 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,98 | 0,87 | 1,26 | 0,95 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,86 | 0,83 | 1,00 | 1,01 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 1,05 | 1,09 | 0,99 | 1,08 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 0,94 | – | – | 1,13 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,14 | 1,35 | 1,18 | 1,20 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 0,97 | 1,01 | 1,06 | 1,29 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 0,95 | 1,05 | 1,14 | 1,19 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 0,98 | 1,04 | 1,00 | 1,16 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | 4,50 | 5,00 | 8,00 | 5,00 |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | 5,50 | 6,00 | 9,50 | 9,00 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,42 | 1,38 | 1,62 | 1,37 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,92 | 0,95 | 0,98 | 1,00 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,15 | 1,08 | 1,17 | 1,12 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,85 | 0,90 | 0,86 | 0,86 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,12 | 1,23 | 1,09 | 1,22 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,0 / 9,0 / 2,0 | 14,1 / 9,0 / 2,1 | 13,7 / 8,6 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 38 | 34 | 29 |
| A15 Neuzugänge je Verein | 8,0 | 8,5 | 10,4 |
| A23 Ausländer je Verein | 9,6 | 4,9 | 2,5 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,17 | 1,04 | 0,90 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,5 |
| A31 Deutsche bis U23 je Verein | 5,2 | 6,4 | 5,8 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 14,3 | 0,8 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 41 | 100 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,6 · 11,5 | 20 · 9,2 · 9,0 | 23 · 6,8 · 6,7 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 95 | 158 | 17,0 | 13,4 | 13,1 |
| Liga 1 | Mitte | 96 | 119 | 13,2 | 12,5 | 12,3 |
| Liga 1 | vier ärmste | 95 | 19 | 6,8 | 11,5 | 11,5 |
| Liga 2 | vier reichste | 97 | 175 | 2,3 | 10,8 | 10,7 |
| Liga 2 | Mitte | 97 | 79 | 0,7 | 10,2 | 10,2 |
| Liga 2 | vier ärmste | 96 | 43 | 0,1 | 9,6 | 9,5 |
| Liga 3 | vier reichste | 97 | 217 | 0,0 | 9,3 | 9,3 |
| Liga 3 | Mitte | 97 | 54 | 0,0 | 8,5 | 8,5 |
| Liga 3 | vier ärmste | 93 | 38 | 0,0 | 7,7 | 7,7 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 6 | 13 | 14 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 1 | 3 | 7 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 1 | 1 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 11 | 12 | 16 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 35 | 51 | 41 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 6 | 22 | 9 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 29,6 · 10 | 37,4 · 4 | 85,5 · 4 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 14 | 25 | 40 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 140 / 90 | 135 / 78 | 240 / 118 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 37 · 1,03 | 40 · 1,00 | 73 · 0,98 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 42 · 1,04 | 38 · 1,03 | 17 · 1,09 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 21 · 1,04 | 22 · 1,04 | 11 · 1,13 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 71 · 0,98 | 72 · 0,98 | 74 · 0,98 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 21 · 1,14 | 22 · 1,09 | 21 · 1,09 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 7 · 1,32 | 6 · 1,23 | 5 · 1,12 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 29 · 45 | 28 · 47 | 26 · 42 |
| ab Stärke 12 | 25 · 38 (5877 Fälle) | 29 · 37 (331 Fälle) | – · – (0 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | -0,08 (2792) | 0,01 (2660) | -0,04 (5543) |
| 2 | -0,06 (1942) | 0,01 (1964) | -0,03 (3088) |
| 3 und mehr | -0,12 (1411) | -0,04 (1319) | -0,08 (1918) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,97 (9708) | 1,07 (1633) | 1,07 (1296) |
| 9 bis unter 11 | 1,03 (5938) | 1,06 (3454) | 1,08 (2230) |
| 11 bis unter 13 | 1,04 (2648) | 1,04 (2792) | 1,05 (1495) |
| ab 13 | 1,02 (1617) | 1,02 (1145) | 1,04 (539) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,83 | 0,95 | 1,17 | 0,87 | 46,2 | 14,8 |
| 8 | 0,95 | 1,06 | 1,15 | 0,99 | 153,1 | 6,5 |
| 9 | 0,99 | 1,14 | 1,22 | 1,04 | 190,3 | 4,8 |
| 10 | 1,03 | 1,14 | 1,22 | 1,06 | 124,7 | 15,3 |
| 11 | 1,00 | 1,12 | 1,28 | 1,04 | 97,9 | 3,0 |
| 12 | 1,00 | 1,13 | 1,31 | 1,05 | 78,3 | 1,7 |
| 13 | 0,99 | 1,12 | 1,22 | 1,03 | 57,5 | 1,4 |
| 14 | 0,99 | 1,07 | 1,20 | 1,02 | 38,1 | 1,7 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.0261895161290324,1.136084243369734,1.0982196162046929,1.0809554140127404,1.0183480176211457,1.0289517078916377,1.0132416953035501,1.0199999999999982,1.0315010799136064,1.012157303370786,1.0179803493449768,1.0197534833869235]},{"name":"Stärke 11","values":[1.0775593220338988,1.0807407407407412,1.0489233954451358,1.048033980582525,1.0215132924335375,1.0540414507772025,1.0531404958677684,1.0316091954022995,1.0338169642857138,1.0198090692124107,1.0375118483412318,1.0386486486486484]},{"name":"Stärke 13","values":[1.0207017543859644,1.0513372093023257,1.0798550724637683,1.0547169811320753,1.0338167938931297,1.0369354838709681,1.0199574468085104,1.0099615384615384,1.0209956709956716,1.0153531598513008,1.0175570032573287,1.0068045112781958]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 52 | 38 | 23 | 5 |
| 09 | 21 | 18 | 12 | 0 |
| 10 | 343 | 41 | 28 | 2 |
| 11 | 330 | 31 | 21 | 0 |
| 12 | 99 | 77 | 77 | 0 |
| 01 | 91 | 122 | 135 | 0 |
| 02 | 72 | 127 | 106 | 0 |
| 03 | 45 | 29 | 24 | 0 |
| 04 | 40 | 22 | 22 | 0 |
| 05 | 133 | 30 | 30 | 0 |
| 06 | 154 | 57 | 66 | 0 |
| 07 | 181 | 209 | 201 | 9 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 1 / 99 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 55 / 45 / 0 |
| knapp | 39 / 61 / 0 | 51 / 49 / 0 | 51 / 49 / 0 |
| hinten | 54 / 46 / 0 | 63 / 37 / 0 | 61 / 39 / 0 |
| klar hinten | 0 / 0 / 100 | 55 / 45 / 0 | 53 / 47 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 41 |
| Bauchgefühl | 12 |
| Treue | 9 |
| Rolle | 9 |
| Ruhe im Verein | 9 |
| sportliche Aussicht | 6 |
| will höher spielen | 4 |
| Klauseln | 4 |
| Vertragslänge | 3 |
| Liga | 1 |
| Fans | 1 |
| Aufstieg | 0 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |
| Vereinsmensch | 0 |

A8, A11 Warum Plätze offen blieben (je Welt und Saison). Jeder Platz zählt je geplanter Saison einmal, mit dem letzten Grund; vergeblich gesucht wurde je Platz 16,1-mal:

| letzter Grund | Plätze |
|---|---|
| Budget | 286,9 |
| Spieler: lowball | 44,8 |
| kein Passender | 22,3 |
| Spieler: insulted | 18,6 |
| Spieler: blocked | 10,3 |
| kein Kandidat | 3,2 |
| Spieler: invalid | 0,2 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 131,2 |
| lowball | 87,3 |
| über Einzelvertrag | 80,7 |
| insulted | 64,3 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 46,8 |
| invalid: keine Ausländerlizenz frei | 1,1 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 310,3 |
| Spieler: insulted | 194,9 |
| Spieler: blocked | 180,4 |
| Budget | 131,2 |
| lowball | 87,3 |
| über Einzelvertrag | 80,7 |
| insulted | 64,3 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 46,8 |
| Spieler: invalid | 3,0 |
| invalid: keine Ausländerlizenz frei | 1,1 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 144,9 |
| Karriereende | 94,1 |
| Ausland | 44,5 |
| Jugendspieler ersetzt | 22,7 |
| übrige | 8,1 |
| Regionalliga | 8,1 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 148,6 |
| Neuling | 46,0 |
| eigener Nachwuchs | 44,8 |
| Notfall-Nachwuchs | 38,9 |
| neue Ausländer | 26,5 |
| Rückkehrer | 10,4 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 144,9 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[497.75,537.25,550,560.5,559,545.75,530,540.75,532.25,531.5,521,529.25]},{"name":"9–10","values":[482.25,450,416.75,422.75,429.5,433,444.25,439.5,454.25,468,471.75,470.75]},{"name":"11–12","values":[245,253.25,246.25,240.5,241,232.25,228,220.75,223.5,213.75,213.5,214]},{"name":"ab 13","values":[94.75,103.5,104.5,102.25,104.25,105.75,104.5,110.25,111.25,118.5,120.5,121.75]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[839.75,849,811.5,794.75,795.5,787.5,788.5,793,792.25,797,793,791]},{"name":"Verteidiger","values":[532.25,533.25,516.25,512.5,503,506.25,504.5,499,505,509.5,508,511.5]},{"name":"Torhüter","values":[118.25,118.25,116.25,115.75,117.75,121,118.75,118.5,119.25,121.75,121,120]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1198.25,1197.75,1138,1116.75,1110.5,1120.25,1120.25,1120.75,1127.25,1142.25,1141,1143.5]},{"name":"Ausländer","values":[292,302.75,306,306.25,305.75,294.5,291.5,289.75,289.25,286,281,279]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[440.75,410,377.5,377,378.75,397,419.25,442,429.75,441,431.25,441]},{"name":"24–30","values":[666.5,671.25,639.5,634,624.25,602,570.5,539.5,536.25,536.5,542.75,543.25]},{"name":"ab 31","values":[383,419.25,427,412,413.25,415.75,422,429,450.5,450.75,448,438.25]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[25,37.25,27.5,18.25,21.75,20.75,22,22.75,23.5,24,25.5,27]},{"name":"ab Stärke 9","values":[81.5,78.5,48.5,42,45.25,45.75,46.25,38.25,50.25,58,55.5,58]},{"name":"freie Cheftrainer","values":[20,22,24,26,28,30,32,34,36,38,40,42]},{"name":"übrige freie Rollen","values":[48,63,145,173.5,204,238.25,274.25,310,347.5,381,412.5,448]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 16 |
| Planziel | 25 / 25 / 20 / 19 / 10 | 29 / 22 / 21 / 21 / 8 | 23 / 22 / 24 / 21 / 10 |
| endgültiges Ziel | 21 / 21 / 21 / 21 / 15 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 16 |
| Planziel im Mai: Titel je Saison | 1,9 | 1,6 | 3,2 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 42 | 51 | 60 |
| Lage Win now | 27 | 22 | 15 |
| Lage Build | 24 | 16 | 17 |
| Lage Win tomorrow | 5 | 11 | 7 |
| Lage Dynastie | 2 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 228 · 10 | 42 · 5 | 6 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 30 · 3 | 8 · 1 | 2 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 38 · 28 | 26 · 23 | 8 · 7 |
| Prestige: ganzer Sommer · davon im August | 88 · 65 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 33 | 52 | 16 |
| K41 e Spielerbudget 1. September ÷ Mai | 0,99 | 1,00 | 1,03 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,12 | 0,17 | 0,06 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,70 | 0,42 | 0,38 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 68 | 34 | 10 |
| K34 Absteiger: Budget Mai ÷ September | – | 0,99 | 1,02 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 32 · 20 | 9 · 2 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.3765410637872866,2.796924382279338,2.446581683123471,4.86837291760655,2.205928044875101,6.849172961018292,4.127916608610444,1.7764237853484706,3.3547812477262657,3.0220093082071733,3.4180960133383076,3.4657961373225645]},{"name":"Liga 2","values":[1.5228946744072513,1.574051874841165,1.2814122152580416,2.2191784011916025,2.7466263381952363,2.7150100866480384,0.1522183417506894,4.027202272229336,1.3786834201717113,1.7439464399356395,5.101598108015054,2.2855261717422954]},{"name":"Liga 3","values":[2.4222968914609018,3.513805594900252,0.80608599105521,0.5343279062878903,2.904587236437914,1.250068494494886,2.562710608512382,1.7995477409555536,0.9322015191336879,1.368066411586164,1.814442972768484,2.520053967714814]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 54 von 616 · 121 | 89 von 616 · 83 | 356 von 1144 · 32 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,22 · 91 | 0,16 · 93 | 0,14 · 120 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 2 · 0 | 0 · – | 3 · 35 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 44 | 0,0 · – · 44 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 5,8 · 1 · 13 | 5,6 · 1 · 13 |
| K19 a Aufhebungen je Verein und Sommer | 0,22 | 0,17 | 0,04 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,998 · 0,994 | 0,993 · 0,989 | 0,992 · 0,989 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 15 | – · 0 | 0,0 · 2 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,1.0004017857142857,0.9994375,0.9979910714285715,0.9976696428571428,0.9981517857142858,0.9999196428571429,0.9977499999999999,0.9975089285714285,0.9970267857142856,0.9940535714285714,0.9956607142857143]},{"name":"Liga 2","values":[1,0.9951785714285715,0.9934107142857143,0.9934107142857144,0.9941339285714286,0.9946160714285714,0.9905982142857142,0.9956607142857142,0.9934107142857144,0.9891517857142856,0.9954196428571429,0.9934107142857143]},{"name":"Liga 3","values":[1,0.9956730769230768,0.992514423076923,0.9924278846153847,0.9925144230769231,0.9911298076923076,0.9930336538461538,0.9909567307692306,0.9909999999999999,0.9932932692307692,0.9905673076923076,0.9918653846153848]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,-1.1331820314786738,-1.244418320461417,0.7781409653903125,-0.9552421992045381,-0.7010721514206757,0.09363260095008932,-1.6414618084088883,0.5583385389270459,-0.12967255535458266,-0.8788604790309815,-0.9999126739897388]},{"name":"Liga 2","values":[null,0.08375362248467812,1.4778550334992118,-0.110475711186199,1.4458632429683602,0.46668707985143676,0.023472250758335464,0.7946054193949034,0.5402558725965266,0.9037454798089183,-0.02247985745260217,-1.5978499396999886]},{"name":"Liga 3","values":[null,2.748824093837496,2.861777584581275,4.143960379457123,0.9982041956144503,3.2717525511249024,2.6239267805033024,3.686361750675421,2.232379097992161,3.207709741893044,1.402295502310611,3.331986630986354]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.431004227222922,1.4888719270420303,1.5198168872678308,1.4928224750178896,1.39818229444734,1.4150885251342527,1.4345292486201315,1.3604375993377693,1.3579496301960619,1.3417805618751963,1.3117017095065282,1.3408378797036442]},{"name":"Liga 2","values":[1.4756276022821777,1.4952433162993009,1.3796939894825746,1.403655481630623,1.3479634707908015,1.4301712733320855,1.3917468763079375,1.400029768555241,1.5126187846369294,1.4714122548117563,1.4845797717274662,1.4845112388699717]},{"name":"Liga 3","values":[2.2520563600797225,1.7999887996743589,1.656158694973445,1.6873082240202688,1.816066738553403,1.6626814727576287,1.8868325307081248,1.7802018065368415,1.901189818001809,1.8138481964408093,1.884826566071379,1.8261002533744315]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.5043417523259897,1.432124124905883,1.4616258299226281,1.488945368392987,1.4982303017963687,1.497656835370796,1.481759446225728,1.4826924812198454,1.5001671726426336,1.4983088283249193,1.4927330702673138,1.4898021036306668]},{"name":"Liga 2","values":[1.4246128000578504,1.3778473704702856,1.396247224162832,1.4040400813207305,1.3850339116035333,1.363450231531118,1.358536964487149,1.311463880084816,1.3202639632794708,1.3509958525192884,1.3413337484997379,1.3360682188408028]},{"name":"Liga 3","values":[1.6966199151763661,1.6901323077726522,1.6978553012125241,1.7295494669881821,1.727122454113021,1.7025918136065306,1.6513680950062406,1.624108493218774,1.7150220673474394,1.6414136190017692,1.6491136956867136,1.6247514723893195]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,06 | 0,09 | 257 |
| ohne Ausbau | 1,03 | 0,03 | 1855 |

K10, K32 Tabellenplatz minus Budgetrang (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Konzern | 1,2 (149 Fälle) | 2,2 (27 Fälle) | – (0 Fälle) |
| Tradition | -0,2 (293 Fälle) | 0,7 (274 Fälle) | 1,4 (291 Fälle) |
| Mäzen | -0,3 (109 Fälle) | 0,4 (158 Fälle) | 1,2 (147 Fälle) |
| Ausbildung | -2,0 (49 Fälle) | -1,9 (95 Fälle) | -0,6 (209 Fälle) |
| Aufsteiger | -0,1 (16 Fälle) | -1,9 (62 Fälle) | -0,9 (497 Fälle) |
| Bieter nüchtern | 0,4 | -0,2 | -0,3 |
| Bieter normal | -0,1 | 0,3 | 0,9 |
| Bieter hitzig | -0,5 | -0,0 | 1,0 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 6 · 217 | 5 · 179 | 9 · 55 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 13 · 1,2 · 2 | 0 | 1 · 2,0 · 2 |

