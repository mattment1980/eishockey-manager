# Backlog – Übersicht

> **Automatisch erzeugt** aus `docs/backlog.csv` mit `node docs/backlog.mjs` (2026-12-11). Nicht von Hand ändern – Änderungen nur in der CSV. Wer gerade woran arbeitet: `docs/arbeitsstand.md`.

Zeichen: ▶ in Bearbeitung · ✓ Phase erledigt · ⏸ blockiert durch · Prio A = für R1 nötig, B = für R1 schön, C = später, „?“ = Vorschlag, noch nicht bestätigt. Nächste freie Kennungen: R-4, P-24, K-20, I-45, B-16, A-41, O-50, T-12.

## Releases

- **R-1** Tester-Version: Einzelspieler komplett, ausbalanciert, Spielstände wieder migriert · A ▶ — Balancing-Runde abschließen, dann Umfang R1 festlegen *(Matthias)*
- **R-2** App / Offline-Version (PWA, dann Tauri) · C — nach R1 planen *(Matthias)*
- **R-3** Multiplayer (Server, Accounts, private Ligen) · C — nach R2 planen *(Matthias)*

## Aktivitäten (Pakete)

### Now

- **P-10** Aufräumen: Architektur- und Code-Review (Review 5), Code-Bereinigung, alte Strukturen und toten Code entfernen, Doku und Prüfskripte ausmisten – reine Umbauten, Fingerabdruck bleibt gleich · M–L · A? ▶ — Blöcke 0, P, A, C online (zuletzt release/v1.36, 11.12.2026); Block C Schritt 9 (data entwirren) fertig auf Zweig aufraeumen-p10-c9, wartet auf Deploy; Block B → O-49. Weiter: Block D (Stellschrauben aus der Logik), danach P-23; dazu aus A-31: Zuschauerdaten in Standbildern, getrennte Werte im Spiel-Labor, Statistik der Förderspieler bei beiden Vereinen *(Claude)*
  - **B-15** Co-Trainer stellt einen Feldspieler ins Tor, wenn der Torhüter den Verein verlassen hat (coverPlan nahm für Spieler außerhalb des Kaders die Gruppe Sturm an); Engine bricht ab „Torhüter … fehlt im Kader“. Betraf Manager-Vereine bei „Schnell weiter“, „KI stellt auf“ und im Tagesablauf · S · A ✔ — – (online mit P-10 Block A, 11.12.2026, release/v1.35) *(Claude)*
  - **A-30** Toter Code und tote Stellschrauben: 38 ungelesene Stellschrauben (docs/stellschrauben-inventur.md), aiBusinessChoice-Aufruf in economy.ts mit && false, Investitionsstufe Nachwuchs ohne Kosten und fast ohne Wirkung · S · B ✔ — – (online mit P-10 Block A, 11.12.2026, release/v1.35) *(Claude)*
  - **A-08** Feste Zahlen aus Engine, Entwicklung, Spielerpräferenzen, Training, Weltgenerator nach config/ · M · C — im Aufräum-Paket P-10 (Matthias 09.12.2026) *(Claude)*
  - **A-09** Zerlegen von LiveMatch, Matchday, narrator.read; Programm in Teilen laden; Feld investments.marketing streichen · M · C — im Aufräum-Paket P-10 (Matthias 09.12.2026) *(Claude)*
  - **A-34** T-10-Bericht: Kooperationen je Vereinssaison zählen („angeboten“ zählt heute jede Prüfung eines Partners, z. B. 30.708 für Liga 2→3) · S · C? ✔ — – (online mit P-10 Block 0, 11.12.2026) *(Claude)*
  - **A-35** 29 unbenutzte Importe/Variablen in core (bestanden schon vor P-10 Block C, u. a. ageOn in 10 Dateien); prüfen mit tsc --noUnusedLocals · S · C? — bei Gelegenheit entfernen; danach --noUnusedLocals im Typecheck erwägen *(Claude)*
  - **A-36** Rundung r1 (eine Nachkommastelle) viermal identisch: effects/events.ts, training/training.ts, arena/stadium/constants.ts (öffentlich), bis Block C auch fans.ts → eine Fassung in base/format.ts · S · C? — zusammenlegen (reiner Umbau, Fingerabdruck gleich) *(Claude)*
  - **A-37** stadium.test „Katalog: eindeutige IDs, keine Überschneidung mit den Terminen; alte Spielstände (v15)“ ist wegen der Migration ausgeschaltet – der Katalogteil (Familientag, Kindertag, Sponsorenabend sind keine Termine) wird dadurch nirgends geprüft · S · C? — Katalogteil als eigenen Test abtrennen und einschalten; Migrationsteil bleibt bis R-1 aus *(Claude)*
  - **A-38** flow/economy.ts reicht Config-Werte weiter (export { E, DEBT, MARKET_VALUE, BACKER, INVEST, AI_MONEY }) – Nutzer sollen direkt aus config/ lesen · S · C? — mit Block D (Stellschrauben aus der Logik) *(Claude)*
  - **A-39** Gleichnamige fill/Vars in media (Kommentar commentary/say.ts und Magazin magazine/text.ts) – deshalb führt media/index.ts magazine/text.ts nur über magazine/index.ts (fillMagazine); eindeutige Namen machen die Ausnahme überflüssig · S · C? — bei Gelegenheit umbenennen *(Claude)*
  - **A-40** data/commandList.ts braucht nach P-10 C9 nur noch @ehm/core – Umzug nach core/flow prüfen (Test eingaben.test.ts, Store-Import) · S · C? — bei Gelegenheit umziehen *(Claude)*

