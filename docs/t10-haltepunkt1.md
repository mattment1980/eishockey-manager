# T-10 Teststrategie – Haltepunkt 1 (Stufe 0 und A)

Stand 10.12.2026 · Zweig `k18-stufe2` · Strategie im Claude-Projekt `k18-teststrategie.md` · nichts eingestellt, Fingerabdrücke unverändert (alles an = Stand vor dem Mess-Code; Stufe-2-Schalter aus = Stufe 1; K-18 aus = Fallback).

## Stufe 0 – Werkzeuge (fertig)

| Nr. | Werkzeug | Stand |
|---|---|---|
| 0.1 | Zeitmessung | Engine ≈ 28 s, gewürfelt ≈ 20 s je Welt-Saison (1 Kern) – Würfeln spart nur rund 30 %; Welt-Läufe können mit Engine rechnen |
| 0.2 | Zwischenspeicher Varianten | `simlab` speichert Basis und Varianten je Code-Stand, Saisons, Spielart, Startstand, Stellschrauben |
| 0.3 | Verzweigen | `--sichern n` / `--ab <lauf>:<n>`; geprüft: Weiterrechnen ab Stand = durchgehender Lauf (alle Kennzahlen gleich) |
| 0.4 | Entscheidungsprotokoll | `core/labProbe.ts` (nur im Labor an): Angebote, Übernahmen, Akademie, Bauten, Kooperation, Förderlizenz, Rückruf, Abgaben, Eskalation |
| 0.5 | Nutzungszählung | `LAB.usageOf`: Akademie, Geschäftsstelle, Halle, Taktik, Kooperation, Vertragsklauseln, Versprechen, Nebenleistungen |
| 0.6 | Geldfluss-Bilanz | `LAB.moneyOf`: je Liga und Buchungsart, Konto, Geld ohne Buchung |
| 0.7 | Dauerprüfungen | `LAB.invariants` zu Saisonstart und nach dem Sommer; Ausgabe `t10.md` je Lauf |

## Stufe A – ohne Simulation

- **A1 Soll-Ist** (`docs/t10-sollist.md`, `scripts/t10-sollist.ts`): K-18 36 Einträge, alle gebaut und mit Test (B20, B21, B27 heute ergänzt); Kennzahl im Messplan, aber nicht erfasst: Herkunft der Pflichtspieler beim Partner. P-09 E1–E50: alle gebaut oder bewusst ohne Code (E9, E22, E23, E40 i); ohne erkennbaren Test: E25, E28, E37, E45 a/b/d. T-08: F7, F8, A-27, E50 b gebaut.
- **A2 Schalter:** `check:full --k18-aus` und `--k18-stufe1` grün; `scripts/k18-schalter.ts` mit allen 12 Schaltern einzeln aus/an, Hauptschalter aus, alles an, alles an mit `YIELD_UP`/`YIELD_DOWN`: 27 Läufe ohne Abbruch, Regel nie verletzt.
- **A3 Eigenschaften** (`tests/t10-eigenschaften.test.ts`, 19 Tests auf Startwelt und gespielter Saison): Zeithorizont-Wert, Angebotsnutzen, Pflichtwert, Platzhalter ≤ U20, Akademie-Ertrag, Strafe, Kooperationswert, Entschädigungstabelle – monoton. **Zwei Befunde** (unten 1, 2).
- **A4 Stellschrauben** (`docs/t10-inventur.md`, `scripts/t10-inventur.ts`): 1.277 Stellschrauben; **38 werden nirgends gelesen** (Aufräumliste, u. a. `INVEST.YOUTH_QUALITY/SIZE`, `UTILITY.RELEGATION_BASE`, `SALARY_MARKET.BID_ROOM_FULL`, `AI_MONEY.OVERBID`, `BUDGET_PLAN.SURPLUS_*`, Tabellen `EQUIPMENT/FANCARE/MARKETING/MEDIA_TEAM/TRAVEL/SALES` neben ihren `DEGRESSIVE`-Nachfolgern); 62 im Katalog der Simulationsumgebung; 421 mit Spanne im Kommentar.
- **A5 Optionen:** Soll-Liste in `docs/t10-inventur.md` (Akademie, Betrieb, Halle, Verträge, Kooperation, Taktik).

