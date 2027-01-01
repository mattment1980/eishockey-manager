# B-66/O-151: Liegendes Geld der Reichen und Ausreißer (31.12.2026)

Grundlage: Lauf `o151-l2` (Stand K1 + K2). **Kein neuer Messlauf.** Die vier Welten wurden in der Cloud mit Mitschrift nachgespielt (35 Saisons); die Abschlüsse stimmen in jeder verglichenen Saison genau mit dem Lauf überein. Dazu Gegenproben: 11 einzelne Sommer, je einmal mit und ohne Änderung. Zahlen: `docs/t14-daten/o151-l2/nachspiel/`.

## 1. Warum die Reichen Geld übrig haben

Vier Reichste der Liga 1: rund 9,2 Mio. € Spielerbudget, davon am 1.9. rund 1 Mio. € übrig (11 %; übrige Vereine 6 %).

| Schritt | Beleg |
|---|---|
| Das Geld ist schon im Mai übrig | 8,1 % (K1 + K2) gegen 2,1 % (`vorher`). Davon: laufende Verträge 3,1 Punkte billiger, offene Plätze 2,0 billiger, Budget 0,9 größer |
| Mehr Geld macht den Kader nicht besser | Anheben des Kaderplans scheitert in 412 Fällen 292-mal, weil der Markt die Stärke nicht hergibt, 62-mal am überdehnten Platz, nur 20-mal am Geld |
| Die anderen Töpfe sind voll | 108 Sommer: Akademie 101-mal an der Obergrenze, in Halle und Geschäftsstelle 104-mal nichts Lohnendes |
| Der Prestigetopf schließt zu früh | `aiGroundsClub` baut nur, solange die Erwartung über dem Prestige liegt. Stuttgart: Erwartung/Prestige 28/29, 32/32, 43/43, 51/51 bei 11–13 Mio. € Konto (Obergrenze rund 3) |
| Das Konto speist das Budget | `moneyPlan` gibt einen Teil des Kontos über der Obergrenze ins Spielerbudget (Stuttgart 1,0–1,7 Mio. € im Jahr). Der Kader kann es nicht nutzen, es fällt zurück aufs Konto |
| Nach dem 16.8. verteilt niemand mehr | Der endgültige Zielanstieg hebt danach bei rund 29 % der Reichen das Budget; Rest 9,7 → 11,3 % |

Die alte Bietregel hat dieses Geld in Überzahlungen verbrannt (38 statt 8–10 Fälle über 4×, Preise +1 bis +1,6 % im Jahr). Die neue Regel erzeugt den Überschuss nicht allein, sie macht ihn sichtbar. Die frühere Erklärung „der eingesparte Aufpreis bleibt liegen“ deckt nur gut 2 der knapp 6 Punkte.

**Nebenwirkung der neuen Regel (Lücke 1):** L47 sagte: Bringt Geld anderswo keine Stärke mehr, zählt nur der Spieler, nicht sein Preis. `planMarket.ts` (`planRound`) setzt `value` mit der neuen Bietregel immer auf `null`, damit ist L47 aus. In 356 von 1.380 Wahlentscheidungen der Reichen brachte Geld anderswo nichts; in 116 davon hätte ohne Preisabzug ein im Schnitt um 1,0 stärkerer Spieler gewonnen.

## 2. Die zehn Ausreißer

