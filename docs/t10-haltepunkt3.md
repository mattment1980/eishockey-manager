# T-10 Teststrategie – Haltepunkt 3 (Stufe D und E)

Stand 11.12.2026 (morgens) · Zweig `k18-stufe2` (mit entferntem `AI_YOUTH_FLOOR`, Code-Stand `fa8e3dbb70`) · **nichts eingestellt**. Läufe unter `sim-ergebnisse/t10-*` (nur lokal); Auswertung mit `scripts/t10-vergleich.py` (Varianten gegen Basis) und `scripts/t10-stufee.py` (Stufe E).

## Gerechnet

| Lauf | Umfang | Ordner |
|---|---|---|
| Basis ohne Mindestbetrag (Vergleich mit/ohne `AI_YOUTH_FLOOR`) | 3 Welten × 8 Saisons, Engine | `t10-ohne-floor` |
| D2 Blöcke: K-18 aus · nur Stufe 1 · alles an | 3 × 8, Engine, ab Start | `t10-d2` |
| D1 ein Schalter aus (13 Varianten) | 2 × 5 ab Stand nach Saison 4, Engine | `t10-d1-basis`, `t10-d1` |
| D3 Paar `FEE` × `FIRST_TALK` | 2 × 5 ab Stand, Engine | `t10-d3` |
| D5 Plan gegen Ist · fester Tabellenplatz 2/7/13 | 2 × 6 bzw. 2 × 10, gewürfelt | `t10-d5-plan`, `t10-d5-lauf` |
| D6 Strategien `nur-gehaelter`, `standard`, `plus-nachwuchs`, `kontrolle`, Lage mittel | 3 × 8, gewürfelt | `t10-d6` |
| D4 Tornado (6 Gruppen, 2 × 4, gewürfelt) | 58 Stellschrauben, 244 Läufe | `t10-d4-*` |

Weitere D3-Paare entfallen, weil keine Einzelwirkung aus D1 über dem Rauschen liegt (Regel der Strategie). D6 lief mit 8 statt 10 Saisons.

## 1. D2 – Gesamtwirkung von K-18 (3 × 8, gleiche Welten)

| Kennzahl | alles an | nur Stufe 1 | K-18 aus |
|---|---|---|---|
| Insolvenzen je Welt | 0,83 | 0,83 | 0,83 |
| Jahresüberschuss Liga 1 / 2 / 3 | 7,4 / 1,9 / 3,4 % | 8,1 / 2,9 / 3,7 % | 6,5 / 1,7 / 3,7 % |
| Kontostand Liga 1 (% vom Umsatz) | 26 % | 27 % | 25 % |
| Aufsteiger hält die Klasse Liga 1 / 2 | 62 / 76 % | 57 / 70 % | 33 / 67 % |
| Weltschnitt der Stärke (Drift) | +0,55 | +0,48 | +0,36 |
| Vereinslose deutsche U23 unter Stärke 9 | 149 | 153 | 187* |
| Eigengewächse im letzten Vertragsjahr bleiben (Liga 1 / 2) | 41 / 22 % | 22 / 21 % | 23 / 13 % |
| junge Deutsche je Kader (Liga 1 / 2) | 4,9 / 6,6 | 4,8 / 6,4 | 4,0 / 5,5 |

`*` = echt. In der Wirtschaft liegt kein Unterschied außerhalb des Rauschens; K-18 verschlechtert die Leitplanken nicht nachweisbar. Die Regel kostet 0,05 Stärkepunkte, wo sie bindet. Tendenz ohne Nachweis: etwas mehr Stärke-Drift.

## 2. D1 – ein Baustein aus (2 × 5 ab Saison 4)

Kein einzelner Baustein verschiebt Überschuss, Kontostand, Insolvenzen oder Stärke über die Nachweisgrenze (in diesem Umfang etwa 1,5–2 Punkte). Auffällig:

