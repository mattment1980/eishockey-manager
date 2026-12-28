# K-22 Schritt 3 – Schere zwischen Arm und Reich: Zerlegung

Stand 23.12.2026. Grundlage: vorhandene Geldauswertung `t14-daten/S5-geld` (zehn Saisons, Stand **vor** K-22), Startwelten 2026/7/11 und Code. Kein neuer Lauf.

## Liga 1, reichstes gegen ärmstes Viertel (Mittel je Verein und Saison, Mio. €)

| | reich | arm | Verhältnis | Anteil am Abstand |
|---|---|---|---|---|
| **Einnahmen** | **21,6** | **9,5** | **2,3** | 100 % |
| Tickets | 6,5 | 2,6 | 2,5 | 32 % |
| Catering, Fanshop | 3,1 | 1,0 | 3,0 | 17 % |
| Sponsoren | 9,5 | 4,9 | 1,9 | 37 % |
| Playoffs | 0,9 | 0,1 | 8,2 | 6 % |
| Mäzen, Konzern | 0,6 | 0 | – | 5 % |
| Übrige Kosten | 7,4 (34 %) | 4,0 (43 %) | 1,8 | – |
| Gehaltsrahmen | 13,6 | 4,4 | 3,1 | – |
| davon aus dem Konto | 3,3 | 0,05 | – | – |
| Rahmen ohne Kontogeld | 10,3 | 4,4 | 2,3 | – |
| Personal bezahlt | 8,9 | 4,2 | 2,1 | – |
| Kontostand | 14,3 | 1,3 | 10,9 | – |

Einnahmen reich zu arm: Liga 2 1,7, Liga 3 2,0. DEL-Schätzung (Etats 2013/14) höchster zu niedrigstem 2,5; Spiel über alle Vereine 3,2 (Stuttgart 23,1, Tübingen 7,1).

## Befund

1. Der Abstand bei den Einnahmen passt grob zur DEL. Steil macht ihn das **angesparte Kontogeld** im Rahmen (2,3 → 3,1).
2. Oben kommt jedes Jahr mehr herein, als ein Titelkader kostet: rund 20 Mio. (Rahmen 9,4, Sozialabgaben, Prämien, übrige Kosten) gegen 21,6 Mio. Überschlag mit Gehältern vor K-22.
3. Oben wachsen nur die Sponsoren (Tabellenspitze 8,0 → 9,4 Mio. in zehn Jahren); Tickets, Catering und Playoffs nicht.
4. Der **Mäzen zahlt unabhängig vom Bedarf** (`patronGrant`: Vermögen × Liga × Stimmung). Nürnberg bekam im Mittel 2,5 Mio. je Saison bei 14,4 Mio. auf dem Konto.
5. Sponsoren: Faktoren multiplizieren sich, am stärksten der Standort (0,76 bis 1,35). Zuschauerzahl und Hallengröße wirken nicht.
6. Übrige Kosten steigen langsamer als die Einnahmen (34 gegen 43 %), das vergrößert die Schere zum Kader hin.

## Nicht geprüft

- Wirkung von Schritt 1 und 2 (Preise, Töpfe, Kontogeld nur noch als eigene Zeile) auf diese Zahlen.
- DEL-Verteilung je Einnahmeart; die Vereinsetats sind eine Schätzung von 2013/14.

## Ergebnis nach dem Umbau (24.12.2026, Startwelten 2026/7/11, vier reichste gegen vier ärmste, Mio. €)

| | Liga 1 vorher | Liga 1 nachher | Liga 2 | Liga 3 |
|---|---|---|---|---|
| Einnahmen reich / arm | 17,9 / 8,3 | 16,9 / 8,2 | 5,6 / 2,8 → 5,5 / 2,9 | 2,9 / 1,4 → 2,9 / 1,4 |
| Verhältnis | 2,14 | 2,06 | 1,96 → 1,90 | 2,07 → 2,00 |
| Gehaltsrahmen, Verhältnis | 2,50 | 2,24 | 2,20 → 2,17 | 2,81 → 2,61 |
| reichster zu ärmstem Verein | 3,2 | 2,8 | 2,7 → 2,4 | 3,2 → 3,2 |
| Zuschuss je Mäzenverein (nach L21) | 1,9 | 1,35 | 0,42 → 0,09 | 0,18 → 0,05 |
| Zuschuss je Mäzenverein (nach L24) | 1,9 | 0 | 0,42 → 0 | 0,18 → 0 |

