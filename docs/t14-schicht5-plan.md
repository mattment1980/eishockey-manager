# T-14 Schicht 5 – Plan für den Rest (Vorschlag, 27.12.2026)

Stand: K-22 online. Grundlage: Lauf S5-L6 (4 Welten × 15 Saisons), Backlog, `t14-laufplan.md` ab H-K22. Werte als Liga 1 / 2 / 3, alle 15 Saisons. Für diesen Plan wurde nichts gerechnet und kein Code geprüft; Ursachen stehen nur da, wo sie schon belegt sind.

## Gilt seit 27.12.2026, 22:56 (Matthias): eine Liste, ein Lauf

Ersetzt Schritt 2 bis 4b und das Laufbudget unten. Gebaut wird nur, was man beim Spielen merkt.

| | Kennungen | Stand |
|---|---|---|
| Bauen | A-136, A-137, O-93, O-91, A-122, O-108 bis O-111, A-131, A-133, A-134, B-58, O-130 | gebaut auf `t14-s5`, nicht online |
| Schicht 6 | O-122, O-131 (Geld in Liga 3) | verschoben |
| Schicht 7 | O-132, O-99 (Bestand der Spieler) | verschoben |
| Akzeptiert | O-102, O-103, O-105, O-113, O-47, A-92, A-132 | geschlossen |

**Ein Lauf S5-L7**, 4 Welten × 12 Saisons, Laptop, rund 1 h, vorher fragen. Er prüft die Wirkung der Liste, ist Abnahme und Grundlage für die Krisen (O-117). Ein zweiter Lauf nur, wenn etwas Spürbares kippt. Danach Schritt 5 (ohne L12).

**Ziel:** Schicht 5 mit höchstens zwei Welt-Läufen auf dem Laptop abschließen.

## Schritt 1 – Abhaken, was gemessen und im Ziel ist (keine Rechnung)

| Kennung | Thema | Gemessen | Ziel |
|---|---|---|---|
| O-58, O-92 | Vereine nutzen ihr Geld für den Kader | Spielerbudget am 1. September 95 / 96 / 95 %, vier Reichste 94 / 96 / 96 % | 90–100, Reiche ab 85 |
| O-27 | Mehr Budget bringt Erfolg | +15 % Budget = 5,5 / 5,5 / 3,9 Punkte | mindestens 3 |
| O-80 | Torhüter zu günstig | 1,57-fache Wirkung je € | höchstens 2 |
| O-118 | Nachwuchs: Ausbau und Kürzung in zwei Jahren | 0,1 / 0,2 / 0,2 Vereine | höchstens 1 |
| O-119 | keine Dynastie | 0,6 in Liga 1 | höchstens 1 zugleich |
| O-120, O-121 | Sanierung, Tore je Spiel | Schließen mit der Freigabe von K-22 schon entschieden | – |

**Erledigt 27.12.2026:** einzeln gegen Messung und Entscheidung geprüft und geschlossen: O-27, O-58, O-80, O-90, O-92, O-98, O-114, O-118, O-119, O-120, O-121 (Begründung je Zeile im Backlog). Offen geblieben und verschärft: O-93, O-117.

## Schritt 2 – Drei Themen, einzeln mit Matthias

Je Thema: Ursache am Code und an den Rohdaten von S5-L6, dann Optionen, dann Entscheidung. Gebaut wird erst, wenn alle drei und die Liste aus Schritt 3 entschieden sind.

| Nr. | Thema | Lage | Erster Schritt |
|---|---|---|---|
| 1 | **Tore und Punkte Liga 1** (O-128, O-83) | 50+ Punkte 15,6 (Ziel 3–10), 20+ Tore 24 (12–19), Top 10 63 Punkte (47–57) | Torhüter: Kaufen Vereine wegen des Preises × 1,6 schwächere, oder plant der Platzplan zu wenig? Danach Eiszeit der Reihen und Kaderverteilung |
| 2 | **Bestand der Welt** (O-132, O-99, O-130) | letzte Saison ÷ Saison 3 (Ziel 0,9–1,1): Stärke 9–10 1,13 · 11–12 0,85 · ab 13 1,22; ein 5-Sterne-Talent verschwunden | Zu- und Abgänge je Stärke aus den Rohdaten; Abgangswege am Code |
| 3 | **Geld in Liga 3, Vorstand ohne Mäzen** (O-122, O-131, A-122, A-132) | 58 % der Vereine mit Verlust (Ziel ≤ 50), Absteiger im ersten Jahr zu 25 % in Sparstufe 2 (≤ 20) | Neulinge und Absteiger getrennt rechnen; entscheiden, was in Schicht 6 gehört |

Reihenfolge: Thema 1 und 2 hängen zusammen (mehr Stars, mehr Punkte). Thema 1 zuerst, weil es die meisten roten Werte trägt.

### Bauliste (entschieden, gebaut wird erst nach allen Themen aus Schritt 2; Matthias 27.12.2026)

