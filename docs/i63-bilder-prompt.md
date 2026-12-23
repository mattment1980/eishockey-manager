# Bilder für die Meisterfeier (P-31, I-63)

Stand 23.12.2026 · von Matthias mit ChatGPT zu erzeugen, ZIPs in den Chat Meisterfeier.

**Umfang:** 50 Feierbilder + 3 Pokalbilder = 53. Paket 56 (3 Probebilder) geliefert, zweite Fassung gilt; `fans-01` der ersten Fassung kommt als `fans-13` dazu, Umfärbe-Test am 23.12.2026 bestanden (8 Vereinsfarben).

| Paket | Inhalt | Anzahl | ZIP |
|---|---|---|---|
| 56 | Probe: Pokal, Kabine, Fans | 3 | paket-56-feier-probe.zip |
| 57 | Kabine | 11 | paket-57-feier-kabine.zip |
| 58 | Eis und Pokal | 14 | paket-58-feier-eis.zip |
| 59 | Fans und Halle | 11 | paket-59-feier-fans.zip |
| 60 | Stadt und unterwegs | 14 | paket-60-feier-stadt.zip |

**Signalfarbe:** Trikots, Schals, Fahnen, Banner und Konfetti sind im Rohbild leuchtend grün. Das Spiel ersetzt dieses Grün durch die Vereinsfarbe (alle 54 Vereine und eigene Farben). Deshalb darf sonst nichts im Bild grün sein. Weiß, Haut, Pokal und Licht bleiben unverändert.

**Einbau (Claude):** Maske aus der Signalfarbe rechnen, Bild und Maske nach `apps/web/public/images/feier/`, Eintrag in `FILES` (`apps/web/src/images.ts`), Darstellung über `components/Scene.tsx`, Zeilen aus `manifest.csv` an `docs/bilder-manifest.csv`.

**Anwendung:** Neuen ChatGPT-Chat öffnen, `apps/web/public/images/match/meister.webp` als Vorlage für den Pokal anhängen, den ersten Block kopieren. Die Blöcke 57–60 später in denselben Chat.

## Prompt 1: Regeln und Paket 56 (komplett kopieren)

