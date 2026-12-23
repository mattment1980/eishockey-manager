# T-14 Schicht 5 – Geldfluss-Analyse (23.12.2026)

Auftrag Matthias 23.12.2026: Einnahmen- und Ausgabenseite so genau verstehen, dass beide gezielt angepasst werden können.
Quelle: Code (`main` 4355d09) und Rohdaten von Lauf S4-L2 (8 Welten × 11 Saisons, Code ff203f9). **Kein neuer Lauf.** Mittelwerte ohne die Startsaison
(dort gibt es keine Dauerkarten). Top 4 / Mitte / Letzte 4 = Tabellenplatz am Ende der Hauptrunde, in Liga 3 je Staffel.

Tabellen je Verein: `S5-geld/vereine-mittel.csv` (Mittel je Verein und Liga), `S5-geld/vereine-je-saison.csv` (jede Saison),
`S5-geld/gruppen-je-saison.csv` (Gruppen über die Jahre). Alles in T€.

Dies ist zugleich die Analyse, auf die `docs/ki-ueberarbeitung-startprompt.md` (Schritt 3) wartet.

## 1 Fragenliste (Matthias 1–5, ergänzt um 6–12)

| # | Frage | Wozu | Stand |
|---|---|---|---|
| 1 | Woher kommt das Geld (Quelle, Platzkategorie, Monat, Jahr)? | Hebel an der Einnahme | beantwortet, Platzkategorie geschätzt |
| 2 | Wie entsteht der Gehaltsrahmen, wie entwickelt er sich? | wichtigste Schaltstelle | beantwortet |
| 3 | Wie und wann verpflichten Vereine, zu welchen Verträgen? | wo Geld zu Stärke wird | Regeln beantwortet, Gründe je Verein offen |
| 4 | Woraus bestehen die Personalkosten? | größter Ausgabenblock | beantwortet |
| 5 | Welche Sonderausgaben gibt es? | Abflüsse ohne Sportwirkung | beantwortet, Abfindungen offen |
| 6 | Was kauft der nächste Euro (Stärke je Euro, je Liga)? | ohne Wirkung ist Geld wertlos | teilweise |
| 7 | Wo bleibt ungenutztes Geld liegen? | Horten | beantwortet |
| 8 | Welche Kreisläufe verstärken sich, was bremst? | Schere zwischen den Vereinen | teilweise |
| 9 | Plan gegen Ist je Posten | ist der Rahmen ehrlich gerechnet? | offen |
| 10 | Angebot am Markt: Gibt es überhaupt bessere Spieler zu kaufen? | sonst hilft kein Geld | offen |
| 11 | Preise über die Jahre je Stärke | Wert eines Rahmens | beantwortet |
| 12 | Spürt der Manager die Entscheidung (Preis, Kader, Halle)? | Spielspaß statt nur Bilanz | Schicht 6 und 9 |

## 2 Einnahmen

| T€ je Verein und Saison | L1 Top 4 | L1 Mitte | L1 Letzte 4 | L2 Top 4 | L2 Mitte | L2 Letzte 4 | L3 Top 4 | L3 Mitte | L3 Letzte 4 |
|---|---|---|---|---|---|---|---|---|---|
| Hauptrunde Einzelkarten Stehplatz ² | 1.509 | 1.227 | 807 | 724 | 599 | 472 | 424 | 338 | 266 |
| Hauptrunde Einzelkarten Sitzplatz ² | 1.544 | 1.256 | 826 | 606 | 502 | 395 | 312 | 249 | 196 |
| Hauptrunde Einzelkarten VIP ² | 456 | 371 | 244 | 148 | 122 | 96 | 64 | 51 | 40 |
| Dauerkarten Stehplatz ² | 659 | 573 | 412 | 323 | 290 | 250 | 189 | 155 | 125 |
| Dauerkarten Sitzplatz ² | 959 | 833 | 599 | 410 | 368 | 317 | 217 | 178 | 143 |
| Dauerkarten VIP ² | 380 | 330 | 237 | 140 | 125 | 108 | 66 | 54 | 44 |
| Playoffs, Playdowns (alle Plätze) | 1.105 | 432 | 0 | 467 | 211 | 163 | 276 | 103 | 25 |
| Catering Kioske ² | 1.740 | 1.381 | 804 | 707 | 493 | 426 | 284 | 194 | 135 |
| Catering VIP-Bereich ² | 429 | 340 | 198 | 127 | 88 | 76 | 43 | 29 | 20 |
| Catering Grundpacht ² | 215 | 170 | 99 | 222 | 155 | 133 | 209 | 143 | 99 |
| Fanshop | 396 | 361 | 344 | 359 | 312 | 264 | 270 | 239 | 196 |
| Sponsoren (Flächen und Boni) | 9.143 | 7.260 | 4.812 | 2.427 | 1.939 | 1.443 | 714 | 541 | 446 |
| Medien der Liga | 505 | 492 | 451 | 185 | 180 | 172 | 80 | 80 | 79 |
| Nachwuchsförderung | 345 | 309 | 238 | 108 | 98 | 83 | 41 | 36 | 31 |
| Zuschüsse (Mäzen, Vorstand) | 702 | 433 | 188 | 97 | 107 | 94 | 43 | 22 | 10 |
| Logen | 46 | 24 | 6 | 1 | 1 | 1 | 3 | 0 | 0 |
| eigene Medien | 24 | 20 | 15 | 1 | 1 | 1 | 0 | 0 | 0 |
| **Summe** | 20.158 | 15.811 | 10.281 | 7.052 | 5.592 | 4.494 | 3.236 | 2.415 | 1.855 |

