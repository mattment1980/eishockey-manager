# T-14 Schicht 2 – Abdeckungsliste

Stand 19.12.2026, Runde-Chat. Projektanweisung D: jede Zeile ist ein Mechanismus mit Stellschrauben (`config/k08.ts`,
`config/duels.ts`) oder eine Zahl, die der Spieler aus dem Spiel sieht. Jede Zeile hat eine Kennzahl mit DEL-/DEL2-Band
oder die Entscheidung „**ohne Ziel**“ (Plausibilität). Gegenprüfung: `abdeckung-schicht2-pruefung.md` (Funde F/L, eingearbeitet,
Entscheidungen E-B1 bis E-C4). **Noch nichts gerechnet.**

Bänder: Liga 1 = DEL (`statistik-del.md` Abschnitt 1, Ergebnis-Kennzahlen aus dem Abgleich 04.12.2026),
Liga 2 = DEL2 (`statistik-del.md` Abschnitt 4). Liga 3 = DEL2-Band (E-A1).
„Heute“ = letzte Messung (Welt Q2, Labor Bündel, Statistik eine Saison aus `statistik-del.md` Abschnitt 2).
Messung: **W** Welt-Lauf (`simlab`), **L** Spiel-Labor (`simlab spiel`), **S** Statistik einer Saison (Werkzeug fehlt noch, siehe D1).

## A Mechanismen (Stellschrauben-Gruppen)

