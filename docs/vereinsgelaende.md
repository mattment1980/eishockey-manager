# Vereinsgelände und Ruhmeshalle (P-23)

Regeln, wie sie gebaut sind. Konzept mit allen Entscheidungen: `docs/p23-vereinsprestige.md` (V1–V28), Bau: `docs/p23-bauanleitung.md` (B1–B10). Zahlen: `core/src/config/grounds.ts`, Übersicht `docs/parameter.md`. Schalter `P23.ON` bleibt bis zum Vergleich mit/ohne P-23 in T-14 (T-15, danach Abbau A-56).

## Grundsatz

Keine Wirkung auf die Spielmechanik. Engine, Moral, Markt, Angebote, Marktwert, Sponsoren und Zuschauer lesen nichts davon. Wege ins übrige Spiel: Geld (Bausumme, Unterhalt) und Vertrauen der Vereinsführung. Manager und KI gleich, Vereinstypen gleich.

## Erwartung und Prestige

- **Saisonwert** = Siegquote der Hauptrunde × 50 + Playoff-Punkte (Klassenerhalt 0, Pre-Playoffs 5, Viertelfinale 15, Halbfinale 25, Finale 35, Meister 50; Abstieg zählt wie 0), mal Faktor der Ligaebene (1,0 / 0,1 / 0). Siegquote = (Siege + Siege nach Verlängerung) ÷ Spiele.
- **Erwartung** (`club.lead.prestigeClaim`, Start 0) rückt nach jeder Saison um 20 % Richtung Saisonwert – auch beim Aufsteiger, im Sanierungsfall und nach einem Abstieg.
- **Prestige** = Grundausstattung (25 × Anteil der erfüllten Lizenzauflagen der Liga 1, über `venueShortfalls`) + 2 für VIP Stufe 3 + 2 für Komfort Stufe 3 + Punkte der Bauten auf dem Gelände × Zustand.
- **Vertrauen:** Rückstand (Erwartung − Prestige) bis 10 frei; darüber 2 / 4 / 6 Vertrauen je Jahr in Folge (höchstens 3 Jahre gezählt). Ruht beim Aufsteiger und im Sanierungsfall. Zeile „Ansehen“ in der Saisonbilanz in Worten (`lead/prestige.ts`, Einbau in `leadReview`).

## Bauen

- 8 Bauflächen, 40 Bauschritte, 75 Punkte, 24,5 Mio. € (Katalog `arena/grounds/catalog.ts`). Preis je Punkt nach Stufe 100 / 150 / 250 / 350 / 450 / 550 T€; Statuen 300 T€, jede weitere +200 T€.
- Bauzeit 2 / 2 / 3 / 4 / 5 / 6 Monate, Statue und Renovierung 2. Je Baufläche ein Auftrag, insgesamt beliebig; Statuenallee immer einer. Bezahlt sofort aus dem Konto (Buchung „Vereinsgelände“), kein Kredit, kein Anteil der Stadt.
- Kunstsammlung ab Verwaltungsgebäude (Kennung `office`) Stufe 1; Statuen ab Museum Stufe 3, nur für Legenden ohne Statue, 5 Sockel. Der Manager wählt die Legende.
- Ist ein Bauwerk verfallen (ab „Vernachlässigt“), geht die nächste Stufe erst nach der Renovierung.

## Unterhalt, Verfall, Renovierung

- Unterhalt 12 % der Bausumme je Saison, je Bauwerk schaltbar; steht in den festen Monatskosten (Planung, Gehaltsrahmen, Monatsbuchung).
- Jeder Monat ohne Unterhalt zählt und schreibt den gesparten Unterhalt als „aufgelaufen“ an. Nach je 12 Monaten eine Zustandsstufe schlechter: Gepflegt 100 % → Vernachlässigt 90 % → Verfällt 70 % → Baufällig 40 % → Ruine 0 %. Die Stufe bleibt. Wieder einschalten hält den Stand, heilt nicht.
- Renovierung = aufgelaufen × 1,5, höchstens 72 % der Bausumme; danach gepflegt.
- Nur für die Prestigebauten; die Halle bleibt wie bisher (Stilllegen E21).

## KI (`club/groundsAi.ts`)

Kader vor rentablen Investitionen vor Prestige, nie auf Kredit. Sommer nach der Saisonbilanz (nach dem Hallenbau), Winter aus dem Rest des Überschusses (`aiSurplusSpend`). Nur bei Rückstand und erst, wenn die Erwartung über der Grundausstattung (25) liegt (Rauchtest 16.12.2026: sonst bauten Vereine der Liga 2 bei winziger Erwartung); bis 10 Punkte nur mit „Geld übrig“ (`AI_VENUE.SPARE`), darüber bis zur Reserve (`AI_VENUE.RESERVE`). Billigster Punkt zuerst (Bauschritt, Renovierung, Statue), höchstens 3 je Anlass, ohne Bauzeit. Ab Eskalationsstufe 1 nichts Neues, ab Stufe 2 Unterhalt aus, auf Stufe 0 mit Geld wieder an.

## Ruhmeshalle (`season/hall.ts`)

- Am Verein gespeichert, für alle Vereine, immer geführt; sichtbar nach Museumsstufe (Pokale ab 1, Trikots ab 3, Bestenlisten ab 4).
- **Legenden:** beim Karriereende (`data/transition.ts`) jeder Spieler mit mehr als 10 Saisons für den Verein; Rückennummer nur, wenn er sie dort trug; Torhüter mit Siegen und Shutouts. Keine erfundenen Altlegenden.
- **Bestenlisten:** Punkte, Tore, Spiele, Strafminuten, Torhüter-Siege, Torhüter-Shutouts; Hauptrunde und Playoffs zusammen; nach jedem Saisonarchiv fortgeschrieben; 25 gespeichert, 10 gezeigt.
- **Pokale** aus dem Saisonarchiv (`clubTitles`), nichts gespeichert.

## Meldungen (nur Manager)

`prestige` (Fenster, einmal: Rückstand erstmals über der Toleranz, mit Zitat) · `prestige.note` (Liste: Bauschritt oder Renovierung fertig, baufällig) · `hall` (Fenster: Aufnahme in die Ruhmeshalle) · `stadium.build` (Fenster: letzte Stufe oder Statue fertig). Texte `core/content/grounds/texts.ts`.

## Oberfläche

Verein › „Stadion & Gelände“ mit Unterreitern Halle, Vereinsgelände, Ruhmeshalle. Inhalt aus `groundsView`, `groundsTotals`, `prestigeStand`, `clubTitles`. Darstellung am großen Bildschirm in `GROUNDS_DISPLAY` (Karten; Geländebild ist ein Versuch, V28). Bilder nur über `groundsImage(plot, level, decayed)` in `web/src/images.ts` (`grounds/gelaende-kachel-<fläche>-<stufe|verfall>`); fehlt ein Bild, zeigt die Kachel die Fläche mit Namen.

## Messen

Labor: `data/lab/grounds.ts`, Bericht `sim-ergebnisse/<lauf>/p23.md` (nur mit Schalter). Langzeitmessung und Zielwerte in T-14 Schicht 6/7 (O-63), Vergleich mit/ohne P-23 (T-15).
