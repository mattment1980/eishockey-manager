# P-12 Bilder für ChatGPT (12c, c4)

Stand 14.12.2026 · Entscheidung Matthias 14.12.2026: Event-Bilder als Themenbilder mit Varianten (Variante C), dazu ein eigenes Feed-Paket im Handy-Foto-Stil. Symbole (Zustand, Beziehungen, Status, Züge) folgen in einem eigenen Paket nach der Entscheidung „Symbol je Zug oder je Gruppe“.

Einbau (c5): Dateien nach `apps/web/public/images/events/` bzw. `feed/`, Eintrag in `FILES` in `apps/web/src/images.ts`, Zeilen aus `manifest.csv` an `docs/bilder-manifest.csv` anhängen, Zuordnung Anlass → Bild über das Feld `image` im Katalog (`core/content/events/kabine.ts`, `termine.ts`) bzw. die Bildlisten im Feed (`core/content/feed/posts.ts`).

## Paket 38 – Event-Bilder (Format K 1200 × 675, Typ F farbig)

Mehrere Varianten je Thema: Das Spiel wählt je Anlass fest eine davon (über die Kennung des Anlasses), damit sich häufige Anlässe nicht wiederholen.

### 38a (20 Bilder)

| Datei | Motiv | für Anlässe |
|---|---|---|
| p12-streit-1 | zwei Spieler in der Kabine Stirn an Stirn, ein Dritter geht dazwischen | Streit, Sticheleien, Schuldzuweisung, Ärger mit …, Ausraster, Derby-Zoff (mit `zufall-streit` als dritter Variante) |
| p12-streit-2 | nach dem Training an der Bande: ein Spieler zeigt wütend auf einen anderen, die übrigen wenden sich ab | wie oben |
| p12-handgreiflich | Gerangel vor den Spinden, umgestoßene Tasche, Mitspieler ziehen zwei auseinander | Handgreiflichkeit |
| p12-lager | Kabine in zwei Gruppen geteilt, jede Seite für sich, leere Bank in der Mitte | Lagerbildung, Getuschel |
| p12-aussenseiter | ein Spieler allein am Ende der Bank, die anderen lachen weiter weg in Unschärfe | Außenseiter, Heimweh |
| p12-hadert | Spieler sitzt nach dem Spiel allein auf der Bank, Handtuch über dem Kopf | Hadert, Lampenfieber |
| p12-freundschaft-1 | zwei Spieler klatschen nach dem Training ab, lachen, Schulter an Schulter | Neue Freundschaft, Beste Freunde, Wiedersehen |
| p12-freundschaft-2 | zwei Spieler sitzen in Trainingsjacken auf der Tribüne, Kaffeebecher, entspanntes Gespräch | Versöhnung, Beste Freunde, Streich |
| p12-mentor | erfahrener Spieler erklärt einem jungen am Eis etwas mit dem Schläger | Mentor, Talent verdient Eiszeit, Sprachkurs |
| p12-abschied | Spieler mit Sporttasche geht durch den leeren Spielertunnel, zurückblickend | Abschied |
| p12-buero-1 | Spieler und Trainer im Büro am Tisch, ernste Haltung, Fenster zur Eisfläche | bittet um Freigabe, größerer Verein lockt, Warum spielt er nicht?, Straftraining? |
| p12-buero-2 | Berater im Anzug und Spieler vor dem Schreibtisch des Sportdirektors, Unterlagen ohne Schrift | Berater pokert, Wechselwunsch |
| p12-sonderschicht-1 | ein Spieler allein spät am Abend auf dem Eis, Pucks, Halle halb dunkel | Sonderschicht, Trainingsweltmeister |
| p12-sonderschicht-2 | Spieler im Kraftraum allein, Schweiß, frühmorgens | Arbeiter des Monats, Sonderschicht |
| p12-held-1 | Spieler wird nach dem Spiel von Mitspielern umringt und auf den Helm geklopft | Playoff-Held, Matchwinner |
| p12-held-2 | Spieler reißt nach einem Tor die Arme hoch, Bande, Zuschauer in Unschärfe | Der Knoten ist geplatzt, Matchwinner |
| p12-ansage | ein Spieler steht in der Kabine und spricht, die anderen sitzen und hören zu | Ansage von …, Strafenkatalog, Neue Taktik? |
| p12-zu-spaet | Spieler eilt mit Tasche in die schon volle Kabine, Trainer schaut auf die Uhr | Zu spät, … eckt an |
| p12-tv-studio | Spieler im Sportstudio vor Kameras, Scheinwerfer, Moderator in Unschärfe | TV-Auftritt, Öffentliche Kritik, Social-Media-Fauxpas, Viral |
| p12-treue | älterer Spieler allein in der leeren Halle, blickt zu den Banner-Rängen hoch | Treue |

