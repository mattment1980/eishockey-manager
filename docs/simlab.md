# Simulationsumgebung (`pnpm simlab`)

Werkzeug für das Balancing: Welten über viele Saisons parallel rechnen, eine Variante von Stellschrauben gegen die Basis vergleichen. Konzept und Begründung im Claude-Projekt: `simulationsumgebung-v2.md`, `simulationsumgebung-v2-nachtrag.md`, Prüfbericht `simulationsumgebung-review.md`.

**Stand: Lieferung 1 von 6** (04.12.2026). Fertig sind Läufer, Stellschrauben-Mechanik, Zielwerte und Statistik. Lieferung 2 (Tempo des Tagesablaufs) ist zum Teil fertig: ohne Engine rund 12 s statt 21 s je Saison, Ziel 10 s; offen ist der KI-Markt (rund 6 s). Es folgen: Rest von 2, 3 Spiel-Labor und Würfeltabelle, 4 gewürfelte Ergebnisse und Strategien, 5 Vereins-Rechner (Plan gegen Ist), 6 HTML-Dashboard und Entfernen des alten Labors. Bis Lieferung 6 bleibt das alte Labor (`scripts/labor.ts`, Entwickler-Labor im Browser) nutzbar.

## Aufruf

```
pnpm simlab                                   Basis gegen die Zielwerte
pnpm simlab aufsteiger-hart miete-hoch        fertige Varianten gegen die Basis
pnpm simlab '{"C.K":0.05,"C.K_SHOT":0.05}'    eigene Variante als JSON (oder Pfad zu einer JSON-Datei)
pnpm simlab --liste                           fertige Varianten und Schlüssel der Zielwerte
```

| Option | Standard | Bedeutung |
|---|---|---|
| `--welten` | 8 | Zahl der Welten (Startwerte ab `--start`, Standard 2026) |
| `--saisons` | 15 | Saisons je Welt, jeweils mit Sommerpause |
| `--kerne` | höchstens 8 | Worker gleichzeitig |
| `--ziel` | `result` | Zielkennzahlen des Laufs, mit Komma getrennt (Schlüssel aus `--liste`) |
| `--modus` | `basis` | `strategie` = je Liga vier Vereine mit fester Strategie |
| `--name` | Datum und Uhrzeit | Ordner unter `sim-ergebnisse/` |
| `--frisch` | aus | Zwischenspeicher der Basis nicht nutzen |

Ausgabe: Konsole (Zielkennzahlen, alles außerhalb des Ziels, bei Varianten nur relevante Unterschiede und Ampelwechsel), dazu `sim-ergebnisse/<name>/bericht.md` (alle Zeilen) und `ergebnis.json` (Rohdaten mit Commit, Code-Stand und Config-Prüfsumme). Der Ordner wird nicht eingecheckt.

Rechenzeit: eine Welt braucht je Saison etwa 30 s (mit Engine; vor dem Tempo-Umbau der Lieferung 2 etwa 40 s). 8 Welten × 15 Saisons laufen auf 8 Kernen in rund 8–10 Minuten. Die Basis wird je Code-Stand in `node_modules/.cache/simlab/` gespeichert und nur neu gerechnet, wenn sich Quelltext ändert.

## Regeln

- **Ein Worker rechnet genau eine Variante.** Die Stellschrauben werden gesetzt, bevor die Welt erzeugt wird, und nie zurückgenommen (`packages/sim/src/overrides.ts`). Der Weltgenerator hängt selbst an Stellschrauben; eine Welt aus der Basis darf deshalb nie für eine Variante weiterverwendet werden.
- **Strenge Prüfung** (`packages/data/src/lab/params.ts`): Der ganze Pfad muss existieren, der Wert muss dieselbe Form haben (Zahl, Liste gleicher Länge, Objekt mit denselben Schlüsseln). Tippfehler brechen ab, bevor ein Worker startet.
- **`core` kopiert keine Config-Werte auf Modulebene** (`const { X } = CONFIGOBJEKT;`), sonst wirkt ein Override dort nicht. Test in `tests/sim.test.ts`.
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
| `scripts/simlab.ts` | Befehl: Worker bündeln (esbuild), verteilen, Bericht schreiben |
| `packages/data/src/lab/run.ts` | Kennzahlen je Saison sammeln (noch aus dem alten Labor) |

Der Kern von `packages/sim` kommt ohne Node-APIs aus, damit ein Start im Browser später möglich bleibt. Das Spiel und `apps/web` hängen nicht von `packages/sim` ab.
