# K-22 KI-Überarbeitung – vierter Prüfbericht

Prüf-Chat 4, 25.12.2026. Geprüft: Zweig `k22-ki`, Stand `38fd1852` (Regeln L1–L68). Auftrag: `ki-ueberarbeitung-pruefauftrag-4.md`, dazu die Frage von Matthias, ob K-22 uns den Zielen der Schicht 5 näher bringt.
Kein Code geändert, keine Saison simuliert.

## Urteil

**Bereit für den kurzen Lauf: nein.** Fünf Fehler der Klasse 1 vorher beheben (Fund 1 bis 5). Alle sind klein und eng begrenzt; das Gerüst der Überarbeitung trägt.

**Bringt uns K-22 den Zielen der Schicht 5 näher? Beim Kader und Markt ja, beim Geld bisher nein.** Die Regeln, die das Geld reparieren sollen (L65–L68), sind noch in keinem Lauf gemessen. Einzelheiten im Abschnitt „Schicht 5“.

## Klasse 1: vor dem kurzen Lauf beheben

### 1. Ungültige Vorverträge verstopfen den Kader des Absteigers (L28)

- **Wo:** `rosterCount` (`base/leagues.ts`), `rosterCounts` (`market/offers.ts`), `rosterOverall` (`market/valuation.ts`), Kaderfilter in `aiRound` (`club/marketAi.ts`).
- **Was passiert:** Steht der Abstieg fest, verfallen Vorverträge mit Ligavertrag oder Abstiegsklausel. Der Plan rechnet sie heraus, die Kadergrenze zählt sie weiter.
- **Beispiel (gestellt):** Absteiger mit 24 solchen Vorverträgen. Plan: 0 gültige Spieler, 25 freie Plätze. Kadergrenze: 24 von 28 belegt. Nach vier neuen Zusagen meldet der Markt „Kader voll“, der Verein hat aber nur vier Spieler.
- **Umfang:** jeder Absteiger mit vielen Zusagen vor Mai, auch der Manager-Verein. L29 macht solche Verträge zur Regel. In S5-L1b passt es zu zwei von drei auffälligen Absteigern: `c-bna` 2029 (16 Vorverträge vor Mai, 5 gültig, 11 Zuteilungen) und `c-aug` 2030 (14, 4 gültig, 11 Zuteilungen). Die Zeile „Zuteilungen an Absteiger“ steht in Liga 2 bei 5,5 (Ziel höchstens 1). Dass dieser Fehler die Ursache ist, ist wahrscheinlich, aber nicht bewiesen.
- **Vorschlag:** an allen vier Stellen `nextSeasonContract` benutzen, wie Plan und Kaderplaner.

### 2. Der Nachwuchs wird gekürzt, obwohl der Plan keine Lücke hat (L54)

- **Wo:** `aiAcademy` (`club/academyAi.ts`).
- **Was passiert:** Beschlossen ist: sparen, bis die **Lücke** geschlossen ist. Eine Lücke hat ein Verein, wenn das Geld nicht für alle „von“-Werte reicht. Der Code nimmt aber `plan.spare`, den Rest bei der **Mitte** der Spannen. Ein negativer Wert dort ist normal.
- **Beispiel (Testsommer, Stand 31. Juli, 14 Vereine):** `c-erf` Rest bei Mitte −4 T€, Lücke bei „von“ 0, gekürzt 30 T€. `c-kau` −14 / 0 / 20 T€. `c-rok` −20 / 0 bis 3 / 20 T€.
- **Umfang:** 3 von 14 Vereinen im Testsommer. In den Mai-Plänen der Endwelt haben 16 von 28 Vereinen mit negativem Rest keine echte Lücke. Passt zur roten Zeile „Nachwuchs auf und zu binnen zwei Jahren“ (2 / 2,5 / 4, Ziel höchstens 1).
- **Vorschlag:** die Lücke bei „von“ verwenden, dieselbe Rechnung wie `gap` in `clubPlan.ts`.

### 3. Der Plan streicht Personal, das der Verein behält (L17)