### 38b (20 Bilder)

| Datei | Motiv | für Anlässe |
|---|---|---|
| p12-vorstand-1 | Vorstand am langen Besprechungstisch, ernste Gesichter, Trainer sitzt allein am Kopfende | Der Vorstand macht Druck, Trainer-Gerüchte |
| p12-vorstand-2 | zwei Herren im Mantel in der VIP-Loge, schauen ernst aufs Eis | Sponsor wird nervös, Trainer-Gerüchte |
| p12-rueckendeckung | Präsident legt dem Trainer im Gang die Hand auf die Schulter | Rückendeckung |
| p12-zeitung-kritik | Zeitung auf einem Tisch, große Überschriftenfläche ohne Schrift, Kaffeetasse, kühles Licht | Pressekampagne, Gerücht |
| p12-zeitung-lob | Zeitung im warmen Morgenlicht neben einer Brezel, Seite ohne Schrift | Lob der Presse |
| p12-pfiffe-1 | Fans auf den Rängen mit Daumen nach unten und verschränkten Armen | Pfiffe, #TrainerRaus |
| p12-pfiffe-2 | Handy-Bildschirme in der Hand von Fans, Gesichter wütend im Schein der Displays (Displays leer) | Shitstorm |
| p12-euphorie-1 | Kurve mit erhobenen Schals, Lichter, Jubel | Euphorie |
| p12-euphorie-2 | Fans klatschen nach einer Niederlage die Mannschaft ab, Spieler an der Bande | #WirGlaubenAnEuch |
| p12-maezen-1 | älterer Herr im Mantel im Büro des Trainers, deutet auf die Taktiktafel | Der Mäzen will mitreden |
| p12-maezen-2 | Mäzen und Präsident stoßen in der Loge an, warmes Licht | Der Mäzen spendiert |
| p12-selbstzufrieden | Spieler lachen nach dem Training entspannt in der Kabine, einer schaut aufs Handy, Trainer im Hintergrund skeptisch | Selbstzufriedenheit, Ansprüche |
| p12-familie | Spieler trägt Umzugskarton, Partnerin und Kind an der Tür, Winter | Umzug der Familie |
| p12-geburtstag | Kuchen mit Kerzen in der Kabine, Mitspieler singen | Geburtstag, Jubiläum |
| p12-weihnacht | Mannschaft an langer Tafel, Lichterketten, Weihnachtsfeier | Weihnachtsfeier |
| p12-engagement | Spieler besucht ein Kinderkrankenhaus, gibt einem Kind einen Puck | Engagement |
| termin-team-event | Mannschaft im Hochseilgarten bzw. beim Rafting, sichern sich gegenseitig | Termin Team-Event |
| termin-familienausflug | Familien mit Kindern in der Halle, Kinder auf Schlittschuhen, Spieler grillen | Termin Familienausflug |
| termin-motivationscoach | Coach auf einer kleinen Bühne im Besprechungsraum, Mannschaft sitzt gebannt | Termin Motivationscoach |
| termin-maezen-abend | festlich gedeckter Tisch in der VIP-Loge, Mäzen und Trainer im Gespräch | Termin Mäzen-Abend |