| # | Mechanismus | Stellschrauben | Kennzahl(en) | Band L1 / L2 | Heute L1 | Messung |
|---|---|---|---|---|---|---|
| A1 | Angriffsaufbau im Drittel | `THR`, `THR_*`, `T_BIG`, `T_LOSE`, `T_CLEAR`, `BIG_MULT`, `LOSE_PTS`, `MAX_DEF_WINS`, `MAX_SCENES`, `KEEP`, `KEEP_PTS`, `KEEP_MISS_PTS`, `K08_BO`, `COUNTER_PTS`, `BO_*_PTS`, `RUSH_*`, `ENTRY_*_PTS`, `DUMP_PTS`, `DELAYED_PTS`; aus `DUELS`: `PASS_OPEN`, `PASS_ENTRY_EDGE`, `DZ_MIX` | Schussversuche je Team; Schüsse aufs Tor | 50–54 (alle Ligen, E-B4); 28–30 / 30–32 | 45,4 🔴; 27,4 🟡 | S; L |
| A2 | Torchance | `SHOT_BASE`, `SHOT_DANGER`, `DUELS.K_G`, `K_GG` (0, aus), `D_SHOT_Q`, `PP_Q` | Tore je Spiel; Schussquote | 5,7–6,4 (beide); ≈ 9,5–10,5 (abgeleitet aus Toren/Schüssen) / 9–10,5 % | 5,83 🟢; 10,3 % 🟢 | W, L; S |
| A3 | Block und Vorbei | `BLOCK`, `MISS`, `BLOCK_POINT`, `BLOCK_SWARM`, `OPFER`, `OPFER_PK`, `K08_COVER`, Tabelle `shot.blocker`/`shot.block`/`shot.miss` | Blocks je Team; Anteil aufs Tor an den Versuchen | 9–10,5; 53–57 % (alle Ligen, E-B4) | 6,9 🔴; 60,4 % 🔴 | S |
| A4 | Zählung der Fehlschüsse | `COUNT_XG` (nur Statistik) | Schussversuche (Corsi) | wie A1 | – | S |
| A5 | Schützenwahl | `SHOOT_EXP3`, `PASSER_SHOOT`, `EGO` | Anteil Tore der Verteidiger; Torjäger (Bester, 20+ Tore) | 15–19 % / 14–16 %; 27–37 / 35–38, 12–19 / 18–22 | 22,1 % 🔴; 35 🟢, 12 🟢 | S |
| A6 | Vorlagen | `AST1`, `AST2`, `AST_VIS` | Vorlagen je Tor; bester Verteidiger (Punkte) | 1,65–1,8 / 1,65–1,75; 45–50 / 44–56 | 1,58 🔴; 37 🔴 | S |
| A7 | Rollen, Fehlbesetzung, Mismatch | `ROLE_TOP`, `MISFIT*`, `MISM_*`, `FAM_DEFAULT` | Scorer-Verteilung: Topscorer, Ø Top 10, 50+/40+ Punkte | 55–75 / 65–80; 47–57 / 57–64; 3–10 & 20–30 / 8–19 & 28–33 | 81 🔴; 60,0 🟡; 8 & 22 🟢 | S |
| A8 | Torhüter | Tabelle `g.*`, `DUELS.M_G`, `AIM` (gegen eigenes Niveau, E2.34), `LOW_NEAR`/`LOW_FAR`, `HAND_SIDE`, `SIDE_GAP_DIV`, `SIDE_*`, `LAPSE*`, `QUIET`, `FREEZE`, `REBOUND`, `RB_*`, `PASS_OPEN` (Abpraller); Torhüterwechsel (`C.AUTO_PULL_*`, 6–12 %, E-B1); Tagesform `STATE.G_DAYFORM_SD` (E-B2) | Fangquote; Torhüter mit 6+ Gegentoren | 90,2–91 % / 90–91 % (DEL2 bestätigt); 4–10 % (Annahme Abgleich 04.12.2026, E-B4) | 90,0 % 🟡; 6,2 % 🟢 | W |
| A9 | Überzahl / Unterzahl | `PP_ADV`, `PP_Q`, `PP_2X`, `ST_MASTERY`, `K08_PP_TAC`, `K08_PK_SC`, `SHIFT_PP`, `PEN_SH` | Überzahlquote; Anteil PP-Tore; Unterzahltore | 18–22 % / 19–22 %; 20–23 % alle Ligen (DEL 20–22, DEL2 21–23; E-B4); Info | 17,8 % 🟡; –; – | S (Quote auch L) |
| A10 | Strafen | `PEN`, `PEN_*`, `HOTHEAD`, `DISZ_*`, `COACH_DISC_*`, `DISC_MIN`, `PSYCHO_*`, `PROVO*`, `P_2P2`, `P_MAJOR_BOARD`, `K08_PEN_KINDS`, `K08_HARD_PENS` | kleine Strafen je Team; Überzahl-Gelegenheiten; große Strafen/Spieldauer | 3,4–4,0 / 3,6–4,0; 2,8–3,3 / 3,1–3,3; Info | (Strafmin. 7,4); 3,51 🟡; – | S, L |
| A11 | Spieluhr | `CLOCK`, `TSCALE`, `T_*`, `T_SCENE`, `SCENE_CLOCK`, `TEMPO`, `PERIOD_SECS` | Tore und Schüsse (A1/A2); Bullys je Spiel | –; 57–60 (E-A5) / ≈ 58 | –; – | L |
| A12 | Unterbrechungen | `ICING`, `OFFSIDE`, `PUCK_STOP`, `SK_ICING`, `OFFSIDE_TEMPO_EXP`, `DUELS.ICING_RACE` | Bullys je Spiel; Icings, Abseits, Freezes | 57–60 (E-A5); ohne Ziel (E-A6) | – | L |
| A13 | Bully | `HOME_FO`, Tabelle `fo` | Spannweite der Bullyquoten der Teams | Info (DEL2 43–58 %) | – | S |
| A14 | Taktik (Stein-Schere-Papier) | `TEMPO_RISK`, `TEMPO_FC`, `BO_INT`, `NZ_INT`, `TRAP`, `TRAP_DUMP`, `FC_INT`, `FC_INT_DUMP`, `GAP`, `DZ_ADJ`, `PHYS_DUEL*`, `K08_TACTIC`, `K08_SCENES`, `K08_DZ_SC`, `K08_BO_FC`, `K08_FOX_COUNTER`, `ENTRY_TRAP`, `ENTRY_MIN`, `DUMP_AFTER_ENTRY` | Kreuztabelle je Zelle; Offenheit der Spielstile; jede Option hat einen Konter | ± 8 Punkte (E2.18); ± 0,5 Tore (O-76); E2.32 | erfüllt (Bündel) | L |
| A15 | Eingespieltheit, Chemie | `FAM_DZ_*`, `TRAP_FROM/SPAN`, `MISM_FAM_REF`, `CHEM_*`, `FOX_MASTERY` | Wirkung Eingespieltheit 0/50/100; Chemie top | Matthias (E2.29); Budget 0,24 (P-22) | 0 → −3,4 / 100 → +0,6 | L |
| A16 | Duell-Tabelle und Modifikatoren | `DUELS.*` (u. a. `PTS_PER_UNIT`; `ICING_RACE` → A12, `PASS_OPEN`/`PASS_ENTRY_EDGE`/`DZ_MIX` → A1), `DUEL_TABLE`, `GOALIE_TABLE`, `GOALIE_HELP`, `K08_ATTR`, `K08_COVER` | Wirkung je Spielwert gegen Soll (E2.7); Abnahmetest Abwehr | Soll-Klassen; 48–52 % | Spitze wie Soll; 52,1 % | L |
| A17 | Spielstand-Effekt | `TRAIL_*`, `LEAD_*`, `PUSH_MAX`, `COACH_REACT` | 1 Tor Unterschied; 3+ Tore; 10+; Siege nach 2+ Rückstand | 41–47; 33–39; ≤ 10; ohne Ziel (E-A6) | 44,2 🟢; 34,1 🟢; 7,9 🟢; 11,5 % | W, L |
| A18 | Heimvorteil | `HOME_K`, `HOME_FO`, `PEN_AWAY`; Eingang `homeEdge` aus der Halle (E-B2) | Heimsiege | 55–60 / 54–60 % (Liga 3 = Liga 2, E-B4) | 55,9 🟢 | W |
| A19 | Tagesform | `FORM_SD` | Stärkekurve, Top 4 gegen Bottom 4, verschiedene Meister | Schicht 8 (Kurve); 74–80; ≥ 4 | 60–62 🔴 (Anzeige); 75,4 🟢; 4 🟢 | W |
| A20 | **Momentum (O-82)** | `MOM_TAU_*`, `MOM_BREAK`, `MOM_PP`, `MOM_*`-Anstöße, `MOM_ZONE_*`, `MOM_GOAL2_WINDOW`, `TO_AT`, `TO_WINDOW`, `TO_RESET`; Wirkung über `MOOD.TAILWIND` | Spürbare Wirkung (z. B. Tore in den 2 min nach einem Tor gegen Zufall); Auszeiten je Spiel | ohne Ziel, Plausibilität (E-A2) | wirkt kaum | S (E-C3) |
| A21 | Torhüter raus, leeres Tor | `PULL1`, `PULL2`, `EN_BO`, `EN_CNT` | Tore ins leere Tor je Spiel; Ausgleich mit 6. Feldspieler | ohne Ziel (E-A5, nicht erhebbar) | – | L |
| A22 | Verlängerung, Penaltyschießen | `OT_*`, `T_OT`, `OT_PERIODS_MAX`, `SO_BASE`, `CLUTCH_*`, `HAUDEGEN` | Verlängerung; Penaltyschießen | 20–25 / 21–24 %; 6–11 % (E-A5) / 7–10 %; Trefferquote je Versuch ohne Ziel (E-B3) | 20,8 🟢; – | W, L |
| A23 | Charakterzüge im Spiel | `TB_*`, `EISKALT*`, `TB_FREI*`, `TB_DIVA`, `DISZ_ASSIST`, `LATE_SECONDS` („spät“) | Wirkung je Zug | ohne Ziel (E-A4) | – | L |
| A24 | Schichten, Matchups | `SHIFT_F`, `SHIFT_D`, `SHIFT_JITTER_*`, `MU_HOME`, `MU_AWAY` | Eiszeit Top 3 / Median Stürmer und Verteidiger | DEL2: Stürmer 22–24 / 17–18 min, Verteidiger 24–28 / 18,5–19,5 min; DEL Stürmer 20–22 / 16–16,5, Verteidiger 24–26 / 18,5–19,5 (E-A5) | – | S |
| A25 | Spielertypen (Weltgenerator) | `PROF_MIN`, `PROF_MAX`, `K08_TYPES_*`, `K08_TYP_FREQ_*` | gehört zu Schicht 7 | – | – | – |

