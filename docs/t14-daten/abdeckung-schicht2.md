# T-14 Schicht 2 – Abdeckungsliste (Entwurf zur Entscheidung)

Stand 19.12.2026, Runde-Chat. Projektanweisung D: jede Zeile ist ein Mechanismus mit Stellschrauben (`config/k08.ts`,
`config/duels.ts`) oder eine Zahl, die der Spieler aus dem Spiel sieht. Jede Zeile hat eine Kennzahl mit DEL-/DEL2-Band
oder „**offen – Matthias entscheidet**“. **Noch nichts gerechnet.**

Bänder: Liga 1 = DEL (`statistik-del.md` Abschnitt 1, Ergebnis-Kennzahlen aus dem Abgleich 04.12.2026),
Liga 2 = DEL2 (`statistik-del.md` Abschnitt 4). **Liga 3 (Oberliga) ist nicht erhoben** – Vorschlag: DEL2-Band, siehe C1.
„Heute“ = letzte Messung (Welt Q2, Labor Bündel, Statistik eine Saison aus `statistik-del.md` Abschnitt 2).
Messung: **W** Welt-Lauf (`simlab`), **L** Spiel-Labor (`simlab spiel`), **S** Statistik einer Saison (Werkzeug fehlt noch, siehe D1).

## A Mechanismen (Stellschrauben-Gruppen)