Ohne neues Bild: Pressekonferenz (Termin und Fragen) nutzt `media/pressekonferenz`; Kabinenfest `termin-teamabend`; Wunsch nach Eiszeit und Ansprüche `zufall-eiszeit-wunsch`; Nachts erwischt, Freudige Nachricht und Playoff-Prämie ihre vorhandenen Bilder.

## Paket 39 – Feed-Bilder (Format 800 × 800, Typ E Graustufen-Kleidung, wird mit der Vereinsfarbe gefärbt)

Erweitert auf 24 Bilder (Matthias 14.12.2026: Social Media trägt Krise und Aufwärtsspirale), geliefert als 39a und 39b zu je 12.

| Datei | Motiv | für Posts |
|---|---|---|
| p12-fans-daumen | Fans auf der Stehtribüne, Daumen nach unten, enttäuschte Gesichter | Pfiffe, Krise |
| p12-fans-ruecken | Fans drehen der Eisfläche geschlossen den Rücken zu | #TrainerRaus, Protest |
| p12-fans-stumm | stille Kurve, verschränkte Arme, keine Fahnen | Krise, Shitstorm |
| p12-fans-glaube | Fans halten nach einer Niederlage Schals hoch, aufmunternd | #WirGlaubenAnEuch, Aufwärtsspirale |
| p12-kabine-tuerspalt | verwackeltes Foto durch eine halb offene Kabinentür, Silhouetten diskutieren | durchgesickerte Kabinen-Anlässe |
| p12-trainerbank-leer | leere Trainerbank hinter der Bande, Halle halb dunkel | Trainer wackelt, Trainer entlassen |
| p12-trainer-neu | neuer Trainer von hinten vor Mikrofonen, Kameras, kleiner Raum | neuer Trainer |
| p12-pk-hinten | Pressekonferenz aus der letzten Reihe fotografiert, Köpfe von Journalisten im Vordergrund | Pressekonferenz, Antworten des Trainers |
| p12-spieler-ausgang | Spieler mit Sporttasche am Hinterausgang der Halle, Nacht, Parkplatz | Vertrag aufgelöst, suspendiert, Abschied |
| p12-spieler-tribuene | Spieler in Zivil allein auf der leeren Tribüne beim Training | suspendiert, Tribüne |
| p12-vorstand-loge | Silhouetten in der beleuchteten VIP-Loge, von der Tribüne aus fotografiert | Vorstand unter Druck |
| p12-team-ausflug | Gruppenbild der Mannschaft beim Ausflug im Wald, Helme, Seile | Team-Event, Ruhe kehrt ein |
| p12-familien-halle | Kinder mit Spielern auf dem Eis, Eltern am Rand | Familienausflug |
| p12-kapitaen | Spieler streift sich vor dem Spiegel ein schlichtes Trikot über, ernster Blick | Kapitänswechsel |
| p12-fans-bus-warten | Fans warten nachts am Mannschaftsbus nach einer Niederlage, angespannt | Krise, Pfiffe |
| p12-fans-bus-empfang | Fans empfangen den Mannschaftsbus mit Schals und Jubel | Euphorie, Siegesserie |
| p12-spieler-selfie | Spieler macht an der Bande ein Selfie mit Fans | Aufwärtsspirale, Fanliebling |
| p12-reporter-bande | Reporter mit Mikrofon interviewt einen Spieler an der Bande, von hinten | Öffentliche Kritik, Interview, Gerüchte |
| p12-kabine-party | verwackeltes Partyfoto aus der Kabine, Lichter, Jubel | Kabinenfest, durchgesickert (gut) |
| p12-trainer-allein | Trainer steht im Training allein an der Bande, Arme verschränkt | Trainer wackelt |
| p12-teamkreis-eis | Mannschaft im Kreis am Mittelkreis, Köpfe zusammen | Ansage, Ruhe kehrt ein |
| p12-maezen-tribuene | älterer Herr im Pelzmantel auf der Tribüne, von der Seite fotografiert | Mäzen |
| p12-kuchen-kabine | Handyfoto eines Geburtstagskuchens auf der Kabinenbank | Geburtstag |
| p12-weihnachtsfeier | Handyfoto der Mannschaft an der Weihnachtstafel | Weihnachtsfeier |
| p12-auto-taschen | Spieler lädt Taschen in den Kofferraum, Halle im Hintergrund | Wechsel, Abschied |
| p12-trainingsgast | Fans schauen dem Training durch die Scheibe zu, Daumen hoch | Rückendeckung, #WirGlaubenAnEuch |

