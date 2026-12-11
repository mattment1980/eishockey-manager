# T-10 – Themen aus der Teststrategie (Stand 11.12.2026)

Sammlung aus Haltepunkt 1–3 (`docs/t10-haltepunkt1.md`, `-2.md`, `-3.md`). Technisch = Fehler im Code oder in der Messung; inhaltlich = Balancing, Ideen, die nicht greifen, Entscheidungen.

## Technisch

Erledigt: zwei Abbrüche beim Ende der Förderlizenz (S2-17); `AI_YOUTH_FLOOR` entfernt; Tornado-Auswertung beschleunigt.

| Nr. | Thema | Befund | Schwere |
|---|---|---|---|
| T1 | Markt-Stellschrauben ohne Wirkung | `DIRECTOR.AI_BLUR`, `AI_BLUR_CUT`, `MARKET_PRICE.REVERT`, `FREE_AGENTS.LEAVE_WEEK`, `SCARCITY.MAX`: Ergebnis bitgleich mit der Basis – tot oder Überschreibung greift im Labor nicht | hoch (Messintegrität) |
| T2 | Ungültige KI-Angebote | ≈ 24 % der Angebote scheitern in `submitOffer` als „invalid“ | mittel |
| T3 | Eskalationsstufe ohne Hysterese | Stufe steigt und fällt in derselben Saison (Liga 3: 40 % der Vereine); jeder Wechsel löst Maßnahmen aus | mittel |
| T4 | Nicht monotone Gehaltsforderung | junge Spieler: stärker → bis 4 % weniger Forderung (Potenzialzuschlag an „Potenzial − Stärke“) | klein |
| T5 | Toter Code und tote Stellschrauben | 38 ungelesene Stellschrauben; `aiBusinessChoice` in `economy.ts` mit `&& false`; Investitionsstufe Nachwuchs ohne Kosten und fast ohne Wirkung | klein |
| T6 | Testlücken | P-09 E25, E28, E37, E45 a/b/d ohne Test; Kennzahl „Herkunft der Pflichtspieler beim Partner“ fehlt; Manager-Gegenprobe (B6) nicht gerechnet | mittel |
| T7 | Lücken im Messwerkzeug | Standbilder ohne Zuschauerdaten (Hallen-Schwelle); Labor kann Sturm/Abwehr/Tiefe, Chemie, Eingespieltheit nicht getrennt ändern; Saisonstatistik führt einen Spieler nur bei einem Verein | klein |
| T8 | Fingerabdruck-Basis | nach Entfernen von `AI_YOUTH_FLOOR` neu speichern (Freigabe) | Pflicht vor Merge |

## Inhaltlich

**Vereinswirtschaft**

| Nr. | Thema | Befund |
|---|---|---|
| I1 | Liga 1 hortet Geld | Saisonkalkulation plant 10,6 % Überschuss, Rahmen zu 77–80 % genutzt, Polster ohne Grenze (Platz 2: 5 → 25 Mio in 10 Saisons) |
| I2 | „Nur Gehälter“ dominiert | Halle, Geschäftsstelle, Personal, Akademie zahlen sich in 8 Saisons nicht aus |
| I3 | Stärke-Drift (O-31) | Weltschnitt +0,55 je 8 Saisons; Hebel Abbaualter |
| I4 | Einnahmen als einziger Hebel | Wirtschaft hängt fast nur an Sponsoren-Potenzial, Dauerkarten, Medien |

**Jugend (K-18)**

| Nr. | Thema | Befund |
|---|---|---|
| I5 | Akademie trägt sich nicht | Ertrag 3–7 % der Kosten; `YIELD_UP` greift nie, `YIELD_DOWN` erhöht Insolvenzen |
| I6 | Übernahme-Bewertung | abgelehnte Eigengewächse spielen anderswo so viel wie übernommene |
| I7 | Entschädigung und Strafe | Entschädigung neben dem Erstverhandlungsrecht fast wirkungslos; Tabelle steigt mit dem Alter (Richtung offen); Strafe ≈ doppelte Ersparnis, in Liga 1 praktisch nie fällig |
| I8 | Junge Deutsche | Nachfrage nur über den Pflichtwert; Zielbestand scheitert am Budget |
| I9 | Kooperation | 59 % Rückrufe; Liga 2 → 3 fast immer abgelehnt; Eiszeit „top“ nie |

**KI-Optionen**

| Nr. | Thema | Befund |
|---|---|---|
| I10 | Nie gewählt | Hallenkauf, Neubau, Presse 3, Medienteam/Onlineshop „pro“, Akademie-Schwerpunkt und -Breite, Taktik d2d/carry/fair |

**Engine**

| Nr. | Thema | Befund |
|---|---|---|
| I11 | Torflut | Spiele mit 10+ Toren zu häufig; Verlängerungen knapp zu wenig; Liga 3 zu viele klare Siege |
| I12 | Taktik | mehrere Einstellungen klar besser als Standard (bis +4 Punkte), zusammen dominant |
| I13 | Zustand | Moral fast wirkungslos, Fitness sehr stark, Torhüter schwächer als angenommen (unsicher) |
| I14 | Würfeltabelle | ausgeglichener als die Engine (nur für Wirtschaftsläufe relevant) |

Offene Entscheidung außerdem: neue Meldungsarten für K-18.
