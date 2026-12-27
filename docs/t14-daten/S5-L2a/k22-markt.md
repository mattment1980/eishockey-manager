# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund, warum ein Platz offen blieb (je Platz einmal) | Budget 78,7 %; Budget 78,7 % von 3501 | nicht „Budget“ | rot |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 39,9 % von 2747 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,1 / 0,4 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 225 | 66 | 27 |
| Spitze (oberste 15 %) | 483 | 144 | 55 |
| Stamm | 249 | 70 | 27 |
| Ergänzung (untere 30 %) | 58 | 19 | 13 |
| höchstes Gehalt je Verein | 605 | 185 | 72 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 80 / 19 / 0 | 75 / 25 / 0 | 78 / 21 / 1 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 72 / 23 / 5 | 70 / 25 / 5 | 69 / 26 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 25,2 (grün, 126 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 11,7 (rot, 126 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | 80 bis 100 | 50 (zu wenige Fälle, 4 Fälle) | 42,9 (zu wenige Fälle, 7 Fälle) | 75 (zu wenige Fälle, 4 Fälle) | A13, E5; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | mind. 0.3 | 0,23 (rot) | 0,20 (rot) | 0,15 (rot) | A6, E2; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,02 (grün, schlechteste Welt 1,02) | 0,96 (grün, schlechteste Welt 0,96) | 1,09 (grün, schlechteste Welt 1,09) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,05 (grün, schlechteste Welt 1,05) | 0,99 (grün, schlechteste Welt 0,99) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,20 (grün, schlechteste Welt 1,20) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,10 (grün, schlechteste Welt 1,10) | 1,04 (grün, schlechteste Welt 1,04) | 1,18 (grün, schlechteste Welt 1,18) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,00 (grün, schlechteste Welt 1,00) | 0,94 (grün, schlechteste Welt 0,94) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,17 (grün, schlechteste Welt 1,17) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,99 (grün, schlechteste Welt 0,99) | 1,12 (grün, schlechteste Welt 1,12) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | 1,08 (grün, schlechteste Welt 1,08) | 1,22 (grün, schlechteste Welt 1,22) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,05 (grün, schlechteste Welt 1,05) | 1,00 (grün, schlechteste Welt 1,00) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,26 (gelb, schlechteste Welt 1,26) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1 (grün, 2.404 Fälle) | 1 (grün, 2.216 Fälle) | 1 (grün, 3.666 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,05 (Info, 2.198 Fälle) | 1,04 (Info, 2.006 Fälle) | 1,02 (Info, 3.307 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 6,95 (grün, 2.404 Fälle) | 6,81 (grün, 2.216 Fälle) | 13,2 (grün, 3.666 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | 98,5 (grün, 126 Fälle) | 97,9 (grün, 126 Fälle) | 95,7 (gelb, 234 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 85 bis 100 | 79,6 (rot, 126 Fälle) | 84,1 (gelb, 126 Fälle) | 77,5 (rot, 234 Fälle) | K7 |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1.5 | 1,21 (grün, 122 Fälle) | 2,70 (rot, 107 Fälle) | 1,92 (rot, 234 Fälle) | K10, K32 d |
| Vereine mit Notplan unter Klassenerhalt je 14 Vereine | höchstens 1 | 0,78 (grün, 126 Fälle) | 0,33 (grün, 126 Fälle) | 0,42 (grün, 234 Fälle) | K11 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,00 (grün, 126 Fälle) | 1,00 (grün, 126 Fälle) | 0,99 (grün, 234 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,85 (gelb, 126 Fälle) | 0,84 (rot, 126 Fälle) | 0,81 (rot, 234 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | -2,05 (grün, 22 Fälle) | -13,8 (grün, 21 Fälle) | -11,5 (grün, 38 Fälle) | K18; kleiner ist erlaubt |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | 70 (grün, 20 Fälle) | 89,7 (grün, 29 Fälle) | 80 (zu wenige Fälle, 15 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | 2,51 (zu wenige Fälle, 14 Fälle) | 2,21 (grün, 26 Fälle) | 1,58 (zu wenige Fälle, 12 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0,25 (grün, 126 Fälle) | 0,28 (grün, 126 Fälle) | 0,10 (grün, 234 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | 88,9 (zu wenige Fälle, 9 Fälle) | 66,7 (zu wenige Fälle, 9 Fälle) | K25 a |
| Absteiger: belegte Plätze am 1. September | 24 bis 25 | – | 23,7 (zu wenige Fälle, 9 Fälle) | 23,1 (zu wenige Fälle, 9 Fälle) | K25 b |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | 1,67 (rot) | 4,56 (rot) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | 55,6 (zu wenige Fälle, 9 Fälle) | 55,6 (zu wenige Fälle, 9 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | 0,66 (zu wenige Fälle, 9 Fälle) | 0,78 (zu wenige Fälle, 9 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | 0,80 (zu wenige Fälle, 9 Fälle) | 0,82 (zu wenige Fälle, 9 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,83 (grün, 470 Fälle) | 0,76 (grün, 603 Fälle) | 0,79 (grün, 871 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | 12,7 (grün, 126 Fälle) | 11,1 (grün, 126 Fälle) | 9,26 (grün, 216 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | 0,50 (grün, 126 Fälle) | 0,36 (grün, 126 Fälle) | 0,29 (grün, 216 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | 3,17 (grün, 126 Fälle) | 0,79 (grün, 126 Fälle) | 0,46 (grün, 216 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 42,6 (Info, 2.093 Fälle) | 36,3 (Info, 1.880 Fälle) | 36,4 (Info, 3.229 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 10,2 (grün, 2.404 Fälle) | 10,7 (grün, 2.216 Fälle) | 11,6 (grün, 3.666 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 0,92 (grün, 2.404 Fälle) | 0,81 (grün, 2.216 Fälle) | 0,27 (grün, 3.666 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | höchstens 1 | 0 (grün, 2.205 Fälle) | 0,19 (grün, 2.137 Fälle) | 0,15 (grün, 3.386 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 18,9 (Info, 2.205 Fälle) | 29,1 (Info, 2.137 Fälle) | 32,1 (Info, 3.386 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 2,50 (grün, 126 Fälle) | 3,01 (gelb, 126 Fälle) | 5,09 (rot, 234 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0 (grün) | 0 (grün) | 0 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | – (keine Daten) | – (keine Daten) | – | K37 b; braucht 10 gezählte Saisons |
| Abschlüsse ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 33,7 (rot, 1.249 Fälle) | 34,1 (rot, 41 Fälle) | – (keine Daten, 0 Fälle) | K39 a; Grenze unsicher (E13) |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | 4,94 (grün, 126 Fälle) | 4,05 (grün, 126 Fälle) | 1,60 (grün, 234 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 1,33 (rot) | 2,89 (rot) | 3,33 (rot) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 2,97 (Info) | 2,08 (Info) | 4,21 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 4,61 (Info, 32 Fälle) | 2,14 (Info, 32 Fälle) | 0,32 (Info, 32 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 16,7 (Info, 126 Fälle) | 27,8 (Info, 126 Fälle) | 49,6 (Info, 234 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | 0,29 (Info, 1.811 Fälle) | 0,33 (Info, 1.815 Fälle) | 0,33 (Info, 3.230 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,96 (grün, schlechteste Welt 0,96) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,25 (rot, schlechteste Welt 1,25) | K4 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,81 (rot, schlechteste Welt 0,81) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,16 (rot, schlechteste Welt 1,16) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,99 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,15 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,01 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,95 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,16 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,96 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 0,91 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 0,56 (grün) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 0,33 (grün, 15.951 Fälle) | K31 b |
| Stichtage ohne Zusage (%) | höchstens 10 | 2,40 (grün, 8.490 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 0,72 (grün, 486 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0,06 (Info, 349 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,52 (Info, 486 Fälle) | K31 d; niemand Bezahlbares da |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 31,1 (Info, 280 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 1.5 | 1,49 (grün) | A21, E8; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,45 (grün, schlechteste Welt 1,45) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 540 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | 0 (grün, 322 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 1.868 Fälle) | K32 f |
| Rückkehr zum Verein nach einer Aufhebung (Fälle) | 0 Verstöße | 6 (rot, 54 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 1.240 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 2.318 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 1.616 Fälle) | K25 f, L29; geprüft: 1616, davon nach der Hauptrunde 255 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 358 Fälle) | K45 |
| Vereine mit mehr Spielern als Plätzen am 31. Juli (Fälle) | 0 Verstöße | 1 (rot, 32 Fälle) | K48; nur nach einem Austausch |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 25.380 Fälle) | A12 |

### Sparstufen gegen den Stand ohne K-22

| Kennzahl | Liga | Unterschied (Pkt) | Ziel | Urteil | Zeile |
|---|---|---|---|---|---|
| Vereinsmonate in Sparstufe 1 oder höher: mehr als ohne K-22 | Liga 1 | 21,2 | höchstens 5 | rot | K33 c, E13; 22 % gegen 1 % |
| Vereinsmonate in Sparstufe 1 oder höher: mehr als ohne K-22 | Liga 2 | 30,7 | höchstens 5 | rot | K33 c, E13; 40 % gegen 9 % |
| Vereinsmonate in Sparstufe 1 oder höher: mehr als ohne K-22 | Liga 3 | 24,8 | höchstens 5 | rot | K33 c, E13; 49 % gegen 24 % |
| Vereinsmonate in Sparstufe 2 oder höher: mehr als ohne K-22 | Liga 1 | 2,5 | höchstens 0 | rot | K13; 3 % gegen 0 % |
| Vereinsmonate in Sparstufe 2 oder höher: mehr als ohne K-22 | Liga 2 | 11,4 | höchstens 0 | rot | K13; 12 % gegen 0 % |
| Vereinsmonate in Sparstufe 2 oder höher: mehr als ohne K-22 | Liga 3 | 5,4 | höchstens 0 | rot | K13; 10 % gegen 5 % |

`k22-aus` setzt alle Stellwerte auf den Stand vor K-22. Ohne Schalter bleiben auch dort neu: Klauseln wirken, sobald Auf- oder Abstieg feststeht, auch auf Vorverträge (L28, L58); vorher erst am 1. August; Abstiegsgefahr gilt auch nach der Hauptrunde bis zur Entscheidung (L29, B-44); Sponsoren der Auf- und Absteiger nach der neuen Liga (L42); Hochrechnung des Kontos (bestimmt die Sparstufe): Prämie der Mannschaft und Sommerlager eingerechnet (L60), Playoff-Heimspiele nach der Chance je Runde (L65); Neue Frist eines Spielers, wenn die alte ohne offenes Angebot verstrichen ist; abgebrochene Gespräche gelten für Ausgelaufene über den Sommer weiter (L26); Startpreise stehen schon vor der ersten Planung der Startwelt.

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 |
|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,46 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,18 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,66 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 4,16 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 2,93 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 5,41 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 1 | 18,01 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 2 | 2,40 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 3 | -10,81 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 1 | -28,97 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 2 | -11,67 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 3 | -19,36 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | -6,20 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | -5,85 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | -0,88 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,02 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,96 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,09 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,05 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,99 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,20 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,10 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 1,04 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,18 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,00 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,94 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,17 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,99 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 1,12 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,08 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,22 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,05 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,00 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,26 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | – |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,45 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,96 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,25 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,81 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,16 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,1 / 9,1 / 2,1 | 14,0 / 9,0 / 2,1 | 13,6 / 8,5 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 23 | 16 | 10 |
| A15 Neuzugänge je Verein | 11,7 | 13,2 | 14,6 |
| A23 Ausländer je Verein | 9,7 | 5,0 | 2,7 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,16 | 0,93 | 0,86 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,2 |
| A31 Deutsche bis U23 je Verein | 5,2 | 7,2 | 6,5 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 15,6 | 1,2 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 44 | 100 | – |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,7 · 11,7 | 21 · 9,1 · 8,9 | 23 · 6,9 · 7,0 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 93 | 173 | 16,7 | 13,1 | 12,8 |
| Liga 1 | Mitte | 97 | 100 | 13,2 | 12,3 | 12,3 |
| Liga 1 | vier ärmste | 93 | 9 | 6,7 | 11,4 | 11,4 |
| Liga 2 | vier reichste | 95 | 133 | 1,3 | 10,5 | 10,4 |
| Liga 2 | Mitte | 97 | 43 | 0,5 | 10,0 | 10,0 |
| Liga 2 | vier ärmste | 96 | 16 | 0,1 | 9,5 | 9,5 |
| Liga 3 | vier reichste | 97 | 65 | 0,0 | 9,2 | 9,2 |
| Liga 3 | Mitte | 98 | 51 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 96 | 24 | 0,0 | 7,8 | 7,8 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 2 | 3 | 3 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 2 | 2 | 0 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 1 | 1 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 1 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 1 | 1 | 0 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 15 | 18 | 24 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 3 | 5 | 3 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 27,4 · 19 | 43,6 · 9 | 86,4 · 10 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 22 | 40 | 49 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 201 / 66 | 202 / 45 | 359 / 48 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 35 · 1,07 | 51 · 1,04 | 69 · 0,99 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 43 · 1,05 | 35 · 1,03 | 15 · 1,08 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 22 · 1,01 | 14 · 1,10 | 16 · 1,13 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 66 · 1,00 | 63 · 0,99 | 70 · 0,99 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 23 · 1,10 | 23 · 1,10 | 21 · 1,07 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 11 · 1,26 | 13 · 1,22 | 10 · 1,16 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 34 · 49 | 37 · 54 | 30 · 47 |
| ab Stärke 12 | 33 · 47 (1366 Fälle) | 34 · 45 (44 Fälle) | – · – (0 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | 0,32 (811) | 0,36 (788) | 0,35 (1650) |
| 2 | 0,29 (545) | 0,34 (521) | 0,34 (922) |
| 3 und mehr | 0,25 (455) | 0,28 (506) | 0,29 (658) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,99 (2207) | 1,04 (340) | 1,09 (377) |
| 9 bis unter 11 | 1,05 (1591) | 1,06 (802) | 1,10 (447) |
| 11 bis unter 13 | 1,08 (660) | 1,05 (648) | 1,05 (344) |
| ab 13 | 1,04 (357) | 1,06 (255) | 1,04 (102) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,82 | 0,88 | 0,92 | 0,85 | 48,4 | 9,3 |
| 8 | 0,96 | 1,04 | 1,27 | 1,00 | 164,8 | 1,2 |
| 9 | 1,01 | 1,13 | 1,21 | 1,06 | 240,9 | 0,4 |
| 10 | 1,02 | 1,12 | 1,24 | 1,07 | 145,0 | 2,8 |
| 11 | 1,01 | 1,08 | 1,24 | 1,06 | 108,6 | 0,3 |
| 12 | 1,02 | 1,13 | 1,23 | 1,06 | 90,9 | 0,1 |
| 13 | 1,02 | 1,10 | 1,18 | 1,06 | 68,2 | 0,2 |
| 14 | 1,00 | 1,08 | 1,16 | 1,04 | 42,9 | 1,1 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Stärke 9","values":[1.0487591240875906,1.131230769230769,1.062758620689656,1.0828148148148145,1.0693115942028981,1.0598932384341644,1.0449642857142862,1.0371480144404337,1.0312627986348126,1.02945652173913]},{"name":"Stärke 11","values":[1.0598611111111114,1.047407407407407,1.0386153846153845,1.0541044776119401,1.0314529914529909,1.0818461538461537,1.0724561403508768,1.0767857142857142,1.0788034188034183,1.0264601769911503]},{"name":"Stärke 13","values":[1.0133333333333332,1.063684210526316,1.0711940298507463,1.0199999999999996,1.0629545454545453,1.138765432098765,1.0464102564102558,1.0471794871794866,1.0430379746835436,1.0257333333333334]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 17 | 13 | 8 | 6 |
| 09 | 20 | 12 | 10 | 1 |
| 10 | 593 | 120 | 131 | 3 |
| 11 | 602 | 103 | 66 | 1 |
| 12 | 172 | 94 | 92 | 1 |
| 01 | 127 | 122 | 137 | 0 |
| 02 | 107 | 133 | 112 | 0 |
| 03 | 78 | 40 | 32 | 0 |
| 04 | 51 | 28 | 29 | 0 |
| 05 | 129 | 38 | 39 | 0 |
| 06 | 118 | 62 | 70 | 0 |
| 07 | 106 | 156 | 147 | 7 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 0 / 100 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 30 / 70 / 0 |
| knapp | 30 / 70 / 0 | 37 / 63 / 0 | 40 / 60 / 0 |
| hinten | 43 / 57 / 0 | 43 / 57 / 0 | 40 / 60 / 0 |
| klar hinten | 0 / 0 / 100 | 31 / 69 / 0 | 69 / 31 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 40 |
| Bauchgefühl | 16 |
| Rolle | 10 |
| Ruhe im Verein | 10 |
| sportliche Aussicht | 7 |
| Klauseln | 5 |
| will höher spielen | 4 |
| Treue | 4 |
| Fans | 2 |
| Vertragslänge | 1 |
| Kabine | 1 |
| Liga | 0 |
| Aufstieg | 0 |
| bester Freund | 0 |
| Vereinsmensch | 0 |

A8, A11 Warum Plätze offen blieben (je Welt und Saison). Jeder Platz zählt je geplanter Saison einmal, mit dem letzten Grund; vergeblich gesucht wurde je Platz 14,8-mal:

| letzter Grund | Plätze |
|---|---|
| Budget | 306,0 |
| Spieler: lowball | 45,2 |
| Spieler: insulted | 15,8 |
| kein Passender | 11,1 |
| Spieler: blocked | 10,0 |
| kein Kandidat | 0,8 |
| Spieler: invalid | 0,1 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| lowball | 235,2 |
| Budget | 126,8 |
| insulted | 103,2 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 103,2 |
| über Einzelvertrag | 57,9 |
| invalid: keine Ausländerlizenz frei | 1,4 |
| invalid: Kader voll | 1,3 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 386,8 |
| lowball | 235,2 |
| Spieler: insulted | 180,2 |
| Spieler: blocked | 157,7 |
| Budget | 126,8 |
| insulted | 103,2 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 103,2 |
| über Einzelvertrag | 57,9 |
| invalid: keine Ausländerlizenz frei | 1,4 |
| invalid: Kader voll | 1,3 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 137,1 |
| Karriereende | 110,4 |
| Ausland | 20,9 |
| Regionalliga | 7,9 |
| übrige | 3,0 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 138,0 |
| eigener Nachwuchs | 46,7 |
| Neuling | 46,0 |
| Notfall-Nachwuchs | 28,3 |
| neue Ausländer | 26,9 |
| Rückkehrer | 2,8 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 137,1 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"7–8","values":[502,565,607,610,627,637,608,616,589,581]},{"name":"9–10","values":[487,492,474,473,476,498,507,539,567,591]},{"name":"11–12","values":[245,262,270,257,250,245,240,232,226,219]},{"name":"ab 13","values":[95,107,109,108,115,127,131,118,124,126]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Stürmer","values":[849,887,895,859,866,874,870,880,863,878]},{"name":"Verteidiger","values":[527,562,570,562,557,582,572,578,576,563]},{"name":"Torhüter","values":[118,128,129,133,140,138,139,139,144,148]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Deutsche","values":[1193,1244,1255,1221,1238,1259,1243,1273,1260,1268]},{"name":"Ausländer","values":[301,333,339,333,325,335,338,324,323,321]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"bis 23","values":[434,440,426,441,467,495,492,523,483,493]},{"name":"24–30","values":[635,690,707,709,684,680,674,657,669,677]},{"name":"ab 31","values":[425,447,461,404,412,419,415,417,431,419]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"ab Stärke 11","values":[22,55,56,43,48,57,66,60,74,82]},{"name":"ab Stärke 9","values":[74,117,122,115,123,164,173,157,185,201]},{"name":"freie Cheftrainer","values":[20,22,24,26,28,30,32,34,36,38]},{"name":"übrige freie Rollen","values":[48,64,147,194,225,279,339,368,426,465]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 21 / 21 / 14 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 26 / 22 / 21 / 24 / 6 | 30 / 19 / 19 / 23 / 9 | 21 / 24 / 24 / 19 / 12 |
| endgültiges Ziel | 21 / 21 / 21 / 21 / 14 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel im Mai: Titel je Saison | 1,7 | 1,0 | 3,1 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 45 | 65 | 69 |
| Lage Build | 22 | 20 | 13 |
| Lage Win now | 27 | 11 | 12 |
| Lage Win tomorrow | 6 | 4 | 7 |
| Kader: ganzer Sommer · davon im August | 167 · 14 | 30 · 9 | 5 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 25 · 4 | 8 · 1 | 2 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 57 · 45 | 22 · 17 | 8 · 7 |
| Prestige: ganzer Sommer · davon im August | 52 · 30 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 97 | 40 | 17 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,04 | 1,09 | 1,04 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,63 | 0,64 | 0,15 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,60 | 0,32 | 0,33 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 82 | 30 | 11 |
| K34 Absteiger: Budget Mai ÷ September | – | 0,66 | 0,78 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 592 · 0 | 150 · 0 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[1.9362873708264874,0,3.6465890532449743,4.846304385340872,6.137841871994666,8.927068828426115,2.4461983875513194,5.464363296551443,2.738626817497351,2.3954135233506118]},{"name":"Liga 2","values":[0.8920198800459257,1.8586685817145188,0,4.756342863888897,4.208445922188957,5.723543214855722,1.4444396941346724,1.695755712316262,0.6914994923268754,0]},{"name":"Liga 3","values":[3.242207833136746,1.1940774613845366,0.802942310193231,0,0,0,0.36344311469607526,0,0,1.3338974044798135]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 21 von 126 · 197 | 35 von 126 · 150 | 116 von 234 · 43 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,30 · 23 | 0,30 · 20 | 0,21 · 39 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 0 · – | 2 · 0 | 1 · 0 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 9 | 0,4 · 10,4 · 9 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 4,4 · 1 · 14 | 5,3 · 1 · 12 |
| K19 a Aufhebungen je Verein und Sommer | 0,11 | 0,21 | 0,05 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,997 · 0,993 | 0,996 · 0,991 | 0,992 · 0,987 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | – · 0 | – · 0 | – · 0 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[1,0.9983928571428571,0.9980714285714285,0.9948571428571428,0.9948571428571429,0.9990357142857142,0.9977499999999999,1.0012857142857143,0.9955,0.9964642857142856]},{"name":"Liga 2","values":[1,0.9967857142857142,0.9958214285714284,0.9983928571428573,0.9955,0.9971071428571427,0.9900357142857145,0.9926071428571428,1.0019285714285717,0.9983928571428571]},{"name":"Liga 3","values":[1,0.995673076923077,0.9935961538461539,0.9906538461538461,0.9946346153846156,0.99325,0.9941153846153846,0.989269230769231,0.9878846153846154,0.9908269230769231]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[null,2.0671978411262697,3.0813404118507464,6.23777876234849,5.045645523004017,8.651952837231555,1.9515538924330404,0.34331899107360236,4.2618523060375075,2.583047143079615]},{"name":"Liga 2","values":[null,26.19916554342126,11.502810097707336,5.082819800983005,2.9748950370257345,12.575425351800153,4.748562916081851,2.517331763446479,6.655753327975066,5.855113972800188]},{"name":"Liga 3","values":[null,10.495389198694815,4.586096023726824,4.1826299396265405,5.578735018502555,4.512810205368713,1.007803770977205,3.0821305178834177,1.0147934366437503,0.8860360525774315]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[1.371878393051031,1.5882701421800949,1.6992433795712485,1.6822721598002497,1.4456521739130432,1.548406862745098,1.5279850746268662,1.447191011235955,1.4959016393442617,1.4837398373983737]},{"name":"Liga 2","values":[1.4401913875598087,1.1740976645435244,1.21939736346516,1.25,1.1693181818181817,1.6106194690265487,1.2074235807860263,0.8916666666666667,0.9693877551020407,0.7539893617021276]},{"name":"Liga 3","values":[2.1170212765957444,1.8560145808019441,1.9848484848484844,1.6060445387062563,1.4370748299319727,1.4319306930693065,1.674473067915691,1.2969121140142514,1.4391727493917272,1.523201856148492]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[1.4466964591440066,1.417135413764712,1.4510380500648776,1.4311331179174362,1.4556844297362208,1.426892449704348,1.4411929967384036,1.4783971812053305,1.3394496871539585,1.4376304195691803]},{"name":"Liga 2","values":[1.3771080941395224,1.242163224201492,1.3568500077259533,1.30011086946035,1.2292595048389874,1.2952378204229285,1.2158467963803683,1.3584024650382267,1.3298831073404325,1.4049974605916984]},{"name":"Liga 3","values":[1.6597937070421305,1.6649944073547864,1.8052842264452107,1.5749641894231918,1.478060645144137,1.7091477461926032,1.5270688522777436,1.7248423687073977,1.6839859460423845,1.6414227392991727]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,04 | -0,03 | 62 |
| ohne Ausbau | 1,04 | 0,06 | 370 |

K10, K32 Tabellenplatz minus Budgetrang (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | -0,2 (65 Fälle) | 1,5 (53 Fälle) | 1,9 (51 Fälle) |
| Konzern | 1,2 (33 Fälle) | 0,3 (3 Fälle) | – (0 Fälle) |
| Mäzen | -1,0 (24 Fälle) | 1,0 (24 Fälle) | 1,7 (42 Fälle) |
| Ausbildung | 1,0 (1 Fälle) | -2,7 (30 Fälle) | -0,7 (51 Fälle) |
| Aufsteiger | -0,7 (3 Fälle) | -1,6 (16 Fälle) | -1,5 (90 Fälle) |
| Bieter nüchtern | 0,9 | -0,8 | -0,8 |
| Bieter normal | -0,4 | 0,6 | 1,7 |
| Bieter hitzig | -0,6 | 1,2 | 1,7 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 8 · 670 | 13 · 277 | 10 · 53 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 0 | 0 | 0 |

## k22-aus

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund, warum ein Platz offen blieb (je Platz einmal) | – | nicht „Budget“ | keine Daten |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 22,0 % von 2895 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,8 / 0,5 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 193 | 62 | 22 |
| Spitze (oberste 15 %) | 490 | 187 | 59 |
| Stamm | 189 | 49 | 18 |
| Ergänzung (untere 30 %) | 41 | 15 | 11 |
| höchstes Gehalt je Verein | 668 | 344 | 105 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 75 / 24 / 1 | 72 / 28 / 1 | 66 / 32 / 2 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 70 / 26 / 4 | 69 / 27 / 4 | 64 / 30 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 27,2 (grün, 126 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 15,1 (rot, 126 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | 80 bis 100 | 0 (zu wenige Fälle, 6 Fälle) | 18,2 (zu wenige Fälle, 11 Fälle) | 25 (zu wenige Fälle, 16 Fälle) | A13, E5; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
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
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1,11 (gelb, 2.461 Fälle) | 1,09 (grün, 2.238 Fälle) | 1,04 (grün, 3.033 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,12 (Info, 2.265 Fälle) | 1,10 (Info, 2.046 Fälle) | 1,07 (Info, 2.794 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 0,65 (grün, 2.461 Fälle) | 1,07 (grün, 2.238 Fälle) | 2,64 (grün, 3.033 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 85 bis 100 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K7 |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1.5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K10, K32 d |
| Vereine mit Notplan unter Klassenerhalt je 14 Vereine | höchstens 1 | 0 (grün, 126 Fälle) | 0 (grün, 126 Fälle) | 0 (grün, 234 Fälle) | K11 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,02 (grün, 126 Fälle) | 1,00 (grün, 126 Fälle) | 1,00 (grün, 234 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0 (rot, 126 Fälle) | 0 (rot, 126 Fälle) | 0 (rot, 234 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K18; kleiner ist erlaubt |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0 (grün, 126 Fälle) | 0 (grün, 126 Fälle) | 0 (grün, 234 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K25 a |
| Absteiger: belegte Plätze am 1. September | 24 bis 25 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K25 b |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | – (keine Daten) | – (keine Daten) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,78 (grün, 933 Fälle) | 0,80 (grün, 803 Fälle) | 0,72 (grün, 764 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 2,89 (grün, 2.461 Fälle) | 3,75 (grün, 2.238 Fälle) | 3,96 (grün, 3.033 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 0,24 (grün, 2.461 Fälle) | 0,45 (grün, 2.238 Fälle) | 0,16 (grün, 3.033 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | höchstens 1 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 0,26 (grün, 126 Fälle) | 0,86 (grün, 126 Fälle) | 1,93 (grün, 234 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0 (grün) | 0 (grün) | 0 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | – (keine Daten) | – (keine Daten) | – | K37 b; braucht 10 gezählte Saisons |
| Abschlüsse ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 38,6 (gelb, 1.181 Fälle) | 33,8 (rot, 77 Fälle) | – (keine Daten, 0 Fälle) | K39 a; Grenze unsicher (E13) |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 0 (grün) | 0 (grün) | 0 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | – (keine Daten) | – (keine Daten) | – (keine Daten) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | 0,28 (Info, 1.911 Fälle) | 0,32 (Info, 1.650 Fälle) | 0,33 (Info, 2.385 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,69 (rot, schlechteste Welt 0,69) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,74 (rot, schlechteste Welt 1,74) | K4 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,01 (grün, schlechteste Welt 1,01) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,53 (rot, schlechteste Welt 1,53) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 1,06 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 1,04 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,13 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,08 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,99 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,22 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 1,01 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 0,89 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 4,11 (rot) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 7,20 (rot, 14.930 Fälle) | K31 b |
| Stichtage ohne Zusage (%) | höchstens 10 | 27,4 (rot, 10.656 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 2,37 (rot, 486 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 2,37 (Info, 1.152 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,51 (Info, 486 Fälle) | K31 d; niemand Bezahlbares da |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 0 (Info, 0 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 1.5 | 1,03 (grün) | A21, E8; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 3,62 (rot, schlechteste Welt 3,62) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 540 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K32 f |
| Rückkehr zum Verein nach einer Aufhebung (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 914 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 2.190 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 892 Fälle) | K25 f, L29; geprüft: 892, davon nach der Hauptrunde 357 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K45 |
| Vereine mit mehr Spielern als Plätzen am 31. Juli (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K48; nur nach einem Austausch |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 25.380 Fälle) | A12 |

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 |
|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,56 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,33 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,87 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 3,35 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,02 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 5,17 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 1 | 42,26 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 2 | 35,70 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 3 | -4,54 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 1 | 42,34 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 2 | 67,00 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 3 | 14,56 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | 22,69 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | 30,96 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | 8,62 |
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
| Preisabstand der Spielergruppen (A18 c) | alle | 3,62 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,69 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,74 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 1,01 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,53 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,6 / 10,0 / 2,7 | 14,6 / 9,7 / 2,6 | 14,5 / 9,4 / 2,3 |
| A14 auslaufende Verträge, die bleiben (%) | 21 | 23 | 15 |
| A15 Neuzugänge je Verein | 15,1 | 14,0 | 14,9 |
| A23 Ausländer je Verein | 10,3 | 5,4 | 3,1 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,38 | 1,58 | 1,68 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,3 | 6,0 |
| A31 Deutsche bis U23 je Verein | 6,0 | 7,6 | 9,1 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 13,2 | 3,1 | 1,3 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 36 | 55 | 95 |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 14 · 11,5 · 11,3 | 23 · 9,1 · 9,5 | 25 · 6,6 · 6,8 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | – | 806 | 17,1 | – | 12,9 |
| Liga 1 | Mitte | – | 375 | 14,6 | – | 12,6 |
| Liga 1 | vier ärmste | – | 108 | 8,3 | – | 11,7 |
| Liga 2 | vier reichste | – | 258 | 3,4 | – | 10,7 |
| Liga 2 | Mitte | – | 273 | 2,6 | – | 10,6 |
| Liga 2 | vier ärmste | – | 244 | 1,9 | – | 10,1 |
| Liga 3 | vier reichste | – | 295 | 0,9 | – | 9,7 |
| Liga 3 | Mitte | – | 144 | 0,2 | – | 9,2 |
| Liga 3 | vier ärmste | – | 60 | 0,0 | – | 8,4 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 0 | 2 | 4 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 6 | 9 | 12 |
| A13 nicht in der Quote: kein Passender (Fälle) | 0 | 0 | 0 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 14 | 12 | 31 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 0 | 1 | 1 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 24,6 · 20 | 37,2 · 18 | 83,0 · 17 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 1 | 9 | 24 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 212 / 61 | 183 / 65 | 265 / 72 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 36 · 1,12 | 20 · 1,08 | 59 · 1,02 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 42 · 1,11 | 42 · 1,09 | 24 · 1,10 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 22 · 1,13 | 38 · 1,12 | 17 · 1,13 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 58 · 1,12 | 64 · 1,10 | 66 · 1,05 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 17 · 1,10 | 17 · 1,08 | 14 · 1,06 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 26 · 1,12 | 20 · 1,10 | 21 · 1,11 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 42 · 42 | 36 · 36 | 34 · 33 |
| ab Stärke 12 | 38 · 38 (1278 Fälle) | 34 · 34 (83 Fälle) | – · – (0 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | 0,31 (1019) | 0,34 (932) | 0,34 (1481) |
| 2 | 0,28 (359) | 0,32 (328) | 0,32 (366) |
| 3 und mehr | 0,21 (533) | 0,26 (390) | 0,30 (538) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 1,01 (1036) | 1,02 (537) | 1,06 (413) |
| 9 bis unter 11 | 1,08 (1146) | 1,12 (1146) | 1,15 (989) |
| 11 bis unter 13 | 1,13 (452) | 1,13 (758) | 1,13 (536) |
| ab 13 | 1,14 (207) | 1,14 (189) | 1,15 (210) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,92 | 0,91 | 0,95 | 0,92 | 29,9 | 0,0 |
| 8 | 1,01 | 1,00 | 1,04 | 1,01 | 101,3 | 0,0 |
| 9 | 1,07 | 1,07 | 1,10 | 1,07 | 231,9 | 0,0 |
| 10 | 1,13 | 1,11 | 1,13 | 1,13 | 175,9 | 0,0 |
| 11 | 1,13 | 1,10 | 1,13 | 1,12 | 116,4 | 0,0 |
| 12 | 1,13 | 1,12 | 1,14 | 1,13 | 98,8 | 0,0 |
| 13 | 1,13 | 1,14 | 1,14 | 1,14 | 64,7 | 0,0 |
| 14 | 1,14 | 1,16 | 1,17 | 1,14 | 31,8 | 0,0 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Stärke 9","values":[1.0454464285714289,1.1125465838509316,1.0950423728813556,1.1387398373983737,1.084964788732395,1.0915107913669073,1.0642176870748294,1.0700946372239737,1.0514383561643834,1.0330116959064328]},{"name":"Stärke 11","values":[1.0137142857142862,1.0886046511627911,1.0857352941176475,1.1453719008264465,1.1030985915492952,1.1187499999999997,1.1488888888888886,1.1534677419354842,1.153233082706767,1.1175806451612904]},{"name":"Stärke 13","values":[1.032857142857143,1.1308163265306126,1.1626153846153844,1.141904761904762,1.1389041095890413,1.11986301369863,1.15,1.1372602739726023,1.146666666666667,1.1065432098765426]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 10 | 11 | 0 | – |
| 09 | 14 | 8 | 0 | – |
| 10 | 224 | 142 | 0 | – |
| 11 | 545 | 185 | 0 | – |
| 12 | 265 | 71 | 0 | – |
| 01 | 149 | 83 | 0 | – |
| 02 | 229 | 118 | 0 | – |
| 03 | 170 | 74 | 0 | – |
| 04 | 61 | 38 | 0 | – |
| 05 | 130 | 70 | 0 | – |
| 06 | 63 | 42 | 0 | – |
| 07 | 23 | 17 | 0 | – |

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
| Gehalt | 22 |
| Rolle | 17 |
| Bauchgefühl | 17 |
| Ruhe im Verein | 12 |
| sportliche Aussicht | 12 |
| Klauseln | 6 |
| will höher spielen | 5 |
| Treue | 4 |
| Fans | 2 |
| Liga | 2 |
| Vertragslänge | 1 |
| Aufstieg | 0 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |
| Vereinsmensch | 0 |

A8, A11 Warum Plätze offen blieben (je Welt und Saison). Jeder Platz zählt je geplanter Saison einmal, mit dem letzten Grund; vergeblich gesucht wurde je Platz 0,0-mal:

| letzter Grund | Plätze |
|---|---|

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 10958,1 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 1507,3 |
| insulted | 1452,0 |
| lowball | 1172,0 |
| über Einzelvertrag | 211,4 |
| invalid: Kader voll | 102,0 |
| invalid: keine Ausländerlizenz frei | 1,8 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Budget | 10958,1 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 1507,3 |
| insulted | 1452,0 |
| lowball | 1172,0 |
| über Einzelvertrag | 211,4 |
| invalid: Kader voll | 102,0 |
| invalid: keine Ausländerlizenz frei | 1,8 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Karriereende | 112,0 |
| Talent hört auf | 101,4 |
| übrige | 76,9 |
| Regionalliga | 7,4 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 157,8 |
| Neuling | 46,4 |
| neue Ausländer | 45,4 |
| eigener Nachwuchs | 38,0 |
| Notfall-Nachwuchs | 27,6 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 101,4 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"7–8","values":[508,618,668,690,729,654,641,559,524,460]},{"name":"9–10","values":[490,472,482,497,535,591,646,721,774,837]},{"name":"11–12","values":[228,251,261,270,285,268,280,267,259,264]},{"name":"ab 13","values":[95,104,99,96,110,121,120,128,138,151]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Stürmer","values":[854,949,954,972,1002,981,994,969,990,1012]},{"name":"Verteidiger","values":[528,593,614,597,627,621,657,652,669,637]},{"name":"Torhüter","values":[118,138,147,150,160,158,158,161,163,166]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Deutsche","values":[1199,1353,1386,1395,1462,1429,1480,1450,1505,1490]},{"name":"Ausländer","values":[301,327,329,324,327,331,329,332,317,325]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"bis 23","values":[440,574,648,717,793,799,864,844,818,788]},{"name":"24–30","values":[635,677,667,650,625,589,579,569,640,673]},{"name":"ab 31","values":[425,429,400,352,371,372,366,369,364,354]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"ab Stärke 11","values":[22,9,6,8,7,11,3,10,8,5]},{"name":"ab Stärke 9","values":[74,11,12,9,16,11,17,20,21,82]},{"name":"freie Cheftrainer","values":[20,22,24,26,28,30,32,34,36,38]},{"name":"übrige freie Rollen","values":[48,63,84,106,131,151,163,184,200,222]}]}-->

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
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,02 | 0,00 | 0,00 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,67 | 0,32 | 0,27 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 0 | 0 | 0 |
| K34 Absteiger: Budget Mai ÷ September | – | – | – |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | – | – |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[null,null,null,null,null,null,null,null,null,null]},{"name":"Liga 2","values":[null,null,null,null,null,null,null,null,null,null]},{"name":"Liga 3","values":[null,null,null,null,null,null,null,null,null,null]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 0 von 0 · – | 0 von 0 · – | 0 von 0 · – |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | – · 0 | – · 0 | – · 0 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 0 · – | 0 · – | 0 · – |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 9 | 0,0 · – · 9 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 5,6 · 1 · 14 | 7,2 · 1 · 14 |
| K19 a Aufhebungen je Verein und Sommer | 0,00 | 0,00 | 0,00 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 1,024 · 1,029 | 1,000 · 1,001 | 1,001 · 1,017 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | – · 0 | – · 0 | – · 0 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[1,1.0230769230769232,1.0225961538461539,1.033653846153846,1.0351923076923077,1.0325000000000002,1.0278846153846153,1.0175,1.0111538461538463,1.0140384615384617]},{"name":"Liga 2","values":[1,1.001923076923077,1.0073645104895104,0.9986363636363637,0.9892657342657343,0.9892307692307692,0.9946153846153846,1.0109615384615382,1.0071153846153846,1.0050000000000001]},{"name":"Liga 3","values":[1,1.0000000000000002,0.9981055002689618,0.9994704814416351,1.0002918235610543,1.001626210328133,1.0025016810112963,1.0007530930607853,1.005403442711135,1.0033018423883806]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[null,null,null,null,null,null,null,null,null,null]},{"name":"Liga 2","values":[null,null,null,null,null,null,null,null,null,null]},{"name":"Liga 3","values":[null,null,null,null,null,null,null,null,null,null]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[1.3433981576253837,1.3472652218782246,1.3461538461538463,1.4080459770114941,1.4978494623655911,1.5695067264573992,1.533406352683461,1.5257393209200436,1.5200868621064059,1.3091891891891891]},{"name":"Liga 2","values":[1.382217090069284,1.5459641255605383,1.545346062052506,1.6457446808510636,1.42,1.6209829867674852,1.439824945295405,1.913098236775819,1.6679687500000002,1.547368421052632]},{"name":"Liga 3","values":[1.8190298507462686,2.1322067594433403,1.7960526315789471,1.757407407407407,1.5125786163522006,2.1260053619302943,2.087591240875912,2.2702205882352944,2.4002293577981644,2.3712121212121207]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035"],"series":[{"name":"Liga 1","values":[1.4849167910825232,1.399489751385839,1.3550085850243323,1.3490105480027377,1.4308245701059077,1.3957543006966677,1.3455603932443287,1.3586644749645362,1.3684533074073693,1.3944145118119147]},{"name":"Liga 2","values":[1.4247993025649257,1.3878027815559897,1.281544737655891,1.289269063595975,1.3095772114036575,1.3432110491216724,1.2886278205891495,1.3007230634422182,1.4144765044082837,1.3850550848680951]},{"name":"Liga 3","values":[1.6943302468989236,1.728442187443508,1.8075832161283027,1.7033365257387674,1.6778069405578417,1.7769500776378353,1.7668666883483441,1.650958606502408,1.7183777990980433,1.778437327658757]}]}-->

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
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 100 · 1.966 | 100 · 464 | 100 · 159 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 0 | 0 | 0 |