## Befunde für Matthias

1. **Ausbildungsentschädigung steigt mit dem Alter** (Bau-Entscheidung S2-3: ≤ 19 / 20–21 / 22 bei Stärke 12+: 90 / 110 / 130 T€); die Teststrategie erwartet „fällt mit Alter“. Beide Lesarten sind vertretbar (älter = schon mehr ausgebildet bzw. jünger = mehr Potenzial). Entscheidung nötig.
2. **Junge Spieler: stärker → teils niedrigere Gehaltsforderung.** Der Potenzialzuschlag hängt an „Potenzial − Stärke“; bei gleichem Potenzial sinkt er mit der Stärke. In rund 5 % der jungen Spieler fordert der stärkere bis zu 4 % weniger. Klein, aber eine Wertfunktion, die nicht monoton ist (Vorschlag: Zuschlag am Potenzial statt an der Lücke).
3. **Jugendökonomie: KI zahlt einen Mindestbetrag ohne Gegenwert** (`COSTS.AI_YOUTH_FLOOR`, „Entscheidung Matthias offen“ seit 04.12.): KI-Vereine buchen für den Nachwuchs den Richtwert (Liga 1 ≈ 2,0 Mio, Liga 2 ≈ 0,73 Mio, Liga 3 ≈ 0,35 Mio je Saison), die Akademie kostet davon nur 0,76 / 0,30 / 0,16 Mio. Der Rest (≈ 1,25 / 0,43 / 0,19 Mio) ist eine reine Geldsenke: Die Investitionsstufe Nachwuchs wirkt mit K-18 auf nichts mehr (`INVEST.YOUTH_QUALITY/SIZE` ungelesen, Platzhalter nach U20). Folgen: (a) ungleiche Regeln – der Manager zahlt das nicht; (b) die Strategien `nur-gehaelter` und `standard` sparen das Geld (Richtwert gilt dort nicht) – ein großer Teil ihres Vorsprungs im Strategie-Lauf; (c) der Akademie-Ertrag (≈ 12 T€) steht in Liga 1 gegen 2,0 Mio echte Nachwuchskosten. Eine Hilfsgröße im Sinne der Projektregel. Für Stufe D/F zentral.
4. **Strafe gegen Ersparnis** (Startwelt/nach 1 Saison): unter den Standard zu gehen spart in Liga 1 Ø 160 T€ (max 177), in Liga 2 Ø 50 T€ (max 112) an Akademiekosten; Strafe 300 / 100 T€ – im Mittel rund das Doppelte, in Liga 2 im Einzelfall knapp darunter. Ohne den Mindestbetrag aus Befund 3 gerechnet.
5. **Akademie-Ertrag** (B3 vorgezogen, 1 Welt × 2 Saisons): Ertrag/Kosten Liga 1/2/3 im Median ≈ 0; `YIELD_UP` würde praktisch nie auslösen. Gewinnschwelle eine Größenordnung entfernt (B1).
6. **Aufräumliste** aus A4 (38 tote Stellschrauben) – nichts entfernt.

## Nächste Schritte (Stufe B und C)

Standbilder Start / nach 3 / nach 8 Saisons sichern (Basis mit Engine, 3 Welten, mit `--sichern 3,8`), daran B1–B6 (Wertansätze, Schwellen, Akademie-Rechnung, Kooperation, Aufstellung, Manager-Gegenprobe); C1–C6 im Spiel-Labor. Rechnung ≈ 24 Welt-Saisons (≈ 6–8 min in Stücken) plus Spiele.
