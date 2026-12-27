# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund, warum ein Platz offen blieb (je Platz einmal) | Budget 71,2 %; Budget 71,2 % von 1378 | nicht „Budget“ | rot |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 42,5 % von 1295 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,0 / 0,4 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 216 | 66 | 28 |
| Spitze (oberste 15 %) | 476 | 148 | 60 |
| Stamm | 236 | 69 | 28 |
| Ergänzung (untere 30 %) | 54 | 19 | 12 |
| höchstes Gehalt je Verein | 605 | 191 | 77 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 78 / 22 / 0 | 80 / 20 / 0 | 79 / 20 / 0 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 69 / 25 / 6 | 70 / 25 / 5 | 69 / 26 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 25,2 (grün, 56 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 10,2 (gelb, 56 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | 80 bis 100 | 40 (zu wenige Fälle, 5 Fälle) | 100 (zu wenige Fälle, 3 Fälle) | 16,7 (zu wenige Fälle, 6 Fälle) | A13, E5; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | mind. 0.3 | 0,24 (rot) | 0,23 (rot) | 0,16 (rot) | A6, E2; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,02 (grün, schlechteste Welt 1,02) | 0,95 (grün, schlechteste Welt 0,95) | 1,04 (grün, schlechteste Welt 1,04) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 0,99 (grün, schlechteste Welt 0,99) | 0,93 (grün, schlechteste Welt 0,93) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 0,97 (grün, schlechteste Welt 0,97) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | – (keine Daten) | 0,95 (grün, schlechteste Welt 0,95) | 1,03 (grün, schlechteste Welt 1,03) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,05 (grün, schlechteste Welt 1,05) | 0,98 (grün, schlechteste Welt 0,98) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,00 (grün, schlechteste Welt 1,00) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,95 (grün, schlechteste Welt 0,95) | 1,04 (grün, schlechteste Welt 1,04) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | 1,00 (grün, schlechteste Welt 1,00) | 1,08 (grün, schlechteste Welt 1,08) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 0,99 (grün, schlechteste Welt 0,99) | 0,93 (grün, schlechteste Welt 0,93) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,04 (grün, schlechteste Welt 1,04) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1 (grün, 1.022 Fälle) | 1 (grün, 963 Fälle) | 1 (grün, 1.640 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,04 (Info, 824 Fälle) | 1,08 (Info, 760 Fälle) | 1,05 (Info, 1.308 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 5,97 (grün, 1.022 Fälle) | 3,74 (grün, 963 Fälle) | 9,57 (grün, 1.640 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | 98,4 (grün, 56 Fälle) | 97,6 (grün, 56 Fälle) | 95,5 (gelb, 104 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 85 bis 100 | 80,2 (gelb, 56 Fälle) | 86,9 (grün, 56 Fälle) | 77,5 (rot, 104 Fälle) | K7 |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1.5 | 0,13 (grün, 24 Fälle) | 2,08 (rot, 24 Fälle) | 2,20 (rot, 89 Fälle) | K10, K32 d |
| Vereine mit Notplan unter Klassenerhalt je 14 Vereine | höchstens 1 | 0,50 (grün, 56 Fälle) | 0 (grün, 56 Fälle) | 0,54 (grün, 104 Fälle) | K11 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,00 (grün, 56 Fälle) | 0,99 (grün, 56 Fälle) | 0,99 (grün, 104 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,84 (rot, 56 Fälle) | 0,92 (grün, 56 Fälle) | 1,30 (rot, 104 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | -0,76 (zu wenige Fälle, 11 Fälle) | -5,21 (zu wenige Fälle, 8 Fälle) | -12,8 (zu wenige Fälle, 15 Fälle) | K18; kleiner ist erlaubt |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | 33,3 (zu wenige Fälle, 12 Fälle) | 76,9 (zu wenige Fälle, 13 Fälle) | 37,5 (zu wenige Fälle, 8 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | 3,07 (zu wenige Fälle, 4 Fälle) | 2,47 (zu wenige Fälle, 10 Fälle) | 1,30 (zu wenige Fälle, 3 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0,05 (grün, 56 Fälle) | 0,39 (grün, 56 Fälle) | 0,04 (grün, 104 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | 100 (zu wenige Fälle, 4 Fälle) | 75 (zu wenige Fälle, 4 Fälle) | K25 a |
| Absteiger: belegte Plätze am 1. September | 24 bis 25 | – | 23,5 (zu wenige Fälle, 4 Fälle) | 23,5 (zu wenige Fälle, 4 Fälle) | K25 b |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | 5,50 (rot) | 1 (grün) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | 25 (zu wenige Fälle, 4 Fälle) | 75 (zu wenige Fälle, 4 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | 0,73 (zu wenige Fälle, 4 Fälle) | 0,99 (zu wenige Fälle, 4 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | 0,85 (zu wenige Fälle, 4 Fälle) | 0,80 (zu wenige Fälle, 4 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,74 (grün, 163 Fälle) | 0,70 (grün, 235 Fälle) | 0,77 (grün, 369 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | 12,5 (grün, 56 Fälle) | 17,9 (grün, 56 Fälle) | 14,6 (grün, 96 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | 0,48 (grün, 56 Fälle) | 0,54 (grün, 56 Fälle) | 0,44 (grün, 96 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | 3,57 (grün, 56 Fälle) | 0 (grün, 56 Fälle) | 0 (grün, 96 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 42,5 (Info, 895 Fälle) | 34,2 (Info, 830 Fälle) | 37,4 (Info, 1.438 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 10,6 (grün, 1.022 Fälle) | 12,6 (grün, 963 Fälle) | 16,3 (gelb, 1.640 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 0,10 (grün, 1.022 Fälle) | 1,25 (gelb, 963 Fälle) | 0,79 (grün, 1.640 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | höchstens 20 | 15,0 (grün, 845 Fälle) | 23,8 (gelb, 871 Fälle) | 26,6 (rot, 1.355 Fälle) | K32 e |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 1,86 (grün, 56 Fälle) | 2,24 (grün, 56 Fälle) | 2,76 (grün, 104 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0,25 (grün) | 0 (grün) | 0 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | – (keine Daten) | – (keine Daten) | – | K37 b; braucht 10 gezählte Saisons |
| Abschlüsse ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 32,6 (rot, 491 Fälle) | 39,1 (gelb, 23 Fälle) | – (keine Daten, 0 Fälle) | K39 a; Grenze unsicher (E13) |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | 6,28 (rot, 56 Fälle) | 3,99 (grün, 56 Fälle) | 2,92 (grün, 104 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 2 (rot) | 2,50 (rot) | 4 (rot) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 5 (Info) | 5,89 (Info) | 6,23 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 3,67 (Info, 12 Fälle) | 2,49 (Info, 12 Fälle) | 0,70 (Info, 12 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 16,1 (Info, 56 Fälle) | 17,9 (Info, 56 Fälle) | 45,2 (Info, 104 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | 0,29 (Info, 762 Fälle) | 0,33 (Info, 775 Fälle) | 0,34 (Info, 1.370 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,19 (rot, schlechteste Welt 1,19) | K4 |
| Spieler der Stärke 9–10: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,01 (grün, schlechteste Welt 1,01) | K4 |
| Spieler der Stärke 11–12: letzte ÷ erste Saison | 0.9 bis 1.1 | 0,98 (grün, schlechteste Welt 0,98) | K4 |
| Spieler der Stärke ab 13: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,26 (rot, schlechteste Welt 1,26) | K4 |
| Spieler, Stürmer: letzte ÷ erste Saison | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte ÷ erste Saison | ohne Ziel | 1,09 (Info) | K4, N5 |
| Spieler, Torhüter: letzte ÷ erste Saison | ohne Ziel | 1,13 (Info) | K4, N5 |
| Spieler, Deutsche: letzte ÷ erste Saison | ohne Ziel | 1,01 (Info) | K4, N5 |
| Spieler, Ausländer: letzte ÷ erste Saison | ohne Ziel | 1,12 (Info) | K4, N5 |
| Spieler, bis 23: letzte ÷ erste Saison | ohne Ziel | 1,00 (Info) | K4, N5 |
| Spieler, 24–30: letzte ÷ erste Saison | ohne Ziel | 1,10 (Info) | K4, N5 |
| Spieler, ab 31: letzte ÷ erste Saison | ohne Ziel | 0,96 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 0,75 (grün) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 0,42 (grün, 6.641 Fälle) | K31 b |
| Stichtage ohne Zusage (%) | höchstens 10 | 2,19 (grün, 3.706 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 0,56 (grün, 216 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0,04 (Info, 122 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,37 (Info, 216 Fälle) | K31 d; niemand Bezahlbares da |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 33,3 (Info, 133 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 1.5 | 1,50 (gelb) | A21, E8; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,14 (grün, schlechteste Welt 1,14) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 270 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | 0 (grün, 113 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 765 Fälle) | K32 f |
| Rückkehr zum Verein nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 18 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 534 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 955 Fälle) | K25 e |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 167 Fälle) | K45 |
| Vereine mit mehr Spielern als Plätzen am 31. Juli (Fälle) | 0 Verstöße | 0 (grün, 12 Fälle) | K48; nur nach einem Austausch |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 11.286 Fälle) | A12 |

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 |
|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,20 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,26 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,44 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 4,50 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 2,81 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 4,12 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 1 | -1,61 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 2 | 5,36 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 3 | 1,70 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 1 | 65,20 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 2 | -10,09 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 3 | 15,24 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | – |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | – |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,02 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,95 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,99 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,93 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,97 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,95 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,03 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,05 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,98 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,00 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,95 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,00 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,08 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 0,99 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 0,93 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,04 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | – |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,14 |
| Spieler der Stärke 7–8: letzte ÷ erste Saison (K4) | alle | 1,19 |
| Spieler der Stärke 9–10: letzte ÷ erste Saison (K4) | alle | 1,01 |
| Spieler der Stärke 11–12: letzte ÷ erste Saison (K4) | alle | 0,98 |
| Spieler der Stärke ab 13: letzte ÷ erste Saison (K4) | alle | 1,26 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,0 / 9,1 / 2,1 | 14,2 / 8,8 / 2,1 | 13,5 / 8,5 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 23 | 18 | 14 |
| A15 Neuzugänge je Verein | 10,2 | 11,8 | 12,3 |
| A23 Ausländer je Verein | 9,6 | 5,0 | 3,0 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 0,99 | 0,88 | 0,89 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,7 |
| A31 Deutsche bis U23 je Verein | 5,4 | 6,3 | 5,3 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 14,8 | 0,3 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 42 | 100 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 14 · 11,7 · 11,8 | 21 · 9,3 · 9,2 | 23 · 6,9 · 7,0 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 92 | 114 | 17,2 | 13,0 | 12,9 |
| Liga 1 | Mitte | 92 | 57 | 13,6 | 12,4 | 12,3 |
| Liga 1 | vier ärmste | 95 | 9 | 5,3 | 11,2 | 11,2 |
| Liga 2 | vier reichste | 98 | 79 | 2,3 | 10,6 | 10,6 |
| Liga 2 | Mitte | 93 | 87 | 0,5 | 10,0 | 9,9 |
| Liga 2 | vier ärmste | 93 | 21 | 0,0 | 9,6 | 9,4 |
| Liga 3 | vier reichste | 98 | 74 | 0,1 | 9,2 | 9,3 |
| Liga 3 | Mitte | 97 | 3 | 0,0 | 8,5 | 8,5 |
| Liga 3 | vier ärmste | 95 | 3 | 0,0 | 8,1 | 8,0 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 2 | 3 | 1 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 3 | 0 | 3 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 0 | 1 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 0 | 1 |
| A13 nicht in der Quote: kein Passender (Fälle) | 0 | 0 | 0 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 3 | 13 | 8 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 1 | 0 | 3 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 25,5 · 15 | 37,0 · 9 | 89,3 · 10 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 28 | 51 | 63 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 191 / 65 | 194 / 47 | 343 / 68 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 43 · 1,04 | 46 · 1,09 | 70 · 1,04 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 34 · 1,02 | 34 · 1,08 | 15 · 1,14 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 23 · 1,08 | 20 · 1,07 | 14 · 1,16 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 67 · 0,99 | 60 · 1,02 | 66 · 1,02 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 22 · 1,10 | 25 · 1,11 | 24 · 1,12 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 12 · 1,21 | 16 · 1,29 | 11 · 1,21 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 33 · 45 | 40 · 58 | 34 · 53 |
| ab Stärke 12 | 33 · 42 (611 Fälle) | 41 · 44 (34 Fälle) | – · – (0 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | 0,31 (387) | 0,35 (298) | 0,35 (608) |
| 2 | 0,29 (187) | 0,32 (209) | 0,34 (418) |
| 3 und mehr | 0,25 (188) | 0,30 (268) | 0,31 (344) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 1,04 (1064) | 1,07 (111) | 1,14 (121) |
| 9 bis unter 11 | 1,09 (728) | 1,10 (265) | 1,13 (182) |
| 11 bis unter 13 | 1,06 (362) | 1,07 (236) | 1,06 (147) |
| ab 13 | 1,04 (175) | 1,02 (85) | 1,09 (66) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,84 | 0,94 | 0,89 | 0,86 | 56,3 | 10,8 |
| 8 | 1,00 | 1,08 | 1,31 | 1,06 | 167,5 | 0,5 |
| 9 | 1,04 | 1,18 | 1,24 | 1,10 | 222,3 | 0,0 |
| 10 | 1,07 | 1,12 | 1,24 | 1,11 | 134,3 | 0,5 |
| 11 | 1,03 | 1,10 | 1,25 | 1,07 | 109,5 | 0,0 |
| 12 | 1,00 | 1,12 | 1,32 | 1,06 | 99,5 | 0,3 |
| 13 | 1,01 | 1,08 | 1,19 | 1,05 | 63,3 | 0,8 |
| 14 | 1,01 | 1,13 | 1,18 | 1,05 | 44,0 | 1,0 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030"],"series":[{"name":"Stärke 9","values":[1.10453781512605,1.1659239130434778,1.0751764705882354,1.1115354330708653,1.083503401360545]},{"name":"Stärke 11","values":[1.0655696202531642,1.0710989010989012,1.0690839694656489,1.0742424242424242,1.0623622047244097]},{"name":"Stärke 13","values":[1.01125,1.055,1.0725641025641026,1.0643661971830989,1.0092207792207792]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 12 | 10 | 7 | 0 |
| 09 | 19 | 17 | 12 | 0 |
| 10 | 596 | 118 | 133 | 3 |
| 11 | 658 | 102 | 60 | 1 |
| 12 | 188 | 89 | 86 | 0 |
| 01 | 142 | 128 | 148 | 0 |
| 02 | 123 | 152 | 124 | 0 |
| 03 | 74 | 40 | 33 | 0 |
| 04 | 39 | 31 | 33 | 0 |
| 05 | 110 | 33 | 34 | 1 |
| 06 | 89 | 55 | 59 | 0 |
| 07 | 108 | 132 | 125 | 9 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 0 / 100 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 35 / 65 / 0 |
| knapp | 37 / 63 / 0 | 36 / 64 / 0 | 40 / 60 / 0 |
| hinten | 44 / 56 / 0 | 50 / 50 / 0 | 45 / 55 / 0 |
| klar hinten | 0 / 0 / 100 | 40 / 60 / 0 | 50 / 50 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 43 |
| Bauchgefühl | 14 |
| Rolle | 9 |
| sportliche Aussicht | 8 |
| Ruhe im Verein | 8 |
| Klauseln | 6 |
| Treue | 5 |
| will höher spielen | 5 |
| Fans | 2 |
| Vertragslänge | 1 |
| Liga | 0 |
| Abstieg in tiefere Liga | 0 |
| Aufstieg | 0 |
| Kabine | 0 |

A8, A11 Warum Plätze offen blieben (je Welt und Saison). Jeder Platz zählt je geplanter Saison einmal, mit dem letzten Grund; vergeblich gesucht wurde je Platz 13,7-mal:

| letzter Grund | Plätze |
|---|---|
| Budget | 245,3 |
| Spieler: lowball | 46,5 |
| Spieler: insulted | 20,0 |
| Spieler: blocked | 16,0 |
| kein Passender | 13,0 |
| Spieler: invalid | 2,5 |
| kein Kandidat | 1,3 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| lowball | 179,3 |
| Budget | 97,8 |
| insulted | 86,8 |
| über Einzelvertrag | 68,5 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 66,8 |
| invalid: keine Ausländerlizenz frei | 1,0 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 439,8 |
| Spieler: insulted | 261,3 |
| Spieler: blocked | 217,8 |
| lowball | 179,3 |
| Budget | 97,8 |
| insulted | 86,8 |
| über Einzelvertrag | 68,5 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 66,8 |
| Spieler: invalid | 34,0 |
| invalid: keine Ausländerlizenz frei | 1,0 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 132,0 |
| Karriereende | 106,0 |
| Ausland | 23,5 |
| Regionalliga | 7,3 |
| übrige | 2,8 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 133,3 |
| eigener Nachwuchs | 49,0 |
| Neuling | 46,0 |
| neue Ausländer | 28,3 |
| Notfall-Nachwuchs | 20,0 |
| Rückkehrer | 3,0 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 132,0 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030"],"series":[{"name":"7–8","values":[499,579,617,607,594]},{"name":"9–10","values":[491,481,481,492,495]},{"name":"11–12","values":[249,272,269,255,244]},{"name":"ab 13","values":[94,110,115,124,118]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030"],"series":[{"name":"Stürmer","values":[849,892,881,870,835]},{"name":"Verteidiger","values":[527,563,593,588,573]},{"name":"Torhüter","values":[118,128,128,127,133]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030"],"series":[{"name":"Deutsche","values":[1193,1249,1259,1239,1203]},{"name":"Ausländer","values":[301,334,343,346,338]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030"],"series":[{"name":"bis 23","values":[434,432,427,429,433]},{"name":"24–30","values":[635,684,710,731,701]},{"name":"ab 31","values":[425,467,465,425,407]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030"],"series":[{"name":"ab Stärke 11","values":[22,63,69,65,64]},{"name":"ab Stärke 9","values":[74,139,150,150,135]},{"name":"freie Cheftrainer","values":[20,22,24,26,28]},{"name":"übrige freie Rollen","values":[48,65,114,178,223]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 21 / 21 / 14 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 30 / 20 / 18 / 23 / 9 | 30 / 16 / 21 / 18 / 14 | 21 / 22 / 27 / 23 / 7 |
| endgültiges Ziel | 21 / 21 / 21 / 21 / 14 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel im Mai: Titel je Saison | 2,0 | 1,3 | 3,0 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 57 | 64 | 74 |
| Lage Build | 20 | 7 | 12 |
| Lage Win now | 16 | 20 | 10 |
| Lage Win tomorrow | 5 | 9 | 4 |
| Lage Dynastie | 2 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 177 · 24 | 40 · 5 | 7 · 1 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 14 · 2 | 8 · 0 | 2 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 63 · 58 | 30 · 24 | 10 · 9 |
| Prestige: ganzer Sommer · davon im August | 35 · 28 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 64 | 85 | 18 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,04 | 1,07 | 1,00 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,61 | 0,39 | 0,10 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,60 | 0,30 | 0,33 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 77 | 38 | 12 |
| K34 Absteiger: Budget Mai ÷ September | – | 0,73 | 0,99 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 403 · 0 | -16 · 0 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030"],"series":[{"name":"Liga 1","values":[2.3055468663381853,0.31833001294553187,1.5033995095536477,5.617105334336968,3.853881634852254]},{"name":"Liga 2","values":[3.9446868311369334,3.476101135471995,1.4161301392177863,2.5488165940818295,3.39420846060302]},{"name":"Liga 3","values":[2.6028239640874067,0.15815263503359958,0,1.994408680375429,0.09258052701949743]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 9 von 56 · 68 | 10 von 56 · 132 | 47 von 104 · 52 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,33 · 12 | 0,25 · 8 | 0,17 · 18 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 0 · – | 0 · – | 1 · 0 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 4 | 0,3 · 10,6 · 4 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 6,5 · 2 · 13 | 5,0 · 1 · 10 |
| K19 a Aufhebungen je Verein und Sommer | 0,07 | 0,18 | 0,03 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 1,000 · 0,994 | 0,994 · 0,989 | 0,994 · 0,989 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 1 | – · 0 | – · 0 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030"],"series":[{"name":"Liga 1","values":[1,0.9983928571428573,1.001607142857143,0.9987142857142857,1.0025714285714284]},{"name":"Liga 2","values":[1,0.9951785714285715,0.9929285714285715,0.9954999999999999,0.9906785714285714]},{"name":"Liga 3","values":[1,0.9965384615384617,0.9955,0.9935961538461537,0.9918653846153845]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030"],"series":[{"name":"Liga 1","values":[null,2.5431380335418154,3.357272112834269,5.073545637644455,3.649007189246895]},{"name":"Liga 2","values":[null,11.306390958180996,7.509753158082339,7.730573613265009,2.9298987397352323]},{"name":"Liga 3","values":[null,4.708145597811236,-1.5134025999949345,-0.7247682917160131,-3.4138123437645653]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030"],"series":[{"name":"Liga 1","values":[1.305466237942122,1.3991745283018868,1.5505761843790011,1.526047565118913,1.4016990291262141]},{"name":"Liga 2","values":[1.463182897862233,1.7233502538071064,1.9397590361445782,1.909817351598174,1.9196217494089842]},{"name":"Liga 3","values":[1.5277777777777772,1.5995525727069348,1.6494785631517952,1.5011210762331832,1.4877600979192163]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030"],"series":[{"name":"Liga 1","values":[1.4306421885494918,1.4346092640700892,1.4671718559489877,1.3743163333374881,1.466073002210619]},{"name":"Liga 2","values":[1.4099883648689744,1.3806102034771708,1.388611036908595,1.3326671555614353,1.494514654170278]},{"name":"Liga 3","values":[1.659284771380895,1.684190849409364,1.808186498629214,1.731928644094527,1.629929095265389]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,09 | 0,03 | 36 |
| ohne Ausbau | 1,05 | 0,10 | 156 |

K10, K32 Tabellenplatz minus Budgetrang (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | 0,1 (24 Fälle) | 2,1 (24 Fälle) | 0,9 (29 Fälle) |
| Konzern | 1,0 (14 Fälle) | 0,0 (2 Fälle) | – (0 Fälle) |
| Mäzen | -0,6 (12 Fälle) | -1,0 (8 Fälle) | 2,2 (20 Fälle) |
| Ausbildung | -1,7 (6 Fälle) | -1,8 (10 Fälle) | -1,1 (15 Fälle) |
| Aufsteiger | – (0 Fälle) | -2,0 (12 Fälle) | -1,4 (40 Fälle) |
| Bieter nüchtern | 0,2 | -0,7 | -0,6 |
| Bieter normal | 0,2 | 0,8 | 1,4 |
| Bieter hitzig | -0,6 | 0,2 | 1,2 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 8 · 510 | 0 · – | 25 · 32 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 1 · 1,0 · 1 | 0 | 0 |

