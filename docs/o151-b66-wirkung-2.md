# Baubriefing 2 (K1, K2, U20-Fix): Wirkungstabelle und Abdeckungsliste

Stand 31.12.2026 · Zweig `o151-b66` · Auftrag `docs/o151-b66-baubriefing-2.md` · Zielwerte mit Matthias abgestimmt (31.12.2026), Lauf `o151-l2` gestartet.

## Was gebaut ist

- **K1** (L86, Schalter `OWN_DEPTH`): Ist das Gerüst noch offen, bekommen auf Plätzen der Breite eigene Spieler ein Angebot, wenn sie passen **und auf der gesuchten Position zu Hause sind**.
- **K2** (L87, Schalter `POWER_BONUS`): Beim normalen Mitbieten zählt Finanzkraft unter 1 als 1. Plan B rechnet weiter mit der echten.
- **U20-Fix** (B-67, kein Schalter): Ein eigener Jugendspieler geht beim kostenlosen Ersetzen zurück in U20 oder U17, solange er höchstens 19 ist.

**Warum nur die eigene Position:** eine Planungsrunde (November) auf den vier Endwelten von `beides`, Liga 3 je Welt:

| | ohne K1 | K1, eigene Position | K1, jede Position |
|---|---|---|---|
| Angebote an eigene Spieler | 23,5 | 34,5 | 35,3 |
| davon Stärke 8,5 bis 10,5 | 22,0 | 30,5 | 31,0 |
| Spieler auf fremden Plätzen im Plan | 1,0 | 1,0 | 3,0 |
| Angebote an Neuzugänge, offene Gerüstplätze | 97,3 / 89,5 | gleich | gleich |

Die Beschränkung kostet 0,8 Angebote je Welt und vermeidet alle zusätzlichen fremden Plätze.

**Fingerabdruck:** K1 und K2 aus = Zweig vor dem Umbau; alle vier Schalter aus = Stand vor B-66. Der U20-Fix ändert ihn nicht. `beides` und `vorher` aus `o151-l1` bleiben damit gültige Vergleiche.

## Wirkungstabelle

| Änderung | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| K1: eigene Breite vor vollem Gerüst | `planMarket.ts` `planRound` (`early`, `ownOnly`) | mehr frühe Verlängerungen | KM-22 `ksEarly`, `ksExt` |
| | | weniger Käufe im Juli und August mit gesenkter Forderung | `ksSummer`, `ksDeal` |
| | | Preise der Breite fallen weniger | KM-18 bis KM-20 |
| | Geld je Platz (`room`) | Geld früh gebunden, teures Gerüst wird knapper | `ksCore`, KM-02 |
| | Vorrang der Position | keine zusätzlichen fremden Plätze | KM-16, KM-23 |
| | Jugendspieler, Eigengewächse | mehr eigene Spieler bleiben | `yOwn` |
| K2: Finanzkraft unter 1 zählt als 1 | `bidLimit.ts`, gelesen beim Nachbessern, in der letzten Runde (`ceiling`), beim Eingehen auf Forderungen (`planRound`) und bei neuem Plan (`reviewOffers`) | mittlere und arme Vereine bieten höher mit | KM-08, `ksOver25`, KM-07, KM-17 |
| | | Preise fallen weniger | KM-18 bis KM-20 |
| | | weniger liegendes Geld | KM-25, `ksRest`, GE-01, GE-03 |
| | | Vorteil der Reichen kleiner | KM-21, `ksRichBid`, `ksRichGap`, Dynastien, Meister |
| | | Liga 3 zahlt mehr | GE-05, GE-06, Schulden |
| K1 und K2 zusammen | – | Stärke-Drift | `strDrift`, Weltschnitt der Stärke |
| Grenze nie unter Marktpreis | `ceiling`, neuer Messpunkt | – | `ksLimRule` (feste Regel: 0), `ksLimMoney` |
| U20-Fix: zurück in den Nachwuchs | `replaceYouth.ts`, `academy.ts` `backToYouth` | Talent bleibt im Verein, wieder hochziehbar, wird im Sommer normal geplant | Test `jugendplanung` |
| | Internatsplatz | verfällt beim Schritt zu den Profis und kommt nicht wieder (wie beim Abwerben) | Test |
| | Eigengewächs, U23-Regel | `youthClub` bleibt; er zählt erst wieder, wenn er im Profikader steht | am Code geprüft |
| | Statistik der Saison | Profi-Werte bleiben am Wettbewerb, Nachwuchs-Werte beginnen bei 0 | am Code geprüft |
| | Texte | Meldung „geht zurück in die U20“, Hinweis am Knopf | Test (Meldung) |

## Abdeckungsliste nach den fünf Zielen von Matthias (31.12.2026, 12:56)

Matthias: Entscheidend ist nicht der Abstand zum Startwert, sondern dass sich die Preise stabilisieren. Nachtrag 13:33: Ein Abwärtsdrift ist schlimmer als ein Aufwärtsdrift, weil die Vereine über die Jahre auch mehr verdienen (Spielerbudgets in `beides` +0,9 / +1,5 / +1,4 % je Jahr); das Band ist deshalb schief. Die Zielwerte sind Vorschläge, abgeleitet aus `vorher` und `beides` (`o151-l1`). DEL-Werte gibt es dafür nicht (Gehälter sind nicht öffentlich): alle Zeilen **ohne DEL-Ziel**.