- **`FIRST_TALK` aus:** Eigengewächse bleiben seltener beim Ausbildungsverein (Liga 1 41 → 27 %, Liga 2 26 → 10 %). **`FEE` aus:** kaum Wirkung (Liga 1 unverändert, Liga 2 26 → 18 %). Beide aus (D3): Liga 1 35 %, Liga 3 34 → 20 %. Die Bindung leistet vor allem das Erstverhandlungsrecht; die Entschädigung ist dazu fast wirkungslos (doppelter Schutz, Prüfbericht B5/3f).
- **`YIELD_DOWN` an:** Insolvenzen 1 → 3 je Welt (echt), mehr Vereine in Liga 2 unter dem Mindeststandard. Der Schalter muss aus bleiben.
- **`YIELD_UP` an** und **`THREE_LINES_COST` aus:** keine Wirkung (Ausbau nach Ertrag löst nie aus, drei Reihen kommen nicht vor).
- **`COOP` aus:** 2 Zwangsabstiege je Welt statt 0 (bei 2 Welten unsicher, beobachten).
- **`RULE` aus:** außer den Pflichtplätzen nichts Messbares; die Regel ist billig.
- In der Basis steigt das Polster in Liga 1 bis Saison 9 auf 34 % vom Umsatz.

## 3. D5 – Plan gegen Ist und Gleichgewicht

- **Liga 1 plant Überschuss:** Die Saisonkalkulation plant 10,6 % Jahresüberschuss, am Ende stehen 6,8 %. Zum Saisonstart ist der Gehaltsrahmen zu 77 % genutzt, frei sind im Mittel 1,9 Mio. Liga 2 plant 4,1 % und erreicht 2,8 %, der Rahmen ist zu 89 % genutzt. Größte Planabweichungen in Liga 1: Catering +420 T€ (zu vorsichtig geplant), Catering-Kosten −235 T€, Hallenbau −196 T€ (nicht geplant), Gehälter −190 T€.
- **Kein Gleichgewicht für Erfolgreiche:** Ein mittlerer Liga-1-Verein, der immer Zweiter wird, häuft Geld ohne Ende an: Kontostand 5 → 25 Mio in 10 Saisons (+2,6 Mio je Saison am Ende), Etat +1,4 Mio je Saison, Fanbasis +1,9 je Saison. Platz 7 in Liga 1 legt ebenfalls zu (+1,3 Mio je Saison). Platz 13 in Liga 1 rutscht ab (Abstieg, Ertrag fällt). In Liga 2 kommt Platz 7 ins Gleichgewicht, Platz 2 steigt auf und wächst weiter.

## 4. D6 – Strategien (mittlerer Verein, 3 × 8, gewürfelt)

| Startliga | `standard` (genau Mindeststandard) | `plus-nachwuchs` | `kontrolle` (alles wie KI) |
|---|---|---|---|
| Liga 1 | ab Saison 6 sportlich vor `nur-gehaelter`, Konto ab Saison 7 | nie vorn | nie vorn (Platz +1,4) |
| Liga 2 | nie | nie | nie (Platz +5,8) |
| Liga 3 | ab Saison 8 vorn, Konto ab 2 | nie | nie (Platz +9 in Saison 4–5, echt) |

**„Nur Gehälter“ bleibt vorn**, ohne den Mindestbetrag noch klarer als vorher: Was die KI in Halle, Geschäftsstelle, Personal und Akademie steckt, zahlt sich in 8 Saisons sportlich nicht aus. Nur die Strafe holt `standard` in Liga 1 nach vorn. Bei 3 Welten sind die Intervalle breit.

## 5. Stufe E – Entscheidungen der KI gegen das Ergebnis

Grundlage E1: Basislauf 3 × 8 mit Standbild nach Saison 8 (`t10-basis`, noch mit Mindestbetrag; für diese Fragen ohne Belang). E2–E5 zusätzlich aus `t10-ohne-floor`.

**E1 erwartet gegen eingetreten**

