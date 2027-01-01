# B-66 / O-151: Gegenprüfung 2 vor dem Deploy

Stand 1.1.2027 · Prüfchat (hat weder gebaut noch ausgewertet) · Auftrag `docs/o151-b66-pruefauftrag-2.md` · Spielcode `e24d8bf`. Kein Spielcode geändert, keine Saison simuliert.

Grundlage: Code, Rohdaten `o151-l3` (8 Welten × 12 Saisons), sechs Testdateien (122 Tests, grün), gestellte Einzelfälle und neun absichtlich falsche Regeln in einer Wegwerfkopie. **Beleg** = am Code, an Rohdaten oder im gestellten Fall gezeigt; **Schluss** = daraus abgeleitet, nicht nachgespielt.

## 1. Urteil

**Deploy. Nichts blockiert.** Alle fünf Regeln sind so gebaut wie entschieden, und B-69 ist kein Vertrag über dem dauerhaften Geld. Fund 1 gehört vor R1 behoben, Fund 2 spätestens mit dem Abbau der Schalter.

## 2. Funde

| # | Fund | Beleg | Folge im Spiel | Schwere | Vorschlag |
|---|---|---|---|---|---|
| 1 | **B-68 greift nicht, wenn der Unruhestifter schon verlängert hat.** Die Auflösung löscht nur den laufenden Vertrag, nicht den für die nächste Saison | `marketRelease.ts` `releasePlayer`; die Sanierung macht es richtig (`restructuring.ts:94`). Gestellter Fall: `contract` leer, `nextContract` beim eigenen Verein. `transition.ts:145` setzt ihn am 1. August ein | Der Verein zahlt die Abfindung, kein anderer darf den Spieler holen, im August ist er zurück. Älter als dieser Zweig; Häufigkeit unbekannt, die Regelprüfung „Rückkehr nach Aufhebung“ sieht nur neue Abschlüsse | vor R1 | Vertrag für die nächste Saison beim eigenen Verein mit löschen, Test dazu |
| 2 | **Drei Eigenschaften der letzten Runde sichert kein Test** | Absichtlich falsch gemacht, Tests blieben grün: Deckel beim Höchstgebot entfernt; mehrere Spieler gegen den Stand vor der Runde gerechnet; hitziger Bieter legt vorne drauf. `bietablauf.test.ts:97` prüft noch die alte Tabelle `FINAL_RAISE` | heute keine, der Code ist richtig. Der Abbau der Schalter ändert genau diese Zeilen | mit dem Abbau | drei kleine Tests, `bietablauf.test.ts:97` auf `FINAL_ROOM.SHARE` umstellen |
| 3 | **Fünf der elf schlechteren Ampeln fehlen in der Auswertung** | `regression.md`, Schicht 6, Liga 1: Etat reichster zu ärmstem 3,28 → 3,45, Einnahmen vier reichste zu vier ärmsten 2,46 → 2,53, lange Krisen 0 → 6,3 %. Dazu Liga 2 Spiele mit 3+ Toren Unterschied, Liga 3 Überzahlquote. Gegen Schicht 5 ist der Preis der Stärke 9 in allen drei Ligen gelb (0,82 / 0,81 / 0,87), genannt ist nur Liga 1 | Etat, Einnahmen und Krisen sind nicht sicher (Intervall enthält 0), zeigen aber in Richtung Schere | später | in Schicht 7 mitführen |
| 4 | **Laborvarianten `vorher`, `nur-positionen`, `nur-bietregel` stimmen nicht mehr** | `presets.ts:51`–`62`: K1 bleibt in allen dreien an, in `nur-bietregel` auch K2 und L88 | keine; ein neuer Lauf mit `vorher` wäre ein falscher Vergleich. Die Daten aus `o151-l1` sind älter und gültig | später | fällt mit dem Abbau weg, bis dahin nicht benutzen |

## 3. B-69: Ursache

**Kein Vertrag über dem dauerhaften Geld, sondern eine Neubewertung der Prämien nach der Unterschrift.**

- **Beleg, Gehälter:** Die 16 Mehrjahresverträge von Nürnberg für 2033 kosten zusammen 7.192.500 €. Das dauerhafte Geld war im Mai 7.376.410 €, am 1. September 7.327.460 €. Der Wert vom 8. August ist nicht gespeichert.
- **Beleg, Prämien:** Code und Messung zählen Final- und Meisterprämien mit Betrag × Chance dazu (`bonusCost`). Am 1. September sind das 335.520 € im ganzen Kader.
- **Beleg, Sprung:** Die Chance hängt am Stärkerang der Liga und springt (Titel: Rang 3 = 12 %, Rang 2 = 19 %, Rang 1 = 30 %; `successChance`). Gestellter Fall: Eine Verpflichtung hebt einen Verein von Rang 3 auf 2, seine bestehenden Prämien zählen danach 762.000 statt 481.000 €.
- **Schluss:** Der Code prüft vor jeder Unterschrift, die Messung am Ende des Tages. Nürnberg holte an dem Tag drei Spieler der Stärke 13,7 bis 13,9 und war am 1. September der stärkste Kader der Liga 1. Der dritte Vertrag enthält nach dem Preis keine Prämie (468.500 € = Marktpreis), die ersten beiden schon (rund 10 % unter Marktpreis). Damit bleibt nur die Neubewertung als Ursache.
- **Drei Fälle sind ein Ereignis:** Die Messung vergleicht für jeden Abschluss die Summe am Tagesende, also werden alle drei rot.
- **Ausgeschlossen:** Planwechsel. Am 8. August (Montag, erste Marktrunde der Saison) gilt noch der Plan vom 1. August, der nächste kommt am 15.

