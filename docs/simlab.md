# Simulationsumgebung (`pnpm simlab`)

Werkzeug für das Balancing: Welten über viele Saisons parallel rechnen, eine Variante von Stellschrauben gegen die Basis vergleichen. Konzept und Begründung im Claude-Projekt: `simulationsumgebung-v2.md`, `simulationsumgebung-v2-nachtrag.md`, Prüfbericht `simulationsumgebung-review.md`.

**Stand: alle sechs Lieferungen fertig** (04.12.2026): Läufer mit Stellschrauben-Mechanik, Zielwerten und Statistik (1), Tempo-Umbau des Tagesablaufs zum größeren Teil (2), Spiel-Labor mit Würfeltabelle (3), gewürfelte Spielergebnisse und Vereinsstrategien (4), Vereins-Rechner und Strategien mit Regeln (5), HTML-Dashboard (6). Das frühere Parameter-Labor (`scripts/labor.ts`, `langzeit-check.ts`, Entwickler-Labor im Hauptmenü) ist entfernt; was es konnte, steht im Abschnitt „Vom alten Labor zur Simulationsumgebung“.

## Dashboard

Jeder Lauf schreibt nach `sim-ergebnisse/<name>/`:

- **Pflichtlektüre** (A-141, Matthias 30.12.2026): `testergebnisse-<name>.xlsx` und `regression.md`, bei Varianten dazu `bericht.md`. Die Einzelberichte (`monitor`, `t10`, `p25`, `schicht3/4/6`, `p23`, `k22…`, `ziele.csv`, `verlauf.csv`, `sommer.csv`) liegen zum Nachschlagen unter `details/`.
- `dashboard.html` – der Bericht zum Ansehen im Browser: Diagramme (Wert gegen Zielbereich, Abweichungen, Verläufe je Saison, Tornado) und darunter alle Tabellen. Eine Datei ohne fremde Quellen, hell und dunkel, mit Werten beim Überfahren.
- `bericht.md` – derselbe Bericht als Text, `ergebnis.json` – alle Zahlen und Rohdaten.
- Welt-Läufe zusätzlich `details/ziele.csv`, `details/verlauf.csv`, `details/sommer.csv` und `laeufe/basis-<startwert>.json` (Rohdaten je Welt).
- Einmal-Skripte früherer Pakete (`p12-…`, `p22-goalie`, `p25-rauchtest`, `k08-check`, `betrieb-report`, `t12/varianten2…4n` u. a.) sind seit A-141 gelöscht; ältere Dokumente nennen sie noch, sie stehen in der Git-Geschichte (Stand `release/v1.62`).

`sim-ergebnisse/index.html` listet alle Läufe, neueste zuerst. Der Ordner steht in `.gitignore`.

## Aufruf

```
pnpm simlab                                   Basis gegen die Zielwerte
pnpm simlab aufsteiger-hart miete-hoch        fertige Varianten gegen die Basis
pnpm simlab '{"C.K":0.05,"C.K_SHOT":0.05}'    eigene Variante als JSON (oder Pfad zu einer JSON-Datei)
pnpm simlab --detail …                        dazu Rohdaten je Spiel, Woche, Spieler und die Endwelt unter sim-ergebnisse/<name>/detail/;
                                              als CSV: npx tsx scripts/t14/detail-lesen.ts <name> <stand> [tabelle …]
pnpm simlab --liste                           fertige Varianten und Schlüssel der Zielwerte
```

| Option | Standard | Bedeutung |
|---|---|---|
| `--welten` | 8 | Zahl der Welten (Startwerte ab `--start`, Standard 2026) |
| `--saisons` | 15 | Saisons je Welt, jeweils mit Sommerpause |
| `--kerne` | höchstens 8 | Worker gleichzeitig |
| `--ziel` | `result` | Zielkennzahlen des Laufs, mit Komma getrennt (Schlüssel aus `--liste`) |
| `--spiele` | `engine` | `wuerfel` = Ergebnisse aus der Würfeltabelle (rund doppelt so schnell, für Wirtschaftsfragen) |
| `--name` | Datum und Uhrzeit | Ordner unter `sim-ergebnisse/` |
| `--frisch` | aus | Zwischenspeicher der Basis nicht nutzen |

Ausgabe: Konsole (Zielkennzahlen, alles außerhalb des Ziels, bei Varianten nur relevante Unterschiede und Ampelwechsel), dazu `sim-ergebnisse/<name>/bericht.md` (alle Zeilen) und `ergebnis.json` (Rohdaten mit Commit, Code-Stand und Config-Prüfsumme). Der Ordner wird nicht eingecheckt.

Rechenzeit: eine Welt braucht je Saison etwa 30 s (mit Engine; vor dem Tempo-Umbau der Lieferung 2 etwa 40 s). 8 Welten × 15 Saisons laufen auf 8 Kernen in rund 8–10 Minuten. Die Basis wird je Code-Stand in `node_modules/.cache/simlab/` gespeichert und nur neu gerechnet, wenn sich Quelltext ändert.

## Statistik-Bericht (T-14 D1)

Der Welt-Lauf zählt in jeder Saison die Spielstatistik der Hauptrunde mit (`packages/data/src/lab/stats.ts`, nur messen): Schüsse, Blocks,
Strafen, Überzahl, Vorlagen, Scorer-Verteilung, Eiszeit, Bullys, Zu-null, Penaltyschießen. Die Werte erscheinen in den Zielzeilen der Gruppe
„Spielstatistik“ (Bänder in `analyse.ts`), Werte ohne Band als „Spielstatistik (Info)“ (Checks, xG, Breakout/Eintritte/Dump-ins,
Puckverluste, Zonenzeit, Tore je Drittel und Reihe, leeres Tor, große Strafen, Wende nach 2+ Rückstand, Trefferquote Penaltyschießen,
Auszeiten, Momentum) und eine Zeile „Summenregeln“ (Versuche = aufs Tor + daneben + geblockt, Blocks = geblockte Schüsse des Gegners,
Drittel = Tore, Paraden + Gegentore = Schüsse gegen, Vorlagen ≤ 2 × Tore). Liga 3: Scorer und Eiszeit je Staffel auf 14 Teams und
52 Spiele hochgerechnet. Abgleich der Live-Anzeige mit der Engine: `pnpm tsx scripts/t14/live-abgleich.ts [spiele]`.

## Spiel-Labor (`pnpm simlab spiel`)