² Aufteilung geschätzt: Summen aus dem Lauf, Anteile je Platzkategorie aus den acht Endwelten (Spielprognose über den Spielplan 2037/38 bzw. Dauerkartenverkauf 2037),
je Liga ein Anteil für alle Gruppen.

- **Größte Quelle:** Sponsoren, 46 % in Liga 1, 34 % in Liga 2, 23 % in Liga 3. Danach Tickets (29 / 35 / 41 %) und Catering.
- **Sponsoren nach Fläche** (T€ je Verein, Grundbetrag, Endwelten; Liga 1 / 2 / 3): Hauptsponsor 1.678 / 412 / 116 · Business 1.185 / 304 / 85 · Bande 985 / 294 / 73 ·
  Hallenname 720 / 180 / 49 · Eis 540 / 139 / 37 · Helm 326 / 80 / 22 · Ausrüster 322 / 78 / 23 · Ärmel 313 / 87 / 24 · Hose 294 / 76 / 21.
- **Wann das Geld kommt:** Dauerkarten auf einen Schlag im Sommer. Einzelkarten und Catering von September bis April, am stärksten im Dezember (Liga 1: 488 T€ Tickets und 276 T€
  Catering), März 410 / 218, April 247 / 111, Mai 30 / 13. Sponsoren, Medien und Mäzen in zwölf gleichen Raten, Sponsorenboni am Saisonende. Nachwuchsförderung im August.
- **Über die Jahre** (2027/28 → 2036/37): Liga 1 +10 %, Liga 2 +17 %, Liga 3 +2 %.
- **Was die Einnahme bestimmt** (Zusammenhang, kein Beweis für Ursache): 1.000 Plätze mehr gehen mit +1.520 / +860 / +700 T€ einher, ein Tabellenplatz besser mit +555 / +200 / +120 T€.
  Einnahmen eines Vereins sind von Jahr zu Jahr fast gleich (Korrelation 0,92–0,94), der Tabellenplatz nur halb so sehr (0,51–0,53): Die Größe der Halle zählt mehr als der Erfolg.
- **Catering ist brutto:** Pachtvereine buchen nur die Pacht (32 / 50 / 77 % der Heimspiele in den Endwelten), Eigenbetrieb den vollen Umsatz und den Wareneinsatz als Ausgabe.
  Umsätze zweier Vereine sind deshalb nicht direkt vergleichbar.

## 3 Gehaltsrahmen

**Zeitpunkt:** einmal im Jahr am 1. August (`beginSeasonFinances` → `planLead`). Ab Oktober bis Dezember kommt die Vorplanung für die nächste Saison dazu (`expectedFrameNext`, wöchentlich neu).

**Rechnung:** erwartete Einnahmen (Sponsoren, Medien, Hauptrunde, Fanshop, Nachwuchs, Mäzen, Vermietung; Hauptrunde unscharf je nach Geschäftsführer)
− Playoffs, bis auf zwei sichere Heimspiele ab Ziel Viertelfinale − Sponsorenboni für Playoff-Erfolg − Tilgung − 34 % der Lücke zur Untergrenze des Kontos
+ ein Drittel des Kontos über der Obergrenze − alle übrigen Kosten, dann geteilt durch 1,25 (Sozialabgaben).
Nicht abgezogen: Final-, Titel- und Mannschaftsprämien.

