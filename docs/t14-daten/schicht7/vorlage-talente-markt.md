# Schicht 7: Vorlage „Talente und Markt“ (1.1.2027, Stand 18:30)

Aus dem Gespräch mit Matthias am 1.1.2027. **Noch nicht gebaut, keine Baufreigabe.** E = Matthias hat entschieden, V = Vorschlag von Claude.

## Leitidee

- **E** Eine allgemeine Stärke-Drift ist erlaubt. Sie darf nur den Wettbewerb am Markt nicht zerstören: Anforderungen steigen mit, Schwache fallen unten heraus.
- **E** Erst die ersten Jahre stabilisieren, dann prüft ein langer Lauf (25 Saisons), ob es so bleibt.
- Der Preis einer **festen** Stärke muss fallen, wenn die Liga besser wird. Überschlag: Ein 10er kostet rund doppelt so viel wie ein 9er (65 gegen 31 T€); Liga 2 und 3 steigen 0,31 / 0,21 in elf Jahren, also −2,1 / −1,4 % je Jahr. Gemessen −1,1 / −1,0 %. Das Ziel „−0,5 bis +2 %“ passt deshalb wahrscheinlich nicht. **V** Ersatz: Preis eines für seine Liga typischen Spielers im Verhältnis zum Budget.

## Regeln

| # | Regel | Stand | Heute im Code |
|---|---|---|---|
| R1 | Entwicklungsgrenze = Beginn des obersten Viertels der eigenen Liga (Startwelt: Liga 3 9,0, Liga 2 10,7; Liga 1 keine) | E | fest 9,5 und 13,5 (`LEVEL_CAP`) |
| R2 | Liga 3 übernimmt eigene Talente nach Wert für den Verein | E | feste Zahl 110 in `youth.ts`; Liga 1 und 2 rechnen schon nach Wert |
| R3 | Starke neue Ausländer wachsen mit dem Niveau der Liga 1 | E | fest 13,6 ± 0,7 (`STRONG_IMPORTS`) |
| R4 | Sie kommen nur für Plätze, die ein Verein mit einem Ausländer besetzen will | E | jede freie Lizenz zählt (11 im Kader, 9 dürfen spielen, belegt 9,6) |
| R5 | Erzeugte Lückenfüller liegen um das unterste Zehntel ihrer Liga (Startwelt 9,7 / 7,6 / 6,1) | E | ungefähr Ligaschnitt, rund 150 je Jahr |
| R6 | Laufende Verträge werden erfüllt, kein Ausstieg nach oben | E | wie heute |
| R7 | Junge nahe der Grenze unterschreiben in ihrer Liga nur noch für ein Jahr | E | wünschen zwei Jahre (`YEARS_YOUNG`) |
| R8 | Sie wechseln innerhalb der Liga nur im Notfall | E | Wunsch `CAP_WISH` erst über der Grenze, nur ein Gewicht unter vielen |
| R9 | Für den Sprung nach oben nehmen sie weniger Gehalt als ein Älterer gleicher Stärke | E | kein Nachlass; Zuschlag für Potenzial |
| R10 | Liga 1 und 2 suchen für ihre U23-Plätze gezielt solche Talente | E | U23-Plätze zählen im Gebot, aber Breite wartet, bis das Gerüst steht (L86) |
| R11 | Talentpool je Jahrgang mit fester Obergrenze; Akademie findet (Potenzial) und bildet aus (Stärke beim Eintritt); Start klein wie heute | E Grundidee | jeder Verein erzeugt eigene Talente |
| R12 | Top-Talente (O-156) kommen aus diesem Pool | V | zusätzlich, nur wenn ein Manager mitspielt |

## Startwerte (V, entscheidet Matthias)

| Wert | Vorschlag | Grund |
|---|---|---|
| „nahe der Grenze“ | ab 0,6 darunter | Beispiel von Matthias: Grenze 9, Spieler 8,4 |
| „jung“ | bis 24, mindestens 0,5 Punkte Luft | darüber lohnt das Warten nicht mehr |
| Notfall (R8) | ab 1. Juni ohne Angebot von oben | dann sind die meisten Plätze oben vergeben, ein Jahr Vertrag reicht |
| Gehaltsnachlass für den Aufstieg | 20 % | spürbar, aber über dem Mindestgehalt |
| U23-Plätze in Liga 1 und 2 | Gebote ab November, ohne auf das Gerüst zu warten | Liga 3 bietet sonst zuerst |

## Nebenwirkungen

| Regel | Mögliche Folge | Kennzahl |
|---|---|---|
| R1 | Liga 2 wird viel strenger als heute (10,7 statt 13,5); gute Zweitligaspieler stagnieren, auch beim Manager | Stärke-Drift Liga 2, Abstand der Ligen |
| R1 | Steigt das Viertel durch Absteiger von oben, steigt die Grenze mit | Stärke-Drift der letzten fünf Saisons |
| R4 | Liga 1 wird eher schwächer, die Ligen rücken weiter zusammen | Abstand Liga 1 zu Liga 2 (neu) |
| R5 | unterstes Zehntel zieht sich selbst nach unten | unterstes Zehntel je Liga (neu) |
| R5 | Liga 3 wird insgesamt schwächer | Stärke-Drift Liga 3 |
| R7 | mehr auslaufende Verträge, mehr Wechsel, weniger Bindung | Neuzugänge und Verlängerungen je Verein |
| R7–R9 | Liga 3 verliert Eigengewächse, heute 1,06 bei Ziel ab 1 | Eigengewächse |
| R9 | Ältere in Liga 2 werden verdrängt (gewollt) | Alter, Karriereenden |
| R2 | mehr oder weniger Übernahmen in Liga 3 | Übernahmen je Liga |

Für den Manager gelten alle Regeln gleich. Er sieht den Wunsch im Verhandlungsfenster (Text nötig).

## Ziele

- Talente Liga 3 an der Grenze mit auslaufendem Vertrag: ab 60 % steigen auf, höchstens 15 % gehen zu einem anderen Drittligisten (E).
- **V** Markt: Anteil der Abschlüsse mit mindestens zwei Bietern sinkt nicht (S6-L2: rund 28 %); Preis des typischen Spielers zum Budget bleibt stabil; Budget wird genutzt; Abstand der Ligen bleibt.

## Reihenfolge (V)

1. Vorhandenen Lauf `o151-l3` auswerten: Wird der Markt über zwölf Jahre schwächer? Kein neuer Lauf.
2. Paket A bauen: R1 bis R10 (Markt und Wechsel).
3. Vergleichslauf 8 Welten × 12 Saisons, heutiger gegen neuer Stand, rund 1¾ Stunden.
4. Paket B: Talentpool (R11, R12), danach eingestellt auf das Ergebnis von A.
5. Extremstrategien, Gegenprüfung, langer Lauf 25 Saisons als Abnahme.

## Nicht geprüft

- Wie viel jede Regel einzeln beiträgt; der Vergleichslauf zeigt nur die Summe.
- Ob Zweitligisten den Talenten heute zu spät oder gar nicht bieten.
- Wirkung auf einen Manager-Verein.
- Die Zahlen zur Startwelt stammen aus acht erzeugten Welten, nicht aus gespielten Saisons.
