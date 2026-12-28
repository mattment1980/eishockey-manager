# K-22: Wirkungstabelle A-124 bis A-129 vor dem Bau (27.12.2026)

Am Code von `k22-ki` (200f1197) gelesen, nichts gebaut, kein Lauf. Größenordnungen von A-124 aus gestellten Fällen in einer Kopie: acht Mäzenvereine der Startwelt 2026, Minus 2 % und 5 % vom Umsatz, nur die Sommerplanung. Vergleich im Lauf: direkter Vorgänger S5-L5, gleiche Welten. Werte aus S5-L5 als Liga 1 / 2 / 3. **Freigegeben (Matthias 27.12.2026) mit E1 und E2 in der Fassung unten; gebaut auf `k22-ki`.**

## A-124: Der Verein tilgt nach dem Mäzen-Ausgleich weiter ein Drittel selbst (Spielwirkung)

| Wert oder Regel | Stelle | Folge im Spiel | Kennzahl (S5-L5) |
|---|---|---|---|
| Rate = 34 % vom Minus **vor** dem Ausgleich | `finance/moneyPlan.ts` (`carry`), Betrag aus `club/clubPlan.ts startCash`; gilt damit auch für `planClub`, `plansToGoal` | Spielerbudget im Ausgleichsjahr meist −1 bis −3,5 %; Ziel in allen 16 Fällen unverändert. Ausreißer: einmal −13 %, weil der Zuschuss fürs Ziel wegfiel (290 → 30 T€); dreimal rund 0 %, weil der Mäzen die Rate mitzahlte | Spielerbudget genutzt; Ziel im August gesenkt; Mäzenvereine: Minus ausgeglichen 29 / 26 / 21 % |
| dieselbe Rate in den Büchern | `finance/forecast.ts seasonEndDebt` (`finances.carry`) → `flow/economy.ts planLead` | vorläufiger Etat und Plan passen zusammen | Konto gegen Finanzplan (Median) |
| Tilgungspfad und erwartetes Konto | `planLead` (`path`, `planEnd`); `path` liest nur die Finanzseite | Konto soll im Plan um die Rate über 0 enden | Mäzenvereine tief im Minus 5,7 / 6,8 / 9,6 % |
| Vorschau auf die nächste Saison | `forecast.ts expectedFrameNext` → Vorverträge ab November (`club/marketAi.ts`) | Mäzenvereine auf dem Weg ins Minus binden weniger Gehalt | Vereine über 105 % des Spielerbudgets |
| Sanierungsziel und Sanierungsprüfung | `forecast.ts restructureTargetPlanned`, `data/summerFlow.ts` | **bleiben unverändert** (E2), rechnen weiter mit dem Minus nach dem Ausgleich | Sanierungsfälle je Saison 0,02 |
| `finances.carry > 0` sperrt Baukredite | `club/venueAi.ts fundingFor`; `club/surplus.ts` prüft Barzahlung vorher selbst | **Nebenfolge:** Mäzenverein nimmt bis zum nächsten Saisonwechsel keinen Baukredit auf, wie heute schon jeder andere Verein, der tilgt; vom Konto baut er, wenn der Plan Geld übrig hat (berichtigt nach dem Review, A-130) (95 Ausgleiche in S5-L5) | Bauten der Mäzenvereine, neue Zeile ohne Ziel |
| Zuschuss fürs Ziel (L31) steigt mit der Rate | `planClub` (`missing`) | **Nebenfolge:** Zahlt der Mäzen auch fürs Ziel, trägt er die Rate mit; selten (4 von 377) | Mäzenvereine mit Zuschuss |
| Meldung und Etatkürzung beim Manager | `seasonEndDebt`, Finanzseite | gilt auch für ihn; Text neu, sonst „im Minus (0 €)“ | Nicht geprüft im Labor: Test und Browser |

### Zwei Stellen, die nicht im Backlog stehen

| | Lage | Empfehlung |
|---|---|---|
| E1 Gesparte Rate | `planEnd` steigt um die Rate. Alles über der Untergrenze ist in der Saison frei (`loadAi`, `campAi`, `troubleRelease`, `requestRoom`); bei Mäzenvereinen liegt sie oft bei 0. In zwei von 16 Fällen gab der Verein dadurch 40 T€ mehr für Diagnostik und Lager aus | Frei ist nur, was über Untergrenze **und** Tilgungspfad liegt. Keine neue Zahl. Andere Vereine: keine Änderung, ihr Pfad liegt unter 0 |
| E2 Sanierungsprüfung (überholt, siehe unten) | `data/summerFlow.ts` prüft, ob der Verein die Rate schafft, rechnet aber mit dem Minus **nach** dem Ausgleich. Das Sanierungsziel rechnete dann mit der ganzen Rate | Prüfung mitziehen. Trade-off: etwas mehr Sanierungsfälle möglich (S5-L5: einer im ganzen Lauf) |