**Liga 1**

| Saison | Einnahmen | Rahmen | davon Kontogeld | Gehälter, Nebenl., Staff | Nutzung | Nutzung ohne Kontogeld | Ergebnis | Konto |
|---|---|---|---|---|---|---|---|---|
| 2026/27 | 14.287 | 6.737 | 115 | 6.744 | 100 % | 102 % | 575 | 2.332 |
| 2027/28 | 14.469 | 7.458 | 217 | 6.993 | 94 % | 97 % | 27 | 2.402 |
| 2028/29 | 14.781 | 7.437 | 197 | 6.588 | 89 % | 91 % | 538 | 2.966 |
| 2029/30 | 15.329 | 8.046 | 406 | 6.393 | 79 % | 84 % | 1.189 | 4.247 |
| 2030/31 | 15.358 | 8.318 | 633 | 6.375 | 77 % | 83 % | 1.180 | 5.398 |
| 2031/32 | 15.581 | 8.673 | 974 | 6.542 | 75 % | 85 % | 902 | 6.404 |
| 2032/33 | 15.750 | 9.039 | 1.272 | 6.669 | 74 % | 86 % | 913 | 7.334 |
| 2033/34 | 15.880 | 9.274 | 1.427 | 6.748 | 73 % | 86 % | 847 | 8.286 |
| 2034/35 | 15.732 | 9.513 | 1.705 | 6.903 | 73 % | 88 % | 444 | 8.747 |
| 2035/36 | 15.868 | 9.666 | 1.819 | 7.060 | 73 % | 90 % | 285 | 9.011 |
| 2036/37 | 15.983 | 9.736 | 1.855 | 6.997 | 72 % | 89 % | 487 | 9.301 |

**Liga 2**

| Saison | Einnahmen | Rahmen | davon Kontogeld | Gehälter, Nebenl., Staff | Nutzung | Nutzung ohne Kontogeld | Ergebnis | Konto |
|---|---|---|---|---|---|---|---|---|
| 2026/27 | 5.191 | 2.126 | 32 | 2.142 | 101 % | 102 % | 196 | 795 |
| 2027/28 | 5.185 | 2.354 | 55 | 2.301 | 98 % | 100 % | -113 | 678 |
| 2028/29 | 5.341 | 2.291 | 57 | 2.206 | 96 % | 99 % | 98 | 795 |
| 2029/30 | 5.479 | 2.408 | 69 | 2.218 | 92 % | 95 % | 77 | 834 |
| 2030/31 | 5.617 | 2.464 | 99 | 2.203 | 89 % | 93 % | 140 | 1.028 |
| 2031/32 | 5.688 | 2.539 | 116 | 2.247 | 89 % | 93 % | 222 | 1.185 |
| 2032/33 | 5.812 | 2.636 | 173 | 2.279 | 86 % | 92 % | 175 | 1.379 |
| 2033/34 | 5.775 | 2.636 | 195 | 2.332 | 88 % | 96 % | 91 | 1.393 |
| 2034/35 | 5.903 | 2.614 | 179 | 2.314 | 89 % | 95 % | 193 | 1.552 |
| 2035/36 | 6.069 | 2.768 | 264 | 2.389 | 86 % | 95 % | 118 | 1.746 |
| 2036/37 | 6.085 | 2.872 | 346 | 2.410 | 84 % | 95 % | 121 | 2.085 |

**Liga 3**

| Saison | Einnahmen | Rahmen | davon Kontogeld | Gehälter, Nebenl., Staff | Nutzung | Nutzung ohne Kontogeld | Ergebnis | Konto |
|---|---|---|---|---|---|---|---|---|
| 2026/27 | 2.625 | 966 | 8 | 970 | 100 % | 101 % | 161 | 406 |
| 2027/28 | 2.495 | 1.084 | 25 | 1.035 | 96 % | 98 % | -72 | 313 |
| 2028/29 | 2.502 | 1.003 | 27 | 950 | 95 % | 97 % | 32 | 325 |
| 2029/30 | 2.473 | 994 | 32 | 869 | 87 % | 90 % | 90 | 388 |
| 2030/31 | 2.458 | 1.003 | 47 | 859 | 86 % | 90 % | 83 | 464 |
| 2031/32 | 2.493 | 1.016 | 66 | 874 | 86 % | 92 % | 83 | 530 |
| 2032/33 | 2.487 | 1.024 | 82 | 900 | 88 % | 95 % | 20 | 534 |
| 2033/34 | 2.499 | 1.019 | 85 | 910 | 89 % | 97 % | 29 | 554 |
| 2034/35 | 2.541 | 1.049 | 99 | 919 | 88 % | 97 % | 41 | 606 |
| 2035/36 | 2.517 | 1.037 | 100 | 929 | 90 % | 99 % | 14 | 598 |
| 2036/37 | 2.552 | 1.056 | 100 | 975 | 92 % | 102 % | -43 | 550 |

