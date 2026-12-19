# T-14 Schicht 3 – Abdeckungsliste (Entwurf)

Stand 19.12.2026, 21:45, Runde-Chat. Entscheidungen Matthias: E3.1 Zielart „Designziel“ (beschlossene Ziele aus R21/R23, P-25, P-22) zählt wie ein Band; E3.2 **keine DEL-Recherche** für Schicht 3; E3.3 Serien, Krisen und Trainerentlassungen ohne Ziel; E3.4 Tank ohne Ziel (Plausibilität); E3.5 Gegenprüfung durch einen zweiten Chat; E3.6 Verteilung von Form und Moral, Chemie-Verlauf, Charakter und Gegenmittel der KI ohne Ziel (Plausibilität) – ihre Wirkung prüfen A1–A3, A9 (Top-Zustand) und A12/A13. Projektanweisung D: Jede Zeile ist ein Mechanismus mit Stellschrauben (Gruppe in `config/`)
oder eine Zahl, die der Spieler sieht. Jede Zeile bekommt eine Kennzahl mit **DEL-/DEL2-Band**, ein **Designziel von Matthias**
(beschlossen, z. B. R21/R23, P-25) oder Matthias' Entscheidung **„ohne Ziel“**. Gegenprüfung: `abdeckung-schicht3-pruefung.md` (Auftrag `docs/t14-abdeckung-pruefauftrag-schicht3.md`). Offen nur A24 (O-61, Entscheidung am Haltepunkt). **Noch nichts gerechnet.**

Spalte „Art“: **DEL** = Band aus echter Statistik (Recherche vor dem ersten Lauf, Abschnitt D) · **Design** = beschlossenes Ziel ·
**?** = Matthias entscheidet (Band, Designziel oder ohne Ziel). „Heute“ = Q2 (19.12. vormittags, vor E2.35–E2.45) bzw. „–“ (nicht gemessen).
Messung: **W** Welt-Lauf (`simlab`), **L** Spiel-Labor neutral, **Z** Labor mit gesetztem Zustand (`--zustand`, Werkzeug fehlt), **V** Variante im Welt-Lauf.

## A Mechanismen (Stellschrauben-Gruppen)

### A-I Wirkung des Zustands im Spiel (`playerState.ts`)

| # | Mechanismus | Stellschrauben | Kennzahl | Band / Ziel | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A1 | Bereitschaft aus Fitness und Moral (schwächstes Glied), Form oben drauf | `STATE.REF_*`, `READY_*`, `FORM_UP/DOWN` | Wirkung top gegen normal je Größe in Stärkepunkten (K3.1) | Moral 0,36 · Form 0,24 · Fitness 0,16 (±30 %), Summe 1,1–1,4; Moral größte | Design (P-22) | – | Z |
| A2 | Alles top gegen schwach | wie A1 | Stärkepunkte (K3.2) | 2,0–3,0 | Design (P-22) | – | Z |
| A3 | Torhüter-Tagesform | `STATE.G_*`, `G_DAYFORM_SD`; Umrechnung `K08.K_G` in `goalieStatePoints` (B-34) | Wirkung top gegen normal; Fangquote je Torhüter über die Saison | 0,25 (Design); Streuung Fangquote ohne Ziel (E3.2) | Design | – | Z, W |
| A4 | Chemie im Zusammenspiel | `CHEM`, `CHEM_START`, `CHEM_TRAITS`, `TRAIN.CHEM`, `CHEM_CAP` | Wirkung top gegen normal; Verlauf über die Saison | 0,24 (P-22); Verlauf ohne Ziel (E3.6) | Design | – | Z, W |
| A5 | Tank im Spiel (Ermüdung je Schicht, Bank, Pause) | `TANK.*`, `COND.DRAIN_*`, `OVERLOAD_*` | Leistung 3. Drittel gegen 1. Drittel; 4. Reihe gegen 1. Reihe (A-54) | ohne Ziel – Plausibilität: spätes Drittel und Vielspieler sichtbar müder, kein Einbruch (E3.4) | ohne Ziel | – | L |
| A6 | Spielmoral (Momentum, Rückenwind) | `MOOD.*` | Wirkung im Spiel | ohne Ziel (in Schicht 2 A20 geprüft) | – | – | – |
| A7 | Gesamtabstand nominell (Labor neutral) gegen real (Welt) | alles aus A-I und A-II | p1 Welt minus p1 Labor (K3.6) | 2–4 Punkte | Design (E2.2) | Welt 64,4 / Labor 65,0 (S2final) → ≈ 0 | W + L |