## Prompt für ChatGPT (komplett kopieren)

```
Du erzeugst Bilder für ein Browserspiel: einen Eishockey-Manager nach dem Vorbild des deutschen Eishockeys, Look wie TV-Sportgrafik. Alle Vereine, Personen und Hallen sind erfunden. Arbeite Paket für Paket: erst 38a, nach meinem „weiter“ 38b, danach 39a und 39b. Ist ein Paket zu groß, teile es in Hälften.

PAKET 38a und 38b – EVENT-BILDER
STIL (für jedes Bild in den englischen Bild-Prompt übernehmen):
"Cinematic sports photography, German ice hockey, moody arena lighting, shallow depth of field, slight film grain, dark background, TV broadcast look, no text, no logos, no brand names, no readable letters. One continuous realistic photograph, no montage. All uniforms, equipment, packaging, walls and displays are generic and unmarked. Faces only from behind, in profile, under helmets or in soft focus. All people and venues fictional. If the subject is away from the ice, apply the hockey and arena terms only to the broad editorial look; show just the specified room or location. Landscape framing, retain all key elements in the central 16:9 crop. Muted natural colors, dark base with sparse ice turquoise (#3ee6f2) accents where appropriate. Any hockey jerseys are plain white or dark navy."
Alle Bilder sollen wie eine Serie wirken und zu den vorhandenen Event-Bildern passen: gleiche Lichtstimmung, gleiche Kamera-Anmutung.

PAKET 39 – FEED-BILDER (Handy-Fotos für einen Social-Media-Feed im Spiel)
STIL (für jedes Bild in den englischen Bild-Prompt übernehmen):
"One square 1024x1024 authentic, candid smartphone photograph for an in-game social feed, German second-division ice hockey fan culture, natural real-life lighting, slightly imperfect framing, shallow depth of field, subtle smartphone noise, convincing documentary realism. The venue is entirely fictional. Every person and every face is entirely AI-invented, with no impersonation, source portrait, real person or celebrity likeness. Fictional faces may be clearly visible where naturally in shot. Every garment and prop is unbranded. No text, lettering, digits, logos, graffiti, marked boards, advertisements, signs, screen overlays, borders, watermarks or graphics. All props, clothing and boards are blank. Use only neutral gray, black and white for every jersey, scarf and flag, with no colored or team-specific accents."

VERBOTE (alle Pakete):
- keine lesbare Schrift, keine Zahlen, keine Rückennummern, keine Logos, keine Wappen, keine Werbung, keine Schilder, keine Bildschirminhalte
- keine echten Personen, keine Ähnlichkeit mit Prominenten
- Zeitungen, Unterlagen, Handys und Tafeln sind leer
Prüfe jedes Bild vor dem Speichern. Ist Schrift, eine Zahl oder ein Logo zu sehen, erzeuge es neu.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Bild):
- Paket 38: erzeugen im Querformat 1536x1024, mittig auf 16:9 zuschneiden, mit LANCZOS auf 1200x675 skalieren. Ablage im ZIP: images/events/<datei>.webp
- Paket 39: erzeugen 1024x1024, mit LANCZOS auf 800x800 skalieren. Ablage im ZIP: images/feed/<datei>.webp
- WebP quality=82, method=6.
- Dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (Paket 38: format K, typ F; Paket 39: format P, typ E; prompt = der vollständige englische Bild-Prompt)
- ZIP-Name: paket-38a-p12-events.zip, paket-38b-p12-events.zip, paket-39a-p12-feed.zip, paket-39b-p12-feed.zip. Am Ende Download-Link und kurze Liste.

PAKET 38a (Datei: Motiv)
- p12-streit-1: in a locker room two adult players stand forehead to forehead in a heated argument, a third teammate steps between them
- p12-streit-2: after practice at the boards one player points angrily at another, the rest of the team turns away
- p12-handgreiflich: a scuffle in front of the lockers, a knocked-over gear bag, teammates pulling two players apart
- p12-lager: a locker room split into two groups, each side keeping to itself, an empty bench in the middle
- p12-aussenseiter: one player alone at the far end of the bench, teammates laughing together further away in soft focus
- p12-hadert: a player sitting alone on the bench after the game, towel over his head
- p12-freundschaft-1: two players high-five after practice, laughing, shoulder to shoulder
- p12-freundschaft-2: two players in plain training jackets sitting in the empty stands with coffee cups, relaxed conversation
- p12-mentor: an experienced player explains something to a young player on the ice, pointing with his stick
- p12-abschied: a player with a sports bag walks through the empty players' tunnel, looking back over his shoulder
- p12-buero-1: player and coach at a desk in the office, serious posture, window overlooking the ice rink
- p12-buero-2: an agent in a suit and a player in front of the sports director's desk, blank documents on the table
- p12-sonderschicht-1: a lone player late in the evening on the ice, pucks scattered, arena half dark
- p12-sonderschicht-2: a player alone in the weight room early in the morning, sweat, focused
- p12-held-1: after the game a player is surrounded by teammates tapping his helmet in celebration
- p12-held-2: a player throws both arms up after scoring, boards in front, spectators blurred behind
- p12-ansage: one player stands up in the locker room and speaks, the others sit and listen
- p12-zu-spaet: a player hurries with his bag into an already full locker room, the coach glances at his watch
- p12-tv-studio: a player in a sports TV studio facing cameras and spotlights, presenter in soft focus
- p12-treue: an older player alone in the empty arena, looking up at the empty stands

PAKET 38b (Datei: Motiv)
- p12-vorstand-1: club board members at a long meeting table, serious faces, the coach sitting alone at the head of the table
- p12-vorstand-2: two men in overcoats in a VIP box, watching the ice with serious expressions
- p12-rueckendeckung: the club president puts a reassuring hand on the coach's shoulder in an arena corridor
- p12-zeitung-kritik: a newspaper on a table with a large blank headline area and no readable text, a coffee cup, cool light
- p12-zeitung-lob: a newspaper in warm morning light next to a pretzel, blank pages without any text
- p12-pfiffe-1: fans in the stands giving thumbs down and crossing their arms
- p12-pfiffe-2: fans holding smartphones with blank screens, angry faces lit by the displays
- p12-euphorie-1: a packed fan section with scarves raised high, lights, cheering
- p12-euphorie-2: fans applauding the team at the boards after a defeat, players saluting the crowd
- p12-maezen-1: an older gentleman in a coat in the coach's office, pointing at a blank tactics board
- p12-maezen-2: patron and club president toasting in the VIP box, warm light
- p12-selbstzufrieden: players laughing relaxed in the locker room after practice, one looking at his phone, the coach sceptical in the background
- p12-familie: a player carrying a moving box, partner and child at the front door, winter
- p12-geburtstag: a cake with candles in the locker room, teammates singing
- p12-weihnacht: the team at a long table with fairy lights, Christmas party
- p12-engagement: a player visits a children's hospital and hands a puck to a child
- termin-team-event: the team at a high ropes course or rafting, securing each other, outdoor winter light
- termin-familienausflug: families with children in the arena, kids on skates, players at a grill near the boards
- termin-motivationscoach: a motivational speaker on a small stage in a meeting room, the team sitting captivated
- termin-maezen-abend: an elegantly laid table in the VIP box, patron and coach in conversation

PAKET 39 (Datei: Motiv)
- p12-fans-daumen: fans on a standing terrace giving thumbs down, disappointed faces
- p12-fans-ruecken: a whole fan section turning their backs to the ice in protest
- p12-fans-stumm: a silent fan section, arms crossed, no flags
- p12-fans-glaube: fans holding up scarves after a defeat, encouraging the team
- p12-kabine-tuerspalt: a shaky photo through a half-open locker room door, silhouettes arguing inside
- p12-trainerbank-leer: an empty coaches' bench behind the boards, arena half dark
- p12-trainer-neu: a new coach seen from behind in front of microphones and cameras in a small press room
- p12-pk-hinten: a press conference photographed from the last row, heads of journalists in the foreground
- p12-spieler-ausgang: a player with a sports bag at the arena's back exit at night, parking lot
- p12-spieler-tribuene: a player in street clothes sitting alone in the empty stands during practice
- p12-vorstand-loge: silhouettes in the lit VIP box, photographed from the stands
- p12-team-ausflug: group photo of the team on an outing in the woods, helmets and ropes
- p12-familien-halle: children on the ice with players, parents watching at the boards
- p12-kapitaen: a player pulling on a plain jersey in front of a mirror, serious look
```