**Folge:** harmlos. Prämien werden nur bei Erfolg fällig und sind durch das Geld begrenzt, das der Erfolg bringt (`successRoom`, L62).

**Vorschlag:** Messung ändern: Gehälter ohne Prämien gegen das dauerhafte Geld, und nur den Abschluss zählen, der die Grenze überschreitet. Keine Änderung am Spiel.

**Kleine Nebenlücke im Code:** Die Prüfung auf dauerhaftes Geld (`planMarket.ts:110`) läuft vor dem Tausch Gehalt gegen Prämie. Der Tausch kostet rund 3 % des Gehalts mehr. Später, zusammen mit der Messung.

**Nachspielen** (Welt 2029 bis August 2033) würde nur den Schluss bestätigen: Rang, Prämienwert und dauerhaftes Geld vor und nach jeder der drei Unterschriften. Nicht nötig für den Deploy.

## 4. Antworten zu den übrigen Prüfpunkten

- **Umsetzung:** K1, K2, L88, B-67 und B-68 entsprechen der Entscheidung. Keine Hilfsgröße, keine Zahl in der Logik (`SHARE` steht in `config/`). Architekturtest grün.
- **Mensch und KI:** K1, K2, L88 und B-68 gelten nur für KI-Vereine. B-67 wirkt praktisch nur beim Manager: Die KI ersetzt nur Lückenfüller, nie eigenen Nachwuchs. `market.blocked` lesen nur Angebote und Saisonwechsel; er leert die Sperre wie vorgesehen.
- **Letzte Runde, mehrere Spieler:** Die Summe bleibt im Rahmen. Die Gebote werden nacheinander gerechnet, jedes zählt beim nächsten als gebundenes Geld. 18 gestellte Fälle mit drei Spielern: nie über Budget oder dauerhaftem Geld; wo es knapp wird, kürzt der Code auf ein Jahr.
- **Tests:** K1, K2, B-67, B-68 und „knapp = die Hälfte“ werden bei falschem Verhalten rot. Die geänderten alten Tests sind in Ordnung: `jugendplanung` zählt Austauschplätze nicht mehr als streichbar, `bietablauf` sucht sich einen Spieler, um den die Rivalen wirklich weiterbieten; die Erwartungen blieben.
- **Aussagen, die acht Welten nicht sicher tragen:** Preisdrift Stärke 10 „verfehlt“ (−1,5 bis −0,4, Grenze −0,5); ungenutztes Budget Liga 2 „verfehlt“ (4,7 bis 6,1, Grenze 5); dünne Positionen Liga 2 „erreicht“ (3,4 bis 6,1, Grenze 5).
- **Sicher getragen:** keine Zusage über 4×, 16 über 2×, höchste 2,63× (nachgezählt); Konto der vier Reichsten in Liga 1 über dem Ziel (22,1 bis 26,2 %); Drift Stärke 9 unter dem Ziel (−1,6 bis −0,6).

## 5. Abbau der Schalter

| Wo | Was wegfällt |
|---|---|
| `config/k22.ts` | `SEATS`, `BID_RULE`, `OWN_DEPTH`, `POWER_BONUS`, `FINAL_ROOM.ON`, `SLOT_PLAN.FINAL_RAISE`. **Bleibt:** `FINAL_ROOM.SHARE`, `BID_SHARE`, `LIFT_STEP` (auch in `squadPlan.ts`) |
| `base/switches.ts` | ganze Datei, dazu Export in `base/index.ts` und `positionsOn` in `core/src/index.ts` |
| `club/bid.ts` | ganze Datei, dazu Export in `club/index.ts` und `core/src/index.ts` |
| `club/planMarket.ts` | `valuer`, `limitFor`, alter Zweig in `ceiling`, `reviewOffers`, `finalBids` und `planRound` (`value`, `idle`, `affordable`); Kopfkommentar von `finalBids` nennt noch die Luft bis zum Höchstgebot |
| `club/bidLimit.ts` | Zweig in `roomPay` |
| `lead/slotPlan.ts` | Zweige für „aus“ in `seatStrength`, `assignSlots`, `markSwaps`; `topPrice` und `marketSupply` haben danach im Spielcode keinen Leser mehr, `slotShare` nach außen auch nicht |
| weitere Zweige | `lead/squad.ts`, `club/squadPlan.ts`, `club/marketAi.ts`, `club/squadMinimum.ts`, `club/leavers.ts`, `data/transition.ts` (zwei Stellen) |
| `data/lab/presets.ts` | `vorher`, `nur-positionen`, `nur-bietregel`, `b66-o151`, `nur-k2`, `ohne-runde` |
| Tests | „aus“-Teile in `bietregel`, `gebotsgrenzen` (zwei), `platzplan-positionen`; in `gebotswert` alles zu `maxBid`, `costElsewhere`, `lineupGain`; `bietablauf.test.ts:97` umstellen; `planwelt` und `bietablauf` nutzen `marketSupply` |
| Doku | `docs/parameter.md` Zeile 46, Hinweise „Schalter“ in L85 bis L88 |

Danach `pnpm check:full --umbau`: Der Fingerabdruck muss gleich bleiben.

## 6. Nicht geprüft

- B-69 am echten Spieltag (Nachspielen wäre eine Simulation)
- Häufigkeit von Fund 1 (steht nicht in den Rohdaten)
- Vergleich mit `o151-l2` je Welt (nur die Rohdaten von `o151-l3` gelesen)
- Gefühl der letzten Runde für einen menschlichen Manager. Am Code: KI-Vereine springen kleiner nach, ein knapp höheres Gebot gewinnt also öfter
- Knopf und Hinweistext zu B-67 im Browser (nur gelesen)
- Die bekannten Punkte laut Auftrag (Preisdrift-Ursache, Geld der Reichen, Abstiegsrücklage)