Umgesetzt sind L20 bis L23. Der relative Erfolg wirkt erst nach der ersten Saison und steckt hier nicht drin.

## Woher die Beträge kommen (Liga 1, Startwelten 2026/7/11, je vier Vereine, Mio. € je Saison)

**Matthias 23.12.2026:** Ziel A (Spitze nimmt etwa so viel ein, wie ein Titelkader kostet, rund 20 Mio.; nur Messwert, keine Grenze im Spiel). Der Mäzen zahlt nur, wenn es nötig ist.

### Sponsoren

Marktwert = Ligabasis 4,4 Mio. × Standort (0,76–1,35) × Vereinstyp (0,88–1,12) × Fanbasis × Erfolg der letzten drei Saisons (0,83–1,18) × Image × Sponsorenarbeit. Verteilt auf neun Flächen (Brust 27 %, Business-Club 17,5 %, Bande 15 %, Hallenname 12 %, Eisfläche 9 %, vier weitere je 4,5–5 %). Darauf: Partnertyp (0,95–1,25), Stimmung (0,85–1,15), Zufall ±10 %, bestes von zwei bis vier Angeboten, Treueaufschlag bei Verlängerung (bis +20 %), Verhandlung. Dazu Erfolgsboni. Zuschauerzahl und Hallengröße gehen nicht in den Marktwert ein.

| | reich | arm | Verhältnis |
|---|---|---|---|
| Standort | 1,3 | 1,1 | 1,20 |
| Vereinstyp | 1,1 | 0,9 | 1,14 |
| Fanbasis, Image, Arbeit | | | 1,11 |
| Marktwert | 6,9 | 4,5 | 1,55 |
| Einnahme mit Boni | 8,5 | 4,7 | 1,80 |

**Erfolg zählt doppelt:** dauerhaft im Marktwert und noch einmal als Bonus. In der Startwelt steht der Faktor bei allen auf 1, danach wächst er oben – daher der Anstieg der Sponsoren an der Spitze.

### Zuschauer

Nachfrage = Potenzial der Stadt (5.800–15.000) × Liga × Fanbasis × Preis, Tabelle, Gegner, Termin, Stimmung. Die Halle begrenzt. Preis = üblicher Preis (16 / 25 / 62 €) × Vereinstyp (0,86–1,14) × Komfort.

| | reich | arm | Verhältnis |
|---|---|---|---|
| Zuschauer je Spiel | 8.700 | 4.700 | 1,86 |
| Einnahme je Zuschauer (Ticket und Catering) | 30,6 € | 23,3 € | 1,32 |
| Stehplatz | 1,9 | 1,0 | 1,9 |
| Sitzplatz | 2,8 | 1,0 | 2,7 |
| Business | 1,0 | 0,3 | 3,6 |
| Catering netto | 1,15 | 0,5 | 2,4 |
| Fanshop netto | 0,14 | 0,11 | 1,3 |
| **Hauptrunde gesamt** | **7,0** | **2,9** | **2,4** |
| **Playoffs netto (Plan)** | **1,2** (4,1 Heimspiele) | **0,06** (0,4) | 22 |

Auslastung oben und unten fast gleich (78 / 75 %).

### Übrige Kosten in absoluten Zahlen

| | reich | arm | Verhältnis |
|---|---|---|---|
| Halle, Spieltag, Sicherheit | 1,22 | 0,62 | 2,0 |
| Nachwuchs | 0,89 | 0,57 | 1,6 |
| Geschäftsstelle, Marketing, Vertrieb, Fans, Medien | 0,80 | 0,64 | 1,2 |
| Lizenz, Schiedsrichter | 0,71 | 0,71 | 1,0 |
| Reisen, Medizin, Ereignisse | 0,40 | 0,33 | 1,2 |
| Unterhalt der Anlagen | 0,28 | 0,15 | 1,9 |
| Ausrüstung, Ticketgebühren | 0,28 | 0,13 | 2,1 |
| **Summe Startwelt** | **4,6** | **3,1** | **1,5** |
| Mittel über zehn Jahre (mit Wareneinsatz) | 7,4 | 4,0 | 1,8 |

Reiche geben absolut deutlich mehr aus. Der sinkende Anteil kommt aus den Einnahmen; die Fixkosten sind kein eigener Hebel.