| Spieler | Verein, Datum | Marktpreis → Zusage | Zweiter | Woher das Höchstgebot kam |
|---|---|---|---|---|
| Lennart Fritz, LD, 19 | Hamburg 12.7.2028 | 29.000 → 473.000 (16,4×) | 100.000 | Plan B: 27 Punkte Vorsprung × 14.700 €, davon rund 32 Punkte U23-Pflichtwert |
| Silva, C, 18 | Landshut 9.7.2028 | 24.000 → 146.000 (6,0×) | 66.000 | Plan B, U23-Pflichtwert rund 28 Punkte |
| David Rossi, C, 28 | Nürnberg 18.10.2030 | 56.500 → 311.000 (5,5×) | 72.000 | Plan B gegen Spieler zum Mindestgehalt; hitzig, geht aufs Ganze |
| Xaver Pfeffer, LD, 30 | Stuttgart 18.10.2030 | 65.000 → 342.500 (5,3×) | 86.500 | 27 % freies Geld, Finanzkraft 2,0 → 29.400 € je Punkt; normale Grenze 87.000 |
| Fabio Steiner, C, 20 | Hamburg 11.7.2029 | 83.000 → 413.000 (5,0×) | 126.500 | Plan B 413.000, normale Grenze 107.000; 16.000 € je Punkt |
| Gabriel Pawlak, C, 19 | Duisburg 23.7.2029 | 24.000 → 115.500 (4,8×) | 71.500 | Plan B 201.000, normale Grenze 31.000 |
| Dawid Huber, RW, 20 | Leverkusen 24.7.2035 | 47.000 → 222.000 (4,7×) | 65.000 | Plan B 395.000, normale Grenze 68.000 |
| Marius Krebs, RD, 22 | Landshut 6.10.2034 | 46.500 → 204.000 (4,4×) | 58.000 | nur Ersatz zum Mindestgehalt; siehe Lücke 5 |
| Jens Kübler, LD, 30 | Nürnberg 14.10.2033 | 67.000 → 288.000 (4,3×) | 88.000 | Plan B 296.000 gegen Spieler zum Mindestgehalt, normale Grenze 94.000; hitzig |
| Gabriel Doğan, RW, 17 | Hamburg 23.7.2031 | 35.000 → 140.000 (4,0×) | 72.500 | Plan B 145.000, normale Grenze 60.000 |

**Beispiel Steiner:** Hamburg bot 105.500, Duisburg führte mit 126.500. Rund 133.000 hätten gereicht. Hamburg legte verdeckt 413.000 hin, genau sein Höchstgebot.

### Lücken im Code

1. **L47 ist aus** (siehe oben).
2. **Letzte Runde ohne Blick auf die Mitbieter** (`finalBids`): Der Verein legt 50–100 % der Luft bis zu seinem Höchstgebot drauf, egal wo die anderen stehen. In 627 letzten Runden der Liga 1 mit Gegenbieter zahlt der Sieger im Mittel 1,04× des Zweiten; in den 9 Fällen über 2× Marktpreis das 1,5- bis 3,9-Fache.
3. **Plan B rechnet mit überhöhten Euro je Punkt** (`bidLimit`): 10.000–29.000 € statt rund 2.800 € am Markt bei Fritz. Freies Geld und Finanzkraft erhöhen den Satz. Alle 19 Höchstgebote über 4× in den mitgeschriebenen letzten Runden kommen aus Plan B.
4. **U23-Pflichtwert und Zukunft zählen wie heutige Stärke**, und im Oktober ist der Vergleich oft nur ein Spieler zum Mindestgehalt.
5. **Neu, unabhängig davon (B-68):** Ein Verein holt den Spieler zurück, den er als Unruhestifter abgefunden hat. Krebs: 18.9. aufgelöst, 22.9. neues Angebot von Landshut, 6.10. Vertrag über 204.000 €, 23.10. wieder aufgelöst. `offerable` prüft das nicht. Selten: 1 belegter Fall.

## 3. Gegenproben

Unterschied zum Stand K1 + K2 auf denselben Sommern, Mittel [95-%-Bereich].

| | A: letzte Runde begrenzen | A + B1: L47 zurück | A + B2: L47 stufenlos |
|---|---|---|---|
| Sommer | 11 | 11 | 11 |
| Zusagen über 2×, alle Ligen | 12 → 1 | 12 → 1 | 12 → 0 |
| Zusagen über 4× | 4 → 0 | 4 → 0 | 4 → 0 |
| Rest vier Reichste L1 (10,9 %) | −0,1 [−0,4 … +0,3] | −0,1 [−1,7 … +1,6] | **−1,8** [−3,0 … −0,7] |
| Rest vier Reichste L3 (6,9 %) | −0,6 [−1,3 … +0,1] | −1,6 [−3,0 … −0,3] | −1,4 [−2,7 … 0,0] |
| Abstand reich–arm L1 (1,51) | 0,00 [−0,01 … +0,01] | +0,03 [−0,02 … +0,07] | **+0,06** [+0,02 … +0,10] |
| Gehalt ÷ Marktpreis | −0,01 | −0,01 | 0,00 |