- **Übernahme aus dem Jahrgang:** Der Wertansatz sagt die Einsätze der Folgejahre nicht voraus. Übernommene im obersten Viertel des Wertansatzes spielen beim Verein 17 Spiele je Saison, im untersten Viertel 29. **Abgelehnte („Wert unter Kosten“, 1.234 Fälle) spielen danach anderswo 33 Spiele je Saison**, also so viel wie Übernommene (27–31). Die KI lässt brauchbare Eigengewächse gehen. Einschränkung: Nur die Hälfte der Abgelehnten ist nach 8 Saisons noch in der Welt; gezählt sind die Überlebenden.
- **Förderlizenz:** 133 Abgaben, **78 Rückrufe (59 %)**, die meisten im September bis Dezember. 70 % der Förderspieler bestreiten die meisten Saisonspiele wieder beim Stammverein. Die KI ruft zurück, sobald der Spieler zu Hause Stammspieler wäre (Verletzungen) – damit läuft die Kooperation ins Leere.
- **Akademie-Ausbau:** Drei Jahre nach einem Ausbau ist der Ertrag um 23 T€ gestiegen, ohne Ausbau um 14 T€. Ein Ausbau bringt also rund 9 T€ je Saison mehr, er kostet 100–300 T€.

**E2/E3 Wahl und Ablehnungsgründe (je Welt und Saison)**

| Art | gewählt | abgelehnt | Hauptgründe |
|---|---|---|---|
| Angebote | 48.800 | 187.000 | ungültig 56.000 (zu prüfen), Budget 40.000, beleidigt 31.000, gesperrt 29.000, zu niedrig 28.000 |
| Kooperation | 113 | 7.389 | Partner lehnt ab (alle) |
| Übernahme | 460 | 2.271 | Wert unter Kosten 1.898, Kader voll 373 |
| Hallenbau | 467 | 901 | zahlt sich nicht zurück 574, Eskalationsstufe ≥ 1 282 |
| Akademie | 200 | 1.096 | Kostenziel erreicht 567, Vorstand will nicht 380 |

Engpässe: Fast ein Viertel aller Angebote der KI ist ungültig (die Prüfung in `submitOffer` lehnt ab, bevor der Spieler antwortet) – reine Rechenlast, Ursache noch offen. Kooperationsangebote laufen fast nur ins Leere (Liga 2 → 3).

**E4 Extremfälle**

- **Polster > 30 % vom Umsatz:** 314 Vereins-Saisons, 91 Vereine, 37 davon dauerhaft (≥ 4 Saisons). Ohne Mindestbetrag fast doppelt so viele wie mit (183 / 18). Die Dauer-Polster-Vereine sind fast alle Spitzenvereine der Liga 1 und **waren nie in einer Eskalationsstufe** – kein Mechanismus holt das Geld zurück ins Spiel.
- **Serienmeister:** in Liga 1 je Welt ein bis zwei Vereine mit 3 von 8 Titeln (Ziel „mind. 4 verschiedene Meister“ knapp erfüllt).
- Sanierungsfälle zum Saisonende: keine.

**E5 Gleichschritt**

- **Eskalationsstufe flattert:** Die Stufe wird monatlich ohne Hysterese neu bestimmt. In derselben Saison steigt und fällt sie bei 252 von 624 Vereins-Saisons in Liga 3 (40 %), in Liga 2 bei 19 %, in Liga 1 bei 10 %. Jeder Eintritt löst Maßnahmen aus (Stilllegen, Abgaben, Vertrauen −).
- Hallenbau: in einzelnen Jahren bauen bis zu 79 % der Liga-1-Vereine (meist Räume nach fester Reihenfolge). Herdenverhalten, aber ohne Schaden.
- Akademie und Kooperation: höchstens 21–43 % im selben Jahr, unauffällig.

## 6. D4 – Tornado (2 Welten × 4 Saisons, gewürfelt, je Stellschraube unteres und oberes Ende der Prüfspanne)

Ordner `sim-ergebnisse/t10-d4-<gruppe>/`. Mit 2 Welten sichtet der Tornado nur grobe Wirkungen; Aufsteiger-Kennzahlen springen mit wenigen Fällen um ±33 Punkte (Rauschen).

