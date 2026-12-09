# Backlog – Übersicht

> **Automatisch erzeugt** aus `docs/backlog.csv` mit `node docs/backlog.mjs` (2026-12-09). Nicht von Hand ändern – Änderungen nur in der CSV. Wer gerade woran arbeitet: `docs/arbeitsstand.md`.

Zeichen: ▶ in Bearbeitung · ✓ Phase erledigt · ⏸ blockiert durch · Prio A = für R1 nötig, B = für R1 schön, C = später, „?“ = Vorschlag, noch nicht bestätigt. Nächste freie Kennungen: R-4, P-10, K-17, I-43, B-11, A-27, O-31, T-08.

## Releases

- **R-1** Tester-Version: Einzelspieler komplett, ausbalanciert, Spielstände wieder migriert · A ▶ — Balancing-Runde abschließen, dann Umfang R1 festlegen *(Matthias)*
- **R-2** App / Offline-Version (PWA, dann Tauri) · C — nach R1 planen *(Matthias)*
- **R-3** Multiplayer (Server, Accounts, private Ligen) · C — nach R2 planen *(Matthias)*

## Aktivitäten (Pakete)

### Now

- **P-09** KI-Vereinsführung neu (K-14): gesamte KI in drei getrennten Engines – Vereinsführung, Kaderplanung, Trainer; nächster großer Schritt nach K-13 Phase 1 · L · A ▶ — Bausteine 0–6 gebaut, Abschlusstest 8×15 mit drei Nachjustierungen (Zweig p09-ki-vereinsfuehrung, docs/p09-bauvermerke.md); offen: Durchsicht Matthias, Entscheidung zu O-29/O-30, Baustein 7 Eichung, dann Deploy *(Claude)*
  - **B-10** Eigengewächse der KI verlieren ihren Status: signYouth setzt youthClub auf null, beim Manager wird der Ausbildungsverein danach wieder gesetzt (data/academy.ts), bei der KI (aiIntake → aiYouthDecisions → signYouth) nicht. Folge: keine Fanwirkung (fans.ts, stadium/demand.ts), kein Eigengewächs-Rabatt, kein Treuebonus beim Gehaltsverzicht; betrifft auch Talente, die der Manager über den Befehl signYouth übernimmt · S · A ✓ — in P-09 Baustein 0 behoben (signYouth behält youthClub); erledigt mit dem Deploy *(Claude)*
  - **K-14** KI-Vereinsführung (Richtlinie Matthias 08.12.2026, ersetzt den früheren Wasserfall Existenz → Pflicht → Töpfe → Ertrag): sportlicher Erfolg als Ziel, Wirtschaft als Mittel; Kreditlinie mit Stresstest im Sommer und Eskalationsleiter in der Saison; Kontokorridor aus 2–3-Jahres-Planung; Geduld und Risikofreude je Verein; Anspruch und Saisonziel getrennt; drei getrennte Engines (Vereinsführung, Kaderplanung, Trainer) mit Leitlinien; nicht allwissend – Grundgenauigkeit frei, Feinheit kostet (Staff, gemeinsam mit K-12) · L · A ✓ — Konzept E1–E50 entschieden und in P-09 gebaut; Abschluss mit dem Deploy von P-09 *(Claude)*
    - **O-27** Gehaltsrahmen ×1,15 kauft in Liga 1 kaum Stärke (+0,02 bis +0,29), weil Gehälter mit der Stärke sehr steil steigen · S · A? — eingeordnet in K-14 (Matthias 08.12.2026, E18): kein Fehler, sondern gewollte Mechanik – die steile Gehaltskurve entsteht am Markt und lenkt Geld oben in Staff und Räume (sportliche Ausgaben werden in Stärke je Euro verglichen). Offen als Messung nach der Baseline: Stärke je Euro für Kader, Trainerstab, Medizin, Räume je Liga (bisher nur Liga 1 gemessen) *(Claude)*
    - **O-28** Akademie zahlt sich in 6 Saisons nicht aus (Nachwuchs minimal +386 T€/Saison L1 ohne Stärkeverlust) · S · A? — eingeordnet in K-14 (Matthias 08.12.2026, E20): Messung über 6 Saisons nicht aussagekräftig (Jahrgang trägt erst nach 5–8 Jahren). Nach der Baseline messen: 12–15 Saisons, Testvereine auf festem Tabellenplatz, „Akademie minimal“ gegen „voll“; Ertrag = gespartes Gehalt plus Fanwirkung. Regel: zahlt sie sich bei keinem Verein innerhalb der längsten Geduld aus, Grundwerte ändern (Kosten oder Ausbeute), nicht die Rechnung; vorher B-10 beheben *(Claude)*
    - **I-16** Vertragsauflösung gegen Abfindung auch für den Manager · M · C ✓ — in P-09 gebaut (Notausgang emergencyRelease für KI und Manager); erledigt mit dem Deploy *(Matthias)*
  - **K-12** Oberfläche Gehaltsmarkt (P-08 Schritt 5): Forderung des Spielers mit zufälliger Streuung statt Marktwert, Hinweis nur mit guten/vielen Scouts und Sportdirektor; Markttrend in Worten; Eingaben Gehaltsverzicht und Notprogramm für den Manager; Tutorial/Handbuch · M · A? — wird mit K-14 zu „Oberfläche Wissen“ (Matthias 08.12.2026, E16/E17): Unschärfe nur bei echten Unbekannten, für KI und Manager gleich – Forderung und Markttrend wie geplant, dazu Zuschauernachfrage, Playoffs und Investitionsertrag als Spanne bzw. in Worten, Breite nach zuständigem Staff; gemeinsam mit der Wissensschicht in P-09 bauen; Größe neu schätzen; dabei beheben (Prüfbericht K-14, Befund 17): Der Marktpreis junger Spieler enthält das exakte verborgene Potenzial (market/valuation.ts, market/pricing.ts) – zwei gleich starke 19-Jährige mit unterschiedlicher Forderung verraten das Potenzial ohne Scouts; Zuschnitt (E49): Regeln ab P-09, die Oberfläche Wissen als Baustein 7 nach der Gesamtmessung, vor dem Deploy *(Claude)*
  - **K-15** Trade-offs im Betrieb: Geschäftsführer und Sponsorenmanager mit abnehmendem Ertrag über dem Ligaschnitt, Verwaltung als Versicherung (Pannen mit echten Folgen), Ausrüstung und Catering-Preisniveau so, dass Stufen etwa gleich viel kosten wie bringen · M · A? — entschieden (Matthias 08.12.2026, K-14 E47), Baustein 1 von P-09: drei Arten von Stufen – Ertrag (Vertrieb, Marketing, Fanbetreuung, Medien, Stadtmarketing, Online, Geschäftsführer, Sponsorenmanager; am Ligaschnitt kostet die nächste Stufe etwa, was sie bringt; Wahl nach Geduld), Versicherung (Verwaltung, Sicherheit; kostet im Mittel etwas mehr, als sie spart; Wahl nach Risikofreude), Sport (Reisen, Ausrüstung; Stärke je Euro) *(Claude)*
  - **O-29** Planabweichung der Abstiegskandidaten: Vereine mit Saisonziel Klassenerhalt liegen im Ist 4–6 % des Umsatzes unter der Hochrechnung (Liga 3 im Schnitt −2 %); ohne Zielüberschuss (E7) bleiben die Schwächsten dauerhaft unter der Untergrenze, Hauptquelle der Insolvenzen (1,2 je Welt und 10 Saisons, Ziel ≤ 1) · M · A? ⏸ Matthias — Ursache klären (Sponsorenboni pauschal 15 % für alle, Kosten der Playdowns nicht geplant); Entscheidung Matthias, keine Hilfsgröße ohne Rücksprache *(Claude)*
  - **B-07** Dauerkarten-Rabatt kostet immer Geld (Inhaber verdrängen Einzelkäufer 1:1, Playoffs gratis) · S · B ✓ — in P-09 gebaut (E48: Dauerkarten als Versicherung im Stresstest); erledigt mit dem Deploy *(Claude)*
  - **O-30** Liga 1: Einmalgeld findet bei vollem Kader keine Verwendung (Tausch entfällt nach E10), Rahmen nur zu 70–80 % genutzt, Konten wachsen weiter (Schleife S15, Messregel E19); Jahresüberschuss Liga 1 4,3 % über dem Zielband · M · B? ⏸ Matthias — Messregel E19 anwenden: Verwendung für Einmalgeld festlegen (z. B. Verlängerungen über Markt, Kaderbreite, Investitionen) – Entscheidung Matthias *(Claude)*
  - **I-42** Transfer-Insider #RinkMouse im Social-Feed: postet Gerüchte zu laufenden Verhandlungen und Marktbewegungen (Interessenten, Topclub im Rennen, Angebot nachgebessert, Favorit, „Entscheidung naht“, Verlängerungen, Auflösungen) – Infoquelle auch ohne starken Sportdirektor, wenn man aufpasst · M · B? — Idee Matthias 09.12.2026; mit den Feed-Meldungen in P-09 Baustein 7 bauen. Leitplanken (Matthias: „sollen Gerüchte bleiben“): nur auffällige Fälle (bekannte Spieler, viele Interessenten, Topclubs), keine Zahlen (Forderung, Gehalt), nur Tendenzen, liegt manchmal daneben, meldet verzögert; guter Sportdirektor bestätigt oder widerlegt (E16/E17: Staff bleibt die genaue Quelle). Feed bleibt rein darstellend (liest den Markt, ändert keine Werte) *(Claude)*