### Next

- **P-22** Engine-Feinschliff nach T-10: Torflut (10+-Tore-Spiele), Verlängerungen, klare Siege in Liga 3, Gewicht von Moral, Form, Fitness und Torhüter, Würfeltabelle neu eichen · M–L · A? — nach P-10; Triage mit Matthias. Moral (A-28) und Form (A-29) seit 11.12.2026 hier (Matthias) *(Claude)*
  - **A-28** Moral im Spiel deutlich stärker verankern: heute wirkt in der K-08-Engine nur der Mannschaftsschnitt, nur bei Rückstand/Unterzahl/gegen Stärkere (MORALE_K 0,05 je Lage, max. ±0,15) plus Außenseiter-Bonus (MOR_UD bis +0,10); keine Wirkung auf einzelne Spieler. Dazu Unstimmigkeit beheben: automatische Aufstellung bewertet Moral über effectiveRating (alte classic-Formel MORALE_EFFECT), obwohl sie im Spiel so nicht wirkt · M · A — Vorgaben Matthias 11.12.2026: Moral = wie wohl sich der Spieler im Verein fühlt, wirkt je Spieler (individuell), nicht erfolgsabhängig; Stärkewirkung 64–66 % gilt als Schnitt über die Moral-/Formverteilung, in der einzelnen Paarung darf sie je nach Moral und Form abweichen. Matthias 11.12.2026: Moral gehört zum Engine-Feinschliff P-22 (zusammen mit Fitness, O-44) – Voraussetzung für Geldsenken mit sportlicher Wirkung (K-19). Wunsch Matthias 10.12.2026: Moral soll deutlich größere Rolle spielen, Treiber der Moral aus Ruhe im Verein und Spieler-Beziehungen (I-07) kommen später mit K-01; Wirkung je Spieler und je Lage, Zusammenspiel mit Form, Chemie, Leader und Stärke bewusst abwägen (Gesamtsystem); Engine-Änderung → simlab eichen und Würfeltabelle (A-27) neu *(Claude)*
  - **A-29** Form im Spiel neu abstimmen, zusammen mit A-28 (Moral) als Mischung: heute wirkt Spielerform nur als ±4 % auf alle Werte (FORM_K), Teamtagesform rein zufällig (FORM_SD 0,1, GFORM_SD 0,15); Torhüterform wird berechnet und angezeigt, wirkt in K-08 aber nicht; Teamklima (CLIMATE_FORM) wirkte nur in der alten Engine; Form verstärkt sich selbst (Leistung → Form → Leistung, gebremst durch Zug zur Mitte 10 % und Deckel 10/90) · M · A — Vorgabe Matthias 11.12.2026: Form = erfolgsabhängig (Abgrenzung zur Moral, siehe A-28); Selbstverstärkung Sieg → Form → Sieg bremsen. Matthias 11.12.2026: Form gehört mit Moral (A-28) zum Engine-Feinschliff P-22. Wunsch Matthias 10.12.2026: mit A-28 eine Mischung aus Form, Moral, Klima und Beziehungen finden; Gewichte im Gesamtsystem bewusst abwägen (Stärke, Chemie, Leader, Zufall); Engine-Änderung → simlab eichen und Würfeltabelle (A-27) neu · Idee Matthias 10.12.2026: Tagesform des Teams auch (etwas) an der Anreise festmachen, z. B. lange Busfahrt ohne Übernachtung = höheres Risiko für schlechte Tagesform; heute wirkt die Reise nur auf Fitness (Trip.fatigue nach km, ohne Übernachtung) und Moral (Betriebsbereich Reisen, travelMorale) *(Claude)*
  - **O-42** Engine: Spiele mit 10+ Toren zu häufig (Liga 1 9,4 %, Liga 3 10,4 %), Verlängerungen knapp unter Ziel, Liga 3 zu viele klare Siege (T-10 C1) · S · B — im Engine-Paket P-22 *(Claude)*
  - **O-44** Engine: Fitness sehr stark (80 statt 97 → −13 Punkte), Torhüter wirkt schwächer als teamStrength annimmt (unsicher); Moral siehe A-28 (T-10 C2/C5) · S · B — mit A-28 (Moral) und A-29 (Form), beide jetzt in P-22 *(Claude)*
  - **O-45** Würfeltabelle macht die Liga ausgeglichener als die Engine (Top 4 gegen Bottom 4 78 statt 87 %; T-10 C6, kleine Stichprobe) · S · C — nach Engine-Änderungen neu eichen *(Claude)*
