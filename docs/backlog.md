# Backlog – Übersicht

> **Automatisch erzeugt** aus `docs/backlog.csv` mit `node docs/backlog.mjs` (2026-12-09). Nicht von Hand ändern – Änderungen nur in der CSV. Wer gerade woran arbeitet: `docs/arbeitsstand.md`.

Zeichen: ▶ in Bearbeitung · ✓ Phase erledigt · ⏸ blockiert durch · Prio A = für R1 nötig, B = für R1 schön, C = später, „?“ = Vorschlag, noch nicht bestätigt. Nächste freie Kennungen: R-4, P-21, K-19, I-43, B-11, A-28, O-33, T-10.

## Releases

- **R-1** Tester-Version: Einzelspieler komplett, ausbalanciert, Spielstände wieder migriert · A ▶ — Balancing-Runde abschließen, dann Umfang R1 festlegen *(Matthias)*
- **R-2** App / Offline-Version (PWA, dann Tauri) · C — nach R1 planen *(Matthias)*
- **R-3** Multiplayer (Server, Accounts, private Ligen) · C — nach R2 planen *(Matthias)*

## Aktivitäten (Pakete)

### Now

*– leer –*

### Next

- **P-10** Aufräumen: Architektur- und Code-Review (Review 5), Code-Bereinigung, alte Strukturen und toten Code entfernen, Doku und Prüfskripte ausmisten – reine Umbauten, Fingerabdruck bleibt gleich · M–L · A? — Wunsch Matthias 09.12.2026; Umfang beim Start mit Matthias festlegen: erst Review mit Messwerten (wie architektur-review-4), dann Liste der Umbauten zur Freigabe; Zeitpunkt vor dem Gesamtlauf T-06 *(Claude)*
  - **A-08** Feste Zahlen aus Engine, Entwicklung, Spielerpräferenzen, Training, Weltgenerator nach config/ · M · C — im Aufräum-Paket P-10 (Matthias 09.12.2026) *(Claude)*
  - **A-09** Zerlegen von LiveMatch, Matchday, narrator.read; Programm in Teilen laden; Feld investments.marketing streichen · M · C — im Aufräum-Paket P-10 (Matthias 09.12.2026) *(Claude)*
- **P-11** Taktik & KI-Trainer: Taktik-Oberfläche (K-03) und KI-Trainer (K-16) · L · A — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-03** Taktik-Oberfläche: Taktik-Training, Gegnertaktik im Live-Spiel, Wechsel in Pausen, Beherrschung als Stufe · M–L · A — Konzept abschließen (erst unter der Haube, dann Oberfläche als ein Paket); T-01 entfernt (Matthias 09.12.2026) *(Matthias)*
    - **I-01** Spielertypen aus Attributen (Sniper, Spielmacher, Abwehrturm …), rein darstellend · M · A — mit K-03 konzipieren *(Matthias)*
    - **I-02** Tagesform sichtbar machen (Vorbericht, Ticker, Kommentar ohne Zahlen) · S–M · A — mit K-03 konzipieren *(Matthias)*
    - **A-16** Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil · M · B? ⏸ Matthias — Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon *(Claude)*
    - **A-17** K-08 Rest: KI-Trainer wählt Taktik je Sturmreihe nach Spielertypen (Prototyp LINE_TAC auto) und Training mit Über-/Unterzahl-Lerngruppen · M · B? — nach dem Deploy von K-08 mit A-16 (Oberfläche Taktik je Reihe) planen; Engine liest lineTactics schon *(Claude)*
  - **K-16** KI-Trainer: Taktikwahl passend zum Kader (Spielertypen, Beherrschung, Gegner) – dritte Engine der KI bekommt Tiefe; zusammen mit K-03 Taktik-Oberfläche und I-39 weitere Leitlinien · M · A? ⏸ P-09 — nach P-09 konzipieren (Matthias 08.12.2026, K-14 E28); in P-09 bleibt der Trainer wie heute, nur Eiszeit für Junge nach Leitlinie Zeithorizont; Messung über Engine-Läufe *(Claude)*
    - **I-39** Weitere Leitlinien der KI für die sportliche Planung: Spielertyp und Taktik-Passung, Ausländerstrategie, Eigengewächs-Quote, Staff-Schwerpunkt · M · C — Erweiterung für später (Matthias 08.12.2026), erst nach der ersten Eichung der vier Leitlinien aus K-14; zusammen mit K-16 (KI-Trainer) und K-03 planen *(Matthias)*
