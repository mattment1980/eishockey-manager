# S5-L5 – Auswertung (27.12.2026)

Stand `k22-ki` c8464ce5 (Sammelbau 3 mit B-52 und B-53), 4 Welten (2026–2029) × 12 Saisons, Laptop, Ende Code 0, Dauerprüfungen ohne Befund, keine ungültigen Werte. Vergleich: S5-L3 (a9719838) auf denselben Welten, mit den neuen Prüfregeln auf beiden Läufen (`vergleich-s5-l3.txt`, alle Zeilen). Vier Welten sind grob; Zeilen mit 44 Fällen schwanken um rund ±15 Punkte.

**Ampeln:** rot 19 → 16, gelb 67 → 58, grün 350 → 364. 15 Zeilen schlechter, 35 besser. (Neue Zeilen aus A-114 bis A-120 zählen nur in S5-L5 mit.)

## Wirkung der Bauteile

| Teil | Wert | S5-L3 | S5-L5 | Urteil |
|---|---|---|---|---|
| A-117 Geldplan folgt dem Ziel | Sponsorenboni geplant ÷ gebucht (L1 / 2 / 3), Ziel 0,9–1,1 | 0,88 / 0,85 / 0,83 | 0,96 / 0,93 / 0,95 | wirkt |
| | Vereine über 105 % des Spielerbudgets, Ziel ≤ 5 | 1,3 / 5,2 / 7,1 % | alle ≤ 5 (L2 3,1, L3 4,2) | wirkt |
| A-116 Staff passt sich an | Staffkosten der Absteiger in Liga 3 vom Umsatz | 15,3 % | 12,0 % | wirkt |
| | davon mit 15 % und mehr | 23 von 44 | 11 von 44 | wirkt |
| | Kernrollen, die unbesetzt bleiben | – | 0 | in Ordnung |
| A-115 Mäzen gleicht aus | Ausstiege in vier Welten (aus den Endwelten gezählt; je Welt und zehn Saisons, Ziel ≤ 1) | 9 (1,9) | 7 (1,5) | kaum anders, über dem Ziel |
| | tiefe Saisons (< −8 % vom Umsatz) der Mäzenvereine | 49 von 414 | 38 von 400 | wirkt schwächer als überschlagen |
| zusammen | tiefe Saisons aller Vereine | 77 | 63 | besser |
| | länger als zwei Saisons am Stück tief, je Welt | 2,0 | 1,5 | besser |

**Abstürze in Liga 3** (Konto im Minus und mindestens 0,8 schwächer als die Liga): 9 → 11 Vereine, also nicht seltener. Sie sind aber viel milder: Kontostand am Ende −7 bis −55 % vom Umsatz bei sechs von neun Vereinen, jetzt höchstens −9 %. Mehrjährig waren fünf Vereine, jetzt zwei. Die Schuldenspirale ist gebrochen, schwache Jahre gibt es weiter.

**Gesperrte Vereine mit Jugend (O-125):** Sperren in Liga 3 27 → 18. Zugeteilte Jugendspieler bei Gesperrten im Schnitt 1,8 (vorher 6,5, damals von Hand gezählt; nur ungefähr vergleichbar). Acht und mehr haben 14 von 2.376 Vereinssaisons, fast alle in Liga 3 mit knapper Kasse.

## Mäzene genauer (O-120)

95 Zahlungen in 400 Mäzen-Saisons, zusammen 29,5 Mio. (Liga 1 im Schnitt 540 T€, Liga 2 250 T€, Liga 3 80 T€). Der Überschlag hatte 74 bis 98 Zahlungen und rund 10 Mio. erwartet, die Summe ist also dreimal so hoch.

Nach dem Ausgleich enden 68 % wieder im Minus. Geprüft: kein Rechenfehler, der Plan geht mit Ausgleich genau auf null auf. Grund: Bei Mäzenvereinen ist die Untergrenze meist 0 (mutiger Vorstand), sie planen ohne Polster. Bleibt der Erfolg aus, fehlen in Liga 1 und 2 rund 4,5 % vom Umsatz an Tickets und Sponsoren. 21-mal kam der Ausgleich nur ein Jahr lang, 10-mal zwei Jahre, 11-mal drei Jahre und mehr (längste Strecke acht Jahre). Jede Zahlung kostet Stimmung.

