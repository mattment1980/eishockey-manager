# B-66 und O-151: Gegenprüfung

Stand 31.12.2026 · Prüfchat (hat weder gebaut noch ausgewertet) · Auftrag `docs/o151-b66-pruefauftrag.md` · Zweig `o151-b66`, Prüfsumme des gerechneten Codes `1fcdd11fee` = heutiger Zweig (nachgerechnet). Kein Spielcode geändert, keine Simulation.

Grundlage: Code, `ergebnis.json` (4 Stände × 4 Welten × 12 Saisons), Spielerdaten je Saison, 8 Endwelten (`vorher` und beides), Excel-Datei und Einzelberichte. **Beleg** = am Code oder an Rohdaten gezeigt, **Vermutung** ist so benannt.

## 1. Urteil

**Übernehmen mit Auflagen.** Beide Änderungen wirken klar in die gewollte Richtung, und nichts blockiert. Vor der Freigabe müssen aber drei Aussagen der Auswertung berichtigt sein, und Matthias muss über die Lücke in der Bietregel (Fund 1) und die fallenden Preise (Fund 2) entscheiden.

Was gesichert ist:

- **B-66 wirkt auch auf dem Eis, nicht nur im Plan.** Spieler auf fremder Position in der echten Aufstellung (Endwelten, September): Liga 1/2/3 von 9,6 / 11,9 / 8,5 % auf 5,2 / 4,3 / 1,6 %. Der Stärkegewinn ist klein: 0,02 bis 0,03 Punkte je Spieler.
- **O-151 wirkt.** Zusagen über 4×: 38 → 8, über 2×: 280 → 69 (nachgezählt).
- **Reiche behalten einen Vorteil.** Zusage ÷ Marktpreis bei mindestens zwei Bietern, Liga 1, reiches / mittleres / armes Drittel: 1,15 / 1,09 / 1,05 (vorher 1,27 / 1,17 / 1,13). Der Abstand der Kaderstärke bleibt gleich (13,1 gegen 11,5; vorher 13,0 gegen 11,4).

## 2. Funde