- **P-12** Ruhe im Verein (K-01): Moral, Disziplin, Umfeld, Beziehungen, Mäzen · L · A — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-01** Ruhe im Verein (Wert 1–100: Moral, Disziplin, Markt, Fanbasis) · L · A ⏸ T-08 — klären: Treiber, Wirkungsstärke, Anzeige, Verhältnis zu Fanstimmung/Vorstand, KI gleich behandeln; beim Konzept in mehrere Pakete aufteilen (OK Matthias) *(Matthias)*
    - **I-06** Mäzen-Events (seltene Wünsche, Laune des Mäzens) · M · A — mit K-01 konzipieren (Mäzen als Treiber für Ruhe/Unruhe) *(Matthias)*
    - **I-07** Spieler-Beziehungen und Events: versteckte Werte für Konflikte oder Harmonie mit Trainer, Vorstand, Fans, Mitspielern; daraus Zufallsereignisse und planbare Aktivitäten (Heimweh, Kabinenzoff, Formkrise …) · L · A — mit K-01 konzipieren; auf vorhandenen versteckten Werten (Professionalität, Anpassung) und Charakterzügen (Hitzkopf, Diva, Leader …) aufbauen *(Matthias)*
    - **I-21** Entwicklung der Charakterzüge (Züge verändern sich durch Konflikte oder Harmonie) · A — mit K-01 und I-07 konzipieren *(Matthias)*
    - **I-28** Umfeld des Vereins (nervös / entspannt …) als Einflussfaktor auf die Ruhe im Verein: hängt am Vereinstyp plus Zufall; ein hektisches Umfeld kann das Klima im Verein übersteigen (Vorbild: ruhiger Standort vs. Unruhe-Standort) · M · A — als Idee festgehalten; mit K-01 konzipieren *(Matthias)*
    - **I-29** Vertragsentscheidung der Spieler: Strahlkraft des Vereins (Erfolg, Stärke, Komfort, Anlagen, Stadion, Stadt, Finanzen) gegen Unruhe abwägen („toller Verein, aber Haifischbecken“) – ruhige kleine Vereine bekommen bessere Spieler günstiger · M · A — als Idee festgehalten; mit K-01 konzipieren – baut auf offerUtility auf (Sport, Fanbasis, Liga-Prestige, Glaubwürdigkeit sind schon drin, Unruhe fehlt) *(Matthias)*
    - **I-35** Eigenziele für spielergesteuerte Vereine (z. B. Wünsche des Mäzens wie Prestige) neben dem sportlichen Erfolg · M · C — geparkt für später (Matthias 08.12.2026); die KI bekommt vorerst keine Eigenziele *(Matthias)*
    - **I-36** Geschäftsführer verschiebt die Ausrichtung des KI-Vereins (Geduld, Risikofreude) als Person mit Werten; Kurswechsel mit Trägheit über 1–2 Saisons · M · C — geparkt, nicht in der ersten Version der KI-Vereinsführung (Matthias 08.12.2026); nach P-09 neu bewerten *(Matthias)*
    - **I-38** Neuanfang durch Personalwechsel: Verein unter Druck entlässt den Trainer (Abfindung, Eingespieltheit sinkt), das Vertrauen des Vorstands steigt einmalig; mögliches Instrument unter einem Auftrag des Vorstands („neuer Impuls“) · M · C — geparkt für später (Matthias 08.12.2026); Risiko Tausch Vertrauen gegen Geld, nach P-09 neu bewerten *(Matthias)*
- **P-14** Markt & Transfers: Nachverhandlung (K-11), Deadline Day (K-04), Staff-Verträge, Exit-Gespräche, Nebenleistungen · L · B — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-04** Deadline Day (31.08.): eigener Bildschirm, Transfer-Ticker, Last-Minute-Anrufe, Panikmeter · M–L · B — Konzept steht (sommerpause-neu.md); Paket nach R1-Kern einplanen *(Matthias)*
  - **I-05** Vertragsgespräche mit Staff ausbauen, Ersatzlizenz bei Langzeitverletzung · M · B — bei Paketplanung nach T-08 einordnen *(Matthias)*
  - **K-11** Nachverhandlung (P-08 Schritt 4): Liegt der Marktwert über 30 % über dem Gehalt, verlangt der Spieler einen neuen Vertrag (ganzer Vertrag neu, Verlängerung möglich); Ablehnung → Vertrag bleibt, Moral sinkt; Manager wie KI · M · B? ⏸ P-09 — eingeordnet (Matthias 08.12.2026, K-14 E22): erst nach P-09 konzipieren, wenn die neue KI einmal geeicht ist; der Stresstest der Vereinsführung bekommt von Anfang an einen Platz für das Gehaltsrisiko *(Claude)*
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
  - **A-05** Sound-Paket 2 · S · C ⏸ Matthias — Sounds erzeugen (zurückgestellt; Liste und Prompts erst auf Zuruf); Einbau über sound.ts *(Matthias)*
