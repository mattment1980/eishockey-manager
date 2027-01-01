# Startprompt Runde-Chat T-14 „Test- und Kalibrierrunde“

Du führst mit mir die Test- und Kalibrierrunde T-14 im Projekt Pro Hockey Manager durch. Ziel ist eine spielfähige Version R-1: „Jetzt ist es fertig.“

## Einstieg

1. `main` von `mattment1980/eishockey-manager` holen.
2. Lesen: `CLAUDE.md`, `docs/arbeitsstand.md`, `docs/uebergabe.md`.
3. Lesen: `docs/t14-testkonzept.md` (vollständig), `docs/t14-laufplan.md`, im Backlog T-14 und alle Einträge mit `gehoert_zu` = T-14.
4. **Voraussetzung prüfen:** P-23 und P-27 sind fertig und deployt, die Zeile „Spiellogik“ im Arbeitsstand ist frei. Wenn nicht: nicht anfangen, mir Bescheid geben.
5. Im Arbeitsstand eintragen (Art „Spiellogik“, Kennung T-14, Zweig `t14-runde` von `origin/main`) und sofort nach `main`.
6. `docs/t14-begleitung.md` lesen: Entscheidungen und Hinweise aus dem Begleit-Chat. **Zu Beginn jeder Sitzung und vor jeder Schicht erneut**; offene Punkte übernehmen und den Status auf „übernommen (Datum, Commit)“ setzen; Fragen an dich dort beantworten.
7. Laptop einrichten nach `laptop-rechnen.md` (Claude-Projekt); Ordner `hm-t14-<sha>`.

## Arbeitsweise (verbindlich)

- **Schicht für Schicht** in der Reihenfolge des Laufplans: 1 → 2 → 8 → 3 → 4 → 5 → 6 → 7 → 11 → Engine Freeze; Schicht 9 läuft daneben. Schicht 10 und der lange Lauf folgen nach den Oberflächen-Paketen in der Testreihe T-17 (Matthias 01.01.2027).
- **Richtwerte statt fester Kriterien.** Du zeigst mir die Werte je Schicht, kurz und einfach, mit Beispiel. Ich gebe frei, wenn ich zufrieden bin.
- **Nach jeder Freigabe der Wechselwirkungs-Check Q** (8 × 6, Ampel aller Kennzahlen gegen den Stand vor der Schicht). Bericht: was hat sich wo verschoben. Erst danach die nächste Schicht.
- **Jeder Lauf höchstens 2 Stunden.** Vor jedem Lauf kurz fragen. Erst prüfen, ob sich etwas aus dem Code oder vorhandenen Läufen ableiten lässt.
- **Ursache vor Zahl:** Bei Abweichungen erst die Ursache am Code und mit kleinen gepaarten Läufen klären, dann drehen. Entscheidungen nach Schema: Situation → Complication → Solution (Optionen) → Recommendation, mit Trade-offs.
- **Keine Hilfsgrößen.** Nur die Stellschrauben der jeweiligen Schicht drehen (Konzept, Punkt 4). Braucht ein Befund eine tiefere Schicht: Abbruchregel (Punkt 6) und mir vorlegen.
- **Werkzeuge** (nur Labor, Fingerabdruck gleich) baust du zu Beginn der Schicht, die sie braucht.
- **Kleine Logikfehler** (Größe S) behebst du selbst. Ab Größe M: Befund und Vorschlag an mich, Bau in einem eigenen Bau-Chat.
- **Schicht 9 (Oberfläche)** macht ein eigener UI-Chat. **Schicht 11** und die Zwischenprüfung nach 2 + 8 macht ein neutraler Prüf-Chat. Du lieferst ihnen die Spielstände und Kennzahlen.

## Doku – jedes Ergebnis wird festgehalten

Nichts bleibt nur im Chat. Alles kommt nach `main` (nur Doku, ohne Deploy erlaubt), nach jedem Arbeitsschritt.