### A-II Dynamik des Zustands über die Saison

| # | Mechanismus | Stellschrauben | Kennzahl | Band / Ziel | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A8 | Form aus Leistung (Punkte, xG, ±, Siege) | `FORM_EXP.*`, `COND.FORM_REVERT*` | Verteilung der Form (Anteil > 70 / < 30); Serien der Teams (A20) | ohne Ziel (E3.6) | ohne Ziel | – | W |
| A9 | Moral aus Eiszeit, Rolle, Ergebnissen | `MORALE.*`, `MORALE_MIDDLE.*` | Verteilung der Moral; Anteil Team-Spieltage mit Top-Zustand (K3.3) | ≤ 10 % Top | Design | – | W |
| A10 | Kabine: Beziehungen, Lager, Außenseiter | `REL.*`, `REL_MATRIX`, `CABIN.*` | Freundschaften, Feindschaften, beste Freunde je Verein; Lager je Vereins-Saison (K3.5) | R21: einige Freundschaften, 1–2 Feindschaften, 0–2 beste Freunde; Lager ≈ 4 von 28 | Design (R21, O-54) | P-12-Rauchtest | W |
| A11 | Kabinenstimmung | `CABIN`, `MORALE_MIDDLE` | Team-Wochen mit Extremen > +80 / < −80 (K3.4) | ≤ 5 % | Design (R21) | – | W |
| A12 | Ruhe im Verein (Kabine, Umfeld, Führung, Geld) | `CALM.*`, `CALM_LOG`, `LAGE.*` | Kippende Vereine je Liga und Saison; gut gebaute kippen; Erholung (K3.8) | 1–2; < 10 %; > 70 % zurück | Design (R21) | – | W |
| A13 | Euphorie | `CALM`, `MORALE`, `FORM_EXP` (Bremsen R23) | Häufigkeit, Dauer (K3.9) | kommt vor, hält selten eine Saison | Design (R23) | – | W |
| A14 | Anlässe und Ereignisse (Kabine, Züge, Lage, Privates) | `EVT.*`, `LAGE.*`, `EVENT_TRAITS` | Events je Verein und Monat (K3.5) | 1–3 | Design (R21) | – | W |
| A15 | Charakter und Psyche (Grundeigenschaften, Reifen, Verschiebung) | `PSYCHE.*`, `PSYCHE_SHIFT.*`, `TRAITS` | Verteilung der Züge, Veränderung je Saison | ohne Ziel (E3.6; über die Jahre Schicht 7) | ohne Ziel | – | W |
| A16 | Bindung, Fanliebling, Wechselwunsch aus der Moral | `BOND.*`, `FAN_FAV.*`, `TROUBLE.*` | Fanlieblinge je Verein; Wechselwünsche | 0–2 (R21); Wechselwünsche → Schicht 5 | Design / andere Schicht | ~1 % (P-12) | W |
| A17 | Gegenmittel (Einzelgespräch, Psychologe, Coach, Event, Suspendierung, Pressekonferenz) | `EVT.TALK/PSY/PRESS`, `PSYCH_STAFF`, `COACH_CHANGE` | Nutzung durch die KI je Saison; Wirkung | ohne Ziel (E3.6) | ohne Ziel | – | W |
| A18 | Vorstand und Trainer in der Krise | `BOARD_STREAK`, `COACH_FIRE.*`, `COACH_CHANGE.*` | Trainerentlassungen je Liga und Saison | ohne Ziel (E3.3) | ohne Ziel | 1–2 (P-12) | W |

