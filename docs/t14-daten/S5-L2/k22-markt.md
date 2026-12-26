# T-14 Schicht 5 – Markt, Kader und Verein

Zeilen nach `docs/t14-daten/abdeckung-schicht5.md`, ohne die erste Saison, wenn nichts anderes dasteht. „Ohne Ziel“ heißt: nur beobachten. Unter 20 Fällen steht statt der Ampel „zu wenige Fälle“; Verlaufszeilen sind nur grün, wenn auch mindestens drei von vier Welten passen.

## Basis

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund, warum ein Platz offen blieb (je Platz einmal) | Budget 75,3 %; Budget 75,3 % von 35473 | nicht „Budget“ | rot |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 41,4 % von 27785 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,1 / 0,3 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 228 | 69 | 27 |
| Spitze (oberste 15 %) | 491 | 148 | 55 |
| Stamm | 254 | 74 | 28 |
| Ergänzung (untere 30 %) | 55 | 21 | 14 |
| höchstes Gehalt je Verein | 623 | 193 | 71 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 81 / 18 / 0 | 76 / 23 / 1 | 79 / 20 / 0 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 73 / 22 / 5 | 72 / 23 / 5 | 72 / 23 / 5 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 25,2 (grün, 1.232 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 11,6 (rot, 1.232 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | 80 bis 100 | 65,4 (rot, 26 Fälle) | 63,6 (rot, 33 Fälle) | 38,5 (rot, 26 Fälle) | A13, E5; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
| 15 % mehr Spielerbudget bringen so viel Stärke (Pkt) | mind. 0.3 | 0,25 (rot) | 0,22 (rot) | 0,15 (rot) | A6, E2; aus allen Vereinen der Liga abgelesen |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,02 (grün, schlechteste Welt 0,92) | 0,98 (grün, schlechteste Welt 0,87) | 1,11 (grün, schlechteste Welt 1,22) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,01 (grün, schlechteste Welt 0,91) | 0,98 (grün, schlechteste Welt 0,90) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt (×) | 0.8 bis 1.25 | 1,05 (grün, schlechteste Welt 1,37) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,03 (grün, schlechteste Welt 1,08) | 1,00 (grün, schlechteste Welt 0,91) | 1,13 (grün, schlechteste Welt 1,23) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,07 (grün, schlechteste Welt 1,16) | 1,03 (grün, schlechteste Welt 1,11) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger (×) | 0.8 bis 1.25 | 1,01 (grün, schlechteste Welt 1,16) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | 0,78 (gelb, schlechteste Welt 0,71) | 0,89 (grün, schlechteste Welt 0,80) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | – (keine Daten) | – (keine Daten) | 1,27 (gelb, schlechteste Welt 1,51) | A20, E7 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,20 (grün, schlechteste Welt 1,40) | 1,16 (grün, schlechteste Welt 1,26) | – (keine Daten) | A20, E7 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer (×) | 0.8 bis 1.25 | 1,12 (grün, schlechteste Welt 1,20) | – (keine Daten) | – (keine Daten) | A20, E7 |
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1 (grün, 23.867 Fälle) | 1 (grün, 22.666 Fälle) | 1 (grün, 37.156 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,03 (Info, 22.254 Fälle) | 1,03 (Info, 20.982 Fälle) | 1,01 (Info, 34.427 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 11,2 (grün, 23.867 Fälle) | 13,1 (grün, 22.666 Fälle) | 16,4 (grün, 37.156 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | 98,7 (grün, 1.232 Fälle) | 98,2 (grün, 1.232 Fälle) | 96,2 (gelb, 2.288 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 85 bis 100 | 78,0 (rot, 1.232 Fälle) | 81,7 (gelb, 1.232 Fälle) | 74,2 (rot, 2.288 Fälle) | K7 |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1.5 | 1,20 (grün, 1.232 Fälle) | 1,66 (gelb, 1.232 Fälle) | 1,62 (gelb, 2.288 Fälle) | K10, K32 d |
| Vereine mit Notplan unter Klassenerhalt je 14 Vereine | höchstens 1 | 0,82 (grün, 1.232 Fälle) | 0,53 (grün, 1.232 Fälle) | 0,39 (grün, 2.288 Fälle) | K11 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,00 (grün, 1.232 Fälle) | 0,99 (grün, 1.232 Fälle) | 0,99 (grün, 2.288 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0,84 (rot, 1.232 Fälle) | 0,84 (rot, 1.232 Fälle) | 0,79 (rot, 2.288 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | -1,87 (grün, 227 Fälle) | -3,85 (grün, 284 Fälle) | -8,43 (grün, 301 Fälle) | K18; kleiner ist erlaubt |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | 63,7 (grün, 454 Fälle) | 86,8 (grün, 295 Fälle) | 74,4 (grün, 156 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | 3,12 (grün, 289 Fälle) | 2,19 (grün, 256 Fälle) | 2,10 (grün, 116 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0,24 (grün, 1.232 Fälle) | 0,33 (grün, 1.232 Fälle) | 0,11 (grün, 2.288 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | 100 (grün, 88 Fälle) | 92,0 (grün, 88 Fälle) | K25 a |
| Absteiger: belegte Plätze am 1. September | 24 bis 25 | – | 24,4 (grün, 88 Fälle) | 23,7 (gelb, 88 Fälle) | K25 b |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | 1,22 (gelb) | 2,58 (rot) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | 10,2 (grün, 88 Fälle) | 26,1 (rot, 88 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | 0,97 (grün, 88 Fälle) | 0,94 (grün, 88 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | 0,94 (grün, 88 Fälle) | 0,95 (grün, 88 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,76 (grün, 4.601 Fälle) | 0,75 (grün, 5.273 Fälle) | 0,75 (grün, 8.365 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | 14,0 (grün, 1.232 Fälle) | 15,3 (grün, 1.232 Fälle) | 9,47 (grün, 2.112 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | 0,45 (grün, 1.232 Fälle) | 0,53 (grün, 1.232 Fälle) | 0,29 (grün, 2.112 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | 1,06 (grün, 1.232 Fälle) | 2,11 (grün, 1.232 Fälle) | 0,19 (grün, 2.112 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | 38,2 (Info, 21.334 Fälle) | 33,6 (Info, 19.937 Fälle) | 35,1 (Info, 33.246 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 8,87 (grün, 23.867 Fälle) | 9,88 (grün, 22.666 Fälle) | 10,6 (grün, 37.156 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 0,94 (grün, 23.867 Fälle) | 0,84 (grün, 22.666 Fälle) | 0,44 (grün, 37.156 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | höchstens 1 | 0,01 (grün, 21.961 Fälle) | 0,06 (grün, 21.933 Fälle) | 0,11 (grün, 35.141 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | 20,7 (Info, 21.961 Fälle) | 46,1 (Info, 21.933 Fälle) | 60,3 (Info, 35.141 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 2,10 (grün, 1.232 Fälle) | 2,99 (grün, 1.232 Fälle) | 3,46 (gelb, 2.288 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0,39 (grün) | 0,03 (grün) | 0,03 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | 4,88 (grün, schlechteste Welt 4) | 7,88 (grün, schlechteste Welt 7,50) | – | K37 b; braucht 10 gezählte Saisons |
| Abschlüsse ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 28,8 (rot, 12.448 Fälle) | 40,8 (gelb, 495 Fälle) | 0 (zu wenige Fälle, 3 Fälle) | K39 a; Grenze unsicher (E13) |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | 4,44 (grün, 1.232 Fälle) | 3,02 (grün, 1.232 Fälle) | 2,29 (grün, 2.288 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 0,22 (grün) | 1,09 (gelb) | 1,30 (rot) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | 3,39 (Info) | 2,32 (Info) | 3,84 (Info) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | 4,11 (Info, 320 Fälle) | 1,89 (Info, 320 Fälle) | 1,50 (Info, 320 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | 11,2 (Info, 1.232 Fälle) | 19,8 (Info, 1.232 Fälle) | 38,9 (Info, 2.288 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | 0,28 (Info, 17.060 Fälle) | 0,34 (Info, 18.112 Fälle) | 0,33 (Info, 31.453 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,96 (grün, schlechteste Welt 0,90) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,14 (gelb, schlechteste Welt 1,24) | K4 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,85 (gelb, schlechteste Welt 0,79) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,09 (gelb, schlechteste Welt 1,19) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,96 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 0,96 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,07 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,00 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,86 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,08 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 0,87 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 1,04 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 0,32 (grün) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 0,26 (grün, 169.359 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 36,5 (Info, 88 Fälle) | L28; kein Platz 0, zu teuer 3213 |
| Stichtage ohne Zusage (%) | höchstens 10 | 2,47 (grün, 85.811 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 0,75 (grün, 4.752 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 0,07 (Info, 3.559 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,28 (Info, 4.752 Fälle) | K31 d; niemand Bezahlbares da |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 1,31 (Info, 115 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0 (Info, 0 Fälle) | O-120 |
| Unter der Kontountergrenze: Saisons in Folge | höchstens 2 | 2,20 (gelb, 838 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 20 | 65,8 (rot) | L4; Ausland zählt mit |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 20,2 (Info, 1.775 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 1.5 | 1,63 (gelb) | A21, E8; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 1,80 (rot, schlechteste Welt 2,11) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 5.184 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | 0 (grün, 3.249 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | 0 (grün, 17.757 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | 0 (grün, 686 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 0 (grün, 12.477 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 21.654 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 16.608 Fälle) | K25 f, L29; geprüft: 16608, davon nach der Hauptrunde 2441 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | 0 (grün, 3.581 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | 0 (grün, 421 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 247.536 Fälle) | A12 |

### Sparstufen

| Kennzahl | Liga | Anteil (%) | Ziel | Urteil | Zeile |
|---|---|---|---|---|---|
| Vereinsmonate in Sparstufe 1 oder höher | Liga 1 | 18,5 | höchstens 25 | grün | K33 c, E13; ohne K-22 1 % |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 2 | 29,6 | höchstens 35 | grün | K33 c, E13; ohne K-22 8 % |
| Vereinsmonate in Sparstufe 1 oder höher | Liga 3 | 43,9 | höchstens 40 | gelb | K33 c, E13; ohne K-22 24 % |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 1 | 2,2 | höchstens 5 | grün | K13; ohne K-22 0 % |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 2 | 3,5 | höchstens 10 | grün | K13; ohne K-22 1 % |
| Vereinsmonate in Sparstufe 2 oder höher | Liga 3 | 8,3 | höchstens 10 | grün | K13; ohne K-22 5 % |

`k22-aus` setzt alle Stellwerte auf den Stand vor K-22. Ohne Schalter bleiben auch dort neu: Klauseln wirken, sobald Auf- oder Abstieg feststeht, auch auf Vorverträge (L28, L58); vorher erst am 1. August; neu gemischte Spielstile der KI (O-114); nach einem Gehaltsverzicht gilt in Planung und Abfindung das volle Gehalt (B-48, B-49); Abstiegsgefahr gilt auch nach der Hauptrunde bis zur Entscheidung (L29, B-44); Sponsoren der Auf- und Absteiger nach der neuen Liga (L42); Hochrechnung des Kontos (bestimmt die Sparstufe): Prämie der Mannschaft und Sommerlager eingerechnet (L60), Playoff-Heimspiele nach der Chance je Runde (L65); Neue Frist eines Spielers, wenn die alte ohne offenes Angebot verstrichen ist; abgebrochene Gespräche gelten für Ausgelaufene über den Sommer weiter (L26); Startpreise stehen schon vor der ersten Planung der Startwelt.

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 | Welt 5 | Welt 6 | Welt 7 | Welt 8 |
|---|---|---|---|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 2,99 | 3,32 | 3,26 | 2,82 | 2,93 | 3,49 | 3,72 | 3,67 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 2,33 | 2,28 | 2,36 | 2,39 | 2,38 | 2,29 | 2,42 | 2,66 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 2,69 | 2,68 | 2,80 | 2,59 | 2,60 | 3,02 | 2,75 | 2,80 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 4,00 | 4,10 | 3,70 | 3,71 | 3,92 | 4,47 | 4,67 | 4,33 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,34 | 2,75 | 3,03 | 3,05 | 2,84 | 2,87 | 3,21 | 3,42 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 4,58 | 4,72 | 5,23 | 4,69 | 4,50 | 6,48 | 4,41 | 4,88 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 1 | 44,12 | 21,73 | 32,44 | 29,71 | -20,05 | 34,23 | 79,28 | 42,74 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 2 | 37,84 | 29,27 | 32,76 | 33,47 | -13,22 | -13,31 | 39,35 | -3,98 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 3 | 13,88 | 9,66 | -8,31 | -0,42 | 8,82 | -5,87 | 13,87 | -20,77 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 1 | 73,45 | 15,82 | 38,16 | 16,10 | -26,79 | 25,50 | 72,57 | 54,22 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 2 | 30,84 | 29,40 | -3,61 | 26,97 | -26,73 | -5,26 | -1,75 | -28,69 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 3 | -11,20 | 0,68 | -10,81 | -7,25 | 21,25 | -9,97 | 6,07 | -40,20 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | -0,71 | -3,17 | -8,03 | 1,02 | -5,56 | -5,09 | -2,43 | -4,94 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | 3,02 | -0,51 | -4,82 | 0,73 | -4,75 | -1,57 | 1,85 | -4,08 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | 1,17 | -3,94 | -7,21 | -2,96 | -4,86 | -4,44 | -0,14 | 0,47 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,92 | 1,04 | 1,02 | 0,93 | 1,07 | 1,03 | 1,11 | 1,04 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,87 | 1,10 | 0,93 | 0,97 | 0,90 | 1,01 | 1,06 | 1,03 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | 1,14 | 1,09 | 1,04 | 1,01 | 1,21 | 1,15 | 1,06 | 1,22 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 0,96 | 0,93 | 1,03 | 0,91 | 1,08 | 1,11 | 1,06 | 1,02 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | 0,90 | 0,99 | 0,94 | 0,96 | 0,91 | 1,09 | 1,01 | 1,00 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | 1,01 | 0,91 | 1,01 | 1,00 | 1,05 | 0,88 | 1,37 | 1,13 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,00 | 1,07 | 0,99 | – | – | 1,04 | 1,08 | 0,99 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,94 | 1,14 | 0,91 | 1,05 | 0,91 | 1,02 | 1,03 | 0,98 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | 1,23 | 1,12 | 1,01 | 1,09 | 1,22 | 1,16 | 1,03 | 1,16 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 1,04 | 1,04 | 1,13 | 1,02 | 1,16 | 1,09 | 1,03 | 1,01 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | 0,98 | 1,11 | 1,03 | 1,07 | 0,98 | 1,07 | 0,98 | 0,99 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | 0,95 | 0,94 | 1,16 | 0,91 | 1,15 | 1,01 | 0,96 | 1,03 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | 0,86 | 0,82 | 0,74 | 0,82 | 0,71 | 0,72 | 0,81 | 0,78 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | 1,13 | 0,80 | 0,82 | 0,86 | 0,96 | 0,82 | 0,81 | 0,93 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,15 | – | – | 1,13 | 0,93 | – | 1,14 | 1,17 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | 1,51 | 1,23 | 1,16 | 1,18 | 1,25 | 1,35 | 1,14 | 1,39 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,09 | 1,15 | 1,17 | 1,16 | 1,40 | 1,17 | 1,19 | 1,27 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | 1,02 | 1,22 | 1,07 | 1,22 | 1,17 | 1,15 | 1,13 | 1,26 |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | 1,14 | 0,97 | 1,17 | 1,03 | 1,20 | 1,16 | 1,11 | 1,15 |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – | – | – | – | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | 5,00 | 6,00 | 5,00 | 4,50 | 4,00 | 5,00 | 4,00 | 5,50 |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | 7,50 | 8,00 | 7,50 | 7,50 | 8,00 | 8,50 | 8,00 | 8,00 |
| Preisabstand der Spielergruppen (A18 c) | alle | 1,86 | 1,86 | 1,64 | 2,11 | 1,66 | 2,08 | 1,66 | 1,95 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,92 | 0,90 | 0,92 | 1,00 | 1,02 | 0,98 | 0,96 | 0,96 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,24 | 1,14 | 1,18 | 1,05 | 1,00 | 1,13 | 1,15 | 1,22 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 0,81 | 0,79 | 0,86 | 0,88 | 0,94 | 0,87 | 0,85 | 0,80 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,07 | 1,19 | 1,08 | 1,18 | 1,02 | 1,15 | 1,01 | 1,05 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,0 / 9,1 / 2,1 | 14,1 / 9,0 / 2,1 | 13,6 / 8,6 / 2,0 |
| A14 auslaufende Verträge, die bleiben (%) | 26 | 18 | 13 |
| A15 Neuzugänge je Verein | 11,6 | 13,2 | 14,8 |
| A23 Ausländer je Verein | 9,7 | 4,7 | 2,3 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,14 | 0,99 | 0,94 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,0 | 2,4 |
| A31 Deutsche bis U23 je Verein | 5,3 | 6,4 | 5,5 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 15,6 | 0,4 | 0,0 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 45 | 100 | 100 |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 13 · 11,7 · 11,7 | 20 · 9,1 · 9,3 | 23 · 6,9 · 6,9 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | 93 | 183 | 17,3 | 13,3 | 13,1 |
| Liga 1 | Mitte | 96 | 91 | 12,9 | 12,4 | 12,3 |
| Liga 1 | vier ärmste | 95 | 13 | 5,6 | 11,4 | 11,3 |
| Liga 2 | vier reichste | 96 | 206 | 1,5 | 10,7 | 10,6 |
| Liga 2 | Mitte | 96 | 85 | 0,6 | 10,2 | 10,1 |
| Liga 2 | vier ärmste | 95 | 21 | 0,1 | 9,5 | 9,5 |
| Liga 3 | vier reichste | 96 | 168 | 0,0 | 9,2 | 9,2 |
| Liga 3 | Mitte | 96 | 64 | 0,0 | 8,6 | 8,6 |
| Liga 3 | vier ärmste | 96 | 28 | 0,0 | 7,9 | 7,9 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 17 | 21 | 10 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 6 | 9 | 14 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 3 | 3 | 2 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 nicht in der Quote: kein Passender (Fälle) | 17 | 20 | 19 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 87 | 127 | 119 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 13 | 23 | 36 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 27,9 · 17 | 39,7 · 10 | 84,9 · 9 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 18 | 30 | 44 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 194 / 77 | 206 / 52 | 357 / 65 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 36 · 1,03 | 39 · 1,01 | 70 · 0,99 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 44 · 1,04 | 37 · 1,04 | 17 · 1,07 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 20 · 1,03 | 23 · 1,06 | 13 · 1,11 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 69 · 0,98 | 63 · 0,98 | 68 · 0,99 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 22 · 1,11 | 24 · 1,08 | 22 · 1,06 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 10 · 1,23 | 13 · 1,18 | 10 · 1,12 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 31 · 50 | 37 · 56 | 32 · 51 |
| ab Stärke 12 | 29 · 45 (13325 Fälle) | 41 · 54 (556 Fälle) | 0 · 25 (4 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | 0,30 (7469) | 0,36 (7282) | 0,35 (14842) |
| 2 | 0,30 (5243) | 0,34 (5463) | 0,34 (9284) |
| 3 und mehr | 0,23 (4348) | 0,29 (5367) | 0,29 (7327) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 0,98 (22418) | 1,03 (4051) | 1,08 (3300) |
| 9 bis unter 11 | 1,03 (13668) | 1,07 (8753) | 1,08 (5786) |
| 11 bis unter 13 | 1,05 (5844) | 1,05 (6928) | 1,06 (3334) |
| ab 13 | 1,02 (3630) | 1,02 (2786) | 1,04 (1070) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,81 | 0,92 | 0,96 | 0,85 | 51,8 | 8,3 |
| 8 | 0,96 | 1,05 | 1,16 | 0,99 | 181,4 | 0,6 |
| 9 | 1,01 | 1,11 | 1,17 | 1,04 | 232,1 | 0,0 |
| 10 | 1,01 | 1,10 | 1,18 | 1,06 | 148,9 | 0,4 |
| 11 | 1,00 | 1,10 | 1,26 | 1,05 | 118,5 | 0,0 |
| 12 | 1,01 | 1,12 | 1,24 | 1,05 | 91,7 | 0,0 |
| 13 | 1,00 | 1,09 | 1,20 | 1,04 | 62,5 | 0,0 |
| 14 | 0,99 | 1,08 | 1,16 | 1,03 | 44,0 | 0,1 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.0375074775672977,1.1253020565552703,1.0729601518026568,1.0529019607843173,1.046147268408552,1.0526073345259384,1.028461538461538,1.04188472095151,1.0344642021525516,1.0265328467153276,1.0221621621621622,1.0332083333333342]},{"name":"Stärke 11","values":[1.0671859296482429,1.0698216276477148,1.037607476635514,1.088344308560678,1.0335086042065023,1.0575166508087537,1.0509897292250245,1.0488833992094866,1.047644276253549,1.0518259224219488,1.0389538171536294,1.0439356669820248]},{"name":"Stärke 13","values":[1.0554273504273508,1.0426225490196086,1.0557981651376156,1.0494339622641502,1.0362697022767073,1.0448275862068968,1.0567729831144466,1.0248423005565865,1.021905626134301,1.0348114901256742,1.0173631840796016,1.019918699186992]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 21 | 16 | 10 | 7 |
| 09 | 21 | 15 | 12 | 0 |
| 10 | 614 | 104 | 101 | 3 |
| 11 | 577 | 66 | 43 | 1 |
| 12 | 166 | 98 | 95 | 0 |
| 01 | 136 | 137 | 148 | 0 |
| 02 | 114 | 146 | 126 | 0 |
| 03 | 71 | 41 | 34 | 0 |
| 04 | 56 | 27 | 28 | 0 |
| 05 | 161 | 38 | 39 | 0 |
| 06 | 160 | 66 | 76 | 0 |
| 07 | 152 | 196 | 188 | 8 |

K39 Letzte Gebote: legt drauf / bleibt / steigt aus (%):

| Stand | nüchtern | normal | hitzig |
|---|---|---|---|
| klar vorne | 0 / 100 / 0 | 0 / 100 / 0 | 0 / 100 / 0 |
| vorne | 0 / 100 / 0 | 0 / 100 / 0 | 39 / 61 / 0 |
| knapp | 30 / 70 / 0 | 41 / 59 / 0 | 42 / 58 / 0 |
| hinten | 44 / 56 / 0 | 49 / 51 / 0 | 51 / 49 / 0 |
| klar hinten | 0 / 0 / 100 | 46 / 54 / 0 | 53 / 47 / 0 |

A26 Was den Ausschlag gegen das zweitbeste Angebot gab (%):

| Grund | Anteil |
|---|---|
| Gehalt | 41 |
| Bauchgefühl | 14 |
| Ruhe im Verein | 9 |
| Rolle | 9 |
| sportliche Aussicht | 7 |
| Treue | 6 |
| Klauseln | 5 |
| will höher spielen | 5 |
| Fans | 1 |
| Liga | 1 |
| Vertragslänge | 1 |
| Kabine | 0 |
| Abstieg in tiefere Liga | 0 |
| Aufstieg | 0 |
| bester Freund | 0 |
| Vereinsmensch | 0 |

A8, A11 Warum Plätze offen blieben (je Welt und Saison). Jeder Platz zählt je geplanter Saison einmal, mit dem letzten Grund; vergeblich gesucht wurde je Platz 15,9-mal:

| letzter Grund | Plätze |
|---|---|
| Budget | 303,5 |
| Spieler: lowball | 53,2 |
| Spieler: insulted | 19,4 |
| kein Passender | 14,5 |
| Spieler: blocked | 11,7 |
| kein Kandidat | 0,8 |
| Spieler: invalid | 0,1 |

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| lowball | 194,7 |
| insulted | 112,9 |
| Budget | 94,2 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 82,8 |
| über Einzelvertrag | 45,5 |
| invalid: keine Ausländerlizenz frei | 0,5 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Spieler: lowball | 464,8 |
| Spieler: insulted | 234,1 |
| Spieler: blocked | 213,1 |
| lowball | 194,7 |
| insulted | 112,9 |
| Budget | 94,2 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 82,8 |
| über Einzelvertrag | 45,5 |
| Spieler: invalid | 2,5 |
| invalid: keine Ausländerlizenz frei | 0,5 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 141,1 |
| Karriereende | 103,6 |
| Ausland | 14,2 |
| Regionalliga | 7,4 |
| übrige | 3,3 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 140,5 |
| eigener Nachwuchs | 47,3 |
| Neuling | 46,0 |
| neue Ausländer | 20,2 |
| Notfall-Nachwuchs | 15,2 |
| Rückkehrer | 1,2 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 141,1 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[491,551,585,605.25,605,607.375,600.125,593.125,583.5,573.75,562.5,559.875]},{"name":"9–10","values":[491,482.625,470.375,459.875,465.875,471.625,485.125,494.5,505.5,513.875,524,534.25]},{"name":"11–12","values":[246.625,253.5,250.25,242.125,235.875,228.875,225.5,222.875,218.375,213.875,212.5,212.375]},{"name":"ab 13","values":[93.875,105.125,104.875,104.625,106,106.25,107,110.75,112.5,115.25,115.125,114.375]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[844.875,878.375,870.125,852.875,845,843,838.75,837.5,839.5,837.375,836.125,838]},{"name":"Verteidiger","values":[529.125,555.375,557.75,548,539.625,538.25,539.625,539,536,536.75,536,536.75]},{"name":"Torhüter","values":[118.625,122.875,123.5,124.375,125.375,126.75,127.5,128.25,130.625,130.25,129.125,132.5]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1199.375,1243.875,1235.625,1217.25,1207,1212.875,1214.75,1217.25,1222.25,1224.625,1225.375,1235.5]},{"name":"Ausländer","values":[293.25,312.75,315.75,308,303,295.125,291.125,287.5,283.875,279.75,275.875,271.75]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[432.5,417.875,393.375,391.625,388.375,401.5,424.375,439,441,436.75,430.625,423.625]},{"name":"24–30","values":[674.375,704.375,709.125,701.375,690.875,666.625,627.375,595.875,592.75,589.25,603.625,619.125]},{"name":"ab 31","values":[385.75,434.375,448.875,432.25,430.75,439.875,454.125,469.875,472.375,478.375,467,464.5]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[24.625,41.625,37.625,30.625,29,31.375,30.25,35.375,34.625,32.5,37,31.75]},{"name":"ab Stärke 9","values":[79.875,107.75,105.875,88.25,83.25,86.875,85.125,92.125,99.25,103.5,112.875,112.125]},{"name":"freie Cheftrainer","values":[20,22,24,26,28,30,32,34,36,38,40,42]},{"name":"übrige freie Rollen","values":[48,62.625,136.25,170.875,206.125,239.75,278,317.25,360.75,398.5,429.875,469.125]}]}-->

### Vereinsführung
Ziele in % (Klassenerhalt / Pre-Playoffs / Viertelfinale / Halbfinale / Titel):

| K8, K27, K40 | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Wunschziel | 21 / 21 / 21 / 21 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel | 25 / 22 / 23 / 18 / 11 | 27 / 20 / 21 / 21 / 11 | 21 / 24 / 23 / 21 / 12 |
| endgültiges Ziel | 21 / 21 / 21 / 20 / 16 | 21 / 21 / 21 / 21 / 14 | 15 / 23 / 23 / 23 / 15 |
| Planziel im Mai: Titel je Saison | 2,0 | 1,5 | 3,3 |

K20, K36, K41 Überschuss: Lage der Vereine (%) und Geld je Verein (T€):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Lage Survive | 45 | 54 | 64 |
| Lage Win now | 27 | 21 | 15 |
| Lage Build | 20 | 17 | 16 |
| Lage Win tomorrow | 6 | 8 | 5 |
| Lage Dynastie | 3 | 0 | 0 |
| Kader: ganzer Sommer · davon im August | 224 · 13 | 42 · 5 | 6 · 2 |
| Halle und Geschäftsstelle: ganzer Sommer · davon im August | 28 · 2 | 10 · 1 | 2 · 0 |
| Nachwuchs: ganzer Sommer · davon im August | 32 · 25 | 24 · 18 | 8 · 7 |
| Prestige: ganzer Sommer · davon im August | 93 · 67 | 0 · 0 | 0 · 0 |
| K36 c Titelkandidaten außerhalb der Dynastie: Halle und Nachwuchs | 54 | 53 | 15 |
| K41 e Spielerbudget 1. September ÷ Mai | 1,00 | 1,01 | 1,03 |
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,33 | 0,40 | 0,10 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,66 | 0,36 | 0,36 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 60 | 34 | 11 |
| K34 Absteiger: Budget Mai ÷ September | – | 0,97 | 0,94 |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | 56 · 29 | 37 · 9 |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[0.9541577331527992,2.926295087141994,2.719646911882291,5.038830039648205,3.87790518765895,4.592058359903127,6.903061265807211,4.526570816676268,3.3631064593497086,2.9868152466707127,2.5560753515630554,3.7672799483921113]},{"name":"Liga 2","values":[2.002841866286696,2.7871524700791888,1.5696202151694527,2.719015789603479,3.0663603357187794,1.6246823616202188,2.3120574625865316,1.2894092313185153,1.6586101127190824,1.5183539839252118,1.7198654914801677,1.365905117036742]},{"name":"Liga 3","values":[2.075168247216748,2.3812640614596674,1.2992910333702476,1.7471227912994922,2.54989549645374,1.5185755785810713,1.0289781162362064,0.9230395004156314,2.3600308047727956,1.4201690540788436,1.2788172339505628,0.8740003205870975]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 138 von 1232 · 131 | 244 von 1232 · 59 | 889 von 2288 · 34 |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | 0,29 · 194 | 0,23 · 206 | 0,18 · 299 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 16 · 13 | 8 · 9 | 9 · 3 |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,0 · – · 88 | 0,0 · 9,4 · 88 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 6,7 · 1 · 14 | 6,0 · 1 · 14 |
| K19 a Aufhebungen je Verein und Sommer | 0,23 | 0,21 | 0,05 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 0,998 · 0,995 | 0,994 · 0,990 | 0,992 · 0,988 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | 0,0 · 34 | 0,0 · 3 | 0,0 · 3 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,0.9997991071428571,0.9983526785714285,0.9967455357142856,0.9958616071428572,0.9969464285714286,0.9978303571428571,0.9984732142857142,0.9973080357142856,0.9986339285714285,0.9990357142857142,0.9983124999999999]},{"name":"Liga 2","values":[1,0.9963839285714284,0.994736607142857,0.9951785714285712,0.9973482142857142,0.9933303571428572,0.9921249999999999,0.9931294642857142,0.9961428571428571,0.9929285714285715,0.9914419642857143,0.9904374999999999]},{"name":"Liga 3","values":[1,0.9955649038461539,0.9945264423076923,0.9918653846153846,0.9905240384615385,0.9913677884615384,0.9914110576923076,0.9913461538461538,0.9902644230769232,0.9917788461538461,0.9926225961538463,0.9939423076923078]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,-1.6386234884715982,-0.6214860454894763,1.2825523599823327,-0.46305505665810215,0.05713127094379452,0.09827499168602474,-0.8333412141778971,0.3925741320314044,1.3730454223260693,-0.5110464768161451,0.08973878035232385]},{"name":"Liga 2","values":[null,1.229450045015553,0.6811604780072904,0.9015831852992264,1.8816139480470633,0.28965539280637503,0.9588693898970511,1.5139956546106275,2.3197216747796556,1.3895913420591486,0.7172886669150143,0.6697772936163316]},{"name":"Liga 3","values":[null,4.2540032700658,2.9462915445026274,4.277247066196523,2.0728937096396884,4.16153137467067,2.3742711238890206,2.058879279590517,3.355154700345041,2.2993863311646185,2.296936130613752,2.622423984586988]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.4075535861283248,1.4762405053074295,1.528835661345686,1.5535880131777928,1.5209370468926384,1.5072957572008856,1.5131288258381634,1.4799185942722248,1.4738300147926664,1.4843375164319492,1.4894227333935657,1.4935308907622542]},{"name":"Liga 2","values":[1.5716711421961709,1.3991124999200684,1.4630008583423046,1.5361239683402272,1.2876960252841871,1.5175232874275222,1.6642533484871809,1.566010600621869,1.6276518684286132,1.6192247063137513,1.7009822645868289,1.6478987267495182]},{"name":"Liga 3","values":[1.9612673282670445,1.7643138389423543,1.7829275109942047,1.6615220677175109,1.7341720551675435,1.709699413029682,1.7057546440854066,1.6313933336399427,1.7208746914889876,1.6548191123358658,1.6635846244478187,1.6297903124506918]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.4895809532333897,1.4506853615755348,1.4805492551597905,1.501991216225931,1.4993191261068566,1.5132352673095693,1.5089236120630272,1.5146031276741199,1.5170914420297892,1.4888643227439917,1.4951540319436853,1.50014721195954]},{"name":"Liga 2","values":[1.4443228716991214,1.4202896120711803,1.3590765141723882,1.3814825578164067,1.3571064456190087,1.3606782587351745,1.3611411084476446,1.3388582772172857,1.3193211822418334,1.3237609168178426,1.3587950432080997,1.3347346917771117]},{"name":"Liga 3","values":[1.6522815523751628,1.6564505500188433,1.636729469980052,1.6568613021295164,1.6621767977643775,1.6531312857589469,1.6484301029581325,1.6249116644584862,1.6120191291657218,1.6136863419683058,1.5936816439583652,1.6198041776070509]}]}-->

K44 Das Jahr nach einem Ausbau des Nachwuchses:

|  | Spielerbudget gegen Vorjahr | Planziel (Stufen) | Fälle |
|---|---|---|---|
| mit Ausbau | 1,06 | 0,07 | 546 |
| ohne Ausbau | 1,03 | 0,05 | 3678 |

K10, K32 Tabellenplatz minus Budgetrang (negativ = besser als das Geld):

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tradition | -0,4 (603 Fälle) | 0,8 (543 Fälle) | 1,6 (585 Fälle) |
| Konzern | 1,2 (307 Fälle) | 1,5 (45 Fälle) | – (0 Fälle) |
| Mäzen | -0,4 (239 Fälle) | 0,3 (289 Fälle) | 1,1 (323 Fälle) |
| Ausbildung | -0,9 (58 Fälle) | -1,7 (233 Fälle) | -0,7 (448 Fälle) |
| Aufsteiger | -0,6 (25 Fälle) | -1,5 (122 Fälle) | -1,1 (932 Fälle) |
| Bieter nüchtern | 0,6 | -0,6 | -0,5 |
| Bieter normal | -0,3 | 0,5 | 1,0 |
| Bieter hitzig | -0,4 | 0,1 | 1,2 |

K17, K37 Mäzene und Dynastien:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 5 · 319 | 2 · 146 | 7 · 71 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 21 · 1,6 · 4 | 3 · 1,0 · 1 | 2 · 1,5 · 2 |

## k22-aus

### Immer vorlegen (E10, E4)

| Punkt | Ergebnis | Grenze | Urteil |
|---|---|---|---|
| A11 Häufigster letzter Grund, warum ein Platz offen blieb (je Platz einmal) | – | nicht „Budget“ | keine Daten |
| A26 Häufigster Grund für die Wahl zwischen zwei Angeboten | Gehalt 20,8 % von 28235 | höchstens 60 % | grün |
| A30 U23-Pflichtplätze mit Platzhaltern (Liga 1 / Liga 2) | 0,8 / 1,7 % | höchstens 5 % | grün |

Geheimtipps der Berater (A40) laufen nur beim Manager: `npx tsx scripts/t14/geheimtipps.ts`.

Gehälter (T€ je Saison) und Laufzeiten, DEL-Zahlen in `kader-markt-del.md`:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Ø Gehalt | 201 | 62 | 23 |
| Spitze (oberste 15 %) | 510 | 190 | 65 |
| Stamm | 198 | 49 | 17 |
| Ergänzung (untere 30 %) | 40 | 14 | 11 |
| höchstes Gehalt je Verein | 717 | 329 | 127 |
| neue Verträge über 1 / 2 / 3 Jahre (%) | 74 / 26 / 1 | 73 / 27 / 1 | 67 / 32 / 1 |
| Restlaufzeit im September 1 / 2 / 3+ Jahre (%) | 70 / 27 / 4 | 69 / 26 / 4 | 65 / 30 / 4 |

### Zielzeilen je Liga

| Kennzahl | Ziel | Liga 1 | Liga 2 | Liga 3 | Zeile |
|---|---|---|---|---|---|
| Spieler je Verein am 1. September | 24 bis 28 | 27,2 (grün, 1.232 Fälle) | – | – | A12; DEL, nur Liga 1 (E4) |
| Neuzugänge je Verein und Sommer | 6 bis 10 | 15,0 (rot, 1.232 Fälle) | – | – | A15; DEL, nur Liga 1 (E4) |
| Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt (%) | 80 bis 100 | 16,2 (rot, 37 Fälle) | 44,2 (rot, 77 Fälle) | 38,1 (rot, 84 Fälle) | A13, E5; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte |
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
| Abschluss ÷ Basispreis (Median) (×) | 0.9 bis 1.1 | 1,11 (gelb, 24.037 Fälle) | 1,09 (grün, 21.828 Fälle) | 1,04 (grün, 29.657 Fälle) | K1 |
| Abschluss ÷ Basispreis (Mittel), ab Saison 3 (×) | ohne Ziel | 1,12 (Info, 22.364 Fälle) | 1,10 (Info, 20.422 Fälle) | 1,07 (Info, 27.801 Fälle) | K51; Ursache zu A20 (Entscheidung 5) |
| Abschlüsse bei höchstens 80 % des Basispreises (%) | höchstens 25 | 0,48 (grün, 24.037 Fälle) | 1,04 (grün, 21.828 Fälle) | 2,52 (grün, 29.657 Fälle) | K2; dazu EARLY_EXIT_* |
| Belegte Plätze am 1. September (von 25) (%) | 97 bis 100 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K7 |
| Gerüst der nächsten Saison belegt am letzten Spieltag (%) | 85 bis 100 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K7 |
| Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps (Plätze) | höchstens 1.5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K10, K32 d |
| Vereine mit Notplan unter Klassenerhalt je 14 Vereine | höchstens 1 | 0 (grün, 1.232 Fälle) | 0 (grün, 1.232 Fälle) | 0 (grün, 2.288 Fälle) | K11 |
| Sponsorenfaktor aus dem Saisonziel (Ø) (×) | 0.97 bis 1.03 | 1,02 (grün, 1.232 Fälle) | 1,00 (grün, 1.232 Fälle) | 1,00 (grün, 2.288 Fälle) | K15 |
| Sponsorenboni geplant ÷ gebucht (×) | 0.9 bis 1.1 | 0 (rot, 1.232 Fälle) | 0 (rot, 1.232 Fälle) | 0 (rot, 2.288 Fälle) | K16 |
| Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere (Pkt) | höchstens 5 | – (keine Daten, 0 Fälle) | -1,05 (zu wenige Fälle, 2 Fälle) | -5,10 (zu wenige Fälle, 5 Fälle) | K18; kleiner ist erlaubt |
| Geplante Austausche, die vollzogen werden (%) | 50 bis 100 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K29 a |
| Austausch: Stärkegewinn auf dem Platz (Ø) (Pkt) | mind. 1 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K29 b (K19 b: ab 0,5) |
| Abfindungen für Austausche an den Personalkosten (%) | höchstens 2 | 0 (grün, 1.232 Fälle) | 0 (grün, 1.232 Fälle) | 0 (grün, 2.288 Fälle) | K19 c |
| Absteiger, deren Gehälter im Mai ins neue Budget passen (%) | 80 bis 100 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K25 a |
| Absteiger: belegte Plätze am 1. September | 24 bis 25 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K25 b |
| Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | – | – (keine Daten) | – (keine Daten) | K31 d; im Mittel aller Vereine verdeckt (S5-L1) |
| Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr (%) | höchstens 20 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K25 d |
| Absteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K34 |
| Aufsteiger: Spielerbudget im Mai ÷ am 1. September (×) | 0.7 bis 1.1 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – | K34 |
| Abschlüsse je Gebot ab November: letzte drei gegen den Rest (×) | mind. 0.5 | 0,77 (grün, 7.929 Fälle) | 0,82 (grün, 7.569 Fälle) | 0,77 (grün, 9.004 Fälle) | K26 |
| Endgültiges Saisonziel unter dem Planziel (%) | höchstens 30 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K27 b; gegen das im Mai verkündete Ziel |
| Vertrauensabzug für verfehltes Planziel (Ø je Verein) (Pkt) | höchstens 1.5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K28 |
| Vereine mit 6 oder mehr Punkten Abzug für das Planziel (%) | höchstens 10 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K28 |
| Zusagen über dem „bis“ des Platzes (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K31 c; erlaubt für bessere Spieler (L47) |
| Zusagen mehr als 25 % über dem Marktpreis des Spielers (%) | höchstens 15 | 2,85 (grün, 24.037 Fälle) | 4,08 (grün, 21.828 Fälle) | 4,04 (grün, 29.657 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Zusagen über dem doppelten Marktpreis (%) | höchstens 1 | 0,30 (grün, 24.037 Fälle) | 0,37 (grün, 21.828 Fälle) | 0,10 (grün, 29.657 Fälle) | K31 c, S5-L1 Entscheidung 5 |
| Neue Verträge über 20 % des Spielerbudgets (%) | höchstens 1 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4) |
| Höchstes neues Einzelgehalt vom Spielerbudget (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K32 e; größter Einzelfall des Laufs |
| Anträge in der Saison vom Umsatz (%) | höchstens 3 | 0,28 (grün, 1.232 Fälle) | 0,79 (grün, 1.232 Fälle) | 1,97 (grün, 2.288 Fälle) | K33 b |
| Dynastien zugleich (Ø) | höchstens 1 | 0 (grün) | 0 (grün) | 0 (grün) | K37 a |
| Verschiedene Meister in 10 Saisons (K-22) | mind. 3 / mind. 5 | 5,63 (grün, schlechteste Welt 4) | 7,81 (grün, schlechteste Welt 6,50) | – | K37 b; braucht 10 gezählte Saisons |
| Abschlüsse ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3 (%) | 50 bis 100 | 34,8 (rot, 11.867 Fälle) | 40,1 (gelb, 955 Fälle) | 100 (zu wenige Fälle, 1 Fälle) | K39 a; Grenze unsicher (E13) |
| Geld ohne Verwendung am 1. September vom Spielerbudget (%) | höchstens 5 | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | K41 b, K20, E1 |
| Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison | höchstens 1 | 0 (grün) | 0 (grün) | 0 (grün) | K42 a |
| Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale | ohne Ziel | – (keine Daten) | – (keine Daten) | – (keine Daten) | A17, L62 |
| Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3 (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit |
| Vereine mit offenem Fehlbetrag am 1. September (%) | ohne Ziel | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | – (keine Daten, 0 Fälle) | N3, L32 |
| Neuzugänge: gesehene minus echte Stärke (Ø) (Pkt) | ohne Ziel | 0,29 (Info, 18.325 Fälle) | 0,33 (Info, 16.611 Fälle) | 0,33 (Info, 23.680 Fälle) | N1 |

### Zielzeilen der ganzen Welt

| Kennzahl | Ziel | Wert | Zeile |
|---|---|---|---|
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 0,60 (rot, schlechteste Welt 0,53) | K4 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,75 (rot, schlechteste Welt 1,87) | K4 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,09 (gelb, schlechteste Welt 1,15) | K4 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 | 0.9 bis 1.1 | 1,32 (rot, schlechteste Welt 1,42) | K4 |
| Spieler, Stürmer: letzte Saison ÷ Saison 3 | ohne Ziel | 1,01 (Info) | K4, N5 |
| Spieler, Verteidiger: letzte Saison ÷ Saison 3 | ohne Ziel | 1,05 (Info) | K4, N5 |
| Spieler, Torhüter: letzte Saison ÷ Saison 3 | ohne Ziel | 1,13 (Info) | K4, N5 |
| Spieler, Deutsche: letzte Saison ÷ Saison 3 | ohne Ziel | 1,05 (Info) | K4, N5 |
| Spieler, Ausländer: letzte Saison ÷ Saison 3 | ohne Ziel | 0,96 (Info) | K4, N5 |
| Spieler, bis 23: letzte Saison ÷ Saison 3 | ohne Ziel | 1,09 (Info) | K4, N5 |
| Spieler, 24–30: letzte Saison ÷ Saison 3 | ohne Ziel | 1,07 (Info) | K4, N5 |
| Spieler, ab 31: letzte Saison ÷ Saison 3 | ohne Ziel | 0,88 (Info) | K4, N5 |
| Wechsel in tiefere Ligen: Spieler ab 12,5 unter 30 je Welt und Sommer | höchstens 1 | 4,19 (rot) | A27, E9 |
| Gebote, die am 1. August verfallen (%) | höchstens 5 | 7,62 (rot, 151.891 Fälle) | K31 b |
| Gebote, die die KI nach dem Maiplan zurückzieht, je Saison | ohne Ziel | 0 (Info, 88 Fälle) | L28; kein Platz 0, zu teuer 0 |
| Stichtage ohne Zusage (%) | höchstens 10 | 29,5 (rot, 107.195 Fälle) | K47 b; Grenze unsicher (E13) |
| Vom Saisonwechsel zugeteilte Spieler je Verein | höchstens 1 | 2,37 (rot, 4.752 Fälle) | K31 d |
| Zugeteilt ohne offenen Platz im Plan, je Verein | ohne Ziel | 2,37 (Info, 11.240 Fälle) | K31 d |
| Notfall-Nachwuchs am Saisonwechsel, je Verein | ohne Ziel | 0,56 (Info, 4.752 Fälle) | K31 d; niemand Bezahlbares da |
| Vereine, deren Konto die Saison mit mehr als 8 % vom Umsatz im Minus beendet, je Saison | ohne Ziel | 0,31 (Info, 27 Fälle) | O-120 |
| Sanierungsfälle je Saison | ohne Ziel | 0 (Info, 0 Fälle) | O-120 |
| Unter der Kontountergrenze: Saisons in Folge | höchstens 2 | 2,11 (gelb, 502 Fälle) | K13; am Laufende offene Fälle zählen mit, so lang sie sind |
| Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison | höchstens 20 | 14,0 (grün) | L4; Ausland zählt mit |
| Abgänge ohne Angebot, die den Basispreis senken, je Welt und Saison | ohne Ziel | 0 (Info, 0 Fälle) | K51 |
| Torhüter: Wirkung je € Forderung (Basispreis) gegen Stürmer, ab Saison 3 (×) | höchstens 1.5 | 0,86 (grün) | A21, E8; nicht das bezahlte Gehalt |
| Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung (×) | 1 bis 1.5 | 4,66 (rot, schlechteste Welt 15,6) | A18 c |
| Vereine über der Ausländergrenze am 1. September (Fälle) | 0 Verstöße | 0 (grün, 5.184 Fälle) | A23; Aufgebot je Spiel: Dauerprüfungen in t10.md |
| Zuteilung am Saisonwechsel über dem „bis“ des Platzes (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K31 d |
| Mehrjahresverträge über dem dauerhaften Geld (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K32 f |
| Rückkehr zum Verein für die Saison nach einer Aufhebung (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K19 d |
| 5-Sterne-Talente ohne Verein verschwunden (Fälle) | 0 Verstöße | 7 (rot, 10.014 Fälle) | K5; geprüft: alle Talente eines Sommers |
| Ungültige Ligaverträge nach dem 1. August (Fälle) | 0 Verstöße | 0 (grün, 21.194 Fälle) | K25 e |
| Neue Gebote ohne Ligavertrag aus Abstiegsgefahr (Fälle) | 0 Verstöße | 0 (grün, 8.673 Fälle) | K25 f, L29; geprüft: 8673, davon nach der Hauptrunde 3857 |
| Planziel mehr als 0,5 über der wirklichen Stärke (ohne Klassenerhalt) (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K45 |
| Austausch: alter und neuer Spieler am 31. Juli beide unter Vertrag (Fälle) | 0 Verstöße | – (keine Daten, 0 Fälle) | K48 |
| Vereinswochen unter der Mindestbesetzung (Fälle) | 0 Verstöße | 0 (grün, 247.536 Fälle) | A12 |

### Verlaufszeilen je Welt

| Kennzahl | Liga | Welt 1 | Welt 2 | Welt 3 | Welt 4 | Welt 5 | Welt 6 | Welt 7 | Welt 8 |
|---|---|---|---|---|---|---|---|---|---|
| Etat, reichster zu ärmstem Verein | Liga 1 | 4,09 | 3,92 | 3,64 | 3,57 | 4,26 | 4,61 | 4,37 | 4,37 |
| Etat, reichster zu ärmstem Verein | Liga 2 | 3,11 | 2,56 | 3,23 | 2,31 | 2,36 | 2,19 | 2,53 | 2,17 |
| Etat, reichster zu ärmstem Verein | Liga 3 | 3,28 | 3,07 | 3,07 | 3,71 | 3,76 | 3,67 | 3,44 | 3,05 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 1 | 4,26 | 3,33 | 3,46 | 3,94 | 3,06 | 4,09 | 4,52 | 4,60 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 2 | 3,76 | 3,49 | 4,04 | 3,45 | 3,76 | 3,26 | 4,38 | 3,59 |
| Spielergehälter, reichster zu ärmstem Verein | Liga 3 | 5,72 | 5,75 | 5,08 | 5,47 | 5,66 | 6,06 | 5,61 | 5,65 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 1 | 33,85 | 75,18 | 62,82 | 25,93 | 100,75 | 157,07 | -4,83 | 135,86 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 2 | 60,85 | 26,38 | 49,86 | -20,94 | 17,93 | 47,50 | -16,34 | -25,17 |
| Spreizung der Etats, letzte Saison gegen Saison 3 | Liga 3 | 77,35 | 32,36 | -5,44 | 99,01 | 51,26 | 48,28 | 66,81 | 17,78 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 1 | -29,46 | 11,53 | -15,06 | -19,85 | 86,25 | 78,49 | -71,96 | 73,87 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 2 | 21,76 | 28,72 | 46,45 | 32,35 | 38,94 | 109,38 | 102,42 | -38,75 |
| Spreizung der Spielergehälter, letzte Saison gegen Saison 3 | Liga 3 | -0,54 | 92,75 | 23,55 | 19,46 | 91,17 | 23,88 | 92,57 | -19,11 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 1 | 35,86 | 21,70 | 81,64 | 23,57 | 23,61 | 27,29 | 62,76 | 51,61 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 2 | 6,70 | -1,51 | 58,87 | 18,08 | -4,56 | 22,74 | -18,56 | -5,90 |
| Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons | Liga 3 | 21,22 | 2,57 | -22,86 | -32,07 | 29,59 | -10,79 | -4,54 | -3,82 |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 1 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 2 | – | – | – | – | – | – | – | – |
| Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer | Liga 3 | – | – | – | – | – | – | – | – |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 1 | 8,00 | 4,50 | 6,00 | 4,00 | 5,50 | 5,00 | 5,00 | 7,00 |
| Verschiedene Meister in 10 Saisons (K-22) | Liga 2 | 7,50 | 8,50 | 6,50 | 7,00 | 7,00 | 8,50 | 8,50 | 9,00 |
| Preisabstand der Spielergruppen (A18 c) | alle | 7,39 | 6,91 | 6,13 | 15,58 | 5,70 | 5,58 | 5,93 | 13,43 |
| Spieler der Stärke 7–8: letzte Saison ÷ Saison 3 (K4) | alle | 0,55 | 0,57 | 0,64 | 0,64 | 0,64 | 0,60 | 0,53 | 0,63 |
| Spieler der Stärke 9–10: letzte Saison ÷ Saison 3 (K4) | alle | 1,80 | 1,85 | 1,74 | 1,60 | 1,60 | 1,82 | 1,87 | 1,70 |
| Spieler der Stärke 11–12: letzte Saison ÷ Saison 3 (K4) | alle | 1,12 | 1,09 | 1,11 | 1,15 | 1,12 | 1,02 | 1,12 | 1,01 |
| Spieler der Stärke ab 13: letzte Saison ÷ Saison 3 (K4) | alle | 1,34 | 1,36 | 1,25 | 1,42 | 1,41 | 1,26 | 1,18 | 1,35 |

### Kader (ohne Ziel)

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A12 Stürmer / Verteidiger / Torhüter | 14,6 / 10,0 / 2,5 | 14,6 / 9,7 / 2,5 | 14,5 / 9,3 / 2,3 |
| A14 auslaufende Verträge, die bleiben (%) | 21 | 20 | 14 |
| A15 Neuzugänge je Verein | 15,0 | 14,8 | 15,4 |
| A23 Ausländer je Verein | 10,1 | 5,2 | 3,0 |
| A23 Gehalt Ausländer ÷ Deutsche, Stärke 10–12 | 1,50 | 1,73 | 1,63 |
| A28 Spieler über der Entwicklungsgrenze der Liga je Verein | 0,0 | 0,5 | 7,2 |
| A31 Deutsche bis U23 je Verein | 5,9 | 7,5 | 8,6 |
| A18 Stars ab 13 beim stärksten Verein (Ø je Saison) | 15,1 | 3,4 | 1,4 |
| A18 Anteil der drei Vereine mit den meisten Stars (%) | 37 | 55 | 84 |
| K21 Staff am Gehalt (%) · Können Ø · Cheftrainer | 15 · 11,6 · 11,6 | 22 · 9,0 · 9,1 | 26 · 6,7 · 6,7 |

### Reiche, mittlere und kleine Vereine (K38, ab Saison 3)

| Liga | Gruppe | Budget genutzt (%) | Konto ÷ Obergrenze (%) | Spieler ab 12 je Verein | Stärke geplant | Stärke im September |
|---|---|---|---|---|---|---|
| Liga 1 | vier reichste | – | 721 | 18,3 | – | 13,1 |
| Liga 1 | Mitte | – | 426 | 14,6 | – | 12,6 |
| Liga 1 | vier ärmste | – | 135 | 8,2 | – | 11,7 |
| Liga 2 | vier reichste | – | 323 | 4,0 | – | 11,0 |
| Liga 2 | Mitte | – | 252 | 2,5 | – | 10,6 |
| Liga 2 | vier ärmste | – | 203 | 1,7 | – | 10,2 |
| Liga 3 | vier reichste | – | 413 | 1,0 | – | 9,7 |
| Liga 3 | Mitte | – | 169 | 0,4 | – | 9,3 |
| Liga 3 | vier ärmste | – | 39 | 0,0 | – | 8,4 |

### Abgänge und Ausfälle in der Saison

| je Liga und Saison | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| A13 Stammspieler geht: ersetzt (Fälle im ganzen Lauf) | 6 | 34 | 32 |
| A13 Stammspieler geht: zu teuer (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 Stammspieler geht: abgelehnt (Fälle im ganzen Lauf) | 0 | 0 | 0 |
| A13 Stammspieler geht: kein Versuch (Fälle im ganzen Lauf) | 31 | 43 | 52 |
| A13 nicht in der Quote: kein Passender (Fälle) | 0 | 0 | 0 |
| A13 nicht in der Quote: nach Wechselschluss (Fälle) | 64 | 143 | 228 |
| A13 nicht in der Quote: Sparstufe (Fälle) | 1 | 3 | 27 |
| K33 lange Ausfälle von Stammspielern · davon Ersatz in 4 Wochen (%) | 25,8 · 21 | 38,3 · 17 | 80,8 · 16 |
| K33 Vereinsmonate in Eskalationsstufe 1 oder höher (%) | 1 | 8 | 24 |

### Markt

| Verpflichtungen und Verlängerungen | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Neuzugänge / Verlängerungen je Saison | 208 / 65 | 189 / 59 | 269 / 68 |
| K32 nüchtern: Vereine (%) · Abschluss ÷ Basispreis | 30 · 1,11 | 28 · 1,06 | 55 · 1,03 |
| K32 normal: Vereine (%) · Abschluss ÷ Basispreis | 44 · 1,11 | 42 · 1,11 | 30 · 1,10 |
| K32 hitzig: Vereine (%) · Abschluss ÷ Basispreis | 26 · 1,13 | 30 · 1,12 | 16 · 1,12 |
| K39 1 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 61 · 1,12 | 61 · 1,10 | 65 · 1,05 |
| K39 2 Bieter: Anteil (%) · Abschluss ÷ Basispreis | 15 · 1,10 | 16 · 1,09 | 13 · 1,07 |
| K39 3 oder mehr Bieter: Anteil (%) · Abschluss ÷ Basispreis | 24 · 1,12 | 22 · 1,11 | 22 · 1,11 |

K39 a Abschlüsse mit mindestens zwei Bietern (%): wer am Ende noch dabei war · alle, auch Ausgestiegene:

|  | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| alle Abschlüsse | 39 · 38 | 39 · 38 | 35 · 34 |
| ab Stärke 12 | 35 · 35 (12598 Fälle) | 39 · 39 (986 Fälle) | 100 · 100 (1 Fälle) |

N1 Blick der KI: gesehene minus echte Stärke der Neuzugänge (Fälle). Über 0 = überschätzt:

| Bieter | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| 1 | 0,33 (10474) | 0,35 (9213) | 0,35 (14581) |
| 2 | 0,29 (3154) | 0,33 (3181) | 0,33 (3481) |
| 3 und mehr | 0,21 (4697) | 0,27 (4217) | 0,29 (5618) |

K32 b Gehalt ÷ Basispreis nach Stärke und Bietertyp (Fälle, alle Ligen):

| Stärke | nüchtern | normal | hitzig |
|---|---|---|---|
| 7 bis unter 9 | 1,00 (8800) | 1,03 (5722) | 1,03 (2964) |
| 9 bis unter 11 | 1,07 (12008) | 1,13 (12823) | 1,13 (8616) |
| 11 bis unter 13 | 1,12 (3876) | 1,13 (7673) | 1,14 (5380) |
| ab 13 | 1,14 (2401) | 1,13 (2579) | 1,14 (1892) |

K51 Abschluss ÷ Basispreis nach Stärke und Zahl der Bieter (alle Ligen):

| Stärke | 1 Bieter | 2 Bieter | 3 und mehr | alle | Abschlüsse je Saison | Abgänge ohne Angebot je Saison |
|---|---|---|---|---|---|---|
| 7 | 0,92 | 0,90 | 0,93 | 0,92 | 22,6 | 0,0 |
| 8 | 1,00 | 0,98 | 1,02 | 1,00 | 91,5 | 0,0 |
| 9 | 1,06 | 1,06 | 1,09 | 1,07 | 226,3 | 0,0 |
| 10 | 1,13 | 1,11 | 1,13 | 1,13 | 183,6 | 0,0 |
| 11 | 1,13 | 1,12 | 1,13 | 1,13 | 129,4 | 0,0 |
| 12 | 1,13 | 1,12 | 1,15 | 1,13 | 94,6 | 0,0 |
| 13 | 1,13 | 1,12 | 1,14 | 1,13 | 64,5 | 0,0 |
| 14 | 1,13 | 1,13 | 1,14 | 1,13 | 36,4 | 0,0 |

<!--chart:{"type":"lines","title":"Abschluss ÷ Basispreis je Saison","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stärke 9","values":[1.037115384615385,1.113899821109122,1.0909565695437025,1.1135764075067036,1.0893670886075948,1.074584602000872,1.0681191350469232,1.0609140008309121,1.0700038789759565,1.0608950366151402,1.0521220582369397,1.0605634408602196]},{"name":"Stärke 11","values":[1.039221374045801,1.1050119617224892,1.0967004219409286,1.1219703977798352,1.1321682567215947,1.1301973094170434,1.1209389243391086,1.1427430555555573,1.1461455525606485,1.1384139100933022,1.1321326616288858,1.1372199170124488]},{"name":"Stärke 13","values":[1.0520588235294115,1.1240350877192988,1.1117948717948722,1.1208317580340275,1.1350899280575566,1.1298066783831313,1.1347668393782417,1.1465840707964643,1.1571379897785383,1.1277170418006468,1.1457355371900857,1.1200887573964544]}]}-->

K31, K47 Gebote, Abschlüsse und Beginn der letzten Runde je Monat (je Welt und Saison):

| Monat | Gebote | Abschlüsse | letzte Runden | davon in der Runde des ersten Gebots (%) |
|---|---|---|---|---|
| 08 | 10 | 11 | 0 | – |
| 09 | 12 | 8 | 0 | – |
| 10 | 227 | 137 | 0 | – |
| 11 | 529 | 180 | 0 | – |
| 12 | 279 | 74 | 0 | – |
| 01 | 176 | 94 | 0 | – |
| 02 | 226 | 109 | 0 | – |
| 03 | 172 | 76 | 0 | – |
| 04 | 69 | 41 | 0 | – |
| 05 | 131 | 68 | 0 | – |
| 06 | 58 | 40 | 0 | – |
| 07 | 27 | 21 | 0 | – |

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
| Bauchgefühl | 18 |
| Rolle | 17 |
| Ruhe im Verein | 12 |
| sportliche Aussicht | 12 |
| Klauseln | 6 |
| will höher spielen | 5 |
| Treue | 4 |
| Liga | 2 |
| Fans | 2 |
| Vertragslänge | 1 |
| Kabine | 0 |
| Aufstieg | 0 |
| bester Freund | 0 |
| Abstieg in tiefere Liga | 0 |
| Vereinsmensch | 0 |
| Eigengewächs | 0 |

A8, A11 Warum Plätze offen blieben (je Welt und Saison). Jeder Platz zählt je geplanter Saison einmal, mit dem letzten Grund; vergeblich gesucht wurde je Platz 0,0-mal:

| letzter Grund | Plätze |
|---|---|

A11 Gescheiterte Versuche ohne Platz im Kaderplan – Anträge in der Saison, altes Verfahren (je Welt und Saison):

| Grund | Versuche |
|---|---|
| Budget | 10209,8 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 1994,3 |
| insulted | 1864,3 |
| lowball | 1331,8 |
| über Einzelvertrag | 262,4 |
| invalid: Kader voll | 94,4 |
| invalid: keine Ausländerlizenz frei | 3,0 |

A11 Gescheiterte Gebote nach Antwort des Spielers (je Welt und Saison):

| Antwort | Anzahl |
|---|---|
| Budget | 10209,8 |
| blocked: bricht die Gespräche ab – eure Angebote lagen zu weit unter seinen Vorstellungen | 1994,3 |
| insulted | 1864,3 |
| lowball | 1331,8 |
| über Einzelvertrag | 262,4 |
| invalid: Kader voll | 94,4 |
| invalid: keine Ausländerlizenz frei | 3,0 |

### Welt (je Welt und Saison)

| K3 Abgänge | Zahl |
|---|---|
| Talent hört auf | 113,6 |
| Karriereende | 106,1 |
| übrige | 80,4 |
| Regionalliga | 7,4 |


| A25 Zugänge | Zahl |
|---|---|
| Nachschub | 161,5 |
| Neuling | 46,5 |
| neue Ausländer | 45,3 |
| eigener Nachwuchs | 38,8 |
| Notfall-Nachwuchs | 30,5 |


| K5 Talente | Zahl |
|---|---|
| aufgehört | 113,6 |

<!--chart:{"type":"lines","title":"K4 Spieler je Stärkeband am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"7–8","values":[500.875,618.25,691.625,692,710.125,673,620.5,551.625,506.25,494.5,450.75,414.875]},{"name":"9–10","values":[482.125,469.625,476.5,502,545.25,586.375,642,691,743.875,786.125,811.125,831.75]},{"name":"11–12","values":[235.625,253.125,254.5,256.125,262.25,269.625,272.5,272.25,271.75,274.75,276.75,278.125]},{"name":"ab 13","values":[96.875,113.25,119.375,123.5,127,132.375,138,141.75,148.375,151,156.625,157.375]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Position am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Stürmer","values":[847.625,966.875,979.875,971,996.375,996.875,998.375,989.125,994.375,1006.375,1001.75,992.125]},{"name":"Verteidiger","values":[531,601.5,616.25,614.625,629.125,636.5,639.25,635.125,639.5,650.125,644,646.25]},{"name":"Torhüter","values":[119.125,135.375,144.125,145.25,151.125,156,157,157.125,159.25,163,161.875,162.875]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Herkunft am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Deutsche","values":[1206.75,1391.5,1418.375,1405.25,1448.25,1459.75,1464.75,1453.625,1468.75,1502.25,1496.5,1491.125]},{"name":"Ausländer","values":[291,312.25,321.875,325.625,328.375,329.625,329.875,327.75,324.375,317.25,311.125,310.125]}]}-->

<!--chart:{"type":"lines","title":"K4 Spieler nach Alter am 1. September","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"bis 23","values":[439.5,590.375,650.75,712.625,782.375,817.75,838.375,825.75,796.25,781,742.25,710]},{"name":"24–30","values":[672.5,701.75,689.125,662.125,640.375,609.25,580.875,580.75,625.125,668.25,708.25,738.125]},{"name":"ab 31","values":[385.75,411.625,400.375,356.125,353.875,362.375,375.375,374.875,371.75,370.25,357.125,353.125]}]}-->

<!--chart:{"type":"lines","title":"A24 Vereinslose (wechselwillig im Ausland) zum Saisonstart, A39 freie Leute im Staff","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"ab Stärke 11","values":[24.625,9.375,15.5,13.375,10.875,11.5,10.625,11,11.75,9.375,8.375,6.125]},{"name":"ab Stärke 9","values":[79.875,10.875,21.75,16.375,15.875,16.875,23.5,23.125,42.5,71.75,75.25,69.5]},{"name":"freie Cheftrainer","values":[20,22,24,26,28,30,32,34,36,38,40,42]},{"name":"übrige freie Rollen","values":[48,63,84.375,109.5,130.75,153,174.375,196.625,216.125,233.875,254.5,274.625]}]}-->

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
| K42 stillgelegte Stufen im Nachwuchs je Verein | 0,00 | 0,02 | 0,01 |
| K41 d Ausbau des Nachwuchses (0–1) | 0,69 | 0,35 | 0,27 |
| K43 dauerhafte Ausgaben aus dem Überschuss, höchstens so viel aus Einjahresgeld | 0 | 0 | 0 |
| K34 Absteiger: Budget Mai ÷ September | – | – | – |
| K46 Absteiger: Änderung Spielerbudget Mai bis September · Nachwuchs im August | – | – | – |

Kadergeld der vier Reichsten, das mangels Spielern in Halle, Nachwuchs, Reisen, Prestige oder auf dem Konto landet (% des Kadergelds, ohne Ziel):
<!--chart:{"type":"lines","title":"Kadergeld der vier Reichsten, das woanders landet","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,null,null,null,null,null,null,null,null,null,null,null]},{"name":"Liga 2","values":[null,null,null,null,null,null,null,null,null,null,null,null]},{"name":"Liga 3","values":[null,null,null,null,null,null,null,null,null,null,null,null]}]}-->


| ohne Ziel | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| N3 offener Fehlbetrag am 1. September: Vereine · Ø Betrag (T€) | 0 von 0 · – | 0 von 0 · – | 0 von 0 · – |
| N2 Mäzenvereine: Wunschziel minus Planziel im Mai (Stufen) · Fälle | – · 0 | – · 0 | – · 0 |
| N2 davon mehr als eine Stufe darunter · Ø Zuschuss vom Höchstbetrag (%) | 0 · – | 0 · – | 0 · – |
| N4 Absteiger: Ausländer, die am 1. August gehen müssen, je Absteiger · Ø Stärke · Fälle | 0,0 · – · 0 | 0,1 · 10,9 · 88 | 0,1 · 10,5 · 88 |
| K25 c Absteiger: Tabellenplatz im ersten Jahr (Ø · bester · schlechtester) | – | 6,9 · 1 · 14 | 5,4 · 1 · 14 |
| K19 a Aufhebungen je Verein und Sommer | 0,00 | 0,00 | 0,00 |
| K15 Sponsorenfaktor: Ø · nach Einnahmen gewichtet | 1,024 · 1,041 | 1,000 · 1,007 | 1,000 · 1,017 |
| K37 c Dynastien: Vertrauensabzug für das Planziel (Ø) · Vereinssaisons | – · 0 | – · 0 | – · 0 |

<!--chart:{"type":"lines","title":"K15 Sponsorenfaktor aus dem Saisonziel je Saison","unit":"","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1,1.0225961538461539,1.025811298076923,1.0259134615384615,1.0239423076923078,1.0228365384615385,1.024951923076923,1.026298076923077,1.0246394230769231,1.0233413461538463,1.0242548076923077,1.0221153846153848]},{"name":"Liga 2","values":[1,0.9980550699300699,1.0008085664335664,1.0026901223776223,0.9986669580419582,1.0032473776223776,1.0010161713286714,0.9996722027972027,0.9974322552447553,1.00086756993007,0.9991826923076924,1.0012893356643358]},{"name":"Liga 3","values":[1,1.0023416487358794,0.9996043319661108,0.999534317845616,1.001552960260893,0.9994345918504571,0.9996225709386767,0.9992336689752555,1.0014352894701453,1.0002153375470682,0.9999776425497579,1.000245049421732]}]}-->

<!--chart:{"type":"lines","title":"K41 e Sprung des Spielerbudgets von Mai bis 1. September","unit":"%","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[null,null,null,null,null,null,null,null,null,null,null,null]},{"name":"Liga 2","values":[null,null,null,null,null,null,null,null,null,null,null,null]},{"name":"Liga 3","values":[null,null,null,null,null,null,null,null,null,null,null,null]}]}-->

<!--chart:{"type":"lines","title":"K41 d Nachwuchs der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.3397508956353474,1.3847582024474347,1.399186865624056,1.4159969113389623,1.4153229719279383,1.3998206862738667,1.4121882319327752,1.3893221316289963,1.409307900425916,1.4045227775799167,1.4287045326341945,1.4195180389258737]},{"name":"Liga 2","values":[1.5914366278952847,1.655934716406066,1.5092096820291507,1.4408906164864603,1.4371807421079004,1.5238528196012906,1.4524981583708787,1.5961002599048189,1.7507959572718381,1.5879288651856547,1.728370123900701,1.6122238129028714]},{"name":"Liga 3","values":[2.0010585181215492,1.7940118491263508,1.7520186474476458,2.02790401461843,2.139723081205436,2.3201114308212376,2.2342400395976165,2.231810131271007,2.25212793762378,2.2354257770013883,2.207445594602239,1.9400289504930877]}]}-->

<!--chart:{"type":"lines","title":"K41 d Einnahmen der vier Reichsten gegen den Ligaschnitt","unit":"×","x":["2026","2027","2028","2029","2030","2031","2032","2033","2034","2035","2036","2037"],"series":[{"name":"Liga 1","values":[1.4874276000390176,1.4800637401654215,1.461118603421942,1.4747203403035787,1.493848742248372,1.4640353008338445,1.5111759479336964,1.4947458392261774,1.4985771269748518,1.4876505639994886,1.485301829992233,1.4902324050615707]},{"name":"Liga 2","values":[1.463997766999241,1.3955978201834114,1.3811780197396124,1.3749611669172088,1.3949446253921263,1.3902537200386342,1.3885401894215734,1.3965542980687975,1.3994653789391605,1.3673873267476582,1.3766914083779374,1.3422738675949915]},{"name":"Liga 3","values":[1.6829659302053854,1.6734208995360265,1.6657474722847576,1.6123221909726453,1.6694925880089373,1.6842179122369414,1.6326010985499644,1.644510901122788,1.6473414526268273,1.6705515691985828,1.635773064552501,1.710940313462046]}]}-->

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
| Mäzenvereine mit Zuschuss (%) · Ø Betrag (T€) | 100 · 1.883 | 99 · 415 | 98 · 182 |
| Dynastien: Zahl · Ø Länge in Saisons · längste | 0 | 0 | 0 |