| # | Mechanismus | Stellschrauben | Kennzahl(en) | Band L1 / L2 | Heute L1 | Messung |
|---|---|---|---|---|---|---|
| A1 | Angriffsaufbau im Drittel | `THR`, `THR_*`, `T_BIG`, `T_LOSE`, `T_CLEAR`, `BIG_MULT`, `LOSE_PTS`, `MAX_DEF_WINS`, `MAX_SCENES`, `KEEP`, `KEEP_PTS`, `COUNTER_PTS`, `BO_*_PTS`, `RUSH_*`, `ENTRY_*_PTS`, `DUMP_PTS`, `DELAYED_PTS` | Schussversuche je Team; Schüsse aufs Tor | 50–54 / – ; 28–30 / 30–32 | 45,4 🔴; 27,4 🟡 | S; L |
| A2 | Torchance | `SHOT_BASE`, `SHOT_DANGER`, `DUELS.K_G`, `D_SHOT_Q`, `PP_Q` | Tore je Spiel; Schussquote | 5,7–6,4 (beide); ≈ 9,5–10,5 / 9–10,5 % | 5,83 🟢; 10,3 % 🟢 | W, L; S |
| A3 | Block und Vorbei | `BLOCK`, `MISS`, `BLOCK_POINT`, `BLOCK_SWARM`, `OPFER`, `OPFER_PK`, Tabelle `shot.blocker`/`shot.block`/`shot.miss` | Blocks je Team; Anteil aufs Tor an den Versuchen | 9–10,5 / –; 53–57 % / – | 6,9 🔴; 60,4 % 🔴 | S |
| A4 | Zählung der Fehlschüsse | `COUNT_XG` (nur Statistik) | Schussversuche (Corsi) | wie A1 | – | S |
| A5 | Schützenwahl | `SHOOT_EXP3`, `PASSER_SHOOT`, `EGO` | Anteil Tore der Verteidiger; Torjäger (Bester, 20+ Tore) | 15–19 % / 14–16 %; 27–37 / 35–38, 12–19 / 18–22 | 22,1 % 🔴; 35 🟢, 12 🟢 | S |
| A6 | Vorlagen | `AST1`, `AST2`, `AST_VIS` | Vorlagen je Tor; bester Verteidiger (Punkte) | 1,65–1,8 / 1,65–1,75; 45–50 / 44–56 | 1,58 🔴; 37 🔴 | S |
| A7 | Rollen, Fehlbesetzung, Mismatch | `ROLE_TOP`, `MISFIT*`, `MISM_*`, `FAM_DEFAULT` | Scorer-Verteilung: Topscorer, Ø Top 10, 50+/40+ Punkte | 55–75 / 65–80; 47–57 / 57–64; 3–10 & 20–30 / 8–19 & 28–33 | 81 🔴; 60,0 🟡; 8 & 22 🟢 | S |
| A8 | Torhüter | Tabelle `g.*`, `DUELS.M_G`, `AIM`, `SIDE_*`, `LAPSE*`, `QUIET`, `FREEZE`, `REBOUND`, `RB_*` | Fangquote; Torhüter mit 6+ Gegentoren | 90,2–91 % / 90–91 %; 4–10 % | 90,0 % 🟡; 6,2 % 🟢 | W |
| A9 | Überzahl / Unterzahl | `PP_ADV`, `PP_Q`, `PP_2X`, `ST_MASTERY`, `K08_PP_TAC`, `K08_PK_SC`, `SHIFT_PP`, `PEN_SH` | Überzahlquote; Anteil PP-Tore; Unterzahltore | 18–22 % / 19–22 %; 20–23 % (beide); Info | 17,8 % 🟡; –; – | S (Quote auch L) |
| A10 | Strafen | `PEN`, `PEN_*`, `HOTHEAD`, `DISZ_*`, `COACH_DISC_*`, `DISC_MIN`, `PSYCHO_*`, `PROVO*`, `P_2P2`, `P_MAJOR_BOARD`, `K08_PEN_KINDS`, `K08_HARD_PENS` | kleine Strafen je Team; Überzahl-Gelegenheiten; große Strafen/Spieldauer | 3,4–4,0 / 3,6–4,0; 2,8–3,3 / 3,1–3,3; Info | (Strafmin. 7,4); 3,51 🟡; – | S, L |
| A11 | Spieluhr | `CLOCK`, `TSCALE`, `T_*`, `T_SCENE`, `SCENE_CLOCK`, `TEMPO`, `PERIOD_SECS` | Tore und Schüsse (A1/A2); Bullys je Spiel | –; **offen** (DEL2 ≈ 58 je Spiel) | –; – | L |
| A12 | Unterbrechungen | `ICING`, `OFFSIDE`, `PUCK_STOP`, `SK_ICING`, `OFFSIDE_TEMPO_EXP` | Bullys je Spiel; Icings, Abseits | **offen**; **offen** (nicht veröffentlicht) | – | L |
| A13 | Bully | `HOME_FO`, Tabelle `fo` | Spannweite der Bullyquoten der Teams | Info (DEL2 43–58 %) | – | S |
| A14 | Taktik (Stein-Schere-Papier) | `TEMPO_RISK`, `TEMPO_FC`, `BO_INT`, `NZ_INT`, `TRAP`, `TRAP_DUMP`, `FC_INT`, `FC_INT_DUMP`, `GAP`, `DZ_ADJ`, `PHYS_DUEL*`, `K08_TACTIC`, `K08_SCENES`, `K08_DZ_SC`, `K08_BO_FC`, `K08_FOX_COUNTER`, `ENTRY_TRAP`, `ENTRY_MIN`, `DUMP_AFTER_ENTRY` | Kreuztabelle je Zelle; Offenheit der Spielstile; jede Option hat einen Konter | ± 8 Punkte (E2.18); ± 0,5 Tore (O-76); E2.32 | erfüllt (Bündel) | L |
| A15 | Eingespieltheit, Chemie | `FAM_DZ_*`, `TRAP_FROM/SPAN`, `MISM_FAM_REF`, `CHEM_*`, `FOX_MASTERY` | Wirkung Eingespieltheit 0/50/100; Chemie top | Matthias (E2.29); Budget 0,24 (P-22) | 0 → −3,4 / 100 → +0,6 | L |
| A16 | Duell-Tabelle und Modifikatoren | `DUELS.*`, `DUEL_TABLE`, `GOALIE_TABLE`, `GOALIE_HELP` | Wirkung je Spielwert gegen Soll (E2.7); Abnahmetest Abwehr | Soll-Klassen; 48–52 % | Spitze wie Soll; 52,1 % | L |
| A17 | Spielstand-Effekt | `TRAIL_*`, `LEAD_*`, `PUSH_MAX`, `COACH_REACT` | 1 Tor Unterschied; 3+ Tore; 10+; Siege nach 2+ Rückstand | 41–47; 33–39; ≤ 10; **offen** | 44,2 🟢; 34,1 🟢; 7,9 🟢; 11,5 % | W, L |
| A18 | Heimvorteil | `HOME_K`, `HOME_FO`, `PEN_AWAY` | Heimsiege | 55–60 / 54–60 % | 55,9 🟢 | W |
| A19 | Tagesform | `FORM_SD` | Stärkekurve, Top 4 gegen Bottom 4, verschiedene Meister | Schicht 8 (Kurve); 74–80; ≥ 4 | 60–62 🔴 (Anzeige); 75,4 🟢; 4 🟢 | W |
| A20 | **Momentum (O-82)** | `MOM_TAU_*`, `MOM_BREAK`, `MOM_PP`, `MOM_*`-Anstöße, `MOM_ZONE_*`, `MOM_GOAL2_WINDOW`, `TO_AT`, `TO_WINDOW`, `TO_RESET`; Wirkung über `MOOD.TAILWIND` | Spürbare Wirkung (z. B. Tore in den 2 min nach einem Tor gegen Zufall); Auszeiten je Spiel | **offen – Matthias: Erzählung oder Wirkung?** | wirkt kaum | – |
| A21 | Torhüter raus, leeres Tor | `PULL1`, `PULL2`, `EN_BO`, `EN_CNT` | Tore ins leere Tor je Spiel; Ausgleich mit 6. Feldspieler | **offen** (nicht erhoben) | – | L |
| A22 | Verlängerung, Penaltyschießen | `OT_*`, `T_OT`, `OT_PERIODS_MAX`, `SO_BASE`, `CLUTCH_*`, `HAUDEGEN` | Verlängerung; Penaltyschießen | 20–25 / 21–24 %; **offen** / 7–10 % | 20,8 🟢; – | W, L |
| A23 | Charakterzüge im Spiel | `TB_*`, `EISKALT*`, `TB_FREI*`, `TB_DIVA`, `DISZ_ASSIST` | Wirkung je Zug | **offen** (P-12, ohne DEL-Bezug) | – | L |
| A24 | Schichten, Matchups | `SHIFT_F`, `SHIFT_D`, `SHIFT_JITTER_*`, `MU_HOME`, `MU_AWAY` | Eiszeit Top 3 / Median Stürmer und Verteidiger | DEL2: Stürmer 22–24 / 17–18 min, Verteidiger 24–28 / 18,5–19,5 min; DEL **offen** | – | S |
| A25 | Spielertypen (Weltgenerator) | `PROF_MIN`, `PROF_MAX`, `K08_TYPES_*`, `K08_TYP_FREQ_*` | gehört zu Schicht 7 | – | – | – |