### A-III Belastung, Fitness, Verletzungen (P-25)

| # | Mechanismus | Stellschrauben | Kennzahl | Band / Ziel | Art | Heute L1 / L2 / L3 | Messung |
|---|---|---|---|---|---|---|---|
| A19 | Kondition und Frische | `LOAD.*`, `COND.*`, `PHASE_INTENSITIES`, `TRAIN.RECOVERY_*`, `INTENSITY` | Fitness am Spieltag; Frische; Kondition im März; Zuspitzen; rote Frische (K3.12) | wie `analyse.ts` (72–76 / 68–72 / 65–69; 88–93 %; 72–76; +2–4; ≤ 5 %) | Design (P-25) | 74,1 / 69,8 / 67,5; Frische 93,1 🟡; März 76,9 🟡 / 73,7 / 71,5 🟡 | W |
| A20 | Serien und Schwankung der Teams (Zustand macht Serien) | A1–A9 zusammen | Längste Niederlagen- und Siegesserie je Liga und Saison (K3.10); Schwankung der Punkte je 10-Spiele-Fenster gegen Zufall | ohne Ziel (E3.3; K3.10 entfällt) | ohne Ziel | – | W |
| A21 | Verletzungen (Häufigkeit, Dauer, Rückfall, Angeschlagen) | `INJURY.*`, `INJ.*`, `LOAD.INJURED_BELOW/REHAB_ABOVE`, `ATHLETICS` | Verletzungen je Team und Saison; gleichzeitig Verletzte; 4+ Verletzte; Ausfalltage je Team | 12–30 (Richtwert); 1–2; ≤ 10 %; Ausfalltage ohne Ziel (E3.2) | Design | 18,3 / 22,2 / 22,9; 1,1 / 1,5 / 1,7 | W |
| A22 | Rotation und Schonung (Co-Trainer, Teamregel) | `LOAD.ROTATION*`, `LINEUP.SHARES` | Vielspieler mit Ø > 25 min (K3.14) | ≤ 10 %, wächst nicht | Design (O-59) | – | W |
| A23 | Wert der Steuerung (gut gegen schlecht geführt) | `LOAD.PLAN_GOOD_FROM`, `PEAK_WEEKS`, `PHYSIO`, Diagnostik, Kurzlager | Stärkepunkte gut gesteuert gegen ohne Steuerung (K3.13) | 0,3–0,5 | Design (P-25 F32) | – | V (KI ohne Steuerung) |
| A24 | Staff-Skala (Physio, Athletik, Co-Trainer) | `STAFF_QUALITY.*`, `LOAD.PHYSIO`, `TRAIN.COACH_*_BELOW` | Wirkung bester gegen schwächster Staff | ? (O-61: Entscheidung am Haltepunkt) | ? | – | V |
| A25 | Geld für Belastung | `LOAD.DIAGNOSTICS_COST`, `SHORT_CAMP`, `INJ.CLINIC_PER_DAY` | Ausgaben je Verein | ≤ 350 T€ | Design (P-25) | ≈ 30 | W |

### A-IV Mess-Werkzeug und Querbezüge