- **P-16** Sponsoren & Optik: Sponsoren auf Bande/Eis/Trikot, Sponsoren mit Bedingungen, Grafik-Paket, Stadtbilder · M–L · B — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-05** Sponsoren auf Bande und Eis (Logos und Vorlagen liegen bereit) · M · B — Paket vor R1 einplanen (Logos liegen bereit) *(Matthias)*
  - **I-09** Sponsoren mit Bedingungen · M · B — bei Paketplanung nach T-08 einordnen *(Matthias)*
  - **I-11** Grafik: Wappen-Upload, Trikot-Vorlagen, Porträts in Listen, Sommerpause-Seiten, Datenwerkstatt · M · B — bei Paketplanung nach T-08 einordnen *(Matthias)*
  - **A-03** Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) · S · C ⏸ Matthias — zurückgestellt (Matthias 06.12.2026), aus P-05 genommen; Einbau, sobald Bilder da *(Claude)*
  - **I-22** Sponsoren auf Ärmel und Helm, Texturen · C — nach K-05 *(Matthias)*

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

- **T-08** Balancing-Runde nach P-09 (Matthias 09.12.2026: geparkt, soll noch kommen): Insolvenzen 1,3 je Welt und 10 Saisons (Ziel ≤ 1; Planabweichung Tickets der Abstiegskandidaten), Vereine ohne neue Talente Liga 2 20 % (Baseline 11 %), Aufsteiger halten Liga 1/2 49/66 % (Baseline 54/68 %), Gehaltsrahmen Liga 1 nur 79 % genutzt, Polster Liga 1 22 % (Ziel ≤ 20 %); dazu Läufe starke KI und Spiel-KI aus E50, danach alten Code (Schalter P09) entfernen · M · A? ✓ ⏸ Matthias — Gebaut und aufgeräumt auf Zweig t08-einmalgeld (A-27, F7, F8, KNOWLEDGE in config, Schalter P09 entfernt, Fingerabdruck unverändert, check:full grün); wartet auf „Deploy“. Offene Punkte für den Nachtlauf nach K-18: Insolvenzen, F7 → Drift O-31, Spreizung Würfeltabelle, Lauf über 25 Saisons. Vermerke docs/t08-vermerke.md *(Claude)*
  - **O-02** Sanierungsfälle und Insolvenzen zu hoch (7,9 je Sommer; Insolvenzen fast nur Liga 3, 4,6 je 10 Saisons, steigend von ≈ 1,8 auf ≈ 7,8) · A ✗ — – (durch P-09 überholt: Abnahme Insolvenzen 1,3, Sanierungsfälle 1,3; Rest in T-08; Durchsicht nach P-09, Matthias 09.12.2026) *(Claude (Kalibrierung))*
  - **A-06** Simulationsumgebung, Reste: Prüfung „nur Gehälter“, Strategie-Hebel Ticketpreise/Kaderpolitik, Knoten im Vereins-Rechner, data/lab nach packages/sim · M · A — Prüfung „nur Gehälter“ und Strategie-Hebel in T-08 (Lauf starke KI); Umzug data/lab nach packages/sim bleibt offen (Durchsicht nach P-09, Matthias 09.12.2026) *(Claude (Kalibrierung))*
  - **A-27** Würfeltabelle der Wirtschaftssimulation neu eichen (pnpm simlab eichen, packages/sim/calibration.json): Stand 07.12.2026 (T-01, K-08), Wirtschaftsläufe mit --spiele wuerfel sollen auf aktuellem Stand der Engine rechnen · S · A ✓ — Tabelle neu geeicht, Abgleich bestanden; geht mit T-08 nach main (Deploy) *(Claude (Kalibrierung))*
  - **O-27** Gehaltsrahmen ×1,15 kauft in Liga 1 kaum Stärke (+0,02 bis +0,29), weil Gehälter mit der Stärke sehr steil steigen · S · A? — in der Balancing-Runde T-08 messen (P-09 online) *(Claude)*
  - **O-28** Akademie zahlt sich in 6 Saisons nicht aus (Nachwuchs minimal +386 T€/Saison L1 ohne Stärkeverlust) · S · A? ✗ — – (Jugendertrag seit P-09 als Investition bewertet; Durchsicht nach P-09, Matthias 09.12.2026) *(Claude)*
  - **O-32** Neu gegründete Vereine in Liga 3 verlieren jede Saison 100–200 T€, rutschen im ersten Jahr in Eskalationsstufe 1 und nach 2–3 Jahren ins Minus; Hauptquelle der Insolvenzen (Sichtung t08-f7-sicht: alle 5 Fälle Neulinge, ohne Bauten); widerspricht „set up for success“ (mind. 3 Jahre ohne große Probleme, Matthias 08.12.) · M · A? ✓ — F8 gebaut (Startkader in zwei Durchgängen auf 90 % des Rahmens; Jahr 1 −124 → −86 T€). Weitere Hebel (kein Aufrüsten im ersten Sommer, Planabweichung O-29) vorerst nicht (Matthias 09.12.: kann mit den Werten leben); docs/t08-vermerke.md Nr. 6 *(Claude)*

