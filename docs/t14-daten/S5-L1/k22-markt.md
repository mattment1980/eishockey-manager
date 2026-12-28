# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund, warum ein Platz offen blieb (je Platz einmal) | Budget 39,6 %; Budget 39,6 % von 3257 | nicht „Budget“ | rot |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 44,3 % von 1376 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,1 / 1,5 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 227 | 69 | 29 |
| Spitze (oberste 15 %) | 494 | 151 | 64 |
| Stamm | 246 | 72 | 29 |
| Ergänzung (untere 30 %) | 61 | 21 | 13 |
| höchstes Gehalt je Verein | 660 | 195 | 83 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 79 / 20 / 1 | 78 / 22 / 0 | 81 / 19 / 1 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 70 / 25 / 5 | 69 / 27 / 5 | 71 / 24 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 25,1 (grün, 56 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 9,84 (grün, 56 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | 80 bis 100 | 100 (zu wenige Fälle, 4 Fälle) | 33,3 (zu wenige Fälle, 3 Fälle) | 50 (zu wenige Fälle, 2 Fälle) | A13, E5; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | mind. 0.3 | 0,23 (rot) | 0,22 (rot) | 0,14 (rot) | A6, E2; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,03 (grün, schlechteste Welt 1,03) | 0,86 (grün, schlechteste Welt 0,86) | 1,01 (grün, schlechteste Welt 1,01) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,04 (grün, schlechteste Welt 1,04) | 0,86 (grün, schlechteste Welt 0,86) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,08 (grün, schlechteste Welt 1,08) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | – (keine Daten) | 0,87 (grün, schlechteste Welt 0,87) | 1,03 (grün, schlechteste Welt 1,03) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,03 (grün, schlechteste Welt 1,03) | 0,86 (grün, schlechteste Welt 0,86) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,03 (grün, schlechteste Welt 1,03) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,88 (grün, schlechteste Welt 0,88) | 1,04 (grün, schlechteste Welt 1,04) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,82 (grün, schlechteste Welt 0,82) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | 0,88 (grün, schlechteste Welt 0,88) | 1,03 (grün, schlechteste Welt 1,03) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,11 (grün, schlechteste Welt 1,11) | 0,92 (grün, schlechteste Welt 0,92) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,12 (grün, schlechteste Welt 1,12) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1 (grün, 1.022 Fälle) | 1 (grün, 935 Fälle) | 1 (grün, 1.716 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,07 (Info, 818 Fälle) | 1,10 (Info, 738 Fälle) | 1,07 (Info, 1.363 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 5,38 (grün, 1.022 Fälle) | 3,96 (grün, 935 Fälle) | 10,1 (grün, 1.716 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | 98,2 (grün, 56 Fälle) | 97,8 (grün, 56 Fälle) | 95,2 (gelb, 104 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 85 bis 100 | 79,2 (rot, 56 Fälle) | 85,2 (grün, 56 Fälle) | 78,4 (rot, 104 Fälle) | K7 |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1.5 | 0,12 (grün, 25 Fälle) | 1,14 (grün, 28 Fälle) | 2,07 (rot, 104 Fälle) | K10, K32 d |
| Vereine mit Notplan unter Klassenerhalt je 14 Vereine | höchstens 1 | 2 (rot, 56 Fälle) | 1,50 (rot, 56 Fälle) | 4,44 (rot, 104 Fälle) | K11 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,00 (grün, 56 Fälle) | 1,00 (grün, 56 Fälle) | 0,99 (grün, 104 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,83 (rot, 56 Fälle) | 0,86 (gelb, 56 Fälle) | 1,02 (grün, 104 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | -3,03 (zu wenige Fälle, 11 Fälle) | -3,91 (zu wenige Fälle, 6 Fälle) | -15,7 (zu wenige Fälle, 17 Fälle) | K18; kleiner ist erlaubt |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | 50 (zu wenige Fälle, 16 Fälle) | 66,7 (zu wenige Fälle, 18 Fälle) | 66,7 (zu wenige Fälle, 9 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | 2,25 (zu wenige Fälle, 8 Fälle) | 2,15 (zu wenige Fälle, 12 Fälle) | 2,99 (zu wenige Fälle, 6 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0,22 (grün, 56 Fälle) | 0,28 (grün, 56 Fälle) | 0,06 (grün, 104 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | 100 (zu wenige Fälle, 4 Fälle) | 100 (zu wenige Fälle, 4 Fälle) | K25 a |
| Absteiger: belegte Plätze am 1. September | 24 bis 25 | – | 24 (zu wenige Fälle, 4 Fälle) | 23 (zu wenige Fälle, 4 Fälle) | K25 b |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | 25 (zu wenige Fälle, 4 Fälle) | 50 (zu wenige Fälle, 4 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | 0,74 (zu wenige Fälle, 4 Fälle) | 1,19 (zu wenige Fälle, 4 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | 0,70 (zu wenige Fälle, 4 Fälle) | 0,83 (zu wenige Fälle, 4 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,82 (grün, 203 Fälle) | 0,82 (grün, 269 Fälle) | 0,76 (grün, 438 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | 10,7 (grün, 56 Fälle) | 12,5 (grün, 56 Fälle) | 8,33 (grün, 96 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | 0,32 (grün, 56 Fälle) | 0,38 (grün, 56 Fälle) | 0,25 (grün, 96 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | 0 (grün, 56 Fälle) | 0 (grün, 56 Fälle) | 0 (grün, 96 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | höchstens 10 | 44,4 (rot, 896 Fälle) | 35,1 (rot, 801 Fälle) | 38,7 (rot, 1.522 Fälle) | K31 c |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | höchstens 20 | 19,7 (grün, 849 Fälle) | 30,7 (rot, 832 Fälle) | 48,2 (rot, 1.448 Fälle) | K32 e |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 1,06 (grün, 56 Fälle) | 2,50 (grün, 56 Fälle) | 3,37 (gelb, 104 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0,25 (grün) | 0 (grün) | 0,25 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | – (keine Daten) | – (keine Daten) | – | K37 b; braucht 10 gezählte Saisons |
| Abschlüsse ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 34,0 (rot, 480 Fälle) | 52 (grün, 25 Fälle) | – (keine Daten, 0 Fälle) | K39 a; Grenze unsicher (E13) |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | 6,26 (rot, 56 Fälle) | 6,18 (gelb, 56 Fälle) | 3,29 (grün, 104 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 1,75 (rot) | 3 (rot) | 3 (rot) | K42 a |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 3,39 (Info, 12 Fälle) | 1,22 (Info, 12 Fälle) | 0,61 (Info, 12 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 19,6 (Info, 56 Fälle) | 30,4 (Info, 56 Fälle) | 54,8 (Info, 104 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | 0,28 (Info, 734 Fälle) | 0,34 (Info, 772 Fälle) | 0,33 (Info, 1.441 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,18 (rot, schlechteste Welt 1,18) | K4 |
| Spieler der Stärke 9–10: letzte ÷ erste Saison | 0.9 bis 1.1 | 0,96 (grün, schlechteste Welt 0,96) | K4 |
| Spieler der Stärke 11–12: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,06 (grün, schlechteste Welt 1,06) | K4 |
| Spieler der Stärke ab 13: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,22 (rot, schlechteste Welt 1,22) | K4 |
| Spieler, Stürmer: letzte ÷ erste Saison | ohne Ziel | 0,99 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte ÷ erste Saison | ohne Ziel | 1,03 (Info) | K4, N5 |
| Spieler, Torhüter: letzte ÷ erste Saison | ohne Ziel | 1,10 (Info) | K4, N5 |
| Spieler, Deutsche: letzte ÷ erste Saison | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Ausländer: letzte ÷ erste Saison | ohne Ziel | 1,12 (Info) | K4, N5 |
| Spieler, bis 23: letzte ÷ erste Saison | ohne Ziel | 0,90 (Info) | K4, N5 |
| Spieler, 24–30: letzte ÷ erste Saison | ohne Ziel | 1,09 (Info) | K4, N5 |
| Spieler, ab 31: letzte ÷ erste Saison | ohne Ziel | 1,00 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 0 (grün) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 0,87 (grün, 6.986 Fälle) | K31 b |
| Stichtage ohne Zusage (%) | höchstens 10 | 2,39 (grün, 3.763 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 0,97 (grün, 216 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0,06 (Info, 209 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,32 (Info, 216 Fälle) | K31 d; niemand Bezahlbares da |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 25 (Info, 100 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 1.5 | 2,23 (rot) | A21, E8; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,27 (grün, schlechteste Welt 1,27) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 270 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | 0 (grün, 197 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 16 (rot, 785 Fälle) | K32 f |
| Rückkehr zum Verein nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 31 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 984 Fälle) | K25 e |
| Planziel mehr als 0,5 über der geplanten Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 156 Fälle) | K45 |
| Vereine mit mehr Spielern als Plätzen am 31. Juli (Fälle) | 0 Verstöße | 1 (rot, 19 Fälle) | K48; nur nach einem Austausch |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 11.286 Fälle) | A12 |

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 |
|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,34 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,17 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,57 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 4,51 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,19 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 5,15 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 1 | 46,83 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 2 | 29,89 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 3 | -4,31 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 1 | 48,42 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 2 | 10,23 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 3 | 2,95 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | – |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | – |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,03 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,86 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,01 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,86 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,08 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,87 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,03 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,03 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,86 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,03 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,88 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 1,04 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,82 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 0,88 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,03 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,11 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 0,92 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,12 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | – |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,27 |
| Spieler der Stärke 7–8: letzte ÷ erste Saison (K4) | alle | 1,18 |
| Spieler der Stärke 9–10: letzte ÷ erste Saison (K4) | alle | 0,96 |
| Spieler der Stärke 11–12: letzte ÷ erste Saison (K4) | alle | 1,06 |
| Spieler der Stärke ab 13: letzte ÷ erste Saison (K4) | alle | 1,22 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 13,9 / 9,1 / 2,0 | 14,2 / 8,8 / 2,1 | 13,6 / 8,4 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 25 | 15 | 14 |
| A15 Neuzugänge je Verein | 9,8 | 11,1 | 12,9 |
| A23 Ausländer je Verein | 9,9 | 4,8 | 3,1 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,12 | 0,94 | 0,84 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,7 |
| A31 Deutsche bis U23 je Verein | 5,1 | 6,4 | 4,6 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 16,5 | 0,5 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 46 | 100 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 14 · 11,6 · 11,6 | 20 · 9,0 · 9,0 | 22 · 7,0 · 7,0 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 92 | 93 | 16,8 | 13,0 | 12,9 |
| Liga 1 | Mitte | 94 | 67 | 13,3 | 11,8 | 12,1 |
| Liga 1 | vier ärmste | 97 | -4 | 6,2 | 10,8 | 11,3 |
| Liga 2 | vier reichste | 93 | 82 | 2,1 | 10,4 | 10,7 |
| Liga 2 | Mitte | 95 | 35 | 0,4 | 9,4 | 9,9 |
| Liga 2 | vier ärmste | 89 | 28 | 0,0 | 9,7 | 9,5 |
| Liga 3 | vier reichste | 96 | -58 | 0,1 | 7,0 | 9,2 |
| Liga 3 | Mitte | 96 | 21 | 0,0 | 7,1 | 8,6 |
| Liga 3 | vier ärmste | 95 | 23 | 0,0 | 7,5 | 8,0 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 4 | 1 | 1 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 0 | 1 | 1 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 1 | 0 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 0 | 3 | 0 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 4 | 6 | 4 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 2 | 0 | 4 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 27,3 · 17 | 41,3 · 8 | 96,0 · 10 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 31 | 45 | 57 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 184 / 72 | 193 / 41 | 360 / 69 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 45 · 1,10 | 46 · 1,11 | 72 · 1,06 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 38 · 1,05 | 36 · 1,07 | 14 · 1,12 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 18 · 1,09 | 18 · 1,15 | 13 · 1,19 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 64 · 1,00 | 56 · 1,03 | 65 · 1,03 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 23 · 1,16 | 28 · 1,14 | 25 · 1,15 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 13 · 1,37 | 15 · 1,31 | 10 · 1,23 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 36 · 49 | 44 · 61 | 35 · 55 |
| ab Stärke 12 | 35 · 46 (599 Fälle) | 55 · 61 (31 Fälle) | – · – (0 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | 0,31 (318) | 0,36 (293) | 0,34 (616) |
| 2 | 0,28 (208) | 0,37 (226) | 0,34 (428) |
| 3 und mehr | 0,24 (208) | 0,29 (253) | 0,32 (397) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 1,06 (1081) | 1,06 (102) | 1,17 (135) |
| 9 bis unter 11 | 1,10 (732) | 1,08 (315) | 1,18 (195) |
| 11 bis unter 13 | 1,11 (389) | 1,08 (266) | 1,09 (97) |
| ab 13 | 1,09 (167) | 1,05 (80) | 1,13 (43) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,81 | 0,97 | 0,87 | 0,86 | 53,8 | 10,8 |
| 8 | 0,99 | 1,16 | 1,41 | 1,06 | 162,0 | 0,3 |
| 9 | 1,06 | 1,17 | 1,31 | 1,12 | 239,5 | 0,3 |
| 10 | 1,08 | 1,16 | 1,25 | 1,13 | 138,3 | 0,3 |
| 11 | 1,04 | 1,16 | 1,34 | 1,11 | 113,8 | 0,0 |
| 12 | 1,01 | 1,15 | 1,38 | 1,10 | 95,5 | 0,3 |
| 13 | 1,02 | 1,16 | 1,41 | 1,10 | 68,0 | 0,3 |
| 14 | 1,01 | 1,17 | 1,38 | 1,08 | 35,5 | 0,0 |


K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 14 | 10 | 6 | 0 |
| 09 | 18 | 13 | 10 | 0 |
| 10 | 568 | 108 | 109 | 3 |
| 11 | 698 | 82 | 52 | 2 |
| 12 | 185 | 96 | 92 | 0 |
| 01 | 162 | 144 | 159 | 0 |
| 02 | 137 | 157 | 134 | 0 |
| 03 | 74 | 44 | 32 | 0 |
| 04 | 64 | 32 | 36 | 0 |
| 05 | 109 | 40 | 38 | 2 |
| 06 | 112 | 59 | 66 | 0 |
| 07 | 104 | 134 | 130 | 6 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 0 / 100 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 39 / 61 / 0 |
| knapp | 35 / 65 / 0 | 35 / 65 / 0 | 40 / 60 / 0 |
| hinten | 53 / 47 / 0 | 50 / 50 / 0 | 56 / 44 / 0 |
| klar hinten | 0 / 0 / 100 | 36 / 64 / 0 | 60 / 40 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 44 |
| Bauchgefühl | 13 |
| Rolle | 8 |
| Ruhe im Verein | 8 |
| sportliche Aussicht | 7 |
| Treue | 5 |
| Klauseln | 5 |
| will höher spielen | 5 |
| Fans | 1 |
| Liga | 1 |
| Vertragslänge | 1 |
| Kabine | 0 |
| Aufstieg | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |

A8, A11 Warum Plätze offen blieben (je Welt und Saison). Jeder Platz zählt je geplanter Saison einmal, mit dem letzten Grund; vergeblich gesucht wurde je Platz 12,9-mal:

| letzter Grund | Plätze |
|---|---|
| Budget | 322,8 |
| lowball | 164,8 |
| insulted | 99,0 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 85,3 |
| Spieler: lowball | 43,5 |
| über Einzelvertrag | 26,0 |
| Spieler: insulted | 23,3 |
| kein Passender | 19,8 |
| Spieler: blocked | 12,8 |
| Spieler: invalid | 10,8 |
| kein Kandidat | 4,3 |
| invalid: keine Ausländerlizenz frei | 2,3 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 375,8 |
| Spieler: insulted | 314,0 |
| Spieler: blocked | 228,3 |
| lowball | 164,8 |
| Spieler: invalid | 135,3 |
| insulted | 99,0 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 85,3 |
| Budget | 61,8 |
| über Einzelvertrag | 26,0 |
| invalid: keine Ausländerlizenz frei | 2,3 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 137,0 |
| Karriereende | 100,8 |
| Ausland | 16,8 |
| Regionalliga | 10,3 |
| übrige | 3,0 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 134,3 |
| Neuling | 46,0 |
| eigener Nachwuchs | 45,3 |
| neue Ausländer | 24,3 |
| Notfall-Nachwuchs | 17,5 |
| Rückkehrer | 1,8 |


| K5 Talente | Zahl |
|---|---|






### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 30 / 16 / 21 / 25 / 7 | 34 / 20 / 18 / 16 / 13 | 43 / 15 / 20 / 12 / 10 |
| endgültiges Ziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel im Mai: Titel je Saison | 2,0 | 1,5 | 3,5 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 59 | 66 | 81 |
| Lage Win now | 20 | 11 | 8 |
| Lage Build | 13 | 11 | 5 |
| Lage Win tomorrow | 7 | 13 | 6 |
| Lage Dynastie | 2 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 174 · 28 | 35 · 5 | 5 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 13 · 0 | 9 · 1 | 3 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 56 · 45 | 33 · 29 | 13 · 10 |
| Prestige: ganzer Sommer · davon im August | 45 · 34 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 121 | 71 | 20 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,06 | 1,08 | 1,00 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,39 | 0,46 | 0,09 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,61 | 0,31 | 0,31 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 69 | 42 | 16 |
| K34 Absteiger: Budget Mai ÷ September | – | 0,74 | 1,19 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 362 · 0 | -83 · 0 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 11 von 56 · 199 | 17 von 56 · 121 | 57 von 104 · 48 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,25 · 12 | 0,33 · 6 | 0,42 · 19 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 1 · 0 | 0 · – | 2 · 2 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 4 | 0,3 · 8,9 · 4 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 7,8 · 2 · 13 | 4,8 · 2 · 8 |
| K19 a Aufhebungen je Verein und Sommer | 0,14 | 0,21 | 0,06 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,999 · 0,995 | 0,997 · 0,993 | 0,990 · 0,986 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 1 | – · 0 | 0,0 · 1 |





K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,08 | 0,05 | 41 |
| ohne Ausbau | 1,07 | -0,07 | 151 |

K10, K32 Tabellenplatz minus Budgetrang (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | 0,1 (25 Fälle) | 1,1 (28 Fälle) | 2,1 (27 Fälle) |
| Konzern | 0,8 (13 Fälle) | 0,3 (3 Fälle) | – (0 Fälle) |
| Mäzen | -0,3 (12 Fälle) | 0,7 (7 Fälle) | 1,0 (21 Fälle) |
| Ausbildung | -0,5 (4 Fälle) | -1,4 (12 Fälle) | -1,0 (22 Fälle) |
| Aufsteiger | -4,0 (2 Fälle) | -3,5 (6 Fälle) | -1,7 (34 Fälle) |
| Bieter nüchtern | 0,1 | -0,3 | -0,3 |
| Bieter normal | -0,1 | 0,3 | 0,5 |
| Bieter hitzig | 0,1 | 0,3 | 1,2 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 8 · 570 | 14 · 130 | 19 · 60 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 1 · 1,0 · 1 | 0 | 1 · 1,0 · 1 |

## k22-aus

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund, warum ein Platz offen blieb (je Platz einmal) | Budget 79,6 %; Budget 79,6 % von 78152 | nicht „Budget“ | rot |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 20,9 % von 1254 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,2 / 0,5 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 189 | 56 | 22 |
| Spitze (oberste 15 %) | 473 | 144 | 52 |
| Stamm | 183 | 52 | 19 |
| Ergänzung (untere 30 %) | 49 | 17 | 10 |
| höchstes Gehalt je Verein | 655 | 211 | 95 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 75 / 25 / 1 | 79 / 21 / 0 | 64 / 35 / 2 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 66 / 31 / 4 | 71 / 25 / 4 | 62 / 34 / 4 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 27,1 (grün, 56 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 13,5 (rot, 56 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | 80 bis 100 | 33,3 (zu wenige Fälle, 6 Fälle) | 50 (zu wenige Fälle, 6 Fälle) | 25 (zu wenige Fälle, 12 Fälle) | A13, E5; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | mind. 0.3 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A6, E2; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1,12 (gelb, 1.020 Fälle) | 1,09 (grün, 987 Fälle) | 1,07 (grün, 1.323 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,12 (Info, 837 Fälle) | 1,10 (Info, 800 Fälle) | 1,08 (Info, 1.062 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 1,18 (grün, 1.020 Fälle) | 1,22 (grün, 987 Fälle) | 3,17 (grün, 1.323 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 85 bis 100 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K7 |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1.5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K10, K32 d |
| Vereine mit Notplan unter Klassenerhalt je 14 Vereine | höchstens 1 | 0 (grün, 56 Fälle) | 0 (grün, 56 Fälle) | 0 (grün, 104 Fälle) | K11 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,03 (gelb, 56 Fälle) | 0,99 (grün, 56 Fälle) | 1,00 (grün, 104 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0 (rot, 56 Fälle) | 0 (rot, 56 Fälle) | 0 (rot, 104 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K18; kleiner ist erlaubt |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0 (grün, 56 Fälle) | 0 (grün, 56 Fälle) | 0 (grün, 104 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K25 a |
| Absteiger: belegte Plätze am 1. September | 24 bis 25 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K25 b |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,69 (grün, 358 Fälle) | 0,64 (grün, 257 Fälle) | 0,61 (grün, 215 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | höchstens 10 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K31 c |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | höchstens 20 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K32 e |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 0,31 (grün, 56 Fälle) | 1,04 (grün, 56 Fälle) | 2,03 (grün, 104 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0 (grün) | 0 (grün) | 0 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | – (keine Daten) | – (keine Daten) | – | K37 b; braucht 10 gezählte Saisons |
| Abschlüsse ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 37,0 (rot, 433 Fälle) | 40 (gelb, 25 Fälle) | – (keine Daten, 0 Fälle) | K39 a; Grenze unsicher (E13) |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 0 (grün) | 0 (grün) | 0 (grün) | K42 a |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | 0,29 (Info, 801 Fälle) | 0,29 (Info, 724 Fälle) | 0,29 (Info, 1.016 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,42 (rot, schlechteste Welt 1,42) | K4 |
| Spieler der Stärke 9–10: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,09 (grün, schlechteste Welt 1,09) | K4 |
| Spieler der Stärke 11–12: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,22 (rot, schlechteste Welt 1,22) | K4 |
| Spieler der Stärke ab 13: letzte ÷ erste Saison | 0.9 bis 1.1 | 1,09 (grün, schlechteste Welt 1,09) | K4 |
| Spieler, Stürmer: letzte ÷ erste Saison | ohne Ziel | 1,16 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte ÷ erste Saison | ohne Ziel | 1,19 (Info) | K4, N5 |
| Spieler, Torhüter: letzte ÷ erste Saison | ohne Ziel | 1,32 (Info) | K4, N5 |
| Spieler, Deutsche: letzte ÷ erste Saison | ohne Ziel | 1,20 (Info) | K4, N5 |
| Spieler, Ausländer: letzte ÷ erste Saison | ohne Ziel | 1,09 (Info) | K4, N5 |
| Spieler, bis 23: letzte ÷ erste Saison | ohne Ziel | 1,77 (Info) | K4, N5 |
| Spieler, 24–30: letzte ÷ erste Saison | ohne Ziel | 1,00 (Info) | K4, N5 |
| Spieler, ab 31: letzte ÷ erste Saison | ohne Ziel | 0,85 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 3,25 (rot) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 4,31 (grün, 5.966 Fälle) | K31 b |
| Stichtage ohne Zusage (%) | höchstens 10 | 32,5 (rot, 4.931 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 2,54 (rot, 216 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 2,54 (Info, 548 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,76 (Info, 216 Fälle) | K31 d; niemand Bezahlbares da |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 0 (Info, 0 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 1.5 | 1,20 (grün) | A21, E8; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,65 (rot, schlechteste Welt 1,65) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 270 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K32 f |
| Rückkehr zum Verein nach einer Aufhebung (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 983 Fälle) | K25 e |
| Planziel mehr als 0,5 über der geplanten Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K45 |
| Vereine mit mehr Spielern als Plätzen am 31. Juli (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K48; nur nach einem Austausch |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 11.286 Fälle) | A12 |

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 |
|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,24 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,69 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 3,07 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 3,18 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,90 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 7,71 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 1 | 16,09 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 2 | 38,90 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 3 | -16,93 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 1 | -20,62 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 2 | 56,91 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 3 | -57,66 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | – |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | – |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | – |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,65 |
| Spieler der Stärke 7–8: letzte ÷ erste Saison (K4) | alle | 1,42 |
| Spieler der Stärke 9–10: letzte ÷ erste Saison (K4) | alle | 1,09 |
| Spieler der Stärke 11–12: letzte ÷ erste Saison (K4) | alle | 1,22 |
| Spieler der Stärke ab 13: letzte ÷ erste Saison (K4) | alle | 1,09 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,8 / 9,8 / 2,5 | 14,6 / 9,8 / 2,4 | 14,5 / 9,4 / 2,3 |
| A14 auslaufende Verträge, die bleiben (%) | 19 | 23 | 16 |
| A15 Neuzugänge je Verein | 13,5 | 13,5 | 13,9 |
| A23 Ausländer je Verein | 10,2 | 5,4 | 3,3 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,28 | 1,28 | 1,21 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,1 | 3,5 |
| A31 Deutsche bis U23 je Verein | 5,6 | 6,4 | 8,7 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 13,5 | 3,0 | 0,8 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 38 | 88 | 100 |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 15 · 11,6 · 11,5 | 25 · 9,1 · 9,0 | 27 · 6,7 · 6,6 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | – | 476 | 17,8 | – | 13,0 |
| Liga 1 | Mitte | – | 347 | 14,0 | – | 12,6 |
| Liga 1 | vier ärmste | – | 54 | 7,2 | – | 11,5 |
| Liga 2 | vier reichste | – | 201 | 2,6 | – | 10,8 |
| Liga 2 | Mitte | – | 175 | 1,8 | – | 10,3 |
| Liga 2 | vier ärmste | – | 29 | 0,9 | – | 9,7 |
| Liga 3 | vier reichste | – | 304 | 0,9 | – | 9,4 |
| Liga 3 | Mitte | – | 183 | 0,2 | – | 8,9 |
| Liga 3 | vier ärmste | – | 36 | 0,0 | – | 7,4 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 2 | 3 | 3 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 4 | 3 | 9 |
| A13 nicht in der Quote: kein Passender (Fälle) | 0 | 0 | 0 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 7 | 10 | 13 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 0 | 0 | 0 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 28,0 · 20 | 42,8 · 18 | 80,5 · 17 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 1 | 12 | 22 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 200 / 55 | 181 / 66 | 254 / 77 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 32 · 1,12 | 30 · 1,07 | 51 · 1,03 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 41 · 1,09 | 46 · 1,08 | 28 · 1,10 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 27 · 1,15 | 23 · 1,14 | 21 · 1,10 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 59 · 1,12 | 63 · 1,10 | 64 · 1,06 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 16 · 1,11 | 15 · 1,08 | 15 · 1,08 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 25 · 1,12 | 23 · 1,10 | 21 · 1,11 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 41 · 40 | 37 · 37 | 36 · 35 |
| ab Stärke 12 | 37 · 37 (521 Fälle) | 30 · 30 (33 Fälle) | – · – (0 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | 0,32 (436) | 0,31 (398) | 0,30 (613) |
| 2 | 0,30 (154) | 0,28 (137) | 0,30 (175) |
| 3 und mehr | 0,23 (211) | 0,24 (189) | 0,24 (228) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 1,02 (480) | 1,04 (310) | 1,05 (201) |
| 9 bis unter 11 | 1,10 (376) | 1,11 (527) | 1,15 (359) |
| 11 bis unter 13 | 1,13 (183) | 1,11 (318) | 1,16 (264) |
| ab 13 | 1,15 (77) | 1,14 (61) | 1,14 (91) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,94 | 0,93 | 0,95 | 0,94 | 48,3 | 0,0 |
| 8 | 1,02 | 1,01 | 1,05 | 1,02 | 134,5 | 0,0 |
| 9 | 1,10 | 1,12 | 1,10 | 1,10 | 198,0 | 0,0 |
| 10 | 1,13 | 1,10 | 1,14 | 1,13 | 141,8 | 0,0 |
| 11 | 1,12 | 1,11 | 1,13 | 1,12 | 113,5 | 0,0 |
| 12 | 1,14 | 1,12 | 1,14 | 1,14 | 95,8 | 0,0 |
| 13 | 1,13 | 1,12 | 1,16 | 1,13 | 59,3 | 0,0 |
| 14 | 1,14 | 1,14 | 1,14 | 1,14 | 30,8 | 0,0 |


K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 11 | 11 | 0 | – |
| 09 | 11 | 8 | 0 | – |
| 10 | 208 | 121 | 0 | – |
| 11 | 530 | 195 | 0 | – |
| 12 | 224 | 62 | 0 | – |
| 01 | 159 | 87 | 0 | – |
| 02 | 207 | 99 | 0 | – |
| 03 | 208 | 74 | 0 | – |
| 04 | 58 | 35 | 0 | – |
| 05 | 77 | 43 | 0 | – |
| 06 | 62 | 47 | 0 | – |
| 07 | 51 | 51 | 0 | – |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | – | – | – |
| vorne | – | – | – |
| knapp | – | – | – |
| hinten | – | – | – |
| klar hinten | – | – | – |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 21 |
| Bauchgefühl | 19 |
| Rolle | 16 |
| Ruhe im Verein | 14 |
| sportliche Aussicht | 11 |
| Klauseln | 6 |
| will höher spielen | 4 |
| Treue | 4 |
| Fans | 3 |
| Liga | 1 |
| Vertragslänge | 1 |
| Aufstieg | 0 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |

A8, A11 Warum Plätze offen blieben (je Welt und Saison). Jeder Platz zählt je geplanter Saison einmal, mit dem letzten Grund; vergeblich gesucht wurde je Platz 0,0-mal:

| letzter Grund | Plätze |
|---|---|
| Budget | 15545,0 |
| insulted | 1377,5 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 1311,8 |
| lowball | 1164,3 |
| invalid: Kader voll | 99,0 |
| über Einzelvertrag | 36,3 |
| invalid: keine Ausländerlizenz frei | 4,3 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Budget | 15545,0 |
| insulted | 1377,5 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 1311,8 |
| lowball | 1164,3 |
| invalid: Kader voll | 99,0 |
| über Einzelvertrag | 36,3 |
| invalid: keine Ausländerlizenz frei | 4,3 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Karriereende | 114,8 |
| Talent hört auf | 81,8 |
| übrige | 78,0 |
| Regionalliga | 8,0 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 145,3 |
| Neuling | 46,0 |
| neue Ausländer | 45,3 |
| Notfall-Nachwuchs | 41,3 |
| eigener Nachwuchs | 40,3 |


| K5 Talente | Zahl |
|---|---|






### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | – / – / – / – / – | – / – / – / – / – | – / – / – / – / – |
| Planziel | – / – / – / – / – | – / – / – / – / – | – / – / – / – / – |
| endgültiges Ziel | 21 / 21 / 21 / 21 / 14 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel im Mai: Titel je Saison | 0,0 | 0,0 | 0,0 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Kader: ganzer Sommer · davon im August | 0 · 0 | 0 · 0 | 0 · 0 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 0 · 0 | 0 · 0 | 0 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 0 · 0 | 0 · 0 | 0 · 0 |
| Prestige: ganzer Sommer · davon im August | 0 · 0 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 0 | 0 | 0 |
| K41 e Spielerbudget 1. September ÷ Mai | – | – | – |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,00 | 0,00 | 0,00 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,65 | 0,36 | 0,23 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 0 | 0 | 0 |
| K34 Absteiger: Budget Mai ÷ September | – | – | – |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | – | – |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 0 von 0 · – | 0 von 0 · – | 0 von 0 · – |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | – · 0 | – · 0 | – · 0 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 0 · – | 0 · – | 0 · – |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 4 | 0,0 · – · 4 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 6,5 · 1 · 12 | 6,5 · 2 · 10 |
| K19 a Aufhebungen je Verein und Sommer | 0,00 | 0,00 | 0,00 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 1,030 · 1,035 | 0,992 · 1,009 | 1,001 · 1,018 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | – · 0 | – · 0 | – · 0 |





K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | – | – | 0 |
| ohne Ausbau | – | – | 0 |

K10, K32 Tabellenplatz minus Budgetrang (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | – (0 Fälle) | – (0 Fälle) | – (0 Fälle) |
| Konzern | – (0 Fälle) | – (0 Fälle) | – (0 Fälle) |
| Mäzen | – (0 Fälle) | – (0 Fälle) | – (0 Fälle) |
| Ausbildung | – (0 Fälle) | – (0 Fälle) | – (0 Fälle) |
| Aufsteiger | – (0 Fälle) | – (0 Fälle) | – (0 Fälle) |
| Bieter nüchtern | – | – | – |
| Bieter normal | – | – | – |
| Bieter hitzig | – | – | – |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 100 · 1.928 | 100 · 402 | 100 · 184 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 0 | 0 | 0 |

