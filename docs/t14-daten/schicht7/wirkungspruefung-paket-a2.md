# Wirkungsprüfung Paket A2 (T-14 Schicht 7)

Stand 2.1.2027, Zweig `t14-schicht7`. Konzept: `konzept-paket-a2.md`. Messfühler `lab/talents.ts`, Auswertung `lab/talentValues.ts`. Schalter aus = Fingerabdruck von Paket A, an allen sieben Stellen gleich geprüft.

## 1 Wert, Stelle, Folge, Kennzahl

| Wert oder Regel | Stellen | Folge im Spiel | Kennzahl |
|---|---|---|---|
| **Wer nach oben will** (`wantsUp`, `outgrows`: Potenzial bzw. Stärke gegen den Schnitt der höheren Liga) | `training/development.ts`; gelesen in `valuation.ts` (Abzug, Treue, Rabatt), `terms.ts`, `lead/squad.ts` (Laufzeit), `planMarket.ts` (U23-Suche), `exitTalks.ts` | Wer oben nicht mithalten kann, verhandelt normal: bekommt lange Verträge, bleibt treu, bekommt keinen Nachlass | KM-29, KM-30; `ktWish`, `ktWishUp` |
| Liga der neuen Saison statt der heutigen | `climbLevel`, `climbView`, `optionFor` | Talente eines Aufsteigers wollen nicht mehr weg, die eines Absteigers schon | in KM-29 und KM-30 enthalten |
| **Aufstiegsoption** (`Contract.option`, `CLIMB.OPTION_UNTIL`) | gesetzt in `sign`; gelesen in `availability`, `decide`, `openFinals`, `askingOf`, `lowersAsking`, `freeFor`; gelöscht im Saisonwechsel | Der eigene Verein hat Sicherheit, verliert das Talent aber oft erst im Juni oder Juli und muss nachkaufen | KM-29 bis KM-31; Lücken über KM-02 (volle Kader) |
| Folgevertrag wird ersetzt | `nextContract` in Kaderzahl, Kaderplan, Lizenzen, Jugend, Entwicklung im Sommer, Berichten | alle lesen den neuen Vertrag; Entschädigung fällt beim Wechsel an | Tests; `ktUp` |
| **Ausländerkurve** (`IMPORT_CURVE`, `IMPORT_LAST_AGE`) | `importCurve.ts`, aufgerufen in `summerFlow.ts` (Mai) und `transition.ts` (1. August) | mehr Auswahl für Aufsteiger und mittlere Vereine; im Mai schon im Kaderplan | KM-32, KM-34; `ktFresh`, `ktFreshIn`, `ktImports` |
| mehr Ausländer der Breite | Kaderplätze, Preise der Ausländer, Startwerte der Deutschen | Deutsche von 24 bis 28 verlieren Plätze; Preise der Breite fallen | `ktCaps23`, `ktCaps28`; Preisdrift, KM-28 |
| Stärke nach Ligaschnitt | `niveauOf` | wächst mit der Liga, Rückkopplung auf Schnitt und Entwicklungsgrenze | LZ-10, LZ-11, LZ-08, LZ-09; `ktTop` |
| neue Ausländer ohne Sommer-Entwicklung im Ankunftsjahr | `developSummerStep` | sie haben zum Saisonstart genau die geplante Stärke | Test |
| sie gehen nicht vor dem Saisonstart | `leavesNow` | Forderung sinkt ab Juni wie bei jedem Vereinslosen | KM-34 |
| **Lückenfüller nur Deutsche** | `gapFillers` | keine schwachen Ausländer mehr, mehr Deutsche am unteren Rand | `ksLow10`, `ktImports` |
| **Superstars** (`STAR`) | `importCurve.ts`, `pricing.ts` (Aufschlag bleibt mit Angebot), `transition.ts` (weg ohne Abschluss) | Ziel für das Geld der Reichen; wer einen bekommt, wird klar stärker | KM-35, KM-36; `wkStarRich`, `wkStarTop`; GE-01, KM-25, Meister in zehn Saisons |
| Kaderplan rechnet nur mit bezahlbaren Superstars | `seatSupply` | sonst hielten Vereine Geld für Plätze zurück, die sie nie besetzen | GE-01 |
| **Austausch gibt Lizenz und Platz frei** | `checkLimits` | KI kann Ausländer gegen Ausländer tauschen; bisher scheiterte das Gebot bei vollen Lizenzen | KM-02, `ktImports`; Verträge über dem Limit am 1. August (`importCut`) |

## 2 Felder, die auch anderswo gesetzt werden

| Feld | Weitere Stellen | Geprüft |
|---|---|---|
| `nextContract` | `voided.ts`, `marketRelease.ts`, `restructuring.ts`, `endContract.ts` setzen auf null oder lesen nur | Option fällt mit weg, nichts zu ändern |
| `market.asking` | `pricing.ts` schreibt monatlich neu | Werte über 1 bleiben jetzt erhalten |
| `Player.arrival` | neu; nur `importCurve.ts` setzt es | ja |

