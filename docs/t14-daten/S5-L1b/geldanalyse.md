# S5-L1b – woher der Geldverlust kommt (25.12.2026)

Ohne neuen Lauf, aus den gespeicherten Kassenbüchern der Endwelt (S5-L1b, Gegenprobe S5-L1). Saisons 2028 bis 2030, dort liegen Monatsbücher vor: 42 / 42 / 78 Vereinssaisons (Liga 3: 10 davon ohne Einzelposten, weil der Verein die Liga verließ). Gebuchte Summen und Laborwerte stimmen bei allen 249 vergleichbaren Vereinssaisons überein. Angaben in % vom Umsatz, Liga 1 / 2 / 3.

## Ergebnis

1. **Die „übrigen Kosten über Plan“ waren vor allem ein Darstellungsfehler im Laborbericht.** Von 3,2 / 3,4 / 4,4 % sind 1,6 / 2,7 / 2,6 % Kosten der Spiele nach der Hauptrunde, die der Plan schon von den Playoff-Einnahmen abzieht. Weitere 0,7 / 0,3 / 0,1 % sind Geld, das der Verein Mitte August vom Spielerbudget in Nachwuchs und Geschäftsstelle verschiebt; der Bericht zählt es im Plan nirgends mit. Echt bleiben 0,3 / 0,4 / 1,5 % (dazu Liga 1: 0,5 % Bauten auf dem Gelände).
2. **Die Vereine überschätzen, was ein Playoff-Heimspiel einbringt.** Das ist der größte klar belegte Planfehler.
3. **Die Spielergehälter gleichen einen Teil aus** (+3,8 / +3,0 / +1,4): nicht genutztes Budget, dazu die erwarteten Final- und Meisterprämien, die der Plan beim Spieler führt und das Buch bei den Prämien.

## Kette vom Plan zum Ergebnis

| | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Plan (mit August-Geld) | −1,5 | −0,7 | −0,3 |
| Zuschauer und Playoffs, nach Playoff-Kosten | −0,7 | **−2,2** | **−1,3** |
| Sponsoren | **−1,1** | +0,5 | +0,8 |
| Prämien | −1,0 | −0,7 | −1,0 |
| Spielergehälter | +3,8 | +3,0 | +1,4 |
| übrige Kosten, bereinigt | −0,3 | −0,4 | **−1,5** |
| Bauten, Personal, Abfindungen, Rest | −0,5 | −0,1 | 0,0 |
| Vereine ohne Einzelposten | – | – | −0,4 |
| **Ergebnis** | **−1,2** | **−0,6** | **−2,4** |

## Planfehler 1: Playoff-Heimspiel

`expectedIncome` (`finance/forecast.ts`) rechnet `rawTickets × CALC.PLAYOFF_GAME (1,4)`. `rawTickets` ist der Erlös aller Zuschauer, auch der Dauerkarteninhaber. Dauerkarten gelten aber auch in den Playoffs (W-14, `demand.ts`): Diese Zuschauer zahlen nicht noch einmal. Das Catering steigt um 14 bis 20 % statt um 40 %.

| je Heimspiel, T€ | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Tickets im Plan (rawTickets × 1,4) | 261 | 98 | 62 |
| Tickets gebucht | 173 | 54 | 33 |
| netto nach Kosten: Plan / gebucht | 263 / 147 | 101 / 42 | 66 / 34 |
| Heimspiele nach der Hauptrunde je Verein: Plan / gespielt | 2,0 / 3,3 | 2,9 / 4,4 | 2,3 / 3,4 |
| **Playoffs netto vom Umsatz: Plan / gebucht** | 3,8 / 3,4 | **5,6 / 3,6** | **6,1 / 4,6** |

**Zwei Fehler heben sich teilweise auf:** zu viel Geld je Spiel, zu wenige Spiele. `PLAYOFF_REACH` ist auf Geld geeicht und hat den ersten Fehler zum Teil verdeckt. Deshalb nur zusammen ändern. Außerdem fehlen im Plan die Auswärtsfahrten der Playoffs, und der Schiedsrichter wird wieder herausgerechnet (zusammen 0,4 / 0,9 / 0,5 %, in der Tabelle enthalten).

Zerlegung in Hauptrunde und Playoffs: Der Plan speichert nur die Summe; aufgeteilt mit den geplanten Spielen je Ziel und dem Verhältnis Playoff- zu Hauptrundenspiel aus der Kalkulation 2031 (1,06 / 1,10 / 1,07). Die Hauptrunde trifft danach den Plan (37,8 / 37,5 · 43,8 / 43,6 · 53,3 / 53,5).

**Gegenprobe S5-L1:** Netto je Spiel 264 / 145, 100 / 44, 64 / 33 T€ – gleiches Bild.

**Warum Liga 3 schlechter wurde:** Seit L59 planen dort mehr Vereine mindestens das Viertelfinale (27 → 43 von 78, Klassenerhalt 40 → 17). Die geplanten Playoff-Einnahmen stiegen von 3,9 auf 6,1 %, die echten blieben bei 4,6 %. L59 verstärkt also den Planfehler, ist aber nicht die Ursache. Dass die Verschlechterung insgesamt daran liegt, ist bei einer Welt wahrscheinlich, nicht bewiesen.