- **Wo:** `clubPlan.ts` (`dropStaff`), `aiMoneyTight` und `extendStaffContracts` (`people/staff.ts`).
- **Was passiert:** Reicht das Geld nicht, streicht der Plan **alle** auslaufenden Zusatzstellen und gibt das Geld den Spielern. Beim Saisonwechsel passiert etwas anderes:
  - Co-Trainer, Scout und Psychologe werden immer verlängert (je Rolle eine Person).
  - Laufen einzelne Zusatzverträge weiter, wird gar nichts gestrichen: Die Prüfung verlangt `plan.season > world.season`, die neue Saison ist da aber schon gesetzt.
- **Beispiel:** `c-bie` (Liga 1) plant 0 statt 440 T€ und gibt den Spielern 21 % mehr. Bezahlt werden danach 195 T€. `c-des` (Liga 3) plant 19 T€ und zahlt 118 T€, das entspricht 25 % seines Spielerbudgets.
- **Umfang:** Endwelt 7 von 54 Vereinen, 972 T€ verplant, 647 T€ davon doch bezahlt. Startwelten: 2 bis 4 von 54 Vereinen, 18 bis 149 T€, voll bezahlt. Es trifft genau die Vereine, denen Geld fehlt.
- **Dazu:** Das umgebuchte Geld wird ohne Nebenleistungen gerechnet. Dadurch ist der Plan bei diesen 7 Vereinen um 6 bis 58 T€ überzogen; bei allen anderen geht er auf den Euro auf.
- **Lösung:** Entscheidung E1 unten, Variante A.

### 4. Die Abstiegsgefahr endet mit der Hauptrunde (L29)

- **Wo:** `inDanger` (`club/terms.ts`) über `placeOf` (`arena/stadium/demand.ts`).
- **Was passiert:** `placeOf` gibt nach der Hauptrunde keinen Platz mehr zurück. Beschlossen ist „bis die Saison entschieden ist“. Gerade in den Playdowns unterschreiben bedrohte Vereine also wieder ohne Pflicht zum Ligavertrag. Auch die Empfehlung für den Manager verschwindet.
- **Beispiel:** Die drei Letzten gelten während der Hauptrunde als bedroht, einen Tag nach ihrem Ende keiner mehr (nachgerechnet).
- **Umfang:** alle Ligen mit Abstieg, Mitte März bis Ende der Playdowns. In S5-L1b schlossen die drei Letzten der Ligen 1 und 2 im März und April zusammen rund vier Verträge je Liga und Saison ab, ein Teil davon noch vor Ende der Hauptrunde.
- **Vorschlag:** nach der Hauptrunde `finalPlaceOf` verwenden (vorhanden).

### 5. `k22-aus` ist nicht der alte Stand (Messung)

- **Wo:** `lab/presets.ts`.
- **Was passiert:** Der Vergleichsstand schaltet vier Schalter und den Standortwert zurück. Neu bleiben trotzdem:
  - Grenze je Vertrag 20 / 17,5 / 15 % statt 15 / 12 / 10 % (`SQUAD.MAX_CONTRACT`)
  - Torhüter 1,6-fach (`SALARY.GOALIE`)
  - Abstiegsgefahr ab November statt Februar
  - Fristen der Spieler (`DECISION`, L33)
  - Klauselregeln bei Auf- und Abstieg (L28, L58), Sponsoren nach neuer Liga (L42)
  - Abzug von Mannschaftsprämie und Lager vom erwarteten Konto (L60)
- **Folge:** Die Sparstufen-Zeilen (K13, K33 c) vergleichen mit einer Mischung, nicht mit dem Stand vor K-22.
- **Vorschlag:** Werte, die in `config/` stehen, im Preset zurücksetzen. Was als feste Regel bleibt, im Preset und im Bericht nennen. Kein neuer Schalter.

## Klasse 2: Entscheidung Matthias

**E1 (zu Fund 3): Was gilt als streichbares Personal?** L17 sagt „Pflichtrollen sind Fixkosten, zusätzliches Personal konkurriert“. Offen ist, ob Co-Trainer, Scout und Psychologe Pflicht sind.

| Option | Regel | Vorteil | Nachteil |
|---|---|---|---|
| **A (gewählt)** | Der Plan streicht nur, was der Saisonwechsel wirklich streicht: Sportdirektor, Geschäftsführer, Sponsorenmanager, Zeugwart und zweite Besetzungen | jeder Verein behält Co-Trainer und Scout; Plan und Kasse stimmen überein | arme Vereine haben etwas weniger Geld für Spieler |
| B | Der Saisonwechsel streicht alles, was der Plan streicht | mehr Geld für Spieler | arme Vereine ohne Co-Trainer und Scout, werden sportlich noch schwächer |