Ein kleinerer Plan-B-Satz (ohne freies Geld und Finanzkraft) half in 4 Sommern nicht: weiter 7 Zusagen über 2×, Rest nicht kleiner. Verworfen.

## 4. Maßnahmen

**A – Letzte Runde mit Blick auf die Mitbieter.** Ein Verein bietet höchstens so viel, wie der stärkste Mitbieter normal bieten würde, mindestens einen Schritt über dem besten offenen Gebot. Sein Höchstgebot bleibt die Obergrenze.
Für: beseitigt die Ausreißer, keine neue Zahl, sonst messbar nichts verschoben. Wider: weniger Überraschung; ein Manager kann einen reichen Verein mit knapp mehr als dessen normalem Gebot schlagen. Beim Bau beachten: Was nötig ist, um den Spieler zu überzeugen, bleibt erlaubt; die Annahme nutzt nur, was ein Verein über Marktpreis und Finanzkraft der anderen schätzen kann.

**B2 – L47 stufenlos zurück.** Der Preis zählt bei der Auswahl nur, soweit er das Geld übersteigt, das ohnehin übrig bliebe.
Für: Die Reichen nehmen den stärkeren statt den billigeren Spieler, −1,8 Punkte. Wider: löst das Problem nicht (11 → 9 %), und die Schere geht um 0,06 auf. Im Lauf stand sie mit +0,20 schon auf der Grenze.

**C – Prestige über die Erwartung hinaus.** Reiche Vereine bauen mit dem Überschuss weiter, auch wenn die Erwartung erfüllt ist (nur KI, nur aus dem Überschuss, Reserve bleibt).
Für: Das Geld ist wirklich weg, vom Budget und vom Konto, ohne Wirkung auf Kader oder Preise. Wider: ändert P-23 und gehört nicht zu den letzten Änderungen; mehr Unterhalt; Wirkung **nicht gerechnet**, auch nicht, wann die Bauplätze voll sind.

**D – Entnahme vom Konto nur, soweit der Kader sie nutzen kann.** Für: Das Budget sieht sauber aus. Wider: Das Geld bleibt auf dem Konto; Rücklagen steigen eher. Nicht empfohlen.

**E – Zurück zur alten Bietregel.** Weniger liegendes Geld, dafür Preisauftrieb und mehr Ausreißer. Nicht empfohlen.

**Empfehlung:** A und C bauen, B-68 als kleine Korrektur dazu; B2 weglassen, weil es die Schere öffnet und wenig bringt. Danach ein Lauf mit zwei Ständen (A; A + C), damit die Wirkung von C getrennt sichtbar ist.

## 5. Nicht geprüft

- Langzeitwirkung aller Maßnahmen auf Konto, Preisdrift und Schere: Die Gegenproben umfassen je nur einen Sommer; aufeinanderfolgende Sommer einer Welt sind nicht unabhängig, die Bereiche deshalb eher zu eng.
- Maßnahme C und D überhaupt.
- Wie sich A für einen menschlichen Manager im Bieterkampf anfühlt.
- Häufigkeit von B-68: geprüft nur über Zusagen im Lauf, nicht über abgelehnte Angebote.

## 6. Rückmeldung von Matthias (1.1.2027) und neuer Vorschlag

Matthias: In der letzten Runde soll ein Verein je nach Finanzkraft einen Sicherheitspuffer bieten. Maßnahme C gefällt ihm nur bedingt; lieber soll der Markt das Geld wieder aufnehmen, etwa bei den Spitzenspielern. Stand: **Vorschlag, nichts entschieden, nichts gerechnet.** Grundlage sind vorhandene Läufe und sieben gespeicherte Aprilstände der Welt 2028.

**A entschieden (Matthias 1.1.2027):** Letztes Gebot = eigenes Gebot + Spielraum in Euro (Aufpreis aus L85: Schätzfehler der Scouts × Bietertyp × Finanzkraft, mit K2), nie über dem Höchstgebot. Klar vorne und vorne: nichts; knapp: halber Spielraum; hinten: ganzer; klar hinten: ganzer, nüchterne Bieter steigen aus. Der Bietertyp zählt nur über den Spielraum. Ersetzt die Anteile an der Luft bis zum Höchstgebot aus L51 (`FINAL_RAISE`). Was nötig ist, um den Spieler zu überzeugen (L37), bleibt erlaubt. Der Verein nutzt nur, was er weiß: eigenes Gebot, Marktpreis, Stufe; fremde Beträge kennt er nicht. Die Gegenproben `m2` in Abschnitt 3 setzten Wissen über die Gebotsgrenzen der anderen voraus und belegen diese Regel nicht.
Überschlag an 23 der 62 Zusagen über 2× (nur das Gebot des Siegers neu gerechnet, fehlender Spielraum mit rund 30 % vom Marktpreis angesetzt): 2 bleiben über 2×, keine über 4× (alle 10 Fälle geprüft). Noch nicht gebaut, nicht gerechnet.

