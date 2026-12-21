# Start-Briefing: T-14 Schicht 3 Punkt 5 – Ruhe im Verein (Übergabe 21.12.2026, 20:45)

**Ablauf ersetzt durch `ruhe-ohne-eingriffe.md` (21.12.2026).** Für den nächsten Chat. Zuerst `CLAUDE.md`, `docs/arbeitsstand.md`, dann dieses Briefing; Einzelheiten in den verlinkten Dateien.

## Worum es geht
Ganzheitliche Analyse des Kreislaufs **Form – Moral – Vertrauen** (Schicht 3 „Zustand“ von T-14). Kern ist die **Ruhe im Verein**
(`core/team/calm.ts`): Ruhe = (Kabine + Führungslage) × Umfeld; Führungslage = Vorstand 0,3 · Fans 0,3 · Finanzen 0,2 · Mäzen 0,2,
je Teil (Wert − Mitte) × 2,5. Die Ruhe wirkt über den Druck von außen (`MORALE_MIDDLE.OUTSIDE_W`) auf die Moral-Mitte, Moral zieht die Form.
Kippen (Ruhe < −40 ≥ 6 Wochen), Zurück (Ruhe > −10 am 1. Spieltag der nächsten Saison), Euphorie (> +40 ≥ 6 Wochen) – Abschnitt E der Abdeckungsliste.

**Ziele:** Kipper 1–2 je Liga und Saison (gut gebaute < 10 %); **70 % zurück, Definition bleibt** (Matthias 21.12.: die KI soll Probleme lösen,
nicht die Engine sie vermeiden); Euphorie ≥ 1 je Liga und Saison, davon ≥ 20 Wochen ≤ 20 %; Moral-Phasen 2–3 je Liga (E3.34).

## Grundsatz und Plan (Matthias 21.12.2026)
Die Teile der Ruhe müssen **ohne Eingriffe** über alle Vereine im Mittel ausgeglichen sein (einzelne Vereine dürfen gut/schlecht liegen).
Eingriffe von Manager und KI verschieben dann nachvollziehbar, jeder mit Wirkung und Preis.
1. **Laborvariante „ohne Eingriffe“**: alle Eingriffe der KI, die Ruhe, Fans, Vorstand, Kabine berühren, im Code finden; je Eingriff Schalter
   (vorhanden oder fürs Labor neu): Spieltagsaktionen, Termine (`EVT.AI_TERMIN_CHANCE`, `AI_PROMO_CHANCE`), Pressekonferenz (`EVT.AI_P12`),
   Sommerlager (`CAMP.AI_ON`), Trainerwechsel (`COACH_FIRE`), Auflösung Unruhestifter (`TROUBLE_RELEASE`), Fanbetreuung auf „normal“,
   Psychologe, Team-Events, Preise. Liste dem Nutzer vorlegen.
2. **Paket 1 – ohne Eingriffe einpendeln**: Gesamtvorlage → Entscheidung → bauen → Diagnoselauf ohne Eingriffe. Kandidaten aus Vorlage 1:
   Finanzen Stufe 0 = 0 (heute +20), „Zufall ist im Mittel neutral“ (zufällige Anlässe gleichen Fans/Vorstand/Beziehungen über die Ausgänge aus),
   Mäzen-Formel an Mitte 60 (heute 50, Fehler), Pleitenserie bleibt, Kabine-Grundniveau L1 prüfen.
3. **Paket 2 – Eingriffe ausgewogen anbieten**: Wirkung und Preis je Eingriff gegen die Grundlinie; Entscheidung, wie weit gute Führung
   über 0 hebt; Gegenmittel bei Kippern (Trainerwechsel im Sommer und ab Stufe 2 = A-73, Auflösung Unruhestifter = O-87),
   Gehaltsplanung der KI (O-86, Ursache erst messen). Diagnoselauf mit KI-Führung.
4. **Ein voller Lauf** (Vorgänger gegen neu, Vollvergleich `bericht.md`/`t10.md`/`schicht3.md`/`p25.md`, Zerlegung), Freigabevorlage mit „Nicht geprüft“.

**Regeln dieser Arbeit:** höchstens zwei Gesamtvorlagen (eine je Paket), danach Konzeptfrage statt dritter Runde; neue Befunde auf die Liste der
nächsten Vorlage, nie direkt in den Code; jede Änderung beantwortet: neuer Zustand? zweiter Rechenweg? vorhandene Stellschraube reicht?
Wirkungsprüfung vor jedem Lauf (`CLAUDE.md`). Nach jedem Schritt den Gesamtplan nennen (Wunsch Matthias). Eine Frage von Matthias ist keine
Freigabe. Läufe auf seinem Laptop, vorher fragen, Ziel des Laufs nennen; Diagnose = 2 Welten (11, 12) × 4 Saisons ≈ 20 min.