Rechnet nur die Engine, ohne Saisonbetrieb. Die Mannschaften kommen aus erzeugten Welten.

```
pnpm simlab spiel liga1                                  alle Paarungen der Liga 1 gegen die Zielwerte
pnpm simlab spiel liga1 '{"C.SCORE_EFFECT_LEAD":0.35}'   Stellschraube gegen die Basis, gepaart je Spiel
pnpm simlab spiel liga1 '{"$team":{"fitness":85}}'       alle Mannschaften müde
pnpm simlab spiel spiegel2 '{"$team":{"tactics":{"tempo":"slow"}}}'   Taktik: Mannschaft A gegen ihr Spiegelbild
pnpm simlab spiel liga1 --neutral --tag 39                Zustand neutral: Siegchance nur aus Kader und Aufstellung
```

**`--neutral`** (P-27 V10, Messgrundlage T-14 Schicht 2): Fitness, Form und Moral aller Spieler auf dem Bezugswert „normal“ (`STATE.REF_*`, Wirkung 1,0), Chemie auf `K08.CHEM_REF`, Eingespieltheit auf `K08.FAM_DEFAULT` (dort gibt es keinen Punkt ohne jede Wirkung). Tank und Spielmoral im Spiel bleiben, sie starten am Neutralpunkt. Ein `$spread` entfällt, `$team`/`$teamB` gelten danach. Nicht für `eichen`. Nachweis 16.12.2026 (Welt 2026, alle drei Ligen): Tagesstärke der Aufstellung − Nennstärke ohne `--neutral` bis 0,6 (Tag 0) bzw. 1,0 (Tag 39), mit `--neutral` an beiden Tagen 0,00. Dieselbe Option hat die T-12-Kette (`kette.ts … --neutral`, eigener Ergebnisordner; die Welt-Läufe von Schritt 4 bleiben unverändert).

| Szenario | Was es zeigt |
|---|---|
| `liga1`, `liga2`, `liga3` | Alle Heim/Gast-Paarungen innerhalb der Staffeln einer Ligaebene. Zeigt, was die Liga als Ganzes liefert: Tore, Verlängerungen, klare Siege, Wirkung der Stärke. Jede Mannschaft beginnt wie im Saisonbetrieb jedes vierte Spiel mit dem Ersatztorhüter. |
| `spiegel1`, `spiegel2`, `spiegel3` | Eine Mannschaft (Standard: die mittlere nach Stärke, `--pick 0` = die stärkste) gegen ihr Spiegelbild, Heimrecht abwechselnd. Isoliert die Wirkung einer Änderung an Mannschaft A oder an einer Stellschraube. Zielkennzahl „Siege Mannschaft A“. |

| Option | Standard | Bedeutung |
|---|---|---|
| `--n` | 4000 | Spiele je Stand (Basis und jede Variante) |
| `--genau` | aus | Spiele nachlegen, bis die erste Zielkennzahl auf ± diesen Wert genau ist (höchstens `--max`, Standard 40.000) |
| `--tag` | 0 | Mannschaften nach so vielen Spieltagen statt vom Saisonstart (Müdigkeit, Verletzte, Form, Eingespieltheit wie in der Saison) |
| `--welten` | 4 | aus so vielen Welten stammen die Mannschaften |
| `--ziel` | `goals,big` bzw. `winA` | Zielkennzahlen (Liste mit `pnpm simlab spiel`) |

Im JSON einer Variante steht `$team` für Änderungen an Mannschaft A (Spiegel) bzw. an allen Mannschaften (Liga): `tactics`, `fitness`, `form`, `morale`, `forwards`, `defense` (Faktor je Positionsgruppe), `depth` (Faktor auf 3./4. Reihe und 3. Paar), `chemistry`, `familiarity` (Wert 0–100 setzen), `skaters` und `goalies` (Faktor auf die Attribute), `backupGoalie`. Alle anderen Schlüssel sind Stellschrauben.

**Zustand im Spiel (P-22)** – Ergänzungen für das Testprotokoll `docs/p22-testprotokoll.md`:

| Angabe | Wirkung |
|---|---|
| `$team.firstLine` | `{ "fitness", "form", "morale" }` nur für die erste Sturmreihe und das erste Verteidigerpaar (z. B. „unzufriedener Star“), nach den Werten für alle |
| `$team.goalieState` | dasselbe nur für den Torhüter, der beginnt (z. B. „Torhüter in Form“) |
| `$team.shares` | Eiszeitanteile `{ "f": [4 Werte], "d": [3 Werte] }`, z. B. kopflastig `{"f":[0.4,0.35,0.25,0],"d":[0.45,0.4,0.15]}` |
| `$teamB` | Änderungen an Mannschaft B im Spiegel (gleiche Schlüssel wie `$team`); im Liga-Szenario ein Fehler |
| `$spread` | Zustand je Spiel normal verteilt ziehen: `{ "morale": [60, 10], "form": [50, 12], "chemistry": [65, 10], "fitness": [m, s], "seed": 1 }` – Moral, Form, Fitness je Spieler, Chemie je Reihe/Paar; alle Mannschaften gleich, unabhängig von der Stärke, mit festem Startwert. Werte außerhalb 0–100 werden auf den Wertebereich gesetzt. `$team`/`$teamB` setzen danach einzelne Werte fest |
| `--basis <variante>` | Basis statt „alles wie heute“, z. B. `--basis '{"$spread":{"morale":[60,10]}}'`; alle Varianten laufen gepaart dagegen |
| Liste von Varianten | JSON-Datei oder JSON mit `[ { "key": "z1", … }, … ]` rechnet alle Varianten in einem Durchgang (Schlüssel `key` = Name der Variante) |

Neue Kennzahlen (ohne Intervall; Spiegel = Mannschaft A, Liga = alle Mannschaften): `come2` Siege nach 2+ Toren Rückstand, `trail2` Anteil mit 2+ Toren Rückstand, `t3trail` Tordifferenz im Schlussdrittel des nach 40 Minuten Zurückliegenden, `tankTop` / `tank4` Tankverlust bis Spielende (drei Feldspieler mit der meisten Eiszeit bzw. vierte Sturmreihe), `stateShare` Anteil der Duelle im Angriff, die mit neutralem Zustand beider Spieler anders ausgegangen wären. Im Spiegel zusätzlich je Spiel (gepaart): `pd1A`, `pd2A`, `pd3A` Tordifferenz von A je Drittel. Die Stärkewirkung (+1 Stärkepunkt) steht im Liga-Szenario als `p1`.