*Entschieden (Matthias, 25.12.2026): Variante A.* Bitte als eigene L-Nummer in den Leitfaden übernehmen (ergänzt L17). Noch nicht gebaut.

Dazu gehört in jedem Fall: die Prüfung der Saison (`dropped`) korrigieren und die Nebenleistungen beim Umbuchen mitrechnen.

**Keine Entscheidung nötig, aber gut zu wissen:** Die Untergrenze bleibt auch bei perfektem Plan knapp. Unter der Untergrenze baut ein Verein nur 34 % der Lücke im Jahr auf, darüber legt er nichts zurück (L61). Eigenes Rechenmodell: Trifft der Plan im Mittel genau, liegen 32 bis 44 % der Vereine darunter (Grenze 40 %). Liegt er im Mittel 2,4 % vom Umsatz daneben, sind es 79 bis 94 %. Der kurze Lauf muss also vor allem zeigen, ob der Plan jetzt trifft. Nach dem Schlussstrich vom 25.12. schlage ich dazu keine neue Regel vor.

## Klasse 3: Backlog

- **Zwei Werte für die Untergrenze:** `plan.money.reserve` und `lead.lower` werden getrennt gerechnet und weichen bei 36 von 54 Vereinen der Endwelt um mehr als 5 % ab (`c-bre` 172 gegen 348 T€). Dadurch hält der Plan die Reserve für voll, obwohl der Verein darunter liegt: Endwelt 2, Startwelt 2026 ebenfalls 2 Vereine.
- **Barzahlungen im Mai** fehlen im August nicht im Budget, Prestige wird gar nicht abgezogen (`surplus.ts`). Nur bei sehr vollem Konto: Endwelt 2 Vereine, 600 T€.
- **Budget genau 0** ergibt `NaN` im Plan (`planGross`). Kam nirgends vor; kleinstes Budget 379 T€, ohne Sponsoren und Fans noch 86 T€.
- **Verliehene Spieler** belegen im Plan einen vollen Platz, aufgenommene Förderspieler fehlen (Endwelt 6 Verleihe).
- **Zahl in der Logik:** `4000` in `transition.ts` statt `AI_MONEY.VALUE_EURO`.
- **Ohne Kennzahl:** geplantes gegen bezahltes Zusatzpersonal (Fund 3), Verträge ohne Ligavertrag in Abstiegsgefahr (Fund 4).
- **Verdacht, nicht belegt:** `countCache`, `rosterCache` und `supplyCache` hängen am feststehenden Auf- oder Abstieg, ihr Schlüssel aber nicht. Im Vergleich trat kein Unterschied auf.

## Schicht 5: Kommen wir den Zielen näher?

Grundlage: vorhandene Läufe, je eine Welt (2026) und fünf Saisons. „Ohne K-22“ und „erster Lauf“ aus S5-L1, „letzter Lauf“ S5-L1b, noch **ohne** L65–L68. Eine Welt zeigt Richtungen, keine sicheren Werte. Zu Fund 5: Die Spalte „ohne K-22“ ist nicht ganz der alte Stand.

| Ziel (Liga 1 / 2 / 3) | ohne K-22 | erster Lauf | letzter Lauf | Zielwert | Richtung |
|---|---|---|---|---|---|
| Überschuss, % vom Umsatz | 5,7 / 0,4 / 2,3 | −2,0 / −2,0 / −2,2 | −1,1 / −1,3 / −3,0 | 0 bis 2 | **schlechter**: von zu viel zu Verlust |
| Vereine unter der Untergrenze, % | 2 / 21 / 37 | 34 / 50 / 67 | 38 / 55 / 74 | höchstens 40 | **schlechter**, nur Liga 1 im Ziel |
| Monate in Sparstufe, % (Prüfbericht 3) | 1 / 12 / 22 | – | 28 / 51 / 63 | höchstens +5 Punkte | **deutlich schlechter** |
| Konto der vier Reichsten, % vom Umsatz | 54 / 14 / 33 | 14 / 9 / 8 | – | wächst nicht | **besser**: kein Horten mehr |
| Gehälter reichster : ärmster Verein | 3,2 / 3,9 / 7,7 | 4,5 / 3,2 / 5,2 | 4,5 / – / 4,1 | höchstens 4 | besser in Liga 3, schlechter in Liga 1 |
| Neuzüge je Verein, Liga 1 | 13,5 | 9,8 | 10,2 | 6 bis 10 | **besser** |
| Preis Stärke 9 / 10 / 11 über fünf Jahre, T€ | 28→7 / 58→16 / 100→68 | 31→39 / 67→84 / 106→128 | – | stabil | **besser**: kein Verfall, leichter Anstieg |