- **P-11** Taktik & KI-Trainer: Taktik-Oberfläche (K-03) und KI-Trainer (K-16) · L · A — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-03** Taktik-Oberfläche: Taktik-Training, Gegnertaktik im Live-Spiel, Wechsel in Pausen, Beherrschung als Stufe · M–L · A — Konzept abschließen (erst unter der Haube, dann Oberfläche als ein Paket); T-01 entfernt (Matthias 09.12.2026) *(Matthias)*
    - **I-01** Spielertypen aus Attributen (Sniper, Spielmacher, Abwehrturm …), rein darstellend · M · A — mit K-03 konzipieren *(Matthias)*
    - **I-02** Tagesform sichtbar machen (Vorbericht, Ticker, Kommentar ohne Zahlen) · S–M · A — mit K-03 konzipieren *(Matthias)*
    - **A-16** Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil · M · B? ⏸ Matthias — Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon *(Claude)*
    - **A-17** K-08 Rest: KI-Trainer wählt Taktik je Sturmreihe nach Spielertypen (Prototyp LINE_TAC auto) und Training mit Über-/Unterzahl-Lerngruppen · M · B? — nach dem Deploy von K-08 mit A-16 (Oberfläche Taktik je Reihe) planen; Engine liest lineTactics schon *(Claude)*
  - **K-16** KI-Trainer: Taktikwahl passend zum Kader (Spielertypen, Beherrschung, Gegner) – dritte Engine der KI bekommt Tiefe; zusammen mit K-03 Taktik-Oberfläche und I-39 weitere Leitlinien · M · A? ⏸ P-09 — nach P-09 konzipieren (Matthias 08.12.2026, K-14 E28); in P-09 bleibt der Trainer wie heute, nur Eiszeit für Junge nach Leitlinie Zeithorizont; Messung über Engine-Läufe *(Claude)*
    - **I-39** Weitere Leitlinien der KI für die sportliche Planung: Spielertyp und Taktik-Passung, Ausländerstrategie, Eigengewächs-Quote, Staff-Schwerpunkt · M · C — Erweiterung für später (Matthias 08.12.2026), erst nach der ersten Eichung der vier Leitlinien aus K-14; zusammen mit K-16 (KI-Trainer) und K-03 planen *(Matthias)*
  - **O-43** Engine: mehrere Taktiken klar besser als der Standard (Tempo langsam +4,3, Angriff vor dem Tor +3,5, aggressives Forechecking +3,3 Punkte …), zusammen vermutlich dominant (T-10 C4); dazu aus O-41: Spielaufbau „d2d“ und „carry“, Härte „fair“ nicht im Taktikvorrat der KI · S · B — mit K-03/K-16 (Taktik-Paket P-11); Saison-Müdigkeit mitmessen *(Claude)*