### Next

*– leer –*

### Nach R1

*– leer –*

## Tests & Kalibrierung

Beobachtungen hängen am Test, der sie misst. Reine Parameter-Kalibrierung geht direkt in die Umsetzung; Konzept nur bei Änderungen an Engine oder Oberfläche.

- **T-01** Balancing Block 0–1c: Kennzahl Jahresüberschuss, Spielberechnung (Tore, Kantersiege, Torhüter, Liga 2/3), Taktik-Paarungen · L · A ▶ — Würfeltabelle auf K-08 geeicht (07.12.2026: +1 Stärkepunkt L1/L2/L3 66,5/66,2/65,2 % Heimsieg); als Nächstes Wirtschaft/Saison sichten (3×6), dann Bestätigung 8×15, dann A-11 *(Claude (Kalibrierung))*
  - **O-06** Liga 1 zu torreich und zu einseitig (6,13 Tore statt 5,78; 10+ Tore 10,6 %) · A ✗ — – (Befund der alten Engine, durch K-08 überholt; neue Messung unter O-23, Matthias 07.12.2026) *(Claude (Kalibrierung))*
  - **O-07** Kennzahl Jahresüberschuss ohne Sommerbuchungen (1–2 Prozentpunkte zu hoch) · A ✔ — – (Labor misst den Jahresüberschuss jetzt aus der Abschlussbilanz inkl. Juni/Juli: Liga 1/2/3 eine Saison 3,9→2,2 / 6,5→3,3 / 11,2→9,7 %) *(Claude (Kalibrierung))*
  - **O-08** Torhüterstärke wirkt über xG hinaus nur schwach · S · A ✔ — – (Fangquote wie DEL: echt 2020/21–2024/25 Schnitt 90,7 %, 90./10. Perzentil 92,3 / 88,7 %; Liga 1 90,5 / 92,0 / 88,6 %; keine Änderung; Kennzahl svPct im Labor, Ziel 90,2–91,0 %) *(Claude (Kalibrierung))*
  - **O-09** Kantersiege 10+ Tore 8,5–9,3 % (Ziel ≤ 8) · S · A ✓ — Beobachtung im Spiel (Matthias 07.12.2026): Zielgröße 10+ Tore ≤ 7/8/8 % bleibt im Labor; Messung 11,3 / 6,5 / 8,6 %; keine Hilfsgröße, ggf. später über Fähigkeiten/Taktik *(Claude (Kalibrierung))*
  - **A-11** Übersicht für Matthias: Haupteinflussfaktoren auf das Spielergebnis und verständliche Erklärung, wie die Spielengine rechnet (Stand nach K-08) · S · A ✓ — erstellt (Matthias 07.12.2026); am Ende von T-01 auf den Stand nach der Kalibrierung bringen *(Claude (Kalibrierung))*
  - **O-19** Fähigkeiten wirken kaum: +10 % Tempo, Wendigkeit, Puckführung, Passen, Körperspiel ±1 Punkt Siegchance (nur Schussgenauigkeit +2,4) · A ✗ — – (Befund der alten Engine; K-08 rechnet über Einzelduelle, Wirkung der Fähigkeiten wird in A-11 neu gezeigt; Matthias 07.12.2026) *(Claude (Kalibrierung))*
  - **O-20** Taktiken sind feste Zu-/Abschläge (netFront +6, dump −4 Punkte), unabhängig von Spielertyp und Gegner; Stil-Rangfolge statt Stein-Papier-Schere · A ✗ — – (Befund der alten Engine; Taktiken in K-08 über Offensivpunkte/Schwellen je Taktik, Wirkung in A-11; Matthias 07.12.2026) *(Claude (Kalibrierung))*
  - **O-21** Defensive Fähigkeiten (Stellungsspiel, Stockcheck, Blocken, Antizipation) wirken im Standardspiel kaum (±1 Punkt je +10 %): Abwehr verhindert weder Chancen noch mindert sie deren Qualität · A ✗ — – (Befund der alten Engine; Abwehr wirkt in K-08 über Einzelduelle, Wirkung in A-11; Matthias 07.12.2026) *(Claude (Kalibrierung))*
  - **O-23** Liga 1 mit K-08: mehr klare Spiele und weniger Verlängerungen als im Prototyp (Ein-Tor 38 statt 42 %, 3+ 43 statt 38 %, OT 17 statt 20 %); Liga 2/3 im Ziel · S · A — Beobachtung im Spiel (Matthias 07.12.2026): Zielgrößen OT 20–25 %, Ein-Tor 41–47 %, 3+ 33–39 % bleiben im Labor; Messung L1 17,6 / 37,6 / 43,0 %; Stärkewirkung eingefroren (64–66 %), keine Hilfsgröße *(Claude (Kalibrierung))*
  - **O-10** Kalibrierung: klarer Favorit 70 %, Überzahlquote 16,4 % knapp unter Richtwert · B — Zielwert eingefroren (Matthias 07.12.2026): +1 Stärkepunkt 64–66 %, +3: 85–88 %; Messung 66,6/65,9/65,6 % – im Spiel beobachten, Duellschärfe nicht senken *(Claude (Kalibrierung))*
  - **O-22** Liga 3: zu viele Kantersiege (10+ Tore ≈ 12 % statt ≤ 8 %), unempfindlich gegen Spielstandseffekt, Duellschärfe und Kantersieg-Bremse · B — nach dem Bestätigungslauf untersuchen (vermutlich Stärkespreizung der Oberliga-Kader); Matthias: klare Kluft in der Oberliga ist in Ordnung *(Claude (Kalibrierung))*
  - **O-24** K-08 Statistik: Schussversuche (≈ 70 je Team) und Schüsse vorbei (≈ 26) deutlich höher als in echten Ligen; Tore, Schüsse aufs Tor und Blocks im Ziel · S · B ✔ — – (Zählung ab xG 0,075: 55 Versuche/30 Schüsse je Team wie NHL-Schnitt; Matthias 07.12.2026: so lassen) *(Claude (Kalibrierung))*
  - **O-25** Aufsteiger halten die Klasse: mit K-08 und P-06 beobachten; ggf. statt der Stufen 35/70 % niedrigere Sponsorenangebote mangels Ligahistorie · S · B — im Sichtungslauf Wirtschaft messen (promoSurvive) *(Claude (Kalibrierung))*