**Entschieden (Matthias 27.12.2026):** E1 gebaut. E2 anders als zuerst empfohlen: Prüfung **und** Sanierungsziel bleiben beim Minus nach dem Ausgleich. Sonst drohte einem Verein der Zwangsabstieg, obwohl er keine Schulden mehr hat. Preis: Hat ein Verein schon zu viele teure Verträge, erzwingt niemand die volle Rate. Weicht vom Backlog ab (dort stand `restructureTargetPlanned` in der Liste).

## A-125: KI bittet den Mäzen nur, soweit er bleibt (Spielwirkung)

| Wert oder Regel | Stelle | Folge im Spiel | Kennzahl (S5-L5) |
|---|---|---|---|
| Höchstbetrag aus `askCost` und `PATRON_QUIT_BELOW`, abgerundet auf 10 T€ | `lead/backers.ts aiBackerMonth` | greift erst unter Stimmung 32; unter rund 23 keine Bitte | Bitten je Mäzenverein und Saison 0,06 / 0,02 / 0,05 |
| kein Ausstieg nach einer Bitte der KI | `askBacker` unverändert (gilt auch für den Manager) | Ausstieg nur noch am Saisonwechsel | Ausstiege: neue Zeile „davon in der Saison“ (S5-L5: 2 von 7), Soll 0 |
| weniger Geld in der Not | Konto → `leadEscalation.ts` | einzelne Vereine bleiben länger in Sparstufe 2 | Monate in Sparstufe 2: 2,5 / 3,8 / 6,8 % |
| Mäzen bleibt länger | `hasPatron` → Zuschuss, Ausgleich, Ruhe | mehr Geld über die Jahre | Ausstiege gesamt 1,5 je Welt und 10 Saisons |

**Messfalle:** `ksPatron` zählt nur Mäzenvereine ohne Zahlung in der Saison. Wer jetzt nicht mehr bittet, rutscht neu hinein; der Wert kann schlechter werden, ohne dass sich im Spiel etwas verschlechtert. Dazu eine Zeile ohne Ziel über alle Mäzenvereine.

## A-126 bis A-129: nur Messung

Der Fingerabdruck des Spiels muss durch diese vier gleich bleiben.

| Kennung | Stelle (`data/lab/`) | Folge im Bericht | Erwartet aus S5-L5 |
|---|---|---|---|
| A-126 | `squads.ts` (`september`, `take`), `squadValues.ts e10Rows` | A11 zählt nur Plätze, die am 1. September frei sind, mit dem letzten Grund bis dahin; ohne Versuch: „nicht gesucht“ | unbekannt, S5-L5 hat die Gründe nicht je Platz gespeichert (bisher 72,8 %) |
| A-127 | `money.ts` (`trend`), `analyse.ts` | Platz 2–5 gegen die letzten fünf vor dem Letzten, je Staffel, geordnet nach dem jeweiligen Wert (Etat bzw. Gehälter); Liga 3 = Mittel aus Nord und Süd | Etats +3 / −10 / −3 und −4 %, Gehälter −3 / −21 / −6 und −16 % |
| A-128 | `squadValues.ts`, `analyse.ts` | `ksWeak` entfällt, neuer Schlüssel, damit niemand alte und neue Werte vergleicht | 30 / 9 / 12 %, Liga 1 rot |
| A-129 | `money.ts`, `analyse.ts` | `kmSurplus` Liga 3 ab Saison 7, Ziel −0,5 bis 2; Saison 2–6 eigene Zeile. Läufe unter sieben Saisons zeigen dort „–“ | −0,1 % ab 2032, −1,7 % davor |

**Nachgerechnet an den Rohdaten von S5-L5 (27.12.2026), alles stimmt:** Etats +3,0 / −10,1 / −3,4 %, Gehälter −2,5 / −20,8 / −10,8 % (Liga 3 = Mittel der Staffeln), abgehängt 29,5 / 9,1 / 12,5 %, Überschuss Liga 3 −0,12 % ab Saison 7 und −1,66 % davor. Vergleichswerte der neuen Zeilen: Mäzenvereine mit Bau im Sommer 20 / 16 / 11 %; Sparstufe 2 aller Mäzenvereine −1,7 / −2,9 / −3,9 Punkte gegen die übrigen. Mitgezogen: Abdeckungsliste Schicht 5 (A7, A11, K11, E1), `docs/simlab.md`, Tests.

## Nicht geprüft

- A-124 über mehrere Jahre: zeigt erst der gemeinsame Lauf.
- Einzelwirkung von A-124 und A-125: Ein gemeinsamer Lauf trennt sie nicht; Ausstiege in der Saison gehören klar zu A-125.
- Verein des Managers: spielt im Labor nicht mit, nur Tests und Browser.
- Ausstiege sind selten (7 in vier Welten): Ein Unterschied von zwei oder drei kann Zufall sein.