**Grün geworden:** Budgetnutzung, Notplan, Plan gegen Stärke, Mehrjahresverträge, Spreizung der Etats.

**Weiter rot im letzten Lauf:** Überschuss, Untergrenze (Liga 2 und 3), Budget wirkt zu schwach auf die Stärke (0,24 / 0,23 / 0,16, Ziel 0,3), zwei Bieter um starke Spieler (33 / 39 %), Nachwuchs auf und zu, Zuteilungen an Absteiger, Jobgefahr (27 / 36 %).

**Ampeln S5-L1b (grün / gelb / rot):** Geld 35 / 7 / 14 · Kader und Markt 65 / 7 / 15 · Welt 16 / 1 / 2. Die übrigen Zeilen hatten zu wenige Fälle oder keine Daten.

**Was daraus folgt:**
1. K-22 löst drei alte Grundprobleme: Horten der Reichen, Preisverfall, planloser Kaderbau.
2. Der Preis dafür ist bisher die Kasse. Solange die Hälfte der Vereine spart, wirken L41, L44, L45, L47 und L53 dort kaum.
3. L65–L68 setzen an der richtigen Stelle an. Ob es reicht, ist offen. Liga 3 ist am unsichersten: Die Geldanalyse des Bau-Chats erwartet nach L65–L67 einen Überschuss von +0,9 / +1,2 / −1,2 % vom Umsatz, noch ohne L68.
4. Fund 1 und 2 betreffen zwei der roten Zeilen direkt, Fund 3 die ärmsten Vereine.
5. **Reiche Vereine werden ihr Geld weiter nicht ganz los** (bekannt aus Prüfbericht 2): `c-str` hat im September 11,0 Mio. € Spielerbudget und 7,9 Mio. € gebunden. Im Lauf auf die vier Reichsten achten.

**Worauf der kurze Lauf zuerst zu lesen ist:** Abweichung Plan gegen Ist je Liga, dann Untergrenze, dann Sparstufen. Trifft der Plan nicht, sind die Marktzeilen nur eingeschränkt deutbar.

## Gegenrechnung sechs Vereine

Endwelt S5-L1b, T€ einschließlich Sozialabgaben. „Rest“ = Einnahmen minus alle Posten, muss 0 sein. Auf- und Abstieg gestellt. Die August-Pläne aller 54 Vereine wurden mit dem heutigen Code neu gerechnet, vor und nach dem Verteilen: Rest überall 0.

| Verein | Zeitpunkt | Einnahmen und Entnahme | Prämien und übrige Kosten | Schuldenabbau und Aufbau | Personal | Spieler | Rest | Wunsch → Ziel |
|---|---|---|---|---|---|---|---|---|
| reich `c-str` | Oktober | 22.884 | 6.327 | 0 | 2.003 | 14.190 | 0 | Halbfinale → Halbfinale |
| | Mai und Sommer | 22.709 | 6.327 | 0 | 2.003 | 14.019 | 0 | Halbfinale → Halbfinale |
| Mitte `c-pei` (Sparstufe 1) | Oktober | 4.479 | 1.398 | 0 | 398 | 2.525 | 0 | Viertelfinale → Viertelfinale |
| | Mai und Sommer | 4.469 | 1.398 | 0 | 398 | 2.515 | 0 | Viertelfinale → Viertelfinale |
| arm `c-gun` | Oktober | 1.481 | 734 | 0 | 69 | 547 | **−16** | Pre-Playoffs → Pre-Playoffs |
| | Mai und Sommer | 1.450 | 734 | 0 | 69 | 523 | **−16** | Pre-Playoffs → Pre-Playoffs |
| Aufsteiger `c-bna` (Sparstufe 1) | Oktober (Liga 2) | 6.298 | 2.100 | 0 | 826 | 3.197 | 0 | Titel → Titel |
| | Mai und Sommer (Liga 1) | 6.836 | 3.901 | 0 | 489 | 2.337 | **−18** | Pre-Playoffs → Klassenerhalt |
| Absteiger `c-kre` | Oktober (Liga 1) | 8.187 | 3.601 | 0 | 416 | 3.992 | 0 | Klassenerhalt → Klassenerhalt |
| | Mai und Sommer (Liga 2) | 6.655 | 2.985 | 0 | 416 | 3.115 | 0 | Halbfinale → Halbfinale |
| Sparstufe 2 `c-kas` | Oktober | 4.582 | 1.611 | 115 | 425 | 2.302 | 0 | Pre-Playoffs → Pre-Playoffs |
| | Mai und Sommer | 4.582 | 1.611 | 11 | 425 | 2.400 | 0 | Pre-Playoffs → Pre-Playoffs |