Wie viele Spiele? Die Siegquote streut je Spiel um 50 Punkte. Für ±2 Punkte braucht es rund 2.400 Spiele, für ±1 Punkt rund 9.600. Stellschrauben, die nur Wahrscheinlichkeiten verschieben, laufen mit der Basis fast gleich (Spalte „Gleichlauf“ nahe 1) und brauchen viel weniger; Änderungen, die den Spielablauf verschieben, laufen auseinander (Gleichlauf 0,3–0,6). Rechenzeit: rund 10 ms je Spiel und Kern.

Stolpersteine, die das Labor abfängt:

- Die Engine führt die Spielerstatistik beider Mannschaften in einer Tabelle nach Kennung. Das Spiegelbild bekommt deshalb eigene Kennungen (`mirrorTeam`).
- Heimvorteil ist mehr als `homeEdge` (Matchups, Bully, Charakterzug „heimstark“). Deshalb wechselt im Spiegel das Heimrecht; im Liga-Szenario spielt jede Paarung in beiden Richtungen.
- Die KI stellt in der Hauptrunde jedes vierte Spiel den Ersatztorhüter auf (`planFor`). Wer Mannschaften direkt aus `matchInputFor` nimmt, bekommt je nach Stand des Spielplans lauter Ersatztorhüter (gemessen: +0,45 Tore je Spiel). Im Labor steht die Nummer 1 im Tor, die Rotation bildet das Liga-Szenario selbst nach.

## Würfeltabelle (`pnpm simlab eichen`)

Grundlage für gewürfelte Spielergebnisse im Welt-Lauf (Lieferung 4). Gespeichert in `packages/sim/calibration.json`, je Ligaebene:

- **Kurve:** Heimsieg-Chance = 1 / (1 + exp(−(a + b·d + c·e))) mit d = Stärkeunterschied der Aufstellungen in Anzeigepunkten (Heim minus Gast, Tagesstärke `dayStrength`: Zustand vor dem Spiel wie in der Engine, Torhüter über die Tagesform; P-22 Schritt 9). Beim Eichen gilt die Tagesstärke der tatsächlich aufgestellten Mannschaften je Spiel (mit Ersatztorhüter-Wechsel), beim Würfeln ebenso und e = Heimvorteil (`homeEdge`). Gemessen aus je 12.000 Liga-Spielen mit vier Stufen Heimvorteil, Mannschaften nach 39 Spieltagen.
- **Ergebnistabelle:** je Chancen-Bereich und Sieger die gemessene Häufigkeit von (Tore Sieger, Tore Verlierer, Art der Entscheidung). Keine Poisson-Annahme – die Engine liefert mehr Verlängerungen und mehr klare Siege als unabhängige Poisson-Tore, und daran hängt die Fanstimmung.
- **Würfeln:** `drawResult(tabelle, d, e, u1, u2)` in `packages/sim/src/match/curve.ts`.

Stand 04.12.2026: Steigung 0,55–0,60 je Stärkepunkt in allen drei Ligen; bei gleicher Stärke und üblichem Heimvorteil gewinnt die Heimmannschaft 55–57 %.
Stand 13.12.2026 (P-22 T-7, Tagesstärke): Steigung 0,69 / 0,64 / 0,66 (Liga 1/2/3), +1 Stärkepunkt 66,5 / 65,5 / 65,9 % Siege.

Die Tabelle gehört zum Stand der Engine (`engineStand` in der Datei: Prüfsumme über `core/src/engine`, `ratings.ts`, `lineup.ts`, `config/engine.ts`). `pnpm check:full` meldet, wenn sie nicht mehr passt; dann `pnpm simlab eichen` (rund 2–5 Minuten). Der Hinweis bricht die Prüfung nicht ab, weil die Tabelle das Spiel selbst nicht berührt.

## Gewürfelte Spielergebnisse (`--spiele wuerfel`)

Für Wirtschaftsfragen muss nicht jedes Spiel durch die Engine. Mit `--spiele wuerfel` nimmt der Welt-Lauf Sieger und Ergebnis aus der Würfeltabelle; eine Saison aller Ligen rechnet damit rund doppelt so schnell (gemessen 17 s statt 32 s je Kern).

- **Was bleibt wie im Spiel:** der ganze Tagesablauf (Zuschauer, Kasse, Markt, Training, Verletzungen, Müdigkeit, Moral, Fanstimmung). Die Stärke der Aufstellung des Tages bestimmt die Siegchance; fehlen Verletzte, sinkt sie.
- **Was nur grob ist:** die Spielerstatistik (Tore und Vorlagen nach Eiszeit, Eiszeit nach den Anteilen der Reihen, Schüsse pauschal). Spielernoten gibt es nicht.
- **Was fehlt:** Taktik, Tagesform, Chemie und Strafen wirken nicht auf das Ergebnis. Wer das untersucht, rechnet mit der Engine.
- **Abgleich** (je zwei Welten, eine Saison): Tore, Heimsiege, Verlängerungen, Punkte der Besten und Schlechtesten, Verletzungen, Fitness und Jahresüberschuss liegen gewürfelt im Streubereich der Engine-Saisons.
- Die Kennzahlen der Spiele (Tore, Verlängerungen …) zeigen in so einem Lauf die Würfeltabelle, nicht die Engine.

Technik: `finishDay`, `advanceDay` und `playDay` in `core/matchday.ts` nehmen eine Spielfunktion (`DayOptions.play`); `quickResult` in `packages/sim/src/match/quick.ts` liefert ein Ergebnis mit dem Kennzeichen `synthetic`. Ohne Spielfunktion rechnet die Engine wie bisher.

## Vereinsstrategien (`pnpm simlab strategie`)

Prüft, ob sich Entscheidungen eines Vereins langfristig lohnen. Derselbe Verein rechnet in derselben Welt je einmal mit jeder Strategie; verglichen wird gepaart je Welt gegen eine Bezugsstrategie.

```
pnpm simlab strategie                       alle fertigen Strategien gegen nur-gehaelter (Prüfung „nur Gehälter“)
pnpm simlab strategie --lage arm,mittel,reich --welten 8 --saisons 15
pnpm simlab strategie kontrolle '{"name":"sparfuchs","office":"min","salary":0.9}' --basis kontrolle
pnpm simlab strategie --liste
```