## B Zahlen, die der Spieler sieht

| # | Ort | Zahl | Zeile/Band |
|---|---|---|---|
| B1 | Tabelle | S, SnV, NnV, N, Pkt, Diff, Form | Ergebnis-Kennzahlen (A17–A19, A22), Punkte/Spiel Erster–Letzter 0,9–1,6 / 0,9–1,4 |
| B2 | Spielbericht, Ligastatistik | Tore, Schüsse aufs Tor, Schussquote | A1, A2 |
| B3 | Spielbericht, Live, Ligastatistik | Schussversuche (Corsi), Corsi % | A1, A4 |
| B4 | Spielbericht, Live, Ligastatistik | Geblockte Schüsse | A3 |
| B5 | Spielbericht, Live, Ligastatistik | Überzahl x/y, ÜZ %, UZ %, Unterzahltore | A9 |
| B6 | Spielbericht, Live, Ligastatistik | Strafminuten, Strafen mit Grund | A10 (Strafarten je Grund: ohne Ziel, E-A3); 5-Min.-Strafen werden als „2 Min.“ gezeigt → A-67 |
| B7 | Spielbericht, Live, Ligastatistik | Bullys gewonnen, Bully % | A12, A13 |
| B8 | Spielbericht, Live, Ligastatistik | Checks | ohne Ziel (E-A4; heute 14–18 je Team) |
| B9 | Live, Ligastatistik | xG, xGA, PDO | ohne Ziel (E-A4; PDO folgt aus A2/A8; DEL-xG nur Info) |
| B10 | Live | Breakout sauber %, kontrollierte Eintritte, Dump-ins zurückerobert, Puckverluste, Zeit in der Angriffszone | ohne Ziel (E-A4); gemessen aus `record.ts`, Abgleich mit `live.ts` (E-C2) |
| B11 | Spielbericht | Tore je Drittel | ohne Ziel (E-A5, nicht erhebbar) |
| B12 | Spielbericht | Torfolge mit Situation (EV/PP/SH/EN) | A9, A21 |
| B13 | Spielbericht, Torhüterstatistik | Schüsse gegen, Paraden, Fangquote, GAA, Zu-null-Spiele | A8; Zu-null-Spiele 5–6 % L1 (E-A5), 5–7 % L2/L3 (E-B4) |
| B14 | Spielbericht | Penaltyschießen (✓/✗ je Versuch) | A22; Trefferquote ohne Ziel (E-B3) |
| B15 | Spielerstatistik | Sp, T, V, P, +/−, Sch, SM, Eiszeit | A5–A7, A24; +/− folgt (ohne Ziel) |
| B16 | Spielbericht, Spielerstatistik | Noten, Three Stars; Saisonschnitt Noten (Ligastatistik) | ohne Ziel (E-B3); Magazin → Schicht 9 |
| B17 | Live (Reihen) | Corsi, xG, Tore, Eiszeit je Reihe; Reihe gegen Reihe; Spieler-Live (xG, Checks) | A24; ohne Ziel (E-A6) |
| B18 | Live | Druck-Grafik (Momentum), Ticker-Zonen, Auszeit | A20 |
| B19 | Ticker | Texte (Patzer `PATZER_XG`, Torszenen, `COMMENTARY.STATE_*`) | ohne Ziel (E-A4) |
| B20 | Live | Coaching-Regeln: Auslösungen, Zeit, Tore, Schüsse je Regel | ohne Ziel (E-A4); inhaltlich P-11 |
| B21 | Spielerprofil, Ruhmeshalle | Torhüter-Siege, Bestenlisten (Scorer, Torjäger, Spiele) | folgen aus A5–A8, ohne eigenes Ziel; Ruhmeshalle Schicht 4/6 |