Nach Größe des Rahmens (Viertel der Liga 1, ab 2028/29): Rahmen 4,0 / 6,9 / 9,7 / 14,9 Mio. € → Nutzung 94 / 89 / 82 / **62 %** → Stärke 11,4 / 12,4 / 12,8 / **13,1** → Konto 1,4 / 2,4 / 6,0 / **17,6 Mio. €**.
Das reichste Viertel hat 53 % mehr Rahmen als das zweitreichste und ist nur 0,3 stärker.

## 4 Verpflichtungen

**Wann:** (1) Vorplanung ab Mitte Oktober bis Anfang Dezember, dann jede Woche, für die nächste Saison: eigene auslaufende und fremde auslaufende Spieler. (2) Sommer beim Saisonwechsel: Lücken füllen,
im August gegen Vereinslose tauschen. (3) In der Saison nur Vereinslose, bei Lücke, langem Ausfall oder sportlicher Chance, Vertrag bis Saisonende.

**Wie:** Soll 14 Stürmer, 9 Verteidiger, 2 Torhüter. Ist das Soll erreicht, kommen bis 27 Spieler nur noch welche dazu, die mindestens 1,0 besser sind als der schwächste der Gruppe.
Rangfolge = erwartete Stärke (heute und in zwei Jahren) minus Preis. Grenzen: freier Rahmen, davon 5–15 % Puffer in der Vorplanung, Einzelvertrag höchstens 10–15 % des Rahmens.
Der Spieler wählt nach Geld, Rolle, sportlicher Aussicht, Sicherheit und Bindung.

**Ergebnis je Verein und Sommer (Liga 1 / 2 / 3):** 13,7 / 13,7 / 11,7 Spieler von anderen Vereinen · 3,2 / 3,8 / 5,1 neu in den drei Ligen · 4,7 / 4,0 / 2,9 Verlängerungen · 6,0 / 6,3 / 7,2 mit laufendem Vertrag.
Rund 60 % des Kaders sind jeden Sommer neu.

**Verträge:** Laufzeit 1 Jahr 68 / 68 / 64 %, 2 Jahre 28 / 27 / 32 %, 3 Jahre 4 / 5 / 5 %. Bis 23 Jahre im Schnitt 1,7–1,9 Jahre, ab 31 rund 1,05.
Neuer Vertrag gegen alten: Wechsel 1,00 / 0,95 / 0,96, Verlängerung 1,05 / 1,00 / 1,00 (Median).

| Anteil der Verträge (Endwelten) | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Finalprämie (Ø T€) | 15 % (213) | 13 % (50) | 12 % (26) |
| Titelprämie (Ø T€) | 17 % (234) | 16 % (64) | 5 % (26) |
| Punkt- oder Playoff-Prämie | 0 % | 0 % | 0 % |
| weniger Gehalt bei Abstieg (Ø 22 %) | 82 % | 71 % | 3 % |
| Abstiegsklausel | 18 % | 24 % | 39 % |
| Vertrag nur für Liga 1 | 57 % | 2 % | 0 % |
| Ausstiegsklausel | 25 % | 5 % | 1 % |
| Auto / Wohnung und Flüge | 56 / 35 % | 46 / 18 % | 48 / 10 % |

## 5 Ausgaben