Danach die ZIP-Dateien hier hochladen – Claude trägt sie ein (c5).

## Paket 40 – Symbole (Matthias 14.12.2026: „coole Icons im TV-Stil, nicht nur Textboxen“)

Ein Symbol je Charakterzug (47) plus Zustand, Beziehungen und Status (13). Das Spiel legt jedes Symbol in eine eckige Kachel mit Rahmen in der Tonfarbe (grün positiv, rot negativ, gelb gemischt) – das Symbol selbst ist nur das Piktogramm auf transparentem Grund. Format: PNG mit Transparenz, erzeugt 1024 × 1024, abgelegt als WebP 256 × 256 mit Alpha (`icons/zug-<id>.webp`, `icons/<name>.webp`). Einbau: `traitIcon` in `images.ts` (bis dahin Monogramm-Kachel).

### 40a – Züge der Spieler, Teil 1 (24)
leader, mentor, teamplayer, freigeist, hitzkopf, diva, egoist, stillerArbeiter, kabinenclown, perfektionist, bigGame, nervenbuendel, kaempfer, schoenwetter, heimstark, intrigant, seeleDerMannschaft, lautsprecher, einzelgaenger, psycho, eiskalt, provokateur, opferbereit, trainingsweltmeister

### 40b – Züge der Spieler, Teil 2, und des Staffs (23)
schlendrian, spaetzuender, musterschueler, athlet, partyloewe, karrierist, vereinsmensch, soeldner, heimweh, weltenbummler, familienmensch, medienliebling, disziplinfanatiker, spielerversteher, motivator, ausbilder, taktikfuchs, schleifer, pressefuchs, feuerwehrmann, alterHaudegen, menschenkenner, (Reserve: zug-unbekannt)