- **T-02** Balancing Block 2: Fitness und Verletzungen · M · A ⏸ T-01 — nach T-01 starten; vorher (nach Einbau K-08) Balancing-Plan für T-02 bis T-06 auf die neue Engine umschreiben und Matthias vorlegen: Würfel-Ergebnisse neu eichen, Ausgangsmessung Verletzungen/Ermüdung neu, Zielwerte und Läufe je Block (OK Matthias 06.12.2026) *(Claude (Kalibrierung))*
  - **O-14** Verletzungen je Team +1,8 seit Tagesschritt (Vorbereitungswochen trainiert) · A — ggf. Trainingsbelastung in der Vorbereitung senken *(Claude (Kalibrierung))*
  - **O-18** Testwelt Falkenstein: auffällig wenige Verletzte, Ursache ungeklärt · C — in T-02 kurz prüfen *(Claude (Kalibrierung))*

- **T-03** Balancing Block 3: Wirtschaft (Nachfrage, Überschüsse, Pleiten, Halle, Aufsteiger, Oberliga) · L · A ⏸ T-02 — nach T-02 starten *(Claude (Kalibrierung))*
  - **O-01** Überschüsse wachsen über die Jahre (Liga 2/3 nach 10 Saisons 4–5 % statt ≈ 2 %) · A — in T-03 messen *(Claude (Kalibrierung))*
  - **O-02** Sanierungsfälle und Insolvenzen zu hoch (7,9 je Sommer; Insolvenzen fast nur Liga 3, 4,6 je 10 Saisons, steigend von ≈ 1,8 auf ≈ 7,8) · A — K-13 (8 Welten × 12): Insolvenzen 0,2 je Welt und 10 Saisons (Null 0,8), alle in L3; Rest (lange Verschuldung) in K-14 beobachten *(Claude (Kalibrierung))*
  - **O-03** Nachfrage-Drift: Fanbasis wächst zu stark, Auslastung 93–95 % statt 82/78/72 % · A — Ursache suchen (Fanbasis bei voller Halle, Marketing, Komfort) *(Claude (Kalibrierung))*
  - **O-04** Stadion und KI-Bauverhalten: KI übernimmt nie eine Halle, baut nie neu; Unterhalt steigt · A — AI_VENUE und VENUE.UPKEEP_SHARE prüfen *(Claude (Kalibrierung))*
  - **O-05** Spielerstärke sinkt nach S-01/S-02 (Liga 1/2/3 −0,15/−0,20/−0,18) · A — Start-Ausstattung bzw. Unterhaltssatz prüfen *(Claude (Kalibrierung))*
  - **O-11** Aufsteiger hält Liga 2 nur 69 % (Ziel 70–90 %), Liga 1 73 % im Ziel · A — in T-03 (Block 3d) *(Claude (Kalibrierung))*
  - **O-12** Oberliga-Stärke steigt über 10 Saisons auf Ø 8,8 (Ziel 8,5–9, Drift ±0,5) · B — in T-03 (Block 3d) weiter beobachten *(Claude (Kalibrierung))*
  - **O-13** Liga 1 Saisonergebnis Ø 753 → 500 T€ nach Zeit-Paket · B — in T-03 nachmessen *(Claude (Kalibrierung))*
  - **O-15** Meistervielfalt Liga 1 sinkt (5,2 → 4,2 in 10 Saisons), Personalanteil Oberliga zu niedrig (48 %) · B — Hebel BUDGET_PLAN.PLAYOFF_CAUTION, RESERVE_* *(Claude (Kalibrierung))*
  - **O-16** Knappheitsmarkt: Spitzen-Torhüter fast immer +60 %, ausländische Feldspieler meist −15 % · B — in T-03 mitprüfen *(Claude (Kalibrierung))*
  - **O-17** Fansegmente: Wirkungsstärke (Nachfrage ±6 %, Dauerkarten ±25 %), Mäzen-Ausstieg · B — in T-03 mitprüfen *(Claude (Kalibrierung))*

