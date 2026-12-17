# Engine – Wertelogik (P-29)

Stand 17.12.2026 · Paket P-29 · Bauanleitung `docs/p29-bauanleitung.md` · Grundlage: `docs/engine-k08.md`, Messung `docs/t14-daten/L2-L3/`.

Ziel: Wie stark ein Spielwert wirkt, lässt sich aus einer Tabelle ausrechnen. Jeder Spielwert hat genau **eine Rolle**:
- **Primär** – kämpft selbst im Duell (feste Paarung je Situation, z. B. Passen gegen Stockcheck).
- **Modifikator** – kämpft nicht selbst, verbessert Primärwerte in bestimmten Situationen: effektiver Wert = Primärwert + m × (Modifikator − Bezugswert).
- **Eigene Aufgabe** – kein Zweikampf, wirkt nur an seiner Stelle.

Die Rolle legt nicht die Stärke fest: Auch ein Modifikator kann „groß“ wirken (Soll `t14-daten/L2-L3/soll.md`), wenn er in vielen Situationen mit großem m vorkommt.

## Entscheidungen

### E1 Rollen der Werte (Matthias 17.12.2026, wie Entwurf)

| Rolle | Feldspielerwerte |
|---|---|
| Primär | Laufen, Beweglichkeit, Puckführung, Passen, Schusskraft, Schussgenauigkeit, Bully, Stellungsspiel, Stockcheck, Körpercheck, Schüsse blocken, Kraft |
| Modifikator | Spielintelligenz, Antizipation, Nervenstärke, Einsatz |
| Eigene Aufgabe | Ausdauer (Tank im Spiel), Disziplin (Strafen), Führung (nur außerhalb des Eises) |

Torhüterwerte: E3.

**Nervenstärke:** Modifikator ist der **Spielwert** `skater.composure` (bzw. `goalie.composure`). Die Grundeigenschaft `psyche.composure` (P-12, Charakter) kommt nicht in die Duell-Tabelle; sie wirkt weiter nur über Charakterzüge (Eiskalt, Big Game, Nervenbündel …) und die Spielmoral (`mood.ts`, Einschüchterung durch einen Psycho) sowie neben dem Eis.

### E1b Charakter und Spielwert koppeln (Matthias 17.12.2026, Variante a)

Befund: Drei Paare aus Grundeigenschaft (P-12) und Spielwert mit gleichem Sinn entstehen heute **unabhängig** voneinander (einziger Zusammenhang: beide steigen mit dem Alter). Beispiel: Star mit Qualität 170 hat Nervenstärke als Spielwert ≈ 170, als Grundeigenschaft aber zufällig 40 („Nervenbündel“).

| Charakter (`psyche`) | Spielwert (`skater`) | heute im Generator |
|---|---|---|
| Nervenstärke `composure` | Nervenstärke `composure` | Qualität + Position + Typ + Zufall, Alter |
| Selbstbeherrschung `selfControl` | Disziplin `discipline` | Zufall um 112 (Torhüter 120) |
| Führungswille `dominance` | Führung `leadership` | Zufall um 70 + Alter (Torhüter 80) |

Entscheidung: **koppeln**. Beide Werte bleiben; der Spielwert wird beim Erzeugen eines Spielers zum Teil aus der Grundeigenschaft abgeleitet und bleibt trainierbar bzw. entwickelt sich wie bisher. Kopplungsanteil benannt in `config/` (Startvorschlag beim Bau); Generator hinter Schalter `P29`; wirkt nur auf neu erzeugte Spieler (neue Welten, Nachwuchs, Markt). Nicht gekoppelt: Einsatz ↔ Ehrgeiz/Professionalität (Matthias 17.12.2026).

### E2 Duell-Tabelle Feldspieler – offen
### E3 Torhüter – offen
### E4 Form der Modifikatoren – offen
### E5 Heutige Sonderfaktoren – offen
### E6 `EDGE` – offen
### E7 Folgestellen – offen
