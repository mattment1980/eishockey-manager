# Abgänge im Mai statt am 1. August (B-72)

Stand 2.1.2027, Richtung A von Matthias entschieden (14:44). **Gebaut am 2.1.2027** (Zweig `t14-schicht7`, Schalter `TALENTS_ON.LEAVE`), noch nicht gemessen. Anlass und Zahlen: `../S7-L2/auswertung.md` Abschnitt 3.

## Regel

1. **Karriereende:** Zur Saisonbilanz (rund 20. Mai, vor den neuen Ausländern und dem Kaderplan) teilt ein Vertragsspieler, der am 1. August mindestens 36 ist, mit, ob er aufhört. Chance wie bisher 25 %. Es wird nur einmal gewürfelt; am 1. August kommt für ihn nichts mehr dazu.
2. **Wer am 1. August 38 oder älter ist, hört sicher auf.** Das ist die ganze Saison bekannt; für die neue Saison verhandelt niemand mehr mit ihm.
3. **Ausstiegsklausel:** Ausländer mit Klausel, weiterlaufendem Vertrag und Anzeige-Stärke ab 13 entscheiden am selben Tag. Chance wie bisher 35 %.
4. Bis zum 31. Juli gehört der Spieler dem Verein und wird bezahlt. Für die neue Saison ist er weg: Platz, Gehalt und Lizenz sind im Plan sofort frei. Ein schon unterschriebener neuer Vertrag verfällt, offene Angebote enden.
5. **Unverändert:** Vereinslose entscheiden weiter am 1. August (wer dann keinen Verein hat). Abstiegsklausel und Ligavertrag wirken schon heute ab Mai.

Keine neue Zufallsmenge: gleiche Chancen, nur früher. Keine Hilfsgröße.

## Wirkungstabelle

| Wert / Regel | Stelle | Folge im Spiel | Kennzahl |
|---|---|---|---|
| neues Feld `Player.leaving {season, why}` | `schema`; gesetzt in `data` zur Saisonbilanz (`summerFlow.ts`, vor `summerImports`) | Abgang steht im Mai fest; `SCHEMA_VERSION` bleibt, Feld optional | Abgänge am 1. August in % des Spielerbudgets (**neu**) |
| Chancen und Alter (36, 38, 25 %, 35 %, ab 13) | heute mitten in `data/transition.ts settleContracts` → `core/config/` | Werte gleich | Karriereenden, Ausstiegsklauseln je Saison |
| Vertrag der neuen Saison | `base/leagues.ts nextSeasonContract` → null | Plan, Kadergrenze, Lizenzen, Gehaltssumme, Nutzenrechnung, Kaderplanung des Managers rechnen ohne ihn (alle lesen diesen Helfer) | Budget genutzt, belegte Plätze |
| Vertrag endet mit der Saison | `endsWithSeason` bleibt unverändert; Stellen mit Angebot oder Anzeige prüfen `leaving` zuerst | Er darf nicht als „auslaufend, frei zu haben“ gelten | Test |
| Verhandeln | `market/offers.ts availability`: Absage mit Grund | KI und Manager können ihn nicht mehr verpflichten | Abschlüsse ab 37 je Saison (heute 7 in Liga 1) |
| Angebot an freien Spielern im Plan | `lead/slotPlan.ts` (Spieler ohne Folgevertrag) | zählt ihn nicht mehr mit | Budget genutzt |
| Preise | `market/basePrice.ts` (sucht, senkt Forderung) | er sucht nicht, drückt den Preis nicht | Preisdrift 9 bis 13 |
| Angebote, letzte Runde | `world.market.offers`, `finals` | werden beendet | Test |
| Neue Ausländer | `data/importCurve.ts summerImports` (zählt über `nextSeasonContract`) | Ersatz für Klausel-Abgänge kommt im Mai statt im August | neue Ausländer je Saison, Anteil mit Verein |
| Sanierung, Finanzplan | `payrollFor`, `restructuring.ts` | Gehalt fällt im Mai aus der Vorschau | Sanierungsfälle |
| Exit-Gespräche | `season/exitTalks.ts openExitTalks` | kein Gespräch über die Zukunft mit ihm | Test |
| Saisonwechsel | `data/transition.ts` | verlässt am 1. August die Welt, Ruhmeshalle wie bisher | Test |
| Messung | `data/lab/squads.ts exitKind` | Gründe weiter richtig gezählt | Karriereende, Ausstiegsklausel |
| Oberfläche | Spielerkarte, Kader, Kaderplanung, Markt | „hört im Sommer auf“ bzw. „geht im Sommer in eine stärkere Liga“ | Sichtprüfung |
| Meldung an den Manager | neue Art in `config/news.ts` | siehe Entscheidung | – |

## Erwartung und Stopp (nächster gemeinsamer Lauf)

| Kennzahl | heute | Erwartung | Stopp |
|---|---|---|---|
| Abgänge am 1. August, Liga 1 (% vom Spielerbudget) | 6,3 | höchstens 1,5 | über 3 |
| Spielerbudget genutzt Liga 1 (%) | 88,7 | rund 90 | unter 88,7 |
| Preisdrift Stärke 11–13 (% je Jahr) | 2,5 | 2,5 bis 3 | über 3,5 |

## Nicht geprüft

- Ob im Mai genug guter Ersatz frei ist (Marktloch zwischen 13 und 15 im Beispiel Stuttgart).
- Wie ein gespielter Manager auf die Meldung reagiert.

## Offen

- nichts. Die Meldung öffnet ein Fenster, für beide Fälle (Matthias 14:59).