### 40c – Zustand, Beziehungen, Status (13)
form, moral, fitness, freundschaft, feindschaft, bester-freund, integrationsfigur, kapitaen, suspendiert, fanliebling, wechselwunsch, warnsignal, ruhe

### Prompt 40a (komplett kopieren)

```
Du erzeugst Symbole (Icons) für ein Browserspiel: einen Eishockey-Manager im Look einer TV-Sportgrafik. Dies ist Paket 40a mit 24 Symbolen für Charakterzüge von Spielern. Ist das Paket zu groß, teile es in zwei Hälften zu je 12 und warte nach der ersten auf mein „weiter“.

STIL (für jedes Symbol wörtlich in den englischen Bild-Prompt übernehmen):
"A single bold sports broadcast pictogram icon on a fully transparent background, modern TV sports graphics style, clean geometric shapes with slightly angled cuts, crisp white main shape with one icy turquoise (#3ee6f2) accent element, subtle inner bevel and soft glow, centered with generous padding, readable at 48 pixels, no text, no letters, no digits, no logos, no frame, no background, no drop shadow outside the shape."
Alle 24 Symbole sollen wie aus einem Guss wirken: gleiche Strichstärke, gleiche Perspektive (frontal, flach), gleiche Größe im Bild, nur Weiß und Türkis.

VERBOTE:
- keine Schrift, Buchstaben, Zahlen, Logos, Wappen
- keine Gesichter mit Details (höchstens stilisierte Köpfe oder Silhouetten)
- kein Hintergrund, keine Kachel, kein Rahmen (den legt das Spiel selbst darum)
Prüfe jedes Symbol vor dem Speichern: Hintergrund wirklich transparent, keine Schrift. Sonst neu erzeugen.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Symbol):
1. Erzeugen 1024x1024 als PNG mit Transparenz (RGBA).
2. Leerraum an den Rändern auf etwa 8 % angleichen, mittig ausrichten, mit LANCZOS auf 256x256 skalieren.
3. Als WebP mit Alpha speichern: quality=90, method=6, lossless=False (Transparenz erhalten).
4. Ablage im ZIP: images/icons/<datei>.webp
5. Dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (ordner=icons, format=I, typ=F, breite=256, hoehe=256, paket=40a)
6. ZIP-Name: paket-40a-p12-symbole.zip. Am Ende Download-Link und Liste.

PAKET 40a (Datei: Motiv)
- zug-leader: a raised fist holding a hockey stick upright like a banner
- zug-mentor: a large hand guiding a small hockey stick, protective gesture
- zug-teamplayer: two hockey sticks crossed and linked by a puck, connection
- zug-freigeist: a puck leaving a curved free-flowing trail, spark at the end
- zug-hitzkopf: a hockey helmet with flames rising from the top
- zug-diva: a single spotlight cone shining down on a crown
- zug-egoist: a puck with arrows all pointing inward to it
- zug-stillerArbeiter: a sturdy hammer crossed with a hockey stick
- zug-kabinenclown: a laughing comedy mask with a small puck as a nose
- zug-perfektionist: a precise target with the puck exactly in the bullseye
- zug-bigGame: a trophy cup with a lightning bolt
- zug-nervenbuendel: a trembling puck with vibration lines and a tiny sweat drop
- zug-kaempfer: a clenched fist breaking through a wall
- zug-schoenwetter: a sun partly hidden, half bright half dark
- zug-heimstark: a house shape built from an ice arena roof
- zug-intrigant: a hooded silhouette whispering, a small curved arrow behind its back
- zug-seeleDerMannschaft: a heart in the center of a circle of linked hands
- zug-lautsprecher: a megaphone with sound waves
- zug-einzelgaenger: one puck standing apart from a group of pucks
- zug-psycho: a goalie mask with jagged crack lines and a wild spiral
- zug-eiskalt: a snowflake inside a crosshair
- zug-provokateur: a pointing finger poking a spark, taunting gesture
- zug-opferbereit: a shield taking the hit of an incoming puck
- zug-trainingsweltmeister: a medal hanging on a training cone
```