## Stand Code (Zweig `t14-runde`, 9fc5b63 – nicht online)
- Schalter aus = Spiel unverändert. Variante **`p7-fans-vorstand`** = `p6-final` (E3.34–E3.41) + `FANS_T14.ON` (E3.42) + `BOARD_T14.ON`
  (E3.43 Sommer-Neustart) + `REL.STREAK_REG_ONLY` (E3.44). Vorgänger **`p7-ohne-serie`** (Serie zählt alle Niederlagen).
- Zurückgenommen (R2): monatlicher Zwischenstand des Vorstands (`boardSnap`), Serienabzug im Zwischenstand.
- Messwerkzeuge: `scripts/t14/ruhe-zerlegung.ts <welt> <saisons> <variante>` (Teile der Ruhe, Kipp-/Euphorie-Phasen, Saisonbilanz- und
  Sommersprung, Fans nach Platz gegen Stärkerang, Quellen von Vorstand/Fans/Kabine, Gegenmittel bei Kippern), `scripts/t14/vergleich.ts`
  (Vollvergleich zweier Varianten aus `ergebnis.json`), Bericht `simlab` mit Umfeldzeilen im Variantenvergleich.
- Offen vor dem Merge: `check:full` (Fingerabdruck mit Schaltern aus), Schalter-Abbau nach Übernahme, Anzeige für den Manager (Saisonbilanz,
  Nachricht zum Sommer-Neustart).

## Befunde (Einzelheiten `docs/t14-daten/ruhe-eingaenge.md`)
- **Lauf P7** (8 × 4, `S3b-p7/`): Fans-Regel und Sommer wirken (Euphorie ≥ 20 Wo 49/58/40 → 41/36/28 %), aber Vorstand fließt ≈ −12 je Saison ab,
  fast ganz aus der Pleitenserie (Quellenzerlegung). Folgen fürs übrige Spiel klein (Auslastung −1…−2 Pp).
- **Diagnose P8** (`S3b-p8/`, mit E3.44): Beitrag zur Ruhe L1/L2/L3 – Fans +14/+13/+11, Kabine +7…+12/+5/+1…+8, Finanzen +5, Mäzen +2, Vorstand −4/−9/−12
  → Ruhe +25/+15/+6. Fans im Gleichgewicht aus Ereignissen +15…+25, Mitte +10, Heimspiel +4 gegen Rückpendeln. Vorstand: Serie −5, Gehalt
  überzogen −1,5…−5 (Kipper −10). Kipper 1,4 je Liga (im Ziel), zurück 31 %, Euphorie ≥ 20 Wo 34 %. Gegenmittel bei Kippern: Trainerwechsel
  in der Saison 7/23, im Sommer 0/12, Auflösung nie.
- Gegenmittel der KI aus dem Code: Trainerwechsel gesperrt ab Stufe 2 und nie im Sommer; Auflösung schließt sich praktisch aus; Sommerlager
  wirkt nicht auf Beziehungen; Feindschaften überdauern den Sommer.

## Entscheidungen (Abdeckungsliste `docs/t14-daten/abdeckung-schicht3.md`)
E3.34–E3.41 Moral, Form, Fitness, Wirkung, Heimkabine (`p6-final`); E3.42 Fans gegen die Erwartung; E3.43 Sommer-Neustart (Zwischenstand
zurückgenommen, R2); E3.44 Pleitenserie nur regulär; Ziel „zurück“ bleibt; Paket 1/2-Trennung. Gesamtvorlage 1: `gesamtvorlage-ruhe-1.md`
(noch nicht entschieden, wird auf Paket 1 und 2 aufgeteilt). Backlog neu: O-86, O-87, O-88, A-73, I-65.

## Danach offen in Schicht 3
Moral-Phasen L2/L3, Spiel-Labor M3a mit Endstand (E3.17, E3.33), `simlab eichen`, Ziele der neuen Info-Zeilen, E3.29 Kondition, Übernahme der
Varianten, toter `K08.K_G`, `check:full --save`, Freigabevorlage, Gegenprüfung durch einen zweiten Chat.

## Laptop-Läufe (so lief es heute)
`git archive` ohne `docs` und `apps/web/public` → `Dokumente\phm\hm-<name>-<sha>` entpacken (device_bash), `docs` aus einem älteren Ordner
kopieren, `.bat` (CRLF, PATH auf `tools\node`/`tools\pnpm`, Log `t14-<name>.log`), Start per Doppelklick im Explorer (Explorer nur „click“,
Zugang läuft nach 2 h ab; offene Explorer-Dialoge blockieren Klicks – dann Matthias bitten).