| T€ je Verein und Saison | L1 Top 4 | L1 Mitte | L1 Letzte 4 | L2 Top 4 | L2 Mitte | L2 Letzte 4 | L3 Top 4 | L3 Mitte | L3 Letzte 4 |
|---|---|---|---|---|---|---|---|---|---|
| Gehälter Spieler (mit Abfindungen) | 7.226 | 5.837 | 3.709 | 2.128 | 1.671 | 1.234 | 785 | 593 | 451 |
| Nebenleistungen | 196 | 191 | 176 | 119 | 116 | 114 | 96 | 90 | 77 |
| Prämien (Final, Titel, Mannschaft) | 1.222 | 160 | 0 | 313 | 62 | 0 | 104 | 19 | 0 |
| Staff | 1.035 | 918 | 783 | 518 | 503 | 466 | 260 | 220 | 194 |
| Sozialabgaben | 2.005 | 1.647 | 1.094 | 648 | 531 | 407 | 255 | 199 | 158 |
| **Personal gesamt** | 11.684 | 8.753 | 5.762 | 3.726 | 2.882 | 2.221 | 1.500 | 1.120 | 880 |
| Wareneinsatz Catering und Shop, Aktionen | 1.257 | 1.085 | 717 | 695 | 491 | 426 | 381 | 282 | 205 |
| Halle: Miete, Unterhalt | 1.156 | 938 | 597 | 339 | 299 | 270 | 153 | 126 | 106 |
| Spieltag, Sicherheit, Gebühren | 879 | 673 | 450 | 440 | 359 | 315 | 280 | 219 | 173 |
| Reisen, Trainingslager | 498 | 406 | 280 | 348 | 299 | 243 | 185 | 138 | 95 |
| Nachwuchs (mit Entschädigungen) | 886 | 841 | 673 | 424 | 405 | 341 | 213 | 179 | 158 |
| Lizenz, Schiedsrichter, Abgabe | 900 | 876 | 832 | 254 | 238 | 237 | 88 | 83 | 78 |
| Geschäftsstelle | 769 | 716 | 615 | 271 | 263 | 248 | 134 | 124 | 114 |
| Ausrüstung, Medizin | 189 | 165 | 128 | 117 | 107 | 100 | 104 | 96 | 87 |
| Hallenbau | 228 | 211 | 117 | 126 | 96 | 56 | 41 | 16 | 5 |
| Vereinsgelände | 466 | 188 | 29 | 3 | 0 | 0 | 0 | 0 | 0 |
| Ereignisse, Strafen, Zinsen | 105 | 110 | 114 | 50 | 53 | 52 | 23 | 19 | 18 |
| **Ergebnis** | 1.142 | 850 | -32 | 259 | 99 | -15 | 135 | 13 | -64 |

**Sonderausgaben im Code:** Abfindungen Spieler (50 %, 80 % oder 25 % des Restgehalts, in „Gehälter“ gebucht) · Abfindung Staff · Beraterhonorar · Zusagen aus Gesprächen · Ausbildungsentschädigung und Abwerbung ·
Trainingslager · Rehaklinik, Diagnostik · Dauerkartenkampagne · Hallenbau · Vereinsgelände · Strafen · Ereignisse · Zinsen.
Nennenswert sind nur Vereinsgelände (Liga 1 Top 4: 466 T€) und Hallenbau (228 T€). Ereignisse, Strafen und Zinsen zusammen rund 0,5–1 % der Einnahmen.

## 6 Preise und Wert des Geldes

| Gehalt (Median, T€) bei Stärke | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|
| 2026/27 | 29 | 60 | 100 | 172 | 317 | 453 | 589 |
| 2031/32 | 13 | 23 | 65 | 136 | 253 | 429 | 781 |
| 2036/37 | 12 | 13 | 53 | 128 | 251 | 429 | 781 |

- **Unten bricht der Preis weg:** Stärke 10 kostet nach zehn Jahren 79 % weniger und liegt am Mindestgehalt (12 T€). In Liga 3 bekommen 45 bis 78 % der Spieler höchstens 13 T€. Bis Stärke 10 kauft mehr Geld dort fast nichts.
- **Oben wird jeder Punkt teurer:** von 13 auf 14 +178 T€, von 14 auf 15 +352 T€.
- **Zusammenhang Gehalt und Stärke:** 10 % mehr Gehaltssumme gehen mit +0,15 / +0,11 / +0,10 Kaderstärke einher.
- **Verdacht am Code, Wirkung nicht gemessen:** Die Rangfolge der KI rechnet einen Punkt Stärke in Liga 1 mit 80 T€, bei viel freiem Rahmen mit höchstens 200 T€ (`4000 × Ligafaktor × (1 + 3 × frei)`).
  Ein Star ab 15 verliert dagegen immer. Dazu passt: Die fünf Besten des reichsten Viertels verdienen im Schnitt 611 T€, die des zweitreichsten 590 T€.