- **T-04** Balancing Block 4: Investitionen, Strategie-Vergleich arm/mittel/reich · M · A ⏸ T-03 — Lauf über Nacht; danach Entscheidung Nachwuchs-Mindestbetrag der KI (COSTS.AI_YOUTH_FLOOR, bis dahin an) *(Claude (Kalibrierung))*
  - **A-06** Simulationsumgebung, Reste: Prüfung „nur Gehälter“, Strategie-Hebel Ticketpreise/Kaderpolitik, Knoten im Vereins-Rechner, data/lab nach packages/sim · M · A — in T-04 (Block 4) *(Claude (Kalibrierung))*
  - **A-07** Prüfskript Strategie: All-in erhöht Gehaltsrahmen selbst, 5 %-Regel greift nicht · S · A — beim nächsten Strategie-Lauf anpassen *(Claude (Kalibrierung))*

- **T-05** Balancing Block 5: Playtesting Saison + Sommer · M · A ⏸ T-04 — Matthias spielt; Eindrücke als O-Einträge *(Matthias)*

- **T-06** Balancing Block 6: Gesamtlauf aller Zielwerte (8 × 15), Deploy · M · A ⏸ T-05 — nach T-05 *(Claude (Kalibrierung))*

- **T-07** Zielwerte ergänzen: Jugend, Stadion, Ruhe im Verein, Auslandsmarkt · S · A — Zielwerte für Jugend und Stadion vor T-06; Ruhe/Ausland mit K-01/K-02 *(Claude)*