| Strategie | Bedeutung |
|---|---|
| `nur-gehaelter` | Nachwuchs, Halle, Geschäftsstelle und Personal auf dem Minimum; was das spart, erhöht den Gehaltsrahmen |
| `plus-nachwuchs`, `plus-stadion`, `plus-geschaeftsstelle`, `plus-personal` | wie `nur-gehaelter`, aber eine Investition wie die KI |
| `kontrolle` | alles wie die KI |
| `sparfuchs`, `all-in` | die Strategien des früheren Langzeit-Tests: Gehaltsrahmen × 0,7 und × 1,3 |
| `alles-kader`, `alles-halle`, `nachwuchs-hoch` | der ganze Überschuss in einen Topf, sonst wie die KI (T-14 Schicht 6, E9) |

Eine eigene Strategie ist ein JSON mit `name` und beliebigen dieser Felder; was fehlt, entscheidet die KI:

| Feld | Wert | Wirkung |
|---|---|---|
| `youth` | `"min"` oder `"high"` | `high`: Investitionsstufe Nachwuchs immer „kräftig“. `min`: Akademie auf das Nötigste (einfache Ausrüstung, kein Wohnraum, kein Leistungszentrum, keine Übungsleiter), kein Ausbau, Stufe „sparsam“, kein Mindestbetrag der KI |
| `venue` | `"none"` | keine Bauwünsche im Sommer und im Winter; Lizenzauflagen der Liga werden weiter erfüllt |
| `office` | `"min"` | Vertrieb, Marketing, Fanbetreuung, Verwaltung sparsam, kein Medienteam, keine Läden; Reisen, Ausrüstung und Sicherheit wählt die KI |
| `staff` | `"min"` | nur Cheftrainer, Arzt, Physiotherapeut, Athletiktrainer |
| `salary` | Zahl 0,3–2 | Faktor auf den Gehaltsrahmen der Saisonplanung |

| Option | Standard | Bedeutung |
|---|---|---|
| `--basis` | `nur-gehaelter` | Bezugsstrategie |
| `--bezug-aus` | – | Bezug aus einem fertigen Welt-Lauf derselben Welten (`sim-ergebnisse/<name>`), mit `--basis kontrolle --spiele engine`; spart die eigene Rechnung |
| `--lage` | `mittel` | welcher Verein je Ligaebene: `arm` (unteres Fünftel nach Etat), `mittel`, `reich` (oberes Fünftel); mehrere mit Komma |
| `--welten`, `--saisons` | 8, 15 | Umfang |
| `--spiele` | `wuerfel` | `engine` rechnet jedes Spiel mit der Engine |
| `--param` | – | Stellschrauben als JSON für alle Läufe |

`alles-kader:8` rechnet diese Strategie nur 8 Saisons. Der Bericht beginnt mit „Punkte, Aufstieg und Etablieren“ (`climbs`): je Laufzeit nur Strategien, die so lange gerechnet sind; etabliert = vier Saisons über der Startliga gehalten.

Ein Lauf je Strategie, Welt und Lage; darin bekommt ein Verein je Ligaebene die Strategie (die Ligen hängen nur über Markt und Auf-/Abstieg zusammen). Sechs Strategien × acht Welten × 15 Saisons sind 720 Saisons, auf acht Kernen etwa eine halbe Stunde. Fertige Läufe liegen je Code-Stand im Zwischenspeicher: Ein abgebrochener oder um eine Strategie erweiterter Lauf rechnet nur das Fehlende.

Der Bericht zeigt je Lage und Startliga den Verlauf in drei Abschnitten (Saison 1–3, Mitte, letztes Drittel) für Platz in der Pyramide (1 = Erster der Liga 1), Kaderstärke, Jahresüberschuss, Kontostand, Ertrag und Fanbasis, jeweils mit Unterschied zur Bezugsstrategie und 95-%-Intervall, dazu die Saison, ab der eine Strategie bis zum Schluss vorn liegt.

**Prüfung „nur Gehälter“ gilt als bestanden, wenn** `nur-gehaelter` in den ersten Saisons sportlich vorn liegt, jede einzelne Investition spätestens nach etwa 8–10 Saisons aufholt und `kontrolle` am Ende klar vorn liegt. Die Schwellen legt Matthias fest, sobald die ersten Verläufe vorliegen.

Technik: Die Strategie steht als Daten am Verein (`club.controller.policy`, Schema `AiPolicySchema`, optionales Feld, kein neues Spielstand-Format). Die Entscheidungsstellen der KI fragen `policyOf` (`core/policy.ts`): Saisonplanung (`economy.ts`), Betrieb (`business/ai.ts`), Halle (`venue/ai.ts`, `business/surplus.ts`), Nachwuchskosten (`costs.ts`), Akademie (`club/academyAi.ts`), Personal (`data/generator.ts`). `LAB.applyPolicies` setzt die Strategie in der Startwelt sofort um. Im normalen Spiel hat kein Verein eine Strategie.

### Strategien mit Regeln (Stufe 2)

Eine Strategie kann Regeln der Form „wenn …, dann …“ tragen. Geprüft wird nach jeder Saison vor der Sommerpause; alle zutreffenden Regeln ändern in ihrer Reihenfolge die Grundeinstellung für den Sommer und die nächste Saison. Im Jahr darauf wird neu geprüft.

```
pnpm simlab strategie kontrolle '{"name":"vorsichtig","regeln":[{"wenn":"konto < 0.05","dann":{"office":"min","venue":"none"}},{"wenn":"konto > 0.3","dann":{"salary":1.1}}]}' --basis kontrolle
```

| Kennzahl in `wenn` | Bedeutung |
|---|---|
| `konto` | Kontostand als Anteil am Etat (0.05 = 5 %) |
| `ueberschuss` | Ergebnis der laufenden Saison als Anteil am Ertrag |
| `auslastung` | mittlere Auslastung der Heimspiele (0–1) |
| `fans` | Fanbasis (1–100) |
| `liga` | Ligaebene (1–3) |
| `saison` | laufende Nummer der Saison im Lauf |

Vergleiche: `<`, `<=`, `>`, `>=`, `=`. In `dann` stehen Felder der Strategie; `null` gibt ein Feld wieder der KI. Regeln können nur schalten, was eine Strategie festlegen kann – Ticketpreise gehören noch nicht dazu (Backlog).

## Vereins-Rechner (`pnpm simlab verein`)