Die beiden Reste kommen aus Fund 3. Zwischen den Spalten fehlen Nebenleistungen (Wohnung, Auto), die im Rest enthalten sind.
Einschränkung: Die Endwelt steht am 6. September. Oktober und Mai sind mit diesem Stand gerechnet, ohne die Spiele und Buchungen dazwischen.

## Alle Regeln L1–L68

Nachweis: **C** = selbst im Code gelesen · **R** = selbst nachgerechnet · **T** = vorhandener Test lief grün (stammt vom Bau-Chat, zählt allein nicht als Beweis).

| Regel | Fundstelle | Stand | Nachweis |
|---|---|---|---|
| L1, L15, L18 | Arbeitsweise und Vorgaben, kein eigener Code | entfällt | – |
| L2 Preise aus Verhandlungen | `market/basePrice.ts`, `club/marketAi.ts` | gebaut | C, T |
| L3 Abgang unter Basispreis | `leaveMarket` | gebaut | C, T |
| L4 Karriereende, Ausland, Nachschub | `basePrice.ts`, `data/transition.ts` | gebaut | C, T |
| L5 Basispreis passt sich an | `adaptBasePrices` | gebaut | C, T |
| L6 kleinster Basispreis | `config/k22.ts`, `basePrice.ts` | gebaut | C, T |
| L7 Gerüst zuerst | `planMarket.ts`, `clubPlan.ts` | gebaut | C |
| L8 Platzplan | `lead/slotPlan.ts` | gebaut, Höchstgebot ersetzt durch L47 | C, R |
| L9 Rückkehr nur zum Basispreis | `abroadYear` | gebaut | C |
| L10 Ziel nach Geld | `clubPlan.ts` | geändert durch L32, L34, L59 | C, R |
| L11 Grenze beim Kürzen | `planMarket.ts`, `bid.ts` | gebaut | C |
| L12 Profile | `slotPlan.ts`, `config/k22.ts` | gebaut | C |
| L13 riskante Einnahmen | `moneyPlan.ts`, `forecast.ts` | gebaut | C, R, T |
| L14 Reserve | `lead/stress.ts`, `moneyPlan.ts` | gebaut, zwei getrennte Werte (Klasse 3) | C, R |
| L16 Verwendung Überschuss | `club/surplus.ts` | ersetzt durch L44 | C |
| L17 Budget fürs Personal | `moneyPlan.ts`, `people/staff.ts` | **abweichend, Fund 3** | C, R |
| L19 Ziel erhöhen | – | ersetzt durch L43 | C |
| L20 Standort zählt halb | `config/economy.ts` (`SPREAD`) | gebaut | C |
| L21 Mäzen nach Bedarf | `patronGrant`, `clubPlan.ts` | gebaut | C, T |
| L22 Erfolg gegen Saisonziel | `marketValue.ts`, `goalRecord` | gebaut | C, T |
| L23 Sponsorenboni nach Vertrag | `forecast.ts` | gebaut | C, T |
| L24 Mäzen zahlt nicht über „bis“ | `clubPlan.ts` | gebaut | C, T |
| L25, L30 Ersatz, dann Aufhebung | `settleSwaps` | gebaut | C, T |
| L26 Aufhebungsvertrag | `club/endContract.ts` | gebaut | C, T |
| L27 Talente hören auf | `market/pricing.ts` | gebaut | C, T |
| L28 nur wer bleibt, zählt | `contractAfterMove` | **abweichend, Fund 1** | C, R |
| L29 Ligavertrag bei Gefahr | `club/terms.ts` | **abweichend, Fund 4** | C, R |
| L31 Mäzen springt ein | `clubPlan.ts` | gebaut | C, T |
| L32 kleinste Lücke | `clubPlan.ts` | geändert durch L59 | C, T |
| L33 Bedenkzeit vor Wechsel | `market/offers.ts` | gebaut | C, T |
| L34 Formel Saisonziel | `lead/goalRank.ts` | gebaut | C, T |
| L35 Vertrauen bei verfehltem Ziel | `goalRank.ts`, `LEAD.PLAN_MISS` | gebaut | C, T |
| L36 Austausch im Plan | `squadPlan.ts`, `assignSlots` | gebaut | C |
| L37 nachbessern | `planMarket.ts` | gebaut, geändert durch L47 | C, T |
| L38 Pflichtplätze ab Juli | `planMarket.ts`, `transition.ts` | gebaut | C, T |
| L39 Anträge neben der Planung | `marketAi.ts` | gebaut | C, T |
| L40 Trennung Geld und Kader | `clubPlan.ts`, `squadPlan.ts` | gebaut | C, T |
| L41 Bietertypen | `bidderOf` | gebaut, Wirkung nach L47 | C, T |
| L42 Sponsoren nach neuer Liga | `dealsAfterMove`, `deal.from` | gebaut | C, R (Auf-/Absteiger oben) |
| L43 kleiner Puffer | `clubPlan.ts`, `GOAL_BUFFER` | gebaut | C |
| L44 Anteile nach Lage | `surplus.ts` | gebaut | C, R, T |
| L45 Maximum aus dem Kadergeld | `squadPlan.ts` (`maxSquad`) | gebaut | C, T |
| L46 Dynastie | `club/dynasty.ts` | gebaut | C, T |
| L47 Gebot nach Mehrwert | `club/bid.ts` | gebaut | C, T |
| L48 alle dürfen bieten | `marketAi.ts`, `finalRound.ts` | gebaut | C, T |
| L49 letzte Runde | `finalRound.ts` | gebaut | C, T |
| L50 fünf Stufen, Fenster | `offers.ts`, `Z5Windows.tsx` | gebaut | C; nicht im Browser geprüft |
| L51 letztes Gebot der KI | `finalBids` | gebaut | C, T |
| L52 wer zu haben ist | `squadPlan.ts`, `slotPlan.ts` | gebaut | C, R, T |
| L53 Verteilung Mitte August | `spendLate` | gebaut | C, R, T |
| L54 Nachwuchs stilllegen | `academyAi.ts`, `saveOnAcademy` | **abweichend, Fund 2** | C, R |
| L55 Ziel passt zur Stärke | `clubPlan.ts` | geändert durch L59 | C, T |
| L56 Warnung | `finalWarnings`, `Z5Windows.tsx` | gebaut | C, T; nicht im Browser geprüft |
| L57 Ersatz für Abgänge | `club/leavers.ts` | gebaut | C, T |
| L58 Klauseln nur für künftige Wechsel | `moveKnown`, `contractAfterMove` | gebaut | C, T |
| L59 Lücke vom Konto | `coverGap`, `planStrength` | gebaut | C, R, T |
| L60 Prämie und Lager | `teamBonus.ts`, `camp.ts` | gebaut | C, T |
| L61 kein zweiter Puffer | bewusst kein Code | eingehalten | C |
| L62 Final- und Meisterprämien | `forSuccess`, `successRoom` | gebaut | C, T |
| L63 Mannschaft rückt auf | `lineupGain`, `costElsewhere` | gebaut | C, T |
| L64 Torhüter 1,6-fach | `SALARY.GOALIE` | gebaut | C, T |
| L65 echte Playoffs | `finance/postseason.ts` | gebaut | C, R, T |
| L66 Aktionen aus den Büchern | `actionShare` | gebaut | C, T |
| L67 Derbys, volle Hallen | `derbyHomes`, `expectedHomeGame` | gebaut | C, T |
| L68 Rücklage für die Saison | `inSeasonCost`, `flow/economy.ts` | gebaut | C, T |