## B Zahlen, die der Spieler sieht

| # | Ort | Zahl | Zeile/Band |
|---|---|---|---|
| B1 | Tabelle | S, SnV, NnV, N, Pkt, Diff, Form | Ergebnis-Kennzahlen (A17–A19, A22), Punkte/Spiel Erster–Letzter 0,9–1,6 / 0,9–1,4 |
| B2 | Spielbericht, Ligastatistik | Tore, Schüsse aufs Tor, Schussquote | A1, A2 |
| B3 | Spielbericht, Live, Ligastatistik | Schussversuche (Corsi), Corsi % | A1, A4 |
| B4 | Spielbericht, Live, Ligastatistik | Geblockte Schüsse | A3 |
| B5 | Spielbericht, Live, Ligastatistik | Überzahl x/y, ÜZ %, UZ %, Unterzahltore | A9 |
| B6 | Spielbericht, Live, Ligastatistik | Strafminuten, Strafen mit Grund | A10 (Strafarten je Grund: **offen**) |
| B7 | Spielbericht, Live, Ligastatistik | Bullys gewonnen, Bully % | A12, A13 |
| B8 | Spielbericht, Live, Ligastatistik | **Checks** | **offen** (DEL/DEL2 veröffentlichen keine; heute 14–18 je Team) |
| B9 | Live, Ligastatistik | **xG, xGA, PDO** | **offen** (xG ist intern; PDO folgt aus Schuss- und Fangquote) |
| B10 | Live | **Breakout sauber %, kontrollierte Eintritte, Dump-ins zurückerobert, Puckverluste, Zeit in der Angriffszone** | **offen** (keine öffentlichen Daten) |
| B11 | Spielbericht | Tore je Drittel | **offen** (DEL-Verteilung nicht erhoben; Spielstand-Effekt prägt das 3. Drittel) |
| B12 | Spielbericht | Torfolge mit Situation (EV/PP/SH/EN) | A9, A21 |
| B13 | Spielbericht, Torhüterstatistik | Schüsse gegen, Paraden, Fangquote, GAA, Zu-null-Spiele | A8; Zu-null-Spiele **offen** |
| B14 | Spielbericht | Penaltyschießen | A22 |
| B15 | Spielerstatistik | Sp, T, V, P, +/−, Sch, SM, Eiszeit | A5–A7, A24; +/− folgt (ohne Ziel) |
| B16 | Spielbericht, Spielerstatistik | Noten, Three Stars | **offen** (eigene Logik, ohne DEL-Bezug) |
| B17 | Live (Reihen) | Corsi, xG, Tore, Eiszeit je Reihe | A24; Verteilung der Tore je Reihe **offen** |
| B18 | Live | Druck-Grafik (Momentum), Ticker-Zonen, Auszeit | A20 |
| B19 | Ticker | Texte (Patzer `PATZER_XG`, Torszenen) | **offen** (Erzählung, ohne Zahl) |

