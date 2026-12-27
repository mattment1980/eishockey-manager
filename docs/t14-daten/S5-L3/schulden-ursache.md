# O-120 – Warum Vereine nicht aus den Schulden kommen (27.12.2026)

Kein neuer Lauf. Grundlage: Code `a9719838`, Läufe S5-L3 (4 Welten) und S5-L2 (8 Welten), Endwelten S5-L3. „Tief“ = Konto unter −8 % vom Umsatz.

## Ergebnis

1. **Vor allem ein Problem der Mäzen-Vereine.** Tief enden in S5-L3 45 von 408 Saisons (11,0 %), bei allen anderen Typen zusammen 22 von 1.880 (1,2 %). S5-L2: 4,1 % (Welten 2026–2029) und 8,6 % (2030–2033) gegen 1,1 %. Die drei längsten Strecken (`c-kie`, `c-rok`, `c-erd`) sind Mäzen-Vereine.
   - **Der Mäzen zahlt Schulden nicht.** Im Plan springt er nur ein, wenn das Ziel um zwei Stufen fiele (L31); gebeten wird er erst ab Sparstufe 2 (`aiBackerMonth`). Zuschuss über 0 in 2 % der Saisons. `c-kie` (2029) startet neun Saisons im Minus. In den ersten fünf ist der Mäzen, ein Milliardär, noch da und zahlt nichts; danach steigt er aus (nachgerechnet).
   - **Kein Puffer.** Risikofreude „ganze Kreditlinie“ (12 % vom Umsatz) ergibt Untergrenze 0. Der Verein plant auf 0, und Stufe 2 beginnt erst, wenn der schlechte Fall diese Linie reißt.
   - **Geht der Mäzen, bleibt die Risikofreude.** `boardCharacter` liest nur den Vereinstyp. 30 von 44 tiefen Saisonstarts der Mäzen-Vereine liegen nach dem Ausstieg (Ausstieg aus dem Vertrauen nachgerechnet; in 33 von 34 Fällen stimmt das Ergebnis mit der Endwelt überein).
2. **Bei allen Schuldnern: Die Tilgung wird geplant, aber nicht erreicht.** Plan +3,5 % vom Umsatz je Saison (34 % der Schuld), Ergebnis +1,5 % [0,2; 2,9]. Zuschauer und Playoffs −4,1 %, Spielerkosten +1,6 %, Rest +0,5 %. Schuldner landen 1,8 Plätze unter ihrem Ziel, je Platz fehlen 1,2 % vom Umsatz.
3. **Unter 0 fällt die Rücklage weg.** `moneyPlan`: `build` gilt nur bei Konto ≥ 0. Aufsteiger mit 0 € legen 1,9 % vom Umsatz zurück, mit 1 € Minus fast nichts.
4. **Warum schlechter als in S5-L2:** Dort blieb mehr Spielerbudget liegen (+3,5 % statt +1,6 %), das tilgte nebenbei. Dazu ist die Zuschauerprognose der Schuldner seit L71 zu hoch (Hauptrunde usw. −2,2 % statt −0,7 % / +1,0 %); für die übrigen Vereine ist sie besser geworden.

## Widerlegt oder klein

- **Zweijahresverträge (A-112):** Über dem Budget gebunden sind Schuldner im September in 24 % der Fälle, in S5-L2 in 23 %.
- **Zu hoher Anspruch:** Das endgültige Ziel liegt nur 0,1 Stufen über dem Stärkerang.
- **Zinsen** (8 %) fehlen im Plan, rund 0,9 % vom Umsatz; andere Kosten sind entsprechend zu hoch geplant.

## Sanierungsfall

- Er prüft, ob die bestehenden Verträge ins Budget passen. Im Mai sind im Mittel 82 % des Spielerbudgets gebunden, darüber lagen 8 von 56.
- Sein Gehaltsziel (`restructureTargetPlanned`) ist dieselbe Rechnung wie der normale Plan: Einnahmen − Kosten − 34 % der Schuld. Schärfer prüfen bringt also kein zusätzliches Geld, nur das Risiko von Zwangsabstieg und Insolvenz. Mit dem nötigen Kader gerechnet hätten im gestellten Fall (−10 %) nur 0 bis 18 % der Vereine je Typ eine Lücke.
- **Fehler B-51:** Bei Konto unter 0 rechnet `expectedIncome` mit dem Höchstbetrag des Mäzens, der Plan setzt ihn danach auf 0. Beispiel `c-gap` 2026: Prüfung 800 T€, gezahlt 0.

## Vorschläge, am Code gerechnet

Gestellter Fall: alle 216 KI-Vereine der Endwelten auf −10 % gesetzt, Plan für die nächste Saison. Gegenrechnung: Kontoverläufe der Läufe mit geänderter Tilgung; ein Viertel jeder Kürzung geht über schlechtere Plätze wieder verloren (−10 % Spielerkosten ≈ −0,6 bis −0,9 Plätze).

