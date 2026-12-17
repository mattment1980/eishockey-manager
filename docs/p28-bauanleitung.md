# P-28 Nacharbeit T-14 Schicht 1 (Haltepunkt H1) – Bauanleitung

Stand 17.12.2026. Paket aus allen offenen Punkten des Haltepunkts H1 der Test- und Kalibrierrunde T-14 (Schicht 1 „Fundament“). Wunsch Matthias 17.12.2026: im Bau-Chat abarbeiten, der Runde-Chat bleibt frei für die Kalibrierung.

**Ausgangslage:** Schicht 1 ist gebaut und gemessen. Code auf Zweig `t14-runde` (nicht online): Eingaben prüfen ihre Werte (E1.4), Absturz-Netz in `runCommand`, Regelfehler B-29, B-31, B-32 behoben, neue Fingerabdruck-Basis (`check:full --save`). Ergebnisse: `docs/t14-testkonzept.md` (Schicht 1: E1.4–E1.6, „Ergebnis“, Tabelle K1–K7, Exploit-Sonden), `docs/t14-laeufe.md`, `docs/t14-daten/L1/pruefkette-phase1.md`, CHANGELOG-Abschnitt „T-14 Schicht 1 – Eingaben robust“.

## Regeln für dieses Paket

- Arbeit **auf dem Zweig `t14-runde`** (der Runde-Chat pausiert so lange). Nichts nach `main` außer Doku; Code nach `main` = Deploy, nur auf Matthias' „Deploy“.
- Arbeitsstand: die Zeile „Spiellogik“ des Runde-Chats T-14 übernehmen (Text: „Bau-Chat P-28 auf `t14-runde`“), am Ende zurückgeben („Runde-Chat T-14: P-28 fertig, wartet auf H1“).
- Je Punkt: erst Matthias kurz sagen, was du vorhast; wo es etwas zu entscheiden gibt, Schema Situation → Complication → Lösungen → Empfehlung, **ein Punkt nach dem anderen**, erst nach seiner Antwort weiter. Sprache deutsch, knapp, Begriffe und Kürzel erklären.
- Keine Hilfsgrößen, Zahlen nur benannt in `config/`, ein Ort je Thema, Architekturtest ohne Ausnahme (`CLAUDE.md`).
- Simulationen: erst aus Code und vorhandenen Läufen ableiten; jeden Lauf vorher erfragen; Laptop nach `laptop-rechnen.md` (Claude-Projekt), nie zwei Läufe gleichzeitig. Kleine Diagnose-Skripte und der Affentest dürfen in der Cloud laufen.
- Prüfen: Bereichstests beim Bauen; am Ende einmal `pnpm check:full`. Erwartung: KI-Welt bitgleich. Jede Abweichung im Fingerabdruck mit Ursache nachweisen (Beispiel B-29: Teil „Manager Folge“, nachgewiesen durch Abschalten der Änderung); nur bei gewollter Änderung `--save`.

## Reihenfolge und Punkte

### 1 · A-59 Playoff-Prämie nach Chance (entschieden, E1.6 Variante a) – bauen

Falls Matthias dafür schon einen eigenen Bau-Chat gestartet hat (Zweig `t14-a59`), hier nur dessen Ergebnis nach `t14-runde` übernehmen und prüfen.

