# P-09 Bauvermerke

Entscheidungen und Abweichungen vom Konzept K-14 (Projekt `k14-konzept.md`), die im Bau getroffen wurden. Zweig `p09-ki-vereinsfuehrung`, Schalter je Baustein in `core/config/p09.ts`.

## Baustein 0 (B0)

- Schalter-Mechanik: zentrale Datei `config/p09.ts`, je Baustein ein Schalter, gilt für KI und Manager; technische Prüfung `P09_ALT=1 pnpm check:full --umbau` (Matthias 08.12.2026, Option A).
- B-10 an der Wurzel behoben: `signYouth` behält den Ausbildungsverein (KI und Befehl des Managers).
- E38: Restwert der Abstiegsklausel bei sicheren Vereinen 0,15 × 0,04 (Abstiegsrisiko im Modell) – gewollt; Rang aus der bestmöglichen Aufstellung (E42) erst in Baustein 2.
- E36: nur der Zuschuss der Nachverhandlung entfällt; der Zuschuss im Paket „Angriff“ bleibt bis Baustein 4 (E8).

## Baustein 1 (B1)

- B-07 (Dauerkarten als Versicherung) wandert in Baustein 2 – es gibt nur die Bewertung im Stresstest, keine Mechanik (Matthias, Option A).
- Ticketpreise (E26, E39; Variante A): Schritt 5 %, Erhöhen ab 95 % Auslastung, Senken unter 70 %, Grenzen 75 % bis 100/110/118 % des üblichen Preises je Preishaltung. KI-Vereine starten neue Welten beim Zielpreis ihrer Preishaltung (bisher erreichten sie ihn monatlich).
- Sperre für den Manager ab dem Dauerkartenverkauf (12.08.) statt ab dem 07.08. – Preise und Dauerkarten passen so zusammen.
- Playoff- und Topspiel-Aufschlag bleiben als Teil der Preisstruktur der Saison und sind mit den Preisen gesperrt (Matthias, Option A; Konzept nahm „kein Playoff-Preis“ an).
- Stilllegen (E21, Variante A): Räume, VIP, Kioske, Komfort, Akademie (Eisflächen, Leistungszentrum, Internat); Erhalt 25 %, Gebühr 10 % der Bausumme, 3 Monate. Felder optional statt Schema-Bruch (alte Spielstände bleiben gültig). KI bis Baustein 2 nur: Räume nach Abstieg still, nach Aufstieg wieder offen; Akademie erst Baustein 6.
- Betriebsstufen (E47, E19, Variante B): Art je Bereich als Daten; dreistufige Bereiche vorläufig degressiv (siehe `docs/betrieb.md`). E19 für Räume, Komfort, VIP, Akademie als „Ertrag je Euro halbiert sich je Stufe“ gelesen – dort schon erfüllt, deshalb unverändert.
