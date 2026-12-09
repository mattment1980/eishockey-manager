# Betrieb & Geschäftsstelle (S-02b)

Stand: 03.12.2026 · Konzept und Entscheidungen: Claude-Projekt `betrieb-geschaeftsstelle.md` · Code `packages/core/src/business/`, Stellschrauben `config/business.ts`, Schema `schema/business.ts` (`Club.business`)

Fortsetzung von S-02a (`docs/stadion.md`): Die übrigen Einnahmen und Ausgaben hängen an Entscheidungen statt an Pauschalen oder „Prozent vom Etat“. Jeder Posten skaliert mit einem **echten Kostentreiber**; die Stufe „normal“ ist so geeicht, dass die Summe ungefähr den bisherigen Pauschalen entspricht.

## Grundprinzip

- Jede Entscheidung hat drei Stufen (sparsam / normal / stark bzw. eigene Namen). Kosten laufen monatlich (bzw. je Heimspiel/Auswärtsfahrt) und stehen in Etatplanung, Saisonkalkulation und Liquiditätsprognose.
- **Der Geschäftsführer (Staff) verstärkt die positiven Wirkungen aller Abteilungen** (`gmAmp`: ohne GF ×0,7, Vermarktung 10 ×1,0, 20 ×1,3). Negative Wirkungen sparsamer Stufen bleiben.
- Der Presseraum (S-02a) verstärkt Marketing und Medienteam.
- Oberfläche: **Verein › Standort** mit drei Bereichen (Geschäftsstelle · Reisen & Ausrüstung · Ansehen & Fans); Sicherheitsdienst unter **Verein › Stadion**; Betreiber-Anträge unter **Verein › Halle**. Texte ohne Engine-Zahlen.

## Geschäftsstelle – vier Abteilungen

| Abteilung | Kostentreiber (normal) | Wirkung sparsam / normal / stark |
|---|---|---|
| Vertrieb & Ticketing (`sales`) | 6.000 € + 0,32 € je Platz und Hauptrunden-Heimspiel; Playoff-Heimspiele extra | Dauerkarten −10 / 0 / +12 %; Einzelkarten −3 / 0 / +4 % (Nachfragefaktor); Business −5 / 0 / +8 % |
| Marketing (`marketing`) | Liga (175 / 60 / 20 / 7 T€) × Einwohnerklasse (`INVEST.MARKETING_CITY`) | Treue je Saison −1,5 / 0 / +2; Fanbasis −0,6 / 0 / +0,6; Image (Marktwert) −2 / 0 / +3 %; Fanshop-Umsatz −5 / 0 / +8 % |
| Fanbetreuung (`fancare`) | 850 € je Fanbasis-Punkt × Ligafaktor (1 / 0,45 / 0,18 / 0,08) | Fanstimmung pendelt zu 50 −4 / 0 / +5; Preisärger ×1,2 / 1 / 0,7; Vorfall-Risiko ×1,3 / 1 / 0,7 |
| Verwaltung (`office`) | Liga (60 / 25 / 10 / 4 T€) + 700 € je Vertrag (Spieler und Staff) + 0,8 % des Etats | Pannen je Monat 7 / 1,5 / 0,2 % (Strafe nach Liga, Meldung `office.mishap`); Einkauf (Spieltag, Ausrüstung, Reisen) ×1,02 / 1 / 0,97 |

Kostenfaktor je Stufe `OFFICE_COST` 0,6 / 1 / 1,6. Die alte Investitionsstufe Marketing ist jetzt die Abteilung Marketing (Migration 24 → 25); der Nachwuchs läuft seit S-01 über die Akademie.

## Medienteam und Fanshop