- **P-12** Ruhe im Verein (K-01): Moral, Disziplin, Umfeld, Beziehungen, Mäzen · L · A — Triage und Konzept-Runde mit Matthias vor dem Start (Hierarchie 09.12.2026) *(Claude)*
  - **K-01** Ruhe im Verein (Wert 1–100: Moral, Disziplin, Markt, Fanbasis) · L · A ⏸ T-08 — klären: Treiber, Wirkungsstärke, Anzeige, Verhältnis zu Fanstimmung/Vorstand, KI gleich behandeln; beim Konzept in mehrere Pakete aufteilen (OK Matthias) *(Matthias)*
    - **I-06** Mäzen-Events (seltene Wünsche, Laune des Mäzens) · M · A — mit K-01 konzipieren (Mäzen als Treiber für Ruhe/Unruhe) *(Matthias)*
    - **I-07** Spieler-Beziehungen und Events: versteckte Werte für Konflikte oder Harmonie mit Trainer, Vorstand, Fans, Mitspielern; daraus Zufallsereignisse und planbare Aktivitäten (Heimweh, Kabinenzoff, Formkrise …) · L · A — mit K-01 konzipieren; auf vorhandenen versteckten Werten (Professionalität, Anpassung) und Charakterzügen (Hitzkopf, Diva, Leader …) aufbauen *(Matthias)*
    - **I-21** Entwicklung der Charakterzüge (Züge verändern sich durch Konflikte oder Harmonie) · A — mit K-01 und I-07 konzipieren *(Matthias)*
    - **I-28** Umfeld des Vereins (nervös / entspannt …) als Einflussfaktor auf die Ruhe im Verein: hängt am Vereinstyp plus Zufall; ein hektisches Umfeld kann das Klima im Verein übersteigen (Vorbild: ruhiger Standort vs. Unruhe-Standort) · M · A — als Idee festgehalten; mit K-01 konzipieren *(Matthias)*
    - **I-29** Vertragsentscheidung der Spieler: Strahlkraft des Vereins (Erfolg, Stärke, Komfort, Anlagen, Stadion, Stadt, Finanzen) gegen Unruhe abwägen („toller Verein, aber Haifischbecken“) – ruhige kleine Vereine bekommen bessere Spieler günstiger · M · A — als Idee festgehalten; mit K-01 konzipieren – baut auf offerUtility auf (Sport, Fanbasis, Liga-Prestige, Glaubwürdigkeit sind schon drin, Unruhe fehlt) *(Matthias)*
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
- **P-23** Geldsenken: bestehende Senken attraktiver machen (Ausbau Infrastruktur, Halle, Geschäftsstelle, Akademie) und weitere einführen, damit Geld über dem Polster sinnvoll ins Spiel zurückfließt · M–L · A? — jetzt dran (nach P-21): Triage mit Matthias. Befund T-10 Stufe G: Geld sammelt sich in Liga 1 (Kontostand S15 Ø 19 Mio., Rahmen nur 60 % genutzt) seit Wegfall des KI-Nachwuchs-Mindestbetrags (≈ −1,1 Mio. €/Jahr Ausgaben Liga 1) *(Claude)*
  - **O-35** „Nur Gehälter“ bleibt vorn (T-10 D6): Investitionen in Halle, Geschäftsstelle, Personal und Akademie zahlen sich in 8 Saisons nicht aus; nur „genau Mindeststandard“ holt in Liga 1 wegen der Strafe auf · M · A — mit P-23 (Geldsenken) behandeln – verschoben aus P-21 (Matthias 11.12.2026) *(Claude)*
  - **K-19** Strahlkraft und Vereinsgelände: Strahlkraft (Prestige) als Zielgröße des Vorstands – Zielwert aus dem Anspruch, Rückmeldung über das Vertrauen, Gewicht nach Vereinstyp; die KI bedient sie als dritte Währung (Strahlkraft je Euro) aus Geld über der Obergrenze des Korridors. Dazu Vereinsgelände: Reiter Verein › „Ausbau“ wird „Stadion & Gelände“, dort ein Geländebild mit Bauflächen, in die je nach Ausbau Bilder eingesetzt werden (Idee Matthias 11.12.2026); Gebäude und Anschaffungen mit Lebensdauer (Skatemill, Schusslabor, Kältekammer, Mannschaftsbus …), Renovierung (Idee Matthias 11.12.2026): alles Gebaute startet als „neu“ und baut Jahr für Jahr ab, erst langsam, dann schneller, über sinkende Wirkung – nach X Jahren wird eine Renovierung fällig, Banner und Hall of Fame, repräsentative Geschäftsstelle, Vereinsfeste, Engagement in der Stadt. Wirkung der Strahlkraft relativ (Rang in der Liga: Vorteil bei gleichwertigen Angeboten an Spieler und Staff, Einladungen), nicht über Sponsoren-Marktwert · L? · A? — Konzept im Dialog mit Matthias (soll relativ früh behandelt werden): offen Zielwert oder Rang für den Vorstand, Abgrenzung zum Marktwert-Faktor Image (Komfort, Presse), Preise und Lebensdauern am Code überschlagen (Ziel ≈ 1,3–2,6 Mio. € je Saison bei Spitzenvereinen Liga 1), Wahlregel der KI *(Matthias)*
  - **O-48** Eskalation Liga 3: ~11 % der Vereinssaisons wechseln ≥ 5-mal zwischen Stufe 1 und 2 (Abstand LEAD.HYSTERESIS für kleine Etats zu knapp); bestand schon vor P-21 · S · B? — Abstand für Stufe 2 am Code prüfen (Saisonrisiko × Restsaison gegen Hysterese) *(Claude)*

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
  - **O-47** Mehr vereinslose deutsche U23 (Stärke 9–11 Ø 1,2 → 6,8 je Welt, U21-Stau 140 → 158); Ausbildungsentschädigung nicht die Ursache (2–3 von ~34 betroffen), meist 22/23-Jährige ohne Ausbildungsverein · B? — Ursache am Code klären (Übernahme O-37, Marktpreise B-14, Kadergrenzen B-12) *(Claude)*

