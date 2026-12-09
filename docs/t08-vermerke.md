# T-08 Vermerke (Balancing-Runde nach P-09)

Entscheidungen und Messungen der Runde T-08. Zweig `t08-einmalgeld`. Briefing im Projekt: `t08-start-briefing.md`.

## Triage (Matthias 09.12.2026)

| Punkt | Entscheidung |
|---|---|
| Insolvenzen (1,3 je Welt und 10 Saisons) | nur beobachten; Leitplanke: nicht über 1,3 |
| Rahmen und Polster Liga 1 | Einmalgeld bekommt eine Verwendung (Weg C: erst Investitionen in der Geduld, dann Tausch); Ziel Polster ≤ 20 % und stabil |
| Aufsteiger halten Liga 1 / 2 | Leitplanke: Liga 1 ≥ ca. 46 %, Liga 2 ≥ ca. 64 % |
| Liga 2 ohne neue Talente | Leitplanke, in der Sichtung nach Ursache (Konto im Minus / Jugend unter Mindestbetrag) aufschlüsseln |

## Befunde und Entscheidungen

1. **Rahmen Liga 1 (Diagnose 3 Welten × 8 Saisons):** ohne Einmalgeld genutzt 91 % (= Baseline), mit Einmalgeld 80 % (Spitze 72 %). Die ganze Lücke ist Einmalgeld bei vollem Kader (96 % der Kader bei 27); Konto Liga 1 wächst 2,6 → 7,4 Mio. (S15).
2. **A-27 Würfeltabelle** neu geeicht (Engine-Stand 2d4a27c85c); Abgleich gewürfelt/Engine (2 Welten × 1 Saison) bestanden. Hinweis: Abstand Erster–Letzter (Punkte je Spiel) gewürfelt in allen Ligen 0,35–0,45 kleiner – Aufsteigerquoten und Meistervielfalt in der Bestätigung mit der Engine prüfen.
3. **Bestandsaufnahme Investitionen Liga 1:** 62 % der Vereine mit Einmalgeld spielen in einer Betreiberhalle, Akademie fast überall ausgebaut, Betriebsstufen schon nach Rendite gewählt.
4. **F7 (Fehler seit P-09, Matthias: beheben):** `venuePays` rechnete Bauten ohne neue Plätze pauschal mit 12 % Ertrag (nach Unterhalt immer 16,7 Jahre) – die KI baute Logen, Räume, Komfort und Übernahme nie. Neu: Ertragsbauten mit der Differenz der Saisonkalkulation mit und ohne Bau (Option A); Sportbauten (Medizin, Kraftraum, Kabinen) nur mit Einmalgeld, eine Stufe je Sommer bis zur Höchststufe der Liga (Option A, wie E47 c). Ohne Einmalgeld überspringt die KI Sportbauten in der Reihenfolge der Räume.
   - Sichtung `t08-f7-sicht` (3 × 6, F7 an gegen aus): Bauaufträge 314 statt 57; Polster Liga 1 Saison 3–5: 18 / 17 / 16 % (ohne F7 18 / 22 / 23 %) – stabil statt wachsend; Überschuss Liga 1 unverändert 5–7 % ab Saison 3; Insolvenzen 4 gegen 1 Fall, alle Neulinge in Liga 3 ohne Bauten (→ O-32).
5. **Tausch im Sommer (Diagnose 2 × 6):** läuft schon (Ø 2 Tausche je Sommer bei Vereinen mit Einmalgeld), bindet aber netto wenig (freier Rahmen 16 → 13 %). **Entscheidung Matthias (09.12., 19:03): Option B** – Tausch unverändert, Überschuss Liga 1 über 2 % vorerst hinnehmen, weil das Polster stabil ist; Polster beobachten. Am Ende der Wirtschaftskalibrierung ein Lauf über **25 Saisons**, um die Langzeitentwicklung zu sehen.
6. **O-32 Neulinge Liga 3 (Diagnose 3 × 6):** Neulinge Jahr 1 Gehalt 110 % des Rahmens, Ist −124 T€ (Plan −5 T€), 88 % in Stufe ≥ 1; Ursachen: Startkader nur in einem Durchgang eingepasst (108–113 %), kein Puffer (Start an der Untergrenze, Plan null), Planabweichung Tickets/Sponsoren wie bei allen Vereinen mit Ziel Klassenerhalt (O-29).
   - **F8 (Matthias: Option A):** Startkader neuer Vereine in zwei Durchgängen auf `SALARY.NEWCOMER_FIT_SHARE` 0,9 des Rahmens. Ergebnis: Jahr 1 102 % des Rahmens, −86 T€, 77 % in Stufe ≥ 1; Jahr 2 weiter 122 %, −142 T€ (Aufrüsten im Sommer nutzt die Luft, danach Abwärtsspirale über Aufbau des Polsters).
   - **Entscheidung Matthias (09.12., 20:41):** F8 bleibt, weitere Schritte (kein Aufrüsten im ersten Sommer, Planabweichung O-29) vorerst nicht – „ich kann mit den Werten leben“.
7. **Starke KI (E50 b), Welt-Lauf `t08-stark-sicht`** (3 × 6, Streuungen `KNOWLEDGE` auf 0 gegen Spiel-KI; `KNOWLEDGE` dafür nach `config/lead.ts`): keine Kennzahl unterscheidbar; Tendenz Überschuss Liga 1 2,7 % statt 3,9 %. Die Unschärfe schafft weder Geldquelle noch Vorteil.
8. **Starke KI, Strategie-Lauf `t08-stark-strategie`** (9 Strategien × 3 Welten × 10 Saisons, mittlerer Verein, gewürfelt, Bezug `nur-gehaelter`):
   - Liga 1 und 2: `nur-gehaelter` liegt vorn; `kontrolle` (alles wie die KI) holt in 10 Saisons weder sportlich noch beim Konto auf. `plus-nachwuchs` ist klar schlechter (Liga 1 Saison 4–7: +4,0 Plätze, Kader −0,84; Liga 2: +3,8 Plätze), holt nie auf. Stadion, Geschäftsstelle, Personal holen etwa ab Saison 7–10 auf.
   - Liga 3: Investitionen holen ab Saison 8–10 auf, `kontrolle` sportlich vorn ab Saison 9.
   - `all-in` (Rahmen × 1,3) bringt gegenüber `nur-gehaelter` nichts; `sparfuchs` fällt zurück.
   - Auch `nur-gehaelter` hortet in Liga 1 (Konto 4,4 → 9,0 Mio.).
   - Nur 3 Welten: Hinweise, Bestätigung 8 × 15 offen.
9. **Nachwuchs-Wirtschaft (Diagnose 3 × 8, ab Saison 4):** Akademie Liga 1 / 2 / 3 ≈ 796 / 410 / 177 T€ je Saison (5,2 / 7,4 / 7,5 % vom Umsatz); Eigengewächse im Kader Ø 1,3 / 1,3 / 1,1, davon unter den besten 18 nur 0,1 / 0,3 / 0,4; Gehaltsersparnis 26 / 16 / 6 T€. Ursachen: nur 4–9 % eines Jahrgangs (3–5 Talente) mit Potenzial auf Höhe des Liga-1-Kadermedians (11,7), Übernahme mit 17 bei ≈ 7,5–8 ohne Eiszeit, Abgang ohne Gegenwert. **Entscheidung Matthias (09.12., 23:34):** Lösung über ein eigenes Konzept **K-18 U23-Regel und Förderlizenz** (hohe Priorität, direkt nach T-08); in T-08 kein Eingriff am Nachwuchs.