```
Du erzeugst Bilder für ein Browserspiel: einen Eishockey-Manager nach dem Vorbild des deutschen Eishockeys, Look wie eine TV-Übertragung. Thema ist die Meisterfeier: ausgelassen, laut, nass, glücklich. Heute nur Paket 56 mit 3 Probebildern. Weitere Pakete schicke ich danach in diesen Chat, es gelten dann dieselben Regeln.

STIL (für jedes Bild wörtlich in den englischen Bild-Prompt übernehmen):
"Cinematic sports photography, fictional German ice hockey club celebrating a championship, candid press-photo feeling, high energy, shallow depth of field, slight film grain, neutral white and warm golden light, TV broadcast look, realistic. All team jerseys, scarves, flags, banners and most confetti are plain vivid pure green (#00C040) with some white parts. Nothing else in the picture is green or turquoise. No readable text, no real logos, no brand names."

SIGNALFARBE (sehr wichtig, das Grün wird später automatisch durch die Vereinsfarbe ersetzt):
- Trikots, Schals, Fahnen, Banner: glatte, kräftige grüne Flächen (#00C040), gut beleuchtet, nicht fast schwarz und nicht ausgebleicht, saubere Kanten
- Weiß als zweite Farbe ist erlaubt (Ärmelstreifen, Schulter)
- NICHT grün oder türkis: Licht, Hintergrund, Flaschen (nur klar oder braun), Pflanzen und Rasen (nicht zeigen), Notausgang-Schilder, Hosen, Helme und Handschuhe (schwarz)
- kein grüner Schimmer auf Haut, Eis oder Pokal

POKAL (in allen Bildern derselbe, Vorlage im angehängten Bild, aber ohne türkises Leuchten):
"the same fictional trophy: a wide smooth brushed-silver ring base carrying a cluster of tall clear ice-crystal shards, clear and white, unmarked"

GRUPPEN UND FANMENGEN (kein Bild darf monoton oder kopiert wirken):
- jede Person anders: Alter, Statur, Frisur, Kleidung (Trikot, Jacke, Mütze, nur Schal), Blickrichtung und Gefühl (schreien, lachen, weinen, umarmen, ungläubig staunen, singen, filmen)
- unterschiedliche Haltungen und Höhen: springen, auf Schultern sitzen, sich am Geländer festhalten, sich umdrehen, einander in die Arme fallen
- Schals NICHT alle parallel in die Höhe gestreckt: einige geschwungen, einige um Hals oder Handgelenk, einige schräg, zerknüllt oder in der Luft, viele Fans ganz ohne Schal
- Fahnen in verschiedenen Größen und Winkeln, Lücken und dichte Stellen in der Menge, keine geraden Reihen, keine wiederholten Gesichter
In den englischen Bild-Prompt übernehmen: "natural irregular crowd, every person in a different pose with a different emotion, scarves held at different angles and heights or worn around necks, many people without scarves, uneven gaps, no repeated faces, no uniform rows"

VERBOTE:
- keine lesbare Schrift, keine Logos von Vereinen, Wappen, Marken oder Etiketten von real existierenden Unternehmen / Vereinen
- keine echten Personen und keine Ähnlichkeit mit bekannten Menschen; Gesichter dürfen zu sehen sein, aber erfunden und in Bewegung
- keine Trikots echter Vereine, kein echter Pokal (kein Stanley Cup, keine Ligatrophäe), keine erkennbaren echten Gebäude
- keine Kinder in Szenen mit Alkohol, keine Nacktheit (männliche Oberkörper erlaubt), keine Verletzungen
Prüfe jedes Bild vor dem Speichern. Ist eines der Verbote nicht erfüllt oder Grün an falscher Stelle zu sehen, korrigiere es.

FORMAT UND TECHNIK (Python/Pillow, nach jedem Bild):
1. Im Querformat erzeugen (1536x1024), Hauptmotiv in die Bildmitte (am Handy werden die Seiten abgeschnitten, oben und unten etwas Rand).
2. Mittig auf 16:9 zuschneiden: 1536x864. Nicht skalieren, keine Farbkorrektur.
3. Als JPG speichern: quality=95, subsampling=0 (wichtig für saubere Farbkanten).
4. Ablage im ZIP: images/feier/<datei>.jpg
5. Dazu manifest.csv (Semikolon, UTF-8): datei;ordner;format;typ;breite;hoehe;paket;prompt  (ordner=feier, format=H, typ=S, breite=1536, hoehe=864, paket=<Nummer>, prompt = der verwendete englische Bild-Prompt)
6. ZIP-Name: paket-56-feier-probe.zip. Am Ende Download-Link und kurze Liste.

PAKET 56 (Datei: Motiv)
- pokal-1: only the trophy, standing alone on clean white ice in the centre of a dark empty arena, one strong white spotlight from above, a few pieces of confetti on the ice, large calm dark area in the lower third, no people
- kabine-01: wild locker room party, a dozen players in jerseys jumping in the middle of the room with the trophy held up, a shower of sparkling wine drops frozen in the air, wet floor, towels flying
- fans-01: packed standing terrace right after the final whistle, hundreds of fans in wild disorder, some jumping, some hugging, some with scarves swinging at all angles, two large plain waving flags, a wide plain banner along the railing, confetti rain, faces blurred in motion
```

## Prompt 2: Paket 57 Kabine (erst nach dem Ja zur Probe)