## Konzepte

### Prio A

- **K-01** Ruhe im Verein (Wert 1–100: Moral, Disziplin, Markt, Fanbasis) · L · A ⏸ T-03 — klären: Treiber, Wirkungsstärke, Anzeige, Verhältnis zu Fanstimmung/Vorstand, KI gleich behandeln; beim Konzept in mehrere Pakete aufteilen (OK Matthias) *(Matthias)*
  - **I-06** Mäzen-Events (seltene Wünsche, Laune des Mäzens) · M · A — mit K-01 konzipieren (Mäzen als Treiber für Ruhe/Unruhe) *(Matthias)*
  - **I-07** Spieler-Beziehungen und Events: versteckte Werte für Konflikte oder Harmonie mit Trainer, Vorstand, Fans, Mitspielern; daraus Zufallsereignisse und planbare Aktivitäten (Heimweh, Kabinenzoff, Formkrise …) · L · A — mit K-01 konzipieren; auf vorhandenen versteckten Werten (Professionalität, Anpassung) und Charakterzügen (Hitzkopf, Diva, Leader …) aufbauen *(Matthias)*
  - **I-21** Entwicklung der Charakterzüge (Züge verändern sich durch Konflikte oder Harmonie) · A — mit K-01 und I-07 konzipieren *(Matthias)*
  - **I-28** Umfeld des Vereins (nervös / entspannt …) als Einflussfaktor auf die Ruhe im Verein: hängt am Vereinstyp plus Zufall; ein hektisches Umfeld kann das Klima im Verein übersteigen (Vorbild: ruhiger Standort vs. Unruhe-Standort) · M · A — als Idee festgehalten; mit K-01 konzipieren *(Matthias)*
  - **I-29** Vertragsentscheidung der Spieler: Strahlkraft des Vereins (Erfolg, Stärke, Komfort, Anlagen, Stadion, Stadt, Finanzen) gegen Unruhe abwägen („toller Verein, aber Haifischbecken“) – ruhige kleine Vereine bekommen bessere Spieler günstiger · M · A — als Idee festgehalten; mit K-01 konzipieren – baut auf offerUtility auf (Sport, Fanbasis, Liga-Prestige, Glaubwürdigkeit sind schon drin, Unruhe fehlt) *(Matthias)*
- **K-02** Simulierte ausländische Ligen (Ausländer unter Vertrag, Wechsel per Ablöse/Klausel) · L · A — klären: Länder/Ligen, Vereinszahl, Stärke, Ablösen, Wechsel deutscher Spieler ins Ausland *(Matthias)*
  - **A-10** 'DE'-Literale auf homeNation umstellen · S · B — erster Schritt von K-02 *(Claude)*
- **K-03** Taktik-Oberfläche: Taktik-Training, Gegnertaktik im Live-Spiel, Wechsel in Pausen, Beherrschung als Stufe · M–L · A ⏸ T-01 — nach T-01 Block 1c Konzept abschließen (erst unter der Haube, dann Oberfläche als ein Paket) *(Matthias)*
  - **I-01** Spielertypen aus Attributen (Sniper, Spielmacher, Abwehrturm …), rein darstellend · M · A — mit K-03 konzipieren *(Matthias)*
  - **I-02** Tagesform sichtbar machen (Vorbericht, Ticker, Kommentar ohne Zahlen) · S–M · A — mit K-03 konzipieren *(Matthias)*
  - **A-16** Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil · M · B? ⏸ Matthias — Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon *(Claude)*
  - **A-17** K-08 Rest: KI-Trainer wählt Taktik je Sturmreihe nach Spielertypen (Prototyp LINE_TAC auto) und Training mit Über-/Unterzahl-Lerngruppen · M · B? — nach dem Deploy von K-08 mit A-16 (Oberfläche Taktik je Reihe) planen; Engine liest lineTactics schon *(Claude)*