## 3 Ausgangswerte (S7-L1, Paket A)

| Kennzahl | Liga 1 | Liga 2 | Liga 3 | Ziel, Stopp |
|---|---|---|---|---|
| KM-29 wechseln seitwärts | – | 26 | 35 % | höchstens 15, Stopp 25 |
| KM-30 steigen auf | – | 70 | 56 % | ab 55, Stopp 50 |
| KM-31 nach vier Jahren nie höher | – | 14 | 35 % | höchstens 25, Stopp 35 |
| KM-32 Ausländer des Aufsteigers | 5,0 | | | 7 bis 9, Stopp 6 |
| KM-33 Rückstand des Aufsteigers | 1,16 | | | höchstens 1,0, Stopp 1,16 |
| KM-03 abgehängter Letzter | 66 % | | | höchstens 50, Stopp 66 |
| GE-01 Spielerbudget genutzt | 89,7 % | | | ab 92, Stopp 90 |
| KM-25 übrig bei den vier Reichsten | 12,8 % | | | 9 bis 11, Stopp 12,8 |
| KM-34 neue Ausländer finden Verein | nahe 100 % (22 je Sommer) | | | ab 70, Stopp 50 |
| KM-35 Superstars mit zwei Bietern | 38 % (Ausländer ab 14,5) | | | ab 50, Stopp 30 |
| KM-36 Superstars finden Verein | – | | | ab 67, Stopp 33 |
| `ktCaps23` Deutsche bis 23 je Team und Spiel (Welten 2026 und 2028) | 3,6 | 5,9 | 6,3 | höchstens 10 % weniger, Stopp 20 |
| `ktCaps28` Deutsche 24 bis 28, ebenso | 3,1 | 4,3 | 4,3 | höchstens 10 % weniger, Stopp 20 |
| `ktImports` Ausländer je Verein | 8,9 | 4,1 | 2,4 | ohne Ziel |
| `ktPromoBefore` Stärke im Jahr vor dem Aufstieg | 10,4 | | | ohne Ziel |

Die Werte für KM-29 bis KM-31 stammen aus denselben Verträgen, aber mit festen Grenzen (9,65 und 11,65 als Schnitt der höheren Liga) und dem Potenzial am Ende des Laufs. Der neue Lauf rechnet je Saison mit dem echten Schnitt und dem Potenzial bei der Unterschrift.

## 4 Nicht geprüft

- **Welt mit Manager:** Ausländer und Superstars sieht er ab Mai am Markt, eine eigene Meldung gibt es nicht.
- **Lizenztausch für sich:** hängt am Schalter der Superstars, keine eigene Messung.
- **Doppelpass:** Rund jeder zwölfte neue Kanadier oder Amerikaner hat auch einen deutschen Pass und braucht keine Lizenz. Er zählt nicht als Ausländer; der August-Abgleich füllt dafür nach.
- **Meldungen und Kooperationen (A21):** Kooperationen stehen im Bericht, ohne Ziel.

## 5 Befund beim Bau: Wer kann einen Superstar bezahlen?

Ein Verein zahlt einem einzelnen Spieler höchstens 15 bis 20 % seines Spielerbudgets (`SQUAD.MAX_CONTRACT`). Vereine der Liga 1 (von 14), deren Grenze für den Preis reicht, Spieler ab 31, aus vorhandenen Ständen abgelesen:

| Stärke | Aufschlag | nach Saison 1 (eine Welt) | nach 15 Jahren (Mittel aus 8 Welten) |
|---|---|---|---|
| 15 bis 15,5 | 25 % (Mai) | 0 | 3,5 |
| 15 bis 15,5 | 15 % (Juli) | 3 | 4,9 |
| 14,5 bis 15 | 25 % (Mai) | 6 | 7,8 |
| 14,5 bis 15 | 15 % (Juli) | 6 | 8,5 |

Dazu kommt: Die KI wägt Stärke gegen Preis ab. Ein Superstar bringt je Euro viel weniger als ein Spieler der Stärke 13,5; sie nimmt ihn nur, wenn für den Platz kein günstigerer passt.

Gesehen in den Funktionsproben (keine Messung): reife Welt 2 von 3 mit Verein, neue Welt in zwei Sommern 1 von 6.

**Entscheidung Matthias (2.1.2027, 11:37):** Stärke 15 bis 15,5 bleibt, Einstieg mit 10 statt 25 % Aufschlag. Ab Juli verlangt er dann den normalen Preis. Grund: 14,5 bis 15 wäre kein Superstar. Der beste Feldspieler der Liga 1 hat heute 15,5 (Start) bzw. 15,1 (nach 15 Jahren), der zehnte 14,5 bzw. 14,4.

## 6 Lauf S7-L2

Code `13da311`, 8 Welten × 15 Saisons, Stände „alles“ und `ohne-kurve`, mit Rohdaten; Start 2.1.2027, 11:42, auf dem Laptop. Verglichen wird mit Paket A aus S7-L1 auf denselben Welten.
