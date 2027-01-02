# Erst nach Besseren schauen, dann verlängern (O-152)

Stand 2.1.2027. Richtung A von Matthias entschieden (14:49: „Der Verein will ja besser werden“). Teil 2 mit eigenem Schalter und unveränderter Bietregel gebilligt (14:59). **Noch kein Bau**, zuerst `lagebild-nach-l2.md`. Anlass: `../S7-L2/auswertung.md` Abschnitt 5.

## Befund am Code

1. **Im Oktober ist der eigene Verein allein.** Die KI plant ab 11.10. und bietet sofort. Spieler anderer Vereine sind erst ab 1. November zu haben (`market/offers.ts availability`). Als passend gilt, wer zur Stärke reicht, die das Saisonziel **braucht** (`planMarket.ts`, `least`), nicht zur Stärke, die der Verein **plant**. Der Kader ist also besetzt, bevor es eine Auswahl gibt.
   Beleg aus 28 nachgespielten Vereinen: 6,5 Verlängerungsangebote je reichem Verein vor dem 1. November. Von den 23, deren Plansoll sich zuordnen ließ, lagen 8 mehr als 0,5 darunter.
2. **Auch danach gewinnt meist der Billigere.** Bei der Auswahl ist 1,0 Stärke in Liga 1 nur 80 bis 176 T€ wert (`VALUE_EURO`, `ROOM_VALUE`). Ein Deutscher mit 14,0 kostet rund 510 T€, ein Ausländer mit 14,8 rund 1,26 Mio. €. Der Verein nimmt den Schwächeren, auch wenn das Geld sonst liegen bleibt.

Nur den Zeitpunkt zu ändern, hilft deshalb nur bei günstigen deutschen Stars. Davon gibt es wenige (Stärke um 14,8: 3 in der Beispielwelt).

## Regel

- **Teil 1, Zeitpunkt:** Liegt ein eigener Spieler auf einem Gerüstplatz mehr als `RANGE` (0,5) unter dem Plan, bekommt er vor dem 1. November kein Angebot. Ab dann vergleicht der Verein ihn mit allen, die zu haben sind. Breite und Ergänzung bleiben wie heute (L86).
- **Teil 2, Auswahl:** Geld, das der Plan für keinen Platz braucht, zählt bei der Auswahl auf Gerüstplätzen nicht als Kosten. Nur was darüber hinausgeht, wird gegen die Stärke abgewogen. Führt L47 fort („Bringt Geld anderswo keine Stärke, zählt nur der Spieler“).
- Grenzen bleiben: Höchstanteil je Spieler, Lizenzen, Bietgrenze (L85), Reserve. Vereine ohne freies Geld entscheiden wie heute.
- Bekommt der Verein keinen Besseren, bietet er dem eigenen Spieler, solange der nicht woanders unterschrieben hat.

Keine Hilfsgröße, keine neue Zahl: `RANGE`, der Stichtag 1. November und das freie Geld im Plan gibt es schon.

## Wirkungstabelle

| Regel | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| Teil 1 | `club/planMarket.ts planRound` (Auswahl `suits`, `least`) | weniger Verlängerungen im Oktober, mehr Auswahl im November | Anteil Verlängerungen ab 13,5 mit nur einem Bieter (**neu**) |
| Teil 1 | `planRound`, Plätze mit Gerüst | Platz bleibt länger offen, das „von“ bleibt reserviert, Breite wartet wie heute | belegte Plätze am 1. September |
| Teil 2 | `planRound` (Preis in `candidateValue`) | reiche Vereine bieten um stärkere Spieler der Konkurrenz | im Mai unverplant, vier Reichste (**neu**); Rest am 1. September |
| Teil 2 | `salaryLimit`, `bidLimit` (L85 bis L88) **bleiben unverändert** | Teil 2 entscheidet, um wen der Verein bietet, nicht wie hoch | Abschlüsse über 1,5 × und 2 × Marktpreis (heute 0,3 % und 0,02 % ab Stärke 13, Liga 1) |
| beide | eigener Spieler ohne Angebot | kann zu einem anderen Verein gehen | Neuzugänge je Verein, Liga 1 |
| beide | Basispreis (`basePrice.ts`) folgt den Abschlüssen | Starpreise steigen | Preisdrift 11 bis 13 |
| beide | Verteilung der Stars | Reiche werden stärker | Kaderschere, verschiedene Meister in 10 Saisons, abgehängter Letzter |
| beide | Superstars im Mai | mehr Geld schon im Herbst gebunden | Superstars mit zwei Bietern |
| beide | Stars des Managers | ab November kommen mehr Gebote von KI-Vereinen | nicht gemessen |

**Schutz vor überhöhten Gehältern (Frage Matthias 14:52):** Freies Geld zählt nur bei der Auswahl. Die Bietregel aus O-151 bleibt, ein Test prüft, dass das Höchstgebot mit und ohne Teil 2 gleich ist. `reviewOffers` bleibt damit auch, wie es ist (Höchstgebot nie unter Marktpreis). Offenes Risiko ist der Basispreis: Er folgt den Abschlüssen, mehr Wettbieten hebt ihn Jahr für Jahr.

## Erwartung und Stopp (gemeinsamer Lauf mit B-72)

| Kennzahl | heute | Erwartung | Stopp |
|---|---|---|---|
| Vier Reichste: im Mai unverplant (%) | 9 | höchstens 5 | über 8 |
| Vier Reichste: Rest am 1. September (%) | 13,4 | höchstens 8 | über 12 |
| Verlängerungen ab 13,5 mit nur einem Bieter (%) | 70 | höchstens 50 | – |
| Verschiedene Meister in 10 Saisons, Liga 1 | 5,1 | 3 bis 6 | unter 3 |
| Preisdrift Stärke 11–13 (% je Jahr) | 2,5 | bis 3 | über 3,5 |
| Abschlüsse ab 13 über 1,5 × Marktpreis, Liga 1 (%) | 0,3 | höchstens 1 | über 2 |

Die Erwartungen sind geschätzt, nicht gerechnet.

## Nicht geprüft

- Reicht das Angebot? In der Beispielwelt liefen in Liga 1 zwölf Verträge ab Stärke 14 aus, sieben davon bei den vier Reichsten selbst.
- Ein gespielter Manager mit Stars im Kader.