| Tiefe Saisons / Strecken ab 3 / ab 4 | S5-L3 | S5-L2 2026–29 | S5-L2 2030–33 |
|---|---|---|---|
| heute | 77 / 8 / 3 | 48 / 2 / 0 | 67 / 3 / 0 |
| M: Mäzen gleicht das Minus aus, bis Höchstbetrag | 52 / 4 / 0 | 37 / 2 / 0 | 42 / 2 / 0 |
| R: Rücklage auch im Minus | 69 / 7 / 3 | 39 / 1 / 0 | 52 / 2 / 0 |
| R + G: dazu Risikofreude „mittel“ nach Ausstieg | 58 / 5 / 2 | 38 / 1 / 0 | 49 / 1 / 0 |
| **M + R + G** | **37 / 3 / 0** | **28 / 1 / 0** | **26 / 1 / 0** |
| T: Tilgung 50 % statt 34 % | 52 / 4 / 1 | 37 / 1 / 0 | 44 / 2 / 0 |

- **M** kostet die Mäzene 10,3 Mio. in vier Welten und elf Saisons, rund 160 T€ je Zahlung.
- **R** senkt das Spielerbudget der Schuldner um 2 bis 6 %, die Planstärke um höchstens 0,1.
- **G** senkt bei Konto 0 das Spielerbudget um 2,3 %. Den Vereinstyp ganz zu wechseln wäre falsch: −20 bis −40 % Budget, weil Sponsoren und Preise daran hängen.
- **T** trifft alle gleich, das Budget sinkt um 3 bis 5 %; der Mäzen zahlt weiter nichts.

## Nicht geprüft

- Rückwirkungen über mehrere Saisons (Markt, Vertrauen, Stimmung des Mäzens, Auf- und Abstieg); das zeigt erst ein Lauf.
- Verein des Managers: Ein Mäzen, der jedes Minus ausgleicht, macht Überziehen billiger.
- Warum Schuldner einen Platz schlechter abschneiden, als ihre Stärke erwarten lässt.
- Ob die Verschlechterung S5-L2 → S5-L3 zum Teil Zufall ist: wenige Vereine, die Spannen überlappen.

# Nachtrag 27.12.2026: Ist es sportlich ein Problem?

**Stand der Entscheidungen:** Das große Paket M + R + G ist nicht mehr empfohlen. Entschieden ist L81 (Staff passt sich dem Budget an, A-116). Ebenfalls entschieden: L82 (Mäzen gleicht ein Minus aus, kostet Stimmung; A-115, B-51).

- **Liga 1 und 2 erholen sich:** 7 von 10 Vereinen sind drei Jahre nach dem ersten tiefen Minus wieder heraus (S5-L2: 10 von 12), in Liga 3 nur 7 von 16 (14 von 29).
- **Abstürze** (Liga 3, im Minus, Stärke mehr als 0,8 unter dem Ligaschnitt): 10 Vereine in 4 Welten, S5-L2 6 in 8.
- **Absteiger mit teurem Staff** (ab 15 % vom Umsatz) enden zu 25 % tief im Minus, die übrigen zu 3 % (S5-L2: 12 % und 1 %).
- **L81 im gestellten Fall** (56 Zweitligisten auf dem Papier abgestiegen, Konto 0): greift bei 79 %; Staff 352 → 208 T€, Spielerbudget 897 → 1.051 T€, Planstärke 8,85 → 9,11. Ohne Abstieg greift L81 in Liga 3 / 2 / 1 bei 28 / 16 / 5 %.
- **Kleine Vereine ohne Abstieg** (geplante Einnahmen unter 1,75 Mio.): 76 von 93 nie im Minus, 15 höchstens leicht, 2 tief (S5-L2: 134 / 33 / 8 von 175). Ihr Einnahmeplan trifft (Abweichung −0,1 bis +0,2 % vom Umsatz). Sie bauen geplant ihr Startpolster ab; bei einem Konto von 0 bis 2 % erwirtschaften sie wieder +2,0 %.
- **Transfersperre (O-125):** Seit A-99/A-100 füllen nur Jugendspieler die Lücken, auch bei gesperrten Vereinen. Startet ein Drittligist unter der Kreditlinie, bekommt er im Schnitt 6,5 Jugendspieler und liegt 0,72 unter dem Ligaschnitt (S5-L2 mit Zuteilung vom Markt: 0,07). Das verschärft Abstürze, löst sie aber nicht aus.

**Entschieden (Matthias 27.12.):** Bei den kleinen Vereinen ohne Abstieg wird nichts geändert, auch nicht an der Transfersperre; O-125 wird nach dem nächsten Lauf neu gezählt.

**Mäzen mit Stimmungskosten (L82), Überschlag für 40 Mäzen-Vereine in S5-L3:** tiefe Saisons rund 45 → 19 (ohne Kosten 16), Zahlungen 74 statt 98, Ausstiege 13 statt 5. Gerechnet mit dem beobachteten Vertrauen, die Ausstiege sind deshalb eher zu hoch. Rechnung: `werkzeug/maezen-stimmung.py`.