- **K-16** KI-Trainer: Taktikwahl passend zum Kader (Spielertypen, Beherrschung, Gegner) – dritte Engine der KI bekommt Tiefe; zusammen mit K-03 Taktik-Oberfläche und I-39 weitere Leitlinien · M · A? ⏸ P-09 — nach P-09 konzipieren (Matthias 08.12.2026, K-14 E28); in P-09 bleibt der Trainer wie heute, nur Eiszeit für Junge nach Leitlinie Zeithorizont; Messung über Engine-Läufe *(Claude)*

### Prio B

- **K-04** Deadline Day (31.08.): eigener Bildschirm, Transfer-Ticker, Last-Minute-Anrufe, Panikmeter · M–L · B — Konzept steht (sommerpause-neu.md); Paket nach R1-Kern einplanen *(Matthias)*
- **K-05** Sponsoren auf Bande und Eis (Logos und Vorlagen liegen bereit) · M · B — Paket vor R1 einplanen (Logos liegen bereit) *(Matthias)*
- **K-11** Nachverhandlung (P-08 Schritt 4): Liegt der Marktwert über 30 % über dem Gehalt, verlangt der Spieler einen neuen Vertrag (ganzer Vertrag neu, Verlängerung möglich); Ablehnung → Vertrag bleibt, Moral sinkt; Manager wie KI · M · B? ⏸ P-09 — eingeordnet (Matthias 08.12.2026, K-14 E22): erst nach P-09 konzipieren, wenn die neue KI einmal geeicht ist; der Stresstest der Vereinsführung bekommt von Anfang an einen Platz für das Gehaltsrisiko *(Claude)*

## Ideen (noch keinem Konzept zugeordnet)

### Prio B

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| I-04 | Mali relativ zur Liga verschärfen (Raum weit unter Ligaschnitt) | B | S–M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | S-25 |
| I-05 | Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung | B | M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | S-04 |
| I-08 | Zuschauer und Stimmung im Live-Ticker (dabei LiveMatch zerlegen) | B | M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | L-04 |
| I-09 | Sponsoren mit Bedingungen | B | M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | W-06 |
| I-11 | Grafik: Wappen-Upload, Trikot-Vorlagen, Porträts in Listen, Sommerpause-Seiten, Datenwerkstatt | B | M | neu | bei Paketplanung nach T-03 einordnen | Matthias |  | G-04 |
| I-30 | Große Strafen im Spiel: 5-Minuten-Strafen, Spieldauer-Disziplinarstrafen (5 + Spieldauer), Sperren für Folgespiele; zusammen mit Verletzungen im Spiel | B |  | neu | bei Gelegenheit mit Verletzungen im Spiel als Konzept angehen (nach K-08) | Matthias |  |  |
| I-34 | Exit-Gespräche: Saisonstatistik des Spielers im Gespräch (Punkte, +/-, Corsi, Notenschnitt …) und Selbsteinschätzung des Spielers (Diva sieht sich besser, Talent mit mittelmäßiger Saison erwartet mehr von sich); je besser die Antwort die Selbsteinschätzung trifft, desto mehr Motivation, sonst Demotivation | B? | M | neu | Triage mit Matthias; dann Konzept (Selbsteinschätzung aus Leistung, Potenzial und Charakterzügen; Wirkung auf Moral; Anzeige der Statistik) | Matthias |  |  |