| # | Fund | Beleg | Folge im Spiel | Schwere | Vorschlag |
|---|---|---|---|---|---|
| 1 | **Ohne gleich guten Ersatz geht die KI weiter bis zum Zehnfachen mit.** Ein Stärkepunkt ist im Plan B immer gleich viel wert (Liga 1: 80.000 €, × Finanzkraft × freies Geld), egal ob erste Reihe oder Ergänzungsplatz. Am Markt kostet der Schritt von 8 auf 9 nur rund 10.000 € | `bidLimit.ts:58`–`61`. Alter Test mit **einem** freien Spieler unter der neuen Regel: Gebot 1,79 Mio. € = 10,1× Marktpreis bei 12 Mio. € Budget, 5,1× bei 6 Mio. €. Der Test wurde um einen zweiten gleich guten Spieler ergänzt; die alte Regel stieg im alten Aufbau aus (`gebotsgrenzen.test.ts:48`) | Rest der Ausreißer, fast nur junge Spieler in Liga 1 | vor R1 | Entscheidung in Abschnitt 3 |
| 2 | **Preise für Stärke 9 und 10 fallen, sie bleiben nicht gleich.** | Basispreis deutscher Stürmer, Saison 3 → 12, je Welt: Stärke 9 −17 / −15 / −2 / −8 %, Stärke 10 −17 / −16 / −14 / −7 %; vorher +2 bis +19 % und +1 bis +15 %. In den letzten vier Jahren weiter −2 bis −9 % (Stärke 9). Ab 11 stabil | Breite wird billiger, Geld bleibt liegen | vor der Freigabe entscheiden | als offenen Punkt freigeben, im nächsten ohnehin geplanten langen Lauf Preise der Saisons 8 bis 12 prüfen |
| 3 | **Ungenutztes Geld wächst deutlich**, fehlt in der Auswertung | Geld ohne Verwendung am 1. September, Liga 1: 4,5 → 7,6 % (Richtwert bis 5), sicher unterscheidbar. Spielerbudget genutzt 95,1 → 92,1 % (Ziel ab 92, also nur noch knapp grün), Liga 3 96,0 → 92,8 %. Kommt von der Bietregel (allein 7,6 %) | reiche Vereine sparen, statt den Kader zu stärken | vor der Freigabe nennen | zusammen mit Fund 2 beobachten |
| 4 | **Zwei neue Ziele sind verfehlt**, ohne unter „Verschlechtert“ oder „Ziel verfehlt“ zu stehen | Fremde Plätze Liga 1: 6,8 % (rot, Ziel 5), in den letzten Jahren 7 bis 8 %. Dünne Positionen 5,5 / 5,0 / 5,7 % (alle gelb). Die „5,0 %“ der Auswertung enthalten die Startwelt, die immer 0 ist; ohne sie 5,5 % | B-66 ist in Liga 1 nicht ganz am Ziel | vor der Freigabe entscheiden | annehmen: Die echte Aufstellung liegt mit 5,2 % nah am Ziel |
| 5 | **U20 beim Manager: Ein echtes Talent kann verschwinden.** Wird der hochgezogene Spieler später kostenlos ersetzt, wird er aus der Welt gelöscht, außer ab Stärke 8,5 oder mit 5 Sternen. Bisher traf das nur erzeugte Spieler. Zurück in die U20 kann er nicht | `transition.ts:394` → `plans.ts` `fillFromU20` → `replaceYouth.ts:41` | Der Manager verliert einen eigenen Jugendspieler, den er nie selbst hochgezogen hat | vor R1 | beim Ersetzen zurück in die U20, solange er im Alter dafür ist |
| 6 | **Weniger Verlängerungen**, Folge steht nirgends. Der feste Vorrang der Position gilt vor allem anderen, auch vor eigenen Spielern und dem U23-Zuschlag | `planMarket.ts` `isHome` filtert vor der Bewertung. Anteil Verlängerungen an allen Abschlüssen 35,1 → 31,8 %, in allen vier Welten; nur Positionen 31,6 %, nur Bietregel 35,5 %. Daneben Eigengewächse Liga 2: 1,95 → 1,65 (sicher unterscheidbar), dort wirkt aber auch die Bietregel (allein 1,77) | mehr Wechsel, weniger Vereinstreue | später | Kennzahl „Anteil Verlängerungen“ aufnehmen, Matthias vorlegen |
| 7 | **Aufrüsten in der Saison scheitert genau dort, wo niemand steht.** Ist eine Position leer, gilt die Schwelle 999 | `marketAi.ts` `weakestAt` | selten: In 216 Endkadern war keine Position leer | später | bei leerer Position den Schwächsten der Gruppe nehmen |
| 8 | **Ersatz in der Saison nimmt jeden der richtigen Position vor jedem anderen**, auch wenn er viel schwächer ist. Im Kaderplan gilt dafür die Grenze von 0,5 Punkten | `marketAi.ts`, Sortierung nach `home`; Gegenstück `planMarket.ts` (`RANGE`) | vereinzelt schwacher Ersatz | später | dieselbe Grenze benutzen |
| 9 | **Alte Platzvermerke bleiben stehen**, wenn der Verein den Spieler nicht bekommt | Endwelten: 104 von 277 Einträgen in `seats` gehören zu Spielern, die nicht (mehr) im Verein sind | nur wenn derselbe Spieler in derselben Saison doch kommt: Er landet auf dem fremden Platz | später | beim Rückzug mit löschen |

## 3. Entscheidung zu Fund 1

**Situation.** 8 Zusagen über 4×, alle Liga 1, alle Deutsche bis 22 Jahre, sieben davon im Juli.

**Complication.** Die Vermutung „U23-Zuschlag“ stimmt zur Hälfte. Nachgerechnet an vier Endwelten, alle Erstligisten gegen 879 junge Deutsche (Stärke 7,4 bis 10,5, Alternativen = Vereinslose):

