# Sommertest 1.1.2027: früher planen oder weniger freie 9er und 10er?

11 gespeicherte Welten (Stand `o151-l2`), jede mit dem aktuellen Code von Anfang April (ein Stand 3. März, einer 14. März, einer Ende Januar, einer Ende April) bis Anfang Oktober gespielt, 6 Varianten = 66 Sommer. Gepaarter Vergleich, ± = 95-%-Bereich. Alle Zeilen: `sommertest-ergebnis.txt`.

Messgröße: mittlere Abweichung der Abschlüsse vom Basispreis in Punkten, deutsche Feldspieler 24–30; wer ohne Angebot geht, zählt mit seiner letzten Forderung.

| Variante | Stärke 9 | Stärke 10 | ohne Angebot, Stärke 10 |
|---|---|---|---|
| heute | −5,9 | −6,3 | 13 % |
| Plan ans Restgeld ab 1. Juni | +1,4 ±1,3 | +0,6 ±1,8 | +3 ±3 |
| ab 1. Mai | +2,9 ±2,0 | −0,6 ±3,0 | +3 ±6 |
| ab 1. Mai, tiefste Forderung 80 % | +5,2 ±1,4 | +1,6 ±1,9 | +5 ±3 |
| **20 % weniger freie 9er/10er** (34 Spieler) | **+4,4 ±2,1** | +2,1 ±2,9 | **−5 ±4** |
| **40 % weniger** (59 Spieler) | **+7,3 ±2,7** | **+4,1 ±1,9** | **−8 ±4** |

## Ergebnis

1. **Das Überangebot drückt den Preis – belegt.** Je weniger freie Spieler, desto näher am Basispreis, bei beiden Stärken und mit der Menge zunehmend. Mehrere Bieter: +9 / +14 Punkte (Stärke 9), +5 / +12 (Stärke 10). Die Nachbarstärken 11 und 12 bleiben gleich. Matthias hatte recht; die Korrelation über Jahre konnte es nicht zeigen, weil der Bestand in allen Welten fast gleich wächst.
2. **Früher planen hilft nur den 9ern.** Bei Stärke 10 kein Effekt: etwas schwächere Pläne suchen weniger 10er.
3. Mit 80 % als tiefster Forderung reicht es bei 9, bei 10 nicht sicher; dafür fällt der Preis bei Stärke 8 (kleinster Basispreis 15.000 statt 16.000 €).

Umrechnung auf den Drift, grob (die Hälfte der Jahresabschlüsse liegt im Testzeitraum, die Hälfte der Abweichung wird zum Preis): 20 % weniger → rund +1,1 / +0,6 % je Jahr, 40 % weniger → +1,8 / +1,1, 1. Mai → +0,7 / −0,2, 1. Mai mit 80 % → +1,3 / +0,4. Heute −1,1 / −1,0.

Nebenwirkungen: Kaderstärke, ungenutztes Budget, Kadergröße und dünne Positionen ändern sich kaum (1. Mai: Liga 2 −0,04 Stärke). Notkäufe ab 1. Juli: 1. Mai −27 von 68, weniger Spieler +13 / +23.

## Folge

- Hauptstellgröße ist der **Zugang an 9ern und 10ern** (Schicht 7, Jugend und Entwicklung, O-99, O-154). Richtwert: Der Bestand wächst nicht weiter; 443 → 538 in sieben Saisons entspricht grob der Variante „20 % weniger“.
- Zweite Stellgröße nur, wenn das nicht reicht: früher planen mit tiefster Forderung 80 % (`frueher-planen.patch.txt`, nicht eingebaut).

## Nicht geprüft

- Wirkung über mehrere Jahre und Rückwirkung auf die Vereine
- welcher Zugang (Akademie, Training, Ausländer, Nachschub) gedrosselt werden soll
- Im Test gingen die Spieler auf einen Schlag in die Regionalliga; im Spiel würden sie gar nicht erst entstehen