## Konzepte

## Ideen (noch keinem Konzept zugeordnet)

### Prio C

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| I-44 | KI baut die Akademie nach Ertrag aus bzw. ab (früher K-18-Schalter YIELD_UP/YIELD_DOWN, beide nie eingeschaltet; Code in P-10 entfernt). Ertragsrechnung academyYield bleibt als Kennzahl | C? | S | neu | erst nach P-23 Geldsenken und Eichung der Akademiekosten neu denken (Entscheidung Matthias 11.12.2026: entfernen, als Idee behalten) | Matthias |  |  |

## Bugs & Anpassungen (noch keinem Paket zugeordnet)

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| A-33 | Hochrechnung der KI: Chance auf die Playoffs in der Hauptrunde aus dem Tabellenplatz schätzen statt aus dem Saisonziel (B-13 Option B2) – schlechte Saisons werden schon im Winter sichtbar | C | M | neu | bei Gelegenheit nach R1 konzipieren; B1 (nach Ausscheiden keine Heimspiele mehr) ist mit B-13 umgesetzt | Claude |  |  |

## Beobachtungen ohne Test

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| O-49 | Rechenzeit der Simulation (aus P-10 Block B herausgenommen, Matthias 11.12.2026: im Spiel nicht störend). Messung perf-check 11.12.: Saison 28,5 / 33,3 s, Spieltag 95 % 773 / 929 ms (Ziel war ≤ 23 s / ≤ 500 ms). Erster Versuch „Vereinsstärke je Verein merken“ (rankCache in market/valuation.ts) ohne messbare Wirkung – Vereinsobjekte ändern sich vermutlich zu oft; vor weiteren Schritten ein Profil der heutigen Hotspots nötig | C | M | neu | wieder aufnehmen bei der App-Version (R-2, schwächere Geräte) oder wenn Simlab-Läufe zu lange dauern; dann zuerst Profil-Lauf (Rückfrage), Ansätze aus Projekt architektur-review-5.md (P1, P3) | Matthias |  |  |