## C Entscheidungen

**Matthias 19.12.2026:**
- **E-A1 Liga 3:** DEL2-Band.
- **E-A2 Momentum (O-82):** bleibt Erzählung (Ticker, Druck-Grafik, Auszeit). Kennzahl (Plausibilität, ohne Band): nach einem Tor keine messbare Torserie über den Zufall hinaus; Auszeiten je Spiel.
- **E-A3 Strafen:** Ziel auf kleine Strafen je Team (3,4–4,0 DEL / 3,6–4,0 DEL2), Strafminuten gesamt nur Info.
- **E-A4 Ohne öffentliche Daten** (Checks, xG, PDO, Breakout/Eintritte/Dump-ins/Puckverluste/Zonenzeit, Noten/Sterne, Ticker, Charakterzüge): ohne Ziel, Werte werden gezeigt und nur auf Plausibilität geprüft.

- **E-A5 DEL erheben** (`statistik-del.md` Abschnitt 5): Bullys je Spiel 57–60 (A11), Penaltyschießen 6–11 % (A22, Liga 1), Eiszeit Liga 1 Stürmer Top 20–22 / Median 16–16,5 min, Verteidiger Top 24–26 / Median 18,5–19,5 min (A24), Zu-null-Spiele 5–6 % der Torhüter-Spiele (B13). Tore ins leere Tor (A21) und Tore je Drittel (B11) sind nicht erhebbar → ohne Ziel, Plausibilität.
- **E-A6 ohne Datenquelle:** Icing/Abseits (A12), Siege nach Rückstand (A17), Tore je Reihe (B17) → ohne Ziel, Plausibilität.

