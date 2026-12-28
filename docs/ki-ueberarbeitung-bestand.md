# KI-Überarbeitung – Bestandsaufnahme: eine KI-Saison als Kette (23.12.2026)

Schritt 1 aus `ki-ueberarbeitung-startprompt.md`. Nur gelesen und an vorhandenen Daten gerechnet, **kein Lauf, kein Code geändert**.
Stand Code: `main` 6bb0a82. Zahlen aus S4-L2 (`t14-daten/schicht5-geldfluss.md`, `S5-geld/*.csv`), Liga 1 / 2 / 3.

## 1 Kalender: Wer entscheidet wann über Geld?

| Wann | Entscheidung | Datei |
|---|---|---|
| 15.10. bis 03.12., je Verein gezogen | Vorplanung beginnt. Danach **jede Woche** neuer vorläufiger Rahmen, Verlängerungen und Vorverträge | `lead/squad.ts planDates`, `club/marketAi.ts aiRound`, `finance/forecast.ts expectedFrameNext` |
| ab 01.11. | Spieler fremder Vereine mit auslaufendem Vertrag dürfen angesprochen werden | `market/window.ts` |
| Saisonbilanz (Mai) | Hallenbau, danach Vereinsgelände – bezahlt vom Konto, **ohne Blick auf den Gehaltsrahmen** | `club/venueAi.ts`, `groundsAi.ts` |
| bis 31.07. | Vorplanung läuft weiter, noch nach der alten Liga und dem alten Saisonziel | `aiRound`, `expectedIncome` |
| 01.08. | Saisonwechsel: Auffüllen auf 13/8/2 → endgültiger Rahmen und Geschäftsstelle → Auffüllen auf 14/9/2 → Aufrüsten und Tausch gegen Vereinslose, alles an einem Tag | `data/transition.ts`, `flow/economy.ts beginSeasonFinances` |
| 31.08. | endgültiges Saisonziel aus dem Kader, der steht | `lead/goal.ts finalGoals` |
| in der Saison | nur Lücken, Ersatz und „sportliche Chance“, Vertrag bis Saisonende | `aiRound` |

**Folge:** Über Halle (Mai), Verträge (Oktober bis Juli) und Geschäftsstelle (August) wird getrennt entschieden. Niemand legt alle Ausgaben einmal nebeneinander.

## 2 Die Kette, Glied für Glied

| Glied | Regel heute | Stellschrauben | Bekannte Probleme |
|---|---|---|---|
| **1 Einnahmen** | Sponsoren aus Verträgen + Boni nach Ziel + halber Marktwert freier Flächen, Medien, Hauptrunde (lernt aus der Vorsaison), Fanshop, Mäzen. Playoffs × Chance, das Ziel zu erreichen. Der Geschäftsführer schätzt mit Streuung (6 %, mit gutem Personal bis 70 % kleiner) | `CALC.PLAYOFF_REACH`, `FREE_SLOT_EXPECT`, `KNOWLEDGE.income` | A-84: Playoffs zu vorsichtig |
| **2 Etat** | Einnahmen **ohne Playoffs** (ab Ziel Viertelfinale zwei Heimspiele) und ohne Erfolgsboni − Tilgung − 34 % der Lücke zur Untergrenze + ⅓ des Kontos über der Obergrenze | `LEAD.*`, `CHARACTER` | Final-, Titel- und Mannschaftsprämien fehlen |
| **3 Rahmen** | (Etat − übrige Kosten) ÷ 1,25. Enthält Spieler **und** Staff | `COSTS.SOCIAL` | O-92, O-86, O-98 |
| **4 Kaderbedarf** | 14/9/2 Plätze. **Keine Rechnung, welche Stärke das Ziel braucht und was sie kostet.** Das Saisonziel folgt aus dem Kader, nicht umgekehrt | `TARGET`, `GOAL_RANKS`, `DEPTH_EXTRA` | O-58 |
| **5 Markt** | Rangfolge Stärke minus Preis. Aufrüsten nur bei +1,0 und freiem Platz (27). Vorplanung bindet 85–95 % des **kleineren** aus altem und erwartetem Rahmen. Laufende Verträge werden nie ersetzt | `AI_MONEY.*`, `SQUAD.*`, `SALARY_MARKET` | O-27, O-58, O-80, B-39, O-99, A-32 |
| **6 Saison** | Monatlich Eskalation (Stufe 0–4) aus der Hochrechnung; Anträge | `LEAD.HYSTERESIS`, `REQUEST_*` | O-48, O-87, O-90 |
| **7 Investieren** | Geschäftsstelle und Halle nach Amortisation gegen Geduld; Sport nur mit Kontogeld; je Bereich eine Stufe im Jahr. Winter-Überschuss (`SURPLUS_SPEND`) ist aus | `AI_VENUE`, `CHARACTER` | O-63 |

## 3 Wo die Kette bricht

1. **Kein Bedarf, nur ein Deckel.** Die KI weiß, was sie höchstens ausgeben darf, aber nicht, was sie für ihr Ziel braucht. Bleibt Geld übrig, entscheidet niemand, wohin es soll.
2. **Der Rahmen kommt zu spät.** Wachstum wird erst am 01.08. frei: 1,4 / 0,4 / 0,15 Mio. € je Verein. Dann sind fast nur noch Vereinslose da.
3. **Nach dem 01.08. passiert nichts mehr.** `aiRound` rüstet in der laufenden Saison nur über den Antrag „sportliche Chance“ auf, und der braucht einen Tabellenplatz.
   Der August ist für die KI also verloren, abgesehen von Lücken.
4. **Auf- und Absteiger planen bis zum 01.08. mit der alten Liga** (`expectedIncome` liest die Liga des Vereins, sie wechselt erst im Saisonwechsel).
5. **Der Rahmen ist nicht ehrlich.** Prämien fehlen, Kontogeld steckt unsichtbar darin. Volle Nutzung ergibt darum Verlust (Abschnitt 4).
6. **Erfolgsgeld wird nie eingeplant, sondern gehortet.** Playoffs über zwei Heimspiele hinaus landen auf dem Konto, ein Drittel davon im nächsten Rahmen, der wieder nicht ausgeschöpft wird.
7. **Der Markt nimmt das Geld nicht auf.** Kader voll, Hürde 1,0, keine laufenden Verträge ersetzen, dazu Preisfehler (B-39, O-99). Das ist ein eigener Bruch, den keine Budgetplanung behebt.

## 4 Rechnung: Was wäre ein ehrlicher Rahmen?

Mittel je Verein ab 2027/28 in T€, Überschlag: Volle Nutzung kostet die freie Summe × 1,25, alles andere bleibt gleich.

| Ergebnis bei 100 % Nutzung | Liga 1 | Liga 2 | Liga 3 |
|---|---|---|---|
| Rahmen wie heute | −1.805 | −223 | −105 |
| ohne Kontogeld | −492 | −29 | −23 |
| ohne Kontogeld, Prämien abgezogen (443 / 98 / 17) | **−49** | **+69** | **−6** |

**Ergebnis:** Zieht man die Prämien ab und weist die Entnahme vom Konto getrennt aus, ist der volle Rahmen fast genau eine schwarze Null. E5.1 („Ausschöpfen darf nicht zu Verlust führen“) wäre damit
bis auf die bewusste Entnahme erfüllt.

## 5 Nicht geprüft

- Wie viele gute Spieler von Mai bis Juli noch zu haben sind (entscheidend für Phase II).
- Verhalten mit Manager-Verein; Wirkung der einzelnen Brüche getrennt (braucht Läufe).