- **Medienteam** keins / klein / professionell: Kosten 0 / 24 / 68 T€ × Ligafaktor (1 / 0,5 / 0,25 / 0,1); eigene Medieneinnahmen (`mediaOwn`) je Fanbasis-Punkt 0 / 330 / 820 € × Ligafaktor × Presseraum; Image −1 / 0 / +2 %; **postet im Feed** als eigener Verein (Absender `club`, Chance je Spiel 0 / 25 / 55 %, dazu unter der Woche).
- **Fanshop als drei Verkaufsstellen:** Shop in der Halle (klein / normal / groß, wie bisher `stadium.shop`), **Store in der Innenstadt** (keiner / klein / Flagship: Miete nach Einwohnerklasse 15–60 T€ × 1 / 2,4; Umsatz 35 / 80 % des Hallen-Shops × Laufkundschaft; Fanbasis +0,15 / +0,4 je Saison), **Online-Shop** (keiner / einfach / professionell: 12 / 40 T€ fest; Umsatz 15 / 42 % × Marketing). Warenkosten wie in der Halle.

## Sicherheitsdienst (Stadion)

- Kosten je Heimspiel: 1,0 € je Zuschauer × Stufe (0,65 / 1 / 1,5) × Hochrisiko (Derby, Playoffs ×1,25). Der Spieltagsbetrieb ohne Security sank dafür von 2,5 auf 1,5 € je Zuschauer.
- **Vorfälle** je Heimspiel (deterministisch): Chance 7 / 2,5 / 0,8 % × Derby 2,5 × Playoffs 1,5 × Gästeblock × Fanbetreuung. 25 % sind schwer. Verbandsstrafe nach Liga (schwer ×4, Buchung `fines`), Sponsorenstimmung −1 / −4.
- **Sanktionen:** zwei schwere Vorfälle in zwölf Monaten → Teilsperre der Stehplätze (50 %) beim nächsten Heimspiel, drei → **Geisterspiel** (keine Zuschauer, keine Tickets). Meldungen `security.incident`, `security.sanction`.
- Stark: Familien fühlen sich sicherer (Sitzplatz-Nachfrage +3 %, sparsam −2 %).

## Reisen

- **Echte Entfernung:** Koordinaten je Stadt (`business/geo.ts`), Straße = Luftlinie × 1,25; unbekannte Stadt 260 km Luftlinie.
- Kosten je Auswärtsfahrt: Grundbetrag je Liga + Bus 3,60 € je km (hin und zurück) bzw. Flug 14 € je km + Hotel je Liga, × Leitlinie (0,85 / 1 / 1,2) × Einkauf der Verwaltung.
- Leitlinie sparsam (immer Bus am Spieltag) / normal (Übernachtung ab 420 km) / komfortabel (Übernachtung ab 260 km, Flug ab 650 km).
- **Frische:** Busfahrt am Spieltag ohne Übernachtung kostet ab 220 km je 100 km 1,6 Fitness (höchstens 7) – nur für das Spiel. **Moral** am Spieltag −2 / 0 / +2.

## Ausrüstung und Zeugwart

- Stufe Standard / gut / top: Kosten ×0,8 / 1 / 1,35 (je Kaderspieler + Gehaltsanteil wie bisher), Verletzungsrisiko ×1,05 / 1 / 0,95, Moral am Spieltag −1 / 0 / +1,5, Anteil eines Ausrüster-Sponsors 25 / 35 / 45 %.
- **Neue Staff-Rolle Zeugwart** (`equipmentManager`, Wert Disziplin/Sorgfalt): verstärkt Verletzungs- und Moralwirkung, spart bis 8 % Material. 75 % der KI-Vereine haben einen.

## Betreiberhallen (Ergänzung zu S-02a)

- Tribünen, Komfort, Logen und VIP werden **beim Betreiber beantragt** (`funding: 'operator'`): Der Betreiber baut und zahlt, dafür steigt die Miete dauerhaft um 8,5 % der Bausumme je Saison (`venue.operatorRent`, gebucht als Hallenmiete). Zusage bei Auslastung ≥ 88 % (Tribünen) bzw. voller Business-Ebene (Komfort, Logen, VIP).
- **Dauer-Ausverkauf** (≥ 50 % der Heimspiele mit vielen Abgewiesenen): Der Betreiber baut im Sommer von selbst einen Block – auch beim Manager-Verein (Meldung).
- **KI:** Logen, wenn die Business-Ebene oft ausverkauft und der VIP-Bereich ausgebaut ist; **Übernahme** der städtischen Halle, wenn Kreditrate + Unterhalt − Vermietung unter 85 % der bisherigen Miete liegen (`AI_VENUE.BUY_MARGIN`).

