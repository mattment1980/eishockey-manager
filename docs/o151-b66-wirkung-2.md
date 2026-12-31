# Baubriefing 2 (K1, K2, U20-Fix): Wirkungstabelle und Abdeckungsliste

Stand 31.12.2026 · Zweig `o151-b66` · Auftrag `docs/o151-b66-baubriefing-2.md` · **Zielwerte warten auf Bestätigung von Matthias, gerechnet ist nichts.**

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
| | | Preise der Breite fallen weniger | KM-18 bis KM-21, `ksLate…` |
| | Geld je Platz (`room`) | Geld früh gebunden, teures Gerüst wird knapper | `ksCore`, KM-02 |
| | Vorrang der Position | keine zusätzlichen fremden Plätze | KM-16, KM-23 |
| | Jugendspieler, Eigengewächse | mehr eigene Spieler bleiben | `yOwn` |
| K2: Finanzkraft unter 1 zählt als 1 | `bidLimit.ts`, gelesen beim Nachbessern, in der letzten Runde (`ceiling`), beim Eingehen auf Forderungen (`planRound`) und bei neuem Plan (`reviewOffers`) | mittlere und arme Vereine bieten höher mit | KM-08, `ksOver25`, KM-07, KM-17 |
| | | Preise fallen weniger | KM-18 bis KM-21 |
| | | weniger liegendes Geld | `ksRest`, GE-01 |
| | | Vorteil der Reichen kleiner | `ksRichBid`, `ksRichGap`, Dynastien, Meister |
| | | Liga 3 zahlt mehr | GE-05, GE-06, Schulden |
| K1 und K2 zusammen | – | Stärke-Drift | `strDrift`, Weltschnitt der Stärke |
| Grenze nie unter Marktpreis | `ceiling`, neuer Messpunkt | – | `ksLimRule` (feste Regel: 0), `ksLimMoney` |
| U20-Fix: zurück in den Nachwuchs | `replaceYouth.ts`, `academy.ts` `backToYouth` | Talent bleibt im Verein, wieder hochziehbar, wird im Sommer normal geplant | Test `jugendplanung` |
| | Internatsplatz | verfällt beim Schritt zu den Profis und kommt nicht wieder (wie beim Abwerben) | Test |
| | Eigengewächs, U23-Regel | `youthClub` bleibt; er zählt erst wieder, wenn er im Profikader steht | am Code geprüft |
| | Statistik der Saison | Profi-Werte bleiben am Wettbewerb, Nachwuchs-Werte beginnen bei 0 | am Code geprüft |
| | Texte | Meldung „geht zurück in die U20“, Hinweis am Knopf | Test (Meldung) |

## Abdeckungsliste mit Zielwerten

Preise immer im September gemessen, Mittel der vier Welten; „heute“ = `beides`. Die Werte weichen deshalb etwas vom Prüfbericht ab. DEL-Werte gibt es für diese Größen nicht (Gehälter sind nicht öffentlich): alle Zeilen **ohne DEL-Ziel**.

| Kennzahl | vorher | heute | Ziel (Vorschlag) | Ampel |
|---|---|---|---|---|
| KM-18/19 Basispreis Stärke 9, Saison 3 → 12, Stürmer / Verteidiger | +14 / +8 % | −8 / −10 % | nicht unter −5 % | ja |
| KM-20/21 Basispreis Stärke 10, ebenso | +10 / +13 % | −14 / −13 % | nicht unter −8 % | ja |
| Dieselben Preise, letzte vier Jahre, Stärke 9 | +3 / +3 % | −6 / −7 % | nicht unter −4 % | nein, schwankt stark |
| Dieselben Preise, letzte vier Jahre, Stärke 10 | +5 / +9 % | −6 / 0 % | nicht unter −4 % | nein |
| KM-22 Frühe Verlängerungen Stärke 8,5 bis 10,5 je Welt und Saison | 76 | 58 | ab 70 | ja |
| KM-23 Fremde Position in der echten Aufstellung, Liga 1 / 2 / 3 (heute: Endwelten) | 9,6 / 11,9 / 8,5 % | 5,2 / 4,3 / 1,6 % | höchstens 6 / 5 / 3 % | ja |
| Gebotsgrenze unter dem Marktpreis durch die Regel | – | nicht gemessen | 0 | feste Regel |
| Gebotsgrenze unter dem Marktpreis, weil Geld fehlt | – | nicht gemessen | ohne Ziel | nein |
| Geld ohne Verwendung am 1. September, Liga 1 / 2 / 3 | 4,5 / 3,1 / 2,9 % | 7,6 / 5,0 / 5,5 % | Richtwert bis 5 % | nein |
| KM-07 und KM-17 Zusagen über 2× und über 4× (Fälle) | 280 / 38 | 69 / 8 | über 4× höchstens 8 | KM-17 wie bisher |
| KM-16 Fremde Plätze im Plan, Liga 1 / 2 / 3 | – | 6,8 / 4,8 / 3,2 % | höchstens 5 %, nicht schlechter als heute | ja |
| KM-15 Vereine mit dünner Position | – | 5,5 / 5,0 / 5,7 % | höchstens 5 %, nicht schlechter als heute | ja |
| Reiches minus armes Drittel, Zusage ÷ Marktpreis bei zwei Bietern, Liga 1 | 0,12 | 0,08 | über 0 | nein |
| Reiches minus armes Drittel, Kaderstärke, Liga 1 / 2 / 3 | 1,5 / 1,1 / 1,1 | 1,5 / 1,0 / 1,1 | ab 1,2 / 0,8 / 0,8 | nein |
| GE-05 Vereine im Minus am Saisonende, Liga 3 | 12,8 % | 8,7 % | höchstens 15 % | ja |
| Verlängerungen an allen Abschlüssen, Liga 1 / 2 / 3 | 39 / 36 / 32 % | 37 / 33 / 27 % | ohne Ziel | nein |
| Abschlüsse im Juli und August, Liga 1 / 2 / 3 | 25 / 27 / 44 % | 27 / 31 / 58 % | ohne Ziel | nein |

Alle übrigen Zielzeilen des Standardberichts laufen mit und werden verglichen.

**Wie genau ist der Lauf?** Die Preisänderung schwankt je Welt stark (Stärke 9 heute: −15 / −13 / +2 / −6 %). Das Mittel aus vier Welten ist auf etwa ±8 Punkte genau. Knapp über oder unter dem Ziel ist also kein sicheres Urteil; der Vergleich auf denselben Welten zählt mit.

## Der Lauf (freigegeben)

Welten 2026 bis 2029 × 12 Saisons, zwei Stände: K1 + K2 (Basis) und nur K2 (`nur-k2`), auf dem Laptop. Frage: Fängt sich der Preis bei Stärke 9 und 10, ohne dass Ausreißer, Positionen oder Liga 3 schlechter werden? Verglichen wird mit `beides` und `vorher` aus `o151-l1`.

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