| Gebotsgrenze enthält | Mitte | Anteil über 4× |
|---|---|---|
| nur heutige Stärke | 1,22× | 0 % |
| dazu Talent | 1,35× | 1,5 % |
| dazu U23-Zuschlag, ohne Talent | 1,79× | 7,0 % |
| beides (so gebaut) | 1,95× | 20,5 % |
| beides, wenn niemand anderes frei ist | 11,3× | 94 % |

Der Zuschlag ist der größte Treiber, Talent verstärkt ihn, und der pauschale Wert je Punkt macht beides teuer. Es liegt nicht nur an U23: 15 der 69 Zusagen über 2× fallen in die laufende Saison, auch bei 25- bis 35-Jährigen.

**Solution.**

- **A** So lassen. Selten, höchste Zusage 6,5×.
- **B** Den Vorsprung höchstens mit dem bewerten, was derselbe Schritt am Markt kostet (vorhandene Preisleiter, keine neue Zahl).
- **C** U23-Zuschlag nur bei der Auswahl zählen, nicht beim Bieten. Widerspricht der Nebenwirkungstabelle in `o151-pruefbericht.md` (Pflichtspieler würden zu niedrig geboten).

**Recommendation.** B, aber nicht vor dem Merge erzwingen. Überschlag an denselben Endwelten: junge Spieler Liga 1 über 4× 20,5 → 9,7 % der Grenzen, Mitte 1,95 → 1,31×; Stars (12 bis 14) und Breite (9 bis 11) bleiben gleich. Trade-off: Junge deutsche Spieler werden seltener umkämpft. Gerechnet sind Grenzen, nicht Abschlüsse; Folgewirkungen fehlen.

**Entscheidung (Matthias, 31.12.2026): A**, die Bietregel bleibt, wie sie gebaut ist. Die seltenen Ausreißer bei jungen Spielern in Liga 1 sind hingenommen.

**Höchstmögliches Gebot:** `financialPower` (Liga 1 bis 1,87) und `ROOM_VALUE` (freies Geld 30 % = × 1,9) ergeben zusammen bis rund 285.000 € je Stärkepunkt. Die Regel selbst hat damit keine wirksame Obergrenze; es begrenzen nur das freie Geld und 15 bis 20 % des Spielerbudgets je Vertrag, beim reichsten Verein rund 1,7 bis 2,3 Mio. €.

**Zu Fund 2, 3 und 6:** Ursachen und Vorschläge stehen in `docs/o151-b66-preise-ursache.md`, dort auch eine Berichtigung zu Fund 6.

## 4. Antworten zu den übrigen Prüfpunkten