```
Weiter mit Paket 57, 11 Bilder. ZIP-Name: paket-57-feier-kabine.zip. Ist das Paket zu groß, teile es und warte auf mein „weiter“.
Es gelten Stil, Signalfarbe, Pokal und Format aus dem ersten Prompt. Neu bzw. geändert gegenüber dem ersten Prompt (diese Fassung gilt):
- Im Stil-Text entfällt "no numbers"; Rückennummern sind erlaubt.
- Das Grün der Probebilder war genau richtig: bitte exakt so beibehalten.
- FAHNEN: einfarbig grün oder mit weißem Keil, Kreuz oder Diagonale; keine waagrechten oder senkrechten Dreierstreifen (sehen nach dem Umfärben wie Landesflaggen aus).
- SPIELER deutlich verschieden: Alter 18 bis 38, glatt rasiert, Stoppeln oder Playoff-Bart, blond, dunkel, rothaarig, kurz, lang oder Glatze, verschiedene Hautfarben und Staturen; nicht alle dunkel gelockt mit Vollbart.
- Direkt nach dem Spiel (Eis, Kabine) echte Eishockey-Ausrüstung: schwarze Eishockeyhosen, Stutzen, Schlittschuhe oder Badelatschen, teils Schulterschutz oder Unterhemd; keine Straßenhosen und Straßenschuhe. In der Stadt Alltagskleidung mit Trikot darüber.

GRUPPEN UND FANMENGEN (kein Bild darf monoton oder kopiert wirken):
- jede Person anders: Alter, Statur, Frisur, Kleidung (Trikot, Jacke, Mütze, nur Schal), Blickrichtung und Gefühl (schreien, lachen, weinen, umarmen, ungläubig staunen, singen, filmen)
- unterschiedliche Haltungen und Höhen: springen, auf Schultern sitzen, sich am Geländer festhalten, sich umdrehen, einander in die Arme fallen
- Schals NICHT alle parallel in die Höhe gestreckt: einige geschwungen, einige um Hals oder Handgelenk, einige schräg, zerknüllt oder in der Luft, viele Fans ganz ohne Schal
- Fahnen in verschiedenen Größen und Winkeln, Lücken und dichte Stellen in der Menge, keine geraden Reihen, keine wiederholten Gesichter
In den englischen Bild-Prompt übernehmen: "natural irregular crowd, every person in a different pose with a different emotion, scarves held at different angles and heights or worn around necks, many people without scarves, uneven gaps, no repeated faces, no uniform rows"

VERBOTE:
- keine lesbare Schrift, keine Logos von Vereinen, Wappen, Marken oder Etiketten von real existierenden Unternehmen / Vereinen
- keine echten Personen und keine Ähnlichkeit mit bekannten Menschen; Gesichter dürfen zu sehen sein, aber erfunden und in Bewegung
- keine Trikots echter Vereine, kein echter Pokal (kein Stanley Cup, keine Ligatrophäe), keine erkennbaren echten Gebäude
- keine Kinder in Szenen mit Alkohol, keine Nacktheit (männliche Oberkörper erlaubt), keine Verletzungen
Prüfe jedes Bild vor dem Speichern. Ist eines der Verbote nicht erfüllt oder Grün an falscher Stelle zu sehen, korrigiere es.

MOTIVE (Datei: Motiv)
- kabine-02: goaltender still in full pads sitting on the floor against his stall, exhausted and laughing, the trophy between his leg pads
- kabine-03: two players pouring a bucket of ice water over their coach in a soaked suit, seen from the side, everyone around roaring
- kabine-04: players in a tight circle, arms around shoulders, singing loudly with heads thrown back, low angle from the floor
- kabine-05: view through the open locker room door from the dark corridor into the bright party, silhouettes dancing, wet footprints leading out
- kabine-06: veteran player alone on the bench in a quiet corner, forehead resting on the trophy, the blurred party behind him
- kabine-07: player using a hockey stick as a microphone standing on the bench, teammates clapping below
- kabine-08: close-up of many hands reaching for the trophy from all sides, sleeves of jerseys, water drops
- kabine-09: the equipment manager, an older man in a plain polo shirt, carried on the shoulders of the players, laughing
- kabine-10: the morning after, empty locker room, jerseys hanging crooked, confetti and towels all over the floor, the trophy on the bench in warm sunlight
- kabine-11: players wearing ski goggles against the spray, sparkling wine shooting from clear unlabelled bottles, backlit drops
- kabine-12: team squeezed together for a wild group photo in front of the stalls, the trophy in the middle, some lying on the floor, motion blur at the edges
```

## Prompt 3: Paket 58 Eis und Pokal