## Geprüft und in Ordnung

- **Bilanz:** Jeder Euro hat einen Weg, Einheiten und Sozialabgaben stimmen. Ausnahmen sind Fund 3 und die Barzahlungen (Klasse 3).
- **Zwischenspeicher:** mit und ohne Speicher zeichengleich, für einen Sommer (Mai bis Juli) und zwölf Markttage im November.
- **Randfälle ohne Absturz und mit gültigen Zahlen:** leerer Kader, kein Torhüter, kein Spieler am Markt, keine Sponsoren und Fans, Kapitän fehlt, erste Saison ohne Bücher, Auf- und Abstieg im selben Sommer. Gleiche Gebote: Das ältere gewinnt, immer gleich (im Code gelesen).
- **Neue Felder im Schema:** `moveKnown`, `finals`, `goalRecord`, `dynasty`, `titlesFrom`, `asked`, `askedPaid`, `announced`, `youthCut`, `invest`, `abroad`, `swaps` und `severance` werden gesetzt, gelesen und beim Saisonwechsel richtig behandelt.
- **Rückkopplung:** Preise bremst die Anpassung um die Hälfte im Jahr und der Nachschub. Die Dynastie endet mit dem verpassten Finale. L68 begrenzt der Schnitt über drei Saisons. **Ohne eingebaute Bremse bleibt die Sparstufe** (kleinerer Kader → weniger Erfolg → weniger Einnahmen); sie nahm in S5-L1b von Jahr zu Jahr zu.
- **Messung:** Zwei echte Fehler (Fund 1 und 2) färbten ihre Zeilen rot. „Keine Daten“ und „zu wenige Fälle“ werden nie grün.
- **Manager:** Marktregeln und Informationen sind gleich, das eigene Budget kommt aus derselben Rechnung.
- **Tests:** 162 Tests in 19 Dateien (alle `k22-…` und die Architekturprüfung) grün.