- **Umsetzung:** Alle Entscheidungen zu B-66 (1 bis 5) und O-151 sind umgesetzt. Von den sieben Bauentscheidungen ist Nr. 1 (Vorrang auch ohne passenden Spieler bis 0,5 Punkte) eine Erweiterung der Entscheidung und sollte bestätigt werden; die übrigen sind Auslegung. Keine Hilfsgröße gefunden; `RANGE` und Bietertyp sind vorhandene Werte mit neuer Verwendung.
- **Abwärtsspirale:** Nicht ausgeschlossen. Ursache: Die Bietregel nimmt die Ausschläge nach oben weg (Abschlüsse mit mindestens zwei Bietern 1,13 → 1,05×), die Abschlüsse unter dem Marktpreis bleiben (43 → 46 %). Dazu warten mit B-66 mehr Spieler mit gesenkter Forderung (45 → 53 %). Die neue Gebotsgrenze hängt selbst am Marktpreis. Bremse: Ab Stärke 11 sind die Preise stabil.
- **Stärke-Drift (+0,42 statt +0,29):** Zerlegt an den Spielerdaten. Rund **+0,07** kommt aus besserer Entwicklung der bleibenden Spieler, rund **+0,04** aus dem Austausch (schwächere gehen), in allen vier Welten in dieselbe Richtung bei der Entwicklung. Die Kader sind jünger: Anteil ab 31 Jahre 33 → 31 %, Durchschnittsalter 27,2 → 26,9. „Liga 2 und 3 können sich bessere Spieler leisten“ erklärt, wo die Stärke landet, nicht, woher sie kommt. Nachschub und Rückkehrer sind es nicht (Nachschub 151 → 151 je Saison, Rückkehrer 10 → 7).
- **Spieler ab 13 (1,23):** je Welt 1,23 / 1,28 / 1,30 / 1,10, vorher 1,17 / 1,11 / 1,15 / 1,03. In jeder Welt höher; mit vier Welten trotzdem nicht sicher.
- **Mehrere Gebote, ein Plan B:** Möglich (`cands` schließt nur Spieler mit eigenem Gebot aus). Richtung: Der Verein steigt eher zu früh aus, zahlt aber nicht zu viel.
- **`ClubPlan.seats` bei neuem Plan:** Der Vermerk bleibt in derselben Saison erhalten (`clubPlan.ts`, `old.seats`). Mit dem Plan der nächsten Saison verfällt er, wie entschieden.
- **Beide Schalter aus:** Alle geänderten Stellen am Code durchgegangen, keine Abweichung gefunden. Der Fingerabdruck deckt eine Saison, den Sommer und zehn Tage ab, eine Welt nur mit KI und eine mit Manager. Ein Nachweis über zwölf Saisons fehlt: `vorher` und S6-L2 sind auf denselben Welten nicht gleich (dazwischen liegen die Funde aus Schicht 6).
- **Kennzahlen:** `ksFew` zählt Verletzte und Lückenfüller als besetzt. Endwelten: 13 von 216 Vereinen dünn, ohne Lückenfüller 16, nur Gesunde 24. `ksForeign` misst den Plan, nicht die Aufstellung. `ksOver4` misst, was es soll.
- **DEL-Referenz:** Für Center, Links- und Rechtsaußen keine brauchbare gefunden; die geprüften Kaderlisten (z. B. sportschau.de) nennen nur Tor, Abwehr, Sturm. Verlässliche Einzelgehälter sind nicht öffentlich. Vorschlag: „ohne DEL-Ziel“ ausdrücklich festhalten.
- **Architektur:** Architekturtest grün, keine neue Zahl in der Logik, keine Importe nach oben.

### Tests

42 Tests in fünf Dateien laufen grün (`bietregel`, `gebotsgrenzen`, `gebotswert`, `platzplan-positionen`, `architektur`). Die unveränderte alte Fassung von `gebotsgrenzen.test.ts` gibt mit beiden Schaltern aus 8 von 8, mit beiden an 3 Fehler:

| Alter Test | Anpassung | Urteil |
|---|---|---|
| Ergänzungsspieler über dem „bis“ | Erwartung umgedreht | in Ordnung, folgt der Entscheidung zur Auswahl |
| Konkurrent bietet das Zehnfache | zweiter gleich guter Spieler ergänzt | **verdeckt Fund 1** |
| Geld nur für einen von zwei Stars | Erwartung ersetzt | in Ordnung, prüft das „von“ weiter |

**Ohne Test:** Entschädigung beim Nachbessern (`ceiling`; geprüft ist nur `bidLimit`), U23-Zuschlag in der Gebotsgrenze, dünnste Position auf Ergänzungsplätzen, Ersatz nach Position (`marketAi`, `leavers`, `squadMinimum`, `youthFiller`), Vermerk `seats` bei neuem Plan, ersetzter U20-Spieler.

### Abbau der Schalter

`club/bid.ts` ganz, dazu `valuer`, `limitFor` und der alte Zweig von `ceiling` in `planMarket.ts`, `groupWeights` und `localPrice` (nur von `bid.ts` gelesen), `topPrice` in `planMarket.ts`, der alte Zweig von `assignSlots`, `marketSupply` (samt Tests in `bietablauf` und `planwelt`), der erste Block in `gebotswert.test.ts`, `base/switches.ts`, drei Laborvarianten, Exporte. `SLOT_PLAN.LIFT_STEP` bleibt (`squadPlan.ts` liest es). Vor dem Merge: `pnpm check:full --save`, die Fingerabdruck-Basis stammt noch vom Stand davor.

