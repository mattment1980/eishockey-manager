# Startprompt Runde-Chat T-14 – ab Schicht 8 (Stand 19.12.2026)

Du bist der Runde-Chat der Test- und Kalibrierrunde T-14 im Projekt Pro Hockey Manager. Schicht 1 und 2 sind fertig und online. Du machst weiter mit **Schicht 8 Teil 1 (Nennstärke)**.

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen (Code und Doku liegen dort; `t14-runde` ist mit `main` gleich).
2. Lesen: `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md`.
3. Lesen: `docs/t14-startprompt.md` – die allgemeinen Regeln der Runde gelten weiter (Arbeitsweise, Doku, Abbruchregel).
4. Lesen in `docs/t14-testkonzept.md`: Schicht 2 „Ergebnis“ (Entscheidungen E2.7–E2.33) und **Schicht 8** vollständig.
5. Lesen: `docs/t14-daten/L2d/buendel.md` (Endstand der Messungen von Schicht 2), `docs/t14-daten/wirkungskarte.md`, `docs/t14-daten/L2-L3/soll.md`.
6. Im Arbeitsstand eintragen (Art „Spiellogik“, Kennung T-14, Zweig `t14-runde` neu von `origin/main`) und sofort nach `main`.

## Stand

- **Online:** Schicht 2 mit P-29 Wertelogik (`main` 9ee2407, Rücksprung `release/v1.52`), Schalter `P29` abgebaut (`release/v1.53`). UI-Chat hat danach deployt.
- **Labor (neutral), Liga 1–3:** Tore 5,8–6,2, 10+ ≈ 9–10 % (Ziel ≤ 10 %), knappe Spiele 42–45 %, Strafminuten 6,4–7,1, +1 Stärkepunkt ≈ 62 % (Laborziel 62–64 %, E2.2).
- **Würfeltabelle** neu (+1 Stärkepunkt 61,5 / 59,8 / 60,8 %); `check:full --save` am 19.12. (neue Basis).
- **Offen und bewusst verschoben:** Stärkekurve über die Anzeige → Schicht 8 (E2.27); Schlusslicht Liga 1 → Schicht 4 (O-60); Verlängerung fast Münzwurf → P-11 (B16); Welt hat weniger Tore als das neutrale Labor → Schicht 3 (O-79); Auslastung Liga 1 87 % → Schicht 6; `K08.K_G` nur noch Umrechnung der Torhüter-Tagesform (`goalieStatePoints`) → Schicht 3 / Schicht 8 Teil 2.
- **Wechselwirkungs-Check Q2 nach Schicht 2 ist gelaufen** (19.12., `docs/t14-daten/Q2/`): ohne Befund; Spielbild der Welt im Ziel; Stärkekurve an der Anzeige 60–62 % (Ziel 64–66) und Fangquote 90,0 % (Ziel 90,2–91) sind die Ausgangslage für Schicht 8.

## Schicht 8 – worum es geht

- **Teil 1 (jetzt): Nennstärke** (`overall`, `slotRating`, `teamStrength`, Gewichte `OVERALL_W` in `config/engine.ts`). Frage: Zählt die Anzeige die Spielerwerte so, wie sie seit P-29 im Spiel wirken? Leitplanken E8.1: Summe stimmt (+1 Anzeigepunkt ≈ +1 Wirkung), kein großer Wert unsichtbar, je Wert halb bis doppelt. Kennzahlen K8.1–K8.4 im Konzept.
- Bekannte Ursache der flachen Stärkekurve: `OVERALL_W` zählt Kopfwerte (Spielintelligenz, Antizipation, Nervenstärke, Einsatz) absolut, die Engine seit E2.24 gegen das eigene Niveau des Spielers. Kopfspieler-Test (buendel.md Abschnitt 3): Kopf macht ≈ 36 % der Wirkung aus, Anzeige ≈ 37 %.
- `overall` steckt an über 30 Stellen (Markt, Scouting, KI-Kader, Auto-Aufstellung, Entwicklung, Nachfrage) – jede Änderung ganzheitlich prüfen.
- **Teil 2 (später, mit Schicht 3): Tagesstärke** (`dayStrength`, `effectiveRating`: Zustand und Torhüter-Tagesform), Vorschau und Favoritenanzeige.

## Arbeitsweise mit Matthias (aus Schicht 2)

- Deutsch, knapp, einfach, mit Beispiel; **Fachbegriffe gerne Englisch** (Forecheck, Breakout, Trap …).
- Vor jedem Schritt kurz sagen, was du vorhast. Entscheidungen einzeln, nach Schema Situation → Complication → Optionen → Empfehlung, mit **anklickbaren Fragen** (er ist oft am Handy).
- **Siegchance in % von 50 % aus** angeben, nicht „Punkte“.
- **Schrittweise rantasten** statt großer Läufe: erst Code und Wirkungskarte, dann kleine Läufe, erst gebündelt messen. Vor jedem Lauf fragen.
- Keine Parameter, die nur für eine Liga gelten. Keine Hilfsgrößen.

## Laptop – praktische Hinweise

- Ordner `C:\Users\regis\Documents\phm` (VM `$HOME/mnt/phm`). Code als `git archive` ohne `apps/web/public` und `docs` (≈ 2 MB) aus der Cloud per `device_commit_files` ablegen und in der `.bat` mit `tar -xzf` entpacken (Entpacken über die VM ist zu langsam).
- `.bat` mit CRLF; Start per Doppelklick im Explorer (Hintergrund-Klick auf die Zeile, vorher „aktualisieren“).
- **Auf dem Laptop gibt es kein `git`:** `check:full` in der Cloud rechnen (≈ 11 min); `simlab eichen` auf dem Laptop (≈ 3 min).
- Varianten in der Kette ohne eigenen `salt` mit `:` oder `|` (ungültige Windows-Dateinamen).
- Auswertung Spielerwerte: Wirkung = halbe Spanne zwischen +1 und −1 Streuung (`diff.pWin.m` der Kette), Anteil an der Summe der Position, Klassen nach E2.7 (groß ≥ 10 %, klein ≥ 3,3 %). Messgenauigkeit je Wert bei 10.000 Spielen ≈ ± 0,7 Punkte.