| # | Mechanismus | Stellschrauben | Kennzahl | Band / Ziel | Art | Heute | Messung |
|---|---|---|---|---|---|---|---|
| A26 | Würfeltabelle rechnet wie die Engine (O-45) | `calibration.json` | Würfel gegen Engine: p1, Top 4, Punkteabstand (K3.15) | ≤ 1 Punkt | Design | – | V (gepaart) |
| A27 | Spielbild der Welt mit Zustand (K3.16) | – (Schicht 2 gesperrt) | Kennzahlen aus Schicht 2 (Heimsiege, Verlängerung, Top 4, Meister …) | wie `analyse.ts` | DEL | S2final fast alles 🟢 | W |
| A28 | Anteil des Zustands an Abweichungen (O-56, K3.7) | – | Welt mit gegen ohne Zustandswirkung | nur Information | ohne Ziel | – | V (Zustand 0) |
| A29 | Mit gegen ohne P-12 (K3.11, A-53) | `P12.ON` | K3.8–K3.10, Heimsiege, Verlängerung | nur Information | ohne Ziel | – | V (P-12 aus) |

## B Zahlen, die der Spieler sieht

| # | Ort | Zahl | Zeile / Band |
|---|---|---|---|
| B1 | Kader, Spielerprofil | Form (50 = normal) | A8 (ohne Ziel) |
| B2 | Kader, Spielerprofil | Moral | A9 |
| B3 | Kader, Fitness-Seite | Kondition, Frische, Fitness | A19 |
| B4 | Kader, Aufstellung | „Aktuelle Stärke“ (Grundstärke mit Fitness, Form, Moral, „wie das Trainerteam sie einschätzt“); Stärke je Reihe/Paar | A1–A3; Torhüter mit B-34 falsch skaliert → Schicht 8 Teil 2 |
| B5 | Spielvorschau | Favorit, Topspiel (`PREVIEW`) | Schicht 8 Teil 2 (K3.17): Bänder hier festlegen |
| B6 | Verletzungen, Physio | Art, Dauer, Angeschlagen, Rückfall, Aufbau-Plätze | A21 |
| B7 | Kabine | Beziehungen (Freund, Feind, bester Freund), Lager, Außenseiter | A10 |
| B8 | Kabine, Ruhe | Kabinenstimmung, Ruhe im Verein mit Trend, Frühwarnung | A11, A12 |
| B9 | Spielerprofil | Charakterprofil, Züge, Bindung, Fanliebling | A15, A16 |
| B10 | Postfach, Feed | Ereignisse und Anlässe | A14 |
| B11 | Training | Ø Veränderung der Moral durch das Training der Woche | A9 (Training) |
| B12 | Tabelle, Verein | Serien (Form-Spalte der Tabelle) | A20 |
| B13 | Vorstand | Vertrauen, Trainerwechsel | A18 |
| B14 | Statistik | Eiszeit je Spieler (Vielspieler) | A22 |

## C Nicht in Schicht 3

- Wechselwünsche, Vertragsgespräche, Staff-Preise → Schicht 5 (Zeile A16 nur Fanliebling/Bindung).
- Zuschauer und Stimmung in der Halle (`homeEdge`) → Schicht 2 A18 / Schicht 6.
- Charakter über die Jahre, Entwicklung → Schicht 7.
- Anzeige-Gewichte → Schicht 8 (A-70 am Ende); hier nur Teil 2 (Vorschau, B-34).

## D Recherche

Entfällt (E3.2): Schicht 3 prüft gegen Designziele und Plausibilität, nicht gegen die DEL. Das Spielbild der Welt (A27) behält die Bänder aus Schicht 2.

## E Werkzeuge vor dem ersten Lauf (nur Labor)

- `--zustand` (Labor mit gesetztem Zustand) für A1–A4 (Z).
- R21/R23-Messfühler (Kabine, Kippen, Euphorie, Events, Lager) aus `p12-rauchtest` in den `simlab`-Bericht; Zielwerte nach `analyse.ts`.
- Serien (A20), Vielspieler (A22), Trainerentlassungen (A18), Verteilung von Form und Moral (A8, A9) in den Bericht.
- Varianten im Welt-Lauf: „Zustand 0“ (A28), „KI ohne Steuerung“ (A23), „P-12 aus“ (A29), Würfel gegen Engine gepaart (A26).