**Berichtigung (27.12., B-54):** Die Kennzahl „Mäzen steigt aus“ (1,46 → 0,42) zählt nur Ausstiege nach einer Bitte während der Saison. Ausstiege am Saisonwechsel (`backerSeason`) fehlen. Aus den Endwelten gezählt sind es 9 → 7. In S5-L5 gingen sie nach 1 bis 7 Zahlungen.

**Nach dem Ausstieg** bleibt der Verein ein Mäzenverein mit risikofreudigem Vorstand, nur ohne Geldgeber (`boardCharacter` liest nur den Vereinstyp). Kontostand danach: in S5-L3 73 % der 52 Saisons im Minus, 33 % tief (Zeitpunkt des Ausstiegs bei zwei von neun aus dem Vertrauen nachgerechnet).

## Neu rot

**Nachtrag (27.12.):** Die Regel fürs Zusatzpersonal misst jetzt am Umsatz (A-121, Matthias, `01e98341`): 0,2 / 0,5 / 1,4 %, grün. Damit sind es 14 rote Zeilen statt 16 (S5-L3 weiter 19). Die Dateien hier zeigen noch die alte Regel.

- **Zusatzpersonal weicht über 10 % vom Plan ab:** Liga 2 4,2 → 8,8 %, Liga 3 4,9 → 13,7 % (Ziel ≤ 5). Messung: Der Plan rechnet mit dem üblichen Gehalt der Stelle, die eingestellte Person ist etwas besser oder schlechter. Seit A-116 wird mehr eingestellt. Die Summe stimmt (bezahlt ÷ geplant 1,00–1,01), eine Abweichung macht bei ersetztem Staff rund 8 T€ in Liga 3 aus. Über 1 % vom Umsatz: 0,2 / 0,5 / 1,4 %, wie in S5-L3 (0,2 / 0,6 / 1,4 %).
- **Etats Liga 1 gehen im Lauf der Jahre auseinander:** ohne Neulinge −1 → +21 % (Ziel ≤ 10), Spielergehälter −12 → +15 %. In allen vier Welten steigend (+11 bis +27 %). Der Abstand selbst bleibt im Ziel (3,1-fach, Ziel ≤ 3,5). Ursache offen.
- **Ausreißer-Serie Liga 1** 4 → 6 von 44 Saisons (Ziel ≤ 10 %): Zufall möglich.
- **Kader unter Klassenerhalt Liga 2** 1,14 → 1,30 (Ziel ≤ 1), **Auslastung Liga 2** 86 → 87 % (Ziel 74–82): vorher gelb, kaum bewegt.

Weiter rot und schon verteilt: Topscorer und Tore der Verteidiger (O-83), Ergebnis Liga 3 −0,8 % vom Umsatz (O-122), Frische in Liga 3 7,6 % im roten Bereich, Euphorie-Phasen.

## Regression gegen Schicht 4

146 von 385 Zeilen verschoben, 28 mit schlechterer Ampel (S5-L3: 142 und 33). Neu schlechter: Auslastung Liga 2, Ausreißer-Serie Liga 1, Spieltage mit vielen Verletzten Liga 3 (12,4 %, Ziel ≤ 12). Nicht mehr schlechter: Tore Liga 1, Hauptrunden-Erster wird Meister Liga 1 und 2, Mäzen-Ausstiege (Kennzahl unvollständig, B-54), Überraschungen Liga 1, Top 4 gegen Bottom 4 und Auslastung Liga 1, Siegchance bei +3 in Liga 3. Ein Teil davon liegt an den neuen Zielen (A-118, A-120).

## Nicht geprüft

- Verein des Managers: Mäzen mit Minus, Meldung, Fenster und Knöpfe im Browser.
- Einzelwirkung der Bauteile: Ein gemeinsamer Lauf trennt sie nicht.
- Ursache der auseinandergehenden Etats in Liga 1.
- Rundreise-Test und neue Fingerabdruck-Basis (`check:full`), `simlab eichen`.
- Auswertungsfehler in `schicht4.md` (Info-Zeile ohne Ziel stand rot) ist behoben (`cc7f718`, nur Bericht); die Datei hier ist neu erzeugt.
