# T-14 Schicht 4 – Übergabe aus Schicht 3 (22.12.2026, 20:10)

**Stand:** Schicht 3 freigegeben und online (`main`, Rücksprung `release/v1.56`). `t14-runde` = Stand `main`. Der Chat zu Schicht 3 ist beendet.

**Vor Beginn lesen:** `docs/t14-testkonzept.md` Abschnitt Schicht 4 · `docs/t14-daten/saison-del.md` (Referenz DEL/DEL2) · Projektanweisungen D.

**Aus Schicht 3 mitgegeben**
- **O-97:** Favoriten gewinnen in Liga 1/2 etwas zu selten (+1: 63,2 / 62,5 / 65,1 %; +3: 83,5 / 82,3 / 86,7 %), 3+ Tore Unterschied 33,0 / 31,9 / 33,4 %. Ist die Tabelle zu ausgeglichen, ist `MOOD.REACT_UP` (19) der erste Hebel; er wirkt in allen Ligen, Liga 3 liegt schon oben im Band (E3.67, `S3d-v4/auswertung.md`).
- **O-83:** Topscorer und Torjäger, jetzt auch Liga 2/3 (Schicht 4/5). **O-60, O-64:** Schlusslicht, Tabellenrechnung.
- Punkteabstand Liga 3: Zielzeile gehört in Schicht 4.
- Richtwerte im Testkonzept sind teils enger als die Referenz (Top 4 gegen Bottom 4: Konzept 74–80 %, DEL 69–81 %, DEL2 64–83 %) → Bänder zuerst mit Matthias festlegen.
- Lauf 4 (8 Saisons, Stand vor S3-37, KI-Welt gleich) enthält schon Zahlen zur Saison: `S3c-ruhe-l4/`; erst dort nachsehen, dann über neue Läufe reden.

**Gesperrt:** Zustand und Kopplung aus Schicht 3 (`STATE`, `TANK`, `MOOD`, `FORM_EXP`, Kabine, `CALM`); Ausnahme nur `MOOD.REACT_UP` nach O-97 und mit Matthias.

**Schalter der Schicht 3** bleiben bis Ende Schicht 6 (A-78). **A-75** (Messfühler) vor dem Endlauf.

**Erster Schritt:** Abdeckungsliste mit Zielwerten, ohne Lauf und ohne Umbau; Entscheidungen einzeln vorlegen; nach jedem Schritt den Gesamtplan nennen.
