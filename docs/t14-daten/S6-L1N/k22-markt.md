# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund an Plätzen, die am 1. September frei sind | Budget 69,2 %; Budget 69,2 % von 893 | ohne Ziel (A-126) | Info |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 38,4 % von 9732 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,0 / 0,4 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 226 | 67 | 27 |
| Spitze (oberste 15 %) | 499 | 146 | 54 |
| Stamm | 247 | 71 | 27 |
| Ergänzung (untere 30 %) | 56 | 21 | 13 |
| höchstes Gehalt je Verein | 636 | 190 | 71 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 51 / 49 / 0 | 48 / 52 / 0 | 52 / 47 / 1 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 58 / 37 / 5 | 58 / 37 / 5 | 59 / 36 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | ohne Ziel (Richtwert 24 bis 28) | 25,3 (Info, 616 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | ohne Ziel (Richtwert 6 bis 10) | 8,03 (Info, 616 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | ohne Ziel | 81,8 (Info, 11 Fälle) | 77,3 (Info, 22 Fälle) | 65,7 (Info, 35 Fälle) | A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | ohne Ziel | 0,24 (Info) | 0,22 (Info) | 0,17 (Info) | A6; ohne Ziel, es zählen die Punkte (A-107) |
| 15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele | 3 bis 8 | 5,30 (grün) | 4,99 (grün) | 3,86 (grün) | A6, A-107; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.85 bis 1.2 | 0,88 (grün, schlechteste Welt 0,77) | 0,88 (grün, schlechteste Welt 0,87) | 0,91 (grün, schlechteste Welt 0,77) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,05 (Info, schlechteste Welt 1,28) | 1,06 (Info, schlechteste Welt 1,26) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,94 (Info, schlechteste Welt 0,84) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,94 (Info, schlechteste Welt 0,91) | 0,95 (Info, schlechteste Welt 0,91) | 0,98 (Info, schlechteste Welt 0,95) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,93 (Info, schlechteste Welt 0,89) | 0,94 (Info, schlechteste Welt 0,91) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,01 (Info, schlechteste Welt 1,24) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | 0,88 (Info, schlechteste Welt 0,77) | 0,91 (Info, schlechteste Welt 0,82) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | – (keine Daten) | – (keine Daten) | 1,05 (Info, schlechteste Welt 0,92) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 1,06 (Info, schlechteste Welt 1,19) | 1,07 (Info, schlechteste Welt 1,16) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | ohne Ziel (Richtwert 0.8 bis 1.25) | 0,98 (Info, schlechteste Welt 0,93) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | ohne Ziel (Richtwert 0.9 bis 1.1) | 1 (Info, 10.158 Fälle) | 1 (Info, 9.632 Fälle) | 1 (Info, 16.232 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,04 (Info, 9.533 Fälle) | 1,01 (Info, 8.966 Fälle) | 1,00 (Info, 15.137 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | ohne Ziel (Richtwert höchstens 25) | 8,79 (Info, 10.158 Fälle) | 11,3 (Info, 9.632 Fälle) | 16,9 (Info, 16.232 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 94 bis 100 | 99,1 (grün, 616 Fälle) | 98,5 (grün, 616 Fälle) | 95,9 (grün, 1.144 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | ohne Ziel (Richtwert 70 bis 100) | 80,3 (Info, 616 Fälle) | 79,8 (Info, 616 Fälle) | 75,1 (Info, 1.144 Fälle) | K7, A-106; die Vereine warten bewusst auf fallende Forderungen |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | ohne Ziel (Richtwert höchstens 1) | 0,67 (Info, 605 Fälle) | 0,31 (Info, 616 Fälle) | 0,72 (Info, 1.144 Fälle) | K10, K32 d; gegen den üblichen Platz desselben Budgetrangs (A-118) |
| Saisons mit abgehängtem Verein (Kader im September mindestens 1,0 unter dem Schnitt der fünf schwächsten anderen) (%) | höchstens 25 | 38,6 (rot, 44 Fälle) | 13,6 (grün, 44 Fälle) | 14,8 (grün, 88 Fälle) | K11, A-128; je Staffel, ohne Saison 1; Ziel gesetzt, kein DEL-Wert |
| Zugeteilte Jugendspieler im Kader am 1. September je Verein | ohne Ziel | 0,04 (Info) | 0,09 (Info) | 0,42 (Info) | A-114 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | ohne Ziel (Richtwert 0.97 bis 1.03) | 1,00 (Info, 616 Fälle) | 0,99 (Info, 616 Fälle) | 0,99 (Info, 1.144 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,94 (grün, 616 Fälle) | 0,94 (grün, 616 Fälle) | 0,93 (grün, 1.144 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | ohne Ziel (Richtwert höchstens 5) | -1,69 (Info, 92 Fälle) | -0,78 (Info, 120 Fälle) | -11,7 (Info, 129 Fälle) | K18; kleiner ist erlaubt |
| Mäzenvereine: mehr Monate in Eskalationsstufe 2 als andere, auch mit Zuschuss (Pkt) | ohne Ziel | -1,69 (Info) | -1,26 (Info) | -11,3 (Info) | A-125; die Zeile darüber wählt nach Zahlungen aus |
| Geplante Austausche, die vollzogen werden (%) | ohne Ziel (Richtwert 50 bis 100) | 60,2 (Info, 327 Fälle) | 83,5 (Info, 158 Fälle) | 66,2 (Info, 130 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | ohne Ziel (Richtwert mind. 1) | 3,11 (Info, 197 Fälle) | 2,49 (Info, 132 Fälle) | 1,92 (Info, 86 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | ohne Ziel (Richtwert höchstens 2) | 0,30 (Info, 616 Fälle) | 0,31 (Info, 616 Fälle) | 0,19 (Info, 1.144 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | ohne Ziel (Richtwert 80 bis 100) | – | 100 (Info, 44 Fälle) | 93,2 (Info, 44 Fälle) | K25 a |
| Absteiger: Spieler im Kader am 1. September | ohne Ziel (Richtwert mind. 24) | – | 25,2 (Info, 44 Fälle) | 24,3 (Info, 44 Fälle) | K25 b, A-114 |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | ohne Ziel (Richtwert höchstens 1) | – | 0 (Info) | 0 (Info) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 25 | – | 27,3 (gelb, 44 Fälle) | 31,8 (rot, 44 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | ohne Ziel (Richtwert 0.7 bis 1.1) | – | 0,99 (Info, 44 Fälle) | 1,01 (Info, 44 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | ohne Ziel (Richtwert 0.7 bis 1.1) | 0,97 (Info, 44 Fälle) | 0,98 (Info, 44 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | ohne Ziel (Richtwert mind. 0.5) | 0,86 (Info, 1.224 Fälle) | 0,78 (Info, 1.435 Fälle) | 0,72 (Info, 1.956 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | ohne Ziel (Richtwert höchstens 30) | 15,1 (Info, 616 Fälle) | 19,3 (Info, 616 Fälle) | 14,0 (Info, 1.058 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | ohne Ziel (Richtwert höchstens 1.5) | 0,40 (Info, 616 Fälle) | 0,40 (Info, 616 Fälle) | 0,25 (Info, 1.058 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | ohne Ziel (Richtwert höchstens 10) | 0,32 (Info, 616 Fälle) | 0,97 (Info, 616 Fälle) | 0,28 (Info, 1.058 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 36,1 (Info, 8.879 Fälle) | 33,0 (Info, 8.735 Fälle) | 31,6 (Info, 14.862 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | ohne Ziel (Richtwert höchstens 15) | 8,88 (Info, 10.158 Fälle) | 6,86 (Info, 9.632 Fälle) | 9,28 (Info, 16.232 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1.5 | 1,30 (grün, 10.158 Fälle) | 0,58 (grün, 9.632 Fälle) | 0,39 (grün, 16.232 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | ohne Ziel (Richtwert höchstens 1) | 0 (Info, 9.401 Fälle) | 0,01 (Info, 9.347 Fälle) | 0,03 (Info, 15.768 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 19,1 (Info, 9.401 Fälle) | 25,2 (Info, 9.347 Fälle) | 28,3 (Info, 15.768 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | ohne Ziel (Richtwert höchstens 3) | 1,13 (Info, 616 Fälle) | 1,14 (Info, 616 Fälle) | 0,94 (Info, 1.144 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 0.7 | 0,59 (grün) | 0,05 (grün) | 0 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons | 3 bis 6 / 5 bis 9 | 3,88 (grün, schlechteste Welt 3) | 8,38 (grün, schlechteste Welt 9,50) | – | K37 b; braucht 10 gezählte Saisons |
| Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 48,7 (gelb, 2.746 Fälle) | 50,3 (grün, 155 Fälle) | 0 (zu wenige Fälle, 1 Fälle) | K39 a, A-109; auch ausgestiegene Bieter |
| Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | ohne Ziel | 25,4 (Info, 2.686 Fälle) | 20,9 (Info, 115 Fälle) | – (keine Daten, 0 Fälle) | A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | ohne Ziel (Richtwert höchstens 5) | 4,35 (Info, 616 Fälle) | 3,68 (Info, 616 Fälle) | 3,48 (Info, 1.144 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 0.5 | 0,09 (grün) | 0,23 (grün) | 0,39 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,06 (Info) | 2,21 (Info) | 3,87 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 3,25 (Info, 160 Fälle) | 2,40 (Info, 160 Fälle) | 2,46 (Info, 160 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 9,42 (Info, 616 Fälle) | 16,9 (Info, 616 Fälle) | 25,4 (Info, 1.144 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | -0,07 (Info, 6.127 Fälle) | 0,00 (Info, 6.141 Fälle) | -0,04 (Info, 10.960 Fälle) | N1 |
| Eigengewächse unter den 18 Feldspielern (Saisonstart) | 1 bis 3 | 1,41 (grün) | 1,93 (grün) | 1,19 (grün) |  |
| U23-Pflichtplätze leer oder mit Platzhalter (%) | höchstens 2 | 0,04 (grün) | 0,41 (grün) | – |  |
| Vereinsmonate in Sparstufe 1 oder höher (%) | ohne Ziel (Richtwert höchstens 25) / ohne Ziel (Richtwert höchstens 35) / ohne Ziel (Richtwert höchstens 40) | 14,0 (Info) | 27,7 (Info) | 34,1 (Info) | K33 c |
| Vereinsmonate in Sparstufe 2 oder höher (%) | höchstens 5 / höchstens 8 / höchstens 10 | 1,34 (grün) | 5,41 (grün) | 10,3 (gelb) |  |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,44 (gelb, schlechteste Welt 1,67) | A18 c |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 25 | 22,0 (grün) | L4; Ausland zählt mit |
| Höchstes Gehalt eines Cheftrainers (T€) | höchstens 600 | 351 (grün) | größter Einzelfall des Laufs |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.85 bis 1.15 | 0,87 (grün, schlechteste Welt 0,79) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.85 bis 1.15 | 1,21 (gelb, schlechteste Welt 1,39) | K4 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | ohne Ziel (Richtwert 0.9 bis 1.1) | 0,93 (Info, schlechteste Welt 0,88) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | ohne Ziel (Richtwert 0.9 bis 1.1) | 1,20 (Info, schlechteste Welt 1,25) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,98 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,05 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,00 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,94 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,15 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,85 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 1,04 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | ohne Ziel (Richtwert höchstens 1) | 0,41 (Info) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | ohne Ziel (Richtwert höchstens 5) | 0,29 (Info, 58.784 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 23,4 (Info, 44 Fälle) | L28; kein Platz 0, zu teuer 1029 |
| Stichtage ohne Zusage (%) | ohne Ziel (Richtwert höchstens 10) | 1,81 (Info, 36.685 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | ohne Ziel (Richtwert höchstens 1) | 0 (Info, 2.376 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0 (Info, 0 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,61 (Info, 2.376 Fälle) | K31 d; Lückenfüller aus der eigenen Akademie (A-100) |
| Davon in der Saison durch einen Stärkeren vom Markt ersetzt (%) | ohne Ziel | 73,7 (Info, 1.447 Fälle) | A-100; 81 blieben am Markt |
| Vereine mit mehr als fünf Lückenfüllern am 1. September (%) | ohne Ziel | 0,84 (Info, 2.376 Fälle) | A-100; insgesamt 560 Lückenfüller |
| Vereinslose am 1. September je Welt | ohne Ziel | 82,5 (Info, 44 Fälle) | A-98 |
| Vereinslose Anfang Dezember je Welt | ohne Ziel | 21,5 (Info, 44 Fälle) | A-98 |
| Neuzugänge Juli: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,97 (Info, 8.357 Fälle) | A-100 |
| Neuzugänge August bis Oktober: Gehalt ÷ Basispreis (×) | ohne Ziel | 0,99 (Info, 3.341 Fälle) | A-100 |
| Neuzugänge November bis Februar: Gehalt ÷ Basispreis (×) | ohne Ziel | 1,03 (Info, 237 Fälle) | A-100 |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 0,80 (Info, 35 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0,02 (Info, 1 Fälle) | O-120 |
| Vereine länger als zwei Saisons in Folge mit mehr als 8 % vom Umsatz im Minus, je Welt | ohne Ziel | 0,25 (Info, 29 Fälle) | O-120; längste Strecke 3 Saisons |
| Unter der Kontountergrenze: Saisons in Folge | ohne Ziel (Richtwert höchstens 2) | 2,29 (Info, 286 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 60,3 (Info, 2.652 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | ohne Ziel (Richtwert höchstens 2) | 1,57 (Info) | A21, A-110; nicht das bezahlte Gehalt |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 2.592 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 17.714 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 440 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 6.301 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 10.566 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 4.899 Fälle) | K25 f, L29; geprüft: 4899, davon nach der Hauptrunde 745 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 1.838 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 282 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 123.768 Fälle) | A12 |

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 |
|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 3,45 | 3,20 | 3,40 | 3,30 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,66 | 2,41 | 2,57 | 2,14 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,50 | 2,60 | 2,39 | 2,52 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 4,38 | 4,00 | 4,13 | 4,23 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,62 | 2,79 | 3,11 | 2,74 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 4,19 | 4,30 | 3,82 | 3,79 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -6,21 | 9,34 | 5,34 | 7,61 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | 6,48 | -5,01 | -11,48 | -14,88 |
| Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -3,08 | 0,02 | -12,58 | 2,23 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 1 | -4,56 | 7,34 | -5,38 | 5,83 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 2 | -2,28 | -12,63 | -25,90 | -25,62 |
| Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4 | Liga 3 | -12,42 | -3,72 | -19,51 | -5,63 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | 1,78 | 1,00 | -8,17 | -9,35 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | -5,86 | -7,78 | -3,24 | 4,02 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | 3,72 | -4,32 | 1,16 | -3,26 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,89 | 0,77 | 0,94 | 0,91 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,90 | 0,87 | 0,88 | 0,89 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 0,95 | 0,77 | 0,97 | 0,95 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,01 | 0,94 | 0,97 | 1,28 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 1,02 | 1,05 | 0,91 | 1,26 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,84 | 0,84 | 0,91 | 1,17 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,91 | 0,94 | 0,97 | 0,95 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,91 | 1,06 | 0,91 | 0,93 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 0,96 | 0,95 | 1,00 | 1,00 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,93 | 0,89 | 0,97 | 0,94 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,94 | 0,99 | 0,91 | 0,92 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,98 | 0,88 | 1,24 | 0,95 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,77 | – | 0,92 | 0,84 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 0,82 | 0,89 | 1,01 | 0,91 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,05 | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,11 | 0,92 | 1,09 | 1,08 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,06 | 0,93 | 1,05 | 1,19 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,07 | 1,04 | 0,99 | 1,16 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,01 | 0,93 | 0,94 | 1,04 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – |
| Verschiedene Meister in 10 Saisons | Liga 1 | 3,50 | 4,00 | 5,00 | 3,00 |
| Verschiedene Meister in 10 Saisons | Liga 2 | 7,50 | 7,50 | 9,00 | 9,50 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,57 | 1,31 | 1,40 | 1,67 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,88 | 0,90 | 0,99 | 0,97 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,25 | 1,23 | 1,17 | 1,14 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,88 | 0,79 | 0,86 | 0,94 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,16 | 1,39 | 1,20 | 1,08 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,2 / 9,1 / 2,0 | 14,2 / 9,1 / 2,0 | 13,8 / 8,7 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 38 | 34 | 29 |
| A15 Neuzugänge je Verein | 8,0 | 8,8 | 10,6 |
| A23 Ausländer je Verein | 9,7 | 4,8 | 2,6 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,11 | 1,04 | 0,87 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,7 |
| A31 Deutsche bis U23 je Verein | 5,3 | 6,3 | 5,8 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 15,1 | 0,7 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 43 | 100 | 100 |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,4 · 11,4 | 19 · 8,8 · 8,9 | 21 · 6,4 · 6,5 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 94 | 171 | 16,8 | 13,3 | 13,1 |
| Liga 1 | Mitte | 96 | 128 | 13,1 | 12,5 | 12,4 |
| Liga 1 | vier ärmste | 96 | 31 | 6,2 | 11,5 | 11,4 |
| Liga 2 | vier reichste | 95 | 201 | 2,0 | 10,7 | 10,6 |
| Liga 2 | Mitte | 97 | 122 | 0,8 | 10,3 | 10,2 |
| Liga 2 | vier ärmste | 96 | 66 | 0,1 | 9,6 | 9,6 |
| Liga 3 | vier reichste | 95 | 201 | 0,0 | 9,3 | 9,3 |
| Liga 3 | Mitte | 95 | 120 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 94 | 59 | 0,0 | 7,8 | 7,8 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 9 | 17 | 23 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 1 | 4 | 10 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 1 | 0 | 2 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 1 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 12 | 11 | 13 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 33 | 47 | 60 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 6 | 25 | 20 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 28,2 · 10 | 39,0 · 5 | 85,3 · 5 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 14 | 28 | 34 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 139 / 92 | 140 / 79 | 249 / 120 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 36 · 1,04 | 38 · 1,00 | 71 · 0,98 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 41 · 1,05 | 36 · 1,01 | 15 · 1,05 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 22 · 1,04 | 26 · 1,04 | 14 · 1,11 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 72 · 0,98 | 72 · 0,97 | 74 · 0,98 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 21 · 1,14 | 23 · 1,10 | 20 · 1,06 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 7 · 1,40 | 5 · 1,16 | 5 · 1,14 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 28 · 43 | 28 · 45 | 26 · 42 |
| ab Stärke 12 | 24 · 37 (5785 Fälle) | 27 · 38 (292 Fälle) | 0 · 0 (2 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | -0,07 (2855) | 0,01 (2900) | -0,03 (5855) |
| 2 | -0,04 (1873) | 0,02 (1942) | -0,03 (3149) |
| 3 und mehr | -0,10 (1399) | -0,04 (1299) | -0,07 (1956) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,97 (9746) | 1,04 (1576) | 1,09 (1520) |
| 9 bis unter 11 | 1,03 (6685) | 1,03 (3103) | 1,06 (2634) |
| 11 bis unter 13 | 1,03 (2839) | 1,05 (2532) | 1,05 (1488) |
| ab 13 | 1,01 (1676) | 1,02 (1151) | 1,04 (440) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,82 | 0,96 | 1,02 | 0,86 | 43,8 | 14,8 |
| 8 | 0,95 | 1,07 | 1,29 | 1,00 | 150,9 | 6,1 |
| 9 | 0,99 | 1,11 | 1,18 | 1,03 | 203,0 | 4,1 |
| 10 | 1,02 | 1,11 | 1,23 | 1,05 | 133,3 | 12,8 |
| 11 | 1,00 | 1,10 | 1,37 | 1,04 | 103,0 | 2,5 |
| 12 | 0,99 | 1,14 | 1,28 | 1,04 | 77,0 | 1,8 |
| 13 | 0,99 | 1,11 | 1,21 | 1,02 | 55,3 | 1,4 |
| 14 | 0,99 | 1,06 | 1,18 | 1,02 | 38,7 | 2,1 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.062321083172146,1.0890236686390529,1.0483369098712445,1.0567373380447591,1.0084466019417486,1.021465798045602,1.019094922737306,1.0224746450304254,1.0130947580645158,1.0117765957446792,1.0132206759443334,1.0249745676500506]},{"name":"Stärke 11","values":[1.04012539184953,1.026210826210827,1.0346774193548378,1.0914754098360655,1.0361215932914056,1.0658760683760686,1.0341610738255043,1.0271982758620695,1.0473846153846142,1.0252293577981655,1.040351239669421,1.0090758293838875]},{"name":"Stärke 13","values":[1.047142857142857,1.0396894409937885,1.043478260869565,1.048075117370892,1.0448000000000006,1.0524267782426775,1.028765432098765,1.0073015873015876,1.0001287553648064,0.999179104477612,1.010038461538462,1.0022302158273382]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 64 | 47 | 27 | 5 |
| 09 | 13 | 12 | 9 | 1 |
| 10 | 318 | 37 | 26 | 3 |
| 11 | 310 | 31 | 22 | 1 |
| 12 | 100 | 75 | 75 | 0 |
| 01 | 82 | 116 | 127 | 0 |
| 02 | 64 | 119 | 99 | 0 |
| 03 | 34 | 28 | 25 | 0 |
| 04 | 32 | 20 | 20 | 0 |
| 05 | 194 | 29 | 27 | 0 |
| 06 | 148 | 62 | 73 | 0 |
| 07 | 206 | 243 | 229 | 9 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 0 / 100 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 58 / 42 / 0 |
| knapp | 42 / 58 / 0 | 51 / 49 / 0 | 53 / 47 / 0 |
| hinten | 56 / 44 / 0 | 62 / 38 / 0 | 57 / 43 / 0 |
| klar hinten | 0 / 0 / 100 | 62 / 38 / 0 | 73 / 27 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 38 |
| Bauchgefühl | 12 |
| Treue | 10 |
| Ruhe im Verein | 10 |
| Rolle | 9 |
| sportliche Aussicht | 7 |
| will höher spielen | 4 |
| Klauseln | 4 |
| Vertragslänge | 2 |
| Fans | 1 |
| Liga | 1 |
| Aufstieg | 0 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |
| bester Freund | 0 |

A8, A11 Warum Plätze am 1. September frei sind (je Welt und Saison), mit dem letzten Grund bis dahin. Vergeblich gesucht wurde je Platz 16,6-mal, auch an später besetzten:

| letzter Grund | Plätze |
|---|---|
| Budget | 14,0 |
| nicht gesucht | 3,4 |
| kein Kandidat | 1,4 |
| Spieler: lowball | 0,5 |
| Spieler: blocked | 0,4 |
| Spieler: insulted | 0,3 |
| kein Passender | 0,2 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 284,1 |
| lowball | 77,0 |
| insulted | 51,5 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 37,6 |
| über Einzelvertrag | 31,8 |
| invalid: keine Ausländerlizenz frei | 0,4 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 309,1 |
| Budget | 284,1 |
| Spieler: insulted | 180,9 |
| Spieler: blocked | 162,6 |
| lowball | 77,0 |
| insulted | 51,5 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 37,6 |
| über Einzelvertrag | 31,8 |
| Spieler: invalid | 5,2 |
| invalid: keine Ausländerlizenz frei | 0,4 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 142,5 |
| Karriereende | 92,4 |
| Ausland | 40,6 |
| Jugendspieler ersetzt | 22,4 |
| Ausstiegsklausel | 8,7 |
| Regionalliga | 8,0 |
| übrige | 1,7 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 149,6 |
| Neuling | 45,0 |
| eigener Nachwuchs | 44,2 |
| Notfall-Nachwuchs | 32,9 |
| neue Ausländer | 26,6 |
| Rückkehrer | 11,2 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 142,5 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[500.75,538.5,551.5,576,566.5,550.5,548,536.5,529.5,535.25,517,513.75]},{"name":"9–10","values":[479.75,449.25,421,421,438,449.75,455.75,465.25,479.25,482.75,499,504]},{"name":"11–12","values":[242,247.25,244,244,240.75,233.75,230.25,224.5,220.75,214.75,218,211.25]},{"name":"ab 13","values":[94,105,101.25,97.75,100,99.75,101.75,106,110.5,114.25,115,122]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[840.25,846,812.25,800,801.75,794,792.25,791,793.75,795,790.25,797.5]},{"name":"Verteidiger","values":[532,535.25,519,517.25,512.75,507,509,509.25,510,512,511.75,507]},{"name":"Torhüter","values":[118.25,121,115.25,118,117.5,116.25,119,117.75,120.5,118.5,119.25,121]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1199,1198.75,1144,1132.5,1130.75,1122.75,1127.5,1127.5,1135.25,1139.5,1136,1142]},{"name":"Ausländer","values":[291.5,303.5,302.5,302.75,301.25,294.5,292.75,290.5,289,286,285.25,283.5]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[441.25,409.5,375.25,386,375.5,386.25,412.25,427,424.75,435,429.75,432.5]},{"name":"24–30","values":[666.5,676.25,639.25,631.75,636.75,614.75,569,545.25,542.25,524.75,536,544.5]},{"name":"ab 31","values":[382.75,416.5,432,417.5,419.75,416.25,439,445.75,457.25,465.75,455.5,448.5]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[25,33.75,25.5,18,20.5,18.75,19.5,22,22.25,24.5,21,23.5]},{"name":"ab Stärke 9","values":[81.5,75.25,46.5,33.5,48.25,38.5,41,37.25,42.25,43.5,42.5,50.5]},{"name":"freie Cheftrainer","values":[20,20,20.25,20.5,21.25,21.75,22.25,22.5,22.5,22.75,22.75,23]},{"name":"übrige freie Rollen","values":[48,48.75,111.5,138.25,166.5,182.5,211.25,236.5,250.5,270.25,292,315.25]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 20 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 22 / 21 / 20 / 21 / 16 | 22 / 22 / 21 / 21 / 14 | 16 / 23 / 23 / 24 / 14 |
| endgültiges Ziel | 22 / 21 / 20 / 21 / 16 | 22 / 22 / 21 / 21 / 14 | 16 / 23 / 23 / 24 / 14 |
| Planziel im Mai: Titel je Saison | 2,0 | 1,7 | 3,3 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 39 | 50 | 49 |
| Lage Win now | 26 | 21 | 18 |
| Lage Build | 23 | 21 | 23 |
| Lage Win tomorrow | 8 | 8 | 10 |
| Lage Dynastie | 4 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 259 · 9 | 53 · 5 | 13 · 3 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 49 · 3 | 17 · 2 | 3 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 47 · 34 | 27 · 21 | 11 · 9 |
| Prestige: ganzer Sommer · davon im August | 88 · 59 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 74 | 55 | 20 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,00 | 1,01 | 1,03 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,20 | 0,34 | 0,15 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,68 | 0,41 | 0,42 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 96 | 44 | 14 |
| K34 Absteiger: Budget Mai ÷ September | – | 0,99 | 1,01 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 45 · 39 | 13 · 8 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.0830506734595187,2.3544571984030807,1.1371906330482955,6.072873458445632,4.062186785927374,3.017452591943096,4.120443358487765,3.0483323359130243,2.805142932970038,2.8811378297504544,1.5647670953620723,3.189659053562214]},{"name":"Liga 2","values":[1.6573710868564502,2.230118725494921,2.5840921601190003,2.9434851615099245,3.63767021870012,1.4935345626546832,1.9806956720389477,3.480782484245298,2.4761159303076723,2.2883497685112912,1.5291450659005075,1.2303411579351948]},{"name":"Liga 3","values":[1.887322523624523,6.301050472837975,1.5244695303802451,3.02329589775327,3.950879288017289,3.3051024727393044,1.1515727112734861,4.139935209729849,0.375882058496004,2.852204889646651,2.1514271416092208,1.4912426251136484]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 58 von 616 · 116 | 104 von 616 · 61 | 291 von 1144 · 24 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,26 · 105 | 0,17 · 109 | 0,07 · 148 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 5 · 3 | 2 · 0 | 2 · 16 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 44 | 0,0 · – · 44 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 5,6 · 1 · 13 | 5,2 · 1 · 13 |
| K19 a Aufhebungen je Verein und Sommer | 0,32 | 0,21 | 0,08 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,999 · 0,996 | 0,993 · 0,989 | 0,993 · 0,990 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 26 | 0,0 · 2 | – · 0 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,0.9995982142857145,0.9978303571428571,0.9983928571428571,0.9968660714285715,0.9982321428571428,1.0009642857142858,0.9989553571428571,1.0003214285714286,0.9991160714285714,0.9975892857142856,0.9994375000000001]},{"name":"Liga 2","values":[1,0.9959821428571429,0.9930089285714285,0.9920446428571428,0.9968660714285713,0.9942946428571429,0.9903571428571427,0.9963035714285714,0.9906785714285714,0.9917232142857143,0.9929285714285714,0.9939732142857143]},{"name":"Liga 3","values":[1,0.9965384615384616,0.9948509615384615,0.9925576923076924,0.9922548076923076,0.99325,0.9926009615384616,0.9896153846153848,0.9922115384615384,0.9936826923076924,0.9948076923076923,0.9927740384615384]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,-1.3443171412159949,-1.4992426032633062,0.4330925917510906,-0.5875073304476246,0.06597741723765893,1.9988130451268122,-0.1474350848476617,-0.23222566764392916,0.21619441756149993,-0.5934198446577178,1.3969199315796563]},{"name":"Liga 2","values":[null,-0.5887942213579962,0.2629401053006777,1.1709772633647555,1.2196620001037524,0.25961932990963366,-0.9833149095265212,2.5081091611619417,1.4455309736177178,1.2943849886506307,1.4716413386903555,0.34321392194832134]},{"name":"Liga 3","values":[null,1.739138716741045,1.516166059009477,4.463236118488875,2.3578200430336897,4.396359709747609,5.062318731336555,3.9267189745224673,2.0848532162425895,2.022058748456297,2.526168682787244,3.992262060263884]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.3989141769452533,1.4242825501150709,1.5011551742984168,1.4839778213129422,1.3775425636277194,1.3124983673040085,1.371285451831449,1.353365973616336,1.412008945833925,1.4054622192426023,1.3808120986455228,1.3877160947429166]},{"name":"Liga 2","values":[1.5388558430179184,1.504007931436837,1.5206342030761772,1.4804940754728202,1.3599948719235024,1.6582687620449246,1.7509970926815397,1.747769139950456,1.535639454573463,1.4145259469723408,1.5534453643859454,1.3803265603999915]},{"name":"Liga 3","values":[2.2439240785032144,1.792681983693475,1.4991236996081696,1.7527869529353508,1.8454541913360683,1.8525591506274997,1.647537559986578,1.6649111459995458,1.6077229157078339,1.5878992400316334,1.4964285869165925,1.484505130841565]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.4767133950544546,1.4420754939677953,1.4848131941135794,1.4868585382952437,1.5139581252307457,1.4911976074748938,1.4707180831576712,1.4994975684448595,1.4898967844103885,1.4821036549724753,1.5150310328088041,1.509019639949894]},{"name":"Liga 2","values":[1.4228250423850943,1.40587380154548,1.4051070815651814,1.3821873065117543,1.3610884188310743,1.3350653097547671,1.3460401115687124,1.3097302200475962,1.3144388324028355,1.3210310081490257,1.306283076659399,1.3432202010525995]},{"name":"Liga 3","values":[1.6380065495500835,1.6427009843566123,1.6665779239180396,1.6553976101200147,1.6710179469309638,1.5631874133983774,1.6247483199482262,1.6032174436566506,1.5444931543728424,1.5843260311923169,1.530200453598779,1.5507708562485691]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,05 | 0,08 | 335 |
| ohne Ausbau | 1,03 | 0,01 | 1779 |

K10, K32 Tabellenplatz minus üblicher Platz desselben Budgetrangs (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | -0,1 (279 Fälle) | 0,2 (280 Fälle) | 0,7 (275 Fälle) |
| Konzern | 0,1 (151 Fälle) | 0,2 (25 Fälle) | – (0 Fälle) |
| Mäzen | 0,6 (129 Fälle) | -0,1 (146 Fälle) | -0,5 (149 Fälle) |
| Ausbildung | -0,7 (46 Fälle) | -0,2 (92 Fälle) | -0,1 (228 Fälle) |
| Aufsteiger | -1,9 (11 Fälle) | -0,3 (73 Fälle) | -0,2 (492 Fälle) |
| Bieter nüchtern | -0,0 | 0,3 | 0,1 |
| Bieter normal | -0,3 | -0,1 | 0,1 |
| Bieter hitzig | 0,6 | -0,3 | -0,4 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 29 · 351 | 18 · 255 | 13 · 105 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 14 · 1,9 · 8 | 2 · 1,0 · 1 | 0 |

