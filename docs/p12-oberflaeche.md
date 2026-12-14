# P-12 Lieferung 12c – Bestandsliste (c1)

Stand 14.12.2026, nach 12b (b1–b7 auf dem Zweig `p12-ruhe-im-verein`). Alles, was P-12 dem Manager zeigen muss: Ansichten, Anzeigen, Symbole, Bildstellen. Grundlage für c2 (Gestaltung mit Matthias, Ansicht für Ansicht), c3 (Bau mit Platzhaltern) und c4 (Prompt für ChatGPT). Regeln: keine Zahlen in Texten, Namen über `PlayerName`/`ClubName`, Tooltips über `data-tip`, Bilder nur über `Scene.tsx`/`images.ts`, neue Seite → Seiten-Tour.

## A Ansichten und Anzeigen

| # | Stelle | Inhalt | Quelle in `core` | Stand |
|---|---|---|---|---|
| A1 | Spielerprofil, Reiter „Charakterprofil“ | Züge, Grundeigenschaften als Worte/Spannen nach Sichtbarkeitsstufe, Bindung (Wort), Fanliebling, Bester Freund; Suche nach Zügen und bekannten Grundeigenschaften | `characterStage`, `traitScore`, Spieler `bond`/`fanFavorite`/`bestFriend` | neu |
| A2 | Kabinengrafik (R12) | Stakeholder-Map: Spieler als Knoten (Gesichter), Linien Freundschaft/Feindschaft mit Stärke, Integrationsfiguren in der Mitte, Grüppchen als Cluster, Trainer mit seinen Linien; nur was der Trainer sieht | `cabinPairs`, `cabinHubs`, `cabinCamps`, `seesRelation`, `relationLabel` | neu |
| A3 | Anzeige „Ruhe im Verein“ | Ruhe mit Trendpfeil (Wort und Balken), Teile Kabine, Führung, Umfeld | `calmOf`, `cabinMood`, `leadershipMood`, `club.environment` | neu |
| A4 | Verhandlungsfenster (R25) | vor dem Angebot „legt viel Wert auf …“, nach dem Angebot „Ihm gefällt …, er mag … nicht“; Neuverpflichtung und Verlängerung | `playerPriorities`, `offerReasons` | neu (`components/Negotiation.tsx`) |
| A5 | Scouting-Profil | Einschätzung des Psychologen: passt zu …, schwierig mit …, Verhältnis zum Trainer | `psychFit` | neu |
| A6 | Termine „Kabine“ | neue Termine: Teamabend, Einzelgespräch (Spieler + Absicht), Team-Event, Familienausflug, Motivationscoach, Mäzen-Abend, Pressekonferenz; Knopf „Um Rat fragen“ (Psychologe bzw. Co-Trainer) | `TERMINE` mit `only: 'p12'`, `askPsychologist` | Platz da, Inhalte neu |
| A7 | Pressekonferenz | drei Fragen mit Antworten, Frist, danach antwortet der Co-Trainer | `club.events.press`, `answerPk` | neu |
| A8 | Anlass-Fenster (Popup) | zweiter Betroffener, offene Zusagen mit Frist, Regeln (z. B. Mäzen geehrt), Hinweis „Co-Trainer hat entschieden“ | `pending`, `events.pledges`, `events.rules` | erweitern |
| A9 | Kader | Suspendieren / Aufheben (1, 3 Spiele, bis auf Weiteres), Kennzeichen „suspendiert“, Kapitänswechsel mit Hinweis auf Folgen | `suspendPlayer`, `liftSuspension`, `setMatchplan` | neu |
| A10 | Personal | Psychologe auf dem Markt; beim Cheftrainer Gehaltsfaktor als „Ruf als Trainerschleuder“ (Wort, keine Zahl) | `hireStaff`, `recentCoachChanges` | erweitern |
| A11 | Meldungen | Frühwarnung (Psychologe/Co-Trainer), Rat, KI-Trainerwechsel und Auflösungen „in beiderseitigem Einvernehmen“ in den Liga-Meldungen | `earlyWarning`, `askPsychologist`, `aiCoachChanges`, `aiReleaseTroublemakers` | Texte da; Fenster-Frage offen (neue Meldungsart?) |
| A12 | Feed und Zeitung | Lage-Posts (Krise = mehr Posts), durchgesickerte Kabinen-Anlässe mit Fan-Reaktion, Tonlage nach Ruhe | `runFeeds` mit Ruhe, `leaked` | Texte da, Darstellung prüfen |
| A13 | Vereinsbereich (Vorstand) | Topf für Mannschaftsmaßnahmen gilt nur für die KI; beim Manager höchstens Hinweis | `teamFundLeft` | offen, ob überhaupt |

## B Symbole (TV-Look, eckig, Türkis `#3ee6f2`)

- **Zustand:** Form, Moral, Fitness (ersetzen die vorläufigen Emojis).
- **Beziehungen:** enge Freundschaft, versteht sich gut, kollegial, Abneigung, Feindschaft, bester Freund, Integrationsfigur.
- **Rollen und Status:** Kapitän, suspendiert, Fanliebling, Wechselwunsch, Unruhestifter (nur für die Anzeige der KI-Lage? offen), Psychologe.
- **Lagebild:** Ruhe-Trend (steigt/fällt/stabil), Warnsignal.
- **Charakter:** 37 Züge der Spieler, 10 Züge des Staffs, 9 Grundeigenschaften (+ Formbarkeit, unsichtbar). Offen: eigenes Symbol je Zug oder Symbol je Gruppe.

## C Bildstellen

| Gruppe | Anlässe | heute mit Bild | Bemerkung |
|---|---|---|---|
| Kabine und Beziehungen | 13 | 2 | Freundschaft, Streit, Grüppchen, Versöhnung … |
| Charakterzüge | 31 | 3 | je Zug ein Anlass oder mehrere |
| Lagebild (Vorstand, Presse, Fans, Mäzen) | 19 | 1 | wichtig für Social Media |
| Privates | 5 | 0 | Geburtstag, Hochzeit, Familie |
| Prämien | 1 | 1 | |
| Pressekonferenz (Fragen) | 15 | 0 | ein gemeinsames Bild reicht wahrscheinlich |
| Neue Termine | 7 | 7 (geliehen) | nutzen alte Bilder: Teamabend, Einzelgespräch, Besprechung, Werbedreh, Autogrammstunde |

Offen für c2: ein Bild je Anlass oder je Thema (z. B. 10–15 Themenbilder), Bilder für Feed-Posts der Lage, Kabinengrafik ohne Bilder (Gesichter vorhanden).
