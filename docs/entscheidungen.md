# Entscheidungen von Matthias

Grundsatzentscheidungen (Kurzfassung). Detailentscheidungen stehen im jeweiligen Fachdokument (`docs/*.md`) und im Claude-Projekt.

- Fantasienamen + Editor + komfortabler Datenimport
- Multiplayer-fähig angelegt, zuerst private Ligen; übrige Vereine KI; Ligen modular zuschaltbar; Manager können Vereine wechseln
- Hierarchie Welt → Land → Liga → Verein
- Text-Ticker mit Live-Stats (Reihen, Probleme, Breakout usw.)
- Taktik vorher als Regeln festlegen, dann laufen lassen
- Attribute 1–20, grob sichtbar, über Scouting genauer (4 Stufen)
- Zufall moderat: Favorit gewinnt meistens, aber nicht immer
- Traits ändern sich über die Karriere (Trainer, Mitspieler, Mentoren)
- Chemie-System mit Charakteren von Spielern und Staff, kombiniert mit Moral
- Wirtschaft realistisch; Geschäftsführer optional; Hallenausbau später
- V1 Einzelspieler-Test mit DEL2-Modell
- Spielerentwicklung hybrid: monatlich kleine Schritte + großer Schritt im Sommer
- Reihenfolge ab 27.11.2026: Training → Verletzungen & Medizin → Events → Sponsoring → Stadionbetrieb & Zuschauer → Stadionausbau; Multiplayer hinten angestellt
- Falkenstein/Etat (29.11.2026): Etat-Unterschiede bleiben, ein Lauf darf sich auszahlen; Rollenversprechen, die der Kader nicht hergibt, wirken in Verhandlungen negativ
- Live-Spiel (29.11.2026): kein Eingreifen während des Spiels, damit der Online-Modus funktioniert; Fokus Darstellung, Kommentar-Ticker, Vorbericht, Three Stars
- Live-Spiel Darstellung (29.11.2026, nach Prototyp 1): Grundbild nur Drittel in Vereinsfarbe des Teams mit der Scheibe + Puck; Spieler nur in Szenen (große Chancen, Tore, Strafen), langsam, mit Kommentar Takt für Takt unter dem Eis; Tor mit viel „Trara“; Spielerbänke unter der Eisfläche weg, Einheit auf dem Eis oben neben den Strafbänken; Druckmeter unter der Eisfläche. Zeitlupe vor Toren verworfen (verrät das Tor, wirkte komisch)
- Stadion (M12a): 3 Platzbereiche, Spieltagsaktionen je Heimspiel, Catering Eigenbetrieb/Pächter, Zuschauer-Menge und -Stimmung wirken auf den Heimvorteil, Dauerkarten später
- Bilder (29.11.2026): Stimmungsbilder mit ChatGPT nach `bilder-liste.md`; fehlende Bilder vorerst als Platzhalter
- Entwickler-Editor (29.11.2026): Inhalte und Parameter bleiben TypeScript. Mit der Offline-Version (V2) ggf. ein Entwickler-Editor für Parameter, Events usw. – nur für Entwickler, außerhalb des Spiels, im Spiel nicht zugänglich
- Architektur (29.11.2026): Parameter zentral in `packages/core/src/config/` (TypeScript, kein Selbst-Editieren vorerst), Events künftig deklarativ (Sonderfälle mit Code), zwei Prüfroutinen (voll / Parameter), schlanke Doku bei Parameteränderungen – Projekt `architektur-review.md`
- Saisonkalkulation und Schulden (30.11.2026, vor dem Test): Kalkulation über Annahmen-Schalter mit je fünf Stufen (keine freie Eingabe je Zeile), festschreibbar; Schulden „müssen weh tun“ – Zinsen, Transfersperre unter der Kreditlinie, Etatkürzung, Sanierungsfall mit kostenloser Vertragsauflösung (keine Abfindung, kein Punktabzug), sonst Zwangsabstieg bzw. Insolvenz in der untersten Profiliga; gilt auch für die KI, die dafür vorsichtig am Markt agiert (kein Vertrag über 12 % des Gehaltsrahmens, kein Aufrüsten bei schlechter Hochrechnung)
- Wirtschaft (30.11.2026): Vereine nur knapp im Plus (0 bis +2 %); Einnahmen sollen den Etat bestimmen (Marktwert aus Standort, Vereinstyp – Tradition höher –, Fans, Erfolg); Fans in drei Segmenten, nicht an Platzbereiche gekoppelt, Loyalität (langfristig) getrennt von Stimmung (kurzfristig); Sponsoren mit Loyalität; Mäzen kann kleinen Standort ausgleichen; echte Städte für die Vereine (Vereinsnamen bleiben Fantasie); alles vor dem Test in drei Deployments, sauber dokumentiert (Projekt `arbeitsplan-wirtschaft.md`)
- Städte (30.11.2026): echte deutsche Städte, Spitznamen Fantasie und „hart, nicht niedlich“, ohne Präfix (EHC/ERC …); Rosenheim in Liga 2; Standortunterschied zunächst Faktor 2–3 (Stellschraube `MARKET_VALUE.SPREAD`); Reiter „Standort“ mit Stadtbildern am Ende des Wirtschafts-Blocks
- Marktwert (30.11.2026): Zahl nicht offen zeigen, nur sechs qualitative Stufen und Faktoren als stärkt/neutral/bremst; Sponsorenmanager (einstellbar, Skill hebt Sponsorenwert und erleichtert Verhandlungen) kommt in D3; „Stadionerlebnis“ (neue/renovierte Halle, viele VIP-Plätze → höherer Sponsorenwert) mit Stadionausbau 12b
- Wirtschaft D3 (30.11.2026): Sponsorenmanager als eigene Staff-Rolle neben dem Geschäftsführer (Geschäftsführer bleibt für Delegation, Fanshop, Vorstand); Mäzen „spürbar“ – fester Zuschuss ≈ 10–15 % (nach Durchschnittsetat der Liga, gleicht kleinen Standort aus), Bitte einmal je Saison, Ausstieg unter Stimmung 20
- Gehälter (30.11.2026): Forderung richtet sich nach der Stärke des Spielers, nicht nach der Liga – Startgehälter werden an der Stärke kalibriert; Marketing/Nachwuchs als wählbare Posten erst mit Jugendarbeit; Spielernoten 1–6 wie im Kicker; Magazin „Eiszeit“ für alle Ligen
- Gehälter und Kosten (30.11.2026): Staff nach Können bezahlt; kleine Standorte starten mit schwächeren Kadern; Liga-1-Verträge gelten bei Abstieg nicht mehr (Ligavertrag); keine Verwaltungspauschale, nur Kostenposten mit Mechanik (Versicherungen an den Gehältern), nach Liga nur wo sinnvoll; reiche Vereine dürfen Stars sammeln, Stars ohne Eiszeit werden unzufrieden und bauen ab; Elite selten und teuer (steile Kurve); Eishockey als Drei-Klassen-Gesellschaft – Abstand DEL/DEL2 groß (Ausländer), DEL2/Oberliga nah; Knappheitsmarkt für die Spitze nur über Zeitungsartikel sichtbar
- W-07 Playoff-Einnahmen (30.11.2026): Playoff-Spiele weniger lukrativ, Planung realistisch (mit Vorsicht) und Überschuss anteilig in den Folge-Etat – alle drei Hebel zusammen; Marketing/Nachwuchs bleiben vorerst grobe Platzhalter (Ausbau W-05)
- Arbeitsplan (30.11./01.12.2026): Backlog nur für die Entwicklung des Spiels (Testspieler plant Matthias separat); **Feature-Pause** – erst Fehlerbehebung und Bedienung (Paket „Bugs & Bedienung“, dann „Bedienung 2“), neue Funktionen wie Lieferung 3 danach
- Torschnitt (01.12.2026, M-04): Liga 1 bleibt bei ≈ 5,8 Toren/Spiel wie die DEL; Spiele mit 10+ Toren ≈ 6–8 % (wie echtes Eishockey) statt der zunächst gewünschten 2–3 %.
- Doku und Deploy (01.12.2026): Backlog und Doku bleiben im Repo; reine Doku-Änderungen (`docs/**`, `*.md` im Hauptordner) lösen keine Veröffentlichung aus und gehen ohne Rückfrage nach `main`; Code-Änderungen nur nach Freigabe („Deploy“) durch Matthias. Vor jedem Blick auf den Backlog `main` von GitHub holen.
- Balancing 2 (01.12.2026, aus dem Langzeit-Test): Ein Stärkepunkt soll ≈ 60–63 % Siegchance bringen (M-05). **Vereinslose verschwinden zufällig** (Wechsel ins Ausland, „Markt außerhalb der Blase“), dafür nicht zu viele neue erzeugen (S-17). KI-Vereine steuern bei schlechter Hochrechnung selbst gegen; **Vertragsauflösung gegen Abfindung** von 50 % der Restkosten (vorerst nur KI – für den Manager offen, Backlog). **Aufstiegslizenz:** aufsteigen nur mit Plus zum Saisonende und höchstens 5 % Überziehung des Gehaltsrahmens; sonst rückt der Nächste nach (S-18).
- Triage 01.12.2026: W-13 (KI tauscht bei vollem Kader gegen Abfindung) und W-12 (Startkader im Gehaltsrahmen, schwächere Startkader in Kauf genommen) umsetzen; M-06 (Aufsteiger halten zu oft) und W-10 beobachten; S-19 (Vertragsauflösung für den Manager) geparkt.