- **Problem:** `offerUtility` (`market/valuation.ts`, ≈ Z. 363) bewertet die Playoff-Prämie mit festen 40 % (`UTILITY.BONUS_PLAYOFF_RISK`), unabhängig von der Chance des Vereins. Gezahlt wird sie nur beim Erreichen des Viertelfinales (`flow/economy.ts` ≈ Z. 351, `quarter`). Sonde (Welt 4242, Oberliga Nord, 40 vereinslose Spieler): halbes Gehalt + Prämie in Höhe von 1,25 Jahresgehältern ist für alle 40 gleich viel wert wie das Standardangebot → schwacher Verein spart das halbe Gehalt. Die KI bietet keine Playoff-Prämie (`club/marketAi.ts`: `playoffs: 0`).
- **Bau:** `successChance` bekommt `quarter` aus einer neuen, gemessenen Tabelle `FINE.QUARTER_CHANCE` je Stärkerang (`config/lead.ts`, wie `TITLE_CHANCE`/`FINAL_CHANCE`; Kommentar, `docs/parameter.md`, `docs/stellschrauben-inventur.md`, ggf. `data/lab/catalog.ts`). `successBonusValue` rechnet `bonus.playoffs × quarter` mit; in `offerUtility` fällt der feste Anteil weg.
- **Messung der Tabelle:** zuerst vorhandene Läufe nutzen – Laptop `C:\Users\regis\Documents\phm\hm-t14-8b0ed89\sim-ergebnisse\t14-l1-welt\` (8 Welten × 3 Saisons, `laeufe/`); Vorbild der Messung von `TITLE_CHANCE` in `docs/ki-vereinsfuehrung.md`. Weichen die Ligen auf einem Rang um mehr als ≈ 10 Punkte ab: Matthias zeigen (je Liga oder aus den Playoff-Plätzen `rulesOf`).
- **Entscheidung vor dem Bau:** Abschlag – Vorschlag derselbe wie Titel/Finale (`FINE.BONUS_RISK` 0,6) und `UTILITY.BONUS_PLAYOFF_RISK` ausbauen; Trade-off: 0,6 × Chance statt 0,4 fest (starke Vereine leicht besser, schwache verlieren den Trick).
- Alle Aufrufer von `successChance`/`successBonusValue` (KI, Budget, Verhandlungsfenster, `utilityParts`) stimmig; Anzeige und Rechnung aus einer Quelle.
- **Nachweis:** Test im Markt-Bereich (schwach: Prämie fast wertlos; stark: fast voller Abschlagswert); Sonde wiederholen (Skript nicht einchecken).

### 2 · B-32 Notfall-Freigabe nicht unter die Mindestbesetzung – bestätigen

- **Gebaut** (`club/squadMinimum.ts` `keepsMinimum`, `club/leadEscalation.ts` `emergencyRelease`): Meldung „Ohne ihn wäre der Kader nicht mehr spielfähig (mindestens 12 Stürmer, 6 Verteidiger, 2 Torhüter)“ statt Freigabe.
- **Matthias fragen:** (a) so lassen – empfohlen, gleiche Grenze wie die automatischen Abgaben seit P-27, Dauerprüfung bleibt wahr; (b) erlauben mit Warnung, Lücke füllt die Personalnot-Regel am Spieltag. Bei (b) zurückbauen.

### 3 · O-68 Abgegangener bleibt in der Aufstellung des Managers – klären und bauen

- **Befund** (Affentest, Manager-Verein `c-kas`; nachstellen mit `npx tsx scripts/affentest.ts --schritte 300 --seed 33 --eine-liga`, ebenso 31, 41–44): Verlässt ein aufgestellter Spieler den Verein (Notfall-Freigabe, Ende des Hochziehens per `expireTempUps`/`sendDown` in `academy/academy.ts`) und gibt es keinen freien Ersatz, bleibt er in der gespeicherten Aufstellung – `coverRound` in `training/injuries.ts` behandelt ihn wie „muss ran“. Nach Ende eines Hochziehens fällt der Kader kurz unter `ROSTER_MIN` (z. B. F 11/12; auch nach `offerTermination` im Sommer G 1/2).
- **Am Code geklärt:** Am Spieltag greift `applyShortage` (`lineup/shortage.ts`): der Abgegangene zählt als Loch, aufgefüllt über 4. Reihe, Nachwuchs, Platzhalter → das **Spiel rechnet richtig**. Falsch ist nur die gespeicherte Aufstellung zwischen den Spieltagen (Anzeige für den Manager) und die Dauerprüfung schlägt an.
- **Lösungen für Matthias:** (a) Abgegangene sofort aus der Aufstellung nehmen (nie „muss ran“ für Spieler außerhalb des Kaders; Lücke bleibt sichtbar, Meldung an den Manager „Aufstellung unvollständig“), Mindestbesetzung beim Manager als Hinweis statt Fehler; (b) nur die Dauerprüfung auf den Spieltag legen; (c) so lassen. Empfehlung (a): der Manager sieht die Wahrheit, keine neue Logik am Spieltag. Prüfen, ob die Oberfläche (S-12-Fragen vor dem Spiel) schon etwas zeigt; neue Meldungsart → Matthias fragen, ob ein Fenster kommt (`CLAUDE.md` Meldungen).
- Gilt sinngemäß für KI-Vereine (B-31 ist gebaut: KI erkennt Abgänge); mitprüfen.

### 4 · O-70 Buchhaltung: mehr Überzahltore als Überzahlspiele – klären

- In 0,05–0,08 % der Spiele (L1, Prüfkette Schritt 2; 13.12.: nie). Wahrscheinlich regelgerecht: 2+2 (`K08.P_2P2` 0,25) und große Strafen erlauben mehrere Überzahltore aus einer Überzahl (`engine/k08/game.ts`: `penalty()` zählt `ppo` je Strafe, Überzahltor ≈ Z. 628 kürzt nur die kürzeste kleine Strafe).
- **Vorgehen:** Beispielspiel `t12:books:liga:1:2026:611:playoff` nachspielen (Werkzeug `scripts/t12`), Strafen und Tore auflisten. Regelgerecht → Prüfregel in `scripts/t12` anpassen (z. B. je Überzahl höchstens so viele Tore wie kleine Strafteile plus große Strafen), Fingerabdruck gleich. Engine-Fehler → Matthias nach Schema vorlegen.
- Warum seit 13.12. neu? Kurz klären (P-27 V2 Strafbank, B-21?).

### 5 · O-71 Tank unter 0 bei Fitness 0 – klären

- Prüfkette Grenzfall „Fitness 0“: Tank außerhalb 0–100 in allen 300 Spielen. Untergrenze des Tanks in der Engine finden (`engine/k08`, Tank). Fehlt eine Begrenzung: als Fehler vorlegen (Engine-Änderung, Fingerabdruck prüfen; kommt Fitness 0 in der Welt praktisch nicht vor, bleibt er gleich). Sonst als Grenzfall der Prüfung dokumentieren.

### 6 · A-58 Testspiel nimmt fertiges Ergebnis von außen an – einordnen

- `playTest` (`flow/testGames.ts`) übernimmt ein `pre: MatchResult` (für das Live-Spiel). Über eine Schnittstelle (App, Mehrspieler) ließe sich ein Ergebnis einspielen. Für R-1 (Einzelspieler) ohne Folge.
- **Matthias fragen:** (a) für Mehrspieler vormerken (Prio C, nach R-1) – empfohlen; (b) jetzt absichern (Ergebnis nur annehmen, wenn es zu Startwert und Aufstellung passt). Ebenso prüfen, ob Liga-Spiele einen solchen Weg haben (`preplayed`).

### 7 · Offene Exploit-Sonden 5, 6, 9 – am Code prüfen

- **5 Förderlizenz hin und zurück** (K-18: `sendOnLoan`/`recallLoan`): lässt sich durch Hin- und Herschicken Stärke, Geld oder Eiszeit-Zuwachs ohne Ursache erzeugen? Regeln zu Rückrufen nachlesen (`docs/k18-*`, Code).
- **6 Zusatzaktionen wiederholen:** alle Maßnahmen mit Wirkung auf Moral, Ruhe, Form, Fitness oder Geld (Team-Event, Familienausflug, Mäzen-Abend, Motivationscoach, Psychologe, Pressekonferenz, Kurz-Lager, Spieltagsaktionen) – Grenze je Saison/Woche oder Kosten, die die Wirkung aufwiegen? Bekannt: Einzelgespräch 3 je Spieler und Saison, Kurz-Lager 2 je Saison.
- **9 Reihenwechsel im Live-Spiel ohne Grenze:** gibt es eine Grenze, und hat häufiges Wechseln eine Wirkung (Tank, Eiszeit)? Falls nur über die Oberfläche prüfbar: als Punkt für Schicht 2/10 notieren.
- Je Sonde Urteil: kein Exploit / Lücke (beheben, Matthias vorlegen) / gehört in eine andere Schicht. Ergebnis in `docs/t14-testkonzept.md` (Schicht 1, Exploit-Sonden) nachtragen.

### 8 · M6 Plattform-Abgleich – Lauf auf dem Laptop (≈ 5–10 min, vorher fragen)

- Code-Stand von `t14-runde` (nach Punkt 1–7) als neuer Ordner `hm-t14r-<sha>` auf den Laptop; dort `pnpm fingerprint` (oder `pnpm check:full --umbau` ohne Tests, je nachdem was schneller ist); Vergleich mit `scripts/fingerprint-basis.txt` aus der Cloud. Gleich → K1 auch plattformübergreifend grün.

### 9 · O-69 Laufplan an die gemessene Rechenzeit anpassen – Doku

- Gemessen (L1, 8 Kerne Laptop): Labor ≈ 40–45 s je 10.000 Spiele (13.12.: 24–29 s), Welt 8 × 3 ≈ 16 min (Plan 5–7 min), Prüfkette Phase 1 komplett mit 3 Welt-Läufen ≈ 1 h 35 min, L1 gesamt 1 h 52 min.
- `docs/t14-laufplan.md`: Zeiten aller Läufe L2–L15 neu schätzen, Läufe über 2 h teilen (Regel: Testschritte ≤ 2 h, nur der lange Lauf am Ende darf länger). Ursache der Verlangsamung nur notieren (gehört mit O-49 in Schicht 11).

### 10 · Nachweis und Abschluss

- Affentest auf dem Endstand: mindestens 4 Läufe `--schritte 300 --eine-liga` (Startwerte 41–44) und 2 Läufe `--schritte 80` alle Ligen (45, 46). Erwartung: kein Absturz, kein Format-/NaN-Fehler, O-68 verschwunden (bei Lösung a).
- `pnpm check:full` (Ursachen jeder Fingerabdruck-Abweichung nachweisen; ggf. `--save`).
- Doku: CHANGELOG (Abschnitt „T-14 Schicht 1“ ergänzen, P-28 nennen), Backlog (A-59, B-32, O-68, O-70, O-71, A-58, O-69 Status und nächster Schritt; P-28 auf „Phase erledigt“ mit Verweis auf H1), `docs/t14-testkonzept.md` (Ergebnis Schicht 1 nachtragen, Ampel K3/K5 neu), `docs/t14-laeufe.md` (Läufe).
- Zweig `t14-runde` pushen; Arbeitsstand an den Runde-Chat zurückgeben; Matthias in wenigen Sätzen: was gebaut, was entschieden, was der Runde-Chat bei H1 noch tut (Freigabe, Wechselwirkungs-Check 8 × 6, Tag `t14/schicht-1`).