## Abgleich mit den früheren Berichten

Erst nach der eigenen Prüfung gelesen. Fund 1 bis 5 stehen dort nicht. Prüfbericht 3 hat die Sparstufen mit `k22-aus` verglichen; Fund 5 schränkt diese Zahlen ein, ändert die Richtung aber kaum (1 / 12 / 22 gegen 28 / 51 / 63 %).

## Nicht geprüft

- Wirkung von L65–L68 über Saisons: braucht den kurzen Lauf.
- Gegenrechnung durch eine echte ganze Saison; Oktober und Mai sind gestellt, die Beträge im August nur auf Rest 0 geprüft.
- Randfall „Vertrag endet genau am Stichtag“.
- Fehler absichtlich einbauen und je Zeile die Ampel prüfen.
- `scripts/simlab*.ts`, Teile von `lab/analyse.ts` und der hintere Teil von `transition.ts` nur in den Änderungen oder in Auszügen gelesen; `check:full`, Fingerabdruck und Rechenzeit nicht ausgeführt.
- Oberfläche im Browser; Manager-Verein über mehrere Saisons; Schlupfloch Mäzen (O-107).
- Bekannte Punkte O-102 bis O-108 und A-90 bis A-92: nicht erneut untersucht. O-104 habe ich unabhängig bestätigt.

**Offenlegung:** Für die Prüfung lief ein Sommer (Mai bis Juli) einer kleinen Testwelt mit 14 Vereinen Tag für Tag, dazu zwölf Markttage der Endwelt. Keine Spiele, keine Saison. Abweichend vom Auftrag kam der Bericht nicht nach jedem Block, sondern in einem Stück nach `main`.

## Reihenfolge

1. E1 entschieden: Variante A (25.12.2026). Damit sind alle Entscheidungen getroffen.
2. Bau-Chat behebt Fund 1 bis 5, je Fund ein Test, der ohne die Korrektur scheitert.
3. Volle Testsuite, `check:full`, Architektur, Probe auf dem Laptop.
4. Kurzer Lauf S5-L2a nach Rückfrage: 1 Welt × 10 Saisons, dazu `k22-aus`.
