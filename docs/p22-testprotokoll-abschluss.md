# P-22 Abschluss-Test (Test-Chat, 13.12.2026)

Zweck: die letzten offenen Prüfungen vor dem Merge in einem Durchgang. Code `c46b8b8` (T-7), Einstellung wie gebaut; `REF_FITNESS` 95 und `G_READY_SHIFT_DOWN` 0,05 bleiben (Matthias 13.12.2026). Vorgänger: `docs/p22-testprotokoll.md`, Rückmeldungen Lauf 3 und 4.

| Teil | Frage | Aufbau | Erfolg, wenn | Dauer |
|---|---|---|---|---|
| A Zustand über die Saison | Rutschen Torhüter in ein Formloch? Gibt es Abwärtsspiralen bei Moral und Form? | Skript `p22-abschluss-zustand.ts`, 4 Welten, Spieltage 13 / 26 / 39 / 52; Torhüter-Form (Mittel, 10 %, Anteil < 40, Min), Team-Moral/-Form/-Fitness der 3 schwächsten gegen die 3 stärksten | Torhüter-Form Ø 47–56 in allen Ligen und Spieltagen, Anteil < 40 höchstens 15 %, keine Liga driftet über die Saison weg; Moral der Schwachen fällt nicht stetig, kein Team dauerhaft unter 40 | 3 Min. |
| B Messpunkte Z1–Z8 | Halten die Ankerpunkte nach T-4, T-5, T-7? | Spiegel Liga 1, 16 Zellen aus Lauf 1/1b, Basis beide normal, 6.000 Spiele | Z1 ≈ +1,25 Punkte (≈ 67 %), Z2 ≈ +2,5 (≈ 81 %), Z3 Anteile ≈ 0,52 / 0,24 / 0,24 / 0,25, Z4 schwächstes Glied, Z5 Außenseiter top ≈ ausgeglichen, Z6 Moral 85 holt Rückstände öfter auf als Moral 40, Z7 kopflastig nicht mehr als +0,15, Z8 Tank Vielspieler −5 bis −8 | 8 Min. |
| C Z9a verteilt | Stärkewirkung bei gleich verteiltem Zustand nach T-7 | Spiel-Labor Liga 1–3, `$spread`, gegen P-22 aus, 6.000 Spiele | +1 Stärkepunkt 62–67 % (nicht unter 62) | 5 Min. |
| D Würfel-Welt | Ergibt die neue Würfeltabelle dieselbe Welt wie die Engine? | Welt-Lauf 8 × 10 `--spiele wuerfel`, nur Basis; Vergleich mit `p22-t7-welt` (Engine) | Tabellenspreizung, Meistervielfalt, Aufsteiger, Finanzen, Stärke-Drift im Rahmen der Engine-Welt (Unterschied kleiner als Streuung zwischen Welten); Siegchance +1 Punkt ± 2 | 10 Min. |
| E Auswertung vorhandener Welt-Läufe | Playoff-Überraschungen, Spiralen über Saisons, Spreizung | `p22-l4-welt` (8 × 15) und `p22-t7-welt` (8 × 10), P-22 an gegen aus | Meister nach Hauptrunden-Platz und Abstürze von Vereinen (2 Saisons in Folge ≥ 4 Plätze schlechter) mit P-22 nicht häufiger als ohne | – |
| F Trainerqualität | Stellt die KI mit gutem Trainerteam anders auf? | Code-Prüfung (`coachGrid`, Aufstellung der KI) | Wirkweg ist da und gewollt oder als offener Punkt benannt | – |

Nicht Teil des Tests: `pnpm check:full --save` (Bau, vor dem Merge), Spieltest an der Oberfläche (Matthias), Verlängerungen (O-42), Geld Liga 1 (P-23), Fitnessniveau (P-12).

Ergebnis: Abschnitt 12 in `docs/p22-rueckmeldung-lauf4.md`, danach Präsentation ergänzen.