## 5. Was fehlt

**In der Wirkungstabelle:**

| Folge | Kennzahl |
|---|---|
| weniger Verlängerungen durch den Positionsvorrang, weniger Eigengewächse durch beide Änderungen | Anteil Verlängerungen (neu), `yOwn` |
| mehr ungenutztes Geld | „Geld ohne Verwendung am 1. September“ (vorhanden) |
| fallende Marktpreise in der Breite | Basispreis Stärke 9 und 10 absolut (vorhanden, `k22.md`) |
| mehr Käufe im Juli und August: 35 → 42 % der Abschlüsse | keine |
| echte Aufstellung auf fremder Position | keine; nur im Plan gemessen |

**In der Abdeckung:**

- „Gebotsgrenze unter dem Marktpreis, darf nicht vorkommen“ stand im Baubriefing als Kennzahl. Sie wurde nicht gebaut und steht nicht unter „Nicht geprüft“.
- Übernahme eigener Talente (`youth.ts`) und Notverkäufe nach Abstieg (`transition.ts`) richten sich weiter nur nach Sturm, Abwehr, Tor. Das kann die richtige Entscheidung sein, steht aber nirgends.

## 6. Aussagen der Auswertung, die nicht tragen

| Aussage | Befund |
|---|---|
| „Preise bleiben über 12 Saisons etwa gleich. Keine Abwärtsspirale“ | falsch für Stärke 9 und 10 (Fund 2) |
| „Vereine mit höchstens 2 Spielern: 5,0 %“ | enthält die Startwelt; nach dem Maß des Ziels 5,5 / 5,0 / 5,7 % und gelb |
| „vorher 10 rot, beides 3 rot“ | 8 der 10 roten Zeilen sind die neuen Kennzahlen selbst. Ohne sie: vorher 220 grün, 12 gelb, 2 rot; jetzt 219 grün, 14 gelb, 1 rot. Also kein allgemeiner Gewinn |
| „Weitere Ampelwechsel liegen in der Messungenauigkeit“ | stimmt für die genannten; Funde 3 und 4 fehlen, ebenso aus `schicht6.md`: Konto am Saisonende gegen den erwarteten Stand 0,7 / 1,2 / 0,8 → 1,4 / 1,6 / 1,7 % (Band ±1; Liga 2 und 3 rot, in den Zieltabellen nur Richtwert) |
| „Neuzugänge mit zwei Bietern 50,7 → 46,9: Positionen“ | nicht sicher unterscheidbar (−14,7 bis +7,2); in Liga 2 steigt der Wert |

**Was die Daten tragen:** weniger dünne Positionen, weniger Spieler auf fremden Plätzen, weniger Ausreißer, fallender Preis gegen Budget in Liga 1, höhere Drift im Weltschnitt und in Liga 2, mehr ungenutztes Geld in Liga 1. Aussagen zu Meistern, Aufsteigern, Schlusslichtern und Schere tragen vier Welten nicht.

## 7. Nicht geprüft

| Was | Grund |
|---|---|
| Verlauf der Preise nach Saison 12 | braucht einen längeren Lauf |
| Die 8 Fälle über 4× im Augenblick des Gebots | Rohdaten enthalten nur Abschlüsse; Rechnung in Abschnitt 3 benutzt die Endwelten vom September und nur Vereinslose als Alternativen |
| Wie oft zwei eigene Gebote denselben Plan B zählen, wie oft die Grenze unter dem Marktpreis lag | nicht aufgezeichnet |
| Fingerabdruck selbst nachgerechnet, `check:full` | spielt Saisons durch, laut Auftrag keine Simulation |
| Echte Aufstellung für die beiden Einzelvarianten und frühere Jahre | nur Endwelten von `vorher` und beides ausgewertet |
| Folgewirkung von Vorschlag B | braucht Bau und Lauf |
| U20-Weg im gespielten Spiel | kommt im Lauf nicht vor, nur am Code gelesen |