### Prompt 40b (komplett kopieren)

```
Du erzeugst Symbole (Icons) für ein Browserspiel: einen Eishockey-Manager im Look einer TV-Sportgrafik. Dies ist Paket 40b mit 23 Symbolen für Charakterzüge von Spielern und Trainerteam. Die Symbole müssen genau zu Paket 40a passen. Ist das Paket zu groß, teile es in zwei Hälften und warte nach der ersten auf mein „weiter“.

STIL (für jedes Symbol wörtlich in den englischen Bild-Prompt übernehmen):
"A single bold sports broadcast pictogram icon on a fully transparent background, modern TV sports graphics style, clean geometric shapes with slightly angled cuts, crisp white main shape with one icy turquoise (#3ee6f2) accent element, subtle inner bevel and soft glow, centered with generous padding, readable at 48 pixels, no text, no letters, no digits, no logos, no frame, no background, no drop shadow outside the shape."
Gleiche Strichstärke, gleiche Perspektive (frontal, flach), gleiche Größe, nur Weiß und Türkis.

VERBOTE:
- keine Schrift, Buchstaben, Zahlen, Logos, Wappen
- keine Gesichter mit Details
- kein Hintergrund, keine Kachel, kein Rahmen
Prüfe jedes Symbol vor dem Speichern: Hintergrund transparent, keine Schrift. Sonst neu erzeugen.

FORMAT UND TECHNIK: wie Paket 40a (1024x1024 RGBA → 256x256 WebP mit Alpha, quality=90), Ablage images/icons/<datei>.webp, manifest.csv mit paket=40b, ZIP-Name paket-40b-p12-symbole.zip.

PAKET 40b (Datei: Motiv)
- zug-schlendrian: a hammock slung between two hockey sticks
- zug-spaetzuender: a rocket that is just igniting, slow flame
- zug-musterschueler: a tactics board with neat arrows and a small star
- zug-athlet: a flexed arm with a pulse line
- zug-partyloewe: a disco ball with a small cocktail glass
- zug-karrierist: a staircase with an upward arrow climbing it
- zug-vereinsmensch: a heart wrapped by a scarf
- zug-soeldner: a coin with a hockey stick embossed, angled to show its edge
- zug-heimweh: a small house far away at the end of a long road, a tear drop
- zug-weltenbummler: a globe with a puck orbiting it
- zug-familienmensch: three figures, two large and one small, holding hands
- zug-medienliebling: a camera lens with sparkles
- zug-disziplinfanatiker: a whistle with a straight ruler
- zug-spielerversteher: two speech bubbles overlapping, one with a small heart
- zug-motivator: a flame rising out of an open hand
- zug-ausbilder: a small sapling growing out of a puck
- zug-taktikfuchs: a fox head silhouette made of tactics arrows
- zug-schleifer: a grinding wheel throwing sparks
- zug-pressefuchs: a microphone with a small fox tail
- zug-feuerwehrmann: a fire extinguisher crossed with a whistle
- zug-alterHaudegen: a weathered helmet with a scar line and an old star
- zug-menschenkenner: an eye with a small network of connected dots in the iris
- zug-unbekannt: a question mark-shaped puck trail (curve with a dot, but no letter shape)
```