Drei Werkzeuge für die Wirtschaft eines Vereins. Alle rechnen im echten Tagesablauf mit gewürfelten Ergebnissen.

### Plan gegen Ist (`pnpm simlab verein plan`)

Die oberste Ebene der Wirtschaftskennzahlen: Wo weicht die Saison von der Planung ab?

- **Plan** = Saisonkalkulation zum Saisonstart (`seasonCalc` mit den Standardannahmen des Vereins – dieselbe Rechnung, die der Manager sieht).
- **Ist** = Abschlussbilanz der Saison (`finances.history`, alle zwölf Monate einschließlich Sommer).
- Jahresüberschuss Ist = Jahresüberschuss Plan + Summe der Abweichungen je Buchungsart. Ausgabe je Liga: Ertrag, Kosten, Ergebnis, dann die Buchungsarten nach Größe der Abweichung, je Verein und Saison in Tsd. €, mit Intervall über die Welten und Anteil am Ertrag. Dazu: Anteil der Vereine mit Verlust und wie weit der Gehaltsrahmen zum Saisonstart genutzt ist.
- Optionen: `--welten 4 --saisons 6 --ab 2` (die Startsaison einer neuen Welt ist untypisch und zählt in der Voreinstellung nicht).

### Mehrjahreslauf bei festem Tabellenplatz (`pnpm simlab verein lauf`)

Wohin laufen Fanbasis, Auslastung, Ertrag, Etat und Kontostand, wenn ein Verein Jahr für Jahr auf demselben Platz landet? Der Verein gewinnt einen festen Anteil seiner Spiele, unabhängig vom Kader (Platz 1 = 72 %, Platz 14 = 28 %, dazwischen gleichmäßig). Alles andere läuft wie im Spiel, auch Auf- und Abstieg.

- `--platz 2,7,13` · `--lage mittel` · `--strategie kontrolle` · `--welten 4 --saisons 15`
- Ausgabe je Lage und Startliga: Verlauf je Saison, Mittel in drei Abschnitten und der **Trend je Saison im letzten Drittel**. Ein Trend nahe null heißt: Gleichgewicht erreicht.
- Abweichung vom ursprünglichen Plan: Der Kader wird nicht eingefroren, sondern von der KI weitergeführt; nur die Ergebnisse sind vorgegeben. So bleiben Kosten und Etat stimmig.

### Tornado (`pnpm simlab verein tornado`)

Welche Stellschraube bewegt eine Zielkennzahl am meisten? Jede Stellschraube einer Gruppe aus `data/lab/catalog.ts` läuft einzeln am unteren und am oberen Ende ihrer Prüfspanne gegen die Basis (gepaart je Welt), sortiert nach der Spanne zwischen beiden Enden.

- `--gruppe Wirtschaft` (Gruppen: Spiel, Fitness & Verletzungen, Entwicklung, Zuschauer, Wirtschaft, Auf- und Abstieg, Markt) · `--ziel result` (Zielkennzahlen wie bei `pnpm simlab --liste`) · `--welten 2 --saisons 4`
- Der Tornado sichtet. Auffällige Stellschrauben danach mit `pnpm simlab '<variante>' --welten 8` bestätigen.
- Die Gruppe „Spiel“ wirkt nur mit `--spiele engine`.

### Beobachtung zur Kennzahl Jahresüberschuss

Die Zielkennzahl „Jahresüberschuss in % vom Umsatz“ des Welt-Laufs (`result` in `lab/run.ts`) liest das Monatsbuch nach dem letzten Spiel. Was im Sommer noch gebucht wird (Abfindungen, Bauten, Ereignisse), fehlt darin. In einer Stichprobe (eine Welt, zwei Saisons) lag die Abschlussbilanz 1 bis 2 Prozentpunkte unter dieser Kennzahl. „Plan gegen Ist“ rechnet mit der Abschlussbilanz. Ob die Zielkennzahl umgestellt wird, entscheidet die Balancing-Runde (Backlog B-7).

## Vom alten Labor zur Simulationsumgebung

| Früher | Jetzt |
|---|---|
| `npx tsx scripts/labor.ts <variante> --profil schnell\|mittel\|voll` | `pnpm simlab <variante> --welten 3 --saisons 6` (sichten) bzw. `--welten 8 --saisons 15` (bestätigen) |
| `scripts/langzeit-check.ts basis` + `langzeit-report.ts` (ziele.csv, verlauf.csv, sommer.csv) | `pnpm simlab --name <name>` – die drei Tabellen liegen unter `details/` |
| `langzeit-check.ts strategie` (Sparfuchs, All-in, Nachwuchs, Kontrolle) | `pnpm simlab strategie sparfuchs all-in nachwuchs-hoch kontrolle --basis kontrolle` (derselbe Verein je Strategie statt vier Vereine je Liga) |
| `scripts/labor-serie.ts` (zwei Vereine n-mal, Stufen eines Parameters) | `pnpm simlab spiel liga1\|spiegel1 '<variante>'` |
| Entwickler-Labor im Hauptmenü | entfällt; Dashboard im Ergebnisordner |
| `econ-check` (Auslastung, Gehaltsrahmen je Liga) | Welt-Lauf: Zielkennzahlen „Auslastung der Heimspiele“ und „Gehaltsrahmen ausgeschöpft“ je Liga |
| `wirtschaft-check`, `playoff-check` (Ergebnis, Sanierungsfälle, Wert der Play-offs) | Welt-Lauf (Ergebnis, Verlustvereine, Sanierung) und `pnpm simlab verein plan` (Plan gegen Ist nach Tabellenplatz) |
| `league-check` (Stärke und Entwicklung je Liga) | Welt-Lauf: Stärke-Drift, Stärke je Liga, Aufsteiger halten die Klasse |
| `balance-check` (Tore, Verlängerung, Favoritensiege) | `pnpm simlab spiel liga1` und `pnpm kennzahlen` |
| `geldfluss` (Vergleich zweier Code-Stände nach Vereinstyp) | nicht ersetzt; Varianten vergleicht der Welt-Lauf, Code-Stände nur über zwei Läufe mit `--name` |

## Regeln