```
Weiter mit Paket 58, 14 Bilder. ZIP-Name: paket-58-feier-eis.zip. Ist das Paket zu groß, teile es in zwei Hälften und warte auf mein „weiter“.
Es gelten Stil, Signalfarbe, Pokal und Format aus dem ersten Prompt. Neu bzw. geändert gegenüber dem ersten Prompt (diese Fassung gilt):
- Im Stil-Text entfällt "no numbers"; Rückennummern sind erlaubt.
- Das Grün der Probebilder war genau richtig: bitte exakt so beibehalten.
- FAHNEN: einfarbig grün oder mit weißem Keil, Kreuz oder Diagonale; keine waagrechten oder senkrechten Dreierstreifen (sehen nach dem Umfärben wie Landesflaggen aus).
- SPIELER deutlich verschieden: Alter 18 bis 38, glatt rasiert, Stoppeln oder Playoff-Bart, blond, dunkel, rothaarig, kurz, lang oder Glatze, verschiedene Hautfarben und Staturen; nicht alle dunkel gelockt mit Vollbart.
- Direkt nach dem Spiel (Eis, Kabine) echte Eishockey-Ausrüstung: schwarze Eishockeyhosen, Stutzen, Schlittschuhe oder Badelatschen, teils Schulterschutz oder Unterhemd; keine Straßenhosen und Straßenschuhe. In der Stadt Alltagskleidung mit Trikot darüber.

GRUPPEN UND FANMENGEN (kein Bild darf monoton oder kopiert wirken):
- jede Person anders: Alter, Statur, Frisur, Kleidung (Trikot, Jacke, Mütze, nur Schal), Blickrichtung und Gefühl (schreien, lachen, weinen, umarmen, ungläubig staunen, singen, filmen)
- unterschiedliche Haltungen und Höhen: springen, auf Schultern sitzen, sich am Geländer festhalten, sich umdrehen, einander in die Arme fallen
- Schals NICHT alle parallel in die Höhe gestreckt: einige geschwungen, einige um Hals oder Handgelenk, einige schräg, zerknüllt oder in der Luft, viele Fans ganz ohne Schal
- Fahnen in verschiedenen Größen und Winkeln, Lücken und dichte Stellen in der Menge, keine geraden Reihen, keine wiederholten Gesichter
In den englischen Bild-Prompt übernehmen: "natural irregular crowd, every person in a different pose with a different emotion, scarves held at different angles and heights or worn around necks, many people without scarves, uneven gaps, no repeated faces, no uniform rows"

VERBOTE:
- keine lesbare Schrift, keine Logos von Vereinen, Wappen, Marken oder Etiketten von real existierenden Unternehmen / Vereinen
- keine echten Personen und keine Ähnlichkeit mit bekannten Menschen; Gesichter dürfen zu sehen sein, aber erfunden und in Bewegung
- keine Trikots echter Vereine, kein echter Pokal (kein Stanley Cup, keine Ligatrophäe), keine erkennbaren echten Gebäude
- keine Kinder in Szenen mit Alkohol, keine Nacktheit (männliche Oberkörper erlaubt), keine Verletzungen
Prüfe jedes Bild vor dem Speichern. Ist eines der Verbote nicht erfüllt oder Grün an falscher Stelle zu sehen, korrigiere es.

MOTIVE (Datei: Motiv)
- pokal-2: only the trophy on a small plain black pedestal, dark background, soft golden light from both sides, large calm dark area in the lower third, no people
- pokal-3: only the trophy seen slightly from below, white spotlight beams behind it, fine falling confetti, large calm dark area in the lower third, no people
- eis-01: captain lifting the trophy high above his head with a scream of joy, team behind him, confetti burst
- eis-02: the whole bench storming onto the ice, gloves and sticks flying through the air, frozen moment
- eis-03: pile of players on top of the goaltender in front of the net, seen from ice level
- eis-04: a player sliding on his knees across the ice, arms spread wide, blurred crowd
- eis-05: team photo on the ice, everyone lying and kneeling around the trophy, seen from a slightly raised angle
- eis-06: two players hugging, foreheads together, tears and sweat, confetti on their shoulders
- eis-07: lap of honour, players skating in a row along the boards with a very large plain flag, fans reaching over the glass
- eis-08: bird's-eye view from the arena roof, the team in a circle around the trophy at centre ice, confetti covering the ice
- eis-09: coach on the ice in a suit, both fists clenched, looking up to the roof, lights behind him
- eis-10: goaltender throwing his mask high into the air, seen from behind, bright light beams
- eis-11: a player kissing the trophy, extreme close-up in profile, soft golden light
- eis-12: late evening, empty stands, three players sitting on the ice with the trophy, talking, only one light left on
```

## Prompt 4: Paket 59 Fans und Halle