### Prio C

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| I-10 | Seitenleisten am Desktop (Tabelle, nächste Spiele) | C | M | neu | zurückgestellt; erst Woche-Seite neu bewerten (klären: Inhalte, Breite, einklappbar) | Matthias |  | T-10 |
| I-12 | Grundlage Admin-Editor (Events als Zod-Schema, Inhalte als JSON, Verletzungsarten als Katalog) | C | M–L | neu | Triage; Editor-Oberfläche danach (I-23) | Matthias |  | X-13 |
| I-13 | Noten-Liste in Statistiken mit Positionsfilter | C | S | neu | Triage | Matthias |  | L-09 |
| I-14 | Magazin „Eiszeit“ erweitern (Gerüchteküche, Lazarett, Leserbriefe, Interviews …) | C | M | neu | Triage | Matthias |  | L-08 |
| I-15 | Verletzung mitten im Spiel mit Ticker und Szene (Engine-Änderung) | C | M | neu | Triage | Matthias |  | L-05 |
| I-17 | Rivalitäten in der Datenwerkstatt | C |  | neu | Triage | Matthias |  | S-05 |
| I-18 | Testspiele und Turniere ausbauen | C |  | neu | Triage (Testspiel-Planer im Sommer gibt es schon) | Matthias |  | S-07 |
| I-19 | Mehrere Spielstände | C |  | neu | Triage | Matthias |  | S-08 |
| I-20 | Manager-Karriere mit Vereinswechsel | C |  | neu | Triage | Matthias |  | S-09 |
| I-22 | Sponsoren auf Ärmel und Helm, Texturen | C |  | neu | nach K-05 | Matthias |  | G-05 |
| I-23 | Entwickler-Editor für Parameter und Inhalte (außerhalb des Spiels) | C | L | neu | nach I-12; Ziel R-2 | Matthias |  | X-07 |
| I-24 | Pressekonferenz und Sommerpläne als Daten | C |  | neu | Triage | Matthias |  | E-04 |
| I-25 | Multiplayer: fester Takt, Co-Trainer nach Frist, Bereit-Knopf | C | L | neu | Ziel R-3; Vorarbeit: prepareMatchday, coachTalks, lastChance auf clubId umstellen | Matthias |  | X-05 |
| I-26 | App-Version: erst PWA, dann Tauri | C | L | neu | Ziel R-2 | Matthias |  | X-06 |
| I-27 | Mehrsprachigkeit | C | L | neu | Triage | Matthias |  | X-08 |
| I-35 | Eigenziele für spielergesteuerte Vereine (z. B. Wünsche des Mäzens wie Prestige) neben dem sportlichen Erfolg | C | M | neu | geparkt für später (Matthias 08.12.2026); die KI bekommt vorerst keine Eigenziele | Matthias |  |  |
| I-36 | Geschäftsführer verschiebt die Ausrichtung des KI-Vereins (Geduld, Risikofreude) als Person mit Werten; Kurswechsel mit Trägheit über 1–2 Saisons | C | M | neu | geparkt, nicht in der ersten Version der KI-Vereinsführung (Matthias 08.12.2026); nach P-09 neu bewerten | Matthias |  |  |
| I-37 | Jugend als Geschäft: hohe Ausbildungsentschädigungen und Abgänge ins Ausland (z. B. NHL); heute feste Tabelle 10–60 T€ und kein Weg ins Ausland | C | M | neu | geparkt, gekoppelt an K-02 ausländische Ligen (Matthias 08.12.2026); die erste KI-Version bewertet Jugend nur als Pipeline | Matthias | K-02 |  |
| I-38 | Neuanfang durch Personalwechsel: Verein unter Druck entlässt den Trainer (Abfindung, Eingespieltheit sinkt), das Vertrauen des Vorstands steigt einmalig; mögliches Instrument unter einem Auftrag des Vorstands („neuer Impuls“) | C | M | neu | geparkt für später (Matthias 08.12.2026); Risiko Tausch Vertrauen gegen Geld, nach P-09 neu bewerten | Matthias |  |  |
| I-39 | Weitere Leitlinien der KI für die sportliche Planung: Spielertyp und Taktik-Passung, Ausländerstrategie, Eigengewächs-Quote, Staff-Schwerpunkt | C | M | neu | Erweiterung für später (Matthias 08.12.2026), erst nach der ersten Eichung der vier Leitlinien aus K-14; zusammen mit K-16 (KI-Trainer) und K-03 planen | Matthias |  |  |
| I-33 | Sound bei Momentum-Phasen und Auszeiten im Live-Spiel (Rest von I-31) | C? | S | neu | Sounds auswählen (Projekt sound-liste.md), dann in web/sound.ts anbinden | Matthias |  |  |
| I-40 | Nebenleistungen nach Lebensphase bewerten: z. B. Wohnung eher für junge Spieler interessant, Kita eher für Spieler in den 30ern; macht Verhandlungen abwechslungsreicher (heute: Wohnung/Flüge für Ausländer, Familienpaket für Spieler mit Familie ab 27) | C? | S | neu | Idee Matthias 08.12.2026 aus K-14 (E15 Klauseln nach Alter); mit der neuen Kaderplanung oder K-12 einplanen | Matthias |  |  |
| I-41 | Betriebsbereiche zusammenlegen: mehrere der zehn Bereiche der Geschäftsstelle zu wenigen Bereichen bündeln, passend zu den drei Arten von Stufen (Ertrag, Versicherung, Sport) | C? | M | neu | Idee aus der Detailrunde K-14 (08.12.2026, E47); nach P-09 bewerten, wenn die Stufen geeicht sind | Matthias |  |  |