- **Ein Worker rechnet genau eine Variante.** Die Stellschrauben werden gesetzt, bevor die Welt erzeugt wird, und nie zurückgenommen (`packages/sim/src/overrides.ts`). Der Weltgenerator hängt selbst an Stellschrauben; eine Welt aus der Basis darf deshalb nie für eine Variante weiterverwendet werden.
- **Strenge Prüfung** (`packages/data/src/lab/params.ts`): Der ganze Pfad muss existieren, der Wert muss dieselbe Form haben (Zahl, Liste gleicher Länge, Objekt mit denselben Schlüsseln). Tippfehler brechen ab, bevor ein Worker startet.
- **`core` kopiert keine Config-Werte auf Modulebene** (`const { X } = CONFIGOBJEKT;`), sonst wirkt ein Override dort nicht. Test in `tests/lab/sim.test.ts`.
- **Die unabhängige Einheit ist die Welt.** Vereine und Saisons einer Welt hängen zusammen. Verglichen wird gepaart je Startwert, mit t-Intervall über die Unterschiede (`packages/sim/src/stats.ts`). Unter 8 Welten sind die Intervalle für Entscheidungen zu breit.
- **Zielkennzahlen vorab.** Für die Kennzahlen aus `--ziel` gilt die 95-%-Schwelle, für alle übrigen 99 %, weil viele Kennzahlen gleichzeitig verglichen werden.
- **Drei Urteile:** „echt und relevant“, „echt, aber klein“, „nicht unterscheidbar“. Relevant heißt: mindestens so groß wie der kleinste Unterschied, ab dem gehandelt wird (`mde` am Zielwert, sonst ein Fünftel der Zielspanne). Die Spalte „sichtbar ab“ nennt, welchen Unterschied der Lauf überhaupt hätte zeigen können.
- Das Ergebnis hängt nicht von der Zahl der Worker ab.

## Zielwerte

Eine Quelle für alle Auswertungen: `T` in `packages/data/src/lab/analyse.ts` (in `packages/sim` als `TARGETS`; zieht mit Lieferung 6 ganz dorthin). Stand 04.12.2026:

- **Wirtschaft** (Entscheidungen Matthias 04.12.2026): Hauptkennzahl ist der Jahresüberschuss, Ziel im Mittel etwa 2 % vom Umsatz (Bereich 1–3 %). Bis zur Hälfte der Vereine einer Liga darf in einer Saison Verlust machen (`loss`), solange es nicht existenzbedrohlich ist; dafür stehen Sanierungsfälle (höchstens 3 je Sommer), Insolvenzen (höchstens 1 je Welt in 10 Saisons) und Kontostand im Minus (`neg`).
- **Spiel** (Abgleich mit der echten DEL und DEL2, Hauptrunden 2022/23–2024/25, 2.247 Spiele): Tore je Spiel Liga 1 5,6–6,0 und Liga 2 5,7–6,1; Heimsiege 54–60 %; Verlängerung 20–25 %; neu Ein-Tor-Spiele 41–47 % (`one`) und Spiele mit drei oder mehr Toren Unterschied 33–39 % (`big`). Liga 3 behält bis zum Abgleich mit der Oberliga die bisherigen Werte.

## Aufbau

| Datei | Inhalt |
|---|---|
| `packages/sim/src/overrides.ts` | Overrides einmal je Worker setzen, vorab prüfen, Prüfsumme der wirksamen Stellschrauben |
| `packages/sim/src/job.ts` | ein Lauf: eine Welt, eine Variante, n Saisons (ohne Node-APIs) |
| `packages/sim/src/worker.ts` | Node-Worker (`worker_threads`) |
| `packages/sim/src/stats.ts` | Mittel, Intervalle, gepaarter Vergleich |
| `packages/sim/src/compare.ts` | Zielzeilen je Welt, Vergleich Basis ↔ Variante, Reihenfolge der Ausgabe |
| `packages/sim/src/match/teams.ts` | Mannschaften aus erzeugten Welten, Spiegelbild, Änderungen an einer Mannschaft |
| `packages/sim/src/match/play.ts` | Szenarien Liga und Spiegel, ein Datensatz je Spiel |
| `packages/sim/src/match/kpis.ts` | Kennzahlen je Spiel mit Intervall, Vergleich gepaart je Spiel, nötige Spielzahl |
| `packages/sim/src/match/curve.ts` | Würfelkurve, Ergebnistabelle, `drawResult` |
| `packages/sim/calibration.json` | gespeicherte Würfeltabelle |
| `scripts/simlab.ts` | Befehl für Welt-Läufe: verteilen, Bericht schreiben |
| `scripts/simlab-spiel.ts` | Befehle `spiel` und `eichen` |
| `packages/sim/src/match/quick.ts` | gewürfeltes Spielergebnis mit grober Statistik (`quickResult`, `quickPlayer`) |
| `packages/sim/src/strategy.ts` | fertige Strategien, Auswahl der Vereine, Lauf und Auswertung |
| `packages/data/src/lab/policy.ts` | Strategie in der Startwelt umsetzen |
| `scripts/simlab-strategie.ts` | Befehl `strategie` |
| `packages/sim/src/plan.ts` | Plan gegen Ist: Sammeln je Verein und Saison, Auswertung je Liga |
| `scripts/simlab-verein.ts` | Befehle `verein plan`, `verein lauf`, `verein tornado` |
| `scripts/simlab-lib.ts` | gemeinsame Teile: Code-Stand, Worker-Bündel (esbuild), Verteilen |
| `packages/data/src/lab/` | Welt-Lauf mit Kennzahlen je Saison (`run.ts`), Zielwerte und Auswertung (`analyse.ts`, `compare.ts`), Katalog der Stellschrauben (`catalog.ts`), Überschreiben (`params.ts`), fertige Varianten (`presets.ts`), Strategie in der Startwelt (`policy.ts`). Liegt in `data`, weil der Lauf Generator und Sommerpause braucht. |
| `scripts/simlab-html.ts` | Dashboard: Bericht und Diagrammzeilen → `dashboard.html`, Übersicht `index.html` |

Der Kern von `packages/sim` kommt ohne Node-APIs aus, damit ein Start im Browser später möglich bleibt. Das Spiel und `apps/web` hängen nicht von `packages/sim` ab.

## Teststrategie T-10: Werkzeuge (Stufe 0)