## Wartet auf Matthias

| Kennung | Titel | Prio | Größe | Status | Nächster Schritt | Wer | Blockiert | alt |
|---|---|---|---|---|---|---|---|---|
| K-19 | Strahlkraft und Vereinsgelände: Strahlkraft (Prestige) als Zielgröße des Vorstands – Zielwert aus dem Anspruch, Rückmeldung über das Vertrauen, Gewicht nach Vereinstyp; die KI bedient sie als dritte Währung (Strahlkraft je Euro) aus Geld über der Obergrenze des Korridors. Dazu Vereinsgelände: Reiter Verein › „Ausbau“ wird „Stadion & Gelände“, dort ein Geländebild mit Bauflächen, in die je nach Ausbau Bilder eingesetzt werden (Idee Matthias 11.12.2026); Gebäude und Anschaffungen mit Lebensdauer (Skatemill, Schusslabor, Kältekammer, Mannschaftsbus …), Renovierung (Idee Matthias 11.12.2026): alles Gebaute startet als „neu“ und baut Jahr für Jahr ab, erst langsam, dann schneller, über sinkende Wirkung – nach X Jahren wird eine Renovierung fällig, Banner und Hall of Fame, repräsentative Geschäftsstelle, Vereinsfeste, Engagement in der Stadt. Wirkung der Strahlkraft relativ (Rang in der Liga: Vorteil bei gleichwertigen Angeboten an Spieler und Staff, Einladungen), nicht über Sponsoren-Marktwert | A? | L? | neu | Konzept im Dialog mit Matthias (soll relativ früh behandelt werden): offen Zielwert oder Rang für den Vorstand, Abgrenzung zum Marktwert-Faktor Image (Komfort, Presse), Preise und Lebensdauern am Code überschlagen (Ziel ≈ 1,3–2,6 Mio. € je Saison bei Spitzenvereinen Liga 1), Wahlregel der KI | Matthias |  |  |
| A-16 | Oberfläche für Taktik je Sturmreihe (Matchplan.lineTactics: Angriffs- und Abwehrform je Reihe) und Anzeige des Spielertyps im Kader/Profil | B? | M | neu | Entwurf mit Matthias (Aufstellung: Auswahl je Reihe, nur beherrschte Taktiken); Engine liest das Feld schon | Claude | Matthias |  |
| I-34 | Exit-Gespräche: Saisonstatistik des Spielers im Gespräch (Punkte, +/-, Corsi, Notenschnitt …) und Selbsteinschätzung des Spielers (Diva sieht sich besser, Talent mit mittelmäßiger Saison erwartet mehr von sich); je besser die Antwort die Selbsteinschätzung trifft, desto mehr Motivation, sonst Demotivation | B? | M | neu | Triage mit Matthias; dann Konzept (Selbsteinschätzung aus Leistung, Potenzial und Charakterzügen; Wirkung auf Moral; Anzeige der Statistik) | Matthias |  |  |
| I-43 | Playoff-Prämien mit der Kabine verhandeln: Prämie je Runde (erste Runde, Viertelfinale …) für die ganze Mannschaft; ohne Einigung Moralverlust in den Playoffs; Erwartung nach Teamstärke (Außenseiter feiert schon die erste Runde, Favorit sieht es als Pflicht und will Geld) – schöpft Playoff-Einnahmen der Spitzenvereine dort ab, wo sie entstehen; Manager wie KI | B? | M | neu | mit K-01 und A-28 (Moral stärker verankern) konzipieren; setzt voraus, dass Moral im Spiel spürbar wirkt | Matthias |  |  |
| A-03 | Stadtbilder für die 26 Oberliga-Städte (bis dahin Typ-Bilder) | C | S | neu | zurückgestellt (Matthias 06.12.2026), aus P-05 genommen; Einbau, sobald Bilder da | Claude | Matthias | G-07 |
| A-05 | Sound-Paket 2 | C | S | neu | Sounds erzeugen (zurückgestellt; Liste und Prompts erst auf Zuruf); Einbau über sound.ts | Matthias | Matthias | G-03 |
| I-33 | Sound bei Momentum-Phasen und Auszeiten im Live-Spiel (Rest von I-31) | C? | S | neu | Sounds auswählen (Projekt sound-liste.md), dann in web/sound.ts anbinden | Matthias |  |  |
| I-40 | Nebenleistungen nach Lebensphase bewerten: z. B. Wohnung eher für junge Spieler interessant, Kita eher für Spieler in den 30ern; macht Verhandlungen abwechslungsreicher (heute: Wohnung/Flüge für Ausländer, Familienpaket für Spieler mit Familie ab 27) | C? | S | neu | Idee Matthias 08.12.2026 aus K-14 (E15 Klauseln nach Alter); mit der neuen Kaderplanung oder K-12 einplanen | Matthias |  |  |
| I-44 | KI baut die Akademie nach Ertrag aus bzw. ab (früher K-18-Schalter YIELD_UP/YIELD_DOWN, beide nie eingeschaltet; Code in P-10 entfernt). Ertragsrechnung academyYield bleibt als Kennzahl | C? | S | neu | erst nach P-23 Geldsenken und Eichung der Akademiekosten neu denken (Entscheidung Matthias 11.12.2026: entfernen, als Idee behalten) | Matthias |  |  |

## Erledigt (letzte Pakete, Details im CHANGELOG)

- **P-21** K-18 fertigstellen: Befunde der Teststrategie T-10 beheben (erst technisch, dann Vereinswirtschaft, dann Jugend), danach Deploy von K-18 Stufe 1 + 2; anschließend P-10 Architektur (11.12.2026)
- **P-06** Wirtschaft auf realen Daten: Etat nur noch Planungsgrundlage, Hilfsgrößen ersetzt (Grundprinzipien Wirtschaft 07.12.2026) (2026-12-07)
- **P-07** GuV nach Kostenarten: Ist, Hochrechnung, Plan und Vorjahr je Posten und Kostenart (2026-12-07)
- **P-08** Gehaltsmarkt (K-09) und Wirtschaft der unteren Liga: Marktpreise je Segment, Außenoption und Abgang, KI am Markt, Sanierungshebel, Ausgabenmanagement der KI (2026-12-08)
- **P-09** KI-Vereinsführung neu (K-14): gesamte KI in drei getrennten Engines – Vereinsführung, Kaderplanung, Trainer; nächster großer Schritt nach K-13 Phase 1 (2026-12-09)