## KI-Vereine

- Wählen zu Saisonbeginn ihre Stufen nach Vereinstyp (`AI_BUSINESS.PROFILE`) und Kasse: Minus/Sanierung → alles sparsam, kein Medienteam; Überschuss → Vertrieb, Marketing, Fanbetreuung eine Stufe höher, Store in der Stadt ab Fanbasis 55 (Flagship ab 75 in Großstädten).
- **Nachwuchs:** KI-Vereine bauen ihre Akademie nach Vereinstyp aus (`data/academy.ts`) und fahren sie nach einem Abstieg im selben Sommer aufs Kostenziel zurück. Der frühere Mindestbetrag (Anteil am Etat × Stufe) ist **vorerst weiter an** (`COSTS.AI_YOUTH_FLOOR`, Langzeit-Test: ohne ihn mehr Sanierungsfälle) – Entscheidung Matthias offen.
- **Im Minus** spart die KI nur, wo es keine Einnahmen und keine Stärke kostet (Medienteam, Läden, Marketing sparsam); Vertrieb, Fanbetreuung, Verwaltung, Sicherheit, Reisen bleiben mindestens normal.
- 85 % der KI-Vereine haben einen Geschäftsführer (`AI_BUSINESS.GM_SHARE`), 75 % einen Zeugwart.

## Übrige Posten

- **Ticketing-Gebühr** des Online-Anbieters 3,5 → 2 % der Ticketeinnahmen (Matthias).
- Echte Fixkosten bleiben fest: Lizenz/Verband, Schiedsrichter, Sozialabgaben, Ligavertrag Medien, Spieltag-Grundpreis.

## Neue Buchungsarten

Ausgaben `sales`, `fancare`, `security`, `mediaTeam`, `fines` (Strafen); Einnahme `mediaOwn`. `office` = Verwaltung, `marketing` = Abteilung Marketing.

## P-09: drei Arten und degressive Form (E47, E19; Schalter `P09.B1`)

- **Art je Bereich** (`STAGE_KIND`): Ertrag (Vertrieb, Marketing, Fanbetreuung, Medienteam, Läden, Geschäftsführer, Sponsorenmanager) – Wahl nach Amortisation gegen die Geduld; Versicherung (Verwaltung, Sicherheit) – Wahl nach Risikofreude; Sport (Reisen, Ausrüstung) – Stärke je Euro. Die Wahl der KI danach kommt mit den Bausteinen 4 und 6; bis dahin wählt sie wie oben.
- **Degressive Form** (`DEGRESSIVE`, gelesen über `business/stages.ts`): mittlere Stufe unverändert (Anker), unterste unverändert, oberste mit gleichem Kostenschritt (Abteilungen ×1,4 statt ×1,6; Sicherheit 1,35; Reisen 1,15; Ausrüstung 1,2; Medienteam 48 T€ statt 68 T€; Flagship-Store Größe 2; Online-Shop 24 T€) und halbem Zusatznutzen (z. B. Vertrieb Dauerkarten +5 % statt +12 %, Marketing Fanbasis +0,3 statt +0,6). Pannen der Verwaltung und Vorfälle bleiben (schon degressiv), ebenso Räume, Komfort, VIP und Akademie (jede Stufe kostet gut das Doppelte bei gleichem Nutzen).
- Vorläufige Werte aus einer Überschlagsrechnung (Matthias 08.12.2026, Variante B); geeicht wird nach der Gesamtmessung nach den Eichregeln aus E47.

## Prüfen

`pnpm check:params business` (Tests `business`, `stadium`, `budget`, `feed`), zusätzlich früheres Skript `econ-check` (heute `pnpm simlab`); Langzeit `pnpm simlab` (erfasst je Verein und Saison `biz`, Auswertung `scripts/betrieb-report.ts sim-ergebnisse/<name>/laeufe`: Stufen, Posten, Vorfälle, Mietaufschlag).