**Wohin das Geld der vier Reichsten früher floss** (Aufpreis × Laufzeit in % vom Spielerbudget, ab Saison 5):

| Stärke | `vorher` | K1 + K2 |
|---|---|---|
| unter 12 | 0,8 | 0,6 |
| 12 bis 14 | 2,6 | 0,9 |
| ab 14 | 0,5 | 0,1 |

Der Markt nahm das Geld also bei guten Durchschnittsspielern, nicht an der Spitze. Spieler ab 14 kosteten auch früher kaum mehr als den Marktpreis: Bei 65 bis 90 % ihrer Abschlüsse bot nur ein Verein, bei Verlängerungen bei rund 88 %. 70 % der Abschlüsse mit Stärke 14 und 82 % ab 15 gehen an die vier Reichsten.

**C neu – Spitzenspieler kennen ihren Wert:** Verhandelt ein Spieler, den ein anderer Verein in seine ersten Reihen nehmen würde und bezahlen könnte, verlangt er mindestens, was dieser normal bieten würde. Keine Stärkeschwelle, keine neue Zahl; gilt für KI und Manager. Ändert den Grundsatz aus P-08, dass die Forderung nicht davon abhängt, wer bietet.
Überschlag: Ein solcher Rivale findet sich bei 15 % der Spieler mit Stärke 12, 33 % mit 13, 25 % mit 14, 10 % ab 15. Zahlten die vier Reichsten überall diesen Preis, wären das rund 370.000 € je Verein (rund 4 % vom Budget). Das ist eine Obergrenze fürs erste Jahr, weil Verträge erst nach und nach auslaufen; danach zieht der Basispreis mit.
Risiken: Anteil der bestbezahlten 15 % steigt (34,4 %, Ziel 33 %), Vereine auf Platz 5 bis 8 verlieren ihre Besten eher, Preisauftrieb bei Stärke 13 bis 15.

## 7. Woher die vielen Spieler der Stärke 9 und 10 kommen (O-99, 1.1.2027)

Kein neuer Lauf: neun Aprilstände der Welt 2028 (jeder Spieler einzeln verfolgt) und vier Endwelten von `beides`. Skripte: `nachspiel/flow*.ts`.

- Nicht mehr Spieler insgesamt (Profis und Vereinslose 1.465 → 1.387), sondern stärkere: unter Stärke 8 rund 416 → 237, Durchschnitt 9,34 → 9,69.
- Herkunft der 9er und 10er: im April 2027 97 % Startspieler; in den Endwelten nach 12 Saisons 63 bis 66 % aus den KI-Akademien (`aiIntake`), 16 bis 19 % Nachschub, 17 bis 19 % Startspieler.
- Zugang im Schnitt je Jahr (Welt 2028): 39 von unten hinein (26 am Anfang, um 50 zwei bis drei Jahre vor Schluss), 12 von oben, 14 neu. Von den Aufsteigern aus dem unteren Bereich kommen 69 % aus der Akademie, 84 % sind unter 24.
- Akademie: je Jahr rund 60 Spieler mit 18, Stärke 8,0, Potenzial 10,5; rund 140 schwächere Talente hören jeden Sommer auf. Die Startwelt hatte unter 21 nur Potenzial 9,4. Von 66 Spielern des Jahrgangs 2028 sind 2035 noch 59 da.
- Ziel 9 bis 10: Ab 24 stehen 61 bis 66 % der Akademiespieler dort. Dazu bremst `LEVEL_CAP` in Liga 3 das Wachstum ab 9,5: 94 % ihrer 9er und 10er liegen unter Stärke 10 (April 2027: 73 %).
- Abgang: Spieler von 24 bis 31, die aus dem Bereich ganz verschwinden, 35 (2027/28) → 4 bis 14 je Jahr.
Nicht geprüft: Wirkung einer Änderung; ob das Muster in den anderen Welten auch im Verlauf gleich ist (dort nur Endstand).