- **Zwischenspeicher:** Basis und Varianten je Code-Stand, Saisonzahl, Spielart, Startstand und Stellschrauben (`node_modules/.cache/simlab/welt-…`). Abgebrochene Aufträge rechnen beim nächsten Aufruf nur das Fehlende; `--frisch` rechnet neu.
- **Sichern und Verzweigen:** `--sichern 4,8` legt den Spielstand jeder Welt nach diesen Saisons unter `sim-ergebnisse/<name>/stand/` ab; `--ab <name>:<n>` rechnet Basis und Varianten ab diesem Stand weiter. Geprüft: Weiterrechnen ab Stand liefert dieselben Zahlen wie der durchgehende Lauf. Der Stand wird roh geladen (nicht über `importWorldJson`, das fehlende Teile ergänzt). Weil der Saisonwechsel die Heimspiele leert, liegt neben jedem Stand `…-s<n>-zuschauer.json` mit den Zuschauern der abgelaufenen Saison je Verein (Spiele, Schnitt je Platzart, Auslastung, Abgewiesene; `LAB.attendanceOf`).
- **Entscheidungsprotokoll** (`core/labProbe.ts`, nur im Labor an): Angebote, Übernahmen, Akademie, Bauten, Kooperation, Abgabe, Rückruf, Abgaben aus Kostengründen, Eskalationsstufen – mit Wertansatz, Wahl und Grund.
- **Je Lauf zusätzlich** `t10.md` / `t10.json`: Dauerprüfungen (doppelte Spieler, Verträge bei unbekannten Vereinen, abgelaufene Verträge, NaN, ungültige Förderlizenzen, Aufstellung mit fremden Spielern, Ausländergrenze, Verein ohne Torhüter/Vertragsspieler, Kontostand ohne Buchung), Geldfluss je Liga und Buchungsart (je Verein und Saison), Nutzung je Option, Entscheidungen der KI.
- **T-14 Schicht 4** `schicht4.md`: Tabelle, Playoffs, Startwelt, Auf-/Abstieg, Auflagen und Saisonziel gegen die Bänder (Messfühler `lab/league.ts`, Ziele `lg…` in `lab/analyse.ts`); ohne Saison 1, Liga 3 je Staffel. „Verschiedene Meister“ braucht 11 Saisons, „derselbe Letzte der Startwelt“ 4 Welten.
- **Testergebnisse als Excel** (A-139) `testergebnisse-<name>.xlsx`: jeder Welt-Lauf schreibt sie für die Basis. Je überwachter Größe eine Zeile mit Beschreibung, Rechenweg, Ziel, Bewertung und Begründung, je Liga Ergebnis und Verteilung über die Vereine, rechts über die Saisons; Blatt „Extremfälle“ nennt Verein, Welt und Saison. Für einen vorhandenen Lauf: `pnpm simlab tabelle <ordner>` (10 Welten × 12 Saisons ≈ 40 s). Texte und Vereinswerte in `lab/testTable.ts` (`TESTS`); eine neue Zeile mit `mech` in `T` braucht dort einen Eintrag (Test `testtabelle`).
- **Überwachte Größen** (A-138, A-140) `monitor.md`, `monitor.html` (wie alle folgenden Berichte unter `details/`): alle Größen mit Ampel, geordnet nach Block und Mechanik (`MECHANIKEN` in `lab/analyse.ts`), dazu verletzte Regelprüfungen. Eine Zeile in `T` bekommt nur mit `mech` eine Ampel; ohne `mech` ist das Band ein Richtwert („ohne Ziel (Richtwert …)“). `world` = ein Wert für alle Ligen, `extreme` = Ziel für einen Extremwert. Gelb: höchstens ein Viertel der Zielspanne, mindestens 5 % der Obergrenze daneben. Begründung der Ziele: `docs/t14-messgroessen.md`.
- **T-14 Schicht 5, Urteile** (`lab/verdict.ts`): In `ziele.csv` stehen hinten `faelle`, `schlechteste_welt` und `mechanik`. Unter 20 Fällen heißt die Ampel „zu wenige Fälle“. Verlaufszeilen (`PER_WORLD`, dazu K4 und A18 c) sind nur grün, wenn Mittel und mindestens drei von vier Welten im Band liegen. Zeilen mit `free` haben kein Ziel.
- **T-14 Schicht 5, Geld** `k22-geld.md`, `k22-geld.html`: Budgetnutzung am 31. Juli und 1. September, Finanzplan gegen Ergebnis, Spreizung, Überschuss und Konto der vier Reichsten nach Mittelherkunft (Messfühler `lab/money.ts`, Ziele `km…` in `lab/analyse.ts`).
- **T-14 Schicht 5, Markt und Kader** `k22-markt.md`, `k22-markt.html`: zuerst die Punkte, die Matthias immer sehen will (E10, Gehälter, Laufzeiten), dann Zielzeilen je Liga und Welt, danach alles ohne Ziel (Messfühler `lab/squads.ts`, Auswertung `lab/squadValues.ts`, Ziele `ks…` in `lab/analyse.ts`, Bericht `scripts/simlab-k22-markt.ts`). Braucht das Entscheidungsprotokoll (Standard an). Geheimtipps der Berater ohne Lauf: `scripts/t14/geheimtipps.ts`.
- **T-14 Schicht 5** `k22.md`, `k22.html`, `k22-preise.csv`: Basispreis je Stärkepunkt 7–14 auf Monatsscheiben, dazu Verlauf mit Start = 100, Vergleich mit dem Spielerbudget je Liga, gezahlte Gehälter und Spielergruppen (Messfühler `lab/k22.ts`, Bericht `scripts/simlab-k22.ts`).
- **Rechenzeit** (gemessen 10.12.2026, 1 Welt × 2 Saisons, 1 Kern): Engine ≈ 28 s je Welt-Saison, gewürfelt ≈ 20 s – Würfeln spart hier nur rund 30 %.

## T-12-Kette Engine-Vollprüfung (`scripts/t12`, P-27 V6)

Werkzeug für T-14 Schicht 1–3: Einzelspiele in Spiegel- und Ligaszenarien mit Protokoll, ohne Welt-Lauf (außer Schritt 4).