## Bugs & Anpassungen (noch keinem Paket zugeordnet)

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| A-03 | Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) | C | S | neu | zurückgestellt (Matthias 06.12.2026), aus P-05 genommen; Einbau, sobald Bilder da | Claude | Matthias | G-07 |
| A-05 | Sound-Paket 2 | C | S | neu | Sounds erzeugen (zurückgestellt; Liste und Prompts erst auf Zuruf); Einbau über sound.ts | Matthias | Matthias | G-03 |
| A-08 | Feste Zahlen aus Engine, Entwicklung, Spielerpräferenzen, Training, Weltgenerator nach config/ | C | M | neu | nur nebenbei, wenn der Wert ohnehin angefasst wird | Claude |  | X-04 |
| A-09 | Zerlegen von LiveMatch, Matchday, narrator.read; Programm in Teilen laden; Feld investments.marketing streichen | C | M | neu | jeweils mit dem passenden Paket | Claude |  | X-17 |

## Beobachtungen ohne Test

*– keine –*

## Wartet auf Matthias

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| O-29 | Planabweichung der Abstiegskandidaten: Vereine mit Saisonziel Klassenerhalt liegen im Ist 4–6 % des Umsatzes unter der Hochrechnung (Liga 3 im Schnitt −2 %); ohne Zielüberschuss (E7) bleiben die Schwächsten dauerhaft unter der Untergrenze, Hauptquelle der Insolvenzen (1,2 je Welt und 10 Saisons, Ziel ≤ 1) | A? | M | neu | Ursache klären (Sponsorenboni pauschal 15 % für alle, Kosten der Playdowns nicht geplant); Entscheidung Matthias, keine Hilfsgröße ohne Rücksprache | Claude | Matthias |  |
| A-16 | Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil | B? | M | neu | Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon | Claude | Matthias |  |
| O-30 | Liga 1: Einmalgeld findet bei vollem Kader keine Verwendung (Tausch entfällt nach E10), Rahmen nur zu 70–80 % genutzt, Konten wachsen weiter (Schleife S15, Messregel E19); Jahresüberschuss Liga 1 4,3 % über dem Zielband | B? | M | neu | Messregel E19 anwenden: Verwendung für Einmalgeld festlegen (z. B. Verlängerungen über Markt, Kaderbreite, Investitionen) – Entscheidung Matthias | Claude | Matthias |  |
| I-34 | Exit-Gespräche: Saisonstatistik des Spielers im Gespräch (Punkte, +/-, Corsi, Notenschnitt …) und Selbsteinschätzung des Spielers (Diva sieht sich besser, Talent mit mittelmäßiger Saison erwartet mehr von sich); je besser die Antwort die Selbsteinschätzung trifft, desto mehr Motivation, sonst Demotivation | B? | M | neu | Triage mit Matthias; dann Konzept (Selbsteinschätzung aus Leistung, Potenzial und Charakterzügen; Wirkung auf Moral; Anzeige der Statistik) | Matthias |  |  |
| A-03 | Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) | C | S | neu | zurückgestellt (Matthias 06.12.2026), aus P-05 genommen; Einbau, sobald Bilder da | Claude | Matthias | G-07 |
| A-05 | Sound-Paket 2 | C | S | neu | Sounds erzeugen (zurückgestellt; Liste und Prompts erst auf Zuruf); Einbau über sound.ts | Matthias | Matthias | G-03 |
| I-33 | Sound bei Momentum-Phasen und Auszeiten im Live-Spiel (Rest von I-31) | C? | S | neu | Sounds auswählen (Projekt sound-liste.md), dann in web/sound.ts anbinden | Matthias |  |  |
| I-40 | Nebenleistungen nach Lebensphase bewerten: z. B. Wohnung eher für junge Spieler interessant, Kita eher für Spieler in den 30ern; macht Verhandlungen abwechslungsreicher (heute: Wohnung/Flüge für Ausländer, Familienpaket für Spieler mit Familie ab 27) | C? | S | neu | Idee Matthias 08.12.2026 aus K-14 (E15 Klauseln nach Alter); mit der neuen Kaderplanung oder K-12 einplanen | Matthias |  |  |
| I-41 | Betriebsbereiche zusammenlegen: mehrere der zehn Bereiche der Geschäftsstelle zu wenigen Bereichen bündeln, passend zu den drei Arten von Stufen (Ertrag, Versicherung, Sport) | C? | M | neu | Idee aus der Detailrunde K-14 (08.12.2026, E47); nach P-09 bewerten, wenn die Stufen geeicht sind | Matthias |  |  |

## Erledigt (letzte Pakete, Details im CHANGELOG)

- **P-04** Kleinigkeiten 1 (2026-12-04)
- **P-05** Kleinigkeiten 2 (Sammelpaket, ab 5–6 Themen ein Zweig, ein Deploy) (2026-12-07)
- **P-06** Wirtschaft auf realen Daten: Etat nur noch Planungsgrundlage, Hilfsgrößen ersetzt (Grundprinzipien Wirtschaft 07.12.2026) (2026-12-07)
- **P-07** GuV nach Kostenarten: Ist, Hochrechnung, Plan und Vorjahr je Posten und Kostenart (2026-12-07)
- **P-08** Gehaltsmarkt (K-09) und Wirtschaft der unteren Liga: Marktpreise je Segment, Außenoption und Abgang, KI am Markt, Sanierungshebel, Ausgabenmanagement der KI (2026-12-08)