```
Weiter mit Paket 59, 11 Bilder. ZIP-Name: paket-59-feier-fans.zip.
Es gelten Stil, Signalfarbe, Pokal und Format aus dem ersten Prompt. Neu bzw. geändert gegenüber dem ersten Prompt (diese Fassung gilt):
- Im Stil-Text entfällt "no numbers"; Rückennummern sind erlaubt.
- Das Grün der Probebilder war genau richtig: bitte exakt so beibehalten.
- FAHNEN: einfarbig grün oder mit weißem Keil, Kreuz oder Diagonale; keine waagrechten oder senkrechten Dreierstreifen (sehen nach dem Umfärben wie Landesflaggen aus).
- SPIELER deutlich verschieden: Alter 18 bis 38, glatt rasiert, Stoppeln oder Playoff-Bart, blond, dunkel, rothaarig, kurz, lang oder Glatze, verschiedene Hautfarben und Staturen; nicht alle dunkel gelockt mit Vollbart.
- Direkt nach dem Spiel (Eis, Kabine) echte Eishockey-Ausrüstung: schwarze Eishockeyhosen, Stutzen, Schlittschuhe oder Badelatschen, teils Schulterschutz oder Unterhemd; keine Straßenhosen und Straßenschuhe. In der Stadt Alltagskleidung mit Trikot darüber.

GRUPPEN UND FANMENGEN (kein Bild darf monoton oder kopiert wirken):
- jede Person anders: Alter, Statur, Frisur, Kleidung (Trikot, Jacke, Mütze, nur Schal), Blickrichtung und Gefühl (schreien, lachen, weinen, umarmen, ungläubig staunen, singen, filmen)
- unterschiedliche Haltungen und Höhen: springen, auf Schultern sitzen, sich am Geländer festhalten, sich umdrehen, einander in die Arme fallen
- Schals NICHT alle parallel in die Höhe gestreckt: einige geschwungen, einige um Hals oder Handgelenk, einige schräg, zerknüllt oder in der Luft, viele Fans ganz ohne Schal
- Fahnen in verschiedenen Größen und Winkeln, Lücken und dichte Stellen in der Menge, keine geraden Reihen, keine wiederholten Gesichter
In den englischen Bild-Prompt übernehmen: "natural irregular crowd, every person in a different pose with a different emotion, scarves held at different angles and heights or worn around necks, many people without scarves, uneven gaps, no repeated faces, no uniform rows"

VERBOTE:
- keine lesbare Schrift, keine Logos von Vereinen, Wappen, Marken oder Etiketten von real existierenden Unternehmen / Vereinen
- keine echten Personen und keine Ähnlichkeit mit bekannten Menschen; Gesichter dürfen zu sehen sein, aber erfunden und in Bewegung
- keine Trikots echter Vereine, kein echter Pokal (kein Stanley Cup, keine Ligatrophäe), keine erkennbaren echten Gebäude
- keine Kinder in Szenen mit Alkohol, keine Nacktheit (männliche Oberkörper erlaubt), keine Verletzungen
Prüfe jedes Bild vor dem Speichern. Ist eines der Verbote nicht erfüllt oder Grün an falscher Stelle zu sehen, korrigiere es.

MOTIVE (Datei: Motiv)
- fans-02: an elderly fan with a worn scarf wiping tears of joy from his eyes, blurred celebrating crowd around him
- fans-03: a father with his small daughter on his shoulders, both with scarves, looking at the bright ice, seen from behind, calm warm moment without alcohol
- fans-04: a giant plain cloth banner being pulled over the whole standing terrace, hands holding it up from below
- fans-05: fans pressed against the glass, hammering on it, a player on the other side pressing his gloves against theirs
- fans-06: full arena from the top row, lively uneven crowd with scattered scarves, flags and raised arms, spotlights crossing, confetti falling
- fans-07: drummer of the fan block in mid-swing, large plain drum, fans jumping behind him
- fans-08: group of friends in jerseys falling into each other's arms on the stairs of the stands, drinks spilling from plain cups
- fans-09: players climbing over the boards into the fan block, being embraced by the crowd
- fans-10: hundreds of small phone lights in the dark arena, one large plain flag waving in the foreground
- fans-11: volunteers and arena staff in plain vests hugging at the edge of the ice next to the ice resurfacing machine
- fans-12: crowd outside the arena at night, cheering at the players' exit, some on shoulders or railings, a few scarves thrown into the air, warm street light
```

## Prompt 5: Paket 60 Stadt und unterwegs