Gegenprüfung (19.12.2026) fand weitere Lücken; Entscheidungen dazu E-B1 bis E-C4.

- **E-B1 Torhüterwechsel (F1):** Band 6–12 % der Spiele (alle Ligen). Quelle: DEL 2023/24–2025/26, Einsätze aller Torhüter minus Entscheidungen (S+N) = 25–39 Wechsel je 390 Spiele (6–10 %, Untergrenze: Wechsel mit Entscheidung des Backups fehlen). Messung W.
- **E-B2 Heimvorteil (F2):** `homeEdge` ist Eingang von A18; Ziel Heimsiege bleibt in A18, gemessen nur im Welt-Lauf (das Spiel-Labor nutzt den Ersatzwert `C.HOME`). `HOME_K` wird in Schicht 2 gestellt, die Zuschauerformel (`venue.ts`) in Schicht 6.
- **E-B2 Tagesform Torhüter (F3):** `G_DAYFORM_SD` gehört zu A8 (Schicht 2); Kennzahlen 6+ Gegentore, Zu-null-Spiele, Torhüterwechsel. `G_FORM_SHIFT`, `G_READY_SHIFT` bleiben Schicht 3.
- **E-B3 Sichtbare Zahlen (F6–F10):** Trefferquote im Penaltyschießen ohne Ziel (penny-del veröffentlicht sie nicht); Info: NHL-Erfahrung rund 30–35 % je Versuch. Coaching-Regeln, Reihe gegen Reihe, Spieler-Live, Saisonschnitt Noten, Torhüter-Siege, Bestenlisten: ohne Ziel, Plausibilität.
- **E-B4 Quellen (L1–L6, `statistik-del.md` Abschnitt 6):** Anteil Überzahltore 20–23 % für alle Ligen (DEL 20,4–21,5 %, DEL2 20,6–23,1 %). Schussversuche, Anteil aufs Tor, Blocks: DEL-Band auch für Liga 2/3 (DEL2 veröffentlicht nichts). Zu-null-Spiele Liga 2/3 5–7 % (DEL2 5,5–6,6 %). Heimsiege Liga 2/3 54–60 % (DEL2 54,1–61,3 %); das frühere Liga-3-Band 52–56 % entfällt. Torhüter mit 6+ Gegentoren 4–10 % bleibt als Annahme (Abgleich 04.12.2026), ohne Quelle. Fangquote Liga 2 bestätigt (DEL2 90,6–91,2 % ohne leeres Tor). Schussquote Liga 1 ist abgeleitet, kein eigenes Band.
- **E-B5 Scorer-Kennzahlen Liga 3 (L9):** beide Staffeln auf 14 Teams und 52 Spiele hochrechnen: Spitzenwerte (Topscorer, Torjäger, bester Verteidiger) × 52 ÷ Spiele der Staffel; Zählungen (50+/40+ Punkte, 20+ Tore) mit der hochgerechneten Punktzahl je Spieler und × 14 ÷ Teams der Staffel. Gilt für den Statistik-Bericht (D1); Band wie Liga 2.
- **E-B6 Widersprüche:** `TANK.*` wird in Schicht 2 mit Tank an gemessen und in Schicht 3 gestellt; ändert Schicht 3 den Tank, werden Eiszeit (A24) und Scorer (A7) neu geprüft. `K08.K_G` (0,049) in `goalieStatePoints` gegen `DUELS.K_G` (0,08) in der Engine: Bug, wird mit Schicht 8 Teil 2 gebaut (Anzeige auf `DUELS.K_G`, `K08.K_G` entfällt). `AIM` gegen festen Bezug 140: sofort umgestellt auf das eigene Niveau des Schützen, Zahlen aus `play.ts` nach `config/k08.ts` (E2.34, `t14-runde` 5baa9d9).
- **E-C1 Plausibilität (L10):** Zeilen „ohne Ziel“ erscheinen im Bericht als Info je Liga (Mittel, Spanne über die Saisons). Automatisch geprüft werden Summenregeln (Abschnitt D3). In der Freigabevorlage gibt es eine Zeile „Sichtprüfung“: Der Runde-Chat legt Auffälliges vor, Matthias bestätigt.
- **E-C2 Live-Werte (L11):** Maßgeblich ist die Teamstatistik der Engine (`record.ts`). Der Bericht zählt Breakout, Eintritte, Dump-ins und Puckverluste zusätzlich wie `web/live.ts` und meldet Abweichungen. Umstellung der Anzeige → A-66 (Schicht 9).
- **E-C3 Momentum (L12):** aus der Ereignisliste im Labor: Anteil der Tore innerhalb von 2 Minuten nach einem Tor (gleiches Team / Gegner) gegen die Erwartung aus der normalen Torrate; Auszeiten je Spiel. Ohne Band.
- **E-C4 Unterbrechungen (L13):** nur Bullys gesamt (57–60); Icing, Abseits und Freeze werden nicht getrennt gezählt.

