# Startprompt Chat „Meisterfeier“ (I-63) – Stand 23.12.2026

Du baust im Projekt Pro Hockey Manager die **Meisterfeier** (Backlog I-63): Nach einem Titel oder Aufstieg läuft eine
kleine Präsentation mit zufälligen Feierbildern und Folien. Parallel läuft T-14 (Runde-Chat, Schicht 4) – du störst ihn nicht.

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen; `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md` lesen.
2. I-63 in `docs/backlog.csv` lesen (offene Fragen stehen im nächsten Schritt).
3. Bildvorlage ansehen: `docs/t14-bilder-prompt.md` (Aufbau eines Bild-Prompts für ChatGPT), Formate und Typen in
   `docs/bilder-manifest.csv` (Typ E = Graustufen, im Spiel mit der Vereinsfarbe eingefärbt; Typ F = farbig),
   Einbau über `apps/web/src/images.ts` (`FILES`) und `components/Scene.tsx`. Vorhanden: `match/meister`, `match/abstieg`.
4. Vorhandenes für die Folien finden: Abschlusstabelle, Playoff-Baum, Topscorer/Statistik, Ruhmeshalle
   (`apps/web/src/views/club/HallOfFame.tsx`), Ende der Saison im Ablauf (wo erfährt die Oberfläche vom Titel?).
5. Im Arbeitsstand eintragen (Art „Oberfläche“, Kennung I-63, eigener Zweig `i63-meisterfeier` von `origin/main`).

## Rahmen (Matthias 23.12.2026)

- **Stufe 1 jetzt, rein Oberfläche:** Fenster mit 5–6 zufälligen Bildern und Folien dazwischen. **Nichts speichern**,
  kein `schema`, keine Spiellogik in `core`/`data` – sonst kollidiert es mit T-14. Braucht es doch einen Wert aus
  `core`, erst Matthias fragen.
- **Stufe 2 nach T-14:** ein Bild je Titel in die Ruhmeshalle (Datenformat). Jetzt nur als Backlog-Eintrag.
- **Bilder komplett jetzt:** Matthias erzeugt den ganzen Vorrat (≈ 50–60) gleich mit ChatGPT.
- Aus I-63 wird ein eigenes Paket (nächste freie P-Nummer, Release R-1, Prio B) – vor dem Bau anlegen.

## Auftrag – eins nach dem anderen

1. **Offene Fragen mit Matthias klären** (anklickbare Fragen): Auslöser (Meister Liga 1, Meister jeder Liga, Aufstieg,
   weitere Titel?); Folien und Reihenfolge; eigene Bildgruppe für Aufstieg; Typ E (Vereinsfarbe) oder F; wird die
   Feier beim KI-Meister gezeigt (nein, nur eigener Verein?); überspringbar.
2. **Bilderliste und Prompt** als `docs/i63-bilder-prompt.md` nach dem Muster von `t14-bilder-prompt.md`:
   Gruppen (z. B. Kabine, Eis/Pokal, Fans/Halle, Feier in der Stadt, Aufstieg), Dateinamen, Motiv je Bild in Englisch,
   Format, ZIP je Teilpaket (≈ 10–15 Bilder). Verbote wie dort (keine Schrift, Zahlen, Logos, echten Personen;
   Pokal ohne erkennbares echtes Vorbild). Vorlegen, dann Matthias erzeugt; ZIPs kommen in diesen Chat.
3. **Einbau der Bilder:** Dateien nach `apps/web/public/images/<ordner>/`, `FILES` in `images.ts`, Zeilen an
   `docs/bilder-manifest.csv`.
4. **Fenster bauen** (Stufe 1) nach den Oberflächen-Regeln in `CLAUDE.md` (`PlayerName`/`ClubName`, `Scene`,
   keine Engine-Zahlen in Texten, CSS-Regeln, Handy mitdenken). Bildschirmfotos vorher/nachher.
5. **Prüfen:** Typecheck, betroffene Tests, `pnpm check:full` einmal vor dem Merge (Fingerabdruck muss gleich
   bleiben – reine Oberfläche ändert das Spiel nicht).
6. **Deploy nur auf Matthias' „Deploy“**, vorher Rücksprungzweig `release/vX`. Vorher mit dem Arbeitsstand abgleichen,
   dass der Runde-Chat nicht gleichzeitig deployt.
7. Doku: CHANGELOG mit Paket-Kennung, Backlog (Paket erledigt, Stufe 2 als neuer Eintrag), Arbeitsstand austragen.

## Arbeitsweise mit Matthias

Deutsch, knapp, einfach, mit Beispiel. Vor jedem Schritt kurz sagen, was du vorhast. Entscheidungen einzeln mit
Empfehlung. Doku nur im Repo; reine Doku darf ohne Rückfrage nach `main`, Code nur auf „Deploy“.