| Ziel | Kennzahl | vorher | heute (`beides`) | Zielwert |
|---|---|---|---|---|
| 1 Kein Preisdrift | KM-18 Trend je Jahr ab Saison 5, Stärke 9 | +0,9 % | −1,5 % | −0,5 bis +2 % |
| | KM-19 Stärke 10 | +1,4 % | −1,3 % | −0,5 bis +2 % |
| | KM-20 Stärke 11 bis 13 | +1,6 % | +0,3 % | −0,5 bis +2 % |
| | größte Einzelabweichung, Torhüter, Ausländer | 2,6 / −0,4 / +2,3 % | 1,7 / −0,6 / +0,8 % | beobachten |
| 2 Schere der Kader reißt nicht auf | KM-21 Abstand reichstes zu ärmstem Drittel, Ende minus Anfang, Liga 1 / 2 / 3 | +0,05 / −0,10 / −0,10 | 0,00 / −0,40 / −0,05 | höchstens +0,2 |
| 3 Große horten nicht | KM-25 ungenutztes Spielerbudget der vier Reichsten, Liga 1 / 2 / 3 | 5,5 / 3,4 / 2,9 % | 10,1 / 4,9 / 7,4 % | höchstens 6 / 5 / 5 % |
| | GE-03 Konto der vier Reichsten vom Umsatz | 20,4 / 13,7 / 9,8 % | 22,8 / 14,5 / 14,9 % | 5 bis 20 % (wie bisher) |
| 4 Keine extremen Gehälter, Geld breiter | KM-07, KM-17 Zusagen über 2× und 4× (Fälle) | 280 / 38 | 69 / 8 | über 4× höchstens 8 |
| | KM-24 Anteil der bestbezahlten 15 % am Kadergehalt | 32,9 / 32,4 / 30,3 % | 34,5 / 33,8 / 29,3 % | höchstens 33 / 33 / 30 % |
| 5 Wenig fremde Positionen | KM-23 echte Aufstellung (heute und vorher: Endwelten) | 9,6 / 11,9 / 8,5 % | 5,2 / 4,3 / 1,6 % | höchstens 6 / 5 / 3 % |
| | KM-16 Kaderplan | – | 6,8 / 4,8 / 3,2 % | höchstens 5 % (wie bisher) |
| | KM-15 Vereine mit dünner Position | – | 5,5 / 5,0 / 5,7 % | höchstens 5 % (wie bisher) |

Dazu, weil K1 und K2 genau hier ansetzen: KM-22 frühe Verlängerungen (vorher 76, heute 58, Ziel ab 70), feste Regel „Gebotsgrenze durch die Regel unter dem Marktpreis: 0“, Vereine im Minus Liga 3 (8,7 %, Ziel höchstens 15 %). Ohne Ziel laufen mit: Preis Saison 3 → 12, letzte vier Jahre, Anteil Verlängerungen, Sommerkäufe, reich minus arm bei der Zusage, Geldgrenze unter Marktpreis. Alle übrigen Zielzeilen des Standardberichts werden verglichen.

**Wie genau ist der Lauf?** Der jährliche Trend nutzt acht Jahre statt zwei Punkte und ist bei Stärke 9 und 10 auf rund ±0,5 bis 1 Prozentpunkt genau, die einzelne Gruppe weniger.

## Der Lauf (freigegeben)

Welten 2026 bis 2029 × 12 Saisons, zwei Stände: K1 + K2 (Basis) und nur K2 (`nur-k2`), auf dem Laptop. Frage: Erreicht das Spiel die fünf Ziele, vor allem stabile Preise und weniger liegendes Geld bei den Reichen? Verglichen wird mit `beides` und `vorher` aus `o151-l1`.

`pnpm simlab nur-k2 --detail --welten 4 --saisons 12 --kerne 8 --name o151-l2`

## Nicht geprüft im Lauf

- U20-Fix: Es spielen nur KI-Vereine. Geprüft durch Tests.
- Nur K1 (ohne K2) wird nicht gerechnet; K1 zeigt sich als Unterschied der beiden Stände.
- Aufstellung und Gebotsgrenze gibt es für `beides` und `vorher` nicht je Saison. Vergleich nur über die Endwelten bzw. gar nicht.
- Mehr Spieler der Stärke 9 und 10 über die Jahre (O-99): Schicht 7.
- Preise nach Saison 12.

## Geänderte alte Tests

| Test | Änderung | Grund |
|---|---|---|
| `gebotsgrenzen` „Zehnfache“ | Name und Kommentar; dazu neuer Fall ohne Ersatz | Der zweite freie Spieler verdeckte, dass der Verein sonst mitgeht (Entscheidung A) |
| `bietablauf` „Saison: Warnung für A …“ | sucht einen Spieler, bei dem ein Rivale im Rennen bleibt (wie der Sommertest) | In der neuen Testwelt zogen beide Rivalen ihr Gebot zurück |
| `jugendplanung` „bis Juni bleibt der Plan stehen …“ | offene Austauschplätze zählen nicht als frei | Dort steht noch ein Spieler unter Vertrag; ein sparender Verein kann den Platz nicht streichen |