## D Werkzeug und Laufbudget (für Schritt 4)

1. **Statistik-Bericht (D1) fehlt** – Anforderungen:
   - Der Welt-Lauf (`simlab`) schreibt aus der Ligastatistik jeder Saison alle Zeilen aus A und B mit Band (Gruppe „Spielstatistik“ und „Spiel“ in `analyse.ts`); Labor-Werkzeug, Fingerabdruck gleich. **Ein** Standardbericht misst alle Zeilen; Abschnitt B ohne eigene Spalte „Messung“ heißt: gemessen im Bericht (S), sonst steht der Weg in der Zeile.
   - Liga 3: Scorer-Kennzahlen je Staffel auf 14 Teams und 52 Spiele hochgerechnet (E-B5).
   - Info-Zeilen ohne Band (E-C1): Checks, xG/xGA/PDO, Breakout/Eintritte/Dump-ins/Puckverluste/Zonenzeit, Tore je Drittel, Tore ins leere Tor, Siege nach 2+ Rückstand, Tore je Reihe, große Strafen, Trefferquote Penaltyschießen, Noten-Schnitt.
   - Momentum (E-C3): Tore in 2 min nach einem Tor gegen Erwartung, Auszeiten je Spiel.
   - Abgleich `record.ts` gegen Zählweise `live.ts` (E-C2).