## 7 Kreisläufe

1. **Hort (Liga 1):** Kader voll und Aufrüsthürde hoch → Geld bleibt übrig → Konto wächst → ein Drittel davon vergrößert den Rahmen → Nutzung sinkt weiter. Kontogeld im Rahmen: 0,1 → 1,9 Mio. € je Verein.
2. **Größe:** große Halle → mehr Tickets und Sponsoren → größerer Rahmen. Reichster zu ärmstem Rahmen in Liga 1: 3,2 beim Start, rund 7 nach zehn Jahren (Liga 2: 3,2 → 4–5, Liga 3: 3,8 → 6,7).
3. **Bremse:** Geld kauft oben kaum Stärke. Das hält die Liga sportlich offen, macht aber große Rahmen wertlos. **Zielkonflikt:** Geben die Reichen ihr Geld wirksam aus, wächst der sportliche Abstand.
4. **Drei Vereine** besitzen im Schnitt 61 % des gesamten Kontogelds der Liga 1 (2036/37).

## 8 Hebel

| Seite | Hebel | Wirkung | Nebenwirkung |
|---|---|---|---|
| Einnahme | Sponsoren: Marktwert, Spreizung (`MARKET_VALUE`) | größter Hebel in Liga 1 | trifft auch den Manager-Verein |
| Einnahme | Nachfrage und Hallengröße | wirkt auf Tickets, Catering, Sponsoren zugleich | Auslastung, Heimvorteil |
| Rahmen | Prämien abziehen, Kontogeld (`ONE_OFF_YEARS`) | Rahmen wird ehrlicher | weniger Kontogeld im Rahmen heißt mehr Horten, wenn es sonst nirgends hinfließt |
| Ausgabe | Aufrüsthürde, laufende Verträge ersetzen, Wert je Punkt | Geld wird zu Stärke | Abstand der Vereine, Bündelung der Stars |
| Preis | Nachschub, Forderung Vereinsloser, Preisbildung | Gehälter unten stabil | Kosten kleiner Vereine |

## 9 Nicht geprüft

- Platzkategorien der Vergangenheit (nur Anteile aus Endwelten); Playoffs je Platzkategorie.
- Monatsbücher der KI-Vereine: wurden bis heute nicht gespeichert. Der Kontoverlauf liegt wöchentlich vor.
- Höhe der Abfindungen, Beraterhonorare und Zusagen (stecken in „Gehälter“ und „Staff“).
- Plan gegen Ist je Posten; das Konto liegt in Liga 1 im Schnitt 2,1 Mio. € (Mitte) bis 3,0 Mio. € (Top 4) über dem geplanten Endstand, der Anteil der einzelnen Posten ist offen.
- Warum ein reicher Verein in einer Woche niemanden holt; ob bessere Spieler überhaupt zu haben waren.
- Alle Zusammenhänge in 2 und 6 sind Beobachtungen aus dem Lauf, keine gepaarten Versuche.

## 10 Vorschlag: ein kurzer Lauf (wartet auf Matthias)

**Ziel:** Warum geben reiche Vereine ihr Geld nicht aus, und wo weicht der Plan vom Ist ab? **Spiel unverändert, nur Messfühler.**

| Fühler | beantwortet |
|---|---|
| je Verein und Woche mit freiem Rahmen: Kader voll · niemand 1,0 besser · zu teuer · Spieler sagt ab · Einzelvertrag zu hoch | Frage 3, 7 |
| beste erreichbare Verstärkung je Gruppe mit Preis, auch wenn die KI sie nicht will | Frage 6, 10 |
| jede Unterschrift mit Datum, Phase, Gehalt, Laufzeit, Prämien, alter Verein | Frage 3 |
| Plan je Posten am 1. August neben dem Ist | Frage 9 |
| Monatsbuch mit Kostenarten und Platzkategorien (gebaut, A-87) | Frage 1, 4, 5 |

**Umfang:** 8 Welten × 5 Saisons, ein Stand. Ab der vierten Saison sinkt die Nutzung in Liga 1 unter 80 %, vorher gibt es das Problem kaum. Auf dem Laptop rund 22 Minuten (hochgerechnet aus S4-L2: 49 Minuten für 11 Saisons, 8 Kerne).