- **T-09** Stärke-Drift der Welt untersuchen und beheben (O-31): Ursachen messen, Plateau oder Dauertrend klären · M · A — bald nach T-08 starten (Matthias 09.12.2026: „sollte relativ bald kommen“) *(Claude)*
  - **O-31** Stärke-Drift der Welt: Weltschnitt steigt über 15 Saisons um +0,7 (alt, baseline/k13) bzw. +0,9 (P-09), Ziel ±0,2; Liga 2 +1,0 (Ziel ±0,5) steigt bis Saison 15, Liga 3 läuft ab Saison 10 in ein Plateau; Vermutung: mehr Nachwuchs und Raumausbau (Schleife S12) · M · A? — Eigenes Thema (Matthias 09.12.): Ursachen messen (Nachwuchs, Räume, Entwicklung), Plateau oder Dauertrend klären · enthält O-05 (Stärke sank nach S-01/S-02) und O-12 (Oberliga-Stärke steigt) (Durchsicht nach P-09, Matthias 09.12.2026) *(Claude)*

## Konzepte

### Prio A

- **K-18** U23-Regel und Förderlizenz (Matthias 09.12.2026: „will ich“, hohe Priorität, als Nächstes nach T-08): Plätze für junge deutsche Spieler auf dem Spielbericht nach Vorbild DEL (16 reguläre Feldspieler + 2 Torhüter + 3 U23) bzw. DEL2 (höchstens 15 reguläre Lizenzen, Plätze 18/19 für U21-Förderspieler); Förderlizenz: Talente unter Vertrag beim Ausbildungsverein spielen beim Kooperationspartner einer tieferen Liga (beide Richtungen). Ziel: junge Deutsche am Markt knapp und wertvoll, Akademie lohnt sich, Lücke beim Übertritt (17 → Profi) schließt sich, Strategie „nur Gehälter“ verliert ihren Reiz · L · A — Konzept-Runde mit Matthias direkt nach T-08: Regel je Liga, Kooperationen (wer mit wem, KI-Wahl), Eiszeit und Entwicklung, Markt-Segmente, Aufstellung/Spielbericht, Oberfläche Manager; danach Nachwuchs-Wirtschaft neu eichen *(Claude)*

## Ideen (noch keinem Konzept zugeordnet)

## Bugs & Anpassungen (noch keinem Paket zugeordnet)

*– keine –*

## Beobachtungen ohne Test

*– keine –*

## Wartet auf Matthias

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| T-08 | Balancing-Runde nach P-09 (Matthias 09.12.2026: geparkt, soll noch kommen): Insolvenzen 1,3 je Welt und 10 Saisons (Ziel ≤ 1; Planabweichung Tickets der Abstiegskandidaten), Vereine ohne neue Talente Liga 2 20 % (Baseline 11 %), Aufsteiger halten Liga 1/2 49/66 % (Baseline 54/68 %), Gehaltsrahmen Liga 1 nur 79 % genutzt, Polster Liga 1 22 % (Ziel ≤ 20 %); dazu Läufe starke KI und Spiel-KI aus E50, danach alten Code (Schalter P09) entfernen | A? | M | Phase erledigt | Gebaut und aufgeräumt auf Zweig t08-einmalgeld (A-27, F7, F8, KNOWLEDGE in config, Schalter P09 entfernt, Fingerabdruck unverändert, check:full grün); wartet auf „Deploy“. Offene Punkte für den Nachtlauf nach K-18: Insolvenzen, F7 → Drift O-31, Spreizung Würfeltabelle, Lauf über 25 Saisons. Vermerke docs/t08-vermerke.md | Claude | Matthias |  |
| A-16 | Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil | B? | M | neu | Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon | Claude | Matthias |  |
| I-34 | Exit-Gespräche: Saisonstatistik des Spielers im Gespräch (Punkte, +/-, Corsi, Notenschnitt …) und Selbsteinschätzung des Spielers (Diva sieht sich besser, Talent mit mittelmäßiger Saison erwartet mehr von sich); je besser die Antwort die Selbsteinschätzung trifft, desto mehr Motivation, sonst Demotivation | B? | M | neu | Triage mit Matthias; dann Konzept (Selbsteinschätzung aus Leistung, Potenzial und Charakterzügen; Wirkung auf Moral; Anzeige der Statistik) | Matthias |  |  |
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