| Kennung | Was | Thema |
|---|---|---|
| A-136 | Zahl für den Ersatztorhüter nach `config/`, Verhalten bleibt: gebaut (`t14-s5`) | 1, abgeschlossen |
| A-137 | KI-Stil 2-1-2 mit normalem Forecheck: gebaut (`t14-s5`) | 1, abgeschlossen |

## Schritt 3 – Kleine Funde gebündelt (eine Liste, eine Entscheidung)

- **Cheftrainer und Staff-Markt** (Matthias 27.12.2026, vorher Thema 4): O-93 freie Cheftrainer werden mehr (23 → 92 in 14 Saisons, S5-L6; Ursache C3), O-91 Manager kann in Liga 2/3 Spitzentrainer holen (Ursache C4). Optionen kurz vorlegen; vor dem Einstelllauf bauen, damit S5-L7 es mitmisst
- **Geldplan:** O-102, O-103, O-105, O-108, O-109, O-110, O-111, O-113
- **Reste aus dem Review:** A-131, A-133, A-134, B-58
- **Ansehen, dann entscheiden:** O-33 (drei Reihen gegen Platzhalter), O-47 (vereinslose U23, Stärke 9–11: 2,4 je Welt, Richtwert 2), A-92 (Preis bei Stärke 10)
- **Funde aus der Testsaison von Matthias**

## Schritt 4 – Bauen und Einstelllauf S5-L7

1. Abdeckungsliste ergänzen, Wirkungstabelle (Wert → Stelle → Folge → Kennzahl), Freigabe durch Matthias
2. Bauen auf einem neuen Zweig, Bereichstests
3. **Einstelllauf S5-L7**, 4 Welten × 15 Saisons wie S5-L6. Ziel: Wirken die Änderungen aus Schritt 2 und 3, ohne anderes zu verschieben? Vergleich mit S5-L6. Vorher fragen

Ändert Thema 1 nur Torhüter oder Eiszeit, geht eine Vorprobe im Spiel-Labor (Minuten) dem Welt-Lauf voraus.

## Schritt 4b – Krisen, zum Schluss (Matthias 27.12.2026)

O-117: Gekippte Vereine ohne neue Krise in der Folgesaison 54 / 59 / 46 % (S5-L6, Ziel ab 70; Freigabe Schicht 3 77 / 77 / 64). Kommt nach den drei Themen und den kleinen Funden, weil Geld, Kader und Trainer darauf wirken.

1. In S5-L7 mit ansehen: Hat es sich durch die anderen Änderungen gebessert? Dazu Euphorie und Moral aus `schicht3.md`
2. Wenn weiter rot: Ursache klären, Optionen vorlegen, Matthias entscheidet
3. Eine Änderung misst der Abnahmelauf L12 mit; ist sie groß, vorher Rücksprache über einen eigenen Lauf

## Schritt 5 – Abnahme

1. **Regression (H5-R):** Matthias entscheidet je verschobener Zeile: neue Basis oder zurück. Dabei Wiedervorlage der vorläufig akzeptierten Werte (`k22-werte-entscheidungen.md`)
2. **Gegenprüfung** der Abdeckungsliste durch einen zweiten Chat: „Was fehlt?“
3. **Abnahmelauf L12**, 8 Welten × 11 Saisons (Richtwert im Laufplan). Ziel: alle Zeilen der Liste, enger als mit vier Welten. Vorher fragen
4. **Freigabe H5** mit „Nicht geprüft“, Basis Schicht 5 einfrieren, `check:full`, Würfeltabelle eichen, Deploy auf „Deploy“

**Berichtigt 27.12.2026:** Die Basis der Schicht 4 enthält die Zeilen aus `schicht3.md` nicht (Krisen, Euphorie, Moral). Vor der Abnahme kommt deshalb eine Basis für Schicht 3 dazu (A-89), möglichst aus den Rohdaten von S4-L2 auf dem Laptop, sonst mit einem eigenen Lauf nach Rücksprache.

## Schritt 6 – Danach

- Schalter abbauen, reiner Umbau: `K22` (A-93), `LEAGUE_T14` (A-85), Markt aufräumen (A-86)
- **Direkt nach Schicht 5 (Matthias 27.12.2026):** Ziele ausdünnen auf zwei bis drei Größen je Mechanik (A-138) und Testsuite beschleunigen (A-96)
- A-46 (Förderspieler zählen bei beiden Vereinen), A-88 („im Ausland“ statt „vereinslos“), I-73 (Entwicklung im Ausland, Entscheidung)

## Nicht in Schicht 5

Auslastung Liga 2 und 3 (rot), Hallen und Aufsteiger in Liga 1 (O-126, O-123) → Schicht 6. Nachwuchs und Drift (O-106) → Schicht 7. Strafen, Schüsse, Vorlagen je Tor → Engine, gesperrt.

## Laufbudget

| Lauf | Umfang | Dauer (Schätzung) |
|---|---|---|
| Vorproben Spiel-Labor | je einige Tausend Spiele | Minuten |
| S5-L7 Einstelllauf | 4 × 15 | gut 1 h |
| L12 Abnahmelauf | 8 × 11 | rund 1 h |

Ein dritter Welt-Lauf nur nach Rücksprache.