```
Weiter mit Paket 60, 14 Bilder. Städte frei erfunden, keine erkennbaren Gebäude, keine Bäume oder Wiesen im Bild. ZIP-Name: paket-60-feier-stadt.zip. Ist das Paket zu groß, teile es in zwei Hälften und warte auf mein „weiter“.
Es gelten Stil, Signalfarbe, Pokal und Format aus dem ersten Prompt. Neu bzw. geändert gegenüber dem ersten Prompt (diese Fassung gilt):
- Im Stil-Text entfällt "no numbers"; Rückennummern sind erlaubt.
- Das Grün der Probebilder war genau richtig: bitte exakt so beibehalten.
- FAHNEN: einfarbig grün oder mit weißem Keil, Kreuz oder Diagonale; keine waagrechten oder senkrechten Dreierstreifen (sehen nach dem Umfärben wie Landesflaggen aus).
- SPIELER deutlich verschieden: Alter 18 bis 38, glatt rasiert, Stoppeln oder Playoff-Bart, blond, dunkel, rothaarig, kurz, lang oder Glatze, verschiedene Hautfarben und Staturen; nicht alle dunkel gelockt mit Vollbart.
- Direkt nach dem Spiel (Eis, Kabine) echte Eishockey-Ausrüstung: schwarze Eishockeyhosen, Stutzen, Schlittschuhe oder Badelatschen, teils Schulterschutz oder Unterhemd; keine Straßenhosen und Straßenschuhe. In der Stadt Alltagskleidung mit Trikot darüber.

GRUPPEN UND FANMENGEN (kein Bild darf monoton oder kopiert wirken):
- jede Person anders: Alter, Statur, Frisur, Kleidung (Trikot, Jacke, Mütze, nur Schal), Blickrichtung und Gefühl (schreien, lachen, weinen, umarmen, ungläubig staunen, singen, filmen)
- unterschiedliche Haltungen und Höhen: springen, auf Schultern sitzen, sich am Geländer festhalten, sich umdrehen, einander in die Arme fallen
- Schals NICHT alle parallel in die Höhe gestreckt: einige geschwungen, einige um Hals oder Handgelenk, einige schräg, zerknüllt oder in der Luft, viele Fans ganz ohne Schal
- Fahnen in verschiedenen Größen und Winkeln, Lücken und dichte Stellen in der Menge, keine geraden Reihen, keine wiederholten Gesichter
In den englischen Bild-Prompt übernehmen: "natural irregular crowd, every person in a different pose with a different emotion, scarves held at different angles and heights or worn around necks, many people without scarves, uneven gaps, no repeated faces, no uniform rows"

VERBOTE:
- keine lesbare Schrift, keine Logos von Vereinen, Wappen, Marken oder Etiketten von real existierenden Unternehmen / Vereinen
- keine echten Personen und keine Ähnlichkeit mit bekannten Menschen; Gesichter dürfen zu sehen sein, aber erfunden und in Bewegung
- keine Trikots echter Vereine, kein echter Pokal (kein Stanley Cup, keine Ligatrophäe), keine erkennbaren echten Gebäude
- keine Kinder in Szenen mit Alkohol, keine Nacktheit (männliche Oberkörper erlaubt), keine Verletzungen
Prüfe jedes Bild vor dem Speichern. Ist eines der Verbote nicht erfüllt oder Grün an falscher Stelle zu sehen, korrigiere es.

MOTIVE (Datei: Motiv)
- stadt-01: team on an open-top bus driving through a narrow old town street full of fans, trophy held up at the front
- stadt-02: town hall balcony seen from below, players leaning over the railing with the trophy, plain flags hanging down
- stadt-03: view from behind the players on the balcony onto a huge colourful crowd in the market square, flags, scarves and raised phones mixed irregularly
- stadt-04: night-time street party, fans dancing around a fountain, long plain banner between two old lamp posts
- stadt-05: convoy of cars with plain flags out of the windows, rainy evening, lights reflected on wet asphalt
- stadt-06: team bus arriving at night, surrounded by cheering fans, players at the windows drumming against the glass
- stadt-07: inside the team bus, trophy buckled up in a seat, sleeping players with scarves around it, first morning light
- stadt-08: players and fans arm in arm in a crowded rustic pub, trophy on the wooden table between plain beer mugs
- stadt-09: long beer-hall table seen from one end, the whole team standing on the benches singing
- stadt-10: players and fans on a small stage in the square, confetti cannons left and right, seen from the side of the stage
- stadt-11: baker in a white apron handing pastries to tired players in jerseys at dawn, trophy on the shop counter
- stadt-12: plain flags and scarves hanging from the windows of an old town street, confetti on the cobblestones, one lone fan walking home at sunrise seen from behind
- stadt-13: airport arrival hall, team walking out with the trophy, crowd with scarves and flags behind the barrier
- stadt-14: three players on the roof of an old building at sunrise with the trophy, looking over a misty fictional town, seen from behind
```