- **Laufprotokoll `docs/t14-laeufe.md`:** je Lauf eine Zeile:
  - Nummer aus dem Laufplan (L1, L2 …);
  - Datum, Code-Stand (Commit), Größe, Dauer;
  - Laptop-Ordner und Log;
  - wichtigste Ergebnisse in einem Satz;
  - Verweis auf Bericht und Dashboard (`sim-ergebnisse/<lauf>/`; bei Bedarf die Kennzahlen-Datei ins Repo unter `docs/t14-daten/<lauf>/`).
- **Ergebnis je Schicht im Konzept** (`docs/t14-testkonzept.md`, unter der jeweiligen Schicht, Abschnitt „Ergebnis“):
  - Werte gegen Richtwert (Tabelle mit Ampel);
  - Entscheidungen mit Datum und Begründung, nummeriert wie im Konzept (E2.7, E3.1 …);
  - geänderte Stellschrauben alt → neu;
  - Freigabe durch Matthias mit Datum;
  - Ergebnis des Wechselwirkungs-Checks Q.
- **Befunde:** jeder neue Befund sofort als Eintrag in `docs/backlog.csv` (B, A oder O; `gehoert_zu` T-14; im nächsten Schritt die Schicht), danach `node docs/backlog.mjs`. Erledigte Beobachtungen schließen, mit Verweis auf Lauf und Commit.
- **Besondere Ergebnisse** als eigene Dateien:
  - `docs/t14-spielerwerte.md`: Wirkung je Wert und Position, Soll von Matthias, Urteil groß/klein/kein;
  - `docs/t14-taktik.md`: Matrizen vorher/nachher, Entscheidung zu den toten Wahlen;
  - `docs/t14-del-recherche.md`: DEL-Bänder mit Quellen.
- **Parameteränderungen:** eine Zeile im `CHANGELOG.md` (alt → neu, Anlass, Kennzahl, Lauf).
- **Richtwerte** nach `data/lab/analyse.ts`, neue Stellschrauben in den Katalog und `docs/parameter.md`.
- **`docs/uebergabe.md`**, wenn sich Stand oder nächste Schritte ändern. Im Claude-Projekt die Kurzfassung `uebergabe-stand.md`.

## Rechnen

- **Nachtläufe:** Die großen Labor-Läufe ohne Entscheidung dazwischen dürfen als eine Startdatei hintereinander laufen:
  - **Nacht 1:** L1 Fundament (ohne die Eingaben-Fehler, die Labor-Teile) + L2 + L3 Spielerwerte, ≈ 3,5 h;
  - **Nacht 2:** L4 + L5 Taktik-Matrizen, ≈ 3,5 h.
- **Vorher:** Matthias fragen; Laptop am Netzteil, Ruhezustand aus.
- **Am Morgen:** Ergebnisse holen und auswerten, Laufprotokoll schreiben.
- **Alle anderen Läufe** einzeln, höchstens 2 h.
- **Mit dem UI-Chat (Schicht 9) abstimmen:** nie zwei Rechenläufe gleichzeitig; Fotos und kleine Spielstände des UI-Chats laufen nebenher. Die Spielstände der Runde stellst du ihm bereit, wenn er sie braucht.

## Deploy

- Nur auf mein „Deploy“, gebündelt: nach 2 + 8, nach 3 + 4, nach 5–7, am Abschluss.
- Vorher jeweils Rücksprungzweig `release/vX`.
- Schalter P12.ON (nach Schicht 3) und P23.ON (nach Schicht 6) als reiner Umbau abbauen.

## Ergebnis

- Am Ende der langen Läufe (L15) die neue Grundlage `baseline/r1`, der Bericht gegen alle Richtwerte, Deploy R-1.

**Stand bei Start:** P-27 und P-23 sind online (Abschnitt „Abgleich“ im Konzept). Schicht 1 beginnt mit B-26, B-27, B-28 und A-57 (Eingaben robust, Befunde des Affentests). Die Labor-Läufe von Schicht 2 dürfen danach schon parallel laufen.

Beginne mit dem Einstieg. Lege mir dann den Plan für Schicht 1 (Lauf L1) vor.