| Gruppe | stärkster Hebel | Wirkung | ohne jede Wirkung |
|---|---|---|---|
| Wirtschaft (12) | **Sponsoren-Potenzial je Liga** | Jahresüberschuss Liga 1 Spanne 3,5 Punkte, Liga 2 4,7; Personalanteil Liga 1 ±8 Punkte; Verlustvereine Liga 1 +17 Punkte bei 2 Mio. Danach Erfolgswirkung auf Sponsoren, Medieneinnahmen, Hallenmiete | – |
| Nachwuchs K-18 (15) | Zielbestand, Abgangsalter, Übernahmen | alle unter ≈ 1,3 Punkte Jahresüberschuss und ≈ 1,7 Punkte Rahmen – K-18-Stellschrauben bewegen die Wirtschaft kaum | Abschlag drei Reihen Liga 1, Strafe Liga 1, Frist für Aufsteiger (kommen in 4 Saisons nicht vor) |
| Markt (6) | Wert der Abstiegsklausel | Rahmen Liga 1 ±1,8 Punkte | **5 von 6:** `DIRECTOR.AI_BLUR`, `AI_BLUR_CUT`, `MARKET_PRICE.REVERT`, `FREE_AGENTS.LEAVE_WEEK`, `SCARCITY.MAX` – Ergebnisse bitgleich mit der Basis: entweder tot oder die Überschreibung greift im Labor nicht (prüfen, Messintegrität) |
| Auf- und Abstieg (4) | Aufsteiger-Einnahmen 1. Jahr, starke Ausländer Liga 1 | Rahmen ±1,5, Jahresüberschuss < 1 Punkt | – |
| Entwicklung (9) | **Körperlicher Abbau ab Alter** | Stärke-Drift Liga 1/3 Spanne 0,36/0,35 (Hebel für O-31); Notenwirkung auf den Zuwachs | `DEV.DRIVE_PER_MORALE` |
| Zuschauer (12) | Dauerkarten-Anwesenheit, Fan-Historie Liga 1, Rückstellung der Fanbasis, Stadtpotenzial | Jahresüberschuss Spanne 2–3,4 Punkte (Dauerkarten); Auslastung Liga 1 bis 5 Punkte (Historie) | – |

Beifang: Der Tornado-Bericht brauchte bei vielen Zielkennzahlen Minuten je Ziel (Kennzahlen je Stand wurden je Ziel neu berechnet) – im Mess-Code behoben (`scripts/simlab-verein.ts`, Zwischenspeicher je Stand), dazu eine Schutzbedingung in `niceTicks` (`scripts/simlab-html.ts`).

## 7. Kandidaten für Stufe F (Sammlung, Entscheidung später)

1. **Vereinswirtschaft Liga 1:** Saisonkalkulation plant 10 % Überschuss, Rahmen nur zu 77–80 % genutzt, Polster wächst ohne Grenze. Hebel: Zielüberschuss der Planung bzw. Polsterziel im Vorstandskorridor. Trade-off: mehr Gehalt → mehr Stärke-Drift und Spreizung Liga 1.
2. **„Nur Gehälter“ dominiert:** Investitionen (Halle, Geschäftsstelle, Personal, Akademie) zahlen sich in 8 Saisons nicht aus. Entweder Erträge der Investitionen höher oder Kosten niedriger – nicht über eine Ausgleichsgröße.
3. **Eigengewächse:** Die Übernahme-Bewertung lässt spätere Stammspieler gehen. Die Akademie trägt sich nicht. Die Entschädigung ist neben dem Erstverhandlungsrecht fast wirkungslos.
4. **Kooperation:** Rückrufquote 59 %, Liga 2 → 3 kommt nicht zustande.
5. **Eskalation ohne Hysterese.**
6. **Ungültige Angebote** der KI (Rechenlast, Ursache offen).
7. Aus Haltepunkt 1/2: Entschädigung nach Alter, Potenzialzuschlag, Strafhöhe, tote Optionen, Engine (10+-Tore, Taktik, Moral).

**Lesart Tornado:** Die Wirtschaft hängt fast nur an den Einnahmenseiten (Sponsoren-Potenzial, Dauerkarten, Medien). Der Überschuss in Liga 1 ist damit zu steuern, aber jede dieser Schrauben verschiebt auch Personalanteil und Verlustvereine in den anderen Ligen (Wechselwirkung über Auf- und Abstieg). K-18-Stellschrauben sind für die Wirtschaft nebensächlich. Für die Stärke-Drift (O-31) ist das Abbaualter der Hebel.