## Planfehler 2: Sponsorenaktionen

`CALC.SPONSOR_ACTIONS` plant in allen Ligen 10 % der Grundbeträge. Gebucht wurden 5,8 / 10,7 / 15,8 %. Folge: Liga 1 plant 1,6 % vom Umsatz zu viel, Liga 3 plant 1,1 % zu wenig. In S5-L1 gleich (5,8 / 10,1 / 15,1 %).

## Rest in Liga 3 (1,5 %)

Viele kleine Posten: Verletzte über der festen Annahme 0,2, Strafen 0,1, Klinik 0,1, Ablösen im Nachwuchs 0,1. Der Rest (rund 1 %) ist nicht einem Posten zuzuordnen; ein Kandidat sind Derbys (Spieltag und Ordner kosten 25 % mehr, der Plan rechnet ohne). Playoff-Reisen erklären ihn nicht.

## Entscheidung und Umsetzung (Matthias, 25.12.2026, `k22-ki` 4e2573ee, nicht simuliert)

- **L65** Playoffs nach Ligaformat, Chance je Runde und Tageskarten (Variante A)
- **L66** Sponsorenaktionen aus dem Schnitt der letzten drei Saisons, Startwert 10 % (Variante B)
- **L67** Derbyzuschlag und gelernter Zuschauerfaktor bei Spieltag und Ordnern

**Berichtigung:** Derbys allein kosten nur 7 / 2 / 2 T€ je Verein und Saison. Der größere Teil der Lücke bei Spieltag und Ordnern kommt von volleren Hallen; mit L67 bleiben 33 / 18 / 9 T€ von 79 / 22 / 13 offen.

Wirkung im Plan, ohne Lauf (Endwelten S5-L1 und S5-L1b neu geplant, Gegenprobe Saison 2030):

| Wert | Stelle | Folge im Spiel | Vorher → jetzt (gebucht), Liga 1 / 2 / 3 | Kennzahl |
|---|---|---|---|---|
| Tickets je Spiel nach der Hauptrunde, T€ | `expectedPostGame` → `postPlan` → `expectedIncome`, `seasonCalc`, `successRoom` | Spielerbudget, Untergrenze (Stresstest), Grenze der Erfolgsprämien, Kalkulation des Managers | 261 / 98 / 62 → 171 / 58 / 37 (169 / 58 / 39) | `kmPoPlan` (neu) |
| Heimspiele nach der Hauptrunde je Zielart, Titel bis Pre-Playoffs | `expectedPostRounds` | wie oben | 4,7 / 3,4 / 2,7 / 1,6 → 5,9 / 4,6 / 3,4 / 2,3 (S4-L2, 4 Welten: 5,6 / 4,2 / 3,2 / 2,1) | `kmPoPlan` |
| Chance je Runde, Oberliga | `roundChance` → Sponsorenboni, Mannschaftsprämie, `successRoom` | Oberliga plant weniger Sponsorenboni und Prämien | bisher eine Runde zu leicht; Boni geplant ÷ gebucht 1,30 | `ksBonus`, `kmBonus` |
| Sponsorenaktionen, % der Grundbeträge | `actionShare` → `sponsorExtras` | Spielerbudget | 10 / 10 / 10 → 6,3 / 9,6 / 14,5 (5,5 / 11,4 / 15,0) | `kmActPlan` (neu) |
| Spieltag und Ordner | `derbyHomes`, `expectedHomeGame.fans` → `expectedOtherCosts`, `seasonCalc`, `liquidityForecast`; `fans` auch für den Zuschauerbonus der Sponsoren | Spielerbudget, Vorschau | siehe oben | `kmSurplus`, Zerlegung in `k22-geld` |
| **Spielerkosten im Plan** | `moneyPlan` | schwächere Kader, weniger Ausgaben | 7.656 / 2.445 / 916 → 7.367 / 2.354 / 887 T€ (−3,8 / −3,7 / −3,1 %) | `kmSurplus`, `kmLower`, `kmStrGap` |

**Erwartung**, wenn die Vereine genau das weniger ausgeben: Ergebnis −167 / −32 / −59 → rund +120 / +60 / −30 T€ je Verein und Saison (+0,9 / +1,2 / −1,2 % vom Umsatz). Liga 3 bleibt damit voraussichtlich leicht im Minus.

**A-84** ist überholt: Die gemessenen Spiele dort stimmen, der „Ist“-Betrag war aber mit dem geplanten Ertrag je Spiel hochgerechnet, nicht gebucht. Nur `PLAYOFF_REACH` anzuheben, hätte das Loch vergrößert.

## Nicht geprüft

Ob eine Korrektur wirkt (braucht den Lauf); 1 % Kostenrest in Liga 3; genaue Aufteilung der Prämien auf Punkte, Playoffs und Mannschaft; Saisons 2026 und 2027 je Posten (keine Monatsbücher). Beide Läufe starten mit derselben Welt.