### Nachprüfung auf Rückfragen von Matthias (1.1.2027, berichtigt Abschnitt 7)

- **Der Überschuss liegt nur bei Stärke 9,0–9,9, nicht bei 10.** April 2027 (Welt 2028) gegen Schnitt der vier Endwelten: unter 8: 416 → 225; 8: 269 → 322; 9: 252 → 371; 10: 213 → 171; ab 13: 86 → 127.
- **Warum 9 statt 8:** nicht die Grenze der Liga 3, sondern das Potenzial. In der Startwelt lag es bei 18 % der Spieler unter 8, bei den Akademiespielern der Endwelten bei unter 1 %; ihr häufigstes Potenzial ist 10 bis 11.
- **Warum 9 statt 10:** hier wirkt die Grenze. In Liga 3 haben in den Endwelten 115 bis 146 Spieler unter 31 mit Stärke 9 bis 10 noch mindestens 0,5 Punkte Luft (April 2027: 18).
- **Spieler ab 13 kommen nicht aus der Akademie, sondern als erzeugte Ausländer** (`STRONG_IMPORTS`, Stufe 1: Stärke 13,6 ± 0,7): In acht Jahren 142 Zugänge ab 13, davon 110 neue Ausländer, 24 hochentwickelt (Akademie 6). Bestand in den Endwelten: 63 % Nachschub-Ausländer, 22 % Akademie. Warum mehr kommen als gehen, ist nicht geprüft.
- **Unzufriedene Talente wollen weg, kommen aber oft nicht hoch** (Liga 3, ab 9,5, unter 31, mit Luft; 221 Spielerjahre): Der Wunsch (`CAP_WISH`) zählt nur beim Verhandeln. Auslaufender Vertrag (81): 30 steigen auf, 33 gehen zu einem anderen Drittligisten, 6 bleiben, 12 weg oder frei. Sonst (140): 29 steigen auf, 111 bleiben in Liga 3. Dabei haben in Liga 2 136 bis 185 Spieler weniger als 9,5. Warum Zweitligisten nicht öfter zugreifen, ist nicht geprüft.

## 8. Neubewertung: Das Geld der Reichen ist ein altes Polster, kein laufender Überschuss (1.1.2027)

Aus dem Lauf `o151-l2` (4 Welten × 12 Saisons), vier Reichste der Liga 1, Mittel je Verein:

| Saison | Jahresergebnis | Konto | Konto ÷ Umsatz | ungenutztes Budget |
|---|---|---|---|---|
| 2 bis 5 | +0,42 / +0,77 / +0,58 / +0,76 Mio. € | 3,9 → 7,0 Mio. € | 20 → 32 % | 8 bis 15 % |
| 6 bis 12 | im Mittel −0,2 Mio. € | 6,7 → 5,8 Mio. € | 30 → 25 % | 7 bis 12 % |

- Ab Saison 5 ist das Jahresergebnis im Mittel −0,07 Mio. €: Die laufenden Einnahmen werden ausgegeben.
- Das ungenutzte Budget (9,6 %) ist etwa so groß wie das Einmalgeld, das `moneyPlan` jedes Jahr aus dem Konto ins Budget gibt (8,9 %). Ohne Einmalgeld bleiben 0,4 % übrig (nur 6 Vereinsjahre). Die Kennzahl zählt also jedes Jahr dasselbe Polster neu.
- Gegen `vorher` liegt das Konto in Saison 12 rund 1 Mio. € höher (25 statt 20 %); der Unterschied entsteht bis Saison 5 (2,5 Mio. €) und schrumpft seitdem.
- Am größten ist das Polster bei Stuttgart (Saison 12: 28 bis 37 % vom Umsatz, Spitze 61 %).

**Vorschlag:** A und B-68 bauen; C (Spitzenspieler) und Prestige über die Erwartung hinaus nicht. Letzteres widerspräche der Entscheidung zu K-19 vom 15.12.2026, dass nur sportlicher Erfolg die Erwartung treibt.