## C Entscheidungen

**Matthias 19.12.2026:**
- **E-A1 Liga 3:** DEL2-Band.
- **E-A2 Momentum (O-82):** bleibt Erzählung (Ticker, Druck-Grafik, Auszeit). Kennzahl (Plausibilität, ohne Band): nach einem Tor keine messbare Torserie über den Zufall hinaus; Auszeiten je Spiel.
- **E-A3 Strafen:** Ziel auf kleine Strafen je Team (3,4–4,0 DEL / 3,6–4,0 DEL2), Strafminuten gesamt nur Info.
- **E-A4 Ohne öffentliche Daten** (Checks, xG, PDO, Breakout/Eintritte/Dump-ins/Puckverluste/Zonenzeit, Noten/Sterne, Ticker, Charakterzüge): ohne Ziel, Werte werden gezeigt und nur auf Plausibilität geprüft.

- **E-A5 DEL erheben** (`statistik-del.md` Abschnitt 5): Bullys je Spiel 57–60 (A11), Penaltyschießen 6–11 % (A22, Liga 1), Eiszeit Liga 1 Stürmer Top 20–22 / Median 16–16,5 min, Verteidiger Top 24–26 / Median 18,5–19,5 min (A24), Zu-null-Spiele 5–6 % der Torhüter-Spiele (B13). Tore ins leere Tor (A21) und Tore je Drittel (B11) sind nicht erhebbar → ohne Ziel, Plausibilität.
- **E-A6 ohne Datenquelle:** Icing/Abseits (A12), Siege nach Rückstand (A17), Tore je Reihe (B17) → ohne Ziel, Plausibilität.

Damit hat jede Zeile ein Band oder die Entscheidung „ohne Ziel“. Nächster Schritt: Gegenprüfung durch einen frischen Begleit-Chat (`docs/t14-abdeckung-pruefauftrag.md`).

## D Werkzeug und Laufbudget (für Schritt 4)

1. **Statistik-Bericht fehlt:** Schussversuche, Blocks, Vorlagen, Scorer-Verteilung, Überzahl, Eiszeit werden heute nirgends regelmäßig ausgewertet. Vorschlag: der Welt-Lauf (`simlab`) schreibt sie aus der Ligastatistik der Saisons mit (Labor-Werkzeug, Fingerabdruck gleich); dann misst **ein** Standardbericht alle Zeilen aus A und B.
2. Die Bänder stehen in `packages/data/src/lab/analyse.ts` (Gruppe „Spielstatistik“, 26 Zeilen, `t14-runde` 4b34385); bis das Werkzeug da ist, zeigen sie „keine Daten“.