### Prompt 40c (komplett kopieren)

```
Du erzeugst Symbole (Icons) für ein Browserspiel: einen Eishockey-Manager im Look einer TV-Sportgrafik. Dies ist Paket 40c mit 13 Symbolen für Zustand, Beziehungen und Status. Die Symbole müssen genau zu Paket 40a und 40b passen.

STIL (für jedes Symbol wörtlich in den englischen Bild-Prompt übernehmen):
"A single bold sports broadcast pictogram icon on a fully transparent background, modern TV sports graphics style, clean geometric shapes with slightly angled cuts, crisp white main shape with one icy turquoise (#3ee6f2) accent element, subtle inner bevel and soft glow, centered with generous padding, readable at 24 pixels, no text, no letters, no digits, no logos, no frame, no background, no drop shadow outside the shape."

VERBOTE, FORMAT UND TECHNIK: wie Paket 40a (1024x1024 RGBA → 256x256 WebP mit Alpha), Ablage images/icons/<datei>.webp, manifest.csv mit paket=40c, ZIP-Name paket-40c-p12-symbole.zip.

PAKET 40c (Datei: Motiv)
- form: a rising zigzag trend line ending in an arrow
- moral: a heart with a small upward chevron
- fitness: a battery shape with a lightning bolt
- freundschaft: two hockey sticks touching blades like a handshake
- feindschaft: two hockey sticks clashing with a spark between them
- bester-freund: two linked rings with a small star
- integrationsfigur: one dot in the center connected by lines to several dots around it
- kapitaen: an armband shape with a bold chevron (no letter)
- suspendiert: a hockey stick behind a prohibition circle
- fanliebling: a scarf raised high with a small heart
- wechselwunsch: a door ajar with an arrow pointing out
- warnsignal: a triangle with an exclamation shape made of a stick and a puck
- ruhe: a calm horizontal wave line over a flat ice surface
```
