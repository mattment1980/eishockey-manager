# T-12 Aktionsliste (nach P-12)

Handlungsbedarf aus der Engine-Vollprüfung (`docs/engine-vollpruefung.md`). Matthias entscheidet je Punkt: **rein** (wird nach P-12 umgesetzt), **raus** (bleibt, wie es ist) oder **später**. Erst mit „rein“ wird ein Punkt Teil der Umsetzung; bis dahin ändert die Prüfung nichts am Spiel. Die Liste wächst mit jeder Phase, die Nummern folgen der Befundtabelle (B1, B2, …).

| Nr. | Phase | Schwere | Kurz | Vorschlag der Prüfung | Aufwand | Folgen / Nachmessen | Empfehlung | Entscheidung Matthias |
|---|---|---|---|---|---|---|---|---|
| B1 | 1 | wichtig | Schüsse aufs leere Tor werden zu 57–58 % „gehalten“ | Schuss aufs Tor bei gezogenem Torhüter = Tor (vorbei/geblockt bleibt möglich) | S | ≈ +0,4 Tore je Spiel ohne Gegenmaßnahme; `PULL1/PULL2/EN_*` und Tore neu messen | rein | **rein** (13.12.2026) |
| B2 | 1 | wichtig | Teamklima wird berechnet, aber im Spiel nie gelesen (Überbleibsel vor K-08; Wirkung läuft seit P-22 über die Moral) | Übergabe `climate` in `flow/matchday.ts` streichen; falschen Satz „Das Klima verschiebt die Tagesform …“ in der Kabine (`Locker.tsx`) entfernen; Klima-Balken ersetzt P-12 durch die Kabinenstimmung | XS | keine Wirkung auf das Spiel; P-12 informiert (Bauanleitung, Hinweis bei b1) | rein | **rein** (13.12.2026) |
| B3 | 1 | wichtig | Trainer-Disziplin und Matchup-Stärke wirken nicht (Oberfläche verspricht „weniger Strafen“) | (a) beide wirken lassen: Disziplin des Cheftrainers → Strafwahrscheinlichkeit; Zug „Disziplinfanatiker“ nur einmal (Cheftrainer wie heute über `K08.DISZ_COACH`, übriger Stab eigener kleinerer Wert); Matchup-Stärke als Zuschlag auf `K08.MU_HOME`/`MU_AWAY`; alle Zahlen (heute 1,08 / 0,016 / 0,88 in `flow/matchday.ts`) nach `config/` | S | Strafniveau je Liga nachmessen; Matchup-Stärke wirkt nur für Manager (KI nutzt keine Matchups) | rein | **rein, Option (a)** (13.12.2026) |
| B4 | 1 | klein | Tote Stellschrauben (`AST_FILL`, `CHECK_BONUS`, `OT_STYLE` vorsichtig/offensiv, `OT_STYLE_OPP`) | streichen oder Weg schaffen (z. B. Verlängerungsstil als Taktikfeld) | XS | keine | rein (streichen) | **rein, Option (a)**: alle vier streichen samt totem Code; Verlängerungsstil als Idee I-52 im Backlog (13.12.2026) |
| B5 | 1 | klein | Spieluhr läuft über das Drittelende (Median +3 s, max. +33 s); vermutlich zählen dabei auch Tore nach der Sirene | (a) Szene endet mit der Uhr: Zeit am Drittelende kappen, nach 20:00 zählt nichts mehr | XS | mit B1 gemeinsam nachmessen (Schlussphase, Tore ins leere Tor, Tank); vorher zählen, wie viele Tore heute nach Ablauf fallen | rein | **rein, Option (a)** (13.12.2026) |
| B6 | 1 | klein | Paraden ≠ Schüsse aufs Tor; Tore ins leere Tor ohne Schuss | mit B1; Tore ins leere Tor als Schuss zählen | XS | keine | rein (mit B1) | offen |
| B7 | 1 | klein | Ligaformat (Verlängerung, Penaltyschießen) wird nicht gelesen | Engine liest das Format, `K08.OT_MIN` entfällt | S | heute ohne Folge; nötig vor weiteren Ländern | später | offen |
| B8 | 1 | klein | weniger als 4 Reihen → Absturz statt Meldung | Prüfung am Eingang der Engine | XS | keine (Eingabeweg in Phase 5) | rein | offen |
| B9 | 1 | klein | Tank fällt bei Fitness 0 unter 0 | Tank bei 0 begrenzen | XS | erst prüfen, ob Fitness 0 erreichbar ist (Phase 6) | nach Phase 6 | offen |
| B10 | 1 | klein | Stempel der Würfeltabelle ohne `k08.ts`, `playerState.ts`, `condition.ts` | Dateien in den Stempel aufnehmen | XS | öfter neu eichen (2–5 min) | rein | offen |
| B11 | 1 | klein | Inventur übersieht 96 Stellschrauben (Taktik-Tabellen, Schalter) | Tabellen mit klein geschriebenen Schlüsseln mitzählen | XS | keine | rein | offen |

Aufwand: XS < 1 h · S halber Tag · M ein Tag · L mehrere Tage.
