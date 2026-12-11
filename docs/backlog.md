# Backlog – Übersicht

> **Automatisch erzeugt** aus `docs/backlog.csv` mit `node docs/backlog.mjs` (2026-12-11). Nicht von Hand ändern – Änderungen nur in der CSV. Wer gerade woran arbeitet: `docs/arbeitsstand.md`.

Zeichen: ▶ in Bearbeitung · ✓ Phase erledigt · ⏸ blockiert durch · Prio A = für R1 nötig, B = für R1 schön, C = später, „?“ = Vorschlag, noch nicht bestätigt. Nächste freie Kennungen: R-4, P-24, K-19, I-44, B-15, A-34, O-47, T-12.

## Releases

- **R-1** Tester-Version: Einzelspieler komplett, ausbalanciert, Spielstände wieder migriert · A ▶ — Balancing-Runde abschließen, dann Umfang R1 festlegen *(Matthias)*
- **R-2** App / Offline-Version (PWA, dann Tauri) · C — nach R1 planen *(Matthias)*
- **R-3** Multiplayer (Server, Accounts, private Ligen) · C — nach R2 planen *(Matthias)*

## Aktivitäten (Pakete)

### Now

- **P-21** K-18 fertigstellen: Befunde der Teststrategie T-10 beheben (erst technisch, dann Vereinswirtschaft, dann Jugend), danach Deploy von K-18 Stufe 1 + 2; anschließend P-10 Architektur · L · A ▶ — Reihenfolge Matthias 11.12.2026 (neu): erledigt B-11, B-12, B-13 → technisch B-14, A-30 (nur Investitionsstufe Nachwuchs) → Wirtschaft O-30 (O-35 → P-23) → Jugend O-36, O-37, O-38, O-39, O-40, O-41 → A-31 (nur wenn für Stufe G nötig) → T-11 (Tests, Manager-Gegenprobe) → Bestätigung T-10 Stufe G mit neuer Fingerabdruck-Basis → Deploy auf „Deploy“ → P-10 Architektur; Engine-Befunde in P-22 (Taktik O-43 in P-11) *(Claude)*
  - **T-10** Teststrategie K-18 (Projekt k18-teststrategie.md): Stufe 0–E erledigt (Haltepunkte 1–3), offen Stufe F (Einstellen) und G (Bestätigung 8 × 15, neue Grundlage inkl. Fingerabdruck nach Entfernen von AI_YOUTH_FLOOR) · L · A ✓ — Stufe F entlang der Einträge in P-21, je Änderung Freigabe Matthias; dann Stufe G *(Claude)*
  - **B-11** Fünf Markt-Stellschrauben ohne jede Wirkung im Labor (DIRECTOR.AI_BLUR, AI_BLUR_CUT, MARKET_PRICE.REVERT, FREE_AGENTS.LEAVE_WEEK, SCARCITY.MAX): Ergebnis bitgleich mit der Basis – tot oder Überschreibung greift nicht (Messintegrität) · S · A ✔ — erledigt 11.12.2026 (Zweig k18-stufe2, d3eb1b4): Überbleibsel entfernt, Wächter tests/totercode.test.ts; Freigabe Matthias *(Claude)*
  - **T-11** Testlücken: P-09 E25, E28, E37, E45 a/b/d ohne Test; Kennzahl „Herkunft der Pflichtspieler beim Partner“ fehlt; Manager-Gegenprobe (Exploits, T-10 B6) nicht gerechnet · M · A — Tests ergänzen, Manager-Gegenprobe vor dem Deploy *(Claude)*
  - **B-12** Rund ein Viertel der KI-Angebote scheitert in submitOffer als „invalid“, bevor der Spieler antwortet (Rechenlast, mögliche Logiklücke) · S · A ✔ — – (freigegeben Matthias 11.12.2026; Commit 078f187 im Zweig k18-stufe2; Nebenwirkung Vorvertrag → A-32) *(Claude)*
  - **B-13** Eskalationsstufe ohne Hysterese: wird monatlich neu bestimmt, steigt und fällt in derselben Saison (Liga 3: 40 % der Vereine); jeder Wechsel löst Maßnahmen aus · S–M · A ✔ — – (freigegeben Matthias 11.12.2026; Commit 3398fea im Zweig k18-stufe2; Wirkung in T-10 Stufe G prüfen: Anteil Stufe 1, Verweildauer, Polsteraufbau, Insolvenzen Liga 3) *(Claude)*
  - **K-18** U23-Regel und Förderlizenz (Matthias 09.12.2026: „will ich“, hohe Priorität, als Nächstes nach T-08): Plätze für junge deutsche Spieler auf dem Spielbericht nach Vorbild DEL (16 reguläre Feldspieler + 2 Torhüter + 3 U23) bzw. DEL2 (höchstens 15 reguläre Lizenzen, Plätze 18/19 für U21-Förderspieler); Förderlizenz: Talente unter Vertrag beim Ausbildungsverein spielen beim Kooperationspartner einer tieferen Liga (nur nach unten). Ziel: junge Deutsche am Markt knapp und wertvoll, Akademie lohnt sich, Lücke beim Übertritt (17 → Profi) schließt sich, Strategie „nur Gehälter“ verliert ihren Reiz. In zwei Stufen: (1) Jugendökonomie – U23 machen einen Unterschied, gute sind rar; (2) eigene Jugend – Förderlizenz, Ausbildungsentschädigung, Akademie-Ausbau nach Ertrag · XL · A ▶ — Stufe 1 + 2 gebaut auf k18-stufe2 (nicht online); T-10 Stufe 0–E erledigt, AI_YOUTH_FLOOR entfernt; Befunde in P-21 beheben, dann Deploy auf „Deploy“ *(Claude)*
    - **O-33** K-18: Drei Reihen kosten in der Engine wenig (gegen vier Reihen 46,8 / 48,0 / 48,4 % Siege in Liga 1/2/3 = 0,10–0,18 Stärkepunkte; im Saison-Lauf kein Nachteil messbar). Ein Platzhalter der Akademie in der vierten Reihe ist in Liga 1 schwächer als drei Reihen – solange die Strafe 0 ist, steht ein Verein unter dem Mindeststandard sportlich nicht schlechter da; „nur Gehälter“ bleibt im Strategie-Lauf vorn (Liga 2 rund 6 Plätze) · M · A? — Matthias 10.12.: Strafe je Liga (Start 300 T€ / 100 T€) und Stufe 2 (Entschädigung, Ausbau nach Ertrag, Grundwerte); im Lauf 8 × 15 der Stufe 2 prüfen *(Claude)*
    - **O-34** K-18 Sichtung (3 × 6, gewürfelt): Liga 3 mit K-18 etwas mehr Vereine in Eskalationsstufe 2 (6,1 gegen 5,4) und mehr Transfersperren (1,8 gegen 0,3 %); Aufsteiger hält die Klasse in Liga 1 nur 33 % (5 von 15, mit Abgang 19: 60 % – vermutlich Rauschen) · S · B? — im Lauf 8 × 15 der Stufe 2 (Stand „Stufe-2-Schalter aus“) bestätigen; Gegenprobe mit K18.SEASON_AGE aus *(Claude)*
  - **O-36** Akademie trägt sich nicht: Ertrag 3–7 % der Kosten (mit Pflichtwert und Strafe 50–70 %); YIELD_UP greift nie, YIELD_DOWN erhöht Insolvenzen (1 → 3 je Welt) · M · A ✔ — – (freigegeben Matthias 11.12.2026; Commits 5fbcf73, 0824347 im Zweig k18-stufe2: Nachwuchsförderung der Liga, Sterne je Liga; Wirkung in T-10 Stufe G prüfen) *(Claude)*
  - **O-37** Übernahme-Bewertung der KI: abgelehnte Eigengewächse („Wert unter Kosten“) spielen anderswo so viel wie übernommene; Wertansatz sagt Einsätze nicht voraus · S · A ✔ — – (freigegeben Matthias 11.12.2026; Commit 16d8e6a im Zweig k18-stufe2: Erwartungswert, Horizont bis U23, Eiszeit-Anteil der Förderung; Wirkung in T-10 Stufe G prüfen; D „Kader voll“ → O-40) *(Claude)*
  - **O-38** Entschädigung und Strafe: Entschädigung neben dem Erstverhandlungsrecht fast wirkungslos (D1/D3); Tabelle steigt mit dem Alter (Richtung offen); Strafe ≈ doppelte Ersparnis, in Liga 1 praktisch nie fällig · S · A ✔ — – (freigegeben Matthias 11.12.2026; Commit 6cd25c8 im Zweig k18-stufe2: Entschädigung auch für Vereinslose beim ersten Wechsel; Wirkung in T-10 Stufe G prüfen) *(Matthias)*
  - **O-39** Junge Deutsche nur über den Pflichtwert gefragt (Spitzengruppe Liga 1: 9–14 % → 39–61 %); gezielte Käufe für den Zielbestand scheitern am Budget (215 Absagen gegen 2 Abschlüsse je Welt und Saison) · S · A ✔ — – (freigegeben Matthias 11.12.2026; Commit b5c9cc4 im Zweig k18-stufe2: Nachfrage über Pflichtwert bleibt, Kaufschleife „Zielbestand jung“ entfernt; Erfüllung der Pflicht in T-10 Stufe G prüfen) *(Claude)*
  - **O-40** Kooperation: 59 % der Förderspieler werden zurückgerufen (meist Sept.–Dez.); Liga 2 → 3 fast immer abgelehnt; Eiszeit-Zusage „top“ nie; dazu O-37 D: Talent bei vollem Kader halten (Platz eines schwächeren älteren Spielers mit auslaufendem Vertrag oder Förderlizenz beim Partner) · M · A ✔ — – (freigegeben Matthias 11.12.2026; Commit e12857b im Zweig k18-stufe2: Rückruf mit Abstand, Gehaltsanteil nach Gehaltsniveau, „top“, Talent per Förderlizenz; Wirkung in T-10 Stufe G prüfen) *(Claude)*
  - **B-14** Gehaltsforderung junger Spieler nicht monoton: stärker → bis 4 % weniger (Potenzialzuschlag hängt an Potenzial − Stärke) · S · B ✔ — – (freigegeben Matthias 11.12.2026; Commit bc169a0 im Zweig k18-stufe2; Variante B': Zuschlag im Verhältnis der Segmentpreise) *(Claude)*
  - **A-31** Lücken im Messwerkzeug: Standbilder ohne Zuschauerdaten der Vorsaison; Spiel-Labor kann Sturm/Abwehr/Tiefe, Chemie, Eingespieltheit nicht getrennt ändern; Saisonstatistik führt einen Spieler nur bei einem Verein (Förderspieler) · S · B — bei Bedarf in Stufe F ergänzen *(Claude)*
  - **O-41** Nie gewählte Optionen der KI: Hallenkauf, Neubau, Presse 3, Medienteam/Onlineshop „pro“, Akademie-Schwerpunkt und -Breite, Taktik d2d/carry/fair · S · B ▶ — Schritt 1–2: Situation und Ursache *(Matthias)*
  - **O-30** Liga 1: Einmalgeld findet bei vollem Kader keine Verwendung (Tausch entfällt nach E10), Rahmen nur zu 70–80 % genutzt, Konten wachsen weiter (Schleife S15, Messregel E19); Jahresüberschuss Liga 1 4,3 % über dem Zielband · M · B? ✔ — – (freigegeben Matthias 11.12.2026; Commit 4e04d35 im Zweig k18-stufe2: B Einmalgeld trägt Mehrjahresverträge, D Catering-Planung lernt; Wirkung in T-10 Stufe G prüfen; Rest → I-43, P-23) *(Claude)*

### Next

- **P-10** Aufräumen: Architektur- und Code-Review (Review 5), Code-Bereinigung, alte Strukturen und toten Code entfernen, Doku und Prüfskripte ausmisten – reine Umbauten, Fingerabdruck bleibt gleich · M–L · A? — Wunsch Matthias 09.12.2026; Umfang beim Start mit Matthias festlegen: erst Review mit Messwerten (wie architektur-review-4), dann Liste der Umbauten zur Freigabe; Zeitpunkt vor dem Gesamtlauf T-06 *(Claude)*
  - **A-30** Toter Code und tote Stellschrauben: 38 ungelesene Stellschrauben (docs/t10-inventur.md), aiBusinessChoice-Aufruf in economy.ts mit && false, Investitionsstufe Nachwuchs ohne Kosten und fast ohne Wirkung · S · B ✓ — Teil P-21 erledigt (Investitionsstufe Nachwuchs/Marketing entfernt, Commit 63607e1, freigegeben Matthias 11.12.2026); Rest (tote Stellschrauben laut docs/t10-inventur.md, aiBusinessChoice mit && false) in P-10 *(Claude)*
  - **A-08** Feste Zahlen aus Engine, Entwicklung, Spielerpräferenzen, Training, Weltgenerator nach config/ · M · C — im Aufräum-Paket P-10 (Matthias 09.12.2026) *(Claude)*
  - **A-09** Zerlegen von LiveMatch, Matchday, narrator.read; Programm in Teilen laden; Feld investments.marketing streichen · M · C — im Aufräum-Paket P-10 (Matthias 09.12.2026) *(Claude)*
- **P-22** Engine-Feinschliff nach T-10: Torflut (10+-Tore-Spiele), Verlängerungen, klare Siege in Liga 3, Gewicht von Fitness und Torhüter, Würfeltabelle neu eichen · M · B? — nach P-21 und P-10; Triage mit Matthias, Bezug zu A-28/A-29 (Moral, Form) in P-12 *(Claude)*
  - **O-42** Engine: Spiele mit 10+ Toren zu häufig (Liga 1 9,4 %, Liga 3 10,4 %), Verlängerungen knapp unter Ziel, Liga 3 zu viele klare Siege (T-10 C1) · S · B — im Engine-Paket P-22 *(Claude)*
  - **O-44** Engine: Fitness sehr stark (80 statt 97 → −13 Punkte), Torhüter wirkt schwächer als teamStrength annimmt (unsicher); Moral siehe A-28 (T-10 C2/C5) · S · B — mit A-28/A-29 *(Claude)*
  - **O-45** Würfeltabelle macht die Liga ausgeglichener als die Engine (Top 4 gegen Bottom 4 78 statt 87 %; T-10 C6, kleine Stichprobe) · S · C — nach Engine-Änderungen neu eichen *(Claude)*
- **P-11** Taktik & KI-Trainer: Taktik-Oberfläche (K-03) und KI-Trainer (K-16) · L · A — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-03** Taktik-Oberfläche: Taktik-Training, Gegnertaktik im Live-Spiel, Wechsel in Pausen, Beherrschung als Stufe · M–L · A — Konzept abschließen (erst unter der Haube, dann Oberfläche als ein Paket); T-01 entfernt (Matthias 09.12.2026) *(Matthias)*
    - **I-01** Spielertypen aus Attributen (Sniper, Spielmacher, Abwehrturm …), rein darstellend · M · A — mit K-03 konzipieren *(Matthias)*
    - **I-02** Tagesform sichtbar machen (Vorbericht, Ticker, Kommentar ohne Zahlen) · S–M · A — mit K-03 konzipieren *(Matthias)*
    - **A-16** Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil · M · B? ⏸ Matthias — Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon *(Claude)*
    - **A-17** K-08 Rest: KI-Trainer wählt Taktik je Sturmreihe nach Spielertypen (Prototyp LINE_TAC auto) und Training mit Über-/Unterzahl-Lerngruppen · M · B? — nach dem Deploy von K-08 mit A-16 (Oberfläche Taktik je Reihe) planen; Engine liest lineTactics schon *(Claude)*
  - **K-16** KI-Trainer: Taktikwahl passend zum Kader (Spielertypen, Beherrschung, Gegner) – dritte Engine der KI bekommt Tiefe; zusammen mit K-03 Taktik-Oberfläche und I-39 weitere Leitlinien · M · A? ⏸ P-09 — nach P-09 konzipieren (Matthias 08.12.2026, K-14 E28); in P-09 bleibt der Trainer wie heute, nur Eiszeit für Junge nach Leitlinie Zeithorizont; Messung über Engine-Läufe *(Claude)*
    - **I-39** Weitere Leitlinien der KI für die sportliche Planung: Spielertyp und Taktik-Passung, Ausländerstrategie, Eigengewächs-Quote, Staff-Schwerpunkt · M · C — Erweiterung für später (Matthias 08.12.2026), erst nach der ersten Eichung der vier Leitlinien aus K-14; zusammen mit K-16 (KI-Trainer) und K-03 planen *(Matthias)*
  - **O-43** Engine: mehrere Taktiken klar besser als der Standard (Tempo langsam +4,3, Angriff vor dem Tor +3,5, aggressives Forechecking +3,3 Punkte …), zusammen vermutlich dominant (T-10 C4) · S · B — mit K-03/K-16 (Taktik-Paket P-11); Saison-Müdigkeit mitmessen *(Claude)*
- **P-12** Ruhe im Verein (K-01): Moral, Disziplin, Umfeld, Beziehungen, Mäzen · L · A — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-01** Ruhe im Verein (Wert 1–100: Moral, Disziplin, Markt, Fanbasis) · L · A ⏸ T-08 — klären: Treiber, Wirkungsstärke, Anzeige, Verhältnis zu Fanstimmung/Vorstand, KI gleich behandeln; beim Konzept in mehrere Pakete aufteilen (OK Matthias) *(Matthias)*
    - **I-06** Mäzen-Events (seltene Wünsche, Laune des Mäzens) · M · A — mit K-01 konzipieren (Mäzen als Treiber für Ruhe/Unruhe) *(Matthias)*
    - **I-07** Spieler-Beziehungen und Events: versteckte Werte für Konflikte oder Harmonie mit Trainer, Vorstand, Fans, Mitspielern; daraus Zufallsereignisse und planbare Aktivitäten (Heimweh, Kabinenzoff, Formkrise …) · L · A — mit K-01 konzipieren; auf vorhandenen versteckten Werten (Professionalität, Anpassung) und Charakterzügen (Hitzkopf, Diva, Leader …) aufbauen *(Matthias)*
    - **I-21** Entwicklung der Charakterzüge (Züge verändern sich durch Konflikte oder Harmonie) · A — mit K-01 und I-07 konzipieren *(Matthias)*
    - **I-28** Umfeld des Vereins (nervös / entspannt …) als Einflussfaktor auf die Ruhe im Verein: hängt am Vereinstyp plus Zufall; ein hektisches Umfeld kann das Klima im Verein übersteigen (Vorbild: ruhiger Standort vs. Unruhe-Standort) · M · A — als Idee festgehalten; mit K-01 konzipieren *(Matthias)*
    - **A-28** Moral im Spiel deutlich stärker verankern: heute wirkt in der K-08-Engine nur der Mannschaftsschnitt, nur bei Rückstand/Unterzahl/gegen Stärkere (MORALE_K 0,05 je Lage, max. ±0,15) plus Außenseiter-Bonus (MOR_UD bis +0,10); keine Wirkung auf einzelne Spieler. Dazu Unstimmigkeit beheben: automatische Aufstellung bewertet Moral über effectiveRating (alte classic-Formel MORALE_EFFECT), obwohl sie im Spiel so nicht wirkt · M · A — Wunsch Matthias 10.12.2026: Moral soll deutlich größere Rolle spielen, zusammen mit Ruhe im Verein und Spieler-Beziehungen (I-07) konzipieren; Wirkung je Spieler und je Lage, Zusammenspiel mit Form, Chemie, Leader und Stärke bewusst abwägen (Gesamtsystem); Engine-Änderung → simlab eichen und Würfeltabelle (A-27) neu *(Claude)*
    - **I-29** Vertragsentscheidung der Spieler: Strahlkraft des Vereins (Erfolg, Stärke, Komfort, Anlagen, Stadion, Stadt, Finanzen) gegen Unruhe abwägen („toller Verein, aber Haifischbecken“) – ruhige kleine Vereine bekommen bessere Spieler günstiger · M · A — als Idee festgehalten; mit K-01 konzipieren – baut auf offerUtility auf (Sport, Fanbasis, Liga-Prestige, Glaubwürdigkeit sind schon drin, Unruhe fehlt) *(Matthias)*
    - **A-29** Form im Spiel neu abstimmen, zusammen mit A-28 (Moral) als Mischung: heute wirkt Spielerform nur als ±4 % auf alle Werte (FORM_K), Teamtagesform rein zufällig (FORM_SD 0,1, GFORM_SD 0,15); Torhüterform wird berechnet und angezeigt, wirkt in K-08 aber nicht; Teamklima (CLIMATE_FORM) wirkte nur in der alten Engine; Form verstärkt sich selbst (Leistung → Form → Leistung, gebremst durch Zug zur Mitte 10 % und Deckel 10/90) · M · A — Wunsch Matthias 10.12.2026: mit A-28 im Paket P-12 eine Mischung aus Form, Moral, Klima und Beziehungen finden; Gewichte im Gesamtsystem bewusst abwägen (Stärke, Chemie, Leader, Zufall); Engine-Änderung → simlab eichen und Würfeltabelle (A-27) neu · Idee Matthias 10.12.2026: Tagesform des Teams auch (etwas) an der Anreise festmachen, z. B. lange Busfahrt ohne Übernachtung = höheres Risiko für schlechte Tagesform; heute wirkt die Reise nur auf Fitness (Trip.fatigue nach km, ohne Übernachtung) und Moral (Betriebsbereich Reisen, travelMorale) *(Claude)*
    - **I-43** Playoff-Prämien mit der Kabine verhandeln: Prämie je Runde (erste Runde, Viertelfinale …) für die ganze Mannschaft; ohne Einigung Moralverlust in den Playoffs; Erwartung nach Teamstärke (Außenseiter feiert schon die erste Runde, Favorit sieht es als Pflicht und will Geld) – schöpft Playoff-Einnahmen der Spitzenvereine dort ab, wo sie entstehen; Manager wie KI · M · B? — mit K-01 und A-28 (Moral stärker verankern) konzipieren; setzt voraus, dass Moral im Spiel spürbar wirkt *(Matthias)*
    - **I-35** Eigenziele für spielergesteuerte Vereine (z. B. Wünsche des Mäzens wie Prestige) neben dem sportlichen Erfolg · M · C — geparkt für später (Matthias 08.12.2026); die KI bekommt vorerst keine Eigenziele *(Matthias)*
    - **I-36** Geschäftsführer verschiebt die Ausrichtung des KI-Vereins (Geduld, Risikofreude) als Person mit Werten; Kurswechsel mit Trägheit über 1–2 Saisons · M · C — geparkt, nicht in der ersten Version der KI-Vereinsführung (Matthias 08.12.2026); nach P-09 neu bewerten *(Matthias)*
    - **I-38** Neuanfang durch Personalwechsel: Verein unter Druck entlässt den Trainer (Abfindung, Eingespieltheit sinkt), das Vertrauen des Vorstands steigt einmalig; mögliches Instrument unter einem Auftrag des Vorstands („neuer Impuls“) · M · C — geparkt für später (Matthias 08.12.2026); Risiko Tausch Vertrauen gegen Geld, nach P-09 neu bewerten *(Matthias)*
- **P-14** Markt & Transfers: Nachverhandlung (K-11), Deadline Day (K-04), Staff-Verträge, Exit-Gespräche, Nebenleistungen · L · B — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-04** Deadline Day (31.08.): eigener Bildschirm, Transfer-Ticker, Last-Minute-Anrufe, Panikmeter · M–L · B — Konzept steht (sommerpause-neu.md); Paket nach R1-Kern einplanen *(Matthias)*
  - **I-05** Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung · M · B — bei Paketplanung nach T-08 einordnen *(Matthias)*
  - **K-11** Nachverhandlung (P-08 Schritt 4): Liegt der Marktwert über 30 % über dem Gehalt, verlangt der Spieler einen neuen Vertrag (ganzer Vertrag neu, Verlängerung möglich); Ablehnung → Vertrag bleibt, Moral sinkt; Manager wie KI · M · B? ⏸ P-09 — eingeordnet (Matthias 08.12.2026, K-14 E22): erst nach P-09 konzipieren, wenn die neue KI einmal geeicht ist; der Stresstest der Vereinsführung bekommt von Anfang an einen Platz für das Gehaltsrisiko *(Claude)*
  - **A-32** Verlängerung eigener Spieler vs. Vorvertrag: Seit B-12 holt die KI in ihrer Vorplanung früh Vereinslose „ab nächster Saison“, statt eigene auslaufende Spieler zu verlängern (Verlängerungen 296 → 225 je Welt und Saison, junge Deutsche teurer, mehr schwache junge Deutsche vereinslos). Eigene Spieler bevorzugen (Loyalität, Eingespieltheit, Vereinstreue, Bindung) – Manager wie KI · M · B? — mit P-14 konzipieren, zusammen mit I-29 (Vertragsentscheidung der Spieler) und K-11 (Nachverhandlung); Wirkung im Bestätigungslauf T-10 Stufe G beobachten *(Claude)*
  - **I-34** Exit-Gespräche: Saisonstatistik des Spielers im Gespräch (Punkte, +/-, Corsi, Notenschnitt …) und Selbsteinschätzung des Spielers (Diva sieht sich besser, Talent mit mittelmäßiger Saison erwartet mehr von sich); je besser die Antwort die Selbsteinschätzung trifft, desto mehr Motivation, sonst Demotivation · M · B? — Triage mit Matthias; dann Konzept (Selbsteinschätzung aus Leistung, Potenzial und Charakterzügen; Wirkung auf Moral; Anzeige der Statistik) *(Matthias)*
  - **I-40** Nebenleistungen nach Lebensphase bewerten: z. B. Wohnung eher für junge Spieler interessant, Kita eher für Spieler in den 30ern; macht Verhandlungen abwechslungsreicher (heute: Wohnung/Flüge für Ausländer, Familienpaket für Spieler mit Familie ab 27) · S · C? — Idee Matthias 08.12.2026 aus K-14 (E15 Klauseln nach Alter); mit der neuen Kaderplanung oder K-12 einplanen *(Matthias)*
- **P-15** Spielerlebnis & Entertainment: Konzept K-17 und Sound-Paket 2 · L · B — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-17** Spielerlebnis und Entertainment-Faktor: Gerüchte (#RinkMouse), Stimmung im Live-Ticker, Magazin, Momentum-Sound, Verletzungen und große Strafen im Spiel · L · B — Konzept-Runde mit Matthias (Wunsch 09.12.2026) *(Claude)*
    - **I-08** Zuschauer und Stimmung im Live-Ticker (dabei LiveMatch zerlegen) · M · B — bei Paketplanung nach T-08 einordnen *(Matthias)*
    - **I-30** Große Strafen im Spiel: 5-Minuten-Strafen, Spieldauer-Disziplinarstrafen (5 + Spieldauer), Sperren für Folgespiele; zusammen mit Verletzungen im Spiel · B — bei Gelegenheit mit Verletzungen im Spiel als Konzept angehen (nach K-08) *(Matthias)*
    - **I-42** Transfer-Insider #RinkMouse im Social-Feed: postet Gerüchte zu laufenden Verhandlungen und Marktbewegungen (Interessenten, Topclub im Rennen, Angebot nachgebessert, Favorit, „Entscheidung naht“, Verlängerungen, Auflösungen) – Infoquelle auch ohne starken Sportdirektor, wenn man aufpasst · M · B? — mit K-17 konzipieren (Matthias 09.12.2026); Leitplanken: nur auffällige Fälle, keine Zahlen, Gerüchte, verzögert, Sportdirektor bestätigt/widerlegt *(Claude)*
    - **I-14** Magazin „Eiszeit“ erweitern (Gerüchteküche, Lazarett, Leserbriefe, Interviews …) · M · C — Triage *(Matthias)*
    - **I-15** Verletzung mitten im Spiel mit Ticker und Szene (Engine-Änderung) · M · C — Triage *(Matthias)*
    - **I-33** Sound bei Momentum-Phasen und Auszeiten im Live-Spiel (Rest von I-31) · S · C? — Sounds auswählen (Projekt sound-liste.md), dann in web/sound.ts anbinden *(Matthias)*
  - **O-46** Semi-Profi-Bereich statt langer Vereinslosen-Liste (Spielgefühl): Junge Spieler unter einer Stärkegrenze, die zum Saisonstart keinen Verein gefunden haben, wechseln in den Amateur-/Semi-Profi-Bereich. Im Transferfenster als eigene „Liga“ ohne Teams angezeigt, jederzeit verpflichtbar wie Vereinslose. Auf der Liste „vereinslos“ bleiben nur Spieler, die für einen Oberligisten eine klare Verstärkung wären. Rein kosmetisch, keine Änderung an Markt und Preisen · S–M · B? — mit P-15 konzipieren: Stärkegrenze (bezogen auf Liga 3), Altersgrenze „jung“, Zeitpunkt (Saisonstart), Anzeige im Transferfenster *(Claude)*
  - **A-05** Sound-Paket 2 · S · C ⏸ Matthias — Sounds erzeugen (zurückgestellt; Liste und Prompts erst auf Zuruf); Einbau über sound.ts *(Matthias)*
- **P-16** Sponsoren & Optik: Sponsoren auf Bande/Eis/Trikot, Sponsoren mit Bedingungen, Grafik-Paket, Stadtbilder · M–L · B — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-05** Sponsoren auf Bande und Eis (Logos und Vorlagen liegen bereit) · M · B — Paket vor R1 einplanen (Logos liegen bereit) *(Matthias)*
  - **I-09** Sponsoren mit Bedingungen · M · B — bei Paketplanung nach T-08 einordnen *(Matthias)*
  - **I-11** Grafik: Wappen-Upload, Trikot-Vorlagen, Porträts in Listen, Sommerpause-Seiten, Datenwerkstatt · M · B — bei Paketplanung nach T-08 einordnen *(Matthias)*
  - **A-03** Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) · S · C ⏸ Matthias — zurückgestellt (Matthias 06.12.2026), aus P-05 genommen; Einbau, sobald Bilder da *(Claude)*
  - **I-22** Sponsoren auf Ärmel und Helm, Texturen · C — nach K-05 *(Matthias)*
- **P-23** Geldsenken: bestehende Senken attraktiver machen (Ausbau Infrastruktur, Halle, Geschäftsstelle, Akademie) und weitere einführen, damit Geld über dem Polster sinnvoll ins Spiel zurückfließt · M–L · A? — direkt im Anschluss an P-21 (Matthias 11.12.2026); Triage und Konzept-Runde mit Matthias; Bezug O-35 (Investitionen zahlen sich nicht aus), P-09 E18/E19 (Geldsenken), I-43 *(Claude)*
  - **O-35** „Nur Gehälter“ bleibt vorn (T-10 D6): Investitionen in Halle, Geschäftsstelle, Personal und Akademie zahlen sich in 8 Saisons nicht aus; nur „genau Mindeststandard“ holt in Liga 1 wegen der Strafe auf · M · A — mit P-23 (Geldsenken) behandeln – verschoben aus P-21 (Matthias 11.12.2026) *(Claude)*

### Nach R1

- **P-13** Auslandsligen (K-02): simulierte ausländische Ligen, Wechsel per Ablöse/Klausel · L · B — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-02** Simulierte ausländische Ligen (Ausländer unter Vertrag, Wechsel per Ablöse/Klausel) · L · A — klären: Länder/Ligen, Vereinszahl, Stärke, Ablösen, Wechsel deutscher Spieler ins Ausland *(Matthias)*
    - **A-10** 'DE'-Literale auf homeNation umstellen · S · B — erster Schritt von K-02 *(Claude)*
    - **I-37** Jugend als Geschäft: hohe Ausbildungsentschädigungen und Abgänge ins Ausland (z. B. NHL); heute feste Tabelle 10–60 T€ und kein Weg ins Ausland · M · C ⏸ K-02 — geparkt, gekoppelt an K-02 ausländische Ligen (Matthias 08.12.2026); die erste KI-Version bewertet Jugend nur als Pipeline *(Matthias)*
- **P-17** Inhalte & Komfort: Noten-Liste, Rivalitäten, Testspiele/Turniere, mehrere Spielstände, Manager-Karriere · L · C — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **I-13** Noten-Liste in Statistiken mit Positionsfilter · S · C — Triage *(Matthias)*
  - **I-17** Rivalitäten in der Datenwerkstatt · C — Triage *(Matthias)*
  - **I-18** Testspiele und Turniere ausbauen · C — Triage (Testspiel-Planer im Sommer gibt es schon) *(Matthias)*
  - **I-19** Mehrere Spielstände · C — Triage *(Matthias)*
  - **I-20** Manager-Karriere mit Vereinswechsel · C — Triage *(Matthias)*
- **P-18** Editoren: Admin-Editor, Entwickler-Editor, Pressekonferenz/Sommerpläne als Daten · L · C — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **I-12** Grundlage Admin-Editor (Events als Zod-Schema, Inhalte als JSON, Verletzungsarten als Katalog) · M–L · C — Triage; Editor-Oberfläche danach (I-23) *(Matthias)*
  - **I-23** Entwickler-Editor für Parameter und Inhalte (außerhalb des Spiels) · L · C — nach I-12; Ziel R-2 *(Matthias)*
  - **I-24** Pressekonferenz und Sommerpläne als Daten · C — Triage *(Matthias)*
- **P-19** App-Version: PWA, dann Tauri; Mehrsprachigkeit · L · C — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **I-26** App-Version: erst PWA, dann Tauri · L · C — Ziel R-2 *(Matthias)*
  - **I-27** Mehrsprachigkeit · L · C — Triage *(Matthias)*
- **P-20** Multiplayer-Grundlagen: fester Takt, Co-Trainer nach Frist, Bereit-Knopf · L · C — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **I-25** Multiplayer: fester Takt, Co-Trainer nach Frist, Bereit-Knopf · L · C — Ziel R-3; Vorarbeit: prepareMatchday, coachTalks, lastChance auf clubId umstellen *(Matthias)*

## Tests & Kalibrierung

Beobachtungen hängen am Test, der sie misst. Reine Parameter-Kalibrierung geht direkt in die Umsetzung; Konzept nur bei Änderungen an Engine oder Oberfläche.

- **T-05** Balancing Block 5: Playtesting Saison + Sommer · M · A ⏸ T-08 — Matthias spielt; Eindrücke als O-Einträge *(Matthias)*

- **T-06** Balancing Block 6: Gesamtlauf aller Zielwerte (8 × 15), Deploy · M · A ⏸ T-05 — nach T-05 *(Claude (Kalibrierung))*

- **T-07** Zielwerte ergänzen: Jugend, Stadion, Ruhe im Verein, Auslandsmarkt · S · A — Zielwerte für Jugend und Stadion vor T-06; Ruhe/Ausland mit K-01/K-02 *(Claude)*

- **T-09** Stärke-Drift der Welt untersuchen und beheben (O-31): Ursachen messen, Plateau oder Dauertrend klären · M · A — bald nach T-08 starten (Matthias 09.12.2026: „sollte relativ bald kommen“) *(Claude)*
  - **O-31** Stärke-Drift der Welt: Weltschnitt steigt über 15 Saisons um +0,7 (alt, baseline/k13) bzw. +0,9 (P-09), Ziel ±0,2; Liga 2 +1,0 (Ziel ±0,5) steigt bis Saison 15, Liga 3 läuft ab Saison 10 in ein Plateau; Vermutung: mehr Nachwuchs und Raumausbau (Schleife S12) · M · A? — Eigenes Thema (Matthias 09.12.): Ursachen messen (Nachwuchs, Räume, Entwicklung), Plateau oder Dauertrend klären · enthält O-05 (Stärke sank nach S-01/S-02) und O-12 (Oberliga-Stärke steigt) (Durchsicht nach P-09, Matthias 09.12.2026) *(Claude)*

- **T-10** Teststrategie K-18 (Projekt k18-teststrategie.md): Stufe 0–E erledigt (Haltepunkte 1–3), offen Stufe F (Einstellen) und G (Bestätigung 8 × 15, neue Grundlage inkl. Fingerabdruck nach Entfernen von AI_YOUTH_FLOOR) · L · A ✓ — Stufe F entlang der Einträge in P-21, je Änderung Freigabe Matthias; dann Stufe G *(Claude)*

- **T-11** Testlücken: P-09 E25, E28, E37, E45 a/b/d ohne Test; Kennzahl „Herkunft der Pflichtspieler beim Partner“ fehlt; Manager-Gegenprobe (Exploits, T-10 B6) nicht gerechnet · M · A — Tests ergänzen, Manager-Gegenprobe vor dem Deploy *(Claude)*

## Konzepte

## Ideen (noch keinem Konzept zugeordnet)

## Bugs & Anpassungen (noch keinem Paket zugeordnet)

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| A-33 | Hochrechnung der KI: Chance auf die Playoffs in der Hauptrunde aus dem Tabellenplatz schätzen statt aus dem Saisonziel (B-13 Option B2) – schlechte Saisons werden schon im Winter sichtbar | C | M | neu | bei Gelegenheit nach R1 konzipieren; B1 (nach Ausscheiden keine Heimspiele mehr) ist mit B-13 umgesetzt | Claude |  |  |

## Beobachtungen ohne Test

*– keine –*

## Wartet auf Matthias

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| A-16 | Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil | B? | M | neu | Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon | Claude | Matthias |  |
| I-34 | Exit-Gespräche: Saisonstatistik des Spielers im Gespräch (Punkte, +/-, Corsi, Notenschnitt …) und Selbsteinschätzung des Spielers (Diva sieht sich besser, Talent mit mittelmäßiger Saison erwartet mehr von sich); je besser die Antwort die Selbsteinschätzung trifft, desto mehr Motivation, sonst Demotivation | B? | M | neu | Triage mit Matthias; dann Konzept (Selbsteinschätzung aus Leistung, Potenzial und Charakterzügen; Wirkung auf Moral; Anzeige der Statistik) | Matthias |  |  |
| I-43 | Playoff-Prämien mit der Kabine verhandeln: Prämie je Runde (erste Runde, Viertelfinale …) für die ganze Mannschaft; ohne Einigung Moralverlust in den Playoffs; Erwartung nach Teamstärke (Außenseiter feiert schon die erste Runde, Favorit sieht es als Pflicht und will Geld) – schöpft Playoff-Einnahmen der Spitzenvereine dort ab, wo sie entstehen; Manager wie KI | B? | M | neu | mit K-01 und A-28 (Moral stärker verankern) konzipieren; setzt voraus, dass Moral im Spiel spürbar wirkt | Matthias |  |  |
| A-03 | Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) | C | S | neu | zurückgestellt (Matthias 06.12.2026), aus P-05 genommen; Einbau, sobald Bilder da | Claude | Matthias | G-07 |
| A-05 | Sound-Paket 2 | C | S | neu | Sounds erzeugen (zurückgestellt; Liste und Prompts erst auf Zuruf); Einbau über sound.ts | Matthias | Matthias | G-03 |
| I-33 | Sound bei Momentum-Phasen und Auszeiten im Live-Spiel (Rest von I-31) | C? | S | neu | Sounds auswählen (Projekt sound-liste.md), dann in web/sound.ts anbinden | Matthias |  |  |
| I-40 | Nebenleistungen nach Lebensphase bewerten: z. B. Wohnung eher für junge Spieler interessant, Kita eher für Spieler in den 30ern; macht Verhandlungen abwechslungsreicher (heute: Wohnung/Flüge für Ausländer, Familienpaket für Spieler mit Familie ab 27) | C? | S | neu | Idee Matthias 08.12.2026 aus K-14 (E15 Klauseln nach Alter); mit der neuen Kaderplanung oder K-12 einplanen | Matthias |  |  |

## Erledigt (letzte Pakete, Details im CHANGELOG)

- **P-05** Kleinigkeiten 2 (Sammelpaket, ab 5–6 Themen ein Zweig, ein Deploy) (2026-12-07)
- **P-06** Wirtschaft auf realen Daten: Etat nur noch Planungsgrundlage, Hilfsgrößen ersetzt (Grundprinzipien Wirtschaft 07.12.2026) (2026-12-07)
- **P-07** GuV nach Kostenarten: Ist, Hochrechnung, Plan und Vorjahr je Posten und Kostenart (2026-12-07)
- **P-08** Gehaltsmarkt (K-09) und Wirtschaft der unteren Liga: Marktpreise je Segment, Außenoption und Abgang, KI am Markt, Sanierungshebel, Ausgabenmanagement der KI (2026-12-08)
- **P-09** KI-Vereinsführung neu (K-14): gesamte KI in drei getrennten Engines – Vereinsführung, Kaderplanung, Trainer; nächster großer Schritt nach K-13 Phase 1 (2026-12-09)
