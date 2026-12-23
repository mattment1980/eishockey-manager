# Startprompt Chat „Überarbeitung KI: Kader- und Budgetmanagement“ – Stand 23.12.2026

Du überarbeitest im Projekt Pro Hockey Manager, wie die KI-Vereine ihr **Budget planen und ihren Kader managen**.
Matthias ist mit dem heutigen Verhalten nicht zufrieden. Ein anderer Chat macht gerade eine detaillierte Analyse; die
bekommst du von Matthias. **Erst lesen und verstehen, dann mit Matthias das Zielbild klären – kein Code ohne sein Ja.**

## 1 Einstieg und Regeln

- `main` von `mattment1980/eishockey-manager` holen. `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md` lesen.
- Projektanweisungen, besonders A (Zusammenarbeit, Schema Situation → Complication → Optionen → Empfehlung),
  A7 (keine Hilfsgrößen) und D (Prüfen und Kalibrieren).
- Im Arbeitsstand eintragen (Art „Konzept“, nur Doku).

## 2 Pflichtlektüre

**Konzept und Entscheidungen**
- `docs/ki-vereinsfuehrung.md` – Umsetzung K-14 (Charakter, Stresstest, Eskalation, Saisonziel, **Kaderplanung**,
  Vertrauen, Wissen, Investitionen). Die Dateipfade dort sind teils alt (P-10 hat verschoben); gültige Karte: `docs/aufbau.md`.
- Projekt-Dokumente (claude.ai-Projekt): `claude/k14-konzept.md`, `claude/ki-vereinsfuehrung-grundlage.md`.
- `docs/wirtschaft.md` – Saisonplanung, Saisonkalkulation, Schulden, Reserve, **Ausgabenmanagement der KI**,
  **KI-Vorsicht am Markt**, Gehälter, Knappheitsmarkt.
- `docs/entscheidungen.md` – alles zu K-14, P-06, P-08, Wirtschaft, Markt.
- `docs/parameter.md` – Abschnitte Wirtschaft, Markt, Führung (Lead), Agenten, U23.

**Stand der Tests (T-14)**
- `docs/t14-testkonzept.md`: Schicht 5 (Kader und Markt) und Schicht 6 (Wirtschaft), dazu Ergebnis Schicht 3 (O-92).
- `docs/t14-daten/abdeckung-schicht5.md` (entsteht gerade im Runde-Chat), `etats-del.md` (Etats DEL/DEL2, finanzielle
  Spreizung, O-98), `statistik-del.md` (Scorer-Verteilung).

**Offene Backlog-Punkte** (`docs/backlog.csv`): O-27 (Rahmen kauft keine Stärke), O-32, O-42, O-43, O-46, O-47,
O-48, O-56, O-58 (freies Geld bleibt liegen), O-63, O-80 (Torhüter-Preis), O-83 (Scorer-Spitze L1), O-86, O-87,
O-89, O-90 (Abgänge in der Saison), O-91, O-92 (Rahmen-Ausschöpfung 78–85 %), O-98 (Spreizung), A-32
(verlängern statt Vereinslose), A-75, A-84, K-11, K-16, I-39. Jeweils Titel und nächsten Schritt lesen.

**Code (nur lesen)**
- Budget und Rahmen: `base/policy.ts` (`policyOf`), `flow/economy.ts` (Saisonplanung, Gehaltsrahmen `frameFor`),
  `finance/budget.ts`, `costs.ts`, `forecast.ts`, `club/businessSurplus.ts`; Startwelt `data/generator.ts`,
  `BUDGET_BY_PROFILE` in `data/del2.ts`, Ligafaktoren in `data/leagueSystem.ts`.
- Führung: `lead/squad.ts`, `value.ts`, `goal.ts`, `stress.ts`, `trust.ts`, `backers.ts`, `prestige.ts`, `teamFund.ts`.
- KI-Handeln: `club/marketAi.ts`, `marketRelease.ts`, `squadMinimum.ts`, `troubleRelease.ts`, `director.ts`,
  `leadEscalation.ts`, `leadInvest.ts`, `restructuring.ts`, `rescue.ts`, `coachChange.ts`.
- Markt: `market/offers.ts`, `offerTalk.ts`, `pricing.ts`, `segments.ts`, `valuation.ts`, `window.ts`, `youngPlan.ts`, `bond.ts`.
- Sommer: `season/offseason.ts`, `exitTalks.ts`, `data/summerFlow.ts`.
- Stellschrauben: `config/economy.ts`, `market.ts`, `lead.ts`, `agents.ts`, `young.ts`, `business.ts`.
- Messung: `data/lab/analyse.ts` (Zielwerte), Strategien im Labor über `policyOf`.

## 3 Auftrag – eins nach dem anderen

1. **Bestandsaufnahme** als `docs/ki-ueberarbeitung-bestand.md` (nur Doku): eine KI-Saison als Kette in einfachen
   Worten – Einnahmen planen → Etat → Gehaltsrahmen → Kaderbedarf → Markt (Kauf, Verlängerung, Abgabe) → laufende
   Saison → Sommer. Je Glied: Regel, Stellschrauben, Datei, bekannte Probleme (Backlog-Kennung). Am Ende: wo die
   Kette heute bricht. Vorlegen.
2. **Analyse von Matthias einarbeiten** (kommt aus dem Analyse-Chat). Abgleich mit der Bestandsaufnahme:
   Was bestätigt sich, was fehlt, was widerspricht sich.
3. **Zielbild mit Matthias** – Entscheidung für Entscheidung nach Schema, mit DEL-Bezug, wo es ihn gibt. Keine
   Hilfsgrößen, keine Parameter nur für eine Liga.
4. Erst danach Zuschnitt (Paket, Größe, Reihenfolge zu T-14) und Bau.

## 4 Abstimmung mit T-14

Der Runde-Chat arbeitet gerade an **Schicht 5 (Kader und Markt)** und kommt danach zu Schicht 6 (Wirtschaft) –
genau dieses Gebiet. Deshalb: **keinen Code anfassen** und die Reihenfolge früh mit Matthias klären (z. B. Schicht 5
anhalten, bis das Zielbild steht, oder die Überarbeitung als Teil von Schicht 5 führen).