- **Rechnen:** `npx tsx scripts/t12/kette.ts phase1 [--probe] [--neutral] [--kerne 8] [--aus t12-ergebnisse] [--nur <Schritt>]`. Fertige Schritte (Ergebnisdatei vorhanden) werden übersprungen; jedes Spiel hat eine Zeitgrenze. Ergebnisse unter `<aus>/phase1[-probe]/`, Mannschaften (Spieltag 0 und 39) unter `<aus>/mannschaften/`. Stand im Protokoll aus `STAND.txt` im Repo-Ordner, falls vorhanden.
- **Auswerten:** `npx tsx scripts/t12/analyse.ts <aus>/phase1 <Ausgabeordner>` → `auswertung.md` / `.json`.
- **Probelauf** (`--probe`, 1 Welt, kleine Zahlen): 16.12.2026 nach P-26/P-25 mit 2 Kernen 7 min, davon 3 min die zwei Welt-Läufe von Schritt 4.
- **Phasen 2–4** (Variantenläufe): Die Variantenlisten erzeugen `varianten-t14.ts`, `varianten-t14-taktik.ts` und `varianten-t14-kreuz.ts` aus dem aktuellen Stand; die Listen und Ergebnisse vom 14.12. liegen auf dem Zweig `engine-vollpruefung` und gelten nur für den damaligen Stand.
- Große Läufe auf Matthias' Laptop in einem eigenen Unterordner (Projekt `laptop-rechnen.md`).

## Affentest (`scripts/affentest.ts`, P-27 V9)

Werkzeug für T-14 Schicht 1: Ein Manager-Verein ruft je Spieltag (Sommer: je Tag) zufällige Eingaben aus `core/flow/commandList.ts` auf, je zur Hälfte mit gültigen und ungültigen Werten (fremde und unbekannte Kennungen, Zahlen außerhalb der Spanne, erfundene Auswahl, falsches Datum, selten falscher Typ). Nach jedem Schritt: Dauerprüfungen (`LAB.invariants`), Schema und Querverweise des Spielstands.

- **Aufruf:** `npx tsx scripts/affentest.ts [--schritte 60] [--eingaben 4] [--seed 1] [--eine-liga] [--aus affentest-ergebnisse]` → `<aus>/seed-<n>/bericht.md` / `.json`: Abstürze, kaputte Spielstände (erstes Auftreten je Befund mit den Eingaben des Schritts), Eingaben ohne Wirkung und ohne Meldung.
- Die Argumenttypen jeder Eingabe liest das Skript mit dem TypeScript-Compiler aus `commandList.ts` – neue Eingaben sind ohne Pflege dabei.
- **Probelauf** 16.12.2026: eine Liga 60 Schritte 26 s, alle Ligen 15 Schritte 31 s. Befunde siehe Backlog (P-27).

## K-18 Jugend (Stufe 2)

- **Varianten** über die Stellschrauben `YOUNG.*` (Katalog „Nachwuchs (K-18)“), z. B. `'{"YOUNG.FEE_SCALE":2}'` oder `'{"YOUNG.COOP_MAX":2}'`.
- **Kennzahlen** (Gruppe „K-18 Jugend“, je Liga): Kooperationen je Saison (Abstand, Laufzeit), Förderspieler geschickt gegen zugesagt, Rückrufe (davon im September), gebrochene Eiszeit-Zusagen, Vereine mit Strafe, Ausbildungsentschädigung je Liga des neuen Vereins, Ertrag gegen Kosten der Akademie (Gewinnschwelle 1). Noch nicht erfasst: Herkunft der Pflichtspieler beim Partner.
- **Förderspieler bei beiden Vereinen** (A-45c): Rohdaten `k18.s2[<Liga des Stammvereins>]` je Saison – `loanPlayers`, Spiele `gpHome`/`gpPartner`, Scorerpunkte `ptsHome`/`ptsPartner`, Eiszeit `toiHome`/`toiPartner` (Sekunden). Im Spiel stehen die Zeilen schon getrennt je Wettbewerb; die Anzeige (Profil, Exit-Gespräch, Saisonnote) liest nur den Stammverein (A-46).

## K-18 Jugend (Stufe 1)

- **Kennzahlen:** Jeder Welt-Lauf schreibt die Gruppe „K-18 Jugend“ in Bericht und Dashboard (Info-Zeilen, Zielwerte legt Matthias nach der Sichtung fest): Regel bindet und Stärkekosten, Pflichtplätze nach Art (Vertrag, Hochgezogene, Platzhalter, leer), Spiele mit drei Reihen, Vereine unter dem Mindeststandard und Wechsel, Stärke der Platzhalter, Eigengewächse unter den 18 Feldspielern, Eiszeit der eigenen U23, Übernahmen je Verein, Verbleib der Eigengewächse im letzten Vertragsjahr, Eskalationen, deutsche U23 ab Stärke 11, Gehalt junger Deutscher gegen beste Jahre, vereinslose junge Deutsche nach Stärke und Alter, Liga 3 (Kadergröße, Anteil Deutscher). Erfasst in `data/lab/run.ts` (`k18SeasonStart`), ausgewertet in `analyse.ts` (`k18Rows`).
- **Variante Abgangsalter:** `pnpm simlab '{"YOUNG.LEAVE_AGE":19}' --welten 3 --saisons 6 --spiele wuerfel` (Abgang 19 gegen 18).
- **Strategien:** `pnpm simlab strategie nur-gehaelter standard plus-nachwuchs kontrolle --basis kontrolle --welten 3 --saisons 10` – `nur-gehaelter` liegt unter dem Mindeststandard, `standard` genau darauf.
- **Gewürfelt:** Sturmreihen ohne Eiszeit kosten den Abschlag `YOUNG.LINE_COST` (Eichung `npx tsx scripts/eichung-drei-reihen.ts`, siehe `docs/k18-bauvermerke.md`).

## Kondition, Frische und Belastung (P-25)

Der Welt-Lauf schreibt zusätzlich `details/p25.md`: Fitness, Frische und Kondition am Morgen des Spieltags, Verletzte und ihre Wege, Rotation und Bremse nach Wert des Co-Trainers, Geld nach Posten. Die Tabelle „Niederlagenserien“ darin gilt für alle Stände (O-52). Zielwerte stehen wie immer in `data/lab/analyse.ts` (Schlüssel `load…`); Varianten des Messlaufs in `scripts/p25/`.

## Regressionsprüfung (A-89)

`pnpm regression basis <Laufordner> --schicht 4 --welten 2026-2029` friert alle Zielzeilen eines Abschlusslaufs mit dem Wert je Welt ein (`docs/t14-daten/basen/schichtN.csv`). Jeder `pnpm simlab`-Lauf mit gemeinsamen Welten wird am Ende gegen alle Basen verglichen (`regression.md`), gekürzt auf die Saisonzahl der Basis; nachträglich mit `pnpm regression vergleich <Laufordner>`. Verschoben heißt: Ampel schlechter oder Unterschied außerhalb des gepaarten 95-%-Intervalls. Wurde ein Ziel geändert, zählt nur der Wert.