2. Die Bänder stehen in `packages/data/src/lab/analyse.ts` (Gruppe „Spielstatistik“, 25 Zeilen, dazu Gruppe „Spiel“; nur `t14-runde` 09c918e); bis das Werkzeug da ist, zeigen sie „keine Daten“.
3. **Summenregeln** (automatisch, E-C1): Versuche = aufs Tor + daneben + geblockt; Blocks eines Teams = geblockte Schüsse des Gegners; Tore je Drittel + Verlängerung = Tore; Paraden + Gegentore = Schüsse gegen; Vorlagen ≤ 2 × Tore; Eiszeit je Team = 5 × Spielzeit (ohne Strafen/leeres Tor nur Info).
4. **Laufbudget:** wird vor dem Lauf mit Matthias festgelegt (Projektanweisung D).

## E Stellschrauben anderer Schichten (wirken im Spiel, werden dort kalibriert)

| Stellschrauben | Wirkung im Spiel | Schicht |
|---|---|---|
| `TANK.*` (`playerState.ts`) | Müdigkeit, Eiszeit, Auszeit | gemessen in 2, gestellt in 3 (E-B6) |
| `MOOD.*` außer `TAILWIND` | Spielmoral, Blowout, Führungsspieler | 3 (P-22) |
| `config/chemistry.ts`, `config/training.ts` `FAM_*` | Chemie, Eingespieltheit (Eingang von A15) | 3 / 7 |
| `config/venue.ts` (Halle, Stimmung → `homeEdge`) | Heimvorteil | 6 (E-B2) |
| `xgaNominal` (`training/condition.ts`) | Torhüter-Form nach dem Spiel | 3 |
| `config/grades.ts` (Noten) | Entwicklung, Markt-KI; im reinen KI-Lauf ohne Noten | 7 / 5 |
| `INJ.GAME_BASE` u. a. | Verletzungen nach dem Spiel | 3 |
| `K08.K_G` (in `goalieStatePoints`, nur Anzeige) | Anzeige Torhüter-Zustand | Bug, gebaut mit Schicht 8 Teil 2 (E-B6) |
| Zuschauer im Spielbericht | – | 6 |

## F Querbezüge (nur gemeinsam auswerten und stellen)

- **Schuss-Kette:** Versuche = aufs Tor + daneben + geblockt; Blocks des einen = Geblockte des Gegners (A1, A3, A4). Heute 45,4 = 27,4 + 6,9 + 11,1.
- **Tore-Kette:** Tore = 2 × Schüsse aufs Tor × Schussquote; Fangquote ≈ 100 % − Schussquote ohne leeres Tor (A2, A8). L1-Bänder überlappen nur bei 9,5–9,8 %.
- **Punkte-Kette:** Vorlagen je Tor ↔ Punkte der Verteidiger ↔ Scorer-Spitze (A5, A6, A7). 1,58 → 1,7 Vorlagen hebt alle Punkte um ≈ 5 %; Topscorer liegt schon über dem Band.
- **Überzahl-Kette:** kleine Strafen → Gelegenheiten → Quote → Anteil PP-Tore (A10, A9).
- **Eiszeit ↔ Scorer:** Eiszeit der Top-Reihe treibt Topscorer und 50+ (A24, A7).
- **Spielende:** Verlängerung ↔ Penaltyschießen ↔ 1-Tor-Spiele (A17, A22); Torhüterwechsel ↔ 6+ Gegentore ↔ Zu-null (A8, B13).
- **Tank ↔ Eiszeit ↔ Scorer:** Änderungen am Tank in Schicht 3 verschieben Eiszeit (A24) und Scorer (A7) (E-B6).
- **Härte:** Taktik „hart“ ↔ Strafen ↔ Checks (A14, A10, B8).
